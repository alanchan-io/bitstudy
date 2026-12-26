---
title: '缓冲区、统一缓冲与数据布局'
order: 6
level: 3
minutes: 20
summary: '深入 WebGPU 的 GPUBuffer 用途标志、uniform 与 storage 绑定类型、WGSL 对齐与 stride 规则，以及避免填充浪费与帧间数据竞争的上传策略。'
---

:::note[📌 本章重点]
着色器写得再漂亮，只要 CPU 送进 GPU 的字节排错了位置，画面就会扭曲、数值就会读歪。本章从 GPUBuffer 的用途标志与绑定类型出发，逐一拆解 WGSL 的对齐规则、结构体数组的填充陷阱，最后给你一套安全的多帧上传策略，让数据在 CPU 与 GPU 之间既正确又顺畅地流动。
:::

## 6-1 缓冲区类型与用途

WebGPU 把 CPU 与 GPU 之间的数据通道抽象成 `GPUBuffer`。它看起来有点像 JavaScript 的 `TypedArray`，但关键差异在于：`GPUBuffer` 一旦建立，**大小与用途就固定不可变更**，想要换大小只能销毁后重建。建立时调用 `device.createBuffer({ size, usage, mappedAtCreation })`，其中 `size` 以字节为单位，`usage` 是一组位标志，可用 `|` 组合，明确宣告这份缓冲区日后会被怎么使用。

| usage 标志 | 用途 | 常见搭配与限制 |
| --- | --- | --- |
| `VERTEX` | 作为顶点属性缓冲，供输入组装读取 | 常配 `COPY_DST` |
| `INDEX` | 作为索引缓冲，供 `drawIndexed` 读取 | 常配 `COPY_DST` |
| `UNIFORM` | 绑定为 WGSL 的 `var<uniform>` | 常配 `COPY_DST` |
| `STORAGE` | 绑定为 WGSL 的 `var<storage, ...>` | 常配 `COPY_DST`、`COPY_SRC` |
| `COPY_SRC` | 作为缓冲区复制的来源 | 与 `MAP_WRITE` 搭档上传 |
| `COPY_DST` | 作为缓冲区复制的目的地 | 与 `MAP_READ` 搭档回读 |
| `MAP_READ` | 映射后由 CPU 读取内容 | **只能**与 `COPY_DST` 同时使用 |
| `MAP_WRITE` | 映射后由 CPU 写入内容 | **只能**与 `COPY_SRC` 同时使用 |
| `INDIRECT` | 存放间接绘制／派发的参数 | 常配 `COPY_DST` |
| `QUERY_RESOLVE` | 接收 timestamp query 的解析结果 | 常配 `COPY_SRC` |

映射（mapping）是 CPU 直接读写 GPU 可见内存的机制，但规范限制相当严格：`MAP_READ` 只能与 `COPY_DST` 并用，`MAP_WRITE` 只能与 `COPY_SRC` 并用，而且两者不能出现在同一个缓冲区上，也不能与 `VERTEX`、`UNIFORM` 等用途混用。调用 `mapAsync()` 完成后，以 `getMappedRange()` 取得 `ArrayBuffer` 读写，结束时务必 `unmap()`；一旦 unmap，先前的 `ArrayBuffer` 立即失效，GPU 也才能开始在命令中使用这份缓冲区。

实务上传数据有三条路：建立时用 `mappedAtCreation: true` 一次填入初始化数据；每帧小量更新用 `device.queue.writeBuffer()`，由队列自动排序，最省事；大量上传或需要从 GPU 回读时，则建立 `MAP_WRITE | COPY_SRC` 或 `MAP_READ | COPY_DST` 的暂存缓冲区（staging buffer），搭配 `copyBufferToBuffer()` 与 `mapAsync()`。

在 `GPUBindGroupLayout` 中，缓冲区绑定分为三种类型，必须与 WGSL 的宣告一致：

| 绑定类型 | WGSL 宣告 | 存取权限 | 典型用途 |
| --- | --- | --- | --- |
| `'uniform'` | `var<uniform>` | 只读 | 每帧变换矩阵、相机与材质参数 |
| `'storage'` | `var<storage, read_write>` | 可读写 | 计算着色器更新的粒子与缓冲数据 |
| `'read-only-storage'` | `var<storage, read>` | 只读 | 大量光源、实例数据、查表 |

此外，`minBindingSize` 可让驱动在绑定前先验证大小是否足够，`hasDynamicOffset` 则允许在 `setBindGroup` 时传入动态偏移。要注意硬件限制：`maxUniformBufferBindingSize` 预设只有 65536 bytes（64 KiB），超过就必须改用 storage；`maxStorageBufferBindingSize` 预设则约为 128 MiB，容量差距非常明显。

