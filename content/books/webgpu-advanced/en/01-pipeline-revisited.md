---
title: 'The Render Pipeline Revisited & Performance Mindset'
order: 1
level: 3
minutes: 20
summary: 'Review the complete data flow of the WebGPU render pipeline and WGSL shaders, understand state management through bind groups and pipeline layouts, build a mental model of GPU parallelism, latency and throughput, and prepare an advanced learning path and debuggable development environment.'
---

:::note[📌 Chapter Overview]  
Over the past year you have learned to draw triangles and cubes with WebGPU. The next question is: "why is it fast, and why is it sometimes not?" This chapter first takes the render pipeline apart from start to finish, then clarifies how bind groups and pipeline configurations manage state, builds a mental model of GPU parallelism, latency and throughput, and finally lays out the learning path for the ten chapters ahead along with a development environment you can actually debug.  
:::


## 1-1 From Beginner to Advanced: The Pipeline in Full

In the introductory stage, fewer than fifty lines of JavaScript are enough to put a spinning triangle on screen: obtain an adapter and device, configure the canvas presentation format, compile a WGSL shader, create a render pipeline, and call `draw(3)` inside a render pass. That route is enough to see a result, but it also invites a misleading picture of WebGPU as a black box where "vertices go in, colours come out." The first step into the advanced material is to open that box and see how data flows through every programmable and fixed-function stage, and which states are frozen the moment a pipeline is created.

A WebGPU **render pipeline** is an immutable object: it packages the vertex input format, shader modules and entry points, primitive topology, clipping and rasterisation settings, depth-stencil state, blending and output attachment formats into one unit. Unlike WebGL's model of "mutating global state at any time," WebGPU requires you to create the corresponding `GPURenderPipeline` before drawing; the driver validates and compiles it up front, so state transitions at runtime are cheaper and behaviour is more predictable. In other words, a pipeline is not a sequence of instructions that take effect immediately — it is a pre-filled configuration table.

From a data-flow perspective, a frame passes through the following stages in order:

| Stage                         | Main work                                                                                      | Programmable        | Corresponding setting                  |
| ----------------------------- | ---------------------------------------------------------------------------------------------- | ------------------- | -------------------------------------- |
| Vertex input assembly         | Read vertex data according to `arrayStride` and `attributes` in `vertex.buffers`               | No                  | `GPUVertexBufferLayout` in JS          |
| Vertex shader                 | Runs once per vertex, computes clip-space position and outputs interpolated data               | Yes                 | WGSL `@vertex` function                |
| Primitive assembly & clipping | Forms triangles according to topology, performs view-frustum clipping and perspective division | No                  | `primitive.topology` in JS             |
| Rasterisation                 | Converts triangles into covered fragments and interpolates vertex outputs                      | No                  | `cullMode`, `frontFace`                |
| Fragment shader               | Runs once per fragment, computes the final colour                                              | Yes                 | WGSL `@fragment` function              |
| Depth/stencil & blending      | Decides which fragments survive the depth test, then blends with existing attachment colours   | Partly configurable | `depthStencil`, `blend`                |
| Output attachment             | Writes to the colour attachment and finally presents to the canvas                             | No                  | Attachment description in `renderPass` |

Only the vertex and fragment stages are controlled by WGSL; everything else is fixed-function behaviour configured by the pipeline descriptor. This is the dividing line of advanced study: at the beginner level a shader is treated as "a function that returns a colour," while at the advanced level you must also arrange how vertex outputs are interpolated, how depth is tested, and how attachments are read and written so the entire pipeline cooperates.

Below is the smallest useful WGSL example showing how the vertex and fragment shaders hand off through a `VertexOut` struct and read an MVP matrix from a uniform buffer at `@group(0) @binding(0)`:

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

With a shader and pipeline in place, you still need to say "when to draw, and where." `GPUCommandEncoder` opens a render pass with `beginRenderPass`, specifying the colour attachment (usually `context.getCurrentTexture().createView()`), `loadOp` and `storeOp` in the descriptor; then you call `setPipeline`, `setBindGroup`, `setVertexBuffer` in order, and finally `draw`. All commands are recorded into a command buffer and submitted to the GPU queue in one go with `device.queue.submit([encoder.finish()])`. Understanding the division of labour — **creating a pipeline (one-time, immutable)** versus **encoding commands (repeated every frame)** — is the foundation of all later performance analysis.

