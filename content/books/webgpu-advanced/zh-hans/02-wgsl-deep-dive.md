---
title: 'WGSL 语言深潜'
order: 2
level: 3
minutes: 20
summary: '深入 WGSL 的型别系统、函式与控制流程、uniform／storage／workgroup 地址空间，以及常见语法陷阱与除错方法，建立撰写正确着色器的语言基础。'
---

:::note[📌 本章重点]
本章从语言层面拆解 WGSL：先建立纯量、向量、矩阵与阵列的型别地图，再掌握函式、控制流程与内建函式的写法，接著厘清 uniform、storage、workgroup 三种地址空间的读写权限与对齐规则，最后整理最常踩的语法陷阱与编译器除错流程。读完本章，你应该能独立写出通过验证的 WGSL 着色器，并读懂编译器给出的错误讯息。
:::

## 2-1 型别系统：纯量、向量、矩阵与阵列

WGSL（WebGPU Shading Language）是一门**静态强型别**语言。它不像 GLSL 那样提供 `int`、`float`、`vec3`、`mat4` 这类省略元素型别的简写，也不允许在不同数值型别之间自动转换。这种「啰嗦」是刻意的：GPU 的暂存器宽度、记忆体对齐与指令选择都直接取决于型别，Compile 时期就把型别定死，才能让驱动与浏览器产生可预测且有效率的机器码。

先看纯量。核心纯量型别只有 `bool`、`i32`、`u32`、`f32` 四种；若要使用半精度浮点 `f16`，必须在建立装置时启用 `shader-f16` 功能。`bool` 只能用于着色器内部的逻辑判断，不能出现在 uniform 或 storage 缓冲区的结构中（这类可供 CPU 与 GPU 共享的型别称作 *host-shareable*）。字面值方面，`42` 是抽象整数、`42u` 明确是 `u32`、`1.0` 是抽象浮点；若未指定型别，`let x = 42;` 会具体化为 `i32`，需要无号索引时请主动写 `42u`。

向量写作 `vec2<T>`、`vec3<T>`、`vec4<T>`，其中 `T` 必须是纯量。存取组件有两套等价命名：位置用 `.x/.y/.z/.w`，颜色用 `.r/.g/.b/.a`，但同一个 swizzle 不能混用两套命名（例如 `v.xg` 不合法）。Swizzle 不仅可读，还能重排与扩张，例如 `v.zx` 得到 `vec2<f32>`，`vec4<f32>(v.xyz, 1.0)` 补上 alpha。

矩阵写作 `matCxR<T>`，**C 是栏数、R 是列数**，且以**栏为主（column-major）**存放。因此 `m[col][row]` 的第一个索引是栏，建构 `mat4x4<f32>(c0, c1, c2, c3)` 时传入的四个向量也是四个栏向量，而非数学直觉上的四个列。这点与 JavaScript 端 `Float32Array` 的线性记忆体配置一致，却最常让从 GLSL 或数学矩阵转过来的开发者踩坑。

阵列分成固定长度 `array<T, N>` 与执行期长度 `array<T>` 两种。前者可用于区域变数、函式参数或结构成员；后者只能出现在 `storage` 地址空间，且必须是结构的最后一个成员（或最外层绑定型别），长度由 `arrayLength(&buf.data)` 在执行期取得。凡是放进 uniform 或 storage 的结构，每个成员都会依其对齐值（alignment）对齐，阵列元素的步距（stride）则是 `roundUp(alignOf(T), sizeOf(T))`；其中 `vec3<f32>` 的「大小 12、对齐 16」最容易造成 CPU 与 GPU 资料错位。

| 类别 | 型别写法 | 大小／对齐（bytes） | 关键限制 | 常见用途 |
| --- | --- | --- | --- | --- |
| 纯量 | `bool`、`i32`、`u32`、`f32` | `i32`/`u32`/`f32` 皆 4／4 | `bool` 不可放入 host-shareable 结构 | 旗标、索引、颜色与物理量 |
| 向量 | `vec2<T>`、`vec3<T>`、`vec4<T>` | `vec2<f32>` 8／8；`vec3<f32>` 12／16；`vec4<f32>` 16／16 | `T` 须为纯量；swizzle 不可混用两套命名 | 位置、法线、RGBA |
| 矩阵 | `matCxR<T>`（C 栏 × R 列） | `mat3x3<f32>` 48／16；`mat4x4<f32>` 64／16 | 栏优先；`T` 通常为 `f32` | 模型、视图、投影变换 |
| 固定阵列 | `array<T, N>` | stride × N | 元素步距须符合对齐规则 | 常数表、滤波权重 |
| 执行期阵列 | `array<T>` | stride × 实际元素数 | 仅限 storage，且须为结构最后成员 | 粒子、顶点与像素资料伫列 |

底下是一个把上述型别串起来的 WGSL 片段，注意所有数值转换都写得明明白白：