```js
// Vertex, index, uniform and storage buffers
const vertexBuffer = device.createBuffer({
  size: vertices.byteLength,
  usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  mappedAtCreation: true,
});
new Float32Array(vertexBuffer.getMappedRange()).set(vertices);
vertexBuffer.unmap();

const indexBuffer = device.createBuffer({
  size: indices.byteLength,
  usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(indexBuffer, 0, indices);

const uniformBuffer = device.createBuffer({
  size: 256,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

const particleBuffer = device.createBuffer({
  size: particleCount * 32,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
});
```

:::tip[💡 小技巧]
建立需要更新的缓冲区时，记得把 `COPY_DST` 一起加上，日后才能用 `writeBuffer` 或 `copyBufferToBuffer` 填入数据；忘了加是「建立成功却无法写入」最常见的原因。若只需要初始化一次，`mappedAtCreation: true` 比另外建立暂存缓冲区更简洁。
:::

:::warning[⚠️ 常见错误]
不要把 `MAP_READ`、`MAP_WRITE` 与 `VERTEX`／`UNIFORM`／`STORAGE` 混在同一个 `usage` 里；规范只允许 `MAP_READ | COPY_DST` 与 `MAP_WRITE | COPY_SRC`，违反会立刻触发验证错误。另外，缓冲区仍被 GPU 引用时调用 `destroy()` 或重新映射，会造成未定义行为或验证失败。
:::

:::example[📝 例题 1：建立并计算顶点缓冲区]
**题目**：有 1024 个顶点，每个顶点包含 `position`（vec3）与 `color`（vec3），皆以 `f32` 储存，且需要每帧由 CPU 更新。请问缓冲区大小与 `usage` 该如何设定？

**步骤**：

1. 每个顶点有 6 个 `f32`，共 6 × 4 = 24 bytes。
2. 1024 × 24 = 24576 bytes，为 4 的倍数，符合大小要求。
3. 需要 `VERTEX` 让输入组装读取，并加上 `COPY_DST` 才能每帧 `writeBuffer`。

**解答**：`size: 24576`、`usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST`。若要在建立时顺便填入初始数据，可加 `mappedAtCreation: true`，填入后 `unmap()`，之后每帧再以 `writeBuffer` 更新。对应的顶点属性配置中，stride 为 24，`position` 的 offset 为 0、`color` 的 offset 为 12，格式皆为 `float32x3`。
:::

:::example[📝 例题 2：uniform 还是 storage？]
**题目**：一个场景有 4096 盏光源，每盏占 48 bytes，着色器只需只读遍历全部光源。应选择 uniform 还是 storage 绑定？

**步骤**：

1. 总大小为 4096 × 48 = 196608 bytes，约 192 KiB。
2. `maxUniformBufferBindingSize` 预设为 65536 bytes，192 KiB 明显超标。
3. 着色器只需读取，符合 `'read-only-storage'` 的使用情境。

**解答**：选 storage，建立时用 `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`，bind group layout 设 `buffer: { type: 'read-only-storage' }`，WGSL 端宣告 `@group(0) @binding(0) var<storage, read> lights: array<Light>;`。若误用 uniform，会因超过 64 KiB 上限而直接验证失败。
:::

:::quiz[🧠 小测 6-1]
**1. 想让 CPU 在建立时填入顶点数据，且之后每帧更新，最小且正确的 `usage` 组合是什么？**
- [x] `VERTEX | COPY_DST`（搭配 `mappedAtCreation` 或 `writeBuffer`）
- [ ] `VERTEX | MAP_WRITE`
- [ ] `UNIFORM | COPY_DST`

> 解析：`VERTEX` 供管线读取，`COPY_DST` 供 CPU 写入；`MAP_WRITE` 不能与 `VERTEX` 并用，`UNIFORM` 也不是顶点缓冲的用途。

**2. `MAP_READ` 只能与下列哪个标志搭配？**
- [x] `COPY_DST`
- [ ] `VERTEX`
- [ ] `STORAGE`

> 解析：回读流程是先把 GPU 数据 `copyBufferToBuffer` 到 `MAP_READ | COPY_DST` 的暂存缓冲区，再映射读取，因此规范限制它只能配 `COPY_DST`。

**3. 要绑定 200 KB 的只读光源数组，bind group layout 的 `buffer.type` 应设为？**
- [x] `'read-only-storage'`
- [ ] `'uniform'`
- [ ] `'storage'`

> 解析：200 KB 超过 uniform 预设 64 KiB 上限，且着色器只需读取，故选 `'read-only-storage'`；`'storage'` 代表 `read_write`，会给予不必要的写入权限。
:::

## 6-2 对齐规则：std140／std430 与 WGSL 布局

