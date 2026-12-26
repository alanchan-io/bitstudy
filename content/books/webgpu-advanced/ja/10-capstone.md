---
title: '統合プロジェクト：GPU 駆動のリアルタイムシーン'
order: 10
level: 3
minutes: 22
summary: '本書の学びを一つの動作するリアルタイムシーンへ統合する。実例化資源と bind group の階層を設計し、テクスチャと PBR 風ライティングのパイプラインを実装し、計算シェーダーで粒子を駆動し、最後に timestamp query でボトルネックを特定して性能検収を完了する。'
---

:::note[📌 この章のポイント]
前九章では WGSL、頂点・フラグメントシェーダー、ライティング、テクスチャ、メモリ配置、計算シェーダー、性能分析を個別に扱いました。この章ではそれらを一つの完全なプロジェクトへ収めます。GPU が主導する「浮遊結晶プラザ」で、数千のインスタンス化結晶、テクスチャと法線マップによるライティング、計算シェーダーが更新する粒子系統を組み立てます。まず資源と bind group の階層を設計し、次に描画と計算の二本のパイプラインを実装し、最後に感覚ではなく計測データで性能検収を行います。読み終えれば、構造が明快で拡張可能な WebGPU リアルタイム応用を独力で設計・交付できるはずです。
:::

## 10-1 プロジェクト構成と資源計画

統合プロジェクトがもっとも失敗しやすいのは、特定のシェーダーが書けないことではなく、資源を先に計画せず途中で「バッファが足りない」「bind group を毎フレーム作り直している」「計算と描画が同じメモリを奪い合っている」と気づくことです。したがって第一歩は**目標を検証可能な条件として書き出す**ことです。1080p で安定 60 fps（1 フレーム 16.67 ms 予算）、少なくとも 4096 インスタンスと 65,536 粒子に対応、初期化後は描画ループで GPU 資源を一切確保しない、という数字があれば、以降のすべての設計判断に根拠が生まれます。

シーンは三つの pass に分けて順に実行します。まず計算 pass が粒子位置を更新し、次に主描画 pass が実例化結晶と地面を（深度テストを有効にして）描き、任意の後処理 pass がトーンマッピングと明るさ調整を行います。データフローは一方通行で、計算 pass の出力は描画 pass の入力になるだけで描画結果を読み戻さないため、pass 間の追加同期は不要で読み書き衝突も避けられます。

| Pass | 入力資源 | 出力資源 | 主な用途 |
| --- | --- | --- | --- |
| Compute | 全域 uniform、粒子元バッファ | 粒子先バッファ（ping-pong） | 位置・速度・寿命の更新 |
| Main Render | 実例バッファ、albedo／normal テクスチャ、サンプラー、深度 | カラーアタッチメント（HDR または `rgba8unorm`） | 4096 実例と地面の描画 |
| Post（任意） | 主描画カラーアタッチメント | スワップチェーンテクスチャ | トーンマッピング、露出、微かなブルーム |

資源計画の核心は**寿命による階層化**です。初期化時に一度だけ作り以後は束縛するだけで再生成しないもの：パイプライン、bind group layout、テクスチャ、サンプラー、固定長 storage バッファ。毎フレーム更新するのは全域 uniform（視角行列、光源方向、時刻、delta time）と ping-pong 粒子のどちらの bind group を有効にするかだけです。この階層は第 9 章の「bind group 重用」原則そのもので、更新頻度の近いデータを同じ bind group にまとめれば、ほとんどの束縛はアニメーション全体で不変のままです。

| 資源 | 型・形式 | サイズ／数量 | 更新頻度 |
| --- | --- | --- | --- |
| SceneUniforms | uniform バッファ | 112 バイト | 毎フレーム一度 `queue.writeBuffer` |
| InstanceBuffer | storage バッファ | 64 バイト × 4096 = 256 KiB | 初期化時のみ（または稀に更新） |
| ParticleA／B | storage バッファ | 32 バイト × 65,536 × 2 = 4 MiB | 毎フレーム compute が交互に書き込み |
| Albedo／Normal | `rgba8unorm-srgb`／`rgba8unorm` | 1024 × 1024 | 初期化時にアップロード |
| Depth | `depth24plus` | キャンバスと同サイズ | 毎フレーム消去 |

配置（アラインメント）も軽視できません。WGSL で `mat4x4<f32>` の配置とサイズはともに 64 バイト、`vec4<f32>` は 16 バイトです。四欄を順に並べると 64 + 16 + 16 + 16 = 112 バイトで、ちょうど 16 の倍数となり Padding の罠はありません。実例データはあえて uniform ではなく storage バッファへ置きます。64 バイト × 4096 = 256 KiB は WebGPU 既定の `maxUniformBufferBindingSize`（64 KiB）を超えますが、storage 束縛にはこの上限がなく、頂点シェーダーで `@builtin(instance_index)` によるランダムアクセスが可能なためです。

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

