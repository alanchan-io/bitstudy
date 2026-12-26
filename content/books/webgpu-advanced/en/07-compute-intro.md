---
title: 'Introducing Compute Shaders'
order: 7
level: 3
minutes: 20
summary: 'Transition from the render pipeline to the compute pipeline, understand how workgroups, local_invocation_id and dispatchWorkgroups correspond, master workgroup shared memory and workgroupBarrier synchronisation, and implement your first GPU vector addition.'
---

:::note[📌 Chapter Overview]
The first six chapters were all about "drawing pictures": vertices in, fragments out, ending in a texture or on screen. This chapter turns the perspective around — a GPU need not output pixels; it can act purely as a large-scale parallel compute engine. You will first compare compute and render pipelines, then make sense of workgroup and thread indexing, shared memory and barrier synchronisation, and finally write your first parallel vector addition on the GPU.
:::

## 7-1 From Rendering to Computing: Pipeline Differences

Recall from earlier chapters that a **render pipeline** is a chain of stages: vertex fetch and the vertex shader determine geometry positions, fixed-function tessellation, clipping and rasterisation follow, the fragment shader computes each pixel's colour, and finally fixed-function depth and blending stages write into a colour attachment. The entry command is `draw()` or `drawIndexed()`, and the destination is almost always some `GPUTexture` attachment; even if you have no intention of displaying the result, you still need an offscreen texture to catch the output.

A **compute pipeline** sheds all of that baggage. It has a single programmable stage — the `@compute` shader — with no vertex inputs, no rasterisation, no colour attachments, and no depth or blending state. Instead of `draw`, it is driven by `dispatchWorkgroups(x, y, z)`: you tell the GPU how many workgroups to launch, and each workgroup expands into a number of parallel invocations (threads). Data enters and leaves not through attributes and attachments but through `var<storage>` buffers and storage textures; a compute shader can read and write the same buffer, making it ideal for general-purpose GPU (GPGPU) work such as numerical simulation, image post-processing, reductions and sorting pre-passes.

Creating a compute pipeline is simpler than a render pipeline: `device.createComputePipeline({ layout, compute: { module, entryPoint } })` needs only the shader module and entry point, with no `vertex`, `primitive` or `fragment` descriptions. At execution time you open a `GPUComputePassEncoder` (`encoder.beginComputePass()`), bind the pipeline and bind group, call `dispatchWorkgroups`, then after `end()` submit it in the same `GPUCommandBuffer` as any render passes via `queue.submit()`. Compute and rendering can therefore interleave seamlessly: a compute pass updates particle positions and a render pass draws them, with data staying entirely on the GPU.

| Comparison | Render pipeline | Compute pipeline |
| --- | --- | --- |
| Creation API | `createRenderPipeline` | `createComputePipeline` |
| Programmable stages | Vertex, fragment (optionally tessellation/mesh) | Only `@compute` |
| Trigger command | `draw()` / `drawIndexed()` | `dispatchWorkgroups(x, y, z)` |
| Fixed-function stages | Rasterisation, clipping, blending, depth test | None |
| Output target | Colour / depth attachments (textures) | `var<storage>` buffers or storage textures |
| Thread indices | `@builtin(vertex_index)`, etc. | `@builtin(global_invocation_id)`, etc. |
| Typical use | Drawing geometry and frames | Parallel numerical computation, data transforms |

The code below creates a compute pipeline and dispatches work in a compute pass. Note that `dispatchWorkgroups` takes a **workgroup count**, not a total thread count — that distinction is the first pitfall for most beginners.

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

With no rasterisation and no attachments, compute pipelines have low dispatch overhead and suit frequent invocation. Precisely because all fixed functions are gone, however, "which thread handles which data" and "whether threads communicate" must be arranged by yourself with indices and synchronisation primitives — the subjects of the next two sections.

:::tip[💡 Tip]
Keep `layout: 'auto'` for the prototype stage; when compute and render need to share a bind group layout, or you want to reuse one bind group across pipelines, explicitly create a `GPUBindGroupLayout` and `GPUPipelineLayout`.
:::

:::warning[⚠️ Common mistakes]
Do not mistake `dispatchWorkgroups(1024)` for "launch 1024 threads." It launches 1024 **workgroups**; with `@workgroup_size(64)` that is 65,536 invocations, which can exhaust resources or trigger a GPU timeout.
:::

