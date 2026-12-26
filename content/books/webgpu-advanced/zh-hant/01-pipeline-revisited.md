---
title: '渲染管線回顧與效能思維'
order: 1
level: 3
minutes: 20
summary: '回顧 WebGPU 渲染管線與 WGSL 著色器的完整資料流，理解 bind group 與管線配置的狀態管理，建立 GPU 平行執行、延遲與吞吐量的思維，並備妥進階學習路線與開發除錯環境。'
---

:::note[📌 本章重點]
這一年你已經能用 WebGPU 畫出三角形與立方體，接下來要問的是：「為什麼它快，又為什麼有時候不快？」本章先把渲染管線從頭到尾拆開複習，接著釐清 bind group 與管線配置如何管理狀態，再建立 GPU 平行執行、延遲與吞吐量的思維模型，最後整理往後十章的學習路線與可除錯的開發環境。
:::

## 1-1 從入門到進階：管線全景回顧

在入門階段，我們通常用不到五十行 JavaScript 就能讓畫面出現一個旋轉的三角形：取得 adapter 與 device、設定 canvas 的呈現格式、編譯一段 WGSL、建立 render pipeline，然後在 render pass 裡呼叫 `draw(3)`。這條路線足以讓人看見結果，卻也容易把 WebGPU 誤解成「把頂點丟進去、顏色就跑出來」的黑箱。進入進階篇的第一步，就是把這個黑箱拆開，看清楚資料如何流經每一個可程式化與固定功能階段，以及哪些狀態在管線建立時就已經被凍結。

WebGPU 的**渲染管線**（render pipeline）是一份不可變的物件：它把頂點輸入格式、著色器模組與入口點、圖元拓撲、裁剪與光柵化設定、深度與模板狀態、混合方式與輸出附件格式全部打包在一起。不同於 WebGL「隨時修改全域狀態」的模型，WebGPU 要求在繪製前先建立好對應的 `GPURenderPipeline`，由驅動程式預先驗證與編譯，因此執行期的狀態切換成本更低、行為也更可預測。換句話說，管線不是一連串即時生效的指令，而是一張事先填好的設定表。

從資料流來看，一幀的繪製會依序經過以下階段：

| 階段 | 主要工作 | 可程式化 | 對應設定 |
| --- | --- | --- | --- |
| 頂點輸入組裝 | 依 `vertex.buffers` 的 `arrayStride` 與 `attributes` 讀取頂點資料 | 否 | JS 的 `GPUVertexBufferLayout` |
| 頂點著色器 | 每個頂點執行一次，計算裁剪空間位置並輸出插值資料 | 是 | WGSL `@vertex` 函式 |
| 圖元組裝與裁剪 | 依拓撲組成三角形，做視錐裁剪與透視除法 | 否 | JS 的 `primitive.topology` |
| 光柵化 | 把三角形轉成覆蓋的片元（pixel fragment），內插頂點輸出 | 否 | `cullMode`、`frontFace` |
| 片元著色器 | 每個片元執行一次，計算最終顏色 | 是 | WGSL `@fragment` 函式 |
| 深度／模板與混合 | 依深度測試決定去留，再與附件既有顏色混合 | 部分可設定 | `depthStencil`、`blend` |
| 輸出附件 | 寫入 color attachment，最後呈現到 canvas | 否 | `renderPass` 的附件描述 |

其中只有頂點與片元兩個階段由 WGSL 掌控，其餘都是由管線描述子設定的固定功能。這也是進階學習的分水嶺：入門時把著色器當成「回傳顏色的函式」，進階後則要同時安排頂點輸出如何插值、深度如何測試、附件如何讀寫，讓整條管線協同工作。

下面是一段最精簡的 WGSL，呈現頂點著色器與片元著色器如何透過 `VertexOut` 結構接力，並從 `@group(0) @binding(0)` 讀取統一緩衝中的 MVP 矩陣：

```wgsl
struct Uniforms {
  mvp : mat4x4f,
};

@group(0) @binding(0) var<uniform> u : Uniforms;

struct VertexOut {
  @builtin(position) clip : vec4f,
  @location(0) color : vec4f,
};

@vertex
fn vs_main(@location(0) pos : vec3f, @location(1) color : vec4f) -> VertexOut {
  var out : VertexOut;
  out.clip = u.mvp * vec4f(pos, 1.0);
  out.color = color;
  return out;
}

@fragment
fn fs_main(in : VertexOut) -> @location(0) vec4f {
  return in.color;
}
```

有了著色器與管線，還得交代「何時畫、畫到哪裡」。`GPUCommandEncoder` 以 `beginRenderPass` 開啟一次渲染通道，在描述子裡指定 color attachment（通常是 `context.getCurrentTexture().createView()`）、`loadOp` 與 `storeOp`；接著依序 `setPipeline`、`setBindGroup`、`setVertexBuffer`，最後 `draw`。所有指令先被寫入 command buffer，再由 `device.queue.submit([encoder.finish()])` 一次送進 GPU 佇列。理解「建立管線（一次性、不可變）」與「編碼指令（每幀重複）」的分工，是日後做效能分析的基礎。

