---
title: '貼圖、採樣器與材質'
order: 5
level: 3
minutes: 20
summary: '從 UV 座標與紋理映射出發，深入採樣器與過濾模式、mipmap 與各向異性過濾，再以法線貼圖與通道封裝組合出 PBR 材質，並用 WGSL 與 JS 串起完整貼圖流程。'
---

:::note[📌 本章重點]
幾何決定了物體的形狀，光照決定了明暗，而貼圖決定了表面的細節。這一章把「一張影像如何貼到三角形上」拆成四個層次：UV 座標如何把二維影像映射到三維表面、採樣器如何決定取樣與過濾行為、mipmap 與各向異性過濾如何抑制縮小時的閃爍，最後用切空間法線貼圖與多通道材質貼圖組合出可信的 PBR 表面。讀完你會能從頭設計一組貼圖管線，並解釋每個參數背後的取捨。
:::

## 5-1 UV 座標與紋理映射

**UV 座標**是施加在網格上的二維參數，以 `u`（水平）與 `v`（垂直）兩個分量描述「這個頂點對應到貼圖的哪個位置」。多數貼圖把 `u`、`v` 正規化到 `[0, 1]`：`(0, 0)` 是影像左上角，`(1, 1)` 是右下角。這一點與 OpenGL 不同——WebGPU 的紋理座標原點位於**左上角**，`v` 向下增大；從 GLSL 移植著色器時若忘了翻轉 `v`（或在上傳外部影像時設定 `flipY`），貼圖便會上下顛倒。這個差異看似小事，卻是跨平台專案最常見的視覺錯誤之一，建議在資源匯入階段就統一約定，而不要在每個著色器裡各自補救。

在渲染管線中，UV 通常與位置、法線一起存放於頂點緩衝，以 `float32x2` 格式提供一組 `vec2f`，由 `@location(2)` 傳入頂點著色器，再經光柵化**透視正確插值**後交給片元著色器。換句話說，片元著色器拿到的不是三個頂點的 UV，而是該片元在三角形內依重心座標加權平均後的 UV；正是這個逐片元連續變化的座標，讓影像能平滑鋪滿整個三角形，而不會在透視變形時產生拉伸錯位。

要對齊「座標」與「儲存單元」，必須區分 UV 與 **texel**（紋理像素）。texel 是貼圖解析度中的單一格；若貼圖為 `512 × 512`，則 UV `(0.5, 0.5)` 落在第 `(256, 256)` 個 texel 附近，精確地說每個 texel 的中心位於 `(i + 0.5) / width`。這也是為什麼硬體取樣時不會正好踩在格線邊界上，以及為什麼手動計算 UV 時要加上半格偏移。著色器可用 `textureDimensions(tex, level)` 取得特定 mip 層的 texel 尺寸，用於手工取樣或推算螢幕空間足跡。

真實感模型通常不會把整張貼圖直接套在單一三角形上，而是先把三維表面「展開」成若干互不重疊的 **UV 島（UV island）**，整齊放進 `[0, 1]` 的圖集（atlas）中；島與島之間要預留數個 texel 的縮排（padding），否則縮小取樣時相鄰島的顏色會互相滲入。重複圖案則可能把 UV 乘上平鋪倍數，讓超出 `[0, 1]` 的值交由採樣器的地址模式處理。底下把幾個核心名詞整理成對照表：

| 項目 | 意義 | 在 WebGPU 中的注意事項 |
| --- | --- | --- |
| UV | 二維紋理座標 `(u, v)`，通常介於 0 與 1 之間 | 原點在左上、`v` 向下；以 `float32x2` 頂點屬性傳入 |
| texel | 貼圖解析度中的單一儲存格 | 中心在 `(i + 0.5) / size`，與螢幕 pixel 不同 |
| 插值 | 光柵化把頂點 UV 內插成逐片元 UV | 預設為透視正確的 `perspective, center` |
| UV 島／圖集 | 將三維表面展開成不重疊的二維區域 | 島邊界預留 padding，防止縮小時滲色 |
| 平鋪（tiling） | 把 UV 乘上倍數以重複同一張貼圖 | 交給 `repeat` 地址模式，避免在著色器用 `fract` |
| `flipY` | 上傳外部影像時是否翻轉縱軸 | `copyExternalImageToTexture` 預設 `false`，與 glTF 一致 |

下面的 WGSL 著色器示範最基礎的貼圖映射：頂點著色器原樣傳遞 UV，片元著色器再用 `textureSample` 取色。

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

這段程式把三件事串起來：`@binding(1)` 的 `texture_2d<f32>` 提供貼圖資料、`@binding(2)` 的 `sampler` 提供取樣規則，而 `textureSample` 在片元著色器中同時使用兩者。要注意 `textureSample` 會依賴**隱式螢幕空間導數**來挑選 mip 層，因此只能出現在片元著色器的均勻控制流程中；若想在頂點著色器讀取貼圖，必須改用 `textureSampleLevel` 並明確指定 LOD 層級。