GPU 读取内存时并不是一个字节一个字节任意抓，而是要求每个数据类型落在特定的**对齐**（alignment）边界上。这个观念源自 OpenGL 的 `std140`、`std430` 等打包规则：前者为了兼容性把所有数组 stride 与结构大小补齐到 16 bytes，后者放宽纯量与向量数组，让排列更紧密。WebGPU 的 WGSL **并不直接采用**这两套规则，而是自订「地址空间布局约束」（address space layout constraints）；整体而言，WGSL 的 uniform 近似 `std140`、storage 近似 `std430`，但细节仍有差异，务必以 WGSL 规格为准。

WGSL 的基础类型对齐与大小如下表，`AlignOf(T)` 表示对齐、`SizeOf(T)` 表示占用字节数：

| 类型 | AlignOf | SizeOf | 说明 |
| --- | --- | --- | --- |
| `f32` / `i32` / `u32` | 4 | 4 | 纯量 |
| `vec2<f32>` | 8 | 8 | 两个分量 |
| `vec3<f32>` | 16 | 12 | 大小 12，但对齐 16，尾端留 4 bytes |
| `vec4<f32>` | 16 | 16 | 四个分量 |
| `mat2x2<f32>` | 8 | 16 | 2 个 `vec2` 列向量 |
| `mat3x3<f32>` | 16 | 48 | 3 个 `vec3` 列向量，每列 stride 16 |
| `mat4x4<f32>` | 16 | 64 | 4 个 `vec4` 列向量 |
| `array<T, N>` | `AlignOf(T)` | `N × roundUp(AlignOf(T), SizeOf(T))` | 元素 stride 为 `roundUp(AlignOf(T), SizeOf(T))` |
| `struct S` | 各成员 `AlignOf` 最大值 | `roundUp(AlignOf(S), 最后成员偏移 + SizeOf(最后成员))` | 尾端补齐到对齐倍数 |

由此可以推出两条核心计算式：结构体成员的偏移是「目前偏移向上对齐到该成员的 `AlignOf`」，数组元素的 stride 则是「`SizeOf(T)` 向上对齐到 `AlignOf(T)`」。以 `vec3<f32>` 为例，它只占 12 bytes 却要求 16-byte 对齐，所以紧接在后面的 `f32` 会被往后推 4 bytes，形成看不见的填充。

uniform 与 storage 两个地址空间的差别尤其关键。在 **uniform** 中，WGSL 进一步要求结构对齐补到 16 的倍数、数组元素 stride 也必须是 16 的倍数；因此 `array<f32, 8>` 在 uniform 中 stride 为 16、总共 128 bytes，但在 **storage** 中遵循自然对齐、stride 为 4、总共仅 32 bytes。此外，动态偏移必须是 `device.limits.minUniformBufferOffsetAlignment`（预设 256）与 `minStorageBufferOffsetAlignment`（预设 256）的倍数；而大小可变的 runtime-sized array 只能出现在 storage，不能放进 uniform。

```wgsl
struct Globals {
  view_proj: mat4x4<f32>, // offset 0, size 64
  camera_pos: vec4<f32>,  // offset 64, size 16
  time_params: vec4<f32>, // offset 80, size 16
};

@group(0) @binding(0) var<uniform> globals: Globals;

struct Particle {
  position_life: vec4<f32>,
  color_speed: vec4<f32>,
};

@group(0) @binding(1) var<storage, read> particles: array<Particle>;
```

:::tip[💡 小技巧]
把纯量打包进 `vec4` 的四个分量（例如 `position.xyz` 加 `life`、`color.rgb` 加 `speed`），既能满足 uniform 的 16-byte stride 要求，又能消除尾端填充，让同一份结构在 uniform 与 storage 中完全一致，是兼顾效能与可维护性的惯用手法。
:::

:::warning[⚠️ 常见错误]
不要以为 `vec3<f32>` 只占 12 bytes 就能紧密排列；它的对齐是 16，会在后面挤出填充。也不要把 OpenGL `std140` 的 `mat3` 或 `array<vec3>` 规则直接套到 WGSL storage：例如 `mat3x3<f32>` 在 WGSL 是三个对齐 16 的 `vec3` 列、共 48 bytes，推导方式与 GLSL 不同，照抄容易多算或少算 16 bytes。
:::

:::example[📝 例题 1：计算结构的成员偏移与大小]
**题目**：在 storage 地址空间中，`struct Params { scale: f32, offset: vec3<f32>, tint: vec4<f32> }` 的各成员偏移与总大小为何？

**步骤**：

