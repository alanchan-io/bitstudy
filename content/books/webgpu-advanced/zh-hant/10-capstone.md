---
title: '整合專案：GPU 驅動的即時場景'
order: 10
level: 3
minutes: 22
summary: '把全書所學串成一個可運行的即時場景：規劃實例化資源與 bind group 分層、實作貼圖與 PBR 風格的光照管線、以計算著色器驅動粒子動態，最後用 timestamp query 定位瓶頸並完成效能驗收。'
---

:::note[📌 本章重點]
前九章分別探討了 WGSL、頂點與片元著色器、光照、貼圖、記憶體佈局、計算著色器與效能分析。這一章把它們收攏成一個完整專案：一個以 GPU 為主導的「漂浮晶體廣場」，包含數千個實例化晶體、貼圖與法線貼圖光照，以及由計算著色器更新的粒子系統。你會學到如何先規劃資源與 bind group 分層，再實作渲染與計算兩條管線，最後以量測數據而非感覺完成效能驗收。讀完本章，你應該能獨立設計並交付一個結構清晰、可擴展的 WebGPU 即時應用。
:::

## 10-1 專案架構與資源規劃

整合專案最容易失敗的地方，不是某個著色器寫不出來，而是資源沒有先規劃好，做到一半才發現緩衝區不夠大、bind group 每幀重複建立、或計算與渲染互相搶同一塊記憶體。因此第一步是先把「目標」寫成可驗證的條件：在 1080p 解析度下穩定 60 fps（每幀 16.67 ms 預算）、支援至少 4096 個實例與 65536 個粒子、初始化完成後不再於渲染迴圈配置 GPU 資源。有了這些數字，後面的每一個設計取捨都有依據。

整個場景分成三個 pass，依序執行：先用計算 pass 更新粒子位置，再用主渲染 pass 繪製實例化晶體與地面（啟用深度測試），最後可選一個後製 pass 做色調映射與亮度調整。資料流是單向的，計算 pass 的輸出只作為渲染 pass 的輸入，不回頭讀取渲染結果，如此一來兩個 pass 之間不需要額外的同步手續，也避免讀寫衝突。

| Pass | 輸入資源 | 輸出資源 | 主要用途 |
| --- | --- | --- | --- |
| Compute | 全域 uniform、粒子來源緩衝 | 粒子目的緩衝（ping-pong） | 更新位置、速度與生命週期 |
| Main Render | 實例緩衝、albedo／normal 貼圖、採樣器、深度貼圖 | 色彩附件（HDR 或 rgba8unorm） | 繪製 4096 個實例與地面 |
| Post（選用） | 主渲染色彩附件 | 交換鏈紋理 | 色調映射、曝光與微幅泛光 |

資源規劃的核心在於**生命週期分層**。初始化時建立一次、之後只綁定不重建的資源包括管線、bind group layout、貼圖、採樣器與固定大小的 storage buffer；每幀需要更新的只有全域 uniform（視角矩陣、光源方向、時間與 delta time）以及 ping-pong 粒子的 bind group 索引。這種分層直接對應到第 9 章提到的「bind group 重用」原則：把變動頻率相近的資料放在同一個 bind group，就能讓大多數綁定在整段動畫中保持不變。

| 資源 | 型別與格式 | 大小／數量 | 更新頻率 |
| --- | --- | --- | --- |
| SceneUniforms | uniform buffer | 112 bytes | 每幀一次 `queue.writeBuffer` |
| InstanceBuffer | storage buffer | 64 bytes × 4096 = 256 KiB | 初始化一次（或偶爾更新） |
| ParticleA／B | storage buffer | 32 bytes × 65536 × 2 = 4 MiB | 每幀由 compute 交替寫入 |
| Albedo／Normal | `rgba8unorm-srgb`／`rgba8unorm` | 1024 × 1024 | 初始化時上傳 |
| Depth | `depth24plus` | 與畫布同尺寸 | 每幀清除 |

對齊是另一個不能輕忽的細節。WGSL 中 `mat4x4<f32>` 的對齊與大小皆為 64 bytes，`vec4<f32>` 為 16 bytes；把四個欄位依序排成 64 + 16 + 16 + 16 = 112 bytes，恰好是 16 的倍數，不會出現填充陷阱。實例資料則刻意放在 storage buffer 而非 uniform buffer：每個實例 64 bytes、4096 個共 256 KiB，已超過 WebGPU 預設 `maxUniformBufferBindingSize`（64 KiB）的上限，而 storage binding 沒有這個限制，且能在頂點著色器以 `@builtin(instance_index)` 隨機存取。

```js
const SCENE_UNIFORM_SIZE = 112; // mat4x4<f32> + 3 * vec4<f32>
const sceneUniform = device.createBuffer({
  label: 'scene-uniform',
  size: SCENE_UNIFORM_SIZE,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

const INSTANCE_STRIDE = 64; // 4 * vec4<f32> per instance
const instanceBuffer = device.createBuffer({
  label: 'instances',
  size: INSTANCE_STRIDE * 4096,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
});

const group0 = device.createBindGroupLayout({ entries: [
  { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT | GPUShaderStage.COMPUTE,
    buffer: { type: 'uniform' } },
] });
const group1 = device.createBindGroupLayout({ entries: [
  { binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
  { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
  { binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
] });
const group2 = device.createBindGroupLayout({ entries: [
  { binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'read-only-storage' } },
] });
const pipelineLayout = device.createPipelineLayout({
  bindGroupLayouts: [group0, group1, group2],
});
```