:::tip[💡 小技巧]
需要重複鋪貼圖時，請把 UV 乘上倍數並讓採樣器使用 `addressModeU/V = 'repeat'`，而不要在片元著色器裡對 UV 取 `fract`。`fract` 會在整數邊界造成導數瞬間暴增，使 GPU 誤判足跡過寬而選到模糊 mip，形成一條條可見的接縫；硬體環繞取樣則能保持導數連續。
:::

:::warning[⚠️ 常見錯誤]
把像素座標（例如 `0..512`）直接當成 UV 傳入，會讓絕大多數取樣落在貼圖最外緣；另一個常見錯誤是誤以為 WebGPU 的 `v` 軸向上，導致貼圖上下顛倒。此外，`textureSample` 不可用於頂點著色器或非均勻分支，這類需求請改用 `textureSampleLevel`。
:::

:::example[📝 例題 1：由頂點 UV 求片元 UV 與 texel 索引]
**題目**：一個三角形的三個頂點 UV 分別為 A = (0.1, 0.2)、B = (0.5, 0.2)、C = (0.3, 0.6)，貼圖尺寸為 512 × 512。若某片元的三個重心權重皆為 1/3，試求該片元的 UV，以及其浮動 texel 座標與最接近的 texel 索引。

**步驟**：

1. 依重心權重加權平均三個頂點 UV：`u = (0.1 + 0.5 + 0.3) / 3`、`v = (0.2 + 0.2 + 0.6) / 3`。
2. 將 UV 乘上貼圖解析度得到浮動 texel 座標：`(u × 512, v × 512)`。
3. 對浮動座標取 `floor` 得到 texel 索引；若需最靠近的 texel 中心，則對 `u × 512 - 0.5` 取四捨五入。

**解答**：`u = 0.9 / 3 = 0.3`，`v = 1.0 / 3 ≈ 0.3333`，故片元 UV 約為 `(0.3, 0.3333)`。浮動 texel 座標為 `(153.6, 170.67)`，取 `floor` 得索引 `(153, 170)`；四捨五入至最近中心則為 `(154, 171)`兩者僅相差半格以內，屬正常取樣範圍。
:::

:::example[📝 例題 2：設計 4 × 4 平鋪地板且避免接縫]
**題目**：要把一張 256 × 256 的石磚貼圖在地板上重複 4 × 4 次。請比較「在片元著色器使用 `fract(in.uv * 4.0)`」與「把 UV 放大 4 倍並搭配 `repeat` 地址模式」兩種做法，並說明哪一種不會出現 mip 接縫。

**步驟**：

1. 兩種做法在視覺上都讓圖樣重複 16 次，差別在 UV 導數是否連續。
2. `fract` 在 `uv * 4` 跨越整數時會從接近 1 瞬間跳回 0，`dpdx(uv)` 因此在接縫處極大，GPU 估算的 LOD 暴增，選到模糊 mip。
3. `repeat` 由硬體在取樣階段環繞，傳給導數計算的仍是連續放大後的 UV，不會有跳變。

**解答**：採用「UV 乘 4 ＋ `addressModeU = addressModeV = 'repeat'`」。著色器維持 `textureSample(tex, samp, in.uv * 4.0)`，並於建立採樣器時設定 repeat；如此既不需額外分支，又能讓 mipmap 在所有接縫處保持一致，不會出現格狀接縫線。
:::

:::quiz[🧠 小測 5-1]
**1. WebGPU 紋理座標的原點位於何處？**
- [x] 左上角，且 `v` 向下增大
- [ ] 左下角，且 `v` 向上增大
- [ ] 貼圖正中央，座標範圍為 `[-1, 1]`

> 解析：WebGPU 與 OpenGL 不同，紋理原點在左上、`v` 向下；移植舊著色器時須留意翻轉或 `flipY` 設定。

**2. 為什麼 `textureSample` 不能直接用在頂點著色器？**
- [x] 它需要隱式螢幕空間導數來挑選 mip 層，僅適用於片元著色器的均勻控制流程
- [ ] 它只能讀取 `texture_storage_2d` 類型的貼圖
- [ ] 頂點著色器完全不支援任何形式的貼圖讀取

> 解析：頂點著色器沒有片元足跡可算導數，應改用 `textureSampleLevel` 並明確給定 LOD；`textureLoad` 亦可讀取指定 texel。

**3. 要讓石磚貼圖平鋪重複且不產生 mip 接縫，較恰當的做法是？**
- [x] 放大 UV 並將採樣器設為 `addressModeU/V = 'repeat'`
- [ ] 在片元著色器對 UV 取 `fract`
- [ ] 把貼圖尺寸改成非 2 的冪次

> 解析：`fract` 在整數邊界造成導數跳變，使 LOD 估算錯誤並出現接縫；硬體 repeat 保持導數連續，是正確解法。
:::

## 5-2 採樣器與過濾模式

**採樣器（sampler）** 是一個不可變的狀態物件，封裝了「如何從貼圖取值」的全部規則：地址模式、放大與縮小過濾、mip 層混合、LOD 範圍、各向異性上限，以及可選的深度比較模式。把這些規則從貼圖獨立出來有兩個好處：一是同一個採樣器可套用在數十張格式相容的貼圖上，二是切換材質時只替換 bind group 中的貼圖 view，不必重建採樣器或渲染管線。

