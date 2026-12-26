---
title: '渲染管线回顾与性能思维'
order: 1
level: 3
minutes: 20
summary: '回顾 WebGPU 渲染管线与 WGSL 着色器的完整数据流，理解 bind group 与管线配置的状态管理，建立 GPU 并行执行、延迟与吞吐量的思维，并备妥进阶学习路线与开发调试环境。'
---

:::note[📌 本章重点]
这一年你已经能用 WebGPU 画出三角形与立方体，接下来要问的是：“为什么它快，又为什么有时候不快？”本章先把渲染管线从头到尾拆开复习，接着厘清 bind group 与管线配置如何管理状态，再建立 GPU 并行执行、延迟与吞吐量的思维模型，最后整理往后十章的学习路线与可调试的开发环境。
:::

## 1-1 从入门到进阶：管线全景回顾

在入门阶段，我们通常用不到五十行 JavaScript 就能让画面出现一个旋转的三角形：取得 adapter 与 device、设置 canvas 的呈现格式、编译一段 WGSL、建立 render pipeline，然后在 render pass 里调用 `draw(3)`。这条路线足以让人看见结果，却也容易把 WebGPU 误解成“把顶点丢进去、颜色就跑出来”的黑箱。进入进阶篇的第一步，就是把这个黑箱拆开，看清楚数据如何流经每一个可程序化与固定功能阶段，以及哪些状态在管线建立时就已经被冻结。

WebGPU 的**渲染管线**（render pipeline）是一份不可变的对象：它把顶点输入格式、着色器模组与入口点、图元拓扑、裁剪与光栅化设置、深度与模板状态、混合方式与输出附件格式全部打包在一起。不同于 WebGL“随时修改全域状态”的模型，WebGPU 要求在绘制前先建立好对应的 `GPURenderPipeline`，由驱动程序预先验证与编译，因此执行期的状态切换成本更低、行为也更可预测。换句话说，管线不是一连串即时生效的指令，而是一张事先填好的设置表。

从数据流来看，一帧的绘制会依序经过以下阶段：

| 阶段 | 主要工作 | 可程序化 | 对应设置 |
| --- | --- | --- | --- |
| 顶点输入组装 | 依 `vertex.buffers` 的 `arrayStride` 与 `attributes` 读取顶点数据 | 否 | JS 的 `GPUVertexBufferLayout` |
| 顶点着色器 | 每个顶点执行一次，计算裁剪空间位置并输出插值数据 | 是 | WGSL `@vertex` 函数 |
| 图元组装与裁剪 | 依拓扑组成三角形，做视锥裁剪与透视除法 | 否 | JS 的 `primitive.topology` |
| 光栅化 | 把三角形转成覆盖的片元（pixel fragment），插值顶点输出 | 否 | `cullMode`、`frontFace` |
| 片元着色器 | 每个片元执行一次，计算最终颜色 | 是 | WGSL `@fragment` 函数 |
| 深度／模板与混合 | 依深度测试决定去留，再与附件既有颜色混合 | 部分可设置 | `depthStencil`、`blend` |
| 输出附件 | 写入 color attachment，最后呈现到 canvas | 否 | `renderPass` 的附件描述 |

其中只有顶点与片元两个阶段由 WGSL 掌控，其余都是由管线描述符设置的固定功能。这也是进阶学习的分水岭：入门时把着色器当成“回传颜色的函数”，进阶后则要同时安排顶点输出如何插值、深度如何测试、附件如何读写，让整条管线协同工作。

下面是一段最精简的 WGSL，呈现顶点着色器与片元着色器如何透过 `VertexOut` 结构接力，并从 `@group(0) @binding(0)` 读取统一缓冲中的 MVP 矩阵：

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

有了着色器与管线，还得交代“何时画、画到哪里”。`GPUCommandEncoder` 以 `beginRenderPass` 开启一次渲染通道，在描述符里指定 color attachment（通常是 `context.getCurrentTexture().createView()`）、`loadOp` 与 `storeOp`；接着依序 `setPipeline`、`setBindGroup`、`setVertexBuffer`，最后 `draw`。所有指令先被写入 command buffer，再由 `device.queue.submit([encoder.finish()])` 一次送进 GPU 队列。理解“建立管线（一次性、不可变）”与“编码指令（每帧重复）”的分工，是日后做性能分析的基础。

:::tip[💡 小技巧]
每当管线行为不如预期，先画一张数据流图，把“顶点输入 → 顶点着色器 → 光栅化 → 片元着色器 → 附件”逐格对齐：检查 `vertex.buffers` 的 `attributes` 是否与 WGSL 的 `@location` 一一对应，再检查顶点输出的 `@location` 是否与片元输入同名同型。绝大多数管线验证错误都能靠这张图定位。
:::

