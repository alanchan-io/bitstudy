---
title: '頂點與片元著色器進階'
order: 3
level: 3
minutes: 20
summary: '從頂點屬性步幅與 @location 對應、插值與 @interpolate 修飾詞，到裁剪空間、深度值與 NDC，最後理解多重採樣與抗鋸齒，寫出幾何與畫面邊界都乾淨的著色器。'
---

:::note[📌 本章重點]
頂點著色器決定「東西在哪裡」，片元著色器決定「每個像素長什麼樣」，而兩者之間的資料傳遞與座標轉換，則決定了畫面會不會錯位、閃爍或出現鋸齒。本章依序拆解頂點輸入的記憶體佈局、插值規則與 `@interpolate`、裁剪空間與深度的數學，以及多重採樣（MSAA）如何讓邊緣平滑；讀完你將能從緩衝區配置一路除錯到最終像素。
:::

## 3-1 頂點輸入與屬性佈局

GPU 並不認識「位置」「法線」這些名字，它只看見一塊連續位元組。**頂點佈局（vertex layout）** 的工作，就是把這塊位元組切成一個個頂點、再從每個頂點裡切出各個屬性，並告訴著色器哪個 `@location` 對應哪一段。WebGPU 的 `GPUVertexBufferLayout` 用三個參數描述這件事：`arrayStride`（相鄰兩筆頂點起點相差幾個位元組）、`stepMode`（`'vertex'` 或 `'instance'`）與 `attributes`（屬性陣列，每項含 `shaderLocation`、`offset`、`format`）。

`format` 同時決定資料型別與大小，例如 `float32x3` 是三個 32 位元浮點數（12 位元組）、`float32x2` 是 8 位元組、`unorm8x4` 是四個無號 8 位元整數並正規化到 `[0, 1]`。屬性之間可以留白（padding），而 `arrayStride` 必須至少大於最後一個屬性的 `offset + size`。最常見的效能陷阱是用「結構陣列（AoS）」存放緊湊但對齊不佳的資料，或爲了省力為每個屬性開一個獨立緩衝區，造成額外的 bind 與頻寬開銷；現代 GPU 多半偏好把位置、法線、UV 交錯放在同一個緩衝區（interleaved），一次讀取就能取得全部屬性。

| 格式 | 每個元素的元件數 | 位元組數 | 典型用途 |
| --- | --- | --- | --- |
| `float32` / `float32x2` / `float32x3` / `float32x4` | 1 / 2 / 3 / 4 | 4 / 8 / 12 / 16 | 位置、法線、UV、切線 |
| `float16x2` / `float16x4` | 2 / 4 | 4 / 8 | 節省頻寬的 UV 或壓縮法線 |
| `unorm8x4` / `snorm8x4` | 4 | 4 | 顏色、量化法線 |
| `uint32` / `uint32x4` | 1 / 4 | 4 / 16 | 索引、material ID、位元遮罩 |

下面的範例建立一個交錯存放 `position(vec3f)` 與 `uv(vec2f)` 的頂點緩衝區，步幅為 20 位元組，並把兩個屬性分別接到 `@location(0)` 與 `@location(1)`。注意 `Float32Array` 的長度是「頂點數 × 5」，而不是「頂點數 × 2」：

```js
// Interleaved layout: [px, py, pz, u, v] * vertexCount
const vertexData = new Float32Array([
  -0.5, -0.5, 0,  0, 0,
   0.5, -0.5, 0,  1, 0,
   0.0,  0.5, 0,  0.5, 1,
]);
const vertexBuffer = device.createBuffer({
  size: vertexData.byteLength,
  usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(vertexBuffer, 0, vertexData);

const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: {
    module,
    entryPoint: 'vs_main',
    buffers: [{
      arrayStride: 5 * 4, // 20 bytes per vertex
      attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x3' },
        { shaderLocation: 1, offset: 12, format: 'float32x2' },
      ],
    }],
  },
  primitive: { topology: 'triangle-list' },
  fragment: { module, entryPoint: 'fs_main', targets: [{ format: presentationFormat }] },
});
```

若著色器宣告了 `@location(0) pos: vec3f`，但管線沒有提供對應的 `shaderLocation: 0` 屬性，管線建立就會失敗；反之，緩衝區裡多送了著色器沒宣告的屬性則會被忽略。除錯時先對照 `shaderLocation`、`offset` 與 `arrayStride` 三項，通常就能找出「模型歪掉」或「UV 全擠在角落」的根因。

:::tip[💡 小技巧]
把頂點結構的 `Float32Array` 長度除以 `arrayStride / 4`，就能立刻驗證頂點數是否正確；若算出來不是整數，代表資料陣列或步幅至少有一邊寫錯了。
:::

