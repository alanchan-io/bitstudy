---
title: 'Textures, Samplers & Materials'
order: 5
level: 3
minutes: 20
summary: 'From UV coordinates and texture mapping through samplers and filtering modes, mipmaps and anisotropic filtering, to tangent-space normal maps and channel-packed PBR materials — wiring a complete texturing pipeline in WGSL and JS.'
---

:::note[📌 Chapter Overview]
Geometry defines an object's shape, lighting defines its shading, and textures define its surface detail. This chapter unpacks "how an image lands on a triangle" in four layers: how UV coordinates map a 2D image onto a 3D surface, how a sampler decides fetching and filtering behaviour, how mipmaps and anisotropic filtering suppress shimmering when minified, and finally how tangent-space normal maps and packed material maps combine into a believable PBR surface. By the end you can design a texture pipeline from scratch and explain the trade-off behind every parameter.
:::

## 5-1 UV Coordinates and Texture Mapping

**UV coordinates** are a 2D parameter attached to a mesh: `u` (horizontal) and `v` (vertical) say "where on the texture does this vertex belong." Most textures normalise `u` and `v` to `[0, 1]`: `(0, 0)` is the top-left of the image and `(1, 1)` the bottom-right. This differs from OpenGL — WebGPU's texture origin is at the **top left**, with `v` increasing downward; when porting shaders from GLSL, forgetting to flip `v` (or set `flipY` when uploading external images) turns the texture upside down. It sounds minor, yet it is one of the most common visual bugs in cross-platform projects, so settle the convention once at asset-import time rather than patching it in every shader.

In the render pipeline, UVs usually live alongside position and normal in the vertex buffer as `float32x2`, arriving at the vertex shader via `@location(2)` and handed to the fragment shader after **perspective-correct interpolation** by rasterisation. In other words, the fragment shader does not receive the three vertices' UVs but the barycentrically weighted UV at that fragment — that continuously varying coordinate is what lets the image drape smoothly over the triangle without stretching under perspective.

To align "coordinates" with "storage cells," distinguish UV from **texel** (texture pixel). A texel is one cell of the texture's resolution: for a `512 × 512` texture, UV `(0.5, 0.5)` lands near texel `(256, 256)`; precisely, each texel centre sits at `(i + 0.5) / width`. This is why hardware sampling does not land exactly on cell boundaries and why manual UV calculations add a half-cell offset. Shaders can query `textureDimensions(tex, level)` for a mip level's texel size when sampling manually or estimating screen-space footprint.

Realistic models rarely wrap an entire texture onto one triangle. Instead they "unwrap" the 3D surface into non-overlapping **UV islands** packed into a `[0, 1]` atlas, leaving a few texels of padding between islands so minified sampling does not bleed neighbouring colours into one another. Repeating patterns may multiply UVs by a tiling factor and let the sampler's address mode handle values beyond `[0, 1]`. The core terms are summarised below:

| Item | Meaning | WebGPU note |
| --- | --- | --- |
| UV | 2D texture coordinate `(u, v)`, usually in `[0, 1]` | Origin top left, `v` downward; supplied as `float32x2` vertex attribute |
| Texel | One storage cell of the texture resolution | Centre at `(i + 0.5) / size`, distinct from a screen pixel |
| Interpolation | Rasterisation interpolates vertex UVs per fragment | Default `perspective, center` |
| UV island / atlas | Unwrapping a 3D surface into non-overlapping 2D regions | Pad island borders to prevent minification bleed |
| Tiling | Multiplying UVs to repeat one texture | Use `repeat` address mode, not `fract` in the shader |
| `flipY` | Whether to flip the vertical axis when uploading external images | `copyExternalImageToTexture` defaults to `false`, matching glTF |

The WGSL below demonstrates the most basic texture mapping: the vertex shader passes UV through, and the fragment shader fetches the colour with `textureSample`.

```wgsl
struct VertexInput {
  @location(0) position: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
};

struct VertexOutput {
  @builtin(position) clipPos: vec4f,
  @location(0) uv: vec2f,
};

@group(0) @binding(0) var<uniform> mvp: mat4x4f;
@group(0) @binding(1) var baseColorTex: texture_2d<f32>;
@group(0) @binding(2) var linearSampler: sampler;

@vertex
fn vs_main(in: VertexInput) -> VertexOutput {
  var out: VertexOutput;
  out.clipPos = mvp * vec4f(in.position, 1.0);
  out.uv = in.uv;
  return out;
}

@fragment
fn fs_main(in: VertexOutput) -> @location(0) vec4f {
  return textureSample(baseColorTex, linearSampler, in.uv);
}
```

Three pieces come together here: `texture_2d<f32>` at `@binding(1)` supplies the texels, `sampler` at `@binding(2)` supplies the rules, and `textureSample` uses both in the fragment shader. Note that `textureSample` relies on **implicit screen-space derivatives** to choose the mip level, so it may appear only in uniform control flow in a fragment shader; to read a texture in a vertex shader, use `textureSampleLevel` with an explicit LOD.

