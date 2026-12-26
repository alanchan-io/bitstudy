---
title: '計算著色器入門'
order: 7
level: 3
minutes: 20
summary: '從渲染管線過渡到計算管線，理解 workgroup、local_invocation_id 與 dispatchWorkgroups 的對應關係，掌握 workgroup 共享記憶體與 workgroupBarrier 同步，並實作第一個 GPU 向量加法程式。'
---

:::note[📌 本章重點]
前面六章都在「畫圖」：頂點進、片元出，最後落到位元組或畫面。本章把視角翻過來——GPU 不一定要輸出像素，它也能純粹當成一台大規模平行計算引擎。你會先比較計算管線與渲染管線的差異，接著搞懂 workgroup 與執行緒索引的對應、共享記憶體與屏障同步，最後親手寫出第一個在 GPU 上平行執行的向量加法程式。
:::

## 7-1 從渲染到計算：管線差異

回顧前幾章，一條**渲染管線**（render pipeline）由一連串階段串成：頂點提取與頂點著色器決定幾何位置，接著是固定功能的細分、裁剪、光柵化，再由片元著色器計算每個像素的顏色，最後通過深度與混合等固定功能階段寫入顏色附件。這條路徑的起點是 `draw()` 或 `drawIndexed()`，終點幾乎總是某個 `GPUTexture` 附件；即使你不打算顯示結果，也得準備一個離屏紋理來接住輸出。

**計算管線**（compute pipeline）把這套包袱全都卸下。它只有一個可程式化階段——`@compute` 著色器，沒有頂點輸入、沒有光柵化、沒有顏色附件，也不需要深度或混合狀態。 驅動它的指令不是 draw，而是 `dispatchWorkgroups(x, y, z)`：你告訴 GPU 要啟動多少個 workgroup，每個 workgroup 再展開成若干個平行執行的 invocation（執行緒）。資料進出不再靠屬性與附件，而是靠 `var<storage>` 儲存緩衝區與儲存紋理；因此計算著色器既能讀也能寫同一份緩衝區，非常適合承載數值模擬、影像後製、歸約、排序前置處理等通用計算（GPGPU）工作。

建立計算管線的 API 比渲染管線精簡：`device.createComputePipeline({ layout, compute: { module, entryPoint } })` 只需指定著色器模組與入口點，不必提供 `vertex`、`primitive`、`fragment` 等一整套描述。執行時則開一段 `GPUComputePassEncoder`（`encoder.beginComputePass()`），綁定管線與 bind group 後呼叫 `dispatchWorkgroups`，`end()` 之後與渲染 pass 放進同一個 `GPUCommandBuffer` 一起 `queue.submit()`。也就是說，計算與渲染可以無縫交錯：先由計算 pass 更新粒子位置，再由渲染 pass 把粒子畫出來，全程資料留在 GPU，不必繞回 CPU。

| 比較項目 | 渲染管線 | 計算管線 |
| --- | --- | --- |
| 建立 API | `createRenderPipeline` | `createComputePipeline` |
| 可程式化階段 | 頂點、片元（可選細分／mesh） | 僅 `@compute` 一個階段 |
| 觸發指令 | `draw()` / `drawIndexed()` | `dispatchWorkgroups(x, y, z)` |
| 固定功能階段 | 光柵化、裁剪、混合、深度測試 | 無 |
| 輸出目標 | 顏色／深度附件（紋理） | `var<storage>` 緩衝區或儲存紋理 |
| 執行緒索引 | `@builtin(vertex_index)` 等 | `@builtin(global_invocation_id)` 等 |
| 典型用途 | 繪製幾何與畫面 | 平行數值運算、資料轉換 |

下面的程式示範建立計算管線並在 compute pass 中分派工作。注意 `dispatchWorkgroups` 的參數是 **workgroup 數量**，不是執行緒總數，這個差別是初學者最常踩的第一個坑。

```js
const module = device.createShaderModule({ code: wgslCode });
const pipeline = device.createComputePipeline({
  layout: 'auto',
  compute: { module, entryPoint: 'main' },
});
const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 0, resource: { buffer: inputBuffer } },
    { binding: 1, resource: { buffer: outputBuffer } },
  ],
});
const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass();
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(16);
pass.end();
device.queue.submit([encoder.finish()]);
```

由於沒有光柵化與附件，計算管線的調度成本通常很低，適合頻繁呼叫。但也正因固定功能全部消失，諸如「哪個執行緒處理哪一筆資料」「執行緒之間要不要互通」都必須由你自己用索引與同步原語安排，這正是接下來兩節的主題。

:::tip[💡 小技巧]
把 `layout: 'auto'` 留給原型階段最省事；當計算與渲染需要共用 bind group layout，或希望在不同管線間重用同一份 bind group 時，再明確建立 `GPUBindGroupLayout` 與 `GPUPipelineLayout`。
:::

