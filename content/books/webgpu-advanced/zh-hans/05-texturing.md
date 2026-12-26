---
title: '贴图、采样器与材质'
order: 5
level: 3
minutes: 20
summary: '从 UV 座标与纹理映射出发，深入采样器与过滤模式、mipmap 与各向异性过滤，再以法线贴图与通道封装组合出 PBR 材质，并用 WGSL 与 JS 串起完整贴图流程。'
---

:::note[📌 本章重点]
几何决定了物体的形状，光照决定了明暗，而贴图决定了表面的细节。这一章把「一张影像如何贴到三角形上」拆成四个层次：UV 座标如何把二维影像映射到三维表面、采样器如何决定取样与过滤行为、mipmap 与各向异性过滤如何抑制缩小时的闪烁，最后用切空间法线贴图与多通道材质贴图组合出可信的 PBR 表面。读完你会能从头设计一组贴图管线，并解释每个参数背后的取舍。
:::

## 5-1 UV 座标与纹理映射

**UV 座标**是施加在网格上的二维参数，以 `u`（水平）与 `v`（垂直）两个分量描述「这个顶点对应到贴图的哪个位置」。多数贴图把 `u`、`v` 正规化到 `[0, 1]`：`(0, 0)` 是影像左上角，`(1, 1)` 是右下角。这一点与 OpenGL 不同——WebGPU 的纹理座标原点位于**左上角**，`v` 向下增大；从 GLSL 移植着色器时若忘了翻转 `v`（或在上传外部影像时设定 `flipY`），贴图便会上下颠倒。这个差异看似小事，却是跨平台专案最常见的视觉错误之一，建议在资源汇入阶段就统一约定，而不要在每个着色器里各自补救。

在渲染管线中，UV 通常与位置、法线一起存放于顶点缓冲，以 `float32x2` 格式提供一组 `vec2f`，由 `@location(2)` 传入顶点着色器，再经光栅化**透视正确插值**后交给片元着色器。换句话说，片元着色器拿到的不是三个顶点的 UV，而是该片元在三角形内依重心座标加权平均后的 UV；正是这个逐片元连续变化的座标，让影像能平滑铺满整个三角形，而不会在透视变形时产生拉伸错位。

要对齐「座标」与「储存单元」，必须区分 UV 与 **texel**（纹理像素）。texel 是贴图解析度中的单一格；若贴图为 `512 × 512`，则 UV `(0.5, 0.5)` 落在第 `(256, 256)` 个 texel 附近，精确地说每个 texel 的中心位于 `(i + 0.5) / width`。这也是为什么硬体取样时不会正好踩在格线边界上，以及为什么手动计算 UV 时要加上半格偏移。着色器可用 `textureDimensions(tex, level)` 取得特定 mip 层的 texel 尺寸，用于手工取样或推算萤幕空间足迹。

真实感模型通常不会把整张贴图直接套在单一三角形上，而是先把三维表面「展开」成若干互不重叠的 **UV 岛（UV island）**，整齐放进 `[0, 1]` 的图集（atlas）中；岛与岛之间要预留数个 texel 的缩排（padding），否则缩小取样时相邻岛的颜色会互相渗入。重复图案则可能把 UV 乘上平铺倍数，让超出 `[0, 1]` 的值交由采样器的地址模式处理。底下把几个核心名词整理成对照表：

| 项目 | 意义 | 在 WebGPU 中的注意事项 |
| --- | --- | --- |
| UV | 二维纹理座标 `(u, v)`，通常介于 0 与 1 之间 | 原点在左上、`v` 向下；以 `float32x2` 顶点属性传入 |
| texel | 贴图解析度中的单一储存格 | 中心在 `(i + 0.5) / size`，与萤幕 pixel 不同 |
| 插值 | 光栅化把顶点 UV 内插成逐片元 UV | 预设为透视正确的 `perspective, center` |
| UV 岛／图集 | 将三维表面展开成不重叠的二维区域 | 岛边界预留 padding，防止缩小时渗色 |
| 平铺（tiling） | 把 UV 乘上倍数以重复同一张贴图 | 交给 `repeat` 地址模式，避免在着色器用 `fract` |
| `flipY` | 上传外部影像时是否翻转纵轴 | `copyExternalImageToTexture` 预设 `false`，与 glTF 一致 |

下面的 WGSL 着色器示范最基础的贴图映射：顶点着色器原样传递 UV，片元着色器再用 `textureSample` 取色。

```wgsl
struct VertexInput {
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
};

struct VertexOutput {
  @builtin(position) clipPos: vec4f,
  @location(0) uv: vec2f,
};

@group(0) @binding(0) var<uniform> mvp: mat4x4f;
@group(0) @binding(1) var baseColorTex: texture_2d<f32>;
@group(0) @binding(2) var linearSampler: sampler;

@vertex
fn vs_main(in: VertexInput) -> VertexOutput {
  var out: VertexOutput;
  out.clipPos = mvp * vec4f(in.position, 1.0);
  out.uv = in.uv;
  return out;
}

@fragment
fn fs_main(in: VertexOutput) -> @location(0) vec4f {
  return textureSample(baseColorTex, linearSampler, in.uv);
}
```

这段程式把三件事串起来：`@binding(1)` 的 `texture_2d<f32>` 提供贴图资料、`@binding(2)` 的 `sampler` 提供取样规则，而 `textureSample` 在片元着色器中同时使用两者。要注意 `textureSample` 会依赖**隐式萤幕空间导数**来挑选 mip 层，因此只能出现在片元着色器的均匀控制流程中；若想在顶点着色器读取贴图，必须改用 `textureSampleLevel` 并明确指定 LOD 层级。