過濾的核心問題是「一個片元究竟涵蓋多少個 texel」。放大（magnification）時足跡小於一個 texel，`magFilter` 決定如何填補：`nearest` 直接取最近的 texel，維持銳利但呈現馬賽克區塊，適合像素風美術；`linear` 對相鄰四個 texel 做雙線性插值，結果平滑。縮小（minification）時足跡大於一個 texel，`minFilter` 負責單一 mip 層內的過濾，而 `mipmapFilter` 決定是否混合相鄰兩層 mip；三者皆設為 `linear` 即為常聽見的**三線性過濾（trilinear filtering）**。

地址模式決定 UV 超出 `[0, 1]` 的行為：`repeat` 週期性重複，最常用於地磚與牆面；`mirror-repeat` 在每次跨越邊界時反轉方向，可做出無接縫的鏡射地形；`clamp-to-edge` 把超出部分固定到最外緣 texel，適合 UI、圖示與貼花；`clamp-to-border` 則回填自訂 `borderColor`。不同於 WebGL 1，WebGPU 對非 2 的冪次（NPOT）貼圖也完整支援 `repeat` 與 mipmap，不必再遷就尺寸限制。

| 設定 | 常見選項 | 作用與適用情境 |
| --- | --- | --- |
| `magFilter` | `nearest` / `linear` | 放大時的過濾；像素風用 `nearest`，一般照片用 `linear` |
| `minFilter` | `nearest` / `linear` | 縮小時單一 mip 層內的過濾 |
| `mipmapFilter` | `nearest` / `linear` | 是否混合相鄰 mip 層；`linear` 即三線性過濾 |
| `addressModeU/V/W` | `repeat`、`mirror-repeat`、`clamp-to-edge`、`clamp-to-border` | UV 越界時的行為 |
| `lodMinClamp` / `lodMaxClamp` | 浮點數 | 限制可取樣的 LOD 範圍，可用於強制銳利或強制模糊 |
| `maxAnisotropy` | `1`～`16` | 各向異性取樣上限，`1` 表示關閉 |
| `compare` | 無／`less`、`greater` 等 | 設定後成為比較採樣器，專供陰影圖使用 |

以下 JavaScript 建立兩個用途截然不同的採樣器，並把貼圖 view 與採樣器綁進 bind group：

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

第一個採樣器用於重複地磚，三種過濾皆為 `linear` 並開啟 `maxAnisotropy: 4`；第二個用於像素風 UI 圖示，全部 `nearest` 且 `clamp-to-edge`，避免邊緣被拉扯或糊掉。bind group 把資源對應到 WGSL 宣告的 `@binding(1)` 與 `@binding(2)`。若貼圖格式不可線性過濾（例如未啟用 `float32-filterable` 功能的 `rgba32float`），其 bind group layout 的 `sampleType` 必須設為 `'unfilterable-float'`，並搭配 `non-filtering` 採樣器與 `textureLoad` 手動插值，而不能直接呼叫 `textureSample`。

:::tip[💡 小技巧]
採樣器便宜且不可變，建議依用途建立少數幾個共用實例（例如 `tileLinear`、`uiNearest`、`shadowCompare`），在多個材質之間重用；不必為每張貼圖各建一組完全相同的參數。如此可讓材質切換簡化為單純替換 bind group。
:::

:::warning[⚠️ 常見錯誤]
當 `maxAnisotropy > 1` 時，WebGPU 要求 `magFilter`、`minFilter` 與 `mipmapFilter` 皆為 `'linear'`，且貼圖必須是可線性過濾的格式；只把各向異性調高卻留著 `nearest` 會直接觸發驗證錯誤。另外，設定 `compare` 會建立比較採樣器，只能搭配 `textureSampleCompare`，不能拿去呼叫一般 `textureSample`。
:::

:::example[📝 例題 1：計算 2 × 2 雙線性插值]
**題目**：一個 2 × 2 的貼圖區塊，四個 texel 值依序為左上 0.2、右上 0.6、左下 0.4、右下 0.8。若取樣位置落在四格之間，局部座標為 `(s, t) = (0.25, 0.75)`（s 向右、t 向下），試求雙線性插值的結果。

**步驟**：

1. 先在水平方向插值：上列 `0.2 + 0.25 × (0.6 - 0.2)`，下列 `0.4 + 0.25 × (0.8 - 0.4)`。
2. 再將兩個結果沿垂直方向以 `t = 0.75` 插值。
3. 合併為單一算式驗證：`(1-s)(1-t)·0.2 + s(1-t)·0.6 + (1-s)t·0.4 + s·t·0.8`。

**解答**：上列為 `0.2 + 0.1 = 0.3`，下列為 `0.4 + 0.1 = 0.5`；垂直插值 `0.3 + 0.75 × (0.5 - 0.3) = 0.45`。加權驗證：`0.75×0.25×0.2 + 0.25×0.25×0.6 + 0.75×0.75×0.4 + 0.25×0.75×0.8 = 0.0375 + 0.0375 + 0.225 + 0.15 = 0.45`，結果一致。
:::