:::warning[⚠️ 常见错误]
把 WebGPU 当成 WebGL 的可变状态机，想在 `draw` 之间直接改混合模式或着色器。WebGPU 的管线建立后不可修改，任何输出格式、拓扑或混合方式的变化都得建立另一个管线对象；另一个高频错误是忘了把顶点位置转换到裁剪空间（clip space），结果画面空白却没有任何验证错误。
:::

:::example[📝 例题 1：排列管线阶段与可程序化位置]
**题目**：某个程序绘制一个带颜色的三角形，请依序列出顶点数据从缓冲区到画面所经过的阶段，并指出哪些阶段由 WGSL 控制、哪些由 JS 管线描述符设置。

**步骤**：

1. 先从输入端开始：顶点缓冲区依 `arrayStride` 与 `attributes` 被读入。
2. 接着进入第一个可程序化阶段：顶点着色器（`@vertex`）计算 `@builtin(position)`。
3. 然后是固定功能：图元组装、裁剪、透视除法与光栅化，并对顶点输出做插值。
4. 再进入第二个可程序化阶段：片元着色器（`@fragment`）决定颜色。
5. 最后经过深度／模板测试与混合，写入 color attachment 并呈现。

**解答**：顺序为“顶点输入组装 → 顶点着色器 → 图元组装与裁剪 → 光栅化 → 片元着色器 → 深度／模板与混合 → 输出附件”。其中仅顶点着色器与片元着色器由 WGSL 控制；其余输入格式、拓扑、剔除、深度与混合皆由 JS 的管线描述符与 render pass 设置。
:::

:::example[📝 例题 2：判读 `@builtin(position)` 与 `@location(0)`]
**题目**：承上例的 WGSL，`VertexOut` 同时有 `@builtin(position) clip` 与 `@location(0) color`。请说明两者的用途差异，以及若片元着色器把参数类型写成 `vec3f` 会发生什么事。

**步骤**：

1. `@builtin(position)` 是内置语义，由顶点着色器输出裁剪空间座标，供光栅化决定三角形覆盖哪些片元；片元着色器读到的同名内置值则是视窗空间座标。
2. `@location(0)` 是使用者自定义的插值通道，此处用来把顶点颜色传给片元着色器。
3. 顶点输出与片元输入必须在 `@location` 编号与类型上相符，管线验证才会通过。

**解答**：`clip` 决定几何位置与覆盖范围，属于内置语义；`color` 是沿三角形插值的自定义数据。若片元参数改成 `vec3f`，与顶点输出的 `vec4f` 类型不符，建立管线时会触发验证错误，必须改回 `vec4f` 或同步修改两端宣告。
:::

:::quiz[🧠 小测 1-1]
**1. 关于 WebGPU 的 `GPURenderPipeline`，下列叙述何者正确？**
- [x] 建立后即为不可变对象，状态或格式的变化需另建管线
- [ ] 可在每次 `draw` 前调用方法即时切换混合模式
- [ ] 它只负责管理 WGSL 字串，不涉及深度或混合设置

> 解析：管线把输入格式、着色器、拓扑、深度与混合等状态一次冻结，以换取驱动程序预先验证与较低的执行期切换成本。

**2. 下列哪一阶段不由 WGSL 着色器控制？**
- [x] 光栅化（rasterization）
- [ ] 顶点着色器
- [ ] 片元着色器

> 解析：WebGPU 渲染管线中可程序化的阶段是顶点与片元；光栅化、裁剪与图元组装属固定功能，由管线描述符设置。

**3. 在 render pass 中，指令的正确送出顺序为何？**
- [x] `setPipeline` → `setBindGroup` → `setVertexBuffer` → `draw` → `device.queue.submit`
- [ ] `draw` → `setPipeline` → `device.queue.submit` → `setBindGroup`
- [ ] `device.queue.submit` → `beginRenderPass` → `setPipeline` → `draw`

> 解析：必须先设置管线与所需资源，再发出绘制指令；统一的 command buffer 最后才透过 `queue.submit` 送入 GPU。
:::

## 1-2 状态与资源：bind group 与管线配置

如果说渲染管线决定了“怎么算”，那 **bind group** 决定了“拿什么数据来算”。着色器里每一个 `@group(n) @binding(m)` 宣告，都是一个需要由 CPU 端提供的资源插槽；这些插槽的类型、可见阶段与整体的排列方式，由 **bind group layout** 描述，再由 **pipeline layout** 把若干个 bind group layout 依照 group 编号组合起来，绑定到管线。三者形成“宣告 → 配置 → 实例”的阶层：layout 是类型契约，bind group 是填好具体缓冲区与纹理的数据包，管线则持有layout 以验证每次 `setBindGroup` 是否合法。

