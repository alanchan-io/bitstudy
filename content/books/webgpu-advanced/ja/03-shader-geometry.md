---
title: '頂点・フラグメントシェーダーの応用'
order: 3
level: 3
minutes: 20
summary: '頂点属性のストライドと @location の対応、補間と @interpolate 修飾子、クリップ空間・深度値・NDC、そして多重サンプリングとアンチエイリアスを扱い、幾何と輪郭のきれいなシェーダーを書く。'
---

:::note[📌 この章のポイント]
頂点シェーダーは「ものがどこにあるか」を決め、フラグメントシェーダーは「各ピクセルがどう見えるか」を決めます。その間でデータが渡される際の補間と座標変換が、画像のずれ・ちらつき・ギザギザを左右します。この章では頂点入力のメモリ配置、補間規則と `@interpolate`、クリップ空間と深度の数学、そして多重サンプリング（MSAA）が輪郭を滑らかにする仕組みを順に解体します。読み終えれば、バッファ設定から最終ピクセルのデバッグまで一気に追えるようになります。
:::

## 3-1 頂点入力と属性レイアウト

GPU は「位置」「法線」といった名前を知りません。見えているのは連続したバイト列だけです。**頂点レイアウト**（vertex layout）の役割は、そのバイト列を頂点単位に切り、さらに各頂点から属性を切り出して、どの `@location` がどの区間に対応するかをシェーダーへ伝えることです。WebGPU の `GPUVertexBufferLayout` は三つのパラメータでこれを記述します。`arrayStride`（隣り合う頂点の開始点どうしのバイト距離）、`stepMode`（`'vertex'` または `'instance'`）、そして各項目が `shaderLocation`、`offset`、`format` を持つ `attributes` です。

`format` は型とサイズの両方を決めます。たとえば `float32x3` は 32 ビット浮動小数点 3 個（12 バイト）、`float32x2` は 8 バイト、`unorm8x4` は符号なし 8 ビット整数 4 個を `[0, 1]` へ正規化したものです。属性間に Padding を置くことはでき、`arrayStride` は最後の属性の `offset + size` 以上でなければなりません。ありがちな性能の落とし穴は、アラインメントの悪い構造体配列（AoS）や、属性ごとに別バッファを用意して束縛と帯域の負荷を増やすことです。現代の GPU では、位置・法線・UV を一つのバッファにインターリーブして一回の読み取りで全属性を読むのが 有利です。

| フォーマット | 要素数 | バイト数 | 典型的な用途 |
| --- | --- | --- | --- |
| `float32` / `float32x2` / `float32x3` / `float32x4` | 1 / 2 / 3 / 4 | 4 / 8 / 12 / 16 | 位置、法線、UV、接線 |
| `float16x2` / `float16x4` | 2 / 4 | 4 / 8 | 帯域を節約する UV や圧縮法線 |
| `unorm8x4` / `snorm8x4` | 4 | 4 | 色、量子化法線 |
| `uint32` / `uint32x4` | 1 / 4 | 4 / 16 | 添字、材質 ID、ビットマスク |

次の例は `position(vec3f)` と `uv(vec2f)` を stride 20 バイトでインターリーブし、`@location(0)` と `@location(1)` へ接続します。`Float32Array` の長さが「頂点数 × 5」であって「頂点数 × 2」ではない点に注意してください。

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

シェーダーが `@location(0) pos: vec3f` を宣言しているのにパイプラインが `shaderLocation: 0` を提供しない場合、パイプライン生成は失敗します。逆にシェーダーが宣言していない余分な属性がバッファにあれば無視されます。デバッグ時はまず `shaderLocation`、`offset`、`arrayStride` の三つを照合してください。「モデルが歪む」「UV が一隅に寄る」原因はたいていここにあります。

:::tip[💡 ヒント]
`Float32Array` の長さを `arrayStride / 4` で割ると頂点数が即座に検証できます。整数にならなければ、データ配列かストライドのどちらかが誤っています。
:::

:::warning[⚠️ よくある間違い]
`arrayStride` を「一つの属性のサイズ」と書かないでください。これは全属性と Padding を含めた「次の頂点の開始までの距離」です。また `stepMode: 'instance'` は頂点ではなく実例ごとにバッファを進めるため、誤用すると全頂点が間違った実例データを読みます。
:::