:::warning[⚠️ 常見錯誤]
別把 `arrayStride` 寫成「單一屬性的大小」。它必須是「相鄰兩筆頂點起點的距離」，包含所有屬性與對齊留白。另外 `stepMode: 'instance'` 會讓該緩衝區的資料按「實例」而非「頂點」推進，誤用會讓每個頂點拿到錯誤的實例資料。
:::

:::example[📝 例題 1：算出正確的步幅與偏移量]
**題目**：一個頂點依序存放 `position: float32x3`、`normal: float32x3`、`uv: float16x2`，三者緊密排列且不需要額外對齊。請計算 `arrayStride` 與三個屬性的 `offset`，並寫出 100 個頂點所需的 `Float32Array` 長度（假設以 float32 儲存，float16 部分先以兩個 float32 佔位）。

**步驟**：

1. `position`：offset 0，12 位元組。
2. `normal`：offset 12，12 位元組。
3. `uv`：offset 24，若以 `float16x2` 為 4 位元組，緊密排列時 stride = 28；若暫以 float32x2 佔位則為 8 位元組，stride = 32。
4. 以 `float16x2` 正式版計，100 個頂點共 2800 位元組。

**解答**：`arrayStride: 28`，屬性分別為 `{ shaderLocation: 0, offset: 0, format: 'float32x3' }`、`{ shaderLocation: 1, offset: 12, format: 'float32x3' }`、`{ shaderLocation: 2, offset: 24, format: 'float16x2' }`。注意 `float16x2` 的 4 位元組需由 2 位元組對齊的 Uint16 資料填充，不能直接用 Float32Array 擺放；若先以 `float32x2` 簡化，則 stride 為 32、共 3200 位元組。關鍵是 stride 必須等於所有屬性大小總和（含對齊），offset 則是各屬性在單筆頂點內的起點。
:::

:::example[📝 例題 2：找出頂點位置錯位的的原因]
**題目**：一個三角形應該是正三角形，畫出來卻被拉成細長條。檢查發現 `arrayStride` 設為 12（只算了 position 的 3 個 float），但緩衝區實際交錯存放了 position(3) + uv(2) 共 5 個 float。請說明畫面為何變形，以及如何修正。

**步驟**：

1. GPU 依 `arrayStride = 12` 解讀，會把第 0、1、2 個 float 當作第一個頂點的位置。
2. 下一個頂點從位元組 12 開始，正好是第一個頂點的 UV 與第二個頂點的 x，資料完全錯位。
3. 把 `arrayStride` 改為 `5 * 4 = 20`，並為 UV 加上 `shaderLocation: 1, offset: 12, format: 'float32x2'`。
4. 重新驗證頂點數：`vertexData.byteLength / 20` 應為整數。

**解答**：步幅少算了 UV 的 8 位元組，導致每個後續頂點都從錯誤的位元組起讀。修正為 `arrayStride: 20` 並補上 UV 屬性描述後，三個頂點才會被正確對齊成正三角形。
:::

:::quiz[🧠 小測 3-1]
**1. `GPUVertexBufferLayout` 中的 `arrayStride` 代表什麼？**
- [x] 相鄰兩筆頂點資料起點之間的位元組數
- [ ] 單一頂點屬性的大小
- [ ] 整個緩衝區的總位元組數

> 解析：步幅是 GPU 用來跳到下一筆頂點的距離，必須包含所有屬性與對齊留白，不能只算其中一個屬性。

**2. `format: 'unorm8x4'` 的資料進入著色器時會如何呈現？**
- [x] 四個 8 位元無號整數被正規化為 `[0, 1]` 的浮點向量
- [ ] 直接以 `u32` 整數傳入，不做任何轉換
- [ ] 被當成四個 32 位元浮點數讀取

> 解析：`unorm` 代表 unsigned normalized，硬體會將 0–255 映射到 0.0–1.0，適合存放顏色等資料。

**3. 若著色器宣告 `@location(0)` 與 `@location(1)`，但管線只提供 `shaderLocation: 0`，結果為何？**
- [x] 管線建立或驗證失敗，因為有屬性未被提供
- [ ] 缺少的屬性自動補零，畫面正常
- [ ] 系統自動從相鄰緩衝區猜測資料

> 解析：著色器所需的每一個 `@location` 都必須由頂點佈局明確對應；多送未宣告的屬性可被忽略，少送則會失敗。
:::

## 3-2 變數插值與 @location／@interpolate

頂點著色器輸出到片元著色器輸入之間的資料，會經由光柵化硬體在三角形內插值。WGSL 以 `@location(n)` 配對兩端的變數，並要求型別一致（或可合法轉換）；`@builtin(position)` 則是特殊的內建變數，在頂點階段代表裁剪空間座標，在片元階段代表視窗座標，不能當成一般插值變數傳遞。

