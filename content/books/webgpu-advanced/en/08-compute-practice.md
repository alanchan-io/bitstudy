---
title: 'Compute Shaders in Practice'
order: 8
level: 3
minutes: 20
summary: 'Apply compute shaders to real tasks: convolution and blur with shared memory, parallel prefix sums and reductions, ping-pong buffers for particle state updates, and race conditions with the correct use of memory barriers.'
---

:::note[📌 Chapter Overview]
Chapter 7 got your first GPU vector addition running; this chapter pushes compute thinking into four common scenarios: how image convolution reuses neighbouring data via `workgroup` shared memory, how parallel prefix sums and reductions combine data in a few steps, why particle simulation needs ping-pong buffers, and how race conditions and `workgroupBarrier` / storage barriers must be placed. By the end you will have the fundamentals for rewriting sequential algorithms as GPU parallel algorithms.
:::

## 8-1 Image Post-Processing: Convolution and Blur

**Convolution** is the core operation of image post-processing: for each output pixel, take a small neighbourhood (kernel), multiply by weights and sum. Gaussian blur, sharpening and edge detection are all different convolution kernels. If every invocation reads its entire 3×3 or 5×5 neighbourhood straight from global memory, neighbouring invocations read heavily overlapping data, wasting expensive bandwidth on duplicate reads.

The fix is **`var<workgroup>` shared memory**: a 64×1 or 8×8 workgroup cooperatively loads a block of input including a **halo** of border texels into shared memory, calls `workgroupBarrier()` so everyone finishes writing, then reads the neighbourhood it needs from shared memory. Shared memory has far lower latency than global memory, and each block is fetched from global memory only once — especially worthwhile for kernels of 5×5 and larger.

| Implementation | Global reads per pixel (3×3) | Advantage | Disadvantage |
| --- | --- | --- | --- |
| Direct global sampling | 9 | Simplest code, no synchronisation | High bandwidth waste, slow for large kernels |
| Shared memory + halo | ≈ 1 (including amortised borders) | Repeated data stays inside the workgroup | Needs barrier and boundary-index handling |
| Separable two-pass 1D | 3 + 3 = 6 (or lower with shared memory) | Gaussian blur drops from O(k²) to O(2k) | Needs two passes and an intermediate texture |

The WGSL below has 64 invocations cooperatively load 66 floats (one halo element on each side) before computing a 1D 3-tap blur; note the correspondence between `global_id` and `local_id`, and that reads and writes must not be mixed across the barrier:

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
const WG: u32 = 64u;
var<workgroup> tile: array<f32, 66>;

