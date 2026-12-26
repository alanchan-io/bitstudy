---
title: '整合专案：GPU 驱动的即时场景'
order: 10
level: 3
minutes: 22
summary: '把全书所学串成一个可运行的即时场景：规划实例化资源与 bind group 分层、实作贴图与 PBR 风格的光照管线、以计算着色器驱动粒子动态，最后用 timestamp query 定位瓶颈并完成性能验收。'
---

:::note[📌 本章重点]
前九章分别探讨了 WGSL、顶点与片元着色器、光照、贴图、记忆体布局、计算着色器与性能分析。这一章把它们收拢成一个完整专案：一个以 GPU 为主导的「漂浮晶体广场」，包含数千个实例化晶体、贴图与法线贴图光照，以及由计算着色器更新的粒子系统。你会学到如何先规划资源与 bind group 分层，再实作渲染与计算两条管线，最后以量测数据而非感觉完成性能验收。读完本章，你应该能独立设计并交付一个结构清晰、可扩展的 WebGPU 即时应用。
:::

## 10-1 专案架构与资源规划

整合专案最容易失败的地方，不是某个着色器写不出来，而是资源没有先规划好，做到一半才发现缓冲区不够大、bind group 每帧重复建立、或计算与渲染互相抢同一块记忆体。因此第一步是先把「目标」写成可验证的条件：在 1080p 解析度下稳定 60 fps（每帧 16.67 ms 预算）、支援至少 4096 个实例与 65536 个粒子、初始化完成后不再于渲染回圈配置 GPU 资源。有了这些数字，后面的每一个设计取舍都有依据。

整个场景分成三个 pass，依序执行：先用计算 pass 更新粒子位置，再用主渲染 pass 绘制实例化晶体与地面（启用深度测试），最后可选一个后制 pass 做色调映射与亮度调整。资料流是单向的，计算 pass 的输出只作为渲染 pass 的输入，不回头读取渲染结果，如此一来两个 pass 之间不需要额外的同步手续，也避免读写冲突。

| Pass | 输入资源 | 输出资源 | 主要用途 |
| --- | --- | --- | --- |
| Compute | 全域 uniform、粒子来源缓冲 | 粒子目的缓冲（ping-pong） | 更新位置、速度与生命周期 |
| Main Render | 实例缓冲、albedo／normal 贴图、采样器、深度贴图 | 色彩附件（HDR 或 rgba8unorm） | 绘制 4096 个实例与地面 |
| Post（选用） | 主渲染色彩附件 | 交换链纹理 | 色调映射、曝光与微幅泛光 |

资源规划的核心在于**生命周期分层**。初始化时建立一次、之后只绑定不重建的资源包括管线、bind group layout、贴图、采样器与固定大小的 storage buffer；每帧需要更新的只有全域 uniform（视角矩阵、光源方向、时间与 delta time）以及 ping-pong 粒子的 bind group 索引。这种分层直接对应到第 9 章提到的「bind group 重用」原则：把变动频率相近的资料放在同一个 bind group，就能让大多数绑定在整段动画中保持不变。

| 资源 | 型别与格式 | 大小／数量 | 更新频率 |
| --- | --- | --- | --- |
| SceneUniforms | uniform buffer | 112 bytes | 每帧一次 `queue.writeBuffer` |
| InstanceBuffer | storage buffer | 64 bytes × 4096 = 256 KiB | 初始化一次（或偶尔更新） |
| ParticleA／B | storage buffer | 32 bytes × 65536 × 2 = 4 MiB | 每帧由 compute 交替写入 |
| Albedo／Normal | `rgba8unorm-srgb`／`rgba8unorm` | 1024 × 1024 | 初始化时上传 |
| Depth | `depth24plus` | 与画布同尺寸 | 每帧清除 |

对齐是另一个不能轻忽的细节。WGSL 中 `mat4x4<f32>` 的对齐与大小皆为 64 bytes，`vec4<f32>` 为 16 bytes；把四个栏位依序排成 64 + 16 + 16 + 16 = 112 bytes，恰好是 16 的倍数，不会出现填充陷阱。实例资料则刻意放在 storage buffer 而非 uniform buffer：每个实例 64 bytes、4096 个共 256 KiB，已超过 WebGPU 预设 `maxUniformBufferBindingSize`（64 KiB）的上限，而 storage binding 没有这个限制，且能在顶点着色器以 `@builtin(instance_index)` 随机存取。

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

