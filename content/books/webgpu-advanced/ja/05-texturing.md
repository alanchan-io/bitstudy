---
title: 'テクスチャ・サンプラー・材質'
order: 5
level: 3
minutes: 20
summary: 'UV 座標とテクスチャマッピングから出発し、サンプラーとフィルタモード、mipmap と異方性フィルタを深掘り、さらに法線マップとチャネル詰め合わせによる PBR 材質を WGSL と JS で一連の流れとして組み立てる。'
---

:::note[📌 この章のポイント]
幾何が物体の形を決め、ライティングが明暗を決め、テクスチャが表面の詳細を決めます。この章では「一枚の画像がどう三角形へ貼られるか」を四層に分解します。UV 座標が二次元画像を三次元表面へ写す仕組み、サンプラーが標本化とフィルタの挙動を決める仕組み、mipmap と異方性フィルタが縮小時のちらつきを抑える仕組み、そして最後に接空間法線マップと多チャネル材質マップから信頼できる PBR 表面を組み立てます。読み終えれば、テクスチャパイプラインを一から設計し、各パラメータの取捨を説明できるようになります。
:::

## 5-1 UV 座標とテクスチャマッピング

**UV 座標**はメッシュに付与される二次元パラメータで、`u`（水平）と `v`（垂直）の二成分が「この頂点はテクスチャのどこに対応するか」を表します。多くのテクスチャは `u`、`v` を `[0, 1]` に正規化し、`(0, 0)` が画像の左上、`(1, 1)` が右下です。ここは OpenGL と異なり、WebGPU のテクスチャ座標の原点は**左上角**で、`v` は下へ向かって増えます。GLSL からシェーダーを移植するときに `v` を反転するのを忘れる（あるいは外部画像のアップロードで `flipY` を設定しない）と、テクスチャが上下逆さまになります。小さな差に見えますがクロスプラットフォームで最もよくある視覚ミスの一つで、アセット取り込み段階で約束を一本化し、個々のシェーダーで補うのは避けるべきです。

レンダリングパイプラインでは、UV は通常位置・法線とともに頂点バッファへ `float32x2` で格納され、`@location(2)` から頂点シェーダーへ入り、ラスタライズの**透視正確な補間**を経てフラグメントシェーダーへ渡されます。言い換えれば、フラグメントシェーダーが受け取るのは三頂点の UV ではなく、そのフラグメントの三角形内における重心座標加重平均です。この滑らかに変化する座標こそが、透視変形でも画像を引き伸ばさず三角形いっぱいに敷き詰める理由です。

「座標」と「記憶単位」を対応させるには、UV と **texel**（テクスチャピクセル）を区別する必要があります。texel はテクスチャ解像度の一マスで、`512 × 512` なら UV `(0.5, 0.5)` はおよそ `(256, 256)` 番目の texel に位置します。厳密には各 texel の中心は `(i + 0.5) / width` です。だからハードウェア標本化はちょうどマス目の境界を踏まず、手計算で UV を求める際にも半マス分のオフセットを足すのです。シェーダーは `textureDimensions(tex, level)` で特定 mip 層の texel 寸法を取得でき、手動標本化や画面空間フットプリントの推算に使えます。

リアルなモデルでは一枚のテクスチャを単一三角形へ直接貼ることは少なく、まず三次元表面を互いに重ならない**UV 島（UV island）**へ「展開」して `[0, 1]` のアトラスへ整列させます。島どうしの間には数 texel の余白（padding）を空け、縮小標本化で隣の島の色が滲まないようにします。繰り返し模様なら UV に平鋪倍数を掛け、`[0, 1]` を超える値はサンプラーのアドレスモードへ任せます。主要用語を対照表にまとめます。

| 項目 | 意味 | WebGPU での注意点 |
| --- | --- | --- |
| UV | 二次元テクスチャ座標 `(u, v)`、通常 0〜1 | 原点は左上、`v` は下向き、`float32x2` 頂点属性で渡す |
| texel | テクスチャ解像度の一記憶マス | 中心は `(i + 0.5) / size`、画面 pixel とは別物 |
| 補間 | ラスタライズが頂点 UV をフラグメントごとに補間 | 既定は透視正確な `perspective, center` |
| UV 島／アトラス | 三次元表面を重ならない二次元領域へ展開 | 島の境界に padding を置き縮小時の滲色を防ぐ |
| 平鋪（tiling） | UV に倍数を掛けて同じテクスチャを繰り返す | `repeat` アドレスモードを使い、シェーダーの `fract` は避ける |
| `flipY` | 外部画像アップロード時に縦軸を反転するか | `copyExternalImageToTexture` の既定は `false`（glTF と一致） |

次の WGSL は最も基本のテクスチャマッピングで、頂点シェーダーが UV をそのまま渡し、フラグメントシェーダーが `textureSample` で色を取ります。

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

このコードは三つをつなぎます。`@binding(1)` の `texture_2d<f32>` がテクスチャデータを、`@binding(2)` の `sampler` が標本化規則を提供し、`textureSample` がフラグメントシェーダーで両者を使います。`textureSample` は**暗黙の画面空間導関数**に依存して mip 層を選ぶため、フラグメントシェーダーの均一制御フローにのみ置けます。頂点シェーダーでテクスチャを読みたい場合は `textureSampleLevel` で明示的な LOD を指定してください。