WebGPU 允许在建立管线时传入 `layout: 'auto'`，由实作自动推导 bind group layout。这对快速原型很方便，但进阶开发几乎都建议**明确建立 layout**：一来可以在多个管线之间共用同一份 pipeline layout，让同一个 bind group 直接重复使用；二来能精准控制 `visibility` 与 `buffer.type`，避免不小心把只读资源宣告成可写，或让不需要的阶段看到资源；三来能提前发现着色器与 JS 端描述不一致的问题。

| 资源类型 | WGSL 宣告 | bind group layout 栏位 | 常见可见阶段 |
| --- | --- | --- | --- |
| 统一缓冲 | `var<uniform>` | `buffer: { type: 'uniform' }` | VERTEX／FRAGMENT／COMPUTE |
| 只读存储缓冲 | `var<storage, read>` | `buffer: { type: 'read-only-storage' }` | VERTEX／FRAGMENT／COMPUTE |
| 可读写存储缓冲 | `var<storage, read_write>` | `buffer: { type: 'storage' }` | FRAGMENT／COMPUTE（顶点阶段禁用） |
| 取样纹理 | `texture_2d<f32>` | `texture: { sampleType: 'float' }` | VERTEX／FRAGMENT／COMPUTE |
| 存储纹理 | `texture_storage_2d<rgba8unorm, write>` | `storageTexture: { access: 'write-only' }` | FRAGMENT／COMPUTE |
| 采样器 | `sampler` | `sampler: { type: 'filtering' }` | VERTEX／FRAGMENT／COMPUTE |

下面的 JavaScript 示范如何明确建立 bind group layout、pipeline layout 与 bind group，并把它们组装成渲染管线：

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

实务上最重要的设计决策，是**依更新频率分组**。每帧更新的摄像机矩阵与时间放在 group 0，每个材质更换的纹理与采样器放在 group 1，每个对象不同的模型矩阵放在 group 2。渲染时只要 `setBindGroup(0, frameGroup)` 一次，接着在材质与对象层级切换 group 1、group 2 即可。这种分组让状态变更次数与实际变化完全一致，也让多个管线只要共用相同的 pipeline layout，就能共享同一批 bind group，不必为每个组合重建管线。

还要注意 bind group 的生命周期：它一旦建立便读取建立当下的缓冲区与纹理视图，若之后要换成另一张纹理，需建立新的 bind group（或更新同一个 `GPUBuffer` 的内容）。此外，bind group 所参照的资源在 bind group 被使用了多久之前都不能销毁，否则会引发验证或执行期错误。

:::tip[💡 小技巧]
把 bind group 依“每帧、每材质、每对象”三层切开，并让所有管线共用同一份 pipeline layout。如此一来，即使场景有上百个对象，每帧也只需一次 `setBindGroup(0, ...)`，其余层级只在真正变化时才切换，状态管理会变得非常清爽。
:::

:::warning[⚠️ 常见错误]
常见的第一类错误是 bind group layout 与 WGSL 宣言不一致，例如着色器写 `var<storage, read_write>` 但 layout 给 `read-only-storage`，或 `visibility` 少了.required 的阶段，建立管线时便会验证失败。第二类错误是为“每种材质 × 每种网格”建立独立管线，导致管线数量爆炸；其实只要着色器与输出格式相同，就该共用管线、只换 bind group。
:::

:::example[📝 例题 1：依更新频率规划 bind group 并估算调用次数]
**题目**：一个场景有 1 个摄像机、4 种材质、100 个对象（每个对象使用一种材质）。若依“每帧／每材质／每对象”分为 group 0、1、2，请问渲染全部 100 个对象时，大约需要多少次 `setBindGroup` 调用？若改为把全部资源塞进单一 group 0，情况会如何？

**步骤**：

1. group 0（每帧）：在帧开始时设置一次，共 1 次。
2. group 1（每材质）：若按材质排序绘制，4 种材质各切换一次，共 4 次。
3. group 2（每对象）：100 个对象各有不同的模型矩阵，需切换 100 次。
4. 合计约 1 + 4 + 100 = 105 次。
5. 若全塞进单一 group，每个对象都得重建或重设一个包含所有资源的 bind group，至少 100 次，且每帧还得重复上传摄像机数据，弹性更差。

**解答**：分组后约 105 次，且每帧只需上传一次摄像机 uniform；单一 group 虽面上也是约 100 次，但无法共用每帧数据、难以在管线间重用，且容易因为单个栏位变化而重建整个 bind group。若进一步把模型矩阵改为 storage buffer 并用 `instance_index` 索引，还能把 group 2 的切换次数压到接近零。
:::