:::warning[⚠️ 常見錯誤]
別把 `dispatchWorkgroups(1024)` 誤當成「啟動 1024 個執行緒」。它啟動的是 1024 個 **workgroup**，若 `@workgroup_size(64)`，實際上會跑 65,536 個 invocation，可能瞬間耗盡資源或讓 GPU 逾時。
:::

:::example[📝 例題 1：判斷該用渲染還是計算管線]
**題目**：某應用程式要把一張 1920×1080 的圖片做高斯模糊，再把結果直接顯示到畫面上。工程師該如何安排管線？請說明理由。

**步驟**：

1. 先分辨工作的性質：高斯模糊是對每個像素做加權求和，屬大量平行數值運算，不產生新幾何。
2. 判斷是否需要光柵化：輸入與輸出都是規則網格資料，不需要頂點與三角形，因此適合計算管線。
3. 考量顯示：模糊結果要上畫面，仍需一條渲染管線把結果紋理畫成全螢幕四邊形。
4. 安排資料流：計算 pass 讀原圖、寫模糊紋理；同一個 command buffer 接著渲染 pass 取用該紋理。

**解答**：用「計算 pass 做模糊＋渲染 pass 做顯示」兩段串接。計算管線負責卷積，避免為了計算而硬套光柵化；渲染管線只負責最後把紋理輸出至畫面，兩者共用同一個命令編碼器，資料始終留在 GPU。
:::

:::example[📝 例題 2：找出計算管線建立程式的錯誤]
**題目**：下列程式碼想建立一條計算管線，請指出兩個問題並修正。

下列片段想建立一條計算管線：

> device.createComputePipeline({ layout: 'auto', vertex: { module, entryPoint: 'vs_main' }, fragment: { module, entryPoint: 'fs_main' } });

**步驟**：

1. 檢查 `createComputePipeline` 接受的 descriptors：它只認 `compute` 欄位，不接受 `vertex` 與 `fragment`。
2. 檢查著色器入口：計算著色器必須以 `@compute` 標記，入口點應指向該函式。
3. 補上正確的 `compute: { module, entryPoint: 'cs_main' }`。

**解答**：第一個錯誤是誤用渲染管線的 `vertex`／`fragment` 欄位；第二個錯誤是沒有提供 `compute` 描述。修正為 `device.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'cs_main' } })`，並確保 WGSL 中該函式標有 `@compute @workgroup_size(...)`。
:::

:::quiz[🧠 小測 7-1]
**1. 計算管線與渲染管線最核心的差異是什麼？**
- [x] 計算管線没有光柵化與附件，由 `dispatchWorkgroups` 驅動並讀寫 storage 資源
- [ ] 計算管線一定要搭配頂點緩衝區
- [ ] 計算管線只能輸出到螢幕

> 解析：計算管線只剩 `@compute` 階段，沒有固定功能光柵化與顏色附件，透過 `dispatchWorkgroups` 啟動並以 storage 緩衝區／紋理進出資料。

**2. `dispatchWorkgroups(8, 4, 1)` 的意義是什麼？**
- [x] 分派 8×4×1 個 workgroup
- [ ] 分派 8+4+1 個執行緒
- [ ] 分派 8 個像素、4 個通道

> 解析：三個參數分別是三個維度上的 workgroup 數量，總 workgroup 數為 8×4×1=32；實際 invocation 數還要再乘上每個 workgroup 的大小。

**3. 想讓計算結果直接接著渲染，較合適的做法是什麼？**
- [x] 在一個 command encoder 中先跑 compute pass，再跑 render pass，讓兩者共用 GPU 資源
- [ ] 先把結果讀回 CPU，再重新上傳成頂點緩衝區
- [ ] 在片元著色器裡呼叫 `dispatchWorkgroups`

> 解析：compute pass 與 render pass 可放進同一個 command buffer，資料留在 GPU 上直接交接，避免昂貴的 CPU↔GPU 往返；`dispatchWorkgroups` 只能由主機端在主機編碼器呼叫。
:::

## 7-2 workgroup、local_invocation_id 與 dispatch

要寫對計算著色器，腦中必須建立一張三層的階梯：**dispatch 網格 → workgroup → invocation**。呼叫 `dispatchWorkgroups(gx, gy, gz)` 會建立一個 `gx × gy × gz` 的 workgroup 網格；每個 workgroup 再依照著色器入口上的 `@workgroup_size(sx, sy, sz)` 展開成 `sx × sy × sz` 個 invocation。省略維度時預設為 1，例如 `@workgroup_size(64)` 等於 `@workgroup_size(64, 1, 1)`。因此總執行緒數是 `(gx·sx) × (gy·sy) × (gz·sz)`，而不是單看任何一邊。