:::tip[💡 Tip]  
Whenever pipeline behaviour is not what you expect, draw a data-flow diagram and align the boxes: "vertex input → vertex shader → rasterisation → fragment shader → attachment." Check that `vertex.buffers.attributes` matches the WGSL `@location` declarations one to one, then check that vertex outputs and fragment inputs agree in both `@location` number and type. The vast majority of pipeline validation errors can be located with this diagram.  
:::

:::warning[⚠️ Common mistakes]  
Treating WebGPU as a mutable state machine like WebGL and trying to change the blend mode or shader between `draw` calls. Once created, a WebGPU pipeline cannot be modified; any change to output format, topology or blending requires another pipeline object. Another frequent mistake is forgetting to transform vertex positions into clip space, which produces a blank screen with no validation error at all.  
:::

:::example[📝 Example 1: Ordering the pipeline stages and programmable points]  
**Question**: A program draws a coloured triangle. List in order the stages vertex data passes through from buffer to screen, and identify which stages are controlled by WGSL and which are set by the JS pipeline descriptor.

**Steps**:

1. Start at the input: the vertex buffer is read according to `arrayStride` and `attributes`.
2. Enter the first programmable stage: the vertex shader (`@vertex`) computes `@builtin(position)`.
3. Then the fixed functions: primitive assembly, clipping, perspective division and rasterisation, interpolating vertex outputs along the way.
4. Enter the second programmable stage: the fragment shader (`@fragment`) determines the colour.
5. Finally pass depth/stencil testing and blending, write to the colour attachment and present.

**Answer**: The order is "vertex input assembly → vertex shader → primitive assembly & clipping → rasterisation → fragment shader → depth/stencil & blending → output attachment." Only the vertex and fragment shaders are controlled by WGSL; input formats, topology, culling, depth and blending are all set by the JS pipeline descriptor and render pass.  
:::

:::example[📝 Example 2: Reading `@builtin(position)` versus `@location(0)`]  
**Question**: In the WGSL above, `VertexOut` has both `@builtin(position) clip` and `@location(0) color`. Explain the difference between them, and what happens if the fragment shader declares its parameter as `vec3f`.

**Steps**:

1. `@builtin(position)` is a built-in semantic: the vertex shader outputs clip-space coordinates used by rasterisation to decide which fragments the triangle covers; the same built-in read in the fragment shader holds window-space coordinates instead.
2. `@location(0)` is a user-defined interpolation channel, here carrying vertex colour to the fragment shader.
3. Vertex outputs and fragment inputs must agree in `@location` number and type for pipeline validation to succeed.

**Answer**: `clip` determines geometry position and coverage and is a built-in semantic; `color` is custom data interpolated across the triangle. If the fragment parameter is changed to `vec3f`, it no longer matches the `vec4f` vertex output, so pipeline creation raises a validation error; either change it back to `vec4f` or update both declarations consistently.  
:::

:::quiz[🧠 Quiz 1-1]  
**1. Which statement about WebGPU's `GPURenderPipeline` is correct?**

- [x] It is immutable once created; changing state or formats requires creating another pipeline
- [ ] A method can be called before each `draw` to switch the blend mode on the fly
- [ ] It only manages WGSL strings and does not involve depth or blending settings

> Explanation: The pipeline freezes input formats, shaders, topology, depth and blending together in exchange for up-front driver validation and lower runtime switching cost.

**2. Which stage is NOT controlled by a WGSL shader?**

- [x] Rasterisation
- [ ] Vertex shader
- [ ] Fragment shader

> Explanation: The programmable stages of the WebGPU render pipeline are vertex and fragment; rasterisation, clipping and primitive assembly are fixed functions configured by the pipeline descriptor.

**3. What is the correct order of commands inside a render pass?**

- [x] `setPipeline` → `setBindGroup` → `setVertexBuffer` → `draw` → `device.queue.submit`
- [ ] `draw` → `setPipeline` → `device.queue.submit` → `setBindGroup`
- [ ] `device.queue.submit` → `beginRenderPass` → `setPipeline` → `draw`

> Explanation: Pipeline and required resources must be set before issuing draw commands; the unified command buffer is submitted to the GPU only at the end via `queue.submit`.  
:::
## 1-2 State and Resources: Bind Groups and Pipeline Layouts