三つの bind group の分担は明快です。group(0) は毎フレーム更新する全域 uniform、group(1) は不変のテクスチャとサンプラー、group(2) は実例配列。描画パイプラインは三つを一括で束縛し、計算パイプラインは group(0) を共有しつつ自前の group(1) で粒子の元・先バッファを束縛します。両パイプラインが明示的な `pipelineLayout` を使うため、シェーダーと JavaScript の間に共通の束縛契約ができ、後でテクスチャを追加しても対応する layout を一箇所直すだけで済みます。

:::tip[💡 ヒント]
すべての bind group・パイプライン・テクスチャを初期化時に生成して `assets` オブジェクトへ格納しましょう。描画ループは `writeBuffer`、`setBindGroup`、`draw` だけになり、GPU 確保の負荷が減るだけでなく「毎フレーム資源解放を忘れる」メモリリークの余地そのものが消えます。
:::

:::warning[⚠️ よくある間違い]
二つの代表的な失誤です。一つは storage バッファの `usage` に `COPY_DST` を付け忘れ、初期化時のデータアップロードで検証に失敗すること。もう一つは同じ粒子バッファを compute の読み取りと書き込みの両方へ束縛することです。WebGPU は同一 pass 内で重なる書き込み可能束縛を禁じるため、必ず二つのバッファを交互に使い毎フレーム末に bind group を入れ替えてください。
:::

:::example[📝 例題 1：SceneUniforms のサイズと配置を計算する]
**問題**：全域 uniform が `viewProj: mat4x4<f32>`、`lightDir: vec4<f32>`、`cameraPos: vec4<f32>`、`params: vec4<f32>` を含みます。CPU 側で確保すべきバイト数を求め、WGSL の 16 バイト配置規則に合うことを確認してください。

**ステップ**：

1. `mat4x4<f32>`：16 個の f32、配置 16、サイズ 64、開始オフセット 0。
2. 一つ目の `vec4<f32>`：配置 16、サイズ 16、オフセット 64。
3. 二つ目・三つ目の `vec4<f32>`：オフセット 80 と 96、各 16 バイト。
4. 合計 64 + 16 + 16 + 16 = 112 バイト。112 ÷ 16 = 7 で 16 の倍数、Padding 不要。

**解答**：112 バイトを確保します（`Float32Array(28)` で 28 × 4 = 112）。全欄のオフセット 0、64、80、96 がいずれも 16 の倍数で uniform 配置規則を満たします。`mat4x4` と `vec3` を混在させると 4〜12 バイトの Padding が入り CPU と GPU の配置がずれ得ます。
:::

:::example[📝 例題 2：実例データの記憶クラスを選ぶ]
**問題**：4096 個の実例を各 64 バイトで格納します。uniform と storage のどちらを使うべきか、必要サイズとともに答えてください。

**ステップ**：

1. 総量：4096 × 64 = 262,144 バイト = 256 KiB。
2. 上限比較：WebGPU 既定の `maxUniformBufferBindingSize` は 65,536 バイト（64 KiB）で、256 KiB はその四倍。
3. アクセス要件：頂点シェーダーは `@builtin(instance_index)` で要素へアクセスする。storage は実行時の動的添字を支援し、VERTEX 段階では `read-only-storage` として使える。
4. usage 確認：`STORAGE | COPY_DST`。

**解答**：storage バッファを 262,144 バイトで使い、`GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST` を設定して WGSL では `var<storage, read> instances : array<Instance>` と宣言します。無理に uniform へ入れると複数 bind group へ分割する必要があり、切替コストだけが増えます。
:::

:::quiz[🧠 小テスト 10-1]
**1. なぜ実例配列は uniform より storage バッファに向いていますか。**
- [x] 総量が uniform 束縛上限を超え、storage は頂点段階でのランダム索引を支援するため
- [ ] uniform バッファは頂点シェーダーで読めないため
- [ ] storage バッファには usage 旗標が不要だから

> 解説：256 KiB は既定 64 KiB の uniform 上限を超えます。storage にはその制限がなく、`var<storage, read>` を実例添字で頂点シェーダーから参照できます。

**2. テクスチャとサンプラーを group(1)、全域 uniform を group(0) に置く主な利点は？**
- [x] 更新頻度で階層化し、不変の束縛をアニメーション全体で再利用できるため
- [ ] bind group layout を省略できるため
- [ ] テクスチャが自動で mipmap を生成するため

> 解説：毎フレーム変わる資源とほぼ不変の資源を分ければ、毎フレーム更新するのは単一 uniform だけで済み、bind group 重用の原則にかないます。

