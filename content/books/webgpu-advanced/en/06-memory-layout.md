---
title: 'Buffers, Uniforms & Data Layout'
order: 6
level: 3
minutes: 20
summary: 'A deep dive into GPUBuffer usage flags, uniform and storage binding types, WGSL alignment and stride rules, and upload strategies that avoid padding waste and frame-to-frame data races.'
---

:::note[📌 Chapter Overview]
No matter how elegant your shaders are, if the bytes the CPU sends to the GPU land at the wrong offsets, your image will distort and your numbers will come back garbled. This chapter starts with GPUBuffer usage flags and binding types, works through WGSL alignment rules and the padding traps inside arrays of structs, and finishes with a safe multi-frame upload strategy so data flows correctly and smoothly between CPU and GPU.
:::

## 6-1 Buffer Types and Uses

WebGPU abstracts the data channel between CPU and GPU as a `GPUBuffer`. It resembles a JavaScript `TypedArray` at first glance, but with one crucial difference: once a `GPUBuffer` is created, its **size and usage are fixed and cannot be changed**; to use a different size you must destroy it and create a new one. You create one with `device.createBuffer({ size, usage, mappedAtCreation })`, where `size` is in bytes and `usage` is a set of bit flags combined with `|` that declares up front how the buffer will be used.

| usage flag | Purpose | Common partners and constraints |
| --- | --- | --- |
| `VERTEX` | Vertex attribute buffer read by input assembly | Often paired with `COPY_DST` |
| `INDEX` | Index buffer read by `drawIndexed` | Often paired with `COPY_DST` |
| `UNIFORM` | Bound as a WGSL `var<uniform>` | Often paired with `COPY_DST` |
| `STORAGE` | Bound as a WGSL `var<storage, ...>` | Often paired with `COPY_DST`, `COPY_SRC` |
| `COPY_SRC` | Source of a buffer-to-buffer copy | Paired with `MAP_WRITE` for uploads |
| `COPY_DST` | Destination of a buffer-to-buffer copy | Paired with `MAP_READ` for readback |
| `MAP_READ` | CPU reads contents after mapping | **Only** allowed with `COPY_DST` |
| `MAP_WRITE` | CPU writes contents after mapping | **Only** allowed with `COPY_SRC` |
| `INDIRECT` | Holds indirect draw/dispatch arguments | Often paired with `COPY_DST` |
| `QUERY_RESOLVE` | Receives resolved timestamp query results | Often paired with `COPY_SRC` |

Mapping is the mechanism that lets the CPU directly read or write GPU-visible memory, but the specification is strict: `MAP_READ` may be combined only with `COPY_DST`, and `MAP_WRITE` only with `COPY_SRC`; the two cannot appear on the same buffer, nor can they be mixed with usages such as `VERTEX` or `UNIFORM`. After `mapAsync()` resolves, call `getMappedRange()` to obtain an `ArrayBuffer` for reading or writing, and always call `unmap()` when finished. Once unmapped, that `ArrayBuffer` is immediately invalidated, and the GPU may then use the buffer in commands.

In practice there are three ways to get data into a buffer: use `mappedAtCreation: true` to fill initial data once at creation; use `device.queue.writeBuffer()` for small per-frame updates, which is ordered by the queue and requires no mapping; or, for large uploads and GPU-to-CPU readback, create a staging buffer with `MAP_WRITE | COPY_SRC` or `MAP_READ | COPY_DST` and pair it with `copyBufferToBuffer()` and `mapAsync()`.

In a `GPUBindGroupLayout`, buffer bindings come in three types, each of which must match its WGSL declaration:

| Binding type | WGSL declaration | Access | Typical use |
| --- | --- | --- | --- |
| `'uniform'` | `var<uniform>` | Read-only | Per-frame transform matrices, camera and material parameters |
| `'storage'` | `var<storage, read_write>` | Read-write | Particles and buffers updated by compute shaders |
| `'read-only-storage'` | `var<storage, read>` | Read-only | Large light arrays, instance data, lookup tables |

