---
title: 'Profiling & Optimisation'
order: 9
level: 3
minutes: 20
summary: 'Build a measure-before-guessing performance mindset: distinguish CPU and GPU bottlenecks as well as bandwidth and compute limits, reduce submission costs through bind group and pipeline reuse, read GPU time with timestamp queries, and make informed trade-offs between workload, precision and flexibility.'
---

:::note[📌 Chapter Overview]
Writing a WebGPU program that runs and writing one that runs smoothly are two different things. Starting from "measure first, edit second," this chapter teaches you to tell whether time is spent preparing commands on the CPU or executing shaders on the GPU, and whether memory bandwidth or arithmetic limits throughput; then how bind group and pipeline reuse eliminate per-frame overhead, how timestamp queries expose real GPU timeline data, and finally the common optimisation techniques and the trade-offs they demand.
:::

## 9-1 Locating Bottlenecks: CPU vs GPU, Bandwidth vs Compute

The most expensive mistake in optimisation is editing code before measuring. A frame's completion time is governed by two timelines: the **CPU timeline** handles simulation, resource management, command encoding and `queue.submit()`; the **GPU timeline** actually executes vertex, fragment and compute shaders. The two may overlap, but overall frame rate follows the slower one, just as a funnel's flow is set by its narrowest point. The first step is always to locate the bottleneck, not to guess which section "should" be slow.

A **CPU bottleneck** typically comes from recreating GPU objects every frame (`createBuffer`, `createBindGroup`, `createRenderPipeline`), too many `draw()` and `setBindGroup()` calls, calling `mapAsync()` mid-frame to wait for data, or garbage-collection stalls from many short-lived JS objects. Typical symptoms are high CPU usage, an idle GPU, and almost no change in frame time when resolution increases — because the GPU was never fed enough work.

A **GPU bottleneck** splits into "bandwidth-bound" and "compute-bound." The key metric is **arithmetic intensity**, defined as floating-point operations performed divided by bytes read and written; combined with the roofline model, it tells you which ceiling the workload hits. Vector addition, image blur and texture sampling do little arithmetic per byte and are usually bandwidth-bound; PBR lighting, ray tracing and matrix multiplication recompute heavily on the same data, have high arithmetic intensity and can genuinely become ALU-bound.

Three comparison experiments converge on the answer: record CPU submission time and GPU completion time together; halve the resolution — if frame time drops sharply, pixel work or bandwidth dominates; replace the shader with a minimal version doing almost no arithmetic — if time barely changes, the bottleneck is data movement, not computation. The code below separates the two timelines with `performance.now()` and `onSubmittedWorkDone()`:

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

`cpuSubmitMs` measures JS encoding and submission cost; `gpuWaitMs` includes queue waiting plus actual GPU execution — a coarse but useful upper bound. To isolate one pass's GPU time precisely you need the timestamp queries introduced in 9-3.

| Bottleneck type | Typical symptoms | Verifying experiment | Main countermeasure |
| --- | --- | --- | --- |
| CPU-bound | High CPU usage, idle GPU, resolution does not affect frame time | Frame time drops after reducing draw calls or caching resources | Reuse pipelines and bind groups, batch, avoid mid-frame sync |
| GPU bandwidth-bound | Time rises linearly with workload; lowering resolution or bit depth helps immediately | Reduce bytes read/written and check for proportional speedup | Compressed textures, f16, coalesced access, shared-memory reuse |
| GPU compute-bound | Lowering resolution helps little; simplifying formulas speeds it up | Swap expensive formulas for approximations and compare | Improve algorithm, lower precision, reduce divergence |
| Synchronisation wait | Regular spikes or hitches in frame time | Spikes vanish when removing `mapAsync` read-back | Double buffering, async read-back, staggered sampling frames |

:::tip[💡 Tip]
Record a **baseline** before optimising: resolution, device, scene content and average frame time. Then change one variable at a time and re-measure so you can be sure an improvement came from your edit rather than clock boosting or an accidentally simpler scene.
:::

:::warning[⚠️ Common mistakes]
`queue.submit()` is asynchronous; when it returns, the GPU has often barely started. Wrapping submit in `performance.now()` and calling the result "GPU execution time" severely underestimates it; conversely, `onSubmittedWorkDone()` also includes queue waiting and is not pure GPU time — interpret the two together.
:::