:::example[📝 例題 2：為 UI 圖示與重複地磚設計採樣器]
**題目**：專案同時有 64 × 64 的像素風 UI 圖示，以及 1024 × 1024 的低角度重複石磚地面。請分別給出地址模式與三種過濾的建議值，並說明理由。

**步驟**：

1. UI 圖示要求邊界銳利、不重複、不被相鄰 texel 模糊，故選 `clamp-to-edge` 與全 `nearest`。
2. 石磚的 UV 會放大重複，且視角傾斜，故選 `repeat` 與全 `linear`，並開啟各向異性。
3. 檢查 `maxAnisotropy > 1` 的前置條件是否全部滿足。

**解答**：UI 圖示：`addressModeU/V = 'clamp-to-edge'`，`magFilter = minFilter = mipmapFilter = 'nearest'`，`maxAnisotropy = 1`。石磚地面：`addressModeU/V = 'repeat'`，三種過濾皆 `'linear'`，`maxAnisotropy = 8`（在 `1`～`16` 內且三種過濾皆為 `linear`，符合驗證條件）。兩者分建為兩個共用採樣器即可服務全部同類材質。
:::

:::quiz[🧠 小測 5-2]
**1. 在放大貼圖時，`nearest` 與 `linear` 的主要差異為何？**
- [x] `nearest` 取最近 texel 而呈現馬賽克，`linear` 對相鄰四個 texel 做插值而平滑
- [ ] `nearest` 會自動產生 mipmap，`linear` 不會
- [ ] `linear` 只能在 `clamp-to-edge` 模式下使用

> 解析：兩者差在是否插值；`nearest` 保留硬邊適合像素風，`linear` 平滑適合連續色調。

**2. 希望貼圖超出 `[0, 1]` 時固定重複最外緣的像素，應選哪個地址模式？**
- [x] `clamp-to-edge`
- [ ] `repeat`
- [ ] `mirror-repeat`

> 解析：`clamp-to-edge` 把越界座標夾到邊緣 texel；`repeat` 會週期重複，`mirror-repeat` 會鏡射反轉。

**3. 設定 `maxAnisotropy = 8` 時，下列哪一項是 WebGPU 的驗證要求？**
- [x] `magFilter`、`minFilter`、`mipmapFilter` 必須皆為 `'linear'`
- [ ] 貼圖尺寸必須是 2 的冪次
- [ ] 必須同時設定 `compare: 'less'`

> 解析：各向異性需要平滑過濾才能合併多次取樣，故三種過濾都須為 `linear`；WebGPU 已無 NPOT 限制，且比較採樣器與此無關。
:::

## 5-3 mipmap 與各向異性過濾

當同一張貼圖被縮到比原始尺寸更小，單一 mip 層上一個片元可能覆蓋十幾個 texel；若只取其中一兩個，高頻花紋便會在物體移動或鏡頭晃動時劇烈閃爍，也就是**走樣（aliasing）**。**mipmap** 預先建立一串逐層減半的縮圖：第 0 層為原始尺寸，第 `i` 層的長寬約為 `max(1, floor(size / 2^i))`，直到兩軸皆為 1 為止；例如 1024 × 1024 共有 11 層（層級 0 到 10）。整條鏈的記憶體開銷約為原圖的 `4/3` 倍，卻能大幅降低縮小時的取樣頻寬，是圖形程式裡最划算的投資之一。

取樣時，GPU 根據 UV 在螢幕空間的偏導數估算足跡大小，進而求出 LOD 值，約略為 `λ ≈ log2(max(‖∂uv/∂x‖ · w, ‖∂uv/∂y‖ · h))`。若 `λ = 2.3`，硬體會在第 2 層與第 3 層各做一次雙線性過濾，再依小數部分 `0.3` 混合兩層結果，這正是三線性過濾的運作方式；相較於 `mipmapFilter: 'nearest'` 只挑單層，切換層級時不會產生明顯的「跳階」痕跡。

WebGPU 核心 API **沒有**內建的 `generateMipmap()`。實務上有三種做法：一是由離線工具（如 `toktx` 產生 KTX2，或 Basis 壓縮）在打包階段預先生成；二是在 CPU 端逐層縮小後以 `writeTexture` 上傳；三是用計算著色器對上一層做 2 × 2 box filter，經 `textureStore` 寫入下一層的 `texture_storage_2d` view，全流程留在 GPU 上完成。對 sRGB 貼圖，縮小時應先轉為線性再平均，否則縮圖會比正確值偏暗。

**各向異性過濾（anisotropic filtering）** 解決的是「足跡並非正方形」的問題。以低角度俯視的地板為例，沿水平方向的 UV 變化可能比垂直方向快上十倍；單一 mip 層只能提供一個折衷的方形平均值，結果不是過度模糊就是仍然閃爍。開啟 `maxAnisotropy`（常見 4、8、16）後，硬體會沿足跡長軸多次取樣並加權合併，讓斜角紋理保持清晰，代價則是取樣次數與記憶體頻寬上升。