**3. `SceneUniforms` が 112 バイトであることは何を意味しますか。**
- [x] 16 バイト配置を満たしており追加 Padding が不要である
- [ ] 使用前に 128 バイトへ詰める必要がある
- [ ] 配置規則は storage バッファにしか適用されない

> 解説：112 は 16 の倍数で各欄オフセットも 16 の倍数なため、CPU の Float32Array と GPU 配置が完全一致します。
:::

## 10-2 描画パイプラインとライティングの実装

資源が揃ったら描画パイプラインを接続します。頂点シェーダーはローカル頂点を各実例の回転・縮放・平行移動で世界座標へ移し、`viewProj` を掛けてクリップ空間へ送るとともに、世界位置・法線・UV・実例色をフラグメントへ渡します。鍵となるのは、法線は実例の回転に合わせて変換しなければならないが、非均一縮放を含む model 行列を直接掛けてはならないことです。本プロジェクトの実例は等比例縮放と Y 軸回転のみなので、回転行列で法線を変換して正規化すれば十分です。後で非均一縮放を加えるなら model の逆転置（normal matrix）を補ってください。

フラグメントシェーダーは第 4 章のライティングと第 5 章のテクスチャを合体させます。まず albedo を標本化して実例色を掛け、画面空間導関数 `dpdx`／`dpdy` から接空間基底（TBN）を組み、法線マップの RGB を `[0,1]` から `[-1,1]` へ戻して世界空間へ変換します。ライティングは環境光＋Lambert 拡散＋Blinn-Phong 鏡面の組み合わせで、最後に ACES 近似曲線でトーンマッピングしハイライトが真っ白に飛ぶのを防ぎます。PBR のエネルギー感覚を保ちつつ完全な GGX と IBL を一度に導入しない、統合プロジェクトの出発点に適した構成です。

| ライティング項 | 計算式 | 視覚効果 |
| --- | --- | --- |
| 環境光 | `0.08 * albedo` | 背光面の死黒を防ぎ間接光を模す |
| 拡散 | `max(dot(N, L), 0) * albedo` | 主な明暗と体積感 |
| 鏡面 | `pow(max(dot(N, H), 0), 64) * 0.6` | 高光点、H は L と V の半向量 |
| トーンマッピング | `aces(ambient + diffuse + spec)` | 動的範囲を圧縮し亮部細部を保つ |

パイプライン記述子は計画済み資源を接続します。`vertex.buffers` は位置・法線・UV の `arrayStride` と `@location` を定義し、`depthStencil` は `format: 'depth24plus'`、`depthWriteEnabled: true`、`depthCompare: 'less'`、`primitive.cullMode: 'back'` で背面フラグメントを半分削り、`fragment.targets` の形式はスワップチェーンと一致させます。`@builtin(instance_index)` は vertex buffer へ列挙する必要がなく、WebGPU が `drawIndexed(..., instanceCount)` ごとに自動で増分します。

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

強調したい詳細があります。接線基底に用いる `dpdx`／`dpdy` は**均一な制御フロー**で呼ばねばならず、フラグメントデータに依存する `if` の中に包んではなりません。さもなければ隣接ピクセルの導関数が無効になります。また albedo を sRGB 形式でアップロードすればハードウェアが標本化時に自動で線形へ変換しライティングが物理的に正しくなります。線形計算の結果を sRGB スワップチェーンへ出力する際は、形式変換が二重に掛かっていないか確認してください。二重なら絵が明るくなりすぎるか暗くなりすぎます。

:::tip[💡 ヒント]
ライティングのデバッグでは、まず `fs_main` を一時的に `vec4f(N * 0.5 + 0.5, 1.0)` を返すようにして法線を RGB 可視化してください。実例を回転させても色が変わらないなら、十中八九頂点シェーダーで法線の回転を忘れており、光源設定ではありません。
:::

:::warning[⚠️ よくある間違い]
albedo を `rgba8unorm` で作りながらシェーダーで sRGB 色として扱うと中間調が明るくなり対比が歪みます。正しくは `rgba8unorm-srgb` を選ぶ（あるいはシェーダー内で `pow(c, 2.2)` を行う）ことです。もう一つはフラグメントでベクトル正規化を忘れることで、補間後の `N` が長さ 1 未満となり `dot(N, L)` が全体的に暗くなります。
:::

:::example[📝 例題 1：あるフラグメントの明るさを手計算する]
**問題**：`N = (0, 1, 0)`、`L = (0.6, 0.8, 0)`、`V = (0, 1, 0)`、`albedo = (0.8, 0.2, 0.2)`、環境係数 0.08、鏡面指数 64・係数 0.6 のとき、トーンマッピング前の RGB を求めてください（小数第二位を四捨五入）。

**ステップ**：