三个 bind group 的分工很清楚：group(0) 放每帧更新的全域 uniform，group(1) 放不变的贴图与采样器，group(2) 放实例阵列。渲染管线一次绑定这三组即可；计算管线则共用 group(0)，并以另一个 group(1) 绑定粒子的来源与目的缓冲。由于各管线使用明确的 `pipelineLayout`，Shader 与 JavaScript 两端的绑定号码有一份共同契约，日后加新贴图时只要同步修改对应的 layout 即可。

:::tip[💡 小技巧]
在初始化阶段就把所有 bind group、管线与贴图建立好，并把它们放进一个 `assets` 对象。渲染回圈里只做 `writeBuffer`、`setBindGroup` 与 `draw`，不但减少 GPU 配置开销，也让「每帧忘了释放资源」这类记忆体泄漏根本没有机会发生。
:::

:::warning[⚠️ 常见错误]
常见的两个失误是：一、忘了在 storage buffer 的 `usage` 加上 `COPY_DST`，导致初始化上传资料时验证失败；二、把同一个粒子缓冲同时绑定为 compute 的读取与写入。WebGPU 不允许同一个 pass 内有重叠的可写入绑定，请务必准备两个缓冲交替使用，并在每帧结束交换 bind group。
:::

:::example[📝 例题 1：计算 SceneUniforms 的大小与对齐]
**题目**：全域 uniform 包含 `viewProj: mat4x4<f32>`、`lightDir: vec4<f32>`、`cameraPos: vec4<f32>`、`params: vec4<f32>`。请计算它在 CPU 端应配置的位元组数，并确认符合 WGSL 的 16-byte 对齐规则。

**步骤**：

1. `mat4x4<f32>`：16 个 f32，对齐 16、大小 64 bytes，起始偏移 0。
2. 第一个 `vec4<f32>`：对齐 16、大小 16，偏移 64。
3. 第二个与第三个 `vec4<f32>`：偏移分别为 80 与 96，各占 16 bytes。
4. 总大小 = 64 + 16 + 16 + 16 = 112 bytes；112 ÷ 16 = 7，为 16 的倍数，无须补齐。

**解答**：配置 112 bytes（建立 `Float32Array(28)` 即可，28 × 4 = 112）。所有栏位的偏移 0、64、80、96 皆为 16 的倍数，符合 uniform address space 的对齐要求；若把 `mat4x4` 与 `vec3` 混排，就可能插入 4～12 bytes 的填充而让 CPU 与 GPU 资料错位。
:::

:::example[📝 例题 2：选择实例资料的储存类别]
**题目**：专案需要存放 4096 个实例，每个实例 64 bytes。请判断应使用 uniform buffer 还是 storage buffer，并算出所需大小。

**步骤**：

1. 计算总量：4096 × 64 = 262144 bytes = 256 KiB。
2. 比对限制：WebGPU 预设 `maxUniformBufferBindingSize` 为 65536 bytes（64 KiB），256 KiB 已超出四倍。
3. 检查需求：顶点着色器需要依 `@builtin(instance_index)` 存取不同元素，storage buffer 支援执行期间动态索引且可作为 VERTEX 阶段的 read-only-storage。
4. 确认 usage：`STORAGE | COPY_DST`（若需 CPU 每次更新则再加 `COPY_SRC` 不必要）。

