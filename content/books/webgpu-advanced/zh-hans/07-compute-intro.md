---
title: '计算着色器入门'
order: 7
level: 3
minutes: 20
summary: '从渲染管线过渡到计算管线，理解 workgroup、local_invocation_id 与 dispatchWorkgroups 的对应关系，掌握 workgroup 共享内存与 workgroupBarrier 同步，并实作第一个 GPU 向量加法程序。'
---

:::note[📌 本章重点]
前面六章都在「画图」：顶点进、片元出，最后落到字节或画面。本章把视角翻过来——GPU 不一定要输出像素，它也能纯粹当成一台大规模并行计算引擎。你会先比较计算管线与渲染管线的差异，接着搞懂 workgroup 与线程索引的对应、共享内存与屏障同步，最后亲手写出第一个在 GPU 上并行执行的向量加法程序。
:::

## 7-1 从渲染到计算：管线差异

回顾前几章，一条**渲染管线**（render pipeline）由一连串阶段串成：顶点提取与顶点着色器决定几何位置，接着是固定功能的细分、裁剪、光栅化，再由片元着色器计算每个像素的颜色，最后通过深度与混合等固定功能阶段写入颜色附件。这条路径的起点是 `draw()` 或 `drawIndexed()`，终点几乎总是某个 `GPUTexture` 附件；即使你不打算显示结果，也得准备一个离屏纹理来接住输出。

**计算管线**（compute pipeline）把这套包袱全都卸下。它只有一个可编程阶段——`@compute` 着色器，没有顶点输入、没有光栅化、没有颜色附件，也不需要深度或混合状态。 驱动它的指令不是 draw，而是 `dispatchWorkgroups(x, y, z)`：你告诉 GPU 要启动多少个 workgroup，每个 workgroup 再展开成若干个并行执行的 invocation（线程）。数据进出不再靠属性与附件，而是靠 `var<storage>` 存储缓冲区与存储纹理；因此计算着色器既能读也能写同一份缓冲区，非常适合承载数值模拟、图像后处理、归约、排序前置处理等通用计算（GPGPU）工作。

建立计算管线的 API 比渲染管线精简：`device.createComputePipeline({ layout, compute: { module, entryPoint } })` 只需指定着色器模块与入口点，不必提供 `vertex`、`primitive`、`fragment` 等一整套描述。执行时则开一段 `GPUComputePassEncoder`（`encoder.beginComputePass()`），绑定管线与 bind group 后调用 `dispatchWorkgroups`，`end()` 之后与渲染 pass 放进同一个 `GPUCommandBuffer` 一起 `queue.submit()`。也就是说，计算与渲染可以无缝交错：先由计算 pass 更新粒子位置，再由渲染 pass 把粒子画出来，全程数据留在 GPU，不必绕回 CPU。

| 比较项目 | 渲染管线 | 计算管线 |
| --- | --- | --- |
| 建立 API | `createRenderPipeline` | `createComputePipeline` |
| 可编程阶段 | 顶点、片元（可选细分／mesh） | 仅 `@compute` 一个阶段 |
| 触发指令 | `draw()` / `drawIndexed()` | `dispatchWorkgroups(x, y, z)` |
| 固定功能阶段 | 光栅化、裁剪、混合、深度测试 | 无 |
| 输出目标 | 颜色／深度附件（纹理） | `var<storage>` 缓冲区或存储纹理 |
| 线程索引 | `@builtin(vertex_index)` 等 | `@builtin(global_invocation_id)` 等 |
| 典型用途 | 绘制几何与画面 | 并行数值运算、数据转换 |

下面的程序示范建立计算管线并在 compute pass 中分派工作。注意 `dispatchWorkgroups` 的参数是 **workgroup 数量**，不是线程总数，这个差别是初学者最常踩的第一个坑。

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

由于没有光栅化与附件，计算管线的调度成本通常很低，适合频繁调用。但也正因固定功能全部消失，诸如「哪个线程处理哪一笔数据」「线程之间要不要互通」都必须由你自己用索引与同步原语安排，这正是接下来两节的主题。

:::tip[💡 小技巧]
把 `layout: 'auto'` 留给原型阶段最省事；当计算与渲染需要共用 bind group layout，或希望在不同管线间重用同一份 bind group 时，再明确建立 `GPUBindGroupLayout` 与 `GPUPipelineLayout`。
:::