```wgsl
struct Uniforms {
  mvp : mat4x4<f32>,
  tint : vec4<f32>,
  count : u32,
};

@group(0) @binding(0) var<uniform> u : Uniforms;

fn type_demo() -> f32 {
  let a : i32 = -3;
  let b : u32 = 5u;
  let c : f32 = f32(a) + f32(b);
  var v : vec3<f32> = vec3<f32>(0.0, 1.0, 2.0);
  let swizzled : vec2<f32> = v.zx;
  let m : mat3x3<f32> = mat3x3<f32>(v, v, v);
  let fixed : array<f32, 4> = array<f32, 4>(1.0, 2.0, 3.0, 4.0);
  return c + dot(swizzled, vec2<f32>(fixed[0], fixed[1])) + m[0][1];
}
```

:::tip[💡 小技巧]
把固定不变的数值宣告成 `const`、把执行期才决定但不会再改的值宣告成 `let`、只有需要重新赋值的变数才用 `var`。此外，向量建构式支援扩张（`vec4<f32>(v.xyz, 1.0)`），能省下大量逐组件指派。
:::

:::warning[⚠️ 常见错误]
别把 GLSL 的 `int`、`float`、`vec3`、`mat4` 直接搬进 WGSL；向量与矩阵一定要写出元素型别，且 `i32`、`u32`、`f32` 之间不会自动相加或互换。另一个高频错误是在 uniform／storage 结构里放入 `bool`，这会直接被验证器拒绝。
:::

:::example[📝 例题 1：计算结构成员的偏移与大小]
**题目**：给定 `struct S { a : f32, b : vec3<f32>, c : u32 }`，假设它用于 host-shareable 缓冲区。请算出 `a`、`b`、`c` 各自的位元组偏移，以及整个结构的大小。

**步骤**：

1. 查对齐：`a` 为 4／4，`b` 为 12／16，`c` 为 4／4；结构对齐取最大值 16。
2. `a` 从偏移 0 开始，占用 0–3，下一个可用位置是 4。
3. `b` 需要 16 的倍数，因此跳过 4–15 的填充，从偏移 16 开始，占用 16–27。
4. `c` 需要 4 的倍数，紧接在偏移 28，占用 28–31。
5. 结构大小向上取整至最大对齐 16：roundUp(16, 32) = 32。

**解答**：`a` 在 0、`b` 在 16、`c` 在 28，结构共 **32 bytes**，其中 4–15 是 12 bytes 的隐式填充。这也说明为什么 CPU 端不能只把三个栏位紧密排成 20 bytes 上传。
:::

:::example[📝 例题 2：修正三段型别错误的程式码]
**题目**：以下 WGSL 函式无法通过编译，请找出三处错误并写出修正版：`let i = 2; let x : f32 = i + 1.0; let v = vec3(1.0, 2.0, 3.0); return v.x + x;`

**步骤**：

1. `let i = 2;` 未标注型别，抽象整数会具体化为 `i32`，若要当作索引应写 `let i : u32 = 2u;`。
2. `i + 1.0` 把整数与浮点相加，WGSL 不允许，须先以 `f32(i)` 明确转换。
3. `vec3(...)` 少了元素型别，应写成 `vec3<f32>(...)`。

**解答**：修正为 `let i : u32 = 2u; let x : f32 = f32(i) + 1.0; let v = vec3<f32>(1.0, 2.0, 3.0); return v.x + x;`。回传值为 `1.0 + 3.0 = 4.0`，型别 `f32`。
:::

:::quiz[🧠 小测 2-1]
**1. `vec3<f32>` 在 host-shareable 结构中的大小与对齐各是多少？**
- [x] 大小 12 bytes、对齐 16 bytes
- [ ] 大小 12 bytes、对齐 12 bytes
- [ ] 大小 16 bytes、对齐 16 bytes

> 解析：`vec3<f32>` 有三个 4 bytes 组件所以大小 12，但为了满足向量对齐规则其对齐值为 16，这正是最常制造填充位元组的地方。

**2. 对 `mat4x4<f32> m` 而言，`m[2][1]` 指的是什么？**
- [x] 第 2 栏、第 1 列的元素
- [ ] 第 2 列、第 1 栏的元素
- [ ] 第 2 个列向量的第 1 个组件

> 解析：WGSL 矩阵以栏为主，`m[c][r]` 的第一个索引是栏、第二个是列；从 `mat4x4<f32>` 的建构参数顺序也能印证这一点。

**3. 下列哪个向量宣告是合法的 WGSL？**
- [x] `vec4<f32>(1.0, 2.0, 3.0, 4.0)`
- [ ] `vec4(1.0, 2.0, 3.0, 4.0)`
- [ ] `float4(1.0, 2.0, 3.0, 4.0)`

> 解析：WGSL 的向量型别必须明确带有尖括号内的元素型别，`vec4` 与 GLSL 的 `float4` 都不是合法写法。
:::

