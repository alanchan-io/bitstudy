---
title: '光滑著色与光照模型'
order: 4
level: 3
minutes: 20
summary: '从顶点法线与插值出发，建立 Lambert 漫反射与环境光、Blinn-Phong 镜面反射，进而理解 PBR 的能量守恒、GGX／Smith／Schlick 与金属度、粗糙度等材质参数，并能以 WGSL 写出可切换的光照着色器。'
---

:::note[📌 本章重点]
同一个球体，为什么有时候看起来像一颗低面数的或多面体，有时候却圆润光滑？关键在于**法线从哪里来、怎么插值**，以及**片元如何把法线换成颜色**。这一章会带你从平面著色一路走到光滑著色，依序实作 Lambert 漫反射、环境光、Blinn-Phong 镜面反射，最后建立以能量守恒为核心的 PBR 基础，让你能在 WGSL 中依材质需求挑选合适的光照模型。
:::

## 4-1 法线与插值：从平面到光滑

光照计算的第一个输入不是光，而是**表面朝向**。我们用单位向量 **法线（normal）** 描述表面在某一点面向何方；光向量与法线的夹角决定了这一点能接受到多少光。因此，法线的精度直接决定了物体看起来是「有棱有角」还是「圆滑连续」。

最直觉的做法是**平面著色（flat shading）**：对每个三角形，取两条边的叉积算出唯一的面法线

`N_face = normalize(cross(p1 − p0, p2 − p0))`

并把同一个法线送给该三角形的每一个片元。优点是便宜、边界清楚，适合低多面体风格；缺点是只要两个相邻三角面稍有角度，亮度就会突然跳变，球体因此浮现一格一格的切面。叉积的顺序也与**绕序（winding order）** 有关：在 `frontFace: 'ccw'` 的设定下，逆时针排列的顶点会得到朝外的法线；一旦绕序反了，法线就会翻向物体内部，整片表面看起来发黑或被背面剔除。

**光滑著色（smooth shading）** 改为替每个顶点存放一条**顶点法线**，通常由共享该顶点的所有相邻面法线平均而来（实务上会以面积或角度加权，避免小三角形主导结果）。这些法线作为顶点输出，经由栅格化硬体在三角形内部做**透视正确插值（perspective-correct interpolation）**，到了片元着色器时每个像素都有介于周围顶点之间的法线。WGSL 中只要把法线标成 `@location(1)` 之类的插值变数，这件事便自动完成；若希望某些资料「不插值、整面共用」，才需要加上 `@interpolate(flat)`，例如材质编号或面 ID。

这里有两个常踩的陷阱。第一，**插值会缩短向量长度**：两条单位法线的中点线性组合长度小于 1，直接拿去点积会让亮度偏低，所以片元着色器务必再 `normalize` 一次。第二，**法线不能直接用模型矩阵变换**：当模型带有非均匀缩放时，切线被拉长的方向与法线的变形方式不同，正确做法是使用模型矩阵左上 3×3 的**反转置矩阵（inverse transpose）**，也就是正规矩阵（normal matrix）；只有均匀缩放或纯旋转平移时，才可以直接套用 `mat3x3f(model)`。

| 比较项目 | 平面著色（flat） | Gouraud 著色 | Phong 光滑著色 |
| --- | --- | --- | --- |
| 法线来源 | 每个三角面一条面法线 | 顶点法线，插值后在顶点算亮度 | 顶点法线，插值后在片元算亮度 |
| 光照计算位置 | 片元（或用 `flat` 传面法线） | 顶点着色器 | 片元着色器 |
| 视觉特征 | 明显切面、硬边 | 平滑但高光易呈多边形 | 平滑且高光准确 |
| 成本与适用 | 最低，低面数风格 | 较低，已较少使用 | 较高，现代光照的基础 |

下面的 WGSL 示范把世界空间位置与正规矩阵变换后的法线从顶点着色器传给片元着色器，并并列展示 `fs_flat`（以萤幕空间导数求面法线）与 `fs_smooth`（用插值法线）两种输出，方便直接对照差异。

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

`n * 0.5 + 0.5` 是把范围 `[−1, 1]` 的法线分支映射到 `[0, 1]` 的视觉除错技巧：朝向 `+X` 的面偏红、朝向 `+Y` 的面偏绿、朝向 `+Z` 的面偏蓝。若你看到球体表面出现彩色条纹或某一侧突然偏色，通常就是法线没有正规化、绕序不一致，或正规矩阵算错了。

:::tip[💡 小技巧]
除错法线时，先直接输出 `normalize(in.worldNormal) * 0.5 + 0.5` 当成 RGB 颜色，暂时关掉所有光照。这样能一眼看出法线是否平滑、有没有反转或接缝，比对著阴影猜原因快得多。
:::