:::example[📝 例题 2：由 WGSL 反推 bind group layout]
**题目**：某着色器宣告 `@group(0) @binding(0) var<uniform> camera : Camera;`（在 VERTEX 使用），以及 `@group(0) @binding(1) var albedo : texture_2d<f32>;` 与 `@group(0) @binding(2) var samp : sampler;`（两者在 FRAGMENT 使用）。请写出对应的 `createBindGroupLayout` 的 `entries`。

**步骤**：

1. binding 0：uniform buffer，可见阶段为 `GPUShaderStage.VERTEX`。
2. binding 1：float 取样纹理，可见阶段为 `GPUShaderStage.FRAGMENT`。
3. binding 2：filtering 采样器，可见阶段为 `GPUShaderStage.FRAGMENT`。
4. 三项都属 group 0，因此放在同一个 `entries` 阵列。

**解答**：`entries` 依序为 `{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } }`、`{ binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }`、`{ binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }`。任何 binding 编号、类型或 visibility 对不上，管线验证都会失败。
:::

:::quiz[🧠 小测 1-2]
**1. bind group layout 在 WebGPU 中扮演什么角色？**
- [x] 定义一组 binding 的类型与可见阶段，作为着色器与 JS 资源之间的类型契约
- [ ] 直接存放顶点数据与索引数据
- [ ] 负责把 command buffer 送到 GPU 队列

> 解析：layout 描述每个 binding 的资源种类与可见阶段；bind group 才填入具体的 buffer／texture／sampler。

**2. 为什么进阶专案倾向明确建立 pipeline layout，而不用 `layout: 'auto'`？**
- [x] 可在多个管线间共用 layout 与 bind group，并精准控制 visibility 与资源类型
- [ ] 因为 `layout: 'auto'` 在 WebGPU 规范中已被移除
- [ ] 因为自动 layout 会让着色器无法读取 uniform

> 解析：明确 layout 提供跨管线重用与严格的资源契约，是减少状态切换与调试成本的关键；`'auto'` 仍可用于原型。

**3. 下列哪一种资源不能出现在 VERTEX 阶段的可见范围？**
- [x] `var<storage, read_write>`（可读写存储缓冲）
- [ ] `var<uniform>`
- [ ] `var<storage, read>`

> 解析：WebGPU 限制顶点着色器不得写入 storage buffer；可读写存储缓冲仅能用于 FRAGMENT 或 COMPUTE 阶段。
:::

## 1-3 GPU 执行模型：并行、延迟与吞吐量

写出正确结果只是第一步；要让程序“快”，必须换成 GPU 的思维。CPU 擅长的是低**延迟**（latency）：几个时钟内完成一笔较复杂的运算，分支预测与乱序执行都为了让单一线程早点结束。GPU 则擅长高**吞吐量**（throughput）：同时让成千上万个线程各做一小段计算，用海量并行换取单位时间的总产出。WGSL 里一个 `@vertex` 或 `@fragment` 入口点被调用一次，称为一次 **invocation**；硬件会把若干 invocation 打包成一个 warp（NVIDIA，通常 32 条通道）或 wavefront（AMD，通常 64 条通道），以 SIMD／SIMT 方式同步执行同一条指令。

理解这个层级是判断性能的基础。以compute 为例，`@workgroup_size(64)` 指定了每个 workgroup 有 64 个 invocation，而 `dispatchWorkgroups(x, y, z)` 决定总共启动多少个 workgroup；每个 invocation 透过 `@builtin(global_invocation_id)` 知道自己在全域阵列中的索引，各自处理一个或多个元素。下段 WGSL 把这份对应关系写得相当直接：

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

光有并行还不够，GPU 得靠**隐藏延迟**来填满管线。当某个 warp 等待从显存读取数据（数百个时钟）时，硬件会切换到其他就绪的 warp 执行，让运算单元不空转。能在同一个执行单元上同时驻留的 warp 数量称为**占用率**（occupancy），它受寄存器用量与 workgroup 共享内存大小限制：每个 invocation 用掉越多寄存器，能同时驻留的 warp 就越少。另一方面，若同一个 warp 内的 invocation 走进不同分支（**分歧**，divergence），硬件必须依序执行每一条路径并遮罩掉不适用的通道，并行度便打了折扣。

| 指标 | 定义 | 常见单位 | 与最佳化的关系 |
| --- | --- | --- | --- |
| 延迟（latency） | 单一操作从发出到完成的时间 | 时钟／毫秒 | CPU 敏感；GPU 靠切换 warp 隐藏 |
| 吞吐量（throughput） | 单位时间完成的总工作量 | GFLOP/s、像素／秒 | GPU 的核心指标，批次越大越有利 |
| 带宽（bandwidth） | 内存读写的数据速率 | GB/s | 内存密集型任务的天花板 |
| 占用率（occupancy） | 执行单元上同时驻留的 warp 比例 | 百分比 | 寄存器与共享内存用量会压低它 |
| 分歧（divergence） | 同一 warp 内执行路径不一致 | 比例 | 尽量让同组 invocation 走相同分支 |