1. `scale` 从 offset 0 开始，大小 4，结尾在 4。
2. `offset` 是 `vec3<f32>`，对齐 16 → 下一个 16 的倍数是 16，故 offset 16、大小 12，结尾在 28。
3. `tint` 是 `vec4<f32>`，对齐 16 → offset 32、大小 16，结尾在 48。
4. 结构对齐为 `max(4, 16, 16) = 16`，大小 `roundUp(16, 48) = 48`。

**解答**：`scale@0`、`offset@16`、`tint@32`，总大小 48 bytes，其中 `scale` 与 `offset` 之间有 12 bytes 填充。若把字段依对齐由大到小改成 `tint`、`offset`、`scale`，则 `tint@0`、`offset@16`、`scale@28`，总大小降为 32 bytes，省下 16 bytes。
:::

:::example[📝 例题 2：uniform 中纯量数组的真实成本]
**题目**：WGSL uniform 宣告 `weights: array<f32, 8>`，CPU 端应该配置多少 bytes？若同一个数组改放 storage 呢？

**步骤**：

1. uniform 要求数组元素对齐补到 16 → stride = `roundUp(16, 4) = 16`。
2. 8 × 16 = 128 bytes。
3. storage 使用自然对齐 → stride = `roundUp(4, 4) = 4`，8 × 4 = 32 bytes。

**解答**：uniform 需 128 bytes，storage 只需 32 bytes，相差四倍。若直接把 32 bytes 的八个 `f32` 绑给 uniform，会因 `minBindingSize` 不足而验证失败。实务上把四个纯量打包成一个 `vec4`，改宣告 `array<vec4<f32>, 2>`，则 uniform 与 storage 都正好是 32 bytes。
:::

:::quiz[🧠 小测 6-2]
**1. `vec3<f32>` 的 AlignOf 与 SizeOf 分别是多少？**
- [x] 对齐 16、大小 12
- [ ] 对齐 12、大小 12
- [ ] 对齐 16、大小 16

> 解析：WGSL 中 `vec3<f32>` 的大小是 12 bytes，但对齐是 16 bytes，因此常有 4 bytes 的尾端填充。

**2. 在 WGSL uniform 地址空间中，`array<f32, 4>` 的元素 stride 是多少？**
- [x] 16 bytes
- [ ] 4 bytes
- [ ] 12 bytes

> 解析：uniform 要求数组元素 stride 为 16 的倍数，故 `roundUp(16, 4) = 16`；若是 storage 则为 4。

**3. 关于 WGSL 与 `std140`／`std430` 的关系，下列何者正确？**
- [x] WGSL 有自己的地址空间布局约束，uniform 近似 `std140`、storage 近似 `std430`，但不可直接套用
- [ ] WGSL 完全等同于 `std140`
- [ ] WGSL 完全等同于 `std430`

> 解析：WGSL 的规则与两者相近但有细节差异，例如矩阵与向量的推导方式不同，应以 WGSL 规格表为准。
:::

## 6-3 结构体数组与填充陷阱

当结构放进数组时，填充的影响会被元素数量放大。WGSL 中 `array<T, N>` 的 stride 是 `roundUp(AlignOf(T), SizeOf(T))`，代表每个元素都会被补齐到自己的对齐倍数；若一个结构因为字段排序不当而多了 16 bytes 尾端填充，一百万个元素就白白浪费 16 MB 显存与带宽。

最典型的陷阱有两类。第一类是**纯量在前、向量在后**，例如 `struct { life: f32, position: vec3<f32> }`：`life` 只占 offset 0 到 4，而 `position` 要求 16-byte 对齐，中间被塞入 12 bytes 填充；把 `position` 移到前面、`life` 放最后，总大小立刻从 32 降到 16。第二类是**多个 `vec3` 造成尾端填充**，例如 `position`、`color` 两个 `vec3` 各自对齐 16，若再零散放了纯量，最后往往补到 16 的倍数而留下 12 bytes 空隙。

| 常见陷阱 | 问题写法 | 影响 | 修正方式 |
| --- | --- | --- | --- |
| 纯量在向量之前 | `f32 a; vec3<f32> b;` | 插入 12 bytes 填充 | 依对齐由大到小排序 |
| `vec3` 尾端未补齐 | 最后字段为 `vec3<f32>` | 结构尾端留 4–12 bytes | 补一个纯量或改 `vec4` |
| uniform 中用纯量数组 | `array<f32, N>` | stride 16，四倍浪费 | 打包为 `array<vec4<f32>, N/4>` |
| 结构大小非 16 倍数 | 数组元素 stride 被垫高 | 每个元素多占空间 | 补齐或改 `vec4` 打包 |
| 误用 runtime-sized array | 放进 uniform 或 struct 中间 | 验证失败 | 移到 storage 且置于 struct 最后 |