1. `N`、`L`、`V` はいずれも単位ベクトル。`H = normalize(L + V) = normalize(0.6, 1.8, 0) ≈ (0.316, 0.949, 0)`。
2. `ndl = max(dot(N, L), 0) = 0.8`、`ndh = max(dot(N, H), 0) ≈ 0.949`。
3. 環境光 `= 0.08 × (0.8, 0.2, 0.2) = (0.064, 0.016, 0.016)`。
4. 拡散 `= 0.8 × (0.8, 0.2, 0.2) = (0.64, 0.16, 0.16)`。
5. 鏡面 `= 0.949^64 × 0.6 ≈ 0.0349 × 0.6 ≈ (0.021, 0.021, 0.021)`。
6. 合計 `(0.725, 0.197, 0.197) ≈ (0.73, 0.20, 0.20)`。

**解答**：トーンマッピング前は約 `(0.73, 0.20, 0.20)`。ACES 曲線を通すと赤チャネルがわずかに圧縮され高光の層が残ります。拡散が物体色を主導し、鏡面は `H` が `N` に近いときだけ目立つことが分かります。
:::

:::example[📝 例題 2：回転してもライティングが追従しない不具合を診断する]
**問題**：結晶が Y 軸で回転するのに亮面が世界の同じ側に固定され、法線が回っていないように見えます。段階的に特定し修正してください。

**ステップ**：

1. フラグメント出力を `N * 0.5 + 0.5` に変え、法線色が回転とともに変化するか観察する。
2. 変化しなければ `vs_main` を調べ、`nrm` をそのまま出力して `pos` だけ回転させていないか確認する。
3. 修正：`nrm` にも `pos` と同じ Y 軸回転（コードの `rn`）を適用してから `normalize` する。
4. 将来非等比例縮放を導入するなら、normal matrix（model 3×3 部分の逆転置）を別途渡して法線を変換する。

**解答**：原因は頂点シェーダーが位置だけを回転し法線を回転していなかったことです。`rn` を追加すれば法線が実例とともに回り亮面も移動します。normal matrix を使えば非均一縮放でも法線が歪まずに済みます。
:::

:::quiz[🧠 小テスト 10-2]
**1. Blinn-Phong の半向量 H はどう求めますか。**
- [x] `normalize(L + V)`、光源方向と視線方向の単位化和
- [ ] `cross(L, V)`、二ベクトルの外積
- [ ] `normalize(N - L)`、法線から光源方向を引く

> 解説：H は L と V の角二分線で、`pow(max(dot(N, H), 0), shininess)` が `reflect` より安定かつ低コストに鏡面反射を近似します。

**2. TBN 構築の `dpdx`／`dpdy` をフラグメント依存の `if` 内へ置けない理由は？**
- [x] 導関数演算には均一制御フローが必要で、分岐により隣接フラグメントの導関数が無効になるため
- [ ] WGSL が関数内のあらゆる `if` を禁じているため
- [ ] テクスチャが自動で最近隣フィルタへ切り替わるため

> 解説：画面空間導関数は 2×2 ピクセル quadruple で共同計算されるため、レーンが別分岐へ進むと結果は未定義です。

**3. 実例が非均一縮放を持つとき、法線はどう変換しますか。**
- [x] model 行列 3×3 部分の逆転置（normal matrix）を掛けてから正規化する
- [ ] model 行列をそのまま掛ける
- [ ] 変換せずローカル法線をそのまま使う

> 解説：非均一縮放は接線と法線の夾角を変えるため、逆転置だけが法線を変形後の表面に直交させ続けます。
:::

## 10-3 計算シェーダーが駆動する動的効果

4096 実例の回転と 65,536 粒子の位置を毎フレーム CPU で計算してアップロードすると、`writeBuffer` と JavaScript ループだけでかなりのフレーム時間を食い、データはメモリ境界を越える必要があります。動的効果を GPU の計算シェーダーへ移せばデータは常にビデオメモリ内に留まり、CPU が毎フレーム書くのは小さな `params`（`dt`、`time`）と `dispatchWorkgroups` の発行だけです。これは第 7、8 章の「状態更新を GPU に留める」考え方の具体化です。

粒子系統は**ping-pong バッファ**を使います。`src` は前フレーム状態を `var<storage, read>` で読み、`dst` は新状態を `var<storage, read_write>` で書き、次フレームで役割を入れ替えます。同一 pass 内の読み書き衝突を避けつつ、速度・位置の積分に必要な完全な前フレーム資料を保持できます。各 workgroup は 64 invocation で硬体 wavefront（NVIDIA warp 32、AMD wave 64 の倍数）に沿い、65,536 粒子はちょうど `65536 / 64 = 1024` 個の workgroup、既定 `maxComputeWorkgroupsPerDimension` 65,535 を大きく下回るため一次元 dispatch で足ります。

