---
title: 'Capstone: A GPU-Driven Real-Time Scene'
order: 10
level: 3
minutes: 22
summary: 'Turn everything in this book into a running real-time scene: plan instanced resources and bind group layers, implement textured PBR-style lighting, drive particle dynamics with compute shaders, and finish with timestamp-query profiling and performance sign-off.'
---

:::note[📌 Chapter Overview]
The first nine chapters examined WGSL, vertex and fragment shaders, lighting, texturing, memory layout, compute shaders and profiling. This chapter gathers them into one complete project: a GPU-driven "floating crystal plaza" with thousands of instanced crystals, textured and normal-mapped lighting, and a particle system updated by compute shaders. You will learn to plan resources and bind group layers first, implement the render and compute pipelines, and finish with data-driven performance sign-off rather than guesswork. By the end you should be able to design and deliver a clean, extensible WebGPU real-time application on your own.
:::

## 10-1 Project Architecture and Resource Planning

Where integrated projects most often fail is not a shader that cannot be written, but resources that were never planned: halfway through you discover a buffer is too small, bind groups are rebuilt every frame, or compute and render fight over the same memory. So the first step is writing the **goal** as verifiable criteria: a steady 60 fps at 1080p (16.67 ms per frame), support for at least 4096 instances and 65,536 particles, and no GPU resource allocation in the render loop after initialisation. With those numbers, every later design trade-off has a basis.

The scene is split into three passes executed in order: a compute pass updates particle positions, a main render pass draws instanced crystals and the ground (with depth testing), and an optional post-process pass performs tone mapping and brightness adjustment. Data flows one way — the compute pass's output feeds the render pass, and nothing reads back the render result — so no extra synchronisation is needed between passes and read/write conflicts are avoided.

| Pass | Input resources | Output resources | Main purpose |
| --- | --- | --- | --- |
| Compute | Global uniform, source particle buffer | Destination particle buffer (ping-pong) | Update position, velocity and lifetime |
| Main Render | Instance buffer, albedo/normal textures, sampler, depth texture | Colour attachment (HDR or `rgba8unorm`) | Draw 4096 instances and the ground |
| Post (optional) | Main render colour attachment | Swap-chain texture | Tone mapping, exposure, subtle bloom |

The heart of resource planning is **lifetime layering**. Created once at initialisation and only bound, never rebuilt: pipelines, bind group layouts, textures, samplers and fixed-size storage buffers. Updated each frame: only the global uniform (view matrix, light direction, time and delta time) and which ping-pong particle bind group is active. This layering directly applies the "bind group reuse" principle from Chapter 9: group data with similar update frequencies together so most bindings stay unchanged for the entire animation.

| Resource | Type & format | Size / count | Update frequency |
| --- | --- | --- | --- |
| SceneUniforms | Uniform buffer | 112 bytes | One `queue.writeBuffer` per frame |
| InstanceBuffer | Storage buffer | 64 bytes × 4096 = 256 KiB | Once at init (or occasional updates) |
| ParticleA / B | Storage buffer | 32 bytes × 65,536 × 2 = 4 MiB | Alternating compute writes each frame |
| Albedo / Normal | `rgba8unorm-srgb` / `rgba8unorm` | 1024 × 1024 | Uploaded at init |
| Depth | `depth24plus` | Same size as canvas | Cleared each frame |

Alignment is another detail that cannot be neglected. In WGSL, `mat4x4<f32>` has alignment and size 64 bytes, and `vec4<f32>` 16 bytes; laying out four fields in order gives 64 + 16 + 16 + 16 = 112 bytes — an exact multiple of 16 with no padding traps. Instance data is deliberately stored in a storage buffer instead of a uniform buffer: 64 bytes × 4096 = 256 KiB exceeds WebGPU's default `maxUniformBufferBindingSize` (64 KiB), while storage bindings have no such limit and allow random access in the vertex shader via `@builtin(instance_index)`.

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

The three bind groups divide work cleanly: group(0) holds the per-frame global uniform, group(1) the unchanging textures and sampler, group(2) the instance array. The render pipeline binds all three at once; the compute pipeline shares group(0) and uses its own group(1) for source/destination particle buffers. Because both pipelines use an explicit `pipelineLayout`, shader and JS share one binding contract — adding a texture later means updating the corresponding layout in one place.