If the render pipeline decides "how to compute," a **bind group** decides "what data to compute with." Every `@group(n) @binding(m)` declaration in a shader is a resource slot that the CPU must fill; the types, visible stages and overall arrangement of those slots are described by a **bind group layout**, and a **pipeline layout** combines several bind group layouts by group number and attaches them to the pipeline. The three form a "declaration → layout → instance" hierarchy: the layout is a type contract, the bind group is a package filled with concrete buffers and textures, and the pipeline holds the layout to validate every `setBindGroup` call.

WebGPU lets you pass `layout: 'auto'` when creating a pipeline so the implementation infers the bind group layout. That is convenient for quick prototypes, but advanced development almost always benefits from **explicit layouts**: first, one pipeline layout can be shared across multiple pipelines so the same bind group can be reused directly; second, you can control `visibility` and `buffer.type` precisely, avoiding accidental write access to a read-only resource or exposing a resource to stages that do not need it; third, mismatches between shader and JS declarations are caught earlier.

| Resource type             | WGSL declaration                        | Bind group layout field                    | Typical visible stages                    |
| ------------------------- | --------------------------------------- | ------------------------------------------ | ----------------------------------------- |
| Uniform buffer            | `var<uniform>`                          | `buffer: { type: 'uniform' }`              | VERTEX / FRAGMENT / COMPUTE               |
| Read-only storage buffer  | `var<storage, read>`                    | `buffer: { type: 'read-only-storage' }`    | VERTEX / FRAGMENT / COMPUTE               |
| Read-write storage buffer | `var<storage, read_write>`              | `buffer: { type: 'storage' }`              | FRAGMENT / COMPUTE (disallowed in VERTEX) |
| Sampled texture           | `texture_2d<f32>`                       | `texture: { sampleType: 'float' }`         | VERTEX / FRAGMENT / COMPUTE               |
| Storage texture           | `texture_storage_2d<rgba8unorm, write>` | `storageTexture: { access: 'write-only' }` | FRAGMENT / COMPUTE                        |
| Sampler                   | `sampler`                               | `sampler: { type: 'filtering' }`           | VERTEX / FRAGMENT / COMPUTE               |

The JavaScript example below creates an explicit bind group layout, a pipeline layout and a bind group, then assembles them into a render pipeline:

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

The most important practical design decision is **grouping by update frequency**: camera matrices and time, which change every frame, go in group 0; per-material textures and samplers go in group 1; per-object model matrices go in group 2. At render time you call `setBindGroup(0, frameGroup)` once and switch groups 1 and 2 only at material and object boundaries. This keeps state changes aligned with actual changes, and lets multiple pipelines share the same set of bind groups as long as they share the same pipeline layout, without rebuilding a pipeline for every combination.

Also keep bind group lifetime in mind: once created, it captures the specific buffers and texture views present at that moment. To switch to a different texture you need a new bind group (or you must update the contents of the same `GPUBuffer`). Furthermore, any resource referenced by a bind group must not be destroyed while that bind group may still be in use, or validation/runtime errors will follow.

:::tip[💡 Tip]  
Split bind groups into three tiers — per frame, per material, per object — and share one pipeline layout across all pipelines. Even with hundreds of objects in a scene, each frame needs only one `setBindGroup(0, ...)`; the other tiers change only when they truly differ, making state management dramatically cleaner.  
:::

:::warning[⚠️ Common mistakes]  
The first common error is a mismatch between the bind group layout and the WGSL declaration — for example, the shader writes `var<storage, read_write>` while the layout specifies `read-only-storage`, or `visibility` omits a required stage; pipeline creation then fails validation. The second is creating a separate pipeline for "every material × every mesh," causing a pipeline explosion. If the shaders and output formats are the same, share the pipeline and swap only the bind group.  
:::

:::example[📝 Example 1: Planning bind groups by update frequency and counting calls]  
**Question**: A scene has 1 camera, 4 materials and 100 objects (each using one material). With group 0 / 1 / 2 split by frame / material / object, roughly how many `setBindGroup` calls are needed to render all 100 objects? What changes if all resources are packed into a single group 0?

**Steps**:

1. Group 0 (per frame): set once at the start of the frame — 1 call.
2. Group 1 (per material): if draws are sorted by material, switch once per material — 4 calls.
3. Group 2 (per object): each object has its own model matrix — 100 calls.
4. Total ≈ 1 + 4 + 100 = 105 calls.
5. With a single group, every object would need a bind group rebuilt or reset with all resources — at least 100 calls — plus repeated camera uploads every frame, with far less flexibility.