:::tip[💡 ヒント]
テクスチャを繰り返し敷くときは、UV に倍数を掛けてサンプラーを `addressModeU/V = 'repeat'` にしましょう。フラグメントで `fract` を取ると整数境界で導関数が急騰し、GPU がフットプリントを広すぎと誤判してぼやけた mip を選ぶため、目に見える継ぎ目が並びます。ハードウェアのラップ標本化なら導関数は連続したままです。
:::

:::warning[⚠️ よくある間違い]
ピクセル座標（例：`0..512`）をそのまま UV として渡すと、ほぼすべての標本がテクスチャ最外縁に落ちます。WebGPU の `v` 軸が上向きだと思い込んで上下逆転させる誤りも頻繁です。さらに `textureSample` は頂点シェーダーや非均一分岐には使えず、その場合は `textureSampleLevel` を使ってください。
:::

:::example[📝 例題 1：頂点 UV からフラグメント UV と texel 添字を求める]
**問題**：三角形三頂点の UV が A = (0.1, 0.2)、B = (0.5, 0.2)、C = (0.3, 0.6)、テクスチャサイズが `512 × 512` です。あるフラグメントの三つの重心重みがいずれも 1/3 のとき、その UV、浮動 texel 座標、もっとも近い texel 添字を求めてください。

**ステップ**：

1. 重心重みで三頂点 UV を平均：`u = (0.1 + 0.5 + 0.3) / 3`、`v = (0.2 + 0.2 + 0.6) / 3`。
2. 解像度を掛けて浮動 texel 座標：`(u × 512, v × 512)`。
3. `floor` で texel 添字を得る。最も近い texel 中心なら `u × 512 - 0.5` を四捨五入する。

**解答**：`u = 0.9 / 3 = 0.3`、`v = 1.0 / 3 ≈ 0.3333` よりフラグメント UV ≈ `(0.3, 0.3333)`。浮動 texel 座標は `(153.6, 170.67)` で、`floor` は `(153, 170)`、最近中心への四捨五入は `(154, 171)` となり、半マス以内の差なので正常な標本化範囲です。
:::

:::example[📝 例題 2：4 × 4 平鋪の床で継ぎ目を出さない設計]
**問題**：`256 × 256` の石畳テクスチャを床に 4 × 4 回繰り返します。「フラグメントで `fract(in.uv * 4.0)` を使う」のと「UV を 4 倍にして `repeat` アドレスモードを使う」のを比べ、mip の継ぎ目が出ないのはどちらか説明してください。

**ステップ**：

1. どちらも見た目には模様が 16 回繰り返されるが、UV 導関数が連続かどうかが違う。
2. `fract` は `uv * 4` が整数を跨ぐ瞬間に 1 付近から 0 へ飛び、`dpdx(uv)` が継ぎ目で極大化して LOD 推定が跳ね上がり、ぼやけた mip が選ばれる。
3. `repeat` はハードウェアが標本化時にラップするため、導関数へ渡る UV は連続した拡大値のままで飛びがない。

**解答**：「UV に 4 を掛ける ＋ `addressModeU = addressModeV = 'repeat'`」を採用します。シェーダーは `textureSample(tex, samp, in.uv * 4.0)` のままで、サンプラー生成時に repeat を設定するだけで、余分な分岐もなく全継ぎ目で mipmap が一貫し格子状の継ぎ目線は現れません。
:::

:::quiz[🧠 小テスト 5-1]
**1. WebGPU のテクスチャ座標の原点はどこですか。**
- [x] 左上角で、`v` は下へ増える
- [ ] 左下角で、`v` は上へ増える
- [ ] テクスチャの中心で座標範囲は `[-1, 1]`

> 解説：WebGPU は OpenGL と異なり原点が左上で `v` が下向きです。旧シェーダーの移植では反転や `flipY` に注意します。

**2. `textureSample` を頂点シェーダーで直接使えないのはなぜですか。**
- [x] mip 層の選択に暗黙の画面空間導関数を要し、フラグメントの均一制御フローに限られるため
- [ ] `texture_storage_2d` 型しか読めないため
- [ ] 頂点シェーダーがいかなるテクスチャ読み取りもサポートしないため

> 解説：頂点段階にはフラグメントの足跡から導関数を計算する手段がありません。明示的な LOD を与える `textureSampleLevel` や特定 texel を読む `textureLoad` を使います。

**3. 石畳を平鋪しても mip の継ぎ目を出さない適切な方法は？**
- [x] UV を拡大しサンプラーを `addressModeU/V = 'repeat'` にする
- [ ] フラグメントで UV に `fract` を取る
- [ ] テクスチャサイズを 2 の冪次でなくする

> 解説：`fract` は整数境界で導関数が跳変して LOD 推定を誤らせ継ぎ目を作ります。ハードウェア repeat が導関数を連続に保つ正解です。
:::

## 5-2 サンプラーとフィルタモード