:::warning[⚠️ 常见错误]
把顶点法线乘上 `model` 矩阵就当成世界法线，是非均匀缩放时最隐蔽的错误：物体看起来仍会受光，但高光位置与明暗交界线会微微歪掉。另一个常见失误是在片元着色器忘了重新 `normalize`，造成三角形中心比顶点暗，球面上出现不明所以的暗带。
:::

:::example[📝 例题 1：计算三角形面法线并判断受光]
**题目**：三角形顶点为 `p0 = (0, 0, 0)`、`p1 = (1, 0, 0)`、`p2 = (0, 1, 0)`，指向光源的单位向量 `L = (0, 0, 1)`。请求出面法线，并判断这个面是否朝向光源；若把 `p1` 与 `p2` 对调，结果会如何变化？

**步骤**：

1. 求两条边向量：`e1 = p1 − p0 = (1, 0, 0)`，`e2 = p2 − p0 = (0, 1, 0)`。
2. 取叉积：`cross(e1, e2) = (0·0 − 0·1, 0·0 − 1·0, 1·1 − 0·0) = (0, 0, 1)`，长度已是 1，故 `N = (0, 0, 1)`。
3. 与光向量点积：`dot(N, L) = 0·0 + 0·0 + 1·1 = 1 > 0`，表示正面朝向光源，会正常受光。
4. 对调 `p1`、`p2` 后，`e1 = (0, 1, 0)`、`e2 = (1, 0, 0)`，叉积变为 `N' = (0, 0, −1)`，此时 `dot(N', L) = −1`，面转而背向光源，在单面剔除或 `max(dot, 0)` 下会变暗或消失。

**解答**：原本面法线为 `(0, 0, 1)`，`dot(N, L) = 1`，完全面向光源；对调顶点顺序会让法线反向成 `(0, 0, −1)`，`dot = −1`。这说明绕序不只是渲染状态设定，更直接决定法线方向，建模时必须保持一致。
:::

:::example[📝 例题 2：顶点法线平均与插值后的正规化]
**题目**：某顶点被三个三角面共享，三条面法线分别为 `n1 = (0, 0, 1)`、`n2 = (1, 0, 0)`、`n3 = (0, 1, 0)`。请求出平均后的顶点法线。又若三角形两端顶点法线为 `a = (1, 0, 0)`、`b = (0, 1, 0)`，中点插值向量长度为多少？为什么需要重新正规化？

**步骤**：

1. 将三条面法线相加：`s = (1, 1, 1)`。
2. 求长度：`|s| = √(1 + 1 + 1) = √3 ≈ 1.732`，故顶点法线 `N = s / √3 ≈ (0.577, 0.577, 0.577)`。
3. 中点的线性插值为 `(a + b) / 2 = (0.5, 0.5, 0)`，其长度 `√(0.25 + 0.25) ≈ 0.707`，小于 1。
4. 若直接以此向量做 `dot(n, L)`，即使光线正中，亮度也只有约 0.707，边缘处甚至趋近 0；重新 `normalize` 后得到 `(0.707, 0.707, 0)`，恢复单位长度，亮度才正确。

**解答**：平均顶点法线约为 `(0.577, 0.577, 0.577)`；中点插值向量长度约 `0.707`，必须在片元着色器再 normalize 一次，才能维持法线的单位长度假设，避免在平滑表面上产生不自然的暗带。
:::

:::quiz[🧠 小测 4-1]
**1. 为什么要在片元着色器重新正规化插值后的法线？**
- [x] 线性插值会缩短向量长度，破坏单位长度假设
- [ ] 顶点着色器不支援 normalize 函式
- [ ] GPU 硬体无法对法线做透视正确插值

> 解析：两条单位向量插值后的中间值长度通常小于 1，直接点积会低估亮度，因此片元端必须再次 normalize。

**2. 模型带有非均匀缩放时，应如何把对象空间法线转到世界空间？**
- [x] 乘上模型矩阵左上 3×3 的反转置矩阵（正规矩阵）
- [ ] 直接乘上完整的模型矩阵即可
- [ ] 只需把法线各分量除以缩放比例的平方，与旋转无关

> 解析：法线是余切向量，非均匀缩放下要用 inverse transpose 才能维持与表面垂直；纯旋转或均匀缩放时才刚好等价于直接变换。

**3. 想让相邻三角面保留清楚的硬边（例如立方体），哪个做法最合适？**
- [x] 不共用面法线，或让面法线以 `@interpolate(flat)` 传递
- [ ] 把所有相邻面的顶点法线全部平均
- [ ] 把光的强度调高

> 解析：共用并平均顶点法线会抹平转角，得到光滑外观；要保留硬边就必须让每个面保有自己的法线，或不让法线被插值。
:::

## 4-2 Lambert 与环境光