## 2-2 函式、控制流程与内建函式

WGSL 的函式以 `fn 名称(参数: 型别) -> 回传型别 { ... }` 宣告，无回传值时可省略箭头与型别，但实务上仍建议让进入点（`@vertex`、`@fragment`、`@compute`）标明回传型别。有两条语言限制必须牢记：**不支援函式重载**，也**不支援递回**。禁止递回是为了保证每个着色器呼叫都在有限的指令数内结束，避免单一 invocation 无限期占用 GPU 执行单元。

变数有三种宣告方式：`const` 是编译期常数，必须初始化且型别可推导；`let` 是执行期不可变值，一旦赋值就不能再改；`var` 才是可读写的变数，可指定地址空间，预设为函式区域的 `function`。初学者常把 `let` 当成「可以重设的区域变数」，在回圈里写 `let sum = 0.0;` 再 `sum = sum + x;`，会立刻得到赋值错误——累加器一定要用 `var`。

控制流程包含 `if / else if / else`、`for`、`while`、`loop`、`switch`，以及 `break`、`continue`、`return` 与片元着色器专用的 `discard`。其中 `switch` 有两个与 C 系列语言不同的细节：选择器必须是 `i32` 或 `u32`，且**一定要有 `default` 分支**；不同 case 之间不会自动 fallthrough，想让多个值共用一段程式码，要写成 `case 1u, 2u: { ... }`。`loop` 则提供 `continuing { ... }` 区块，适合需要「先执行、末尾统一更新」的回圈，并可用 `break if (cond);` 提前离开。

内建函式是 WGSL 生产力的核心，涵盖向量几何、插值、取整、三角、纹理采样与同步。使用时要留意定义域：例如 `normalize(vec3<f32>(0.0))` 与 `pow` 的底数为负都会产生未定义结果，无法靠编译器拦截。更重要的是**均匀性（uniformity）规则**：`textureSample`、`dpdx`、`dpdy`、`fwidth` 等需要隐式导数的函式，必须在「均匀控制流程」中呼叫，也就是分支条件不能因每个片元或 invocation 不同而异；否则请改用需要明确 LOD 的 `textureSampleLevel`，或把采样移到分支之外。

| 类别 | 代表内建函式 | 适用型别 | 注意事项 |
| --- | --- | --- | --- |
| 向量几何 | `dot`、`cross`、`normalize`、`length`、`distance`、`reflect` | `vecN<f32>` | 零向量正规化结果未定义 |
| 算术与插值 | `clamp`、`mix`、`smoothstep`、`step`、`pow`、`exp`、`log` | 纯量或向量 | `pow` 负底数未定义 |
| 取整与分解 | `floor`、`ceil`、`fract`、`trunc`、`round`、`abs`、`sign` | 纯量或向量 | `fract(x) = x - floor(x)` |
| 三角函式 | `sin`、`cos`、`tan`、`atan2`、`radians` | `f32` 或向量 | 角度以弧度为单位 |
| 纹理与查询 | `textureSample`、`textureLoad`、`textureSampleLevel`、`arrayLength` | 纹理或 storage 缓冲 | `textureSample` 须在均匀控制流程中 |
| 同步与原子 | `workgroupBarrier`、`atomicAdd`、`storageBarrier` | workgroup／storage | 仅适用于特定地址空间与着色器阶段 |

下面的 `shade` 函式结合了回圈、向量内建函式与 `switch`，计算一个简化的多阶段的漫反射能量：

```wgsl
fn shade(n : vec3<f32>, l : vec3<f32>, kind : u32) -> vec3<f32> {
  let ndl = max(dot(normalize(n), normalize(l)), 0.0);
  var energy : f32 = 0.0;
  for (var i : u32 = 0u; i < 4u; i = i + 1u) {
    energy = energy + pow(ndl, f32(i + 1u)) * 0.25;
  }
  var rgb : vec3<f32>;
  switch (kind) {
    case 0u: { rgb = vec3<f32>(energy); }
    case 1u, 2u: { rgb = vec3<f32>(ndl, energy, 0.0); }
    default: { rgb = vec3<f32>(0.0); }
  }
  return clamp(rgb, vec3<f32>(0.0), vec3<f32>(1.0));
}
```

:::tip[💡 小技巧]
`switch` 一定要补上 `default`，即使你认为所有情况都列举完毕；把共用逻辑的多个 case 写在同一行 `case 1u, 2u: { ... }`，可同时满足可读性与不 fallthrough 的规则。需要提前结束则用 `break` 或 `return`，不必像 C 写 `break;` 防止落入下一个 case。
:::

:::warning[⚠️ 常见错误]
除了不能递回、不能重载之外，最隐蔽的错误是把 `textureSample` 放进依片元资料决定的 `if` 里。即便 `uv` 看起来很单纯，只要分支结果因片元而异，均匀性分析就会判失败；请改用 `textureSampleLevel` 并给定明确的 mip 层级，或先取样再分支。
:::