| 比較軸 | CPU アニメーションループ | GPU 計算シェーダー |
| --- | --- | --- |
| データ移動 | 毎フレーム状態一括アップロード | 状態は端末内に留め時間引数だけ送る |
| 並列度 | メインスレッドと少数 worker に限定 | 数千スレッドが同時更新 |
| 適切な規模 | 数十〜数百物件 | 数万〜数百万粒子 |
| デバッグ難度 | ブレークポイントと数値印字が可能 | バッファ読み戻しや可視化が必要 |

コードで `dt` に `clamp(scene.params.x, 0.0, 0.05)` を掛けているのは実務上きわめて重要な防線です。ユーザーが別タブへ移って戻る、あるいはデバッガで長時間停止すると `dt` が数秒に跳ね上がり、位置積分がシーン外へ飛び、速度が暴走し、最悪 NaN が発生します。一步あたり 50 ms の上限と寿命満了時の重生処理を組み合わせれば、数フレーム後には自然に安定を取り戻せます。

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

粒子更新に invocation 間の通信が必要なら、群れ平均速度の統計や前缀和には第 7 章の `var<workgroup>` と `workgroupBarrier()` を使います。各 invocation が局所結果を共有配列へ書き、バリアで完了を確認してから指定スレッドが還元します。バリアの前後では全 invocation が到達しなければならず、一部だけが通る分岐へは置けません。一方「複数スレッドが同じ位置を加算・計数する」場合は共有メモリではなく `atomicAdd` を使ってください。本プロジェクトの粒子は互いに独立なためバリアは不要で、同期コストがもっとも安い設計です。

:::tip[💡 ヒント]
`workgroup_size` は 64 か 128、dispatch 数は `ceil(count / 64)` とし、`if (i >= arrayLength(&dst)) { return; }` で余分なスレッドを止めましょう。粒子数が 64 の倍数でなくても越界せず、硬体の実行幅にも適合します。
:::

:::warning[⚠️ よくある間違い]
同じ `GPUBuffer` を一つの compute pass で `src` と `dst` の両方へ束縛することです。`read` と `read_write` に分けても束縛が重なるため WebGPU は検証エラーを出します。また `dt` を制限しないとタブ復帰後に積分步長が過大となり粒子がすべて視野外へ飛ぶため、clamp を入れ、デバッグ時はまず `dt = 1/60` 固定で初期値を確認してください。
:::

:::example[📝 例題 1：dispatch 数を計算する]
**問題**：粒子総数 65,536、`@workgroup_size(64)`、`maxComputeWorkgroupsPerDimension` = 65,535 です。必要な workgroup 数はいくつでしょうか。粒子数が 200,000 に増えたらどうしますか。

**ステップ**：

1. 65,536 ÷ 64 = 1024 で割り切れるため `dispatchWorkgroups(1024)` で全粒子を覆える。
2. 1024 < 65,535 なので一次元 dispatch は合法。
3. 200,000 なら `ceil(200000 / 64) = 3125`、依然 65,535 未満で一次元可。
4. 10,000,000 なら一次元 156,250 個で上限超過。二次元 `dispatchWorkgroups(1024, 153)` とし、`gid.y * 1024 + gid.x` で全域索引を計算して総数との境界チェックを入れる。

**解答**：65,536 粒子には 1024 個の workgroup。大規模化したら多次元 dispatch と線形化索引＋境界チェックで単一軸 65,535 の制限を突破できます。
:::

:::example[📝 例題 2：粒子がときどき無限遠へ飛ぶ不具合を排查する]
**問題**：シーンを数分動かすと、少数の粒子が消えたり異常に明るい点が現れます。体系的な排查手順を提案してください。

**ステップ**：

1. `dt` を確認：毎フレーム `params.x` を記録し、タブ切替や一時停止後に数秒の巨大な步长が入っていないか見る。まず 0.05 へ clamp して再測。
2. 初期化を確認：全粒子の `posLife`、`velSeed` が有限値で、未初期化メモリが巨大浮動小数点として読まれていないか確かめる。
3. 除算と正規化を確認：本例では距離除算がないが、引力などを足すなら距離ゼロで無限大にならぬよう注意。
4. 隔離検証：一時的に `dt = 1/60` 固定で問題が消えれば時間步长が原因。clamp 範囲を段階的に広げて臨界値を探す。

**解答**：もっとも可能性が高いのは制限なき `dt` による明示オイラー積分の発散、または初期化残留の不正値です。`clamp(dt, 0, 0.05)`、バッファの完全初期化、固定 `dt` との対照試験で原因を特定・除去できます。
:::

:::quiz[🧠 小テスト 10-3]
**1. 粒子系統に ping-pong 二つの storage バッファが必要なのはなぜですか。**
- [x] 同一 pass で同じバッファを読み書きして検証エラーや競態になるのを避け、前フレーム状態を保つため
- [ ] 一つのバッファに `vec4` が入らないため
- [ ] テクスチャを同時に二回標本化するため