:::tip[💡 小技巧]
每當管線行為不如預期，先畫一張資料流圖，把「頂點輸入 → 頂點著色器 → 光柵化 → 片元著色器 → 附件」逐格對齊：檢查 `vertex.buffers` 的 `attributes` 是否與 WGSL 的 `@location` 一一對應，再檢查頂點輸出的 `@location` 是否與片元輸入同名同型。絕大多數管線驗證錯誤都能靠這張圖定位。
:::

:::warning[⚠️ 常見錯誤]
把 WebGPU 當成 WebGL 的可變狀態機，想在 `draw` 之間直接改混合模式或著色器。WebGPU 的管線建立後不可修改，任何輸出格式、拓撲或混合方式的變化都得建立另一個管線物件；另一個高頻錯誤是忘了把頂點位置轉換到裁剪空間（clip space），結果畫面空白卻沒有任何驗證錯誤。
:::

:::example[📝 例題 1：排列管線階段與可程式化位置]
**題目**：某個程式繪製一個帶顏色的三角形，請依序列出頂點資料從緩衝區到畫面所經過的階段，並指出哪些階段由 WGSL 控制、哪些由 JS 管線描述子設定。

**步驟**：

1. 先從輸入端開始：頂點緩衝區依 `arrayStride` 與 `attributes` 被讀入。
2. 接著進入第一個可程式化階段：頂點著色器（`@vertex`）計算 `@builtin(position)`。
3. 然後是固定功能：圖元組裝、裁剪、透視除法與光柵化，並對頂點輸出做插值。
4. 再進入第二個可程式化階段：片元著色器（`@fragment`）決定顏色。
5. 最後經過深度／模板測試與混合，寫入 color attachment 並呈現。

**解答**：順序為「頂點輸入組裝 → 頂點著色器 → 圖元組裝與裁剪 → 光柵化 → 片元著色器 → 深度／模板與混合 → 輸出附件」。其中僅頂點著色器與片元著色器由 WGSL 控制；其餘輸入格式、拓撲、剔除、深度與混合皆由 JS 的管線描述子與 render pass 設定。
:::

:::example[📝 例題 2：判讀 `@builtin(position)` 與 `@location(0)`]
**題目**：承上例的 WGSL，`VertexOut` 同時有 `@builtin(position) clip` 與 `@location(0) color`。請說明兩者的用途差異，以及若片元著色器把參數型別寫成 `vec3f` 會發生什麼事。

**步驟**：

1. `@builtin(position)` 是內建語意，由頂點著色器輸出裁剪空間座標，供光柵化決定三角形覆蓋哪些片元；片元著色器讀到的同名內建值則是視窗空間座標。
2. `@location(0)` 是使用者自訂的插值通道，此處用來把頂點顏色傳給片元著色器。
3. 頂點輸出與片元輸入必須在 `@location` 編號與型別上相符，管線驗證才會通過。

**解答**：`clip` 決定幾何位置與覆蓋範圍，屬於內建語意；`color` 是沿三角形內插的自訂資料。若片元參數改成 `vec3f`，與頂點輸出的 `vec4f` 型別不符，建立管線時會觸發驗證錯誤，必須改回 `vec4f` 或同步修改兩端宣告。
:::

:::quiz[🧠 小測 1-1]
**1. 關於 WebGPU 的 `GPURenderPipeline`，下列敘述何者正確？**
- [x] 建立後即為不可變物件，狀態或格式的變化需另建管線
- [ ] 可在每次 `draw` 前呼叫方法即時切換混合模式
- [ ] 它只負責管理 WGSL 字串，不涉及深度或混合設定

> 解析：管線把輸入格式、著色器、拓撲、深度與混合等狀態一次凍結，以換取驅動程式預先驗證與較低的執行期切換成本。

**2. 下列哪一階段不由 WGSL 著色器控制？**
- [x] 光柵化（rasterization）
- [ ] 頂點著色器
- [ ] 片元著色器

> 解析：WebGPU 渲染管線中可程式化的階段是頂點與片元；光柵化、裁剪與圖元組裝屬固定功能，由管線描述子設定。

**3. 在 render pass 中，指令的正確送出順序為何？**
- [x] `setPipeline` → `setBindGroup` → `setVertexBuffer` → `draw` → `device.queue.submit`
- [ ] `draw` → `setPipeline` → `device.queue.submit` → `setBindGroup`
- [ ] `device.queue.submit` → `beginRenderPass` → `setPipeline` → `draw`

> 解析：必須先設定管線與所需資源，再發出繪製指令；統一的 command buffer 最後才透過 `queue.submit` 送入 GPU。
:::

## 1-2 狀態與資源：bind group 與管線配置

如果說渲染管線決定了「怎麼算」，那 **bind group** 決定了「拿什麼資料來算」。著色器裡每一個 `@group(n) @binding(m)` 宣告，都是一個需要由 CPU 端提供的資源插槽；這些插槽的型別、可見階段與整體的排列方式，由 **bind group layout** 描述，再由 **pipeline layout** 把若干個 bind group layout 依照 group 編號組合起來，綁定到管線。三者形成「宣告 → 配置 → 實例」的階層：layout 是型別契約，bind group 是填好具體緩衝區與貼圖的資料包，管線則持有layout 以驗證每次 `setBindGroup` 是否合法。