还必须牢记 CPU 与 GPU 是**异步**运作的。`device.queue.submit` 只是把指令排进队列便立刻返回，此时 GPU 可能才刚开始算；想确认结果或测量时间，必须等待 `device.queue.onSubmittedWorkDone()`、使用 fence，或透过 `timestamp-query` 在 GPU 端计时。若每帧只送出极少工作，GPU 会在两次 submit 之间空等，这时瓶颈不在 shader，而在 CPU 提交速度或批次数量太少。判断瓶颈时，可用“运算量 ÷ 内存读写量”的直觉（roofline 思维）：比值高属运算密集型，比值低则多半卡在带宽。

:::tip[💡 小技巧]
优先把多个小绘制或小 dispatch 合并成较大的批次，让每个 warp 都有足够工作可掩盖内存延迟；同时让同一个 warp 的 invocation 存取连续内存（合并存取，coalesced access），通常比微调单行演算法更能提升吞吐量。计时一律以 GPU timestamp 或 `onSubmittedWorkDone()` 为准。
:::

:::warning[⚠️ 常见错误]
把 `performance.now()` 包住 `queue.submit` 就当成 GPU 执行时间，这只量到 CPU 排队的时间，完全不反映 GPU 工作；另一个误区是“线程越多一定越快”，实际上超出硬件并行容量、引发寄存器溢出或内存带宽饱和后，增加 workgroup 反而可能变慢，甚至因为寄存器溢出使数据反复进出内存、让快取失效。
:::

:::example[📝 例题 1：分支分歧对一个 warp 的影响]
**题目**：假设一个 warp 有 32 条通道，其中 16 条满足 `if (i % 2 == 0)` 进入 A 路径，另 16 条进入 else 的 B 路径；A、B 各需 10 个时钟。若忽略调度开销，这个 warp 完成这段分支约需多少时钟？相较于全体走同一路径，效率损失多少？

**步骤**：

1. SIMD 硬件必须对整个 warp 执行同一条指令，不能让两半同时跑不同路径。
2. 先执行 A 路径 10 个时钟，遮罩掉 B 的通道；再执行 B 路径 10 个时钟，遮罩掉 A 的通道。
3. 总时间约 10 + 10 = 20 个时钟。
4. 若全体走同一路径，只需 10 个时钟；因此多花了一倍时间，等效并行度减半。

**解答**：约 20 个时钟，效率约减半。改善方式是让分支条件以 warp 为单位一致（例如依 workgroup 或连续索引分块），或改用无分支的 `select()` 数学写法，避免同一 warp 内交错分歧。
:::

:::example[📝 例题 2：一次大 dispatch 与多次小 dispatch 的比较]
**题目**：要对 100 万个 `f32` 做乘以 2.0，比较“1 次 `dispatchWorkgroups(15625)`（每组 64 条）”与“1000 次 `dispatchWorkgroups(16)`”两种做法，何者吞吐量较高？为什么？

**步骤**：

1. 第一种：15625 × 64 = 1,000,000 条 invocation，刚好覆盖全部元素，只需一次 dispatch 编码与调度。
2. 第二种：每次 16 × 64 = 1024 条，1000 次共 1,024,000 条，除了多做 999 次 dispatch 与 command 编码，还要对结尾边界做额外检查。
3. 两者总计算量相近，但第二种的 CPU 编码、命令提交与 GPU 调度固定开销被放大许多倍，且小批次较难填满所有执行单元以隐藏延迟。

**解答**：一次大 dispatch 的吞吐量明显较高。GPU 擅长“大批量、少指挥”，应尽量把同类工作合并成少数几次较大的 dispatch 或 draw，让 CPU 少ainterrupt、GPU 持续满载。
:::

:::quiz[🧠 小测 1-3]
**1. GPU 用来对抗内存读取延迟的主要机制是什么？**
- [x] 在等待的 warp 暂停时，切换到其他就绪的 warp 执行以隐藏延迟
- [ ] 让单一线程跑得比 CPU 更快
- [ ] 把每个 invocation 都改成同步等待

> 解析：GPU 依赖大量就绪 warp 之间的快速切换填满运算单元；这也是占用率重要的原因。

**2. 关于 `@compute @workgroup_size(64)` 与 `dispatchWorkgroups(100)`，下列何者正确？**
- [x] 共启动 100 个 workgroup、6400 条 invocation
- [ ] 共启动 64 个 workgroup、6400 条 invocation
- [ ] 共启动 100 条 invocation

> 解析：workgroup 数由 dispatch 决定（100），每组 invocation 数由 workgroup_size 决定（64），相乘得 6400。