| 過濾組合 | `magFilter` | `minFilter` | `mipmapFilter` | `maxAnisotropy` | 特性與成本 |
| --- | --- | --- | --- | --- | --- |
| 最近鄰 | `nearest` | `nearest` | `nearest` | 1 | 最快、最銳利，縮小時嚴重閃爍 |
| 雙線性無 mip | `linear` | `linear` | `nearest`（或無 mip） | 1 | 放大平滑，縮小時仍易 aliasing |
| 三線性 | `linear` | `linear` | `linear` | 1 | 層間平滑過渡，通用預設 |
| 三線性＋各向異性 | `linear` | `linear` | `linear` | 4～16 | 斜視平面最清晰，取樣成本較高 |

WGSL 提供三種可明確控制 LOD 的取樣函式，方便在特定場景微調或避開均勻性限制：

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

`textureSampleBias` 在自動算出的 LOD 上加上偏移，負值偏銳利、正值偏柔和，常用於微調；`textureSampleLevel` 直接指定 LOD，不依賴導數，因此可用於非均勻分支或頂點著色器；`textureSampleGrad` 則由你自行提供 `(dpdx, dpdy)`，適合客製足跡，例如故意讓某一軸更銳利。切記 `textureSample` 與 `textureSampleBias` 需要均勻控制流程，放進逐片元條件分支會被 WGSL 驗證器拒絕。

:::tip[💡 小技巧]
對地板、馬路、桌面這類低角度大平面，把 `maxAnisotropy` 設為 4 或 8 通常就能消除大部分模糊，拉到 16 的邊際收益有限卻倍增取樣成本；建議先量測幀時間再決定。法線貼圖與粗糙度貼圖也應保留相同 mip 層數，避免遠處法線與顏色取自不同解析度而產生不一致的光照。
:::

:::warning[⚠️ 常見錯誤]
建立貼圖時若只給 `mipLevelCount: 1`，便無法取樣 LOD 大於 0 的層級，否則會讀到未定義內容；而 `lodMaxClamp` 只能收緊範圍，不能憑空補出實際不存在的 mip 層。另一個高頻錯誤是在 `if (uv.x > 0.5)` 這種非均勻分支裡呼叫 `textureSample`，此時應改用 `textureSampleLevel` 或 `textureSampleGrad`。
:::

:::example[📝 例題 1：計算 mip 鏈層數與記憶體開銷]
**題目**：一張 1024 × 1024、格式為 `rgba8unorm`（每 texel 4 bytes）的貼圖，建立完整 mipmap 鏈。試求總層數與總記憶體用量（以 MiB 表示）。

**步驟**：

1. 層數為 `floor(log2(1024)) + 1 = 10 + 1 = 11`，涵蓋 1024、512、…、1 共 11 個尺寸。
2. 第 0 層面積為 `1024² = 1,048,576` texel；無限幾何級數的面積和約為 `1,048,576 × 4/3 ≈ 1,398,101` texel，扣除末層截斷誤差約為 `1,398,100`。
3. 乘以每 texel 4 bytes 得約 `5,592,400` bytes，再除以 `1024²` 換算為 MiB。

**解答**：共 11 層，總面積約 1,398,100 texel，總記憶體約 5,592,400 bytes ≈ 5.33 MiB（約為單純第 0 層 4 MiB 的 4/3 倍）。這印證了 mipmap 以約 33% 的額外空間換取顯著的頻寬與畫質改善。
:::

:::example[📝 例題 2：修正遠處棋盤地磚的閃爍]
**題目**：一個低角度拍攝的棋盤格地面，遠處出現密集閃爍，已經有 mipmap 但仍顯得模糊。請依序提出調整步驟並說明取捨。

**步驟**：

1. 確認 `minFilter` 與 `mipmapFilter` 皆為 `'linear'`，啟用三線性過濾以消除層間跳階。
2. 將 `maxAnisotropy` 由 1 提高到 8，讓斜向足跡沿長軸多次取樣，保住棋盤格邊緣。
3. 若仍嫌太柔，可對 albedo 使用 `textureSampleBias(..., -0.25)` 微調銳利度，但要留意可能重新引入輕微閃爍。

**解答**：首選三線性 ＋ `maxAnisotropy = 8`，這能同時處理層間過渡與非正方形足跡，是畫質與成本最平衡的組合；`bias` 只作最後微調，不應拿來取代各向異性過濾，因為它會犧牲抗走樣的穩定性。
:::

:::quiz[🧠 小測 5-3]
**1. 一張 1024 × 1024 的貼圖，完整 mipmap 鏈共有幾層（含第 0 層）？**
- [x] 11 層
- [ ] 10 層
- [ ] 1024 層

> 解析：層數為 `floor(log2(1024)) + 1 = 11`，尺寸依序為 1024、512、256、…、1。

**2. 「三線性過濾」指的是什麼？**
- [x] 單層內雙線性過濾，再混合相鄰兩個 mip 層
- [ ] 對 RGB 三個通道分別做線性插值
- [ ] 在三個不同方向各取樣一次