:::warning[⚠️ 常见错误]
别把 `dispatchWorkgroups(1024)` 误当成「启动 1024 个线程」。它启动的是 1024 个 **workgroup**，若 `@workgroup_size(64)`，实际上会跑 65,536 个 invocation，可能瞬间耗尽资源或让 GPU 逾时。
:::

:::example[📝 例题 1：判断该用渲染还是计算管线]
**题目**：某应用程序要把一张 1920×1080 的图片做高斯模糊，再把结果直接显示到画面上。工程师该如何安排管线？请说明理由。

**步骤**：

1. 先分辨工作的性质：高斯模糊是对每个像素做加权求和，属大量并行数值运算，不产生新几何。
2. 判断是否需要光栅化：输入与输出都是规则网格数据，不需要顶点与三角形，因此适合计算管线。
3. 考量显示：模糊结果要上画面，仍需一条渲染管线把结果纹理画成全萤幕四边形。
4. 安排数据流：计算 pass 读原图、写模糊纹理；同一个 command buffer 接着渲染 pass 取用该纹理。

**解答**：用「计算 pass 做模糊＋渲染 pass 做显示」两段串接。计算管线负责卷积，避免为了计算而硬套光栅化；渲染管线只负责最后把纹理输出至画面，两者共用同一个命令编码器，数据始终留在 GPU。
:::

:::example[📝 例题 2：找出计算管线建立程序的错误]
**题目**：下列程序码想建立一条计算管线，请指出两个问题并修正。

下列片段想建立一条计算管线：

> device.createComputePipeline({ layout: 'auto', vertex: { module, entryPoint: 'vs_main' }, fragment: { module, entryPoint: 'fs_main' } });

**步骤**：

1. 检查 `createComputePipeline` 接受的 descriptors：它只认 `compute` 字段，不接受 `vertex` 与 `fragment`。
2. 检查着色器入口：计算着色器必须以 `@compute` 标记，入口点应指向该函式。
3. 补上正确的 `compute: { module, entryPoint: 'cs_main' }`。

**解答**：第一个错误是误用渲染管线的 `vertex`／`fragment` 字段；第二个错误是没有提供 `compute` 描述。修正为 `device.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'cs_main' } })`，并确保 WGSL 中该函式标有 `@compute @workgroup_size(...)`。
:::

:::quiz[🧠 小测 7-1]
**1. 计算管线与渲染管线最核心的差异是什么？**
- [x] 计算管线没有光栅化与附件，由 `dispatchWorkgroups` 驱动并读写 storage 资源
- [ ] 计算管线一定要搭配顶点缓冲区
- [ ] 计算管线只能输出到萤幕

> 解析：计算管线只剩 `@compute` 阶段，没有固定功能光栅化与颜色附件，透过 `dispatchWorkgroups` 启动并以 storage 缓冲区／纹理进出数据。

**2. `dispatchWorkgroups(8, 4, 1)` 的意义是什么？**
- [x] 分派 8×4×1 个 workgroup
- [ ] 分派 8+4+1 个线程
- [ ] 分派 8 个像素、4 个通道

> 解析：三个参数分别是三个维度上的 workgroup 数量，总 workgroup 数为 8×4×1=32；实际 invocation 数还要再乘上每个 workgroup 的大小。

**3. 想让计算结果直接接着渲染，较合适的做法是什么？**
- [x] 在一个 command encoder 中先跑 compute pass，再跑 render pass，让两者共用 GPU 资源
- [ ] 先把结果读回 CPU，再重新上传成顶点缓冲区
- [ ] 在片元着色器里调用 `dispatchWorkgroups`

> 解析：compute pass 与 render pass 可放进同一个 command buffer，数据留在 GPU 上直接交接，避免昂贵的 CPU↔GPU 往返；`dispatchWorkgroups` 只能由主机端在主机编码器调用。
:::

## 7-2 workgroup、local_invocation_id 与 dispatch

要写对计算着色器，脑中必须建立一张三层的阶梯：**dispatch 网格 → workgroup → invocation**。调用 `dispatchWorkgroups(gx, gy, gz)` 会建立一个 `gx × gy × gz` 的 workgroup 网格；每个 workgroup 再依照着色器入口上的 `@workgroup_size(sx, sy, sz)` 展开成 `sx × sy × sz` 个 invocation。省略维度时预设为 1，例如 `@workgroup_size(64)` 等于 `@workgroup_size(64, 1, 1)`。因此总线程数是 `(gx·sx) × (gy·sy) × (gz·sz)`，而不是单看任何一边。