:::example[📝 Example 1: Which timeline owns the frame time?]
**Question**: A scene targets 60 FPS (16.7 ms per frame). Measured `cpuSubmitMs` averages 12.4 ms and `gpuWaitMs` 3.1 ms; lowering resolution from 1920×1080 to 960×540 changes total frame time only to 15.6 ms. Identify the bottleneck and propose two improvements.

**Steps**:

1. Compare timelines: CPU submission at 12.4 ms is close to the 16.7 ms budget while GPU wait is only 3.1 ms, so CPU is clearly slower.
2. Cross-check: halving resolution cuts pixels to a quarter yet saves only ~1 ms, consistent with "the GPU was never saturated."
3. Look for common CPU costs: creating bind groups per frame, recreating pipelines, excess draw calls or synchronous read-back.
4. Propose fixes: cache and reuse GPU objects; reduce per-frame command count.

**Answer**: The bottleneck is CPU, not GPU. One fix is to create `GPUBindGroupLayout`, `GPUPipelineLayout` and pipelines once at initialisation and only switch bind groups per frame (see 9-2); another is batching or instancing to reduce draw calls, and verifying there is no mid-frame `mapAsync()` wait.
:::

:::example[📝 Example 2: Reading blur convolution through arithmetic intensity]
**Question**: An engineer compares 3×3 and 7×7 Gaussian blur; both load image tiles into `var<workgroup>` shared memory before convolution, so each image is read from global memory only once. The 7×7 version performs about five times more multiply-adds, yet frame time rises only ~20%. Explain and say what to prioritise next.

**Steps**:

1. Global memory traffic is nearly identical because shared memory reuse means one read and one write per tile.
2. Five times the multiply-adds but only 20% more time means ALU is not the dominant cost; much time is still spent moving data and on fixed overhead.
3. In arithmetic-intensity terms, 7×7 raises operations per byte but has not broken through the bandwidth ceiling, so time is still governed by bytes moved.
4. Therefore the next most effective step is to reduce bytes read/written further, not to simplify the convolution formula.

**Answer**: A classic memory-bound signal. Rather than trimming multiply-adds, use a compressed texture format or f16 storage, coalesce channel accesses, or lower the processing resolution — these directly cut bytes and pay off far more than micro-tuning arithmetic.
:::

:::quiz[🧠 Quiz 9-1]
**1. Halving resolution leaves frame time almost unchanged. What is the most reasonable inference?**
- [x] The bottleneck is likely on the CPU or in a stage unrelated to pixels; the GPU is underused
- [ ] The bottleneck must be fragment shader arithmetic
- [ ] Bandwidth is fully saturated and resolution must be raised immediately

> Explanation: With a quarter of the pixels and no time change, per-pixel work is not the cost; check CPU submission, draw calls or synchronous waits.

**2. Which workload usually has the lowest arithmetic intensity and is most bandwidth-bound?**
- [x] Vector addition: one add per element while reading two and writing one `f32`
- [ ] 1024×1024 matrix multiplication: thousands of multiply-adds per output
- [ ] A ray-tracing kernel with many iterative bounces

> Explanation: Arithmetic intensity is operations divided by bytes; vector addition does one add per 12 bytes, far too low to saturate ALU.

**3. Which statement about `onSubmittedWorkDone()` is correct?**
- [x] It resolves when submitted work completes, but its duration includes queue waiting and is not pure GPU execution time
- [ ] It synchronously returns GPU time the moment `queue.submit()` is called
- [ ] It measures only CPU-side JavaScript encoding time

> Explanation: It waits for the queue to drain, so it reflects both CPU submission speed and GPU execution; isolating a single pass requires timestamp queries.
:::

## 9-2 Bind Group and Pipeline Reuse

WebGPU's `createRenderPipeline`, `createComputePipeline` and `createBindGroup` are not cheap: they involve shader compilation, state validation and descriptor allocation. Recreating them every frame quickly consumes the CPU timeline and creates garbage-collection pressure. The core optimisation principle is **move creation cost to initialisation and leave only lightweight switching in the frame**.