**サンプラー**（sampler）は「テクスチャから値を取り出す方法」の全規則を封じた不変の状態オブジェクトです。アドレスモード、拡大・縮小フィルタ、mip 層の混合、LOD 範囲、異方性上限、そして任意の深度比較モードを保持します。これらの規則をテクスチャから分離する利点は二つ。一つのサンプラーを書式互換の数十枚のテクスチャへ適用でき、材質切替時には bind group のテクスチャビューだけを差し替えればよいため、サンプラーやパイプラインを再構築する必要がないことです。

フィルタの核心は「一つのフラグメントがいったい何個の texel を覆うか」です。拡大（magnification）では足跡が 1 texel より小さく、`magFilter` が補完方法を決めます。`nearest` はもっとも近い texel をそのまま取り、鮮明だがモザイク状になりピクセルアート向け。`linear` は隣接四 texel を双線形補間して滑らかにします。縮小（minification）では足跡が 1 texel を超え、`minFilter` が単一 mip 層内のフィルタを、`mipmapFilter` が隣接 mip 層の混合を担当します。三者すべて `linear` がいわゆる**三線形フィルタ**（trilinear filtering）です。

アドレスモードは UV が `[0, 1]` を出たときの挙動を決めます。`repeat` は周期的繰り返しで床や壁の主力、`mirror-repeat` は境界を跨ぐたびに向きを反転して継ぎ目のない鏡像地形を作ります。`clamp-to-edge` は越界座標を最外縁 texel に固定し、UI・アイコン・デカールに向きます。`clamp-to-border` は任意の `borderColor` で埋めます。WebGL 1 と違い、WebGPU では非 2 の冪次（NPOT）テクスチャでも `repeat` と mipmap を完全にサポートします。

| 設定 | 主な選択肢 | 作用と適用場面 |
| --- | --- | --- |
| `magFilter` | `nearest` / `linear` | 拡大時フィルタ、ピクセル風は `nearest`、写真は `linear` |
| `minFilter` | `nearest` / `linear` | 縮小時の単一 mip 層内フィルタ |
| `mipmapFilter` | `nearest` / `linear` | mip 層間の混合、`linear` が三線形 |
| `addressModeU/V/W` | `repeat`、`mirror-repeat`、`clamp-to-edge`、`clamp-to-border` | UV 越界時の挙動 |
| `lodMinClamp` / `lodMaxClamp` | 浮動小数点 | 標本化できる LOD 範囲を制限し、鮮明／ぼかしを強制 |
| `maxAnisotropy` | `1`〜`16` | 異方性標本化の上限、`1` で無効 |
| `compare` | なし／`less`、`greater` など | 設定すると比較サンプラーとなり影マップ専用 |

次の JavaScript は用途のまったく異なる二つのサンプラーを作り、テクスチャビューとサンプラーを bind group へ結びます。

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

第一は繰り返し床タイル用で、三種のフィルタがすべて `linear` かつ `maxAnisotropy: 4`。第二はピクセル風 UI アイコン用で、すべて `nearest` かつ `clamp-to-edge` により縁が引き伸ばされたりぼやけたりするのを防ぎます。bind group は WGSL の `@binding(1)` と `@binding(2)` へ資源を対応させます。テクスチャ形式が線形フィルタ非対応の場合（`float32-filterable` 機能を有効にしていない `rgba32float` など）、bind group layout の `sampleType` を `'unfilterable-float'` とし、`non-filtering` サンプラー＋`textureLoad` による手動補間を使わねばなりません。

:::tip[💡 ヒント]
サンプラーは安価で不変なので、用途ごとに少数の共用インスタンス（`tileLinear`、`uiNearest`、`shadowCompare` など）を作って複数材質で再利用しましょう。テクスチャごとに同じパラメータを量産する必要はなく、材質切替は単なる bind group 差し替えになります。
:::

:::warning[⚠️ よくある間違い]
`maxAnisotropy > 1` のとき、WebGPU は `magFilter`、`minFilter`、`mipmapFilter` がすべて `'linear'` であることと、テクスチャが線形フィルタ可能であることを要求します。異方性だけ上げて `nearest` を残すと検証エラーになります。また `compare` を設定すると比較サンプラーになり、通常の `textureSample` ではなく `textureSampleCompare` としか組み合わせられません。
:::

:::example[📝 例題 1：2 × 2 双線形補間を計算する]
**問題**：2 × 2 のテクスチャブロックの四 texel が、左上 0.2、右上 0.6、左下 0.4、右下 0.8 です。標本位置の局所座標が `(s, t) = (0.25, 0.75)`（s 右、t 下）のとき、双線形補間の結果を求めてください。

**ステップ**：

1. まず水平方向：上列 `0.2 + 0.25 × (0.6 - 0.2)`、下列 `0.4 + 0.25 × (0.8 - 0.4)`。
2. 得られた二値を `t = 0.75` で垂直方向に補間する。
3. 単一式 `(1-s)(1-t)·0.2 + s(1-t)·0.6 + (1-s)t·0.4 + s·t·0.8` で検証する。