:::tip[💡 小技巧]
需要重复铺贴图时，请把 UV 乘上倍数并让采样器使用 `addressModeU/V = 'repeat'`，而不要在片元着色器里对 UV 取 `fract`。`fract` 会在整数边界造成导数瞬间暴增，使 GPU 误判足迹过宽而选到模糊 mip，形成一条条可见的接缝；硬体环绕取样则能保持导数连续。
:::

:::warning[⚠️ 常见错误]
把像素座标（例如 `0..512`）直接当成 UV 传入，会让绝大多数取样落在贴图最外缘；另一个常见错误是误以为 WebGPU 的 `v` 轴向上，导致贴图上下颠倒。此外，`textureSample` 不可用于顶点着色器或非均匀分支，这类需求请改用 `textureSampleLevel`。
:::

:::example[📝 例题 1：由顶点 UV 求片元 UV 与 texel 索引]
**题目**：一个三角形的三个顶点 UV 分别为 A = (0.1, 0.2)、B = (0.5, 0.2)、C = (0.3, 0.6)，贴图尺寸为 512 × 512。若某片元的三个重心权重皆为 1/3，试求该片元的 UV，以及其浮动 texel 座标与最接近的 texel 索引。

**步骤**：

1. 依重心权重加权平均三个顶点 UV：`u = (0.1 + 0.5 + 0.3) / 3`、`v = (0.2 + 0.2 + 0.6) / 3`。
2. 将 UV 乘上贴图解析度得到浮动 texel 座标：`(u × 512, v × 512)`。
3. 对浮动座标取 `floor` 得到 texel 索引；若需最靠近的 texel 中心，则对 `u × 512 - 0.5` 取四舍五入。

**解答**：`u = 0.9 / 3 = 0.3`，`v = 1.0 / 3 ≈ 0.3333`，故片元 UV 约为 `(0.3, 0.3333)`。浮动 texel 座标为 `(153.6, 170.67)`，取 `floor` 得索引 `(153, 170)`；四舍五入至最近中心则为 `(154, 171)`两者仅相差半格以内，属正常取样范围。
:::

:::example[📝 例题 2：设计 4 × 4 平铺地板且避免接缝]
**题目**：要把一张 256 × 256 的石砖贴图在地板上重复 4 × 4 次。请比较「在片元着色器使用 `fract(in.uv * 4.0)`」与「把 UV 放大 4 倍并搭配 `repeat` 地址模式」两种做法，并说明哪一种不会出现 mip 接缝。

**步骤**：

1. 两种做法在视觉上都让图样重复 16 次，差别在 UV 导数是否连续。
2. `fract` 在 `uv * 4` 跨越整数时会从接近 1 瞬间跳回 0，`dpdx(uv)` 因此在接缝处极大，GPU 估算的 LOD 暴增，选到模糊 mip。
3. `repeat` 由硬体在取样阶段环绕，传给导数计算的仍是连续放大后的 UV，不会有跳变。

**解答**：采用「UV 乘 4 ＋ `addressModeU = addressModeV = 'repeat'`」。着色器维持 `textureSample(tex, samp, in.uv * 4.0)`，并于建立采样器时设定 repeat；如此既不需额外分支，又能让 mipmap 在所有接缝处保持一致，不会出现格状接缝线。
:::

:::quiz[🧠 小测 5-1]
**1. WebGPU 纹理座标的原点位于何处？**
- [x] 左上角，且 `v` 向下增大
- [ ] 左下角，且 `v` 向上增大
- [ ] 贴图正中央，座标范围为 `[-1, 1]`

> 解析：WebGPU 与 OpenGL 不同，纹理原点在左上、`v` 向下；移植旧着色器时须留意翻转或 `flipY` 设定。

**2. 为什么 `textureSample` 不能直接用在顶点着色器？**
- [x] 它需要隐式萤幕空间导数来挑选 mip 层，仅适用于片元着色器的均匀控制流程
- [ ] 它只能读取 `texture_storage_2d` 类型的贴图
- [ ] 顶点着色器完全不支援任何形式的贴图读取

> 解析：顶点着色器没有片元足迹可算导数，应改用 `textureSampleLevel` 并明确给定 LOD；`textureLoad` 亦可读取指定 texel。

**3. 要让石砖贴图平铺重复且不产生 mip 接缝，较恰当的做法是？**
- [x] 放大 UV 并将采样器设为 `addressModeU/V = 'repeat'`
- [ ] 在片元着色器对 UV 取 `fract`
- [ ] 把贴图尺寸改成非 2 的幂次

> 解析：`fract` 在整数边界造成导数跳变，使 LOD 估算错误并出现接缝；硬体 repeat 保持导数连续，是正确解法。
:::

## 5-2 采样器与过滤模式

**采样器（sampler）** 是一个不可变的状态对象，封装了「如何从贴图取值」的全部规则：地址模式、放大与缩小过滤、mip 层混合、LOD 范围、各向异性上限，以及可选的深度比较模式。把这些规则从贴图独立出来有两个好处：一是同一个采样器可套用在数十张格式相容的贴图上，二是切换材质时只替换 bind group 中的贴图 view，不必重建采样器或渲染管线。

过滤的核心问题是「一个片元究竟涵盖多少个 texel」。放大（magnification）时足迹小于一个 texel，`magFilter` 决定如何填补：`nearest` 直接取最近的 texel，维持锐利但呈现马赛克区块，适合像素风美术；`linear` 对相邻四个 texel 做双线性插值，结果平滑。缩小（minification）时足迹大于一个 texel，`minFilter` 负责单一 mip 层内的过滤，而 `mipmapFilter` 决定是否混合相邻两层 mip；三者皆设为 `linear` 即为常听见的**三线性过滤（trilinear filtering）**。