:::example[📝 Example 1: Choosing between render and compute pipelines]
**Question**: An application needs to Gaussian-blur a 1920×1080 image and display the result directly on screen. How should the engineer arrange the pipelines, and why?

**Steps**:

1. Identify the work: Gaussian blur is a weighted sum per pixel — massively parallel numeric computation producing no new geometry.
2. Decide whether rasterisation is needed: input and output are regular grid data with no vertices or triangles, so a compute pipeline fits.
3. Consider display: showing the blurred result still requires a render pipeline drawing the resulting texture onto a fullscreen quad.
4. Arrange the data flow: the compute pass reads the original image and writes the blurred texture; the render pass in the same command buffer consumes that texture.

**Answer**: Chain "compute pass for blur + render pass for display." The compute pipeline handles convolution without forcing rasterisation onto a computation, while the render pipeline only presents the texture; both share one command encoder and data stays on the GPU.
:::

:::example[📝 Example 2: Finding errors in compute pipeline creation]
**Question**: The following code tries to create a compute pipeline. Find two problems and fix them:

> `device.createComputePipeline({ layout: 'auto', vertex: { module, entryPoint: 'vs_main' }, fragment: { module, entryPoint: 'fs_main' } });`

**Steps**:

1. Check the descriptor accepted by `createComputePipeline`: it only recognises `compute`, not `vertex` or `fragment`.
2. Check the shader entry: a compute shader must be marked `@compute`, and the entry point must name that function.
3. Supply the correct `compute: { module, entryPoint: 'cs_main' }`.

**Answer**: The first error is reusing render-pipeline `vertex`/`fragment` fields; the second is failing to provide a `compute` descriptor. Fix it as `device.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'cs_main' } })`, and ensure that function is declared `@compute @workgroup_size(...)` in WGSL.
:::

:::quiz[🧠 Quiz 7-1]
**1. What is the core difference between compute and render pipelines?**
- [x] The compute pipeline has no rasterisation or attachments, is driven by `dispatchWorkgroups`, and reads/writes storage resources
- [ ] The compute pipeline always requires a vertex buffer
- [ ] The compute pipeline can only output to the screen

> Explanation: The compute pipeline has only the `@compute` stage, no fixed-function rasterisation or colour attachments, launched via `dispatchWorkgroups` with storage buffers/textures for I/O.

**2. What does `dispatchWorkgroups(8, 4, 1)` mean?**
- [x] Dispatch 8×4×1 workgroups
- [ ] Dispatch 8+4+1 threads
- [ ] Dispatch 8 pixels and 4 channels

> Explanation: The three arguments are workgroup counts along three dimensions, giving 8×4×1 = 32 workgroups; total invocations multiply further by workgroup size.

**3. What is the appropriate way for compute results to feed straight into rendering?**
- [x] Run a compute pass followed by a render pass inside one command encoder so both share GPU resources
- [ ] Read results back to the CPU, then re-upload them as a vertex buffer
- [ ] Call `dispatchWorkgroups` from a fragment shader

> Explanation: Compute and render passes can share one command buffer and hand off data entirely on the GPU, avoiding costly CPU↔GPU round trips; `dispatchWorkgroups` is called only on the host encoder.
:::

## 7-2 workgroups, local_invocation_id and dispatch

To write correct compute shaders, keep a three-level ladder in mind: **dispatch grid → workgroup → invocation**. Calling `dispatchWorkgroups(gx, gy, gz)` creates a `gx × gy × gz` grid of workgroups; each workgroup expands according to `@workgroup_size(sx, sy, sz)` on the shader entry point into `sx × sy × sz` invocations. Omitted dimensions default to 1, so `@workgroup_size(64)` equals `@workgroup_size(64, 1, 1)`. Total threads are therefore `(gx·sx) × (gy·sy) × (gz·sz)`, never any single dimension alone.

WGSL provides built-in variables (`@builtin`) telling each invocation where it sits in that grid:

| Built-in | Type | Meaning |
| --- | --- | --- |
| `@builtin(local_invocation_id)` | `vec3<u32>` | Local index within its workgroup, `0..workgroup_size-1` |
| `@builtin(local_invocation_index)` | `u32` | Flattened 1D local index |
| `@builtin(workgroup_id)` | `vec3<u32>` | This workgroup's index in the dispatch grid |
| `@builtin(global_invocation_id)` | `vec3<u32>` | `workgroup_id * workgroup_size + local_invocation_id` |
| `@builtin(num_workgroups)` | `vec3<u32>` | Number of workgroups along each dispatch dimension |