In addition, `minBindingSize` lets the driver validate the bound size ahead of time, while `hasDynamicOffset` allows passing an offset at `setBindGroup` time. Keep hardware limits in mind: `maxUniformBufferBindingSize` defaults to just 65536 bytes (64 KiB), so anything larger must use storage; `maxStorageBufferBindingSize` defaults to roughly 128 MiB, a dramatic difference in capacity.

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

:::tip[💡 Tip]
When creating a buffer you intend to update, include `COPY_DST` so you can later fill it with `writeBuffer` or `copyBufferToBuffer`; omitting it is the most common reason a buffer is created successfully yet refuses all writes. If you only need to initialize it once, `mappedAtCreation: true` is simpler than creating a separate staging buffer.
:::

:::warning[⚠️ Common mistakes]
Never mix `MAP_READ` or `MAP_WRITE` with `VERTEX`/`UNIFORM`/`STORAGE` in the same `usage`; the specification permits only `MAP_READ | COPY_DST` and `MAP_WRITE | COPY_SRC`, and violating this triggers a validation error immediately. Likewise, calling `destroy()` or re-mapping a buffer that the GPU still references causes undefined behavior or a validation failure.
:::

:::example[📝 Example 1: Creating and sizing a vertex buffer]
**Problem**: There are 1024 vertices, each containing `position` (vec3) and `color` (vec3), stored as `f32`, and the CPU updates them every frame. What should the buffer size and `usage` be?

**Steps**:

1. Each vertex has 6 `f32` values, so 6 × 4 = 24 bytes.
2. 1024 × 24 = 24576 bytes, a multiple of 4 and therefore valid.
3. `VERTEX` is needed for input assembly, and `COPY_DST` is needed for per-frame `writeBuffer` calls.

**Solution**: Use `size: 24576` and `usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST`. To seed initial data at creation, add `mappedAtCreation: true`, fill it, then `unmap()`, and update each frame with `writeBuffer`. In the matching vertex layout, set stride to 24, with `position` at offset 0 and `color` at offset 12, both using format `float32x3`.
:::

:::example[📝 Example 2: Choosing uniform or storage]
**Problem**: A scene has 4096 lights, each 48 bytes, and the shader needs read-only traversal of all of them. Should you choose a uniform or a storage binding?

**Steps**:

1. Total size is 4096 × 48 = 196608 bytes, about 192 KiB.
2. `maxUniformBufferBindingSize` defaults to 65536 bytes, so 192 KiB clearly exceeds it.
3. The shader only reads, which fits the `'read-only-storage'` use case.

**Solution**: Choose storage. Create the buffer with `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`, set `buffer: { type: 'read-only-storage' }` in the bind group layout, and declare `@group(0) @binding(0) var<storage, read> lights: array<Light>;` in WGSL. Using uniform by mistake would fail validation for exceeding the 64 KiB limit.
:::

:::quiz[🧠 Quiz 6-1]
**1. What is the smallest correct `usage` combination when the CPU fills vertex data at creation and updates it every frame?**
- [x] `VERTEX | COPY_DST` (with `mappedAtCreation` or `writeBuffer`)
- [ ] `VERTEX | MAP_WRITE`
- [ ] `UNIFORM | COPY_DST`

> Explanation: `VERTEX` lets the pipeline read the buffer and `COPY_DST` lets the CPU write it; `MAP_WRITE` cannot be combined with `VERTEX`, and `UNIFORM` is not a vertex buffer usage.

**2. `MAP_READ` may only be combined with which flag?**
- [x] `COPY_DST`
- [ ] `VERTEX`
- [ ] `STORAGE`

> Explanation: Readback works by calling `copyBufferToBuffer` into a `MAP_READ | COPY_DST` staging buffer and then mapping it, so the specification restricts `MAP_READ` to `COPY_DST` alone.

**3. To bind a 200 KB read-only light array, what should `buffer.type` be in the bind group layout?**
- [x] `'read-only-storage'`
- [ ] `'uniform'`
- [ ] `'storage'`

> Explanation: 200 KB exceeds the default 64 KiB uniform limit and the shader only reads, so `'read-only-storage'` is correct; `'storage'` means `read_write` and grants unnecessary write access.
:::