WGSL 提供一組內建變數（`@builtin`），讓每個 invocation 知道自己在這張網格中的位置：

| 內建變數 | 型別 | 含義 |
| --- | --- | --- |
| `@builtin(local_invocation_id)` | `vec3<u32>` | 在所屬 workgroup 內的局部編號，範圍 `0..workgroup_size-1` |
| `@builtin(local_invocation_index)` | `u32` | 局部編號攤平成一維後的值 |
| `@builtin(workgroup_id)` | `vec3<u32>` | 該 workgroup 在 dispatch 網格中的編號 |
| `@builtin(global_invocation_id)` | `vec3<u32>` | `workgroup_id * workgroup_size + local_invocation_id` |
| `@builtin(num_workgroups)` | `vec3<u32>` | dispatch 三個維度的 workgroup 數量 |

其中最常用的是 `global_invocation_id`：它直接當成陣列索引，就能讓每個執行緒各自處理一筆資料。但現實中的資料長度 `N` 幾乎不可能剛好是 workgroup 大小的整數倍，所以分派時要向上取整 `Math.ceil(N / 64)`，並在著色器開頭加上界限檢查 `if (gid.x >= arrayLength(&data)) { return; }`（或傳入統一的 `N`）。多出來的執行緒直接返回，既不越界也不寫入垃圾值。