**Answer**: Splitting gives about 105 calls and uploads the camera uniform only once per frame. A single group also looks like roughly 100 calls on the surface, but cannot share per-frame data, is hard to reuse across pipelines, and forces rebuilding the entire bind group whenever one field changes. Moving model matrices into a storage buffer indexed by `instance_index` can push group 2 switches close to zero.  
:::

:::example[📝 Example 2: Deriving a bind group layout from WGSL]  
**Question**: A shader declares `@group(0) @binding(0) var<uniform> camera : Camera;` (used in VERTEX), plus `@group(0) @binding(1) var albedo : texture_2d<f32>;` and `@group(0) @binding(2) var samp : sampler;` (both used in FRAGMENT). Write the corresponding `entries` for `createBindGroupLayout`.

**Steps**:

1. Binding 0: uniform buffer visible in `GPUShaderStage.VERTEX`.
2. Binding 1: float sampled texture visible in `GPUShaderStage.FRAGMENT`.
3. Binding 2: filtering sampler visible in `GPUShaderStage.FRAGMENT`.
4. All three belong to group 0, so they go in the same `entries` array.

**Answer**: In order: `{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } }`, `{ binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }`, `{ binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }`. Any mismatch in binding number, resource type or visibility fails pipeline validation.  
:::

:::quiz[🧠 Quiz 1-2]  
**1. What role does a bind group layout play in WebGPU?**

- [x] It defines the types and visible stages of a set of bindings, acting as a type contract between the shader and JS resources
- [ ] It directly stores vertex and index data
- [ ] It submits command buffers to the GPU queue

> Explanation: The layout describes the resource kind and visible stage of each binding; the bind group supplies the concrete buffer / texture / sampler.

**2. Why do advanced projects prefer an explicit pipeline layout over `layout: 'auto'`?**

- [x] Layouts and bind groups can be shared across pipelines, and visibility and resource types can be controlled precisely
- [ ] Because `layout: 'auto'` was removed from the WebGPU specification
- [ ] Because automatic layouts prevent shaders from reading uniforms

> Explanation: Explicit layouts provide cross-pipeline reuse and a strict resource contract, reducing state changes and debugging cost; `'auto'` remains useful for prototypes.

**3. Which resource cannot be visible in the VERTEX stage?**

- [x] `var<storage, read_write>` (read-write storage buffer)
- [ ] `var<uniform>`
- [ ] `var<storage, read>`

> Explanation: WebGPU forbids vertex shaders from writing to storage buffers; read-write storage buffers are limited to FRAGMENT or COMPUTE stages.  
:::
## 1-3 The GPU Execution Model: Parallelism, Latency and Throughput

Producing the right result is only the first step; to make a program **fast**, you must think the way a GPU does. A CPU excels at low **latency**: completing one fairly complex operation in a few cycles, with branch prediction and out-of-order execution all aimed at finishing a single thread sooner. A GPU excels at high **throughput**: running thousands of threads concurrently, each doing a small piece of work, trading massive parallelism for total output per unit time. Each invocation of a `@vertex` or `@fragment` entry point in WGSL is called an **invocation**; the hardware packs invocations into a warp (NVIDIA, typically 32 lanes) or wavefront (AMD, typically 64 lanes) and executes the same instruction across them in SIMD/SIMT fashion.

Understanding this hierarchy is the basis for judging performance. For compute, `@workgroup_size(64)` specifies 64 invocations per workgroup, while `dispatchWorkgroups(x, y, z)` decides how many workgroups to launch; each invocation learns its index in the global array via `@builtin(global_invocation_id)` and processes one or more elements. The WGSL below makes that mapping explicit:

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

Parallelism alone is not enough; the GPU relies on **latency hiding** to keep the pipeline full. While one warp waits for a read from video memory (hundreds of cycles), the hardware switches to another ready warp so the execution units do not idle. The number of warps that can reside simultaneously on one execution unit is called **occupancy**, bounded by register usage and workgroup shared-memory size: the more registers each invocation consumes, the fewer warps can co-reside. Meanwhile, if invocations in the same warp take different branches (**divergence**), the hardware must execute each path in turn while masking out inactive lanes, reducing effective parallelism.