:::tip[💡 Tip]
To tile a texture, scale the UVs and set the sampler's `addressModeU/V = 'repeat'` instead of taking `fract` of UV in the fragment shader. `fract` causes a sudden jump in derivatives at integer boundaries, making the GPU pick an overly blurry mip and leaving visible seams; hardware wrapping keeps derivatives continuous.
:::

:::warning[⚠️ Common mistakes]
Passing pixel coordinates (such as `0..512`) directly as UVs sends almost all samples to the texture's outer edge. Another frequent mistake is assuming WebGPU's `v` axis points upward, turning textures upside down. Also, `textureSample` cannot be used in a vertex shader or a non-uniform branch — use `textureSampleLevel` there instead.
:::

:::example[📝 Example 1: Deriving fragment UV and texel index from vertex UVs]
**Question**: A triangle has vertex UVs A = (0.1, 0.2), B = (0.5, 0.2), C = (0.3, 0.6) and a `512 × 512` texture. If a fragment has barycentric weights all equal to 1/3, find its UV, floating texel coordinates and nearest texel index.

**Steps**:

1. Weighted average of the vertex UVs: `u = (0.1 + 0.5 + 0.3) / 3`, `v = (0.2 + 0.2 + 0.6) / 3`.
2. Multiply by texture resolution for floating texel coordinates: `(u × 512, v × 512)`.
3. Take `floor` for the texel index; for the nearest texel centre, round `u × 512 − 0.5`.

**Answer**: `u = 0.9 / 3 = 0.3`, `v = 1.0 / 3 ≈ 0.3333`, so fragment UV ≈ `(0.3, 0.3333)`. Floating texel coordinates are `(153.6, 170.67)`; `floor` gives index `(153, 170)`, while rounding to the nearest centre gives `(154, 171)` — within half a cell of each other, normal sampling behaviour.
:::

:::example[📝 Example 2: Tiling a 4 × 4 stone floor without seams]
**Question**: A `256 × 256` stone-tile texture should repeat 4 × 4 on a floor. Compare "using `fract(in.uv * 4.0)` in the fragment shader" with "scaling UV by 4 and using the `repeat` address mode," and say which avoids mip seams.

**Steps**:

1. Both visually repeat the pattern 16 times; the difference is whether UV derivatives are continuous.
2. `fract` jumps from near 1 back to 0 when `uv * 4` crosses an integer, so `dpdx(uv)` spikes at the seam, the estimated LOD jumps and a blurry mip is chosen.
3. `repeat` wraps in hardware at sampling time; the UVs fed to derivative computation remain continuous with no jumps.

**Answer**: Scale UV by 4 and set `addressModeU = addressModeV = 'repeat'`. Keep `textureSample(tex, samp, in.uv * 4.0)` and configure repeat on the sampler: no extra branching, consistent mipmaps across all seams, no grid-like seam lines.
:::

:::quiz[🧠 Quiz 5-1]
**1. Where is WebGPU's texture coordinate origin?**
- [x] Top left, with `v` increasing downward
- [ ] Bottom left, with `v` increasing upward
- [ ] Centre of the texture, with coordinates in `[-1, 1]`

> Explanation: Unlike OpenGL, WebGPU places the texture origin at the top left with `v` downward; watch for flipping or `flipY` when porting old shaders.

**2. Why can't `textureSample` be used directly in a vertex shader?**
- [x] It needs implicit screen-space derivatives to pick the mip level and is restricted to uniform control flow in fragment shaders
- [ ] It can only read `texture_storage_2d` textures
- [ ] Vertex shaders do not support any form of texture reading at all

> Explanation: A vertex shader has no fragment footprint from which to derive gradients; use `textureSampleLevel` with an explicit LOD or `textureLoad` for a specific texel.

**3. What is the appropriate way to tile a stone texture without mip seams?**
- [x] Scale UVs and set `addressModeU/V = 'repeat'` on the sampler
- [ ] Apply `fract` to UVs in the fragment shader
- [ ] Change the texture size to a non-power-of-two

> Explanation: `fract` breaks derivatives at integer boundaries, causing wrong LOD estimation and seams; hardware repeat keeps derivatives continuous.
:::

## 5-2 Samplers and Filtering Modes

A **sampler** is an immutable state object encapsulating every rule for "how to fetch from a texture": address mode, magnification and minification filters, mip blending, LOD clamps, anisotropy limit, and an optional depth-comparison mode. Separating these rules from the texture brings two benefits: one sampler can serve dozens of format-compatible textures, and switching materials needs only a new texture view in the bind group without rebuilding the sampler or render pipeline.

The central filtering question is "how many texels does one fragment cover?" During **magnification** the footprint is smaller than one texel, so `magFilter` decides how to fill it: `nearest` takes the closest texel — crisp but blocky, ideal for pixel art; `linear` bilinearly interpolates the four neighbouring texels for a smooth result. During **minification** the footprint exceeds one texel: `minFilter` filters within a single mip level, while `mipmapFilter` decides whether to blend adjacent mip levels; all three set to `linear` is the familiar **trilinear filtering**.