## 6-2 Alignment Rules: std140/std430 and WGSL Layout

A GPU does not fetch memory byte by byte at arbitrary positions; each data type must begin on a specific **alignment** boundary. The idea comes from OpenGL packing rules such as `std140` and `std430`: the former rounds every array stride and struct size up to 16 bytes for compatibility, while the latter relaxes alignment for arrays of scalars and vectors to pack more tightly. WebGPU's WGSL **does not adopt** either set verbatim; it defines its own "address space layout constraints". Broadly speaking, WGSL uniform resembles `std140` and WGSL storage resembles `std430`, but there are subtle differences, so always consult the WGSL specification.

The following table lists the alignment and size of WGSL's base types, where `AlignOf(T)` is the alignment and `SizeOf(T)` is the size in bytes:

| Type | AlignOf | SizeOf | Notes |
| --- | --- | --- | --- |
| `f32` / `i32` / `u32` | 4 | 4 | Scalar |
| `vec2<f32>` | 8 | 8 | Two components |
| `vec3<f32>` | 16 | 12 | Size 12, but alignment 16, leaving 4 bytes at the end |
| `vec4<f32>` | 16 | 16 | Four components |
| `mat2x2<f32>` | 8 | 16 | 2 `vec2` column vectors |
| `mat3x3<f32>` | 16 | 48 | 3 `vec3` columns, stride 16 per column |
| `mat4x4<f32>` | 16 | 64 | 4 `vec4` columns |
| `array<T, N>` | `AlignOf(T)` | `N × roundUp(AlignOf(T), SizeOf(T))` | Element stride is `roundUp(AlignOf(T), SizeOf(T))` |
| `struct S` | Max of members' `AlignOf` | `roundUp(AlignOf(S), lastOffset + SizeOf(lastMember))` | Tail rounded up to the struct alignment |

From this come two core formulas: a struct member's offset is the current offset rounded up to that member's `AlignOf`, and an array's element stride is `SizeOf(T)` rounded up to `AlignOf(T)`. Take `vec3<f32>`: it occupies only 12 bytes yet demands 16-byte alignment, so a following `f32` gets pushed 4 bytes forward, creating invisible padding.

The distinction between the uniform and storage address spaces is especially important. In **uniform**, WGSL additionally requires struct alignment to be a multiple of 16 and array element strides to be multiples of 16; thus `array<f32, 8>` has a stride of 16 and totals 128 bytes in uniform, whereas in **storage** it follows natural alignment with a stride of 4, totaling only 32 bytes. Dynamic offsets must be multiples of `device.limits.minUniformBufferOffsetAlignment` (default 256) and `minStorageBufferOffsetAlignment` (default 256). A runtime-sized array is allowed only in storage, never in uniform.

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

:::tip[💡 Tip]
Pack scalars into the four components of a `vec4` — for example `position.xyz` plus `life`, or `color.rgb` plus `speed`. This satisfies uniform's 16-byte stride requirement, eliminates tail padding, and makes the same struct layout identical in both uniform and storage — a common idiom for both performance and maintainability.
:::

:::warning[⚠️ Common mistakes]
Do not assume `vec3<f32>` can be tightly packed just because it occupies 12 bytes; its alignment is 16, which forces padding after it. Nor should you copy OpenGL `std140` rules for `mat3` or `array<vec3>` directly into WGSL storage: in WGSL, `mat3x3<f32>` is three `vec3` columns each aligned to 16 for 48 bytes total, derived differently than in GLSL, so copying rules by rote can easily add or drop 16 bytes.
:::

:::example[📝 Example 1: Computing member offsets and struct size]
**Problem**: In the storage address space, what are the member offsets and total size of `struct Params { scale: f32, offset: vec3<f32>, tint: vec4<f32> }`?

**Steps**:

1. `scale` starts at offset 0 with size 4, ending at 4.
2. `offset` is `vec3<f32>` with alignment 16 → the next multiple of 16 is 16, so offset 16, size 12, ending at 28.
3. `tint` is `vec4<f32>` with alignment 16 → offset 32, size 16, ending at 48.
4. Struct alignment is `max(4, 16, 16) = 16`, and size is `roundUp(16, 48) = 48`.