The easiest trap is `layout: 'auto'`. That convenience option infers a dedicated `GPUBindGroupLayout` for each pipeline; even if two pipelines have identical WGSL `binding` declarations, their layouts are distinct objects and cannot share a bind group. By explicitly creating a `GPUBindGroupLayout` and `GPUPipelineLayout` and passing them to every pipeline that should share resources, bind groups become directly reusable and pipeline switches need no re-binding.

Go further by layering resources into bind groups **by update frequency**: group 0 holds camera, lights and shared samplers that stay constant for the frame or even the whole scene; group 1 holds per-material textures and material parameters; group 2 holds per-object model matrices. At render time set group 0 once and switch only groups 1 or 2 at material/object boundaries, shrinking command buffer size and CPU call count substantially.

Remember bind groups are **immutable**: their resource entries cannot be modified after creation. To update a uniform value, update the underlying buffer (optionally with `hasDynamicOffset` or a ring-buffer layout) rather than rebuilding the bind group. Pipelines also benefit from caching: key an instance by shader module plus render state, and build with `createRenderPipelineAsync()` at startup to avoid stalling the main thread with compilation.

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

Here `opaquePipeline` and `cutoutPipeline` share one `pipelineLayout`, so the same `sharedBindGroup` can be handed to both without creating a duplicate.

| Layer | Update frequency | Typical content | Benefit |
| --- | --- | --- | --- |
| group 0 | Once per frame or less | Camera matrices, global lights, shared samplers | One bind across the whole scene |
| group 1 | Per material switch | Texture views, material parameters, blend settings | Reused among objects sharing a material |
| group 2 | Per object switch | Model matrices, instance offsets, dynamic offsets | One bind group serving many objects via offsets |
| Pipeline cache | Initialisation or first use | Shader module + render state combinations | Avoids compilation during frames |

:::tip[💡 Tip]
Put least-changing resources in group 0 and most-changing in group 2, and declare pipelines with bind groups in the order 0 → 1 → 2. Most implementations cache earlier groups most effectively, and ordered updates do less invalidating work.
:::

:::warning[⚠️ Common mistakes]
Assuming that structurally identical layouts inferred by `layout: 'auto'` are interchangeable — passing pipeline A's bind group to pipeline B fails validation. And calling `createBindGroup()` every frame just to change one uniform value; instead keep the bind group and write into the buffer it points to, or use dynamic offsets.
:::

:::example[📝 Example 1: Estimating creation counts before and after reuse]
**Question**: A scene has 1000 objects and 20 materials sharing one set of camera parameters. Compare the number of `createBindGroup()` calls per frame when creating one bind group per object versus using three frequency layers with caching.

**Steps**:

1. Without reuse: one full bind group per object = 1000 `createBindGroup()` calls per frame.
2. Three layers: group 0 shared across the scene (1 call); group 1 cached per material (up to 20 calls); group 2 with model matrices in one large buffer addressed by dynamic offset (1 bind group).
3. Total = 1 + 20 + 1 = 22 at initialisation or cache miss; 0 new creations per frame thereafter, only `setBindGroup` and offset updates.
4. Comparison: from 1000 allocations per frame to nearly zero, dramatically cutting CPU submission time.

**Answer**: 1000 per frame originally; with three-layer grouping and caching, 0 new bind groups per frame in steady state (about 22 created once), leaving roughly 1000 `setBindGroup(2, ...)` or offset updates, which are far cheaper than object creation.
:::

:::example[📝 Example 2: Can two pipelines share a bind group?]
**Question**: A developer created `pipelineA` and `pipelineB` with `createRenderPipeline({ layout: 'auto', ... })`; their WGSL modules have nearly identical `@group(0)` bindings except one `@binding(3)` type. Can a bind group created from `pipelineA.getBindGroupLayout(0)` be given directly to `pipelineB`? How to enable sharing?

**Steps**:

1. `layout: 'auto'` generates a separate layout object for each pipeline; they are not the same `GPUBindGroupLayout`.
2. Even for identical bindings, WebGPU checks compatibility by layout object identity, so they cannot be mixed directly.
3. Here the bindings actually differ, so inferred layouts necessarily differ.
4. Fix: explicitly create one `GPUBindGroupLayout` satisfying both and build both pipelines with the same `GPUPipelineLayout`.