WGSL 提供一组内置变数（`@builtin`），让每个 invocation 知道自己在这张网格中的位置：

| 内置变数 | 型别 | 含义 |
| --- | --- | --- |
| `@builtin(local_invocation_id)` | `vec3<u32>` | 在所属 workgroup 内的局部编号，范围 `0..workgroup_size-1` |
| `@builtin(local_invocation_index)` | `u32` | 局部编号摊平成一维后的值 |
| `@builtin(workgroup_id)` | `vec3<u32>` | 该 workgroup 在 dispatch 网格中的编号 |
| `@builtin(global_invocation_id)` | `vec3<u32>` | `workgroup_id * workgroup_size + local_invocation_id` |
| `@builtin(num_workgroups)` | `vec3<u32>` | dispatch 三个维度的 workgroup 数量 |

其中最常用的是 `global_invocation_id`：它直接当成阵列索引，就能让每个线程各自处理一笔数据。但现实中的数据长度 `N` 几乎不可能刚好是 workgroup 大小的整数倍，所以分派时要向上取整 `Math.ceil(N / 64)`，并在着色器开头加上界限检查 `if (gid.x >= arrayLength(&data)) { return; }`（或传入统一的 `N`）。多出来的线程直接返回，既不越界也不写入垃圾值。

硬体限制也值得记住：WebGPU 规范要求单一 workgroup 的 invocation 总数不超过 256（各维上限 X=256、Y=256、Z=64，且乘积 ≤ 256），而每个维度的 workgroup 数上限为 65,535。实务上常选 64、128 或 256 作为 `@workgroup_size`，让工作刚好填满 GPU 的 wave／warp，并保留足够弹性。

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

这段着色器把每个输入元素乘以 2。假设 `src` 有 1000 个元素，主程序要调用 `dispatchWorkgroups(Math.ceil(1000 / 64))`＝16 次 workgroup，合计 1024 个 invocation；最后 24 个 invocation 的 `gid.x` 大于等于 1000，会被界限检查挡下。理解「分派数量 × workgroup 大小 ≥ 数据量，且靠界限检查收尾」这个模式，等于掌握了大部分一维计算程序的骨架。

:::tip[💡 小技巧]
除错索引时，先暂时把输出写成 `dst[i] = f32(gid.x)`，读回结果就能一眼看出每个 workgroup 与 invocation 的实际对应，比在脑中推算 `workgroup_id * workgroup_size + local_invocation_id` 快得多。
:::

:::warning[⚠️ 常见错误]
忘记加界限检查，让多出来的 invocation 读写超出缓冲区范围。WGSL 的阵列存取虽有边界处置（不会读到任意内存），但越界写入可能被丢弃或造成逻辑错误，最稳妥的做法仍是明确 `return`。
:::

:::example[📝 例题 1：计算实际的 invocation 数量]
**题目**：某着色器标记 `@compute @workgroup_size(8, 8, 1)`，主程序调用 `dispatchWorkgroups(4, 3, 1)`。请问总共启动多少个 workgroup 与多少个 invocation？`workgroup_id` 与 `global_invocation_id` 的取值范围为何？

**步骤**：

1. workgroup 数＝`4 × 3 × 1 = 12`。
2. 每个 workgroup 的 invocation 数＝`8 × 8 × 1 = 64`。
3. 总 invocation 数＝`12 × 64 = 768`。
4. `workgroup_id` 的 x 为 `0..3`、y 为 `0..2`、z 为 0；`local_invocation_id` 的 x、y 各为 `0..7`。
5. `global_invocation_id.x = workgroup_id.x * 8 + local_invocation_id.x`，故 x 范围 `0..31`；y 同理为 `0..23`。

**解答**：12 个 workgroup、768 个 invocation；`global_invocation_id` 的 x 落在 0..31、y 落在 0..23、z 为 0，刚好对应一张 32×24 的二维网格。
:::

:::example[📝 例题 2：修正向上取整与界限检查]
**题目**：要对长度 500 的 `array<f32>` 做逐元素运算，某程序使用了 `@workgroup_size(64)` 并调用 `dispatchWorkgroups(500 / 64)`，且着色器没有界限检查。请指出问题并给出修正。

