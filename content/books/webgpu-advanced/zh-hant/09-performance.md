---
title: '效能分析與最佳化'
order: 9
level: 3
minutes: 20
summary: '建立量測先於猜測的效能思維：分辨 CPU 與 GPU 瓶頸、頻寬與運算限制，透過 bind group 與管線重用降低提交成本，運用 timestamp query 取得 GPU 時間，並在工作量、精度與彈性之間做出有根據的最佳化取捨。'
---

:::note[📌 本章重點]
寫出能跑的 WebGPU 程式，和寫出能流暢跑的程式，是兩件不同的事。本章從「先量測、再動手」出發，教你分辨時間究竟花在 CPU 的命令準備還是 GPU 的實際執行，進一步判斷是記憶體頻寬還是算術邏輯限制了吞吐；接著探討 bind group 與管線重用如何消除每幀的反覆開銷，示範用 timestamp query 取得 GPU 時間軸上的真實數據，最後整理常見最佳化手法與它們必須付出的取捨。
:::

## 9-1 瓶頸定位：CPU vs GPU、頻寬 vs 運算

最佳化最昂貴的錯誤，是還沒量測就開始改程式碼。一幀的完成時間由兩條時間軸共同決定：**CPU 時間軸**負責模擬、資源管理、命令編碼與 `queue.submit()`；**GPU 時間軸**負責真正執行頂點、片元與計算著色器。兩條軸可以重疊，但整體幀率取決於較慢的那一條，就像漏斗的流量由最窄處決定。因此第一步永遠是找出瓶頸，而不是猜測哪一段「應該」很慢。

**CPU 瓶頸**通常來自每幀重複建立 GPU 物件（例如 `createBuffer`、`createBindGroup`、`createRenderPipeline`）、過多的 `draw()` 與 `setBindGroup()` 呼叫、在幀中呼叫 `mapAsync()` 等待資料回傳，或 JavaScript 端大量短期物件造成的垃圾回收停頓。典型症狀是 CPU 佔用率高、GPU 常有空檔，而且提高解析度幾乎不改變幀時間——因為 GPU 本來就沒被餵飽。

**GPU 瓶頸**則可再細分為「頻寬受限」與「運算受限」。關鍵指標是**算術強度**（arithmetic intensity），定義為執行的浮點運算次數除以讀寫的位元組數；配合 roofline 模型，就能判斷工作負載撞上了哪一道天花板。向量加法、影像模糊、貼圖採樣每筆資料只配到少量運算，算術強度低，多半卡在記憶體頻寬；反之，PBR 光照、光線求得與矩陣乘法在同樣的資料上反覆計算，算術強度高，才真正受限於 ALU 運算能力。

實務上可以用三組對照實驗收斂答案：一是同時記錄 CPU 提交耗時與 GPU 完成耗時；二是把解析度減半，若幀時間大幅下降，代表像素工作量或頻寬主導；三是把著色器替換成只做極少運算的精簡版本，若時間幾乎不變，代表瓶頸不在運算而在資料搬運。下面這段程式示範如何用 `performance.now()` 與 `onSubmittedWorkDone()` 分開觀察兩條時間軸：

```js
async function measureFrame(device, buildAndSubmit) {
  const cpuStart = performance.now();
  const encoder = device.createCommandEncoder();
  buildAndSubmit(encoder);
  device.queue.submit([encoder.finish()]);
  const cpuEnd = performance.now();

  await device.queue.onSubmittedWorkDone();
  const gpuDone = performance.now();
  return {
    cpuSubmitMs: cpuEnd - cpuStart,
    gpuWaitMs: gpuDone - cpuEnd,
    frameMs: gpuDone - cpuStart,
  };
}
```

`cpuSubmitMs` 量的是 JavaScript 編碼與提交的成本；`gpuWaitMs` 則包含排隊等待與 GPU 實際執行，是個粗略但實用的上界。若要精確分離單一 pass 的 GPU 時間，需要 9-3 介紹的 timestamp query。

| 瓶頸類型 | 典型症狀 | 驗證實驗 | 主要對策 |
| --- | --- | --- | --- |
| CPU 受限 | CPU 佔用高、GPU 空閒、解析度不影響幀時間 | 縮減 draw call 或快取資源後幀時間明顯下降 | 重用管線與 bind group、合併批次、避免幀中同步 |
| GPU 頻寬受限 | 加大工作量時間線性上升、降低解析度或 bit 深度立即變快 | 減少讀寫位元組數，觀察是否等比加速 | 壓縮紋理、f16、合併存取、共享記憶體重用 |
| GPU 運算受限 | 降低解析度幫助有限、簡化運算公式即加速 | 把密集公式換成近似式，比較幀時間 | 改良演算法、降低精度、減少分支發散 |
| 同步等待 | 幀時間出現規律的尖峰或卡頓 | 移除 `mapAsync` 讀回後尖峰消失 | 雙緩衝、非同步讀回、錯開取樣幀 |

:::tip[💡 小技巧]
最佳化前先記下「基線」：解析度、裝置、畫面內容與平均幀時間。之後每次只改一個變因並重新量測，才能確定改善來自你的改動，而不是硬體超頻 或場景剛好變簡單。
:::