預設插值方式是**透視正確（perspective-correct）的線性插值**，也就是以 `1/w` 加權，讓貼圖在遠近傾斜表面上不扭曲。修飾詞 `@interpolate(...)` 可以改變這項行為：第一個參數選 `perspective` 或 `linear`（忽略透視除法的線性插值，偶用於特殊螢幕空間效果）；第二個參數選 `center`（在像素中心取樣，預設）、`centroid`（在像素與圖元交集內取樣，避免邊緣越界）、`sample`（每個多重採樣位置各取值，需搭配 MSAA）；此外 `@interpolate(flat)` 表示完全不插值，直接把「觸發該片元的某個頂點」的值整面共用，適合 material ID、面法線或實例編號。

| 修飾詞 | 插值行為 | 典型用途 |
| --- | --- | --- |
| 預設（`@location(n)`） | perspective + center | UV、平滑法線、顏色 |
| `@interpolate(flat)` | 不插值，整面單一值 | 材質編號、面 ID、flat 法線 |
| `@interpolate(perspective, centroid)` | 透視正確，取樣點限制在圖元交集中 | 避免邊緣 UV 越界的貼圖 |
| `@interpolate(linear, sample)` | 線性且逐採樣點取值 | 特殊螢幕空間或 MSAA 實驗 |
| `@builtin(sample_index)` | 非插值，指出目前採樣點編號 | 手動解析 MSAA 覆蓋 |

下面的 WGSL 展示如何混用多種插值方式：UV 用預設透視插值，材質編號用 `flat`，位置另傳一份給片元著色器以計算視角方向：

```wgsl
struct VSOut {
  @builtin(position) clipPos: vec4f,
  @location(0) uv: vec2f,
  @location(1) worldPos: vec3f,
  @location(2) @interpolate(flat) materialId: u32,
};

@vertex
fn vs_main(@location(0) pos: vec3f,
           @location(1) uv: vec2f,
           @location(2) @builtin(vertex_index) vid: u32) -> VSOut {
  var out: VSOut;
  out.clipPos = vec4f(pos, 1.0);
  out.uv = uv;
  out.worldPos = pos;
  out.materialId = vid % 2u; // flat: same value across the triangle
  return out;
}

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  let base = select(vec3f(0.2, 0.6, 0.9), vec3f(0.9, 0.6, 0.2), in.materialId == 1u);
  return vec4f(base, 1.0);
}
```

一個容易忽視的規則是：**整數型別的插值變數必須標記 `@interpolate(flat)`**，因為硬體無法對整數做分數插值。若把 `u32` 或 `i32` 標成 `@location` 卻忘了 `flat`，著色器模組會直接報錯；需要跨越頂點與片元傳遞整數資料時，`flat` 不是效能選項，而是語法要求。

:::tip[💡 小技巧]
除錯插值問題時，先把 UV 直接當顏色輸出（`vec4f(in.uv, 0.0, 1.0)`）：若紅綠色塊在三角形內平滑漸變，代表透視插值正常；若出現扭曲或邊界跳變，再回頭檢查 `@interpolate` 與Clip空間的 w 值。
:::

:::warning[⚠️ 常見錯誤]
把 `@builtin(position)` 從頂點著色器直接拿去與片元著色器的 `@builtin(position)` 混用。前者是裁剪空間（x、y 約在 `[-w, w]`），後者已是視窗像素座標（原點在左上角），兩者數值完全不同；想傳裁剪空間給片元，應另設 `@location` 變數。
:::

:::example[📝 例題 1：為何整數屬性編譯失敗]
**題目**：某段 WGSL 在頂點輸出 `@location(3) materialId: u32`，片元輸入也寫 `@location(3) materialId: u32`，卻收到「integer interpolation requires flat」的錯誤。該如何修正？若確實需要每個像素不同的材質索引，又該怎麼做？

**步驟**：

1. 整數無法做分數插值，WGSL 要求所有整數型別的 `@location` 變數都加上 `@interpolate(flat)`。
2. 在頂點輸出與片元輸入兩端同時加上 `@interpolate(flat)`（兩端修飾詞需一致）。
3. 若需要逐像素不同的材質，應把材質索引放進紋理（例如 material atlas 或每像素資料紋理），由片元著色器依 UV 取樣，而不是靠頂點整數插值。
4. 若每個三角形只有一種材質，`flat` 正是最合適也最省頻寬的做法。

**解答**：補上 `@location(3) @interpolate(flat) materialId: u32` 即可通過編譯，並讓整個三角形共用同一個初始值。需要逐像素變化時，改用紋理或 storage buffer 查表，而非試圖插值整數。
:::

:::example[📝 例題 2：選擇適合的插值修飾詞]
**題目**：一個貼圖的三角形在靠近螢幕邊緣時，UV 偶出現 1.02 之類略超出 `[0, 1]` 的值，取樣時產生細線。可用選項有 `perspective, center`、`perspective, centroid`、`flat`。請選出最合適者並說明理由。