Address modes govern UVs outside `[0, 1]`: `repeat` wraps periodically, the workhorse for floors and walls; `mirror-repeat` reverses direction at each boundary for seamless mirrored terrain; `clamp-to-edge` holds out-of-range coordinates at the outermost texel, suited to UI, icons and decals; `clamp-to-border` fills with a custom `borderColor`. Unlike WebGL 1, WebGPU fully supports `repeat` and mipmaps for non-power-of-two (NPOT) textures.

| Setting | Common options | Effect and use |
| --- | --- | --- |
| `magFilter` | `nearest` / `linear` | Magnification; `nearest` for pixel art, `linear` for photos |
| `minFilter` | `nearest` / `linear` | Filtering within one mip level when minifying |
| `mipmapFilter` | `nearest` / `linear` | Whether to blend mip levels; `linear` means trilinear |
| `addressModeU/V/W` | `repeat`, `mirror-repeat`, `clamp-to-edge`, `clamp-to-border` | Behaviour when UVs leave `[0, 1]` |
| `lodMinClamp` / `lodMaxClamp` | Floats | Restrict the sampled LOD range to force sharpness or blur |
| `maxAnisotropy` | `1`–`16` | Anisotropy limit; `1` disables it |
| `compare` | None / `less`, `greater`, … | Turns it into a comparison sampler for shadow maps |

The JavaScript below creates two samplers with very different jobs and binds a texture view and sampler into a bind group:

```js
const repeatingSampler = device.createSampler({
  addressModeU: 'repeat',
  addressModeV: 'repeat',
  magFilter: 'linear',
  minFilter: 'linear',
  mipmapFilter: 'linear',
  lodMinClamp: 0,
  lodMaxClamp: 8,
  maxAnisotropy: 4,
});

const clampSampler = device.createSampler({
  addressModeU: 'clamp-to-edge',
  addressModeV: 'clamp-to-edge',
  magFilter: 'nearest',
  minFilter: 'nearest',
  mipmapFilter: 'nearest',
});

const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 1, resource: baseColorTexture.createView() },
    { binding: 2, resource: repeatingSampler },
  ],
});
```

The first sampler is for repeating floor tiles: all three filters `linear` with `maxAnisotropy: 4`. The second is for pixel-art UI icons: all `nearest` with `clamp-to-edge` so edges are neither stretched nor blurred. The bind group maps resources to `@binding(1)` and `@binding(2)` in WGSL. If a texture format is not linearly filterable (for example `rgba32float` without the `float32-filterable` feature), its bind group layout must set `sampleType: 'unfilterable-float'` and use a `non-filtering` sampler with `textureLoad` and manual interpolation instead of calling `textureSample`.

:::tip[💡 Tip]
Samplers are cheap and immutable, so create a few shared instances by purpose (`tileLinear`, `uiNearest`, `shadowCompare`) and reuse them across materials — there is no need to build identical parameters per texture. Material switching then becomes a simple bind-group swap.
:::

:::warning[⚠️ Common mistakes]
When `maxAnisotropy > 1`, WebGPU requires `magFilter`, `minFilter` and `mipmapFilter` to all be `'linear'` and the texture to be linearly filterable; raising anisotropy while leaving `nearest` triggers a validation error. Also, setting `compare` creates a comparison sampler that works only with `textureSampleCompare`, not ordinary `textureSample`.
:::

:::example[📝 Example 1: Computing 2 × 2 bilinear interpolation]
**Question**: A 2 × 2 texture block has texel values top-left 0.2, top-right 0.6, bottom-left 0.4, bottom-right 0.8. For a sample at local coordinates `(s, t) = (0.25, 0.75)` (s right, t down), compute the bilinear result.

**Steps**:

1. Interpolate horizontally first: top row `0.2 + 0.25 × (0.6 − 0.2)`, bottom row `0.4 + 0.25 × (0.8 − 0.4)`.
2. Interpolate the two results vertically with `t = 0.75`.
3. Verify with the single weighted formula: `(1-s)(1-t)·0.2 + s(1-t)·0.6 + (1-s)t·0.4 + s·t·0.8`.

**Answer**: Top row `0.2 + 0.1 = 0.3`, bottom row `0.4 + 0.1 = 0.5`; vertical interpolation `0.3 + 0.75 × (0.5 − 0.3) = 0.45`. Weighted check: `0.75×0.25×0.2 + 0.25×0.25×0.6 + 0.75×0.75×0.4 + 0.25×0.75×0.8 = 0.0375 + 0.0375 + 0.225 + 0.15 = 0.45` — identical.
:::

:::example[📝 Example 2: Designing samplers for UI icons and repeated floor tiles]
**Question**: A project has 64 × 64 pixel-art UI icons and a 1024 × 1024 low-angle repeating stone floor. Recommend address mode and the three filters for each, with reasons.

**Steps**:

1. UI icons need crisp edges, no repetition and no blurring by neighbouring texels → `clamp-to-edge` and all `nearest`.
2. Floor UVs are scaled and repeated at a grazing angle → `repeat` with all `linear` plus anisotropy.
3. Check that all prerequisites for `maxAnisotropy > 1` are satisfied.