The most useful is `global_invocation_id`: using it directly as an array index lets each thread process one element. Real data lengths `N` are rarely exact multiples of the workgroup size, so dispatch with `Math.ceil(N / 64)` and put a bounds check at the top of the shader: `if (gid.x >= arrayLength(&data)) { return; }` (or pass a uniform `N`). Surplus threads simply return, neither reading/writing out of bounds nor storing garbage.

Hardware limits are worth remembering: the WebGPU specification caps invocations per workgroup at 256 (per-dimension maxima X=256, Y=256, Z=64 with product ≤ 256), and workgroups per dimension at 65,535. In practice 64, 128 or 256 are common `@workgroup_size` choices, filling GPU waves/warps nicely while leaving flexibility.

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

This shader multiplies every input element by 2. If `src` has 1000 elements, the host calls `dispatchWorkgroups(Math.ceil(1000 / 64))` = 16 workgroups, 1024 invocations total; the last 24 have `gid.x >= 1000` and are stopped by the bounds check. Understanding "dispatched count × workgroup size ≥ data length, finished off with a bounds check" is the skeleton of most 1D compute programs.

:::tip[💡 Tip]
To debug indexing, temporarily write `dst[i] = f32(gid.x)` and read the result back — you can immediately see the actual mapping of workgroups and invocations, far quicker than mentally computing `workgroup_id * workgroup_size + local_invocation_id`.
:::

:::warning[⚠️ Common mistakes]
Forgetting the bounds check lets surplus invocations read/write beyond the buffer. WGSL array accesses have defined bounds handling (they do not read arbitrary memory), but out-of-range writes may be dropped or cause logic errors; an explicit `return` remains the safest approach.
:::

:::example[📝 Example 1: Computing actual invocation counts]
**Question**: A shader has `@compute @workgroup_size(8, 8, 1)` and the host calls `dispatchWorkgroups(4, 3, 1)`. How many workgroups and invocations are launched, and what are the ranges of `workgroup_id` and `global_invocation_id`?

**Steps**:

1. Workgroups = `4 × 3 × 1 = 12`.
2. Invocations per workgroup = `8 × 8 × 1 = 64`.
3. Total invocations = `12 × 64 = 768`.
4. `workgroup_id`: x `0..3`, y `0..2`, z `0`; `local_invocation_id`: x and y each `0..7`.
5. `global_invocation_id.x = workgroup_id.x * 8 + local_invocation_id.x`, so x spans `0..31`; likewise y spans `0..23`.

**Answer**: 12 workgroups, 768 invocations; `global_invocation_id` x in `0..31`, y in `0..23`, z = `0` — exactly a 32×24 2D grid.
:::

:::example[📝 Example 2: Fixing round-up and the bounds check]
**Question**: To apply an element-wise operation to `array<f32>` of length 500, a program uses `@workgroup_size(64)` and calls `dispatchWorkgroups(500 / 64)` with no bounds check in the shader. Identify the problems and fix them.

**Steps**:

1. In JS, `500 / 64 = 7.8125` is not an integer; `dispatchWorkgroups` needs an integer, and truncating processes only 7×64 = 448 elements, missing 52.
2. Use `Math.ceil(500 / 64) = 8`, dispatching 8×64 = 512 invocations.
3. Add a bounds check at the top of the shader so the 12 invocations with `gid.x >= 500` return immediately.

**Answer**: Host: `pass.dispatchWorkgroups(Math.ceil(500 / 64))`; shader: `if (gid.x >= arrayLength(&data)) { return; }`. All 500 elements are processed with no out-of-range writes.
:::

:::quiz[🧠 Quiz 7-2]
**1. How is `@builtin(global_invocation_id)` computed?**
- [x] `workgroup_id * workgroup_size + local_invocation_id`
- [ ] `local_invocation_id - workgroup_id`
- [ ] Always equal to `local_invocation_index`

> Explanation: The global index is the workgroup's starting offset plus the local index, usable directly as a 1D or multi-dimensional data index.

**2. `@workgroup_size(64)` with `dispatchWorkgroups(10)` launches how many invocations?**
- [x] 640
- [ ] 64
- [ ] 10

> Explanation: 10 workgroups × 64 invocations each = 640 parallel threads.