硬體限制也值得記住：WebGPU 規範要求單一 workgroup 的 invocation 總數不超過 256（各維上限 X=256、Y=256、Z=64，且乘積 ≤ 256），而每個維度的 workgroup 數上限為 65,535。實務上常選 64、128 或 256 作為 `@workgroup_size`，讓工作剛好填滿 GPU 的 wave／warp，並保留足夠彈性。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&src)) {
    return;
  }
  dst[i] = src[i] * 2.0;
}
```

這段著色器把每個輸入元素乘以 2。假設 `src` 有 1000 個元素，主程式要呼叫 `dispatchWorkgroups(Math.ceil(1000 / 64))`＝16 次 workgroup，合計 1024 個 invocation；最後 24 個 invocation 的 `gid.x` 大於等於 1000，會被界限檢查擋下。理解「分派數量 × workgroup 大小 ≥ 資料量，且靠界限檢查收尾」這個模式，等於掌握了大部分一維計算程式的骨架。

:::tip[💡 小技巧]
除錯索引時，先暫時把輸出寫成 `dst[i] = f32(gid.x)`，讀回結果就能一眼看出每個 workgroup 與 invocation 的實際對應，比在腦中推算 `workgroup_id * workgroup_size + local_invocation_id` 快得多。
:::

:::warning[⚠️ 常見錯誤]
忘記加界限檢查，讓多出來的 invocation 讀寫超出緩衝區範圍。WGSL 的陣列存取雖有邊界處置（不會讀到任意記憶體），但越界寫入可能被丟棄或造成邏輯錯誤，最稳妥的做法仍是明確 `return`。
:::

:::example[📝 例題 1：計算實際的 invocation 數量]
**題目**：某著色器標記 `@compute @workgroup_size(8, 8, 1)`，主程式呼叫 `dispatchWorkgroups(4, 3, 1)`。請問總共啟動多少個 workgroup 與多少個 invocation？`workgroup_id` 與 `global_invocation_id` 的取值範圍為何？

**步驟**：

1. workgroup 數＝`4 × 3 × 1 = 12`。
2. 每個 workgroup 的 invocation 數＝`8 × 8 × 1 = 64`。
3. 總 invocation 數＝`12 × 64 = 768`。
4. `workgroup_id` 的 x 為 `0..3`、y 為 `0..2`、z 為 0；`local_invocation_id` 的 x、y 各為 `0..7`。
5. `global_invocation_id.x = workgroup_id.x * 8 + local_invocation_id.x`，故 x 範圍 `0..31`；y 同理為 `0..23`。

**解答**：12 個 workgroup、768 個 invocation；`global_invocation_id` 的 x 落在 0..31、y 落在 0..23、z 為 0，剛好對應一張 32×24 的二維網格。
:::

:::example[📝 例題 2：修正向上取整與界限檢查]
**題目**：要對長度 500 的 `array<f32>` 做逐元素運算，某程式使用了 `@workgroup_size(64)` 並呼叫 `dispatchWorkgroups(500 / 64)`，且著色器沒有界限檢查。請指出問題並給出修正。

**步驟**：

1. JavaScript 的 `500 / 64 = 7.8125` 不是整數，`dispatchWorkgroups` 需要整數，且向下取整會只處理 7×64＝448 筆，漏掉 52 筆。
2. 應改用 `Math.ceil(500 / 64) = 8`，共分派 8×64＝512 個 invocation。
3. 著色器開頭加上界限檢查，讓 `gid.x >= 500` 的 12 個 invocation 直接返回。

**解答**：主程式改為 `pass.dispatchWorkgroups(Math.ceil(500 / 64))`；著色器加入 `if (gid.x >= arrayLength(&data)) { return; }`。如此 500 筆資料全部被處理，且不會越界寫入。
:::

:::quiz[🧠 小測 7-2]
**1. `@builtin(global_invocation_id)` 的計算方式是什麼？**
- [x] `workgroup_id * workgroup_size + local_invocation_id`
- [ ] `local_invocation_id - workgroup_id`
- [ ] 固定等於 `local_invocation_index`

> 解析：全域編號由所屬 workgroup 的起點加上 workgroup 內的局部編號組成，可直接當作一維或多維資料索引。

**2. `@workgroup_size(64)` 搭配 `dispatchWorkgroups(10)`，共啟動多少個 invocation？**
- [x] 640
- [ ] 64
- [ ] 10

> 解析：10 個 workgroup × 每個 64 個 invocation＝640 個平行執行緒。

**3. 資料長度不是 workgroup 大小的整數倍時，正確的收尾方式是什麼？**
- [x] 分派數向上取整，並在著色器開頭用界限檢查讓多餘 invocation 返回
- [ ] 分派數向下取整，忽略尾巴
- [ ] 把緩衝區配置得越大越好，不必檢查

> 解析：向上取整確保所有資料都被覆蓋，界限檢查則避免多出來的 invocation 讀寫超出有效範圍。
:::

## 7-3 共享記憶體與同步：workgroupBarrier

同一個 workgroup 內的 invocation 不只是各跑各的，它們還能透過一塊快速、私有的共享記憶體合作。WGSL 以 `var<workgroup>` 宣告這塊記憶體，例如 `var<workgroup> tile: array<f32, 256>;`。它的生命週期只到該 workgroup 結束，且**只有同一個 workgroup 內的 invocation 看得到**，不同 workgroup 之間無法彼此存取。相較於 `var<storage>` 要繞經全域記憶體，`workgroup` 地址空間通常對應到 GPU 晶片上速度快得多的共享記憶體，因此是實作資料重複使用（如卷積的 tile、矩陣乘法分塊、區塊歸約）的關鍵。

共享記憶體带来一個新问题：**競態**。若 invocation A 先把資料寫進 `tile`，invocation B 緊接著讀取，卻沒等 A 寫完，就會讀到舊值或未定義資料。解法是呼叫 `workgroupBarrier()`：它會讓該 workgroup 內所有 invocation 停在同一個會合點，直到全部都抵達才一起往下走，同時保證屏障前的 `workgroup` 記憶體寫入對屏障後的讀取可見。典型三段式是「載入 tile → `workgroupBarrier()` → 從 tile 計算」，若之後要覆寫同一塊 tile，則在覆寫前再放一道屏障。

一個容易忽略的規則是**均勻控制流程（uniform control flow）**：`workgroupBarrier()` 必須出現在所有 invocation 都會執行到的位置。若把它放進 `if (tid < 32) { workgroupBarrier(); }` 這類只有部分執行緒進入的分支，會造成永久死結或 compilation 錯誤。WGSL 的均勻性分析會在編譯期攔截多數情況，但觀念上要牢記：「屏障是整個 workgroup 的約定，不是單一執行緒的指令」。

除了 `workgroupBarrier()`，WGSL 另有 `storageBarrier()` 與 `textureBarrier()`，分別處理 `storage` 緩衝區與儲存紋理在 workgroup 內的可見性；需要同時同步工作群組與 storage 時可用 `workgroupUniformLoad` 或自行安排適當屏障。下表整理常見地址空間與同步工具的配對：

| 地址空間／資源 | 宣告方式 | 可見範圍 | 對應同步 |
| --- | --- | --- | --- |
| `workgroup` | `var<workgroup>` | 單一 workgroup 內 | `workgroupBarrier()` |
| `storage` | `var<storage, read_write>` | 所有 workgroup | `storageBarrier()` |
| 儲存紋理 | `texture_storage_2d` | 所有 workgroup | `textureBarrier()` |
| `uniform` | `var<uniform>` | 唯讀，全 workgroup | 無需屏障 |

以下示範以共享記憶體做一個 workgroup 內的區塊總和：每個 invocation 先把全域資料搬進 `tile`，屏障後由第一個 invocation 累加並寫回結果。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
var<workgroup> tile: array<f32, 64>;

@compute @workgroup_size(64)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_index) tid: u32,
) {
  let n = arrayLength(&src);
  tile[tid] = select(0.0, src[gid.x], gid.x < n);
  workgroupBarrier();
  if (tid == 0u) {
    var sum = 0.0;
    for (var k = 0u; k < 64u; k = k + 1u) {
      sum = sum + tile[k];
    }
    dst[gid.x] = sum;
  }
}
```