地址模式决定 UV 超出 `[0, 1]` 的行为：`repeat` 周期性重复，最常用于地砖与墙面；`mirror-repeat` 在每次跨越边界时反转方向，可做出无接缝的镜射地形；`clamp-to-edge` 把超出部分固定到最外缘 texel，适合 UI、图示与贴花；`clamp-to-border` 则回填自订 `borderColor`。不同于 WebGL 1，WebGPU 对非 2 的幂次（NPOT）贴图也完整支援 `repeat` 与 mipmap，不必再迁就尺寸限制。

| 设定 | 常见选项 | 作用与适用情境 |
| --- | --- | --- |
| `magFilter` | `nearest` / `linear` | 放大时的过滤；像素风用 `nearest`，一般照片用 `linear` |
| `minFilter` | `nearest` / `linear` | 缩小时单一 mip 层内的过滤 |
| `mipmapFilter` | `nearest` / `linear` | 是否混合相邻 mip 层；`linear` 即三线性过滤 |
| `addressModeU/V/W` | `repeat`、`mirror-repeat`、`clamp-to-edge`、`clamp-to-border` | UV 越界时的行为 |
| `lodMinClamp` / `lodMaxClamp` | 浮点数 | 限制可取样的 LOD 范围，可用于强制锐利或强制模糊 |
| `maxAnisotropy` | `1`～`16` | 各向异性取样上限，`1` 表示关闭 |
| `compare` | 无／`less`、`greater` 等 | 设定后成为比较采样器，专供阴影图使用 |

以下 JavaScript 建立两个用途截然不同的采样器，并把贴图 view 与采样器绑进 bind group：

```js
const repeatingSampler = device.createSampler({
  addressModeU: 'repeat',
  addressModeV: 'repeat',
  magFilter: 'linear',
  minFilter: 'linear',
  mipmapFilter: 'linear',
  lodMinClamp: 0,
  lodMaxClamp: 8,
  maxAnisotropy: 4,
});

const clampSampler = device.createSampler({
  addressModeU: 'clamp-to-edge',
  addressModeV: 'clamp-to-edge',
  magFilter: 'nearest',
  minFilter: 'nearest',
  mipmapFilter: 'nearest',
});

const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 1, resource: baseColorTexture.createView() },
    { binding: 2, resource: repeatingSampler },
  ],
});
```

第一个采样器用于重复地砖，三种过滤皆为 `linear` 并开启 `maxAnisotropy: 4`；第二个用于像素风 UI 图示，全部 `nearest` 且 `clamp-to-edge`，避免边缘被拉扯或糊掉。bind group 把资源对应到 WGSL 宣告的 `@binding(1)` 与 `@binding(2)`。若贴图格式不可线性过滤（例如未启用 `float32-filterable` 功能的 `rgba32float`），其 bind group layout 的 `sampleType` 必须设为 `'unfilterable-float'`，并搭配 `non-filtering` 采样器与 `textureLoad` 手动插值，而不能直接呼叫 `textureSample`。

:::tip[💡 小技巧]
采样器便宜且不可变，建议依用途建立少数几个共用实例（例如 `tileLinear`、`uiNearest`、`shadowCompare`），在多个材质之间重用；不必为每张贴图各建一组完全相同的参数。如此可让材质切换简化为单纯替换 bind group。
:::

:::warning[⚠️ 常见错误]
当 `maxAnisotropy > 1` 时，WebGPU 要求 `magFilter`、`minFilter` 与 `mipmapFilter` 皆为 `'linear'`，且贴图必须是可线性过滤的格式；只把各向异性调高却留著 `nearest` 会直接触发验证错误。另外，设定 `compare` 会建立比较采样器，只能搭配 `textureSampleCompare`，不能拿去呼叫一般 `textureSample`。
:::

:::example[📝 例题 1：计算 2 × 2 双线性插值]
**题目**：一个 2 × 2 的贴图区块，四个 texel 值依序为左上 0.2、右上 0.6、左下 0.4、右下 0.8。若取样位置落在四格之间，局部座标为 `(s, t) = (0.25, 0.75)`（s 向右、t 向下），试求双线性插值的结果。

**步骤**：

1. 先在水平方向插值：上列 `0.2 + 0.25 × (0.6 - 0.2)`，下列 `0.4 + 0.25 × (0.8 - 0.4)`。
2. 再将两个结果沿垂直方向以 `t = 0.75` 插值。
3. 合并为单一算式验证：`(1-s)(1-t)·0.2 + s(1-t)·0.6 + (1-s)t·0.4 + s·t·0.8`。

**解答**：上列为 `0.2 + 0.1 = 0.3`，下列为 `0.4 + 0.1 = 0.5`；垂直插值 `0.3 + 0.75 × (0.5 - 0.3) = 0.45`。加权验证：`0.75×0.25×0.2 + 0.25×0.25×0.6 + 0.75×0.75×0.4 + 0.25×0.75×0.8 = 0.0375 + 0.0375 + 0.225 + 0.15 = 0.45`，结果一致。
:::

:::example[📝 例题 2：为 UI 图示与重复地砖设计采样器]
**题目**：专案同时有 64 × 64 的像素风 UI 图示，以及 1024 × 1024 的低角度重复石砖地面。请分别给出地址模式与三种过滤的建议值，并说明理由。

**步骤**：