@compute @workgroup_size(64)
fn blur1d(@builtin(global_invocation_id) gid: vec3u,
          @builtin(local_invocation_id) lid: vec3u,
          @builtin(workgroup_id) wid: vec3u) {
  let base = wid.x * WG;
  let i = lid.x;
  // Load center and one halo element on each side
  tile[i + 1u] = src[min(base + i, arrayLength(&src) - 1u)];
  if (i == 0u) {
    tile[0] = src[base > 0u ? base - 1u : 0u];
  }
  if (i == WG - 1u) {
    tile[WG + 1u] = src[min(base + WG, arrayLength(&src) - 1u)];
  }
  workgroupBarrier();

  let g = base + i;
  if (g < arrayLength(&dst)) {
    dst[g] = 0.25 * tile[i] + 0.5 * tile[i + 1u] + 0.25 * tile[i + 2u];
  }
}
```

2D blur can be done in a horizontal pass followed by a vertical pass (**separable convolution**), reducing `O(k²)` to `O(2k)`; if the data is a `GPUTexture`, you can also use `textureLoad` with a `var<workgroup>` array of `vec4f`, clamping coordinates at the borders when loading.

:::tip[💡 Tip]
Set halo width equal to the convolution radius `r` (1 for 3×3, 2 for 5×5). Work out the shared array size `WG + 2r`, then check that the first and last few invocations fill the left and right halos — that prevents most boundary-pixel bugs.
:::

:::warning[⚠️ Common mistakes]
Forgetting `workgroupBarrier()` after writing shared memory reads undefined old data; conversely, modifying shared memory after the barrier and letting others read without a second barrier creates a race. Another common error is indexing shared memory with `global_id.x` instead of `local_id.x`.
:::

:::example[📝 Example 1: Sizing shared memory for a 5×5 convolution]
**Question**: An 8×8 workgroup computes a 5×5 Gaussian blur using a 2D shared window with a halo radius of 2 on each side. Compute the shared array dimensions and total element count (as `vec4f`), and describe which invocations load the borders.

**Steps**:

1. The workgroup covers 8×8 outputs with halo radius r = 2.
2. Shared window dimensions: `(8 + 2×2) × (8 + 2×2) = 12 × 12 = 144` elements.
3. The 64 invocations must load 144 entries in a loop, e.g. `for (var y = lid.y; y < 12; y += 8)` and `for (var x = lid.x; x < 12; x += 8)`.
4. Global coordinates use `base + (x - 2)`, clamped to the image bounds to avoid out-of-range reads.

**Answer**: `array<vec4f, 144>` (or `array<vec4f, 12 * 12>`), filled cooperatively by 64 invocations using strides of 8 in both dimensions; clamp all borders to `[0, width-1]` and `[0, height-1]`, and call `workgroupBarrier()` once loading completes before starting convolution.
:::

:::example[📝 Example 2: Why the rightmost column of a blur is always wrong]
**Question**: In the 1D blur above, the developer loaded only `tile[i + 1]` and forgot the left and right halos. The middle pixels are fine, but the last output of every workgroup is too dark and the first output of the next workgroup is also wrong. Explain and fix it.

**Steps**:

1. Invocation 63 computes `tile[63]` and needs `tile[64]` (its right neighbour), which nobody wrote.
2. Invocation 0's left neighbour `tile[0]` is likewise uninitialised.
3. Fix: invocation `i == 0` loads `tile[0]`, invocation `i == WG - 1` loads `tile[WG + 1]`, and all three writes finish before `workgroupBarrier()`.
4. Clamp global indices so the last workgroup does not read past the end of the array.

**Answer**: Missing halos make workgroup boundaries read uninitialised shared memory, so seams appear every 64 pixels. Adding one halo tile on each side with the barrier after all writes eliminates the seams.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the main purpose of `var<workgroup>` shared memory in convolution?**
- [x] Letting overlapping neighbourhood data be read from global memory only once
- [ ] Replacing registers so each invocation uses fewer variables
- [ ] Automatically clamping image borders

> Explanation: Shared memory keeps overlapping neighbourhoods on-chip, cutting global memory bandwidth substantially.

**2. Where should `workgroupBarrier()` be placed?**
- [x] After all invocations have written shared memory and before any invocation reads it
- [ ] Before each invocation's individual read and write
- [ ] After the kernel, optional

> Explanation: The barrier guarantees all writes complete so subsequent reads never see undefined data.

**3. What is the 2D shared window size for a 5×5 convolution with an 8×8 workgroup?**
- [x] 12 × 12
- [ ] 8 × 8
- [ ] 10 × 10

> Explanation: Radius r = 2 adds 2 cells on each side: `(8 + 4) × (8 + 4) = 12 × 12`.
:::

## 8-2 Parallel Prefix Sums and Reductions

**Reduction** combines an array into one result — a sum, maximum or minimum — while **prefix sum (scan)** computes `out[i] = src[0] + ... + src[i]` for every position. Both are fundamental parallel building blocks, used for totals, histograms, stream compaction and sorting pre-passes.

The naive approach is a single thread looping over N elements, using only one core. Parallel reduction uses **pairwise merging**: round one adds adjacent pairs into N/2 values, round two merges those into N/4, and so on — only `log₂N` rounds. Each workgroup typically performs a local reduction in shared memory, writes its per-group result to global memory, and a second pass or single workgroup combines those into the final answer.

| Task | Sequential | Parallel reduction / scan | When to use |
| --- | --- | --- | --- |
| Sum / max | O(N), 1 thread | O(N/P + log P), P threads | Statistics of any length |
| Inclusive prefix sum | O(N) | Blelloch / Hillis–Steele, ≈ 2N work, O(log N) depth | Compaction, allocation offsets |
| Exclusive prefix sum | O(N) | Same, output shifted right by one | Determining each element's write position |
| Histogram | O(N) | Per-workgroup private bins + atomic adds | Image statistics, sorting |

**Hillis–Steele inclusive scan** is conceptually simple: at `offset = 1, 2, 4, ...`, each position `i` adds `src[i - offset]`, but everyone must read the round's input before anyone writes, so it uses **double buffering** (two shared arrays swapped) or synchronized read/write separation; otherwise a thread may read a value updated in the same round and produce wrong prefixes. Blelloch scan first does an "up-sweep" (reduce) then a "down-sweep", doing about half the work of Hillis–Steele — better for large arrays.

The WGSL below performs a 64-element inclusive prefix sum in one workgroup using Hillis–Steele with two shared arrays to avoid read/write conflicts:

```wgsl
@group(0) @binding(0) var<storage, read> src: array<u32>;
@group(0) @binding(1) var<storage, read_write> dst: array<u32>;
var<workgroup> a: array<u32, 64>;
var<workgroup> b: array<u32, 64>;