請留意 `select(0.0, src[gid.x], gid.x < n)` 的寫法：它讓越界的 invocation 也參與 `tile` 寫入（填 0），因此所有 invocation 都能安全抵達 `workgroupBarrier()`，不會破壞均勻控制流程。這比在屏障前 `return` 更稳妥。

:::tip[💡 小技巧]
把 `workgroupBarrier()` 想成「全組點名」：點名之前完成的寫入，點名之後人人都能看到；點名時任何人缺席（提早 return 或走進不同分支），整組就卡住。
:::

:::warning[⚠️ 常見錯誤]
在屏障之前讓部分 invocation 提前 `return`，或把 `workgroupBarrier()` 放進條件分支，會違反均勻控制流程，導致編譯失敗或執行死結。需要跳過越界資料時，用 `select` 或填 0 代替 `return`。
:::

:::example[📝 例題 1：共享記憶體的區塊歸約]
**題目**：延續上面的區塊總和範例，若 `@workgroup_size(64)`，且 `src` 長度為 100，最後一個 workgroup 只有 36 筆有效資料。請問 `tile` 的內容與 `dst[64]` 的值是什麼？

**步驟**：

1. 第一個 workgroup 處理索引 0..63，全部有效，`dst[0]` 是這 64 筆的總和。
2. 第二個 workgroup 的 `gid.x` 為 64..127，其中 64..99 有效，100..127 越界。
3. 越界 invocation 透過 `select` 把 `tile[tid]` 設為 0.0，其餘 36 個 invocation 存入 `src[64..99]`。
4. `workgroupBarrier()` 確保 64 個 `tile` 位置都寫妥，`tid == 0` 累加時越界位置貢獻 0。
5. 因此 `dst[64]` 等於 `src[64] + ... + src[99]`。

**解答**：`tile` 的前 36 格是 `src[64..99]`，後 28 格是 0.0；`dst[64]` 為索引 64 到 99 這 36 筆的總和，不多也不少。
:::

:::example[📝 例題 2：判斷屏障位置是否正確]
**題目**：某程式在同一個 workgroup 裡先從 `tile` 讀取舊值，接著寫入新值，最後才呼叫一次 `workgroupBarrier()` 就結束。這樣安全嗎？請說明並給出修正。

**步驟**：

1. 檢查資料相依：寫入新值之前，所有 invocation 都必須讀完舊值，否則會讀到已被別人覆寫的資料。
2. 原程式只在寫入之後放屏障，無法保護「讀舊值」與「寫新值」之間的順序。
3. 正確做法是在讀完之後、寫入之前補一道 `workgroupBarrier()`；若後續還要再讀新值，則在寫入之後再加一道。

**解答**：不安全。應改成「讀舊值 → `workgroupBarrier()` → 寫新值 → `workgroupBarrier()` → 讀新值」，以兩道屏障分別隔開讀寫階段，確保沒有 invocation 落後。
:::

:::quiz[🧠 小測 7-3]
**1. `var<workgroup>` 變數可以被哪些 invocation 存取？**
- [x] 僅同一個 workgroup 內的 invocation
- [ ] 整個 dispatch 的所有 invocation
- [ ] 只有 `tid == 0` 的 invocation

> 解析：workgroup 地址空間是每個 workgroup 私有的共享記憶體，同組可見、跨組隔離，生命週期隨 workgroup 結束。

**2. `workgroupBarrier()` 的主要作用是什麼？**
- [x] 讓同組所有 invocation 會合，並保證屏障前的 workgroup 寫入對屏障後的讀取可見
- [ ] 讓不同 workgroup 交換資料
- [ ] 把工作平均分給 CPU 與 GPU

> 解析：屏障既是執行同步點，也是 workgroup 記憶體的可見性邊界，是避免共享記憶體競態的關鍵。

**3. 下列哪一種 `workgroupBarrier()` 用法是錯誤的？**
- [x] 放進只有部分 invocation 會執行的 `if` 分支裡
- [ ] 放在所有 invocation 都一定會執行的位置上
- [ ] 放在載入 tile 之後、讀取 tile 之前

> 解析：屏障必須位於均勻控制流程中，讓整組每個 invocation 都抵達；放進條件分支會造成死結或編譯錯誤。
:::

## 7-4 第一個計算程式：GPU 向量加法

把前三節的觀念湊起來，就能寫出第一個完整的 GPU 計算程式：**向量加法** `C[i] = A[i] + B[i]`。它看似簡單，卻涵蓋了計算著色器的全部必備環節：輸入／輸出緩衝區配置、只讀與可寫 storage 的 bind group、攤平索引與界限檢查、workgroup 大小與分派數的換算，以及把結果從 GPU 讀回驗證。