1. UI 图示要求边界锐利、不重复、不被相邻 texel 模糊，故选 `clamp-to-edge` 与全 `nearest`。
2. 石砖的 UV 会放大重复，且视角倾斜，故选 `repeat` 与全 `linear`，并开启各向异性。
3. 检查 `maxAnisotropy > 1` 的前置条件是否全部满足。

**解答**：UI 图示：`addressModeU/V = 'clamp-to-edge'`，`magFilter = minFilter = mipmapFilter = 'nearest'`，`maxAnisotropy = 1`。石砖地面：`addressModeU/V = 'repeat'`，三种过滤皆 `'linear'`，`maxAnisotropy = 8`（在 `1`～`16` 内且三种过滤皆为 `linear`，符合验证条件）。两者分建为两个共用采样器即可服务全部同类材质。
:::

:::quiz[🧠 小测 5-2]
**1. 在放大贴图时，`nearest` 与 `linear` 的主要差异为何？**
- [x] `nearest` 取最近 texel 而呈现马赛克，`linear` 对相邻四个 texel 做插值而平滑
- [ ] `nearest` 会自动产生 mipmap，`linear` 不会
- [ ] `linear` 只能在 `clamp-to-edge` 模式下使用

> 解析：两者差在是否插值；`nearest` 保留硬边适合像素风，`linear` 平滑适合连续色调。

**2. 希望贴图超出 `[0, 1]` 时固定重复最外缘的像素，应选哪个地址模式？**
- [x] `clamp-to-edge`
- [ ] `repeat`
- [ ] `mirror-repeat`

> 解析：`clamp-to-edge` 把越界座标夹到边缘 texel；`repeat` 会周期重复，`mirror-repeat` 会镜射反转。

**3. 设定 `maxAnisotropy = 8` 时，下列哪一项是 WebGPU 的验证要求？**
- [x] `magFilter`、`minFilter`、`mipmapFilter` 必须皆为 `'linear'`
- [ ] 贴图尺寸必须是 2 的幂次
- [ ] 必须同时设定 `compare: 'less'`

> 解析：各向异性需要平滑过滤才能合并多次取样，故三种过滤都须为 `linear`；WebGPU 已无 NPOT 限制，且比较采样器与此无关。
:::

## 5-3 mipmap 与各向异性过滤

当同一张贴图被缩到比原始尺寸更小，单一 mip 层上一个片元可能覆盖十几个 texel；若只取其中一两个，高频花纹便会在物体移动或镜头晃动时剧烈闪烁，也就是**走样（aliasing）**。**mipmap** 预先建立一串逐层减半的缩图：第 0 层为原始尺寸，第 `i` 层的长宽约为 `max(1, floor(size / 2^i))`，直到两轴皆为 1 为止；例如 1024 × 1024 共有 11 层（层级 0 到 10）。整条链的记忆体开销约为原图的 `4/3` 倍，却能大幅降低缩小时的取样频宽，是图形程式里最划算的投资之一。

取样时，GPU 根据 UV 在萤幕空间的偏导数估算足迹大小，进而求出 LOD 值，约略为 `λ ≈ log2(max(‖∂uv/∂x‖ · w, ‖∂uv/∂y‖ · h))`。若 `λ = 2.3`，硬体会在第 2 层与第 3 层各做一次双线性过滤，再依小数部分 `0.3` 混合两层结果，这正是三线性过滤的运作方式；相较于 `mipmapFilter: 'nearest'` 只挑单层，切换层级时不会产生明显的「跳阶」痕迹。

WebGPU 核心 API **没有**内建的 `generateMipmap()`。实务上有三种做法：一是由离线工具（如 `toktx` 产生 KTX2，或 Basis 压缩）在打包阶段预先生成；二是在 CPU 端逐层缩小后以 `writeTexture` 上传；三是用计算着色器对上一层做 2 × 2 box filter，经 `textureStore` 写入下一层的 `texture_storage_2d` view，全流程留在 GPU 上完成。对 sRGB 贴图，缩小时应先转为线性再平均，否则缩图会比正确值偏暗。

**各向异性过滤（anisotropic filtering）** 解决的是「足迹并非正方形」的问题。以低角度俯视的地板为例，沿水平方向的 UV 变化可能比垂直方向快上十倍；单一 mip 层只能提供一个折衷的方形平均值，结果不是过度模糊就是仍然闪烁。开启 `maxAnisotropy`（常见 4、8、16）后，硬体会沿足迹长轴多次取样并加权合并，让斜角纹理保持清晰，代价则是取样次数与记忆体频宽上升。

| 过滤组合 | `magFilter` | `minFilter` | `mipmapFilter` | `maxAnisotropy` | 特性与成本 |
| --- | --- | --- | --- | --- | --- |
| 最近邻 | `nearest` | `nearest` | `nearest` | 1 | 最快、最锐利，缩小时严重闪烁 |
| 双线性无 mip | `linear` | `linear` | `nearest`（或无 mip） | 1 | 放大平滑，缩小时仍易 aliasing |
| 三线性 | `linear` | `linear` | `linear` | 1 | 层间平滑过渡，通用预设 |
| 三线性＋各向异性 | `linear` | `linear` | `linear` | 4～16 | 斜视平面最清晰，取样成本较高 |

WGSL 提供三种可明确控制 LOD 的取样函式，方便在特定场景微调或避开均匀性限制：

