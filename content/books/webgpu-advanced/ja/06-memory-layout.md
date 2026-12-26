---
title: 'バッファ、ユニフォーム、データレイアウト'
order: 6
level: 3
minutes: 20
summary: 'GPUBuffer の用途フラグ、uniform と storage のバインド種別、WGSL のアライメントとストライド規則、そしてパディングの無駄やフレーム間のデータ競合を避ける転送戦略を詳しく解説する。'
---

:::note[📌 この章のポイント]
シェーダーがどれほど美しく書かれていても、CPU から GPU へ送るバイト列の位置が一つでもずれると、画像は歪み、数値は壊れて読めます。この章では `GPUBuffer` の用途フラグとバインド種別を出発点に、WGSL のアライメント規則と構造体配列に潜むパディングの罠を一つずつ解体し、最後に安全な複数フレーム転送戦略を提示します。CPU と GPU の間をデータが正しく、かつ滑らかに流れるようにするのが目的です。
:::

## 6-1 バッファの種類と用途

WebGPU は CPU と GPU の間のデータ経路を `GPUBuffer` という抽象で表します。一見 JavaScript の `TypedArray` に似ていますが、決定的な違いは、`GPUBuffer` は生成した瞬間に**サイズと用途が固定され、後から変更できない**ことです。別のサイズが必要なら破棄して作り直さねばなりません。`device.createBuffer({ size, usage, mappedAtCreation })` で生成し、`size` はバイト単位、`usage` は `|` で組み合わせるビットフラグの集合として、このバッファが今後どう使われるかを事前に宣言します。

| usage フラグ | 用途 | よく組み合わせるフラグと制約 |
| --- | --- | --- |
| `VERTEX` | 入力アセンブリが読む頂点属性バッファ | 多くは `COPY_DST` と併用 |
| `INDEX` | `drawIndexed` が読むインデックスバッファ | 多くは `COPY_DST` と併用 |
| `UNIFORM` | WGSL の `var<uniform>` としてバインド | 多くは `COPY_DST` と併用 |
| `STORAGE` | WGSL の `var<storage, ...>` としてバインド | 多くは `COPY_DST`、`COPY_SRC` と併用 |
| `COPY_SRC` | バッファ間コピーのコピー元 | アップロードでは `MAP_WRITE` と組む |
| `COPY_DST` | バッファ間コピーのコピー先 | 読み戻しでは `MAP_READ` と組む |
| `MAP_READ` | マップ後に CPU が内容を読む | **`COPY_DST` としか併用できない** |
| `MAP_WRITE` | マップ後に CPU が内容を書く | **`COPY_SRC` としか併用できない** |
| `INDIRECT` | 間接描画・間接ディスパッチの引数を格納 | 多くは `COPY_DST` と併用 |
| `QUERY_RESOLVE` | timestamp query の解決結果を受け取る | 多くは `COPY_SRC` と併用 |

マッピングは CPU が GPU から見えるメモリを直接読み書きする仕組みですが、仕様の制約は厳格です。`MAP_READ` は `COPY_DST` とのみ、`MAP_WRITE` は `COPY_SRC` とのみ組み合わせられ、両者を同じバッファに共存させることも、`VERTEX` や `UNIFORM` などの用途と混ぜることもできません。`mapAsync()` が完了したら `getMappedRange()` で `ArrayBuffer` を得て読み書きし、終わったら必ず `unmap()` を呼びます。unmap した瞬間にその `ArrayBuffer` は無効となり、はじめて GPU がコマンド内でそのバッファを使えるようになります。

実務上のデータ転送には三つの道があります。生成時に `mappedAtCreation: true` で初期データを一度だけ詰める方法、毎フレームの小さな更新に `device.queue.writeBuffer()` を使う方法（キューが順序を保証し、マッピングが不要で最も手軽）、そして大量のアップロードや GPU から CPU への読み戻しには `MAP_WRITE | COPY_SRC` または `MAP_READ | COPY_DST` のステージングバッファを作り、`copyBufferToBuffer()` と `mapAsync()` を組み合わせる方法です。

`GPUBindGroupLayout` におけるバッファバインドは三種類あり、WGSL の宣言と一致させねばなりません。

| バインド種別 | WGSL 宣言 | アクセス権 | 典型的な用途 |
| --- | --- | --- | --- |
| `'uniform'` | `var<uniform>` | 読み取り専用 | 毎フレームの変換行列、カメラ・材質パラメータ |
| `'storage'` | `var<storage, read_write>` | 読み書き可 | コンピュートシェーダーが更新する粒子やバッファ |
| `'read-only-storage'` | `var<storage, read>` | 読み取り専用 | 大量の光源、インスタンスデータ、参照表 |

