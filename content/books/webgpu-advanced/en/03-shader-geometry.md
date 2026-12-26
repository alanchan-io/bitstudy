---
title: 'Advanced Vertex & Fragment Shaders'
order: 3
level: 3
minutes: 20
summary: 'From vertex attribute stride and @location mapping, through interpolation and @interpolate modifiers, to clip space, depth values and NDC, and finally multisampling and antialiasing — writing shaders with clean geometry and crisp edges.'
---

:::note[📌 Chapter Overview]
The vertex shader decides "where things are" and the fragment shader decides "what each pixel looks like," while the data handoff and coordinate transforms between them determine whether the image is misaligned, flickering or jagged. This chapter unpacks vertex buffer layout, interpolation rules and `@interpolate`, the mathematics of clip space and depth, and how multisampling (MSAA) smooths edges — taking you all the way from buffer configuration to final pixel debugging.
:::

## 3-1 Vertex Inputs and Attribute Layouts

A GPU does not know names like "position" or "normal"; it sees only a contiguous stretch of bytes. A **vertex layout** slices that stretch into vertices and then into attributes, telling the shader which `@location` corresponds to which slice. WebGPU's `GPUVertexBufferLayout` describes this with three parameters: `arrayStride` (how many bytes separate the start of consecutive vertices), `stepMode` (`'vertex'` or `'instance'`) and `attributes` (each with `shaderLocation`, `offset` and `format`).

`format` specifies both type and size: `float32x3` is three 32-bit floats (12 bytes), `float32x2` is 8 bytes, and `unorm8x4` is four unsigned 8-bit integers normalised to `[0, 1]`. Padding between attributes is allowed, and `arrayStride` must be at least the last attribute's `offset + size`. A common performance trap is a poorly aligned array-of-structs layout, or giving each attribute its own buffer and multiplying bind and bandwidth overhead; modern GPUs generally prefer interleaving position, normal and UV in one buffer so a single fetch retrieves every attribute.

| Format | Components | Bytes | Typical use |
| --- | --- | --- | --- |
| `float32` / `float32x2` / `float32x3` / `float32x4` | 1 / 2 / 3 / 4 | 4 / 8 / 12 / 16 | Position, normal, UV, tangent |
| `float16x2` / `float16x4` | 2 / 4 | 4 / 8 | Bandwidth-saving UVs or compressed normals |
| `unorm8x4` / `snorm8x4` | 4 | 4 | Colours, quantised normals |
| `uint32` / `uint32x4` | 1 / 4 | 4 / 16 | Indices, material IDs, bit masks |

The example below creates an interleaved vertex buffer holding `position(vec3f)` and `uv(vec2f)` with a stride of 20 bytes, connecting them to `@location(0)` and `@location(1)`. Note that the `Float32Array` length is "vertex count × 5," not "vertex count × 2":

```js
// Interleaved layout: [px, py, pz, u, v] * vertexCount
const vertexData = new Float32Array([
  -0.5, -0.5, 0,  0, 0,
   0.5, -0.5, 0,  1, 0,
   0.0,  0.5, 0,  0.5, 1,
]);
const vertexBuffer = device.createBuffer({
  size: vertexData.byteLength,
  usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
});
device.queue.writeBuffer(vertexBuffer, 0, vertexData);

const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: {
    module,
    entryPoint: 'vs_main',
    buffers: [{
      arrayStride: 5 * 4, // 20 bytes per vertex
      attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x3' },
        { shaderLocation: 1, offset: 12, format: 'float32x2' },
      ],
    }],
  },
  primitive: { topology: 'triangle-list' },
  fragment: { module, entryPoint: 'fs_main', targets: [{ format: presentationFormat }] },
});
```

If the shader declares `@location(0) pos: vec3f` but the pipeline supplies no `shaderLocation: 0` attribute, pipeline creation fails; extra buffer attributes that the shader does not declare are simply ignored. When debugging, compare `shaderLocation`, `offset` and `arrayStride` first — that usually exposes the root cause of a "skewed model" or "UVs all crammed into one corner."

:::tip[💡 Tip]
Divide the `Float32Array` length by `arrayStride / 4` to verify the vertex count instantly; a non-integer result means either the data array or the stride is wrong.
:::

