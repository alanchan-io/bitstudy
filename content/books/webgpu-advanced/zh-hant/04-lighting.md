---
title: '光滑著色與光照模型'
order: 4
level: 3
minutes: 20
summary: '從頂點法線與插值出發，建立 Lambert 漫反射與環境光、Blinn-Phong 鏡面反射，進而理解 PBR 的能量守恆、GGX／Smith／Schlick 與金屬度、粗糙度等材質參數，並能以 WGSL 寫出可切換的光照著色器。'
---

:::note[📌 本章重點]
同一個球體，為什麼有時候看起來像一顆低面數的或多面體，有時候卻圓潤光滑？關鍵在於**法線從哪裡來、怎麼插值**，以及**片元如何把法線換成顏色**。這一章會帶你從平面著色一路走到光滑著色，依序實作 Lambert 漫反射、環境光、Blinn-Phong 鏡面反射，最後建立以能量守恆為核心的 PBR 基礎，讓你能在 WGSL 中依材質需求挑選合適的光照模型。
:::

## 4-1 法線與插值：從平面到光滑

光照計算的第一個輸入不是光，而是**表面朝向**。我們用單位向量 **法線（normal）** 描述表面在某一點面向何方；光向量與法線的夾角決定了这一點能接受到多少光。因此，法線的精度直接決定了物體看起來是「有稜有角」還是「圓滑連續」。

最直覺的做法是**平面著色（flat shading）**：對每個三角形，取兩條邊的叉積算出唯一的面法線

`N_face = normalize(cross(p1 − p0, p2 − p0))`

並把同一個法線送給該三角形的每一個片元。優點是便宜、邊界清楚，適合低多面體風格；缺點是只要兩個相鄰三角面稍有角度，亮度就會突然跳變，球體因此浮現一格一格的切面。叉積的順序也與**繞序（winding order）** 有關：在 `frontFace: 'ccw'` 的設定下，逆時針排列的頂點會得到朝外的法線；一旦繞序反了，法線就會翻向物體內部，整片表面看起來發黑或被背面剔除。

**光滑著色（smooth shading）** 改為替每個頂點存放一條**頂點法線**，通常由共享該頂點的所有相鄰面法線平均而來（實務上會以面積或角度加權，避免小三角形主導結果）。這些法線作為頂點輸出，經由柵格化硬體在三角形內部做**透視正確插值（perspective-correct interpolation）**，到了片元著色器時每個像素都有介於周圍頂點之間的法線。WGSL 中只要把法線標成 `@location(1)` 之類的插值變數，這件事便自動完成；若希望某些資料「不插值、整面共用」，才需要加上 `@interpolate(flat)`，例如材質編號或面 ID。

這裡有兩個常踩的陷阱。第一，**插值會縮短向量長度**：兩條單位法線的中點線性組合長度小於 1，直接拿去點積會讓亮度偏低，所以片元著色器务必再 `normalize` 一次。第二，**法線不能直接用模型矩陣變換**：當模型帶有非均勻縮放時，切線被拉長的方向與法線的變形方式不同，正確做法是使用模型矩陣左上 3×3 的**反轉置矩陣（inverse transpose）**，也就是正規矩陣（normal matrix）；只有均勻縮放或純旋轉平移時，才可以直接套用 `mat3x3f(model)`。

| 比較項目 | 平面著色（flat） | Gouraud 著色 | Phong 光滑著色 |
| --- | --- | --- | --- |
| 法線來源 | 每個三角面一條面法線 | 頂點法線，插值後在頂點算亮度 | 頂點法線，插值後在片元算亮度 |
| 光照計算位置 | 片元（或用 `flat` 傳面法線） | 頂點著色器 | 片元著色器 |
| 視覺特徵 | 明顯切面、硬邊 | 平滑但高光易呈多邊形 | 平滑且高光準確 |
| 成本與適用 | 最低，低面數風格 | 較低，已較少使用 | 較高，現代光照的基礎 |

下面的 WGSL 示範把世界空間位置與正規矩陣變換後的法線從頂點著色器傳給片元著色器，並並列展示 `fs_flat`（以螢幕空間導數求面法線）與 `fs_smooth`（用插值法線）兩種輸出，方便直接對照差異。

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

`n * 0.5 + 0.5` 是把範圍 `[−1, 1]` 的法線分支映射到 `[0, 1]` 的視覺除錯技巧：朝向 `+X` 的面偏紅、朝向 `+Y` 的面偏綠、朝向 `+Z` 的面偏藍。若你看到球體表面出現彩色條紋或某一側突然偏色，通常就是法線沒有正規化、繞序不一致，或正規矩陣算錯了。

:::tip[💡 小技巧]
除錯法線時，先直接輸出 `normalize(in.worldNormal) * 0.5 + 0.5` 當成 RGB 顏色，暫時關掉所有光照。這樣能一眼看出法線是否平滑、有沒有反轉或接縫，比對著陰影猜原因快得多。
:::