有了可靠的法线，就能计算最基础的**漫反射（diffuse reflection）**。Lambert 余弦定律指出：粗糙表面向各方向均匀散射光，某点接收到的辐照度与「光线入射方向和法线夹角的余弦」成正比。把指向光源的单位向量记为 `L`、单位法线记为 `N`，则有效受光量为 `max(dot(N, L), 0)`：光线垂直照射（`dot = 1`）最亮， grazing 掠射（`dot → 0`）变暗，从背面穿过（`dot < 0`）则完全不贡献光。截断到 0 的 `max` 至关重要，少了它，背光面会出现负亮度或错误亮点。

在着色器里，我们把材质的**反照率（albedo）** `ρ`、光源颜色 `lightColor` 与强度 `I` 相乘：

`L_diffuse = albedo × lightColor × I × max(dot(N, L), 0)`

严格物理推导会多一个 `1 / π`，实务上常把这个常数吸收进光源强度，让参数比较直观。注意 albedo 代表的是「入射光中被反射的比例」，应介于 0 与 1 之间；纯黑物体 albedo 为 0，吸收所有光，镜面也为 0（在这个模型中）。

单靠 Lambert 项有个明显问题：背对光源的一面 `dot(N, L) = 0`，会变成完全纯黑，与真实场景不符。现实里光会经由墙壁、地板多次反弹，从各方向补充间接光。最简单的近似是加上**环境光（ambient light）**：

`L_ambient = albedo × ambientColor × ambientStrength`

它不依赖法线与光源方向，等于替所有表面垫一层底色。更讲究一点可以用**半球环境光**，依法线朝上或朝下在天空色与地面色之间插值，让朝上的面略亮、朝下的面略暗，立体感会比常数环境光好许多。但要节制：环境光调得太亮，会把明暗对比洗平，整张画看起来像蒙了一层灰。

| 光照分量 | 数学式核心 | 是否依赖视角 | 是否产生高光 | 主要角色 |
| --- | --- | --- | --- | --- |
| 环境光 ambient | `albedo × ambientColor × strength` | 否（半球版依赖法线） | 否 | 垫底间接光，避免死黑 |
| 漫反射 diffuse | `albedo × lightColor × max(N·L, 0)` | 否 | 否 | 塑造物体基本体积与明暗 |
| 镜面反射 specular | 见 4-3 | 是 | 是 | 表现表面光泽与材质质感 |

延续 4-1 的 `VSOut` 与 `Uniforms`，以下片元着色器把 Lambert 与环境光相加。把 `lightDir` 定义为**从表面指向光源**的单位向量，是整个章节的共通约定，能避免「光前进方向」与「指向光源方向」混淆。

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

最后别忘了色彩空间：光照计算应在**线性空间（linear space）** 进行，albedo 贴图若以 sRGB 储存，必须先转为线性值再代入公式，最后输出时再转回显示空间；这件事在 4-4 与第 5 章还会一再出现。

:::tip[💡 小技巧]
把 `lightDir` 统一命名并注解成「指向光源的方向」，且在上传 CPU 端资料时就先正规化。如此一来，着色器中的 `dot(n, l)` 永远有明确意义，也不必在每个片元重复确认符号。
:::

:::warning[⚠️ 常见错误]
最常发生的错误有两个：一是把「光前进的方向」直接当成 `L` 传入，等于少了一个负号，让所有受光面与背光面颠倒；二是用 `abs(dot(n, l))` 代替 `max(dot(n, l), 0.0)`，让背光面也亮起来，物体失去明暗分界。环境光也不是用来「补到全亮」的，过强会摧毁 Lambert 带来的体积感。
:::

:::example[📝 例题 1：计算 Lambert 与环境光的最终颜色]
**题目**：法线 `N = (0, 1, 0)`，指向光源的单位向量 `L = (0, 0.866, 0.5)`，材质 `albedo = (0.8, 0.2, 0.2)`，光源白色且强度 `1.0`，环境光白色且强度 `0.1`。请计算最终 RGB（线性空间，暂不考虑 `1 / π`）。

**步骤**：

1. 计算余弦项：`dot(N, L) = 0×0 + 1×0.866 + 0×0.5 = 0.866`，大于 0，故 `Lambert = 0.866`。
2. 漫反射：`albedo × 1 × 1 × 0.866 = (0.8, 0.2, 0.2) × 0.866 ≈ (0.693, 0.173, 0.173)`。
3. 环境光：`albedo × (1, 1, 1) × 0.1 = (0.08, 0.02, 0.02)`。
4. 相加：`(0.693 + 0.08, 0.173 + 0.02, 0.173 + 0.02) ≈ (0.773, 0.193, 0.193)`。

**解答**：最终线性 RGB 约为 `(0.773, 0.193, 0.193)`，是一个受光充足、略带环境光的红色。可以观察到环境光大约占总亮度的 10%，保留了清楚的明暗对比。
:::

:::example[📝 例题 2：光向量方向与背面截断]
**题目**：一盏光源位于物体正上方，光线沿传播方向 `d = (0, −1, 0)` 向下照射。若表面法线为 `N = (0, 1, 0)`，请问：`L` 应如何取得？`dot(N, L)` 为何？若误把 `d` 当成 `L`，结果又会是多少？