**3. When the data length is not a multiple of workgroup size, how should you finish?**
- [x] Round the dispatch count up and use a bounds check at the top of the shader to return surplus invocations
- [ ] Round the dispatch count down and ignore the tail
- [ ] Allocate an arbitrarily large buffer without checks

> Explanation: Rounding up covers all data; the bounds check prevents surplus invocations from reading or writing beyond valid elements.
:::

## 7-3 Shared Memory and Synchronisation: workgroupBarrier

Invocations in one workgroup are not merely independent — they can cooperate through a fast private shared memory. WGSL declares it as `var<workgroup>`, e.g. `var<workgroup> tile: array<f32, 256>;`. Its lifetime ends with the workgroup and it is **visible only to invocations in that same workgroup**; different workgroups cannot see each other's tiles. Compared with `var<storage>`, which goes through global memory, the `workgroup` address space typically maps to much faster on-chip shared memory, making it the key to data reuse such as convolution tiles, matrix-multiplication blocks and block reductions.

Shared memory introduces a new problem: **races**. If invocation A writes to `tile` and invocation B reads immediately without waiting for A to finish, B gets stale or undefined data. The solution is `workgroupBarrier()`: it makes all invocations in the workgroup meet at a rendezvous point until everyone arrives, and guarantees that writes to `workgroup` memory before the barrier are visible to reads after it. The classic three-step pattern is "load tile → `workgroupBarrier()` → compute from tile"; if the tile is later overwritten, place another barrier before the overwrite.

An easily overlooked rule is **uniform control flow**: `workgroupBarrier()` must be at a point every invocation reaches. Placing it inside `if (tid < 32) { workgroupBarrier(); }`, where only some threads enter, causes a deadlock or compilation error. WGSL's uniformity analysis catches most cases at compile time, but remember the principle: "a barrier is a pact of the whole workgroup, not an instruction of one thread."

Besides `workgroupBarrier()`, WGSL offers `storageBarrier()` and `textureBarrier()` for visibility of `storage` buffers and storage textures within a workgroup; `workgroupUniformLoad` or carefully arranged barriers can combine workgroup and storage synchronisation. Common pairings are summarised below:

| Address space / resource | Declaration | Visibility | Synchronisation |
| --- | --- | --- | --- |
| `workgroup` | `var<workgroup>` | Within one workgroup | `workgroupBarrier()` |
| `storage` | `var<storage, read_write>` | All workgroups | `storageBarrier()` |
| Storage texture | `texture_storage_2d` | All workgroups | `textureBarrier()` |
| `uniform` | `var<uniform>` | Read-only, all workgroups | None needed |

The example below uses shared memory for a per-workgroup block sum: each invocation loads global data into `tile`, and after the barrier the first invocation accumulates and writes the result.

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

Note `select(0.0, src[gid.x], gid.x < n)`: out-of-range invocations still participate in writing `tile` (with 0), so every invocation safely reaches `workgroupBarrier()` without breaking uniform control flow. That is safer than an early `return` before the barrier.

:::tip[💡 Tip]
Think of `workgroupBarrier()` as "roll call for the whole group": writes completed before roll call are visible to everyone after it; if anyone is absent (early `return` or a different branch), the whole group stalls.
:::

:::warning[⚠️ Common mistakes]
Letting some invocations `return` early before the barrier, or placing `workgroupBarrier()` inside a conditional branch, violates uniform control flow and leads to compilation failure or deadlock. When you need to skip out-of-range data, use `select` or fill with zero instead of `return`.
:::

:::example[📝 Example 1: Block reduction with shared memory]
**Question**: Continuing the block-sum example above with `@workgroup_size(64)` and `src` of length 100, the last workgroup has only 36 valid elements. What is in `tile` and what is the value of `dst[64]`?

**Steps**:

1. The first workgroup handles indices 0..63, all valid; `dst[0]` is the sum of those 64 elements.
2. The second workgroup has `gid.x` 64..127, with 64..99 valid and 100..127 out of range.
3. Out-of-range invocations write `tile[tid] = 0.0` via `select`; the other 36 store `src[64..99]`.
4. `workgroupBarrier()` ensures all 64 `tile` slots are written before `tid == 0` sums them, with out-of-range slots contributing 0.
5. Therefore `dst[64]` equals `src[64] + ... + src[99]`.

**Answer**: The first 36 slots of `tile` hold `src[64..99]`, the remaining 28 hold `0.0`; `dst[64]` is exactly the sum of the 36 elements at indices 64 through 99 — no more, no less.
:::