**步骤**：

1. JavaScript 的 `500 / 64 = 7.8125` 不是整数，`dispatchWorkgroups` 需要整数，且向下取整会只处理 7×64＝448 笔，漏掉 52 笔。
2. 应改用 `Math.ceil(500 / 64) = 8`，共分派 8×64＝512 个 invocation。
3. 着色器开头加上界限检查，让 `gid.x >= 500` 的 12 个 invocation 直接返回。

**解答**：主程序改为 `pass.dispatchWorkgroups(Math.ceil(500 / 64))`；着色器加入 `if (gid.x >= arrayLength(&data)) { return; }`。如此 500 笔数据全部被处理，且不会越界写入。
:::

:::quiz[🧠 小测 7-2]
**1. `@builtin(global_invocation_id)` 的计算方式是什么？**
- [x] `workgroup_id * workgroup_size + local_invocation_id`
- [ ] `local_invocation_id - workgroup_id`
- [ ] 固定等于 `local_invocation_index`

> 解析：全域编号由所属 workgroup 的起点加上 workgroup 内的局部编号组成，可直接当作一维或多维数据索引。

**2. `@workgroup_size(64)` 搭配 `dispatchWorkgroups(10)`，共启动多少个 invocation？**
- [x] 640
- [ ] 64
- [ ] 10

> 解析：10 个 workgroup × 每个 64 个 invocation＝640 个并行线程。

**3. 数据长度不是 workgroup 大小的整数倍时，正确的收尾方式是什么？**
- [x] 分派数向上取整，并在着色器开头用界限检查让多余 invocation 返回
- [ ] 分派数向下取整，忽略尾巴
- [ ] 把缓冲区配置得越大越好，不必检查

> 解析：向上取整确保所有数据都被覆盖，界限检查则避免多出来的 invocation 读写超出有效范围。
:::

## 7-3 共享内存与同步：workgroupBarrier

同一个 workgroup 内的 invocation 不只是各跑各的，它们还能透过一块快速、私有的共享内存合作。WGSL 以 `var<workgroup>` 宣告这块内存，例如 `var<workgroup> tile: array<f32, 256>;`。它的生命周期只到该 workgroup 结束，且**只有同一个 workgroup 内的 invocation 看得到**，不同 workgroup 之间无法彼此存取。相较于 `var<storage>` 要绕经全域内存，`workgroup` 地址空间通常对应到 GPU 晶片上速度快得多的共享内存，因此是实作数据重复使用（如卷积的 tile、矩阵乘法分块、区块归约）的关键。

共享内存带来一个新问题：**竞态**。若 invocation A 先把数据写进 `tile`，invocation B 紧接着读取，却没等 A 写完，就会读到旧值或未定义数据。解法是调用 `workgroupBarrier()`：它会让该 workgroup 内所有 invocation 停在同一个会合点，直到全部都抵达才一起往下走，同时保证屏障前的 `workgroup` 内存写入对屏障后的读取可见。典型三段式是「载入 tile → `workgroupBarrier()` → 从 tile 计算」，若之后要覆写同一块 tile，则在覆写前再放一道屏障。

一个容易忽略的规则是**均匀控制流程（uniform control flow）**：`workgroupBarrier()` 必须出现在所有 invocation 都会执行到的位置。若把它放进 `if (tid < 32) { workgroupBarrier(); }` 这类只有部分线程进入的分支，会造成永久死结或 compilation 错误。WGSL 的均匀性分析会在编译期拦截多数情况，但观念上要牢记：「屏障是整个 workgroup 的约定，不是单一线程的指令」。

除了 `workgroupBarrier()`，WGSL 另有 `storageBarrier()` 与 `textureBarrier()`，分别处理 `storage` 缓冲区与存储纹理在 workgroup 内的可见性；需要同时同步工作群组与 storage 时可用 `workgroupUniformLoad` 或自行安排适当屏障。下表整理常见地址空间与同步工具的配对：

| 地址空间／资源 | 宣告方式 | 可见范围 | 对应同步 |
| --- | --- | --- | --- |
| `workgroup` | `var<workgroup>` | 单一 workgroup 内 | `workgroupBarrier()` |
| `storage` | `var<storage, read_write>` | 所有 workgroup | `storageBarrier()` |
| 存储纹理 | `texture_storage_2d` | 所有 workgroup | `textureBarrier()` |
| `uniform` | `var<uniform>` | 唯读，全 workgroup | 无需屏障 |