**Answer**: UI icons: `addressModeU/V = 'clamp-to-edge'`, `magFilter = minFilter = mipmapFilter = 'nearest'`, `maxAnisotropy = 1`. Floor: `addressModeU/V = 'repeat'`, all three filters `'linear'`, `maxAnisotropy = 8` (within `1`–`16` with all filters `linear`, so validation passes). Two shared samplers serve all materials of each kind.
:::

:::quiz[🧠 Quiz 5-2]
**1. When magnifying a texture, what is the main difference between `nearest` and `linear`?**
- [x] `nearest` takes the closest texel and looks blocky; `linear` interpolates four neighbouring texels for smoothness
- [ ] `nearest` auto-generates mipmaps while `linear` does not
- [ ] `linear` works only with `clamp-to-edge`

> Explanation: The difference is interpolation: `nearest` preserves hard edges for pixel art, `linear` smooths continuous tones.

**2. Which address mode holds the outermost texel when UVs leave `[0, 1]`?**
- [x] `clamp-to-edge`
- [ ] `repeat`
- [ ] `mirror-repeat`

> Explanation: `clamp-to-edge` clamps out-of-range coordinates to the border texel; `repeat` wraps and `mirror-repeat` mirrors.

**3. With `maxAnisotropy = 8`, which is a WebGPU validation requirement?**
- [x] `magFilter`, `minFilter` and `mipmapFilter` must all be `'linear'`
- [ ] The texture dimensions must be a power of two
- [ ] `compare: 'less'` must also be set

> Explanation: Anisotropy needs smooth filtering to combine multiple samples, so all three filters must be `linear`; WebGPU has no NPOT restriction and comparison samplers are unrelated.
:::

## 5-3 Mipmaps and Anisotropic Filtering

When one texture is shrunk below its native size, a single fragment may cover a dozen or more texels; sampling only one or two of them makes high-frequency patterns flicker violently as the object or camera moves — **aliasing**. **Mipmaps** pre-build a chain of halved thumbnails: level 0 is the original, level `i` is roughly `max(1, floor(size / 2^i))` per axis until both axes reach 1, so a `1024 × 1024` texture has 11 levels (0–10). The whole chain costs about `4/3` of the base image's memory yet greatly reduces minified sampling bandwidth — one of the best investments in graphics programming.

At sample time the GPU estimates the footprint from screen-space UV derivatives and derives an LOD roughly `λ ≈ log2(max(‖∂uv/∂x‖ · w, ‖∂uv/∂y‖ · h))`. If `λ = 2.3`, the hardware bilinearly filters levels 2 and 3 and blends by the fractional `0.3` — that is trilinear filtering. Compared with `mipmapFilter: 'nearest'`, which picks a single level, it removes visible "popping" as the level changes.

WebGPU's core API has **no built-in `generateMipmap()`**. Three practical approaches exist: generate them offline during packaging (for example `toktx` for KTX2 or Basis compression); downsample on the CPU level by level and upload with `writeTexture`; or run a compute shader applying a 2 × 2 box filter to the previous level, writing through `textureStore` into the next level's `texture_storage_2d` view — keeping everything on the GPU. For sRGB textures, convert to linear before averaging levels, or the thumbnails come out too dark.

**Anisotropic filtering** solves footprints that are not square. On a floor viewed at a low angle, UVs may vary ten times faster horizontally than vertically; a single mip level offers only one compromise square average, so the result is either too blurry or still shimmering. With `maxAnisotropy` (commonly 4, 8 or 16), the hardware samples multiple times along the footprint's long axis and combines them weighted, keeping oblique textures sharp at the cost of more samples and bandwidth.

| Filter combination | `magFilter` | `minFilter` | `mipmapFilter` | `maxAnisotropy` | Character & cost |
| --- | --- | --- | --- | --- | --- |
| Nearest | `nearest` | `nearest` | `nearest` | 1 | Fastest, sharpest, severe shimmer when minified |
| Bilinear without mip | `linear` | `linear` | `nearest` (or no mip) | 1 | Smooth magnified, still aliases when minified |
| Trilinear | `linear` | `linear` | `linear` | 1 | Smooth level transitions, general default |
| Trilinear + anisotropy | `linear` | `linear` | `linear` | 4–16 | Sharpest on oblique planes, higher sampling cost |

WGSL provides three LOD-explicit sampling functions for fine-tuning or avoiding uniformity restrictions:

```wgsl
@group(0) @binding(0) var albedoTex: texture_2d<f32>;
@group(0) @binding(1) var albedoSampler: sampler;
@group(0) @binding(2) var detailTex: texture_2d<f32>;

@fragment
fn fs_bias(in: VertexOutput) -> @location(0) vec4f {
  // Negative bias selects a sharper mip; positive bias selects a blurrier one.
  return textureSampleBias(albedoTex, albedoSampler, in.uv, -0.5);
}

@fragment
fn fs_explicit_lod(in: VertexOutput) -> @location(0) vec4f {
  // Explicit LOD does not use implicit derivatives.
  return textureSampleLevel(albedoTex, albedoSampler, in.uv, 2.0);
}

@fragment
fn fs_grad(in: VertexOutput) -> @location(0) vec4f {
  let dx = dpdx(in.uv) * 4.0;
  let dy = dpdy(in.uv) * 4.0;
  return textureSampleGrad(detailTex, albedoSampler, in.uv, dx, dy);
}
```