:::warning[⚠️ 常見錯誤]
`queue.submit()` 是非同步的，它回傳時 GPU 往往才剛要開始工作。直接用 `performance.now()` 包住 submit 當成「GPU 執行時間」會嚴重低估；反過來說，`onSubmittedWorkDone()` 也把排隊等待算進去，不能視為純 GPU 耗時，兩者要搭配解讀。
:::

:::example[📝 例題 1：判斷幀時間卡在哪一條軸]
**題目**：某場景目標為 60 FPS（每幀 16.7 ms）。實測 `cpuSubmitMs` 平均 12.4 ms，`gpuWaitMs` 平均 3.1 ms；把解析度從 1920×1080 降到 960×540 後，總幀時間只變成 15.6 ms。請判斷瓶頸並提出兩個改善方向。

**步驟**：

1. 比較兩條時間軸：CPU 提交 12.4 ms 已接近 16.7 ms 預算，GPU 等待僅 3.1 ms，CPU 明顯較慢。
2. 交叉驗證：解析度減半意味著像素數降為四分之一，但幀時間只改善約 1 ms，符合「GPU 本來就沒吃滿」的推論。
3. 鎖定 CPU 端常見開銷：每幀建立 bind group、重複建立管線、過多 draw call 或同步讀回。
4. 提出對應對策：快取並重用 GPU 物件，減少每幀命令數量。

**解答**：瓶頸在 CPU 而非 GPU。改善方向之一是將 `GPUBindGroupLayout`、`GPUPipelineLayout` 與管線在初始化時建立一次，幀中只切換 bind group（見 9-2）；方向之二是合併批次或以實例化減少 draw call，並確認幀中沒有 `mapAsync()` 造成的同步等待。
:::

:::example[📝 例題 2：用算術強度判讀模糊卷積]
**題目**：工程師比較 3×3 與 7×7 兩版高斯模糊，兩版都先把影像瓦片載入 `var<workgroup>` 共享記憶體再捲積，因此每張影像只從全域記憶體讀一次。7×7 的乘加次數約為 3×3 的五倍，但實測幀時間只增加約 20%。請解釋原因，並判斷接下來該優先做什麼。

**步驟**：

1. 兩版的全域記憶體讀寫量幾乎相同，因為資料已由共享記憶體重用，只讀一次、寫一次。
2. 乘加次數增加五倍，時間卻只增 20%，代表 ALU 不是主導成本，仍有大量時間花在資料搬運與固定開銷上。
3. 以算術強度來看，7×7 版本提高了每位元組的運算量，但尚未突破頻寬天花板，因此時間主要由位元組數決定。
4. 推論後續最有效的方向是繼續縮減讀寫位元組，而不是再簡化卷積公式。

**解答**：這是典型的頻寬受限（memory-bound）訊號。與其繼續削減乘加次數，不如把紋理改為壓縮格式或 f16 浮點表示、合併相鄰通道的存取、或降低處理解析度；這些做法直接減少位元組數，對頻寬受限的收益遠大於微調算術。
:::

:::quiz[🧠 小測 9-1]
**1. 解析度減半後幀時間幾乎不變，最合理的推論是什麼？**
- [x] 瓶頸多半在 CPU 或與像素無關的階段，GPU 未被充分使用
- [ ] 瓶頸一定是片元著色器的運算量
- [ ] 頻寬已完全飽和，必須立刻提高解析度

> 解析：若像素數降為四分之一而時間不變，代表成本不在逐像素工作上；應回頭檢查 CPU 提交、draw call 或同步等待。

**2. 下列哪一種工作負載的算術強度通常最低、最容易受限於記憶體頻寬？**
- [x] 向量加法：每個元素只做一次加法，卻要讀兩個、寫一個 f32
- [ ] 1024×1024 矩陣乘法：每個輸出累加上千次乘加
- [ ] 多次反覆迭代的光線求得核心

> 解析：算術強度是運算數除以位元組數；向量加法每 12 位元組僅一次加法，遠低於可讓 ALU 飽和的水準。

**3. 關於 `onSubmittedWorkDone()` 的敘述，何者正確？**
- [x] 它會在已提交工作完成時解析，但耗時包含排隊等待，不等於純 GPU 執行時間
- [ ] 它會在 `queue.submit()` 呼叫的瞬間同步回傳 GPU 耗時
- [ ] 它只量測 CPU 端 JavaScript 的編碼時間

> 解析：此方法等待佇列排空，因此同時反映 CPU 送出速度與 GPU 執行；要分離單一 pass 的 GPU 時間需使用 timestamp query。
:::

## 9-2 bind group 與管線重用

WebGPU 的 `createRenderPipeline`、`createComputePipeline` 與 `createBindGroup` 都不是廉價操作：背後涉及著色器編譯、狀態驗證與描述的配置。若在每一幀重新建立它們，CPU 時間軸很快就會被吃光，還會製造大量垃圾回收壓力。最佳化的核心原則是**把建立成本移到初始化階段，讓幀中只做輕量的切換**。

最容易踩的坑是 `layout: 'auto'`。這個便利選項會為每一條管線各自推導出一份專屬的 `GPUBindGroupLayout`；即使兩條管線的 WGSL `binding` 宣告完全相同，這兩份 layout 仍是不同物件，無法共用同一個 bind group。只要明確建立 `GPUBindGroupLayout` 與 `GPUPipelineLayout`，並傳給所有需要共用資源的管線，bind group 就能直接重用，切換管線時也不必重設綁定。