以下示范以共享内存做一个 workgroup 内的区块总和：每个 invocation 先把全域数据搬进 `tile`，屏障后由第一个 invocation 累加并写回结果。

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

请留意 `select(0.0, src[gid.x], gid.x < n)` 的写法：它让越界的 invocation 也参与 `tile` 写入（填 0），因此所有 invocation 都能安全抵达 `workgroupBarrier()`，不会破坏均匀控制流程。这比在屏障前 `return` 更稳妥。

:::tip[💡 小技巧]
把 `workgroupBarrier()` 想成「全组点名」：点名之前完成的写入，点名之后人人都能看到；点名时任何人缺席（提早 return 或走进不同分支），整组就卡住。
:::

:::warning[⚠️ 常见错误]
在屏障之前让部分 invocation 提前 `return`，或把 `workgroupBarrier()` 放进条件分支，会违反均匀控制流程，导致编译失败或执行死结。需要跳过越界数据时，用 `select` 或填 0 代替 `return`。
:::

:::example[📝 例题 1：共享内存的区块归约]
**题目**：延续上面的区块总和范例，若 `@workgroup_size(64)`，且 `src` 长度为 100，最后一个 workgroup 只有 36 笔有效数据。请问 `tile` 的内容与 `dst[64]` 的值是什么？

**步骤**：

1. 第一个 workgroup 处理索引 0..63，全部有效，`dst[0]` 是这 64 笔的总和。
2. 第二个 workgroup 的 `gid.x` 为 64..127，其中 64..99 有效，100..127 越界。
3. 越界 invocation 透过 `select` 把 `tile[tid]` 设为 0.0，其余 36 个 invocation 存入 `src[64..99]`。
4. `workgroupBarrier()` 确保 64 个 `tile` 位置都写妥，`tid == 0` 累加时越界位置贡献 0。
5. 因此 `dst[64]` 等于 `src[64] + ... + src[99]`。

**解答**：`tile` 的前 36 格是 `src[64..99]`，后 28 格是 0.0；`dst[64]` 为索引 64 到 99 这 36 笔的总和，不多也不少。
:::

:::example[📝 例题 2：判断屏障位置是否正确]
**题目**：某程序在同一个 workgroup 里先从 `tile` 读取旧值，接着写入新值，最后才调用一次 `workgroupBarrier()` 就结束。这样安全吗？请说明并给出修正。

**步骤**：

1. 检查数据相依：写入新值之前，所有 invocation 都必须读完旧值，否则会读到已被别人覆写的数据。
2. 原程序只在写入之后放屏障，无法保护「读旧值」与「写新值」之间的顺序。
3. 正确做法是在读完之后、写入之前补一道 `workgroupBarrier()`；若后续还要再读新值，则在写入之后再加一道。

**解答**：不安全。应改成「读旧值 → `workgroupBarrier()` → 写新值 → `workgroupBarrier()` → 读新值」，以两道屏障分别隔开读写阶段，确保没有 invocation 落后。
:::

:::quiz[🧠 小测 7-3]
**1. `var<workgroup>` 变数可以被哪些 invocation 存取？**
- [x] 仅同一个 workgroup 内的 invocation
- [ ] 整个 dispatch 的所有 invocation
- [ ] 只有 `tid == 0` 的 invocation

> 解析：workgroup 地址空间是每个 workgroup 私有的共享内存，同组可见、跨组隔离，生命周期随 workgroup 结束。

**2. `workgroupBarrier()` 的主要作用是什么？**
- [x] 让同组所有 invocation 会合，并保证屏障前的 workgroup 写入对屏障后的读取可见
- [ ] 让不同 workgroup 交换数据
- [ ] 把工作平均分给 CPU 与 GPU

> 解析：屏障既是执行同步点，也是 workgroup 内存的可见性边界，是避免共享内存竞态的关键。

**3. 下列哪一种 `workgroupBarrier()` 用法是错误的？**
- [x] 放进只有部分 invocation 会执行的 `if` 分支里
- [ ] 放在所有 invocation 都一定会执行的位置上
- [ ] 放在载入 tile 之后、读取 tile 之前