:::example[📝 Example 2: Is the barrier in the right place?]
**Question**: A program reads old values from `tile`, writes new values, and only then calls a single `workgroupBarrier()` before ending. Is that safe? Explain and fix it.

**Steps**:

1. Check the data dependency: before writing new values, all invocations must finish reading old values, or someone reads data already overwritten by another.
2. A barrier only after the write does not protect the ordering between "read old" and "write new."
3. Add a `workgroupBarrier()` after reading and before writing; if the new values are read later, add another barrier after writing.

**Answer**: Unsafe. Use "read old → `workgroupBarrier()` → write new → `workgroupBarrier()` → read new", with two barriers separating the read and write phases so no invocation lags behind.
:::

:::quiz[🧠 Quiz 7-3]
**1. Which invocations can access a `var<workgroup>` variable?**
- [x] Only invocations in the same workgroup
- [ ] All invocations in the entire dispatch
- [ ] Only the invocation with `tid == 0`

> Explanation: The workgroup address space is private shared memory per workgroup — visible within one group, isolated from others, and destroyed when the workgroup ends.

**2. What is the main purpose of `workgroupBarrier()`?**
- [x] Rendezvous all invocations in one workgroup and make prior `workgroup` writes visible to subsequent reads
- [ ] Exchange data between different workgroups
- [ ] Split work evenly between CPU and GPU

> Explanation: The barrier is both an execution sync point and a visibility boundary for workgroup memory — the key to avoiding shared-memory races.

**3. Which use of `workgroupBarrier()` is wrong?**
- [x] Placing it inside an `if` branch entered by only some invocations
- [ ] Placing it where every invocation is guaranteed to execute
- [ ] Placing it after loading `tile` and before reading `tile`

> Explanation: A barrier must be in uniform control flow so every invocation arrives; putting it in a conditional branch causes deadlock or compilation errors.
:::

## 7-4 Your First Compute Program: GPU Vector Addition

Putting the first three sections together yields your first complete GPU compute program: **vector addition** `C[i] = A[i] + B[i]`. It looks simple yet covers every essential piece: input/output buffer allocation, read-only and writable storage bindings, flattened indexing and bounds checks, converting workgroup size to dispatch count, and reading results back for verification.

First design the buffers. `A`, `B` and `C` are `array<f32>` of length `N`, 4 bytes per element, so `N * 4` bytes each. `A` and `B` are read-only with usage `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`; `C` is written by the shader and copied back, with `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC`. Upload with `device.queue.writeBuffer()`, which requires a byte length divisible by 4 — automatically satisfied by `f32` arrays.

In the shader, three `@group(0)` bindings receive the buffers: `var<storage, read>` for `A` and `B`, and `var<storage, read_write>` for `C`. The entry point takes `global_invocation_id.x` as the index, checks `i >= N`, then computes `C[i] = A[i] + B[i]`. Passing `N` in a uniform buffer or using `arrayLength(&A)` are equivalent; passing `N` makes the intended length explicit if `A`, `B` and `C` ever differ.

| Step | Host work | Shader work |
| --- | --- | --- |
| 1 | Create `A`, `B`, `C` buffers and upload `A`, `B` | Declare `var<storage>` bindings |
| 2 | Create shader module and compute pipeline | Define entry with `@compute @workgroup_size(64)` |
| 3 | Create bind group binding the three buffers | Obtain index via `global_invocation_id.x` |
| 4 | `dispatchWorkgroups(Math.ceil(N / 64))` | Bounds check then `C[i] = A[i] + B[i]` |
| 5 | `copyBufferToBuffer` then `mapAsync` to read `C` | — |

The complete implementation below includes uploading, dispatch and read-back verification. To read back, first `copyBufferToBuffer` from `C` into a staging buffer with `COPY_DST | MAP_READ`, then call `mapAsync(GPUMapMode.READ)` — because a `STORAGE` buffer cannot also have `MAP_READ` usage.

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

With `N = 1000` and constant inputs 1.5 and 2.5, `dispatchWorkgroups(Math.ceil(1000 / 64))` dispatches 16 workgroups (1024 invocations); the first 1000 write 4.0 and the last 24 are stopped by the bounds check; reading `result` gives 4.0 in every slot. Although this program only adds numbers, it is the common template for countless advanced computations — image convolution, particle updates and neural-network layers: flatten the data into a 1D array, assign a 1D index, dispatch enough workgroups, and remember the tail check.