:::example[📝 例题 1：逐步求出 shade 的回传值]
**题目**：承上方程式码，令 `n = vec3<f32>(0.0, 0.6, 0.8)`、`l = vec3<f32>(0.0, 1.0, 0.0)`、`kind = 1u`，求 `shade` 的回传向量。

**步骤**：

1. `n` 的长度为 sqrt(0.36 + 0.64) = 1.0，`l` 已是单位向量，故 `dot(n, l) = 0.6`，`ndl = max(0.6, 0.0) = 0.6`。
2. 回圈累加四项 `pow(0.6, i + 1) × 0.25`：`0.6 + 0.36 + 0.216 + 0.1296 = 1.3056`，乘以 0.25 得 `energy = 0.3264`。
3. `kind = 1u` 落入 `case 1u, 2u`，因此 `rgb = vec3<f32>(0.6, 0.3264, 0.0)`。
4. 三个分量都在 `[0, 1]` 内，`clamp` 不改变结果。

**解答**：回传 `vec3<f32>(0.6, 0.3264, 0.0)`。这题也示范了 `for` 回圈中以 `u32` 计数、并用 `f32(i + 1u)` 明确转型的惯用写法。
:::

:::example[📝 例题 2：修好非均匀控制流程中的取样]
**题目**：某片元着色器写成 `if (uv.x > 0.5) { c = textureSample(tex, samp, uv); }`，编译器回报必须位于 uniform control flow。请解释原因并给出两种修正。

**步骤**：

1. `uv` 由 `@location(0)` 传入，每个片元的值不同，因此 `uv.x > 0.5` 是非均匀条件。
2. `textureSample` 需要由相邻片元推导 LOD（隐式导数）；分支不一致时，GPU 无法保证相邻 invocation 都参与导数计算。
3. 修正一：把 `textureSample` 移到 `if` 之前，先取样再决定要不要使用。
4. 修正二：改用 `textureSampleLevel(tex, samp, uv, 0.0)`，由程式码明确指定 mip 层级，就不再需要隐式导数。

**解答**：`let sampled = textureSample(tex, samp, uv); if (uv.x > 0.5) { c = sampled; }`，或 `c = textureSampleLevel(tex, samp, uv, 0.0);`。两者皆可通过均匀性检查，差别在于前者仍享有自动 mip 选择，后者需自行决定 LOD。
:::

:::quiz[🧠 小测 2-2]
**1. WGSL 对函式递回的规定为何？**
- [x] 完全禁止递回，以保证着色器执行有界
- [ ] 允许递回，但最大深度为 16
- [ ] 只允许尾递回

> 解析：WGSL 明确禁止任何形式的递回（含相互递回），这也是它与一般 CPU 语言最明显的差异之一。

**2. 关于 WGSL 的 `switch` 叙述，下列何者正确？**
- [x] 必须有 `default` 分支，且不同 case 之间不会自动 fallthrough
- [ ] `default` 分支可以省略
- [ ] case 结束后会自动落入下一个 case

> 解析：`default` 是强制要求，以确保所有输入都有明确去向；WGSL 也移除了 C 风格的 fallthrough，_shared_ 逻辑须 written 于同一个 case 标签列。

**3. 在 `if (frag_value > 0.5)` 内呼叫 `textureSample` 为何会编译失败？**
- [x] 该呼叫不在均匀控制流程中，无法计算隐式导数
- [ ] `textureSample` 只能在顶点着色器中使用
- [ ] 必须先把 `uv` 转成 `i32`

> 解析：分支条件随片元而异时，隐式 LOD 导数无法定义；解法是把取样移出分支，或改用 `textureSampleLevel`。
:::

## 2-3 储存类别与地址空间：uniform、storage、workgroup

GLSL 用 `uniform`、`in`、`out` 等储存修饰词描述变数来源，WGSL 则改用更精确的**地址空间（address space）**与**存取模式（access mode）**两个维度，语法为 `var<地址空间, 存取模式> 名称 : 型别;`。存取模式有 `read`、`write`、`read_write` 三种；`uniform` 地址空间隐含唯读，因此可不写第二个参数。理解这个分层，是写对 bind group 与缓冲区Flags的前提。

| 地址空间 | 宣告方式 | 可见范围 | 存取模式 | 典型用途与限制 |
| --- | --- | --- | --- | --- |
| `function` | `var x : f32` | 单一 invocation | `read_write` | 区域暂存，最常见 |
| `private` | `var<private> x : f32` | 单一 invocation，模组层级 | `read_write` | 跨函式保留的私有状态 |
| `uniform` | `var<uniform> u : Params` | 所有 invocation | 唯读 | CPU 写、GPU 读；阵列元素 stride 须为 16 的倍数；常见上限 64 KiB |
| `storage` | `var<storage, read_write> buf : array<f32>` | 所有 invocation | `read` 或 `read_write` | 大量资料；支援执行期长度阵列，容量远大于 uniform |
| `workgroup` | `var<workgroup> tile : array<f32, 64>` | 同一 workgroup 内的 invocation | `read_write` | 仅计算着色器；须以 `workgroupBarrier()` 同步；常见上限 16 KiB |

