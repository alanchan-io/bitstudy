---
title: 'Deep Dive into WGSL'
order: 2
level: 3
minutes: 20
summary: 'Go deep into the WGSL type system, functions and control flow, uniform/storage/workgroup address spaces, and common syntax traps with debugging workflows, building the language foundation for writing correct shaders.'
---

:::note[📌 Chapter Overview]
This chapter examines WGSL at the language level: first a map of scalars, vectors, matrices and arrays; then functions, control flow and built-in functions; then the read/write permissions and alignment rules of the `uniform`, `storage` and `workgroup` address spaces; and finally the syntax traps you are most likely to hit plus a compiler-debugging workflow. By the end you should be able to write a WGSL shader that passes validation on your own and read the compiler's error messages with confidence.
:::

## 2-1 The Type System: Scalars, Vectors, Matrices and Arrays

WGSL (WebGPU Shading Language) is a **statically, strongly typed** language. Unlike GLSL, it offers no shorthand such as `int`, `float`, `vec3` or `mat4` that omits the element type, and it never converts implicitly between numeric types. This verbosity is deliberate: register width, memory alignment and instruction selection on a GPU all depend directly on the type, so pinning types down at compile time lets the driver and browser emit predictable, efficient machine code.

Start with scalars. The core scalar types are just `bool`, `i32`, `u32` and `f32`; to use half-precision `f16` you must enable the `shader-f16` feature when creating the device. `bool` is only for logic inside a shader and cannot appear in a uniform or storage buffer struct (types shareable between CPU and GPU are called *host-shareable*). As for literals, `42` is an abstract integer, `42u` is explicitly `u32`, and `1.0` is an abstract float; without an annotation, `let x = 42;` materialises as `i32`, so write `42u` when you need an unsigned index.

Vectors are written `vec2<T>`, `vec3<T>` and `vec4<T>`, where `T` must be a scalar. Two equivalent naming schemes access components: `.x/.y/.z/.w` for positions and `.r/.g/.b/.a` for colours, but a single swizzle cannot mix the two (`v.xg` is illegal). Swizzles are not only readable — they can reorder and expand: `v.zx` yields `vec2<f32>`, and `vec4<f32>(v.xyz, 1.0)` appends alpha.

Matrices are written `matCxR<T>`, where **C is the number of columns and R the number of rows**, stored **column-major**. Thus `m[col][row]` takes the column first, and the four vectors passed to `mat4x4<f32>(c0, c1, c2, c3)` are four column vectors, not four rows as mathematical intuition might suggest. This matches the linear layout of a JS `Float32Array`, yet it is the most common stumbling block for developers coming from GLSL or textbook matrix notation.

Arrays come in fixed-length `array<T, N>` and runtime-sized `array<T>` forms. The former can be used in local variables, function parameters or struct members; the latter may appear only in the `storage` address space and must be the last member of a struct (or the outermost bound type), with its length obtained at runtime via `arrayLength(&buf.data)`. Every struct placed in uniform or storage aligns each member to its alignment, while array element stride is `roundUp(alignOf(T), sizeOf(T))`; `vec3<f32>` — size 12, alignment 16 — is the classic cause of CPU/GPU data mismatch.

| Category | Type syntax | Size / alignment (bytes) | Key constraint | Typical use |
| --- | --- | --- | --- | --- |
| Scalar | `bool`, `i32`, `u32`, `f32` | `i32`/`u32`/`f32` all 4 / 4 | `bool` cannot appear in host-shareable structs | Flags, indices, colours, physical quantities |
| Vector | `vec2<T>`, `vec3<T>`, `vec4<T>` | `vec2<f32>` 8/8; `vec3<f32>` 12/16; `vec4<f32>` 16/16 | `T` must be scalar; do not mix swizzle naming schemes | Positions, normals, RGBA |
| Matrix | `matCxR<T>` (C columns × R rows) | `mat3x3<f32>` 48/16; `mat4x4<f32>` 64/16 | Column-major; `T` is usually `f32` | Model, view, projection transforms |
| Fixed array | `array<T, N>` | stride × N | Element stride must follow alignment rules | Constant tables, filter weights |
| Runtime array | `array<T>` | stride × actual count | Storage only, and must be the last struct member | Particles, vertex and pixel data queues |