**步驟**：

1. `center` 在像素中心取樣，即使該中心落在三角形外（只要像素被覆蓋），插值出的 UV 可能略微越界。
2. `centroid` 把取樣點限制在「像素與三角形交集」內，能避免邊緣的 UV 溢出。
3. `flat` 會讓整面 UV 相同，貼圖完全變形，不適用。
4. 因此選 `perspective, centroid`。

**解答**：使用 `@interpolate(perspective, centroid)` 並在頂點與片元兩端一致宣告。它保留貼圖所需的透視正確插值，同時把取樣位置收進圖元內部，消除邊緣溢出造成的細線。
:::

:::quiz[🧠 小測 3-2]
**1. WGSL 中整數型別的插值變數必須加上哪個修飾詞？**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(sample_index)`

> 解析：整數不能做分數插值，WGSL 強制要求整數 `@location` 變數使用 `flat`。

**2. 預設的 `@location` 插值方式是什麼？**
- [x] 透視正確（perspective-correct）且在像素中心取樣
- [ ] 完全不插值
- [ ] 忽略 w 的螢幕空間線性插值

> 解析：預設為 perspective + center，可避免傾斜表面上的貼圖扭曲。

**3. 頂點著色器與片元著色器的 `@builtin(position)` 有什麼差異？**
- [x] 前者是裁剪空間座標，後者是視窗像素座標
- [ ] 兩者完全相同，只是名稱不同
- [ ] 前者是 UV，後者是深度

> 解析：頂點階段的 position 是裁剪空間 `vec4f`，片元階段則已變換為以左上角為原點的視窗座標。
:::

## 3-3 座標系、裁剪空間與深度

從模型本地座標到最終像素，頂點會經歷一連串變換：**模型矩陣**把物體放到世界空間，**視角矩陣**把世界轉到相機空間，**投影矩陣**把相機空間的視錐壓成裁剪空間（clip space）。WebGPU 的裁剪空間與 OpenGL 不同：x、y 的範圍是 `[-w, w]`，而 **z 的範圍是 `[0, w]`**（NDC 的 z 為 `[0, 1]`），不是 `[-w, w]`。這意味著移植 OpenGL／Vulkan 以外的舊投影矩陣時，最常出現「深度全被裁掉」或「物體前後顛倒」的問題。

透視除法（將 `clipPos.xyz / clipPos.w`）得到**標準化裝置座標（NDC）**：x、y 落在 `[-1, 1]`，z 落在 `[0, 1]`。接著由視口變換映射到像素座標，y 軸向下（WebGPU 的 NDC y 向上，視口轉換時翻轉），z 則直接交給深度緩衝區。深度測試的比較函式由 `depthCompare` 指定，常見為 `'less'`（越靠近相機越通過）；想畫「越遠越通過」的反向 Z（reverse-Z）技巧時，則改用 `'greater'` 並把清除值設為 0.0，配合浮點深度格式可大幅提升遠處精度。

投影矩陣的 `w` 分量保留了深度資訊：透視投影會把 `clipPos.w = -viewPos.z`（相機前方為正），因此**頂點著色器輸出時必須寫入正確的 w**，不能偷懶填 `1.0`，否則透視除法與裁剪都不會正確發生。正交投影的 w 則固定為 1，沒有近大遠小的效果。

| 空間／座標 | 範圍 | 由誰產生 | 常見用途 |
| --- | --- | --- | --- |
| 模型空間 | 任意 | 網格資料 | 幾何定義、局部運算 |
| 世界空間 | 任意 | 模型矩陣 | 光照、物理、場景配置 |
| 相機（視角）空間 | 相機前方 z > 0（依慣例） | 視角矩陣 | 視錐裁剪、距離計算 |
| 裁剪空間 | x,y ∈ [-w,w]，z ∈ [0,w] | 投影矩陣 | 硬體裁剪、透視除法 |
| NDC | x,y ∈ [-1,1]，z ∈ [0,1] | 透視除法 | 視口映射 |
| 視窗空間 | 像素座標，原點左上角 | 視口變換 | 光柵化、片元 `@builtin(position)` |

下面的 WGSL 示範左手系、深度 `[0, 1]` 的透視投影矩陣建構；把它與 `mat4x4f` 的欄主序（column-major）配置一起看，能避免常見的轉置錯誤：

```wgsl
fn perspectiveWebGPU(fovY: f32, aspect: f32, near: f32, far: f32) -> mat4x4f {
  let f = 1.0 / tan(fovY * 0.5);
  let nf = 1.0 / (near - far);
  // Column-major: WebGPU uses clip z in [0, w]
  return mat4x4f(
    vec4f(f / aspect, 0.0, 0.0, 0.0),
    vec4f(0.0, f, 0.0, 0.0),
    vec4f(0.0, 0.0, far * nf, -1.0),
    vec4f(0.0, 0.0, far * near * nf, 0.0),
  );
}
```

深度緩衝區的格式也要一併考慮：`depth24plus` 與 `depth32float` 是常見選擇，前者省記憶體、後者精度高且適合 reverse-Z。若管線宣告了 `depthStencil` 卻未在 render pass 附上 `depthStencilAttachment`，或直接把 `depthCompare` 寫成 `'always'` 卻又開啟深度寫入，畫面很容易出現「後畫的蓋住先畫的」或深度始終不更新的問題。

:::tip[💡 小技巧]
用一個紅色近平面方塊與一個藍色遠平面方塊測試深度：若藍色永遠蓋住紅色，先檢查 `depthCompare`（是否誤設 `'greater'` 但清除值為 1.0），再檢查投影矩陣的 z 欄是否落在 `[0, w]`。
:::

:::warning[⚠️ 常見錯誤]
直接把 OpenGL 的 `[-1, 1]` 深度投影矩陣搬進 WebGPU。結果是近處一半的幾何被裁掉、深度精度浪費，且物體前後關係錯亂。另一個常見錯誤是忘記在頂點著色器把 `clipPos.w` 設為 `-viewPos.z`，造成透視除法失效。
:::

:::example[📝 例題 1：檢查一個裁剪空間的頂點]
**題目**：相機空間中某點為 `viewPos = (0, 0, -10, 1)`（相機朝 -z 看），使用上述 `perspectiveWebGPU` 且 `near = 1, far = 100`。請算出該點的裁剪空間 z 與 w，以及 NDC z，並判斷是否在 `[0, 1]` 內。

**步驟**：

1. `nf = 1 / (1 - 100) = -1/99`，`far * nf = -100/99`，`far * near * nf = -100/99`。
2. `clipZ = (far * nf) * (-10) + (far * near * nf) * 1 = (-100/99)(-10) - 100/99 = 900/99 ≈ 9.09`。
3. `clipW = -viewPos.z = 10`。
4. `ndcZ = clipZ / clipW = 9.09 / 10 ≈ 0.909`，落在 `[0, 1]`，因此該點通過深度裁剪。

**解答**：`clipZ ≈ 9.09`、`clipW = 10`、`ndcZ ≈ 0.909`。若問「near 平面的 NDC z 是否為 0」，答案是是：代入 `viewPos.z = -1` 得 `clipZ = 0`；`far` 代入 `-100` 得 `clipZ = 100 = clipW`，NDC z 為 1。這正是 WebGPU `[0, 1]` 深度的驗證方式。
:::

:::example[📝 例題 2：移植 OpenGL 投影後物體消失了一半]
**題目**：團隊把 OpenGL 的透視投影矩陣直接用在 WebGPU，結果靠近相機的物體被裁掉，遠處物體的深度也異常。請指出根因與修正方向。

**步驟**：

1. OpenGL 的裁剪 z 範圍是 `[-w, w]`，WebGPU 是 `[0, w]`；兩者 z 平移項不同。
2. 在 OpenGL 矩陣中，靠近 near 的點會得到負的 clipZ，在 WebGPU 直接被 `0 <= z <= w` 裁掉。
3. 改用 WebGPU 版本的投影矩陣，讓 near 映射到 `z = 0`、far 映射到 `z = w`。
4. 同步確認 `depthClearValue`、`depthCompare`（`'less'` 或 reverse-Z 的 `'greater'`）與深度格式一致。

**解答**：根因是深度範圍約定不同。把投影矩陣的第三欄改為 WebGPU 的 `[0, 1]` 形式（見本節範例），深度裁剪與精度便會恢復正常；若原本使用 reverse-Z，則同時把清除值改為 0.0 並使用 `depth32float`。
:::

:::quiz[🧠 小測 3-3]
**1. WebGPU 的裁剪空間 z 範圍為何？**
- [x] `[0, w]`，透視除法後 NDC z 為 `[0, 1]`
- [ ] `[-w, w]`，NDC z 為 `[-1, 1]`
- [ ] `[0, 1]` 且與 w 無關

> 解析：WebGPU 採用 `[0, w]` 的裁剪 z，與 OpenGL 的 `[-w, w]` 不同，移植投影矩陣時最需留意。

**2. 透視投影下，頂點著色器輸出的 `clipPos.w` 通常等於什麼？**
- [x] 相機空間深度 `-viewPos.z`（相機前方為正）
- [ ] 永遠是 1.0
- [ ] 螢幕寬度除以高度

> 解析：透視除法需要 w 保留深度以產生近大遠小，因此 w 設為正的相機前方距離；正交投影才固定為 1。

**3. 想使用 reverse-Z 提升遠處深度精度，應如何設定深度測試？**
- [x] `depthCompare: 'greater'`，並把 `depthClearValue` 設為 0.0
- [ ] `depthCompare: 'less'`，清除值設為 1.0
- [ ] 關閉深度測試，僅靠繪製順序

> 解析：reverse-Z 讓近處接近 1、遠處接近 0，因此改以「越大越通過」並清除為 0，搭配浮點深度效果最佳。
:::

## 3-4 多重採樣與抗鋸齒

幾何邊緣在光柵化時會被切成一格格的像素，產生階梯狀的**鋸齒（aliasing）**。**多重採樣抗鋸齒（MSAA）** 的做法是讓每個像素在一個圖元內有多個覆蓋採樣點（WebGPU 常見 4×），對每個採樣點各自執行深度測試與覆蓋判斷，再將顏色解析（resolve）成單一像素值。如此一來，斜邊的像素會依實際覆蓋比例混入前景與背景色，邊緣自然平滑，且不必把片元著色器跑四倍——片元著色通常仍只在每個像素執行一次（sample 級著色除外）。

在 WebGPU 中使用 MSAA 需要三處配合：建立 `sampleCount: 4` 的**多重採樣顏色紋理**（以及同樣 `sampleCount: 4` 的深度紋理）作為 render pass 的附件；管線的 `multisample: { count: 4 }` 必須與附件一致；最後在 render pass descriptor 指定 `resolveTarget: context.getCurrentTexture().createView()`，讓硬體在 pass 結束時把多重採樣結果解析到交換鏈紋理。若附件是 4× 但管線仍為 1×，驗證會直接報錯。

| 抗鋸齒方案 | 原理 | 成本 | 適用情境 |
| --- | --- | --- | --- |
| 無 AA（1×） | 每像素單一採樣 | 最低 | 像素風、除錯、離線計算 |
| MSAA 4× | 每像素 4 個覆蓋採樣，解析成單色 | 中等（頻寬與附件上升） | 幾何邊緣為主的 3D 場景 |
| SSAA（超採樣） | 以更高解析度渲染再縮小 | 高（片元數倍增） | 對畫質要求極高、離線渲染 |
| FXAA／SMAA（後製） | 在色票上偵測並平滑邊緣 | 低至中 | 無法使用 MSAA 或延遲渲染 |
| TAA（時間累積） | 跨幀抖動並累積歷史 | 中至高，需處理鬼影 | 即時 3D、大量細線與粒子 |

下面的範例展示建立 4× 顏色與深度附件、設定管線 `multisample`，並以 `resolveTarget` 完成解析的完整流程：

```js
const sampleCount = 4;
const msaaColor = device.createTexture({
  size: [canvas.width, canvas.height],
  sampleCount,
  format: presentationFormat,
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});
const msaaDepth = device.createTexture({
  size: [canvas.width, canvas.height],
  sampleCount,
  format: 'depth24plus',
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});

