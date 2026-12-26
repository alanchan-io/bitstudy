---
title: '顶点与片元着色器进阶'
order: 3
level: 3
minutes: 20
summary: '从顶点属性步幅与 @location 对应、插值与 @interpolate 修饰词，到裁剪空间、深度值与 NDC，最后理解多重采样与抗锯齿，写出几何与画面边界都干净的着色器。'
---

:::note[📌 本章重点]
顶点着色器决定「东西在哪里」，片元着色器决定「每个像素长什么样」，而两者之间的资料传递与座标转换，则决定了画面会不会错位、闪烁或出现锯齿。本章依序拆解顶点输入的记忆体布局、插值规则与 `@interpolate`、裁剪空间与深度的数学，以及多重采样（MSAA）如何让边缘平滑；读完你将能从缓冲区配置一路除错到最终像素。
:::

## 3-1 顶点输入与属性布局

GPU 并不认识「位置」「法线」这些名字，它只看见一块连续位元组。**顶点布局（vertex layout）** 的工作，就是把这块位元组切成一个个顶点、再从每个顶点里切出各个属性，并告诉着色器哪个 `@location` 对应哪一段。WebGPU 的 `GPUVertexBufferLayout` 用三个参数描述这件事：`arrayStride`（相邻两笔顶点起点相差几个位元组）、`stepMode`（`'vertex'` 或 `'instance'`）与 `attributes`（属性阵列，每项含 `shaderLocation`、`offset`、`format`）。

`format` 同时决定资料型别与大小，例如 `float32x3` 是三个 32 位元浮点数（12 位元组）、`float32x2` 是 8 位元组、`unorm8x4` 是四个无号 8 位元整数并正规化到 `[0, 1]`。属性之间可以留白（padding），而 `arrayStride` 必须至少大于最后一个属性的 `offset + size`。最常见的性能陷阱是用「结构阵列（AoS）」存放紧凑但对齐不佳的资料，或为了省力为每个属性开一个独立缓冲区，造成额外的 bind 与频宽开销；现代 GPU 多半偏好把位置、法线、UV 交错放在同一个缓冲区（interleaved），一次读取就能取得全部属性。

| 格式 | 每个元素的组件数 | 位元组数 | 典型用途 |
| --- | --- | --- | --- |
| `float32` / `float32x2` / `float32x3` / `float32x4` | 1 / 2 / 3 / 4 | 4 / 8 / 12 / 16 | 位置、法线、UV、切线 |
| `float16x2` / `float16x4` | 2 / 4 | 4 / 8 | 节省频宽的 UV 或压缩法线 |
| `unorm8x4` / `snorm8x4` | 4 | 4 | 颜色、量化法线 |
| `uint32` / `uint32x4` | 1 / 4 | 4 / 16 | 索引、material ID、位元遮罩 |

下面的范例建立一个交错存放 `position(vec3f)` 与 `uv(vec2f)` 的顶点缓冲区，步幅为 20 位元组，并把两个属性分别接到 `@location(0)` 与 `@location(1)`。注意 `Float32Array` 的长度是「顶点数 × 5」，而不是「顶点数 × 2」：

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

若着色器宣告了 `@location(0) pos: vec3f`，但管线没有提供对应的 `shaderLocation: 0` 属性，管线建立就会失败；反之，缓冲区里多送了着色器没宣告的属性则会被忽略。除错时先对照 `shaderLocation`、`offset` 与 `arrayStride` 三项，通常就能找出「模型歪掉」或「UV 全挤在角落」的根因。

:::tip[💡 小技巧]
把顶点结构的 `Float32Array` 长度除以 `arrayStride / 4`，就能立刻验证顶点数是否正确；若算出来不是整数，代表资料阵列或步幅至少有一边写错了。
:::

:::warning[⚠️ 常见错误]
别把 `arrayStride` 写成「单一属性的大小」。它必须是「相邻两笔顶点起点的距离」，包含所有属性与对齐留白。另外 `stepMode: 'instance'` 会让该缓冲区的资料按「实例」而非「顶点」推进，误用会让每个顶点拿到错误的实例资料。
:::