さらに `minBindingSize` を使うと、バインド前にドライバへサイズ不足を検証させることができ、`hasDynamicOffset` は `setBindGroup` 時にオフセットを渡せるようにします。ハードウェア上限にも注意が必要です。`maxUniformBufferBindingSize` の既定は 65536 バイト（64 KiB）だけで、これを超える場合は storage を選ばねばなりません。一方 `maxStorageBufferBindingSize` の既定は約 128 MiB で、容量の差は歴然です。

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

:::tip[💡 ヒント]
更新予定のバッファを作るときは `COPY_DST` を必ず一緒に付けてください。後で `writeBuffer` や `copyBufferToBuffer` でデータを流し込めるためです。これを忘れると「生成は成功したのに書き込めない」という最も多い失敗に陥ります。一度だけ初期化すればよいなら、別にステージングバッファを作るより `mappedAtCreation: true` のほうが簡潔です。
:::

:::warning[⚠️ よくある間違い]
`MAP_READ`、`MAP_WRITE` を `VERTEX`／`UNIFORM`／`STORAGE` と同じ `usage` に混ぜないでください。仕様が許すのは `MAP_READ | COPY_DST` と `MAP_WRITE | COPY_SRC` だけであり、違反すると即座に検証エラーになります。また、GPU がまだ参照しているバッファに対して `destroy()` や再マップを行うと、未定義動作または検証失敗を招きます。
:::

:::example[📝 例題 1：頂点バッファの生成とサイズ計算]
**問題**：1024 個の頂点があり、各頂点は `position`（vec3）と `color`（vec3）を `f32` で保持し、毎フレーム CPU から更新されます。バッファのサイズと `usage` はどう設定すべきでしょうか。

**手順**：

1. 一頂点あたり `f32` が 6 個なので、6 × 4 = 24 バイトです。
2. 1024 × 24 = 24576 バイトで、4 の倍数なのでサイズ条件を満たします。
3. 入力アセンブリが読むための `VERTEX` と、毎フレーム `writeBuffer` するための `COPY_DST` が必要です。

**解答**：`size: 24576`、`usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST` です。生成時に初期データも入れるなら `mappedAtCreation: true` を付けて書き込み後に `unmap()` し、以降は毎フレーム `writeBuffer` で更新します。対応する頂点レイアウトは stride が 24、`position` が offset 0、`color` が offset 12、形式はいずれも `float32x3` です。
:::

:::example[📝 例題 2：uniform と storage の選び分け]
**問題**：あるシーンに 4096 個の光源があり、各光源は 48 バイト、シェーダーは全光源を読み取り専用で走査します。uniform と storage のどちらのバインドを選ぶべきでしょうか。

**手順**：

1. 合計サイズは 4096 × 48 = 196608 バイト、およそ 192 KiB です。
2. `maxUniformBufferBindingSize` の既定は 65536 バイトなので、192 KiB は明らかに超過しています。
3. シェーダーは読むだけなので、`'read-only-storage'` の用途に合致します。

**解答**：storage を選びます。生成時は `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`、バインドグループレイアウトには `buffer: { type: 'read-only-storage' }`、WGSL 側には `@group(0) @binding(0) var<storage, read> lights: array<Light>;` と宣言します。誤って uniform を選ぶと、64 KiB 上限を超えて検証に失敗します。
:::

:::quiz[🧠 小テスト 6-1]
**1. CPU が生成時に頂点データを詰め、以降も毎フレーム更新したいとき、最小かつ正しい `usage` の組み合わせはどれか。**
- [x] `VERTEX | COPY_DST`（`mappedAtCreation` または `writeBuffer` と併用）
- [ ] `VERTEX | MAP_WRITE`
- [ ] `UNIFORM | COPY_DST`

> 解説：`VERTEX` はパイプラインが読むため、`COPY_DST` は CPU が書くためです。`MAP_WRITE` は `VERTEX` と併用できず、`UNIFORM` は頂点バッファの用途ではありません。

**2. `MAP_READ` と組み合わせられるのは次のどのフラグか。**
- [x] `COPY_DST`
- [ ] `VERTEX`
- [ ] `STORAGE`

> 解説：読み戻しは GPU のデータを `MAP_READ | COPY_DST` のステージングバッファへ `copyBufferToBuffer` してからマップして読む流れのため、仕様上 `COPY_DST` とのみ組めます。

**3. 200 KB の読み取り専用光源配列をバインドする際、バインドグループレイアウトの `buffer.type` は何にすべきか。**
- [x] `'read-only-storage'`
- [ ] `'uniform'`
- [ ] `'storage'`

> 解説：200 KB は uniform の既定上限 64 KiB を超え、かつシェーダーは読むだけなので `'read-only-storage'` が正解です。`'storage'` は `read_write` を意味し、不要な書き込み権限を与えてしまいます。
:::

## 6-2 アライメント規則：std140／std430 と WGSL レイアウト