:::warning[⚠️ Common mistakes]
Do not set `arrayStride` to the size of a single attribute. It is the distance to the start of the next vertex, including all attributes and padding. Also, `stepMode: 'instance'` advances the buffer per instance rather than per vertex; using it by mistake feeds every vertex the wrong instance data.
:::

:::example[📝 Example 1: Computing the correct stride and offsets]
**Question**: A vertex stores `position: float32x3`, `normal: float32x3` and `uv: float16x2` tightly packed with no extra alignment. Compute `arrayStride` and the offsets of the three attributes, and the byte count for 100 vertices.

**Steps**:

1. `position`: offset 0, 12 bytes.
2. `normal`: offset 12, 12 bytes.
3. `uv`: offset 24; with `float16x2` (4 bytes) tightly packed the stride is 28. If temporarily stored as `float32x2` (8 bytes), the stride would be 32.
4. With the `float16x2` version, 100 vertices require 2800 bytes.

**Answer**: `arrayStride: 28`, attributes `{ shaderLocation: 0, offset: 0, format: 'float32x3' }`, `{ shaderLocation: 1, offset: 12, format: 'float32x3' }`, `{ shaderLocation: 2, offset: 24, format: 'float16x2' }`. Note that the 4 bytes of `float16x2` must be supplied as 2-byte-aligned `Uint16` data, not dropped into a `Float32Array`; with the simplified `float32x2` version the stride is 32 and 100 vertices take 3200 bytes. The key rule is that stride equals the sum of all attribute sizes including alignment, while each offset is that attribute's starting byte within a single vertex.
:::

:::example[📝 Example 2: Diagnosing a distorted triangle]
**Question**: An equilateral triangle renders as a long thin strip. Investigation shows `arrayStride` was set to 12 (only the 3 floats of position), while the buffer actually interleaves position(3) + uv(2), 5 floats per vertex. Explain the distortion and the fix.

**Steps**:

1. The GPU reads with `arrayStride = 12`, taking floats 0, 1, 2 as the first vertex's position.
2. The next vertex starts at byte 12, which is the first vertex's UV followed by the second vertex's x — every subsequent vertex is misaligned.
3. Set `arrayStride` to `5 * 4 = 20` and add the UV attribute `{ shaderLocation: 1, offset: 12, format: 'float32x2' }`.
4. Verify the vertex count: `vertexData.byteLength / 20` must be an integer.

**Answer**: The stride omitted the UV's 8 bytes, so every later vertex started reading at the wrong byte. Fixing `arrayStride` to 20 and describing the UV attribute aligns all three vertices back into the equilateral triangle.
:::

:::quiz[🧠 Quiz 3-1]
**1. What does `arrayStride` mean in `GPUVertexBufferLayout`?**
- [x] The number of bytes between the starts of consecutive vertices
- [ ] The size of a single vertex attribute
- [ ] The total byte size of the whole buffer

> Explanation: Stride is how far the GPU jumps to the next vertex; it must include all attributes and padding, not just one attribute.

**2. How does `format: 'unorm8x4'` appear in the shader?**
- [x] Four unsigned 8-bit values normalised into a floating-point vector in `[0, 1]`
- [ ] Passed verbatim as a `u32` integer with no conversion
- [ ] Read as four 32-bit floats

> Explanation: `unorm` means unsigned normalised; the hardware maps 0–255 to 0.0–1.0, ideal for colour data.

**3. A shader declares `@location(0)` and `@location(1)` but the pipeline supplies only `shaderLocation: 0`. What happens?**
- [x] Pipeline creation or validation fails because an attribute is missing
- [ ] The missing attribute is zero-filled and drawing proceeds
- [ ] The system guesses the data from an adjacent buffer

> Explanation: Every `@location` required by the shader must be provided explicitly by the vertex layout; unused extra attributes may be ignored, but missing ones fail.
:::

## 3-2 Variable Interpolation: @location and @interpolate

Data passed from vertex shader outputs to fragment shader inputs is interpolated across the triangle by rasterisation hardware. WGSL pairs the two ends with `@location(n)` and requires matching types; `@builtin(position)` is a special built-in that means clip-space coordinates in the vertex stage and window-space coordinates in the fragment stage, so it cannot be treated as an ordinary interpolated variable.