WebGPU 允許在建立管線時傳入 `layout: 'auto'`，由實作自動推導 bind group layout。這對快速原型很方便，但進階開發幾乎都建議**明確建立 layout**：一來可以在多個管線之間共用同一份 pipeline layout，讓同一個 bind group 直接重複使用；二來能精準控制 `visibility` 與 `buffer.type`，避免不小心把只讀資源宣告成可寫，或讓不需要的階段看到資源；三來能提前發現著色器與 JS 端描述不一致的問題。

| 資源類型 | WGSL 宣告 | bind group layout 欄位 | 常見可見階段 |
| --- | --- | --- | --- |
| 統一緩衝 | `var<uniform>` | `buffer: { type: 'uniform' }` | VERTEX／FRAGMENT／COMPUTE |
| 只讀儲存緩衝 | `var<storage, read>` | `buffer: { type: 'read-only-storage' }` | VERTEX／FRAGMENT／COMPUTE |
| 可讀寫儲存緩衝 | `var<storage, read_write>` | `buffer: { type: 'storage' }` | FRAGMENT／COMPUTE（頂點階段禁用） |
| 取樣貼圖 | `texture_2d<f32>` | `texture: { sampleType: 'float' }` | VERTEX／FRAGMENT／COMPUTE |
| 儲存貼圖 | `texture_storage_2d<rgba8unorm, write>` | `storageTexture: { access: 'write-only' }` | FRAGMENT／COMPUTE |
| 採樣器 | `sampler` | `sampler: { type: 'filtering' }` | VERTEX／FRAGMENT／COMPUTE |

下面的 JavaScript 示範如何明確建立 bind group layout、pipeline layout 與 bind group，並把它們組裝成渲染管線：

```js
const bindGroupLayout = device.createBindGroupLayout({
  entries: [
    { binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
  ],
});

const pipelineLayout = device.createPipelineLayout({
  bindGroupLayouts: [bindGroupLayout],
});

const bindGroup = device.createBindGroup({
  layout: bindGroupLayout,
  entries: [
    { binding: 0, resource: { buffer: uniformBuffer } },
    { binding: 1, resource: textureView },
    { binding: 2, resource: sampler },
  ],
});

const pipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_main', buffers: [vertexBufferLayout] },
  fragment: { module, entryPoint: 'fs_main', targets: [{ format: presentationFormat }] },
  primitive: { topology: 'triangle-list' },
});
```

實務上最重要的設計決策，是**依更新頻率分組**。每幀更新的攝影機矩陣與時間放在 group 0，每個材質更換的貼圖與採樣器放在 group 1，每個物件不同的模型矩陣放在 group 2。渲染時只要 `setBindGroup(0, frameGroup)` 一次，接著在材質與物件層級切換 group 1、group 2 即可。這種分組讓狀態變更次數與實際變化完全一致，也讓多個管線只要共用相同的 pipeline layout，就能共享同一批 bind group，不必爲每個組合重建管線。

還要注意 bind group 的生命週期：它一旦建立便讀取建立當下的緩衝區與貼圖視圖，若之後要換成另一張貼圖，需建立新的 bind group（或更新同一個 `GPUBuffer` 的內容）。此外，bind group 所參照的資源在 bind group 被使用了多久之前都不能銷毀，否則會引發驗證或執行期錯誤。

:::tip[💡 小技巧]
把 bind group 依「每幀、每材質、每物件」三層切開，並讓所有管線共用同一份 pipeline layout。如此一來，即使場景有上百個物件，每幀也只需一次 `setBindGroup(0, ...)`，其餘層級只在真正變化時才切換，狀態管理會變得非常清爽。
:::

:::warning[⚠️ 常見錯誤]
常見的第一類錯誤是 bind group layout 與 WGSL 宣言不一致，例如著色器寫 `var<storage, read_write>` 但 layout 給 `read-only-storage`，或 `visibility` 少了.required 的階段，建立管線時便會驗證失敗。第二類錯誤是為「每種材質 × 每種網格」建立獨立管線，導致管線數量爆炸；其實只要著色器與輸出格式相同，就該共用管線、只換 bind group。
:::

:::example[📝 例題 1：依更新頻率規劃 bind group 並估算呼叫次數]
**題目**：一個場景有 1 個攝影機、4 種材質、100 個物件（每個物件使用一種材質）。若依「每幀／每材質／每物件」分為 group 0、1、2，請問渲染全部 100 個物件時，大約需要多少次 `setBindGroup` 呼叫？若改為把全部資源塞進單一 group 0，情況會如何？

**步驟**：

1. group 0（每幀）：在幀開始時設定一次，共 1 次。
2. group 1（每材質）：若按材質排序繪製，4 種材質各切換一次，共 4 次。
3. group 2（每物件）：100 個物件各有不同的模型矩陣，需切換 100 次。
4. 合計約 1 + 4 + 100 = 105 次。
5. 若全塞進單一 group，每個物件都得重建或重設一個包含所有資源的 bind group，至少 100 次，且每幀還得重複上傳攝影機資料，彈性更差。