:::warning[⚠️ 常見錯誤]
把頂點法線乘上 `model` 矩陣就當成世界法線，是非均勻縮放時最隱蔽的錯誤：物體看起來仍會受光，但高光位置與明暗交界線會微微歪掉。另一個常見失誤是在片元著色器忘了重新 `normalize`，造成三角形中心比頂點暗，球面上出現不明所以的暗帶。
:::

:::example[📝 例題 1：計算三角形面法線並判斷受光]
**題目**：三角形頂點為 `p0 = (0, 0, 0)`、`p1 = (1, 0, 0)`、`p2 = (0, 1, 0)`，指向光源的單位向量 `L = (0, 0, 1)`。請求出面法線，並判斷這個面是否朝向光源；若把 `p1` 與 `p2` 對調，結果會如何變化？

**步驟**：

1. 求兩條邊向量：`e1 = p1 − p0 = (1, 0, 0)`，`e2 = p2 − p0 = (0, 1, 0)`。
2. 取叉積：`cross(e1, e2) = (0·0 − 0·1, 0·0 − 1·0, 1·1 − 0·0) = (0, 0, 1)`，長度已是 1，故 `N = (0, 0, 1)`。
3. 與光向量點積：`dot(N, L) = 0·0 + 0·0 + 1·1 = 1 > 0`，表示正面朝向光源，會正常受光。
4. 對調 `p1`、`p2` 後，`e1 = (0, 1, 0)`、`e2 = (1, 0, 0)`，叉積變為 `N' = (0, 0, −1)`，此时 `dot(N', L) = −1`，面轉而背向光源，在單面剔除或 `max(dot, 0)` 下會變暗或消失。

**解答**：原本面法線為 `(0, 0, 1)`，`dot(N, L) = 1`，完全面向光源；對調頂點順序會讓法線反向成 `(0, 0, −1)`，`dot = −1`。這說明繞序不只是渲染狀態設定，更直接決定法線方向，建模時必須保持一致。
:::

:::example[📝 例題 2：頂點法線平均與插值後的正規化]
**題目**：某頂點被三個三角面共享，三條面法線分別為 `n1 = (0, 0, 1)`、`n2 = (1, 0, 0)`、`n3 = (0, 1, 0)`。請求出平均後的頂點法線。又若三角形兩端頂點法線為 `a = (1, 0, 0)`、`b = (0, 1, 0)`，中點插值向量長度為多少？為什麼需要重新正規化？

**步驟**：

1. 將三條面法線相加：`s = (1, 1, 1)`。
2. 求長度：`|s| = √(1 + 1 + 1) = √3 ≈ 1.732`，故頂點法線 `N = s / √3 ≈ (0.577, 0.577, 0.577)`。
3. 中點的線性插值為 `(a + b) / 2 = (0.5, 0.5, 0)`，其長度 `√(0.25 + 0.25) ≈ 0.707`，小於 1。
4. 若直接以此向量做 `dot(n, L)`，即使光線正中，亮度也只有約 0.707，邊緣處甚至趋近 0；重新 `normalize` 後得到 `(0.707, 0.707, 0)`，恢復單位長度，亮度才正確。

**解答**：平均頂點法線約為 `(0.577, 0.577, 0.577)`；中點插值向量長度約 `0.707`，必須在片元著色器再 normalize 一次，才能維持法線的單位長度假設，避免在平滑表面上產生不自然的暗帶。
:::

:::quiz[🧠 小測 4-1]
**1. 為什麼要在片元著色器重新正規化插值後的法線？**
- [x] 線性插值會縮短向量長度，破壞單位長度假設
- [ ] 頂點著色器不支援 normalize 函式
- [ ] GPU 硬體無法對法線做透視正確插值

> 解析：兩條單位向量插值後的中間值長度通常小於 1，直接點積會低估亮度，因此片元端必須再次 normalize。

**2. 模型帶有非均勻縮放時，應如何把物件空間法線轉到世界空間？**
- [x] 乘上模型矩陣左上 3×3 的反轉置矩陣（正規矩陣）
- [ ] 直接乘上完整的模型矩陣即可
- [ ] 只需把法線各分量除以縮放比例的平方，與旋轉無關

> 解析：法線是餘切向量，非均勻縮放下要用 inverse transpose 才能維持與表面垂直；純旋轉或均勻縮放時才剛好等價於直接變換。

**3. 想讓相鄰三角面保留清楚的硬邊（例如立方體），哪個做法最合適？**
- [x] 不共用面法線，或讓面法線以 `@interpolate(flat)` 傳遞
- [ ] 把所有相鄰面的頂點法線全部平均
- [ ] 把光的強度調高

> 解析：共用並平均頂點法線會抹平轉角，得到光滑外觀；要保留硬邊就必須讓每個面保有自己的法線，或不讓法線被插值。
:::

## 4-2 Lambert 與環境光