更進一步，應依**更新頻率**把資源分層放進不同 bind group：group 0 放整幀甚至整個場景都不變的相機、光源與共用採樣器；group 1 放每個材質共用的貼圖與材質參數；group 2 放每個物件各自的模型矩陣。渲染時先設一次 group 0，再在材質或物件切換時只更新變動的 group，命令緩衝區體積與 CPU 呼叫次數都會大幅下降。

還要記住 bind group 是**不可變**的：建立後不能修改其中的 resource 條目。想更新 uniform 數值，應該更新底層 buffer（必要時搭配 `hasDynamicOffset` 或 ring buffer 配置），而不是重建 bind group。管線本身也適合快取：以著色器模組與渲染狀態組成的鍵值保存實例，並在初始化時用 `createRenderPipelineAsync()` 避免編譯卡住主執行緒。

```js
const bindGroupLayout = device.createBindGroupLayout({
  entries: [
    { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float' } },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'filtering' } },
  ],
});
const pipelineLayout = device.createPipelineLayout({
  bindGroupLayouts: [bindGroupLayout],
});
const opaquePipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_main' },
  fragment: { module, entryPoint: 'fs_opaque', targets: [{ format }] },
  primitive: { topology: 'triangle-list' },
});
const cutoutPipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_main' },
  fragment: { module, entryPoint: 'fs_cutout', targets: [{ format }] },
  primitive: { topology: 'triangle-list' },
});
const sharedBindGroup = device.createBindGroup({
  layout: bindGroupLayout,
  entries: [
    { binding: 0, resource: { buffer: cameraBuffer } },
    { binding: 1, resource: textureView },
    { binding: 2, resource: sampler },
  ],
});
```

上例中 `opaquePipeline` 與 `cutoutPipeline` 共用同一份 `pipelineLayout`，因此同一個 `sharedBindGroup` 可以直接交給兩條管線使用，無須為每條管線各建一份。

| 分層 | 更新頻率 | 典型內容 | 好處 |
| --- | --- | --- | --- |
| group 0 | 每幀一次或更少 | 相機矩陣、全域光源、共用採樣器 | 全場景只綁定一次 |
| group 1 | 每個材質切換 | 貼圖視圖、材質參數、混合設定 | 同材質物件間重用 |
| group 2 | 每個物件切換 | 模型矩陣、實例偏移、dynamic offset | 靠偏移量共用單一 bind group |
| 管線快取 | 初始化或首次使用 | 著色器模組＋渲染狀態的組合 | 避免在幀中觸發編譯 |

:::tip[💡 小技巧]
把最不常變動的資源放在 group 0、最常變動的放在 group 2，並讓管線按 group 0 → 1 → 2 的順序列出 bind group。大多數實作對前置 group 的快取最有效，分批更新時也能少做無效綁定。
:::

:::warning[⚠️ 常見錯誤]
一是誤以為 `layout: 'auto'` 推導出的同構 layout 可以互通，結果把 A 管線的 bind group 傳給 B 管線而驗證失敗；二是每幀呼叫 `createBindGroup()` 只為了改一個 uniform 值。正確做法是保留 bind group，改寫它所指向的 buffer，或使用 dynamic offset。
:::

:::example[📝 例題 1：估算重用前後的建立次數]
**題目**：一個場景有 1000 個物件、20 種材質，全部共用同一組相機參數。若每幀為每個物件建立一個 bind group，與採用三層分組並快取相比，每幀 `createBindGroup()` 的次數各是多少？

**步驟**：

1. 未重用：每個物件一份完整 bind group，共 1000 次 `createBindGroup()`。
2. 三層分組：group 0 相機參數全場景共用，1 次；group 1 材質參數按 20 種材質快取，最多 20 次；group 2 若模型矩陣放在同一個大 buffer 並用 dynamic offset，只需 1 個 bind group。
3. 加總：初始化或快取失效時共 1 + 20 + 1 = 22 次，之後每幀為 0 次新建，只做 `setBindGroup` 與偏移更新。
4. 比較：從每幀 1000 次配置降到近乎零，CPU 提交時間大幅縮減。

**解答**：原本每幀 1000 次；三層分組並快取後，穩定狀態下每幀 0 次新建 bind group（僅初次建立約 22 個），代價是每幀仍有 1000 次左右的 `setBindGroup(2, ...)` 或偏移更新，但後者遠比建立物件便宜。
:::

:::example[📝 例題 2：判斷兩條管線能否共用 bind group]
**題目**：開發者用 `createRenderPipeline({ layout: 'auto', ... })` 分別建立了 `pipelineA` 與 `pipelineB`，兩者引用的 WGSL 模組在 `@group(0)` 的 binding 宣告幾乎一致，只差一個 `@binding(3)` 的型別。他能否把 `pipelineA.getBindGroupLayout(0)` 建立的 bind group 直接給 `pipelineB` 使用？若想共用該怎麼改？

**步驟**：