Here is a WGSL snippet tying these types together; note that every numeric conversion is written explicitly:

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

:::tip[💡 Tip]
Declare fixed compile-time values as `const`, runtime values that never change as `let`, and use `var` only for variables you reassign. Vector constructors also support expansion (`vec4<f32>(v.xyz, 1.0)`), saving a great deal of component-by-component assignment.
:::

:::warning[⚠️ Common mistakes]
Do not copy GLSL's `int`, `float`, `vec3` and `mat4` directly into WGSL: vectors and matrices must spell out their element type, and `i32`, `u32` and `f32` never add or convert implicitly. Another high-frequency error is putting a `bool` inside a uniform or storage struct — the validator rejects it outright.
:::

:::example[📝 Example 1: Computing struct member offsets and size]
**Question**: Given `struct S { a : f32, b : vec3<f32>, c : u32 }` used in a host-shareable buffer, compute the byte offset of `a`, `b` and `c`, and the total struct size.

**Steps**:

1. Look up alignments: `a` is 4/4, `b` is 12/16, `c` is 4/4; struct alignment is the maximum, 16.
2. `a` starts at offset 0, occupying bytes 0–3; the next free position is 4.
3. `b` requires a multiple of 16, so skip padding bytes 4–15 and start at offset 16, occupying 16–27.
4. `c` requires a multiple of 4, so it follows immediately at offset 28, occupying 28–31.
5. Round the struct size up to its alignment 16: roundUp(16, 32) = 32.

**Answer**: `a` at 0, `b` at 16, `c` at 28, total **32 bytes**, with 12 bytes of implicit padding in 4–15. This is why the CPU cannot simply pack the three fields tightly into 20 bytes and upload them.
:::

:::example[📝 Example 2: Fixing three type errors]
**Question**: The following WGSL function fails to compile. Find three errors and write a corrected version: `let i = 2; let x : f32 = i + 1.0; let v = vec3(1.0, 2.0, 3.0); return v.x + x;`

**Steps**:

1. `let i = 2;` has no annotation, so the abstract integer materialises as `i32`; for an index write `let i : u32 = 2u;`.
2. `i + 1.0` adds an integer to a float, which WGSL forbids; convert explicitly with `f32(i)`.
3. `vec3(...)` omits the element type; it should be `vec3<f32>(...)`.

**Answer**: `let i : u32 = 2u; let x : f32 = f32(i) + 1.0; let v = vec3<f32>(1.0, 2.0, 3.0); return v.x + x;`. The return value is `1.0 + 3.0 = 4.0`, of type `f32`.
:::

:::quiz[🧠 Quiz 2-1]
**1. What are the size and alignment of `vec3<f32>` in a host-shareable struct?**
- [x] Size 12 bytes, alignment 16 bytes
- [ ] Size 12 bytes, alignment 12 bytes
- [ ] Size 16 bytes, alignment 16 bytes

> Explanation: `vec3<f32>` has three 4-byte components (size 12), but its alignment is 16 to satisfy vector alignment rules — the most common source of padding bytes.

**2. For `mat4x4<f32> m`, what does `m[2][1]` refer to?**
- [x] The element in column 2, row 1
- [ ] The element in row 2, column 1
- [ ] The first component of the second row vector

> Explanation: WGSL matrices are column-major: `m[c][r]` takes the column first and the row second, matching the order of constructor arguments.

**3. Which vector declaration is legal WGSL?**
- [x] `vec4<f32>(1.0, 2.0, 3.0, 4.0)`
- [ ] `vec4(1.0, 2.0, 3.0, 4.0)`
- [ ] `float4(1.0, 2.0, 3.0, 4.0)`

> Explanation: WGSL vector types must spell out the element type inside angle brackets; bare `vec4` and GLSL's `float4` are both invalid.
:::

## 2-2 Functions, Control Flow and Built-in Functions

