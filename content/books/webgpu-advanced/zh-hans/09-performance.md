---
title: '性能分析与优化'
order: 9
level: 3
minutes: 20
summary: '建立测量先于猜测的性能思维：分辨 CPU 与 GPU 瓶颈、带宽与计算限制，通过 bind group 与管线重用降低提交成本，运用 timestamp query 取得 GPU 时间，并在工作量、精度与弹性之间做出有根据的优化取舍。'
---

:::note[📌 本章重点]
写出能跑的 WebGPU 程序，和写出能流畅跑的程序，是两件不同的事。本章从「先测量、再动手」出发，教你分辨时间究竟花在 CPU 的命令准备还是 GPU 的实际执行，进一步判断是内存带宽还是算术逻辑限制了吞吐；接着探讨 bind group 与管线重用如何消除每帧的反复开销，示范用 timestamp query 取得 GPU 时间轴上的真实数据，最后整理常见优化手法与它们必须付出的取舍。
:::

## 9-1 瓶颈定位：CPU vs GPU、带宽 vs 计算

优化最昂贵的错误，是还没测量就开始改代码。一帧的完成时间由两条时间轴共同决定：**CPU 时间轴**负责模拟、资源管理、命令编码与 `queue.submit()`；**GPU 时间轴**负责真正执行顶点、片元与计算着色器。两条轴可以重叠，但整体帧率取决于较慢的那一条，就像漏斗的流量由最窄处决定。因此第一步永远是找出瓶颈，而不是猜测哪一段「应该」很慢。

**CPU 瓶颈**通常来自每帧重复建立 GPU 对象（例如 `createBuffer`、`createBindGroup`、`createRenderPipeline`）、过多的 `draw()` 与 `setBindGroup()` 调用、在帧中调用 `mapAsync()` 等待数据回传，或 JavaScript 端大量短期对象造成的垃圾回收停顿。典型症状是 CPU 占用率高、GPU 常有空档，而且提高分辨率几乎不改变帧时间——因为 GPU 本来就没被喂饱。

**GPU 瓶颈**则可再细分为「带宽受限」与「计算受限」。关键指标是**算术强度**（arithmetic intensity），定义为执行的浮点计算次数除以读写的字节数；配合 roofline 模型，就能判断工作负载撞上了哪一道天花板。向量加法、图像模糊、贴图采样每笔数据只配到少量计算，算术强度低，多半卡在内存带宽；反之，PBR 光照、光线追踪与矩阵乘法在同样的数据上反复计算，算术强度高，才真正受限于 ALU 计算能力。

在实践中可以用三组对照实验收敛答案：一是同时记录 CPU 提交耗时与 GPU 完成耗时；二是把分辨率减半，若帧时间大幅下降，代表像素工作量或带宽主导；三是把着色器替换成只做极少计算的精简版本，若时间几乎不变，代表瓶颈不在计算而在数据搬运。下面这段程序示范如何用 `performance.now()` 与 `onSubmittedWorkDone()` 分开观察两条时间轴：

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

`cpuSubmitMs` 量的是 JavaScript 编码与提交的成本；`gpuWaitMs` 则包含排队等待与 GPU 实际执行，是个粗略但实用的上界。若要精确分离单一 pass 的 GPU 时间，需要 9-3 介绍的 timestamp query。

| 瓶颈类型 | 典型症状 | 验证实验 | 主要对策 |
| --- | --- | --- | --- |
| CPU 受限 | CPU 占用高、GPU 空闲、分辨率不影响帧时间 | 缩减 draw call 或缓存资源后帧时间明显下降 | 重用管线与 bind group、合并批次、避免帧中同步 |
| GPU 带宽受限 | 加大工作量时间线性上升、降低分辨率或 bit 深度立即变快 | 减少读写字节数，观察是否等比加速 | 压缩纹理、f16、合并访问、共享内存重用 |
| GPU 计算受限 | 降低分辨率帮助有限、简化计算公式即加速 | 把密集公式换成近似式，比较帧时间 | 改良演算法、降低精度、减少分支发散 |
| 同步等待 | 帧时间出现规律的尖峰或卡顿 | 移除 `mapAsync` 读回后尖峰消失 | 双缓冲、非同步读回、错开取样帧 |

:::tip[💡 小技巧]
优化前先记下「基线」：分辨率、设备、画面内容与平均帧时间。之后每次只改一个变因并重新测量，才能确定改善来自你的改动，而不是硬件超频 或场景刚好变简单。
:::