WGSL 提供 `sizeOf<T>()`、`alignOf<T>()` 与 `offsetOf<S, "m">()` 三个编译期内建函数，可以直接在着色器里验证布局，不必靠心算。另一个常见需求是**长度不固定的数组**：WGSL 允许 runtime-sized array 作为 storage 结构的最后一个成员，并用 `arrayLength(&s.items)` 取得元素个数，但 uniform 不支持此写法。

```wgsl
struct BadParticle {
  life: f32,           // offset 0, 12 bytes of padding follow
  position: vec3<f32>, // offset 16
  speed: f32,          // offset 28
  color: vec3<f32>,    // offset 32, 12 bytes of tail padding
};

struct PackedParticle {
  position_life: vec4<f32>,
  color_speed: vec4<f32>,
};

const BAD_SIZE = sizeOf<BadParticle>();                    // 48
const PACKED_SIZE = sizeOf<PackedParticle>();              // 32
const BAD_POS_OFFSET = offsetOf<BadParticle, "position">(); // 16
```

:::tip[💡 小技巧]
写完结构后，用 `sizeOf<T>()`、`alignOf<T>()` 与 `offsetOf<S, "m">()` 在编译期核对偏移，再与 JS 端 `Float32Array` 的索引逐一对照；两边不一致时，八成是漏算了 `vec3<f32>` 的 16-byte 对齐。把纯量塞进 `vec4` 的第四个分量，通常能一次消除多数填充。
:::

:::warning[⚠️ 常见错误]
不要照着「字段宣告顺序」在 JS 端紧密依序塞值。结构体成员会被编译器自动对齐，若 JS 以紧密排列写入，着色器读到的会是错位的资料；其中 `array<vec3<f32>>` 在 WGSL 里 stride 为 16 而非 12，是最容易踩的坑。此外，runtime-sized array 不能出现在 uniform，也不能放在结构中间。
:::

:::example[📝 例题 1：结构体数组的总内存]
**题目**：storage 中宣告 `array<BadParticle, 1000>`，其中 `BadParticle` 如上方程式码所示，需要配置多少 bytes？改为 `PackedParticle` 后又需多少？

**步骤**：

1. `BadParticle`：`life@0`、`position@16`、`speed@28`、`color@32`，对齐 16，大小 `roundUp(16, 44) = 48`，stride 亦为 48。
2. 1000 × 48 = 48000 bytes。
3. `PackedParticle`：两个 `vec4<f32>`，对齐 16、大小 32、stride 32，1000 × 32 = 32000 bytes。

**解答**：48000 bytes 对 32000 bytes，节省 16000 bytes（约 33%）。若规模扩大到百万粒子，节省量可达 16 MB，同时也降低了将近一半的显存带宽压力。
:::

:::example[📝 例题 2：正确宣告 runtime-sized array]
**题目**：希望从 storage buffer 读取数量不固定的 `Particle` 清单，WGSL 该如何宣告，JS 端又该如何配置开头字段？

**步骤**：

1. runtime-sized array 必须包在 struct 中并作为最后一个字段。
2. 定义 `struct SceneData { count: u32, _pad: vec3<u32>, items: array<Particle> };`，让 `items` 从 offset 16 开始，符合 `Particle` 的 16-byte 对齐。
3. 宣告 `@group(0) @binding(0) var<storage, read> scene: SceneData;`，着色器以 `arrayLength(&scene.items)` 取得实际个数。

**解答**：`count` 放在 offset 0，接着补 12 bytes（可用 `vec3<u32>` 或三个 `u32` 占位），`items` 从 offset 16 起排。JS 配置时先写入 4 bytes 的 `count` 与 12 bytes 填充，再紧接着写入 `count` 个 32 bytes 的粒子数据；缓冲区总大小至少为 `16 + count * 32`。
:::

:::quiz[🧠 小测 6-3]
**1. WGSL 中 `array<T, N>` 的元素 stride 公式为何？**
- [x] `roundUp(AlignOf(T), SizeOf(T))`
- [ ] `SizeOf(T)`
- [ ] `roundUp(16, SizeOf(T))`

> 解析：数组元素 stride 是将 `SizeOf(T)` 向上对齐到 `AlignOf(T)`；16-byte 的额外补齐只发生在 uniform 地址空间的要求，并非所有数组皆然。

**2. 下列哪种写法在 uniform buffer 中最浪费空间？**
- [x] `array<f32, 100>`
- [ ] `array<vec4<f32>, 25>`
- [ ] `mat4x4<f32>`

> 解析：`array<f32, 100>` 在 uniform 中 stride 为 16，共 1600 bytes；改打包成 `array<vec4<f32>, 25>` 只需 400 bytes。