> 解説：WebGPU は重なる書き込み可能束縛を禁じ、積分には完全な前フレーム状態が要ります。二つを交互に使えば安全に「読み旧・書き新」ができます。

**2. 65,536 粒子、`workgroup_size(64)` なら必要な workgroup 数は？**
- [x] 1024
- [ ] 64
- [ ] 65,536

> 解説：65,536 ÷ 64 = 1024 で、一次元上限 65,535 を下回るため一次元 dispatch で足ります。

**3. `workgroupBarrier()` を `atomicAdd` ではなく使うべきなのはどんなときですか。**
- [x] 同一 workgroup の全 invocation が共有メモリへの書き込みを終えてから次の段階へ揃って進む必要があるとき
- [ ] 二スレッドが同一の全域カウンタを変更するとき
- [ ] 粒子を自動で重生させたいとき

> 解説：バリアは workgroup 内の段階同期、複数スレッドによる同一位置への加算は atomic 操作、と用途が異なります。
:::

## 10-4 性能調校と成果検収

最後の節で「動く」を「安定して速く動く」へ昇華させます。調校の第一歩は常に計測であり、直感でのコード変更ではありません。WebGPU の任意機能 `timestamp-query` を `requiredFeatures` に加え、各 pass 記述子へ `timestampWrites` を設定すれば、GPU 側で各 pass の開始・終了時刻をナノ秒単位で記録できます。二時刻を引いて `1e6` で割ればミリ秒となり、compute と render がフレーム予算をどれだけ占めるかが分かります。

データが揃ったらボトルネック種別を分けます。compute と render の GPU 時間合計が 16.67 ms に迫るなら GPU 制限で、もっとも長い pass から手を付けます。GPU 時間は低いのにカクつくなら CPU 側（`createBindGroup` 過多、`mapAsync` 同期待ち、JavaScript ループ）が疑わしく、提出頻度と物件重用を改善します。実用的な対照実験として、実例数を固定して解像度を上げれば所要が大きく増えるか（fragment／帯域）、解像度を固定して実例数を増やせば増えるか（vertex／CPU 提出）、を見分ける方法もあります。

| 検収指標 | 目標値 | 計測方法 | 未達時の対策 |
| --- | --- | --- | --- |
| 平均フレーム時間 | ≤ 16.67 ms（60 fps） | `timestampWrites` ＋ フレーム間隔 | 割合のもっとも大きい pass を先に最適化 |
| 95 パーセンタイル帧時間 | ≤ 20 ms | 連続 300 フレームの p95 | 偶発的な確保と GC スパイクを除去 |
| Draw call 数 | ≤ 10 / フレーム | エンコーダ呼び出しを数える | 実例化・バッチ合併、パイプライン共有 |
| Bind group 切替 | ≤ 6 / フレーム | `setBindGroup` を数える | 更新頻度で階層化して重用 |
| メモリ占有 | ≤ 32 MiB | バッファ／テクスチャを合計 | mip 層や粒子数を削る |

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

timestamp query には必ず守るべき規則があります。まず `resolveBuf` は `QUERY_RESOLVE | COPY_SRC`、`readBuf` は `COPY_DST | MAP_READ` で他の用途と混ぜないこと。次に `mapAsync` は非同期なので、毎フレーム `await` してから次のフレームへ進んではなりません。CPU が GPU に引きずられて計測対象のカクつき自ら作るためで、数フレームおきに読むか二つの read buffer を交互に使います。最後に `timestamp-query` は全端末が対応するわけではないため `adapter.features.has('timestamp-query')` を確認し、未対応なら `performance.now()` による CPU フレーム時間へ縮退させます。

計測に加え、第 9 章の最適化手道具も忘れずに。数千回の draw を実例化で一回へまとめ、mipmap で遠方テクスチャの標本帯域を下げ、計算 pass で視錐剔除を行って可視実例だけを描き、フラグメント内で高価な分岐を避けます。検収はチェックリストにまとめるのがおすすめです。機能正確（ライティング・テクスチャ・粒子重生が期待どおり）、性能達標（上表すべて通過）、資源清潔（不要なバッファとテクスチャを `destroy()`）、互換性（timestamp 対応・非対応の両環境で動作）、この四つが揃って初めて真の交付です。

:::tip[💡 ヒント]
毎フレームの `computeMs`、`renderMs`、総フレーム時間を積み上げ棒グラフにして数十フレーム続けて眺めてください。もっとも長い区間がすぐ浮かび上がります。最大の一块へ集中するほうが、あちこちの定数を微調整するより十倍効果的です。
:::