:::warning[⚠️ 常见错误]
`queue.submit()` 是非同步的，它回传时 GPU 往往才刚要开始工作。直接用 `performance.now()` 包住 submit 当成「GPU 执行时间」会严重低估；反过来说，`onSubmittedWorkDone()` 也把排队等待算进去，不能视为纯 GPU 耗时，两者要搭配解读。
:::

:::example[📝 例题 1：判断帧时间卡在哪一条轴]
**题目**：某场景目标为 60 FPS（每帧 16.7 ms）。实测 `cpuSubmitMs` 平均 12.4 ms，`gpuWaitMs` 平均 3.1 ms；把分辨率从 1920×1080 降到 960×540 后，总帧时间只变成 15.6 ms。请判断瓶颈并提出两个改善方向。

**步骤**：

1. 比较两条时间轴：CPU 提交 12.4 ms 已接近 16.7 ms 预算，GPU 等待仅 3.1 ms，CPU 明显较慢。
2. 交叉验证：分辨率减半意味著像素数降为四分之一，但帧时间只改善约 1 ms，符合「GPU 本来就没吃满」的推论。
3. 锁定 CPU 端常见开销：每帧建立 bind group、重复建立管线、过多 draw call 或同步读回。
4. 提出对应对策：缓存并重用 GPU 对象，减少每帧命令数量。

**解答**：瓶颈在 CPU 而非 GPU。改善方向之一是将 `GPUBindGroupLayout`、`GPUPipelineLayout` 与管线在初始化时建立一次，帧中只切换 bind group（见 9-2）；方向之二是合并批次或以实例化减少 draw call，并确认帧中没有 `mapAsync()` 造成的同步等待。
:::

:::example[📝 例题 2：用算术强度判读模糊卷积]
**题目**：工程师比较 3×3 与 7×7 两版高斯模糊，两版都先把图像瓦片载入 `var<workgroup>` 共享内存再卷积，因此每张图像只从全局内存读一次。7×7 的乘加次数约为 3×3 的五倍，但实测帧时间只增加约 20%。请解释原因，并判断接下来该优先做什么。

**步骤**：

1. 两版的全局内存读写量几乎相同，因为数据已由共享内存重用，只读一次、写一次。
2. 乘加次数增加五倍，时间却只增 20%，代表 ALU 不是主导成本，仍有大量时间花在数据搬运与固定开销上。
3. 以算术强度来看，7×7 版本提高了每字节的计算量，但尚未突破带宽天花板，因此时间主要由字节数决定。
4. 推论后续最有效的方向是继续缩减读写字节，而不是再简化卷积公式。

**解答**：这是典型的带宽受限（memory-bound）讯号。与其继续削减乘加次数，不如把纹理改为压缩格式或 f16 浮点表示、合并相邻通道的访问、或降低处理分辨率；这些做法直接减少字节数，对带宽受限的收益远大于微调算术。
:::

:::quiz[🧠 小测 9-1]
**1. 分辨率减半后帧时间几乎不变，最合理的推论是什么？**
- [x] 瓶颈多半在 CPU 或与像素无关的阶段，GPU 未被充分使用
- [ ] 瓶颈一定是片元着色器的计算量
- [ ] 带宽已完全饱和，必须立刻提高分辨率

> 解析：若像素数降为四分之一而时间不变，代表成本不在逐像素工作上；应回头检查 CPU 提交、draw call 或同步等待。

**2. 下列哪一种工作负载的算术强度通常最低、最容易受限于内存带宽？**
- [x] 向量加法：每个元素只做一次加法，却要读两个、写一个 f32
- [ ] 1024×1024 矩阵乘法：每个输出累加上千次乘加
- [ ] 多次反复迭代的光线追踪核心

> 解析：算术强度是计算数除以字节数；向量加法每 12 字节仅一次加法，远低于可让 ALU 饱和的水准。

**3. 关于 `onSubmittedWorkDone()` 的叙述，何者正确？**
- [x] 它会在已提交工作完成时解析，但耗时包含排队等待，不等于纯 GPU 执行时间
- [ ] 它会在 `queue.submit()` 调用的瞬间同步回传 GPU 耗时
- [ ] 它只测量 CPU 端 JavaScript 的编码时间

> 解析：此方法等待伫列排空，因此同时反映 CPU 送出速度与 GPU 执行；要分离单一 pass 的 GPU 时间需使用 timestamp query。
:::

## 9-2 bind group 与管线重用

WebGPU 的 `createRenderPipeline`、`createComputePipeline` 与 `createBindGroup` 都不是廉价操作：背后涉及着色器编译、状态验证与描述的配置。若在每一帧重新建立它们，CPU 时间轴很快就会被吃光，还会制造大量垃圾回收压力。优化的核心原则是**把建立成本移到初始化阶段，让帧中只做轻量的切换**。