先設計緩衝區。`A`、`B`、`C` 都是長度 `N` 的 `array<f32>`，每個元素 4 位元組，故大小為 `N * 4` bytes。`A` 與 `B` 只被讀取，用途設為 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`；`C` 會被著色器寫入並讀回，用途設為 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC`。上傳資料用 `device.queue.writeBuffer()`，它要求位元組數為 4 的倍數，`f32` 陣列正好滿足。

著色器端以三個 `@group(0)` 綁定接收緩衝區：`var<storage, read>` 對應 `A` 與 `B`，`var<storage, read_write>` 對應 `C`。入口函式取 `global_invocation_id.x` 當索引，先檢查 `i >= N` 再計算 `C[i] = A[i] + B[i]`。這裡用一個 `uniform` 緩衝區傳入 `N`，也可以直接用 `arrayLength(&A)`，兩者等價；傳 `N` 的好處是當 `A`、`B`、`C` 長度不一致時能明確以 `N` 為準。

| 步驟 | 主機端工作 | 著色器端工作 |
| --- | --- | --- |
| 1 | 建立 `A`、`B`、`C` 緩衝區並上傳 `A`、`B` | 宣告 `var<storage>` 綁定 |
| 2 | 建立 shader module 與 compute pipeline | 以 `@compute @workgroup_size(64)` 定義入口 |
| 3 | 建立 bind group 綁定三個緩衝區 | 以 `global_invocation_id.x` 取得索引 |
| 4 | `dispatchWorkgroups(Math.ceil(N / 64))` | 界限檢查後執行 `C[i] = A[i] + B[i]` |
| 5 | `copyBufferToBuffer` 後 `mapAsync` 讀回 `C` | — |

完整的實作如下，包含資料上傳、分派與讀回驗證。讀回時需先用 `copyBufferToBuffer` 把 `C` 複製到一個帶 `COPY_DST | MAP_READ` 的暫存緩衝區，再呼叫 `mapAsync(GPUMapMode.READ)`——因為 `STORAGE` 緩衝區不能同時具備 `MAP_READ` 用途。

```js
const N = 1000;
const bytes = N * 4;
const usageIn = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
const A = device.createBuffer({ size: bytes, usage: usageIn });
const B = device.createBuffer({ size: bytes, usage: usageIn });
const C = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
});
const staging = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
});
device.queue.writeBuffer(A, 0, new Float32Array(N).fill(1.5));
device.queue.writeBuffer(B, 0, new Float32Array(N).fill(2.5));

const wgsl = `
@group(0) @binding(0) var<storage, read> a: array<f32>;
@group(0) @binding(1) var<storage, read> b: array<f32>;
@group(0) @binding(2) var<storage, read_write> c: array<f32>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&c)) { return; }
  c[i] = a[i] + b[i];
}`;
const module = device.createShaderModule({ code: wgsl });
const pipeline = device.createComputePipeline({
  layout: 'auto',
  compute: { module, entryPoint: 'main' },
});
const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 0, resource: { buffer: A } },
    { binding: 1, resource: { buffer: B } },
    { binding: 2, resource: { buffer: C } },
  ],
});
const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass();
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(Math.ceil(N / 64));
pass.end();
encoder.copyBufferToBuffer(C, 0, staging, 0, bytes);
device.queue.submit([encoder.finish()]);

await staging.mapAsync(GPUMapMode.READ);
const result = new Float32Array(staging.getMappedRange().slice(0));
staging.unmap();
```

以 `N = 1000`、兩輸入皆為常數 1.5 與 2.5 為例，`dispatchWorkgroups(Math.ceil(1000 / 64))` 分派 16 個 workgroup（1024 個 invocation），前 1000 個寫入 4.0，後 24 個被界限檢查擋下；讀回 `result` 後逐項比對，每一格都應等於 4.0。這支程式雖然只做加法，卻已经是無數進階計算（影像卷積、粒子更新、神經網路層）的共同模板：把資料攤成一維陣列、指派一維索引、分派足夠 workgroup、記得收尾。

:::tip[💡 小技巧]
先用很小的 `N`（例如 8 或 65）測試，並刻意讓 `N` 不是 64 的倍數，一次驗證「正常資料」與「界限檢查」兩種路徑；確認無誤後再放大到百萬等級。
:::

:::warning[⚠️ 常見錯誤]
試圖對 `STORAGE` 緩衝區直接呼叫 `mapAsync`，或忘記在 `copyBufferToBuffer` 之前 `end()` 掉 compute pass。前者會因用途衝突拋錯，後者會讓複製發生在計算完成之前，讀到未更新的舊資料。
:::