@compute @workgroup_size(64)
fn scan64(@builtin(local_invocation_id) lid: vec3u,
          @builtin(workgroup_id) wid: vec3u) {
  let i = lid.x;
  let g = wid.x * 64u + i;
  a[i] = src[g];
  workgroupBarrier();

  var offset = 1u;
  loop {
    if (offset >= 64u) { break; }
    if (i >= offset) {
      b[i] = a[i] + a[i - offset];
    } else {
      b[i] = a[i];
    }
    workgroupBarrier();
    a[i] = b[i];
    workgroupBarrier();
    offset = offset * 2u;
  }
  dst[g] = a[i];
}
```

For arrays larger than one workgroup, use a **two-level scan**: the first pass gives each workgroup its local total and local prefix sum; a second pass scans the local totals to obtain a base offset per block; a third pass adds each block's base offset to its local prefix sum. This is the standard recipe for stream compaction (packing qualifying elements tightly at the front of an array).

:::tip[💡 Tip]
To debug a prefix sum, feed an array of all 1s: an inclusive scan should output `1, 2, 3, ..., N`. A misplaced barrier immediately produces wrong numbers after `offset = 2`.
:::

:::warning[⚠️ Common mistakes]
Reading `a[i - offset]` and writing back to `a[i]` in the same Hillis–Steele round without double buffering or synchronization lets earlier-finished threads read values already updated in that round, breaking correctness. Another mistake is forgetting to write the final result back to the global buffer.
:::

:::example[📝 Example 1: Hand-computing an 8-element inclusive prefix sum]
**Question**: For `src = [1, 2, 3, 4, 5, 6, 7, 8]`, write the array after Hillis–Steele rounds `offset = 1, 2, 4` and confirm the final result.

**Steps**:

1. Initial: `[1, 2, 3, 4, 5, 6, 7, 8]`.
2. `offset = 1`: add the previous item → `[1, 3, 5, 7, 9, 11, 13, 15]`.
3. `offset = 2`: add the item two positions back → `[1, 3, 6, 10, 14, 18, 22, 26]`.
4. `offset = 4`: add the item four positions back → `[1, 3, 6, 10, 15, 21, 28, 36]`.

**Answer**: Final inclusive prefix sum `[1, 3, 6, 10, 15, 21, 28, 36]`, matching sequential accumulation. For an exclusive prefix sum (sum of all preceding elements), shift right by one and prepend 0: `[0, 1, 3, 6, 10, 15, 21, 28]`.
:::

:::example[📝 Example 2: Stream compaction with exclusive prefix sum]
**Question**: An array of length 8 is `[3, 0, 5, 0, 0, 7, 2, 0]`. Explain how exclusive prefix sum determines the write position of each non-zero element when compacting them to the front.

**Steps**:

1. Convert non-zero entries to 1 and zeros to 0: mask `[1, 0, 1, 0, 0, 1, 1, 0]`.
2. Exclusive prefix sum of the mask gives positions `[0, 1, 1, 2, 2, 2, 3, 4]` (positions of zero entries are meaningless).
3. For every `mask[i] == 1`, write `src[i]` to `dst[positions[i]]`.
4. Result: `dst[0]=3, dst[1]=5, dst[2]=7, dst[3]=2`, valid length = sum of mask = 4.

**Answer**: Exclusive prefix sum equals "how many qualifying elements precede this one," exactly the destination index — with no atomic operations needed. It is widely used for particle filtering, culling invisible objects and sparse data compaction.
:::

:::quiz[🧠 Quiz 8-2]
**1. How many rounds does parallel reduction take approximately?**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N²)

> Explanation: Each round halves the data, so about log₂N rounds suffice for a sum or maximum.

**2. Why does Hillis–Steele scan need double buffering?**
- [x] To prevent a value updated earlier in the same round from being read as an old value by another invocation
- [ ] Because shared memory is too small
- [ ] To support atomic operations

> Explanation: Each round must read the complete snapshot of the previous round; in-place read/write destroys that synchrony.

**3. What is exclusive prefix sum used for in stream compaction?**
- [x] Computing each retained element's write position in the compact output array
- [ ] Randomly shuffling elements
- [ ] Replacing the depth test

> Explanation: Exclusive prefix sum equals "number of retained elements before this one," giving the target index without atomics.
:::

## 8-3 Particle Simulation and State Updates

Particle systems are典型 **state-dependent** computations: frame t's position derives from frame t−1's position and velocity. If a compute shader reads and writes the same buffer directly, different invocations may read values others have already modified, producing order-dependent results that vary from run to run. The standard solution is **ping-pong buffers**: prepare two identically formatted storage buffers; one pass reads A and writes B, the next reads B and writes A, swapping roles each frame.

A particle usually holds `pos: vec2f`, `vel: vec2f`, `life: f32` and similar fields; WGSL struct sizes obey alignment rules (e.g. `vec2f` aligns to 8 bytes), so the JS `Float32Array` must use the same stride, with both sides sharing one field definition. Updating integrates position from velocity, applies gravity or vortex forces, decays life, bounces or respawns at boundaries, and writes the new state to the destination buffer.

If particles must affect one another (collisions or flocking), simple ping-pong is not enough: neighbour queries need spatial hashing or grid binning (typically with `atomicAdd` counting per-cell particles) plus additional passes. That is far more expensive, so most real-time particle effects interact only with a force field rather than all-pairs.

| Design item | Approach | Consideration |
| --- | --- | --- |
| State storage | Two storage buffers (ping-pong) | Avoid reading and writing the same buffer in one pass |
| Integration | Euler `p += v * dt` | Simple and fast; unstable if `dt` is large |
| Forces | Gravity, wind, vortices, drag | Prefer closed-form expressions over branches |
| Life & respawn | `life -= dt`; reset when expired | Use `select` to reduce divergence |
| Particle interaction | Spatial hashing + multiple passes | High cost, only when necessary |
| Rendering | Vertex shader reads particle buffer via `@builtin(vertex_index)` | Data stays on GPU, no CPU round trip |

The WGSL below updates 2D particles with ping-pong, respawning at random positions when life expires; `storage` `read` and `read_write` bind to different buffers, and JS swaps bind groups each frame:

```wgsl
struct Particle {
  pos: vec2f,
  vel: vec2f,
  life: f32,
  seed: f32,
};
@group(0) @binding(0) var<storage, read> src: array<Particle>;
@group(0) @binding(1) var<storage, read_write> dst: array<Particle>;
@group(0) @binding(2) var<uniform> sim: vec4f; // dt, gravity, drag, time