**解答**：分組後約 105 次，且每幀只需上傳一次攝影機 uniform；單一 group 雖面上也是約 100 次，但無法共用每幀資料、難以在管線間重用，且容易因為單個欄位變化而重建整個 bind group。若進一步把模型矩陣改爲 storage buffer 並用 `instance_index` 索引，還能把 group 2 的切換次數壓到接近零。
:::

:::example[📝 例題 2：由 WGSL 反推 bind group layout]
**題目**：某著色器宣告 `@group(0) @binding(0) var<uniform> camera : Camera;`（在 VERTEX 使用），以及 `@group(0) @binding(1) var albedo : texture_2d<f32>;` 與 `@group(0) @binding(2) var samp : sampler;`（兩者在 FRAGMENT 使用）。請寫出對應的 `createBindGroupLayout` 的 `entries`。

**步驟**：

1. binding 0：uniform buffer，可見階段為 `GPUShaderStage.VERTEX`。
2. binding 1：float 取樣貼圖，可見階段為 `GPUShaderStage.FRAGMENT`。
3. binding 2：filtering 採樣器，可見階段為 `GPUShaderStage.FRAGMENT`。
4. 三項都屬 group 0，因此放在同一個 `entries` 陣列。

**解答**：`entries` 依序為 `{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } }`、`{ binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }`、`{ binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }`。任何 binding 編號、型別或 visibility 對不上，管線驗證都會失敗。
:::

:::quiz[🧠 小測 1-2]
**1. bind group layout 在 WebGPU 中扮演什麼角色？**
- [x] 定義一組 binding 的型別與可見階段，作爲著色器與 JS 資源之間的型別契約
- [ ] 直接存放頂點資料與索引資料
- [ ] 負責把 command buffer 送到 GPU 佇列

> 解析：layout 描述每個 binding 的資源種類與可見階段；bind group 才填入具體的 buffer／texture／sampler。

**2. 為什麼進階專案傾向明確建立 pipeline layout，而不用 `layout: 'auto'`？**
- [x] 可在多個管線間共用 layout 與 bind group，並精準控制 visibility 與資源型別
- [ ] 因為 `layout: 'auto'` 在 WebGPU 規範中已被移除
- [ ] 因為自動 layout 會讓著色器無法讀取 uniform

> 解析：明確 layout 提供跨管線重用與嚴格的資源契約，是減少狀態切換與除錯成本的關鍵；`'auto'` 仍可用於原型。

**3. 下列哪一種資源不能出現在 VERTEX 階段的可見範圍？**
- [x] `var<storage, read_write>`（可讀寫儲存緩衝）
- [ ] `var<uniform>`
- [ ] `var<storage, read>`

> 解析：WebGPU 限制頂點著色器不得寫入 storage buffer；可讀寫儲存緩衝僅能用於 FRAGMENT 或 COMPUTE 階段。
:::

## 1-3 GPU 執行模型：平行、延遲與吞吐量

寫出正確結果只是第一步；要讓程式「快」，必須換成 GPU 的思維。CPU 擅長的是低**延遲**（latency）：幾個時脈內完成一筆較複雜的運算，分支預測與亂序執行都為了讓單一執行緒早點結束。GPU 則擅長高**吞吐量**（throughput）：同時讓成千上萬個執行緒各做一小段計算，用海量平行換取單位時間的總產出。WGSL 裡一個 `@vertex` 或 `@fragment` 入口點被呼叫一次，稱爲一次 **invocation**；硬體會把若干 invocation 打包成一個 warp（NVIDIA，通常 32 條通道）或 wavefront（AMD，通常 64 條通道），以 SIMD／SIMT 方式同步執行同一條指令。

理解這個層級是判斷效能的基礎。以compute 為例，`@workgroup_size(64)` 指定了每個 workgroup 有 64 個 invocation，而 `dispatchWorkgroups(x, y, z)` 決定總共啟動多少個 workgroup；每個 invocation 透過 `@builtin(global_invocation_id)` 知道自己在全域陣列中的索引，各自處理一個或多個元素。下段 WGSL 把這份對應關係寫得相當直接：

```wgsl
@group(0) @binding(0) var<storage, read> input : array<f32>;
@group(0) @binding(1) var<storage, read_write> output : array<f32>;

@compute @workgroup_size(64)
fn scale_main(@builtin(global_invocation_id) gid : vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&input)) {
    return;
  }
  output[i] = input[i] * 2.0;
}
```

光有平行還不夠，GPU 得靠**隱藏延遲**來填滿管線。當某個 warp 等待從視訊記憶體讀取資料（數百個時脈）時，硬體會切換到其他就緒的 warp 執行，讓運算單元不空轉。能在同一個執行單元上同時駐留的 warp 數量稱爲**佔用率**（occupancy），它受暫存器用量與 workgroup 共享記憶體大小限制：每個 invocation 用掉越多暫存器，能同時駐留的 warp 就越少。另一方面，若同一個 warp 內的 invocation 走進不同分支（**分歧**，divergence），硬體必須依序執行每一條路徑並遮罩掉不適用的通道，平行度便打了折扣。