GPU がメモリを読むとき、どのバイト位置からでも好きに取り出せるわけではなく、各データ型が定めた**アライメント**（整列）境界に配置されていることを要求します。この考え方は OpenGL の `std140`、`std430` といったパッキング規則に由来します。前者は互換性のため配列のストライドと構造体サイズをすべて 16 バイトに切り上げ、後者はスカラーやベクトルの配列のアライメントを緩めてより密に詰めます。WebGPU の WGSL はこれら二つを**そのまま採用せず**、独自の「アドレス空間レイアウト制約」を定義しています。大まかには WGSL の uniform は `std140`、storage は `std430` に近いものの、細部には差があるため必ず WGSL 仕様を基準にしてください。

WGSL の基本型のアライメントとサイズを下表に示します。`AlignOf(T)` がアライメント、`SizeOf(T)` が占有バイト数です。

| 型 | AlignOf | SizeOf | 説明 |
| --- | --- | --- | --- |
| `f32` / `i32` / `u32` | 4 | 4 | スカラー |
| `vec2<f32>` | 8 | 8 | 2 成分 |
| `vec3<f32>` | 16 | 12 | サイズは 12 だがアライメントは 16、末尾に 4 バイトの余白 |
| `vec4<f32>` | 16 | 16 | 4 成分 |
| `mat2x2<f32>` | 8 | 16 | 2 本の `vec2` 列ベクトル |
| `mat3x3<f32>` | 16 | 48 | 3 本の `vec3` 列、各列のストライドは 16 |
| `mat4x4<f32>` | 16 | 64 | 4 本の `vec4` 列 |
| `array<T, N>` | `AlignOf(T)` | `N × roundUp(AlignOf(T), SizeOf(T))` | 要素ストライドは `roundUp(AlignOf(T), SizeOf(T))` |
| `struct S` | 各メンバーの `AlignOf` の最大値 | `roundUp(AlignOf(S), 最終メンバー偏移 + SizeOf(最終メンバー))` | 末尾を構造体アライメントの倍数へ切り上げ |

ここから二つの基本計算式が導けます。構造体メンバーの偏移は「現在の偏移をそのメンバーの `AlignOf` へ切り上げた値」、配列要素のストライドは「`SizeOf(T)` を `AlignOf(T)` へ切り上げた値」です。たとえば `vec3<f32>` は 12 バイトしか占めないのに 16 バイト整列を要求するため、直後に置いた `f32` は 4 バイト後ろへ押しやられ、見えないパディングが生まれます。

uniform と storage の二つのアドレス空間の違いはとりわけ重要です。**uniform** では WGSL がさらに構造体アライメントを 16 の倍数に、配列要素のストライドも 16 の倍数に揃えることを要求します。そのため `array<f32, 8>` は uniform ではストライド 16 で合計 128 バイトですが、**storage** では自然なアライメントに従いストライド 4 で合計わずか 32 バイトです。動的オフセットは `device.limits.minUniformBufferOffsetAlignment`（既定 256）および `minStorageBufferOffsetAlignment`（既定 256）の倍数でなければなりません。また、実行時サイズ配列（runtime-sized array）は storage にのみ置け、uniform には入れられません。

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

:::tip[💡 ヒント]
スカラーを `vec4` の四成分に詰め込む（たとえば `position.xyz` に `life` を添え、`color.rgb` に `speed` を添える）と、uniform の 16 バイト・ストライド要件を満たしつつ末尾のパディングも消え、同じ構造体レイアウトが uniform と storage の両方で完全一致します。性能と保守性を両立する定番の手法です。
:::

:::warning[⚠️ よくある間違い]
`vec3<f32>` が 12 バイトだからといって密に並べられると思い込まないでください。アライメントは 16 なので後ろにパディングが挟まれます。また OpenGL の `std140` における `mat3` や `array<vec3>` の規則を WGSL の storage へそのまま持ち込まないでください。WGSL の `mat3x3<f32>` はそれぞれ 16 に整列した 3 本の `vec3` 列で合計 48 バイトであり、GLSL とは導出方法が異なるため、丸写しすると 16 バイトの過不足が生じます。
:::

:::example[📝 例題 1：メンバー偏移と構造体サイズの計算]
**問題**：storage アドレス空間において、`struct Params { scale: f32, offset: vec3<f32>, tint: vec4<f32> }` の各メンバーの偏移と合計サイズはいくつでしょうか。

**手順**：

1. `scale` は offset 0 から始まりサイズ 4、終端は 4 です。
2. `offset` は `vec3<f32>` でアライメント 16 → 次の 16 の倍数は 16 なので、offset 16、サイズ 12、終端は 28 です。
3. `tint` は `vec4<f32>` でアライメント 16 → offset 32、サイズ 16、終端は 48 です。
4. 構造体のアライメントは `max(4, 16, 16) = 16`、サイズは `roundUp(16, 48) = 48` です。