有了可靠的法線，就能計算最基礎的**漫反射（diffuse reflection）**。Lambert 餘弦定律指出：粗糙表面向各方向均勻散射光，某點接收到的辐照度與「光線入射方向和法線夾角的餘弦」成正比。把指向光源的單位向量記為 `L`、單位法線記為 `N`，則有效受光量為 `max(dot(N, L), 0)`：光線垂直照射（`dot = 1`）最亮， grazing 掠射（`dot → 0`）變暗，從背面穿過（`dot < 0`）則完全不貢獻光。截斷到 0 的 `max` 至關重要，少了它，背光面會出現負亮度或錯誤亮點。

在著色器裡，我們把材質的**反照率（albedo）** `ρ`、光源顏色 `lightColor` 與強度 `I` 相乘：

`L_diffuse = albedo × lightColor × I × max(dot(N, L), 0)`

嚴格物理推導會多一個 `1 / π`，實務上常把這個常數吸收進光源強度，讓參數比較直觀。注意 albedo 代表的是「入射光中被反射的比例」，應介於 0 與 1 之間；純黑物體 albedo 為 0，吸收所有光，鏡面也為 0（在這個模型中）。

單靠 Lambert 項有個明顯問題：背對光源的一面 `dot(N, L) = 0`，會变成完全純黑，與真實場景不符。現實裡光會經由牆壁、地板多次反弹，從各方向補充間接光。最簡單的近似是加上**環境光（ambient light）**：

`L_ambient = albedo × ambientColor × ambientStrength`

它不依賴法線與光源方向，等於替所有表面墊一層底色。更講究一點可以用**半球環境光**，依法線朝上或朝下在天空色與地面色之間插值，讓朝上的面略亮、朝下的面略暗，立體感會比常數環境光好许多。但要節制：環境光調得太亮，會把明暗對比洗平，整張畫看起來像蒙了一層灰。

| 光照分量 | 數學式核心 | 是否依賴視角 | 是否產生高光 | 主要角色 |
| --- | --- | --- | --- | --- |
| 環境光 ambient | `albedo × ambientColor × strength` | 否（半球版依賴法線） | 否 | 墊底間接光，避免死黑 |
| 漫反射 diffuse | `albedo × lightColor × max(N·L, 0)` | 否 | 否 | 塑造物體基本體積與明暗 |
| 鏡面反射 specular | 見 4-3 | 是 | 是 | 表現表面光澤與材質質感 |

延續 4-1 的 `VSOut` 與 `Uniforms`，以下片元著色器把 Lambert 與環境光相加。把 `lightDir` 定義為**從表面指向光源**的單位向量，是整個章節的共通約定，能避免「光前進方向」與「指向光源方向」混淆。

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

最後別忘了色彩空間：光照計算應在**線性空間（linear space）** 進行，albedo 貼圖若以 sRGB 儲存，必須先轉為線性值再代入公式，最後輸出時再轉回顯示空間；這件事在 4-4 與第 5 章還會一再出現。

:::tip[💡 小技巧]
把 `lightDir` 統一命名並註解成「指向光源的方向」，且在上傳 CPU 端資料時就先正規化。如此一來，著色器中的 `dot(n, l)` 永遠有明確意義，也不必在每個片元重複確認符號。
:::

:::warning[⚠️ 常見錯誤]
最常發生的錯誤有兩個：一是把「光前進的方向」直接當成 `L` 傳入，等於少了一個負號，讓所有受光面與背光面顛倒；二是用 `abs(dot(n, l))` 代替 `max(dot(n, l), 0.0)`，讓背光面也亮起來，物體失去明暗分界。環境光也不是用來「補到全亮」的，過強會摧毀 Lambert 帶來的體積感。
:::

:::example[📝 例題 1：計算 Lambert 與環境光的最终顏色]
**題目**：法線 `N = (0, 1, 0)`，指向光源的單位向量 `L = (0, 0.866, 0.5)`，材質 `albedo = (0.8, 0.2, 0.2)`，光源白色且強度 `1.0`，環境光白色且強度 `0.1`。請計算最終 RGB（線性空間，暫不考慮 `1 / π`）。

**步驟**：

1. 計算餘弦項：`dot(N, L) = 0×0 + 1×0.866 + 0×0.5 = 0.866`，大於 0，故 `Lambert = 0.866`。
2. 漫反射：`albedo × 1 × 1 × 0.866 = (0.8, 0.2, 0.2) × 0.866 ≈ (0.693, 0.173, 0.173)`。
3. 環境光：`albedo × (1, 1, 1) × 0.1 = (0.08, 0.02, 0.02)`。
4. 相加：`(0.693 + 0.08, 0.173 + 0.02, 0.173 + 0.02) ≈ (0.773, 0.193, 0.193)`。

**解答**：最終線性 RGB 約為 `(0.773, 0.193, 0.193)`，是一個受光充足、略帶環境光的紅色。可以觀察到環境光大約佔總亮度的 10%，保留了清楚的明暗對比。
:::

:::example[📝 例題 2：光向量方向與背面截斷]
**題目**：一盞光源位於物體正上方，光線沿傳播方向 `d = (0, −1, 0)` 向下照射。若表面法線為 `N = (0, 1, 0)`，請問：`L` 應如何取得？`dot(N, L)` 為何？若誤把 `d` 當成 `L`，結果又會是多少？