**步骤**：

1. `L` 的定义是「从表面指向光源」，与光的传播方向相反，故 `L = −d = (0, 1, 0)`。
2. `dot(N, L) = (0, 1, 0) · (0, 1, 0) = 1`，`max(1, 0) = 1`，此面完全受光。
3. 若误用 `L = d = (0, −1, 0)`，则 `dot(N, L) = −1`，经 `max` 截断为 0，表面只剩环境光，看起来像在阴影里。
4. 对朝下的面 `N = (0, −1, 0)` 而言，正确的 `L = (0, 1, 0)` 会得到 `dot = −1 → 0`，确实不该被上方的光直射，符号一致。

**解答**：`L = −d = (0, 1, 0)`，`dot(N, L) = 1`；若把传播方向误当 `L`，会得到 `−1 → 0`，使受光面与背光面完全对调。这正是「方向约定」必须写清楚的原因。
:::

:::quiz[🧠 小测 4-2]
**1. Lambert 漫反射的亮度主要正比于哪一个量？**
- [x] `max(dot(N, L), 0)`，即法线与指向光源向量的点积截断值
- [ ] `dot(N, V)`，法线与视线的点积
- [ ] 光源与表面距离的平方

> 解析：Lambert 余弦定律描述的是入射角Effect，与法线和指向光源方向的夹角余弦成正比，且背光时需截断为 0；视角只影响镜面反射。

**2. 在光照模型中加入环境光的主要目的是什么？**
- [x] 粗略模拟多次间接光，避免背光面变成纯黑
- [ ] 产生锐利的镜面高光
- [ ] 自动计算精确的硬阴影

> 解析：环境光是对全局间接照明的廉价近似，让背光面保留细节；它不会产生高光，也无法计算遮挡阴影。

**3. 光源在上方、光线沿 `(0, −1, 0)` 前进，法线 `(0, 1, 0)` 的 `dot(N, L)` 是多少？**
- [x] 1
- [ ] −1
- [ ] 0

> 解析：`L` 指向光源，等于传播方向的反向 `(0, 1, 0)`，与法线 `(0, 1, 0)` 点积为 1。
:::

## 4-3 Blinn-Phong 与镜面反射

Lambert 只适合描述粉笔、布料这类粗糙表面；碰到塑胶、漆面或金属，你会看到一块随视角移动的亮斑，那就是**镜面反射（specular reflection）**。与漫反射不同，镜面反射是**视角相关**的：观察者位置一变，亮斑也会跟著滑动，因此计算时必须额外引入指向摄影机的单位向量 `V = normalize(eyePos − worldPos)`。

经典 **Phong 模型** 把入射光 `L` 对法线 `N` 反射，得到反射向量 `R = reflect(−L, N)`，再以 `pow(max(dot(R, V), 0), s)` 决定高光强度；指数 `s`（shininess，光泽度）越大，高光越集中、越像抛光表面。**Blinn-Phong** 则改用工**半向量（half vector）** `H = normalize(L + V)`，计算 `pow(max(dot(N, H), 0), s)`。这个替换有两个好处：一是省去 `reflect` 与一次 `dot(R, V)`，在片元着色器里更便宜；二是当 `L` 与 `V` 接近地平线时，`dot(R, V)` 可能变成负值而让 Phong 高光突然消失，Blinn-Phong 的 `N·H` 则平滑许多。代价是同样的视觉锐利度下，Blinn-Phong 需要的指数大约是 Phong 的两倍。

完整组合如下：总反射 = 环境光 + 漫反射 + 镜面反射。实务上会先检查 `dot(N, L) > 0`，只在面向光源时才累加镜面项，避免背光面因为 `H` 仍碰巧对齐 `N` 而出现假高光。镜面项的强度系数（下例的 `0.25`）用来近似菲涅耳效应在正入射时的反射比例；更严谨的物理版本会留到 4-4 的 PBR 讨论。

| 比较项目 | Phong | Blinn-Phong |
| --- | --- | --- |
| 核心向量 | 反射向量 `R = reflect(−L, N)` | 半向量 `H = normalize(L + V)` |
| 高光公式 | `pow(max(R·V, 0), s)` | `pow(max(N·H, 0), s)` |
| 计算量 | 较高（需 reflect 与 R·V） | 较低 |
| 掠射角表现 | `R·V` 可能转负，高光易突断 | 过渡较平滑 |
| 光泽度换算 | 指数 `s` | 约需 `2s` 才等价锐利 |

以下片元着色器沿用前面的 `VSOut`、`light`，并加入 `cam.eyePos` 取得视线向量。它把 `dot(n, l) <= 0` 的背光情况直接提前回传环境光，是兼顾正确性与性能的常见写法。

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