**解答**：`scale@0`、`offset@16`、`tint@32`、合計 48 バイトで、`scale` と `offset` の間に 12 バイトのパディングがあります。フィールドをアライメントの大きい順に `tint`、`offset`、`scale` へ並べ替えると `tint@0`、`offset@16`、`scale@28` となり、合計サイズは 32 バイトへ減って 16 バイト節約できます。
:::

:::example[📝 例題 2：uniform におけるスカラー配列の実コスト]
**問題**：WGSL の uniform に `weights: array<f32, 8>` を宣言しました。CPU 側は何バイト確保すべきでしょうか。同じ配列を storage に置いた場合はどうなるでしょうか。

**手順**：

1. uniform は配列要素のアライメントを 16 へ切り上げるため、ストライドは `roundUp(16, 4) = 16` です。
2. 8 × 16 = 128 バイトです。
3. storage は自然なアライメントに従うため、ストライドは `roundUp(4, 4) = 4`、8 × 4 = 32 バイトです。

**解答**：uniform には 128 バイト、storage には 32 バイトで、四倍の差があります。8 個の `f32` の 32 バイトだけを uniform へバインドすると `minBindingSize` 不足で検証に失敗します。実務では 4 個のスカラーを 1 個の `vec4` に詰めて `array<vec4<f32>, 2>` と宣言すれば、uniform でも storage でもちょうど 32 バイトになります。
:::

:::quiz[🧠 小テスト 6-2]
**1. `vec3<f32>` の AlignOf と SizeOf はそれぞれいくつか。**
- [x] アライメント 16、サイズ 12
- [ ] アライメント 12、サイズ 12
- [ ] アライメント 16、サイズ 16

> 解説：WGSL の `vec3<f32>` はサイズ 12 バイトですがアライメントは 16 バイトなので、末尾に 4 バイトのパディングを伴うことがよくあります。

**2. WGSL の uniform アドレス空間における `array<f32, 4>` の要素ストライドはいくつか。**
- [x] 16 バイト
- [ ] 4 バイト
- [ ] 12 バイト

> 解説：uniform は配列ストライドを 16 の倍数に揃えるため `roundUp(16, 4) = 16` です。storage なら 4 バイトになります。

**3. WGSL と `std140`／`std430` の関係について正しい記述はどれか。**
- [x] WGSL は独自のアドレス空間レイアウト制約を持ち、uniform は `std140`、storage は `std430` に近いが、そのまま適用はできない
- [ ] WGSL は `std140` と完全に同一である
- [ ] WGSL は `std430` と完全に同一である

> 解説：WGSL の規則は両者に近いものの、行列やベクトルの導出などに細部の違いがあるため、WGSL 仕様の表が権威となります。
:::

## 6-3 構造体配列とパディングの罠

構造体を配列に入れると、パディングのコストは要素数倍に膨らみます。WGSL の `array<T, N>` のストライドは `roundUp(AlignOf(T), SizeOf(T))` であり、各要素が必ず自分のアライメントへ切り上げられます。フィールド順が悪く構造体に 16 バイトの末尾パディングが生じた場合、100 万要素で 16 MB のビデオメモリと帯域を無駄に消費します。

典型的な罠は二類です。一つ目は**スカラーがベクトルより前にある**場合、`struct { life: f32, position: vec3<f32> }` では `life` が offset 0〜4 を占め、`position` は 16 バイト整列を要求するため間に 12 バイトのパディングが挿入されます。`position` を先頭、`life` を末尾へ移すだけで合計サイズは 32 から 16 へ半減します。二つ目は**複数の `vec3` が末尾パディングを生む**場合で、`position` と `color` のような二つの `vec3` はそれぞれ 16 に整列し、そこへ散発的にスカラーを置くと構造体全体が 16 の倍数へ切り上げられ、12 バイトの隙間が残ります。

| よくある罠 | 問題のある書き方 | 影響 | 修正方法 |
| --- | --- | --- | --- |
| スカラーがベクトルより前 | `f32 a; vec3<f32> b;` | 12 バイトのパディングが挿入される | アライメントの大きい順に並べる |
| `vec3` の末尾が切り上がっていない | 最終フィールドが `vec3<f32>` | 末尾に 4〜12 バイトの余白 | スカラーを補うか `vec4` に変える |
| uniform でスカラー配列を使う | `array<f32, N>` | ストライド 16、四倍の無駄 | `array<vec4<f32>, N/4>` へ詰める |
| 構造体サイズが 16 の倍数でない | 配列要素のストライドが膨らむ | 各要素が余分に領域を使う | パディングを揃えるか `vec4` へ詰める |
| 実行時サイズ配列の誤用 | uniform 内や構造体の途中に置く | 検証失敗 | storage へ移し構造体の最後に置く |