**Answer**: No, they cannot share. Create explicit `GPUBindGroupLayout` and `GPUPipelineLayout` objects and set `layout` to that `pipelineLayout`; if the binding sets genuinely differ, put common bindings in group 0 and differing ones in group 1 so group 0's bind group stays reusable.
:::

:::quiz[🧠 Quiz 9-2]
**1. Why can't two pipelines both using `layout: 'auto'` usually share a bind group?**
- [x] Each pipeline infers its own independent `GPUBindGroupLayout` object, and compatibility is by object identity
- [ ] Because `auto` mode forbids creating bind groups
- [ ] Because WGSL forbids two pipelines from using the same binding numbers

> Explanation: `layout: 'auto'` creates a dedicated layout per pipeline; sharing requires explicitly creating and passing one `GPUBindGroupLayout` / `GPUPipelineLayout`.

**2. What is the best way to update a camera matrix in a uniform buffer?**
- [x] Write into the existing buffer and keep the original bind group
- [ ] Rebuild the bind group each frame pointing to a new buffer
- [ ] Rebuild the entire render pipeline to update the descriptor

> Explanation: A bind group is immutable but the buffer it references can be updated; dynamic offsets or ring buffers also prevent in-frame overwrite conflicts.

**3. When layering by update frequency, which layer usually holds per-object model matrices?**
- [x] The most frequently updated layer, e.g. group 2, with dynamic offsets
- [ ] Group 0 alongside camera matrices
- [ ] Hardcoded into the shader source

> Explanation: Model matrices change per object, so placing them in the outermost group with dynamic offsets lets one bind group serve all objects cheaply.
:::

## 9-3 Timestamp Queries and Performance Measurement

CPU-side `performance.now()` tells you how long passes between "submit commands" and "wait for GPU completion," but cannot answer "how many milliseconds did this one compute pass actually take?" **Timestamp queries** are WebGPU's GPU-timeline measurement mechanism: write a timestamp at the start and end of a pass, subtract, and you get that pass's real GPU execution interval, free of CPU queueing delay.

It is an **optional feature**, not guaranteed on all devices. Check `adapter.features.has('timestamp-query')` and explicitly request it via `requestDevice({ requiredFeatures: ['timestamp-query'] })`; if unavailable, degrade gracefully to CPU-side timing or skip measurement rather than crashing. Some browsers quantise or add noise to timestamps for security reasons, so values suit relative comparisons on one device rather than absolute cross-hardware benchmarks.

The measurement flow has four fixed steps: create a `GPUQuerySet` (`type: 'timestamp'`, `count` = number of timestamps); specify write indices in `timestampWrites` of `beginComputePass()` or `beginRenderPass()`; `encoder.resolveQuerySet()` into a buffer with `QUERY_RESOLVE` usage; then `copyBufferToBuffer()` into a mappable readback buffer and `mapAsync()` after `submit()` to read a `BigUint64Array`. Each timestamp is 8 bytes in nanoseconds.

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

To measure multiple passes, set `count` to `2 × number of passes` and assign non-overlapping `beginningOfPassWriteIndex` / `endOfPassWriteIndex` pairs. Always subtract as `BigInt` before converting to `Number`, to avoid losing precision when converting large absolute nanosecond timestamps to floating point first.

| Comparison | CPU `performance.now()` | GPU timestamp query |
| --- | --- | --- |
| What it measures | Wall-clock time to submit and await completion | Pass execution interval on the GPU timeline |
| Includes queueing delay? | Yes | No |
| Granularity | Whole submit or frame | Single render / compute pass |
| Requirements | None | `timestamp-query` feature and `GPUQuerySet` |
| Main limitation | Cannot isolate internal GPU stages | Optional, possibly quantised, needs readback buffer |

:::tip[💡 Tip]
Wrap measurement in a toggleable profiler module: enable timestamp queries in development and print each pass's duration, and automatically degrade in production based on `adapter.features`. You keep full diagnostic capability without throwing exceptions on unsupported devices.
:::