**解答**：上列 `0.2 + 0.1 = 0.3`、下列 `0.4 + 0.1 = 0.5`。垂直補間 `0.3 + 0.75 × (0.5 - 0.3) = 0.45`。加重検証 `0.75×0.25×0.2 + 0.25×0.25×0.6 + 0.75×0.75×0.4 + 0.25×0.75×0.8 = 0.0375 + 0.0375 + 0.225 + 0.15 = 0.45` で一致します。
:::

:::example[📝 例題 2：UI アイコンと繰り返し床のサンプラーを設計する]
**問題**：プロジェクトに 64 × 64 のピクセル風 UI アイコンと、1024 × 1024 の低角度繰り返し石畳床があります。それぞれアドレスモードと三種フィルタの推奨値と理由を答えてください。

**ステップ**：

1. UI アイコンは縁が鋭く、繰り返さず、隣 texel にぼやされるべきでない → `clamp-to-edge` と全 `nearest`。
2. 石畳は UV が拡大繰り返され視角が傾く → `repeat` と全 `linear`、異方性を有効化。
3. `maxAnisotropy > 1` の事前条件がすべて満たされるか確認する。

**解答**：UI アイコンは `addressModeU/V = 'clamp-to-edge'`、`magFilter = minFilter = mipmapFilter = 'nearest'`、`maxAnisotropy = 1`。石畳床は `addressModeU/V = 'repeat'`、三フィルタすべて `'linear'`、`maxAnisotropy = 8`（`1`〜`16` の範囲で三フィルタが `linear` のため検証条件を満たす）。二つを共用サンプラーとして用意すれば同種の全材質をまかなえます。
:::

:::quiz[🧠 小テスト 5-2]
**1. テクスチャ拡大時、`nearest` と `linear` の主な違いは何ですか。**
- [x] `nearest` は最近 texel を取りモザイク状、`linear` は隣接四 texel を補間して滑らか
- [ ] `nearest` は mipmap を自動生成し、`linear` はしない
- [ ] `linear` は `clamp-to-edge` でしか使えない

> 解説：違いは補間の有無です。`nearest` は硬い縁を保ちピクセル風に、`linear` は連続階調を滑らかにします。

**2. UV が `[0, 1]` を超えたとき最外縁のピクセルを固定繰り返したい場合、どのアドレスモードを選びますか。**
- [x] `clamp-to-edge`
- [ ] `repeat`
- [ ] `mirror-repeat`

> 解説：`clamp-to-edge` は越界座標を縁 texel へクランプします。`repeat` は周期繰り返し、`mirror-repeat` は鏡像反転です。

**3. `maxAnisotropy = 8` のとき WebGPU の検証で要求されるのはどれですか。**
- [x] `magFilter`、`minFilter`、`mipmapFilter` がすべて `'linear'` であること
- [ ] テクスチャサイズが 2 の冪次であること
- [ ] 同時に `compare: 'less'` を設定すること

> 解説：異方性は複数標本を合成するため平滑フィルタが必須で、三つとも `linear` である必要があります。NPOT 制限はなく、比較サンプラーとは無関係です。
:::

## 5-3 mipmap と異方性フィルタ

同じテクスチャを元サイズより小さく縮小すると、単一 mip 層上で一フラグメントが十数個の texel を覆うことがあります。そのうち一、二個だけを標本化すると、物体やカメラが動いたとき高周波模様が激しくちらつきます。これが**エイリアシング（aliasing）**です。**mipmap** は逐次半分にした縮小画像の列を事前に作ります。第 0 層が原寸、第 `i` 層の縦横はおよそ `max(1, floor(size / 2^i))` で、両軸が 1 になるまで続きます。たとえば `1024 × 1024` なら 11 層（0〜10）です。鎖全体のメモリは元画像の約 `4/3` 倍にとどまりながら縮小時の標本帯域を大きく削る、グラフィックスの中でもっとも割の良い投資の一つです。

標本化時、GPU は UV の画面空間偏導関数から足跡を推定し、およそ `λ ≈ log2(max(‖∂uv/∂x‖ · w, ‖∂uv/∂y‖ · h))` で LOD を求めます。`λ = 2.3` なら第 2 層と第 3 層でそれぞれ双線形フィルタを行い、小数部 `0.3` で両層を混合します。これが三線形フィルタの動作で、`mipmapFilter: 'nearest'` で単層だけを選ぶ場合と違い、層切替の「段飛び」痕跡が消えます。

WebGPU のコア API には**組み込みの `generateMipmap()` がありません**。実務の方法は三つです。一つは `toktx`（KTX2 生成）や Basis 圧縮などのオフラインツールでパッキング時に生成する、二つは CPU で層ごとに縮小して `writeTexture` でアップロードする、三つは計算シェーダーで前層へ 2 × 2 box filter を掛け、`textureStore` で次層の `texture_storage_2d` ビューへ書き込んで全流程を GPU 内に留める、です。sRGB テクスチャでは平均前に線形へ変換しないと縮小図が本来より暗くなります。