三個 bind group 的分工很清楚：group(0) 放每幀更新的全域 uniform，group(1) 放不變的貼圖與採樣器，group(2) 放實例陣列。渲染管線一次綁定這三組即可；計算管線則共用 group(0)，並以另一個 group(1) 綁定粒子的來源與目的緩衝。由於各管線使用明確的 `pipelineLayout`，Shader 與 JavaScript 兩端的綁定號碼有一份共同契約，日後加新貼圖時只要同步修改對應的 layout 即可。

:::tip[💡 小技巧]
在初始化階段就把所有 bind group、管線與貼圖建立好，並把它們放進一個 `assets` 物件。渲染迴圈裡只做 `writeBuffer`、`setBindGroup` 與 `draw`，不但減少 GPU 配置開銷，也讓「每幀忘了釋放資源」這類記憶體洩漏根本沒有機會發生。
:::

:::warning[⚠️ 常見錯誤]
常見的兩個失誤是：一、忘了在 storage buffer 的 `usage` 加上 `COPY_DST`，導致初始化上傳資料時驗證失敗；二、把同一個粒子緩衝同時綁定為 compute 的讀取與寫入。WebGPU 不允許同一個 pass 內有重疊的可寫入綁定，請務必準備兩個緩衝交替使用，並在每幀結束交換 bind group。
:::

:::example[📝 例題 1：計算 SceneUniforms 的大小與對齊]
**題目**：全域 uniform 包含 `viewProj: mat4x4<f32>`、`lightDir: vec4<f32>`、`cameraPos: vec4<f32>`、`params: vec4<f32>`。請計算它在 CPU 端應配置的位元組數，並確認符合 WGSL 的 16-byte 對齊規則。

**步驟**：

1. `mat4x4<f32>`：16 個 f32，對齊 16、大小 64 bytes，起始偏移 0。
2. 第一個 `vec4<f32>`：對齊 16、大小 16，偏移 64。
3. 第二個與第三個 `vec4<f32>`：偏移分別為 80 與 96，各佔 16 bytes。
4. 總大小 = 64 + 16 + 16 + 16 = 112 bytes；112 ÷ 16 = 7，為 16 的倍數，無須補齊。

**解答**：配置 112 bytes（建立 `Float32Array(28)` 即可，28 × 4 = 112）。所有欄位的偏移 0、64、80、96 皆為 16 的倍數，符合 uniform address space 的對齊要求；若把 `mat4x4` 與 `vec3` 混排，就可能插入 4～12 bytes 的填充而讓 CPU 與 GPU 資料错位。
:::

:::example[📝 例題 2：選擇實例資料的儲存類別]
**題目**：專案需要存放 4096 個實例，每個實例 64 bytes。請判斷應使用 uniform buffer 還是 storage buffer，並算出所需大小。

**步驟**：

1. 計算總量：4096 × 64 = 262144 bytes = 256 KiB。
2. 比對限制：WebGPU 預設 `maxUniformBufferBindingSize` 為 65536 bytes（64 KiB），256 KiB 已超出四倍。
3. 檢查需求：頂點著色器需要依 `@builtin(instance_index)` 存取不同元素，storage buffer 支援執行期間動態索引且可作為 VERTEX 階段的 read-only-storage。
4. 確認 usage：`STORAGE | COPY_DST`（若需 CPU 每次更新則再加 `COPY_SRC` 不必要）。