:::warning[⚠️ Common mistakes]
Do not `mapAsync()` timestamp read-back every frame. Mapping forces the CPU to wait for GPU completion — hand-building a synchronisation bottleneck and distorting the very measurement you take. Sample every fixed number of frames instead, or rotate several readback buffers so the GPU stays saturated.
:::

:::example[📝 Example 1: Combining CPU and GPU numbers to read a frame]
**Question**: A frame takes 16.7 ms total. Timestamp queries show compute pass 7.8 ms, render pass 2.4 ms and other passes ~0.5 ms; CPU-side `cpuSubmitMs` is 3.2 ms. Explain why GPU work totals ~10.7 ms yet the frame is 16.7 ms.

**Steps**:

1. Sum GPU passes: 7.8 + 2.4 + 0.5 = 10.7 ms, below the 16.7 ms budget.
2. CPU submission is 3.2 ms, also below budget, so neither side is simply overloaded.
3. Common sources of the remaining ~6 ms: vsync waiting, browser compositing and presentation latency, or CPU simulation and resource preparation outside submit.
4. Conclusion: to reduce power or gain headroom, trimming the 7.8 ms compute pass helps; to raise update rate, also inspect the presentation pipeline and simulation cost.

**Answer**: GPU work is ~10.7 ms and CPU submission 3.2 ms, and they can overlap, so neither is the bottleneck — most likely vsync throttling or CPU work outside submit. The value of timestamp queries is ruling out the false assumption "the GPU is slow" and pointing attention to the truly unoptimised section.
:::

:::example[📝 Example 2: Troubleshooting abnormal timestamp read-back]
**Question**: After enabling timestamp queries, both `times[0]` and `times[1]` read back as 0, or `times[1]` is smaller than `times[0]`. List three possible causes and how to check each.

**Steps**:

1. Check `adapter.features.has('timestamp-query')` is true and `requestDevice` actually included `requiredFeatures`; without the feature, timestamps are never written.
2. Check `querySet.count` and `beginningOfPassWriteIndex` / `endOfPassWriteIndex` are in range and not duplicated or reversed.
3. Confirm `resolveQuerySet()`'s `firstQuery`, `queryCount` and destination buffer size (`queryCount × 8` bytes) are correct, and `resolveBuffer` has `QUERY_RESOLVE` usage.
4. Also note some browsers quantise or mask timestamps; if the implementation provides no valid values, fall back to relative comparison or CPU timing.

**Answer**: Verify feature enablement, index/count settings, resolve destination and usage, then browser timestamp precision restrictions. Most "all zeros" cases come from forgetting `requiredFeatures` or omitting `resolveQuerySet()`.
:::

:::quiz[🧠 Quiz 9-3]
**1. What is the required step before using timestamp queries?**
- [x] Confirm `adapter.features.has('timestamp-query')` and request the feature in `requestDevice`
- [ ] Just declare `@builtin(timestamp)` in the shader
- [ ] No check needed; all WebGPU devices guarantee support

> Explanation: `timestamp-query` is optional: query adapter capability and request it explicitly when creating the device, or a timestamp `GPUQuerySet` cannot be created.

**2. What is the correct flow to obtain timestamp values from a `GPUQuerySet`?**
- [x] `resolveQuerySet()` → copy to a mappable buffer → `mapAsync()` and read as `BigUint64Array`
- [ ] Call `querySet.read()` directly for milliseconds
- [ ] Synchronously read `querySet` immediately after `queue.submit()`

> Explanation: `GPUQuerySet` cannot be read directly by the CPU; resolve into a `QUERY_RESOLVE` buffer, then copy and map to read 64-bit nanosecond integers.

**3. Why subtract timestamps as `BigInt` before converting to `Number`?**
- [x] To avoid losing precision when converting large absolute nanosecond timestamps to floating point first
- [ ] Because `BigUint64Array` can only store strings
- [ ] Because WebGPU mandates 32-bit integer timestamps

> Explanation: Timestamps are 64-bit nanosecond integers; converting to `Number` first exceeds the 53-bit exact-integer range, so subtract as `BigInt` then divide by 1e6.
:::