:::tip[💡 Tip]
Create all bind groups, pipelines and textures during initialisation and store them in an `assets` object. The render loop then does only `writeBuffer`, `setBindGroup` and `draw`, cutting GPU allocation overhead and making "forgot to release a resource this frame" memory leaks impossible by construction.
:::

:::warning[⚠️ Common mistakes]
Two frequent errors: forgetting `COPY_DST` in a storage buffer's `usage` so uploading initial data fails validation; and binding the same particle buffer as both compute read and write. WebGPU forbids overlapping writable bindings in one pass — always prepare two buffers and swap bind groups at the end of each frame.
:::

:::example[📝 Example 1: Computing SceneUniforms size and alignment]
**Question**: The global uniform contains `viewProj: mat4x4<f32>`, `lightDir: vec4<f32>`, `cameraPos: vec4<f32>` and `params: vec4<f32>`. Compute the byte size to allocate on the CPU and confirm it satisfies WGSL's 16-byte alignment rule.

**Steps**:

1. `mat4x4<f32>`: 16 floats, alignment 16, size 64, starting offset 0.
2. First `vec4<f32>`: alignment 16, size 16, offset 64.
3. Second and third `vec4<f32>`: offsets 80 and 96, 16 bytes each.
4. Total = 64 + 16 + 16 + 16 = 112 bytes; `112 ÷ 16 = 7`, an exact multiple of 16 with no padding.

**Answer**: Allocate 112 bytes (`Float32Array(28)` → 28 × 4 = 112). All field offsets (0, 64, 80, 96) are multiples of 16, matching the uniform address space; mixing `mat4x4` with `vec3` would insert 4–12 bytes of padding and desynchronise CPU and GPU data.
:::

:::example[📝 Example 2: Choosing the storage class for instance data]
**Question**: The project needs 4096 instances at 64 bytes each. Decide between uniform and storage buffer and calculate the required size.

**Steps**:

1. Total: 4096 × 64 = 262,144 bytes = 256 KiB.
2. Compare limits: WebGPU's default `maxUniformBufferBindingSize` is 65,536 bytes (64 KiB); 256 KiB is four times larger.
3. Check access needs: the vertex shader indexes elements by `@builtin(instance_index)`; storage buffers support dynamic indexing at runtime and can be `read-only-storage` in the VERTEX stage.
4. Confirm usage: `STORAGE | COPY_DST`.

**Answer**: Use a storage buffer of 262,144 bytes with `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`, declared in WGSL as `var<storage, read> instances : array<Instance>`. Forcing it into uniforms would require splitting across multiple bind groups and increase switching cost.
:::

:::quiz[🧠 Quiz 10-1]
**1. Why is an instance array better in a storage buffer than a uniform buffer?**
- [x] Its total size exceeds the uniform binding limit and storage supports random indexing in the vertex stage
- [ ] Uniform buffers cannot be read in vertex shaders
- [ ] Storage buffers need no usage flags

> Explanation: 256 KiB exceeds the default 64 KiB uniform binding limit; storage buffers have no such cap and allow `var<storage, read>` indexed by `instance_index` in the vertex shader.

**2. What is the main benefit of placing textures/samplers in group(1) and the global uniform in group(0)?**
- [x] Layering by update frequency lets unchanging bindings be reused throughout the animation
- [ ] It allows omitting bind group layouts
- [ ] It makes textures generate mipmaps automatically

> Explanation: Separating per-frame changes from near-constant resources means only one uniform update per frame while other bind groups stay fixed — bind group reuse.

**3. What does `SceneUniforms`'s 112-byte size tell us?**
- [x] It already satisfies 16-byte alignment and needs no extra padding
- [ ] It must be padded to 128 bytes before use
- [ ] Alignment rules apply only to storage buffers

> Explanation: 112 is a multiple of 16 and every field offset is a multiple of 16, so the CPU `Float32Array` matches the GPU layout exactly.
:::

## 10-2 Render Pipeline and Lighting Implementation

With resources in place, wire up the render pipeline. The vertex shader transforms local vertices by each instance's rotation, scale and translation into world space, then multiplies by `viewProj` into clip space, passing world position, normal, UV and instance colour to the fragment shader. The key point: normals must rotate with the instance but must not be transformed by a model matrix containing non-uniform scaling, or stretched objects light incorrectly. This project's instances use uniform scale plus rotation around Y, so rotating the normal with the rotation matrix and normalising is sufficient; if non-uniform scaling is added later, supply the model's inverse transpose (normal matrix).