The default interpolation is **perspective-correct linear interpolation** weighted by `1/w`, preventing texture warping on tilted surfaces at different depths. The `@interpolate(...)` modifier changes this: the first parameter selects `perspective` or `linear` (ignoring the perspective divide, occasionally used for special screen-space effects); the second selects `center` (sample at pixel centre, the default), `centroid` (sample within the intersection of pixel and primitive, avoiding off-primitive edge values) or `sample` (one value per multisample location, for MSAA). In addition, `@interpolate(flat)` disables interpolation entirely so every fragment of the triangle shares the value from one triggering vertex — ideal for material IDs, face normals or instance IDs.

| Modifier | Interpolation behaviour | Typical use |
| --- | --- | --- |
| Default (`@location(n)`) | Perspective + centre | UVs, smooth normals, colours |
| `@interpolate(flat)` | No interpolation, one value per face | Material ID, face ID, flat normals |
| `@interpolate(perspective, centroid)` | Perspective-correct, sample inside the primitive intersection | Avoiding edge UV overflow |
| `@interpolate(linear, sample)` | Linear, per-sample | Experimental screen-space or MSAA effects |
| `@builtin(sample_index)` | Non-interpolated, identifies the current sample | Manual MSAA coverage handling |

The WGSL below mixes several interpolation modes: UV uses default perspective interpolation, the material ID is `flat`, and world position is passed separately for view-direction calculations:

```wgsl
struct VSOut {
  @builtin(position) clipPos: vec4f,
  @location(0) uv: vec2f,
  @location(1) worldPos: vec3f,
  @location(2) @interpolate(flat) materialId: u32,
};

@vertex
fn vs_main(@location(0) pos: vec3f,
           @location(1) uv: vec2f,
           @location(2) @builtin(vertex_index) vid: u32) -> VSOut {
  var out: VSOut;
  out.clipPos = vec4f(pos, 1.0);
  out.uv = uv;
  out.worldPos = pos;
  out.materialId = vid % 2u; // flat: same value across the triangle
  return out;
}

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  let base = select(vec3f(0.2, 0.6, 0.9), vec3f(0.9, 0.6, 0.2), in.materialId == 1u);
  return vec4f(base, 1.0);
}
```

One easily overlooked rule: **integer-typed interpolated variables must be marked `@interpolate(flat)`**, since hardware cannot interpolate integers fractionally. Declaring a `u32` or `i32` as `@location` without `flat` fails shader compilation; when passing integer data from vertex to fragment, `flat` is a syntax requirement, not a performance option.

:::tip[💡 Tip]
When debugging interpolation, output the UV directly as a colour (`vec4f(in.uv, 0.0, 1.0)`): a smooth red-green gradient inside the triangle means perspective interpolation is working; distortion or edge jumps point you back to `@interpolate` and the clip-space `w` value.
:::

:::warning[⚠️ Common mistakes]
Do not confuse `@builtin(position)` in the vertex stage with the same built-in in the fragment stage. The former is clip space (x, y roughly in `[-w, w]`), while the latter is already window-pixel coordinates with the origin at the top left; they are completely different numbers. To pass clip-space values to the fragment shader, use a separate `@location` variable.
:::

:::example[📝 Example 1: Why an integer attribute fails compilation]
**Question**: A WGSL shader outputs `@location(3) materialId: u32` from the vertex stage and reads `@location(3) materialId: u32` in the fragment stage, but receives "integer interpolation requires flat." How do you fix it, and what if you genuinely need a different material index per pixel?

**Steps**:

1. Integers cannot be fractionally interpolated, so WGSL requires `@interpolate(flat)` on all integer `@location` variables.
2. Add `@interpolate(flat)` to both the vertex output and the fragment input (modifiers must agree on both ends).
3. If you need per-pixel material indices, place the index in a texture (a material atlas or per-pixel data texture) and sample it in the fragment shader by UV, rather than relying on vertex integer interpolation.
4. If each triangle has one material, `flat` is the most appropriate and bandwidth-efficient choice.

**Answer**: Add `@location(3) @interpolate(flat) materialId: u32` to pass compilation and share one initial value across the triangle. For per-pixel variation, use a texture or storage-buffer lookup instead of trying to interpolate an integer.
:::