fn hash(x: f32) -> f32 {
  return fract(sin(x * 12.9898 + sim.w) * 43758.5453);
}

@compute @workgroup_size(64)
fn update(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&src)) { return; }
  var p = src[i];
  let dt = sim.x;
  p.vel.y = p.vel.y + sim.y * dt;             // gravity
  p.vel = p.vel * (1.0 - sim.z * dt);          // drag
  p.pos = p.pos + p.vel * dt;                  // integrate
  p.life = p.life - dt;

  // Wrap around the screen; respawn when life expires
  p.pos = select(p.pos, vec2f(-1.0, hash(p.seed)), p.pos.x > 1.0);
  let respawn = p.life <= 0.0;
  if (respawn) {
    p.pos = vec2f(-1.0, hash(p.seed + sim.w) * 2.0 - 1.0);
    p.vel = vec2f(0.4 + hash(p.seed + 1.0) * 0.8, 0.0);
    p.life = 1.0 + hash(p.seed + 2.0) * 2.0;
  }
  dst[i] = p;
}
```

On the JS side, create two bind groups (A→B and B→A) and alternate them each frame; with the compute and render passes in the same command encoder, rendering can read the newly written destination buffer directly, with no `mapAsync` round trip to the CPU.

:::tip[💡 Tip]
Align particle struct fields to multiples of 16 bytes (e.g. `vec2f pos, vec2f vel, vec2f extra`) to avoid WGSL hidden padding clashing with JS `Float32Array` stride; define a shared `FLOATS_PER_PARTICLE` constant for both sides.
:::

:::warning[⚠️ Common mistakes]
Binding the same buffer as both `var<storage, read>` and `var<storage, read_write>` hoping "read then write" is safe. WebGPU forbids aliasing one buffer for read and write in the same pass; use two distinct buffers with ping-pong. Also, forgetting to swap bind groups in JS makes particles recompute from the same initial state forever.
:::

:::example[📝 Example 1: Designing the ping-pong frame flow]
**Question**: With two particle buffers A and B and initial data in A, write the read/write direction and bind group choice for the first three frames, and say when the render pass can read the latest particles.

**Steps**:

1. Frame 1: compute pass binds `src = A`, `dst = B`, writing B; the render pass in the same encoder reads B.
2. Frame 2: swap roles, compute binds `src = B`, `dst = A`, writing A; rendering reads A.
3. Frame 3: swap again, compute binds `src = A`, `dst = B`; rendering reads B.
4. Because compute and render share one `GPUCommandBuffer`, the GPU guarantees compute completes before rendering starts.

**Answer**: Directions alternate A→B, B→A, A→B, swapping bind groups each frame; the render pass always reads the current frame's `dst` — no `mapAsync` and no CPU wait.
:::

:::example[📝 Example 2: Particles fly off-screen without respawning]
**Question**: A developer notices particles fly off the right edge and vanish instead of respawning. `p.life` is only set to 0 when `p.pos.x > 1.0`, but the respawn check runs before the update and `p.life -= dt` is missing. Identify and fix it.

**Steps**:

1. Missing `p.life = p.life - dt` means life never expires naturally.
2. The boundary condition only zeroes `life`, but if respawn is checked before the update it lags a frame; update life first, then check respawn uniformly.
3. Combine `if (p.life <= 0.0 || p.pos.x > 1.0)` into one respawn branch resetting `pos`, `vel` and `life`.
4. Use `hash(p.seed + sim.w)` so respawn positions vary across particles and frames.

**Answer**: Add life decay and merge "out of bounds" with "life expired" into a single respawn branch resetting position, velocity and life; particles then cycle continuously within the screen instead of disappearing.
:::

:::quiz[🧠 Quiz 8-3]
**1. Why does particle simulation need ping-pong buffers?**
- [x] To avoid reading and writing the same buffer in one pass, which gives undefined results
- [ ] To double the number of particles
- [ ] Because WGSL does not support `vec2f`

> Explanation: State-dependent updates must read the previous frame's snapshot and write to another buffer, swapping roles on the next frame.

**2. When compute and rendering both run on the GPU, is `mapAsync` needed each frame to read particles back?**
- [x] No; a render pass in the same command buffer can read the compute output directly
- [ ] Yes, otherwise rendering cannot see new positions
- [ ] Only when there are fewer than 64 particles

> Explanation: Data stays on the GPU; avoid the expensive CPU↔GPU round trip.

**3. If particles need collision or flocking interaction, what is typically required?**
- [x] Spatial hashing / binning with multi-pass neighbour queries
- [ ] Setting `workgroup_size` to 1
- [ ] Disabling ping-pong and writing in place

> Explanation: All-pairs interaction is O(N²); spatial binning narrows neighbour searches and requires extra passes.
:::

## 8-4 Race Conditions and Memory Barriers

The hardest bugs in parallel computing are often not syntax but **race conditions**: two or more invocations access the same memory location and at least one writes, so the result depends on scheduling order. The classic case is multiple threads doing `counter += 1` on one global counter; this is not atomic — it expands into read, add, write, so concurrent updates lose increments.

WebGPU/WGSL offers three levels of synchronisation:

1. **`workgroupBarrier()`**: synchronises all invocations in one workgroup and guarantees that `workgroup` memory writes before the barrier are visible after it; different workgroups do not wait for one another.
2. **`storageBarrier()`**: guarantees ordering and visibility of reads/writes to `var<storage>` within a workgroup, often paired with `workgroupBarrier()` (with `workgroupUniformLoad` also available).
3. **`atomic<T>`**: `atomicAdd`, `atomicMin`, `atomicMax`, `atomicCompareExchangeWeak` and friends provide hardware atomicity on a single 32-bit integer and work across workgroups — ideal for global histograms, allocation counters and task queues.

| Scenario | Right tool | Explanation |
| --- | --- | --- |
| Shared memory written then read within one workgroup | `workgroupBarrier()` | Most common; convolution, reductions, scans |
| Ordering `var<storage>` reads/writes within one workgroup | `storageBarrier()` | Ensures storage visibility |
| Incrementing a global counter across workgroups | `atomicAdd(&counter, 1u)` | Only atomic operations safely cross groups |
| Preventing reads of not-yet-written scratch data | Barrier + separate passes | A single barrier cannot cross workgroups |
| Dependency between two passes | Separate compute passes / command encoder | GPU guarantees passes execute in order |

The WGSL below uses `atomicAdd` to count qualifying particles and obtain each one's compact write slot:

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
@group(0) @binding(2) var<storage, read_write> count: atomic<u32>;

@compute @workgroup_size(64)
fn compact(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&src)) { return; }
  let value = src[i];
  if (value > 0.0) {
    let slot = atomicAdd(&count, 1u);
    dst[slot] = value;
  }
}
```