:::example[📝 例题 1：算出正确的步幅与偏移量]
**题目**：一个顶点依序存放 `position: float32x3`、`normal: float32x3`、`uv: float16x2`，三者紧密排列且不需要额外对齐。请计算 `arrayStride` 与三个属性的 `offset`，并写出 100 个顶点所需的 `Float32Array` 长度（假设以 float32 储存，float16 部分先以两个 float32 占位）。

**步骤**：

1. `position`：offset 0，12 位元组。
2. `normal`：offset 12，12 位元组。
3. `uv`：offset 24，若以 `float16x2` 为 4 位元组，紧密排列时 stride = 28；若暂以 float32x2 占位则为 8 位元组，stride = 32。
4. 以 `float16x2` 正式版计，100 个顶点共 2800 位元组。

**解答**：`arrayStride: 28`，属性分别为 `{ shaderLocation: 0, offset: 0, format: 'float32x3' }`、`{ shaderLocation: 1, offset: 12, format: 'float32x3' }`、`{ shaderLocation: 2, offset: 24, format: 'float16x2' }`。注意 `float16x2` 的 4 位元组需由 2 位元组对齐的 Uint16 资料填充，不能直接用 Float32Array 摆放；若先以 `float32x2` 简化，则 stride 为 32、共 3200 位元组。关键是 stride 必须等于所有属性大小总和（含对齐），offset 则是各属性在单笔顶点内的起点。
:::

:::example[📝 例题 2：找出顶点位置错位的的原因]
**题目**：一个三角形应该是正三角形，画出来却被拉成细长条。检查发现 `arrayStride` 设为 12（只算了 position 的 3 个 float），但缓冲区实际交错存放了 position(3) + uv(2) 共 5 个 float。请说明画面为何变形，以及如何修正。

**步骤**：

1. GPU 依 `arrayStride = 12` 解读，会把第 0、1、2 个 float 当作第一个顶点的位置。
2. 下一个顶点从位元组 12 开始，正好是第一个顶点的 UV 与第二个顶点的 x，资料完全错位。
3. 把 `arrayStride` 改为 `5 * 4 = 20`，并为 UV 加上 `shaderLocation: 1, offset: 12, format: 'float32x2'`。
4. 重新验证顶点数：`vertexData.byteLength / 20` 应为整数。

**解答**：步幅少算了 UV 的 8 位元组，导致每个后续顶点都从错误的位元组起读。修正为 `arrayStride: 20` 并补上 UV 属性描述后，三个顶点才会被正确对齐成正三角形。
:::

:::quiz[🧠 小测 3-1]
**1. `GPUVertexBufferLayout` 中的 `arrayStride` 代表什么？**
- [x] 相邻两笔顶点资料起点之间的位元组数
- [ ] 单一顶点属性的大小
- [ ] 整个缓冲区的总位元组数

> 解析：步幅是 GPU 用来跳到下一笔顶点的距离，必须包含所有属性与对齐留白，不能只算其中一个属性。

**2. `format: 'unorm8x4'` 的资料进入着色器时会如何呈现？**
- [x] 四个 8 位元无号整数被正规化为 `[0, 1]` 的浮点向量
- [ ] 直接以 `u32` 整数传入，不做任何转换
- [ ] 被当成四个 32 位元浮点数读取

> 解析：`unorm` 代表 unsigned normalized，硬体会将 0–255 映射到 0.0–1.0，适合存放颜色等资料。

**3. 若着色器宣告 `@location(0)` 与 `@location(1)`，但管线只提供 `shaderLocation: 0`，结果为何？**
- [x] 管线建立或验证失败，因为有属性未被提供
- [ ] 缺少的属性自动补零，画面正常
- [ ] 系统自动从相邻缓冲区猜测资料

> 解析：着色器所需的每一个 `@location` 都必须由顶点布局明确对应；多送未宣告的属性可被忽略，少送则会失败。
:::

## 3-2 变数插值与 @location／@interpolate

顶点着色器输出到片元着色器输入之间的资料，会经由光栅化硬体在三角形内插值。WGSL 以 `@location(n)` 配对两端的变数，并要求型别一致（或可合法转换）；`@builtin(position)` 则是特殊的内建变数，在顶点阶段代表裁剪空间座标，在片元阶段代表视窗座标，不能当成一般插值变数传递。