WGSL には `sizeOf<T>()`、`alignOf<T>()`、`offsetOf<S, "m">()` という三つのコンパイル時組み込み関数があるため、暗算に頼らずシェーダー内で直接レイアウトを検証できます。もう一つの頻出要件は**長さが固定ではない配列**です。WGSL は実行時サイズ配列を storage 構造体の最後のメンバーとして認め、要素数を `arrayLength(&s.items)` で取得できますが、uniform ではこの書き方はサポートされません。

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

:::tip[💡 ヒント]
構造体を書いたら `sizeOf<T>()`、`alignOf<T>()`、`offsetOf<S, "m">()` でコンパイル時に偏移を確認し、JS 側の `Float32Array` の添字と一つずつ突き合わせてください。両者が食い違うとき、犯人はほぼ確実に `vec3<f32>` の 16 バイト整列の計算漏れです。スカラーを `vec4` の第四成分へ押し込むと、たいていのパディングは一度に解消できます。
:::

:::warning[⚠️ よくある間違い]
JS 側で「フィールドの宣言順」どおりに値を密に詰め込まないでください。構造体メンバーはコンパイラによって自動整列されるため、JS が密詰めで書き込むとシェーダーはずれたデータを読みます。とりわけ WGSL の `array<vec3<f32>>` のストライドは 12 ではなく 16 であり、最もはまりやすい落とし穴です。また実行時サイズ配列は uniform にも、構造体の途中にも置けません。
:::

:::example[📝 例題 1：構造体配列の合計メモリ]
**問題**：上記の `BadParticle` を用いて storage に `array<BadParticle, 1000>` を宣言した場合、何バイト必要でしょうか。`PackedParticle` に変えた場合はどうでしょうか。

**手順**：

1. `BadParticle` は `life@0`、`position@16`、`speed@28`、`color@32`、アライメント 16、サイズは `roundUp(16, 44) = 48` でストライドも 48 です。
2. 1000 × 48 = 48000 バイトです。
3. `PackedParticle` は二つの `vec4<f32>` でアライメント 16、サイズ 32、ストライド 32 のため、1000 × 32 = 32000 バイトです。

**解答**：48000 バイト対 32000 バイトで、16000 バイト（約 33%）を節約できます。100 万粒子の規模になれば 16 MB の節約となり、メモリ帯域への負荷もおよそ半分近く軽減されます。
:::

:::example[📝 例題 2：実行時サイズ配列の正しい宣言]
**問題**：storage バッファから個数が不定の `Particle` のリストを読みたいです。WGSL ではどう宣言し、JS 側では先頭フィールドをどう配置すればよいでしょうか。

**手順**：

1. 実行時サイズ配列は構造体の最後のフィールドとして包む必要があります。
2. `struct SceneData { count: u32, _pad: vec3<u32>, items: array<Particle> };` と定義すると、`items` は offset 16 から始まり、`Particle` の 16 バイト整列に合致します。
3. `@group(0) @binding(0) var<storage, read> scene: SceneData;` と宣言し、`arrayLength(&scene.items)` で実際の要素数を取得します。

**解答**：`count` を offset 0 に置き、続く 12 バイトをパディング（`vec3<u32>` または三つの `u32` のプレースホルダ）で埋め、`items` を offset 16 以降へ並べます。JS 側はまず 4 バイトの `count` と 12 バイトのパディングを書き、その後に 32 バイトずつの粒子データを `count` 個続けます。バッファ全体のサイズは少なくとも `16 + count * 32` が必要です。
:::

:::quiz[🧠 小テスト 6-3]
**1. WGSL における `array<T, N>` の要素ストライドの公式はどれか。**
- [x] `roundUp(AlignOf(T), SizeOf(T))`
- [ ] `SizeOf(T)`
- [ ] `roundUp(16, SizeOf(T))`

> 解説：要素ストライドは `SizeOf(T)` を `AlignOf(T)` へ切り上げた値です。16 バイトへの追加の切り上げは uniform アドレス空間の要件であり、すべての配列に当てはまるわけではありません。

**2. uniform バッファで最も空間を無駄にする宣言はどれか。**
- [x] `array<f32, 100>`
- [ ] `array<vec4<f32>, 25>`
- [ ] `mat4x4<f32>`

> 解説：`array<f32, 100>` は uniform でストライド 16 となり合計 1600 バイトを消費しますが、`array<vec4<f32>, 25>` なら 400 バイトで済みます。

**3. 実行時サイズ配列が WGSL で満たさねばならない条件はどれか。**
- [x] storage アドレス空間にあり、構造体の最後のメンバーであること
- [ ] uniform 内の任意の位置に置けること
- [ ] 関数の引数として直接渡せること