## 9-4 Common Optimisations and Their Trade-offs

With measurements in hand you can target the cause. Common techniques fall into three groups: **reduce work** (lower resolution, cut overdraw, simplify shader formulas), **reduce data movement** (compressed textures, f16 storage, coalesced access, shared-memory tiling), and **reduce CPU overhead** (reuse pipelines and bind groups, batching, instancing, avoiding synchronous read-back). The key is matching the technique to the bottleneck found in 9-1 — aggressively simplifying ALU in bandwidth-bound code yields almost nothing.

Take data reuse as an example: matrix multiplication or image convolution that repeatedly fetches the same data from global memory quickly exhausts bandwidth; loading a tile into `var<workgroup>` lets all invocations in the group read from low-latency shared memory, cutting global reads by an order of magnitude. The WGSL below computes matrix multiplication with 16×16 tiles, using `workgroupBarrier()` between loading and reading:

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

Every optimisation has a cost, and trade-offs are unavoidable. Halving precision saves bandwidth but can introduce banding or numerical instability, and using the `f16` type in WGSL requires the `shader-f16` feature (while `float16x2` / `float16x4` vertex formats and `rgba16float` textures work in base WebGPU); a depth pre-pass suppresses overdraw at the cost of an extra geometry pass; shared memory saves bandwidth but adds synchronisation and bank-conflict complexity; batching reduces draw calls but makes individual object updates less flexible. Thermal behaviour on low-power devices, mobile bandwidth and long-term maintainability also matter.

| Technique | Target bottleneck | Main benefit | Required trade-off |
| --- | --- | --- | --- |
| Reuse pipelines & bind groups | CPU-bound | Eliminates per-frame creation and validation | Requires planning layouts and cache keys |
| Instancing / batching | CPU-bound | Cuts draw calls sharply | Less flexibility for per-object materials/updates |
| Shared-memory tiling | GPU bandwidth-bound | Reduces global memory reads | Adds synchronisation, consumes workgroup memory |
| f16 / compressed textures | GPU bandwidth-bound | Halves data volume or more | Lower precision/quality; check feature support |
| Depth pre-pass | Overdraw | Skips expensive fragment shading on hidden pixels | Extra geometry and depth-write pass |
| Lower / dynamic resolution | Pixel- or bandwidth-bound | Scales pixel work proportionally | Reduced sharpness; needs good upsampling |

:::tip[💡 Tip]
Follow a fixed order: measure and record a baseline → remove obvious CPU waste (recreating resources, synchronous read-back) → choose a technique targeting the confirmed GPU bottleneck → only then micro-tune shader instructions. Re-run the same measurement after each step to confirm a real gain.
:::

:::warning[⚠️ Common mistakes]
Premature optimisation often hurts more than no optimisation: without confirming the bottleneck, converting AoS to SoA or forcing shared memory can introduce bank conflicts and extra barriers, making code slower and harder to read. Every optimisation must be backed by before/after measurements and must not break correctness.
:::

:::example[📝 Example 1: Should you add a depth pre-pass?]
**Question**: A scene has many opaque buildings occluding one another, with expensive PBR lighting in the fragment shader. Timestamp queries show the render pass takes 14 ms and roughly 65% of fragments are eventually occluded. The engineer considers a depth pre-pass (depth-only first, then shade with `depthCompare: 'equal'`). Analyse whether it is worthwhile.

**Steps**:

1. Identify the cost: occluded fragments still execute full PBR shading — waste from overdraw.
2. Estimate benefit: culling most occluded fragments sharply reduces fragment shading invocations.
3. Estimate cost: one extra vertex processing and depth-write pass, plus two passes and extra pipeline state.
4. Decide: current fragment cost is very high (14 ms) with heavy occlusion, so the benefit likely outweighs the geometry cost; with simple geometry and cheap shading it might not pay off.

**Answer**: Worth trying and verifying by measurement. If total render time (pre-pass + shading pass) falls below the original 14 ms, it is a net gain; combine with front-to-back sorting of opaque objects and appropriate depth clipping to maximise culling. Re-evaluate for simple or lightly shaded scenes — it is not a universal fix.
:::