const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: { module, entryPoint: 'vs_main', buffers: [vertexLayout] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
  multisample: { count: sampleCount },
  fragment: { module, entryPoint: 'fs_main', targets: [{ format: presentationFormat }] },
});

const encoder = device.createCommandEncoder();
const pass = encoder.beginRenderPass({
  colorAttachments: [{
    view: msaaColor.createView(),
    resolveTarget: context.getCurrentTexture().createView(),
    clearValue: { r: 0.05, g: 0.06, b: 0.08, a: 1 },
    loadOp: 'clear',
    storeOp: 'discard', // resolved result is already written to resolveTarget
  }],
  depthStencilAttachment: {
    view: msaaDepth.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',
  },
});
pass.setPipeline(pipeline);
pass.setVertexBuffer(0, vertexBuffer);
pass.draw(3);
pass.end();
device.queue.submit([encoder.finish()]);
```

MSAA 能平滑**幾何邊緣**，卻無法消除**著色器內部的高頻細節**（例如棋盤格貼圖或銳利的程序化花紋），因為片元仍只在像素中心計算一次；這類鋸齒得靠 mipmap、各向異性過濾（第 5 章）或 TAA／FXAA 等後製處理。另一個實務細節是視窗尺寸改變時，必須一併重建 MSAA 紋理，並確保其 `size` 與交換鏈一致，否則會出現解析失敗或畫面拉伸。

:::tip[💡 小技巧]
先以 1× 確認幾何、深度與顏色都正確，再切到 4× 並逐一核對「附件 sampleCount、管線 multisample.count、resolveTarget」三處；三者缺一，畫面最常直接全黑或驗證報錯。
:::

:::warning[⚠️ 常見錯誤]
在 MSAA 附件上把 `storeOp` 設成 `'store'` 卻又提供 `resolveTarget`，雖然合法但白白多存了一份 4× 顏色，浪費頻寬；AMS 平臺上更應使用 `'discard'`。另一個錯誤是隻把顏色附件設為 4×，忘了深度附件也要 `sampleCount: 4`，導致深度測試與覆蓋採樣不匹配。
:::

:::example[📝 例題 1：讓一個三角形邊緣變平滑]
**題目**：一個斜邊三角形以 1× 渲染時階梯明顯。請列出改用 4× MSAA 需要修改的項目，並說明為什麼片元著色器通常不需要改寫。

**步驟**：

1. 建立 `sampleCount: 4` 的顏色紋理與深度紋理，大小與 canvas 一致。
2. 管線加入 `multisample: { count: 4 }`，並讓深度格式與附件一致。
3. render pass 的 `colorAttachments[0]` 設 `view: msaaColor.createView()`、`resolveTarget: context.getCurrentTexture().createView()`、`storeOp: 'discard'`。
4. `depthStencilAttachment.view` 指向 4× 深度紋理，`depthStoreOp: 'discard'`。
5. 視窗 resize 時同步重建兩個 4× 紋理。

**解答**：以上四處設定完成後，硬體會在每個像素取 4 個覆蓋採樣點並在 pass 結束時解析到交換鏈。片元著色器通常不必改寫，因為 WebGPU 預設以像素為單位執行片元著色（而非每個 sample 一次），MSAA 主要影響的是覆蓋與深度解析；只有需要逐 sample 效果的進階著色器才會使用 `@interpolate(..., sample)` 與 `@builtin(sample_index)`。
:::

:::example[📝 例題 2：MSAA 開啟後棋盤格貼圖仍閃爍]
**題目**：開發者開啟 4× MSAA 後，模型斜邊平滑了，但棋盤格花紋在移動時仍出現摩爾紋與閃爍。請解釋原因並給出解法。

**步驟**：

1. MSAA 只增加幾何覆蓋採樣，片元著色在像素中心執行一次，無法平均著色器內的高頻花紋。
2. 棋盤格貼圖在縮小時頻率高於像素採樣率，產生 aliasing 與摩爾紋。
3. 若為紋理，建立完整 mipmap 並使用適當的採樣器過濾（線性／各向異性）。
4. 若為程序化花紋，可在著色器中以 `fwidth()` 做平滑過渡（analytic antialiasing），或搭配 TAA／FXAA 後製。

**解答**：MSAA 解決的是「邊緣覆蓋」，解法則針對「材質頻率」：為紋理生成 mipmap 並開啟過濾，或對程序化圖案用 `fwidth()` 調整銳利度。兩類鋸齒須分開處理，不能期待單靠 MSAA 一次解決。
:::

:::quiz[🧠 小測 3-4]
**1. WebGPU 中使用 4× MSAA 時，下列哪一項不必設為 4？**
- [x] 頂點著色器的輸出變數數量
- [ ] 顏色附件的 `sampleCount`
- [ ] 深度附件的 `sampleCount`
- [ ] 管線的 `multisample.count`

> 解析：MSAA 涉及顏色／深度附件與管線的採樣數設定，與頂點輸出變數數量無關。

**2. `resolveTarget` 的作用是什麼？**
- [x] 把多重採樣附件的結果解析成單一採樣紋理（通常是交換鏈）
- [ ] 把深度緩衝區複製到 CPU
- [ ] 重新建立頂點緩衝區

> 解析：硬體在 render pass 結束時將 4× 覆蓋結果解析到 `resolveTarget`，供後續顯示或取樣。

**3. MSAA 無法直接消除下列哪一種鋸齒？**
- [x] 高頻棋盤格貼圖在縮小產生的摩爾紋
- [ ] 三角形斜邊的階梯狀邊緣
- [ ] 多邊形輪廓的鋸齒

> 解析：MSAA 處理幾何覆蓋；貼圖或程序化花紋的高頻鋸齒需靠 mipmap、各向異性過濾或後製抗鋸齒。
:::

:::try[🧪 試試看]
在同一個三角形程式中，先以 1× 渲染並截圖，再依 3-4 的步驟改成 4× MSAA，比較斜邊的差異。接著把 `@interpolate(perspective, center)` 改為 `@interpolate(perspective, centroid)`，觀察貼圖在三角形邊界的細線是否消失；最後把一個 `@location` 整數改為未加 `flat`，讀取編譯錯誤訊息，確認自己能立刻說出原因。
:::

:::challenge[🔥 挑戰題]
建立一個交錯存放 `position(vec3f)`、`normal(vec3f)`、`uv(vec2f)` 的緩衝區，刻意把 `arrayStride` 寫錯（例如漏算 uv 的 8 位元組）並記錄畫面症狀；再修正為 14（若 uv 為 float16x2）或 32（若 uv 為 float32x2），並以 `byteLength / arrayStride` 驗證頂點數。接著加入 4× MSAA 與 `depth32float`，用近／遠兩個方塊確認深度順序正確，寫下三步排查筆記。
:::

:::key[🔑 名詞卡]
**頂點佈局（vertex layout）**：描述緩衝區中頂點步幅、屬性偏移量與格式的設定。**arrayStride**：相鄰兩筆頂點起點的位元組距離。**交錯存放（interleaved）**：把多個屬性放在同一個緩衝區的單筆頂點內。**@location**：配對頂點輸出與片元輸入變數的屬性編號。**插值（interpolation）**：硬體在三角形內為片元計算變數值的過程。**@interpolate(flat)**：不插值、整面共用同一值的修飾詞。**centroid**：取樣點限制在像素與圖元交集內的插值位置。**裁剪空間（clip space）**：投影後、透視除法前的座標空間，WebGPU 的 z 為 `[0, w]`。**NDC**：透視除法後的標準化裝置座標，z 為 `[0, 1]`。**透視除法**：將 clip 座標除以 w 得到 NDC。**MSAA**：多重採樣抗鋸齒，以多個覆蓋採樣點平滑幾何邊緣。**resolveTarget**：接收多重採樣解析結果的單一採樣紋理。
:::

:::exam[🏆 大測：第 3 章]
**1. 頂點緩衝區交錯存放 `float32x3` 位置與 `float32x2` UV，正確的 `arrayStride` 為何？**
- [x] 20 位元組
- [ ] 12 位元組
- [ ] 8 位元組

> 解析：步幅是相鄰兩筆頂點起點的距離，需包含 12 位元組位置與 8 位元組 UV，共 20 位元組。

**2. 著色器宣告 `@location(2) id: u32`，必須加上哪個修飾詞才能通過編譯？**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(vertex_index)`