**異方性フィルタ**（anisotropic filtering）は「足跡が正方形でない」問題を解きます。低角度で見る床では、水平方向の UV 変化が垂直方向より十倍速いこともあります。単一 mip 層は一つの折衷方形平均しか与えないため、ぼやけすぎるか依然としてちらつくかのどちらかになります。`maxAnisotropy`（一般に 4、8、16）を有効にすると、ハードウェアが足跡の長軸に沿って複数回標本化し重み付き合成するため、斜角のテクスチャが鮮明に保たれます。代償は標本回数と帯域の増加です。

| フィルタ組み合わせ | `magFilter` | `minFilter` | `mipmapFilter` | `maxAnisotropy` | 特徴とコスト |
| --- | --- | --- | --- | --- | --- |
| 最近隣 | `nearest` | `nearest` | `nearest` | 1 | 最速・最鋭利、縮小時に激しくちらつく |
| 双線形 mip なし | `linear` | `linear` | `nearest`（または mip なし） | 1 | 拡大は滑らか、縮小は aliasing が残る |
| 三線形 | `linear` | `linear` | `linear` | 1 | 層間が滑らか、汎用既定 |
| 三線形＋異方性 | `linear` | `linear` | `linear` | 4〜16 | 斜視平面でもっとも鮮明、標本コスト高い |

WGSL は LOD を明示制御する三つの標本化関数を用意し、特定場面の微調整や均一性制約の回避に役立ちます。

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

`textureSampleBias` は自動算出 LOD へオフセットを足し、負で鋭く正で柔らかくします。`textureSampleLevel` は LOD を直接指定して導関数を使わないため、非均一分岐や頂点シェーダーでも使えます。`textureSampleGrad` は `(dpdx, dpdy)` を自分で与え、片軸だけ鋭くするなどの独自フットプリントに向きます。`textureSample` と `textureSampleBias` は均一制御フローを要し、フラグメントごとの条件分岐内では WGSL 検証器に拒否される点を覚えておきましょう。

:::tip[💡 ヒント]
床・道路・机上面のような低角度の大平面では `maxAnisotropy` を 4 か 8 にするだけで大部分のぼやけが消えます。16 に上げても効果は逓減する一方で標本コストは増えるため、まずフレーム時間を計測して決めましょう。法線マップと粗さマップも albedo と同じ mip 層数を保ち、遠方で法線と色が異なる解像度から来てライティングが矛盾するのを防いでください。
:::

:::warning[⚠️ よくある間違い]
生成時に `mipLevelCount: 1` としたテクスチャでは LOD > 0 を標本化できず未定義値を読みます。`lodMaxClamp` は範囲を狭めるだけで存在しない mip 層を補うことはできません。もう一つの高頻度ミスは `if (uv.x > 0.5)` のような非均一分岐内で `textureSample` を呼ぶことで、この場合は `textureSampleLevel` または `textureSampleGrad` を使ってください。
:::

:::example[📝 例題 1：mip 鎖の層数とメモリを計算する]
**問題**：`rgba8unorm`（texel あたり 4 バイト）の `1024 × 1024` テクスチャに完全な mipmap 鎖を作ります。総層数と総メモリ量（MiB）を求めてください。

**ステップ**：

1. 層数 `floor(log2(1024)) + 1 = 10 + 1 = 11`。1024、512、…、1 の 11 サイズ。
2. 第 0 層面積 `1024² = 1,048,576` texel。無限幾何級数の面積和は約 `1,048,576 × 4/3 ≈ 1,398,101`、末端切捨てを引いて約 `1,398,100` texel。
3. 4 バイトを掛けて約 `5,592,400` バイト、`1024²` で割って MiB へ換算。

**解答**：11 層、総面積約 1,398,100 texel、総メモリ約 5,592,400 バイト ≈ 5.33 MiB（第 0 層だけの 4 MiB の約 `4/3` 倍）。mipmap は約 33% の追加領域で大幅な帯域・画質改善を買えることが分かります。
:::

:::example[📝 例題 2：遠方の市松床のちらつきを直す]
**問題**：低角度で撮影した市松模様の床が遠方で激しくちらつきます。mipmap は有効なのにぼやけてもいます。調整手順と取捨を順に提案してください。

**ステップ**：

1. `minFilter` と `mipmapFilter` がともに `'linear'` であることを確認し、三線形で層間段飛びを除く。
2. `maxAnisotropy` を 1 から 8 へ上げ、斜足跡の長軸に沿って複数標本化し市松の縁を保つ。
3. まだ柔らかすぎるなら albedo に `textureSampleBias(..., -0.25)` で鋭さを微調整するが、軽いちらつきが戻る恐れに注意。

**解答**：まず三線形 ＋ `maxAnisotropy = 8` が最も均衡の取れた組み合わせで、層間遷移と非正方形足跡を同時に扱えます。`bias` は最後の微調整にとどめ、抗走査の安定性を犠牲にするため異方性の代わりに使うべきではありません。
:::

:::quiz[🧠 小テスト 5-3]
**1. `1024 × 1024` テクスチャの完全な mipmap 鎖は何層（第 0 層含む）ですか。**
- [x] 11 層
- [ ] 10 層
- [ ] 1024 層

> 解説：`floor(log2(1024)) + 1 = 11`、サイズは 1024、512、256、…、1 です。