:::warning[⚠️ よくある間違い]
`requestDevice` の `requiredFeatures` へ `'timestamp-query'` を加えずに querySet を作ると検証エラーを即座に投げます。また `mapAsync()` 完了前に `getMappedRange()` を呼ぶこと、`readBuf` がまだ mapped 状態の間に新しい複製コマンドを提交することも誤りです。必ず `await mapAsync` → 読み取り → `unmap()` の順で、次回へバッファを再利用してください。
:::

:::example[📝 例題 1：フレーム予算を読んで優先順位を決める]
**問題**：計測で compute 3.2 ms、main render 9.1 ms、後処理 1.2 ms、GPU 合計 13.5 ms、目標 60 fps（16.67 ms）でした。余裕、主要ボトルネック、最適化提案を答えてください。

**ステップ**：

1. 余裕 = 16.67 − 13.5 = 3.17 ms。
2. 割合：render 9.1 / 13.5 ≈ 67%、compute 3.2 / 13.5 ≈ 24%、後処理 1.2 / 13.5 ≈ 9%。
3. 主要ボトルネックは main render。60 fps は達しているが余裕が薄く、実例数や解像度を上げる前に空きを作るべき。
4. 提案：mipmap と剔除が有効か確認し、テクスチャ標本回数を減らすか不要な overdraw を削ってから再計測。

**解答**：3.17 ms の余裕があり、最大ボトルネックは 67% を占める main render。現在 60 fps を満たしていても、シーン拡張の余白を残すため compute より先に描画 pass の mipmap・剔除・overdraw を最適化すべきです。
:::

:::example[📝 例題 2：対照実験でボトルネックを分ける]
**問題**：実例数を 4096 から 16,384 へ増やすとフレーム時間が 13.5 ms から 21 ms へ上がりました。帯域／fragment か頂点／提出かを分ける二組の対照実験を設計してください。

**ステップ**：

1. 実験 A（実例数 16,384 固定、解像度 1080p → 540p）：大きく下がればフラグメント数かテクスチャ帯域が主導で fragment／bandwidth ボトルネック。
2. 実験 B（1080p 固定、実例数 4096 のまま各実例の頂点数を増やす）：明確に上がれば頂点処理かプリミティブアセンブリが主導。
3. 交叉：A が効いて B がほぼ効かなければ mipmap・テクスチャ形式・overdraw を、B が効けばメッシュ簡略化か LOD を選ぶ。
4. timestamp 結果で render ではなく compute が増えたのではないことを確認し、方向を誤らない。

**解答**：「解像度だけ変える」「幾何量だけ変える」単一変因の対照で fragment／帯域と vertex を分離でき、実例数を闇雲に減らすのでなく mipmap や LOD を適切に選べます。
:::

:::quiz[🧠 小テスト 10-4]
**1. `timestampWrites` が測る値の単位は？**
- [x] ナノ秒（ns）、1e6 で割るとミリ秒
- [ ] ミリ秒（ms）、そのまま 16.67 と比較できる
- [ ] フレーム数、解像度を掛ける必要がある

> 解説：GPU timestamp はナノ秒です。二つの索引の差を 1,000,000 で割ってミリ秒にしフレーム予算と比べます。

**2. なぜ毎フレーム `await readBuf.mapAsync()` は避けるべきですか。**
- [x] 同期待ちが CPU を止めて GPU を待たせ、かえってカクつきを作るため
- [ ] `mapAsync` は一度しか呼べないため
- [ ] テクスチャが自動で無効になるため

> 解説：mapAsync は非同期読み戻しです。数フレームごと、あるいは二重バッファで交互に読み、描画ループを止めないようにします。

**3. 実例数を固定して解像度を上げるとフレーム時間が目立って増えるとき、最も可能性が高いのは？**
- [x] Fragment／メモリ帯域ボトルネック
- [ ] CPU bind group 生成ボトルネック
- [ ] Compute workgroup 数が不足している

> 解説：解像度上昇はフラグメントとテクスチャ標本量だけを増やし幾何・提出回数は変えないため、増加は fragment または帯域制限を指します。
:::

:::try[🧪 やってみよう]
本章の実例数（4096）と `workgroup_size`（64）を画面から調整できるパラメータにし、実例数 1024・4096・16,384 と workgroup サイズ 32・64・128 を組み合わせてテストしてください。`timestampWrites` で各組の compute・render ミリ秒を記録して表にし、1080p で 16.67 ms 予算にもっとも近い組み合わせを観察しましょう。
:::

:::challenge[🔥 チャレンジ問題]
既存シーンへ第二の点光源を追加し、計算 pass に単純な視錐剔除を実装してください。剔除を通過した実例索引を `atomicAdd` で間接描画用の可視実例リストへ書き、`drawIndexedIndirect` で可視物件だけを描きます。完成後 10-4 の検収表に沿って逐項計測し、16,384 実例で 60 fps を維持できることを確認して、剔除前後の render 耗時を比較してください。
:::