最容易踩的坑是 `layout: 'auto'`。这个便利选项会为每一条管线各自推导出一份专属的 `GPUBindGroupLayout`；即使两条管线的 WGSL `binding` 宣告完全相同，这两份 layout 仍是不同对象，无法共用同一个 bind group。只要明确建立 `GPUBindGroupLayout` 与 `GPUPipelineLayout`，并传给所有需要共用资源的管线，bind group 就能直接重用，切换管线时也不必重设绑定。

更进一步，应依**更新频率**把资源分层放进不同 bind group：group 0 放整帧甚至整个场景都不变的相机、光源与共用采样器；group 1 放每个材质共用的贴图与材质参数；group 2 放每个对象各自的模型矩阵。渲染时先设一次 group 0，再在材质或对象切换时只更新变动的 group，命令缓冲区体积与 CPU 调用次数都会大幅下降。

还要记住 bind group 是**不可变**的：建立后不能修改其中的 resource 条目。想更新 uniform 数值，应该更新底层 buffer（必要时搭配 `hasDynamicOffset` 或 ring buffer 配置），而不是重建 bind group。管线本身也适合缓存：以着色器模组与渲染状态组成的键值保存实例，并在初始化时用 `createRenderPipelineAsync()` 避免编译卡住主执行绪。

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

上例中 `opaquePipeline` 与 `cutoutPipeline` 共用同一份 `pipelineLayout`，因此同一个 `sharedBindGroup` 可以直接交给两条管线使用，无须为每条管线各建一份。

| 分层 | 更新频率 | 典型内容 | 好处 |
| --- | --- | --- | --- |
| group 0 | 每帧一次或更少 | 相机矩阵、全局光源、共用采样器 | 全场景只绑定一次 |
| group 1 | 每个材质切换 | 贴图视图、材质参数、混合设置 | 同材质对象间重用 |
| group 2 | 每个对象切换 | 模型矩阵、实例偏移、dynamic offset | 靠偏移量共用单一 bind group |
| 管线缓存 | 初始化或首次使用 | 着色器模组＋渲染状态的组合 | 避免在帧中触发编译 |

:::tip[💡 小技巧]
把最不常变动的资源放在 group 0、最常变动的放在 group 2，并让管线按 group 0 → 1 → 2 的顺序列出 bind group。大多数实现对前置 group 的缓存最有效，分批更新时也能少做无效绑定。
:::

:::warning[⚠️ 常见错误]
一是误以为 `layout: 'auto'` 推导出的同构 layout 可以互通，结果把 A 管线的 bind group 传给 B 管线而验证失败；二是每帧调用 `createBindGroup()` 只为了改一个 uniform 值。正确做法是保留 bind group，改写它所指向的 buffer，或使用 dynamic offset。
:::

:::example[📝 例题 1：估算重用前后的建立次数]
**题目**：一个场景有 1000 个对象、20 种材质，全部共用同一组相机参数。若每帧为每个对象建立一个 bind group，与采用三层分组并缓存相比，每帧 `createBindGroup()` 的次数各是多少？

**步骤**：

1. 未重用：每个对象一份完整 bind group，共 1000 次 `createBindGroup()`。
2. 三层分组：group 0 相机参数全场景共用，1 次；group 1 材质参数按 20 种材质缓存，最多 20 次；group 2 若模型矩阵放在同一个大 buffer 并用 dynamic offset，只需 1 个 bind group。
3. 加总：初始化或缓存失效时共 1 + 20 + 1 = 22 次，之后每帧为 0 次新建，只做 `setBindGroup` 与偏移更新。
4. 比较：从每帧 1000 次配置降到近乎零，CPU 提交时间大幅缩减。

**解答**：原本每帧 1000 次；三层分组并缓存后，稳定状态下每帧 0 次新建 bind group（仅初次建立约 22 个），代价是每帧仍有 1000 次左右的 `setBindGroup(2, ...)` 或偏移更新，但后者远比建立对象便宜。
:::

:::example[📝 例题 2：判断两条管线能否共用 bind group]
**题目**：开发者用 `createRenderPipeline({ layout: 'auto', ... })` 分别建立了 `pipelineA` 与 `pipelineB`，两者引用的 WGSL 模组在 `@group(0)` 的 binding 宣告几乎一致，只差一个 `@binding(3)` 的类型。他能否把 `pipelineA.getBindGroupLayout(0)` 建立的 bind group 直接给 `pipelineB` 使用？若想共用该怎么改？

**步骤**：