**2. 「三線形フィルタ」とは何ですか。**
- [x] 層内の双線形フィルタに、隣接する二 mip 層間の線形混合を加えたもの
- [ ] RGB 三チャネルへ個別に線形補間すること
- [ ] 三方向へそれぞれ一度ずつ標本化すること

> 解説：trilinear ＝ 層内 bilinear（2 回）＋ 層間 linear（1 回）で、合計三回の線形補間だからこの名があります。

**3. フラグメントごとの `if (uv.x > 0.5)` 分岐内でテクスチャを標本化するなら、どの関数を使いますか。**
- [x] `textureSampleLevel` または `textureSampleGrad`
- [ ] `textureSample`
- [ ] `textureSampleBias`

> 解説：後二者は暗黙の導関数に依存し均一制御フローを要します。明示的に LOD や勾配を与えれば制約を受けません。
:::

## 5-4 法線マップと材質の組み合わせ

**法線マップ**（normal map）は幾何頂点を一切変えずに、平らな面へ凹凸・刻痕・織目を与えます。格納されるのは**接空間法線**で、各 texel の摂動法線 `(nx, ny, nz)` を `[-1, 1]` から `[0, 1]` へ写して RGB とし、シェーダーが `rgb * 2.0 - 1.0` で単位ベクトルへ戻します。接空間は三軸から成ります。`N` は補間後の幾何法線、`T` は頂点が持つ接線（多くは `vec4` の `w` に handedness の符号を載せる）、`B = cross(N, T) * w` が副接線です。三者が `TBN` 行列をなし、マップから読んだベクトルを世界空間へ変換してライティングへ渡します。補間後の `T` は必ずしも `N` と直交しないため、実装では Gram-Schmidt 直交化を行ってから行列を組みます。

接空間を選ぶのは、同じ法線マップを任意の向きの表面やスキンメッシュ変形へ再利用できるためです。代償は緑チャネルの慣約を守ることで、glTF 2.0 は OpenGL の `+Y`（緑が増えるほど隆起）、一部の DirectX 系ツールは `-Y` を採用し、混用すると凹凸がちょうど反転します。

実際の材質は複数マップを同時に要します。PBR の metallic-roughness ワークフローでは **albedo**（基礎色）、**normal**、**ORM** の三枚が中核で、必要なら emissive を足します。ORM は三つの純量データを一枚の RGB へ詰めます。`R` ＝ 環境遮蔽（AO）、`G` ＝ 粗さ、`B` ＝ 金属度です。三枚のグレースケールへ分けるよりテクスチャ数と標本帯域を三分の一に抑えられます。さらに `baseColorFactor`、`roughness`、`metallic`、`normalScale` などの定数係数を掛け合わせ、同じ一枚組から複数の材質実例を派生させ、切替は bind group 差し替えだけで済ませられます。

色彩空間はもっとも誤りやすい環です。albedo と emissive は人が目で選ぶ sRGB 色なので `'rgba8unorm-srgb'` などの sRGB 形式で作成し、標本化時にハードウェアへ自動で線形変換させます。法線と ORM は色ではなくデータなので `'rgba8unorm'` などの線形形式が必須です。法線マップを誤って sRGB にすると `rgb * 2 - 1` で解いたベクトルが非線形に歪み、ライティング方向まで誤ります。

| テクスチャ／チャネル | 内容 | 色彩空間 | 推奨形式 |
| --- | --- | --- | --- |
| albedo RGB(A) | 基礎反射色、`baseColorFactor` を掛けられる | sRGB | `rgba8unorm-srgb` |
| normal RGB | 接空間法線、`rgb * 2 - 1` で復号 | 線形 | `rgba8unorm` |
| ORM R | 環境遮蔽 AO（0 = 全遮蔽、1 = なし） | 線形 | `rgba8unorm` |
| ORM G | 粗さ、`roughness` 係数を掛ける | 線形 | `rgba8unorm` |
| ORM B | 金属度、`metallic` 係数を掛ける | 線形 | `rgba8unorm` |
| emissive RGB | 自発光色 | sRGB | `rgba8unorm-srgb` |

次のフラグメントシェーダーは albedo・normal・ORM の三枚を簡略化した GGX PBR 表面へ組み上げます。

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

シェーダーはまず `T` を `N` に対して Gram-Schmidt 直交化し、`B` を求めて `tbn` を組み、法線マップを復号して `normalScale` を適用します。続いて albedo と ORM を標本化し、`orm.g * mat.roughness` を粗さ、`orm.b * mat.metallic` を金属度として、GGX 分布項 `D` とフレネル項 `F` で拡散・鏡面を計算し、`ao` で環境光を調整します。三枚が同じ `texSampler` を共有するため、フィルタと異方性の設定が揃い、束縛点と状態切替も節約できます。

:::tip[💡 ヒント]
`GPUTexture` はデータ性質で形式を選びましょう。albedo と emissive は `-srgb` 付き、法線と ORM は `-srgb` なしの線形形式。同系統の材質は sampler と bind group layout を共有し、切替は bind group だけ差し替えてパイプライン再検証を避けます。
:::