:::example[📝 Example 2: Choosing the right interpolation modifier]
**Question**: A textured triangle occasionally produces UV values slightly outside `[0, 1]` such as 1.02 near the screen edge, causing a thin seam when sampling. Options are `perspective, center`, `perspective, centroid` and `flat`. Choose the best one and explain why.

**Steps**:

1. `center` samples at the pixel centre, which may lie outside the triangle even when the pixel is covered, so interpolated UVs can overshoot slightly.
2. `centroid` restricts the sample point to the intersection of the pixel and the primitive, avoiding edge UV overflow.
3. `flat` makes the whole face share one UV, destroying the texture mapping.
4. Therefore choose `perspective, centroid`.

**Answer**: Use `@interpolate(perspective, centroid)` consistently on both vertex output and fragment input. It preserves perspective-correct interpolation needed by textures while keeping the sample point inside the primitive, eliminating the thin seam.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which modifier must integer-typed interpolated variables carry in WGSL?**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(sample_index)`

> Explanation: Integers cannot be fractionally interpolated, so WGSL mandates `flat` for integer `@location` variables.

**2. What is the default interpolation for `@location` variables?**
- [x] Perspective-correct interpolation sampled at the pixel centre
- [ ] No interpolation
- [ ] Linear interpolation ignoring `w`

> Explanation: The default is perspective + centre, which prevents texture warping on tilted surfaces.

**3. What differs between `@builtin(position)` in vertex and fragment shaders?**
- [x] The former is clip-space coordinates, the latter is window-pixel coordinates
- [ ] They are identical, just named differently
- [ ] The former is UV, the latter is depth

> Explanation: Vertex-stage position is clip-space `vec4f`; fragment-stage position has already been transformed to window coordinates with the origin at the top left.
:::

## 3-3 Coordinate Systems, Clip Space and Depth

From model-local coordinates to final pixels, vertices pass through a chain of transforms: the **model matrix** places the object in world space, the **view matrix** converts world to camera space, and the **projection matrix** squeezes the camera frustum into clip space. WebGPU's clip space differs from OpenGL's: x and y range over `[-w, w]`, while **z ranges over `[0, w]`** (NDC z in `[0, 1]`), not `[-w, w]`. Porting an old projection matrix from another API is therefore the most common cause of "half the geometry is clipped" or "front and back are reversed."

Perspective division (`clipPos.xyz / clipPos.w`) yields **normalised device coordinates (NDC)**: x, y in `[-1, 1]` and z in `[0, 1]`. A viewport transform then maps to pixel coordinates, flipping y so the origin is at the top left, while z goes straight to the depth buffer. The depth comparison is set by `depthCompare`, commonly `'less'` (closer wins); for reverse-Z — which greatly improves far-field precision with floating-point depth — use `'greater'` with a clear value of 0.0.

The projection matrix's `w` component carries depth information: perspective projection sets `clipPos.w = -viewPos.z` (positive in front of the camera), so **the vertex shader must write a correct `w`**, never a lazy `1.0`, or perspective division and clipping will not happen properly. Orthographic projection has `w = 1` and no perspective foreshortening.

| Space / coordinates | Range | Produced by | Typical use |
| --- | --- | --- | --- |
| Model space | Arbitrary | Mesh data | Geometry definition, local operations |
| World space | Arbitrary | Model matrix | Lighting, physics, scene placement |
| Camera (view) space | Camera-forward z > 0 (by convention) | View matrix | Frustum clipping, distance calculations |
| Clip space | x,y ∈ [-w,w], z ∈ [0,w] | Projection matrix | Hardware clipping, perspective division |
| NDC | x,y ∈ [-1,1], z ∈ [0,1] | Perspective division | Viewport mapping |
| Window space | Pixel coordinates, origin top left | Viewport transform | Rasterisation, fragment `@builtin(position)` |

The WGSL below constructs a left-handed perspective projection matrix with depth `[0, 1]`; read it together with `mat4x4f`'s column-major constructor to avoid the common transposition mistake:

```wgsl
fn perspectiveWebGPU(fovY: f32, aspect: f32, near: f32, far: f32) -> mat4x4f {
  let f = 1.0 / tan(fovY * 0.5);
  let nf = 1.0 / (near - far);
  // Column-major: WebGPU uses clip z in [0, w]
  return mat4x4f(
    vec4f(f / aspect, 0.0, 0.0, 0.0),
    vec4f(0.0, f, 0.0, 0.0),
    vec4f(0.0, 0.0, far * nf, -1.0),
    vec4f(0.0, 0.0, far * near * nf, 0.0),
  );
}
```

The depth buffer format matters too: `depth24plus` and `depth32float` are common, the former saving memory and the latter offering higher precision suitable for reverse-Z. If a pipeline declares `depthStencil` but the render pass provides no `depthStencilAttachment`, or `depthCompare` is `'always'` with depth writes enabled, the image easily shows "later draws cover earlier ones" or depth never updates.

:::tip[💡 Tip]
Test depth with one red cube near the camera and one blue cube far away: if blue always covers red, first check `depthCompare` (was it accidentally `'greater'` with a clear value of 1.0?), then check that the projection matrix's z column lands in `[0, w]`.
:::

:::warning[⚠️ Common mistakes]
Copying OpenGL's `[-1, 1]` depth projection matrix straight into WebGPU. Near geometry gets clipped, depth precision is wasted, and front/back ordering breaks. Another frequent error is forgetting to set the vertex shader's `clipPos.w` to `-viewPos.z`, so perspective division never works.
:::

:::example[📝 Example 1: Inspecting a vertex in clip space]
**Question**: A point in camera space is `viewPos = (0, 0, -10, 1)` (camera looks down -z), using `perspectiveWebGPU` above with `near = 1, far = 100`. Compute its clip-space z and w and its NDC z, and check whether it lies in `[0, 1]`.

**Steps**:

1. `nf = 1 / (1 - 100) = -1/99`, `far * nf = -100/99`, `far * near * nf = -100/99`.
2. `clipZ = (far * nf) * (-10) + (far * near * nf) * 1 = (-100/99)(-10) - 100/99 = 900/99 ≈ 9.09`.
3. `clipW = -viewPos.z = 10`.
4. `ndcZ = clipZ / clipW = 9.09 / 10 ≈ 0.909`, inside `[0, 1]`, so the point passes depth clipping.

**Answer**: `clipZ ≈ 9.09`, `clipW = 10`, `ndcZ ≈ 0.909`. As a sanity check, substituting `viewPos.z = -1` gives `clipZ = 0` (NDC z = 0 at the near plane), and `-100` gives `clipZ = 100 = clipW` (NDC z = 1 at the far plane) — exactly WebGPU's `[0, 1]` depth convention.
:::

:::example[📝 Example 2: Half the scene vanishes after porting an OpenGL projection]
**Question**: A team ported an OpenGL perspective projection matrix directly to WebGPU; geometry near the camera is clipped and depth values are abnormal. Identify the root cause and the fix.

**Steps**:

1. OpenGL clips z to `[-w, w]`, while WebGPU uses `[0, w]`; the z translation term differs.
2. In the OpenGL matrix, points near `near` get negative clipZ and are immediately clipped by WebGPU's `0 <= z <= w`.
3. Replace it with the WebGPU projection matrix mapping `near` to `z = 0` and `far` to `z = w`.
4. Also check `depthClearValue`, `depthCompare` (`'less'`, or `'greater'` for reverse-Z) and the depth format for consistency.

**Answer**: The root cause is the differing depth range. Switching the projection matrix's third column to the WebGPU `[0, 1]` form restores depth clipping and precision; if using reverse-Z, set the clear value to 0.0 and use `depth32float`.
:::

:::quiz[🧠 Quiz 3-3]
**1. What is WebGPU's clip-space z range?**
- [x] `[0, w]`, giving NDC z in `[0, 1]`
- [ ] `[-w, w]`, giving NDC z in `[-1, 1]`
- [ ] `[0, 1]` independent of w

> Explanation: WebGPU uses `[0, w]` for clip z, unlike OpenGL's `[-w, w]` — the first thing to check when porting projection matrices.

**2. Under perspective projection, what is `clipPos.w` typically set to in the vertex shader?**
- [x] The positive camera-forward distance, such as `-viewPos.z`
- [ ] Always 1.0
- [ ] Viewport width divided by height

> Explanation: Perspective division needs `w` to retain depth so near objects appear larger; only orthographic projection fixes `w` at 1.

**3. To use reverse-Z for better far-field depth precision, how should depth testing be configured?**
- [x] `depthCompare: 'greater'` with `depthClearValue: 0.0`
- [ ] `depthCompare: 'less'` with `depthClearValue: 1.0`
- [ ] Disable depth testing and rely on draw order

> Explanation: Reverse-Z puts near values close to 1 and far values close to 0, so "larger passes" with a clear value of 0, ideally with a floating-point depth format.
:::

## 3-4 Multisampling and Antialiasing

Rasterising a geometric edge into pixels produces a stair-step **aliasing** pattern. **Multisampling antialiasing (MSAA)** gives each pixel multiple coverage samples inside a primitive (commonly 4× in WebGPU), performs depth testing and coverage determination per sample, and then resolves the colour into one pixel value. Slanted edges therefore mix foreground and background according to actual coverage and look smooth, without running the fragment shader four times — fragment shading usually still executes once per pixel (except in sample-rate shading).

Using MSAA in WebGPU requires three coordinated settings: a **multisampled colour texture** with `sampleCount: 4` (plus a depth texture with the same `sampleCount: 4`) as render pass attachments; the pipeline's `multisample: { count: 4 }` matching the attachments; and `resolveTarget: context.getCurrentTexture().createView()` in the render pass descriptor so the hardware resolves the multisampled result into the swap-chain texture at the end of the pass. A 4× attachment with a 1× pipeline fails validation outright.

| Antialiasing method | Principle | Cost | Best for |
| --- | --- | --- | --- |
| None (1×) | One sample per pixel | Lowest | Pixel-art style, debugging, offline compute |
| MSAA 4× | Four coverage samples per pixel, resolved to one colour | Medium (bandwidth and attachment size rise) | 3D scenes dominated by geometric edges |
| SSAA (supersampling) | Render at higher resolution then downsample | High (fragment count multiplies) | Highest quality, offline rendering |
| FXAA / SMAA (post-process) | Detect and smooth edges in the colour buffer | Low to medium | When MSAA is unavailable or deferred rendering |
| TAA (temporal accumulation) | Jitter and accumulate across frames | Medium to high, needs ghosting handling | Real-time 3D with fine lines and particles |

The example below shows creating 4× colour and depth attachments, setting `multisample` on the pipeline, and resolving via `resolveTarget`:

```js
const sampleCount = 4;
const msaaColor = device.createTexture({
  size: [canvas.width, canvas.height],
  sampleCount,
  format: presentationFormat,
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});
const msaaDepth = device.createTexture({
  size: [canvas.width, canvas.height],
  sampleCount,
  format: 'depth24plus',
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});