1. `layout: 'auto'` 为每条管线各自生成 layout，两者不是同一个 `GPUBindGroupLayout` 对象。
2. 即使某些 binding 相同，WebGPU 仍以 layout 对象本身判断相容性，因此不能直接混用。
3. 而且两者 binding 宣告本就不同，自动推导的 layout 结果必然相异。
4. 解法是明确建立一份同时满足两条管线的 `GPUBindGroupLayout`，再以同一份 `GPUPipelineLayout` 建立两条管线。

**解答**：不能共用。应改为显式建立 `GPUBindGroupLayout` 与 `GPUPipelineLayout`，并把 `layout` 设为该 `pipelineLayout`；若两条管线的 binding 集合真的不同，则让共用部分放 group 0、差异部分放 group 1，让 group 0 的 bind group 仍可重用。
:::

:::quiz[🧠 小测 9-2]
**1. 为什么两条都使用 `layout: 'auto'` 的管线，通常无法共用 bind group？**
- [x] 每条管线各自推导出独立的 `GPUBindGroupLayout` 对象，相容性以对象为准
- [ ] 因为 `auto` 模式禁止建立 bind group
- [ ] 因为 WGSL 不允许两条管线有相同的 binding 编号

> 解析：`layout: 'auto'` 会为每条管线生成专属 layout；要共用 bind group，必须明确建立并传入同一份 `GPUBindGroupLayout`／`GPUPipelineLayout`。

**2. 想更新 uniform buffer 中的相机矩阵，最合适的做法是什么？**
- [x] 直接写入既有 buffer，保留原本的 bind group
- [ ] 每帧重建 bind group 指向新 buffer
- [ ] 重建整条渲染管线以更新描述符

> 解析：bind group 本身不可变，但它指向的 buffer 内容可以更新；搭配 dynamic offset 或 ring buffer 还能避免帧内数据覆写冲突。

**3. 依更新频率分层时，模型矩阵这类每个对象都不同的数据通常放在哪一层？**
- [x] 更新最频繁的那一层，例如 group 2，并搭配 dynamic offset
- [ ] 与相机矩阵一起放在 group 0
- [ ] 直接写死在着色器原始码中

> 解析：模型矩阵随对象切换，放最外层并用 dynamic offset 可让同一个 bind group 服务所有对象，兼顾弹性与低开销。
:::

## 9-3 timestamp query 与性能计测

CPU 侧的 `performance.now()` 只能告诉你「送出命令」与「等到 GPU 完成」之间过了多久，却无法回答「这一个 compute pass 到底跑了几毫秒」。**Timestamp query** 是 WebGPU 提供的 GPU 时间轴测量机制：在 pass 开始与结束时各写入一个时间戳，两者相减即得该 pass 在 GPU 上的实际执行区间，不受 CPU 排队延迟干扰。

它是一项**可选功能**，不是所有设备都保证支援。使用前必须先检查 `adapter.features.has('timestamp-query')`，并在 `requestDevice({ requiredFeatures: ['timestamp-query'] })` 明确要求；若特征不可用，程序应自动降级为 CPU 侧计时或跳过测量，而不是直接崩溃。部分浏览器基于安全考量会对时间戳做量化或加入杂讯，因此数值适合用来比较同一设备上的相对增减，不宜当作跨硬件的绝对评测基准。

测量流程固定为四步：建立 `GPUQuerySet`（`type: 'timestamp'`，`count` 为时间戳数量）；在 `beginComputePass()` 或 `beginRenderPass()` 的 `timestampWrites` 指定写入索引；用 `encoder.resolveQuerySet()` 把结果解析到具 `QUERY_RESOLVE`用途的 buffer；再 `copyBufferToBuffer()` 到可映射的读回 buffer，于 `submit()` 之后 `mapAsync()` 取出 `BigUint64Array`。每个时间戳占 8 字节，数值单位是奈秒。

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

要同时测量多个 pass，就把 `count` 扩充为 `2 × pass 数`，并为每个 pass 分配不重叠的 `beginningOfPassWriteIndex` 与 `endOfPassWriteIndex`。记得先以 `BigInt` 相减再转成 `Number`，避免先把绝对时间戳转成浮点数而遗失精度。

| 比较项目 | CPU 侧 `performance.now()` | GPU timestamp query |
| --- | --- | --- |
| 测量对象 | 送入命令与等待完成的墙钟时间 | GPU 时间轴上的 pass 执行区间 |
| 是否含排队延迟 | 是 | 否 |
| 粒度 | 整个 submit 或整帧 | 单一 render／compute pass |
| 需求 | 无 | `timestamp-query` feature 与 `GPUQuerySet` |
| 主要限制 | 无法分离 GPU 内部阶段 | 可选功能、可能被量化、需读回缓冲 |