> 解析：trilinear = 層內 bilinear（2 次）＋ 層間 linear（1 次），共三次線性插值，故名。

**3. 在逐片元的 `if (uv.x > 0.5)` 分支內需要取樣貼圖，應使用哪個函式？**
- [x] `textureSampleLevel` 或 `textureSampleGrad`
- [ ] `textureSample`
- [ ] `textureSampleBias`

> 解析：後兩者依賴隱式導數，要求均勻控制流程；明確指定 LOD 或梯度則不受此限制。
:::

## 5-4 法線貼圖與材質組合

**法線貼圖（normal map）** 不改變任何幾何頂點，卻能讓平坦表面呈現凹凸、刻痕與織紋。它存放的是**切空間法線**：把每個 texel 的擾動法線 `(nx, ny, nz)` 從 `[-1, 1]` 映射到 `[0, 1]` 後存成 RGB，著色器再以 `rgb * 2.0 - 1.0` 解回單位向量。切空間由三條軸構成：`N` 是插值後的幾何法線，`T` 是頂點提供的切線（常以 `vec4` 的 `w` 分量攜帶 handedness 正負號），`B = cross(N, T) * w` 為副切線；三者組成 `TBN` 矩陣，把貼圖讀到的向量轉換到世界空間後即可代入光照運算。須注意插值後的 `T` 未必與 `N` 垂直，實作上應先做 Gram-Schmidt 正交化再組矩陣。

選用切空間而非物件空間，是因為同一張法線貼圖能重複套用在任意朝向、甚至骨骼動畫變形的表面上；代價是必須遵守綠色通道的慣例：glTF 2.0 採 OpenGL 的 `+Y`（綠色增加代表凸起），部分 DirectX 工具鏈則用 `-Y`，兩者混用會让凹凸完全相反。

真實材質通常同時需要多張貼圖。PBR 的 metallic-roughness 工作流程一般以 **albedo**（基礎色）、**normal**、**ORM** 三張為核心，需要時再加上 emissive。ORM 把三種純量資料封裝進同一張貼圖的 RGB 通道：`R` 為環境遮蔽（AO）、`G` 為粗糙度、`B` 為金屬度；相較於分開三張灰階圖，能把貼圖數量與取樣頻寬壓到三分之一。再搭配 `baseColorFactor`、`roughness`、`metallic`、`normalScale` 等常數係數與貼圖相乘，同一組貼圖便能派生出多種材質實例，切換時只換 bind group 而不必重建渲染管線。

色彩空間是最容易出錯的一環：albedo 與 emissive 是人眼挑選的 sRGB 值，應建立為 `'rgba8unorm-srgb'` 等 sRGB 格式，讓硬體在取樣時自動轉為線性；法線與 ORM 記錄的是資料而非顏色，必須使用 `'rgba8unorm'` 等線性格式。若把法線貼圖誤設為 sRGB，`rgb * 2 - 1` 解出的向量會被非線性扭曲，連帶讓光照方向出錯。

| 貼圖／通道 | 內容 | 色彩空間 | 建議格式 |
| --- | --- | --- | --- |
| albedo RGB(A) | 基礎反射色，可乘 `baseColorFactor` | sRGB | `rgba8unorm-srgb` |
| normal RGB | 切空間法線，解碼 `rgb * 2 - 1` | 線性 | `rgba8unorm` |
| ORM R | 環境遮蔽 AO（0 = 全遮，1 = 無遮） | 線性 | `rgba8unorm` |
| ORM G | 粗糙度，乘以 `roughness` 係數 | 線性 | `rgba8unorm` |
| ORM B | 金屬度，乘以 `metallic` 係數 | 線性 | `rgba8unorm` |
| emissive RGB | 自發光顏色 | sRGB | `rgba8unorm-srgb` |

下面的片元著色器把 albedo、normal 與 ORM 三張貼圖組合成一個簡化的 GGX PBR 表面：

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

著色器先將 `T` 對 `N` 做 Gram-Schmidt 正交化、算出 `B` 並組成 `tbn`，接著解碼法線貼圖並套用 `normalScale`；再一次取樣 albedo 與 ORM，以 `orm.g * mat.roughness` 作為粗糙度、`orm.b * mat.metallic` 作為金屬度，最後用 GGX 分布項 `D` 與 Fresnel 項 `F` 計算漫反射與鏡面反射，並以 `ao` 調節環境光。三張貼圖共用同一個 `texSampler`，因此過濾與各向異性設定一致，也節省了綁定點與狀態切換。

:::tip[💡 小技巧]
建立 `GPUTexture` 時依資料性質選擇格式：albedo 與 emissive 用 `-srgb` 結尾，normal 與 ORM 用不帶 `-srgb` 的線性格式；同組材質共用同一個 sampler 與 bind group layout，切換材質時只替換 bind group，讓 GPU 不必重新驗證管線狀態。
:::

:::warning[⚠️ 常見錯誤]
插值後的 `T` 與 `N` 不再嚴格垂直，若忽略正交化與正規化，法線會在曲面接縫處歪斜；`worldTangent.w` 的 handedness 符號寫反會讓 `B` 指向相反方向，使凸起看起來像凹陷。此外，對 normal 或 ORM 誤用 sRGB 格式會造成系統性的亮度與方向誤差，務必與 albedo 分開設定。
:::