The fragment shader combines Chapter 4's lighting with Chapter 5's texturing: sample albedo and multiply by instance colour, build a tangent-space basis (TBN) from screen-space derivatives `dpdx` / `dpdy`, decode the normal map's RGB from `[0,1]` to `[-1,1]`, and transform it to world space. Lighting combines ambient + Lambert diffuse + Blinn-Phong specular, then applies an ACES approximation curve for tone mapping so highlights do not blow out to flat white. The pipeline keeps PBR's energy intuition without introducing full GGX and IBL all at once — a good starting point for an integrated project.

| Lighting term | Formula | Visual effect |
| --- | --- | --- |
| Ambient | `0.08 * albedo` | Prevents dead black on shadowed sides, approximates indirect light |
| Diffuse | `max(dot(N, L), 0) * albedo` | Main shading and volume |
| Specular | `pow(max(dot(N, H), 0), 64) * 0.6` | Highlight spot, H is the half vector of L and V |
| Tone mapping | `aces(ambient + diffuse + spec)` | Compresses dynamic range, retains highlight detail |

The pipeline descriptor connects the planned resources: `vertex.buffers` defines `arrayStride` and `@location` for position, normal and UV; `depthStencil` sets `format: 'depth24plus'`, `depthWriteEnabled: true`, `depthCompare: 'less'`; `primitive.cullMode: 'back'` saves half the back-facing fragments; `fragment.targets` format must match the swap chain. Note `@builtin(instance_index)` is not listed in vertex buffers — WebGPU increments it automatically on each `drawIndexed(..., instanceCount)`.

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
  @builtin(position) clip : vec4f,
  @location(0) worldPos : vec3f,
  @location(1) normal : vec3f,
  @location(2) uv : vec2f,
  @location(3) color : vec3f,
};

@vertex
fn vs_main(@location(0) pos : vec3f,
           @location(1) nrm : vec3f,
           @location(2) uv : vec2f,
           @builtin(instance_index) idx : u32) -> VSOut {
  let inst = instances[idx];
  let angle = inst.rotation.w;
  let c = cos(angle); let s = sin(angle);
  let rotated = vec3f(c * pos.x + s * pos.z, pos.y, -s * pos.x + c * pos.z);
  let scale = inst.scaleTint.x;
  let worldPos = inst.position.xyz + rotated * scale;
  let rn = vec3f(c * nrm.x + s * nrm.z, nrm.y, -s * nrm.x + c * nrm.z);
  var out : VSOut;
  out.clip = scene.viewProj * vec4f(worldPos, 1.0);
  out.worldPos = worldPos;
  out.normal = normalize(rn);
  out.uv = uv;
  out.color = inst.color.rgb;
  return out;
}