最后要认清 Blinn-Phong 的定位：它是**经验模型（empirical model）**，参数好调、速度快，但仍不保证能量守恒——当 `shininess` 很低且镜面系数偏高时，漫反射加镜面反射可能超过入射能量，让物体看起来「发光」。需要跨光源、跨材质一致的表现时，就该进入下一节的 PBR。

:::tip[💡 小技巧]
想让高光随平滑度变化，又不想每次手调 `shininess`，可以用粗糙度 `α` 换算：Phong 约取 `s = 2 / α² − 2`，Blinn-Phong 约取 `s = 4 / α² − 2`。这样日后切换到 PBR 时，同一份粗糙度贴图就能沿用。
:::

:::warning[⚠️ 常见错误]
把 `shininess` 设得过高（例如 256 或 512）却没有抗锯齿，高光会在物体移动时剧烈闪烁（specular aliasing）；另一个错误是忘了用 `if (dot(n, l) <= 0.0)` 挡掉背光面，结果在背光侧出现一块不合逻辑的亮斑，看起来像材质穿帮。
:::

:::example[📝 例题 1：计算半向量与 Blinn-Phong 镜面项]
**题目**：法线 `N = (0, 1, 0)`，指向光源 `L = (0, 1, 0)`。分别就视角 (a) `V = (0, 1, 0)` 与 (b) `V = (0.6, 0.8, 0)`，计算半向量 `H`、`N·H`，以及 `shininess = 64` 时的镜面项 `pow(N·H, 64)`。

**步骤**：

1. 情况 (a)：`L + V = (0, 2, 0)`，正规化得 `H = (0, 1, 0)`，`N·H = 1`，故 `pow(1, 64) = 1`，高光最强。
2. 情况 (b)：`L + V = (0.6, 1.8, 0)`，长度 `√(0.36 + 3.24) = √3.6 ≈ 1.897`，得 `H ≈ (0.316, 0.949, 0)`。
3. `N·H ≈ 0.949`，故 `pow(0.949, 64) ≈ 0.035`，只剩约 3.5% 的强度。
4. 比较两者：视角只偏离约 37°，高光就衰减近 30 倍，说明高 `shininess` 会让亮斑非常集中，且高度依赖视角。

**解答**：(a) `H = (0, 1, 0)`、`N·H = 1`、镜面项 `= 1`；(b) `H ≈ (0.316, 0.949, 0)`、`N·H ≈ 0.949`、镜面项 `≈ 0.035`。这解释了为什么移动摄影机时高光会迅速滑过表面。
:::

:::example[📝 例题 2：由粗糙度换算光泽度指数]
**题目**：某材质的微表面粗糙度 `α = 0.25`。请分别以 `s = 2 / α² − 2`（Phong）与 `s = 4 / α² − 2`（Blinn-Phong）估算光泽度指数，并说明为何 Blinn-Phong 需要较大的指数。

**步骤**：

1. 先算 `α² = 0.25² = 0.0625`。
2. Phong：`s = 2 / 0.0625 − 2 = 32 − 2 = 30`。
3. Blinn-Phong：`s = 4 / 0.0625 − 2 = 64 − 2 = 62`。
4. 原因：半向量 `H` 与法线 `N` 的夹角大约只有反射向量 `R` 与视线 `V` 夹角的一半，指数作用在较小的角度上，必须加倍才能 reaching 相同的衰减速度与高光宽度。

**解答**：Phong 约 `s = 30`，Blinn-Phong 约 `s = 62`，约为两倍。这个换算能让你在 Blinn-Phong 与 PBR 之间共用直观的「粗糙度」参数，而不必凭感觉硬调指数。
:::

:::quiz[🧠 小测 4-3]
**1. Blinn-Phong 相较于 Phong 的主要改良是什么？**
- [x] 以半向量 `H = normalize(L + V)` 取代反射向量，计算更省且掠射角表现较平滑
- [ ] 完全不需要法线也能算高光
- [ ] 能自动产生精确的即时阴影

> 解析：Blinn-Phong 省去 `reflect` 运算，并避免 `R·V` 在掠射角转负造成的高光突断，是实作上更受欢迎的选择。

**2. 镜面高光的位置会随下列哪一项改变而移动？**
- [x] 摄影机（视角）位置
- [ ] 只随光源颜色改变
- [ ] 只随模型的 UV 座标改变

> 解析：镜面反射取决于 `L` 与 `V` 的对称方向，故观察者移动时亮斑会跟著滑动；Lambert 漫反射则与视角无关。

**3. 当 `N·H = 0.5` 固定，把 `shininess` 从 16 提高到 64，镜面强度会如何变化？**
- [x] 变弱，因为 `0.5^64 < 0.5^16`
- [ ] 变强，指数越大一定越亮
- [ ] 完全不变

> 解析：当 `N·H < 1` 时，提高指数会让幂次结果更小、高光更集中；只有 `N·H = 1` 的峰值处才维持 1。
:::

## 4-4 PBR 入门：能量守恒与材质参数