A WGSL function is declared as `fn name(param: Type) -> ReturnType { ... }`; when there is no return value the arrow and type may be omitted, though entry points (`@vertex`, `@fragment`, `@compute`) should still declare their return type. Two language restrictions are essential: **function overloading is not supported**, and **recursion is not supported**. Banning recursion guarantees that every shader call terminates within a finite instruction count, preventing a single invocation from occupying a GPU execution unit indefinitely.

Variables have three declaration forms: `const` is a compile-time constant that must be initialised with an inferable type; `let` is a runtime immutable value that cannot be reassigned; `var` is read-write and may specify an address space, defaulting to the function-local `function` space. Beginners often treat `let` as a "resettable local variable," writing `let sum = 0.0;` followed by `sum = sum + x;` inside a loop and getting an assignment error — accumulators must be `var`.

Control flow includes `if / else if / else`, `for`, `while`, `loop`, `switch`, plus `break`, `continue`, `return` and the fragment-only `discard`. `switch` differs from C-family languages in two ways: the selector must be `i32` or `u32`, and it **must include a `default` branch**; cases do not fall through automatically, so shared code is written as `case 1u, 2u: { ... }`. `loop` provides a `continuing { ... }` block for "execute first, update at the end" loops and can exit early with `break if (cond);`.

Built-in functions are the core of WGSL productivity, covering vector geometry, interpolation, rounding, trigonometry, texture sampling and synchronisation. Mind their domains: `normalize(vec3<f32>(0.0))` and `pow` with a negative base produce undefined results that the compiler cannot catch. Even more important is the **uniformity rule**: functions requiring implicit derivatives — `textureSample`, `dpdx`, `dpdy`, `fwidth` — must be called in **uniform control flow**, meaning the branch condition cannot vary per fragment or invocation; otherwise use `textureSampleLevel` with an explicit LOD, or move the sampling outside the branch.

| Category | Representative built-ins | Applicable types | Notes |
| --- | --- | --- | --- |
| Vector geometry | `dot`, `cross`, `normalize`, `length`, `distance`, `reflect` | `vecN<f32>` | Normalising a zero vector is undefined |
| Arithmetic & interpolation | `clamp`, `mix`, `smoothstep`, `step`, `pow`, `exp`, `log` | Scalar or vector | `pow` with a negative base is undefined |
| Rounding & decomposition | `floor`, `ceil`, `fract`, `trunc`, `round`, `abs`, `sign` | Scalar or vector | `fract(x) = x - floor(x)` |
| Trigonometry | `sin`, `cos`, `tan`, `atan2`, `radians` | `f32` or vector | Angles are in radians |
| Textures & queries | `textureSample`, `textureLoad`, `textureSampleLevel`, `arrayLength` | Textures or storage buffers | `textureSample` requires uniform control flow |
| Synchronisation & atomics | `workgroupBarrier`, `atomicAdd`, `storageBarrier` | workgroup / storage | Restricted to specific address spaces and stages |

The `shade` function below combines a loop, vector built-ins and `switch` to compute a simplified multi-term diffuse energy:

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

:::tip[💡 Tip]
Always include `default` in `switch`, even when you believe you have listed every case; group cases sharing logic on one line (`case 1u, 2u: { ... }`) for readability and to respect the no-fallthrough rule. Use `break` or `return` to exit early — unlike C, you do not need `break;` at the end of each case to prevent falling into the next.
:::

:::warning[⚠️ Common mistakes]
Beyond the bans on recursion and overloading, the most subtle error is placing `textureSample` inside an `if` whose condition depends on fragment data. Even if `uv` looks innocuous, any fragment-varying branch fails uniformity analysis; switch to `textureSampleLevel` with an explicit mip level, or sample before branching.
:::

:::example[📝 Example 1: Step-by-step evaluation of shade]
**Question**: Using the function above, let `n = vec3<f32>(0.0, 0.6, 0.8)`, `l = vec3<f32>(0.0, 1.0, 0.0)` and `kind = 1u`. Compute the return vector of `shade`.

**Steps**:

1. `n` has length sqrt(0.36 + 0.64) = 1.0 and `l` is already a unit vector, so `dot(n, l) = 0.6` and `ndl = max(0.6, 0.0) = 0.6`.
2. The loop sums four terms `pow(0.6, i + 1) × 0.25`: `0.6 + 0.36 + 0.216 + 0.1296 = 1.3056`; times 0.25 gives `energy = 0.3264`.
3. `kind = 1u` matches `case 1u, 2u`, so `rgb = vec3<f32>(0.6, 0.3264, 0.0)`.
4. All three components lie in `[0, 1]`, so `clamp` leaves the value unchanged.

**Answer**: `vec3<f32>(0.6, 0.3264, 0.0)`. The example also illustrates the idiomatic pattern of counting with `u32` in a `for` loop and converting explicitly with `f32(i + 1u)`.
:::

:::example[📝 Example 2: Fixing sampling in non-uniform control flow]
**Question**: A fragment shader is written `if (uv.x > 0.5) { c = textureSample(tex, samp, uv); }`, and the compiler reports that the call must be in uniform control flow. Explain why and give two fixes.

**Steps**:

1. `uv` arrives via `@location(0)` and differs per fragment, so `uv.x > 0.5` is a non-uniform condition.
2. `textureSample` derives the LOD from implicit derivatives of neighbouring fragments; with divergent branches the GPU cannot guarantee that neighbouring invocations participate in that derivative computation.
3. Fix 1: move `textureSample` before the `if`, sample first and decide afterwards whether to use the result.
4. Fix 2: use `textureSampleLevel(tex, samp, uv, 0.0)`, specifying the mip level explicitly so no implicit derivative is needed.

**Answer**: `let sampled = textureSample(tex, samp, uv); if (uv.x > 0.5) { c = sampled; }`, or `c = textureSampleLevel(tex, samp, uv, 0.0);`. Both pass uniformity checking; the first retains automatic mip selection, while the second requires you to choose the LOD yourself.
:::

:::quiz[🧠 Quiz 2-2]
**1. What does WGSL say about recursive functions?**
- [x] Recursion is completely forbidden to guarantee bounded shader execution
- [ ] Recursion is allowed up to a depth of 16
- [ ] Only tail recursion is allowed

> Explanation: WGSL explicitly forbids all recursion (including mutual recursion), one of its clearest differences from general CPU languages.

**2. Which statement about WGSL `switch` is correct?**
- [x] A `default` branch is mandatory, and cases never fall through automatically
- [ ] The `default` branch may be omitted
- [ ] Execution falls through into the next case automatically

> Explanation: `default` is required so every input has an explicit destination; C-style fallthrough is removed, and shared logic must be listed on one case label line.

**3. Why does calling `textureSample` inside `if (frag_value > 0.5)` fail to compile?**
- [x] The call is not in uniform control flow, so implicit derivatives cannot be computed
- [ ] `textureSample` can only be used in the vertex shader
- [ ] `uv` must first be converted to `i32`

> Explanation: When the branch condition varies per fragment, implicit LOD derivatives are undefined; move the sample out of the branch or use `textureSampleLevel`.
:::

## 2-3 Storage Classes and Address Spaces: uniform, storage, workgroup

GLSL uses storage qualifiers such as `uniform`, `in` and `out` to describe where a variable comes from. WGSL separates two more precise dimensions — **address space** and **access mode** — with the syntax `var<address_space, access_mode> name : type;`. Access modes are `read`, `write` and `read_write`; the `uniform` address space is implicitly read-only, so the second parameter can be omitted. Understanding this layering is a prerequisite for writing correct bind groups and buffer flags.

| Address space | Declaration | Visibility | Access mode | Typical uses and limits |
| --- | --- | --- | --- | --- |
| `function` | `var x : f32` | One invocation | `read_write` | Local scratch, most common |
| `private` | `var<private> x : f32` | One invocation, module scope | `read_write` | Private state persisting across functions |
| `uniform` | `var<uniform> u : Params` | All invocations | Read-only | CPU writes, GPU reads; array stride must be a multiple of 16; common limit 64 KiB |
| `storage` | `var<storage, read_write> buf : array<f32>` | All invocations | `read` or `read_write` | Large datasets; supports runtime-sized arrays, far larger than uniform |
| `workgroup` | `var<workgroup> tile : array<f32, 64>` | Invocations in one workgroup | `read_write` | Compute shaders only; requires `workgroupBarrier()`; common limit 16 KiB |