| Metric     | Definition                                             | Common unit            | Relation to optimisation                       |
| ---------- | ------------------------------------------------------ | ---------------------- | ---------------------------------------------- |
| Latency    | Time from issuing a single operation to its completion | Cycles / milliseconds  | CPU-sensitive; GPU hides it by switching warps |
| Throughput | Total work completed per unit time                     | GFLOP/s, pixels/second | Core GPU metric; larger batches help           |
| Bandwidth  | Data rate of memory reads and writes                   | GB/s                   | Ceiling for memory-bound workloads             |
| Occupancy  | Proportion of warps resident on an execution unit      | Percentage             | Lowered by register and shared-memory usage    |
| Divergence | Different execution paths within one warp              | Proportion             | Keep invocations in a warp on the same branch  |

Never forget that CPU and GPU operate **asynchronously**. `device.queue.submit` merely enqueues commands and returns immediately; the GPU may only just be starting. To confirm results or measure time, you must await `device.queue.onSubmittedWorkDone()`, use a fence, or time on the GPU side with `timestamp-query`. If each frame submits only a tiny amount of work, the GPU idles between submits; the bottleneck is then CPU submission speed or too few batches, not the shader. To locate a bottleneck, use the roofline intuition of "operations ÷ bytes read/written": a high ratio means compute-bound, a low ratio usually means bandwidth-bound.

:::tip[💡 Tip]  
First merge many small draws or dispatches into larger batches so every warp has enough work to hide memory latency, and make invocations in a warp access contiguous memory (coalesced access) — this usually improves throughput more than micro-tuning a single line of arithmetic. Always measure with GPU timestamps or `onSubmittedWorkDone()`.  
:::

:::warning[⚠️ Common mistakes]  
Wrapping `queue.submit` in `performance.now()` and calling the result "GPU execution time" measures only CPU queuing time and says nothing about GPU work. Another misconception is "more threads is always faster": once you exceed hardware parallelism capacity, trigger register spills or saturate memory bandwidth, adding workgroups can make things slower — spilling even pushes data back and forth to memory and ruins cache efficiency.  
:::

:::example[📝 Example 1: The effect of branch divergence on a warp]  
**Question**: A warp has 32 lanes; 16 satisfy `if (i % 2 == 0)` and take path A, while the other 16 take the `else` path B. Paths A and B each take 10 cycles. Ignoring scheduling overhead, how many cycles does this warp need, and how much efficiency is lost compared with all lanes taking the same path?

**Steps**:

1. SIMD hardware executes one instruction for the whole warp; the two halves cannot run different paths simultaneously.
2. Execute path A for 10 cycles with B lanes masked out, then path B for 10 cycles with A lanes masked out.
3. Total ≈ 10 + 10 = 20 cycles.
4. If all lanes took one path, it would take 10 cycles — twice as fast, so effective parallelism is halved.

**Answer**: About 20 cycles, roughly half the efficiency. Fix it by making branch conditions uniform across a warp (for example, block by workgroup or contiguous index ranges), or by rewriting with branchless `select()` arithmetic.  
:::

:::example[📝 Example 2: One large dispatch versus many small dispatches]  
**Question**: To multiply 1,000,000 `f32` values by 2.0, compare "one `dispatchWorkgroups(15625)` (64 invocations per group)" with "1000 × `dispatchWorkgroups(16)`". Which has higher throughput and why?

**Steps**:

1. First approach: 15625 × 64 = 1,000,000 invocations, covering every element exactly, with a single dispatch to encode and schedule.
2. Second approach: 16 × 64 = 1024 invocations per dispatch, 1,024,000 total; on top of 999 extra dispatches and command encodings, it needs extra boundary checks at the tail.
3. Total arithmetic is similar, but the fixed costs of CPU encoding, command submission and GPU scheduling are multiplied many times, and small batches are less able to fill all execution units to hide latency.

**Answer**: A single large dispatch has clearly higher throughput. GPUs prefer "big batches, few orders": combine similar work into a few larger dispatches or draws so the CPU interrupts less and the GPU stays saturated.  
:::

:::quiz[🧠 Quiz 1-3]  
**1. What is the GPU's main mechanism for coping with memory read latency?**

- [x] Switching to other ready warps while a waiting warp is stalled, hiding the latency
- [ ] Making a single thread run faster than a CPU thread
- [ ] Turning every invocation into a synchronous wait

> Explanation: The GPU keeps execution units busy by rapidly switching among many ready warps — which is why occupancy matters.

**2. For `@compute @workgroup_size(64)` with `dispatchWorkgroups(100)`, which is correct?**

- [x] 100 workgroups and 6400 invocations in total
- [ ] 64 workgroups and 6400 invocations in total
- [ ] 100 invocations in total