```wgsl
@group(0) @binding(0) var albedoTex: texture_2d<f32>;
@group(0) @binding(1) var albedoSampler: sampler;
@group(0) @binding(2) var detailTex: texture_2d<f32>;

@fragment
fn fs_bias(in: VertexOutput) -> @location(0) vec4f {
  // Negative bias selects a sharper mip; positive bias selects a blurrier one.
  return textureSampleBias(albedoTex, albedoSampler, in.uv, -0.5);
}

@fragment
fn fs_explicit_lod(in: VertexOutput) -> @location(0) vec4f {
  // Explicit LOD does not use implicit derivatives.
  return textureSampleLevel(albedoTex, albedoSampler, in.uv, 2.0);
}

@fragment
fn fs_grad(in: VertexOutput) -> @location(0) vec4f {
  let dx = dpdx(in.uv) * 4.0;
  let dy = dpdy(in.uv) * 4.0;
  return textureSampleGrad(detailTex, albedoSampler, in.uv, dx, dy);
}
```

`textureSampleBias` 在自动算出的 LOD 上加上偏移，负值偏锐利、正值偏柔和，常用于微调；`textureSampleLevel` 直接指定 LOD，不依赖导数，因此可用于非均匀分支或顶点着色器；`textureSampleGrad` 则由你自行提供 `(dpdx, dpdy)`，适合客制足迹，例如故意让某一轴更锐利。切记 `textureSample` 与 `textureSampleBias` 需要均匀控制流程，放进逐片元条件分支会被 WGSL 验证器拒绝。

:::tip[💡 小技巧]
对地板、马路、桌面这类低角度大平面，把 `maxAnisotropy` 设为 4 或 8 通常就能消除大部分模糊，拉到 16 的边际收益有限却倍增取样成本；建议先量测帧时间再决定。法线贴图与粗糙度贴图也应保留相同 mip 层数，避免远处法线与颜色取自不同解析度而产生不一致的光照。
:::

:::warning[⚠️ 常见错误]
建立贴图时若只给 `mipLevelCount: 1`，便无法取样 LOD 大于 0 的层级，否则会读到未定义内容；而 `lodMaxClamp` 只能收紧范围，不能凭空补出实际不存在的 mip 层。另一个高频错误是在 `if (uv.x > 0.5)` 这种非均匀分支里呼叫 `textureSample`，此时应改用 `textureSampleLevel` 或 `textureSampleGrad`。
:::

:::example[📝 例题 1：计算 mip 链层数与记忆体开销]
**题目**：一张 1024 × 1024、格式为 `rgba8unorm`（每 texel 4 bytes）的贴图，建立完整 mipmap 链。试求总层数与总记忆体用量（以 MiB 表示）。

**步骤**：

1. 层数为 `floor(log2(1024)) + 1 = 10 + 1 = 11`，涵盖 1024、512、…、1 共 11 个尺寸。
2. 第 0 层面积为 `1024² = 1,048,576` texel；无限几何级数的面积和约为 `1,048,576 × 4/3 ≈ 1,398,101` texel，扣除末层截断误差约为 `1,398,100`。
3. 乘以每 texel 4 bytes 得约 `5,592,400` bytes，再除以 `1024²` 换算为 MiB。

**解答**：共 11 层，总面积约 1,398,100 texel，总记忆体约 5,592,400 bytes ≈ 5.33 MiB（约为单纯第 0 层 4 MiB 的 4/3 倍）。这印证了 mipmap 以约 33% 的额外空间换取显著的频宽与画质改善。
:::

:::example[📝 例题 2：修正远处棋盘地砖的闪烁]
**题目**：一个低角度拍摄的棋盘格地面，远处出现密集闪烁，已经有 mipmap 但仍显得模糊。请依序提出调整步骤并说明取舍。

**步骤**：

1. 确认 `minFilter` 与 `mipmapFilter` 皆为 `'linear'`，启用三线性过滤以消除层间跳阶。
2. 将 `maxAnisotropy` 由 1 提高到 8，让斜向足迹沿长轴多次取样，保住棋盘格边缘。
3. 若仍嫌太柔，可对 albedo 使用 `textureSampleBias(..., -0.25)` 微调锐利度，但要留意可能重新引入轻微闪烁。

**解答**：首选三线性 ＋ `maxAnisotropy = 8`，这能同时处理层间过渡与非正方形足迹，是画质与成本最平衡的组合；`bias` 只作最后微调，不应拿来取代各向异性过滤，因为它会牺牲抗走样的稳定性。
:::

:::quiz[🧠 小测 5-3]
**1. 一张 1024 × 1024 的贴图，完整 mipmap 链共有几层（含第 0 层）？**
- [x] 11 层
- [ ] 10 层
- [ ] 1024 层

> 解析：层数为 `floor(log2(1024)) + 1 = 11`，尺寸依序为 1024、512、256、…、1。

**2. 「三线性过滤」指的是什么？**
- [x] 单层内双线性过滤，再混合相邻两个 mip 层
- [ ] 对 RGB 三个通道分别做线性插值
- [ ] 在三个不同方向各取样一次

> 解析：trilinear = 层内 bilinear（2 次）＋ 层间 linear（1 次），共三次线性插值，故名。

**3. 在逐片元的 `if (uv.x > 0.5)` 分支内需要取样贴图，应使用哪个函式？**
- [x] `textureSampleLevel` 或 `textureSampleGrad`
- [ ] `textureSample`
- [ ] `textureSampleBias`

> 解析：后两者依赖隐式导数，要求均匀控制流程；明确指定 LOD 或梯度则不受此限制。
:::

## 5-4 法线贴图与材质组合