**PBR（Physically Based Rendering，基于物理的渲染）** 不是某一条神奇的公式，而是一组遵守物理约束的原则：表面反射出去的能量不能超过入射能量（**能量守恒**）、反射分布服从**菲涅耳效应**（掠射角反射更强）、微观上表面由无数朝向各异的**微表面（microfacet）** 组成，粗糙度决定了这些微表面的分散程度。业界最常见的直接光照公式是 **Cook-Torrance 微表面模型**：

`f_r = kD × albedo / π + (D × G × F) / (4 × (N·V) × (N·L))`

三项各有明确职责：**D（distribution）** 描述微表面法线的统计分布，常用 GGX／Trowbridge-Reitz，粗糙度越大，分布越宽、高光越散；**G（geometry）** 描述微表面彼此遮挡与阴影造成的能量损失，常用 Smith 函式；**F（Fresnel）** 描述反射率随入射角变化，实务上以 Schlick 近似 `F = F0 + (1 − F0)(1 − cosθ)^5`，其中正入射反射率 `F0 = mix(0.04, albedo, metallic)`。分母的 `4 (N·V)(N·L)` 是把微表面贡献换算回巨观立体角所必需的归一化项，千万不能省略，否则高光会爆亮并破坏能量守恒。

为了让漫反射与镜面反射共享同一份能量预算，介电体（塑胶、木材、皮肤等）的漫反射系数取 `kD = (1 − F0)(1 − metallic)`：被菲涅耳反射掉的能量就不能再进漫反射。当 `metallic = 1`（纯金属）时，`kD = 0` 且 `F0 = albedo`，所有反射都变成带颜色的镜面反射，这正是金属没有「白色漫反射」、却会呈现铜色或金色的原因。反过来，介电体的 `F0` 固定在约 0.04（约 4% 正入射反射），其余能量进入漫反射或被吸收。

四个核心材质参数的意义与范围整理如下。其中 albedo 与 metallic、roughness 通常打包成贴图：albedo 贴图以 sRGB 编码，取样后要转线性；metallic 与 roughness 是资料贴图，必须维持线性、不可做 sRGB 转换，否则数值会被扭曲。

| 参数 | 取值范围 | 物理意义 | 常见错误 |
| --- | --- | --- | --- |
| albedo（baseColor） | 线性 `[0, 1]` | 介电体的扩散反射色；金属的镜面反射色 | 把 sRGB 值直接当线性代入，画面过亮 |
| metallic | `0`（介电）～ `1`（金属） | 区分金属与非金属，决定 `F0` 与 `kD` | 给介电体设中间值，或与 roughness 混用 |
| roughness | 约 `0.045`～ `1` | 微表面分散程度，控制高光宽度 | 设为 0 造成除零与闪烁高光 |
| ao（ambient occlusion） | `[0, 1]` | 遮蔽间接光，通常只乘环境项 | 误乘到直接光照，让亮部变脏 |

下面是 Cook-Torrance 的直接光照实作。为了避免 roughness 为 0 时的奇异点，实务上会把 roughness clamp 到至少 `0.045`；`nDotV` 也加一个极小值避免分母为零。这个范例把 metallic 与 roughness 先写成常数，方便你专心看懂 D、G、F 如何组合，日后再改为从贴图取样即可。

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

这里的环境光仍是最简化的常数形式；完整的 PBR 会用**基于图像的照明（IBL）** 以环境贴图提供漫反射辐照度与镜面反射预滤结果，并以 BRDF 积分表加速，这将在后续章节延伸。但即使只做直接光照，只要掌握能量守恒与三个材质参数，画面质感就已经会比 Blinn-Phong 稳定得多，尤其在不同强度的多盏光源之间切换时不会「一加灯就过曝」。

:::tip[💡 小技巧]
除错 PBR 材质时，先固定光源与视角，把 `metallic` 设 0 与 1 各看一次：介电体应有明显漫反射与低调白色高光，金属则应完全没有漫反射、整面呈带色光泽。接著再扫 `roughness` 从 0.1 到 0.9，确认高光由锐利逐渐扩散。
:::

:::warning[⚠️ 常见错误]
把 sRGB 的 albedo 贴图未经线性化就代入 Cook-Torrance，是最常让 PBR「看起来不对」的元凶：物体会偏亮且灰阶层次失真。其次是把 metallic／roughness 贴图当成 sRGB 取样，或省略 `4 (N·V)(N·L)` 分母，前者会让参数数值偏移，后者会直接违反能量守恒、产生过曝亮点。
:::

:::example[📝 例题 1：计算介电体与金属的 F0 与 kD]
**题目**：(a) 塑胶 `albedo = (0.8, 0.1, 0.1)`、`metallic = 0`；(b) 铜 `albedo = (0.95, 0.64, 0.54)`、`metallic = 1`。请分别求出正入射反射率 `F0` 与漫反射系数 `kD`，并解释两者外观差异。

**步骤**：