> Explanation: The dispatch count sets workgroups (100), `workgroup_size` sets invocations per group (64), and their product is 6400.

**3. Why does wrapping `queue.submit()` in `performance.now()` not represent GPU execution time?**

- [x] `submit` is asynchronous and only measures the time the CPU spends enqueuing commands
- [ ] Because `submit` always blocks until the GPU finishes
- [ ] Because the GPU has no timing facilities at all

> Explanation: CPU and GPU are asynchronous; use `onSubmittedWorkDone()`, a fence or `timestamp-query` to obtain actual GPU-side time.  
:::
## 1-4 Advanced Learning Path and Development Environment

The nine chapters ahead follow a clear dependency order: Chapter 2 dives into WGSL types, control flow and address spaces, providing the language foundation for every shader that follows; Chapters 3–5 cover vertex and fragment shaders, lighting and texturing, turning a triangle into a shaded object; Chapter 6 covers buffers and memory alignment, the most error-prone part of handing data between CPU and GPU; Chapters 7 and 8 introduce compute shaders and workgroup parallel algorithms; Chapter 9 uses timestamp queries to locate bottlenecks; and Chapter 10 integrates everything into a GPU-driven real-time scene. Run every chapter's examples yourself before moving on, because WebGPU validation errors often surface only at actual execution time.

| Tool / item       | Purpose                                    | Recommendation                                                      |
| ----------------- | ------------------------------------------ | ------------------------------------------------------------------- |
| Browser           | The runtime environment for WebGPU         | Chrome / Edge 113+ or Safari 26+; Firefox support varies by version |
| Secure context    | Condition for `navigator.gpu` to exist     | Use `https://` or `http://localhost`, never `file://`               |
| Editor            | Writing WGSL and JS                        | VS Code with a WGSL syntax / type-checking extension                |
| Shader validation | Check syntax and semantics before shipping | Tint (built into Chrome), Naga, or `getCompilationInfo()`           |
| Graphics debugger | Inspect pipeline state and capture frames  | RenderDoc, PIX, Xcode GPU Debugger                                  |
| Profiling         | Measure GPU time and bottlenecks           | `timestamp-query`, Chrome Performance / `about:gpu`                 |

Once the environment is ready, the first program to write is not a spinning cube but a "probe and degrade gracefully" initialisation: check that `navigator.gpu` exists, request an adapter with a `powerPreference`, negotiate the `features` and `limits` you need, and listen for `uncapturederror`. The JavaScript below can serve as the starting point for every chapter that follows:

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

Two ideas matter here. First, **feature negotiation**: `adapter.features` and `adapter.limits` vary by hardware and browser — `timestamp-query` or a larger `maxStorageBufferBindingSize` is not universally available — and `requestDevice` may only request what the adapter actually offers, so check `has()` before filling `requiredFeatures` and prepare a fallback path. Second, **error handling**: most WebGPU validation errors are not thrown as synchronous JavaScript exceptions but reported asynchronously through error scopes or the `uncapturederror` event. While debugging, wrap critical code with `device.pushErrorScope('validation')` and `await device.popErrorScope()`, or call `module.getCompilationInfo()` on a shader module for per-line diagnostics; also listen to `device.lost` to handle device resets so a driver update does not leave users staring at an unexplained black screen.

:::tip[💡 Tip]  
Build a fixed "minimal sandbox": one triangle, an explicit bind group layout, error-scope logging and `getCompilationInfo()` output. Each time you learn a new concept, add one piece and verify immediately. When the screen suddenly goes black, open the browser's GPU error panel first — the first validation message usually names the root cause.  
:::

:::warning[⚠️ Common mistakes]  
Opening an HTML file directly via `file://` leaves `navigator.gpu` undefined because WebGPU requires a secure context; use `localhost` or HTTPS instead. Another common trap is assuming every device supports the same features and limits, or reading a mapped buffer without awaiting `device.queue.onSubmittedWorkDone()` and ending up with stale data that has not been written yet.  
:::

:::example[📝 Example 1: Designing WebGPU detection and a fallback flow]  
**Question**: A page should enable advanced effects when WebGPU is available and fall back to 2D Canvas otherwise. Write the complete detection steps and explain why checking `navigator.gpu` alone is not enough.

**Steps**:

1. Check `window.isSecureContext` and whether `navigator.gpu` exists.
2. Call `navigator.gpu.requestAdapter()`; a `null` result means no usable GPU adapter.
3. Use `adapter.features.has()` and `adapter.limits` to check that required capabilities are sufficient; disable advanced effects or fall back if not.
4. Call `adapter.requestDevice()` and listen for `uncapturederror` and `device.lost`.
5. On failure at any step, switch back to 2D Canvas and inform the user.

**Answer**: The presence of `navigator.gpu` only means the browser exposes the API, not that suitable hardware or permission exists; the adapter may be `null`, and features or limits may be inadequate. You must walk all five checks — secure context → API → adapter → features/limits → device — with a fallback at each stage for reliable behaviour across devices.  
:::

:::example[📝 Example 2: Troubleshooting a black screen with no exceptions]  
**Question**: A program throws no JavaScript exception, but the canvas is entirely black. List a methodical diagnostic sequence and say what each step rules out.

**Steps**:

1. Call `getCompilationInfo()` on the shader module to rule out WGSL syntax or type errors.
2. Wrap pipeline creation with `pushErrorScope('validation')` / `popErrorScope()` to confirm the pipeline and bind group validate.
3. Check that `context.configure()`'s `format` matches the pipeline's `targets[0].format`, and that the canvas size is non-zero.
4. Check the render pass `loadOp` and `clearValue`; ensure the clear colour is not identical to the background and that `storeOp: 'store'` is used.
5. Check that the MVP matrix maps vertices into clip space and that the vertex buffer's `arrayStride` / `attributes` are aligned correctly.

**Answer**: WebGPU validation errors are mostly asynchronous and do not halt the program, so you must actively "fish them out" with compilation info and error scopes. Then eliminate causes layer by layer — shader → pipeline/bind group → attachment and clear → vertex data and matrices — to pinpoint the black screen quickly.  
:::

:::quiz[🧠 Quiz 1-4]  
**1. Why use `http://localhost` during local development instead of double-clicking an HTML file via `file://`?**

- [x] WebGPU requires a secure context, which `localhost` satisfies and `file://` typically does not
- [ ] `file://` does not support JavaScript
- [ ] `localhost` automatically boosts GPU clock speed

> Explanation: `navigator.gpu` is available only in a secure context (HTTPS or localhost); opening a local file directly yields `undefined`.

**2. How are most WebGPU validation errors reported to developers?**

- [x] Asynchronously through error scopes or the `uncapturederror` event
- [ ] Always thrown as synchronous JavaScript exceptions
- [ ] Only written as comments in WGSL source

> Explanation: Validation runs asynchronously on the GPU process side; use `pushErrorScope` / `popErrorScope`, `uncapturederror` or `getCompilationInfo()` to retrieve errors.

**3. Why check `adapter.features.has('timestamp-query')` before requesting `timestamp-query`?**

- [x] The feature is not supported by all hardware and browsers; requesting it unconditionally makes `requestDevice` fail
- [ ] Because WGSL forbids timestamps
- [ ] Because checking stabilises clock speed

> Explanation: `requiredFeatures` in `requestDevice` must be a subset of what the adapter supports; negotiate first and prepare a fallback.
:::

:::try[🧪 Try It]  
Serve a minimal page over `http://localhost`, paste the WGSL from 1-1 and draw a triangle. Then add `pushErrorScope('validation')`, `getCompilationInfo()` and an `uncapturederror` listener, deliberately break the `@location(0)` type of the fragment input, and observe how the error is recorded. Finally run the page in two different browsers and compare their `adapter.features` and `adapter.limits`.  
:::

:::challenge[🔥 Challenge]  
Design bind groups and a pipeline layout for a scene with "a camera updated every frame, 4 materials and 200 objects": specify which resources belong in groups 0 / 1 / 2, annotate each binding's `visibility` and type, and estimate the number of `setBindGroup` calls per frame. Then propose a scheme that moves model matrices into a storage buffer to reduce state changes further, naming the binding kind and WGSL built-in index it requires.  
:::

:::key[🔑 Key Terms]  
**Render pipeline**: an immutable object freezing vertex input, shaders, topology, depth and blending state. **WGSL**: WebGPU's shader language, marking entry points with `@vertex`, `@fragment` and `@compute`. **Bind group layout**: a type contract defining the resource types and visible stages of a set of bindings. **Pipeline layout**: a combination of bind group layouts by group number, attached to a pipeline. **Bind group**: a resource package filled with concrete buffers, textures and samplers. **Invocation**: one call to a shader entry point, corresponding to one thread. **Warp / wavefront**: a group of lanes executed in lockstep via SIMD/SIMT (commonly 32 or 64). **Workgroup**: a group of compute invocations sharing workgroup memory and synchronisation barriers. **Latency**: the time a single operation takes to finish. **Throughput**: total work completed per unit time. **Occupancy**: the proportion of warps resident on an execution unit. **Divergence**: loss of parallelism when lanes in one warp follow different paths. **Secure context**: the condition for `navigator.gpu` to be available — HTTPS or localhost. **Error scope**: a mechanism for capturing WebGPU validation errors asynchronously.  
:::