`textureSampleBias` adds an offset to the automatically computed LOD — negative for sharper, positive for softer — handy for fine-tuning; `textureSampleLevel` specifies the LOD directly with no derivatives, so it works in non-uniform branches or vertex shaders; `textureSampleGrad` takes your own `(dpdx, dpdy)` for custom footprints, such as deliberately keeping one axis sharper. Remember `textureSample` and `textureSampleBias` require uniform control flow and are rejected by WGSL validation inside per-fragment conditional branches.

:::tip[💡 Tip]
For large low-angle planes such as floors, roads and tabletops, `maxAnisotropy` of 4 or 8 usually removes most blur; raising it to 16 offers diminishing returns while doubling sample cost — measure frame time first. Keep normal and roughness maps on the same mip level count as albedo so distant normals and colours do not come from different resolutions and cause inconsistent lighting.
:::

:::warning[⚠️ Common mistakes]
Creating a texture with `mipLevelCount: 1` means LODs above 0 cannot be sampled and read undefined contents; `lodMaxClamp` can only tighten the range, never invent missing mip levels. Another frequent error is calling `textureSample` inside a non-uniform branch such as `if (uv.x > 0.5)` — use `textureSampleLevel` or `textureSampleGrad` instead.
:::

:::example[📝 Example 1: Computing mip chain levels and memory]
**Question**: A `1024 × 1024` texture in `rgba8unorm` (4 bytes per texel) has a complete mipmap chain. Find the number of levels and total memory in MiB.

**Steps**:

1. Levels = `floor(log2(1024)) + 1 = 10 + 1 = 11`, covering sizes 1024, 512, …, 1.
2. Level 0 area = `1024² = 1,048,576` texels; the infinite geometric sum of areas is about `1,048,576 × 4/3 ≈ 1,398,101`, minus tail truncation ≈ `1,398,100` texels.
3. Multiply by 4 bytes per texel ≈ `5,592,400` bytes, divide by `1024²`.

