---
title: 'Smooth Shading & Lighting Models'
order: 4
level: 3
minutes: 20
summary: 'Starting from vertex normals and interpolation, build Lambert diffuse and ambient light, Blinn-Phong specular reflection, and then PBR energy conservation with GGX/Smith/Schlick and metallic/roughness parameters — writing switchable lighting shaders in WGSL.'
---

:::note[📌 Chapter Overview]
Why does the same sphere sometimes look like a low-poly solid and sometimes round and smooth? The key lies in **where normals come from, how they are interpolated**, and **how a fragment turns a normal into a colour**. This chapter takes you from flat shading to smooth shading, implementing Lambert diffuse, ambient light and Blinn-Phong specular in turn, and finally building the energy-conserving foundations of PBR so you can choose the right lighting model in WGSL for each material.
:::

## 4-1 Normals and Interpolation: From Flat to Smooth

The first input to a lighting calculation is not light but **surface orientation**. We describe the direction a surface faces at a point with a unit vector called the **normal**; the angle between the light vector and the normal determines how much light that point receives. The precision of the normal therefore decides whether an object looks faceted or smooth.

The most direct approach is **flat shading**: for each triangle, take the cross product of two edges to obtain one face normal

`N_face = normalize(cross(p1 − p0, p2 − p0))`

and send that same normal to every fragment of the triangle. It is cheap, gives crisp face boundaries and suits a low-poly look; the downside is that any slight angle between adjacent faces produces a sudden brightness jump, revealing bands of facets on a sphere. Cross-product order is tied to **winding order**: with `frontFace: 'ccw'`, counter-clockwise vertices produce an outward normal; reverse the winding and the normal flips inward, making the surface appear black or back-face culled.

**Smooth shading** instead stores a **vertex normal** at each vertex, usually the average of all neighbouring face normals sharing that vertex (weighted by area or angle in practice so tiny triangles do not dominate). Those normals are passed as vertex outputs and **perspective-correctly interpolated** by rasterisation hardware inside the triangle, so each pixel in the fragment shader receives a normal between its surrounding vertices. In WGSL, simply marking the normal as an interpolated `@location(1)` variable makes this happen automatically; use `@interpolate(flat)` only when data should be shared unchanged across a face, such as a material ID or face ID.

Two traps are especially common. First, **interpolation shortens vectors**: the midpoint linear combination of two unit normals has length less than 1, so taking a dot product directly underestimates brightness — the fragment shader must `normalize` again. Second, **normals cannot be transformed with the model matrix directly**: under non-uniform scaling, stretched tangents and normals deform differently, so the correct transform is the **inverse transpose** of the model matrix's upper-left 3×3, known as the normal matrix; only with uniform scaling or pure rotation/translation can you apply `mat3x3f(model)` directly.

| Comparison | Flat shading | Gouraud shading | Phong smooth shading |
| --- | --- | --- | --- |
| Normal source | One face normal per triangle | Vertex normals, brightness computed at vertices after interpolation | Vertex normals, brightness computed per fragment after interpolation |
| Lighting evaluated at | Fragment (or pass face normal with `flat`) | Vertex shader | Fragment shader |
| Visual character | Visibly faceted, hard edges | Smooth but highlights look polygonal | Smooth with accurate highlights |
| Cost & use | Lowest, low-poly style | Lower, rarely used now | Higher, basis of modern lighting |

The WGSL below passes world-space position and a normal-matrix-transformed normal from the vertex shader to the fragment shader, and shows both `fs_flat` (deriving the face normal from screen-space derivatives) and `fs_smooth` (using the interpolated normal) side by side for direct comparison.

```wgsl
struct Uniforms {
  viewProj: mat4x4f,
  model: mat4x4f,
  normalMatrix: mat4x4f,
  lightDir: vec4f,
};
@group(0) @binding(0) var<uniform> u: Uniforms;

struct VSOut {
  @builtin(position) clipPos: vec4f,
  @location(0) worldPos: vec3f,
  @location(1) worldNormal: vec3f,
};

@vertex
fn vs_main(@location(0) pos: vec3f, @location(1) normal: vec3f) -> VSOut {
  var out: VSOut;
  let world = u.model * vec4f(pos, 1.0);
  out.worldPos = world.xyz;
  // Non-uniform scale needs the inverse-transpose normal matrix
  out.worldNormal = normalize(mat3x3f(u.normalMatrix) * normal);
  out.clipPos = u.viewProj * world;
  return out;
}

@fragment
fn fs_flat(in: VSOut) -> @location(0) vec4f {
  // Flat shading: derive the face normal from screen-space derivatives
  let n = normalize(cross(dpdx(in.worldPos), dpdy(in.worldPos)));
  return vec4f(n * 0.5 + 0.5, 1.0);
}

@fragment
fn fs_smooth(in: VSOut) -> @location(0) vec4f {
  // Smooth shading: renormalize the interpolated vertex normal
  let n = normalize(in.worldNormal);
  return vec4f(n * 0.5 + 0.5, 1.0);
}
```

`n * 0.5 + 0.5` is a visual debugging trick mapping normals from `[−1, 1]` to `[0, 1]`: faces pointing towards `+X` appear reddish, `+Y` greenish and `+Z` bluish. If you see coloured streaks or an abrupt tint change on one side of a sphere, the normal is probably not normalised, winding is inconsistent, or the normal matrix is wrong.