:::example[📝 例題 1：由法線貼圖求擾動後的法線]
**題目**：已知插值後的幾何法線 `N = (0, 0, 1)`、切線 `T = (1, 0, 0)`、handedness `w = +1`。法線貼圖某 texel 解碼後的切空間法線為 `t = (0.4, 0.2, 0.8944)`。試求：(1) 該 texel 編碼後的 8-bit RGB 約為何？(2) 經 TBN 轉換後的世界空間法線 `Np` 為何？

**步驟**：

1. 先驗證 `t` 是否單位向量：`0.4² + 0.2² + 0.8944² ≈ 0.16 + 0.04 + 0.8 = 1`。
2. 編碼公式為 `rgb = (t + 1) / 2`，再乘 255 取四捨五入。
3. 由 `B = cross(N, T) * w` 得 `B = cross((0,0,1), (1,0,0)) = (0,1,0)`，再算 `Np = t.x·T + t.y·B + t.z·N`。

**解答**：(1) `rgb = (0.7, 0.6, 0.9472)`，乘 255 約為 `(179, 153, 242)`。(2) `Np = 0.4·(1,0,0) + 0.2·(0,1,0) + 0.8944·(0,0,1) = (0.4, 0.2, 0.8944)`，本身已單位化，可直接用於光照計算。若 `w` 誤用 `-1`，`B` 會變成 `(0,-1,0)`，`Np` 的 y 分量跟著反號，凹凸方向即顛倒。
:::

:::example[📝 例題 2：用同一組貼圖派生三種材質實例]
**題目**：希望在一個渲染管線下建立磚牆、木頭、生鏽金屬三種表面，貼圖預算只有一組 albedo、一張 normal 與一張 ORM。請說明如何只靠 uniform 係數與 bind group 達成。

**步驟**：

1. 保持 `MaterialParams` 結構與 bind group layout 不變，每種材質各建立一個 uniform buffer 存放不同的 `baseColorFactor`、`roughness`、`metallic`、`normalScale`。
2. 三種材質共用 `normalTex`、`ormTex` 與 `texSampler`；albedo 可共用並以 `baseColorFactor` 染色，或只替換該綁定點的貼圖 view。
3. 繪製時依次 `setPipeline` 一次，再為每個物件 `setBindGroup` 切換對應的材質 bind group。

**解答**：管線只需建立一次，材質差異全部由 bind group 中的 uniform 與貼圖 view 承擔。例如磚牆取 `roughness = 1.0, metallic = 0.0`，生鏽金屬取 `roughness = 0.7, metallic = 0.6` 並以 `baseColorFactor` 偏紅棕；如此既不增加著色器編譯，也避免頻繁切換管線狀態，是即時渲染的重要實務。
:::

:::quiz[🧠 小測 5-4]
**1. 法線貼圖中儲存的 RGB 值該如何解碼為切空間法線？**
- [x] `rgb * 2.0 - 1.0`
- [ ] `rgb / 255.0` 後直接使用
- [ ] `normalize(rgb + 1.0)`

> 解析：貼圖把 `[-1, 1]` 映射到 `[0, 1]`，故解碼要反向做 `rgb * 2 - 1`，並在各軸縮放後重新正規化。

**2. 已知 `N` 與 `T`，副切線 `B` 的正確計算方式為何？**
- [x] `cross(N, T) * worldTangent.w`
- [ ] `cross(T, N)` 且忽略 `w`
- [ ] `N + T` 後正規化

> 解析：`cross(N, T)` 給出垂直於兩者的方向，再乘 handedness `w`（通常為 ±1）以匹配貼圖的綠色通道慣例。

**3. albedo 貼圖與 normal 貼圖在格式選擇上的正確做法是？**
- [x] albedo 用 sRGB 格式，normal 用線性格式
- [ ] 兩者都用 sRGB 格式以統一色彩空間
- [ ] 兩者都用線性格式，取樣後再手動轉 sRGB

> 解析：albedo 是顏色，需由硬體自動從 sRGB 轉線性；normal 是向量資料，若經 sRGB 解碼會被非線性扭曲而產生錯誤光照。
:::

:::try[🧪 試試看]
拿一張 512 × 512 的石磚貼圖鋪在地板平面上，把 UV 放大 8 倍。依序切換三組採樣器設定並從低角度觀察：(1) `nearest` 無 mip；(2) `linear` ＋ 三線性、`maxAnisotropy = 1`；(3) 同樣三線性但 `maxAnisotropy = 8`。記錄遠處棋盤邊緣的閃爍與清晰程度，感受 mipmap 與各向異性過濾各自的貢獻。
:::

:::challenge[🔥 挑戰題]
撰寫一個計算著色器，對 1024 × 1024 的 albedo 貼圖逐層做 2 × 2 box filter 以生成完整 mipmap 鏈（若來源為 sRGB，請先轉線性再平均，最後寫回對應格式）。接著結合法線貼圖與 ORM 通道封裝，完成一個 GGX PBR 材質，並比較 `maxAnisotropy = 1` 與 `8` 在斜視地面的畫質差異與幀時間成本。
:::