Note `atomicAdd` returns the **old value before the addition**, exactly a unique write slot; however, since scheduling order is not fixed, the **relative order** of retained elements is not guaranteed to match the input. If order matters, use the exclusive prefix sum from 8-2. Another critical restriction: **a barrier must not be placed in non-uniform control flow**. If an `if` lets only some invocations call `workgroupBarrier()`, the others wait forever, hanging the program or failing validation; barriers must be reachable by all invocations in the workgroup.

:::tip[💡 Tip]
When a compute bug produces results that are "occasionally wrong but fine on a rerun," assume a race: check for unsynchronised shared-memory reads/writes, non-atomic `+=` targeting the same location, and barriers inside branches taken by only some threads.
:::

:::warning[⚠️ Common mistakes]
Assuming `workgroupBarrier()` synchronises writes to global buffers across *different* workgroups. It only works within one workgroup; cross-workgroup dependencies require separate compute passes or atomic operations. Another error is writing `count = count + 1u` on an `atomic<u32>`, bypassing the atomic instruction and defeating the protection.
:::

:::example[📝 Example 1: Finding lost increments]
**Question**: An array of 10,000 ones is processed by 10,000 invocations each executing `total = total + 1u;` (`total` is `var<storage, read_write> total: u32`), but the read-back is often in the 9xxx instead of 10,000. Explain and fix it.