**3. 为什么 `performance.now()` 包住 `queue.submit()` 不能代表 GPU 执行时间？**
- [x] `submit` 是异步的，只量到 CPU 将指令排入队列的时间
- [ ] 因为 `submit` 一定会同步等待 GPU 完成
- [ ] 因为 GPU 不支持任何形式的计时

> 解析：CPU 与 GPU 异步，需以 `onSubmittedWorkDone()`、fence 或 `timestamp-query` 取得 GPU 端的实际时间。
:::

## 1-4 进阶学习路线与开发环境

接下来的九章有清楚的 dependency：第 2 章深潜 WGSL 类型、控制流程与地址空间，是读懂后面所有着色器的语言基础；第 3 至 5 章处理顶点与片元着色器、光照与纹理，把三角形变成有质感的物体；第 6 章谈缓冲区与内存对齐，补上 CPU 与 GPU 数据交接最容易出错的一环；第 7、8 章进入计算着色器与 workgroup 并行演算法；第 9 章学习以 timestamp query 定位瓶颈，第 10 章把所学整合成 GPU 驱动的即时场景。建议每章都亲手跑过范例再往下走，因为 WebGPU 的验证错误往往只有在实际执行时才会浮现。

| 工具／项目 | 用途 | 建议 |
| --- | --- | --- |
| 浏览器 | 执行 WebGPU 的实际环境 | Chrome／Edge 113+ 或 Safari 26+； Firefox 依版本支持 |
| 安全上下文 | `navigator.gpu` 的存在条件 | 使用 `https://` 或 `http://localhost`，不可直接用 `file://` |
| 编辑器 | 撰写 WGSL 与 JS | VS Code 搭配 WGSL 语法／类型检查扩充 |
| 着色器验证 | 上线前检查语法与语义 | Tint（Chrome 内置）、Naga 或 `getCompilationInfo()` |
| 图形调试器 | 检视管线状态与单步捕获 | RenderDoc、Pix、Xcode GPU Debugger |
| 性能计测 | 量测 GPU 时间与瓶颈 | `timestamp-query`、Chrome Performance／about:gpu |

 环境准备好之后，第一件该写的程序不是旋转立方体，而是一段“探测与容错”的初始化：检查 `navigator.gpu` 是否存在、要求 adapter 时指定 `powerPreference`、协商需要的 `features` 与 `limits`，并监听 `uncapturederror`。下面这段 JavaScript 可作为往后所有章节的起手式：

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

这里有两个关键观念。第一，**功能协商**：`adapter.features` 与 `adapter.limits` 因硬件与浏览器而异，例如 `timestamp-query` 或较大的 `maxStorageBufferBindingSize` 并非随处可用；`requestDevice` 只能要求 adapter 确实提供的项目，因此先检查 `has()` 再填入 `requiredFeatures`，必要时准备降级路径。第二，**错误处理**：WebGPU 多数验证错误不会以同步 JavaScript 异常抛出，而是异步地透过 error scope 或 `uncapturederror` 事件回报。调试时可在关键程序码前后包上 `device.pushErrorScope('validation')` 与 `await device.popErrorScope()`，或对着色器模组调用 `module.getCompilationInfo()` 取得每一行错误讯息；同时监听 `device.lost` 以处理设备重置，才不会在更新时间／驱动更新后让使用者看到一片毫无提示的黑画面。

:::tip[💡 小技巧]
建立一个固定的“最小沙盒”：一个三角形、明确的 bind group layout、error scope 记录与 `getCompilationInfo()` 输出。之后每学一个新观念就往里加一块并立刻验证；当画面突然变黑时，先开浏览器的 GPU 错误面板，通常第一行验证讯息就指出根本原因。
:::

:::warning[⚠️ 常见错误]
用 `file://` 直接开启 HTML 会发现 `navigator.gpu` 是 `undefined`，因为 WebGPU 要求在安全上下文中执行，请改用 `localhost` 或 HTTPS。另一个常见陷阱是假设所有设备都支持同一组 features／limits，或忘记等待 `device.queue.onSubmittedWorkDone()` 就读取 mapped buffer， resulting in 读到尚未写入的旧数据。
:::

:::example[📝 例题 1：设计 WebGPU 支持侦测与降级流程]
**题目**：你要让一个网页在支持 WebGPU 时启用进阶效果，不支持时退回 2D Canvas。请写出完整的侦测步骤，并说明为何不能只检查 `navigator.gpu`。

**步骤**：

1. 先检查 `window.isSecureContext` 与 `navigator.gpu` 是否存在。
2. 调用 `navigator.gpu.requestAdapter()`，若回传 `null` 代表没有可用 GPU 适配器。
3. 用 `adapter.features.has()` 与 `adapter.limits` 检查所需功能是否足够，不足时关闭进阶效果或直接降级。
4. 调用 `adapter.requestDevice()` 并监听 `uncapturederror` 与 `device.lost`。
5. 任何一步失败都切回 2D Canvas 并提示使用者。