:::example[📝 Example 2: f16 precision and compatibility trade-off]
**Question**: A particle simulation stores positions and velocities in `array<f32>` and is bandwidth-bound. The team wants to halve the buffer with f16 but worries about accumulation error and device compatibility. Propose a design balancing bandwidth and precision.

**Steps**:

1. Separate storage from computation: storing grid values in f16 saves half the bandwidth, but long-term position accumulation risks error build-up.
2. Layer it: store position and velocity in f16 (or `float16x2` / `float16x4` vertex formats, `rgba16float` textures), promote to f32 in registers for integration, and convert back to f16 on write.
3. Check feature support: using the `f16` type directly in WGSL requires checking `device.features.has('shader-f16')` and requesting it in `requestDevice`; f16 vertex/texture formats need only base WebGPU.
4. Verify visual quality: compare positional drift after long simulations; if needed keep velocity in f16 and position in f32.

**Answer**: A hybrid "f16 storage, f32 computation" design halves bandwidth while keeping f32 accumulation precision, and checks whether `shader-f16` is needed based on the form of f16 used. Measure visual and numerical drift to confirm the trade-off is acceptable — do not sacrifice simulation stability for bandwidth.
:::

:::quiz[🧠 Quiz 9-4]
**1. For a shader confirmed to be bandwidth-bound, which change is most likely to help noticeably?**
- [x] Reuse tiles via `var<workgroup>` shared memory or use f16 to cut read/write bytes
- [ ] Unroll loops to reduce branches without changing memory accesses
- [ ] Add more draw calls to subdivide work

> Explanation: Bandwidth-bound cost is set by bytes moved; reducing global traffic or improving reuse treats the cause, while pure ALU efficiency gains little.

**2. What is the main trade-off of a depth pre-pass?**
- [x] An extra geometry and depth-write pass in exchange for avoiding expensive shading of occluded fragments
- [ ] Higher precision for lower bandwidth
- [ ] More CPU bind groups for less GPU memory

> Explanation: A depth pre-pass lets later passes skip hidden pixels; it pays off when fragment shading is expensive and occlusion high, otherwise it may not.

**3. What is required to use the `f16` type directly in WGSL source?**
- [x] The device must support and request the `shader-f16` feature
- [ ] Nothing; `f16` is a mandatory core WGSL type
- [ ] Simply set `f16: true` in `beginRenderPass`

> Explanation: WGSL's `f16` type is optional and requires `shader-f16`; meanwhile `float16x2` / `float16x4` vertex formats and `rgba16float` textures work in base WebGPU — do not confuse the two.
:::

:::try[🧪 Try It]
Pick a compute or rendering program you wrote earlier, measure and record a baseline (resolution, frame time, `cpuSubmitMs`). Then apply the three comparison experiments from 9-1 to locate the bottleneck: lower resolution, simplify the shader, and remove resources recreated each frame. If the device supports `timestamp-query`, add the measurement from 9-3, list each pass's GPU time and check it against your guess.
:::

:::challenge[🔥 Challenge]
Implement a 1024×1024 matrix multiplication: first write a WGSL kernel reading each element directly from global memory and measure it; then switch to the 16×16 `var<workgroup>` tiled version from 9-4 and re-measure on the same input. Compare GPU time and estimated bandwidth, and try `TILE` sizes of 8, 16 and 32 to see how shared-memory capacity and synchronisation cost affect results. Record the best setting you find and why.
:::

:::key[🔑 Key Terms]
**Bottleneck**: the slowest link limiting overall performance, on either the CPU or GPU timeline. **Arithmetic intensity**: operations divided by bytes read/written, distinguishing bandwidth-bound from compute-bound. **Roofline model**: a performance chart comparing arithmetic intensity against hardware bandwidth and compute ceilings. **Overdraw**: shading the same pixel more than once, often due to occlusion. **Bind group reuse**: sharing resource bindings across pipelines via an explicit layout. **Timestamp query**: an optional feature measuring pass intervals on the GPU timeline. **Dynamic offset**: switching buffer offsets without changing the bind group. **Tiling**: loading data in small blocks into workgroup shared memory for reuse. **f16**: 16-bit floating point saving bandwidth at the cost of precision and requiring `shader-f16` when used as a WGSL type.
:::