:::example[📝 例題 1：正しいストライドとオフセットを計算する]
**問題**：一つの頂点に `position: float32x3`、`normal: float32x3`、`uv: float16x2` を追加のアラインメントなしで密に詰めるとき、`arrayStride` と三属性のオフセット、および 100 頂点分のバイト数を求めてください。

**ステップ**：

1. `position`：オフセット 0、12 バイト。
2. `normal`：オフセット 12、12 バイト。
3. `uv`：オフセット 24。`float16x2`（4 バイト）で密なら stride = 28。便宜的に `float32x2`（8 バイト）で置くなら stride = 32。
4. `float16x2` 版なら 100 頂点で 2800 バイト。

**解答**：`arrayStride: 28`、属性は `{ shaderLocation: 0, offset: 0, format: 'float32x3' }`、`{ shaderLocation: 1, offset: 12, format: 'float32x3' }`、`{ shaderLocation: 2, offset: 24, format: 'float16x2' }` です。`float16x2` の 4 バイトは 2 バイト境界に揃った `Uint16` データとして渡す必要があり、`Float32Array` へ直接詰めることはできません。`float32x2` に簡略化する場合は stride 32・100 頂点で 3200 バイトです。要点は、stride が全属性サイズ＋アラインメントの合計であり、offset が各頂点内での開始バイトであることです。
:::

:::example[📝 例題 2：頂点位置が歪む原因を突き止める]
**問題**：正三角形のはずが細長い帯状に描画されました。調べると `arrayStride` が 12（position の 3 float 分だけ）に設定されているのに、実バッファは position(3) + uv(2) の 5 float をインターリーブしています。変形の理由と修正を説明してください。

**ステップ**：

1. GPU は stride 12 と解釈し、float 0〜2 を第一つの頂点の位置として読む。
2. 次の頂点はバイト 12 から始まるため、第一つの頂点の UV と第二頂点の x が混ざり、以降すべての頂点がずれ続ける。
3. `arrayStride` を `5 * 4 = 20` にし、UV 属性 `{ shaderLocation: 1, offset: 12, format: 'float32x2' }` を追加する。
4. `vertexData.byteLength / 20` が整数になることを確認する。

**解答**：UV の 8 バイトが stride から抜けていたため、後続頂点が誤ったバイトから読み出されていました。stride を 20 に直し UV 属性を記述すれば、三頂点が正しく揃い正三角形に戻ります。
:::

:::quiz[🧠 小テスト 3-1]
**1. `GPUVertexBufferLayout` の `arrayStride` は何を表しますか。**
- [x] 隣り合う頂点データの開始点どうしのバイト距離
- [ ] 単一つの頂点属性のサイズ
- [ ] バッファ全体の総バイト数

> 解説：ストライドは GPU が次の頂点へ跳ぶ距離で、全属性と Padding を含める必要があり、一属性の大きさではありません。

**2. `format: 'unorm8x4'` のデータはシェーダーへどのように現れますか。**
- [x] 四つの符号なし 8 ビット値が `[0, 1]` の浮動小数点ベクトルへ正規化される
- [ ] `u32` 整数としてそのまま渡され変換されない
- [ ] 四つの 32 ビット浮動小数点として読まれる

> 解説：`unorm` は unsigned normalized の略で、ハードウェアが 0〜255 を 0.0〜1.0 へ写します。色データに適しています。

**3. シェーダーが `@location(0)` と `@location(1)` を宣言し、パイプラインが `shaderLocation: 0` しか与えない場合どうなりますか。**
- [x] 属性が不足しているためパイプライン生成または検証に失敗する
- [ ] 不足属性はゼロ埋めされ正常に描画される
- [ ] システムが隣接バッファからデータを推測する

> 解説：シェーダーが必要とする全 `@location` を頂点レイアウトが明示的に提供しなければなりません。余分な属性は無視されますが、不足は失敗です。
:::

## 3-2 変数の補間：@location と @interpolate

頂点シェーダーの出力からフラグメントシェーダーの入力へ渡されるデータは、ラスタライズハードウェアによって三角形内で補間されます。WGSL は `@location(n)` で両端を対応させ、型が一致することを要求します。`@builtin(position)` は特別な組み込み変数で、頂点段階ではクリップ空間座標、フラグメント段階ではウィンドウ座標を表すため、通常の補間変数としては扱えません。