**步驟**：

1. `L` 的定義是「從表面指向光源」，與光的傳播方向相反，故 `L = −d = (0, 1, 0)`。
2. `dot(N, L) = (0, 1, 0) · (0, 1, 0) = 1`，`max(1, 0) = 1`，此面完全受光。
3. 若誤用 `L = d = (0, −1, 0)`，則 `dot(N, L) = −1`，經 `max` 截斷為 0，表面只剩環境光，看起來像在陰影裡。
4. 對朝下的面 `N = (0, −1, 0)` 而言，正確的 `L = (0, 1, 0)` 會得到 `dot = −1 → 0`，確實不該被上方的光直射，符號一致。

**解答**：`L = −d = (0, 1, 0)`，`dot(N, L) = 1`；若把傳播方向誤當 `L`，會得到 `−1 → 0`，使受光面與背光面完全對調。這正是「方向約定」必須寫清楚的原因。
:::

:::quiz[🧠 小測 4-2]
**1. Lambert 漫反射的亮度主要正比於哪一個量？**
- [x] `max(dot(N, L), 0)`，即法線與指向光源向量的點積截斷值
- [ ] `dot(N, V)`，法線與視線的點積
- [ ] 光源與表面距離的平方

> 解析：Lambert 餘弦定律描述的是入射角Effect，與法線和指向光源方向的夾角餘弦成正比，且背光時需截斷為 0；視角只影響鏡面反射。

**2. 在光照模型中加入環境光的主要目的是什麼？**
- [x] 粗略模擬多次間接光，避免背光面變成純黑
- [ ] 產生銳利的鏡面高光
- [ ] 自動計算精確的硬陰影

> 解析：環境光是對全局間接照明的廉價近似，讓背光面保留細節；它不會產生高光，也無法計算遮擋陰影。

**3. 光源在上方、光線沿 `(0, −1, 0)` 前進，法線 `(0, 1, 0)` 的 `dot(N, L)` 是多少？**
- [x] 1
- [ ] −1
- [ ] 0

> 解析：`L` 指向光源，等於傳播方向的反向 `(0, 1, 0)`，與法線 `(0, 1, 0)` 點積為 1。
:::

## 4-3 Blinn-Phong 與鏡面反射

Lambert 只適合描述粉筆、布料這類粗糙表面；碰到塑膠、漆面或金屬，你會看到一塊隨視角移動的亮斑，那就是**鏡面反射（specular reflection）**。與漫反射不同，鏡面反射是**視角相關**的：觀察者位置一變，亮斑也會跟著滑動，因此計算時必須额外引入指向攝影機的單位向量 `V = normalize(eyePos − worldPos)`。

經典 **Phong 模型** 把入射光 `L` 對法線 `N` 反射，得到反射向量 `R = reflect(−L, N)`，再以 `pow(max(dot(R, V), 0), s)` 決定高光強度；指數 `s`（shininess，光澤度）越大，高光越集中、越像抛光表面。**Blinn-Phong** 則改用工**半向量（half vector）** `H = normalize(L + V)`，計算 `pow(max(dot(N, H), 0), s)`。這個替換有兩個好處：一是省去 `reflect` 與一次 `dot(R, V)`，在片元著色器裡更便宜；二是當 `L` 與 `V` 接近地平線時，`dot(R, V)` 可能變成負值而讓 Phong 高光突然消失，Blinn-Phong 的 `N·H` 則平滑許多。代價是同样的視覺銳利度下，Blinn-Phong 需要的指數大約是 Phong 的兩倍。

完整組合如下：總反射 = 環境光 + 漫反射 + 鏡面反射。实务上會先檢查 `dot(N, L) > 0`，只在面向光源時才累加鏡面項，避免背光面因為 `H` 仍碰巧對齊 `N` 而出現假高光。鏡面項的強度係數（下例的 `0.25`）用來近似菲涅耳效应在正入射時的反射比例；更嚴謹的物理版本會留到 4-4 的 PBR 討論。

| 比較項目 | Phong | Blinn-Phong |
| --- | --- | --- |
| 核心向量 | 反射向量 `R = reflect(−L, N)` | 半向量 `H = normalize(L + V)` |
| 高光公式 | `pow(max(R·V, 0), s)` | `pow(max(N·H, 0), s)` |
| 計算量 | 較高（需 reflect 與 R·V） | 較低 |
| 掠射角表現 | `R·V` 可能轉負，高光易突斷 | 過渡較平滑 |
| 光澤度換算 | 指數 `s` | 約需 `2s` 才等價銳利 |

以下片元著色器沿用前面的 `VSOut`、`light`，並加入 `cam.eyePos` 取得視線向量。它把 `dot(n, l) <= 0` 的背光情況直接提前回傳環境光，是兼顧正確性與效能的常見寫法。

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