**解答**：使用 storage buffer，大小 262144 bytes，usage 设为 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`，在 WGSL 宣告为 `var<storage, read> instances : array<Instance>`。若硬要塞进 uniform，必须拆成多个 bind group，反而增加切换成本。
:::

:::quiz[🧠 小测 10-1]
**1. 为什么实例阵列适合放在 storage buffer 而非 uniform buffer？**
- [x] 总量超过 uniform 绑定大小上限，且 storage 支援顶点阶段随机索引
- [ ] uniform buffer 不能在顶点着色器读取
- [ ] storage buffer 不需要指定 usage 旗标

> 解析：256 KiB 超过预设 64 KiB 的 uniform 绑定上限；storage buffer 没有此限制，并可用 `var<storage, read>` 在顶点着色器依实例索引存取。

**2. 将贴图与采样器放在 group(1)、全域 uniform 放在 group(0) 的主要好处是什么？**
- [x] 依更新频率分层，让不变的绑定在整个动画中重复使用
- [ ] 可以省略 bind group layout
- [ ] 让贴图自动产生 mipmap

> 解析：把每帧变动与几乎不变的资源分开，渲染时只需更新单一 uniform，其余 bind group 固定不变，符合 bind group 重用原则。

**3. `SceneUniforms` 四个栏位共 112 bytes，这代表什么？**
- [x] 已符合 16-byte 对齐，无需额外填充
- [ ] 需要补到 128 bytes 才能使用
- [ ] 对齐规则只适用于 storage buffer

> 解析：112 是 16 的倍数，各栏位偏移也皆为 16 的倍数，因此 CPU 的 Float32Array 能与 GPU 布局完全一致。
:::

## 10-2 渲染管线与光照实作

资源就位之后，接著把渲染管线接起来。顶点着色器负责把局部空间的顶点经由实例的旋转、缩放与平移转成世界座标，再乘上 `viewProj` 进入裁剪空间；同时把世界位置、法线、UV 与实例颜色传给片元着色器。这里有个关键：法线必须跟著实例的旋转一起变换，但不能直接乘上含非均匀缩放的 model 矩阵，否则物体被拉长时光照会歪掉。本专案的实例只做等比例缩放与绕 Y 轴旋转，因此直接用旋转矩阵变换法线并正规化即可；若日后加入非均匀缩放，就该补上 model 的逆转置（normal matrix）。

片元着色器把第 4 章的光照与第 5 章的贴图合而为一：先采样 albedo 贴图并乘上实例颜色，再以萤幕空间导数 `dpdx`／`dpdy` 建构切线空间基底（TBN），把法线贴图的 RGB 从 `[0,1]` 还原到 `[-1,1]` 后转到世界空间。光照采用环境光 + Lambert 漫反射 + Blinn-Phong 镜面反射的组合，最后通过 ACES 近似曲线做色调映射，避免高光直接爆白。这个流程保留了 PBR 的能源直觉，又不必一次引入完整的 GGX 与 IBL，适合作为整合专案的起点。

| 光照项 | 计算式 | 视觉效果 |
| --- | --- | --- |
| 环境光 | `0.08 * albedo` | 避免背光面全黑，模拟间接光 |
| 漫反射 | `max(dot(N, L), 0) * albedo` | 物体的主要明暗与体积感 |
| 镜面反射 | `pow(max(dot(N, H), 0), 64) * 0.6` | 高光点，H 为 L 与 V 的半向量 |
| 色调映射 | `aces(ambient + diffuse + spec)` | 压缩动态范围，保留亮部细节 |

管线描述子要把前面规划的资源接上：`vertex.buffers` 定义位置、法线、UV 三个属性的 `arrayStride` 与 `@location`；`depthStencil` 设 `format: 'depth24plus'` 且 `depthWriteEnabled: true`、`depthCompare: 'less'`；`primitive.cullMode: 'back'` 可省去一半背面片元；`fragment.targets` 的 format 则必须与交换链设定一致。注意 `@builtin(instance_index)` 不需要列进 vertex buffer，WebGPU 会在每次 `drawIndexed(..., instanceCount)` 时自动递增。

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

有一段细节值得强调：以 `dpdx`／`dpdy` 求切线基底时，呼叫必须放在**均匀控制流程**（uniform control flow）中，也就是不能包在依赖片元资料的 `if` 里，否则相邻像素的导数会失效。此外 albedo 贴图若以 sRGB 格式上传，硬体会在采样时自动转到线性空间，光照计算才是物理正确的；若在线性空间算出结果后直接输出到 sRGB 交换链，仍须确认格式转换没有被做两次，否则画面会偏亮或偏暗。

:::tip[💡 小技巧]
除错光照时先暂时把 `fs_main` 改成直接回传 `vec4<f32>(N * 0.5 + 0.5, 1.0)`，就能把法线视觉化成 RGB 颜色；若旋转实例时颜色没有跟著变化，问题十之八九出在顶点着色器忘了变换法线，而不是光源设定。
:::

:::warning[⚠️ 常见错误]
把 albedo 贴图建成 `rgba8unorm` 却在着色器里当作 sRGB 颜色使用，会让中间调偏亮、对比失真；正确做法是上传时选 `rgba8unorm-srgb`（或自行在着色器做 `pow(c, 2.2)`）。另一个常见错误是光照向量忘记在片元着色器正规化，插值后的 `N` 长度小于 1，会让 `dot(N, L)` 整体偏暗。
:::

:::example[📝 例题 1：手算某个片元的亮度]
**题目**：假设某片元 `N = (0, 1, 0)`、`L = (0.6, 0.8, 0)`、`V = (0, 1, 0)`，`albedo = (0.8, 0.2, 0.2)`，环境系数 0.08，镜面指数 64、系数 0.6。请计算通过色调映射前的 RGB 值（四舍五入至小数两位）。

**步骤**：

1. `N`、`L`、`V` 皆已单位化。`H = normalize(L + V) = normalize(0.6, 1.8, 0) ≈ (0.316, 0.949, 0)`。
2. `ndl = max(dot(N, L), 0) = 0.8`；`ndh = max(dot(N, H), 0) ≈ 0.949`。
3. 环境光 `= 0.08 × (0.8, 0.2, 0.2) = (0.064, 0.016, 0.016)`。
4. 漫反射 `= 0.8 × (0.8, 0.2, 0.2) = (0.64, 0.16, 0.16)`。
5. 镜面 `= 0.949^64 × 0.6 ≈ 0.0349 × 0.6 ≈ (0.021, 0.021, 0.021)`。
6. 相加得 `(0.725, 0.197, 0.197)`，约 `(0.73, 0.20, 0.20)`。

**解答**：色调映射前约为 `(0.73, 0.20, 0.20)`，再代入 ACES 曲线会稍微压低红通道、保留高光层次。由此可见漫反射主导了物体颜色，镜面只在 `H` 接近 `N` 时明显。
:::

:::example[📝 例题 2：诊断旋转后光照不跟著转]
**题目**：测试时发现晶体绕 Y 轴旋转，但亮面始终固定在世界同一侧，仿佛法线没有跟著转。请逐步定位并修正。

**步骤**：

1. 将片元输出改为 `N * 0.5 + 0.5`，观察法线颜色是否随旋转改变。
2. 若法线颜色不变，检查 `vs_main`：是否把 `nrm` 直接传出，只旋转了 `pos`。
3. 修正方式：对 `nrm` 套用与 `pos` 相同的 Y 轴旋转（如程式码中的 `rn`），再 `normalize`。
4. 若实例日后改为非等比例缩放，需额外传入 normal matrix（model 上 3×3 部分的逆转置）并用它变换法线，而非直接乘 model。

**解答**：根因是顶点着色器只旋转了位置、没有旋转法线。补上 `rn` 的旋转运算后，法线会随实例同步转动，亮面也跟著移动；使用 normal matrix 则可进一步处理非均匀缩放，避免法线被拉歪。
:::

:::quiz[🧠 小测 10-2]
**1. Blinn-Phong 的半向量 H 是如何得到的？**
- [x] `normalize(L + V)`，即光源方向与视线方向的单位化和
- [ ] `cross(L, V)`，两向量的外积
- [ ] `normalize(N - L)`，法线减光源方向

> 解析：H 是 L 与 V 的角平分线，用 `pow(max(dot(N, H), 0), shininess)` 近似镜面反射，比传统 `reflect` 更稳定且cost低。

**2. 为什么以 `dpdx`／`dpdy` 建构 TBN 时不能放在依赖片元资料的 `if` 分支内？**
- [x] 导数运算需要均匀控制流程，分支会让相邻片元的导数值无效
- [ ] WGSL 禁止在函式中使用任何 `if`
- [ ] 会让贴图自动切换为最近邻过滤

> 解析：萤幕空间导数由 2×2 像素区块共同计算，若部分像素走了不同分支，导数结果未定义。

**3. 若实例带有非均匀缩放，法线应如何变换？**
- [x] 乘上 model 矩阵 3×3 部分的逆转置（normal matrix）后再正规化
- [ ] 直接乘上 model 矩阵即可
- [ ] 完全不需要变换，直接用局部法线

> 解析：非均匀缩放会改变法线与切线的夹角，唯有逆转置能保持法线垂直于变换后的表面。
:::

## 10-3 计算着色器驱动的动态效果

如果 4096 个实例的旋转与 65536 个粒子的位置都交由 CPU 每帧计算再上传，光是 `writeBuffer` 与 JavaScript 回圈就会吃掉可观的帧时间，而且资料得跨越 PCIe／统一记忆体边界。把动态效果搬到 GPU 的计算着色器，资料始终留在显卡记忆体内，CPU 每帧只需写入小小的 `params`（`dt`、`time`）并发出 `dispatchWorkgroups`，这正是第 7、8 章「状态更新留在 GPU」思维的具体实践。

粒子系统采用**ping-pong 缓冲**：`src` 以 `var<storage, read>` 读取上一帧状态，`dst` 以 `var<storage, read_write>` 写入新状态；下一帧两者角色互换。这样既能避免同一 pass 内的读写冲突，也保留了完整的上一帧资料供速度与位置积分使用。每个 workgroup 有 64 个 invocation，对应硬体 wavefront（NVIDIA warp 32、AMD wave 64 的倍数），65536 个粒子恰需 `65536 / 64 = 1024` 个 workgroup，远低于 `maxComputeWorkgroupsPerDimension` 预设的 65535，一维 dispatch 即可涵盖。

| 比较面向 | CPU 动画回圈 | GPU 计算着色器 |
| --- | --- | --- |
| 资料移动 | 每帧上传整批状态 | 状态留在使用端，只传时间参数 |
| 并行度 | 受限于主执行绪与少数 worker | 数千执行绪同时更新 |
| 适用规模 | 数十至数百个对象 | 数万至数百万个粒子 |
| 除错难度 | 可直接下断点、印出数值 | 需靠缓冲读回或视觉化 |

程式码中特别对 `dt` 做了 `clamp(scene.params.x, 0.0, 0.05)`。这是实务上非常重要的一道防线：当使用者切到别的分页再回来，或除错器暂停过久，`dt` 可能瞬间变成好几秒，让位置积分一步跨出场景、速度暴冲甚至产生 NaN。把单步时间上限设在 50 ms，配合粒子生命周期到期重生的逻辑，场景就能在之后几帧自然恢复稳定。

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

若粒子的更新需要跨 invocation 通讯，例如统计群体平均速度或做前缀和，就该用到第 7 章的 `var<workgroup>` 共享记忆体与 `workgroupBarrier()`：先让每个 invocation 把区域结果写入共享阵列，呼叫 barrier 确保全部写入完成，再由指定执行绪归约。但要注意 barrier 之前后的所有 invocation 都必须抵达，不能放进只由部分执行绪执行的分支；而若只是「多个执行绪可能写入同一位置」的计数或累加，则应改用 `atomicAdd`，不能用共享记忆体替代。本专案的粒子彼此独立，因此不需要 barrier，这也是最省同步成本的设计。

:::tip[💡 小技巧]
把 `workgroup_size` 设为 64 或 128，dispatch 数量取 `ceil(count / 64)`，并用 `if (i >= arrayLength(&dst)) { return; }` 挡掉多余执行绪。如此一来不论粒子数是否为 64 的倍数都不会越界，又能贴合硬体的执行宽度。
:::

:::warning[⚠️ 常见错误]
最危险的错误是在同一个 compute pass 把 `src` 与 `dst` 指向同一个 GPUBuffer，即使分别在 read 与 read_write 两个 binding，WebGPU 仍会因绑定重叠而报验证错误。另一个常见问题是未限制 `dt`，分页切换回来后粒子因积分步长过大而全部飞出视野；记得 clamp `dt`，并在除错时先把 `dt` 固定为 `1/60` 确认初始值正确。
:::

:::example[📝 例题 1：计算 dispatch 数量]
**题目**：粒子总数为 65536，`@workgroup_size(64)`，且 `maxComputeWorkgroupsPerDimension` 为 65535。请问需要几个 workgroup？若粒子数改为 200000，该如何处理？

**步骤**：

1. 65536 ÷ 64 = 1024，刚好整除，故 `dispatchWorkgroups(1024)` 即可覆盖全部粒子。
2. 1024 < 65535，未超过单一维度上限，一维 dispatch 合法。
3. 若改为 200000：`ceil(200000 / 64) = 3125`，仍小于 65535，一维即可。
4. 若再扩充到 10,000,000：一维需 156250 个 workgroup，超过上限，须改用二维，例如 `dispatchWorkgroups(1024, 153)` 并以 `gid.y * 1024 + gid.x` 计算全域索引，同时在着色器检查索引是否小于总数。

**解答**：65536 个粒子需 1024 个 workgroup；大规模时改用多维 dispatch 并以线性化索引搭配边界检查，便能突破单维 65535 的限制。
:::

:::example[📝 例题 2：排查粒子偶尔飞到无限远]
**题目**：场景运行几分钟后，少数粒子突然消失或画面出现异常亮的点。请提出系统性的排查步骤。

**步骤**：

1. 检查 `dt`：记录每帧传入 `params.x` 的值，确认切分页或暂停后没有出现数秒的巨型步长；先 clamp 到 0.05 再测。
2. 检查初始化：确认每个粒子的 `posLife`、`velSeed` 都写入有限数值，没有未初始化的记忆体被当成极大浮点数。
3. 检查除法与正规化：本例没有除以距离，但若加入吸引力，需避免距离为零造成无限大。
4. 隔离验证：暂时把 `dt` 固定为 `1/60`，若问题消失即可确认是时间步长所致；再逐步开放 clamp 范围找出临界值。

**解答**：最可能的原因是未限制的 `dt` 让显式尤拉积分发散，或初始化残留无效值。加上 `clamp(dt, 0, 0.05)`、确保缓冲完整初始化并以固定 `dt` 对照测试，就能定位并消除这类不稳定。
:::

:::quiz[🧠 小测 10-3]
**1. 粒子系统为何需要 ping-pong 两个 storage buffer？**
- [x] 避免同一 pass 内对同一缓冲既读又写造成验证错误与竞态
- [ ] 因为单一 buffer 无法存放 vec4
- [ ] 为了让贴图能同时被采样两次

> 解析：WebGPU 禁止重叠的可写入绑定，且积分需要完整的上一帧状态；用两个 buffer 交替即可安全读旧写新。

**2. 65536 个粒子、workgroup_size(64) 需要多少个 workgroup？**
- [x] 1024
- [ ] 64
- [ ] 65536

> 解析：65536 ÷ 64 = 1024，且 1024 未超过单维上限 65535，一维 dispatch 即可。

**3. 何时应该使用 `workgroupBarrier()` 而非 `atomicAdd`？**
- [x] 需要让同一 workgroup 内所有 invocation 先完成共享记忆体写入、再一起进入下一阶段时
- [ ] 任何两个执行绪要修改同一全域计数器时
- [ ] 想要让粒子自动重生时

> 解析：barrier 用于 workgroup 内的阶段同步；跨执行绪对同一位置累加则应使用 atomic 操作，两者用途不同。
:::

## 10-4 性能调校与成果验收

最后一节把「跑得动」变成「跑得稳、跑得快」。调校的第一步永远是量测，而不是凭直觉改程式。WebGPU 提供可选的 `timestamp-query` 功能：在建立装置时于 `requiredFeatures` 加入 `'timestamp-query'`，再于各 pass 的 descriptor 设定 `timestampWrites`，就能在 GPU 端记录每个 pass 的起讫时间（单位为奈秒）。把两段时间相减并除以 `1e6` 即得毫秒数，进而算出 compute 与 render 各占多少帧预算。

取得数据后要区分瓶颈类型。若 compute 与 render 的 GPU 时间总和已逼近 16.67 ms，代表受限于 GPU，应优先处理耗时最长的 pass；若 GPU 总时间很低、但画面仍卡顿，问题多半在 CPU 端（例如过多的 `createBindGroup`、频繁 `mapAsync` 同步等待或 JavaScript 回圈），这时应优化提交频率与对象重用。另一个实用技巧是做「对照实验」：固定实例数提高解析度，若耗时明显上升即为 fragment／频宽瓶颈；固定解析度提高实例数，若耗时上升则偏 vertex／CPU 提交瓶颈。

| 验收指标 | 目标值 | 量测方式 | 未达标时的对策 |
| --- | --- | --- | --- |
| 平均帧时间 | ≤ 16.67 ms（60 fps） | `timestampWrites` + 帧间隔 | 先优化占比最高的 pass |
| 第 95 百分位帧时间 | ≤ 20 ms | 连续 300 帧取 p95 | 消除偶发配置与 GC 尖峰 |
| Draw call 数 | ≤ 10 / 帧 | 统计 encoder 呼叫 | 实例化合批、共用管线 |
| Bind group 切换 | ≤ 6 / 帧 | 统计 `setBindGroup` | 依更新频率分层重用 |
| 记忆体占用 | ≤ 32 MiB | 加总 buffer／texture | 缩减 mip 层或粒子数 |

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

使用 timestamp query 有几个务必遵守的规则。首先，`resolveBuf` 必须同时具备 `QUERY_RESOLVE` 与 `COPY_SRC`；`readBuf` 则需 `COPY_DST | MAP_READ`，且不能与其他用途混用。其次，`mapAsync` 是异步操作，千万不要在每帧`await` 它再继续下一帧，否则 CPU 会被 GPU 拖住、反而制造卡顿；正确做法是每隔若干帧读取一次，或保留两个 read buffer 轮流使用。最后，并非所有浏览器与装置都支援 `timestamp-query`，上线时应以 `adapter.features.has('timestamp-query')` 检查，未提供时退回以 `performance.now()` 量测 CPU 帧时间。

除了量测，别忘了第 9 章累积的优化手法：以实例化把数千次 draw 合并成一次、用 mipmap 降低远处贴图的采样频宽、在计算 pass 先做视锥剔除再只绘制可见实例、并避免在片元着色器做过度昂贵的分支。验收则建议整理成一张检查表：功能正确（光照、贴图、粒子重生都符合预期）、性能达标（上表数值全数通过）、资源干净（`destroy()` 不再使用的缓冲与贴图）、相容性（在支援与不支援 timestamp 的环境都能运行），四项皆过才算真正交付。

:::tip[💡 小技巧]
把每帧的 `computeMs`、`renderMs` 与总帧时间画成堆叠长条图，连续观察几十帧，占时最长的那一段会立刻浮现。先集中精力处理最大的一块，往往比到处微调常数有效十倍。
:::

:::warning[⚠️ 常见错误]
忘记在 `requestDevice` 的 `requiredFeatures` 加入 `'timestamp-query'` 就建立 querySet，会直接掷出验证错误；另一个失误是在 `mapAsync` 尚未完成时就呼叫 `getMappedRange()`，或同一个 `readBuf` 仍处于 mapped 状态就再提交复制指令。请务必 `await mapAsync` → 读取 → `unmap()`，再于下一轮重用该缓冲。
:::

:::example[📝 例题 1：判读帧预算并排定优先顺序]
**题目**：某次量测得到 compute 3.2 ms、main render 9.1 ms、后制 1.2 ms，总 GPU 时间 13.5 ms，目标为 60 fps（16.67 ms）。请计算剩余裕度、找出主要瓶颈并给出优化建议。

**步骤**：

1. 剩余裕度 = 16.67 − 13.5 = 3.17 ms。
2. 各 pass 占比：render 9.1 / 13.5 ≈ 67%，compute 3.2 / 13.5 ≈ 24%，后制 1.2 / 13.5 ≈ 9%。
3. 主要瓶颈是 main render，因已达 60 fps 但裕度偏小，提升实例数或解析度前应先腾出空间。
4. 建议：先确认 mipmap 与剔除是否启用、减少贴图采样次数或降低不必要的 overdraw，再回头量测。

**解答**：尚余 3.17 ms，最大瓶颈为占 67% 的 main render。虽然目前通过 60 fps，但为留给场景扩充空间，应优先对渲染 pass 做 mipmap、剔除与 overdraw 优化，而非先动 compute。
:::

:::example[📝 例题 2：用对照实验分辨瓶颈]
**题目**：把实例数从 4096 增至 16384 后，帧时间由 13.5 ms 升到 21 ms。请设计两组对照实验，判断是频宽／fragment 瓶颈还是顶点／提交瓶颈。

**步骤**：

1. 实验 A（固定实例数 16384，将解析度从 1080p 降到 540p）：若帧时间大幅下降，代表片元数量或贴图频宽主导，属 fragment／bandwidth 瓶颈。
2. 实验 B（固定 1080p，把实例数维持 4096 但增加每个实例的顶点数）：若帧时间明显上升，代表顶点处理或三角形组装主导。
3. 交叉比对：若 A 有效而 B 影响小，应优化 mipmap、贴图格式与 overdraw；若 B 有效，应简化网格或加入 LOD。
4. 辅以 timestamp 结果确认是 render 而非 compute 增长，避免误判方向。

**解答**：透过「只改解析度」与「只改几何量」的单变因对照，即可分离 fragment／频宽与 vertex 瓶颈，再对症选择 mipmap 或 LOD 等 optimization，而非盲目下调实例数。
:::

:::quiz[🧠 小测 10-4]
**1. `timestampWrites` 量得的数值单位为何？**
- [x] 奈秒（ns），需除以 1e6 换算成毫秒
- [ ] 毫秒（ms），可直接与 16.67 比较
- [ ] 帧数，需乘以解析度

> 解析：GPU timestamp 以奈秒计，两个索引相减后除以 1_000_000 才得到毫秒，方便与帧预算对照。

**2. 为什么不建议在每一帧都 `await readBuf.mapAsync()`？**
- [x] 同步等待会让 CPU 停下来等 GPU，反而造成卡顿
- [ ] mapAsync 只能呼叫一次
- [ ] 会让贴图自动失效

> 解析：mapAsync 是异步读回，应间隔若干帧或用双缓冲轮流读取，避免阻塞渲染回圈。

**3. 固定实例数、提高解析度后帧时间明显上升，最可能是哪一类瓶颈？**
- [x] Fragment／记忆体频宽瓶颈
- [ ] CPU bind group 建立瓶颈
- [ ] Compute workgroup 数量不足

> 解析：提高解析度只增加片元与贴图采样量，不改几何与提交次数，故耗时上升指向 fragment 或频宽限制。
:::

:::try[🧪 试试看]
把本章的实例数（4096）与 `workgroup_size`（64）改成可在界面上调整的参数，分别测试 1024、4096、16384 个实例与 32、64、128 的 workgroup 大小。用 `timestampWrites` 记录每组的 compute 与 render 毫秒数，画成表格，观察哪个组合在 1080p 下最接近 16.67 ms 的预算。
:::

:::challenge[🔥 挑战题]
在现有场景上加入第二盏点光源，并在计算 pass 中实作简单的视锥剔除：把通过剔除的实例索引以 `atomicAdd` 写入间接绘制用的可见实例清单，再搭配 `drawIndexedIndirect` 只绘制可见对象。完成后以 10-4 的验收表逐项量测，确认在 16384 个实例下仍能维持 60 fps，并比较剔除前后的 render 耗时。
:::

:::key[🔑 名词卡]
**Bind group 分层**：依资源更新频率分组绑定，让不变资源重复使用。**Storage buffer**：可大容量、可依索引存取的 GPU 缓冲，适合实例与粒子阵列。**Ping-pong**：两个缓冲交替读写以规避同 pass 的读写冲突。**TBN**：由切线、副切线与法线构成的空间基底，用于法线贴图。**ACES 色调映射**：压缩高动态范围至可显示范围的近似曲线。**Dispatch workgroups**：以 `dispatchWorkgroups` 派发 workgroup 执行计算着色器。**`workgroupBarrier`**：同步同一 workgroup 内所有 invocation 的共享记忆体阶段。**`timestampWrites`**：在 pass descriptor 中记录 GPU 起讫时间的性能计测机制。**p95 帧时间**：连续样本中第 95 百分位的帧耗时，用来捕捉偶发卡顿。
:::

:::exam[🏆 大测：第 10 章]
**1. 整合专案设定「1080p、60 fps、4096 实例」的主要目的为何？**
- [x] 把目标化为可验证的数字，作为资源与优化取舍的依据
- [ ] 让着色器自动产生
- [ ] 取代 bind group layout

> 解析：明确的量化验收条件能指引缓冲大小、分层策略与后续调校方向，避免凭感觉开发。

**2. `SceneUniforms` 含 `mat4x4<f32>` 与三个 `vec4<f32>`，其大小为何？**
- [x] 112 bytes
- [ ] 96 bytes
- [ ] 128 bytes

> 解析：64 + 16 × 3 = 112 bytes，且为 16 的倍数，符合 uniform 对齐规则。

**3. 4096 个实例、每个 64 bytes，为何不用 uniform buffer？**
- [x] 总量 256 KiB 超过预设 uniform 绑定上限 64 KiB
- [ ] uniform buffer 无法在顶点阶段使用
- [ ] storage buffer 不需要 `usage`

> 解析：storage binding 不受 64 KiB uniform 上限约束，且支援顶点阶段随机索引。

**4. 三个 bind group 的分层依据是什么？**
- [x] 资源的更新频率：全域 uniform、不变贴图、实例阵列
- [ ] 档案名称的字母顺序
- [ ] 贴图解析度大小

> 解析：依变动频率分层可让大多数绑定在整段动画中保持不变，减少切换与重建成本。

**5. 顶点着色器为何要对法线做与位置一致的旋转？**
- [x] 确保光照方向与物体表面朝向同步，亮面随旋转移动
- [ ] 让顶点数减半
- [ ] 产生 mipmap

> 解析：法线若不跟著变换，光照会固定在世界方向，旋转物体时明暗不正确。

**6. 若实例含非均匀缩放，变换法线的正确矩阵是？**
- [x] model 矩阵 3×3 部分的逆转置
- [ ] model 矩阵本身
- [ ] 单位矩阵

> 解析：逆转置能补偿非均匀缩放对切线与法线夹角的改变，保持法线垂直表面。

**7. `dpdx`／`dpdy` 的呼叫有什么限制？**
- [x] 必须位于均匀控制流程，不可放在依赖片元资料的分支中
- [ ] 只能在顶点着色器使用
- [ ] 必须搭配 `atomicAdd`

> 解析：萤幕空间导数由 2×2 像素区块共同计算，分支不一致会使结果未定义。

**8. 粒子 ping-pong 的主要目的是什么？**
- [x] 避免同 pass 内对同一缓冲读写重叠，并保留上一帧状态
- [ ] 让粒子自动变色
- [ ] 减少 workgroup 数量

> 解析：WebGPU 禁止重叠的可写入绑定，两个缓冲交替可安全读旧写新，也方便积分计算。

**9. 65536 个粒子搭配 `@workgroup_size(128)`，需要几个 workgroup？**
- [x] 512
- [ ] 128
- [ ] 1024

> 解析：65536 ÷ 128 = 512，未超过单维上限，一维 dispatch 即可覆盖全部粒子。

**10. 量测后发现 GPU 总时间仅 6 ms 但画面仍不流畅，下一步应检查什么？**
- [x] CPU 端的资源建立、`mapAsync` 同步等待与 JavaScript 回圈
- [ ] 直接把粒子数减半
- [ ] 提高 `workgroup_size` 到 1024

> 解析：GPU 时间远低于帧预算却卡顿，瓶颈通常在 CPU 提交或异步等待；应先量测 CPU 帧时间再对症优化。
:::