| 指標 | 定義 | 常見單位 | 與最佳化的關係 |
| --- | --- | --- | --- |
| 延遲（latency） | 單一操作從發出到完成的時間 | 時脈／毫秒 | CPU 敏感；GPU 靠切換 warp 隱藏 |
| 吞吐量（throughput） | 單位時間完成的總工作量 | GFLOP/s、像素／秒 | GPU 的核心指標，批次越大越有利 |
| 頻寬（bandwidth） | 記憶體讀寫的資料速率 | GB/s | 內存密集型任務的天花板 |
| 佔用率（occupancy） | 執行單元上同時駐留的 warp 比例 | 百分比 | 暫存器與共享記憶體用量會壓低它 |
| 分歧（divergence） | 同一 warp 內執行路徑不一致 | 比例 | 儘量讓同組 invocation 走相同分支 |

還必須牢記 CPU 與 GPU 是**非同步**運作的。`device.queue.submit` 只是把指令排進佇列便立刻返回，此時 GPU 可能才剛開始算；想確認結果或測量時間，必須等待 `device.queue.onSubmittedWorkDone()`、使用 fence，或透過 `timestamp-query` 在 GPU 端計時。若每幀只送出極少工作，GPU 會在兩次 submit 之間空等，這時瓶頸不在 shader，而在 CPU 提交速度或批次數量太少。判斷瓶頸時，可用「運算量 ÷ 內存讀寫量」的直覺（roofline 思維）：比值高屬運算密集型，比值低則多半卡在頻寬。

:::tip[💡 小技巧]
優先把多個小繪製或小 dispatch 合併成較大的批次，讓每個 warp 都有足夠工作可掩蓋內存延遲；同時讓同一個 warp 的 invocation 存取連續記憶體（合併存取，coalesced access），通常比微調單行演算法更能提升吞吐量。計時一律以 GPU timestamp 或 `onSubmittedWorkDone()` 為準。
:::

:::warning[⚠️ 常見錯誤]
把 `performance.now()` 包住 `queue.submit` 就當成 GPU 執行時間，這只量到 CPU 排隊的時間，完全不反映 GPU 工作；另一個誤區是「執行緒越多一定越快」，實際上超出硬體並行容量、引發暫存器溢出或記憶體頻寬飽和後，增加 workgroup 反而可能變慢，甚至因為暫存器溢出使資料反覆進出記憶體、讓快取失效。
:::

:::example[📝 例題 1：分支分歧對一個 warp 的影響]
**題目**：假設一個 warp 有 32 條通道，其中 16 條滿足 `if (i % 2 == 0)` 進入 A 路徑，另 16 條進入 else 的 B 路徑；A、B 各需 10 個時脈。若忽略排程開銷，這個 warp 完成這段分支約需多少時脈？相較於全體走同一路徑，效率損失多少？

**步驟**：

1. SIMD 硬體必須對整個 warp 執行同一條指令，不能讓兩半同時跑不同路徑。
2. 先執行 A 路徑 10 個時脈，遮罩掉 B 的通道；再執行 B 路徑 10 個時脈，遮罩掉 A 的通道。
3. 總時間約 10 + 10 = 20 個時脈。
4. 若全體走同一路徑，只需 10 個時脈；因此多花了一倍時間，等效平行度減半。

**解答**：約 20 個時脈，效率約減半。改善方式是讓分支條件以 warp 為單位一致（例如依 workgroup 或連續索引分塊），或改用無分支的 `select()` 數學寫法，避免同一 warp 內交錯分歧。
:::

:::example[📝 例題 2：一次大 dispatch 與多次小 dispatch 的比較]
**題目**：要對 100 萬個 `f32` 做乘以 2.0，比較「1 次 `dispatchWorkgroups(15625)`（每組 64 條）」與「1000 次 `dispatchWorkgroups(16)`」兩種做法，何者吞吐量較高？為什麼？

**步驟**：

1. 第一種：15625 × 64 = 1,000,000 條 invocation，剛好覆蓋全部元素，只需一次 dispatch 編碼與排程。
2. 第二種：每次 16 × 64 = 1024 條，1000 次共 1,024,000 條，除了多做 999 次 dispatch 與 command 編碼，還要對結尾邊界做額外檢查。
3. 兩者總計算量相近，但第二種的 CPU 編碼、命令提交與 GPU 排程固定開銷被放大許多倍，且小批次較難填滿所有執行單元以隱藏延遲。

**解答**：一次大 dispatch 的吞吐量明顯較高。GPU 擅長「大批量、少指揮」，應儘量把同類工作合併成少數幾次較大的 dispatch 或 draw，讓 CPU 少ainterrupt、GPU 持續滿載。
:::

:::quiz[🧠 小測 1-3]
**1. GPU 用來對抗記憶體讀取延遲的主要機制是什麼？**
- [x] 在等待的 warp 暫停時，切換到其他就緒的 warp 執行以隱藏延遲
- [ ] 讓單一執行緒跑得比 CPU 更快
- [ ] 把每個 invocation 都改成同步等待

> 解析：GPU 依賴大量就緒 warp 之間的快速切換填滿運算單元；這也是佔用率重要的原因。

**2. 關於 `@compute @workgroup_size(64)` 與 `dispatchWorkgroups(100)`，下列何者正確？**
- [x] 共啟動 100 個 workgroup、6400 條 invocation
- [ ] 共啟動 64 個 workgroup、6400 條 invocation
- [ ] 共啟動 100 條 invocation