**Steps**:

1. `total = total + 1u` compiles to read, add, write — not an atomic operation.
2. Concurrent invocations read the same old value, add 1 and write back the same new value, losing updates.
3. Declare `total` as `var<storage, read_write> total: atomic<u32>` and use `atomicAdd(&total, 1u)`.
4. Read the final value in another pass or with `atomicLoad(&total)`.

**Answer**: A classic race. With `atomic<u32>` and `atomicAdd`, hardware makes each increment indivisible, so 10,000 invocations always produce 10,000. If contention on the atomic becomes a hotspot, reduce locally within each workgroup or per-group reduction first, then merge one result per group.
:::

:::example[📝 Example 2: A barrier inside an `if` hangs the GPU]
**Question**: A compute shader is written `if (i < 32u) { tile[i] = src[i]; workgroupBarrier(); }` with `workgroup_size` 64, and execution hangs. Identify the problem and rewrite it.

**Steps**:

1. `workgroupBarrier()` requires all 64 invocations in the workgroup to arrive; only the first 32 enter the `if`, so the other 32 never call the barrier.
2. Separate the conditional write from the barrier: let all invocations reach the barrier while only eligible ones write shared memory.
3. Rewrite as `if (i < 32u) { tile[i] = src[i]; } workgroupBarrier();`.
4. Likewise keep any subsequent barriers in uniform control flow.