**Answer**: 11 levels, total area ≈ 1,398,100 texels, total memory ≈ 5,592,400 bytes ≈ 5.33 MiB (about `4/3` of level 0's 4 MiB). Mipmaps buy significant bandwidth and quality improvement for roughly 33% extra space.
:::

:::example[📝 Example 2: Fixing shimmer on a distant checkerboard floor]
**Question**: A checkerboard floor viewed at a low angle shimmers badly in the distance; mipmaps are already enabled but the image still looks blurry. Propose adjustments in order and explain the trade-offs.

**Steps**:

1. Confirm `minFilter` and `mipmapFilter` are both `'linear'` for trilinear filtering that removes level popping.
2. Raise `maxAnisotropy` from 1 to 8 so oblique footprints sample multiple times along the long axis, preserving checkerboard edges.
3. If still too soft, apply `textureSampleBias(..., -0.25)` to albedo for a slight sharpness boost, watching for reintroduced shimmer.

**Answer**: Trilinear + `maxAnisotropy = 8` is the primary fix, handling both level transitions and non-square footprints with the best quality/cost balance; `bias` is only a final fine-tune and must not replace anisotropic filtering because it sacrifices antialiasing stability.
:::

:::quiz[🧠 Quiz 5-3]
**1. How many levels (including level 0) are in a complete mipmap chain for a `1024 × 1024` texture?**
- [x] 11
- [ ] 10
- [ ] 1024

> Explanation: `floor(log2(1024)) + 1 = 11`, with sizes 1024, 512, 256, …, 1.

**2. What is "trilinear filtering"?**
- [x] Bilinear filtering within one level plus linear blending between two adjacent mip levels
- [ ] Linear interpolation of the RGB channels separately
- [ ] One sample in each of three directions

> Explanation: Trilinear = intra-level bilinear (2 interpolations) + inter-level linear (1), hence three linear interpolations.

**3. Inside a per-fragment `if (uv.x > 0.5)` branch, which function should sample a texture?**
- [x] `textureSampleLevel` or `textureSampleGrad`
- [ ] `textureSample`
- [ ] `textureSampleBias`

> Explanation: The latter two depend on implicit derivatives and require uniform control flow; specifying an explicit LOD or gradients removes that restriction.
:::

## 5-4 Normal Maps and Material Packing

A **normal map** changes no geometry vertices yet makes a flat surface show bumps, grooves and fabric weave. It stores a **tangent-space normal**: a perturbed normal `(nx, ny, nz)` in `[-1, 1]` is encoded into RGB as `(n + 1) / 2`, and the shader decodes it with `rgb * 2.0 - 1.0`. Tangent space has three axes: `N` is the interpolated geometric normal, `T` is the vertex tangent (often carrying handedness in a `vec4`'s `w`), and `B = cross(N, T) * w` is the bitangent. Together they form the `TBN` matrix transforming the sampled vector into world space for lighting. Note that interpolated `T` is not necessarily perpendicular to `N`, so Gram-Schmidt orthogonalisation is applied before building the matrix.

Tangent space rather than object space is chosen so the same normal map works on surfaces of any orientation, even under skeletal animation; the price is obeying the green-channel convention: glTF 2.0 uses OpenGL's `+Y` (more green = bump out), while some DirectX toolchains use `-Y`, and mixing them completely inverts the bumps.

Realistic materials usually need several maps. The PBR metallic-roughness workflow centres on **albedo** (base colour), **normal** and **ORM**, plus optional emissive. ORM packs three scalar channels into one RGB texture: `R` = ambient occlusion (AO), `G` = roughness, `B` = metallic; compared with three separate greyscale maps it cuts texture count and sampling bandwidth to a third. Combining them with scalar factors such as `baseColorFactor`, `roughness`, `metallic` and `normalScale` lets one map set spawn many material instances, switching by bind group without rebuilding the render pipeline.

Colour space is the most error-prone part: albedo and emissive are sRGB colours chosen by eye and should be created as sRGB formats such as `'rgba8unorm-srgb'` so hardware converts them to linear on sampling; normal and ORM store data rather than colour and must use linear formats such as `'rgba8unorm'`. Setting a normal map to sRGB nonlinearly distorts the decoded `rgb * 2 - 1` vectors and sends lighting directions wrong.

| Texture / channel | Content | Colour space | Recommended format |
| --- | --- | --- | --- |
| albedo RGB(A) | Base reflectance colour, optionally multiplied by `baseColorFactor` | sRGB | `rgba8unorm-srgb` |
| normal RGB | Tangent-space normal, decoded `rgb * 2 - 1` | Linear | `rgba8unorm` |
| ORM R | Ambient occlusion (0 = fully occluded, 1 = none) | Linear | `rgba8unorm` |
| ORM G | Roughness, multiplied by the `roughness` factor | Linear | `rgba8unorm` |
| ORM B | Metallic, multiplied by the `metallic` factor | Linear | `rgba8unorm` |
| emissive RGB | Self-illumination colour | sRGB | `rgba8unorm-srgb` |

The fragment shader below combines albedo, normal and ORM into a simplified GGX PBR surface:

```wgsl
struct VertexOutput {
  @builtin(position) clipPos: vec4f,
  @location(0) uv: vec2f,
  @location(1) worldPos: vec3f,
  @location(2) worldNormal: vec3f,
  @location(3) worldTangent: vec4f, // xyz = tangent, w = handedness
};

struct SceneParams {
  lightDir: vec4f,
  eyePos: vec4f,
};

struct MaterialParams {
  baseColorFactor: vec4f,
  roughness: f32,
  metallic: f32,
  normalScale: f32,
  _pad: f32,
};

@group(0) @binding(0) var<uniform> scene: SceneParams;
@group(0) @binding(1) var<uniform> mat: MaterialParams;
@group(0) @binding(2) var albedoTex: texture_2d<f32>;
@group(0) @binding(3) var normalTex: texture_2d<f32>;
@group(0) @binding(4) var ormTex: texture_2d<f32>;
@group(0) @binding(5) var texSampler: sampler;

@fragment
fn fs_pbr(in: VertexOutput) -> @location(0) vec4f {
  let N = normalize(in.worldNormal);
  let T = normalize(in.worldTangent.xyz - N * dot(N, in.worldTangent.xyz));
  let B = cross(N, T) * in.worldTangent.w;
  let tbn = mat3x3f(T, B, N);

  var tsNormal = textureSample(normalTex, texSampler, in.uv).xyz * 2.0 - 1.0;
  tsNormal = vec3f(tsNormal.xy * mat.normalScale, tsNormal.z);
  let Np = normalize(tbn * tsNormal);

  let albedo = textureSample(albedoTex, texSampler, in.uv).rgb * mat.baseColorFactor.rgb;
  let orm = textureSample(ormTex, texSampler, in.uv).rgb;
  let roughness = clamp(orm.g * mat.roughness, 0.04, 1.0);
  let metallic = orm.b * mat.metallic;
  let ao = orm.r;

  let L = normalize(scene.lightDir.xyz);
  let V = normalize(scene.eyePos.xyz - in.worldPos);
  let H = normalize(L + V);
  let NdotL = max(dot(Np, L), 0.0);
  let NdotH = max(dot(Np, H), 0.0);

  let alpha = roughness * roughness;
  let a2 = alpha * alpha;
  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  let D = a2 / (3.14159265 * denom * denom);
  let F0 = mix(vec3f(0.04), albedo, metallic);
  let F = F0 + (vec3f(1.0) - F0) * pow(1.0 - max(dot(H, V), 0.0), 5.0);

  let diffuse = (vec3f(1.0) - F) * (1.0 - metallic) * albedo / 3.14159265;
  let specular = D * F * 0.25;
  let color = (diffuse + specular) * NdotL + albedo * 0.03 * ao;
  return vec4f(color, mat.baseColorFactor.a);
}
```

The shader first Gram-Schmidt orthogonalises `T` against `N`, computes `B` and builds `tbn`, then decodes the normal map and applies `normalScale`; it samples albedo and ORM together, using `orm.g * mat.roughness` for roughness and `orm.b * mat.metallic` for metallic, and finally computes diffuse and specular with the GGX distribution `D` and Fresnel `F`, modulating ambient by `ao`. All three textures share one `texSampler`, so filtering and anisotropy stay consistent while saving binding slots and state changes.

:::tip[💡 Tip]
Choose `GPUTexture` formats by data kind: albedo and emissive end in `-srgb`, normal and ORM use linear formats without `-srgb`; share one sampler and bind group layout across a material family so switching materials only swaps the bind group and the GPU does not revalidate pipeline state.
:::

:::warning[⚠️ Common mistakes]
Interpolated `T` is no longer strictly perpendicular to `N`; skipping orthogonalisation and normalisation skews normals at curved seams. Reversing the handedness sign in `worldTangent.w` flips `B` and makes bumps look like dents. And using sRGB formats for normal or ORM causes systematic brightness and directional errors — keep them separate from albedo.
:::

:::example[📝 Example 1: Decoding a normal map into a perturbed normal]
**Question**: Given interpolated geometric normal `N = (0, 0, 1)`, tangent `T = (1, 0, 0)`, handedness `w = +1`, and a tangent-space normal decoded from a texel as `t = (0.4, 0.2, 0.8944)`, find (1) the encoded 8-bit RGB and (2) the world-space normal `Np` after TBN transformation.

**Steps**:

1. Verify `t` is unit length: `0.4² + 0.2² + 0.8944² ≈ 0.16 + 0.04 + 0.8 = 1`.
2. Encoding: `rgb = (t + 1) / 2`, multiplied by 255 and rounded.
3. `B = cross(N, T) * w = cross((0,0,1), (1,0,0)) = (0,1,0)`; then `Np = t.x·T + t.y·B + t.z·N`.

**Answer**: (1) `rgb = (0.7, 0.6, 0.9472)`, times 255 ≈ `(179, 153, 242)`. (2) `Np = 0.4·(1,0,0) + 0.2·(0,1,0) + 0.8944·(0,0,1) = (0.4, 0.2, 0.8944)`, already normalised and ready for lighting. If `w` were wrongly `-1`, `B` would become `(0,-1,0)` and the y component of `Np` would flip, inverting the bump direction.
:::

:::example[📝 Example 2: Deriving three material instances from one texture set]
**Question**: You want brick, wood and rusted metal surfaces under one render pipeline, with a budget of one albedo, one normal and one ORM set. Explain how to achieve this with only uniform factors and bind groups.

**Steps**:

1. Keep `MaterialParams` and the bind group layout unchanged; give each material its own uniform buffer with distinct `baseColorFactor`, `roughness`, `metallic` and `normalScale`.
2. Share `normalTex`, `ormTex` and `texSampler` across all three; share albedo and tint it with `baseColorFactor`, or swap only that binding's texture view.
3. At render time call `setPipeline` once, then `setBindGroup` per object to select its material bind group.

**Answer**: The pipeline is created once and all material variation lives in the bind group's uniforms and texture views. For instance brick takes `roughness = 1.0, metallic = 0.0`, while rusted metal takes `roughness = 0.7, metallic = 0.6` with a reddish-brown `baseColorFactor`. No extra shader compilation or frequent pipeline state switches — an essential real-time rendering practice.
:::

:::quiz[🧠 Quiz 5-4]
**1. How are RGB values in a normal map decoded into a tangent-space normal?**
- [x] `rgb * 2.0 - 1.0`
- [ ] Use `rgb / 255.0` directly
- [ ] `normalize(rgb + 1.0)`

> Explanation: The texture maps `[-1, 1]` into `[0, 1]`, so decoding reverses it with `rgb * 2 - 1` and renormalises after per-axis scaling.

**2. Given `N` and `T`, what is the correct bitangent `B`?**
- [x] `cross(N, T) * worldTangent.w`
- [ ] `cross(T, N)` ignoring `w`
- [ ] Normalising `N + T`

> Explanation: `cross(N, T)` yields a direction perpendicular to both, multiplied by handedness `w` (usually ±1) to match the texture's green-channel convention.

**3. What is the correct format choice for albedo and normal textures?**
- [x] albedo in sRGB, normal in linear
- [ ] Both in sRGB for a unified colour space
- [ ] Both in linear, then manually converting to sRGB after sampling

> Explanation: Albedo is a colour that hardware converts from sRGB to linear; normal is vector data that sRGB decoding would distort nonlinearly, producing wrong lighting.
:::

:::try[🧪 Try It]
Tile a `512 × 512` stone texture 8× on a floor plane and view it from a low angle. Switch through three sampler configurations in turn: (1) `nearest` with no mip; (2) `linear` + trilinear with `maxAnisotropy = 1`; (3) the same trilinear setup with `maxAnisotropy = 8`. Record shimmer and sharpness at the distant edge to feel mipmaps' and anisotropic filtering's respective contributions.
:::

:::challenge[🔥 Challenge]
Write a compute shader that generates a complete mipmap chain for a `1024 × 1024` albedo texture by applying a 2 × 2 box filter level by level (convert sRGB to linear before averaging if the source is sRGB, and write back in the appropriate format). Then combine it with a normal map and ORM channel packing to finish a GGX PBR material, and compare image quality and frame time on an oblique floor at `maxAnisotropy = 1` versus `8`.
:::

:::key[🔑 Key Terms]
**UV**: 2D coordinates describing a vertex's position on a texture. **Texel**: one storage cell of the texture resolution. **UV island / atlas**: unwrapping a 3D surface into non-overlapping 2D regions. **Sampler**: an immutable state object encapsulating address and filtering rules. **Bilinear filtering**: interpolating four neighbouring texels. **Trilinear filtering**: bilinear within a level plus linear blending between levels. **Mipmap**: a chain of halved thumbnails. **Anisotropic filtering**: multiple samples along a non-square footprint to preserve oblique sharpness. **TBN**: tangent-space basis of tangent, bitangent and normal. **Normal map**: a texture encoding tangent-space perturbed normals in RGB. **ORM**: a material texture packing AO, roughness and metallic into RGB. **sRGB**: a colour space that must be converted to linear for computation.
:::

:::exam[🏆 Exam: Chapter 5]
**1. In WebGPU, which location on the texture does UV `(0, 0)` correspond to?**
- [x] Top left
- [ ] Bottom left
- [ ] Centre

> Explanation: WebGPU's texture origin is top left with `v` increasing downward, opposite to OpenGL.

**2. Why is a texel centre placed at `(i + 0.5) / 512` in a `512 × 512` texture?**
- [x] So samples land at cell centres rather than on cell boundaries
- [ ] To force power-of-two texture sizes
- [ ] To force UVs outside `[0, 1]`

> Explanation: The half-cell offset aligns sampling with texel centres, avoiding boundary ambiguity and guiding manual UV calculations.

**3. What does `addressModeU/V = 'clamp-to-edge'` do?**
- [x] Out-of-range coordinates take the outermost texel
- [ ] Repeats the texture periodically
- [ ] Reverses direction at each boundary

> Explanation: `clamp-to-edge` clamps to the border texel; `repeat` wraps and `mirror-repeat` mirrors.

**4. Which is NOT configured by a sampler?**
- [x] Vertex buffer stride and attribute offsets
- [ ] `magFilter` and `minFilter`
- [ ] `addressModeU` and `maxAnisotropy`

> Explanation: Samplers manage sampling and filtering state; vertex buffer layout is set by `GPUVertexBufferLayout`.

**5. Which sampler combination keeps pixel-art UI icons sharp and non-repeating?**
- [x] `nearest` filtering with `clamp-to-edge`
- [ ] `linear` filtering with `repeat`
- [ ] `maxAnisotropy = 16` with `mirror-repeat`

> Explanation: `nearest` preserves hard edges and `clamp-to-edge` prevents wrapping or stretching at the borders.

**6. How many levels are in a complete mipmap chain for a `256 × 256` texture?**
- [x] 9
- [ ] 8
- [ ] 256

> Explanation: `floor(log2(256)) + 1 = 9`, covering sizes 256, 128, …, 1.

**7. What is the main improvement of trilinear filtering over picking a single mip level?**
- [x] Blending two adjacent mip levels removes level-switch popping
- [ ] It needs no mipmaps for antialiasing
- [ ] It reduces sampling to one operation

> Explanation: `mipmapFilter: 'linear'` blends between levels according to the fractional LOD for smooth transitions.

**8. What is the most direct parameter for improving a blurry floor viewed at a low angle?**
- [x] Raise `maxAnisotropy` (e.g. 4 or 8) and ensure all three filters are `linear`
- [ ] Change `magFilter` to `nearest`
- [ ] Disable mipmaps and set `lodMaxClamp = 0`

> Explanation: Oblique footprints are non-square; anisotropy samples along the long axis to preserve detail, and validation requires all three filters to be `linear`.

**9. What is the purpose of transforming a decoded normal map through the TBN matrix?**
- [x] Converting the tangent-space normal to world space for lighting
- [ ] Converting sRGB colour to linear
- [ ] Converting UV to screen coordinates

> Explanation: TBN, composed of `T`, `B` and `N`, performs the basis change from tangent space to world space.

**10. Which statement about material texture colour spaces is correct?**
- [x] albedo uses sRGB, normal and ORM use linear formats
- [ ] All textures should use sRGB
- [ ] normal uses sRGB and albedo uses linear

> Explanation: Albedo is a colour hardware converts from sRGB to linear; normal and ORM are vector/scalar data that sRGB decoding would distort and break lighting.
:::