> 解析：workgroup 數由 dispatch 決定（100），每組 invocation 數由 workgroup_size 決定（64），相乘得 6400。

**3. 為什麼 `performance.now()` 包住 `queue.submit()` 不能代表 GPU 執行時間？**
- [x] `submit` 是非同步的，只量到 CPU 將指令排入佇列的時間
- [ ] 因為 `submit` 一定會同步等待 GPU 完成
- [ ] 因為 GPU 不支援任何形式的計時

> 解析：CPU 與 GPU 非同步，需以 `onSubmittedWorkDone()`、fence 或 `timestamp-query` 取得 GPU 端的實際時間。
:::

## 1-4 進階學習路線與開發環境

接下來的九章有清楚的 dependency：第 2 章深潛 WGSL 型別、控制流程與地址空間，是讀懂後面所有著色器的語言基礎；第 3 至 5 章處理頂點與片元著色器、光照與貼圖，把三角形變成有質感的物體；第 6 章談緩衝區與記憶體對齊，補上 CPU 與 GPU 資料交接最容易出錯的一環；第 7、8 章進入計算著色器與 workgroup 平行演算法；第 9 章學習以 timestamp query 定位瓶頸，第 10 章把所學整合成 GPU 驅動的即時場景。建議每章都親手跑過範例再往下走，因為 WebGPU 的驗證錯誤往往只有在實際執行時才會浮現。

| 工具／項目 | 用途 | 建議 |
| --- | --- | --- |
| 瀏覽器 | 執行 WebGPU 的實際環境 | Chrome／Edge 113+ 或 Safari 26+； Firefox 依版本支援 |
| 安全上下文 | `navigator.gpu` 的存在條件 | 使用 `https://` 或 `http://localhost`，不可直接用 `file://` |
| 編輯器 | 撰寫 WGSL 與 JS | VS Code 搭配 WGSL 語法／型別檢查擴充 |
| 著色器驗證 | 上線前檢查語法與語意 | Tint（Chrome 內建）、Naga 或 `getCompilationInfo()` |
| 圖形除錯器 | 檢視管線狀態與單步捕獲 | RenderDoc、Pix、Xcode GPU Debugger |
| 效能計測 | 量測 GPU 時間與瓶頸 | `timestamp-query`、Chrome Performance／about:gpu |

 環境準備好之後，第一件該寫的程式不是旋轉立方體，而是一段「探測與容錯」的初始化：檢查 `navigator.gpu` 是否存在、要求 adapter 時指定 `powerPreference`、協商需要的 `features` 與 `limits`，並監聽 `uncapturederror`。下面這段 JavaScript 可作為往後所有章節的起手式：

```js
const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
const requiredFeatures = [];
if (adapter.features.has('timestamp-query')) {
  requiredFeatures.push('timestamp-query');
}
const device = await adapter.requestDevice({
  requiredFeatures,
  requiredLimits: {
    maxComputeWorkgroupSizeX: Math.min(256, adapter.limits.maxComputeWorkgroupSizeX),
  },
});

device.addEventListener('uncapturederror', (event) => {
  console.error('WebGPU error:', event.error.message);
});
```

這裡有兩個關鍵觀念。第一，**功能協商**：`adapter.features` 與 `adapter.limits` 因硬體與瀏覽器而異，例如 `timestamp-query` 或較大的 `maxStorageBufferBindingSize` 並非隨處可用；`requestDevice` 只能要求 adapter 確實提供的項目，因此先檢查 `has()` 再填入 `requiredFeatures`，必要時準備降級路徑。第二，**錯誤處理**：WebGPU 多數驗證錯誤不會以同步 JavaScript 例外拋出，而是非同步地透過 error scope 或 `uncapturederror` 事件回報。除錯時可在關鍵程式碼前後包上 `device.pushErrorScope('validation')` 與 `await device.popErrorScope()`，或對著色器模組呼叫 `module.getCompilationInfo()` 取得每一行錯誤訊息；同時監聽 `device.lost` 以處理裝置重置，才不會在更新時間／驅動更新後讓使用者看到一片毫無提示的黑畫面。

:::tip[💡 小技巧]
建立一個固定的「最小沙盒」：一個三角形、明確的 bind group layout、error scope 記錄與 `getCompilationInfo()` 輸出。之後每學一個新觀念就往裡加一塊並立刻驗證；當畫面突然變黑時，先開瀏覽器的 GPU 錯誤面板，通常第一行驗證訊息就指出根本原因。
:::

:::warning[⚠️ 常見錯誤]
用 `file://` 直接開啟 HTML 會發現 `navigator.gpu` 是 `undefined`，因為 WebGPU 要求在安全上下文中執行，請改用 `localhost` 或 HTTPS。另一個常見陷阱是假設所有裝置都支援同一組 features／limits，或忘記等待 `device.queue.onSubmittedWorkDone()` 就讀取 mapped buffer， resulting in 讀到尚未寫入的舊資料。
:::

:::example[📝 例題 1：設計 WebGPU 支援偵測與降級流程]
**題目**：你要讓一個網頁在支援 WebGPU 時啟用進階效果，不支援時退回 2D Canvas。請寫出完整的偵測步驟，並說明爲何不能只檢查 `navigator.gpu`。