:::exam[🏆 Exam: Chapter 9]
**1. What should the first step of an optimisation workflow be?**
- [x] Measure and locate the bottleneck, establishing a comparable baseline
- [ ] Immediately rewrite all shaders in f16
- [ ] Raise resolution first to test hardware limits

> Explanation: Optimising without measurement targets the wrong place; a baseline and bottleneck analysis give every later step a clear goal and verification criterion.

**2. In a 16.7 ms frame, `cpuSubmitMs` is 13 ms and `gpuWaitMs` is 3 ms. What is the most likely bottleneck?**
- [x] CPU-bound; reduce per-frame GPU object creation and draw calls
- [ ] GPU compute-bound; simplify the fragment shader
- [ ] Insufficient display refresh rate; no code change needed

> Explanation: CPU command preparation consumes most of the budget while GPU has headroom; start with CPU-side techniques like reusing pipelines/bind groups and batching.

**3. How is "arithmetic intensity" defined?**
- [x] Floating-point operations performed ÷ bytes read and written
- [ ] GPU clock ÷ memory capacity
- [ ] Vertex count ÷ triangle count

> Explanation: Arithmetic intensity describes how much computation happens per byte moved, the key metric in the roofline model for distinguishing bandwidth- and compute-bound workloads.

**4. Which workload is most likely compute-bound?**
- [x] Matrix multiplication performing thousands of multiply-adds per output element
- [ ] Vector addition doing one add per element
- [ ] Simply copying a texture colour to the screen

> Explanation: Matrix multiplication does heavy arithmetic on little data, with high arithmetic intensity that can saturate ALU; the others do minimal work per byte and are bandwidth-bound.

**5. Why is `layout: 'auto'` unfavourable for bind group reuse?**
- [x] It infers a separate layout per pipeline, preventing bind groups from being shared across pipelines
- [ ] It automatically disables `createBindGroup`
- [ ] It allows only one binding

> Explanation: Only by explicitly creating a shared `GPUBindGroupLayout` and `GPUPipelineLayout` can multiple pipelines use the same bind group.

**6. How should you update uniform contents after a bind group is created?**
- [x] Update the buffer it points to, or use dynamic offsets
- [ ] Call `bindGroup.update()` to replace entries
- [ ] Destroy and recreate the bind group

> Explanation: Bind groups are immutable but their underlying buffers are updateable; dynamic offsets let one bind group serve different data ranges without recreation.

**7. When layering resources by update frequency, what typically goes in group 0?**
- [x] Scene-wide, least-changing camera and global light parameters
- [ ] Per-object model matrices
- [ ] A scratch buffer recreated every frame

> Explanation: Least-changing resources belong in the innermost group 0, bound once per frame; high-frequency data like model matrices goes in outer groups with dynamic offsets.

**8. What are the unit and type of timestamps in timestamp queries?**
- [x] Nanoseconds, represented as 64-bit unsigned integers (`BigUint64`)
- [ ] Milliseconds, as 32-bit floats
- [ ] Frame counts, as strings

> Explanation: Each timestamp resolved by `resolveQuerySet()` is 8 bytes in nanoseconds; read with `BigUint64Array`, subtract as `BigInt`, then convert to milliseconds.

**9. Why is `mapAsync()` every frame discouraged for timestamp read-back?**
- [x] Mapping forces the CPU to wait for GPU completion, creating a sync bottleneck and distorting measurement
- [ ] It invalidates the `GPUQuerySet` automatically
- [ ] Browsers prohibit reading twice in one frame

> Explanation: Frequent read-back destroys CPU/GPU overlap and skews results; sample periodically or rotate multiple readback buffers.

**10. Which statement about optimisation trade-offs is most accurate?**
- [x] Every technique has a cost; choose according to the confirmed bottleneck and verify net gain with measurements
- [ ] All optimisations improve quality, bandwidth and CPU speed simultaneously with no trade-offs
- [ ] Applying more techniques always makes performance better

> Explanation: f16 trades precision, depth pre-pass trades geometry cost, shared memory trades synchronisation complexity; only bottleneck-targeted, measured changes truly help.
:::