> 解析：屏障必须位于均匀控制流程中，让整组每个 invocation 都抵达；放进条件分支会造成死结或编译错误。
:::

## 7-4 第一个计算程序：GPU 向量加法

把前三节的观念凑起来，就能写出第一个完整的 GPU 计算程序：**向量加法** `C[i] = A[i] + B[i]`。它看似简单，却涵盖了计算着色器的全部必备环节：输入／输出缓冲区配置、只读与可写 storage 的 bind group、摊平索引与界限检查、workgroup 大小与分派数的换算，以及把结果从 GPU 读回验证。

先设计缓冲区。`A`、`B`、`C` 都是长度 `N` 的 `array<f32>`，每个元素 4 字节，故大小为 `N * 4` bytes。`A` 与 `B` 只被读取，用途设为 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`；`C` 会被着色器写入并读回，用途设为 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC`。上传数据用 `device.queue.writeBuffer()`，它要求字节数为 4 的倍数，`f32` 阵列正好满足。

着色器端以三个 `@group(0)` 绑定接收缓冲区：`var<storage, read>` 对应 `A` 与 `B`，`var<storage, read_write>` 对应 `C`。入口函式取 `global_invocation_id.x` 当索引，先检查 `i >= N` 再计算 `C[i] = A[i] + B[i]`。这里用一个 `uniform` 缓冲区传入 `N`，也可以直接用 `arrayLength(&A)`，两者等价；传 `N` 的好处是当 `A`、`B`、`C` 长度不一致时能明确以 `N` 为准。

| 步骤 | 主机端工作 | 着色器端工作 |
| --- | --- | --- |
| 1 | 建立 `A`、`B`、`C` 缓冲区并上传 `A`、`B` | 宣告 `var<storage>` 绑定 |
| 2 | 建立 shader module 与 compute pipeline | 以 `@compute @workgroup_size(64)` 定义入口 |
| 3 | 建立 bind group 绑定三个缓冲区 | 以 `global_invocation_id.x` 取得索引 |
| 4 | `dispatchWorkgroups(Math.ceil(N / 64))` | 界限检查后执行 `C[i] = A[i] + B[i]` |
| 5 | `copyBufferToBuffer` 后 `mapAsync` 读回 `C` | — |

完整的实作如下，包含数据上传、分派与读回验证。读回时需先用 `copyBufferToBuffer` 把 `C` 复制到一个带 `COPY_DST | MAP_READ` 的暂存缓冲区，再调用 `mapAsync(GPUMapMode.READ)`——因为 `STORAGE` 缓冲区不能同时具备 `MAP_READ` 用途。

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

以 `N = 1000`、两输入皆为常数 1.5 与 2.5 为例，`dispatchWorkgroups(Math.ceil(1000 / 64))` 分派 16 个 workgroup（1024 个 invocation），前 1000 个写入 4.0，后 24 个被界限检查挡下；读回 `result` 后逐项比对，每一格都应等于 4.0。这支程序虽然只做加法，却已经是无数进阶计算（图像卷积、粒子更新、神经网路层）的共同模板：把数据摊成一维阵列、指派一维索引、分派足够 workgroup、记得收尾。

:::tip[💡 小技巧]
先用很小的 `N`（例如 8 或 65）测试，并刻意让 `N` 不是 64 的倍数，一次验证「正常数据」与「界限检查」两种路径；确认无误后再放大到百万等级。
:::

:::warning[⚠️ 常见错误]
试图对 `STORAGE` 缓冲区直接调用 `mapAsync`，或忘记在 `copyBufferToBuffer` 之前 `end()` 掉 compute pass。前者会因用途冲突抛错，后者会让复制发生在计算完成之前，读到未更新的旧数据。
:::

:::example[📝 例题 1：向量加法的分派与结果验证]
**题目**：承上例，若 `N = 130`，`A[i] = i`，`B[i] = 2 * i`，请问需要分派几个 workgroup？`result[129]` 与 `result[130]`（若存在）分别是多少？

**步骤**：

1. `Math.ceil(130 / 64) = 3`，故分派 3 个 workgroup，共 192 个 invocation。
2. 有效索引为 0..129，`i = 130..191` 皆被 `if (i >= arrayLength(&c))` 挡下。
3. `result[129] = A[129] + B[129] = 129 + 258 = 387`。
4. 输出缓冲区只有 130 个元素，`result[130]` 不存在；不应读取超出范围的数据。