预设插值方式是**透视正确（perspective-correct）的线性插值**，也就是以 `1/w` 加权，让贴图在远近倾斜表面上不扭曲。修饰词 `@interpolate(...)` 可以改变这项行为：第一个参数选 `perspective` 或 `linear`（忽略透视除法的线性插值，偶用于特殊萤幕空间效果）；第二个参数选 `center`（在像素中心取样，预设）、`centroid`（在像素与图元交集内取样，避免边缘越界）、`sample`（每个多重采样位置各取值，需搭配 MSAA）；此外 `@interpolate(flat)` 表示完全不插值，直接把「触发该片元的某个顶点」的值整面共用，适合 material ID、面法线或实例编号。

| 修饰词 | 插值行为 | 典型用途 |
| --- | --- | --- |
| 预设（`@location(n)`） | perspective + center | UV、平滑法线、颜色 |
| `@interpolate(flat)` | 不插值，整面单一值 | 材质编号、面 ID、flat 法线 |
| `@interpolate(perspective, centroid)` | 透视正确，取样点限制在图元交集中 | 避免边缘 UV 越界的贴图 |
| `@interpolate(linear, sample)` | 线性且逐采样点取值 | 特殊萤幕空间或 MSAA 实验 |
| `@builtin(sample_index)` | 非插值，指出目前采样点编号 | 手动解析 MSAA 覆盖 |

下面的 WGSL 展示如何混用多种插值方式：UV 用预设透视插值，材质编号用 `flat`，位置另传一份给片元着色器以计算视角方向：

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

一个容易忽视的规则是：**整数型别的插值变数必须标记 `@interpolate(flat)`**，因为硬体无法对整数做分数插值。若把 `u32` 或 `i32` 标成 `@location` 却忘了 `flat`，着色器模组会直接报错；需要跨越顶点与片元传递整数资料时，`flat` 不是性能选项，而是语法要求。

:::tip[💡 小技巧]
除错插值问题时，先把 UV 直接当颜色输出（`vec4f(in.uv, 0.0, 1.0)`）：若红绿色块在三角形内平滑渐变，代表透视插值正常；若出现扭曲或边界跳变，再回头检查 `@interpolate` 与Clip空间的 w 值。
:::

:::warning[⚠️ 常见错误]
把 `@builtin(position)` 从顶点着色器直接拿去与片元着色器的 `@builtin(position)` 混用。前者是裁剪空间（x、y 约在 `[-w, w]`），后者已是视窗像素座标（原点在左上角），两者数值完全不同；想传裁剪空间给片元，应另设 `@location` 变数。
:::

:::example[📝 例题 1：为何整数属性编译失败]
**题目**：某段 WGSL 在顶点输出 `@location(3) materialId: u32`，片元输入也写 `@location(3) materialId: u32`，却收到「integer interpolation requires flat」的错误。该如何修正？若确实需要每个像素不同的材质索引，又该怎么做？

**步骤**：

1. 整数无法做分数插值，WGSL 要求所有整数型别的 `@location` 变数都加上 `@interpolate(flat)`。
2. 在顶点输出与片元输入两端同时加上 `@interpolate(flat)`（两端修饰词需一致）。
3. 若需要逐像素不同的材质，应把材质索引放进纹理（例如 material atlas 或每像素资料纹理），由片元着色器依 UV 取样，而不是靠顶点整数插值。
4. 若每个三角形只有一种材质，`flat` 正是最合适也最省频宽的做法。

**解答**：补上 `@location(3) @interpolate(flat) materialId: u32` 即可通过编译，并让整个三角形共用同一个初始值。需要逐像素变化时，改用纹理或 storage buffer 查表，而非试图插值整数。
:::

:::example[📝 例题 2：选择适合的插值修饰词]
**题目**：一个贴图的三角形在靠近萤幕边缘时，UV 偶出现 1.02 之类略超出 `[0, 1]` 的值，取样时产生细线。可用选项有 `perspective, center`、`perspective, centroid`、`flat`。请选出最合适者并说明理由。

**步骤**：

1. `center` 在像素中心取样，即使该中心落在三角形外（只要像素被覆盖），插值出的 UV 可能略微越界。
2. `centroid` 把取样点限制在「像素与三角形交集」内，能避免边缘的 UV 溢出。
3. `flat` 会让整面 UV 相同，贴图完全变形，不适用。
4. 因此选 `perspective, centroid`。