**步驟**：

1. 先檢查 `window.isSecureContext` 與 `navigator.gpu` 是否存在。
2. 呼叫 `navigator.gpu.requestAdapter()`，若回傳 `null` 代表沒有可用 GPU 適配器。
3. 用 `adapter.features.has()` 與 `adapter.limits` 檢查所需功能是否足夠，不足時關閉進階效果或直接降級。
4. 呼叫 `adapter.requestDevice()` 並監聽 `uncapturederror` 與 `device.lost`。
5. 任何一步失敗都切回 2D Canvas 並提示使用者。

**解答**：`navigator.gpu` 存在只代表瀏覽器暴露了 API，不代表有可用硬體或足夠權限；adapter 可能是 `null`，功能與限制也可能不足。因此必須走「安全上下文 → API → adapter → features/limits → device」五道檢查，並為每一道準備降級路徑，才能在不同裝置上穩定運行。
:::

:::example[📝 例題 2：畫面全黑且沒有例外時如何排查]
**題目**：程式執行沒有拋出 JavaScript 例外，但 canvas 一片黑。請列出有條理的排查步驟，並說明每步能排除什麼問題。

**步驟**：

1. 對著色器模組呼叫 `getCompilationInfo()`，確認 WGSL 沒有語法或型別錯誤。
2. 在建立管線前後包 `pushErrorScope('validation')`／`popErrorScope()`，確認管線與 bind group 驗證通過。
3. 檢查 `context.configure()` 的 `format` 是否與管線 `targets[0].format` 一致，以及 canvas 尺寸是否大於零。
4. 檢查 render pass 的 `loadOp` 與 `clearValue`，確認清除色不是與背景相同，且 `storeOp: 'store'`。
5. 檢查 MVP 矩陣是否把頂點變換到裁剪空間 `[-1, 1]` 範圍內，以及頂點緩衝的 `arrayStride`／`attributes` 是否對齊。

**解答**：WebGPU 的驗證錯誤多為非同步，不會中斷程式，因此要主動用 compilation info 與 error scope 把錯誤「撈出來」；再依「著色器 → 管線／bind group → 附件與清除 → 頂點資料與矩陣」的順序逐層排除，通常能快速定位黑畫面的真正原因。
:::

:::quiz[🧠 小測 1-4]
**1. 為什麼本機開發時應使用 `http://localhost` 而非直接雙擊開啟 `file://` 的 HTML？**
- [x] WebGPU 需要安全上下文，`localhost` 符合而 `file://` 通常不符合
- [ ] `file://` 不支援 JavaScript
- [ ] `localhost` 會自動提升 GPU 時脈

> 解析：`navigator.gpu` 僅在 secure context（HTTPS 或 localhost）下可用，直接開本地檔案會得到 `undefined`。

**2. 多數 WebGPU 驗證錯誤如何回報給開發者？**
- [x] 非同步地透過 error scope 或 `uncapturederror` 事件
- [ ] 一定以同步 JavaScript 例外拋出
- [ ] 只寫在 WGSL 原始碼註解裡

> 解析：WebGPU 的驗證在 GPU 程序端非同步進行，需主動使用 `pushErrorScope`／`popErrorScope`、`uncapturederror` 或 `getCompilationInfo()` 取得錯誤。

**3. 在要求 `timestamp-query` 功能前，為什麼應先檢查 `adapter.features.has('timestamp-query')`？**
- [x] 因為該功能並非所有硬體與瀏覽器都支援，直接要求會導致 `requestDevice` 失敗
- [ ] 因為 WGSL 不允許使用 timestamp
- [ ] 因為檢查後時脈會比較穩定

> 解析：`requestDevice` 的 `requiredFeatures` 必須是 adapter 確實支援的子集，因此需先協商再要求，並準備降級方案。
:::

:::try[🧪 試試看]
用 `http://localhost` 起一個最簡頁面，把 1-1 的 WGSL 貼進去，畫出一個三角形；接著加上 `pushErrorScope('validation')`、`getCompilationInfo()` 與 `uncapturederror` 監聽，故意把片元輸入的 `@location(0)` 型別改錯，觀察錯誤訊息如何被記錄。最後在兩個不同瀏覽器各跑一次，比較 `adapter.features` 與 `adapter.limits` 的差異。
:::

:::challenge[🔥 挑戰題]
為一個「每幀更新攝影機、4 種材質、200 個物件」的場景設計 bind group 分組與 pipeline layout：畫出 group 0／1／2 各放哪些資源、標明每個 binding 的 `visibility` 與型別，並估算一幀的 `setBindGroup` 次數。接著提出一種把模型矩陣改為 storage buffer 以進一步減少狀態切換的方案，說明它需要哪一類 binding 與 WGSL 內建索引。
:::