`uniform` 适合放「所有 invocation 共享、体积小、由 CPU 更新」的参数，例如 MVP 矩阵、灯光系数与时间。由于硬体常以 16 bytes 为一步读取，WGSL 对 uniform 地址空间加了额外限制：阵列元素的步距必须是 16 的倍数。因此 `array<f32, 4>` 在 uniform 中不合法，要改写成 `array<vec4<f32>, 4>`，或把资料移到 `storage`。

`storage` 则是为大量资料而生：粒子阵列、影像像素、计算结果都放这里，可宣告 `read` 或 `read_write`，而且允许以执行期长度阵列 `array<T>` 作为结构最后一个成员，再用 `arrayLength(&buf.data)` 取得 element 数。它的对齐限制比 uniform 宽松，但从 JavaScript 端仍要保持与 WGSL 一致的位元组配置。

`workgroup` 是计算着色器特有的共享记忆体，生命周期与单一 workgroup 绑定，速度远快于全域 storage。典型用法是把一块输入资料先载入 `var<workgroup>` 的 tile，呼叫 `workgroupBarrier()` 让同组所有 invocation 都写完，再从 tile 读取做卷积或归约。**屏障必须位于所有 invocation 都会执行的均匀控制流程中**，否则有人未抵达屏障就会造成死锁或未定义行为。

纹理与采样器透过 `var t : texture_2d<f32>` 宣告，归属于隐式的 `handle` 地址空间，不需（也不能）手动标注。所有需要从外部绑定的变数都搭配 `@group(g) @binding(b)`，并与 JavaScript 的 bind group layout 一一对应。

```wgsl
struct Params {
  n : u32,
  scale : f32,
  pad : vec2<u32>,
};

@group(0) @binding(0) var<uniform> params : Params;
@group(0) @binding(1) var<storage, read> src : array<f32>;
@group(0) @binding(2) var<storage, read_write> dst : array<f32>;
var<workgroup> tile : array<f32, 64>;

@compute @workgroup_size(64)
fn main(@builtin(local_invocation_id) lid : vec3<u32>) {
  let i = lid.x;
  tile[i] = src[i] * params.scale;
  workgroupBarrier();
  dst[i] = tile[63u - i];
}
```

:::tip[💡 小技巧]
选地址空间可以问三个问题：资料要不要被 CPU 更新（uniform）？资料量大不大、需不需要写回（storage）？是不是在同一个 workgroup 内被反复读取（workgroup）？把热资料放进 workgroup tile，往往能显著降低全域频宽压力。
:::

:::warning[⚠️ 常见错误]
第一个高频错误是在 `if (lid.x == 0u)` 之类的非均匀分支里呼叫 `workgroupBarrier()`：并非所有 invocation 都会抵达屏障，结果未定义。第二个是把 `array<f32, 4>` 放进 `var<uniform>`，会因 stride 非 16 的倍数而被验证器拒绝；请改用 `array<vec4<f32>, 4>` 或搬到 `storage`。
:::

:::example[📝 例题 1：为三种资料选择地址空间]
**题目**：一个计算管线需要存放 (A) 相机与缩放参数、(B) 一万个粒子的位置、(C) 卷积时同组共享的 8×8 图块。请分别选出合适的地址空间并说明理由。

**步骤**：

1. (A) 体积小、由 CPU 更新、所有 invocation 唯读 → `uniform`。
2. (B) 资料量大且计算后必须写回 → `var<storage, read_write>`。
3. (C) 只在单一 workgroup 内共享，且需要同步 → `var<workgroup>`，并在载入后呼叫 `workgroupBarrier()`。

**解答**：A 用 `var<uniform>`、B 用 `var<storage, read_write>`、C 用 `var<workgroup>`。三者对 binding 与大小的限制也不同：A 受 64 KiB 与 16-byte stride 约束，B 可达数十 MB 并支援执行期阵列，C 受 workgroup 储存上限（常见 16 KiB）与屏障均匀性约束。
:::

:::example[📝 例题 2：修正 uniform 中的非法阵列]
**题目**：`struct U { weights : array<f32, 4>, count : u32 };` 被用作 `var<uniform> u : U;`，验证时报错。请说明原因并给出两种修正。

**步骤**：

1. uniform 地址空间要求阵列元素步距为 16 的倍数；`f32` 大小 4、对齐 4，stride = 4，不符规定。
2. 修正一：把四个浮点打包进 `vec4<f32>`，改为 `weights : array<vec4<f32>, 4>`， stride = 16。
3. 修正二：把这份资料移到 `var<storage, read>`，storage 允许 stride 为 4 的 `array<f32, 4>`。