**法线贴图（normal map）** 不改变任何几何顶点，却能让平坦表面呈现凹凸、刻痕与织纹。它存放的是**切空间法线**：把每个 texel 的扰动法线 `(nx, ny, nz)` 从 `[-1, 1]` 映射到 `[0, 1]` 后存成 RGB，着色器再以 `rgb * 2.0 - 1.0` 解回单位向量。切空间由三条轴构成：`N` 是插值后的几何法线，`T` 是顶点提供的切线（常以 `vec4` 的 `w` 分量携带 handedness 正负号），`B = cross(N, T) * w` 为副切线；三者组成 `TBN` 矩阵，把贴图读到的向量转换到世界空间后即可代入光照运算。须注意插值后的 `T` 未必与 `N` 垂直，实作上应先做 Gram-Schmidt 正交化再组矩阵。

选用切空间而非对象空间，是因为同一张法线贴图能重复套用在任意朝向、甚至骨骼动画变形的表面上；代价是必须遵守绿色通道的惯例：glTF 2.0 采 OpenGL 的 `+Y`（绿色增加代表凸起），部分 DirectX 工具链则用 `-Y`，两者混用会让凹凸完全相反。

真实材质通常同时需要多张贴图。PBR 的 metallic-roughness 工作流程一般以 **albedo**（基础色）、**normal**、**ORM** 三张为核心，需要时再加上 emissive。ORM 把三种纯量资料封装进同一张贴图的 RGB 通道：`R` 为环境遮蔽（AO）、`G` 为粗糙度、`B` 为金属度；相较于分开三张灰阶图，能把贴图数量与取样频宽压到三分之一。再搭配 `baseColorFactor`、`roughness`、`metallic`、`normalScale` 等常数系数与贴图相乘，同一组贴图便能派生出多种材质实例，切换时只换 bind group 而不必重建渲染管线。

色彩空间是最容易出错的一环：albedo 与 emissive 是人眼挑选的 sRGB 值，应建立为 `'rgba8unorm-srgb'` 等 sRGB 格式，让硬体在取样时自动转为线性；法线与 ORM 记录的是资料而非颜色，必须使用 `'rgba8unorm'` 等线性格式。若把法线贴图误设为 sRGB，`rgb * 2 - 1` 解出的向量会被非线性扭曲，连带让光照方向出错。

| 贴图／通道 | 内容 | 色彩空间 | 建议格式 |
| --- | --- | --- | --- |
| albedo RGB(A) | 基础反射色，可乘 `baseColorFactor` | sRGB | `rgba8unorm-srgb` |
| normal RGB | 切空间法线，解码 `rgb * 2 - 1` | 线性 | `rgba8unorm` |
| ORM R | 环境遮蔽 AO（0 = 全遮，1 = 无遮） | 线性 | `rgba8unorm` |
| ORM G | 粗糙度，乘以 `roughness` 系数 | 线性 | `rgba8unorm` |
| ORM B | 金属度，乘以 `metallic` 系数 | 线性 | `rgba8unorm` |
| emissive RGB | 自发光颜色 | sRGB | `rgba8unorm-srgb` |

下面的片元着色器把 albedo、normal 与 ORM 三张贴图组合成一个简化的 GGX PBR 表面：

```wgsl
struct VertexOutput {
  @builtin(position) clipPos: vec4f,
  @location(0) uv: vec2f,
  @location(1) worldPos: vec3f,
  @location(2) worldNormal: vec3f,
  @location(3) worldTangent: vec4f, // xyz = tangent, w = handedness
};

struct SceneParams {
  lightDir: vec4f,
  eyePos: vec4f,
};

struct MaterialParams {
  baseColorFactor: vec4f,
  roughness: f32,
  metallic: f32,
  normalScale: f32,
  _pad: f32,
};

@group(0) @binding(0) var<uniform> scene: SceneParams;
@group(0) @binding(1) var<uniform> mat: MaterialParams;
@group(0) @binding(2) var albedoTex: texture_2d<f32>;
@group(0) @binding(3) var normalTex: texture_2d<f32>;
@group(0) @binding(4) var ormTex: texture_2d<f32>;
@group(0) @binding(5) var texSampler: sampler;

@fragment
fn fs_pbr(in: VertexOutput) -> @location(0) vec4f {
  let N = normalize(in.worldNormal);
  let T = normalize(in.worldTangent.xyz - N * dot(N, in.worldTangent.xyz));
  let B = cross(N, T) * in.worldTangent.w;
  let tbn = mat3x3f(T, B, N);

  var tsNormal = textureSample(normalTex, texSampler, in.uv).xyz * 2.0 - 1.0;
  tsNormal = vec3f(tsNormal.xy * mat.normalScale, tsNormal.z);
  let Np = normalize(tbn * tsNormal);

  let albedo = textureSample(albedoTex, texSampler, in.uv).rgb * mat.baseColorFactor.rgb;
  let orm = textureSample(ormTex, texSampler, in.uv).rgb;
  let roughness = clamp(orm.g * mat.roughness, 0.04, 1.0);
  let metallic = orm.b * mat.metallic;
  let ao = orm.r;

  let L = normalize(scene.lightDir.xyz);
  let V = normalize(scene.eyePos.xyz - in.worldPos);
  let H = normalize(L + V);
  let NdotL = max(dot(Np, L), 0.0);
  let NdotH = max(dot(Np, H), 0.0);

  let alpha = roughness * roughness;
  let a2 = alpha * alpha;
  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159265 * denom * denom);
  let F0 = mix(vec3f(0.04), albedo, metallic);
  let F = F0 + (vec3f(1.0) - F0) * pow(1.0 - max(dot(H, V), 0.0), 5.0);

  let diffuse = (vec3f(1.0) - F) * (1.0 - metallic) * albedo / 3.14159265;
  let specular = D * F * 0.25;
  let color = (diffuse + specular) * NdotL + albedo * 0.03 * ao;
  return vec4f(color, mat.baseColorFactor.a);
}
```