> 解析：整數無法做分數插值，WGSL 強制要求整數插值變數使用 `flat`。

**3. 預設的 `@location` 插值採用的方式是？**
- [x] 透視正確插值，並在像素中心取樣
- [ ] 不插值
- [ ] 線性插值且 ignore w

> 解析：預設為 perspective + center，可避免傾斜表面上的貼圖扭曲。

**4. WebGPU 裁剪空間的 z 範圍是？**
- [x] `[0, w]`
- [ ] `[-w, w]`
- [ ] `[0, 1]` 且與 w 無關

> 解析：WebGPU 使用 `[0, w]`，NDC z 為 `[0, 1]`，與 OpenGL 的 `[-w, w]` 不同。

**5. 透視投影下，頂點著色器應如何設定 `clipPos.w`？**
- [x] 設為正的相機前方距離（如 `-viewPos.z`）
- [ ] 固定為 1.0
- [ ] 設為 0.0

> 解析：透視除法需要 w 保留深度；固定 1.0 會讓近大遠小與裁剪失效。

**6. 使用 reverse-Z 時，深度清除值與比較函式應為？**
- [x] `depthClearValue: 0.0`、`depthCompare: 'greater'`
- [ ] `depthClearValue: 1.0`、`depthCompare: 'less'`
- [ ] `depthClearValue: 0.5`、`depthCompare: 'always'`