**解答**：首选 `struct U { weights : array<vec4<f32>, 4>, count : u32 };`（别忘了 `vec4<f32>` 对齐 16，`count` 会落在偏移 64，结构大小 80 bytes）；JavaScript 端也必须以 16-byte 对齐填写 `Float32Array`。若不想改动 CPU 端封装，就改用 storage 绑定。
:::

:::quiz[🧠 小测 2-3]
**1. 哪个地址空间可供计算着色器中同一个 workgroup 的所有 invocation 共享？**
- [x] `workgroup`
- [ ] `private`
- [ ] `uniform`

> 解析：`workgroup` 的变数在单一 workgroup 内共享，需搭配 `workgroupBarrier()` 同步；`private` 为每个 invocation 私有，`uniform` 则是所有 invocation 唯读的共享参数。

**2. `var<uniform>` 变数的存取模式为何？**
- [x] 唯读，由 CPU 端写入、GPU 端读取
- [ ] `read_write`，GPU 可自由改写
- [ ] `write`，仅供写出结果

> 解析：uniform 缓冲区由 host 更新、着色器唯读，因此 WGSL 隐含 `read` 存取模式，不能对它赋值。

**3. 下列哪个阵列可合法出现在 `var<uniform>` 的结构中？**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>`（执行期长度）

> 解析：uniform 要求阵列元素 stride 为 16 的倍数，`vec4<f32>` 的 stride 为 16 符合规定；`array<f32, 4>`  stride 仅 4，而执行期长度阵列只能存在于 storage。
:::

## 2-4 常见语法陷阱与除错

从 GLSL 或 HLSL 转到 WGSL 时，大多数编译错误都来自几个固定套路。第一类是**型别简写**：`vec3`、`mat4`、`float`、`int` 都不存在。第二类是**隐式转换**：`i32` 与 `f32` 不会自动加减，`let i = 3;` 预设是 `i32`，拿去索引 `array` 时需要 `u32`。第三类是**可变性**：`let` 不可重新赋值，累加器与状态变数必须宣告为 `var`。第四类是**整数插值**：`@location` 整数 varying 若不用 `@interpolate(flat)`，会因无法平滑插值而报错。第五类是**地址空间与均匀性**，也就是前面两节反复提到的对齐、stride 与屏障规则。

除错时请建立固定流程，不要靠猜。首先呼叫 `shaderModule.getCompilationInfo()`，它回传一个 `GPUCompilationInfo`，其中的 `messages` 每项都含 `type`（`error`、`warning`、`info`）、`message`、`lineNum`（从 1 起算）、`linePos`、`offset` 与 `length`；先依行号与栏位定位，往往一眼就能看到型别或括号问题。接著用 `device.pushErrorScope('validation')` 包住管线与 bind group 的建立，再以 `popErrorScope()` 取得具体的验证错误，例如 binding 索引不符或 `minBindingSize` 小于着色器需求。若编译与验证都通过但画面不对，再怀疑资料配置：把 `vec3<f32>`改成 `vec4<f32>`、逐栏核对 CPU 端位元组偏移，或暂时输出 `@builtin(position)`／纯色来确认资料有没有进到着色器。

| 错误征象 | 常见原因 | 修正方向 |
| --- | --- | --- |
| 出现 `no matching overload` 类错误 | `i32`、`u32`、`f32` 混用 | 以 `f32(i)`、`u32(x)` 明确转型 |
| 出现 `unknown type` 与 `vec3`／`mat4` | 沿用 GLSL 省略元素型别的写法 | 改写 `vec3<f32>`、`mat4x4<f32>` |
| 出现 `uniform control flow` 提示 | 在分支内呼叫 `textureSample` 或 `workgroupBarrier` | 移出分支，或改用 `textureSampleLevel` |
| 出现 host-shareable／stride 相关错误 | uniform 中阵列元素 stride 非 16 的倍数、或放入 `bool` | 改用 `array<vec4<f32>, N>`、移除 `bool` 或搬到 storage |
| 编译成功但画面全黑、数值错乱 | WGSL 结构对齐与 JavaScript 端位元组配置不一致 | 逐栏核对偏移，必要时补齐至 16 bytes |
| 管线建立时验证失败 | `@group`／`@binding` 与 bind group layout 或缓冲区大小不符 | 对齐两端索引并检查 `minBindingSize` |

以下示范如何把编译讯息与验证错误两个入口串起来，让错误不再只是一句「Shader compilation failed」：

```js
const module = device.createShaderModule({ code: wgslSource });
const info = await module.getCompilationInfo();
for (const msg of info.messages) {
  console.error(`${msg.type} ${msg.lineNum}:${msg.linePos} - ${msg.message}`);
}