**Solution**: `scale@0`, `offset@16`, `tint@32`, total 48 bytes, with 12 bytes of padding between `scale` and `offset`. If you reorder the fields by descending alignment to `tint`, `offset`, `scale`, you get `tint@0`, `offset@16`, `scale@28` and a total size of 32 bytes, saving 16 bytes.
:::

:::example[📝 Example 2: The real cost of a scalar array in uniform]
**Problem**: A WGSL uniform declares `weights: array<f32, 8>`. How many bytes should the CPU allocate? What if the same array is placed in storage?

**Steps**:

1. Uniform requires array element alignment rounded up to 16 → stride = `roundUp(16, 4) = 16`.
2. 8 × 16 = 128 bytes.
3. Storage uses natural alignment → stride = `roundUp(4, 4) = 4`, so 8 × 4 = 32 bytes.

**Solution**: Uniform needs 128 bytes while storage needs only 32, a fourfold difference. Binding just 32 bytes of eight `f32` values to a uniform would fail validation for insufficient `minBindingSize`. In practice, pack four scalars into one `vec4` and declare `array<vec4<f32>, 2>`, which is exactly 32 bytes in both uniform and storage.
:::

:::quiz[🧠 Quiz 6-2]
**1. What are the AlignOf and SizeOf of `vec3<f32>`?**
- [x] Alignment 16, size 12
- [ ] Alignment 12, size 12
- [ ] Alignment 16, size 16

> Explanation: In WGSL, `vec3<f32>` has a size of 12 bytes but an alignment of 16 bytes, so it often carries 4 bytes of tail padding.

**2. In the WGSL uniform address space, what is the element stride of `array<f32, 4>`?**
- [x] 16 bytes
- [ ] 4 bytes
- [ ] 12 bytes

> Explanation: Uniform requires array strides to be multiples of 16, so `roundUp(16, 4) = 16`; in storage it would be 4.

**3. Which statement about WGSL and `std140`/`std430` is correct?**
- [x] WGSL defines its own address space layout constraints; uniform resembles `std140` and storage resembles `std430`, but neither can be applied verbatim
- [ ] WGSL is exactly identical to `std140`
- [ ] WGSL is exactly identical to `std430`

> Explanation: WGSL's rules are close to both but differ in details such as how matrices and vectors are derived, so the WGSL specification table is authoritative.
:::

## 6-3 Arrays of Structs and Padding Pitfalls

When structs are placed in arrays, the cost of padding is multiplied by the number of elements. In WGSL, the stride of `array<T, N>` is `roundUp(AlignOf(T), SizeOf(T))`, meaning each element is rounded up to its own alignment. If poor field ordering adds 16 bytes of tail padding to a struct, a million elements waste 16 MB of video memory and bandwidth for nothing.

There are two classic traps. The first is **placing a scalar before a vector**, as in `struct { life: f32, position: vec3<f32> }`: `life` occupies offsets 0 to 4, while `position` requires 16-byte alignment, so 12 bytes of padding are inserted in between; move `position` first and `life` last and the total size drops at once from 32 to 16. The second is **multiple `vec3` fields causing tail padding**: two `vec3` fields such as `position` and `color` each align to 16, and if loose scalars follow, the struct is often rounded up to a multiple of 16, leaving a 12-byte gap.

| Common pitfall | Problematic layout | Impact | Fix |
| --- | --- | --- | --- |
| Scalar before vector | `f32 a; vec3<f32> b;` | Inserts 12 bytes of padding | Sort fields by descending alignment |
| `vec3` tail not rounded | Last field is `vec3<f32>` | 4–12 bytes of tail padding | Add a scalar or switch to `vec4` |
| Scalar array in uniform | `array<f32, N>` | Stride 16, fourfold waste | Pack into `array<vec4<f32>, N/4>` |
| Struct size not a multiple of 16 | Array element stride inflated | Every element uses extra space | Pad or pack into `vec4` |
| Misusing a runtime-sized array | Placed in uniform or mid-struct | Validation failure | Move to storage and place last in the struct |