> 解説：長さがバッファサイズで決まるため、WGSL では storage 構造体の最終フィールドにのみ許され、長さは `arrayLength()` で問い合わせます。
:::

## 6-4 データ転送戦略とダブルバッファリング

CPU と GPU は非同期に動きます。CPU はコマンドを送った後、GPU が描き終わるのを待たずに次のフレームの準備へ進みます。これが高スループットの理由ですが、同時に古典的な問題も生みます。**CPU が uniform のデータを更新している最間に、GPU はまだ前フレームの同じバッファを読んでいるかもしれない**という状況です。バッファが一つだけだと、上書きは画面のちらつきや連続フレームのデータ混在を引き起こします。

| 転送戦略 | 適した場面 | コストと特徴 | アライメント／制約 |
| --- | --- | --- | --- |
| `mappedAtCreation` | 生成時の一回限りの初期化 | 追加コピーなし、最も簡潔 | 使用前に `unmap()` が必要 |
| `queue.writeBuffer` | 毎フレームの小さな uniform／頂点更新 | キューが順序を保証、マップ不要 | `offset` と `size` は 4 の倍数 |
| ステージングバッファ＋`copyBufferToBuffer` | 大量アップロードや GPU→CPU の読み戻し | `mapAsync` と追加コピーが必要 | `MAP_WRITE` に `COPY_SRC`、`MAP_READ` に `COPY_DST` |
| 複数バッファ（ダブル／トリプル） | 毎フレーム更新かつ複数フレームが並走 | 2〜3 倍のメモリで安全性を獲得 | スロットごとの bind group、または 256 整列の動的オフセット |

**ダブルバッファリング**とは、同じサイズの uniform バッファを二つ（または三つ）と対応する bind group を用意し、`frame % FRAME_SLOTS` で順に回す手法です。CPU は常に現在フレームのスロットへ書き、GPU はすでに提出された別のスロットを読むため、互いに干渉しません。ブラウザが 2〜3 フレームの同時実行を許す場合（一般的な `maxFramesInFlight` の実装）、**トリプルバッファリング**のほうがダブルより堅牢で、代償はたいてい数百バイトにすぎません。

複数の bind group を管理したくない場合は、**単一バッファ＋動的オフセット**を使えます。`FRAME_SLOTS × 256` バイトを確保し、`GPUBindGroupLayout` に `hasDynamicOffset: true` を設定して、提出時に `pass.setBindGroup(0, bindGroup, [slot * 256])` でスロットを指定します。オフセットは `minUniformBufferOffsetAlignment`（既定 256）の倍数でなければならず、同時に有効な動的 uniform バインドの数は `maxDynamicUniformBuffersPerPipelineLayout`（既定 8）に制限されます。

GPU から結果を読み戻すとき（コンピュートシェーダーの出力など）は、`MAP_READ | COPY_DST` のステージングバッファを作り、`copyBufferToBuffer` で結果を複製して提出し、`await buffer.mapAsync(GPUMapMode.READ)` の後に `getMappedRange()` で読み、最後に `unmap()` し必要なら `destroy()` します。マッピングは非同期であることを忘れず、完了前には範囲を取得しないでください。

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

:::tip[💡 ヒント]
トリプルバッファリングは、わずかな追加コストでダブルを上回るのが普通です。ブラウザは 2〜3 フレームを並走させうるため、三つのスロットがあれば CPU が GPU に追いついてまだ読み込み中のデータを上書きするのを防げます。増えるのは 256 バイト程度です。各スロットの bind group をあらかじめ作っておけば、描画ループは配列添字一つだけで、ほぼオーバーヘッドがありません。
:::

:::warning[⚠️ よくある間違い]
バッファがマップされている間に、そのバッファを使うコマンドを提出したり、マップ済みバッファへ `writeBuffer` を呼んだりしないでください。`mapAsync()` が完了する前に `getMappedRange()` を呼ぶと例外が投げられます。さらに動的オフセットが 256 の倍数でない場合は `setBindGroup()` で即座に検証失敗となり、`writeBuffer` の `offset` と `size` は 4 の倍数である必要があります。
:::

:::example[📝 例題 1：複数フレーム用 uniform の領域設計]
**問題**：`Uniforms` 構造体のサイズは 80 バイト（すでに 16 に整列済み）で、最大 3 フレームの並走を支えたいです。「複数バッファ」と「単一バッファ＋動的オフセット」で、それぞれ必要な合計領域を計算してください。

**手順**：

1. 複数バッファ：各バッファは最低 80 バイトですが、実務では整列を楽にするため 256 バイトへ切り上げます。3 × 256 = 768 バイトです。
2. 動的オフセット：スロット間隔は `minUniformBufferOffsetAlignment = 256` でなければなりません。3 × 256 = 768 バイトです。
3. 合計は同じですが、動的オフセットは bind group が一つで済み、複数バッファは三つ必要です。