**解答**：分派 3 个 workgroup；`result[129] = 387`；`result[130]` 超出阵列长度，不存在，也不会被写入。多出的 62 个 invocation 全部安全返回。
:::

:::example[📝 例题 2：修正缓冲区用途与读回流程]
**题目**：某段程序把 `C` 建立成 `GPUBufferUsage.STORAGE | GPUBufferUsage.MAP_READ`，并在 `pass.end()` 之前调用 `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)`。请指出两个错误并修正。

**步骤**：

1. `STORAGE` 与 `MAP_READ` 不能同时设在同一个缓冲区上，WebGPU 明确禁止此组合。
2. `copyBufferToBuffer` 必须排在 compute pass `end()` 之后，才能保证读到计算完成的结果。
3. 修正：`C` 用 `STORAGE | COPY_SRC`，另建 `staging`（`COPY_DST | MAP_READ`），并把复制移到 `pass.end()` 之后。

**解答**：`C` 改为 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC`；新增 `staging` 带 `COPY_DST | MAP_READ`；先 `pass.end()`，再 `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)`，最后 `submit` 并对 `staging` 执行 `mapAsync(GPUMapMode.READ)`。
:::

:::quiz[🧠 小测 7-4]
**1. GPU 向量加法中，输出缓冲区 `C` 需要哪些用途旗标？**
- [x] `STORAGE | COPY_SRC`
- [ ] `STORAGE | MAP_READ`
- [ ] `COPY_DST | MAP_READ`

> 解析：`C` 要给着色器写入（STORAGE），并复制到可映射的暂存缓冲区（COPY_SRC）；`STORAGE` 不能与 `MAP_READ` 并用。

**2. 长度 `N = 1000`、`@workgroup_size(64)` 时，应该分派多少个 workgroup？**
- [x] 16
- [ ] 15
- [ ] 1000

> 解析：`Math.ceil(1000 / 64) = 16`，共 1024 个 invocation，前 1000 个处理数据，其余靠界限检查返回。

**3. 为什么要额外建立一个 `staging` 缓冲区再 `mapAsync`？**
- [x] 因为 `STORAGE` 与 `MAP_READ` 用途不相容，需先复制到可映射缓冲区
- [ ] 因为 GPU 只能处理小于 64 元素的缓冲区
- [ ] 因为 `writeBuffer` 需要 staging 才能运作

> 解析：WebGPU 禁止 `STORAGE` 与 `MAP_READ` 共存，故以 `copyBufferToBuffer` 搬到 `COPY_DST | MAP_READ` 的暂存区后再读回。
:::

:::try[🧪 试试看]
把 7-4 的向量加法改成**向量减法**与**逐元素相乘**，只调整 WGSL 中 `c[i]` 那一行的运算子；接着刻意把 `N` 设为 65、127、256 三种值，观察分派数与界限检查是否都正确。若环境允许，再把 `@workgroup_size(64)` 换成 32 与 128，比较所需 workgroup 数的变化。
:::

:::challenge[🔥 挑战题]
延伸 7-4 的程序，实作**向量内积**（dot product）的第一版：先用一个 workgroup 让每个 invocation 计算 `A[i] * B[i]` 并存入 `var<workgroup>` 阵列，以 `workgroupBarrier()` 同步后，由 `tid == 0` 累加该区块的总和写到 `partial[workgroup_id.x]`。想想看：若 `N` 超过单一 workgroup 能处理的范围，还需要什么额外步骤才能把所有 `partial` 加总成单一答案？
:::

:::key[🔑 名词卡]
**计算管线（compute pipeline）**：只含 `@compute` 阶段、由 `dispatchWorkgroups` 触发的管线。**workgroup**：dispatch 网格中的一个工作群组，由若干 invocation 组成，共用 `var<workgroup>` 共享内存。**invocation**：计算着色器的单一并行线程。**`@workgroup_size`**：宣告每个 workgroup 的线程维度。**`global_invocation_id`**：`workgroup_id * workgroup_size + local_invocation_id`，常作阵列索引。**`workgroupBarrier()`**：让同组 invocation 会合并保证共享内存可见性的同步点。**均匀控制流程**：所有 invocation 都会执行到的控制路径，屏障必须位于此类路径中。**staging buffer**：具 `MAP_READ` 用途、用来把 GPU 结果读回 CPU 的中转缓冲区。
:::

:::exam[🏆 大测：第 7 章]
**1. 计算管线中负责图形光栅化的阶段位于何处？**
- [x] 不存在，计算管线没有光栅化等固定功能阶段
- [ ] 在 `@compute` 之前自动插入
- [ ] 由 `dispatchWorkgroups` 的第三个参数控制

> 解析：计算管线只有 `@compute` 一个可编程阶段，刻意移除顶点组装、光栅化、混合等固定功能，以换取通用并行计算能力。

**2. `device.createComputePipeline` 的 descriptors 中，用来指定着色器入口的字段是什么？**
- [x] `compute`
- [ ] `vertex`
- [ ] `fragment`

> 解析：计算管线以 `compute: { module, entryPoint }` 指定模块与入口点；`vertex`／`fragment` 是渲染管线的字段。

**3. `@compute @workgroup_size(128)` 搭配 `dispatchWorkgroups(4)`，总共启动多少个 invocation？**
- [x] 512
- [ ] 128
- [ ] 4

> 解析：4 个 workgroup × 128 个 invocation＝512。

**4. `@builtin(local_invocation_id)` 表示的是什么？**
- [x] 该 invocation 在其所属 workgroup 内的编号
- [ ] 该 invocation 在整个 dispatch 网格中的全域编号
- [ ] 该 workgroup 在网格中的编号

> 解析：`local_invocation_id` 是 workgroup 内的局部编号，范围 `0..workgroup_size-1`；全域编号是 `global_invocation_id`，workgroup 编号是 `workgroup_id`。

**5. WebGPU 对单一 workgroup 的 invocation 总数上限是多少？**
- [x] 256
- [ ] 64
- [ ] 1024

> 解析：规范限制单一 workgroup 最多 256 个 invocation（各维上限 X=256、Y=256、Z=64，乘积 ≤ 256），常见选择为 64、128、256。

**6. `var<workgroup>` 宣告的变数具有什么可见性？**
- [x] 仅同一个 workgroup 内的 invocation 可见
- [ ] 所有 workgroup 共享同一份
- [ ] 仅主机端可读写

> 解析：workgroup 地址空间是每个 workgroup 私有的晶片上共享内存，生命周期随 workgroup 结束。

**7. 为什么 `workgroupBarrier()` 不能放在只有部分 invocation 会执行的分支中？**
- [x] 会违反均匀控制流程，造成死结或编译错误
- [ ] 会让屏障自动失效但程序仍正常
- [ ] 会把 workgroup 大小减半

> 解析：屏障要求整组所有 invocation 都抵达会合点；若有人未进入该分支，其余人会永远等待，WGSL 均匀性分析会在编译期拦截。

**8. 在共享内存的「载入 → 计算」模式中，`workgroupBarrier()` 应放在哪里？**
- [x] 载入 `tile` 之后、读取 `tile` 之前
- [ ] 读取 `tile` 之后、写入 `tile` 之前
- [ ] 完全不需要，GPU 会自动同步

> 解析：屏障保证所有 invocation 都完成 `tile` 写入后，才有人开始读取，避免读到未填妥的数据。

**9. 对长度 `N = 1000` 的向量做加法、`@workgroup_size(64)`，且少了界限检查，会发生什么？**
- [x] 最后 24 个 invocation 的索引超出有效范围，可能导致越界写入被丢弃或逻辑错误
- [ ] 程序会自动补零，完全没问题
- [ ] GPU 会自动把 workgroup 大小改成 40

> 解析：`16 × 64 = 1024 > 1000`，多出的 invocation 没有对应元素；应加 `if (i >= arrayLength(&c)) { return; }` 收尾。

**10. 为什么计算结果要经由 `staging` 缓冲区（`COPY_DST | MAP_READ`）读回？**
- [x] `STORAGE` 与 `MAP_READ` 用途不相容，须先复制到可映射缓冲区
- [ ] `STORAGE` 缓冲区无法被 `copyBufferToBuffer` 复制
- [ ] `queue.submit()` 只能提交 staging 缓冲区

> 解析：WebGPU 禁止同一缓冲区同时具 `STORAGE` 与 `MAP_READ`，故以 `copyBufferToBuffer` 搬到 staging 后再 `mapAsync(GPUMapMode.READ)` 读取。
:::