WGSL provides three compile-time built-ins — `sizeOf<T>()`, `alignOf<T>()`, and `offsetOf<S, "m">()` — so you can verify a layout directly in the shader instead of doing mental arithmetic. Another frequent need is an **array of variable length**: WGSL allows a runtime-sized array as the last member of a storage struct and exposes its element count via `arrayLength(&s.items)`, but uniform does not support this.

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

:::tip[💡 Tip]
After writing a struct, verify offsets at compile time with `sizeOf<T>()`, `alignOf<T>()`, and `offsetOf<S, "m">()`, then cross-check them against the indices in your JS `Float32Array`. When the two sides disagree, the culprit is almost always a forgotten 16-byte alignment for `vec3<f32>`. Packing scalars into the fourth component of a `vec4` usually removes most padding in one stroke.
:::

:::warning[⚠️ Common mistakes]
Do not write values tightly in declaration order on the JS side. Struct members are aligned automatically by the compiler, so a tightly packed JS write produces misaligned data when the shader reads it; `array<vec3<f32>>` has a stride of 16 rather than 12 in WGSL, making it the easiest trap to fall into. Also, runtime-sized arrays cannot appear in uniform or in the middle of a struct.
:::

:::example[📝 Example 1: Total memory of a struct array]
**Problem**: `array<BadParticle, 1000>` is declared in storage, where `BadParticle` is the struct shown above. How many bytes are required? What about `PackedParticle`?

**Steps**:

1. `BadParticle`: `life@0`, `position@16`, `speed@28`, `color@32`, alignment 16, size `roundUp(16, 44) = 48`, so stride 48.
2. 1000 × 48 = 48000 bytes.
3. `PackedParticle`: two `vec4<f32>` fields, alignment 16, size 32, stride 32, so 1000 × 32 = 32000 bytes.

**Solution**: 48000 bytes versus 32000 bytes, saving 16000 bytes (about 33%). At a scale of a million particles, that grows to 16 MB saved, along with nearly half the memory bandwidth pressure.
:::

:::example[📝 Example 2: Declaring a runtime-sized array correctly]
**Problem**: You want to read a variable-length list of `Particle` values from a storage buffer. How should it be declared in WGSL, and how should the CPU lay out the leading fields?

**Steps**:

1. A runtime-sized array must be wrapped in a struct as its last field.
2. Define `struct SceneData { count: u32, _pad: vec3<u32>, items: array<Particle> };`, so `items` starts at offset 16, matching `Particle`'s 16-byte alignment.
3. Declare `@group(0) @binding(0) var<storage, read> scene: SceneData;`, and query the actual element count with `arrayLength(&scene.items)`.

**Solution**: Put `count` at offset 0, followed by 12 bytes of padding (a `vec3<u32>` or three `u32` placeholders), and place `items` from offset 16 onward. On the JS side, write a 4-byte `count` and 12 bytes of padding first, then `count` particle records of 32 bytes each; total buffer size must be at least `16 + count * 32`.
:::

:::quiz[🧠 Quiz 6-3]
**1. What is the element stride formula for `array<T, N>` in WGSL?**
- [x] `roundUp(AlignOf(T), SizeOf(T))`
- [ ] `SizeOf(T)`
- [ ] `roundUp(16, SizeOf(T))`

> Explanation: The element stride rounds `SizeOf(T)` up to `AlignOf(T)`; the extra 16-byte rounding applies only to the uniform address space, not to all arrays.

**2. Which declaration wastes the most space in a uniform buffer?**
- [x] `array<f32, 100>`
- [ ] `array<vec4<f32>, 25>`
- [ ] `mat4x4<f32>`

> Explanation: `array<f32, 100>` has a stride of 16 in uniform, totaling 1600 bytes, whereas `array<vec4<f32>, 25>` needs only 400 bytes.

**3. What condition must a runtime-sized array satisfy in WGSL?**
- [x] It must live in the storage address space and be the last member of a struct
- [ ] It can appear anywhere in uniform
- [ ] It can be passed directly as a function parameter