1. 套用 `F0 = mix(0.04, albedo, metallic)`。
2. (a) `metallic = 0`：`F0 = (0.04, 0.04, 0.04)`；`kD = (1 − F0)(1 − 0) = (0.96, 0.96, 0.96)`。
3. (b) `metallic = 1`：`F0 = (0.95, 0.64, 0.54)`；`kD = (1 − F0)(1 − 1) = (0, 0, 0)`。
4. 解读：塑胶反射约 4% 的白光，其余 96% 能量预算 entrada 漫反射，因此呈现红色且高光偏白；铜没有漫反射，全部能量都走带铜色的镜面反射，因此亮部与暗部都带金属色泽。

**解答**：塑胶 `F0 = (0.04, 0.04, 0.04)`、`kD = (0.96, 0.96, 0.96)`；铜 `F0 = (0.95, 0.64, 0.54)`、`kD = (0, 0, 0)`。这正是 PBR 用两个参数就能区分塑胶与金属的关键机制。
:::

:::example[📝 例题 2：验证能量守恒]
**题目**：设 `N = L = V = H = (0, 1, 0)`，故 `nDotV = nDotL = nDotH = vDotH = 1`；介电体 `metallic = 0`、`albedo = (1, 1, 1)`、`roughness = 1`、`F0 = 0.04`。请计算 `D`、`G`、`F`、漫反射项与镜面项，并验证总反射不超过 1。

**步骤**：

1. GGX：`a = 1`、`a² = 1`，`d = 1²·(1 − 1) + 1 = 1`，故 `D = 1 / (π · 1) ≈ 0.3183`。
2. Smith：`k = (1 + 1)² / 8 = 0.5`，`gv = 1 / (1·0.5 + 0.5) = 1`、`gl = 1`，故 `G = 1`。
3. Schlick：`F = 0.04 + (1 − 0.04)(1 − 1)^5 = 0.04`。
4. `kD = 1 − 0.04 = 0.96`，漫反射 `= kD × albedo / π = 0.96 / π ≈ 0.3056`。
5. 镜面 `= D × G × F / (4 × 1 × 1) = 0.3183 × 1 × 0.04 / 4 ≈ 0.0032`。
6. 总反射 `≈ 0.3056 + 0.0032 = 0.3088 < 1`，符合能量守恒。

**解答**：`D ≈ 0.3183`、`G = 1`、`F = 0.04`，漫反射约 `0.3056`、镜面约 `0.0032`，合计约 `0.309`，小于 1。若漏掉 `π` 或 `4 (N·V)(N·L)` 分母，数值会明显放大，破坏守恒。
:::

:::quiz[🧠 小测 4-4]
**1. PBR 中「能量守恒」的具体意义是什么？**
- [x] 表面反射的总能量不超过入射能量，漫反射与镜面反射共享同一份预算
- [ ] 光源强度必须固定为 1
- [ ] 每个材质只能使用一张贴图

> 解析：Cook-Torrance 透过 `kD = (1 − F0)(1 − metallic)` 与归一化分母，确保漫反射加镜面反射不会凭空创造能量。

**2. 当 `metallic = 1` 时，材质的漫反射系数 `kD` 为何？**
- [x] 接近 0，能量主要进入带色的镜面反射
- [ ] 等于 albedo
- [ ] 恒为 1

> 解析：`kD = (1 − F0)(1 − metallic)`，代入 `metallic = 1` 得 0；金属的反射完全由 `F0 = albedo` 的镜面项决定。

**3. 下列哪组贴图在取样时应保持线性、不可套用 sRGB 转换？**
- [x] metallic 与 roughness
- [ ] baseColor（albedo）
- [ ] 所有贴图都应先转成 sRGB

> 解析：albedo 是颜色，需由 sRGB 转线性；metallic 与 roughness 是数值资料，必须维持线性，否则 0.04 等门槛值会被扭曲。
:::

:::try[🧪 试试看]
准备一颗细分足够的球体网格，固定同一盏方向光与摄影机，依序把片元入口换成 `fs_flat`、`fs_smooth`、`fs_lambert`、`fs_blinn_phong`、`fs_pbr`，逐张截图比较。接著在 `fs_pbr` 中把 `roughness` 由 0.1 调到 0.9、把 `metallic` 在 0 与 1 之间切换，记录高光宽度与漫反射强度的变化，感受每个参数实际控制了什么。
:::

:::challenge[🔥 挑战题]
把单一方向光扩充为「一盏方向光＋两盏点光源」，点光源需加入 `1 / d²` 距离衰减与平滑截断视窗，并在 `fs_pbr` 中逐一累加直接光照；再把常数环境光换成依法线朝上／朝下插值的半球环境光。完成后，在同一颗球上并排比较 Blinn-Phong 与 PBR：调整到视觉亮度相近时，观察两者在掠射角、高光形状与多光源叠加下的差异，并写下你的结论。
:::