:::example[📝 例題 1：向量加法的分派與結果驗證]
**題目**：承上例，若 `N = 130`，`A[i] = i`，`B[i] = 2 * i`，請問需要分派幾個 workgroup？`result[129]` 與 `result[130]`（若存在）分別是多少？

**步驟**：

1. `Math.ceil(130 / 64) = 3`，故分派 3 個 workgroup，共 192 個 invocation。
2. 有效索引為 0..129，`i = 130..191` 皆被 `if (i >= arrayLength(&c))` 擋下。
3. `result[129] = A[129] + B[129] = 129 + 258 = 387`。
4. 輸出緩衝區只有 130 個元素，`result[130]` 不存在；不應讀取超出範圍的資料。

**解答**：分派 3 個 workgroup；`result[129] = 387`；`result[130]` 超出陣列長度，不存在，也不會被寫入。多出的 62 個 invocation 全部安全返回。
:::

:::example[📝 例題 2：修正緩衝區用途與讀回流程]
**題目**：某段程式把 `C` 建立成 `GPUBufferUsage.STORAGE | GPUBufferUsage.MAP_READ`，並在 `pass.end()` 之前呼叫 `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)`。請指出兩個錯誤並修正。

**步驟**：

1. `STORAGE` 與 `MAP_READ` 不能同時設在同一個緩衝區上，WebGPU 明確禁止此組合。
2. `copyBufferToBuffer` 必須排在 compute pass `end()` 之後，才能保證讀到計算完成的結果。
3. 修正：`C` 用 `STORAGE | COPY_SRC`，另建 `staging`（`COPY_DST | MAP_READ`），並把複製移到 `pass.end()` 之後。