**解答**：使用 `@interpolate(perspective, centroid)` 并在顶点与片元两端一致宣告。它保留贴图所需的透视正确插值，同时把取样位置收进图元内部，消除边缘溢出造成的细线。
:::

:::quiz[🧠 小测 3-2]
**1. WGSL 中整数型别的插值变数必须加上哪个修饰词？**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(sample_index)`

> 解析：整数不能做分数插值，WGSL 强制要求整数 `@location` 变数使用 `flat`。

**2. 预设的 `@location` 插值方式是什么？**
- [x] 透视正确（perspective-correct）且在像素中心取样
- [ ] 完全不插值
- [ ] 忽略 w 的萤幕空间线性插值

> 解析：预设为 perspective + center，可避免倾斜表面上的贴图扭曲。

**3. 顶点着色器与片元着色器的 `@builtin(position)` 有什么差异？**
- [x] 前者是裁剪空间座标，后者是视窗像素座标
- [ ] 两者完全相同，只是名称不同
- [ ] 前者是 UV，后者是深度

> 解析：顶点阶段的 position 是裁剪空间 `vec4f`，片元阶段则已变换为以左上角为原点的视窗座标。
:::

## 3-3 座标系、裁剪空间与深度

从模型本地座标到最终像素，顶点会经历一连串变换：**模型矩阵**把物体放到世界空间，**视角矩阵**把世界转到相机空间，**投影矩阵**把相机空间的视锥压成裁剪空间（clip space）。WebGPU 的裁剪空间与 OpenGL 不同：x、y 的范围是 `[-w, w]`，而 **z 的范围是 `[0, w]`**（NDC 的 z 为 `[0, 1]`），不是 `[-w, w]`。这意味著移植 OpenGL／Vulkan 以外的旧投影矩阵时，最常出现「深度全被裁掉」或「物体前后颠倒」的问题。

透视除法（将 `clipPos.xyz / clipPos.w`）得到**标准化装置座标（NDC）**：x、y 落在 `[-1, 1]`，z 落在 `[0, 1]`。接著由视口变换映射到像素座标，y 轴向下（WebGPU 的 NDC y 向上，视口转换时翻转），z 则直接交给深度缓冲区。深度测试的比较函式由 `depthCompare` 指定，常见为 `'less'`（越靠近相机越通过）；想画「越远越通过」的反向 Z（reverse-Z）技巧时，则改用 `'greater'` 并把清除值设为 0.0，配合浮点深度格式可大幅提升远处精度。

投影矩阵的 `w` 分量保留了深度资讯：透视投影会把 `clipPos.w = -viewPos.z`（相机前方为正），因此**顶点着色器输出时必须写入正确的 w**，不能偷懒填 `1.0`，否则透视除法与裁剪都不会正确发生。正交投影的 w 则固定为 1，没有近大远小的效果。

| 空间／座标 | 范围 | 由谁产生 | 常见用途 |
| --- | --- | --- | --- |
| 模型空间 | 任意 | 网格资料 | 几何定义、局部运算 |
| 世界空间 | 任意 | 模型矩阵 | 光照、物理、场景配置 |
| 相机（视角）空间 | 相机前方 z > 0（依惯例） | 视角矩阵 | 视锥裁剪、距离计算 |
| 裁剪空间 | x,y ∈ [-w,w]，z ∈ [0,w] | 投影矩阵 | 硬体裁剪、透视除法 |
| NDC | x,y ∈ [-1,1]，z ∈ [0,1] | 透视除法 | 视口映射 |
| 视窗空间 | 像素座标，原点左上角 | 视口变换 | 光栅化、片元 `@builtin(position)` |

下面的 WGSL 示范左手系、深度 `[0, 1]` 的透视投影矩阵建构；把它与 `mat4x4f` 的栏主序（column-major）配置一起看，能避免常见的转置错误：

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

深度缓冲区的格式也要一并考虑：`depth24plus` 与 `depth32float` 是常见选择，前者省记忆体、后者精度高且适合 reverse-Z。若管线宣告了 `depthStencil` 却未在 render pass 附上 `depthStencilAttachment`，或直接把 `depthCompare` 写成 `'always'` 却又开启深度写入，画面很容易出现「后画的盖住先画的」或深度始终不更新的问题。

:::tip[💡 小技巧]
用一个红色近平面方块与一个蓝色远平面方块测试深度：若蓝色永远盖住红色，先检查 `depthCompare`（是否误设 `'greater'` 但清除值为 1.0），再检查投影矩阵的 z 栏是否落在 `[0, w]`。
:::

:::warning[⚠️ 常见错误]
直接把 OpenGL 的 `[-1, 1]` 深度投影矩阵搬进 WebGPU。结果是近处一半的几何被裁掉、深度精度浪费，且物体前后关系错乱。另一个常见错误是忘记在顶点着色器把 `clipPos.w` 设为 `-viewPos.z`，造成透视除法失效。
:::

:::example[📝 例题 1：检查一个裁剪空间的顶点]
**题目**：相机空间中某点为 `viewPos = (0, 0, -10, 1)`（相机朝 -z 看），使用上述 `perspectiveWebGPU` 且 `near = 1, far = 100`。请算出该点的裁剪空间 z 与 w，以及 NDC z，并判断是否在 `[0, 1]` 内。

**步骤**：

1. `nf = 1 / (1 - 100) = -1/99`，`far * nf = -100/99`，`far * near * nf = -100/99`。
2. `clipZ = (far * nf) * (-10) + (far * near * nf) * 1 = (-100/99)(-10) - 100/99 = 900/99 ≈ 9.09`。
3. `clipW = -viewPos.z = 10`。
4. `ndcZ = clipZ / clipW = 9.09 / 10 ≈ 0.909`，落在 `[0, 1]`，因此该点通过深度裁剪。

**解答**：`clipZ ≈ 9.09`、`clipW = 10`、`ndcZ ≈ 0.909`。若问「near 平面的 NDC z 是否为 0」，答案是是：代入 `viewPos.z = -1` 得 `clipZ = 0`；`far` 代入 `-100` 得 `clipZ = 100 = clipW`，NDC z 为 1。这正是 WebGPU `[0, 1]` 深度的验证方式。
:::

:::example[📝 例题 2：移植 OpenGL 投影后物体消失了一半]
**题目**：团队把 OpenGL 的透视投影矩阵直接用在 WebGPU，结果靠近相机的物体被裁掉，远处物体的深度也异常。请指出根因与修正方向。

**步骤**：

1. OpenGL 的裁剪 z 范围是 `[-w, w]`，WebGPU 是 `[0, w]`；两者 z 平移项不同。
2. 在 OpenGL 矩阵中，靠近 near 的点会得到负的 clipZ，在 WebGPU 直接被 `0 <= z <= w` 裁掉。
3. 改用 WebGPU 版本的投影矩阵，让 near 映射到 `z = 0`、far 映射到 `z = w`。
4. 同步确认 `depthClearValue`、`depthCompare`（`'less'` 或 reverse-Z 的 `'greater'`）与深度格式一致。

**解答**：根因是深度范围约定不同。把投影矩阵的第三栏改为 WebGPU 的 `[0, 1]` 形式（见本节范例），深度裁剪与精度便会恢复正常；若原本使用 reverse-Z，则同时把清除值改为 0.0 并使用 `depth32float`。
:::

:::quiz[🧠 小测 3-3]
**1. WebGPU 的裁剪空间 z 范围为何？**
- [x] `[0, w]`，透视除法后 NDC z 为 `[0, 1]`
- [ ] `[-w, w]`，NDC z 为 `[-1, 1]`
- [ ] `[0, 1]` 且与 w 无关

> 解析：WebGPU 采用 `[0, w]` 的裁剪 z，与 OpenGL 的 `[-w, w]` 不同，移植投影矩阵时最需留意。

**2. 透视投影下，顶点着色器输出的 `clipPos.w` 通常等于什么？**
- [x] 相机空间深度 `-viewPos.z`（相机前方为正）
- [ ] 永远是 1.0
- [ ] 萤幕宽度除以高度

> 解析：透视除法需要 w 保留深度以产生近大远小，因此 w 设为正的相机前方距离；正交投影才固定为 1。

**3. 想使用 reverse-Z 提升远处深度精度，应如何设定深度测试？**
- [x] `depthCompare: 'greater'`，并把 `depthClearValue` 设为 0.0
- [ ] `depthCompare: 'less'`，清除值设为 1.0
- [ ] 关闭深度测试，仅靠绘制顺序

> 解析：reverse-Z 让近处接近 1、远处接近 0，因此改以「越大越通过」并清除为 0，搭配浮点深度效果最佳。
:::

## 3-4 多重采样与抗锯齿

几何边缘在光栅化时会被切成一格格的像素，产生阶梯状的**锯齿（aliasing）**。**多重采样抗锯齿（MSAA）** 的做法是让每个像素在一个图元内有多个覆盖采样点（WebGPU 常见 4×），对每个采样点各自执行深度测试与覆盖判断，再将颜色解析（resolve）成单一像素值。如此一来，斜边的像素会依实际覆盖比例混入前景与背景色，边缘自然平滑，且不必把片元着色器跑四倍——片元著色通常仍只在每个像素执行一次（sample 级著色除外）。

在 WebGPU 中使用 MSAA 需要三处配合：建立 `sampleCount: 4` 的**多重采样颜色纹理**（以及同样 `sampleCount: 4` 的深度纹理）作为 render pass 的附件；管线的 `multisample: { count: 4 }` 必须与附件一致；最后在 render pass descriptor 指定 `resolveTarget: context.getCurrentTexture().createView()`，让硬体在 pass 结束时把多重采样结果解析到交换链纹理。若附件是 4× 但管线仍为 1×，验证会直接报错。

| 抗锯齿方案 | 原理 | 成本 | 适用情境 |
| --- | --- | --- | --- |
| 无 AA（1×） | 每像素单一采样 | 最低 | 像素风、除错、离线计算 |
| MSAA 4× | 每像素 4 个覆盖采样，解析成单色 | 中等（频宽与附件上升） | 几何边缘为主的 3D 场景 |
| SSAA（超采样） | 以更高解析度渲染再缩小 | 高（片元数倍增） | 对画质要求极高、离线渲染 |
| FXAA／SMAA（后制） | 在色票上侦测并平滑边缘 | 低至中 | 无法使用 MSAA 或延迟渲染 |
| TAA（时间累积） | 跨帧抖动并累积历史 | 中至高，需处理鬼影 | 即时 3D、大量细线与粒子 |

下面的范例展示建立 4× 颜色与深度附件、设定管线 `multisample`，并以 `resolveTarget` 完成解析的完整流程：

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

MSAA 能平滑**几何边缘**，却无法消除**着色器内部的高频细节**（例如棋盘格贴图或锐利的程序化花纹），因为片元仍只在像素中心计算一次；这类锯齿得靠 mipmap、各向异性过滤（第 5 章）或 TAA／FXAA 等后制处理。另一个实务细节是视窗尺寸改变时，必须一并重建 MSAA 纹理，并确保其 `size` 与交换链一致，否则会出现解析失败或画面拉伸。

:::tip[💡 小技巧]
先以 1× 确认几何、深度与颜色都正确，再切到 4× 并逐一核对「附件 sampleCount、管线 multisample.count、resolveTarget」三处；三者缺一，画面最常直接全黑或验证报错。
:::

:::warning[⚠️ 常见错误]
在 MSAA 附件上把 `storeOp` 设成 `'store'` 却又提供 `resolveTarget`，虽然合法但白白多存了一份 4× 颜色，浪费频宽；AMS 平台上更应使用 `'discard'`。另一个错误是只把颜色附件设为 4×，忘了深度附件也要 `sampleCount: 4`，导致深度测试与覆盖采样不匹配。
:::

:::example[📝 例题 1：让一个三角形边缘变平滑]
**题目**：一个斜边三角形以 1× 渲染时阶梯明显。请列出改用 4× MSAA 需要修改的项目，并说明为什么片元着色器通常不需要改写。

**步骤**：

1. 建立 `sampleCount: 4` 的颜色纹理与深度纹理，大小与 canvas 一致。
2. 管线加入 `multisample: { count: 4 }`，并让深度格式与附件一致。
3. render pass 的 `colorAttachments[0]` 设 `view: msaaColor.createView()`、`resolveTarget: context.getCurrentTexture().createView()`、`storeOp: 'discard'`。
4. `depthStencilAttachment.view` 指向 4× 深度纹理，`depthStoreOp: 'discard'`。
5. 视窗 resize 时同步重建两个 4× 纹理。

**解答**：以上四处设定完成后，硬体会在每个像素取 4 个覆盖采样点并在 pass 结束时解析到交换链。片元着色器通常不必改写，因为 WebGPU 预设以像素为单位执行片元著色（而非每个 sample 一次），MSAA 主要影响的是覆盖与深度解析；只有需要逐 sample 效果的进阶着色器才会使用 `@interpolate(..., sample)` 与 `@builtin(sample_index)`。
:::

:::example[📝 例题 2：MSAA 开启后棋盘格贴图仍闪烁]
**题目**：开发者开启 4× MSAA 后，模型斜边平滑了，但棋盘格花纹在移动时仍出现摩尔纹与闪烁。请解释原因并给出解法。

**步骤**：

1. MSAA 只增加几何覆盖采样，片元著色在像素中心执行一次，无法平均着色器内的高频花纹。
2. 棋盘格贴图在缩小时频率高于像素采样率，产生 aliasing 与摩尔纹。
3. 若为纹理，建立完整 mipmap 并使用适当的采样器过滤（线性／各向异性）。
4. 若为程序化花纹，可在着色器中以 `fwidth()` 做平滑过渡（analytic antialiasing），或搭配 TAA／FXAA 后制。

**解答**：MSAA 解决的是「边缘覆盖」，解法则针对「材质频率」：为纹理生成 mipmap 并开启过滤，或对程序化图案用 `fwidth()` 调整锐利度。两类锯齿须分开处理，不能期待单靠 MSAA 一次解决。
:::

:::quiz[🧠 小测 3-4]
**1. WebGPU 中使用 4× MSAA 时，下列哪一项不必设为 4？**
- [x] 顶点着色器的输出变数数量
- [ ] 颜色附件的 `sampleCount`
- [ ] 深度附件的 `sampleCount`
- [ ] 管线的 `multisample.count`

> 解析：MSAA 涉及颜色／深度附件与管线的采样数设定，与顶点输出变数数量无关。

**2. `resolveTarget` 的作用是什么？**
- [x] 把多重采样附件的结果解析成单一采样纹理（通常是交换链）
- [ ] 把深度缓冲区复制到 CPU
- [ ] 重新建立顶点缓冲区

> 解析：硬体在 render pass 结束时将 4× 覆盖结果解析到 `resolveTarget`，供后续显示或取样。

**3. MSAA 无法直接消除下列哪一种锯齿？**
- [x] 高频棋盘格贴图在缩小产生的摩尔纹
- [ ] 三角形斜边的阶梯状边缘
- [ ] 多边形轮廓的锯齿

> 解析：MSAA 处理几何覆盖；贴图或程序化花纹的高频锯齿需靠 mipmap、各向异性过滤或后制抗锯齿。
:::

:::try[🧪 试试看]
在同一个三角形程式中，先以 1× 渲染并截图，再依 3-4 的步骤改成 4× MSAA，比较斜边的差异。接著把 `@interpolate(perspective, center)` 改为 `@interpolate(perspective, centroid)`，观察贴图在三角形边界的细线是否消失；最后把一个 `@location` 整数改为未加 `flat`，读取编译错误讯息，确认自己能立刻说出原因。
:::

:::challenge[🔥 挑战题]
建立一个交错存放 `position(vec3f)`、`normal(vec3f)`、`uv(vec2f)` 的缓冲区，刻意把 `arrayStride` 写错（例如漏算 uv 的 8 位元组）并记录画面症状；再修正为 14（若 uv 为 float16x2）或 32（若 uv 为 float32x2），并以 `byteLength / arrayStride` 验证顶点数。接著加入 4× MSAA 与 `depth32float`，用近／远两个方块确认深度顺序正确，写下三步排查笔记。
:::

:::key[🔑 名词卡]
**顶点布局（vertex layout）**：描述缓冲区中顶点步幅、属性偏移量与格式的设定。**arrayStride**：相邻两笔顶点起点的位元组距离。**交错存放（interleaved）**：把多个属性放在同一个缓冲区的单笔顶点内。**@location**：配对顶点输出与片元输入变数的属性编号。**插值（interpolation）**：硬体在三角形内为片元计算变数值的过程。**@interpolate(flat)**：不插值、整面共用同一值的修饰词。**centroid**：取样点限制在像素与图元交集内的插值位置。**裁剪空间（clip space）**：投影后、透视除法前的座标空间，WebGPU 的 z 为 `[0, w]`。**NDC**：透视除法后的标准化装置座标，z 为 `[0, 1]`。**透视除法**：将 clip 座标除以 w 得到 NDC。**MSAA**：多重采样抗锯齿，以多个覆盖采样点平滑几何边缘。**resolveTarget**：接收多重采样解析结果的单一采样纹理。
:::

:::exam[🏆 大测：第 3 章]
**1. 顶点缓冲区交错存放 `float32x3` 位置与 `float32x2` UV，正确的 `arrayStride` 为何？**
- [x] 20 位元组
- [ ] 12 位元组
- [ ] 8 位元组

> 解析：步幅是相邻两笔顶点起点的距离，需包含 12 位元组位置与 8 位元组 UV，共 20 位元组。

**2. 着色器宣告 `@location(2) id: u32`，必须加上哪个修饰词才能通过编译？**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(vertex_index)`