1. `layout: 'auto'` 為每條管線各自生成 layout，兩者不是同一個 `GPUBindGroupLayout` 物件。
2. 即使某些 binding 相同，WebGPU 仍以 layout 物件本身判斷相容性，因此不能直接混用。
3. 而且兩者 binding 宣告本就不同，自動推導的 layout 結果必然相異。
4. 解法是明確建立一份同時滿足兩條管線的 `GPUBindGroupLayout`，再以同一份 `GPUPipelineLayout` 建立兩條管線。

**解答**：不能共用。應改為顯式建立 `GPUBindGroupLayout` 與 `GPUPipelineLayout`，並把 `layout` 設為該 `pipelineLayout`；若兩條管線的 binding 集合真的不同，則讓共用部分放 group 0、差異部分放 group 1，讓 group 0 的 bind group 仍可重用。
:::

:::quiz[🧠 小測 9-2]
**1. 為什麼兩條都使用 `layout: 'auto'` 的管線，通常無法共用 bind group？**
- [x] 每條管線各自推導出獨立的 `GPUBindGroupLayout` 物件，相容性以物件為準
- [ ] 因為 `auto` 模式禁止建立 bind group
- [ ] 因為 WGSL 不允許兩條管線有相同的 binding 編號

> 解析：`layout: 'auto'` 會為每條管線生成專屬 layout；要共用 bind group，必須明確建立並傳入同一份 `GPUBindGroupLayout`／`GPUPipelineLayout`。

**2. 想更新 uniform buffer 中的相機矩陣，最合適的做法是什麼？**
- [x] 直接寫入既有 buffer，保留原本的 bind group
- [ ] 每幀重建 bind group 指向新 buffer
- [ ] 重建整條渲染管線以更新描述符

> 解析：bind group 本身不可變，但它指向的 buffer 內容可以更新；搭配 dynamic offset 或 ring buffer 還能避免幀內資料覆寫衝突。

**3. 依更新頻率分層時，模型矩陣這類每個物件都不同的資料通常放在哪一層？**
- [x] 更新最頻繁的那一層，例如 group 2，並搭配 dynamic offset
- [ ] 與相機矩陣一起放在 group 0
- [ ] 直接寫死在著色器原始碼中

> 解析：模型矩陣隨物件切換，放最外層並用 dynamic offset 可讓同一個 bind group 服務所有物件，兼顧彈性與低開銷。
:::

## 9-3 timestamp query 與效能計測

CPU 側的 `performance.now()` 只能告訴你「送出命令」與「等到 GPU 完成」之間過了多久，卻無法回答「這一個 compute pass 到底跑了幾毫秒」。**Timestamp query** 是 WebGPU 提供的 GPU 時間軸量測機制：在 pass 開始與結束時各寫入一個時間戳，兩者相減即得該 pass 在 GPU 上的實際執行區間，不受 CPU 排隊延遲干擾。

它是一項**選用功能**，不是所有裝置都保證支援。使用前必須先檢查 `adapter.features.has('timestamp-query')`，並在 `requestDevice({ requiredFeatures: ['timestamp-query'] })` 明確要求；若特徵不可用，程式應自動降級為 CPU 側計時或跳過量測，而不是直接崩潰。部分瀏覽器基於安全考量會對時間戳做量化或加入雜訊，因此數值適合用來比較同一裝置上的相對增減，不宜當作跨硬體的絕對評測基準。

量測流程固定為四步：建立 `GPUQuerySet`（`type: 'timestamp'`，`count` 為時間戳數量）；在 `beginComputePass()` 或 `beginRenderPass()` 的 `timestampWrites` 指定寫入索引；用 `encoder.resolveQuerySet()` 把結果解析到具 `QUERY_RESOLVE`用途的 buffer；再 `copyBufferToBuffer()` 到可映射的讀回 buffer，於 `submit()` 之後 `mapAsync()` 取出 `BigUint64Array`。每個時間戳佔 8 位元組，數值單位是奈秒。

```js
const adapter = await navigator.gpu.requestAdapter();
const hasTimestamps = adapter.features.has('timestamp-query');
const device = await adapter.requestDevice({
  requiredFeatures: hasTimestamps ? ['timestamp-query'] : [],
});

if (hasTimestamps) {
  const querySet = device.createQuerySet({ type: 'timestamp', count: 2 });
  const resolveBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
  });
  const readbackBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  });

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass({
    timestampWrites: {
      querySet,
      beginningOfPassWriteIndex: 0,
      endOfPassWriteIndex: 1,
    },
  });
  pass.setPipeline(computePipeline);
  pass.setBindGroup(0, computeBindGroup);
  pass.dispatchWorkgroups(64);
  pass.end();

  encoder.resolveQuerySet(querySet, 0, 2, resolveBuffer, 0);
  encoder.copyBufferToBuffer(resolveBuffer, 0, readbackBuffer, 0, 16);
  device.queue.submit([encoder.finish()]);

  await readbackBuffer.mapAsync(GPUMapMode.READ);
  const times = new BigUint64Array(readbackBuffer.getMappedRange());
  const gpuMs = Number(times[1] - times[0]) / 1e6;
  readbackBuffer.unmap();
  console.log(`compute pass: ${gpuMs.toFixed(3)} ms`);
}
```

要同時量測多個 pass，就把 `count` 擴充為 `2 × pass 數`，並為每個 pass 分配不重疊的 `beginningOfPassWriteIndex` 與 `endOfPassWriteIndex`。記得先以 `BigInt` 相減再轉成 `Number`，避免先把絕對時間戳轉成浮點數而遺失精度。