**3. runtime-sized array 在 WGSL 中必须满足什么条件？**
- [x] 只能位于 storage 地址空间，且是 struct 的最后一个成员
- [ ] 可以放在 uniform 中任意位置
- [ ] 可以直接作为函数参数传递

> 解析：因为长度由缓冲区大小决定，WGSL 只允许它作为 storage 结构的最后字段，并以 `arrayLength()` 查询长度。
:::

## 6-4 数据上传策略与 double buffering

CPU 与 GPU 是非同步运作的：CPU 送出命令后不必等待 GPU 画完，便继续准备下一帧。这正是吞吐量高的原因，却也带来一个经典问题——**当 CPU 忙着更新 uniform 数据时，GPU 可能还在读上一帧的同一块缓冲区**。若只有一份缓冲区，覆写就会造成画面抖动或前后帧数据混杂。

| 上传策略 | 适用情境 | 成本与特性 | 对齐／限制 |
| --- | --- | --- | --- |
| `mappedAtCreation` | 建立时一次初始化 | 无额外复制，最简洁 | 使用后须 `unmap()` |
| `queue.writeBuffer` | 每帧小量 uniform／顶点更新 | 由队列排序，无须映射 | `offset` 与 `size` 须为 4 的倍数 |
| staging buffer + `copyBufferToBuffer` | 大量上传或 GPU→CPU 回读 | 需 `mapAsync` 与额外复制 | `MAP_WRITE` 配 `COPY_SRC`；`MAP_READ` 配 `COPY_DST` |
| 多缓冲（double／triple） | 每帧更新且多帧在飞行 | 2–3 倍内存换取安全 | 各槽位独立 bind group 或 256 对齐动态偏移 |

**Double buffering（双缓冲）** 的概念是准备两份（或三份）size 相同的 uniform 缓冲区与对应的 bind group，用 `frame % FRAME_SLOTS` 轮替。CPU 永远写入目前这一帧的槽位，而 GPU 读的是已提交给它的另一个槽位，两者互不干扰。若浏览器允许 2–3 帧同时在飞行（对应 `maxFramesInFlight` 的常见做法），**triple buffering（三缓冲）** 会比双缓冲更稳，代价通常只是多几百字节。

若不想维护多个 bind group，也可改用**单一缓冲区＋动态偏移**：配置 `FRAME_SLOTS × 256` bytes 的空间，在 `GPUBindGroupLayout` 设定 `hasDynamicOffset: true`，提交时以 `pass.setBindGroup(0, bindGroup, [slot * 256])` 指定槽位。偏移必须是 `minUniformBufferOffsetAlignment`（预设 256）的倍数，且同时活跃的动态 uniform 绑定数受 `maxDynamicUniformBuffersPerPipelineLayout`（预设 8）限制。

需要从 GPU 回读结果时（例如计算着色器的输出），流程是：建立 `MAP_READ | COPY_DST` 的暂存缓冲区，提交 `copyBufferToBuffer` 把结果复制过去，`await buffer.mapAsync(GPUMapMode.READ)` 后以 `getMappedRange()` 读取，最后 `unmap()` 并视情况 `destroy()`。切记映射是非同步的，未完成前不可取得范围。

```js
const FRAME_SLOTS = 3;
const SLOT_SIZE = 256;
const frameUniforms = [];
const frameBindGroups = [];

for (let i = 0; i < FRAME_SLOTS; i++) {
  const buffer = device.createBuffer({
    size: SLOT_SIZE,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  frameUniforms.push(buffer);
  frameBindGroups.push(device.createBindGroup({
    layout: bindGroupLayout,
    entries: [{ binding: 0, resource: { buffer } }],
  }));
}

let frame = 0;
function renderFrame(viewProj, cameraPos) {
  const slot = frame % FRAME_SLOTS;
  const data = new Float32Array(SLOT_SIZE / 4);
  data.set(viewProj, 0);
  data.set(cameraPos, 16);
  device.queue.writeBuffer(frameUniforms[slot], 0, data);

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass(renderPassDescriptor);
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, frameBindGroups[slot]);
  pass.draw(vertexCount);
  pass.end();
  device.queue.submit([encoder.finish()]);
  frame++;
}
```

:::tip[💡 小技巧]
三缓冲通常比双缓冲更值得：浏览器可能同时让 2–3 帧在飞行，三份槽位能避免 CPU 追上 GPU 而覆写到仍在读取的数据，代价不过是多 256 bytes。把每个槽位的 bind group 预先建立好，渲染循环里就只剩数组索引，几乎没有额外开销。
:::