:::tip[💡 Tip]
Test with a small `N` first (such as 8 or 65), deliberately not a multiple of 64, to exercise both the normal path and the bounds check; once verified, scale up to millions of elements.
:::

:::warning[⚠️ Common mistakes]
Calling `mapAsync` directly on a `STORAGE` buffer, or forgetting to `end()` the compute pass before `copyBufferToBuffer`. The first throws a usage-conflict error; the second makes the copy happen before computation completes and reads stale data.
:::

:::example[📝 Example 1: Dispatch and result verification for vector addition]
**Question**: Following the example with `N = 130`, `A[i] = i` and `B[i] = 2 * i`, how many workgroups are dispatched? What are `result[129]` and `result[130]` (if it exists)?

**Steps**:

1. `Math.ceil(130 / 64) = 3`, so dispatch 3 workgroups, 192 invocations total.
2. Valid indices are 0..129; `i = 130..191` are all stopped by `if (i >= arrayLength(&c))`.
3. `result[129] = A[129] + B[129] = 129 + 258 = 387`.
4. The output buffer has only 130 elements, so `result[130]` does not exist and must not be read.

**Answer**: 3 workgroups; `result[129] = 387`; `result[130]` is beyond the array length and does not exist or get written. All 62 surplus invocations return safely.
:::

:::example[📝 Example 2: Fixing buffer usage and read-back flow]
**Question**: A program creates `C` with `GPUBufferUsage.STORAGE | GPUBufferUsage.MAP_READ` and calls `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)` before `pass.end()`. Find two errors and fix them.

**Steps**:

1. `STORAGE` and `MAP_READ` cannot be combined on one buffer; WebGPU explicitly forbids it.
2. `copyBufferToBuffer` must come after the compute pass's `end()` to guarantee it reads completed results.
3. Fix: `C` uses `STORAGE | COPY_SRC`, create a separate `staging` with `COPY_DST | MAP_READ`, and move the copy after `pass.end()`.

**Answer**: Change `C` to `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC`; add `staging` with `COPY_DST | MAP_READ`; call `pass.end()`, then `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)`, then `submit` and `staging.mapAsync(GPUMapMode.READ)`.
:::

:::quiz[🧠 Quiz 7-4]
**1. Which usage flags does the output buffer `C` need in GPU vector addition?**
- [x] `STORAGE | COPY_SRC`
- [ ] `STORAGE | MAP_READ`
- [ ] `COPY_DST | MAP_READ`

> Explanation: `C` is written by the shader (STORAGE) and copied to a mappable staging buffer (COPY_SRC); `STORAGE` cannot be combined with `MAP_READ`.

**2. For length `N = 1000` and `@workgroup_size(64)`, how many workgroups should be dispatched?**
- [x] 16
- [ ] 15
- [ ] 1000

> Explanation: `Math.ceil(1000 / 64) = 16`, giving 1024 invocations; the first 1000 process data and the rest return via the bounds check.

**3. Why create an extra `staging` buffer before `mapAsync`?**
- [x] `STORAGE` and `MAP_READ` usages are incompatible, so results must first be copied into a mappable buffer
- [ ] Because the GPU can only handle buffers smaller than 64 elements
- [ ] Because `writeBuffer` requires a staging buffer

> Explanation: WebGPU forbids `STORAGE` and `MAP_READ` on the same buffer; copy into a `COPY_DST | MAP_READ` staging buffer and then call `mapAsync(GPUMapMode.READ)`.
:::

:::try[🧪 Try It]
Turn the vector addition in 7-4 into **vector subtraction** and **element-wise multiplication** by changing only the operator on the `c[i]` line; then deliberately set `N` to 65, 127 and 256, checking that dispatch counts and bounds checks are all correct. If your environment allows, swap `@workgroup_size(64)` for 32 and 128 and compare the resulting workgroup counts.
:::

:::challenge[🔥 Challenge]
Extend 7-4 into a first version of a **vector dot product**: with one workgroup, have each invocation compute `A[i] * B[i]` into a `var<workgroup>` array, synchronise with `workgroupBarrier()`, then let `tid == 0` accumulate the block sum into `partial[workgroup_id.x]`. Think about what extra step is needed to sum all `partial` values into a single answer when `N` exceeds what one workgroup can handle.
:::