| 比較項目 | CPU 側 `performance.now()` | GPU timestamp query |
| --- | --- | --- |
| 量測對象 | 送入命令與等待完成的牆鐘時間 | GPU 時間軸上的 pass 執行區間 |
| 是否含排隊延遲 | 是 | 否 |
| 粒度 | 整個 submit 或整幀 | 單一 render／compute pass |
| 需求 | 無 | `timestamp-query` feature 與 `GPUQuerySet` |
| 主要限制 | 無法分離 GPU 內部階段 | 選用功能、可能被量化、需讀回緩衝 |

:::tip[💡 小技巧]
把計測包成可開關的 profiler 模組：開發環境啟用 timestamp query 並輸出各 pass 耗時，正式環境依 `adapter.features` 自動降級。如此既能保留完整診斷能力，也不會在不支援的裝置上擲出例外。
:::

:::warning[⚠️ 常見錯誤]
不要在每一幀都 `mapAsync()` 讀回時間戳。映射會迫使 CPU 等待 GPU 完成，等於親手製造同步瓶頸，量到的數據反而失真。請改為每隔固定幀數取樣，或準備多個讀回 buffer 輪替，讓 GPU 持續滿載。
:::

:::example[📝 例題 1：合併 CPU 與 GPU 數據解讀幀時間]
**題目**：某幀總時間 16.7 ms。timestamp query 顯示 compute pass 7.8 ms、render pass 2.4 ms，其餘 pass 約 0.5 ms；CPU 側測得 `cpuSubmitMs` 為 3.2 ms。請解釋為何 GPU 總耗時約 10.7 ms，但整幀卻是 16.7 ms。

**步驟**：

1. 加總 GPU 各 pass：7.8 + 2.4 + 0.5 = 10.7 ms，低於 16.7 ms 的幀預算。
2. CPU 提交 3.2 ms，也低於預算，因此不是單純的 CPU 或 GPU 超載。
3. 剩餘約 6 ms 的常見來源是垂直同步（vsync）等待、瀏覽器合成與呈現延遲，或 CPU 在 submit 之外的模擬與資源準備工作。
4. 結論：若目標是降低功耗或更大餘裕，可優先砍掉 7.8 ms 的 compute pass；若目標是更高的更新率，則須一併檢查呈現管線與模擬成本。

**解答**：GPU 實際工作約 10.7 ms、CPU 提交 3.2 ms，兩者可重疊，因此瓶頸不在兩者本身，而多半是 vsync 節流或提交之外的 CPU 工作。timestamp query 的價值正在於排除「以為 GPU 很慢」的誤判，把注意力導向真正未優化的區段。
:::

:::example[📝 例題 2：時間戳讀回異常的排查]
**題目**：開發者啟用 timestamp query 後，讀回的 `times[0]` 與 `times[1]` 都是 0，或 `times[1]` 小於 `times[0]`。請列出三個可能原因與對應檢查方式。

**步驟**：

1. 檢查 `adapter.features.has('timestamp-query')` 是否為真，以及 `requestDevice` 是否確實帶了 `requiredFeatures`；若未啟用，時間戳不會被寫入。
2. 檢查 `querySet` 的 `count` 與 `beginningOfPassWriteIndex`、`endOfPassWriteIndex` 是否落在其範圍內，且兩個索引沒有重複或顛倒。
3. 確認 `resolveQuerySet()` 的 `firstQuery`、`queryCount` 與目標 buffer 大小（`queryCount × 8` 位元組）正確，且 `resolveBuffer` 具 `QUERY_RESOLVE` usage。
4. 另需注意部分瀏覽器會量化或遮罩時間戳；若硬體與瀏覽器不提供有效值，應降級為相對比較或 CPU 側計時。

**解答**：依序核對特徵啟用、索引與 count 設定、resolve 目的地與 usage，最後確認瀏覽器實作是否限制時間戳精度。大多數「全為 0」的情況來自漏掉 `requiredFeatures` 或忘了呼叫 `resolveQuerySet()`。
:::

:::quiz[🧠 小測 9-3]
**1. 使用 timestamp query 前的必要步驟是什麼？**
- [x] 確認 `adapter.features.has('timestamp-query')` 並在 `requestDevice` 要求該特徵
- [ ] 只要在著色器裡宣告 `@builtin(timestamp)` 即可
- [ ] 不需要任何檢查，所有 WebGPU 裝置都保證支援

> 解析：`timestamp-query` 是選用功能，須先查詢適配器能力並在建立裝置時明確要求，否則無法建立 timestamp `GPUQuerySet`。

**2. 從 `GPUQuerySet` 取得時間戳數值的正確流程為何？**
- [x] `resolveQuerySet()` → 複製到可映射 buffer → `mapAsync()` 後以 `BigUint64Array` 讀取
- [ ] 直接呼叫 `querySet.read()` 取得毫秒數
- [ ] 在 `queue.submit()` 後立即同步讀取 `querySet` 的內容

> 解析：`GPUQuerySet` 不可直接由 CPU 讀取，必須先 resolve 到具 `QUERY_RESOLVE` usage 的 buffer，再經由複製與映射取出奈秒單位的 64 位元整數。