:::warning[⚠️ 常见错误]
不要在缓冲区仍被映射时提交使用它的命令，也不要对已映射的缓冲区调用 `writeBuffer`；`mapAsync` 未完成就调用 `getMappedRange()` 会抛出异常。另外，动态偏移若不是 256 的倍数，会在 `setBindGroup()` 时直接验证失败；`writeBuffer` 的 `offset` 与 `size` 则必须是 4 的倍数。
:::

:::example[📝 例题 1：多帧 uniform 的空间规划]
**题目**：一个 `Uniforms` 结构大小为 80 bytes（已对齐到 16），希望支持最多 3 帧在飞行。请分别计算「多缓冲」与「单一缓冲＋动态偏移」所需的总空间。

**步骤**：

1. 多缓冲：每个 buffer 至少 80 bytes，实务上补到 256 bytes 方便对齐；3 × 256 = 768 bytes。
2. 动态偏移：槽距必须为 `minUniformBufferOffsetAlignment = 256`；3 × 256 = 768 bytes。
3. 两者总量相同，但动态偏移只需一个 bind group，多缓冲需三个 bind group。

**解答**：皆为 768 bytes。若结构改为 300 bytes，多缓冲每槽补到 304（或 512），共 912（或 1536）bytes；动态偏移则须把槽距补到下一个 256 倍数 512，共 1536 bytes。可见结构大小接近 256 倍数时，多缓冲反而更省空间。
:::

:::example[📝 例题 2：排查单一缓冲区的画面抖动]
**题目**：开发者只用一个 uniform buffer，每帧先 `writeBuffer` 再 `submit`，画面却偶尔抖动。可能原因为何？该如何修正？

**步骤**：

1. 检查是否有非同步更新或提交顺序与写入交错，使 GPU 仍在读上一帧时被覆写。
2. 检查是否曾映射该缓冲区却忘了 `unmap()`，或对已映射的缓冲区调用 `writeBuffer`。
3. 根本解法是让每帧使用的缓冲区彼此独立：多缓冲轮替，或单一缓冲区搭配 256 对齐的动态偏移。

**解答**：虽然 `queue.writeBuffer` 与队列提交有顺序保证，但多帧在飞行时单一槽位仍容易与其他非同步写入或调度冲突。改为三缓冲并让 bind group 与槽位一一对应后，CPU 与 GPU 不再争用同一块内存，抖动便会消失。
:::

:::quiz[🧠 小测 6-4]
**1. `device.queue.writeBuffer()` 的 `offset` 与 `size` 必须满足什么对齐？**
- [x] 4 的倍数
- [ ] 16 的倍数
- [ ] 256 的倍数

> 解析：`writeBuffer` 要求 `offset` 与 `size` 皆为 4 的倍数；256 是动态偏移或 bind group 对齐的要求，两者不同。

**2. 从 GPU 回读数据到 CPU 的正确流程是什么？**
- [x] 建立 `MAP_READ | COPY_DST` 缓冲区 → `copyBufferToBuffer` → `await mapAsync(GPUMapMode.READ)` → `getMappedRange()` → `unmap()`
- [ ] 建立后直接 `getMappedRange()` 读取
- [ ] 先 `writeBuffer` 再 `mapAsync()`

> 解析：`MAP_READ` 缓冲区只能作为复制目的地，须先把 GPU 数据复制进去并等待映射完成，才能读取。

**3. 使用 `hasDynamicOffset: true` 的 uniform bind group，`setBindGroup` 传入的动态偏移必须是？**
- [x] `minUniformBufferOffsetAlignment`（预设 256）的倍数
- [ ] 任意字节皆可
- [ ] `sizeOf<Uniforms>()` 的倍数

> 解析：动态偏移受硬件对齐限制，必须是 `minUniformBufferOffsetAlignment` 的倍数（预设 256），与结构本身大小无关。
:::

:::try[🧪 试试看]
动手做一个小型对齐实验：在 WGSL 中宣告两个结构，一个把 `f32` 放在 `vec3<f32>` 前面、另一个依对齐由大到小排序，并用 `sizeOf<T>()` 与 `offsetOf<S, "m">()` 比较两者大小。接着在 JS 端用 `Float32Array` 各配置一组 1000 笔数据，透过 `queue.writeBuffer` 上传到 storage buffer，观察若照宣告顺序紧密写入会读到什么样的错位数值。
:::

:::challenge[🔥 挑战题]
设计一个支持 10000 个粒子的实时系统：粒子的 `position`、`velocity` 与 `color` 以 vec4 打包，每帧由计算着色器更新，渲染着色器再只读取用；同时每帧更新一份约 96 bytes 的相机 uniform。请规划所有缓冲区的 `usage`、bind group layout 的绑定类型、uniform 的多帧轮替策略，并写出 WGSL 结构与 JS 端对应的字节配置，确保没有任何填充浪费或帧间数据竞争。
:::