fn aces(x : vec3f) -> vec3f {
  return saturate((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
}

@fragment
fn fs_main(in : VSOut) -> @location(0) vec4f {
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
  let spec = pow(ndh, 64.0) * vec3f(0.6);
  return vec4f(aces(ambient + diffuse + spec), 1.0);
}
```

One detail deserves emphasis: `dpdx` / `dpdy` used to build the tangent basis must be called in **uniform control flow** — never inside an `if` depending on fragment data — or derivatives across neighbouring pixels become invalid. Also, if albedo is uploaded as an sRGB texture, hardware automatically converts it to linear on sampling so lighting is physically correct; when writing linear results to an sRGB swap chain, confirm the format conversion is not applied twice, or the image turns too bright or too dark.

:::tip[💡 Tip]
To debug lighting, temporarily change `fs_main` to return `vec4f(N * 0.5 + 0.5, 1.0)` to visualise normals as RGB. If the colours do not change as an instance rotates, nine times out of ten the vertex shader forgot to rotate the normal — not a light setting problem.
:::

:::warning[⚠️ Common mistakes]
Creating the albedo texture as `rgba8unorm` while treating it as sRGB in the shader makes midtones too bright and contrast distorted; use `rgba8unorm-srgb` (or apply `pow(c, 2.2)` yourself). Another common error is forgetting to normalise vectors in the fragment shader: interpolated `N` has length below 1 and `dot(N, L)` is uniformly too dark.
:::

:::example[📝 Example 1: Hand-computing one fragment's brightness]
**Question**: For a fragment with `N = (0, 1, 0)`, `L = (0.6, 0.8, 0)`, `V = (0, 1, 0)`, `albedo = (0.8, 0.2, 0.2)`, ambient factor 0.08, specular exponent 64 and coefficient 0.6, compute RGB before tone mapping (round to two decimals).

**Steps**:

1. `N`, `L`, `V` are unit length. `H = normalize(L + V) = normalize(0.6, 1.8, 0) ≈ (0.316, 0.949, 0)`.
2. `ndl = max(dot(N, L), 0) = 0.8`; `ndh = max(dot(N, H), 0) ≈ 0.949`.
3. Ambient `= 0.08 × (0.8, 0.2, 0.2) = (0.064, 0.016, 0.016)`.
4. Diffuse `= 0.8 × (0.8, 0.2, 0.2) = (0.64, 0.16, 0.16)`.
5. Specular `= 0.949^64 × 0.6 ≈ 0.0349 × 0.6 ≈ (0.021, 0.021, 0.021)`.
6. Sum `= (0.725, 0.197, 0.197) ≈ (0.73, 0.20, 0.20)`.

**Answer**: About `(0.73, 0.20, 0.20)` before tone mapping; the ACES curve then slightly compresses the red channel to preserve highlight detail. Diffuse dominates the colour while specular shows up mainly when `H` is close to `N`.
:::

:::example[📝 Example 2: Diagnosing lighting that does not rotate with the object]
**Question**: During testing, a crystal rotates around Y but the lit side stays fixed in world space, as if normals were not rotating. Locate and fix the problem step by step.

**Steps**:

1. Change the fragment output to `N * 0.5 + 0.5` and see whether normal colours change with rotation.
2. If they do not, inspect `vs_main`: did it pass `nrm` straight through while rotating only `pos`?
3. Fix: apply the same Y-axis rotation to `nrm` (as `rn` in the code) and normalise it.
4. If non-uniform scaling is introduced later, pass a normal matrix (inverse transpose of the model's 3×3 part) and use that instead of multiplying by `model`.

**Answer**: The root cause is that the vertex shader rotated positions but not normals. Adding `rn` makes normals rotate with the instance, so the lit side moves accordingly; a normal matrix further handles non-uniform scaling without skewing normals.
:::

:::quiz[🧠 Quiz 10-2]
**1. How is the Blinn-Phong half vector `H` obtained?**
- [x] `normalize(L + V)`, the normalised sum of light and view directions
- [ ] `cross(L, V)`, the cross product
- [ ] `normalize(N - L)`, normal minus light direction

> Explanation: `H` bisects `L` and `V`; `pow(max(dot(N, H), 0), shininess)` approximates specular reflection more stably and cheaply than `reflect`.

**2. Why must `dpdx` / `dpdy` for building TBN not be placed inside a fragment-dependent `if`?**
- [x] Derivative operations require uniform control flow; branching invalidates derivatives across neighbouring fragments
- [ ] WGSL forbids any `if` in functions
- [ ] It forces textures to nearest filtering

> Explanation: Screen-space derivatives are computed over 2×2 pixel quads; if lanes take different branches, derivative results are undefined.

**3. How should normals be transformed when an instance has non-uniform scaling?**
- [x] Multiply by the inverse transpose of the model matrix's 3×3 part (normal matrix), then normalise
- [ ] Multiply by the model matrix directly
- [ ] Do not transform; use the local normal

> Explanation: Non-uniform scaling changes the angle between tangents and normals; only the inverse transpose keeps normals perpendicular to the deformed surface.
:::

## 10-3 Compute-Driven Dynamic Effects

If the rotation of 4096 instances and the positions of 65,536 particles were computed on the CPU every frame and uploaded, the `writeBuffer` calls and JavaScript loops alone would eat a sizeable share of the frame budget, with data crossing the memory bus. Moving dynamic effects to compute shaders keeps data in GPU memory: the CPU writes only tiny `params` (`dt`, `time`) and issues `dispatchWorkgroups` — the concrete application of "keep state updates on the GPU" from Chapters 7 and 8.

The particle system uses **ping-pong buffers**: `src` reads the previous frame as `var<storage, read>`, `dst` writes the new state as `var<storage, read_write>`, and roles swap next frame. This avoids read/write conflicts within one pass and preserves the complete previous frame for velocity/position integration. Each workgroup has 64 invocations, aligning with hardware wavefronts (NVIDIA warp 32, AMD wave 64 multiples); 65,536 particles need exactly `65536 / 64 = 1024` workgroups, well below the default `maxComputeWorkgroupsPerDimension` of 65,535 — a single 1D dispatch suffices.

| Aspect | CPU animation loop | GPU compute shader |
| --- | --- | --- |
| Data movement | Upload whole state each frame | State stays on device; only time parameters sent |
| Parallelism | Limited to main thread and a few workers | Thousands of threads updating concurrently |
| Suitable scale | Tens to hundreds of objects | Tens of thousands to millions of particles |
| Debugging | Breakpoints and printed values | Requires buffer read-back or visualisation |

The shader clamps `dt` with `clamp(scene.params.x, 0.0, 0.05)`. That is an essential practical safeguard: when the user switches tabs and returns, or a debugger pauses for a long time, `dt` can jump to several seconds, sending positions flying out of the scene, velocities exploding, or even producing NaN. Capping a single step at 50 ms, combined with lifespan-based respawn, lets the scene recover naturally within a few frames.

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

If particle updates need cross-invocation communication — group average velocity or prefix sums — reach for Chapter 7's `var<workgroup>` shared memory and `workgroupBarrier()`: each invocation writes a local result, the barrier ensures completion, then a designated thread reduces them. Every invocation must reach the barrier; it cannot live in a branch taken by only some threads. For "many threads updating one shared counter or accumulator," use `atomicAdd` instead — shared memory does not replace atomics. This project's particles are independent, so no barrier is needed — the cheapest synchronisation design.

:::tip[💡 Tip]
Set `workgroup_size` to 64 or 128, dispatch `ceil(count / 64)` workgroups, and guard with `if (i >= arrayLength(&dst)) { return; }`. Then any particle count works without out-of-range access while matching hardware execution width.
:::

:::warning[⚠️ Common mistakes]
Making `src` and `dst` point to the same `GPUBuffer` in one compute pass — even in separate `read` and `read_write` bindings — triggers a validation error for overlapping bindings. Also failing to clamp `dt` sends all particles out of view after returning from a tab switch; clamp `dt` and test with a fixed `dt = 1/60` while debugging initial values.
:::

:::example[📝 Example 1: Computing dispatch counts]
**Question**: With 65,536 particles, `@workgroup_size(64)` and `maxComputeWorkgroupsPerDimension` = 65,535, how many workgroups are needed? What if the count rises to 200,000?

**Steps**:

1. 65,536 ÷ 64 = 1024 exactly, so `dispatchWorkgroups(1024)` covers all particles.
2. 1024 < 65,535, so a 1D dispatch is legal.
3. For 200,000: `ceil(200000 / 64) = 3125`, still under 65,535 — 1D works.
4. For 10,000,000: 1D would need 156,250 workgroups, exceeding the limit; use 2D, e.g. `dispatchWorkgroups(1024, 153)` with global index `gid.y * 1024 + gid.x` and a bounds check against the total count.

**Answer**: 65,536 particles need 1024 workgroups; at very large scale use multi-dimensional dispatch with a linearised index and bounds check to overcome the single-dimension 65,535 limit.
:::

:::example[📝 Example 2: Troubleshooting particles occasionally flying to infinity]
**Question**: After several minutes, a few particles vanish or abnormally bright dots appear. Propose a systematic diagnostic sequence.

**Steps**:

1. Check `dt`: log `params.x` each frame to confirm no multi-second step after a tab switch or pause; clamp to 0.05 and retest.
2. Check initialisation: ensure every particle's `posLife` and `velSeed` hold finite values, with no uninitialised memory interpreted as huge floats.
3. Check divisions and normalisations: this kernel has no division by distance, but if attraction is added, avoid zero distance producing infinity.
4. Isolate: temporarily fix `dt = 1/60`; if the problem disappears, the time step is the cause. Gradually widen the clamp to find the threshold.

**Answer**: Most likely an unbounded `dt` makes explicit Euler integration diverge, or leftover invalid values in the buffer. Add `clamp(dt, 0, 0.05)`, fully initialise buffers and compare with fixed `dt` to locate and eliminate the instability.
:::

:::quiz[🧠 Quiz 10-3]
**1. Why does the particle system need two ping-pong storage buffers?**
- [x] To avoid read/write aliasing in one pass (validation error and races) while preserving the previous frame's state
- [ ] Because one buffer cannot hold `vec4`
- [ ] To sample a texture twice simultaneously

> Explanation: WebGPU forbids overlapping writable bindings and integration needs the full previous frame; two alternating buffers safely read old and write new.

**2. 65,536 particles with `@workgroup_size(64)` need how many workgroups?**
- [x] 1024
- [ ] 64
- [ ] 65,536

> Explanation: 65,536 ÷ 64 = 1024, below the 1D limit of 65,535.

**3. When should you use `workgroupBarrier()` rather than `atomicAdd`?**
- [x] When all invocations in one workgroup must finish writing shared memory before moving to the next stage together
- [ ] Whenever two threads modify one global counter
- [ ] When you want particles to respawn automatically

> Explanation: A barrier synchronises phases within one workgroup; accumulating into one location across threads calls for atomic operations — different purposes.
:::

## 10-4 Performance Tuning and Sign-Off

The final section turns "it runs" into "it runs steadily and fast." The first step is always measurement, not intuition. WebGPU's optional `timestamp-query` feature lets you add `'timestamp-query'` to `requiredFeatures` and set `timestampWrites` on each pass descriptor, recording pass start/end times on the GPU in nanoseconds; subtract and divide by `1e6` for milliseconds to see how much of the frame budget compute and render each consume.

With numbers in hand, distinguish bottleneck types. If compute + render GPU time approaches 16.67 ms, you are GPU-bound and should optimise the longest pass first; if GPU time is low yet the image stutters, the problem is likely on the CPU (excess `createBindGroup`, synchronous `mapAsync` waits or JS loops), so improve submission frequency and object reuse. A useful comparison experiment: fix instance count and raise resolution — a sharp rise means fragment/bandwidth; fix resolution and raise instance count — a rise means vertex/CPU submission.

| Acceptance metric | Target | How to measure | If missed |
| --- | --- | --- | --- |
| Average frame time | ≤ 16.67 ms (60 fps) | `timestampWrites` + frame interval | Optimise the largest-share pass first |
| 95th-percentile frame time | ≤ 20 ms | p95 over 300 consecutive frames | Eliminate occasional allocations and GC spikes |
| Draw calls | ≤ 10 / frame | Count encoder calls | Instance/batch, share pipelines |
| Bind group switches | ≤ 6 / frame | Count `setBindGroup` | Layer and reuse by update frequency |
| Memory footprint | ≤ 32 MiB | Sum buffers / textures | Reduce mip levels or particle count |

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

Several rules are mandatory when using timestamp queries. `resolveBuf` must have `QUERY_RESOLVE | COPY_SRC`; `readBuf` needs `COPY_DST | MAP_READ` and no conflicting usage. `mapAsync` is asynchronous — never `await` it on every frame before starting the next, or the CPU stalls on the GPU and creates the very hitches you are measuring; sample every few frames or alternate two read buffers. Finally, not all browsers/devices support `timestamp-query`, so check `adapter.features.has('timestamp-query')` and fall back to `performance.now()` CPU frame timing when unavailable.

Beyond measurement, apply the Chapter 9 toolkit: instance thousands of draws into one, use mipmaps to cut distant texture bandwidth, cull off-screen instances in the compute pass before drawing only visible ones, and avoid costly branches in fragment shaders. Sign-off should be a checklist: functional correctness (lighting, texturing, particle respawn all as expected), performance targets (all table values pass), clean resources (`destroy()` unused buffers and textures), and compatibility (runs with and without timestamp support). Only when all four hold is the project truly delivered.

:::tip[💡 Tip]
Plot `computeMs`, `renderMs` and total frame time as a stacked bar chart over several dozen frames; the longest share pops out immediately. Concentrating on the single biggest block usually beats tuning constants everywhere tenfold.
:::

:::warning[⚠️ Common mistakes]
Creating a `querySet` without adding `'timestamp-query'` to `requiredFeatures` in `requestDevice` throws a validation error immediately. Another mistake is calling `getMappedRange()` before `mapAsync()` completes, or submitting a new copy while `readBuf` is still mapped. Always `await mapAsync` → read → `unmap()` before reusing the buffer next round.
:::

:::example[📝 Example 1: Reading the frame budget and setting priorities]
**Question**: A measurement gives compute 3.2 ms, main render 9.1 ms and post-process 1.2 ms, total GPU 13.5 ms against a 60 fps (16.67 ms) target. Calculate headroom, identify the main bottleneck and recommend optimisations.

**Steps**:

1. Headroom = 16.67 − 13.5 = 3.17 ms.
2. Shares: render 9.1 / 13.5 ≈ 67%, compute 3.2 / 13.5 ≈ 24%, post 1.2 / 13.5 ≈ 9%.
3. Main bottleneck is main render; 60 fps is met but headroom is slim, so free up space before adding instances or resolution.
4. Recommendations: verify mipmaps and culling are enabled, reduce texture samples or unnecessary overdraw, then re-measure.

**Answer**: 3.17 ms headroom remains, with main render taking the largest 67% share. Although 60 fps currently passes, prioritise mipmap, culling and overdraw improvements in the render pass before touching compute, to leave room for scene expansion.
:::

:::example[📝 Example 2: Telling bandwidth/fragment from vertex/submission bottlenecks]
**Question**: Raising instances from 4096 to 16,384 increases frame time from 13.5 ms to 21 ms. Design two comparison experiments to distinguish fragment/bandwidth from vertex/submission bottlenecks.

**Steps**:

1. Experiment A (fix 16,384 instances, lower resolution from 1080p to 540p): a large drop means fragment count or texture bandwidth dominates — a fragment/bandwidth bottleneck.
2. Experiment B (fix 1080p, keep 4096 instances but increase vertices per instance): a clear rise means vertex processing or primitive assembly dominates.
3. Cross-check: if A works and B barely matters, optimise mipmaps, texture formats and overdraw; if B works, simplify meshes or add LOD.
4. Use timestamp results to confirm render rather than compute grew, avoiding misdirection.

**Answer**: Single-variable comparisons — changing only resolution and only geometry — separate fragment/bandwidth from vertex bottlenecks, so you choose mipmaps or LOD appropriately instead of blindly cutting instance counts.
:::

:::quiz[🧠 Quiz 10-4]
**1. What unit does `timestampWrites` measure in?**
- [x] Nanoseconds (ns), divided by 1e6 to obtain milliseconds
- [ ] Milliseconds (ms), directly comparable with 16.67
- [ ] Frame counts, multiplied by resolution

> Explanation: GPU timestamps are in nanoseconds; subtract two indices and divide by 1,000,000 to get milliseconds for comparison with the frame budget.

**2. Why is `await readBuf.mapAsync()` on every frame discouraged?**
- [x] Synchronous waiting stalls the CPU waiting for the GPU, causing hitches
- [ ] `mapAsync` can be called only once
- [ ] It invalidates textures automatically

> Explanation: `mapAsync` is an asynchronous read-back; sample every few frames or alternate double buffers so the render loop is never blocked.

**3. Fixing instance count and raising resolution makes frame time rise noticeably. What bottleneck is most likely?**
- [x] Fragment / memory bandwidth bottleneck
- [ ] CPU bind group creation bottleneck
- [ ] Too few compute workgroups

> Explanation: Raising resolution increases only fragment and texture sampling work without changing geometry or submission count, so the rise points to fragment or bandwidth limits.
:::

:::try[🧪 Try It]
Make the chapter's instance count (4096) and `workgroup_size` (64) adjustable via a UI, and test 1024, 4096 and 16,384 instances with workgroup sizes of 32, 64 and 128. Record compute and render milliseconds for each combination with `timestampWrites` in a table, and see which comes closest to the 16.67 ms budget at 1080p.
:::

:::challenge[🔥 Challenge]
Add a second point light to the scene and implement simple frustum culling in the compute pass: write surviving instance indices with `atomicAdd` into a visible-instance list for indirect drawing, then use `drawIndexedIndirect` to draw only visible objects. Measure against the 10-4 acceptance table to confirm 60 fps at 16,384 instances, and compare render time before and after culling.
:::

:::key[🔑 Key Terms]
**Bind group layering**: grouping resource bindings by update frequency so unchanging resources are reused. **Storage buffer**: a large, indexable GPU buffer suitable for instance and particle arrays. **Ping-pong**: alternating two buffers to avoid read/write conflicts in one pass. **TBN**: tangent-space basis of tangent, bitangent and normal for normal mapping. **ACES tone mapping**: an approximation curve compressing high dynamic range into displayable range. **Dispatch workgroups**: launching compute shaders via `dispatchWorkgroups`. **`workgroupBarrier`**: synchronising shared-memory phases across all invocations of one workgroup. **`timestampWrites`**: pass-descriptor mechanism recording GPU start/end times for profiling. **p95 frame time**: the 95th-percentile frame duration across samples, catching occasional hitches.
:::

:::exam[🏆 Exam: Chapter 10]
**1. What is the main purpose of setting "1080p, 60 fps, 4096 instances" for the capstone?**
- [x] Turning the goal into verifiable numbers guiding resource and optimisation trade-offs
- [ ] Making shaders generate automatically
- [ ] Replacing bind group layouts

> Explanation: Explicit quantitative acceptance criteria guide buffer sizes, layering and tuning, avoiding development by guesswork.

**2. `SceneUniforms` contains `mat4x4<f32>` and three `vec4<f32>` fields. What is its size?**
- [x] 112 bytes
- [ ] 96 bytes
- [ ] 128 bytes

> Explanation: 64 + 16 × 3 = 112 bytes, a multiple of 16 satisfying uniform alignment.

**3. 4096 instances at 64 bytes each — why not a uniform buffer?**
- [x] 256 KiB exceeds the default 64 KiB uniform binding limit
- [ ] Uniform buffers cannot be used in vertex shaders
- [ ] Storage buffers need no `usage`

> Explanation: Storage bindings are not capped at 64 KiB like uniform bindings and support random indexing in the vertex stage.

**4. What is the basis for the three bind group layers?**
- [x] Resource update frequency: global uniform, unchanging textures, instance array
- [ ] Alphabetical order of filenames
- [ ] Texture resolution

> Explanation: Layering by change frequency keeps most bindings constant throughout the animation, reducing switching and recreation costs.

**5. Why must the vertex shader rotate normals consistently with positions?**
- [x] So lighting direction matches surface orientation and the lit side moves with rotation
- [ ] To halve the vertex count
- [ ] To generate mipmaps

> Explanation: If normals are not transformed, lighting stays fixed in world space and shading is wrong when objects rotate.

**6. What is the correct matrix for transforming normals under non-uniform scaling?**
- [x] The inverse transpose of the model matrix's 3×3 part
- [ ] The model matrix itself
- [ ] The identity matrix

> Explanation: The inverse transpose compensates for how non-uniform scaling changes the angle between tangents and normals, keeping normals perpendicular to the surface.

**7. What restriction applies to `dpdx` / `dpdy` calls?**
- [x] They must be in uniform control flow, not inside branches depending on fragment data
- [ ] They may only be used in vertex shaders
- [ ] They must be paired with `atomicAdd`

> Explanation: Screen-space derivatives are computed over 2×2 pixel quads; inconsistent branching makes results undefined.

**8. What is the main purpose of particle ping-pong?**
- [x] Avoiding overlapping read/write bindings on one buffer in a pass while preserving the previous frame's state
- [ ] Making particles change colour automatically
- [ ] Reducing the number of workgroups

> Explanation: WebGPU forbids overlapping writable bindings; two alternating buffers safely read old and write new state for integration.

**9. 65,536 particles with `@workgroup_size(128)` need how many workgroups?**
- [x] 512
- [ ] 128
- [ ] 1024

> Explanation: 65,536 ÷ 128 = 512, within the 1D limit, so a single 1D dispatch covers all particles.

**10. Measurement shows total GPU time of only 6 ms yet the image is not smooth. What should you check next?**
- [x] CPU-side resource creation, `mapAsync` synchronous waits and JavaScript loops
- [ ] Immediately halve the particle count
- [ ] Raise `workgroup_size` to 1024

> Explanation: GPU time far below the frame budget with stuttering points to CPU submission or async waits; measure CPU frame time first and target the cause.
:::