`uniform` suits parameters that are **small, shared by all invocations and updated by the CPU** — MVP matrices, light coefficients, time. Because hardware often fetches in 16-byte steps, WGSL adds an extra constraint to the uniform address space: array element stride must be a multiple of 16 bytes. Thus `array<f32, 4>` is illegal in uniform; rewrite it as `array<vec4<f32>, 4>` or move the data to `storage`.

`storage` exists for large datasets: particle arrays, image pixels and computation results all live here, with `read` or `read_write` access, and it permits a runtime-sized array `array<T>` as the last member of a struct whose element count comes from `arrayLength(&buf.data)`. Its alignment constraints are looser than uniform's, but the JS side must still match the WGSL byte layout exactly.

`workgroup` is compute-shader shared memory whose lifetime is tied to a single workgroup and whose speed far exceeds global storage. The typical pattern is to load a tile of input into `var<workgroup>`, call `workgroupBarrier()` so every invocation in the group finishes writing, and then read from the tile for convolution or reduction. **The barrier must be in uniform control flow executed by all invocations**; otherwise an invocation that never arrives causes a deadlock or undefined behaviour.

Textures and samplers are declared as `var t : texture_2d<f32>` and belong to the implicit `handle` address space — you neither need nor may annotate it. Every externally bound variable pairs with `@group(g) @binding(b)` and corresponds one to one with the JS bind group layout.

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

:::tip[💡 Tip]
Choose an address space by asking three questions: does the CPU update this data (`uniform`)? Is it large and/or written back (`storage`)? Is it read repeatedly within one workgroup (`workgroup`)? Putting hot data in a workgroup tile often reduces global bandwidth pressure dramatically.
:::

:::warning[⚠️ Common mistakes]
The first frequent error is calling `workgroupBarrier()` inside a non-uniform branch such as `if (lid.x == 0u)`: not every invocation reaches the barrier, so the result is undefined. The second is putting `array<f32, 4>` inside `var<uniform>`, which the validator rejects because its stride is not a multiple of 16; use `array<vec4<f32>, 4>` or move it to `storage`.
:::

:::example[📝 Example 1: Choosing address spaces for three kinds of data]
**Question**: A compute pipeline needs to store (A) camera and scale parameters, (B) positions of 10,000 particles, and (C) an 8×8 tile shared within a workgroup during convolution. Choose an address space for each and explain why.

**Steps**:

1. (A) Small, CPU-updated, read-only by all invocations → `uniform`.
2. (B) Large and written back after computation → `var<storage, read_write>`.
3. (C) Shared only inside one workgroup and requires synchronisation → `var<workgroup>`, with `workgroupBarrier()` after loading.

**Answer**: A uses `var<uniform>`, B uses `var<storage, read_write>`, C uses `var<workgroup>`. Their binding and size constraints also differ: A is bound by the 64 KiB limit and 16-byte stride, B can reach tens of megabytes and supports runtime arrays, and C is bounded by the workgroup storage limit (commonly 16 KiB) and barrier uniformity.
:::

:::example[📝 Example 2: Fixing an illegal array in uniform]
**Question**: `struct U { weights : array<f32, 4>, count : u32 };` is used as `var<uniform> u : U;` and fails validation. Explain why and give two fixes.

**Steps**:

1. The uniform address space requires array element stride to be a multiple of 16; `f32` has size 4 and alignment 4, so stride = 4, which is illegal.
2. Fix 1: pack four floats into `vec4<f32>` and declare `weights : array<vec4<f32>, 4>` with stride = 16.
3. Fix 2: move the data to `var<storage, read>`, where storage permits `array<f32, 4>` with stride 4.

**Answer**: Prefer `struct U { weights : array<vec4<f32>, 4>, count : u32 };` (remember `vec4<f32>` aligns to 16, so `count` lands at offset 64 and the struct is 80 bytes); the JS side must fill a `Float32Array` with 16-byte alignment too. If you would rather not change the CPU packing, bind the data as storage instead.
:::