device.pushErrorScope('validation');
const pipeline = device.createComputePipeline({
  layout: 'auto',
  compute: { module, entryPoint: 'main' },
});
const err = await device.popErrorScope();
if (err) console.error('Validation failed:', err.message);
```

:::tip[💡 小技巧]
除错大型着色器时，先只留下必要的 `@compute` 或 `@vertex` 入口与最小 Statement，确认能编译后再逐段加回，并每次都印出 `getCompilationInfo()` 的 `lineNum` 与 `linePos`；搭配编辑器的行号显示，定位速度会快很多。
:::

:::warning[⚠️ 常见错误]
不要只看浏览器控制台的「Shader compilation failed」就开始猜哪一行出错，也不要忽略 `warning` 讯息——有些警告预示著对齐或未来规范不相容问题。请务必展开 `getCompilationInfo()` 的完整内容，并用 error scope 包住管线建立，才能拿到精确原因。
:::

:::example[📝 例题 1：依行号读懂型别错误]
**题目**：`getCompilationInfo()` 回传 `error 7:12 - no matching overload for '+'`，第 7 行是 `return i + 1.0;`，其中 `i : u32`、函式回传型别为 `f32`。请说明原因与修正。

**步骤**：

1. 由 `7:12` 定位到第 7 行的 `+` 运算子。
2. 左 operand `i` 是 `u32`，右 operand `1.0` 是抽象浮点，WGSL 没有整数加浮点的 overload。
3. 即使忽略加法，回传型别是 `f32`，也必须是浮点结果。
4. 以 `f32(i)` 明确转换后再相加。

**解答**：改写为 `return f32(i) + 1.0;`。行号与栏位是最有价值的线索，先定位再检查运算元型别，的比重复猜测有效得多。
:::

:::example[📝 例题 2：从结构对齐追出全黑画面]
**题目**：着色器编译与验证都通过，画面却全黑。JavaScript 端以 `[1.0, 2.0, 0.0, 0.0]`（4 个 `f32`，共 16 bytes）上传给 `struct U { a : f32, b : vec3<f32> }`，并预期 `b = (2.0, 0.0, 0.0)`。请指出问题并给出正确的位元组配置。

**步骤**：

1. `a` 在偏移 0，占 0–3；`b` 是 `vec3<f32>`，对齐 16，因此偏移必为 16 而非 4。
2. 4–15 是 12 bytes 填充，故 `b` 的三个分量落在 16–27。
3. 结构对齐 16，大小向上取整至 32 bytes，所以 16 bytes 的缓冲区根本不足，验证或读取会出错。
4. 正确的 `Float32Array` 应在索引 0 放 `a`，索引 1–3 补 0，索引 4–6 放 `b`，索引 7 补 0。

**解答**：上传 32 bytes 的 `[1.0, 0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0]`。这也呼应 2-1 的对齐计算：CPU 端缓冲区大小必须至少等于 WGSL 结构的大小，且每个栏位都落在正确偏移。
:::

:::quiz[🧠 小测 2-4]
**1. `shaderModule.getCompilationInfo()` 的讯息中不包含下列哪一项？**
- [x] 即时帧率（FPS）
- [ ] 行号 `lineNum`
- [ ] 讯息类型 `type`
- [ ] 错误说明 `message`

> 解析：`GPUCompilationMessage` 提供 `type`、`message`、`lineNum`、`linePos`、`offset`、`length` 等栏位，用于定位原始码问题，并不提供执行期的性能数据。

**2. `let x : u32 = 3; return x + 1.0;`（回传型别 `f32`）报错，最直接的修正是？**
- [x] `return f32(x) + 1.0;`
- [ ] `let x : u32 = 3.0;`
- [ ] 把 `+` 改成 `+=`

> 解析：WGSL 要求明确转型，`f32(x)` 把 `u32` 转成 `f32` 后才能与浮点相加；`3.0` 无法直接指派给 `u32`，`+=` 更不能用于 `let`。

**3. 想查出 `@binding` 索引与 CPU 端缓冲区大小不符，最有效的做法是？**
- [x] 用 `device.pushErrorScope('validation')` 包住管线与 bind group 建立，再读取 `popErrorScope()` 的错误
- [ ] 反复重新整理页面直到画面出现
- [ ] 把所有变数型别都改成 `f32`

> 解析：验证 error scope 会精确回报 binding 或 `minBindingSize` 不符的讯息；盲目重试或改型别都无法定位资源绑定问题。
:::

:::try[🧪 试试看]
在浏览器建立一个最简单的 compute shader module，先把 `vec3<f32>` 故意写成 `vec3`，呼叫 `getCompilationInfo()` 并印出每则讯息的 `lineNum`、`linePos` 与 `message`，观察编译器如何指出错误；接著修回 `vec3<f32>`，再把 `var<uniform>` 中的 `array<f32, 4>` 改成 `array<vec4<f32>, 4>` 对照前后的验证结果。
:::

:::challenge[🔥 挑战题]
实作一个 64 执行绪的计算着色器，把 `src` 阵列中每 64 个元素为一块反转写入 `dst`：先用 `var<workgroup>` 的 `tile` 载入资料，呼叫 `workgroupBarrier()` 确保整块写入完成，再以 `63u - lid.x` 读回。请一并写出对应的 uniform 缩放参数、storage 绑定与 JavaScript 的 bind group 设定，并比对 GPU 输出与 CPU 端计算结果是否一致。
:::

:::key[🔑 名词卡]
**WGSL**：WebGPU Shading Language，WebGPU 专用的着色器语言。**纯量／向量／矩阵／阵列**：WGSL 的基本复合型别，向量与矩阵皆须标明元素型别。**swizzle**：以 `.xy`、`.zxy` 等语法重排或扩张向量组件。**栏优先（column-major）**：`matCxR` 以栏为单位储存，`m[col][row]`。**地址空间（address space）**：`function`、`private`、`uniform`、`storage`、`workgroup`，决定可见范围与限制。**host-shareable**：可放在 CPU／GPU 共享缓冲区的型别，不含 `bool`。**对齐（alignment）与 stride**：决定结构成员偏移与阵列元素间距的规则。**均匀性（uniformity）**：要求特定内建函式与屏障位于所有 invocation 一致的控制流程。**getCompilationInfo**：取得着色器编译错误行号与讯息的异步 API。
:::

:::exam[🏆 大测：第 2 章]
**1. 下列何者是合法的 WGSL 向量型别宣告？**
- [x] `vec3<f32>(1.0, 2.0, 3.0)`
- [ ] `vec3(1.0, 2.0, 3.0)`
- [ ] `float3(1.0, 2.0, 3.0)`

> 解析：WGSL 向量必须写出元素型别 `vecN<T>`，不接受 GLSL 风格的 `vec3` 或 HLSL 的 `float3`。

**2. `vec3<f32>` 在 host-shareable 结构中的对齐值是多少？**
- [x] 16 bytes
- [ ] 4 bytes
- [ ] 12 bytes

> 解析：`vec3<f32>` 大小 12 bytes，但对齐为 16 bytes，因此常在其前后产生填充位元组。

**3. `mat4x4<f32>(c0, c1, c2, c3)` 的四个参数代表什么？**
- [x] 四个栏向量
- [ ] 四个列向量
- [ ] 一个四维阵列与三个纯量

> 解析：WGSL 矩阵以栏为主，`matCxR` 的建构参数依栏顺序排列，对应 `m[col][row]` 的索引方式。

**4. WGSL 对递回函式的规定为何？**
- [x] 完全禁止递回
- [ ] 允许尾递回
- [ ] 最多递回 32 层

> 解析：WGSL 禁止所有递回以确保执行有界，也没有函式重载。

**5. 关于 `switch` 的 `default` 分支，下列何者正确？**
- [x] 必须存在，涵盖未列出的情况
- [ ] 可以省略
- [ ] 只能放在所有 case 之前

> 解析：`default` 是 WGSL `switch` 的强制要求，且 case 之间不会 fallthrough。

**6. 呼叫 `textureSample` 时，控制流程必须满足什么条件？**
- [x] 必须是均匀控制流程，以供计算隐式导数
- [ ] 必须包在至少三层回圈内
- [ ] 只能出现在 `@vertex` 入口函式中

> 解析：`textureSample` 依赖隐式 LOD 导数，分支不得因片元而异；否则改用 `textureSampleLevel`。

**7. 小而共享、由 CPU 更新、所有 invocation 唯读的参数应放在哪个地址空间？**
- [x] `uniform`
- [ ] `workgroup`
- [ ] `private`

> 解析：`uniform` 正是为 host 更新、GPU 唯读的共享参数设计，并受 16-byte stride 与容量上限约束。

**8. 计算着色器中需要在同一 workgroup 内共享并以屏障同步的变数，应如何宣告？**
- [x] `var<workgroup>`
- [ ] `var<private>`
- [ ] `var<uniform>`

> 解析：`var<workgroup>` 在单一 workgroup 内共享，需搭配 `workgroupBarrier()`，且屏障须位于均匀控制流程。

**9. 下列哪个阵列可合法出现在 `var<uniform>` 的结构中？**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>`（执行期长度）

> 解析：uniform 阵列元素 stride 须为 16 的倍数；`vec4<f32>` stride 为 16，其余两者不符规定。

**10. 要取得着色器编译错误的行号与说明，应呼叫哪个 API？**
- [x] `shaderModule.getCompilationInfo()`
- [ ] `device.createBuffer()`
- [ ] `queue.submit()`

> 解析：`getCompilationInfo()` 回传含 `lineNum`、`linePos`、`type`、`message` 的编译讯息，是定位 WGSL 错误的首选入口。
:::