**解答**：`navigator.gpu` 存在只代表浏览器暴露了 API，不代表有可用硬件或足够权限；adapter 可能是 `null`，功能与限制也可能不足。因此必须走“安全上下文 → API → adapter → features/limits → device”五道检查，并为每一道准备降级路径，才能在不同设备上稳定运行。
:::

:::example[📝 例题 2：画面全黑且没有异常时如何排查]
**题目**：程序执行没有抛出 JavaScript 异常，但 canvas 一片黑。请列出有条理的排查步骤，并说明每步能排除什么问题。

**步骤**：

1. 对着色器模组调用 `getCompilationInfo()`，确认 WGSL 没有语法或类型错误。
2. 在建立管线前后包 `pushErrorScope('validation')`／`popErrorScope()`，确认管线与 bind group 验证通过。
3. 检查 `context.configure()` 的 `format` 是否与管线 `targets[0].format` 一致，以及 canvas 尺寸是否大于零。
4. 检查 render pass 的 `loadOp` 与 `clearValue`，确认清除色不是与背景相同，且 `storeOp: 'store'`。
5. 检查 MVP 矩阵是否把顶点变换到裁剪空间 `[-1, 1]` 范围内，以及顶点缓冲的 `arrayStride`／`attributes` 是否对齐。

**解答**：WebGPU 的验证错误多为异步，不会中断程序，因此要主动用 compilation info 与 error scope 把错误“捞出来”；再依“着色器 → 管线／bind group → 附件与清除 → 顶点数据与矩阵”的顺序逐层排除，通常能快速定位黑画面的真正原因。
:::

:::quiz[🧠 小测 1-4]
**1. 为什么本机开发时应使用 `http://localhost` 而非直接双击开启 `file://` 的 HTML？**
- [x] WebGPU 需要安全上下文，`localhost` 符合而 `file://` 通常不符合
- [ ] `file://` 不支持 JavaScript
- [ ] `localhost` 会自动提升 GPU 时钟

> 解析：`navigator.gpu` 仅在 secure context（HTTPS 或 localhost）下可用，直接开本地档案会得到 `undefined`。

**2. 多数 WebGPU 验证错误如何回报给开发者？**
- [x] 异步地透过 error scope 或 `uncapturederror` 事件
- [ ] 一定以同步 JavaScript 异常抛出
- [ ] 只写在 WGSL 原始码注解里

> 解析：WebGPU 的验证在 GPU 程序端异步进行，需主动使用 `pushErrorScope`／`popErrorScope`、`uncapturederror` 或 `getCompilationInfo()` 取得错误。

**3. 在要求 `timestamp-query` 功能前，为什么应先检查 `adapter.features.has('timestamp-query')`？**
- [x] 因为该功能并非所有硬件与浏览器都支持，直接要求会导致 `requestDevice` 失败
- [ ] 因为 WGSL 不允许使用 timestamp
- [ ] 因为检查后时钟会比较稳定

> 解析：`requestDevice` 的 `requiredFeatures` 必须是 adapter 确实支持的子集，因此需先协商再要求，并准备降级方案。
:::

:::try[🧪 试试看]
用 `http://localhost` 起一个最简页面，把 1-1 的 WGSL 贴进去，画出一个三角形；接着加上 `pushErrorScope('validation')`、`getCompilationInfo()` 与 `uncapturederror` 监听，故意把片元输入的 `@location(0)` 类型改错，观察错误讯息如何被记录。最后在两个不同浏览器各跑一次，比较 `adapter.features` 与 `adapter.limits` 的差异。
:::

:::challenge[🔥 挑战题]
为一个“每帧更新摄像机、4 种材质、200 个对象”的场景设计 bind group 分组与 pipeline layout：画出 group 0／1／2 各放哪些资源、标明每个 binding 的 `visibility` 与类型，并估算一帧的 `setBindGroup` 次数。接着提出一种把模型矩阵改为 storage buffer 以进一步减少状态切换的方案，说明它需要哪一类 binding 与 WGSL 内置索引。
:::