:::exam[🏆 Exam: Chapter 1]  
**1. Which stages are programmable in a WebGPU render pipeline?**

- [x] Vertex shader and fragment shader
- [ ] Rasterisation and depth testing
- [ ] Primitive assembly and blending

> Explanation: The standard render pipeline is controlled by WGSL at `@vertex` and `@fragment`; the rest are fixed functions configured by the pipeline descriptor.

**2. After creating a `GPURenderPipeline`, how should you change the blend mode?**

- [x] Create another pipeline object with the new blend configuration
- [ ] Call `pipeline.setBlend()` to modify it on the fly
- [ ] Edit the WGSL string directly

> Explanation: Pipelines are immutable; any state or output-format change requires a new pipeline, which is what keeps runtime switching inexpensive.

**3. The vertex shader outputs `@location(0) color : vec4f`, but the fragment shader declares `in : vec3f`. What happens?**

- [x] A validation error is raised when creating the pipeline
- [ ] Alpha is silently dropped and drawing proceeds
- [ ] Missing components are zero-filled and drawing proceeds

> Explanation: Vertex outputs and fragment inputs must match in `@location` number and type, or pipeline validation fails.

**4. Which is NOT described by a bind group layout?**

- [x] The `arrayStride` of a vertex buffer
- [ ] Binding numbers
- [ ] Resource types and `visibility`

> Explanation: `arrayStride` belongs to `vertex.buffers`; a bind group layout describes the resource type and visible stages for `@group` / `@binding`.

**5. Explain the main difference between `layout: 'auto'` and an explicit pipeline layout.**

- [x] An explicit layout allows bind groups to be shared across pipelines and controls visibility precisely, while `'auto'` is inferred by the implementation
- [ ] `'auto'` disables all validation
- [ ] An explicit layout can hold only one binding

> Explanation: Explicit layouts provide reuse and a strict contract; `'auto'` suits prototypes but hinders sharing bind groups across pipelines.

**6. In which stage is a read-write storage buffer (`var<storage, read_write>`) NOT visible?**

- [x] VERTEX
- [ ] FRAGMENT
- [ ] COMPUTE

> Explanation: WebGPU forbids vertex shaders from writing to storage buffers, so `read_write` storage buffers cannot be visible in VERTEX.

**7. `@compute @workgroup_size(64)` with `dispatchWorkgroups(8, 4, 1)` launches how many invocations?**

- [x] 2048
- [ ] 512
- [ ] 64

> Explanation: Workgroups = 8 × 4 × 1 = 32; multiplied by 64 invocations per group gives 2048.

**8. What happens when invocations in the same warp take different `if` / `else` branches?**

- [x] Divergence occurs; the hardware executes each path in sequence with lane masking, reducing parallelism
- [ ] Both paths run truly in parallel at no extra cost
- [ ] The hardware automatically splits them into two separate workgroups

> Explanation: SIMD hardware issues one instruction at a time; divergent branches serialise the paths and lower effective throughput.

**9. Which method most reliably measures actual GPU execution time?**

- [x] `timestamp-query`, or waiting with `onSubmittedWorkDone()` / a fence before timing
- [ ] Wrapping `queue.submit()` in `performance.now()`
- [ ] Counting how many times `draw()` was called

> Explanation: `submit` is asynchronous; only GPU-side timestamps or waiting for GPU completion reflect real execution time.

**10. Which statement about WebGPU initialisation and debugging is correct?**

- [x] Verify the secure context and adapter first, negotiate `requestDevice` via `adapter.features` / `limits`, and capture asynchronous validation errors with error scopes
- [ ] Once `navigator.gpu` exists, all features are guaranteed available
- [ ] Validation errors are always thrown synchronously and halt the program

> Explanation: Features and limits vary by hardware and require negotiation and fallbacks; validation errors are reported asynchronously and must be retrieved with error scopes, `uncapturederror` or `getCompilationInfo()`.
:::