> 解析：reverse-Z 讓近處接近 1、遠處接近 0，因此以「越大越通過」並清除為 0。

**7. 開啟 4× MSAA 時，下列哪項設定是多餘或錯誤的？**
- [x] 把頂點輸出變數數量乘以 4
- [ ] 顏色附件 `sampleCount: 4`
- [ ] 深度附件 `sampleCount: 4`
- [ ] 管線 `multisample: { count: 4 }`

> 解析：MSAA 隻影響附件採樣數與管線設定，不改變著色器變數數量。

**8. render pass 中的 `resolveTarget` 指向什麼？**
- [x] 用來接收 4× 解析結果的單一採樣紋理（如交換鏈）
- [ ] 另一個 4× 深度紋理
- [ ] CPU 可讀取的暫存緩衝區

> 解析：硬體在 pass 結束時把多重採樣結果解析到 `resolveTarget`。

**9. 邊緣 UV 偶爾越界造成細線，應考慮哪個插值修飾詞？**
- [x] `@interpolate(perspective, centroid)`
- [ ] `@interpolate(flat)`
- [ ] 移除 `@location`

> 解析：`centroid` 把取樣點限制在像素與圖元交集內，可避免邊緣插值越界。

**10. MSAA 開啟後，棋盤格貼圖縮小時仍閃爍，最有效的解法是？**
- [x] 建立 mipmap 並使用適當過濾，或對程序化花紋用 `fwidth()` 平滑
- [ ] 把 MSAA 從 4× 提高到 16× 即可完全解決
- [ ] 關閉深度測試

> 解析：MSAA 處理幾何覆蓋，貼圖高頻鋸齒需靠 mipmap／過濾／後製等其他手段。
:::