**解答**：`C` 改為 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC`；新增 `staging` 帶 `COPY_DST | MAP_READ`；先 `pass.end()`，再 `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)`，最後 `submit` 並對 `staging` 執行 `mapAsync(GPUMapMode.READ)`。
:::

:::quiz[🧠 小測 7-4]
**1. GPU 向量加法中，輸出緩衝區 `C` 需要哪些用途旗標？**
- [x] `STORAGE | COPY_SRC`
- [ ] `STORAGE | MAP_READ`
- [ ] `COPY_DST | MAP_READ`

> 解析：`C` 要給著色器寫入（STORAGE），並複製到可映射的暫存緩衝區（COPY_SRC）；`STORAGE` 不能與 `MAP_READ` 並用。

**2. 長度 `N = 1000`、`@workgroup_size(64)` 時，應該分派多少個 workgroup？**
- [x] 16
- [ ] 15
- [ ] 1000

> 解析：`Math.ceil(1000 / 64) = 16`，共 1024 個 invocation，前 1000 個處理資料，其餘靠界限檢查返回。

**3. 為什麼要額外建立一個 `staging` 緩衝區再 `mapAsync`？**
- [x] 因為 `STORAGE` 與 `MAP_READ` 用途不相容，需先複製到可映射緩衝區
- [ ] 因為 GPU 只能處理小於 64 元素的緩衝區
- [ ] 因為 `writeBuffer` 需要 staging 才能運作

> 解析：WebGPU 禁止 `STORAGE` 與 `MAP_READ` 共存，故以 `copyBufferToBuffer` 搬到 `COPY_DST | MAP_READ` 的暫存區後再讀回。
:::

:::try[🧪 試試看]
把 7-4 的向量加法改成**向量減法**與**逐元素相乘**，只調整 WGSL 中 `c[i]` 那一行的運算子；接著刻意把 `N` 設為 65、127、256 三種值，觀察分派數與界限檢查是否都正確。若環境允許，再把 `@workgroup_size(64)` 換成 32 與 128，比較所需 workgroup 數的變化。
:::

:::challenge[🔥 挑戰題]
延伸 7-4 的程式，實作**向量內積**（dot product）的第一版：先用一個 workgroup 讓每個 invocation 計算 `A[i] * B[i]` 並存入 `var<workgroup>` 陣列，以 `workgroupBarrier()` 同步後，由 `tid == 0` 累加該區塊的總和寫到 `partial[workgroup_id.x]`。想想看：若 `N` 超過單一 workgroup 能處理的範圍，還需要什麼額外步驟才能把所有 `partial` 加總成單一答案？
:::

:::key[🔑 名詞卡]
**計算管線（compute pipeline）**：只含 `@compute` 階段、由 `dispatchWorkgroups` 觸發的管線。**workgroup**：dispatch 網格中的一個工作群組，由若干 invocation 組成，共用 `var<workgroup>` 共享記憶體。**invocation**：計算著色器的單一平行執行緒。**`@workgroup_size`**：宣告每個 workgroup 的執行緒維度。**`global_invocation_id`**：`workgroup_id * workgroup_size + local_invocation_id`，常作陣列索引。**`workgroupBarrier()`**：讓同組 invocation 會合並保證共享記憶體可見性的同步點。**均勻控制流程**：所有 invocation 都會執行到的控制路徑，屏障必須位於此類路徑中。**staging buffer**：具 `MAP_READ` 用途、用來把 GPU 結果讀回 CPU 的中轉緩衝區。
:::

:::exam[🏆 大測：第 7 章]
**1. 計算管線中負責圖形光柵化的階段位於何處？**
- [x] 不存在，計算管線沒有光柵化等固定功能階段
- [ ] 在 `@compute` 之前自動插入
- [ ] 由 `dispatchWorkgroups` 的第三個參數控制

> 解析：計算管線只有 `@compute` 一個可程式化階段，刻意移除頂點組裝、光柵化、混合等固定功能，以換取通用平行計算能力。

**2. `device.createComputePipeline` 的 descriptors 中，用來指定著色器入口的欄位是什麼？**
- [x] `compute`
- [ ] `vertex`
- [ ] `fragment`

> 解析：計算管線以 `compute: { module, entryPoint }` 指定模組與入口點；`vertex`／`fragment` 是渲染管線的欄位。

**3. `@compute @workgroup_size(128)` 搭配 `dispatchWorkgroups(4)`，總共啟動多少個 invocation？**
- [x] 512
- [ ] 128
- [ ] 4

> 解析：4 個 workgroup × 128 個 invocation＝512。

**4. `@builtin(local_invocation_id)` 表示的是什麼？**
- [x] 該 invocation 在其所屬 workgroup 內的編號
- [ ] 該 invocation 在整個 dispatch 網格中的全域編號
- [ ] 該 workgroup 在網格中的編號

> 解析：`local_invocation_id` 是 workgroup 內的局部編號，範圍 `0..workgroup_size-1`；全域編號是 `global_invocation_id`，workgroup 編號是 `workgroup_id`。

**5. WebGPU 對單一 workgroup 的 invocation 總數上限是多少？**
- [x] 256
- [ ] 64
- [ ] 1024

> 解析：規範限制單一 workgroup 最多 256 個 invocation（各維上限 X=256、Y=256、Z=64，乘積 ≤ 256），常見選擇為 64、128、256。

**6. `var<workgroup>` 宣告的變數具有什麼可見性？**
- [x] 僅同一個 workgroup 內的 invocation 可見
- [ ] 所有 workgroup 共享同一份
- [ ] 僅主機端可讀寫

> 解析：workgroup 地址空間是每個 workgroup 私有的晶片上共享記憶體，生命週期隨 workgroup 結束。

**7. 為什麼 `workgroupBarrier()` 不能放在只有部分 invocation 會執行的分支中？**
- [x] 會違反均勻控制流程，造成死結或編譯錯誤
- [ ] 會讓屏障自動失效但程式仍正常
- [ ] 會把 workgroup 大小減半

> 解析：屏障要求整組所有 invocation 都抵達會合點；若有人未進入該分支，其餘人會永遠等待，WGSL 均勻性分析會在編譯期攔截。

**8. 在共享記憶體的「載入 → 計算」模式中，`workgroupBarrier()` 應放在哪裡？**
- [x] 載入 `tile` 之後、讀取 `tile` 之前
- [ ] 讀取 `tile` 之後、寫入 `tile` 之前
- [ ] 完全不需要，GPU 會自動同步

> 解析：屏障保證所有 invocation 都完成 `tile` 寫入後，才有人開始讀取，避免讀到未填妥的資料。

**9. 對長度 `N = 1000` 的向量做加法、`@workgroup_size(64)`，且少了界限檢查，會發生什麼？**
- [x] 最後 24 個 invocation 的索引超出有效範圍，可能導致越界寫入被丟棄或邏輯錯誤
- [ ] 程式會自動補零，完全沒問題
- [ ] GPU 會自動把 workgroup 大小改成 40

> 解析：`16 × 64 = 1024 > 1000`，多出的 invocation 沒有對應元素；應加 `if (i >= arrayLength(&c)) { return; }` 收尾。

**10. 為什麼計算結果要經由 `staging` 緩衝區（`COPY_DST | MAP_READ`）讀回？**
- [x] `STORAGE` 與 `MAP_READ` 用途不相容，須先複製到可映射緩衝區
- [ ] `STORAGE` 緩衝區無法被 `copyBufferToBuffer` 複製
- [ ] `queue.submit()` 只能提交 staging 緩衝區

> 解析：WebGPU 禁止同一緩衝區同時具 `STORAGE` 與 `MAP_READ`，故以 `copyBufferToBuffer` 搬到 staging 後再 `mapAsync(GPUMapMode.READ)` 讀取。
:::