着色器先将 `T` 对 `N` 做 Gram-Schmidt 正交化、算出 `B` 并组成 `tbn`，接著解码法线贴图并套用 `normalScale`；再一次取样 albedo 与 ORM，以 `orm.g * mat.roughness` 作为粗糙度、`orm.b * mat.metallic` 作为金属度，最后用 GGX 分布项 `D` 与 Fresnel 项 `F` 计算漫反射与镜面反射，并以 `ao` 调节环境光。三张贴图共用同一个 `texSampler`，因此过滤与各向异性设定一致，也节省了绑定点与状态切换。

:::tip[💡 小技巧]
建立 `GPUTexture` 时依资料性质选择格式：albedo 与 emissive 用 `-srgb` 结尾，normal 与 ORM 用不带 `-srgb` 的线性格式；同组材质共用同一个 sampler 与 bind group layout，切换材质时只替换 bind group，让 GPU 不必重新验证管线状态。
:::

:::warning[⚠️ 常见错误]
插值后的 `T` 与 `N` 不再严格垂直，若忽略正交化与正规化，法线会在曲面接缝处歪斜；`worldTangent.w` 的 handedness 符号写反会让 `B` 指向相反方向，使凸起看起来像凹陷。此外，对 normal 或 ORM 误用 sRGB 格式会造成系统性的亮度与方向误差，务必与 albedo 分开设定。
:::

:::example[📝 例题 1：由法线贴图求扰动后的法线]
**题目**：已知插值后的几何法线 `N = (0, 0, 1)`、切线 `T = (1, 0, 0)`、handedness `w = +1`。法线贴图某 texel 解码后的切空间法线为 `t = (0.4, 0.2, 0.8944)`。试求：(1) 该 texel 编码后的 8-bit RGB 约为何？(2) 经 TBN 转换后的世界空间法线 `Np` 为何？

**步骤**：

1. 先验证 `t` 是否单位向量：`0.4² + 0.2² + 0.8944² ≈ 0.16 + 0.04 + 0.8 = 1`。
2. 编码公式为 `rgb = (t + 1) / 2`，再乘 255 取四舍五入。
3. 由 `B = cross(N, T) * w` 得 `B = cross((0,0,1), (1,0,0)) = (0,1,0)`，再算 `Np = t.x·T + t.y·B + t.z·N`。

**解答**：(1) `rgb = (0.7, 0.6, 0.9472)`，乘 255 约为 `(179, 153, 242)`。(2) `Np = 0.4·(1,0,0) + 0.2·(0,1,0) + 0.8944·(0,0,1) = (0.4, 0.2, 0.8944)`，本身已单位化，可直接用于光照计算。若 `w` 误用 `-1`，`B` 会变成 `(0,-1,0)`，`Np` 的 y 分量跟著反号，凹凸方向即颠倒。
:::

:::example[📝 例题 2：用同一组贴图派生三种材质实例]
**题目**：希望在一个渲染管线下建立砖墙、木头、生锈金属三种表面，贴图预算只有一组 albedo、一张 normal 与一张 ORM。请说明如何只靠 uniform 系数与 bind group 达成。

**步骤**：

1. 保持 `MaterialParams` 结构与 bind group layout 不变，每种材质各建立一个 uniform buffer 存放不同的 `baseColorFactor`、`roughness`、`metallic`、`normalScale`。
2. 三种材质共用 `normalTex`、`ormTex` 与 `texSampler`；albedo 可共用并以 `baseColorFactor` 染色，或只替换该绑定点的贴图 view。
3. 绘制时依次 `setPipeline` 一次，再为每个对象 `setBindGroup` 切换对应的材质 bind group。

**解答**：管线只需建立一次，材质差异全部由 bind group 中的 uniform 与贴图 view 承担。例如砖墙取 `roughness = 1.0, metallic = 0.0`，生锈金属取 `roughness = 0.7, metallic = 0.6` 并以 `baseColorFactor` 偏红棕；如此既不增加着色器编译，也避免频繁切换管线状态，是即时渲染的重要实务。
:::

:::quiz[🧠 小测 5-4]
**1. 法线贴图中储存的 RGB 值该如何解码为切空间法线？**
- [x] `rgb * 2.0 - 1.0`
- [ ] `rgb / 255.0` 后直接使用
- [ ] `normalize(rgb + 1.0)`

> 解析：贴图把 `[-1, 1]` 映射到 `[0, 1]`，故解码要反向做 `rgb * 2 - 1`，并在各轴缩放后重新正规化。

**2. 已知 `N` 与 `T`，副切线 `B` 的正确计算方式为何？**
- [x] `cross(N, T) * worldTangent.w`
- [ ] `cross(T, N)` 且忽略 `w`
- [ ] `N + T` 后正规化

> 解析：`cross(N, T)` 给出垂直于两者的方向，再乘 handedness `w`（通常为 ±1）以匹配贴图的绿色通道惯例。

**3. albedo 贴图与 normal 贴图在格式选择上的正确做法是？**
- [x] albedo 用 sRGB 格式，normal 用线性格式
- [ ] 两者都用 sRGB 格式以统一色彩空间
- [ ] 两者都用线性格式，取样后再手动转 sRGB

> 解析：albedo 是颜色，需由硬体自动从 sRGB 转线性；normal 是向量资料，若经 sRGB 解码会被非线性扭曲而产生错误光照。
:::