**3. 為什麼時間戳差值應先以 `BigInt` 相減再轉為 `Number`？**
- [x] 避免先將大的絕對奈秒時間戳轉成浮點數而遺失精度
- [ ] 因為 `BigUint64Array` 只能存放字串
- [ ] 因為 WebGPU 規定時間戳必須是 32 位元整數

> 解析：時間戳為 64 位元奈秒整數，先轉成 `Number` 會超過 53 位元精確整數範圍；先做 `BigInt` 相減 再除以 1e6 才能保留準確差值。
:::

## 9-4 常見最佳化手法與取捨

有了量測數據，就能對症下藥。常見手法可依作用層面分成三類：**減少工作量**（降低解析度、縮減 overdraw、簡化著色器公式）、**減少資料搬運**（壓縮紋理、f16 儲存、合併存取、以 `var<workgroup>` 共享記憶體重用瓦片）、以及**減少 CPU 開銷**（重用管線與 bind group、批次合併、實例化、避免幀中同步讀回）。關鍵不是把所有手法都套上，而是讓手法對應到 9-1 找出的瓶頸：對頻寬受限的程式碼瘋狂簡化 ALU，幾乎不會帶來收益。

以資料重用為例，矩陣乘法或影像卷積若讓同一個 workgroup 反覆從全域記憶體抓相同資料，頻寬會迅速耗盡；把一小塊瓦片載入 `var<workgroup>` 後，組內所有 invocation 都能從低延遲的共享記憶體讀取，全域讀取量可下降一個數量級。下面的 WGSL 示範以 16×16 瓦片計算矩陣乘法，並在載入與讀取之間以 `workgroupBarrier()` 確保同步：

```wgsl
@group(0) @binding(0) var<storage, read> A: array<f32>;
@group(0) @binding(1) var<storage, read> B: array<f32>;
@group(0) @binding(2) var<storage, read_write> C: array<f32>;

const N: u32 = 1024u;
const TILE: u32 = 16u;
var<workgroup> tileA: array<array<f32, 16>, 16>;
var<workgroup> tileB: array<array<f32, 16>, 16>;

@compute @workgroup_size(16, 16)
fn matmul(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let row = gid.y;
  let col = gid.x;
  var acc = 0.0;
  for (var t: u32 = 0u; t < N / TILE; t = t + 1u) {
    tileA[lid.y][lid.x] = A[row * N + t * TILE + lid.x];
    tileB[lid.y][lid.x] = B[(t * TILE + lid.y) * N + col];
    workgroupBarrier();
    for (var k: u32 = 0u; k < TILE; k = k + 1u) {
      acc = acc + tileA[lid.y][k] * tileB[k][lid.x];
    }
    workgroupBarrier();
  }
  C[row * N + col] = acc;
}
```

但每項最佳化都有代價，取捨無可避免。降低精度可省一半頻寬，卻可能引入 banding 或數值不穩，且 WGSL 使用 `f16` 型別需要 `shader-f16` 特徵（頂點的 `float16x2`／`float16x4` 格式與 `rgba16float` 紋理則在基礎 WebGPU 即可用）；深度預先通道能抑制 overdraw，代價是多跑一次幾何；共享記憶體能省頻寬，卻增加同步與 bank conflict 的複雜度；合併批次降低 draw call，卻讓單一物件的更新較不彈性。此外還要權衡低功耗裝置的發熱、行動裝置的頻寬，以及程式碼日後的可維護性。

| 手法 | 對應瓶頸 | 主要收益 | 必須付出的取捨 |
| --- | --- | --- | --- |
| 重用管線與 bind group | CPU 受限 | 消除每幀建立與驗證成本 | 需事先規劃 layout 與快取鍵值 |
| 實例化／批次合併 | CPU 受限 | 大幅減少 draw call | 個別物件的材質與更新較不彈性 |
| 共享記憶體瓦片 | GPU 頻寬受限 | 降低全域記憶體讀取量 | 增加同步、佔用 workgroup 記憶體 |
| f16／壓縮紋理 | GPU 頻寬受限 | 資料量減半或更多 | 精度與畫質可能下降，須確認特徵支援 |
| 深度預先通道 | 過度繪製（overdraw） | 避免被遮擋像素執行昂貴片元著色 | 多一次幾何與深度寫入成本 |
| 降低解析度／動態解析度 | 像素或頻寬受限 | 直接按比例縮減像素工作量 | 畫面銳利度下降，需良好的升採樣 |

:::tip[💡 小技巧]
依固定順序推進：先量測並記錄基線 → 消除 CPU 端明顯浪費（重建資源、同步讀回）→ 針對已確認的 GPU 瓶頸選手法 → 最後才微調著色器指令。每完成一步就重跑同一套量測，確認收益真實存在。
:::

:::warning[⚠️ 常見錯誤]
過早最佳化往往比不最佳化更糟：沒確認瓶頸就把結構陣列改成 SoA、硬塞共享記憶體，可能反而引入 bank conflict 與額外屏障，讓程式變慢又難讀。任何最佳化都應有前後對照數據支持，且不得破壞正確性。
:::