> Explanation: Because its length is determined by the buffer size, WGSL permits it only as the final field of a storage struct, with its length queried via `arrayLength()`.
:::

## 6-4 Upload Strategies and Double Buffering

The CPU and GPU operate asynchronously: after submitting commands, the CPU does not wait for the GPU to finish drawing but moves on to prepare the next frame. That is what delivers high throughput, yet it also creates a classic problem — **while the CPU is busy updating a uniform buffer, the GPU may still be reading the same buffer from the previous frame**. With only one buffer, overwriting it causes flicker or mixes data from consecutive frames.

| Upload strategy | Best for | Cost and traits | Alignment/constraints |
| --- | --- | --- | --- |
| `mappedAtCreation` | One-time initialization at creation | No extra copy, simplest | Must `unmap()` before use |
| `queue.writeBuffer` | Small per-frame uniform/vertex updates | Ordered by the queue, no mapping | `offset` and `size` must be multiples of 4 |
| staging buffer + `copyBufferToBuffer` | Large uploads or GPU→CPU readback | Needs `mapAsync` and an extra copy | `MAP_WRITE` with `COPY_SRC`; `MAP_READ` with `COPY_DST` |
| Multi-buffering (double/triple) | Per-frame updates with frames in flight | 2–3× memory for safety | Per-slot bind group or 256-aligned dynamic offset |

**Double buffering** means preparing two (or three) uniform buffers of equal size with matching bind groups and rotating through them with `frame % FRAME_SLOTS`. The CPU always writes to the current frame's slot while the GPU reads a different slot already submitted to it, so the two never interfere. When the browser allows 2–3 frames in flight at once (the common `maxFramesInFlight` pattern), **triple buffering** is more robust than double buffering, usually at a cost of only a few hundred extra bytes.

If you would rather not maintain multiple bind groups, use a **single buffer with dynamic offsets** instead: allocate `FRAME_SLOTS × 256` bytes, set `hasDynamicOffset: true` in the `GPUBindGroupLayout`, and select the slot at submission with `pass.setBindGroup(0, bindGroup, [slot * 256])`. The offset must be a multiple of `minUniformBufferOffsetAlignment` (default 256), and the number of simultaneously active dynamic uniform bindings is limited by `maxDynamicUniformBuffersPerPipelineLayout` (default 8).

To read results back from the GPU (for example, compute shader output), create a `MAP_READ | COPY_DST` staging buffer, submit a `copyBufferToBuffer` into it, `await buffer.mapAsync(GPUMapMode.READ)`, read through `getMappedRange()`, and finally `unmap()` and `destroy()` as appropriate. Remember that mapping is asynchronous: you cannot obtain a mapped range before it completes.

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

:::tip[💡 Tip]
Triple buffering is usually worth the small extra cost over double buffering: a browser may keep 2–3 frames in flight, and three slots prevent the CPU from catching up and overwriting data the GPU is still reading, for just 256 extra bytes. Pre-create the bind group for each slot, and the render loop reduces to a single array index with almost no overhead.
:::

:::warning[⚠️ Common mistakes]
Never submit commands that use a buffer while it is still mapped, and never call `writeBuffer` on a mapped buffer; calling `getMappedRange()` before `mapAsync()` resolves throws an exception. In addition, a dynamic offset that is not a multiple of 256 fails validation immediately in `setBindGroup()`, while `writeBuffer`'s `offset` and `size` must be multiples of 4.
:::

:::example[📝 Example 1: Planning multi-frame uniform space]
**Problem**: A `Uniforms` struct is 80 bytes (already aligned to 16), and you want to support up to 3 frames in flight. Calculate the total space required for "multi-buffering" versus "a single buffer with dynamic offsets".

**Steps**:

1. Multi-buffering: each buffer is at least 80 bytes, padded to 256 in practice for convenient alignment; 3 × 256 = 768 bytes.
2. Dynamic offsets: the slot stride must be `minUniformBufferOffsetAlignment = 256`; 3 × 256 = 768 bytes.
3. Both total the same, but dynamic offsets need one bind group while multi-buffering needs three.