最後要認清 Blinn-Phong 的定位：它是**經驗模型（empirical model）**，參數好調、速度快，但仍不保證能量守恆——當 `shininess` 很低且鏡面係數偏高時，漫反射加鏡面反射可能超過入射能量，讓物體看起來「發光」。需要跨光源、跨材質一致的表現時，就該進入下一節的 PBR。

:::tip[💡 小技巧]
想讓高光随平滑度變化，又不想每次手調 `shininess`，可以用粗糙度 `α` 換算：Phong 約取 `s = 2 / α² − 2`，Blinn-Phong 約取 `s = 4 / α² − 2`。這樣日後切換到 PBR 時，同一份粗糙度貼圖就能沿用。
:::

:::warning[⚠️ 常見錯誤]
把 `shininess` 設得過高（例如 256 或 512）卻沒有抗鋸齒，高光會在物體移動時劇烈閃爍（specular aliasing）；另一個錯誤是忘了用 `if (dot(n, l) <= 0.0)` 擋掉背光面，結果在背光側出現一塊不合邏輯的亮斑，看起來像材質穿幫。
:::

:::example[📝 例題 1：計算半向量與 Blinn-Phong 鏡面項]
**題目**：法線 `N = (0, 1, 0)`，指向光源 `L = (0, 1, 0)`。分別就視角 (a) `V = (0, 1, 0)` 與 (b) `V = (0.6, 0.8, 0)`，計算半向量 `H`、`N·H`，以及 `shininess = 64` 時的鏡面項 `pow(N·H, 64)`。

**步驟**：

1. 情況 (a)：`L + V = (0, 2, 0)`，正規化得 `H = (0, 1, 0)`，`N·H = 1`，故 `pow(1, 64) = 1`，高光最強。
2. 情況 (b)：`L + V = (0.6, 1.8, 0)`，長度 `√(0.36 + 3.24) = √3.6 ≈ 1.897`，得 `H ≈ (0.316, 0.949, 0)`。
3. `N·H ≈ 0.949`，故 `pow(0.949, 64) ≈ 0.035`，只剩約 3.5% 的強度。
4. 比較兩者：視角只偏離約 37°，高光就衰減近 30 倍，說明高 `shininess` 會讓亮斑非常集中，且高度依賴視角。

**解答**：(a) `H = (0, 1, 0)`、`N·H = 1`、鏡面項 `= 1`；(b) `H ≈ (0.316, 0.949, 0)`、`N·H ≈ 0.949`、鏡面項 `≈ 0.035`。這解釋了為什麼移動攝影機時高光會迅速滑過表面。
:::

:::example[📝 例題 2：由粗糙度換算光澤度指數]
**題目**：某材質的微表面粗糙度 `α = 0.25`。請分別以 `s = 2 / α² − 2`（Phong）與 `s = 4 / α² − 2`（Blinn-Phong）估算光澤度指數，並說明為何 Blinn-Phong 需要較大的指數。

**步驟**：

1. 先算 `α² = 0.25² = 0.0625`。
2. Phong：`s = 2 / 0.0625 − 2 = 32 − 2 = 30`。
3. Blinn-Phong：`s = 4 / 0.0625 − 2 = 64 − 2 = 62`。
4. 原因：半向量 `H` 與法線 `N` 的夾角大約只有反射向量 `R` 與視線 `V` 夾角的一半，指數作用在較小的角度上，必須加倍才能 reaching 相同的衰減速度與高光寬度。

**解答**：Phong 約 `s = 30`，Blinn-Phong 約 `s = 62`，約為兩倍。這個換算能讓你在 Blinn-Phong 與 PBR 之間共用直觀的「粗糙度」參數，而不必凭感覺硬調指數。
:::

:::quiz[🧠 小測 4-3]
**1. Blinn-Phong 相較於 Phong 的主要改良是什麼？**
- [x] 以半向量 `H = normalize(L + V)` 取代反射向量，計算更省且掠射角表現較平滑
- [ ] 完全不需要法線也能算高光
- [ ] 能自動產生精確的即時陰影

> 解析：Blinn-Phong 省去 `reflect` 運算，並避免 `R·V` 在掠射角轉負造成的高光突斷，是實作上更受歡迎的選擇。

**2. 鏡面高光的位置會隨下列哪一項改變而移動？**
- [x] 攝影機（視角）位置
- [ ] 只隨光源顏色改變
- [ ] 只隨模型的 UV 座標改變

> 解析：鏡面反射取決於 `L` 與 `V` 的對稱方向，故觀察者移動時亮斑會跟著滑動；Lambert 漫反射則與視角無關。

**3. 當 `N·H = 0.5` 固定，把 `shininess` 從 16 提高到 64，鏡面強度會如何變化？**
- [x] 變弱，因為 `0.5^64 < 0.5^16`
- [ ] 變強，指數越大一定越亮
- [ ] 完全不變

> 解析：當 `N·H < 1` 時，提高指數會讓冪次結果更小、高光更集中；只有 `N·H = 1` 的峰值處才維持 1。
:::

## 4-4 PBR 入門：能量守恆與材質參數