:::example[📝 例題 1：是否該加入深度預先通道]
**題目**：一個有大量不透明建築物互相遮擋的場景，片元著色器包含昂貴的 PBR 光照。timestamp query 顯示 render pass 佔 14 ms，且估計約 65% 的片元最終被遮擋。工程師考慮加入深度預先通道（先只寫深度、不著色，再以 `depthCompare: 'equal'` 著色）。請分析是否值得。

**步驟**：

1. 辨識成本來源：被遮擋的片元仍執行完整 PBR 計算，属于過度繪製造成的浪費。
2. 預估收益：若深度預先通道能剔除大部分被遮擋片元，片元著色次數可望大幅下降。
3. 預估代價：多一次頂點處理與深度寫入，且需兩次 pass 與額外管線狀態。
4. 判斷依據：目前片元著色成本極高（14 ms）且遮擋比例大，收益明顯大於新增的幾何成本；若場景幾何簡單、片元著色便宜，則可能不划算。

**解答**：值得嘗試，並以量測驗證。加入深度預先通道後，若總 render 時間（預先通道＋正式著色）低於原本 14 ms 即為淨收益；同時應配合不透明物件由近到遠排序、啟用合適的 depth clip，讓剔除效果最大化。記得在幾何簡單或著色輕量的場景重新評估，這不是萬用解法。
:::

:::example[📝 例題 2：f16 帶來的精度與相容性取捨]
**題目**：某粒子模擬以 `array<f32>` 儲存位置與速度，頻寬受限。團隊想改用 f16 讓緩衝區減半，但担心累加誤差與裝置相容性。請提出一個兼顧頻寬與精度的設計。

**步驟**：

1. 區分儲存與運算：储存格線用 f16 可省一半頻寬，但長時間累加位置仍有誤差累積風險。
2. 分層處理：將緩衝區中的 position 與 velocity 以 f16（或 `float16x2`／`float16x4` 頂點格式、`rgba16float` 紋理）儲存，讀入暫存器後提升為 f32 做積分累加，寫回時再轉回 f16。
3. 確認特徵支援：若著色器原始碼要直接使用 `f16` 型別，須檢查 `device.features.has('shader-f16')` 並在 `requestDevice` 要求；若只用 f16 頂點格式或紋理格式，則基礎 WebGPU 即可。
4. 驗證畫質：比較長時間模擬後的位置漂移，必要時僅對速度用 f16、位置維持 f32。

**解答**：採用「f16 儲存、f32 運算」的混合設計：頻寬減半，累加仍保有 f32 精度，並依實際使用的 f16 形式確認是否需要 `shader-f16` 特徵。最後以畫面與數值漂移量測取捨是否可接受，別為了省频寬而犧牲模擬穩定性。
:::

:::quiz[🧠 小測 9-4]
**1. 對一個已確認為「頻寬受限」的著色器，下列何者最可能帶來明顯改善？**
- [x] 以 `var<workgroup>` 共享記憶體重用瓦片，或用 f16 減少讀寫位元組
- [ ] 把迴圈展開以減少分支，但不改變記憶體存取量
- [ ] 增加更多 draw call 以細分工作

> 解析：頻寬受限的成本由搬運位元組數決定，減少全域記憶體讀寫或提高資料重用才對症；純粹增加 ALU 效率收益有限。

**2. 加入深度預先通道的主要取捨是什麼？**
- [x] 以多一次幾何與深度寫入，換取減少被遮擋片元的昂貴著色
- [ ] 以更高精度換取更低頻寬
- [ ] 以更多 CPU bind group 換取更少 GPU 記憶體

> 解析：深度預先通道先建立深度資訊，讓後續 pass 跳過被遮擋像素；當片元著色昂貴且遮擋多時划算，反之可能得不償失。

**3. 在 WGSL 原始碼中直接使用 `f16` 型別，需要什麼條件？**
- [x] 裝置需支援並要求 `shader-f16` 特徵
- [ ] 完全不需要，f16 是 WGSL 核心必備型別
- [ ] 只要在 `beginRenderPass` 設定 `f16: true`

> 解析：WGSL 的 `f16` 型別屬選用功能，需 `shader-f16`；但 `float16x2`／`float16x4` 頂點格式與 `rgba16float` 紋理在基礎 WebGPU 即可使用，兩者不可混淆。
:::

:::try[🧪 試試看]
挑一個你先前寫過的計算或渲染程式，先量測並記錄基線（解析度、幀時間、`cpuSubmitMs`）。接著依 9-1 的三組對照實驗判斷瓶頸：降低解析度、簡化著色器、移除每幀重建的資源。若裝置支援 `timestamp-query`，再加入 9-3 的計測，把每個 pass 的 GPU 耗時列出來，對照你的猜測是否一致。
:::

:::challenge[🔥 挑戰題]
實作一個 1024×1024 的矩陣乘法，先寫一版直接從全域記憶體讀取每個元素的 WGSL 核心並量測；再改為 9-4 的 16×16 `var<workgroup>` 瓦片版本，於相同輸入下重測。比較兩版的 GPU 時間與頻寬估算，並嘗試調整 `TILE` 大小（8、16、32），觀察共享記憶體容量與同步成本如何影響結果，寫下你找到的最佳設定與理由。
:::