既定の補間は `1/w` で重み付けする**透視正確な線形補間**で、奥行きの異なる傾いた面でもテクスチャが歪まないようにします。`@interpolate(...)` 修飾子で挙動を変えられます。第一引数は `perspective` または `linear`（透視除算を無視した線形補間、特殊な画面空間効果向け）、第二引数は `center`（ピクセル中心、既定）、`centroid`（ピクセルとプリミティブの交集内で標本化し、辺の外れを防ぐ）、`sample`（MSAA 用に各マルチサンプル位置ごとに値を取る）です。さらに `@interpolate(flat)` は補間を完全に無効にし、三角形を構成するいずれか一つの頂点の値を面全体で共有します。材質 ID、面法線、実例 ID に最適です。

| 修飾子 | 補間挙動 | 典型用途 |
| --- | --- | --- |
| 既定（`@location(n)`） | 透視正確＋中心 | UV、スムーズ法線、色 |
| `@interpolate(flat)` | 補間なし、一面一値 | 材質 ID、面 ID、フラット法線 |
| `@interpolate(perspective, centroid)` | 透視正確、プリミティブ交集中で標本化 | 辺での UV のはみ出し防止 |
| `@interpolate(linear, sample)` | 線形・サンプルごと | 実験的な画面空間／MSAA 効果 |
| `@builtin(sample_index)` | 補間なし、現在の標本番号を示す | MSAA 被覆の手動処理 |

次の WGSL は複数の補間モードを混用します。UV は既定の透視補間、材質 ID は `flat`、ワールド座標は視線方向計算のために別途渡しています。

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

見落とされがちな規則があります。**整数型の補間変数には必ず `@interpolate(flat)` を付けなければなりません**。ハードウェアは整数を小数補間できないためで、`u32` や `i32` を `@location` に置いて `flat` を忘れるとシェーダーコンパイルが失敗します。頂点からフラグメントへ整数を渡すとき、`flat` は性能選択肢ではなく構文上の必須条件です。

:::tip[💡 ヒント]
補間トラブルのデバッグでは、まず UV をそのまま色として出力してください（`vec4f(in.uv, 0.0, 1.0)`）。三角形内で赤緑が滑らかに遷移すれば透視補間は正常で、歪みや辺の飛びが出るなら `@interpolate` とクリップ空間の `w` を疑いましょう。
:::

:::warning[⚠️ よくある間違い]
頂点シェーダーの `@builtin(position)` とフラグメントシェーダーの同名組み込み値を混同しないでください。前者はクリップ空間（x、y はおおむね `[-w, w]`）、後者は原点が左上のウィンドウピクセル座標で、数値はまったく異なります。クリップ空間の値をフラグメントへ渡したい場合は別の `@location` 変数を使ってください。
:::

:::example[📝 例題 1：整数属性がコンパイルできない理由]
**問題**：ある WGSL が頂点出力 `@location(3) materialId: u32` とフラグメント入力 `@location(3) materialId: u32` を宣言したところ、「integer interpolation requires flat」というエラーが出ました。どう直しますか。また本当にピクセルごとに異なる材質番号が必要ならどうしますか。

**ステップ**：

1. 整数は小数補間できないため、WGSL はすべての整数型 `@location` 変数に `@interpolate(flat)` を要求する。
2. 頂点出力とフラグメント入力の両方に `@interpolate(flat)` を付ける（修飾子は両端で一致させる）。
3. ピクセルごとに材質を変えたい場合は、テクスチャ（材質アトラスや per-pixel データテクスチャ）に索引を入れ、フラグメントで UV から標本化する。
4. 三角形ごとに一材質なら `flat` がもっとも適切で帯域も節約できる。

**解答**：`@location(3) @interpolate(flat) materialId: u32` を両端に記述すればコンパイルが通り、三角形全体で同じ初期値が共有されます。ピクセル単位の変化が必要なら、整数を補間しようとせずテクスチャや storage buffer の参照へ切り替えましょう。
:::

:::example[📝 例題 2：補間修飾子の選択]
**問題**：テクスチャ付き三角形の画面端付近で、UV が 1.02 のように `[0, 1]` をわずかに超える値となり、標本化時に細い線が出ます。`perspective, center`、`perspective, centroid`、`flat` から最適なものを選び理由を述べてください。

**ステップ**：

1. `center` はピクセル中心で標本化するため、ピクセルが覆われていても中心が三角形外なら UV がわずかに飛び出る。
2. `centroid` は標本点を「ピクセルとプリミティブの交集」に制限するため、辺での UV 溢出を防げる。
3. `flat` は面全体の UV を同一にしてしまいテクスチャが壊れる。
4. よって `perspective, centroid` を選ぶ。