:::key[🔑 名词卡]
**GPUBuffer**：GPU 可见的线性内存，建立后大小与 `usage` 不可变更。**映射（mapping）**：透过 `mapAsync`／`getMappedRange`／`unmap` 让 CPU 直接读写缓冲区。**staging buffer**：专门用来上传或回读的暂存缓冲区，配 `MAP_WRITE | COPY_SRC` 或 `MAP_READ | COPY_DST`。**对齐（alignment）**：数据起始位置必须落在特定字节倍数上的限制。**stride**：数组中相邻元素的字节间距。**填充（padding）**：为满足对齐而插入的未使用字节。**std140／std430**：OpenGL 的两种打包规则，可作为理解 WGSL 布局的参考，但 WGSL 有独立规范。**runtime-sized array**：长度由缓冲区大小决定、只能作为 storage 结构最后成员的数组。**double／triple buffering**：以多份轮替缓冲区避免 CPU 覆写 GPU 正在读取的数据。**动态偏移**：在 `setBindGroup` 时以 256-byte 对齐指定 uniform 槽位。
:::

:::exam[🏆 大测：第 6 章]
**1. 下列哪一个 `usage` 组合是 WebGPU 允许的？**
- [x] `MAP_READ | COPY_DST`
- [ ] `MAP_READ | VERTEX`
- [ ] `MAP_WRITE | UNIFORM`

> 解析：`MAP_READ` 只能配 `COPY_DST`，`MAP_WRITE` 只能配 `COPY_SRC`，且都不能与 `VERTEX`、`UNIFORM` 等并用。

**2. `GPUBuffer` 建立之后，可以修改它的大小吗？**
- [x] 不可以，必须销毁后重新建立
- [ ] 可以，调用 `resize()`
- [ ] 可以，用 `writeBuffer` 扩充

> 解析：`size` 与 `usage` 在建立时即固定；需要不同大小时须 `destroy()` 旧缓冲区并建立新的。

**3. WGSL 中 `vec3<f32>` 的 `SizeOf` 是多少？**
- [x] 12
- [ ] 16
- [ ] 8

> 解析：`vec3<f32>` 占 12 bytes，但 `AlignOf` 为 16，因此常伴随填充。

**4. `mat4x4<f32>` 的大小与对齐分别是？**
- [x] 大小 64、对齐 16
- [ ] 大小 48、对齐 16
- [ ] 大小 64、对齐 4

> 解析：`mat4x4<f32>` 由 4 个 `vec4<f32>` 列组成，对齐 16、总大小 64 bytes。

**5. WGSL uniform 中 `array<f32, 4>` 占用多少 bytes？**
- [x] 64
- [ ] 16
- [ ] 48

> 解析：uniform 要求 stride 为 16，`4 × 16 = 64` bytes；若在 storage 则仅 16 bytes。

**6. `struct { a: f32, b: vec3<f32> }` 在 storage 中的对齐与大小为何？**
- [x] 对齐 16、大小 32
- [ ] 对齐 16、大小 16
- [ ] 对齐 4、大小 16

> 解析：`a@0`，`b` 对齐 16 故在 offset 16、到 28，结构对齐 16、大小补到 32；交换字段顺序可降为 16。

**7. 下列哪项最能有效减少结构体数组的填充浪费？**
- [x] 依对齐由大到小排序字段，并把纯量打包进 `vec4`
- [ ] 把所有 `f32` 改成 `i32`
- [ ] 增加数组元素数量

> 解析：排序与 `vec4` 打包能消除中间与尾端填充；改类型或增加数量都不改变对齐规则。

**8. runtime-sized array 只能出现在哪里？**
- [x] storage 地址空间，且作为 struct 的最后一个成员
- [ ] uniform 地址空间的任意位置
- [ ] 作为函数参数直接传递

> 解析：长度由缓冲区大小决定，故仅限 storage 结构的最后字段，并以 `arrayLength()` 取得个数。

**9. 使用 double／triple buffering 的主要目的是什么？**
- [x] 避免 CPU 覆写 GPU 仍在读取的 uniform 数据
- [ ] 减少代码行数
- [ ] 提高单一缓冲区的对齐倍数

> 解析：多份槽位轮替让 CPU 与 GPU 各用不同内存，消除非同步执行造成的数据竞争。

**10. `setBindGroup` 使用动态偏移时，偏移值必须满足何种对齐？**
- [x] `minUniformBufferOffsetAlignment`（预设 256）的倍数
- [ ] 4 的倍数
- [ ] 没有任何限制

> 解析：动态偏移受硬件对齐约束，必须是 `minUniformBufferOffsetAlignment` 的倍数（预设 256），与 `writeBuffer` 的 4-byte 要求不同。
:::