**Solution**: Both require 768 bytes. If the struct grows to 300 bytes, multi-buffering pads each slot to 304 (or 512), totaling 912 (or 1536) bytes; dynamic offsets must round the slot stride up to the next multiple of 256, namely 512, totaling 1536 bytes. So when the struct size is close to a multiple of 256, multi-buffering is actually more space-efficient.
:::

:::example[📝 Example 2: Diagnosing flicker from a single buffer]
**Problem**: A developer uses a single uniform buffer, calling `writeBuffer` before `submit` every frame, yet the image occasionally flickers. What might be the cause, and how should it be fixed?

**Steps**:

1. Check whether asynchronous updates or interleaved submission and writes overwrite the buffer while the GPU still reads the previous frame.
2. Check whether the buffer was ever mapped without a matching `unmap()`, or whether `writeBuffer` was called on a mapped buffer.
3. The real fix is to make each frame's buffer independent: rotate through multiple buffers, or use a single buffer with 256-aligned dynamic offsets.

**Solution**: Although `queue.writeBuffer` and queue submission are ordered, a single slot with multiple frames in flight remains prone to conflicts with other asynchronous writes or scheduling. Switching to triple buffering with a one-to-one mapping between bind groups and slots stops the CPU and GPU from contending for the same memory, and the flicker disappears.
:::

:::quiz[🧠 Quiz 6-4]
**1. What alignment must `device.queue.writeBuffer()` require of `offset` and `size`?**
- [x] Multiples of 4
- [ ] Multiples of 16
- [ ] Multiples of 256

> Explanation: `writeBuffer` requires both `offset` and `size` to be multiples of 4; 256 applies to dynamic offsets or bind group alignment, which is a different constraint.

**2. What is the correct flow for reading data back from the GPU to the CPU?**
- [x] Create a `MAP_READ | COPY_DST` buffer → `copyBufferToBuffer` → `await mapAsync(GPUMapMode.READ)` → `getMappedRange()` → `unmap()`
- [ ] Create the buffer and call `getMappedRange()` immediately
- [ ] Call `writeBuffer` first, then `mapAsync()`

> Explanation: A `MAP_READ` buffer can only be a copy destination; you must copy GPU data into it and wait for mapping to complete before reading.

**3. With a uniform bind group using `hasDynamicOffset: true`, what must the offset passed to `setBindGroup` be?**
- [x] A multiple of `minUniformBufferOffsetAlignment` (default 256)
- [ ] Any byte offset
- [ ] A multiple of `sizeOf<Uniforms>()`

> Explanation: Dynamic offsets are constrained by hardware alignment to multiples of `minUniformBufferOffsetAlignment` (default 256), independent of the struct's own size.
:::

:::try[🧪 Try it]
Run a small alignment experiment: declare two structs in WGSL, one placing an `f32` before a `vec3<f32>` and another sorted by descending alignment, and compare their sizes with `sizeOf<T>()` and `offsetOf<S, "m">()`. Then allocate 1000 elements of each on the JS side with `Float32Array`, upload them to a storage buffer via `queue.writeBuffer`, and observe what garbled values appear when you write tightly in declaration order.
:::

:::challenge[🔥 Challenge]
Design a real-time system for 10000 particles: pack each particle's `position`, `velocity`, and `color` into `vec4` values, update them every frame in a compute shader, and read them back read-only in the render shader; also update a roughly 96-byte camera uniform each frame. Plan the `usage` of every buffer, the binding types in the bind group layouts, and the multi-frame rotation strategy for the uniform, then write the WGSL structs and the matching JS byte layout, ensuring no padding waste and no frame-to-frame data races.
:::