> 解析：整数无法做分数插值，WGSL 强制要求整数插值变数使用 `flat`。

**3. 预设的 `@location` 插值采用的方式是？**
- [x] 透视正确插值，并在像素中心取样
- [ ] 不插值
- [ ] 线性插值且 ignore w

> 解析：预设为 perspective + center，可避免倾斜表面上的贴图扭曲。

**4. WebGPU 裁剪空间的 z 范围是？**
- [x] `[0, w]`
- [ ] `[-w, w]`
- [ ] `[0, 1]` 且与 w 无关

> 解析：WebGPU 使用 `[0, w]`，NDC z 为 `[0, 1]`，与 OpenGL 的 `[-w, w]` 不同。

**5. 透视投影下，顶点着色器应如何设定 `clipPos.w`？**
- [x] 设为正的相机前方距离（如 `-viewPos.z`）
- [ ] 固定为 1.0
- [ ] 设为 0.0

> 解析：透视除法需要 w 保留深度；固定 1.0 会让近大远小与裁剪失效。

**6. 使用 reverse-Z 时，深度清除值与比较函式应为？**
- [x] `depthClearValue: 0.0`、`depthCompare: 'greater'`
- [ ] `depthClearValue: 1.0`、`depthCompare: 'less'`
- [ ] `depthClearValue: 0.5`、`depthCompare: 'always'`