:::key[🔑 名詞卡]
**瓶頸（bottleneck）**：限制整體效能的最慢環節，分 CPU 與 GPU 兩條時間軸。**算術強度（arithmetic intensity）**：運算次數除以讀寫位元組數，用來區分頻寬受限與運算受限。**Roofline 模型**：以算術強度對照硬體頻寬與算力上限的效能圖。**Overdraw**：同一像素被多次著色，常由遮擋造成。**Bind group 重用**：以明確 layout 讓多條管線共用同一組資源綁定。**Timestamp query**：在 GPU 時間軸上量測 pass 執行區間的選用功能。**Dynamic offset**：不改 bind group 而切換 buffer 內偏移量的機制。**瓦片化（tiling）**：將資料分成小塊載入 workgroup 共享記憶體以重用資料。**f16**：16 位元浮點數，可省頻寬但需留意精度與 `shader-f16` 特徵。
:::

:::exam[🏆 大測：第 9 章]
**1. 最佳化流程的第一步應該是什麼？**
- [x] 先量測並找出瓶頸，建立可比較的基線
- [ ] 立刻把所有著色器改寫成 f16
- [ ] 先增加解析度以測試硬體極限

> 解析：沒有量測就最佳化容易改錯地方；先建立基線並定位瓶頸，才能讓後續每一步都有明確目標與驗證依據。

**2. 幀時間 16.7 ms 中，`cpuSubmitMs` 為 13 ms、`gpuWaitMs` 為 3 ms，最可能的瓶頸是什麼？**
- [x] CPU 受限，應著手減少每幀 GPU 物件建立與 draw call
- [ ] GPU 運算受限，應簡化片元著色器
- [ ] 顯示器刷新率不足，無需修改程式

> 解析：CPU 準備命令的成本已佔用大部分預算，GPU 尚有空餘；應從重用管線與 bind group、合併批次等 CPU 端手法著手。

**3. 「算術強度」的定義為何？**
- [x] 執行的浮點運算次數 ÷ 讀寫的位元組數
- [ ] GPU 時脈 ÷ 記憶體容量
- [ ] 頂點數 ÷ 三角形數

> 解析：算術強度描述每讀寫一位元組做了多少運算，是 roofline 模型中區分頻寬受限與運算受限的關鍵指標。

**4. 下列哪種工作最可能是運算受限（compute-bound）？**
- [x] 在每個輸出元素上執行上千次乘加的矩陣乘法
- [ ] 只做一次加法的向量加法
- [ ] 單純把貼圖颜色直接複製到畫面

> 解析：矩陣乘法在少量資料上執行大量算術，算術強度高，容易讓 ALU 飽和；其餘例子每筆資料運算極少，屬頻寬受限。

**5. 為什麼 `layout: 'auto'` 不利於 bind group 重用？**
- [x] 它為每條管線各自推導獨立 layout，使 bind group 無法跨管線共用
- [ ] 它會自動禁用 `createBindGroup`
- [ ] 它只允許一個 binding

> 解析：明確建立共用 `GPUBindGroupLayout` 與 `GPUPipelineLayout`，才能讓多條管線使用同一個 bind group。

**6. bind group 建立後想更新 uniform 內容，應該怎麼做？**
- [x] 更新它所指向的 buffer，或使用 dynamic offset
- [ ] 呼叫 `bindGroup.update()` 替換條目
- [ ] 銷毀並重建 bind group

> 解析：bind group 不可變，但底層 buffer 可更新；dynamic offset 讓單一 bind group 服務不同資料區段，避免重建成本。

**7. 資源依更新頻率分層時，group 0 通常放什麼？**
- [x] 全場景共用、最少變動的相機與全域光源參數
- [ ] 每個物件獨立的模型矩陣
- [ ] 每幀重新建立的暫存緩衝區

> 解析：最不常變的資源放最內層 group 0，全幀只綁定一次；模型矩陣這類高頻變動資料放外層 group 並搭配 dynamic offset。

**8. 使用 timestamp query 時，時間戳的單位與型別為何？**
- [x] 奈秒，以 64 位元無號整數（BigUint64）表示
- [ ] 毫秒，以 32 位元浮點數表示
- [ ] 幀數，以字串表示

> 解析：`resolveQuerySet()` 解析出的每個時間戳佔 8 位元組、單位為奈秒，應以 `BigUint64Array` 讀取，先做 `BigInt` 相減再換算毫秒。

**9. 為什麼不建議每幀都 `mapAsync()` 讀回 timestamp 結果？**
- [x] 映射會迫使 CPU 等待 GPU 完成，製造同步瓶頸並干擾量測
- [ ] 會讓 `GPUQuerySet` 自動失效
- [ ] 瀏覽器禁止在同一幀讀取兩次

> 解析：頻繁讀回會破壞 CPU 與 GPU 的重疊，反而讓量測失真；應改為定頻取樣或使用多個讀回 buffer 輪替。

**10. 關於最佳化取捨，下列敘述何者最正確？**
- [x] 每項手法都有代價，應依已確認的瓶頸選擇，並以前後量測驗證淨收益
- [ ] 所有最佳化都能同時提升畫質、頻寬與 CPU 速度，沒有 trade-off
- [ ] 只要套用越多手法，效能一定越好

> 解析：f16 換精度、深度預先通道換幾何成本、共享記憶體換同步複雜度；唯有對應瓶頸並經量測驗證，最佳化才真正有效。
:::