:::key[🔑 Key terms]
**GPUBuffer**: GPU-visible linear memory whose size and `usage` are immutable after creation. **Mapping**: letting the CPU read or write a buffer directly via `mapAsync`/`getMappedRange`/`unmap`. **Staging buffer**: a temporary buffer for uploads or readback, using `MAP_WRITE | COPY_SRC` or `MAP_READ | COPY_DST`. **Alignment**: the requirement that data begin at a multiple of a specific byte count. **Stride**: the byte distance between adjacent array elements. **Padding**: unused bytes inserted to satisfy alignment. **std140/std430**: two OpenGL packing rules useful as a reference for WGSL layout, though WGSL has its own specification. **Runtime-sized array**: an array whose length is determined by buffer size and may only be the last member of a storage struct. **Double/triple buffering**: rotating multiple buffers to prevent the CPU from overwriting data the GPU is still reading. **Dynamic offset**: selecting a uniform slot at `setBindGroup` time with 256-byte alignment.
:::

:::exam[🏆 Chapter 6 exam]
**1. Which `usage` combination is permitted in WebGPU?**
- [x] `MAP_READ | COPY_DST`
- [ ] `MAP_READ | VERTEX`
- [ ] `MAP_WRITE | UNIFORM`

> Explanation: `MAP_READ` may only pair with `COPY_DST`, `MAP_WRITE` only with `COPY_SRC`, and neither can be combined with `VERTEX`, `UNIFORM`, and similar usages.

**2. Can a `GPUBuffer`'s size be changed after creation?**
- [x] No; you must destroy it and create a new one
- [ ] Yes, by calling `resize()`
- [ ] Yes, by extending it with `writeBuffer`

> Explanation: `size` and `usage` are fixed at creation; to get a different size, call `destroy()` on the old buffer and create a new one.

**3. What is the `SizeOf` of `vec3<f32>` in WGSL?**
- [x] 12
- [ ] 16
- [ ] 8

> Explanation: `vec3<f32>` occupies 12 bytes, but its `AlignOf` is 16, so it often comes with padding.

**4. What are the size and alignment of `mat4x4<f32>`?**
- [x] Size 64, alignment 16
- [ ] Size 48, alignment 16
- [ ] Size 64, alignment 4

> Explanation: `mat4x4<f32>` consists of 4 `vec4<f32>` columns, with alignment 16 and total size 64 bytes.

**5. How many bytes does `array<f32, 4>` occupy in a WGSL uniform?**
- [x] 64
- [ ] 16
- [ ] 48

> Explanation: Uniform requires a stride of 16, so `4 × 16 = 64` bytes; in storage it would be only 16 bytes.

**6. What are the alignment and size of `struct { a: f32, b: vec3<f32> }` in storage?**
- [x] Alignment 16, size 32
- [ ] Alignment 16, size 16
- [ ] Alignment 4, size 16

> Explanation: `a@0`, and `b` aligns to 16 so it starts at offset 16 and ends at 28; struct alignment 16 rounds the size to 32. Swapping the fields reduces it to 16.

**7. Which approach most effectively reduces padding waste in an array of structs?**
- [x] Sort fields by descending alignment and pack scalars into `vec4`
- [ ] Change every `f32` to `i32`
- [ ] Increase the array length

> Explanation: Sorting and `vec4` packing eliminate intermediate and tail padding; changing types or length does not alter alignment rules.

**8. Where can a runtime-sized array appear?**
- [x] In the storage address space, as the last member of a struct
- [ ] Anywhere in the uniform address space
- [ ] Passed directly as a function parameter

> Explanation: Its length is determined by buffer size, so it is restricted to the last field of a storage struct, with its count obtained via `arrayLength()`.

**9. What is the main purpose of double/triple buffering?**
- [x] Preventing the CPU from overwriting uniform data the GPU is still reading
- [ ] Reducing lines of code
- [ ] Increasing a single buffer's alignment multiple

> Explanation: Rotating slots gives the CPU and GPU separate memory, eliminating data races caused by asynchronous execution.

**10. What alignment must the offset satisfy when `setBindGroup` uses a dynamic offset?**
- [x] A multiple of `minUniformBufferOffsetAlignment` (default 256)
- [ ] A multiple of 4
- [ ] No restriction at all

> Explanation: Dynamic offsets are constrained by hardware alignment to multiples of `minUniformBufferOffsetAlignment` (default 256), unlike `writeBuffer`'s 4-byte requirement.
:::