:::key[🔑 名詞卡]
**UV**：描述頂點對應貼圖位置的二維座標。**texel**：貼圖解析度中的單一儲存格。**UV 島／圖集**：將三維表面展開成不重疊的二維區域。**採樣器（sampler）**：封裝地址模式與過濾規則的不可變狀態。**雙線性過濾（bilinear）**：對相鄰四個 texel 插值。**三線性過濾（trilinear）**：層內雙線性加上層間線性混合。**mipmap**：逐層減半的縮圖鏈。**各向異性過濾（anisotropic filtering）**：沿非正方形足跡多次取樣以保住斜視清晰度。**TBN**：由切線、副切線、法線組成的切空間基底。**法線貼圖**：以 RGB 編碼切空間擾動法線的貼圖。**ORM**：將 AO、粗糙度、金屬度封裝於 RGB 的材質貼圖。**sRGB**：須在取樣時轉為線性運算的顏色空間。
:::

:::exam[🏆 大測：第 5 章]
**1. 在 WebGPU 中，UV 座標 `(0, 0)` 對應貼圖的哪個位置？**
- [x] 左上角
- [ ] 左下角
- [ ] 正中央

> 解析：WebGPU 紋理原點在左上，`v` 向下增大，與 OpenGL 相反。

**2. 一張 512 × 512 貼圖中，texel 中心 `(i + 0.5) / 512` 的設計是為了什麼？**
- [x] 讓取樣落在儲存格中心而非格線邊界
- [ ] 讓貼圖尺寸必須為 2 的冪次
- [ ] 強制 uv 落在 `[0, 1]` 之外

> 解析：以半格偏移對齊 texel 中心，可避免邊界取樣的歧義，也是手動計算 UV 時的依據。

**3. `addressModeU/V = 'clamp-to-edge'` 的行為是？**
- [x] 超出 `[0, 1]` 的座標固定取最外緣 texel
- [ ] 超出時週期性重複貼圖
- [ ] 超出時每次反轉方向

> 解析：`clamp-to-edge` 把越界座標夾到邊緣；`repeat` 為重複，`mirror-repeat` 為鏡射。

**4. 下列何者不是採樣器（sampler）負責的設定？**
- [x] 頂點緩衝的 stride 與屬性偏移
- [ ] `magFilter` 與 `minFilter`
- [ ] `addressModeU` 與 `maxAnisotropy`

> 解析：採樣器管理取樣與過濾狀態；頂點緩衝佈局由 `GPUVertexBufferLayout` 決定。

**5. 要讓像素風 UI 圖示保持銳利且不重複，較合適的採樣器組合是？**
- [x] `nearest` 過濾搭配 `clamp-to-edge`
- [ ] `linear` 過濾搭配 `repeat`
- [ ] `maxAnisotropy = 16` 搭配 `mirror-repeat`

> 解析：`nearest` 保留硬邊，`clamp-to-edge` 防止越界重複或拉扯邊緣。

**6. 一張 256 × 256 貼圖的完整 mipmap 鏈共有幾層？**
- [x] 9 層
- [ ] 8 層
- [ ] 256 層

> 解析：`floor(log2(256)) + 1 = 9`，尺寸為 256、128、…、1。

**7. 三線性過濾相較於「只選單一 mip 層」的主要改善是？**
- [x] 混合相鄰兩層 mip，消除層級切換時的跳階
- [ ] 完全不需要 mipmap 即可抗走樣
- [ ] 把取樣次數降到一次

> 解析：`mipmapFilter: 'linear'` 會在兩層之間依小數 LOD 混合，讓過渡平滑。

**8. 低角度斜視地面模糊，最直接的改善參數是？**
- [x] 提高 `maxAnisotropy`（如 4 或 8），並確保三種過濾皆為 `linear`
- [ ] 把 `magFilter` 改成 `nearest`
- [ ] 關閉 mipmap 並設 `lodMaxClamp = 0`

> 解析：斜視足跡為非正方形，各向異性沿長軸多次取樣可保住細節；且其驗證條件要求三種過濾皆為 `linear`。

**9. 法線貼圖解碼後，經 TBN 矩陣轉換的目的為何？**
- [x] 把切空間法線轉到世界空間以代入光照計算
- [ ] 把 sRGB 顏色轉為線性
- [ ] 把 UV 轉為螢幕座標

> 解析：TBN 由 `T`、`B`、`N` 組成，負責切空間到世界空間的基底變換。

**10. 關於材質貼圖的色彩空間，下列敘述何者正確？**
- [x] albedo 用 sRGB 格式，normal 與 ORM 用線性格式
- [ ] 所有貼圖一律用 sRGB 格式
- [ ] normal 用 sRGB 格式，albedo 用線性格式

> 解析：albedo 是顏色，需硬體由 sRGB 轉線性；normal 與 ORM 是向量與純量資料，誤用 sRGB 會扭曲數值並造成光照錯誤。
:::