> 解析：reverse-Z 让近处接近 1、远处接近 0，因此以「越大越通过」并清除为 0。

**7. 开启 4× MSAA 时，下列哪项设定是多余或错误的？**
- [x] 把顶点输出变数数量乘以 4
- [ ] 颜色附件 `sampleCount: 4`
- [ ] 深度附件 `sampleCount: 4`
- [ ] 管线 `multisample: { count: 4 }`

> 解析：MSAA 只影响附件采样数与管线设定，不改变着色器变数数量。

**8. render pass 中的 `resolveTarget` 指向什么？**
- [x] 用来接收 4× 解析结果的单一采样纹理（如交换链）
- [ ] 另一个 4× 深度纹理
- [ ] CPU 可读取的暂存缓冲区

> 解析：硬体在 pass 结束时把多重采样结果解析到 `resolveTarget`。

**9. 边缘 UV 偶尔越界造成细线，应考虑哪个插值修饰词？**
- [x] `@interpolate(perspective, centroid)`
- [ ] `@interpolate(flat)`
- [ ] 移除 `@location`

> 解析：`centroid` 把取样点限制在像素与图元交集内，可避免边缘插值越界。

**10. MSAA 开启后，棋盘格贴图缩小时仍闪烁，最有效的解法是？**
- [x] 建立 mipmap 并使用适当过滤，或对程序化花纹用 `fwidth()` 平滑
- [ ] 把 MSAA 从 4× 提高到 16× 即可完全解决
- [ ] 关闭深度测试

> 解析：MSAA 处理几何覆盖，贴图高频锯齿需靠 mipmap／过滤／后制等其他手段。
:::