**PBR（Physically Based Rendering，基於物理的渲染）** 不是某一條神奇的公式，而是一組遵守物理約束的原則：表面反射出去的能量不能超過入射能量（**能量守恆**）、反射分布服從**菲涅耳效应**（掠射角反射更強）、微觀上表面由無數朝向各異的**微表面（microfacet）** 組成，粗糙度決定了這些微表面的分散程度。業界最常見的直接光照公式是 **Cook-Torrance 微表面模型**：

`f_r = kD × albedo / π + (D × G × F) / (4 × (N·V) × (N·L))`

三項各有明確職責：**D（distribution）** 描述微表面法線的統計分布，常用 GGX／Trowbridge-Reitz，粗糙度越大，分布越寬、高光越散；**G（geometry）** 描述微表面彼此遮擋與陰影造成的能量损失，常用 Smith 函式；**F（Fresnel）** 描述反射率隨入射角變化，實務上以 Schlick 近似 `F = F0 + (1 − F0)(1 − cosθ)^5`，其中正入射反射率 `F0 = mix(0.04, albedo, metallic)`。分母的 `4 (N·V)(N·L)` 是把微表面貢獻換算回巨觀立體角所必需的歸一化項，千萬不能省略，否則高光會爆亮並破壞能量守恆。

為了讓漫反射與鏡面反射共享同一份能量預算，介電體（塑膠、木材、皮膚等）的漫反射係數取 `kD = (1 − F0)(1 − metallic)`：被菲涅耳反射掉的能量就不能再進漫反射。當 `metallic = 1`（純金屬）時，`kD = 0` 且 `F0 = albedo`，所有反射都變成帶顏色的鏡面反射，這正是金屬沒有「白色漫反射」、卻會呈現銅色或金色的原因。反過來，介電體的 `F0` 固定在約 0.04（約 4% 正入射反射），其餘能量進入漫反射或被吸收。

四個核心材質參數的意義與範圍整理如下。其中 albedo 與 metallic、roughness 通常打包成貼圖：albedo 貼圖以 sRGB 編碼，取樣後要轉線性；metallic 與 roughness 是資料貼圖，必須維持線性、不可做 sRGB 轉換，否則數值會被扭曲。

| 參數 | 取值範圍 | 物理意義 | 常見錯誤 |
| --- | --- | --- | --- |
| albedo（baseColor） | 線性 `[0, 1]` | 介電體的擴散反射色；金屬的鏡面反射色 | 把 sRGB 值直接當線性代入，畫面過亮 |
| metallic | `0`（介電）～ `1`（金屬） | 區分金屬與非金屬，決定 `F0` 與 `kD` | 給介電體設中间值，或與 roughness 混用 |
| roughness | 約 `0.045`～ `1` | 微表面分散程度，控制高光寬度 | 設為 0 造成除零與閃爍高光 |
| ao（ambient occlusion） | `[0, 1]` | 遮蔽間接光，通常只乘環境項 | 誤乘到直接光照，讓亮部變髒 |

下面是 Cook-Torrance 的直接光照實作。为了避免 roughness 為 0 時的奇異點，實務上會把 roughness clamp 到至少 `0.045`；`nDotV` 也加一個極小值避免分母為零。這個範例把 metallic 與 roughness 先寫成常數，方便你專心看懂 D、G、F 如何組合，日後再改為從貼圖取樣即可。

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

這裡的環境光仍是最簡化的常數形式；完整的 PBR 會用**基于图像的照明（IBL）** 以環境貼圖提供漫反射辐照度與鏡面反射預濾結果，並以 BRDF 積分表加速，這将在後續章節延伸。但即使只做直接光照，只要掌握能量守恆與三個材質參數，畫面質感就已經會比 Blinn-Phong 穩定得多，尤其在不同強度的多盞光源之间切换時不會「一加燈就過曝」。

:::tip[💡 小技巧]
除錯 PBR 材質時，先固定光源與視角，把 `metallic` 設 0 與 1 各看一次：介電體應有明顯漫反射與低調白色高光，金屬則應完全沒有漫反射、整面呈帶色光澤。接著再掃 `roughness` 從 0.1 到 0.9，確認高光由銳利逐渐擴散。
:::

:::warning[⚠️ 常見錯誤]
把 sRGB 的 albedo 貼圖未經線性化就代入 Cook-Torrance，是最常讓 PBR「看起來不對」的元兇：物體會偏亮且灰階層次失真。其次是把 metallic／roughness 貼圖當成 sRGB 取樣，或省略 `4 (N·V)(N·L)` 分母，前者會讓參數數值偏移，後者會直接違反能量守恆、產生過曝亮點。
:::

:::example[📝 例題 1：計算介電體與金屬的 F0 與 kD]
**題目**：(a) 塑膠 `albedo = (0.8, 0.1, 0.1)`、`metallic = 0`；(b) 銅 `albedo = (0.95, 0.64, 0.54)`、`metallic = 1`。請分別求出正入射反射率 `F0` 與漫反射係數 `kD`，並解釋兩者外觀差異。