**Answer**: Move `workgroupBarrier()` outside the `if` so all 64 invocations pass it; the condition guards only the write, not the sync point. Golden rule: **barriers must be reachable by every thread in the workgroup.**
:::

:::quiz[🧠 Quiz 8-4]
**1. How should multiple workgroups safely increment one global counter?**
- [x] `atomicAdd` with `atomic<u32>`
- [ ] `workgroupBarrier()`
- [ ] Plain `counter = counter + 1u`

> Explanation: `workgroupBarrier()` does not cross workgroups and plain addition is non-atomic; only atomic instructions guarantee no lost updates across groups.

**2. Where may `workgroupBarrier()` be placed?**
- [x] In uniform control flow reached by every invocation in the workgroup
- [ ] Inside any `if` branch
- [ ] Called by only one invocation per workgroup

> Explanation: The barrier is a collective synchronisation point; inconsistent paths cause waiting or validation errors.

**3. What does `atomicAdd(&count, 1u)` return?**
- [x] The old value before the addition
- [ ] The new value after the addition
- [ ] A boolean indicating success

> Explanation: Returning the old value gives each invocation a unique write slot, though order is not guaranteed to match the input.
:::

:::try[🧪 Try It]
Turn the vector addition in Chapter 7 into Gaussian 1D blur: first write a 3-tap version sampling directly from global memory and record its time, then rewrite using `var<workgroup>` shared memory with a halo and compare on the same 1 MB dataset. Next deliberately move `workgroupBarrier()` into `if (lid.x == 0u)`, observe the reported error, and move it back into uniform control flow.
:::