**解答**：使用 storage buffer，大小 262144 bytes，usage 設為 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`，在 WGSL 宣告為 `var<storage, read> instances : array<Instance>`。若硬要塞進 uniform，必須拆成多個 bind group，反而增加切換成本。
:::

:::quiz[🧠 小測 10-1]
**1. 為什麼實例陣列適合放在 storage buffer 而非 uniform buffer？**
- [x] 總量超過 uniform 綁定大小上限，且 storage 支援頂點階段隨機索引
- [ ] uniform buffer 不能在頂點著色器讀取
- [ ] storage buffer 不需要指定 usage 旗標

> 解析：256 KiB 超過預設 64 KiB 的 uniform 綁定上限；storage buffer 沒有此限制，並可用 `var<storage, read>` 在頂點著色器依實例索引存取。

**2. 將貼圖與採樣器放在 group(1)、全域 uniform 放在 group(0) 的主要好處是什麼？**
- [x] 依更新頻率分層，讓不變的綁定在整個動畫中重複使用
- [ ] 可以省略 bind group layout
- [ ] 讓貼圖自動產生 mipmap

> 解析：把每幀變動與幾乎不變的資源分開，渲染時只需更新單一 uniform，其餘 bind group 固定不變，符合 bind group 重用原則。

**3. `SceneUniforms` 四個欄位共 112 bytes，這代表什麼？**
- [x] 已符合 16-byte 對齊，無需額外填充
- [ ] 需要補到 128 bytes 才能使用
- [ ] 對齊規則只適用於 storage buffer

> 解析：112 是 16 的倍數，各欄位偏移也皆為 16 的倍數，因此 CPU 的 Float32Array 能與 GPU 佈局完全一致。
:::

## 10-2 渲染管線與光照實作

資源就位之後，接著把渲染管線接起來。頂點著色器負責把局部空間的頂點經由實例的旋轉、縮放與平移轉成世界座標，再乘上 `viewProj` 進入裁剪空間；同時把世界位置、法線、UV 與實例顏色傳給片元著色器。這裡有個關鍵：法線必須跟著實例的旋轉一起變換，但不能直接乘上含非均勻縮放的 model 矩陣，否則物體被拉長時光照會歪掉。本專案的實例只做等比例縮放與绕 Y 軸旋轉，因此直接用旋轉矩陣變換法線並正規化即可；若日後加入非均勻縮放，就該补上 model 的逆轉置（normal matrix）。

片元著色器把第 4 章的光照與第 5 章的貼圖合而為一：先採樣 albedo 貼圖並乘上實例顏色，再以螢幕空間導數 `dpdx`／`dpdy` 建構切線空間基底（TBN），把法線貼圖的 RGB 從 `[0,1]` 還原到 `[-1,1]` 後轉到世界空間。光照採用環境光 + Lambert 漫反射 + Blinn-Phong 鏡面反射的組合，最後通過 ACES 近似曲線做色調映射，避免高光直接爆白。這個流程保留了 PBR 的能源直覺，又不必一次引入完整的 GGX 與 IBL，適合作為整合專案的起點。

| 光照項 | 計算式 | 視覺效果 |
| --- | --- | --- |
| 環境光 | `0.08 * albedo` | 避免背光面全黑，模擬間接光 |
| 漫反射 | `max(dot(N, L), 0) * albedo` | 物體的主要明暗與體積感 |
| 鏡面反射 | `pow(max(dot(N, H), 0), 64) * 0.6` | 高光點，H 為 L 與 V 的半向量 |
| 色調映射 | `aces(ambient + diffuse + spec)` | 壓縮動態範圍，保留亮部細節 |

管線描述子要把前面規劃的資源接上：`vertex.buffers` 定義位置、法線、UV 三個屬性的 `arrayStride` 與 `@location`；`depthStencil` 設 `format: 'depth24plus'` 且 `depthWriteEnabled: true`、`depthCompare: 'less'`；`primitive.cullMode: 'back'` 可省去一半背面片元；`fragment.targets` 的 format 則必須與交換鏈設定一致。注意 `@builtin(instance_index)` 不需要列進 vertex buffer，WebGPU 會在每次 `drawIndexed(..., instanceCount)` 時自動遞增。

```wgsl
struct SceneUniforms {
  viewProj : mat4x4<f32>,
  lightDir : vec4<f32>,
  cameraPos : vec4<f32>,
  params : vec4<f32>,
};
struct Instance {
  position : vec4<f32>,
  rotation : vec4<f32>,
  color : vec4<f32>,
  scaleTint : vec4<f32>,
};
@group(0) @binding(0) var<uniform> scene : SceneUniforms;
@group(1) @binding(0) var albedoTex : texture_2d<f32>;
@group(1) @binding(1) var normalTex : texture_2d<f32>;
@group(1) @binding(2) var linearSampler : sampler;
@group(2) @binding(0) var<storage, read> instances : array<Instance>;

struct VSOut {
  @builtin(position) clip : vec4<f32>,
  @location(0) worldPos : vec3<f32>,
  @location(1) normal : vec3<f32>,
  @location(2) uv : vec2<f32>,
  @location(3) color : vec3<f32>,
};

@vertex
fn vs_main(@location(0) pos : vec3<f32>,
           @location(1) nrm : vec3<f32>,
           @location(2) uv : vec2<f32>,
           @builtin(instance_index) idx : u32) -> VSOut {
  let inst = instances[idx];
  let angle = inst.rotation.w;
  let c = cos(angle); let s = sin(angle);
  let rotated = vec3<f32>(c * pos.x + s * pos.z, pos.y, -s * pos.x + c * pos.z);
  let scale = inst.scaleTint.x;
  let worldPos = inst.position.xyz + rotated * scale;
  let rn = vec3<f32>(c * nrm.x + s * nrm.z, nrm.y, -s * nrm.x + c * nrm.z);
  var out : VSOut;
  out.clip = scene.viewProj * vec4<f32>(worldPos, 1.0);
  out.worldPos = worldPos;
  out.normal = normalize(rn);
  out.uv = uv;
  out.color = inst.color.rgb;
  return out;
}