:::tip[💡 小技巧]
把计测包成可开关的 profiler 模组：开发环境启用 timestamp query 并输出各 pass 耗时，正式环境依 `adapter.features` 自动降级。如此既能保留完整诊断能力，也不会在不支援的设备上掷出例外。
:::

:::warning[⚠️ 常见错误]
不要在每一帧都 `mapAsync()` 读回时间戳。映射会迫使 CPU 等待 GPU 完成，等于亲手制造同步瓶颈，量到的数据反而失真。请改为每隔固定帧数取样，或准备多个读回 buffer 轮替，让 GPU 持续满载。
:::

:::example[📝 例题 1：合并 CPU 与 GPU 数据解读帧时间]
**题目**：某帧总时间 16.7 ms。timestamp query 显示 compute pass 7.8 ms、render pass 2.4 ms，其余 pass 约 0.5 ms；CPU 侧测得 `cpuSubmitMs` 为 3.2 ms。请解释为何 GPU 总耗时约 10.7 ms，但整帧却是 16.7 ms。

**步骤**：

1. 加总 GPU 各 pass：7.8 + 2.4 + 0.5 = 10.7 ms，低于 16.7 ms 的帧预算。
2. CPU 提交 3.2 ms，也低于预算，因此不是单纯的 CPU 或 GPU 超载。
3. 剩余约 6 ms 的常见来源是垂直同步（vsync）等待、浏览器合成与呈现延迟，或 CPU 在 submit 之外的模拟与资源准备工作。
4. 结论：若目标是降低功耗或更大余量，可优先砍掉 7.8 ms 的 compute pass；若目标是更高的更新率，则须一并检查呈现管线与模拟成本。

**解答**：GPU 实际工作约 10.7 ms、CPU 提交 3.2 ms，两者可重叠，因此瓶颈不在两者本身，而多半是 vsync 节流或提交之外的 CPU 工作。timestamp query 的价值正在于排除「以为 GPU 很慢」的误判，把注意力导向真正未优化的区段。
:::

:::example[📝 例题 2：时间戳读回异常的排查]
**题目**：开发者启用 timestamp query 后，读回的 `times[0]` 与 `times[1]` 都是 0，或 `times[1]` 小于 `times[0]`。请列出三个可能原因与对应检查方式。

**步骤**：

1. 检查 `adapter.features.has('timestamp-query')` 是否为真，以及 `requestDevice` 是否确实带了 `requiredFeatures`；若未启用，时间戳不会被写入。
2. 检查 `querySet` 的 `count` 与 `beginningOfPassWriteIndex`、`endOfPassWriteIndex` 是否落在其范围内，且两个索引没有重复或颠倒。
3. 确认 `resolveQuerySet()` 的 `firstQuery`、`queryCount` 与目标 buffer 大小（`queryCount × 8` 字节）正确，且 `resolveBuffer` 具 `QUERY_RESOLVE` usage。
4. 另需注意部分浏览器会量化或遮罩时间戳；若硬件与浏览器不提供有效值，应降级为相对比较或 CPU 侧计时。

**解答**：依序核对特征启用、索引与 count 设置、resolve 目的地与 usage，最后确认浏览器实现是否限制时间戳精度。大多数「全为 0」的情况来自漏掉 `requiredFeatures` 或忘了调用 `resolveQuerySet()`。
:::

:::quiz[🧠 小测 9-3]
**1. 使用 timestamp query 前的必要步骤是什么？**
- [x] 确认 `adapter.features.has('timestamp-query')` 并在 `requestDevice` 要求该特征
- [ ] 只要在着色器里宣告 `@builtin(timestamp)` 即可
- [ ] 不需要任何检查，所有 WebGPU 设备都保证支援

> 解析：`timestamp-query` 是可选功能，须先查询适配器能力并在建立设备时明确要求，否则无法建立 timestamp `GPUQuerySet`。

**2. 从 `GPUQuerySet` 取得时间戳数值的正确流程为何？**
- [x] `resolveQuerySet()` → 复制到可映射 buffer → `mapAsync()` 后以 `BigUint64Array` 读取
- [ ] 直接调用 `querySet.read()` 取得毫秒数
- [ ] 在 `queue.submit()` 后立即同步读取 `querySet` 的内容

> 解析：`GPUQuerySet` 不可直接由 CPU 读取，必须先 resolve 到具 `QUERY_RESOLVE` usage 的 buffer，再经由复制与映射取出奈秒单位的 64 位整数。