const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: { module, entryPoint: 'vs_main', buffers: [vertexLayout] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
  multisample: { count: sampleCount },
  fragment: { module, entryPoint: 'fs_main', targets: [{ format: presentationFormat }] },
});

const encoder = device.createCommandEncoder();
const pass = encoder.beginRenderPass({
  colorAttachments: [{
    view: msaaColor.createView(),
    resolveTarget: context.getCurrentTexture().createView(),
    clearValue: { r: 0.05, g: 0.06, b: 0.08, a: 1 },
    loadOp: 'clear',
    storeOp: 'discard', // resolved result is already written to resolveTarget
  }],
  depthStencilAttachment: {
    view: msaaDepth.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',
  },
});
pass.setPipeline(pipeline);
pass.setVertexBuffer(0, vertexBuffer);
pass.draw(3);
pass.end();
device.queue.submit([encoder.finish()]);
```

MSAA smooths **geometric edges** but cannot remove **high-frequency detail inside a shader** (such as a checkerboard texture or a sharp procedural pattern), because fragment shading still runs once per pixel; that kind of aliasing needs mipmaps, anisotropic filtering (Chapter 5) or a post-process such as TAA/FXAA. One practical detail: when the window resizes you must recreate the MSAA textures at the new size, keeping them consistent with the swap-chain texture, or resolution fails or the image stretches.

:::tip[💡 Tip]
First verify geometry, depth and colour at 1×, then switch to 4× and check all three places — attachment `sampleCount`, pipeline `multisample.count` and `resolveTarget`. Missing any one usually yields a black screen or a validation error.
:::

:::warning[⚠️ Common mistakes]
Setting `storeOp: 'store'` on an MSAA attachment while also supplying `resolveTarget` is legal but stores an extra 4× colour buffer and wastes bandwidth; prefer `'discard'`. Another common mistake is making only the colour attachment 4× and forgetting `sampleCount: 4` on the depth attachment, so depth testing and coverage samples no longer match.
:::

:::example[📝 Example 1: Smoothing a triangle's slanted edge]
**Question**: A slanted triangle rendered at 1× shows obvious stair-stepping. List everything needed to switch to 4× MSAA and explain why the fragment shader usually does not need rewriting.

**Steps**:

1. Create 4× colour and depth textures matching the canvas size.
2. Add `multisample: { count: 4 }` to the pipeline and match the depth format to the attachment.
3. In the render pass, set `colorAttachments[0]` to `view: msaaColor.createView()`, `resolveTarget: context.getCurrentTexture().createView()`, `storeOp: 'discard'`.
4. Point `depthStencilAttachment.view` at the 4× depth texture with `depthStoreOp: 'discard'`.
5. Recreate both 4× textures whenever the window resizes.

**Answer**: The hardware then takes four coverage samples per pixel and resolves into the swap chain at pass end. The fragment shader usually stays unchanged because WebGPU shades per pixel rather than per sample by default; MSAA mainly affects coverage and depth resolution. Only advanced shaders needing per-sample effects use `@interpolate(..., sample)` and `@builtin(sample_index)`.
:::

:::example[📝 Example 2: Checkerboard texture still shimmers after enabling MSAA]
**Question**: After enabling 4× MSAA, the triangle edges are smooth but a checkerboard texture still shimmers and moirés while moving. Explain why and give the fix.

**Steps**:

1. MSAA only adds geometric coverage samples; fragment shading runs once at the pixel centre and cannot average high-frequency shader detail.
2. When a checkerboard texture is minified, its frequency exceeds the pixel sampling rate, producing aliasing and moiré.
3. For textures, generate a full mipmap chain and use linear/anisotropic filtering.
4. For procedural patterns, use `fwidth()` for analytic smoothing or apply TAA/FXAA as a post-process.

**Answer**: MSAA addresses "edge coverage," while the fix here targets "material frequency": generate mipmaps with proper filtering, or smooth procedural patterns with `fwidth()`. The two kinds of aliasing must be handled separately — MSAA alone cannot solve both.
:::

:::quiz[🧠 Quiz 3-4]
**1. With 4× MSAA, which of the following does NOT need to be set to 4?**
- [x] The number of vertex shader output variables
- [ ] The colour attachment's `sampleCount`
- [ ] The depth attachment's `sampleCount`
- [ ] The pipeline's `multisample.count`

> Explanation: MSAA concerns attachment sample counts and the pipeline setting; it does not multiply the number of shader output variables.

**2. What is the purpose of `resolveTarget`?**
- [x] Resolving the multisampled attachment into a single-sample texture (usually the swap chain)
- [ ] Copying the depth buffer to the CPU
- [ ] Recreating the vertex buffer

> Explanation: At the end of the pass the hardware resolves the 4× coverage result into `resolveTarget` for display or sampling.

**3. What can MSAA NOT directly eliminate?**
- [x] Moiré from a high-frequency checkerboard texture when minified
- [ ] Stair-step edges on a slanted triangle
- [ ] Jagged polygon silhouettes

> Explanation: MSAA handles geometric coverage; texture or procedural high-frequency aliasing needs mipmaps, filtering or post-process antialiasing.
:::

:::try[🧪 Try It]
Render the same triangle at 1× and 4× MSAA and compare the slanted edges. Then change `@interpolate(perspective, center)` to `@interpolate(perspective, centroid)` and see whether the thin seam at the triangle boundary disappears. Finally declare an `@location` integer without `flat`, read the compilation error, and make sure you can explain the cause immediately.
:::

:::challenge[🔥 Challenge]
Build an interleaved buffer storing `position(vec3f)`, `normal(vec3f)` and `uv(vec2f)`, deliberately write a wrong `arrayStride` (for example omitting the UV bytes) and record the symptom; then fix it to 14 (with `float16x2` UV) or 32 (with `float32x2` UV) and verify the vertex count with `byteLength / arrayStride`. Next add 4× MSAA and `depth32float`, confirm depth ordering with near and far cubes, and write three troubleshooting notes.
:::

:::key[🔑 Key Terms]
**Vertex layout**: configuration describing vertex stride, attribute offsets and formats. **arrayStride**: byte distance between the starts of consecutive vertices. **Interleaved**: placing multiple attributes within one vertex of the same buffer. **@location**: attribute number pairing vertex outputs with fragment inputs. **Interpolation**: hardware computation of varying values inside a triangle. **@interpolate(flat)**: modifier disabling interpolation so one value applies to the whole face. **centroid**: interpolation position restricted to the pixel-primitive intersection. **Clip space**: coordinate space after projection and before perspective division, z in `[0, w]` in WebGPU. **NDC**: normalised device coordinates after perspective division, z in `[0, 1]`. **Perspective division**: dividing clip coordinates by `w` to obtain NDC. **MSAA**: multisample antialiasing using multiple coverage samples to smooth geometric edges. **resolveTarget**: single-sample texture receiving the resolved multisample result.
:::

:::exam[🏆 Exam: Chapter 3]
**1. An interleaved vertex buffer stores `float32x3` position and `float32x2` UV. What is the correct `arrayStride`?**
- [x] 20 bytes
- [ ] 12 bytes
- [ ] 8 bytes

> Explanation: Stride is the distance to the next vertex, including 12 bytes of position and 8 bytes of UV — 20 bytes total.

**2. Which modifier must an integer `@location(2) id: u32` carry to compile?**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(vertex_index)`