:::warning[⚠️ よくある間違い]
補間後の `T` と `N` は厳密には直交しないため、直交化と正規化を省くと曲面の継ぎ目で法線が歪みます。`worldTangent.w` の handedness 符号を逆にすると `B` が反転して隆起が窪みに見えます。さらに normal や ORM へ sRGB を誤用すると系統的な明るさと方向の誤差が生じるため、albedo とは分けて設定してください。
:::

:::example[📝 例題 1：法線マップから摂動後の法線を求める]
**問題**：補間後の幾何法線 `N = (0, 0, 1)`、接線 `T = (1, 0, 0)`、handedness `w = +1`。法線マップのある texel から復号された接空間法線が `t = (0.4, 0.2, 0.8944)` です。(1) その texel の 8-bit RGB 符号化値、(2) TBN 変換後の世界空間法線 `Np` を求めてください。

**ステップ**：

1. `t` が単位ベクトルか確認：`0.4² + 0.2² + 0.8944² ≈ 0.16 + 0.04 + 0.8 = 1`。
2. 符号化式 `rgb = (t + 1) / 2` に 255 を掛けて四捨五入。
3. `B = cross(N, T) * w = cross((0,0,1), (1,0,0)) = (0,1,0)`、次に `Np = t.x·T + t.y·B + t.z·N`。

**解答**：(1) `rgb = (0.7, 0.6, 0.9472)`、255 倍で約 `(179, 153, 242)`。(2) `Np = 0.4·(1,0,0) + 0.2·(0,1,0) + 0.8944·(0,0,1) = (0.4, 0.2, 0.8944)` で、すでに単位化されているためそのままライティングへ使えます。`w` を誤って `-1` にすると `B = (0,-1,0)` となり `Np` の y 成分が反転して凹凸が逆転します。
:::

:::example[📝 例題 2：一枚組のテクスチャから三材質を派生させる]
**問題**：一つのレンダリングパイプラインの下で、煉瓦壁・木・錆びた金属の三表面を作りたい。テクスチャ予算は albedo 一枚組・normal 一枚・ORM 一枚です。uniform 係数と bind group だけで実現する方法を説明してください。

**ステップ**：

1. `MaterialParams` 構造と bind group layout は不変とし、材質ごとに異なる `baseColorFactor`、`roughness`、`metallic`、`normalScale` を入れた uniform バッファを用意する。
2. 三材質で `normalTex`、`ormTex`、`texSampler` を共有する。albedo も共有して `baseColorFactor` で染色するか、その束縛点のビューだけ差し替える。
3. 描画時は `setPipeline` を一度だけ呼び、オブジェクトごとに該当材質の bind group へ `setBindGroup` で切り替える。

**解答**：パイプラインは一度生成するだけで、材質差はすべて bind group 内の uniform とテクスチャビューが担います。たとえば煉瓦は `roughness = 1.0, metallic = 0.0`、錆び金属は `roughness = 0.7, metallic = 0.6` で `baseColorFactor` を赤茶に寄せる、といった具合です。シェーダー再コンパイルも頻繁なパイプライン状態切替も不要で、リアルタイム描画の重要な実務です。
:::

:::quiz[🧠 小テスト 5-4]
**1. 法線マップの RGB はどう復号して接空間法線にしますか。**
- [x] `rgb * 2.0 - 1.0`
- [ ] `rgb / 255.0` をそのまま使う
- [ ] `normalize(rgb + 1.0)`

> 解説：テクスチャが `[-1, 1]` を `[0, 1]` へ写しているため、復号は逆の `rgb * 2 - 1` で、各軸の拡大後に再正規化します。

**2. `N` と `T` が分かっているとき、副接線 `B` の正しい計算は？**
- [x] `cross(N, T) * worldTangent.w`
- [ ] `cross(T, N)` で `w` は無視
- [ ] `N + T` を正規化

> 解説：`cross(N, T)` が両者に直交する方向を与え、handedness `w`（通常 ±1）を掛けてテクスチャの緑チャネル慣約に合わせます。

**3. albedo と normal の形式選択として正しいのは？**
- [x] albedo は sRGB、normal は線形
- [ ] 両方 sRGB にして色彩空間を統一する
- [ ] 両方線形にし標本化後に手動で sRGB へ戻す

> 解説：albedo は色なのでハードウェアに sRGB→線形変換させます。normal はベクトルデータで、sRGB 復号を掛けると非線形に歪み誤ったライティングになります。
:::

:::try[🧪 やってみよう]
`512 × 512` の石畳テクスチャを床平面へ 8 倍平鋪し、低角度から観察しながら三組のサンプラー設定を順に切り替えてください。(1) `nearest` で mip なし、(2) `linear` ＋ 三線形、`maxAnisotropy = 1`、(3) 同じ三線形で `maxAnisotropy = 8`。遠方の市松縁のちらつきと鮮明さを記録し、mipmap と異方性フィルタがそれぞれ何を担うか実感してください。
:::