:::try[🧪 试试看]
拿一张 512 × 512 的石砖贴图铺在地板平面上，把 UV 放大 8 倍。依序切换三组采样器设定并从低角度观察：(1) `nearest` 无 mip；(2) `linear` ＋ 三线性、`maxAnisotropy = 1`；(3) 同样三线性但 `maxAnisotropy = 8`。记录远处棋盘边缘的闪烁与清晰程度，感受 mipmap 与各向异性过滤各自的贡献。
:::

:::challenge[🔥 挑战题]
撰写一个计算着色器，对 1024 × 1024 的 albedo 贴图逐层做 2 × 2 box filter 以生成完整 mipmap 链（若来源为 sRGB，请先转线性再平均，最后写回对应格式）。接著结合法线贴图与 ORM 通道封装，完成一个 GGX PBR 材质，并比较 `maxAnisotropy = 1` 与 `8` 在斜视地面的画质差异与帧时间成本。
:::

:::key[🔑 名词卡]
**UV**：描述顶点对应贴图位置的二维座标。**texel**：贴图解析度中的单一储存格。**UV 岛／图集**：将三维表面展开成不重叠的二维区域。**采样器（sampler）**：封装地址模式与过滤规则的不可变状态。**双线性过滤（bilinear）**：对相邻四个 texel 插值。**三线性过滤（trilinear）**：层内双线性加上层间线性混合。**mipmap**：逐层减半的缩图链。**各向异性过滤（anisotropic filtering）**：沿非正方形足迹多次取样以保住斜视清晰度。**TBN**：由切线、副切线、法线组成的切空间基底。**法线贴图**：以 RGB 编码切空间扰动法线的贴图。**ORM**：将 AO、粗糙度、金属度封装于 RGB 的材质贴图。**sRGB**：须在取样时转为线性运算的颜色空间。
:::

:::exam[🏆 大测：第 5 章]
**1. 在 WebGPU 中，UV 座标 `(0, 0)` 对应贴图的哪个位置？**
- [x] 左上角
- [ ] 左下角
- [ ] 正中央

> 解析：WebGPU 纹理原点在左上，`v` 向下增大，与 OpenGL 相反。

**2. 一张 512 × 512 贴图中，texel 中心 `(i + 0.5) / 512` 的设计是为了什么？**
- [x] 让取样落在储存格中心而非格线边界
- [ ] 让贴图尺寸必须为 2 的幂次
- [ ] 强制 uv 落在 `[0, 1]` 之外

> 解析：以半格偏移对齐 texel 中心，可避免边界取样的歧义，也是手动计算 UV 时的依据。

**3. `addressModeU/V = 'clamp-to-edge'` 的行为是？**
- [x] 超出 `[0, 1]` 的座标固定取最外缘 texel
- [ ] 超出时周期性重复贴图
- [ ] 超出时每次反转方向

> 解析：`clamp-to-edge` 把越界座标夹到边缘；`repeat` 为重复，`mirror-repeat` 为镜射。

**4. 下列何者不是采样器（sampler）负责的设定？**
- [x] 顶点缓冲的 stride 与属性偏移
- [ ] `magFilter` 与 `minFilter`
- [ ] `addressModeU` 与 `maxAnisotropy`

> 解析：采样器管理取样与过滤状态；顶点缓冲布局由 `GPUVertexBufferLayout` 决定。

**5. 要让像素风 UI 图示保持锐利且不重复，较合适的采样器组合是？**
- [x] `nearest` 过滤搭配 `clamp-to-edge`
- [ ] `linear` 过滤搭配 `repeat`
- [ ] `maxAnisotropy = 16` 搭配 `mirror-repeat`

> 解析：`nearest` 保留硬边，`clamp-to-edge` 防止越界重复或拉扯边缘。

**6. 一张 256 × 256 贴图的完整 mipmap 链共有几层？**
- [x] 9 层
- [ ] 8 层
- [ ] 256 层

> 解析：`floor(log2(256)) + 1 = 9`，尺寸为 256、128、…、1。

**7. 三线性过滤相较于「只选单一 mip 层」的主要改善是？**
- [x] 混合相邻两层 mip，消除层级切换时的跳阶
- [ ] 完全不需要 mipmap 即可抗走样
- [ ] 把取样次数降到一次

> 解析：`mipmapFilter: 'linear'` 会在两层之间依小数 LOD 混合，让过渡平滑。

**8. 低角度斜视地面模糊，最直接的改善参数是？**
- [x] 提高 `maxAnisotropy`（如 4 或 8），并确保三种过滤皆为 `linear`
- [ ] 把 `magFilter` 改成 `nearest`
- [ ] 关闭 mipmap 并设 `lodMaxClamp = 0`

> 解析：斜视足迹为非正方形，各向异性沿长轴多次取样可保住细节；且其验证条件要求三种过滤皆为 `linear`。

**9. 法线贴图解码后，经 TBN 矩阵转换的目的为何？**
- [x] 把切空间法线转到世界空间以代入光照计算
- [ ] 把 sRGB 颜色转为线性
- [ ] 把 UV 转为萤幕座标

> 解析：TBN 由 `T`、`B`、`N` 组成，负责切空间到世界空间的基底变换。

**10. 关于材质贴图的色彩空间，下列叙述何者正确？**
- [x] albedo 用 sRGB 格式，normal 与 ORM 用线性格式
- [ ] 所有贴图一律用 sRGB 格式
- [ ] normal 用 sRGB 格式，albedo 用线性格式

> 解析：albedo 是颜色，需硬体由 sRGB 转线性；normal 与 ORM 是向量与纯量资料，误用 sRGB 会扭曲数值并造成光照错误。
:::