:::key[🔑 名詞卡]
**渲染管線（render pipeline）**：將頂點輸入、著色器、拓撲、深度與混合等狀態一次凍結的不可變物件。**WGSL**：WebGPU 的著色器語言，以 `@vertex`、`@fragment`、`@compute` 標記入口點。**bind group layout**：定義一組 binding 的資源型別與可見階段的型別契約。**pipeline layout**：依 group 編號組合若干 bind group layout 並綁定到管線。**bind group**：填入具體緩衝區、貼圖與採樣器的資源包。**invocation**：著色器入口點被呼叫一次，對應一個執行緒。**warp／wavefront**：硬體以 SIMD／SIMT 同步執行的一組通道（常見 32 或 64 條）。**workgroup**：compute 中共享 workgroup 記憶體與同步屏障的 invocation 羣組。**延遲（latency）**：單一操作完成所需時間。**吞吐量（throughput）**：單位時間內的總工作量。**佔用率（occupancy）**：執行單元上同時駐留的 warp 比例。**分歧（divergence）**：同一 warp 內執行路徑不一致而造成的平行度損失。**安全上下文（secure context）**：`navigator.gpu` 可用條件，需 HTTPS 或 localhost。**error scope**：非同步擷取 WebGPU 驗證錯誤的機制。
:::

:::exam[🏆 大測：第 1 章]
**1. WebGPU 渲染管線中，可程式化的階段為何？**
- [x] 頂點著色器與片元著色器
- [ ] 光柵化與深度測試
- [ ] 圖元組裝與混合

> 解析：標準渲染管線由 WGSL 控制的是 `@vertex` 與 `@fragment`；其餘為固定功能，由管線描述子設定。

**2. 建立 `GPURenderPipeline` 之後，若想改變混合模式，應該怎麼做？**
- [x] 另建一個設定新混合模式的管線物件
- [ ] 呼叫 `pipeline.setBlend()` 即時修改
- [ ] 直接改寫 WGSL 字串

> 解析：管線不可變，任何狀態或輸出格式變化都需建立新管線；這也是 WebGPU 降低執行期切換成本的設計。

**3. 頂點著色器輸出 `@location(0) color : vec4f`，片元著色器卻宣告 `in : vec3f`，結果為何？**
- [x] 建立管線時觸發驗證錯誤
- [ ] 自動捨棄 alpha 並正常繪製
- [ ] 自動補 0 並正常繪製

> 解析：頂點輸出與片元輸入在 `@location` 與型別上必須相符，否則管線驗證失敗。

**4. 下列何者不是 bind group layout 所描述的內容？**
- [x] 頂點緩衝區的 `arrayStride`
- [ ] binding 編號
- [ ] 資源型別與 `visibility`

> 解析：`arrayStride` 屬 `vertex.buffers` 的Layout；bind group layout 描述的是 `@group`／`@binding` 所對應的資源型別與可見階段。

**5. 說明 `layout: 'auto'` 與明確 pipeline layout 的主要差異。**
- [x] 明確 layout 可跨管線共用 bind group 並精準控制 visibility， `'auto'` 則由實作自動推導
- [ ] `'auto'` 會關閉所有驗證
- [ ] 明確 layout 只能用一個 binding

> 解析：明確 layout 提供重用與嚴格契約；`'auto'` 適合原型，但不利於多個管線共享 Bind Group。

**6. 可讀寫儲存緩衝（`var<storage, read_write>`）不可見於哪個階段？**
- [x] VERTEX
- [ ] FRAGMENT
- [ ] COMPUTE

> 解析：WebGPU 禁止頂點著色器寫入 storage buffer，故 `read_write` 儲存緩衝不可設為 VERTEX 可見。

**7. `@compute @workgroup_size(64)` 搭配 `dispatchWorkgroups(8, 4, 1)`，共啟動多少 invocation？**
- [x] 2048
- [ ] 512
- [ ] 64

> 解析：workgroup 數為 8 × 4 × 1 = 32，乘上每組 64 條 invocation，得 2048。

**8. 同一個 warp 內的 invocation 走進不同 if／else 分支時，會發生什麼？**
- [x] 產生分歧，硬體須依序執行各路徑並遮罩通道，平行度下降
- [ ] 兩條路徑真正同時平行執行且無額外成本
- [ ] 硬體自動把它們拆成兩個獨立的 workgroup

> 解析：SIMD 硬體一次只能執行一條指令，分支分歧會讓各路徑序列化，降低有效吞吐量。

**9. 想量測 GPU 實際執行時間，下列哪一種作法最可靠？**
- [x] 使用 `timestamp-query`，或以 `onSubmittedWorkDone()`／fence 等待 GPU 完成後再計時
- [ ] 用 `performance.now()` 包住 `queue.submit()`
- [ ] 數一數 `draw()` 呼叫了幾次

> 解析：`submit` 為非同步，須在 GPU 端或等待其完成後計時，才能反映真實執行時間。

**10. 關於 WebGPU 初始化與除錯，下列敘述何者正確？**
- [x] 需先確認安全上下文與 adapter，再依 `adapter.features`／`limits` 協商 `requestDevice`，並以 error scope 捕捉非同步驗證錯誤
- [ ] `navigator.gpu` 一旦存在就保證所有功能皆可用
- [ ] 驗證錯誤一定會以同步例外中斷程式

> 解析：功能與限制隨硬體而異，需協商與降級；驗證錯誤非同步回報，須主動用 error scope、`uncapturederror` 或 `getCompilationInfo()` 取得。
:::