**步驟**：

1. 套用 `F0 = mix(0.04, albedo, metallic)`。
2. (a) `metallic = 0`：`F0 = (0.04, 0.04, 0.04)`；`kD = (1 − F0)(1 − 0) = (0.96, 0.96, 0.96)`。
3. (b) `metallic = 1`：`F0 = (0.95, 0.64, 0.54)`；`kD = (1 − F0)(1 − 1) = (0, 0, 0)`。
4. 解讀：塑膠反射約 4% 的白光，其餘 96% 能量預算 entrada 漫反射，因此呈現紅色且高光偏白；銅沒有漫反射，全部能量都走帶銅色的鏡面反射，因此亮部與暗部都帶金屬色澤。

**解答**：塑膠 `F0 = (0.04, 0.04, 0.04)`、`kD = (0.96, 0.96, 0.96)`；銅 `F0 = (0.95, 0.64, 0.54)`、`kD = (0, 0, 0)`。這正是 PBR 用兩個參數就能區分塑膠與金屬的關鍵機制。
:::

:::example[📝 例題 2：驗證能量守恆]
**題目**：設 `N = L = V = H = (0, 1, 0)`，故 `nDotV = nDotL = nDotH = vDotH = 1`；介電體 `metallic = 0`、`albedo = (1, 1, 1)`、`roughness = 1`、`F0 = 0.04`。請計算 `D`、`G`、`F`、漫反射項與鏡面項，並驗證總反射不超過 1。

**步驟**：

1. GGX：`a = 1`、`a² = 1`，`d = 1²·(1 − 1) + 1 = 1`，故 `D = 1 / (π · 1) ≈ 0.3183`。
2. Smith：`k = (1 + 1)² / 8 = 0.5`，`gv = 1 / (1·0.5 + 0.5) = 1`、`gl = 1`，故 `G = 1`。
3. Schlick：`F = 0.04 + (1 − 0.04)(1 − 1)^5 = 0.04`。
4. `kD = 1 − 0.04 = 0.96`，漫反射 `= kD × albedo / π = 0.96 / π ≈ 0.3056`。
5. 鏡面 `= D × G × F / (4 × 1 × 1) = 0.3183 × 1 × 0.04 / 4 ≈ 0.0032`。
6. 總反射 `≈ 0.3056 + 0.0032 = 0.3088 < 1`，符合能量守恆。

**解答**：`D ≈ 0.3183`、`G = 1`、`F = 0.04`，漫反射約 `0.3056`、鏡面約 `0.0032`，合計約 `0.309`，小於 1。若漏掉 `π` 或 `4 (N·V)(N·L)` 分母，數值會明顯放大，破壞守恆。
:::

:::quiz[🧠 小測 4-4]
**1. PBR 中「能量守恆」的具體意義是什麼？**
- [x] 表面反射的總能量不超過入射能量，漫反射與鏡面反射共享同一份預算
- [ ] 光源強度必須固定為 1
- [ ] 每個材質只能使用一張貼圖

> 解析：Cook-Torrance 透過 `kD = (1 − F0)(1 − metallic)` 與歸一化分母，確保漫反射加鏡面反射不會凭空创造能量。

**2. 當 `metallic = 1` 時，材質的漫反射係數 `kD` 為何？**
- [x] 接近 0，能量主要進入帶色的鏡面反射
- [ ] 等於 albedo
- [ ] 恆為 1

> 解析：`kD = (1 − F0)(1 − metallic)`，代入 `metallic = 1` 得 0；金屬的反射完全由 `F0 = albedo` 的鏡面項決定。

**3. 下列哪組貼圖在取樣時應保持線性、不可套用 sRGB 轉換？**
- [x] metallic 與 roughness
- [ ] baseColor（albedo）
- [ ] 所有貼圖都應先轉成 sRGB

> 解析：albedo 是顏色，需由 sRGB 轉線性；metallic 與 roughness 是數值資料，必須維持線性，否則 0.04 等門檻值會被扭曲。
:::

:::try[🧪 試試看]
準備一顆細分足夠的球體網格，固定同一盞方向光與攝影機，依序把片元入口換成 `fs_flat`、`fs_smooth`、`fs_lambert`、`fs_blinn_phong`、`fs_pbr`，逐張截圖比較。接著在 `fs_pbr` 中把 `roughness` 由 0.1 調到 0.9、把 `metallic` 在 0 與 1 之間切換，記錄高光寬度與漫反射強度的变化，感受每個參數實際控制了什麼。
:::

:::challenge[🔥 挑戰題]
把單一方向光擴充為「一盞方向光＋兩盞點光源」，點光源需加入 `1 / d²` 距離衰減與平滑截斷視窗，並在 `fs_pbr` 中逐一累加直接光照；再把常數環境光換成依法線朝上／朝下插值的半球環境光。完成後，在同一顆球上並排比較 Blinn-Phong 與 PBR：調整到視覺亮度相近時，觀察兩者在掠射角、高光形狀與多光源疊加下的差異，並寫下你的結論。
:::