:::key[🔑 名词卡]
**面法线（face normal）**：由三角面两边叉积求得、整面共用的单位向量。**顶点法线（vertex normal）**：相邻面法线加权平均后存于顶点，插值后得到光滑外观。**正规矩阵（normal matrix）**：模型矩阵左上 3×3 的反转置，用于非均匀缩放下正确变换法线。**Lambert 余弦定律**：漫反射正比于 `max(N·L, 0)`。**环境光（ambient）**：对多次间接光的廉价近似。**半向量（half vector）**：`H = normalize(L + V)`，Blinn-Phong 的核心。**光泽度（shininess）**：控制高光集中程度的指数。**PBR**：遵守能量守恒与菲涅耳等效应的物理渲染原则。**微表面模型（microfacet）**：以统计分布描述微观粗糙表面的理论。**GGX／Smith／Schlick**：分别对应 Cook-Torrance 的 D、G、F 三项。**F0**：正入射反射率，介电体约 0.04，金属等于 albedo。**albedo／metallic／roughness**：PBR 三大材质参数。
:::

:::exam[🏆 大测：第 4 章]
**1. 平面著色与光滑著色最根本的差别是什么？**
- [x] 平面著色每个三角面共用一条面法线，光滑著色则插值顶点法线
- [ ] 平面著色不能使用片元着色器
- [ ] 光滑著色不需要顶点资料

> 解析：两者都可在片元着色器算光照，差别在法线是「每面一条」还是「每顶点一条并插值」，后者让相邻面亮度连续。

**2. 模型进行非均匀缩放时，变换法线的正确矩阵是？**
- [x] 模型矩阵左上 3×3 的反转置矩阵
- [ ] 直接使用模型矩阵本身
- [ ] 模型矩阵的行列式

> 解析：法线属于余切向量，需以 inverse transpose 变换才能保持与变形后表面垂直。

**3. 为什么插值后的法线要在片元着色器重新 normalize？**
- [x] 插值会使单位向量变短，不重新正规化会低估亮度
- [ ] WGSL 禁止在顶点着色器呼叫 normalize
- [ ] 硬体插值只支援整数

> 解析：线性组合单位向量后长度通常小于 1，必须在片元端恢复单位长度，明暗才正确。

**4. Lambert 漫反射使用的核心表达式为何？**
- [x] `albedo × lightColor × max(dot(N, L), 0)`
- [ ] 以上皆非，应使用 `pow(dot(N, H), 64)`
- [ ] `albedo × ambientColor × strength`

> 解析：Lambert 取法线与指向光源向量的点积并截断至 0；`pow(dot(N, H), s)` 是 Blinn-Phong 镜面项，环境光则不含 `L`。

**5. 环境光在光照模型中扮演的角色是？**
- [x] 近似间接光，避免背光面完全死黑
- [ ] 产生最锐利的高光
- [ ] 取代法线插值

> 解析：环境光替所有表面垫一层底色，模拟多次反弹的间接光；过强会洗平对比。

**6. Blinn-Phong 使用的半向量 `H` 定义为何？**
- [x] `normalize(L + V)`
- [ ] `reflect(−L, N)`
- [ ] `normalize(N + L)`

> 解析：`H` 是光向量与视线向量的中间方向，`dot(N, H)` 用来替代 Phong 的 `dot(R, V)`。

**7. 下列哪一种光照分量会随摄影机移动而改变位置？**
- [x] 镜面高光（specular）
- [ ] Lambert 漫反射
- [ ] 常数环境光

> 解析：镜面反射依赖 `V`，视角一变亮斑就跟著移动；漫反射与常数环境光都与视角无关。

**8. PBR 中 `kD = (1 − F0)(1 − metallic)` 的目的为何？**
- [x] 让漫反射与镜面反射共享能量预算，维持能量守恒
- [ ] 让高光更锐利
- [ ] 把 sRGB 转成线性

> 解析：被菲涅耳反射或金属占去的能量不能再进漫反射，因此以该式扣减，避免总反射超过入射能量。

**9. 对 `metallic = 1` 的金属而言，下列叙述何者正确？**
- [x] `F0 = albedo` 且 `kD = 0`，反射呈带色镜面、无漫反射
- [ ] `F0 = 0.04` 且 `kD = albedo`
- [ ] 完全不反射任何光

> 解析：金属没有扩散反射，所有能量进入以 albedo 为 `F0` 的镜面项，因此铜呈铜色、金呈金色。

**10. Cook-Torrance 公式中的 D、G、F 三项分别对应什么？**
- [x] 微表面法线分布、几何遮蔽／阴影、菲涅耳反射率
- [ ] 环境光、漫反射、距离衰减
- [ ] 法线插值、绕序、背面剔除

> 解析：D 常用 GGX，G 常用 Smith，F 常用 Schlick 近似；三者共同决定镜面 BRDF，再除以 `4(N·V)(N·L)` 归一化。
:::