**解答**：いずれも 768 バイトです。構造体が 300 バイトに成長した場合、複数バッファは各スロットを 304（または 512）へ切り上げて合計 912（または 1536）バイト、動的オフセットはスロット間隔を次の 256 倍数である 512 へ切り上げて合計 1536 バイトになります。つまり構造体サイズが 256 の倍数に近いときは、複数バッファのほうが省メモリです。
:::

:::example[📝 例題 2：単一バッファによる画面のちらつきを診断する]
**問題**：開発者は uniform バッファを一つだけ使い、毎フレーム `writeBuffer` してから `submit` していますが、画像がときどきちらつきます。考えられる原因と修正方法は何でしょうか。

**手順**：

1. 非同期の更新や、提出と書き込みの順序が交差し、GPU が前フレームを読んでいる最間に上書きされていないか確認します。
2. かつてマップしたまま `unmap()` を忘れていないか、マップ済みバッファへ `writeBuffer` を呼んでいないか確認します。
3. 根本的な解決は、各フレームが使うバッファを互いに独立させることです。複数バッファで回すか、単一バッファ＋256 整列の動的オフセットに切り替えます。

**解答**：`queue.writeBuffer` とキュー提出には順序保証がありますが、複数フレームが並走する状況では単一スロットがほかの非同期書き込みやスケジューリングと衝突しやすくなります。トリプルバッファへ変え、bind group とスロットを一対一に対応させると CPU と GPU が同じメモリを取り合わなくなり、ちらつきは消えます。
:::

:::quiz[🧠 小テスト 6-4]
**1. `device.queue.writeBuffer()` の `offset` と `size` はどのアライメントを満たさねばならないか。**
- [x] 4 の倍数
- [ ] 16 の倍数
- [ ] 256 の倍数

> 解説：`writeBuffer` は `offset` と `size` の両方が 4 の倍数であることを要求します。256 は動的オフセットや bind group の整列要件であり、別の制約です。

**2. GPU から CPU へデータを読み戻す正しい手順はどれか。**
- [x] `MAP_READ | COPY_DST` バッファを作成 → `copyBufferToBuffer` → `await mapAsync(GPUMapMode.READ)` → `getMappedRange()` → `unmap()`
- [ ] バッファを作成したらすぐ `getMappedRange()` で読む
- [ ] 先に `writeBuffer` してから `mapAsync()` を呼ぶ

> 解説：`MAP_READ` バッファはコピー先にしかなれません。GPU のデータを複製し、マップ完了を待ってから読み取る必要があります。

**3. `hasDynamicOffset: true` の uniform bind group で、`setBindGroup` に渡す動的オフセットは何であるべきか。**
- [x] `minUniformBufferOffsetAlignment`（既定 256）の倍数
- [ ] 任意のバイト位置
- [ ] `sizeOf<Uniforms>()` の倍数

> 解説：動的オフセットはハードウェアの整列制約を受け、`minUniformBufferOffsetAlignment`（既定 256）の倍数でなければならず、構造体自身のサイズとは無関係です。
:::

:::try[🧪 やってみよう]
小さなアライメント実験をしてみましょう。WGSL に二つの構造体を宣言します。一つは `f32` を `vec3<f32>` より前に置き、もう一つはアライメントの大きい順に並べ、サイズを `sizeOf<T>()` と `offsetOf<S, "m">()` で比較します。次に JS 側で `Float32Array` を用いてそれぞれ 1000 件分を確保し、`queue.writeBuffer` で storage バッファへ転送して、宣言順どおりに密に書き込んだときにどんなずれた数値が読めるか観察してください。
:::

:::challenge[🔥 チャレンジ問題]
10000 個の粒子を扱うリアルタイムシステムを設計してください。各粒子の `position`、`velocity`、`color` は `vec4` に詰め、毎フレームコンピュートシェーダーで更新し、レンダーシェーダーからは読み取り専用で参照します。あわせて毎フレームおよそ 96 バイトのカメラ uniform を更新します。全バッファの `usage`、各バインドグループレイアウトのバインド種別、uniform の複数フレーム巡回戦略を設計し、WGSL の構造体と JS 側の対応するバイト配置を記述してください。パディングの無駄もフレーム間のデータ競合もないことを保証するのが目標です。
:::