:::key[🔑 名词卡]
**渲染管线（render pipeline）**：将顶点输入、着色器、拓扑、深度与混合等状态一次冻结的不可变对象。**WGSL**：WebGPU 的着色器语言，以 `@vertex`、`@fragment`、`@compute` 标记入口点。**bind group layout**：定义一组 binding 的资源类型与可见阶段的类型契约。**pipeline layout**：依 group 编号组合若干 bind group layout 并绑定到管线。**bind group**：填入具体缓冲区、纹理与采样器的资源包。**invocation**：着色器入口点被调用一次，对应一个线程。**warp／wavefront**：硬件以 SIMD／SIMT 同步执行的一组通道（常见 32 或 64 条）。**workgroup**：compute 中共享 workgroup 内存与同步屏障的 invocation 群组。**延迟（latency）**：单一操作完成所需时间。**吞吐量（throughput）**：单位时间内的总工作量。**占用率（occupancy）**：执行单元上同时驻留的 warp 比例。**分歧（divergence）**：同一 warp 内执行路径不一致而造成的并行度损失。**安全上下文（secure context）**：`navigator.gpu` 可用条件，需 HTTPS 或 localhost。**error scope**：异步撷取 WebGPU 验证错误的机制。
:::

:::exam[🏆 大测：第 1 章]
**1. WebGPU 渲染管线中，可程序化的阶段为何？**
- [x] 顶点着色器与片元着色器
- [ ] 光栅化与深度测试
- [ ] 图元组装与混合

> 解析：标准渲染管线由 WGSL 控制的是 `@vertex` 与 `@fragment`；其余为固定功能，由管线描述符设置。

**2. 建立 `GPURenderPipeline` 之后，若想改变混合模式，应该怎么做？**
- [x] 另建一个设置新混合模式的管线对象
- [ ] 调用 `pipeline.setBlend()` 即时修改
- [ ] 直接改写 WGSL 字串

> 解析：管线不可变，任何状态或输出格式变化都需建立新管线；这也是 WebGPU 降低执行期切换成本的设计。

**3. 顶点着色器输出 `@location(0) color : vec4f`，片元着色器却宣告 `in : vec3f`，结果为何？**
- [x] 建立管线时触发验证错误
- [ ] 自动舍弃 alpha 并正常绘制
- [ ] 自动补 0 并正常绘制

> 解析：顶点输出与片元输入在 `@location` 与类型上必须相符，否则管线验证失败。

**4. 下列何者不是 bind group layout 所描述的内容？**
- [x] 顶点缓冲区的 `arrayStride`
- [ ] binding 编号
- [ ] 资源类型与 `visibility`

> 解析：`arrayStride` 属 `vertex.buffers` 的Layout；bind group layout 描述的是 `@group`／`@binding` 所对应的资源类型与可见阶段。

**5. 说明 `layout: 'auto'` 与明确 pipeline layout 的主要差异。**
- [x] 明确 layout 可跨管线共用 bind group 并精准控制 visibility， `'auto'` 则由实作自动推导
- [ ] `'auto'` 会关闭所有验证
- [ ] 明确 layout 只能用一个 binding

> 解析：明确 layout 提供重用与严格契约；`'auto'` 适合原型，但不利于多个管线共享 Bind Group。

**6. 可读写存储缓冲（`var<storage, read_write>`）不可见于哪个阶段？**
- [x] VERTEX
- [ ] FRAGMENT
- [ ] COMPUTE

> 解析：WebGPU 禁止顶点着色器写入 storage buffer，故 `read_write` 存储缓冲不可设为 VERTEX 可见。

**7. `@compute @workgroup_size(64)` 搭配 `dispatchWorkgroups(8, 4, 1)`，共启动多少 invocation？**
- [x] 2048
- [ ] 512
- [ ] 64

> 解析：workgroup 数为 8 × 4 × 1 = 32，乘上每组 64 条 invocation，得 2048。

**8. 同一个 warp 内的 invocation 走进不同 if／else 分支时，会发生什么？**
- [x] 产生分歧，硬件须依序执行各路径并遮罩通道，并行度下降
- [ ] 两条路径真正同时并行执行且无额外成本
- [ ] 硬件自动把它们拆成两个独立的 workgroup

> 解析：SIMD 硬件一次只能执行一条指令，分支分歧会让各路径序列化，降低有效吞吐量。

**9. 想量测 GPU 实际执行时间，下列哪一种作法最可靠？**
- [x] 使用 `timestamp-query`，或以 `onSubmittedWorkDone()`／fence 等待 GPU 完成后再计时
- [ ] 用 `performance.now()` 包住 `queue.submit()`
- [ ] 数一数 `draw()` 调用了几次

> 解析：`submit` 为异步，须在 GPU 端或等待其完成后计时，才能反映真实执行时间。

**10. 关于 WebGPU 初始化与调试，下列叙述何者正确？**
- [x] 需先确认安全上下文与 adapter，再依 `adapter.features`／`limits` 协商 `requestDevice`，并以 error scope 捕捉异步验证错误
- [ ] `navigator.gpu` 一旦存在就保证所有功能皆可用
- [ ] 验证错误一定会以同步异常中断程序

> 解析：功能与限制随硬件而异，需协商与降级；验证错误异步回报，须主动用 error scope、`uncapturederror` 或 `getCompilationInfo()` 取得。
:::