fn aces(x : vec3<f32>) -> vec3<f32> {
  return saturate((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
}

@fragment
fn fs_main(in : VSOut) -> @location(0) vec4<f32> {
  let N = normalize(in.normal);
  let L = normalize(scene.lightDir.xyz);
  let V = normalize(scene.cameraPos.xyz - in.worldPos);
  let H = normalize(L + V);
  let albedo = textureSample(albedoTex, linearSampler, in.uv).rgb * in.color;
  let nt = textureSample(normalTex, linearSampler, in.uv).rgb * 2.0 - 1.0;
  let dp1 = dpdx(in.worldPos); let dp2 = dpdy(in.worldPos);
  let duv1 = dpdx(in.uv); let duv2 = dpdy(in.uv);
  let T = normalize(dp1 * duv2.y - dp2 * duv1.y);
  let B = cross(N, T);
  let n = normalize(T * nt.x + B * nt.y + N * nt.z);
  let ndl = max(dot(n, L), 0.0);
  let ndh = max(dot(n, H), 0.0);
  let ambient = 0.08 * albedo;
  let diffuse = ndl * albedo;
  let spec = pow(ndh, 64.0) * vec3<f32>(0.6);
  return vec4<f32>(aces(ambient + diffuse + spec), 1.0);
}
```

有一段細節值得強調：以 `dpdx`／`dpdy` 求切線基底時，呼叫必須放在**均勻控制流程**（uniform control flow）中，也就是不能包在依賴片元資料的 `if` 裡，否則相鄰像素的導數會失效。此外 albedo 貼圖若以 sRGB 格式上傳，硬體會在採樣時自動轉到線性空間，光照計算才是物理正確的；若在線性空間算出結果後直接輸出到 sRGB 交換鏈，仍須確認格式轉換沒有被做兩次，否則畫面會偏亮或偏暗。

:::tip[💡 小技巧]
除錯光照時先暫時把 `fs_main` 改成直接回傳 `vec4<f32>(N * 0.5 + 0.5, 1.0)`，就能把法線視覺化成 RGB 顏色；若旋轉實例時顏色沒有跟著變化，問題十之八九出在頂點著色器忘了變換法線，而不是光源設定。
:::

:::warning[⚠️ 常見錯誤]
把 albedo 貼圖建成 `rgba8unorm` 卻在著色器裡當作 sRGB 顏色使用，會讓中間調偏亮、對比失真；正確做法是上傳時選 `rgba8unorm-srgb`（或自行在著色器做 `pow(c, 2.2)`）。另一個常見錯誤是光照向量忘記在片元著色器正規化，插值後的 `N` 長度小於 1，會讓 `dot(N, L)` 整體偏暗。
:::

:::example[📝 例題 1：手算某個片元的亮度]
**題目**：假設某片元 `N = (0, 1, 0)`、`L = (0.6, 0.8, 0)`、`V = (0, 1, 0)`，`albedo = (0.8, 0.2, 0.2)`，環境係數 0.08，鏡面指數 64、係數 0.6。請計算通過色調映射前的 RGB 值（四捨五入至小數兩位）。

**步驟**：

1. `N`、`L`、`V` 皆已單位化。`H = normalize(L + V) = normalize(0.6, 1.8, 0) ≈ (0.316, 0.949, 0)`。
2. `ndl = max(dot(N, L), 0) = 0.8`；`ndh = max(dot(N, H), 0) ≈ 0.949`。
3. 環境光 `= 0.08 × (0.8, 0.2, 0.2) = (0.064, 0.016, 0.016)`。
4. 漫反射 `= 0.8 × (0.8, 0.2, 0.2) = (0.64, 0.16, 0.16)`。
5. 鏡面 `= 0.949^64 × 0.6 ≈ 0.0349 × 0.6 ≈ (0.021, 0.021, 0.021)`。
6. 相加得 `(0.725, 0.197, 0.197)`，約 `(0.73, 0.20, 0.20)`。

**解答**：色調映射前約為 `(0.73, 0.20, 0.20)`，再代入 ACES 曲線會稍微壓低紅通道、保留高光層次。由此可見漫反射主導了物體顏色，鏡面只在 `H` 接近 `N` 時明顯。
:::

:::example[📝 例題 2：診斷旋轉後光照不跟著轉]
**題目**：測試時發現晶體繞 Y 軸旋轉，但亮面始終固定在世界同一側，彷彿法線沒有跟著轉。請逐步定位並修正。

**步驟**：

1. 將片元輸出改為 `N * 0.5 + 0.5`，觀察法線顏色是否隨旋轉改變。
2. 若法線顏色不變，檢查 `vs_main`：是否把 `nrm` 直接傳出，只旋轉了 `pos`。
3. 修正方式：對 `nrm` 套用與 `pos` 相同的 Y 軸旋轉（如程式碼中的 `rn`），再 `normalize`。
4. 若實例日後改為非等比例縮放，需額外傳入 normal matrix（model 上 3×3 部分的逆轉置）並用它變換法線，而非直接乘 model。

**解答**：根因是頂點著色器只旋轉了位置、沒有旋轉法線。補上 `rn` 的旋轉運算後，法線會隨實例同步轉動，亮面也跟著移動；使用 normal matrix 則可進一步處理非均勻縮放，避免法線被拉歪。
:::

:::quiz[🧠 小測 10-2]
**1. Blinn-Phong 的半向量 H 是如何得到的？**
- [x] `normalize(L + V)`，即光源方向與視線方向的單位化和
- [ ] `cross(L, V)`，兩向量的外積
- [ ] `normalize(N - L)`，法線減光源方向

> 解析：H 是 L 與 V 的角平分線，用 `pow(max(dot(N, H), 0), shininess)` 近似鏡面反射，比傳統 `reflect` 更穩定且cost低。

**2. 為什麼以 `dpdx`／`dpdy` 建構 TBN 時不能放在依賴片元資料的 `if` 分支內？**
- [x] 導數運算需要均勻控制流程，分支會讓相鄰片元的導數值無效
- [ ] WGSL 禁止在函式中使用任何 `if`
- [ ] 會讓貼圖自動切換為最近鄰過濾

> 解析：螢幕空間導數由 2×2 像素區塊共同計算，若部分像素走了不同分支，導數結果未定義。

**3. 若實例帶有非均勻縮放，法線應如何變換？**
- [x] 乘上 model 矩陣 3×3 部分的逆轉置（normal matrix）後再正規化
- [ ] 直接乘上 model 矩陣即可
- [ ] 完全不需要變換，直接用局部法線

> 解析：非均勻縮放會改變法線與切線的夾角，唯有逆轉置能保持法線垂直於變換後的表面。
:::

## 10-3 計算著色器驅動的動態效果

如果 4096 個實例的旋轉與 65536 個粒子的位置都交由 CPU 每幀計算再上傳，光是 `writeBuffer` 與 JavaScript 迴圈就會吃掉可觀的幀時間，而且資料得跨越 PCIe／統一記憶體邊界。把動態效果搬到 GPU 的計算著色器，資料始終留在顯卡記憶體內，CPU 每幀只需寫入小小的 `params`（`dt`、`time`）並發出 `dispatchWorkgroups`，這正是第 7、8 章「狀態更新留在 GPU」思維的具體實踐。

粒子系統採用**ping-pong 緩衝**：`src` 以 `var<storage, read>` 讀取上一幀狀態，`dst` 以 `var<storage, read_write>` 寫入新狀態；下一幀兩者角色互換。這樣既能避免同一 pass 內的讀寫衝突，也保留了完整的上一幀資料供速度與位置積分使用。每個 workgroup 有 64 個 invocation，對應硬體 wavefront（NVIDIA warp 32、AMD wave 64 的倍數），65536 個粒子恰需 `65536 / 64 = 1024` 個 workgroup，遠低於 `maxComputeWorkgroupsPerDimension` 預設的 65535，一維 dispatch 即可涵蓋。

| 比較面向 | CPU 動畫迴圈 | GPU 計算著色器 |
| --- | --- | --- |
| 資料移動 | 每幀上傳整批狀態 | 狀態留在使用端，只傳時間參數 |
| 平行度 | 受限於主執行緒與少數 worker | 數千執行緒同時更新 |
| 適用規模 | 數十至數百個物件 | 數萬至數百萬個粒子 |
| 除錯難度 | 可直接下斷點、印出數值 | 需靠緩衝讀回或視覺化 |

程式碼中特別對 `dt` 做了 `clamp(scene.params.x, 0.0, 0.05)`。這是實務上非常重要的一道防線：當使用者切到別的分頁再回來，或除錯器暫停過久，`dt` 可能瞬間變成好幾秒，讓位置積分一步跨出場景、速度暴衝甚至產生 NaN。把單步時間上限設在 50 ms，配合粒子生命週期到期重生的邏輯，場景就能在之後幾幀自然恢復穩定。

```wgsl
struct Particle {
  posLife : vec4<f32>,
  velSeed : vec4<f32>,
};
struct SceneUniforms {
  viewProj : mat4x4<f32>,
  lightDir : vec4<f32>,
  cameraPos : vec4<f32>,
  params : vec4<f32>,   // x: dt, y: time, z: count, w: unused
};
@group(0) @binding(0) var<uniform> scene : SceneUniforms;
@group(1) @binding(0) var<storage, read> src : array<Particle>;
@group(1) @binding(1) var<storage, read_write> dst : array<Particle>;

@compute @workgroup_size(64)
fn cs_main(@builtin(global_invocation_id) gid : vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&dst)) { return; }

  let dt = clamp(scene.params.x, 0.0, 0.05);
  let time = scene.params.y;
  let p = src[i];

  var vel = p.velSeed.xyz;
  let swirl = vec3<f32>(-p.posLife.z, p.posLife.x, 0.0) * 0.15;
  vel = vel + (swirl + vec3<f32>(0.0, -0.9, 0.0)) * dt;

  var pos = p.posLife.xyz + vel * dt;
  var life = p.posLife.w - dt;
  if (life <= 0.0 || pos.y < -2.0) {
    let seed = p.velSeed.w;
    pos = vec3<f32>(sin(seed * 12.7 + time) * 3.0, 4.0, cos(seed * 7.3 + time) * 3.0);
    vel = vec3<f32>(0.0, -0.2, 0.0);
    life = 2.0 + fract(seed) * 2.0;
  }

  dst[i] = Particle(vec4<f32>(pos, life), vec4<f32>(vel, p.velSeed.w));
}
```

若粒子的更新需要跨 invocation 通訊，例如統計群體平均速度或做前綴和，就該用到第 7 章的 `var<workgroup>` 共享記憶體與 `workgroupBarrier()`：先讓每個 invocation 把區域結果寫入共享陣列，呼叫 barrier 確保全部寫入完成，再由指定執行緒歸約。但要注意 barrier 之前後的所有 invocation 都必須抵達，不能放進只由部分執行緒執行的分支；而若只是「多個執行緒可能寫入同一位置」的計數或累加，則應改用 `atomicAdd`，不能用共享記憶體替代。本專案的粒子彼此獨立，因此不需要 barrier，這也是最省同步成本的設計。

:::tip[💡 小技巧]
把 `workgroup_size` 設為 64 或 128，dispatch 數量取 `ceil(count / 64)`，並用 `if (i >= arrayLength(&dst)) { return; }` 擋掉多餘執行緒。如此一來不論粒子數是否為 64 的倍數都不會越界，又能貼合硬體的執行寬度。
:::

:::warning[⚠️ 常見錯誤]
最危險的錯誤是在同一個 compute pass 把 `src` 與 `dst` 指向同一個 GPUBuffer，即使分別在 read 與 read_write 兩個 binding，WebGPU 仍會因綁定重疊而報驗證錯誤。另一個常見問題是未限制 `dt`，分頁切換回來後粒子因積分步長過大而全部飛出視野；記得 clamp `dt`，並在除錯時先把 `dt` 固定為 `1/60` 確認初始值正確。
:::

:::example[📝 例題 1：計算 dispatch 數量]
**題目**：粒子總數為 65536，`@workgroup_size(64)`，且 `maxComputeWorkgroupsPerDimension` 為 65535。請問需要幾個 workgroup？若粒子數改為 200000，該如何處理？

**步驟**：

1. 65536 ÷ 64 = 1024，剛好整除，故 `dispatchWorkgroups(1024)` 即可覆蓋全部粒子。
2. 1024 < 65535，未超過單一維度上限，一維 dispatch 合法。
3. 若改為 200000：`ceil(200000 / 64) = 3125`，仍小於 65535，一維即可。
4. 若再擴充到 10,000,000：一維需 156250 個 workgroup，超過上限，須改用二維，例如 `dispatchWorkgroups(1024, 153)` 並以 `gid.y * 1024 + gid.x` 計算全域索引，同時在著色器檢查索引是否小於總數。

**解答**：65536 個粒子需 1024 個 workgroup；大規模時改用多維 dispatch 並以線性化索引搭配邊界檢查，便能突破單維 65535 的限制。
:::

:::example[📝 例題 2：排查粒子偶爾飛到無限遠]
**題目**：場景運行幾分鐘後，少數粒子突然消失或畫面出現異常亮的點。請提出系統性的排查步驟。

**步驟**：

1. 檢查 `dt`：記錄每幀傳入 `params.x` 的值，確認切分頁或暫停後沒有出現數秒的巨型步長；先 clamp 到 0.05 再測。
2. 檢查初始化：確認每個粒子的 `posLife`、`velSeed` 都寫入有限數值，沒有未初始化的記憶體被當成極大浮點數。
3. 檢查除法與正規化：本例沒有除以距離，但若加入吸引力，需避免距離為零造成無限大。
4. 隔離驗證：暫時把 `dt` 固定為 `1/60`，若問題消失即可確認是時間步長所致；再逐步開放 clamp 範圍找出臨界值。

**解答**：最可能的原因是未限制的 `dt` 讓顯式尤拉積分發散，或初始化殘留無效值。加上 `clamp(dt, 0, 0.05)`、確保緩衝完整初始化並以固定 `dt` 對照測試，就能定位並消除這類不穩定。
:::

:::quiz[🧠 小測 10-3]
**1. 粒子系統為何需要 ping-pong 兩個 storage buffer？**
- [x] 避免同一 pass 內對同一緩衝既讀又寫造成驗證錯誤與競態
- [ ] 因為單一 buffer 無法存放 vec4
- [ ] 為了讓貼圖能同時被採樣兩次

> 解析：WebGPU 禁止重疊的可寫入綁定，且積分需要完整的上一幀狀態；用兩個 buffer 交替即可安全讀舊寫新。

**2. 65536 個粒子、workgroup_size(64) 需要多少個 workgroup？**
- [x] 1024
- [ ] 64
- [ ] 65536

> 解析：65536 ÷ 64 = 1024，且 1024 未超過單維上限 65535，一維 dispatch 即可。

**3. 何時應該使用 `workgroupBarrier()` 而非 `atomicAdd`？**
- [x] 需要讓同一 workgroup 內所有 invocation 先完成共享記憶體寫入、再一起進入下一階段時
- [ ] 任何兩個執行緒要修改同一全域計數器時
- [ ] 想要讓粒子自動重生時

> 解析：barrier 用於 workgroup 內的階段同步；跨執行緒對同一位置累加則應使用 atomic 操作，兩者用途不同。
:::

## 10-4 效能調校與成果驗收

最後一節把「跑得動」變成「跑得穩、跑得快」。調校的第一步永遠是量測，而不是憑直覺改程式。WebGPU 提供可選的 `timestamp-query` 功能：在建立裝置時於 `requiredFeatures` 加入 `'timestamp-query'`，再於各 pass 的 descriptor 設定 `timestampWrites`，就能在 GPU 端記錄每個 pass 的起訖時間（單位為奈秒）。把兩段時間相減並除以 `1e6` 即得毫秒數，進而算出 compute 與 render 各占多少幀預算。

取得數據後要區分瓶頸類型。若 compute 與 render 的 GPU 時間總和已逼近 16.67 ms，代表受限於 GPU，應優先處理耗時最長的 pass；若 GPU 總時間很低、但畫面仍卡頓，問題多半在 CPU 端（例如過多的 `createBindGroup`、頻繁 `mapAsync` 同步等待或 JavaScript 迴圈），這時應優化提交頻率與物件重用。另一個實用技巧是做「對照實驗」：固定實例數提高解析度，若耗時明顯上升即為 fragment／頻寬瓶頸；固定解析度提高實例數，若耗時上升則偏 vertex／CPU 提交瓶頸。

| 驗收指標 | 目標值 | 量測方式 | 未達標時的對策 |
| --- | --- | --- | --- |
| 平均幀時間 | ≤ 16.67 ms（60 fps） | `timestampWrites` + 幀間隔 | 先優化占比最高的 pass |
| 第 95 百分位幀時間 | ≤ 20 ms | 連續 300 幀取 p95 | 消除偶發配置與 GC 尖峰 |
| Draw call 數 | ≤ 10 / 幀 | 統計 encoder 呼叫 | 實例化合批、共用管線 |
| Bind group 切換 | ≤ 6 / 幀 | 統計 `setBindGroup` | 依更新頻率分層重用 |
| 記憶體佔用 | ≤ 32 MiB | 加總 buffer／texture | 縮減 mip 層或粒子數 |

```js
const querySet = device.createQuerySet({ type: 'timestamp', count: 4 });
const resolveBuf = device.createBuffer({
  size: 4 * 8,
  usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
});
const readBuf = device.createBuffer({
  size: 4 * 8,
  usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
});