:::key[🔑 用語カード]
**GPUBuffer**：GPU から見える線形メモリで、生成後にサイズと `usage` は変更できない。**マッピング（mapping）**：`mapAsync`／`getMappedRange`／`unmap` を通じて CPU がバッファを直接読み書きすること。**ステージングバッファ**：アップロードや読み戻し専用の一時的なバッファで、`MAP_WRITE | COPY_SRC` または `MAP_READ | COPY_DST` を付ける。**アライメント（alignment）**：データの先頭が特定のバイト数の倍数に位置しなければならない制約。**ストライド（stride）**：配列内の隣り合う要素のバイト間隔。**パディング（padding）**：アライメントを満たすために挿入される未使用バイト。**std140／std430**：OpenGL の二つのパッキング規則で、WGSL レイアウトを理解する手がかりになるが、WGSL は独立した仕様を持つ。**実行時サイズ配列（runtime-sized array）**：長さがバッファサイズで決まり、storage 構造体の最後のメンバーにのみ置ける配列。**ダブル／トリプルバッファリング**：複数のバッファを巡回させて、CPU が GPU の読み込み中のデータを上書きするのを防ぐ手法。**動的オフセット**：`setBindGroup` 時に 256 バイト整列で uniform スロットを選ぶこと。
:::

:::exam[🏆 大テスト：第 6 章]
**1. WebGPU で許される `usage` の組み合わせはどれか。**
- [x] `MAP_READ | COPY_DST`
- [ ] `MAP_READ | VERTEX`
- [ ] `MAP_WRITE | UNIFORM`

> 解説：`MAP_READ` は `COPY_DST` とのみ、`MAP_WRITE` は `COPY_SRC` とのみ組め、いずれも `VERTEX` や `UNIFORM` などとは併用できません。

**2. `GPUBuffer` の生成後にサイズを変更できるか。**
- [x] できない。破棄して新しく作り直す必要がある
- [ ] できる。`resize()` を呼ぶ
- [ ] できる。`writeBuffer` で拡張する

> 解説：`size` と `usage` は生成時に固定されます。別サイズが必要なら旧バッファを `destroy()` して新規作成します。

**3. WGSL における `vec3<f32>` の `SizeOf` はいくつか。**
- [x] 12
- [ ] 16
- [ ] 8

> 解説：`vec3<f32>` は 12 バイトを占めますが `AlignOf` は 16 なので、しばしばパディングを伴います。

**4. `mat4x4<f32>` のサイズとアライメントはそれぞれいくつか。**
- [x] サイズ 64、アライメント 16
- [ ] サイズ 48、アライメント 16
- [ ] サイズ 64、アライメント 4

> 解説：`mat4x4<f32>` は 4 本の `vec4<f32>` 列からなり、アライメント 16、合計サイズ 64 バイトです。

**5. WGSL の uniform における `array<f32, 4>` は何バイトを占めるか。**
- [x] 64
- [ ] 16
- [ ] 48

> 解説：uniform はストライド 16 を要求するため `4 × 16 = 64` バイトです。storage なら 16 バイトで済みます。

**6. storage における `struct { a: f32, b: vec3<f32> }` のアライメントとサイズはいくつか。**
- [x] アライメント 16、サイズ 32
- [ ] アライメント 16、サイズ 16
- [ ] アライメント 4、サイズ 16

> 解説：`a@0` で、`b` は 16 に整列するため offset 16 から 28 まで。構造体アライメント 16 でサイズは 32 へ切り上がります。フィールド順を入れ替えると 16 に縮みます。

**7. 構造体配列のパディングの無駄を最も効果的に減らす方法はどれか。**
- [x] アライメントの大きい順にフィールドを並べ、スカラーを `vec4` に詰める
- [ ] すべての `f32` を `i32` に変える
- [ ] 配列の要素数を増やす

> 解説：並べ替えと `vec4` 詰めは中間・末尾のパディングを取り除きます。型や要素数を変えてもアライメント規則は変わりません。

**8. 実行時サイズ配列はどこに現れることができるか。**
- [x] storage アドレス空間で、構造体の最後のメンバーとして
- [ ] uniform アドレス空間の任意の位置
- [ ] 関数の引数として直接渡されること

> 解説：長さがバッファサイズで決まるため、storage 構造体の最終フィールドに限られ、個数は `arrayLength()` で取得します。

**9. ダブル／トリプルバッファリングの主な目的は何か。**
- [x] CPU が GPU のまだ読み込み中の uniform データを上書きするのを防ぐこと
- [ ] コード行数を減らすこと
- [ ] 単一バッファのアライメント倍数を上げること

> 解説：スロットを巡回させて CPU と GPU に別々のメモリを持たせることで、非同期実行によるデータ競合を解消します。

**10. `setBindGroup` で動的オフセットを使うとき、オフセット値はどの整列を満たす必要があるか。**
- [x] `minUniformBufferOffsetAlignment`（既定 256）の倍数
- [ ] 4 の倍数
- [ ] 制限はない

> 解説：動的オフセットはハードウェア整列の制約を受け、`minUniformBufferOffsetAlignment`（既定 256）の倍数である必要があります。`writeBuffer` の 4 バイト要件とは異なります。
:::