> Explanation: Integers cannot be fractionally interpolated, so WGSL requires `flat` for integer `@location` variables.

**3. What is the default interpolation for `@location` variables?**
- [x] Perspective-correct interpolation sampled at the pixel centre
- [ ] No interpolation
- [ ] Linear interpolation ignoring `w`

> Explanation: The default is perspective + centre, preventing texture distortion on tilted surfaces.

**4. What is WebGPU's clip-space z range?**
- [x] `[0, w]`
- [ ] `[-w, w]`
- [ ] `[0, 1]` independent of `w`

> Explanation: WebGPU uses `[0, w]` (NDC z `[0, 1]`), unlike OpenGL's `[-w, w]`.

**5. Under perspective projection, how should the vertex shader set `clipPos.w`?**
- [x] To the positive camera-forward distance (such as `-viewPos.z`)
- [ ] Always 1.0
- [ ] To 0.0

> Explanation: Perspective division needs `w` to carry depth; fixing it at 1.0 breaks foreshortening and clipping.

**6. With reverse-Z, what should the depth clear value and comparison be?**
- [x] `depthClearValue: 0.0`, `depthCompare: 'greater'`
- [ ] `depthClearValue: 1.0`, `depthCompare: 'less'`
- [ ] `depthClearValue: 0.5`, `depthCompare: 'always'`