:::key[🔑 用語カード]
**bind group 階層化**：資源の更新頻度で分けて束縛し、不変資源を再利用する設計。**Storage バッファ**：大容量で添字アクセス可能な GPU バッファで、実例・粒子配列に適する。**Ping-pong**：二つのバッファを交互に読み書きして同一 pass の衝突を避ける。**TBN**：接線・副接線・法線から成る接空間基底で法線マップに用いる。**ACES トーンマッピング**：高動的範囲を表示可能範囲へ圧縮する近似曲線。**Dispatch workgroups**：`dispatchWorkgroups` で workgroup を派発し計算シェーダーを実行する。**`workgroupBarrier`**：同一 workgroup の全 invocation を共有メモリの段階で同期する。**`timestampWrites`**：pass 記述子に GPU 開始・終了時刻を記録する計測機構。**p95 フレーム時間**：連続標本の第 95 百分位フレーム耗時で、偶発的なカクつきを捉える。
:::

:::exam[🏆 大テスト：第 10 章]
**1. 統合プロジェクトで「1080p・60 fps・4096 実例」を設定する主な目的は？**
- [x] 目標を検証可能な数字にして資源・最適化の判断根拠にする
- [ ] シェーダーを自動生成させる
- [ ] bind group layout を不要にする

> 解説：明確な定量検収条件がバッファサイズ・階層戦略・調整方向を導き、感覚だけの開発を防ぎます。

**2. `SceneUniforms` が `mat4x4<f32>` と三つの `vec4<f32>` を含むとき、サイズは？**
- [x] 112 バイト
- [ ] 96 バイト
- [ ] 128 バイト

> 解説：64 + 16 × 3 = 112 バイトで 16 の倍数、uniform 配置規則を満たします。

**3. 実例 4096 個・各 64 バイトのとき uniform ではなく storage を選ぶ理由は？**
- [x] 256 KiB が既定 uniform 束縛上限 64 KiB を超えるため
- [ ] uniform バッファは頂点段階で使えないため
- [ ] storage バッファには `usage` が不要だから

> 解説：storage 束縛には 64 KiB の uniform 上限がなく、頂点段階でのランダム索引も支援します。

**4. 三つの bind group の階層基準は？**
- [x] 資源の更新頻度：全域 uniform・不変テクスチャ・実例配列
- [ ] ファイル名の字母順
- [ ] テクスチャ解像度

> 解説：変動頻度で分ければ大多数の束縛がアニメーション全体で不変となり、切替や再生成のコストが減ります。

**5. 頂点シェーダーで法線を位置と同じ回転に合わせるのはなぜですか。**
- [x] 光照方向と表面の向きを同期させ、亮面が rotation とともに動くようにするため
- [ ] 頂点数を半分にするため
- [ ] mipmap を生成するため

> 解説：法線を変換しないと光照が世界方向へ固定され、物体を回しても明暗が正しくなりません。

**6. 実例に非均一縮放があるとき法線を変換する正しい行列は？**
- [x] model 行列 3×3 部分の逆転置
- [ ] model 行列そのもの
- [ ] 単位行列

> 解説：逆転置が非均一縮放による接線と法線の夾角変化を補償し、法線を表面に直交させ続けます。

**7. `dpdx`／`dpdy` の呼び出しにはどんな制限がありますか。**
- [x] 均一制御フローに置き、フラグメントデータに依存する分岐内へは入れられない
- [ ] 頂点シェーダーでしか使えない
- [ ] `atomicAdd` と必ず組み合わせる

> 解説：画面空間導関数は 2×2 ピクセル quad で共同計算されるため、分岐が一致しないと結果は未定義です。

**8. 粒子 ping-pong の主な目的は？**
- [x] 同一 pass で同じバッファを読み書きする重なりを避け、前フレーム状態を保つ
- [ ] 粒子を自動で変色させる
- [ ] workgroup 数を減らす

> 解説：WebGPU は重なる書き込み可能束縛を禁じます。二つを交互に使えば安全に「読み旧・書き新」ができ積分にも適します。

**9. 65,536 粒子、`@workgroup_size(128)` なら必要な workgroup 数は？**
- [x] 512
- [ ] 128
- [ ] 1024

> 解説：65,536 ÷ 128 = 512 で単一軸上限内のため、一次元 dispatch で全粒子を覆えます。

**10. 計測で GPU 総時間わずか 6 ms なのに描画が滑らかでないとき、次に何を調べるべきですか。**
- [x] CPU 側の資源生成、`mapAsync` 同期待ち、JavaScript ループ
- [ ] 即座に粒子数を半分にする
- [ ] `workgroup_size` を 1024 へ上げる

> 解説：GPU 時間がフレーム予算よりずっと低いのにカクつくなら、ボトルネックは CPU 提出か非同期待ちです。まず CPU フレーム時間を計測して対処しましょう。
:::