**3. 为什么时间戳差值应先以 `BigInt` 相减再转为 `Number`？**
- [x] 避免先将大的绝对奈秒时间戳转成浮点数而遗失精度
- [ ] 因为 `BigUint64Array` 只能存放字串
- [ ] 因为 WebGPU 规定时间戳必须是 32 位整数

> 解析：时间戳为 64 位奈秒整数，先转成 `Number` 会超过 53 位精确整数范围；先做 `BigInt` 相减 再除以 1e6 才能保留准确差值。
:::

## 9-4 常见优化手法与取舍

有了测量数据，就能对症下药。常见手法可依作用层面分成三类：**减少工作量**（降低分辨率、缩减 overdraw、简化着色器公式）、**减少数据搬运**（压缩纹理、f16 存储、合并访问、以 `var<workgroup>` 共享内存重用瓦片）、以及**减少 CPU 开销**（重用管线与 bind group、批次合并、实例化、避免帧中同步读回）。关键不是把所有手法都套上，而是让手法对应到 9-1 找出的瓶颈：对带宽受限的代码疯狂简化 ALU，几乎不会带来收益。

以数据重用为例，矩阵乘法或图像卷积若让同一个 workgroup 反复从全局内存抓相同数据，带宽会迅速耗尽；把一小块瓦片载入 `var<workgroup>` 后，组内所有 invocation 都能从低延迟的共享内存读取，全局读取量可下降一个数量级。下面的 WGSL 示范以 16×16 瓦片计算矩阵乘法，并在载入与读取之间以 `workgroupBarrier()` 确保同步：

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

但每项优化都有代价，取舍无可避免。降低精度可省一半带宽，却可能引入 banding 或数值不稳，且 WGSL 使用 `f16` 类型需要 `shader-f16` 特征（顶点的 `float16x2`／`float16x4` 格式与 `rgba16float` 纹理则在基础 WebGPU 即可用）；深度预先通道能抑制 overdraw，代价是多跑一次几何；共享内存能省带宽，却增加同步与 bank conflict 的复杂度；合并批次降低 draw call，却让单一对象的更新较不弹性。此外还要权衡低功耗设备的发热、移动设备的带宽，以及代码日后的可维护性。

| 手法 | 对应瓶颈 | 主要收益 | 必须付出的取舍 |
| --- | --- | --- | --- |
| 重用管线与 bind group | CPU 受限 | 消除每帧建立与验证成本 | 需事先规划 layout 与缓存键值 |
| 实例化／批次合并 | CPU 受限 | 大幅减少 draw call | 个别对象的材质与更新较不弹性 |
| 共享内存瓦片 | GPU 带宽受限 | 降低全局内存读取量 | 增加同步、占用 workgroup 内存 |
| f16／压缩纹理 | GPU 带宽受限 | 数据量减半或更多 | 精度与画质可能下降，须确认特征支援 |
| 深度预先通道 | 过度绘制（overdraw） | 避免被遮挡像素执行昂贵片元着色 | 多一次几何与深度写入成本 |
| 降低分辨率／动态分辨率 | 像素或带宽受限 | 直接按比例缩减像素工作量 | 画面锐利度下降，需良好的升采样 |

:::tip[💡 小技巧]
依固定顺序推进：先测量并记录基线 → 消除 CPU 端明显浪费（重建资源、同步读回）→ 针对已确认的 GPU 瓶颈选手法 → 最后才微调着色器指令。每完成一步就重跑同一套测量，确认收益真实存在。
:::

:::warning[⚠️ 常见错误]
过早优化往往比不优化更糟：没确认瓶颈就把结构体数组改成 SoA、硬塞共享内存，可能反而引入 bank conflict 与额外屏障，让程序变慢又难读。任何优化都应有前后对照数据支持，且不得破坏正确性。
:::

:::example[📝 例题 1：是否该加入深度预先通道]
**题目**：一个有大量不透明建筑物互相遮挡的场景，片元着色器包含昂贵的 PBR 光照。timestamp query 显示 render pass 占 14 ms，且估计约 65% 的片元最终被遮挡。工程师考虑加入深度预先通道（先只写深度、不着色，再以 `depthCompare: 'equal'` 着色）。请分析是否值得。

**步骤**：

1. 辨识成本来源：被遮挡的片元仍执行完整 PBR 计算，属于过度绘制造成的浪费。
2. 预估收益：若深度预先通道能剔除大部分被遮挡片元，片元着色次数可望大幅下降。
3. 预估代价：多一次顶点处理与深度写入，且需两次 pass 与额外管线状态。
4. 判断依据：目前片元着色成本极高（14 ms）且遮挡比例大，收益明显大于新增的几何成本；若场景几何简单、片元着色便宜，则可能不划算。