:::challenge[🔥 チャレンジ問題]
`1024 × 1024` の albedo テクスチャに対し、2 × 2 box filter を層ごとに掛けて完全な mipmap 鎖を生成する計算シェーダーを書いてください（入力が sRGB ならまず線形へ変換してから平均し、該当形式で書き戻す）。続いて法線マップと ORM チャネル詰め合わせを組み合わせて GGX PBR 材質を完成させ、斜視床で `maxAnisotropy = 1` と `8` の画質差とフレーム時間コストを比較してください。
:::

:::key[🔑 用語カード]
**UV**：頂点がテクスチャ上のどこに対応するかを表す二次元座標。**texel**：テクスチャ解像度の一記憶マス。**UV 島／アトラス**：三次元表面を重ならない二次元領域へ展開すること。**サンプラー（sampler）**：アドレスモードとフィルタ規則を封じた不変状態。**双線形フィルタ（bilinear）**：隣接四 texel を補間すること。**三線形フィルタ（trilinear）**：層内双線形＋層間線形混合。**mipmap**：逐次半分にした縮小画像の鎖。**異方性フィルタ**：非正方形の足跡に沿って複数標本化し斜視の鮮明さを保つ。**TBN**：接線・副接線・法線から成る接空間基底。**法線マップ**：接空間の摂動法線を RGB で符号化したテクスチャ。**ORM**：AO・粗さ・金属度を RGB へ詰めた材質テクスチャ。**sRGB**：演算前に線形へ変換すべき色空間。
:::

:::exam[🏆 大テスト：第 5 章]
**1. WebGPU で UV `(0, 0)` はテクスチャのどの位置に対応しますか。**
- [x] 左上角
- [ ] 左下角
- [ ] 中心

> 解説：WebGPU の原点は左上で `v` が下へ増え、OpenGL と逆です。

**2. `512 × 512` で texel 中心を `(i + 0.5) / 512` とする理由は？**
- [x] 標本をマス境界ではなく中心へ落とすため
- [ ] テクスチャサイズを 2 の冪次に強制するため
- [ ] UV を `[0, 1]` の外へ強制するため

> 解説：半マスの調整で texel 中心へ揃え、境界標本化の曖昧さを避けます。手計算 UV の根拠にもなります。

**3. `addressModeU/V = 'clamp-to-edge'` の挙動は？**
- [x] `[0, 1]` を超える座標は最外縁 texel を固定して取る
- [ ] 越界時に周期的へ繰り返す
- [ ] 越界時に毎回向きを反転する

> 解説：`clamp-to-edge` は縁へクランプします。`repeat` は繰り返し、`mirror-repeat` は鏡像反転です。

**4. 次のうちサンプラーが担当しない設定はどれですか。**
- [x] 頂点バッファの stride と属性オフセット
- [ ] `magFilter` と `minFilter`
- [ ] `addressModeU` と `maxAnisotropy`

> 解説：サンプラーは標本化とフィルタ状態を管理します。頂点レイアウトは `GPUVertexBufferLayout` が決めます。

**5. ピクセル風 UI アイコンを鋭く繰り返しなしで保つ組み合わせは？**
- [x] `nearest` フィルタ＋`clamp-to-edge`
- [ ] `linear` フィルタ＋`repeat`
- [ ] `maxAnisotropy = 16`＋`mirror-repeat`

> 解説：`nearest` が硬い縁を保ち、`clamp-to-edge` が越界時の繰り返しや縁の引き伸ばしを防ぎます。

**6. `256 × 256` テクスチャの完全な mipmap 鎖は何層ですか。**
- [x] 9 層
- [ ] 8 層
- [ ] 256 層

> 解説：`floor(log2(256)) + 1 = 9`、サイズは 256、128、…、1 です。

**7. 単一 mip 層の選択と比べた三線形の主な改善は？**
- [x] 隣接二層を混合して層切替の段飛びを消す
- [ ] mipmap なしで完全に抗走査できる
- [ ] 標本回数を 1 回に減らす

> 解説：`mipmapFilter: 'linear'` が小数 LOD に応じて二層を混ぜ、滑らかに遷移させます。

**8. 低角度の斜視床がぼやけるときのもっとも直接的な改善パラメータは？**
- [x] `maxAnisotropy` を上げる（4 や 8）うえで三フィルタをすべて `linear` にする
- [ ] `magFilter` を `nearest` に変える
- [ ] mipmap を切って `lodMaxClamp = 0` にする

> 解説：斜視足跡は非正方形で、異方性が長軸に沿って複数標本化し細部を保ちます。検証条件として三フィルタが `linear` 必須です。

**9. 復号後の法線マップを TBN 行列で変換する目的は？**
- [x] 接空間法線を世界空間へ移してライティング計算に使う
- [ ] sRGB 色を線形へ変換する
- [ ] UV を画面座標へ変える

> 解説：TBN（`T`、`B`、`N`）が接空間から世界空間への基底変換を行います。

**10. 材質テクスチャの色彩空間について正しい記述はどれですか。**
- [x] albedo は sRGB、normal と ORM は線形
- [ ] 全テクスチャを sRGB に統一する
- [ ] normal を sRGB、albedo を線形にする

> 解説：albedo はハードウェアが sRGB→線形へ変換する色、normal と ORM はベクトル・純量データで sRGB を掛けると数値が歪みライティングが壊れます。
:::