> Explanation: Reverse-Z puts near values close to 1 and far values close to 0, so larger passes and the clear value is 0.

**7. When enabling 4× MSAA, which setting is unnecessary or wrong?**
- [x] Multiplying the number of vertex shader output variables by 4
- [ ] Colour attachment `sampleCount: 4`
- [ ] Depth attachment `sampleCount: 4`
- [ ] Pipeline `multisample: { count: 4 }`

> Explanation: MSAA affects attachment sample counts and the pipeline setting, not the number of shader variables.

**8. What does `resolveTarget` point to?**
- [x] A single-sample texture receiving the 4× resolved result (such as the swap chain)
- [ ] Another 4× depth texture
- [ ] A CPU-readable staging buffer

> Explanation: The hardware resolves the multisampled result into `resolveTarget` at the end of the render pass.

**9. Edge UVs occasionally overshoot and cause a thin seam. Which interpolation modifier helps?**
- [x] `@interpolate(perspective, centroid)`
- [ ] `@interpolate(flat)`
- [ ] Removing `@location`

> Explanation: `centroid` keeps the sample point inside the pixel-primitive intersection, avoiding edge interpolation overshoot.

**10. A checkerboard texture still shimmers after enabling MSAA. What is the most effective fix?**
- [x] Generate mipmaps with proper filtering, or smooth procedural patterns with `fwidth()`
- [ ] Raising MSAA from 4× to 16× solves it completely
- [ ] Disabling depth testing

> Explanation: MSAA handles geometric coverage; high-frequency texture aliasing needs mipmaps, filtering or post-processing.
:::