**解答**：值得尝试，并以测量验证。加入深度预先通道后，若总 render 时间（预先通道＋正式着色）低于原本 14 ms 即为净收益；同时应配合不透明对象由近到远排序、启用合适的 depth clip，让剔除效果最大化。记得在几何简单或着色轻量的场景重新评估，这不是万用解法。
:::

:::example[📝 例题 2：f16 带来的精度与相容性取舍]
**题目**：某粒子模拟以 `array<f32>` 存储位置与速度，带宽受限。团队想改用 f16 让缓冲区减半，但担心累加误差与设备相容性。请提出一个兼顾带宽与精度的设计。

**步骤**：

1. 区分存储与计算：存储格线用 f16 可省一半带宽，但长时间累加位置仍有误差累积风险。
2. 分层处理：将缓冲区中的 position 与 velocity 以 f16（或 `float16x2`／`float16x4` 顶点格式、`rgba16float` 纹理）存储，读入暂存器后提升为 f32 做积分累加，写回时再转回 f16。
3. 确认特征支援：若着色器原始码要直接使用 `f16` 类型，须检查 `device.features.has('shader-f16')` 并在 `requestDevice` 要求；若只用 f16 顶点格式或纹理格式，则基础 WebGPU 即可。
4. 验证画质：比较长时间模拟后的位置漂移，必要时仅对速度用 f16、位置维持 f32。

**解答**：采用「f16 存储、f32 计算」的混合设计：带宽减半，累加仍保有 f32 精度，并依实际使用的 f16 形式确认是否需要 `shader-f16` 特征。最后以画面与数值漂移测量取舍是否可接受，别为了省带宽而牺牲模拟稳定性。
:::

:::quiz[🧠 小测 9-4]
**1. 对一个已确认为「带宽受限」的着色器，下列何者最可能带来明显改善？**
- [x] 以 `var<workgroup>` 共享内存重用瓦片，或用 f16 减少读写字节
- [ ] 把循环展开以减少分支，但不改变内存访问量
- [ ] 增加更多 draw call 以细分工作

> 解析：带宽受限的成本由搬运字节数决定，减少全局内存读写或提高数据重用才对症；纯粹增加 ALU 效率收益有限。

**2. 加入深度预先通道的主要取舍是什么？**
- [x] 以多一次几何与深度写入，换取减少被遮挡片元的昂贵着色
- [ ] 以更高精度换取更低带宽
- [ ] 以更多 CPU bind group 换取更少 GPU 内存

> 解析：深度预先通道先建立深度资讯，让后续 pass 跳过被遮挡像素；当片元着色昂贵且遮挡多时划算，反之可能得不偿失。

**3. 在 WGSL 原始码中直接使用 `f16` 类型，需要什么条件？**
- [x] 设备需支援并要求 `shader-f16` 特征
- [ ] 完全不需要，f16 是 WGSL 核心必备类型
- [ ] 只要在 `beginRenderPass` 设置 `f16: true`

> 解析：WGSL 的 `f16` 类型属可选功能，需 `shader-f16`；但 `float16x2`／`float16x4` 顶点格式与 `rgba16float` 纹理在基础 WebGPU 即可使用，两者不可混淆。
:::

:::try[🧪 试试看]
挑一个你先前写过的计算或渲染程序，先测量并记录基线（分辨率、帧时间、`cpuSubmitMs`）。接着依 9-1 的三组对照实验判断瓶颈：降低分辨率、简化着色器、移除每帧重建的资源。若设备支援 `timestamp-query`，再加入 9-3 的计测，把每个 pass 的 GPU 耗时列出来，对照你的猜测是否一致。
:::

:::challenge[🔥 挑战题]
实现一个 1024×1024 的矩阵乘法，先写一版直接从全局内存读取每个元素的 WGSL 核心并测量；再改为 9-4 的 16×16 `var<workgroup>` 瓦片版本，于相同输入下重测。比较两版的 GPU 时间与带宽估算，并尝试调整 `TILE` 大小（8、16、32），观察共享内存容量与同步成本如何影响结果，写下你找到的最佳设置与理由。
:::

:::key[🔑 名词卡]
**瓶颈（bottleneck）**：限制整体性能的最慢环节，分 CPU 与 GPU 两条时间轴。**算术强度（arithmetic intensity）**：计算次数除以读写字节数，用来区分带宽受限与计算受限。**Roofline 模型**：以算术强度对照硬件带宽与算力上限的性能图。**Overdraw**：同一像素被多次着色，常由遮挡造成。**Bind group 重用**：以明确 layout 让多条管线共用同一组资源绑定。**Timestamp query**：在 GPU 时间轴上测量 pass 执行区间的可选功能。**Dynamic offset**：不改 bind group 而切换 buffer 内偏移量的机制。**瓦片化（tiling）**：将数据分成小块载入 workgroup 共享内存以重用数据。**f16**：16 位浮点数，可省带宽但需留意精度与 `shader-f16` 特征。
:::