:::key[🔑 Key Terms]
**Compute pipeline**: a pipeline with only the `@compute` stage, triggered by `dispatchWorkgroups`. **Workgroup**: a group of invocations in the dispatch grid sharing `var<workgroup>` memory. **Invocation**: a single parallel thread of a compute shader. **`@workgroup_size`**: declares the thread dimensions of one workgroup. **`global_invocation_id`**: `workgroup_id * workgroup_size + local_invocation_id`, commonly used as an array index. **`workgroupBarrier()`**: a synchronisation point rendezvousing a workgroup and guaranteeing shared-memory visibility. **Uniform control flow**: a control path executed by all invocations, where barriers must reside. **Staging buffer**: a buffer with `MAP_READ` usage used to copy GPU results back to the CPU.
:::

:::exam[🏆 Exam: Chapter 7]
**1. Where is the graphics rasterisation stage in a compute pipeline?**
- [x] Nowhere; the compute pipeline has no rasterisation or other fixed-function stages
- [ ] Automatically inserted before `@compute`
- [ ] Controlled by the third argument of `dispatchWorkgroups`

> Explanation: The compute pipeline has only the programmable `@compute` stage, deliberately removing vertex assembly, rasterisation and blending in exchange for general-purpose parallel computation.

**2. Which field in `device.createComputePipeline`'s descriptor specifies the shader entry point?**
- [x] `compute`
- [ ] `vertex`
- [ ] `fragment`

> Explanation: Compute pipelines use `compute: { module, entryPoint }`; `vertex` and `fragment` belong to render pipelines.

**3. `@compute @workgroup_size(128)` with `dispatchWorkgroups(4)` launches how many invocations?**
- [x] 512
- [ ] 128
- [ ] 4

> Explanation: 4 workgroups × 128 invocations = 512.

**4. What does `@builtin(local_invocation_id)` represent?**
- [x] This invocation's index within its workgroup
- [ ] Its global index across the entire dispatch grid
- [ ] The workgroup's index in the grid

> Explanation: `local_invocation_id` ranges over `0..workgroup_size-1` within a workgroup; the global index is `global_invocation_id` and the group index is `workgroup_id`.

**5. What is WebGPU's maximum total invocations per workgroup?**
- [x] 256
- [ ] 64
- [ ] 1024

> Explanation: The spec caps one workgroup at 256 invocations (per-dimension maxima X=256, Y=256, Z=64 with product ≤ 256); 64, 128 and 256 are common choices.

**6. What visibility does a `var<workgroup>` variable have?**
- [x] Only invocations in the same workgroup
- [ ] Shared by all workgroups
- [ ] Readable and writable only by the host

> Explanation: The workgroup address space is private on-chip shared memory per workgroup, destroyed when the workgroup ends.

**7. Why can't `workgroupBarrier()` be placed in a branch entered by only some invocations?**
- [x] It violates uniform control flow and causes deadlock or compilation errors
- [ ] It silently disables the barrier while the program continues
- [ ] It halves the workgroup size

> Explanation: The barrier requires every invocation in the group to arrive; if some never enter the branch, others wait forever, and WGSL uniformity analysis catches this at compile time.

**8. In the "load → compute" shared-memory pattern, where should `workgroupBarrier()` go?**
- [x] After loading `tile` and before reading `tile`
- [ ] After reading `tile` and before writing `tile`
- [ ] Nowhere; the GPU synchronises automatically

> Explanation: The barrier guarantees all invocations finish writing `tile` before anyone starts reading, avoiding undefined data.

**9. Adding vectors of length `N = 1000` with `@workgroup_size(64)` and no bounds check, what happens?**
- [x] The last 24 invocations have out-of-range indices, potentially causing dropped out-of-bounds writes or logic errors
- [ ] Zero-filling happens automatically with no problem
- [ ] The GPU automatically changes workgroup size to 40

> Explanation: `16 × 64 = 1024 > 1000`, so surplus invocations have no matching element; add `if (i >= arrayLength(&c)) { return; }`.

**10. Why read results through a `staging` buffer (`COPY_DST | MAP_READ`)?**
- [x] `STORAGE` and `MAP_READ` are incompatible, so results must first be copied to a mappable buffer
- [ ] `STORAGE` buffers cannot be copied by `copyBufferToBuffer`
- [ ] `queue.submit()` only accepts staging buffers

> Explanation: WebGPU forbids `STORAGE` and `MAP_READ` on one buffer; copy with `copyBufferToBuffer` into staging, then `mapAsync(GPUMapMode.READ)`.
:::