:::tip[💡 Tip]
To debug normals, first output `normalize(in.worldNormal) * 0.5 + 0.5` as RGB and temporarily turn off all lighting. This immediately shows whether normals are smooth, flipped or seamed — far faster than guessing from shadows.
:::

:::warning[⚠️ Common mistakes]
Multiplying a vertex normal by the `model` matrix and calling it the world normal is the most subtle error under non-uniform scaling: the object still receives light, but the highlight position and the terminator shift slightly. Another frequent mistake is forgetting to re-`normalize` in the fragment shader, making triangle centres darker than vertices and producing unexplained dark bands across a sphere.
:::

:::example[📝 Example 1: Computing a triangle's face normal and checking illumination]
**Question**: A triangle has vertices `p0 = (0, 0, 0)`, `p1 = (1, 0, 0)`, `p2 = (0, 1, 0)` and a unit vector towards the light `L = (0, 0, 1)`. Find the face normal and determine whether it faces the light; what changes if `p1` and `p2` are swapped?

**Steps**:

1. Edge vectors: `e1 = p1 − p0 = (1, 0, 0)`, `e2 = p2 − p0 = (0, 1, 0)`.
2. Cross product: `cross(e1, e2) = (0·0 − 0·1, 0·0 − 1·0, 1·1 − 0·0) = (0, 0, 1)`, already unit length, so `N = (0, 0, 1)`.
3. Dot with the light vector: `dot(N, L) = 0·0 + 0·0 + 1·1 = 1 > 0`, so the face points towards the light and receives it normally.
4. After swapping `p1` and `p2`, `e1 = (0, 1, 0)` and `e2 = (1, 0, 0)`, giving `N' = (0, 0, −1)` and `dot(N', L) = −1`; with single-face culling or `max(dot, 0)` the face goes dark or disappears.

**Answer**: The original normal is `(0, 0, 1)` with `dot(N, L) = 1`, fully facing the light; swapping vertex order reverses the normal to `(0, 0, −1)` with `dot = −1`. Winding order is therefore not merely a render-state setting — it directly determines normal direction and must stay consistent when modelling.
:::

:::example[📝 Example 2: Averaging vertex normals and renormalising after interpolation]
**Question**: A vertex is shared by three triangles whose face normals are `n1 = (0, 0, 1)`, `n2 = (1, 0, 0)` and `n3 = (0, 1, 0)`. Find the averaged vertex normal. Also, if a triangle's endpoint normals are `a = (1, 0, 0)` and `b = (0, 1, 0)`, what is the length of the interpolated midpoint vector, and why must it be renormalised?

**Steps**:

1. Sum the three face normals: `s = (1, 1, 1)`.
2. Length: `|s| = √(1 + 1 + 1) = √3 ≈ 1.732`, so `N = s / √3 ≈ (0.577, 0.577, 0.577)`.
3. Linear interpolation at the midpoint gives `(a + b) / 2 = (0.5, 0.5, 0)`, whose length `√(0.25 + 0.25) ≈ 0.707` is less than 1.
4. Using it directly in `dot(n, L)` would reduce brightness to about 0.707 even under direct light, approaching 0 near edges; renormalising gives `(0.707, 0.707, 0)` with unit length and correct brightness.

**Answer**: The averaged vertex normal is approximately `(0.577, 0.577, 0.577)`; the midpoint interpolated vector has length about `0.707` and must be normalised again in the fragment shader to preserve the unit-length assumption and avoid unnatural dark bands on smooth surfaces.
:::

:::quiz[🧠 Quiz 4-1]
**1. Why must interpolated normals be renormalised in the fragment shader?**
- [x] Linear interpolation shortens vectors, breaking the unit-length assumption
- [ ] The vertex shader does not support `normalize`
- [ ] GPU hardware cannot perspective-correctly interpolate normals

> Explanation: The midpoint of two unit vectors generally has length below 1, so a direct dot product underestimates brightness; renormalising in the fragment stage fixes it.

**2. Under non-uniform scaling, how should an object-space normal be transformed to world space?**
- [x] Multiply by the inverse transpose of the model matrix's upper-left 3×3 (the normal matrix)
- [ ] Multiply by the full model matrix directly
- [ ] Simply divide each component by the square of the scale factor, ignoring rotation

> Explanation: Normals are cotangent vectors; under non-uniform scaling only the inverse transpose stays perpendicular to the deformed surface. Pure rotation or uniform scaling happens to be equivalent to direct transformation.

**3. To keep crisp hard edges between adjacent faces (e.g. a cube), what is best?**
- [x] Do not share face normals, or pass the face normal with `@interpolate(flat)`
- [ ] Average all neighbouring vertex normals
- [ ] Increase the light intensity

> Explanation: Sharing and averaging vertex normals smooths the corner; hard edges require each face to keep its own normal or to disable interpolation.
:::

## 4-2 Lambert Diffuse and Ambient Light

With reliable normals we can compute the most basic **diffuse reflection**. Lambert's cosine law states that a rough surface scatters light equally in all directions and the irradiance at a point is proportional to the cosine of the angle between the incoming light and the normal. Writing `L` for the unit vector towards the light and `N` for the unit normal, the effective light received is `max(dot(N, L), 0)`: perpendicular light (`dot = 1`) is brightest, grazing light (`dot → 0`) fades, and light from behind (`dot < 0`) contributes nothing. Clamping with `max` is essential — without it, back-facing surfaces get negative brightness or spurious highlights.

In the shader we multiply the material's **albedo** `ρ`, the light colour `lightColor` and its intensity `I`:

`L_diffuse = albedo × lightColor × I × max(dot(N, L), 0)`

A strict physical derivation includes a `1 / π` factor, commonly absorbed into light intensity in practice to keep parameters intuitive. Albedo represents the *fraction* of incident light reflected and should lie between 0 and 1; a pure black object has albedo 0, absorbing all light (with zero specular in this model).

Lambert alone has an obvious flaw: surfaces facing away from the light have `dot(N, L) = 0` and become pure black, unlike real scenes. In reality light bounces off walls and floors and fills the scene from all directions. The cheapest approximation is **ambient light**:

`L_ambient = albedo × ambientColor × ambientStrength`

It does not depend on the normal or light direction, effectively laying a base colour under every surface. A slightly better option is **hemisphere ambient light**, interpolating between a sky colour and a ground colour based on whether the normal points up or down, so upward faces are a little brighter and downward faces a little darker for stronger volume. Use restraint: overly bright ambient light flattens contrast and makes the whole image look washed out in grey.

| Lighting component | Core formula | View-dependent? | Produces highlights? | Main role |
| --- | --- | --- | --- | --- |
| Ambient | `albedo × ambientColor × strength` | No (hemisphere version depends on normal) | No | Base indirect fill, avoids dead black |
| Diffuse | `albedo × lightColor × max(N·L, 0)` | No | No | Shapes basic volume and shading |
| Specular | See 4-3 | Yes | Yes | Conveys surface gloss and material |

Continuing with `VSOut` and `Uniforms` from 4-1, the fragment shader below adds Lambert diffuse and ambient light. Defining `lightDir` as the **unit vector from the surface towards the light** is the convention used throughout this chapter, avoiding confusion between "direction light travels" and "direction to the light."

```wgsl
struct LightingUniforms {
  lightDir: vec4f,   // direction TO the light in world space
  lightColor: vec4f, // rgb = color, a = intensity
  ambient: vec4f,    // rgb = color, a = strength
  albedo: vec4f,     // rgb = base color, a = opacity
};
@group(0) @binding(1) var<uniform> light: LightingUniforms;

fn lambert(n: vec3f, l: vec3f) -> f32 {
  return max(dot(n, l), 0.0);
}

@fragment
fn fs_lambert(in: VSOut) -> @location(0) vec4f {
  let n = normalize(in.worldNormal);
  let l = normalize(light.lightDir.xyz);
  let diffuse = light.albedo.rgb * light.lightColor.rgb
              * light.lightColor.a * lambert(n, l);
  let ambient = light.albedo.rgb * light.ambient.rgb * light.ambient.a;
  return vec4f(diffuse + ambient, light.albedo.a);
}
```

Finally, remember colour space: lighting calculations must take place in **linear space**; an albedo texture stored in sRGB must be converted to linear values before entering the formula, and converted back to display space at the end. This recurs in 4-4 and Chapter 5.

:::tip[💡 Tip]
Name and comment `lightDir` consistently as "direction towards the light," and normalise it on the CPU before uploading. Then `dot(n, l)` in the shader always has an unambiguous meaning and you never need to recheck the sign per fragment.
:::

:::warning[⚠️ Common mistakes]
Two errors dominate: passing the direction light *travels* as `L` (missing a minus sign, swapping lit and shadowed sides), and using `abs(dot(n, l))` instead of `max(dot(n, l), 0.0)`, which lights the back side too and destroys the terminator. Ambient light is not a "fill to full brightness" knob — too much of it wipes out the volume Lambert provides.
:::

:::example[📝 Example 1: Computing the final Lambert + ambient colour]
**Question**: Normal `N = (0, 1, 0)`, unit vector towards the light `L = (0, 0.866, 0.5)`, material `albedo = (0.8, 0.2, 0.2)`, white light of intensity `1.0`, white ambient of strength `0.1`. Compute the final RGB in linear space (ignoring `1 / π`).

**Steps**:

1. Cosine term: `dot(N, L) = 0×0 + 1×0.866 + 0×0.5 = 0.866 > 0`, so `Lambert = 0.866`.
2. Diffuse: `albedo × 1 × 1 × 0.866 = (0.8, 0.2, 0.2) × 0.866 ≈ (0.693, 0.173, 0.173)`.
3. Ambient: `albedo × (1, 1, 1) × 0.1 = (0.08, 0.02, 0.02)`.
4. Sum: `(0.693 + 0.08, 0.173 + 0.02, 0.173 + 0.02) ≈ (0.773, 0.193, 0.193)`.

**Answer**: Final linear RGB ≈ `(0.773, 0.193, 0.193)` — a well-lit red with a subtle ambient fill. Ambient contributes roughly 10% of total brightness, preserving clear light/shadow contrast.
:::

:::example[📝 Example 2: Light vector direction and back-face clamping]
**Question**: A light sits directly above an object, shining downward along its propagation direction `d = (0, −1, 0)`. For a surface with normal `N = (0, 1, 0)`, how do you obtain `L`, what is `dot(N, L)`, and what happens if you mistakenly use `d` as `L`?

**Steps**:

1. `L` is defined as "from the surface towards the light," opposite to propagation, so `L = −d = (0, 1, 0)`.
2. `dot(N, L) = (0, 1, 0) · (0, 1, 0) = 1`, `max(1, 0) = 1`: the surface is fully lit.
3. If you wrongly set `L = d = (0, −1, 0)`, then `dot(N, L) = −1`, clamped to 0, leaving only ambient light — the surface looks shadowed.
4. For a downward-facing surface `N = (0, −1, 0)`, the correct `L = (0, 1, 0)` gives `dot = −1 → 0`, correctly receiving no direct light from above.

**Answer**: `L = −d = (0, 1, 0)` and `dot(N, L) = 1`; mistaking propagation direction for `L` yields `−1 → 0` and completely swaps lit and shadowed sides. This is why the direction convention must be stated explicitly.
:::

:::quiz[🧠 Quiz 4-2]
**1. Lambert diffuse brightness is primarily proportional to which quantity?**
- [x] `max(dot(N, L), 0)`, the clamped dot product of the normal and direction towards the light
- [ ] `dot(N, V)`, the normal-view dot product
- [ ] The squared distance between light and surface

> Explanation: Lambert's cosine law concerns the incidence angle — the cosine between the normal and the direction to the light, clamped to zero on the back side; the view direction affects only specular reflection.

**2. What is the main purpose of adding ambient light to a lighting model?**
- [x] Cheaply approximating multiple indirect bounces so shadowed sides are not pure black
- [ ] Producing sharp specular highlights
- [ ] Automatically computing accurate hard shadows

> Explanation: Ambient is an inexpensive approximation of global indirect illumination that keeps detail in shadow; it creates no highlights and cannot compute occlusion shadows.

**3. A light is above an object with rays travelling along `(0, −1, 0)`. What is `dot(N, L)` for a normal `(0, 1, 0)`?**
- [x] 1
- [ ] −1
- [ ] 0

> Explanation: `L` points towards the light, i.e. the reverse of propagation `(0, 1, 0)`, whose dot product with `(0, 1, 0)` is 1.
:::

## 4-3 Blinn-Phong and Specular Reflection

Lambert suits rough surfaces like chalk or cloth; on plastic, lacquer or metal you see a bright patch that slides as the viewer moves — **specular reflection**. Unlike diffuse reflection, specular is **view-dependent**, so we must add the unit vector towards the camera, `V = normalize(eyePos − worldPos)`.

The classic **Phong model** reflects the incoming light `L` about the normal `N` to get `R = reflect(−L, N)`, then sets highlight intensity to `pow(max(dot(R, V), 0), s)`; a larger shininess exponent `s` tightens the highlight towards a polished look. **Blinn-Phong** instead uses the **half vector** `H = normalize(L + V)` and computes `pow(max(dot(N, H), 0), s)`. This substitution has two advantages: it saves `reflect` and one `dot(R, V)`, and when `L` and `V` approach the horizon, `dot(R, V)` can turn negative and make Phong highlights abruptly vanish, whereas `N·H` transitions smoothly. The trade-off is that for the same visual sharpness, Blinn-Phong needs roughly twice the exponent.

Total reflection = ambient + diffuse + specular. In practice check `dot(N, L) > 0` and accumulate the specular term only on light-facing surfaces, avoiding false highlights where `H` happens to align with `N` on the back side. The specular coefficient (`0.25` below) approximates the Fresnel reflectance at normal incidence; a more rigorous physical treatment comes with PBR in 4-4.

| Comparison | Phong | Blinn-Phong |
| --- | --- | --- |
| Core vector | Reflection `R = reflect(−L, N)` | Half vector `H = normalize(L + V)` |
| Highlight formula | `pow(max(R·V, 0), s)` | `pow(max(N·H, 0), s)` |
| Cost | Higher (needs `reflect` and `R·V`) | Lower |
| Grazing-angle behaviour | `R·V` may turn negative, highlight clips abruptly | Smoother transition |
| Shininess conversion | Exponent `s` | Needs about `2s` for equivalent sharpness |

The fragment shader below reuses `VSOut` and `light`, adds `cam.eyePos` for the view vector, and returns ambient immediately when `dot(n, l) <= 0` — a common pattern balancing correctness and performance.

```wgsl
struct CameraUniforms {
  eyePos: vec4f,
};
@group(0) @binding(2) var<uniform> cam: CameraUniforms;

fn blinnPhongSpec(n: vec3f, l: vec3f, v: vec3f, shininess: f32) -> f32 {
  let h = normalize(l + v);
  return pow(max(dot(n, h), 0.0), shininess);
}

@fragment
fn fs_blinn_phong(in: VSOut) -> @location(0) vec4f {
  let n = normalize(in.worldNormal);
  let l = normalize(light.lightDir.xyz);
  let v = normalize(cam.eyePos.xyz - in.worldPos);
  let ambient = light.albedo.rgb * light.ambient.rgb * light.ambient.a;
  if (dot(n, l) <= 0.0) {
    return vec4f(ambient, light.albedo.a);
  }
  let diffuse = light.albedo.rgb * light.lightColor.rgb
              * light.lightColor.a * dot(n, l);
  let spec = light.lightColor.rgb * light.lightColor.a * 0.25
           * blinnPhongSpec(n, l, v, 64.0);
  return vec4f(diffuse + spec + ambient, light.albedo.a);
}
```

Finally, recognise Blinn-Phong for what it is: an **empirical model** — easy to tune and fast, but with no guarantee of energy conservation. At low `shininess` and a high specular coefficient, diffuse plus specular can exceed the incident energy and make the object appear to glow. For consistent behaviour across lights and materials, move on to PBR.

:::tip[💡 Tip]
To vary highlights with smoothness without hand-tuning `shininess` every time, convert from roughness `α`: approximately `s = 2 / α² − 2` for Phong and `s = 4 / α² − 2` for Blinn-Phong. Then the same roughness texture can carry over when you switch to PBR.
:::

:::warning[⚠️ Common mistakes]
Setting `shininess` very high (256 or 512) without antialiasing makes highlights flicker violently as the object moves (**specular aliasing**). Another error is omitting `if (dot(n, l) <= 0.0)` to block back-facing surfaces, producing an illogical bright patch on the shadow side that looks like a material glitch.
:::

:::example[📝 Example 1: Computing the half vector and Blinn-Phong specular term]
**Question**: Normal `N = (0, 1, 0)`, direction towards light `L = (0, 1, 0)`. For view directions (a) `V = (0, 1, 0)` and (b) `V = (0.6, 0.8, 0)`, compute the half vector `H`, `N·H`, and the specular term `pow(N·H, 64)`.

**Steps**:

1. Case (a): `L + V = (0, 2, 0)`, normalised `H = (0, 1, 0)`, `N·H = 1`, so `pow(1, 64) = 1` — maximum highlight.
2. Case (b): `L + V = (0.6, 1.8, 0)`, length `√(0.36 + 3.24) = √3.6 ≈ 1.897`, giving `H ≈ (0.316, 0.949, 0)`.
3. `N·H ≈ 0.949`, so `pow(0.949, 64) ≈ 0.035` — only about 3.5% intensity left.
4. A view angle shift of only ~37° cuts the highlight nearly thirtyfold, showing how tight high `shininess` makes the highlight and how strongly it depends on view direction.

**Answer**: (a) `H = (0, 1, 0)`, `N·H = 1`, specular `= 1`; (b) `H ≈ (0.316, 0.949, 0)`, `N·H ≈ 0.949`, specular `≈ 0.035`. This explains why highlights sweep rapidly across a surface as the camera moves.
:::

:::example[📝 Example 2: Converting roughness to a shininess exponent]
**Question**: A material has microfacet roughness `α = 0.25`. Estimate the shininess exponent with `s = 2 / α² − 2` (Phong) and `s = 4 / α² − 2` (Blinn-Phong), and explain why Blinn-Phong needs the larger exponent.

**Steps**:

1. Compute `α² = 0.25² = 0.0625`.
2. Phong: `s = 2 / 0.0625 − 2 = 32 − 2 = 30`.
3. Blinn-Phong: `s = 4 / 0.0625 − 2 = 64 − 2 = 62`.
4. Reason: the angle between half vector `H` and normal `N` is roughly half the angle between reflection vector `R` and view `V`; applying an exponent to a smaller angle requires doubling it to reach the same falloff rate and highlight width.

**Answer**: Phong `s ≈ 30`, Blinn-Phong `s ≈ 62`, roughly double. This conversion lets you share an intuitive "roughness" parameter between Blinn-Phong and PBR instead of guessing exponents by feel.
:::

:::quiz[🧠 Quiz 4-3]
**1. What is the main improvement of Blinn-Phong over Phong?**
- [x] Replacing the reflection vector with the half vector `H = normalize(L + V)` is cheaper and behaves more smoothly at grazing angles
- [ ] It computes highlights without any normal
- [ ] It automatically generates accurate real-time shadows

> Explanation: Blinn-Phong avoids `reflect` and the sudden drop when `R·V` turns negative at grazing angles, making it the more practical implementation.

**2. Moving which of the following shifts the position of a specular highlight?**
- [x] Camera (view) position
- [ ] Only the light colour
- [ ] Only the model's UV coordinates

> Explanation: Specular reflection depends on the halfway direction of `L` and `V`, so moving the observer slides the highlight; Lambert diffuse is view-independent.

**3. With `N·H = 0.5` fixed, raising `shininess` from 16 to 64 changes the specular intensity how?**
- [x] It becomes weaker, because `0.5^64 < 0.5^16`
- [ ] It becomes stronger — a larger exponent is always brighter
- [ ] It stays exactly the same

> Explanation: For `N·H < 1`, a higher exponent produces a smaller power value and a tighter highlight; only at the `N·H = 1` peak does the value remain 1.
:::

## 4-4 Introducing PBR: Energy Conservation and Material Parameters

**PBR (Physically Based Rendering)** is not one magic formula but a set of principles respecting physical constraints: reflected energy cannot exceed incident energy (**energy conservation**), reflection distribution obeys the **Fresnel effect** (stronger at grazing angles), and a surface is microscopically composed of countless **microfacets** with differing orientations whose spread is governed by roughness. The industry-standard direct-lighting equation is the **Cook-Torrance microfacet model**:

`f_r = kD × albedo / π + (D × G × F) / (4 × (N·V) × (N·L))`

Each term has a clear role: **D (distribution)** describes the statistical orientation of microfacet normals — commonly GGX / Trowbridge-Reitz, wider and more diffused as roughness grows; **G (geometry)** accounts for energy lost to self-occlusion and shadowing among microfacets — commonly Smith; **F (Fresnel)** describes how reflectance varies with incidence angle — in practice Schlick's approximation `F = F0 + (1 − F0)(1 − cosθ)^5`, with normal-incidence reflectance `F0 = mix(0.04, albedo, metallic)`. The denominator `4 (N·V)(N·L)` converts microfacet contributions back to macroscopic solid angle and must never be omitted, or highlights blow out and break energy conservation.

To make diffuse and specular share one energy budget, dielectrics (plastic, wood, skin) use `kD = (1 − F0)(1 − metallic)`: energy reflected by Fresnel cannot also enter diffuse. When `metallic = 1` (pure metal), `kD = 0` and `F0 = albedo`, so all reflection becomes coloured specular — which is why metals have no "white diffuse" yet appear coppery or golden. A dielectric's `F0` is fixed near 0.04 (about 4% normal-incidence reflection), with the rest entering diffuse or being absorbed.

The four core material parameters and their ranges are summarised below. Albedo, metallic and roughness are usually packed into textures: albedo is encoded in sRGB and must be converted to linear after sampling; metallic and roughness are data maps and must stay linear — applying sRGB conversion to them distorts their values.

| Parameter | Range | Physical meaning | Common mistake |
| --- | --- | --- | --- |
| albedo (baseColor) | Linear `[0, 1]` | Diffuse colour for dielectrics; specular colour for metals | Feeding sRGB values directly as linear, making the image too bright |
| metallic | `0` (dielectric) to `1` (metal) | Distinguishes metal from non-metal, determining `F0` and `kD` | Intermediate values for dielectrics, or confusing it with roughness |
| roughness | About `0.045` to `1` | Microfacet spread, controlling highlight width | Setting 0, causing division by zero and flickering highlights |
| ao (ambient occlusion) | `[0, 1]` | Occludes indirect light, normally multiplied only into the ambient term | Multiplying it into direct light and dirtying bright areas |

Below is a direct-lighting implementation of Cook-Torrance. To avoid the singularity at roughness 0, roughness is clamped to at least `0.045`; `nDotV` gets a tiny epsilon to prevent division by zero. Metallic and roughness are constants here so you can focus on how D, G and F combine; later swap them for texture samples.

```wgsl
const PI: f32 = 3.14159265;

fn distributionGGX(nDotH: f32, roughness: f32) -> f32 {
  let a = roughness * roughness;
  let a2 = a * a;
  let d = nDotH * nDotH * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d);
}

fn geometrySmith(nDotV: f32, nDotL: f32, roughness: f32) -> f32 {
  let k = (roughness + 1.0) * (roughness + 1.0) / 8.0;
  let gv = nDotV / (nDotV * (1.0 - k) + k);
  let gl = nDotL / (nDotL * (1.0 - k) + k);
  return gv * gl;
}

fn fresnelSchlick(cosTheta: f32, f0: vec3f) -> vec3f {
  return f0 + (vec3f(1.0) - f0) * pow(1.0 - cosTheta, 5.0);
}

@fragment
fn fs_pbr(in: VSOut) -> @location(0) vec4f {
  let n = normalize(in.worldNormal);
  let l = normalize(light.lightDir.xyz);
  let v = normalize(cam.eyePos.xyz - in.worldPos);
  let h = normalize(l + v);
  let nDotL = max(dot(n, l), 0.0);
  let nDotV = max(dot(n, v), 0.001);
  let nDotH = max(dot(n, h), 0.0);
  let vDotH = max(dot(v, h), 0.0);

  let metallic = 0.0;
  let roughness = max(0.35, 0.045);
  let albedo = light.albedo.rgb;
  let f0 = mix(vec3f(0.04), albedo, metallic);
  let kD = (vec3f(1.0) - f0) * (1.0 - metallic);

  let D = distributionGGX(nDotH, roughness);
  let G = geometrySmith(nDotV, nDotL, roughness);
  let F = fresnelSchlick(vDotH, f0);
  let specular = D * G * F / (4.0 * nDotV * nDotL + 0.0001);
  let diffuse = kD * albedo / PI;
  let radiance = light.lightColor.rgb * light.lightColor.a;
  let direct = (diffuse + specular) * radiance * nDotL;
  let ambient = kD * albedo * light.ambient.rgb * light.ambient.a;
  return vec4f(direct + ambient, 1.0);
}
```

Ambient here is still the simplest constant form; full PBR uses **image-based lighting (IBL)**, where an environment map supplies diffuse irradiance and pre-filtered specular reflections accelerated by a BRDF integration table — a topic for later chapters. Even with direct lighting alone, once you grasp energy conservation and the three material parameters, image quality becomes far more stable than Blinn-Phong, especially when switching between multiple lights of differing intensity without "adding one light and blowing out the scene."

:::tip[💡 Tip]
To debug a PBR material, fix the light and camera and view `metallic = 0` and `1` in turn: a dielectric should show clear diffuse plus a subdued white highlight, while a metal has no diffuse and a tinted sheen across the whole surface. Then sweep `roughness` from 0.1 to 0.9 and watch the highlight broaden from sharp to soft.
:::

:::warning[⚠️ Common mistakes]
Feeding an sRGB albedo texture into Cook-Torrance without linearising it is the number-one cause of "PBR looks wrong": objects become too bright and grey levels lose fidelity. Also avoid sampling metallic/roughness maps as sRGB, and never omit the `4 (N·V)(N·L)` denominator — the former skews numeric parameters, the latter directly violates energy conservation and produces blown-out highlights.
:::

:::example[📝 Example 1: Computing F0 and kD for a dielectric and a metal]
**Question**: (a) Plastic `albedo = (0.8, 0.1, 0.1)`, `metallic = 0`; (b) copper `albedo = (0.95, 0.64, 0.54)`, `metallic = 1`. Compute normal-incidence reflectance `F0` and diffuse coefficient `kD` for each, and explain the difference in appearance.

**Steps**:

1. Apply `F0 = mix(0.04, albedo, metallic)`.
2. (a) `metallic = 0`: `F0 = (0.04, 0.04, 0.04)`; `kD = (1 − F0)(1 − 0) = (0.96, 0.96, 0.96)`.
3. (b) `metallic = 1`: `F0 = (0.95, 0.64, 0.54)`; `kD = (1 − F0)(1 − 1) = (0, 0, 0)`.
4. Interpret: plastic reflects about 4% white light and sends the remaining 96% of its energy budget to diffuse, so it looks red with a white highlight; copper has no diffuse, all energy goes to copper-tinted specular, so both bright and dark areas carry metallic colour.

**Answer**: Plastic `F0 = (0.04, 0.04, 0.04)`, `kD = (0.96, 0.96, 0.96)`; copper `F0 = (0.95, 0.64, 0.54)`, `kD = (0, 0, 0)`. This is the mechanism by which two PBR parameters distinguish plastic from metal.
:::

:::example[📝 Example 2: Verifying energy conservation]
**Question**: Let `N = L = V = H = (0, 1, 0)`, so `nDotV = nDotL = nDotH = vDotH = 1`; dielectric `metallic = 0`, `albedo = (1, 1, 1)`, `roughness = 1`, `F0 = 0.04`. Compute `D`, `G`, `F`, the diffuse term and the specular term, and verify total reflection does not exceed 1.

**Steps**:

1. GGX: `a = 1`, `a² = 1`, `d = 1²·(1 − 1) + 1 = 1`, so `D = 1 / (π · 1) ≈ 0.3183`.
2. Smith: `k = (1 + 1)² / 8 = 0.5`, `gv = 1 / (1·0.5 + 0.5) = 1`, `gl = 1`, so `G = 1`.
3. Schlick: `F = 0.04 + (1 − 0.04)(1 − 1)^5 = 0.04`.
4. `kD = 1 − 0.04 = 0.96`; diffuse `= kD × albedo / π = 0.96 / π ≈ 0.3056`.
5. Specular `= D × G × F / (4 × 1 × 1) = 0.3183 × 1 × 0.04 / 4 ≈ 0.0032`.
6. Total `≈ 0.3056 + 0.0032 = 0.3088 < 1`, complying with energy conservation.

**Answer**: `D ≈ 0.3183`, `G = 1`, `F = 0.04`, diffuse ≈ `0.3056`, specular ≈ `0.0032`, total ≈ `0.309` — below 1. Omitting `π` or the `4 (N·V)(N·L)` denominator clearly inflates the result and breaks conservation.
:::

:::quiz[🧠 Quiz 4-4]
**1. What does "energy conservation" mean concretely in PBR?**
- [x] Total reflected energy cannot exceed incident energy; diffuse and specular share one budget
- [ ] Light intensity must be fixed at 1
- [ ] Each material may use only one texture

> Explanation: Cook-Torrance uses `kD = (1 − F0)(1 − metallic)` and a normalised denominator so diffuse plus specular cannot create energy from nothing.

**2. When `metallic = 1`, what is the diffuse coefficient `kD`?**
- [x] Close to 0, with energy going mainly into coloured specular reflection
- [ ] Equal to albedo
- [ ] Always 1

> Explanation: `kD = (1 − F0)(1 − metallic)` gives 0 at `metallic = 1`; metal reflection is entirely described by the specular term with `F0 = albedo`.

**3. Which textures must remain linear when sampled, without sRGB conversion?**
- [x] metallic and roughness
- [ ] baseColor (albedo)
- [ ] All textures should first be converted to sRGB

> Explanation: Albedo is a colour and needs sRGB→linear conversion; metallic and roughness are numeric data and must stay linear, or thresholds like 0.04 get distorted.
:::

:::try[🧪 Try It]
Take a sufficiently subdivided sphere mesh, fix one directional light and camera, and swap the fragment entry point in turn through `fs_flat`, `fs_smooth`, `fs_lambert`, `fs_blinn_phong` and `fs_pbr`, comparing screenshots. Then in `fs_pbr` sweep `roughness` from 0.1 to 0.9 and toggle `metallic` between 0 and 1, recording how highlight width and diffuse strength change to see what each parameter actually controls.
:::

:::challenge[🔥 Challenge]
Extend a single directional light into "one directional light + two point lights", adding `1 / d²` distance attenuation and a smooth cutoff window for the point lights, and accumulate their direct lighting in `fs_pbr`. Then replace the constant ambient with hemisphere ambient interpolated by whether the normal points up or down. Finally compare Blinn-Phong and PBR side by side on the same sphere: tune them to similar visual brightness and observe differences at grazing angles, highlight shape and under multiple overlapping lights, then write up your conclusions.
:::

:::key[🔑 Key Terms]
**Face normal**: a unit vector from the cross product of a triangle's two edges, shared by the whole face. **Vertex normal**: a weighted average of neighbouring face normals stored at a vertex and interpolated for smooth shading. **Normal matrix**: the inverse transpose of the model matrix's upper-left 3×3, used to transform normals correctly under non-uniform scaling. **Lambert's cosine law**: diffuse reflection proportional to `max(N·L, 0)`. **Ambient light**: a cheap approximation of multiple indirect bounces. **Half vector**: `H = normalize(L + V)`, the core of Blinn-Phong. **Shininess**: exponent controlling highlight concentration. **PBR**: physically based rendering principles obeying energy conservation and Fresnel effects. **Microfacet model**: theory describing microscopic rough surfaces by statistical distributions. **GGX / Smith / Schlick**: the D, G and F terms of Cook-Torrance respectively. **F0**: normal-incidence reflectance, about 0.04 for dielectrics and equal to albedo for metals. **albedo / metallic / roughness**: the three core PBR material parameters.
:::

:::exam[🏆 Exam: Chapter 4]
**1. What is the fundamental difference between flat and smooth shading?**
- [x] Flat shading shares one face normal per triangle, while smooth shading interpolates vertex normals
- [ ] Flat shading cannot use a fragment shader
- [ ] Smooth shading requires no vertex data

> Explanation: Both compute lighting in the fragment shader; the difference is whether normals are one per face or one per vertex and interpolated, the latter making adjacent faces continuous.

**2. Under non-uniform scaling, which matrix correctly transforms normals?**
- [x] The inverse transpose of the model matrix's upper-left 3×3
- [ ] The model matrix itself
- [ ] The determinant of the model matrix

> Explanation: Normals are cotangent vectors and require the inverse transpose to remain perpendicular to the deformed surface.

**3. Why must interpolated normals be renormalised in the fragment shader?**
- [x] Interpolation shortens unit vectors; without renormalising, brightness is underestimated
- [ ] WGSL forbids calling `normalize` in the vertex shader
- [ ] Hardware interpolation supports integers only

> Explanation: A linear combination of unit vectors normally has length below 1; restoring unit length in the fragment stage gives correct shading.

**4. What is the core expression of Lambert diffuse reflection?**
- [x] `albedo × lightColor × max(dot(N, L), 0)`
- [ ] `pow(dot(N, H), 64)`
- [ ] `albedo × ambientColor × strength`

> Explanation: Lambert clamps the dot product of the normal and direction to light at zero; `pow(dot(N, H), s)` is the Blinn-Phong specular term and ambient has no `L`.

**5. What role does ambient light play in a lighting model?**
- [x] Approximating indirect light so shadowed sides are not dead black
- [ ] Producing the sharpest highlights
- [ ] Replacing normal interpolation

> Explanation: Ambient lays a base colour under every surface to approximate multi-bounce indirect lighting; too much of it flattens contrast.

**6. How is the Blinn-Phong half vector `H` defined?**
- [x] `normalize(L + V)`
- [ ] `reflect(−L, N)`
- [ ] `normalize(N + L)`

> Explanation: `H` is the midpoint direction between light and view, and `dot(N, H)` replaces Phong's `dot(R, V)`.

**7. Which lighting component moves as the camera moves?**
- [x] Specular highlight
- [ ] Lambert diffuse
- [ ] Constant ambient

> Explanation: Specular depends on `V`, so the highlight slides with the observer; diffuse and constant ambient are view-independent.

**8. What is the purpose of `kD = (1 − F0)(1 − metallic)` in PBR?**
- [x] Letting diffuse and specular share one energy budget, maintaining energy conservation
- [ ] Making highlights sharper
- [ ] Converting sRGB to linear

> Explanation: Energy lost to Fresnel reflection or taken by metal cannot also enter diffuse, so this formula subtracts it to keep total reflection within incident energy.

**9. For a metal with `metallic = 1`, which statement is correct?**
- [x] `F0 = albedo` and `kD = 0`, giving coloured specular reflection with no diffuse
- [ ] `F0 = 0.04` and `kD = albedo`
- [ ] It reflects no light at all

> Explanation: Metals have no diffuse reflection; all energy goes into the specular term with `F0 = albedo`, so copper looks coppery and gold looks golden.

**10. What do the D, G and F terms in the Cook-Torrance equation represent?**
- [x] Microfacet normal distribution, geometric occlusion/shadowing, Fresnel reflectance
- [ ] Ambient, diffuse, distance attenuation
- [ ] Normal interpolation, winding order, back-face culling

> Explanation: D is commonly GGX, G Smith and F Schlick's approximation; together they define the specular BRDF, normalised by `4(N·V)(N·L)`.
:::