:::exam[🏆 大测：第 9 章]
**1. 优化流程的第一步应该是什么？**
- [x] 先测量并找出瓶颈，建立可比较的基线
- [ ] 立刻把所有着色器改写成 f16
- [ ] 先增加分辨率以测试硬件极限

> 解析：没有测量就优化容易改错地方；先建立基线并定位瓶颈，才能让后续每一步都有明确目标与验证依据。

**2. 帧时间 16.7 ms 中，`cpuSubmitMs` 为 13 ms、`gpuWaitMs` 为 3 ms，最可能的瓶颈是什么？**
- [x] CPU 受限，应着手减少每帧 GPU 对象建立与 draw call
- [ ] GPU 计算受限，应简化片元着色器
- [ ] 显示器刷新率不足，无需修改程序

> 解析：CPU 准备命令的成本已占用大部分预算，GPU 尚有空余；应从重用管线与 bind group、合并批次等 CPU 端手法着手。

**3. 「算术强度」的定义为何？**
- [x] 执行的浮点计算次数 ÷ 读写的字节数
- [ ] GPU 时脉 ÷ 内存容量
- [ ] 顶点数 ÷ 三角形数

> 解析：算术强度描述每读写一字节做了多少计算，是 roofline 模型中区分带宽受限与计算受限的关键指标。

**4. 下列哪种工作最可能是计算受限（compute-bound）？**
- [x] 在每个输出元素上执行上千次乘加的矩阵乘法
- [ ] 只做一次加法的向量加法
- [ ] 单纯把贴图颜色直接复制到画面

> 解析：矩阵乘法在少量数据上执行大量算术，算术强度高，容易让 ALU 饱和；其余例子每笔数据计算极少，属带宽受限。

**5. 为什么 `layout: 'auto'` 不利于 bind group 重用？**
- [x] 它为每条管线各自推导独立 layout，使 bind group 无法跨管线共用
- [ ] 它会自动禁用 `createBindGroup`
- [ ] 它只允许一个 binding

> 解析：明确建立共用 `GPUBindGroupLayout` 与 `GPUPipelineLayout`，才能让多条管线使用同一个 bind group。

**6. bind group 建立后想更新 uniform 内容，应该怎么做？**
- [x] 更新它所指向的 buffer，或使用 dynamic offset
- [ ] 调用 `bindGroup.update()` 替换条目
- [ ] 销毁并重建 bind group

> 解析：bind group 不可变，但底层 buffer 可更新；dynamic offset 让单一 bind group 服务不同数据区段，避免重建成本。

**7. 资源依更新频率分层时，group 0 通常放什么？**
- [x] 全场景共用、最少变动的相机与全局光源参数
- [x] 每个对象独立的模型矩阵
- [ ] 每帧重新建立的暂存缓冲区

> 解析：最不常变的资源放最内层 group 0，全帧只绑定一次；模型矩阵这类高频变动数据放外层 group 并搭配 dynamic offset。

**8. 使用 timestamp query 时，时间戳的单位与类型为何？**
- [x] 奈秒，以 64 位无号整数（BigUint64）表示
- [ ] 毫秒，以 32 位浮点数表示
- [ ] 帧数，以字串表示

> 解析：`resolveQuerySet()` 解析出的每个时间戳占 8 字节、单位为奈秒，应以 `BigUint64Array` 读取，先做 `BigInt` 相减再换算毫秒。

**9. 为什么不建议每帧都 `mapAsync()` 读回 timestamp 结果？**
- [x] 映射会迫使 CPU 等待 GPU 完成，制造同步瓶颈并干扰测量
- [ ] 会让 `GPUQuerySet` 自动失效
- [ ] 浏览器禁止在同一帧读取两次

> 解析：频繁读回会破坏 CPU 与 GPU 的重叠，反而让测量失真；应改为定频取样或使用多个读回 buffer 轮替。

**10. 关于优化取舍，下列叙述何者最正确？**
- [x] 每项手法都有代价，应依已确认的瓶颈选择，并以前后测量验证净收益
- [ ] 所有优化都能同时提升画质、带宽与 CPU 速度，没有 trade-off
- [ ] 只要套用越多手法，性能一定越好

> 解析：f16 换精度、深度预先通道换几何成本、共享内存换同步复杂度；唯有对应瓶颈并经测量验证，优化才真正有效。
:::