:::challenge[🔥 Challenge]
Implement "stream compaction" of qualifying elements twice: first with `atomicAdd` to obtain write slots, second with the exclusive prefix sum from 8-2. For the same 4096-element dataset verify both output sets match and compare whether their order matches; then replace `atomic<u32>` with plain `u32` increments, run repeatedly and record how results fluctuate with scheduling, noting your observations on races and barriers.
:::

:::key[🔑 Key Terms]
**Convolution**: computing an output pixel as a weighted sum of neighbouring texels. **Halo**: extra border elements loaded into a workgroup's shared window for convolution. **Separable convolution**: splitting a 2D convolution into two 1D passes. **Reduction**: combining an array into one result (sum, maximum). **Prefix sum / scan**: computing the sum of all preceding elements for each position. **Inclusive / exclusive scan**: including or excluding the current element. **Stream compaction**: packing qualifying elements tightly at the front. **Ping-pong buffers**: two buffers alternating as read and write targets for state-dependent simulation. **Race condition**: unsynchronised access to one location by multiple threads with at least one write. **`workgroupBarrier()`**: collective sync point within one workgroup. **`storageBarrier()`**: barrier ensuring storage buffer visibility. **`atomicAdd`**: indivisible atomic increment returning the old value.
:::

:::exam[🏆 Exam: Chapter 8]
**1. What is the main benefit of shared memory in convolution?**
- [x] Letting overlapping neighbourhood data be read from global memory only once
- [ ] Making the fragment shader automatically faster
- [ ] Eliminating all border handling

> Explanation: Shared memory keeps overlapping neighbourhoods on-chip, reducing global bandwidth consumption.

**2. What is the one-sided halo width for a 3×3 convolution?**
- [x] 1
- [ ] 2
- [ ] 3

> Explanation: Radius = `(3-1)/2 = 1`; load one extra element on each side.

**3. What is the round complexity of parallel reduction?**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N log N)

> Explanation: Halving the data each round takes about log₂N rounds.

**4. Why does Hillis–Steele scan require double buffering?**
- [x] To prevent a value updated earlier in the same round from being read as an old value
- [ ] Because shared memory is too small
- [ ] To support atomic operations

> Explanation: Each round must read the complete previous-round snapshot; in-place read/write breaks synchrony.

**5. Why do particle simulations use ping-pong buffers?**
- [x] To avoid reading and writing the same buffer in one pass, which is undefined
- [ ] To double the particle count
- [ ] To compress particle data

> Explanation: State updates need the previous frame's snapshot and a separate destination buffer, swapped each frame.

**6. When compute and rendering are both on the GPU, is `mapAsync` needed each frame to read back particles?**
- [x] No; a render pass in the same command buffer can consume the output directly
- [ ] Yes, otherwise computation has no effect
- [ ] Only when there are more than 1024 particles

> Explanation: Data stays on the GPU, avoiding expensive host round trips.

**7. How do multiple workgroups safely increment a global counter?**
- [x] Use `atomic<u32>` with `atomicAdd`
- [ ] Call `workgroupBarrier()`
- [ ] Increase `workgroup_size`

> Explanation: Barriers do not cross workgroups; cross-group shared writes require atomic operations.

**8. Where can `workgroupBarrier()` be placed?**
- [x] In uniform control flow reached by every invocation in the workgroup
- [ ] Inside an `if` entered by only some threads
- [ ] In a loop whose trip count differs per thread

> Explanation: The barrier is a collective sync point; inconsistent paths cause waiting or validation errors.

**9. What does `atomicAdd(&count, 1u)` return?**
- [x] The old value before the addition
- [ ] The new value after the addition
- [ ] A success flag

> Explanation: The old value serves as a unique write slot, but order is not guaranteed to match the input.

**10. For order-preserving stream compaction, which technique should be used?**
- [x] Exclusive prefix sum to determine write positions
- [ ] More `atomicAdd` calls
- [ ] Disabling all barriers

> Explanation: Exclusive prefix sum equals "number of retained elements before this one," giving an order-preserving destination index.
:::