:::quiz[🧠 Quiz 2-3]
**1. Which address space is shared by all invocations in one workgroup of a compute shader?**
- [x] `workgroup`
- [ ] `private`
- [ ] `uniform`

> Explanation: `workgroup` variables are shared within one workgroup and require `workgroupBarrier()` for synchronisation; `private` is per-invocation, and `uniform` is read-only shared parameters for all invocations.

**2. What is the access mode of a `var<uniform>` variable?**
- [x] Read-only, written by the CPU and read by the GPU
- [ ] `read_write`, freely modified by the GPU
- [ ] `write`, for outputting results only

> Explanation: Uniform buffers are updated by the host and read-only in shaders, so WGSL implies `read` access and forbids assignment.

**3. Which array can legally appear in a `var<uniform>` struct?**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>` (runtime-sized)

> Explanation: Uniform arrays need a stride that is a multiple of 16; `vec4<f32>` has stride 16, `array<f32, 4>` has stride 4, and runtime-sized arrays exist only in storage.
:::

## 2-4 Common Syntax Traps and Debugging

When moving from GLSL or HLSL to WGSL, most compilation errors fall into a handful of patterns. First, **type shorthand**: `vec3`, `mat4`, `float` and `int` do not exist. Second, **implicit conversion**: `i32` and `f32` do not add automatically, `let i = 3;` defaults to `i32`, and indexing an array requires `u32`. Third, **mutability**: `let` cannot be reassigned; accumulators and state variables must be `var`. Fourth, **integer interpolation**: an `@location` integer varying without `@interpolate(flat)` fails because it cannot be smoothly interpolated. Fifth, **address spaces and uniformity**: the alignment, stride and barrier rules covered in the last two sections.

Establish a fixed debugging workflow instead of guessing. Start with `shaderModule.getCompilationInfo()`, which returns a `GPUCompilationInfo` whose `messages` each carry `type` (`error`, `warning`, `info`), `message`, `lineNum` (1-based), `linePos`, `offset` and `length`; jump to the line and column and you will usually spot the type or bracket issue at a glance. Next wrap pipeline and bind group creation in `device.pushErrorScope('validation')` and retrieve concrete validation errors with `popErrorScope()` — for instance a mismatched binding index or `minBindingSize` smaller than the shader requires. If compilation and validation pass but the image is wrong, suspect data layout: replace `vec3<f32>` with `vec4<f32>`, check CPU byte offsets field by field, or temporarily output `@builtin(position)` or a flat colour to confirm the data reaches the shader at all.

| Symptom | Common cause | Fix |
| --- | --- | --- |
| `no matching overload` | Mixed `i32`, `u32`, `f32` | Convert explicitly with `f32(i)`, `u32(x)` |
| `unknown type` with `vec3` / `mat4` | GLSL-style shorthand omitting element type | Write `vec3<f32>`, `mat4x4<f32>` |
| `uniform control flow` message | `textureSample` or `workgroupBarrier` inside a branch | Move out of the branch, or use `textureSampleLevel` |
| host-shareable / stride errors | Uniform array stride not a multiple of 16, or a `bool` field | Use `array<vec4<f32>, N>`, remove `bool`, or move to storage |
| Compiles but black screen / garbled values | WGSL struct alignment differs from the JS byte layout | Check offsets field by field; pad to 16 bytes as needed |
| Pipeline validation failure | `@group` / `@binding` or buffer size disagrees with bind group layout | Align indices on both sides and check `minBindingSize` |

The snippet below chains compilation messages and validation error scopes so an error is no longer just an opaque "Shader compilation failed":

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

:::tip[💡 Tip]
When debugging a large shader, keep only the essential `@compute` or `@vertex` entry point and a minimal statement, confirm it compiles, then add sections back one at a time while printing `getCompilationInfo()`'s `lineNum` and `linePos`. Combined with line numbers in your editor, this is far faster than staring at the whole file.
:::

:::warning[⚠️ Common mistakes]
Do not start guessing which line is wrong after seeing only "Shader compilation failed" in the browser console, and do not ignore `warning` messages — some warnings foreshadow alignment bugs or future specification incompatibility. Always expand the full `getCompilationInfo()` output and wrap pipeline creation in an error scope to get the exact reason.
:::

:::example[📝 Example 1: Reading a type error by line and column]
**Question**: `getCompilationInfo()` returns `error 7:12 - no matching overload for '+'`, where line 7 is `return i + 1.0;` with `i : u32` and a function return type of `f32`. Explain the cause and the fix.

**Steps**:

1. `7:12` points to the `+` operator on line 7.
2. The left operand `i` is `u32`, the right `1.0` is an abstract float, and WGSL has no overload for integer plus float.
3. Even ignoring the addition, the return type is `f32`, so a floating-point result is required.
4. Convert explicitly with `f32(i)` before adding.

**Answer**: Rewrite as `return f32(i) + 1.0;`. Line and column are the most valuable clues: locate first, then inspect operand types — far more effective than repeated guessing.
:::

:::example[📝 Example 2: Tracing a black screen to struct alignment]
**Question**: A shader compiles and validates, but the screen is black. JS uploads `[1.0, 2.0, 0.0, 0.0]` (4 `f32`, 16 bytes) for `struct U { a : f32, b : vec3<f32> }`, expecting `b = (2.0, 0.0, 0.0)`. Identify the problem and give the correct byte layout.

**Steps**:

1. `a` sits at offset 0 (bytes 0–3); `b` is `vec3<f32>` with alignment 16, so its offset must be 16, not 4.
2. Bytes 4–15 are 12 bytes of padding, so `b`'s components occupy 16–27.
3. Struct alignment is 16 and the size rounds up to 32 bytes, so a 16-byte buffer is far too small and validation or reads fail.
4. The correct `Float32Array` puts `a` at index 0, zeros at 1–3, `b` at 4–6 and a zero at 7.

**Answer**: Upload 32 bytes: `[1.0, 0.0, 0.0, 0.0, 2.0, 0.0, 0.0, 0.0]`. This echoes the alignment calculation in 2-1: the CPU buffer must be at least as large as the WGSL struct, with every field at its proper offset.
:::

:::quiz[🧠 Quiz 2-4]
**1. Which field is NOT included in messages from `shaderModule.getCompilationInfo()`?**
- [x] Live frame rate (FPS)
- [ ] Line number `lineNum`
- [ ] Message type `type`
- [ ] Error description `message`

> Explanation: `GPUCompilationMessage` provides `type`, `message`, `lineNum`, `linePos`, `offset` and `length` for locating source problems; it does not provide runtime performance data.

**2. `let x : u32 = 3; return x + 1.0;` (return type `f32`) fails. What is the most direct fix?**
- [x] `return f32(x) + 1.0;`
- [ ] `let x : u32 = 3.0;`
- [ ] Change `+` to `+=`

> Explanation: WGSL requires explicit conversion; `f32(x)` turns `u32` into `f32` so it can be added to a float. `3.0` cannot be assigned to `u32`, and `+=` cannot be used on `let`.

**3. To find a mismatch between a `@binding` index and the CPU buffer size, what is most effective?**
- [x] Wrap pipeline and bind group creation in `device.pushErrorScope('validation')` and read the error from `popErrorScope()`
- [ ] Reload the page repeatedly until something appears
- [ ] Change every variable type to `f32`

> Explanation: A validation error scope reports the exact binding or `minBindingSize` mismatch; blind retries or type changes cannot diagnose resource binding problems.
:::

:::try[🧪 Try It]
Create the simplest compute shader module in a browser, deliberately write `vec3` instead of `vec3<f32>`, call `getCompilationInfo()` and print each message's `lineNum`, `linePos` and `message` to see how the compiler locates the error. Then restore `vec3<f32>` and change `array<f32, 4>` inside `var<uniform>` to `array<vec4<f32>, 4>`, comparing validation results before and after.
:::

:::challenge[🔥 Challenge]
Implement a 64-thread compute shader that reverses each 64-element block of `src` into `dst`: load the data into a `var<workgroup>` tile, call `workgroupBarrier()` to ensure the whole tile is written, then read back with `63u - lid.x`. Also write the matching uniform scale parameter, storage bindings and JS bind group setup, and verify that the GPU output matches a CPU computation.
:::

:::key[🔑 Key Terms]
**WGSL**: WebGPU Shading Language, the shader language of WebGPU. **Scalar / vector / matrix / array**: WGSL's basic composite types; vectors and matrices must specify their element type. **Swizzle**: reordering or expanding vector components with syntax such as `.xy` or `.zxy`. **Column-major**: `matCxR` stores columns, indexed as `m[col][row]`. **Address space**: `function`, `private`, `uniform`, `storage`, `workgroup`, determining visibility and constraints. **Host-shareable**: a type allowed in a CPU/GPU shared buffer, excluding `bool`. **Alignment & stride**: rules governing struct member offsets and array element spacing. **Uniformity**: the requirement that certain built-ins and barriers execute in control flow consistent across all invocations. **getCompilationInfo**: the async API that returns shader compilation line numbers and messages.
:::

:::exam[🏆 Exam: Chapter 2]
**1. Which is a legal WGSL vector declaration?**
- [x] `vec3<f32>(1.0, 2.0, 3.0)`
- [ ] `vec3(1.0, 2.0, 3.0)`
- [ ] `float3(1.0, 2.0, 3.0)`

> Explanation: WGSL vectors must spell out the element type as `vecN<T>`; neither GLSL's bare `vec3` nor HLSL's `float3` is valid.

**2. What is the alignment of `vec3<f32>` in a host-shareable struct?**
- [x] 16 bytes
- [ ] 4 bytes
- [ ] 12 bytes

> Explanation: `vec3<f32>` is 12 bytes in size but aligns to 16 bytes, frequently creating padding around it.

**3. What do the four arguments of `mat4x4<f32>(c0, c1, c2, c3)` represent?**
- [x] Four column vectors
- [ ] Four row vectors
- [ ] One four-dimensional array and three scalars

> Explanation: WGSL matrices are column-major, so constructor arguments follow column order and match the `m[col][row]` indexing.

**4. What is WGSL's rule on recursive functions?**
- [x] Recursion is completely forbidden
- [ ] Tail recursion is allowed
- [ ] Up to 32 levels of recursion are allowed

> Explanation: WGSL forbids all recursion to guarantee bounded execution; function overloading is also unsupported.

**5. Which statement about `switch`'s `default` branch is correct?**
- [x] It is mandatory and covers unlisted cases
- [ ] It may be omitted
- [ ] It must appear before all cases

> Explanation: `default` is required in WGSL `switch`, and cases never fall through.

**6. What condition must control flow satisfy when calling `textureSample`?**
- [x] It must be uniform control flow so implicit derivatives can be computed
- [ ] It must be nested inside at least three loops
- [ ] It may appear only in the `@vertex` entry point

> Explanation: `textureSample` relies on implicit LOD derivatives, so branches cannot vary per fragment; use `textureSampleLevel` otherwise.

**7. Which address space fits small, shared parameters updated by the CPU and read-only by all invocations?**
- [x] `uniform`
- [ ] `workgroup`
- [ ] `private`

> Explanation: `uniform` is designed for host-updated, GPU-read-only shared parameters, subject to 16-byte stride and size limits.

**8. How should a compute-shader variable shared within one workgroup and synchronised with a barrier be declared?**
- [x] `var<workgroup>`
- [ ] `var<private>`
- [ ] `var<uniform>`

> Explanation: `var<workgroup>` is shared within one workgroup and requires `workgroupBarrier()` in uniform control flow.

**9. Which array can legally appear in a `var<uniform>` struct?**
- [x] `array<vec4<f32>, 4>`
- [ ] `array<f32, 4>`
- [ ] `array<u32>` (runtime-sized)

> Explanation: Uniform arrays require a stride that is a multiple of 16; `vec4<f32>` has stride 16, while the other two do not qualify.

**10. Which API retrieves the line numbers and descriptions of shader compilation errors?**
- [x] `shaderModule.getCompilationInfo()`
- [ ] `device.createBuffer()`
- [ ] `queue.submit()`

> Explanation: `getCompilationInfo()` returns compilation messages with `lineNum`, `linePos`, `type` and `message` — the first stop for diagnosing WGSL errors.
:::