:::key[🔑 名詞卡]
**面法線（face normal）**：由三角面兩邊叉積求得、整面共用的單位向量。**頂點法線（vertex normal）**：相鄰面法線加權平均後存於頂點，插值後得到光滑外觀。**正規矩陣（normal matrix）**：模型矩陣左上 3×3 的反轉置，用於非均勻縮放下正確變換法線。**Lambert 餘弦定律**：漫反射正比於 `max(N·L, 0)`。**環境光（ambient）**：對多次間接光的廉價近似。**半向量（half vector）**：`H = normalize(L + V)`，Blinn-Phong 的核心。**光澤度（shininess）**：控制高光集中程度的指數。**PBR**：遵守能量守恆與菲涅耳等效應的物理渲染原則。**微表面模型（microfacet）**：以統計分布描述微觀粗糙表面的理論。**GGX／Smith／Schlick**：分別對應 Cook-Torrance 的 D、G、F 三項。**F0**：正入射反射率，介電體約 0.04，金屬等於 albedo。**albedo／metallic／roughness**：PBR 三大材質參數。
:::

:::exam[🏆 大測：第 4 章]
**1. 平面著色與光滑著色最根本的差別是什麼？**
- [x] 平面著色每個三角面共用一條面法線，光滑著色則插值頂點法線
- [ ] 平面著色不能使用片元著色器
- [ ] 光滑著色不需要頂點資料

> 解析：兩者都可在片元著色器算光照，差別在法線是「每面一條」還是「每頂點一條並插值」，後者讓相鄰面亮度連續。

**2. 模型進行非均勻縮放時，變換法線的正確矩陣是？**
- [x] 模型矩陣左上 3×3 的反轉置矩陣
- [ ] 直接使用模型矩陣本身
- [ ] 模型矩陣的行列式

> 解析：法線屬於餘切向量，需以 inverse transpose 變換才能保持與變形後表面垂直。

**3. 為什麼插值後的法線要在片元著色器重新 normalize？**
- [x] 插值會使單位向量變短，不重新正規化會低估亮度
- [ ] WGSL 禁止在頂點著色器呼叫 normalize
- [ ] 硬體插值只支援整數

> 解析：線性組合單位向量後長度通常小於 1，必須在片元端恢復單位長度，明暗才正確。

**4. Lambert 漫反射使用的核心表達式為何？**
- [x] `albedo × lightColor × max(dot(N, L), 0)`
- [ ] 以上皆非，應使用 `pow(dot(N, H), 64)`
- [ ] `albedo × ambientColor × strength`

> 解析：Lambert 取法線與指向光源向量的點積並截斷至 0；`pow(dot(N, H), s)` 是 Blinn-Phong 鏡面項，環境光則不含 `L`。

**5. 環境光在光照模型中扮演的角色是？**
- [x] 近似間接光，避免背光面完全死黑
- [ ] 產生最銳利的高光
- [ ] 取代法線插值

> 解析：環境光替所有表面墊一層底色，模擬多次反彈的間接光；過強會洗平對比。

**6. Blinn-Phong 使用的半向量 `H` 定義為何？**
- [x] `normalize(L + V)`
- [ ] `reflect(−L, N)`
- [ ] `normalize(N + L)`

> 解析：`H` 是光向量與視線向量的中間方向，`dot(N, H)` 用來替代 Phong 的 `dot(R, V)`。

**7. 下列哪一種光照分量會隨攝影機移動而改變位置？**
- [x] 鏡面高光（specular）
- [ ] Lambert 漫反射
- [ ] 常數環境光

> 解析：鏡面反射依賴 `V`，視角一變亮斑就跟著移動；漫反射與常數環境光都與視角無關。

**8. PBR 中 `kD = (1 − F0)(1 − metallic)` 的目的為何？**
- [x] 讓漫反射與鏡面反射共享能量預算，維持能量守恆
- [ ] 讓高光更銳利
- [ ] 把 sRGB 轉成線性

> 解析：被菲涅耳反射或金屬佔去的能量不能再進漫反射，因此以該式扣減，避免總反射超過入射能量。

**9. 對 `metallic = 1` 的金屬而言，下列敘述何者正確？**
- [x] `F0 = albedo` 且 `kD = 0`，反射呈帶色鏡面、無漫反射
- [ ] `F0 = 0.04` 且 `kD = albedo`
- [ ] 完全不反射任何光

> 解析：金屬沒有擴散反射，所有能量進入以 albedo 為 `F0` 的鏡面項，因此銅呈銅色、金呈金色。

**10. Cook-Torrance 公式中的 D、G、F 三項分別對應什麼？**
- [x] 微表面法線分布、幾何遮蔽／陰影、菲涅耳反射率
- [ ] 環境光、漫反射、距離衰減
- [ ] 法線插值、繞序、背面剔除

> 解析：D 常用 GGX，G 常用 Smith，F 常用 Schlick 近似；三者共同決定鏡面 BRDF，再除以 `4(N·V)(N·L)` 歸一化。
:::