function renderFrame(encoder) {
  const computePass = encoder.beginComputePass({
    timestampWrites: { querySet, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 },
  });
  computePass.setPipeline(computePipeline);
  computePass.dispatchWorkgroups(1024);
  computePass.end();

  const renderPass = encoder.beginRenderPass({
    colorAttachments: [/* color attachment */],
    timestampWrites: { querySet, beginningOfPassWriteIndex: 2, endOfPassWriteIndex: 3 },
  });
  renderPass.setPipeline(renderPipeline);
  renderPass.drawIndexed(indexCount, 4096);
  renderPass.end();

  encoder.resolveQuerySet(querySet, 0, 4, resolveBuf, 0);
  encoder.copyBufferToBuffer(resolveBuf, 0, readBuf, 0, 4 * 8);
  device.queue.submit([encoder.finish()]);
}

async function readTimings() {
  await readBuf.mapAsync(GPUMapMode.READ);
  const ns = new BigUint64Array(readBuf.getMappedRange());
  const computeMs = Number(ns[1] - ns[0]) / 1e6;
  const renderMs = Number(ns[3] - ns[2]) / 1e6;
  readBuf.unmap();
  return { computeMs, renderMs };
}
```

使用 timestamp query 有幾個務必遵守的規則。首先，`resolveBuf` 必須同時具備 `QUERY_RESOLVE` 與 `COPY_SRC`；`readBuf` 則需 `COPY_DST | MAP_READ`，且不能與其他用途混用。其次，`mapAsync` 是非同步操作，千萬不要在每幀`await` 它再繼續下一幀，否則 CPU 會被 GPU 拖住、反而制造卡頓；正確做法是每隔若干幀讀取一次，或保留兩個 read buffer 輪流使用。最後，並非所有瀏覽器與裝置都支援 `timestamp-query`，上線時應以 `adapter.features.has('timestamp-query')` 檢查，未提供時退回以 `performance.now()` 量測 CPU 幀時間。

除了量測，別忘了第 9 章累積的最佳化手法：以實例化把數千次 draw 合併成一次、用 mipmap 降低遠處貼圖的採樣頻寬、在計算 pass 先做視錐剔除再只繪製可見實例、並避免在片元著色器做過度昂貴的分支。驗收則建議整理成一張檢查表：功能正確（光照、貼圖、粒子重生都符合預期）、效能達標（上表數值全數通過）、資源乾淨（`destroy()` 不再使用的緩衝與貼圖）、相容性（在支援與不支援 timestamp 的環境都能運行），四項皆過才算真正交付。

:::tip[💡 小技巧]
把每幀的 `computeMs`、`renderMs` 與總幀時間畫成堆疊長條圖，連續觀察幾十幀，占時最長的那一段會立刻浮現。先集中精力處理最大的一塊，往往比到處微調常數有效十倍。
:::

:::warning[⚠️ 常見錯誤]
忘記在 `requestDevice` 的 `requiredFeatures` 加入 `'timestamp-query'` 就建立 querySet，會直接擲出驗證錯誤；另一個失誤是在 `mapAsync` 尚未完成時就呼叫 `getMappedRange()`，或同一個 `readBuf` 仍處於 mapped 狀態就再提交複製指令。請務必 `await mapAsync` → 讀取 → `unmap()`，再於下一輪重用該緩衝。
:::

:::example[📝 例題 1：判讀幀預算並排定優先順序]
**題目**：某次量測得到 compute 3.2 ms、main render 9.1 ms、後製 1.2 ms，總 GPU 時間 13.5 ms，目標為 60 fps（16.67 ms）。請計算剩餘裕度、找出主要瓶頸並給出優化建議。

**步驟**：

1. 剩餘裕度 = 16.67 − 13.5 = 3.17 ms。
2. 各 pass 占比：render 9.1 / 13.5 ≈ 67%，compute 3.2 / 13.5 ≈ 24%，後製 1.2 / 13.5 ≈ 9%。
3. 主要瓶頸是 main render，因已達 60 fps 但裕度偏小，提升實例數或解析度前應先騰出空間。
4. 建議：先確認 mipmap 與剔除是否啟用、減少貼圖採樣次數或降低不必要的 overdraw，再回頭量測。

**解答**：尚餘 3.17 ms，最大瓶頸為占 67% 的 main render。雖然目前通過 60 fps，但為留給場景擴充空間，應優先對渲染 pass 做 mipmap、剔除與 overdraw 優化，而非先動 compute。
:::

:::example[📝 例題 2：用對照實驗分辨瓶頸]
**題目**：把實例數從 4096 增至 16384 後，幀時間由 13.5 ms 升到 21 ms。請設計兩組對照實驗，判斷是頻寬／fragment 瓶頸還是頂點／提交瓶頸。

**步驟**：

1. 實驗 A（固定實例數 16384，將解析度從 1080p 降到 540p）：若幀時間大幅下降，代表片元數量或貼圖頻寬主導，屬 fragment／bandwidth 瓶頸。
2. 實驗 B（固定 1080p，把實例數維持 4096 但增加每個實例的頂點數）：若幀時間明顯上升，代表頂點處理或三角形組裝主導。
3. 交叉比對：若 A 有效而 B 影響小，應優化 mipmap、貼圖格式與 overdraw；若 B 有效，應簡化網格或加入 LOD。
4. 輔以 timestamp 結果確認是 render 而非 compute 增長，避免誤判方向。

**解答**：透過「只改解析度」與「只改幾何量」的單變因對照，即可分離 fragment／頻寬與 vertex 瓶頸，再對症選擇 mipmap 或 LOD 等 optimization，而非盲目下調實例數。
:::

:::quiz[🧠 小測 10-4]
**1. `timestampWrites` 量得的數值單位為何？**
- [x] 奈秒（ns），需除以 1e6 換算成毫秒
- [ ] 毫秒（ms），可直接與 16.67 比較
- [ ] 幀數，需乘以解析度

> 解析：GPU timestamp 以奈秒計，兩個索引相減後除以 1_000_000 才得到毫秒，方便與幀預算對照。

**2. 為什麼不建議在每一幀都 `await readBuf.mapAsync()`？**
- [x] 同步等待會讓 CPU 停下來等 GPU，反而造成卡頓
- [ ] mapAsync 只能呼叫一次
- [ ] 會讓貼圖自動失效

> 解析：mapAsync 是非同步讀回，應間隔若干幀或用雙緩衝輪流讀取，避免阻塞渲染迴圈。

**3. 固定實例數、提高解析度後幀時間明顯上升，最可能是哪一類瓶頸？**
- [x] Fragment／記憶體頻寬瓶頸
- [ ] CPU bind group 建立瓶頸
- [ ] Compute workgroup 數量不足

> 解析：提高解析度只增加片元與貼圖採樣量，不改幾何與提交次數，故耗時上升指向 fragment 或頻寬限制。
:::

:::try[🧪 試試看]
把本章的實例數（4096）與 `workgroup_size`（64）改成可在介面上調整的參數，分別測試 1024、4096、16384 個實例與 32、64、128 的 workgroup 大小。用 `timestampWrites` 記錄每組的 compute 與 render 毫秒數，畫成表格，觀察哪個組合在 1080p 下最接近 16.67 ms 的預算。
:::

:::challenge[🔥 挑戰題]
在現有場景上加入第二盞點光源，並在計算 pass 中實作簡單的視錐剔除：把通過剔除的實例索引以 `atomicAdd` 寫入間接繪製用的可見實例清單，再搭配 `drawIndexedIndirect` 只繪製可見物件。完成後以 10-4 的驗收表逐項量測，確認在 16384 個實例下仍能維持 60 fps，並比較剔除前後的 render 耗時。
:::

:::key[🔑 名詞卡]
**Bind group 分層**：依資源更新頻率分組綁定，讓不變資源重複使用。**Storage buffer**：可大容量、可依索引存取的 GPU 緩衝，適合實例與粒子陣列。**Ping-pong**：兩個緩衝交替讀寫以規避同 pass 的讀寫衝突。**TBN**：由切線、副切線與法線構成的空間基底，用於法線貼圖。**ACES 色調映射**：壓縮高動態範圍至可顯示範圍的近似曲線。**Dispatch workgroups**：以 `dispatchWorkgroups` 派發 workgroup 執行計算著色器。**`workgroupBarrier`**：同步同一 workgroup 內所有 invocation 的共享記憶體階段。**`timestampWrites`**：在 pass descriptor 中記錄 GPU 起訖時間的效能計測機制。**p95 幀時間**：連續樣本中第 95 百分位的幀耗時，用來捕捉偶發卡頓。
:::

:::exam[🏆 大測：第 10 章]
**1. 整合專案設定「1080p、60 fps、4096 實例」的主要目的為何？**
- [x] 把目標化為可驗證的數字，作為資源與優化取捨的依據
- [ ] 讓著色器自動產生
- [ ] 取代 bind group layout

> 解析：明確的量化驗收條件能指引緩衝大小、分層策略與後續調校方向，避免憑感覺開發。

**2. `SceneUniforms` 含 `mat4x4<f32>` 與三個 `vec4<f32>`，其大小為何？**
- [x] 112 bytes
- [ ] 96 bytes
- [ ] 128 bytes

> 解析：64 + 16 × 3 = 112 bytes，且為 16 的倍數，符合 uniform 對齊規則。

**3. 4096 個實例、每個 64 bytes，為何不用 uniform buffer？**
- [x] 總量 256 KiB 超過預設 uniform 綁定上限 64 KiB
- [ ] uniform buffer 無法在頂點階段使用
- [ ] storage buffer 不需要 `usage`

> 解析：storage binding 不受 64 KiB uniform 上限約束，且支援頂點階段隨機索引。

**4. 三個 bind group 的分層依據是什麼？**
- [x] 資源的更新頻率：全域 uniform、不變貼圖、實例陣列
- [ ] 檔案名稱的字母順序
- [ ] 貼圖解析度大小

> 解析：依變動頻率分層可讓大多數綁定在整段動畫中保持不變，減少切換與重建成本。

**5. 頂點著色器為何要對法線做與位置一致的旋轉？**
- [x] 確保光照方向與物體表面朝向同步，亮面隨旋轉移動
- [ ] 讓頂點數減半
- [ ] 產生 mipmap

> 解析：法線若不跟著變換，光照會固定在世界方向，旋轉物體時明暗不正確。

**6. 若實例含非均勻縮放，變換法線的正確矩陣是？**
- [x] model 矩陣 3×3 部分的逆轉置
- [ ] model 矩陣本身
- [ ] 單位矩陣

> 解析：逆轉置能補償非均勻縮放對切線與法線夾角的改變，保持法線垂直表面。

**7. `dpdx`／`dpdy` 的呼叫有什麼限制？**
- [x] 必須位於均勻控制流程，不可放在依賴片元資料的分支中
- [ ] 只能在頂點著色器使用
- [ ] 必須搭配 `atomicAdd`

> 解析：螢幕空間導數由 2×2 像素區塊共同計算，分支不一致會使結果未定義。

**8. 粒子 ping-pong 的主要目的是什麼？**
- [x] 避免同 pass 內對同一緩衝讀寫重疊，並保留上一幀狀態
- [ ] 讓粒子自動變色
- [ ] 減少 workgroup 數量

> 解析：WebGPU 禁止重疊的可寫入綁定，兩個緩衝交替可安全讀舊寫新，也方便積分計算。

**9. 65536 個粒子搭配 `@workgroup_size(128)`，需要幾個 workgroup？**
- [x] 512
- [ ] 128
- [ ] 1024

> 解析：65536 ÷ 128 = 512，未超過單維上限，一維 dispatch 即可覆蓋全部粒子。

**10. 量測後發現 GPU 總時間僅 6 ms 但畫面仍不流暢，下一步應檢查什麼？**
- [x] CPU 端的資源建立、`mapAsync` 同步等待與 JavaScript 迴圈
- [ ] 直接把粒子數減半
- [ ] 提高 `workgroup_size` 到 1024

> 解析：GPU 時間遠低於幀預算卻卡頓，瓶頸通常在 CPU 提交或非同步等待；應先量測 CPU 幀時間再對症優化。
:::