**解答**：頂点出力・フラグメント入力の両端で `@interpolate(perspective, centroid)` を一致させて宣言します。テクスチャに必要な透視正確な補間を保ちつつ、標本点をプリミティブ内に収めて細線を消せます。
:::

:::quiz[🧠 小テスト 3-2]
**1. WGSL で整数型の補間変数に必須の修飾子はどれですか。**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(sample_index)`

> 解説：整数は小数補間できないため、WGSL は整数 `@location` 変数に `flat` を必須とします。

**2. `@location` の既定の補間方式は何ですか。**
- [x] 透視正確な補間で、ピクセル中心において標本化する
- [ ] 補間しない
- [ ] `w` を無視した線形補間

> 解説：既定は perspective + center で、傾いた面でのテクスチャ歪みを防ぎます。

**3. 頂点シェーダーとフラグメントシェーダーの `@builtin(position)` の違いは何ですか。**
- [x] 前者はクリップ空間座標、後者はウィンドウピクセル座標
- [ ] 両者はまったく同じで名称だけが違う
- [ ] 前者が UV、後者が深度

> 解説：頂点段階の position はクリップ空間 `vec4f`、フラグメント段階では原点が左上のウィンドウ座標へ変換済みです。
:::

## 3-3 座標系・クリップ空間・深度

モデルローカル座標から最終ピクセルへ至るまで、頂点は一連の変換を通ります。**モデル行列**が物体をワールド空間へ置き、**視角行列**がワールドをカメラ空間へ移し、**投影行列**がカメラ視錐をクリップ空間へ圧縮します。WebGPU のクリップ空間は OpenGL と異なり、x・y が `[-w, w]` である一方、**z は `[0, w]`**（NDC の z は `[0, 1]`）です。`[-w, w]` ではありません。他 API の投影行列をそのまま移植すると、「近くの幾何が半分消える」「前後が逆転する」原因になります。

透視除法（`clipPos.xyz / clipPos.w`）で**正規化装置座標（NDC）**が得られます。x・y は `[-1, 1]`、z は `[0, 1]` です。続いてビューポート変換でピクセル座標へ写され、y 軸は左上原点へ反転し、z はそのまま深度バッファへ渡されます。深度比較は `depthCompare` で指定し、通常は `'less'`（近い方が勝つ）です。浮動小数点深度と組み合わせて遠方精度を大幅に上げる reverse-Z では `'greater'` と消去値 0.0 を使います。

投影行列の `w` 成分は深度情報を運びます。透視投影では `clipPos.w = -viewPos.z`（カメラ前方が正）となるため、**頂点シェーダーは正しい `w` を書かなければならず**、手抜きで `1.0` を入れると透視除法もクリッピングも機能しません。正交投影の `w` は 1 固定で、近大遠小は起きません。

| 空間／座標 | 範囲 | 生成するもの | 主な用途 |
| --- | --- | --- | --- |
| モデル空間 | 任意 | メッシュデータ | 幾何定義、局所演算 |
| ワールド空間 | 任意 | モデル行列 | ライティング、物理、シーン配置 |
| カメラ（視角）空間 | 慣例としてカメラ前方 z > 0 | 視角行列 | 視錐クリッピング、距離計算 |
| クリップ空間 | x,y ∈ [-w,w]、z ∈ [0,w] | 投影行列 | ハードウェアクリッピング、透視除法 |
| NDC | x,y ∈ [-1,1]、z ∈ [0,1] | 透視除法 | ビューポート変換 |
| ウィンドウ空間 | ピクセル座標、原点左上 | ビューポート変換 | ラスタライズ、フラグメント `@builtin(position)` |

次の WGSL は深度 `[0, 1]` の左手系透視投影行列を構築します。`mat4x4f` の列優先コンストラクタと合わせて読むと、ありがちな転置ミスを避けられます。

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

深度バッファの形式も同時に考えましょう。`depth24plus` と `depth32float` が一般的で、前者はメモリを節約し、後者は高精度で reverse-Z に向きます。パイプラインが `depthStencil` を宣言しているのに render pass に `depthStencilAttachment` が無い、あるいは `depthCompare` が `'always'` なのに深度書き込みが有効だと、「後に描いたものが常に覆う」「深度が一切更新されない」といった症状が出ます。

:::tip[💡 ヒント]
手前の赤い立方体と奥の青い立方体で深度をテストしましょう。青が常に赤を覆うなら、まず `depthCompare`（誤って `'greater'` にして消去値 1.0 になっていないか）を確認し、次に投影行列の z 欄が `[0, w]` に収まっているか調べます。
:::

:::warning[⚠️ よくある間違い]
OpenGL の `[-1, 1]` 深度投影行列をそのまま WebGPU へ持ち込むことです。近くの幾何が切り取られ、深度精度が無駄になり、前後関係が崩れます。もう一つの頻出ミスは頂点シェーダーで `clipPos.w` に `-viewPos.z` を設定し忘れることで、透視除法が機能しません。
:::

:::example[📝 例題 1：クリップ空間の頂点を検算する]
**問題**：カメラ空間の点 `viewPos = (0, 0, -10, 1)`（カメラは -z 方向を見る）に対し、上記 `perspectiveWebGPU` で `near = 1, far = 100` のとき、クリップ空間の z と w、および NDC z を求め、`[0, 1]` に収まるか確認してください。

**ステップ**：

1. `nf = 1 / (1 - 100) = -1/99`、`far * nf = -100/99`、`far * near * nf = -100/99`。
2. `clipZ = (far * nf) * (-10) + (far * near * nf) * 1 = (-100/99)(-10) - 100/99 = 900/99 ≈ 9.09`。
3. `clipW = -viewPos.z = 10`。
4. `ndcZ = clipZ / clipW = 9.09 / 10 ≈ 0.909` で `[0, 1]` 内のため深度クリッピングを通過する。

**解答**：`clipZ ≈ 9.09`、`clipW = 10`、`ndcZ ≈ 0.909` です。確認として `viewPos.z = -1` を代入すると `clipZ = 0`（near で NDC z = 0）、`-100` では `clipZ = 100 = clipW`（far で NDC z = 1）となり、WebGPU の `[0, 1]` 深度規約どおりです。
:::

:::example[📝 例題 2：OpenGL 投影の移植で物体が半分消えた]
**問題**：OpenGL の透視投影行列をそのまま WebGPU へ使ったところ、カメラ近くの物体が消え、遠方の深度も異常です。根本原因と修正方向を説明してください。

**ステップ**：

1. OpenGL のクリップ z は `[-w, w]`、WebGPU は `[0, w]` で、z の平行移動項が異なる。
2. OpenGL 行列では near に近い点の clipZ が負になり、WebGPU の `0 <= z <= w` で即座に切り捨てられる。
3. near を `z = 0`、far を `z = w` へ写す WebGPU 版投影行列へ差し替える。
4. `depthClearValue`、`depthCompare`（`'less'`、reverse-Z なら `'greater'`）、深度形式の整合も合わせて確認する。

**解答**：原因は深度範囲の約束の違いです。投影行列の第三欄を本節の WebGPU 版（`[0, 1]`）へ直せばクリッピングと精度は復旧します。reverse-Z を使う場合は消去値 0.0 と `depth32float` を併用してください。
:::

:::quiz[🧠 小テスト 3-3]
**1. WebGPU のクリップ空間 z の範囲は？**
- [x] `[0, w]`、透視除法後 NDC z は `[0, 1]`
- [ ] `[-w, w]`、NDC z は `[-1, 1]`
- [ ] `[0, 1]` で w とは無関係

> 解説：WebGPU はクリップ z を `[0, w]` とし、OpenGL の `[-w, w]` と異なります。投影行列移植時に最初に確認すべき点です。

**2. 透視投影下で頂点シェーダーの `clipPos.w` は通常何にしますか。**
- [x] カメラ前方の正の距離（例：`-viewPos.z`）
- [ ] 常に 1.0
- [ ] ビューポート幅 ÷ 高さ

> 解説：透視除法には `w` へ深度を残す必要があります。1.0 固定では近大遠小とクリッピングが機能しません。

**3. reverse-Z で遠方深度精度を上げるときの深度テスト設定は？**
- [x] `depthCompare: 'greater'`、`depthClearValue: 0.0`
- [ ] `depthCompare: 'less'`、`depthClearValue: 1.0`
- [ ] `depthCompare: 'always'`、`depthClearValue: 0.5`

> 解説：reverse-Z は近くが 1 に近く、遠くが 0 に近くなるため「大きいほど通過」とし消去値を 0 にします。浮動小数点深度との相性が良いものです。
:::

## 3-4 多重サンプリングとアンチエイリアス

幾何の辺をピクセルへラスタライズすると、階段状の**エイリアシング**（ギザギザ）が生じます。**多重サンプリングアンチエイリアス（MSAA）**は、一ピクセル内でプリミティブに覆われる複数の被覆標本（WebGPU では一般に 4×）を取り、標本ごとに深度テストと被覆判定を行ってから色を一ピクセルへ解決（resolve）します。斜めの辺は実際の被覆割合に応じて前景色と背景色が混ざり滑らかになり、フラグメントシェーダーを四倍実行する必要はありません（サンプルレート着色の例外を除く）。

WebGPU で MSAA を使うには三箇所を揃える必要があります。`sampleCount: 4` の**多重サンプリングカラーテクスチャ**（および同じ `sampleCount: 4` の深度テクスチャ）を render pass のアタッチメントにする、パイプラインの `multisample: { count: 4 }` を一致させる、そして render pass 記述子に `resolveTarget: context.getCurrentTexture().createView()` を指定して pass 終了時にスワップチェーンへ解決させる、です。4× アタッチメントに 1× パイプラインを合わせると検証に失敗します。

| アンチエイリアス方式 | 原理 | コスト | 適した場面 |
| --- | --- | --- | --- |
| なし（1×） | ピクセルごとに単一標本 | 最低 | ドット絵、デバッグ、オフライン計算 |
| MSAA 4× | ピクセルごとに 4 被覆標本を単一色へ解決 | 中（帯域とアタッチメント増） | 幾何の辺が中心の 3D シーン |
| SSAA（スーパーサンプリング） | 高解像度で描いて縮小 | 高（フラグメント数が増える） | 最高画質、オフライン描画 |
| FXAA／SMAA（後処理） | 色バッファから辺を検出して平滑化 | 低〜中 | MSAA 不可、またはディファード描画 |
| TAA（時間累積） | フレーム間でジッタして履歴を累積 | 中〜高、ゴースト処理が必要 | 細線・粒子の多いリアルタイム 3D |

次は 4× の色・深度アタッチメントを作成し、パイプラインに `multisample` を設定し、`resolveTarget` で解決する完全な流れです。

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

MSAA は**幾何の辺**を滑らかにしますが、**シェーダー内部の高周波詳細**（市松模様のテクスチャや鋭い手続き的模様）は消せません。フラグメント着色がピクセル中心で一度だけ走るためです。こうしたエイリアスには mipmap、異方性フィルタ（第 5 章）、または TAA／FXAA といった後処理が必要です。実務上の注意として、ウィンドウサイズが変わったら MSAA テクスチャも同じサイズで再生成し、スワップチェーンと一致させなければ解決失敗や画像の伸びを招きます。

:::tip[💡 ヒント]
まず 1× で幾何・深度・色が正しいことを確認してから 4× へ切り替え、「アタッチメントの `sampleCount`、パイプラインの `multisample.count`、`resolveTarget`」の三箇所を順に確かめましょう。どれか一つが欠けると画面が真っ黒になるか検証エラーが出ます。
:::

:::warning[⚠️ よくある間違い]
`resolveTarget` を指定しているのに MSAA アタッチメントの `storeOp` を `'store'` にすると、合法ではあるものの 4× の色を余分に保存して帯域を無駄にします。`'discard'` を選びましょう。もう一つはカラーアタッチメントだけ 4× にして深度アタッチメントの `sampleCount: 4` を忘れることで、深度テストと被覆標本が一致しなくなります。
:::

:::example[📝 例題 1：三角形の斜辺を滑らかにする]
**問題**：1× 描画で斜辺が目立ってギザギザしています。4× MSAA へ切り替えるために必要な設定を列挙し、フラグメントシェーダーを通常書き換えなくてよい理由を説明してください。

**ステップ**：

1. canvas と同じサイズで `sampleCount: 4` のカラー・深度テクスチャを作る。
2. パイプラインに `multisample: { count: 4 }` を加え、深度形式をアタッチメントと一致させる。
3. render pass の `colorAttachments[0]` に `view: msaaColor.createView()`、`resolveTarget: context.getCurrentTexture().createView()`、`storeOp: 'discard'` を指定する。
4. `depthStencilAttachment.view` を 4× 深度テクスチャへ向け、`depthStoreOp: 'discard'` とする。
5. リサイズ時に二つの 4× テクスチャを再生成する。

**解答**：これでハードウェアがピクセルごとに 4 個の被覆標本を取り、pass 終了時にスワップチェーンへ解決します。WebGPU は既定でサンプルではなくピクセル単位にフラグメント着色するため、シェーダー本体は通常そのままで構いません。MSAA が主に変えるのは被覆と深度の解決であり、サンプル単位の効果が要る場合だけ `@interpolate(..., sample)` と `@builtin(sample_index)` を使います。
:::

:::example[📝 例題 2：MSAA を有効にしても市松模様がちらつく]
**問題**：4× MSAA をオンにすると斜辺は滑らかになりましたが、市松模様のテクスチャは移動時に依然としてモアレとちらつきが出ます。理由と対策を説明してください。

**ステップ**：

1. MSAA は幾何の被覆標本を増やすだけで、フラグメント着色はピクセル中心で一度だけ行われ、シェーダー内の高周波模様を平均できない。
2. 市松模様を縮小すると空間周波数がピクセル標本率を超え、エイリアシングとモアレが生じる。
3. テクスチャなら完全な mipmap を生成し、線形／異方性フィルタで標本化する。
4. 手続き的模様なら `fwidth()` による解析的平滑化、または TAA／FXAA の後処理を併用する。

**解答**：MSAA は「辺の被覆」、対策は「材質の周波数」に対するものです。mipmap とフィルタ、あるいは `fwidth()` による調整を用いましょう。二種類のエイリアスは別々に扱う必要があり、MSAA だけですべてが解決するわけではありません。
:::

:::quiz[🧠 小テスト 3-4]
**1. 4× MSAA を使うとき、4 にする必要がない項目はどれですか。**
- [x] 頂点シェーダーの出力変数の数
- [ ] カラーアタッチメントの `sampleCount`
- [ ] 深度アタッチメントの `sampleCount`
- [ ] パイプラインの `multisample.count`

> 解説：MSAA はアタッチメントの標本数とパイプライン設定に関わるだけで、シェーダー変数の数は増えません。

**2. `resolveTarget` の役割は何ですか。**
- [x] 多重サンプリングの結果を単一標本のテクスチャ（通常はスワップチェーン）へ解決すること
- [ ] 深度バッファを CPU へコピーすること
- [ ] 頂点バッファを再生成すること

> 解説：ハードウェアは pass 終了時に 4× の被覆結果を `resolveTarget` へ解決し、表示や後続の標本化に渡します。

**3. MSAA が直接消せないエイリアスはどれですか。**
- [x] 高周波の市松模様テクスチャを縮小したときのモアレ
- [ ] 三角形の斜辺の階段状ギザギザ
- [ ] 多角形シルエットのギザギザ

> 解説：MSAA は幾何被覆を扱います。テクスチャや手続き的模様の高周波エイリアスには mipmap・フィルタ・後処理が必要です。
:::

:::try[🧪 やってみよう]
同じ三角形を 1× と 4× MSAA で描いて斜辺を比べましょう。次に `@interpolate(perspective, center)` を `@interpolate(perspective, centroid)` へ替え、三角形境界の細線が消えるか観察します。最後に `@location` の整数へ `flat` を付けずにコンパイルし、エラーメッセージを読んで原因を即座に説明できるようにしてください。
:::

:::challenge[🔥 チャレンジ問題]
`position(vec3f)`、`normal(vec3f)`、`uv(vec2f)` をインターリーブしたバッファを作り、意図的に `arrayStride` を誤らせて（例：UV の 8 バイトを抜く）画面症状を記録しましょう。その後 14（`float16x2` の UV）または 32（`float32x2` の UV）へ直し、`byteLength / arrayStride` で頂点数を検証します。続いて 4× MSAA と `depth32float` を加え、手前と奥の立方体で深度順を確認し、三行のトラブルシューティングメモを書いてください。
:::

:::key[🔑 用語カード]
**頂点レイアウト（vertex layout）**：頂点のストライド・属性オフセット・フォーマットを記述する設定。**arrayStride**：隣り合う頂点の開始点間のバイト距離。**インターリーブ（interleaved）**：複数属性を同一バッファの一つの頂点内に置くこと。**@location**：頂点出力とフラグメント入力を対応付ける属性番号。**補間（interpolation）**：ハードウェアが三角形内で変数値を計算する過程。**@interpolate(flat)**：補間を止め、一面で同じ値を共有する修飾子。**centroid**：標本点をピクセルとプリミティブの交集に制限する補間位置。**クリップ空間（clip space）**：投影後・透視除法前の座標空間で、WebGPU の z は `[0, w]`。**NDC**：透視除法後の正規化装置座標で z は `[0, 1]`。**透視除法**：クリップ座標を `w` で割って NDC を得る操作。**MSAA**：複数の被覆標本で幾何の辺を滑らかにする多重サンプリングアンチエイリアス。**resolveTarget**：多重サンプリング結果を受け取る単一標本テクスチャ。
:::

:::exam[🏆 大テスト：第 3 章]
**1. `float32x3` の位置と `float32x2` の UV をインターリーブした頂点バッファの正しい `arrayStride` は？**
- [x] 20 バイト
- [ ] 12 バイト
- [ ] 8 バイト

> 解説：ストライドは位置 12 バイトと UV 8 バイトを含む隣頂点間の距離、すなわち 20 バイトです。

**2. シェーダーが `@location(2) id: u32` を宣言するとき、コンパイルに必須の修飾子は？**
- [x] `@interpolate(flat)`
- [ ] `@interpolate(perspective, center)`
- [ ] `@builtin(vertex_index)`

> 解説：整数は小数補間できないため、WGSL は整数 `@location` 変数に `flat` を必須とします。

**3. `@location` の既定の補間方式は？**
- [x] 透視正確な補間でピクセル中心において標本化する
- [ ] 補間しない
- [ ] `w` を無視する線形補間

> 解説：既定は perspective + center で、傾いた面でのテクスチャ歪みを防ぎます。

**4. WebGPU のクリップ空間 z の範囲は？**
- [x] `[0, w]`
- [ ] `[-w, w]`
- [ ] `[0, 1]` で w と無関係

> 解説：WebGPU は `[0, w]`（NDC z は `[0, 1]`）を採用し、OpenGL の `[-w, w]` と異なります。

**5. 透視投影で頂点シェーダーは `clipPos.w` をどう設定すべきですか。**
- [x] カメラ前方の正の距離（例：`-viewPos.z`）とする
- [ ] 常に 1.0 とする
- [ ] 0.0 とする

> 解説：透視除法には `w` へ深度を残す必要があります。1.0 固定では近大遠小とクリッピングが壊れます。

**6. reverse-Z のとき深度消去値と比較関数はどうあるべきですか。**
- [x] `depthClearValue: 0.0`、`depthCompare: 'greater'`
- [ ] `depthClearValue: 1.0`、`depthCompare: 'less'`
- [ ] `depthClearValue: 0.5`、`depthCompare: 'always'`

> 解説：reverse-Z では近くが 1・遠くが 0 に近づくため「大きいほど通過」、消去値は 0 とします。

**7. 4× MSAA を有効にするとき、4 にする必要がないのはどれですか。**
- [x] 頂点シェーダーの出力変数数を 4 倍にすること
- [ ] カラーアタッチメントの `sampleCount`
- [ ] 深度アタッチメントの `sampleCount`
- [ ] パイプラインの `multisample.count`

> 解説：MSAA はアタッチメントとパイプラインの標本数設定であり、シェーダー変数の数は変えません。

**8. `resolveTarget` は何を指しますか。**
- [x] 4× の解決結果を受け取る単一標本テクスチャ（通常はスワップチェーン）
- [ ] 別の 4× 深度テクスチャ
- [ ] CPU が読めるステージングバッファ

> 解説：ハードウェアは pass 終了時に多重サンプリング結果を `resolveTarget` へ解決します。

**9. 辺の UV がわずにはみ出して細線が出るとき、どの修飾子が効きますか。**
- [x] `@interpolate(perspective, centroid)`
- [ ] `@interpolate(flat)`
- [ ] `@location` を外す

> 解説：`centroid` は標本点をピクセルとプリミティブの交集に収め、辺での補間溢出を防ぎます。

**10. MSAA をオンにしても市松模様テクスチャが縮小時にちらつくときの最も効果的な対策は？**
- [x] mipmap と適切なフィルタを整備する、または手続き的模様を `fwidth()` で平滑化する
- [ ] MSAA を 4× から 16× へ上げれば完全に解決する
- [ ] 深度テストを切る

> 解説：MSAA は幾何被覆を扱います。材質の高周波エイリアスには mipmap・フィルタ・後処理が必要です。
:::
