---
title: 'レンダリングパイプラインの再確認と性能思考'
order: 1
level: 3
minutes: 20
summary: 'WebGPU のレンダリングパイプラインと WGSL シェーダーのデータフローを最初から見直し、bind group とパイプライン設定による状態管理を理解する。GPU の並列実行・レイテンシ・スループットの考え方を身につけ、応用編の学習経路とデバッグ可能な開発環境を整える。'
---

:::note[📌 この章のポイント]
これまで WebGPU で三角形や立方体を描けるようになりました。次に問うべきは「なぜ速いのか、そしてなぜ時々速くないのか」です。この章ではまずレンダリングパイプラインを最初から最後まで分解して復習し、続いて bind group とパイプライン設定がどのように状態を管理するかを明確にします。さらに GPU の並列実行・レイテンシ・スループットの思考モデルを築き、最後に以降十章の学習経路と実際にデバッグできる開発環境を整理します。
:::

## 1-1 入門から応用へ：パイプラインの全体像

入門段階では、50 行にも満たない JavaScript で画面に回転する三角形を表示できます。adapter と device を取得し、canvas の提示フォーマットを設定し、WGSL をコンパイルして render pipeline を作り、render pass の中で `draw(3)` を呼ぶ——これで結果は見えますが、WebGPU を「頂点を入れると色が出てくるブラックボックス」と誤解しがちです。応用編の第一歩は、この箱を開けて、データがどのプログラム可能ステージと固定機能ステージを流れるのか、そしてどの状態がパイプライン生成時にすでに凍結されているのかをはっきり見ることです。

WebGPU の**レンダリングパイプライン**（render pipeline）は不変のオブジェクトです。頂点入力形式、シェーダーモジュールとエントリーポイント、プリミティブトポロジー、クリッピングとラスタライズ設定、深度・ステンシル状態、ブレンディング方式、出力アタッチメント形式をひとつにまとめます。WebGL の「いつでも大域状態を書き換える」モデルと異なり、WebGPU では描画前に該当する `GPURenderPipeline` を生成しておく必要があります。ドライバーが事前に検証・コンパイルするため、実行時の状態切り替えコストが低く、挙動も予測しやすくなります。言い換えれば、パイプラインは即時に効く命令列ではなく、あらかじめ埋められた設定表なのです。

データフローとして、一フレームの描画は次のステージを順に通ります。

| ステージ | 主な処理 | プログラム可能 | 対応する設定 |
| --- | --- | --- | --- |
| 頂点入力アセンブリ | `vertex.buffers` の `arrayStride` と `attributes` に従って頂点データを読む | いいえ | JS の `GPUVertexBufferLayout` |
| 頂点シェーダー | 頂点ごとに一度実行し、クリップ空間座標を計算して補間データを出力 | はい | WGSL の `@vertex` 関数 |
| プリミティブアセンブリとクリッピング | トポロジーに従って三角形を組み、視錐クリッピングと透視除算を行う | いいえ | JS の `primitive.topology` |
| ラスタライズ | 三角形を覆うフラグメントへ変換し、頂点出力を補間する | いいえ | `cullMode`、`frontFace` |
| フラグメントシェーダー | フラグメントごとに一度実行し、最終色を計算する | はい | WGSL の `@fragment` 関数 |
| 深度／ステンシルとブレンディング | 深度テストで残すか決め、既存のアタッチメント色と混ぜる | 一部設定可能 | `depthStencil`、`blend` |
| 出力アタッチメント | カラーアタッチメントへ書き込み、最後に canvas へ表示 | いいえ | `renderPass` のアタッチメント記述 |

WGSL が制御するのは頂点とフラグメントの二ステージだけで、他はすべてパイプライン記述子で設定される固定機能です。ここが応用学習の分かれ目です。入門ではシェーダーを「色を返す関数」として扱いますが、応用では頂点出力の補間方法、深度テスト、アタッチメントの読み書きまで含めてパイプライン全体を協調させる必要があります。

次はもっとも簡潔な WGSL で、頂点シェーダーとフラグメントシェーダーが `VertexOut` 構造体を通じてバトンを渡し、`@group(0) @binding(0)` の uniform バッファから MVP 行列を読む様子を示します。

```wgsl
struct Uniforms {
  mvp : mat4x4f,
};

@group(0) @binding(0) var<uniform> u : Uniforms;

struct VertexOut {
  @builtin(position) clip : vec4f,
  @location(0) color : vec4f,
};

@vertex
fn vs_main(@location(0) pos : vec3f, @location(1) color : vec4f) -> VertexOut {
  var out : VertexOut;
  out.clip = u.mvp * vec4f(pos, 1.0);
  out.color = color;
  return out;
}

@fragment
fn fs_main(in : VertexOut) -> @location(0) vec4f {
  return in.color;
}
```

シェーダーとパイプラインが揃っても、「いつ描き、どこへ描くか」を指定する必要があります。`GPUCommandEncoder` は `beginRenderPass` でレンダーパスを開始し、記述子にカラーアタッチメント（通常は `context.getCurrentTexture().createView()`）、`loadOp`、`storeOp` を指定します。続いて `setPipeline`、`setBindGroup`、`setVertexBuffer` を順に呼び、最後に `draw` します。すべてのコマンドは一旦コマンドバッファに記録され、`device.queue.submit([encoder.finish()])` でまとめて GPU キューへ送られます。「パイプライン生成（一度きり・不変）」と「コマンド符号化（毎フレーム繰り返す）」の役割分担を理解することが、以降の性能分析の基礎になります。

:::tip[💡 ヒント]
パイプラインの挙動が想定どおりでないときは、まずデータフロー図を描いて「頂点入力 → 頂点シェーダー → ラスタライズ → フラグメントシェーダー → アタッチメント」を枠ごとに照合してください。`vertex.buffers.attributes` と WGSL の `@location` が一対一で対応しているか、頂点出力とフラグメント入力の `@location` 番号と型が一致しているかを確認すれば、大半の検証エラーは特定できます。
:::

:::warning[⚠️ よくある間違い]
WebGPU を WebGL のような可変状態機械とみなし、`draw` の間でブレンドモードやシェーダーを直接差し替えようとすることです。WebGPU のパイプラインは生成後に変更できず、出力形式・トポロジー・ブレンディングの変化には別のパイプラインオブジェクトが必要です。もう一つの高頻度ミスは、頂点位置をクリップ空間へ変換し忘れることです。画面が真っ白になっても検証エラーは出ません。
:::

:::example[📝 例題 1：パイプラインのステージ順とプログラム可能な箇所]
**問題**：色付き三角形を描画するプログラムについて、頂点データがバッファから画面へ至るまでのステージを順に列挙し、WGSL が制御する箇所と JS のパイプライン記述子が設定する箇所を指摘してください。

**ステップ**：

1. 入力側から始める：頂点バッファが `arrayStride` と `attributes` に従って読まれる。
2. 最初のプログラム可能ステージへ：頂点シェーダー（`@vertex`）が `@builtin(position)` を計算する。
3. 固定機能へ：プリミティブアセンブリ、クリッピング、透視除算、ラスタライズが続き、頂点出力が補間される。
4. 二つ目のプログラム可能ステージへ：フラグメントシェーダー（`@fragment`）が色を決める。
5. 最後に深度／ステンシルテストとブレンディングを経て、カラーアタッチメントへ書き込まれ表示される。

**解答**：順序は「頂点入力アセンブリ → 頂点シェーダー → プリミティブアセンブリとクリッピング → ラスタライズ → フラグメントシェーダー → 深度／ステンシルとブレンディング → 出力アタッチメント」です。WGSL が制御するのは頂点シェーダーとフラグメントシェーダーのみで、入力形式・トポロジー・カリング・深度・ブレンディングはすべて JS のパイプライン記述子と render pass が設定します。
:::

:::example[📝 例題 2：`@builtin(position)` と `@location(0)` の読み分け]
**問題**：上記 WGSL の `VertexOut` には `@builtin(position) clip` と `@location(0) color` があります。両者の役割の違いと、フラグメントシェーダーの引数型を `vec3f` にした場合に何が起きるかを説明してください。

**ステップ**：

1. `@builtin(position)` は組み込みセマンティクスで、頂点シェーダーはクリップ空間座標を出力し、ラスタライズが三角形の覆うフラグメントを決めるのに使う。フラグメント側で同じ組み込み値を読むと、座標はウィンドウ空間になっている。
2. `@location(0)` はユーザー定義の補間チャネルで、ここでは頂点色をフラグメントシェーダーへ渡すために使う。
3. 頂点出力とフラグメント入力は `@location` 番号と型の両方が一致しなければパイプライン検証に通らない。

**解答**：`clip` は幾何位置と覆う範囲を決める組み込みセマンティクス、`color` は三角形内で補間される独自データです。フラグメント引数を `vec3f` に変えると頂点出力の `vec4f` と型が合わず、パイプライン生成時に検証エラーが発生します。`vec4f` に戻すか、両側の宣言を揃えて変更してください。
:::

:::quiz[🧠 小テスト 1-1]
**1. WebGPU の `GPURenderPipeline` について正しい記述はどれですか。**
- [x] 生成後は不変で、状態や形式を変えるには別のパイプラインを作る必要がある
- [ ] `draw` のたびにメソッドを呼んでブレンドモードを即時切替できる
- [ ] WGSL 文字列だけを管理し、深度やブレンディング設定は含まない

> 解説：パイプラインは入力形式・シェーダー・トポロジー・深度・ブレンディングを一括で凍結し、事前的な検証と実行時切替コストの低減を実現します。

**2. WGSL シェーダーが制御しないステージはどれですか。**
- [x] ラスタライズ
- [ ] 頂点シェーダー
- [ ] フラグメントシェーダー

> 解説：WebGPU のレンダリングパイプラインでプログラム可能なのは頂点とフラグメントです。ラスタライズ・クリッピング・プリミティブアセンブリは固定機能として記述子で設定します。

**3. render pass 内でのコマンドの正しい順序はどれですか。**
- [x] `setPipeline` → `setBindGroup` → `setVertexBuffer` → `draw` → `device.queue.submit`
- [ ] `draw` → `setPipeline` → `device.queue.submit` → `setBindGroup`
- [ ] `device.queue.submit` → `beginRenderPass` → `setPipeline` → `draw`

> 解説：まずパイプラインと必要なリソースを設定してから描画コマンドを発行し、統合されたコマンドバッファを最後に `queue.submit` で GPU へ送ります。
:::

## 1-2 状態とリソース：bind group とパイプライン設定

レンダリングパイプラインが「どう計算するか」を決めるなら、**bind group** は「何のデータで計算するか」を決めます。シェーダー内の `@group(n) @binding(m)` 宣言はすべて、CPU 側が提供すべきリソーススロットです。これらの型、可視ステージ、全体の並び方を記述するのが **bind group layout** で、**pipeline layout** が複数の bind group layout を group 番号順に組み合わせてパイプラインに結び付けます。三者は「宣言 → 配置 → 実体」の階層をなし、layout は型契約、bind group は具体的なバッファやテクスチャを詰めた数据包、パイプラインはその layout を保持して毎回の `setBindGroup` が正当か検証します。

WebGPU ではパイプライン生成時に `layout: 'auto'` を渡すと、実装が bind group layout を自動推論します。試作には便利ですが、応用開発では**明示的な layout を構築する**ことがほぼ推奨されます。一つには複数のパイプラインで同じ pipeline layout を共有し、同一の bind group をそのまま再利用できるためです。二つには `visibility` と `buffer.type` を厳密に制御でき、読み取り専用リソースを誤って書き込み可能にしたり、不要なステージへ見せたりする事故を防げるためです。三つにはシェーダー側と JS 側の記述の食い違いを早い段階で検出できます。

| リソース種別 | WGSL 宣言 | bind group layout の欄 | 一般的な可視ステージ |
| --- | --- | --- | --- |
| uniform バッファ | `var<uniform>` | `buffer: { type: 'uniform' }` | VERTEX / FRAGMENT / COMPUTE |
| 読み取り専用 storage バッファ | `var<storage, read>` | `buffer: { type: 'read-only-storage' }` | VERTEX / FRAGMENT / COMPUTE |
| 読み書き storage バッファ | `var<storage, read_write>` | `buffer: { type: 'storage' }` | FRAGMENT / COMPUTE（VERTEX は不可） |
| サンプリング対象テクスチャ | `texture_2d<f32>` | `texture: { sampleType: 'float' }` | VERTEX / FRAGMENT / COMPUTE |
| ストレージテクスチャ | `texture_storage_2d<rgba8unorm, write>` | `storageTexture: { access: 'write-only' }` | FRAGMENT / COMPUTE |
| サンプラー | `sampler` | `sampler: { type: 'filtering' }` | VERTEX / FRAGMENT / COMPUTE |

次の JavaScript は、明示的な bind group layout、pipeline layout、bind group を作成し、それらをレンダリングパイプラインへ組み込む例です。

```js
const bindGroupLayout = device.createBindGroupLayout({
  entries: [
    { binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
  ],
});

const pipelineLayout = device.createPipelineLayout({
  bindGroupLayouts: [bindGroupLayout],
});

const bindGroup = device.createBindGroup({
  layout: bindGroupLayout,
  entries: [
    { binding: 0, resource: { buffer: uniformBuffer } },
    { binding: 1, resource: textureView },
    { binding: 2, resource: sampler },
  ],
});

const pipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_main', buffers: [vertexBufferLayout] },
  fragment: { module, entryPoint: 'fs_main', targets: [{ format: presentationFormat }] },
  primitive: { topology: 'triangle-list' },
});
```

実務上もっとも重要な設計判断は、**更新頻度によるグループ分け**です。毎フレーム変わるカメラ行列と時刻は group 0、材質ごとに替わるテクスチャとサンプラーは group 1、オブジェクトごとに異なるモデル行列は group 2 に置きます。描画時は `setBindGroup(0, frameGroup)` を一度だけ呼び、材質とオブジェクトの境目で group 1 と group 2 を切り替えればよい。この分け方により状態変更の回数が実際の変化とぴったり一致し、同じ pipeline layout を共有する複数パイプライン同士で bind group を再利用でき、組み合わせごとにパイプラインを再生成する必要がなくなります。

bind group の寿命にも注意してください。生成した時点のバッファとテクスチャビューを取り込むため、別のテクスチャに差し替えたいときは新しい bind group を作る（あるいは同じ `GPUBuffer` の内容を更新する）必要があります。また、bind group が参照するリソースは、その bind group が使われている間は破棄してはいけません。さもなければ検証エラーや実行時エラーになります。

:::tip[💡 ヒント]
bind group を「毎フレーム・毎材質・毎オブジェクト」の三層に分け、すべてのパイプラインでひとつの pipeline layout を共有しましょう。シーンに数百のオブジェクトがあっても、毎フレームの `setBindGroup(0, ...)` は一度だけで済み、他の層は本当に変化したときだけ切り替わるため、状態管理が非常にすっきりします。
:::

:::warning[⚠️ よくある間違い]
第一の典型は bind group layout と WGSL 宣言の不一致です。たとえばシェーダーが `var<storage, read_write>` と書いているのに layout が `read-only-storage` だったり、`visibility` に必要なステージが抜けていたりすると、パイプライン生成時の検証に失敗します。第二は「材質の種類 × メッシュの種類」ごとに独立したパイプラインを作って数が爆発することです。シェーダーと出力形式が同じなら、パイプラインを共有して bind group だけ差し替えるべきです。
:::

:::example[📝 例題 1：更新頻度による bind group 設計と呼び出し回数の見積もり]
**問題**：1 台のカメラ、4 種類の材質、100 個のオブジェクト（各オブジェクトは 1 種類の材質を使用）があるシーンで、毎フレーム／毎材質／毎オブジェクトを group 0／1／2 に分けたとき、100 個すべてを描画するのに必要な `setBindGroup` 呼び出しはおよそ何回でしょうか。すべてを単一の group 0 に詰めた場合はどうなるでしょうか。

**ステップ**：

1. group 0（毎フレーム）：フレーム開始時に 1 回設定する。
2. group 1（毎材質）：材質順に描画すれば 4 種類それぞれで 1 回、計 4 回。
3. group 2（毎オブジェクト）：各オブジェクトが異なるモデル行列を持つため 100 回。
4. 合計はおよそ 1 + 4 + 100 = 105 回。
5. 単一 group なら、全リソースを含む bind group を各オブジェクトごとに作り直す／設定し直す必要があり少なくとも 100 回。加えて毎フレームカメラ情報を再アップロードしなければならず柔軟性も落ちる。

**解答**：分け後は約 105 回で、カメラ uniform はフレームごとに一度だけアップロードします。単一 group も表面上は約 100 回ですが、毎フレームのデータを共有できずパイプライン間での再利用も難しく、一欄が変わっただけで bind group 全体を再構築する羽目になります。さらにモデル行列を storage buffer へ移して `instance_index` で参照すれば、group 2 の切替回数をほぼゼロまで減らせます。
:::

:::example[📝 例題 2：WGSL から bind group layout を逆算する]
**問題**：あるシェーダーが `@group(0) @binding(0) var<uniform> camera : Camera;`（VERTEX で使用）、`@group(0) @binding(1) var albedo : texture_2d<f32>;` および `@group(0) @binding(2) var samp : sampler;`（両方とも FRAGMENT で使用）と宣言しています。対応する `createBindGroupLayout` の `entries` を書いてください。

**ステップ**：

1. binding 0：uniform バッファ、可視ステージは `GPUShaderStage.VERTEX`。
2. binding 1：float のサンプリング対象テクスチャ、可視ステージは `GPUShaderStage.FRAGMENT`。
3. binding 2：filtering サンプラー、可視ステージは `GPUShaderStage.FRAGMENT`。
4. 三つとも group 0 なので、同じ `entries` 配列に並べる。

**解答**：順に `{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: { type: 'uniform' } }`、`{ binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }`、`{ binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } }` です。binding 番号・リソース型・visibility のいずれかが合わなければパイプライン検証に失敗します。
:::

:::quiz[🧠 小テスト 1-2]
**1. WebGPU において bind group layout はどんな役割を果たしますか。**
- [x] 一組の binding の型と可視ステージを定義し、シェーダーと JS リソースの間の型契約となる
- [ ] 頂点データやインデックスデータを直接格納する
- [ ] コマンドバッファを GPU キューへ送る

> 解説：layout は各 binding のリソース種別と可視ステージを記述します。実際の buffer／texture／sampler を詰めるのは bind group です。

**2. 応用プロジェクトが `layout: 'auto'` ではなく明示的な pipeline layout を好むのはなぜですか。**
- [x] 複数パイプライン間で layout と bind group を共有でき、visibility とリソース型を厳密に制御できるため
- [ ] `layout: 'auto'` が WebGPU 仕様から削除されたため
- [ ] 自動 layout ではシェーダーが uniform を読めないため

> 解説：明示的な layout は再利用と厳格な契約を提供し、状態切替やデバッグコストを下げる鍵です。`'auto'` は試作には今も使えます。

**3. VERTEX ステージの可視範囲に置けないリソースはどれですか。**
- [x] `var<storage, read_write>`（読み書き可能な storage バッファ）
- [ ] `var<uniform>`
- [ ] `var<storage, read>`

> 解説：WebGPU は頂点シェーダーから storage バッファへの書き込みを禁じているため、読み書き可能な storage バッファは FRAGMENT または COMPUTE に限られます。
:::

## 1-3 GPU の実行モデル：並列性・レイテンシ・スループット

正しい結果を出すのは第一歩にすぎません。プログラムを「速く」するには、GPU の考え方に切り替える必要があります。CPU が得意なのは低い**レイテンシ**（latency）です。数クロックで一つのやや複雑な演算を終え、分岐予測やアウトオブオーダー実行も単一スレッドを少しでも早く終わらせるための仕組みです。一方 GPU が得意なのは高い**スループット**（throughput）です。何千ものスレッドにそれぞれ小さな計算を同時にさせ、膨大な並列性で単位時間あたりの総出力を稼ぎます。WGSL の `@vertex` や `@fragment` エントリーポイントが一度呼ばれることを **invocation** と呼び、ハードウェアは複数の invocation を warp（NVIDIA、多くは 32 レーン）または wavefront（AMD、多くは 64 レーン）にまとめ、SIMD／SIMT で同じ命令を揃って実行します。

この階層を理解することが性能判断の土台です。compute を例にすると、`@workgroup_size(64)` は 1 workgroup あたり 64 個の invocation を指定し、`dispatchWorkgroups(x, y, z)` は全体で何個の workgroup を起動するかを決めます。各 invocation は `@builtin(global_invocation_id)` から大域配列内での自分のインデックスを知り、一つまたは複数の要素を処理します。次の WGSL はこの対応をそのまま表しています。

```wgsl
@group(0) @binding(0) var<storage, read> input : array<f32>;
@group(0) @binding(1) var<storage, read_write> output : array<f32>;

@compute @workgroup_size(64)
fn scale_main(@builtin(global_invocation_id) gid : vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&input)) {
    return;
  }
  output[i] = input[i] * 2.0;
}
```

並列性だけでは足りず、GPU は**レイテンシの隠蔽**でパイプラインを満たし続けます。ある warp がビデオメモリからの読み込み（数百クロック）を待っている間、ハードウェアは別の準備済み warp へ切り替えて演算単元を遊ばせません。一つの実行単元に同時に resident できる warp 数を**占有率高**（occupancy）と呼び、レジスタ使用量と workgroup 共有メモリ容量に制限されます。invocation 一人あたりが使うレジスタが多いほど、同時に置ける warp は減ります。一方、同じ warp 内の invocation が別々の分岐へ入ると（**分岐の発散**、divergence）、ハードウェアは各経路を順番に実行して該当しないレーンをマスクするため、実効並列度が落ちます。

| 指標 | 定義 | 一般的な単位 | 最適化との関係 |
| --- | --- | --- | --- |
| レイテンシ（latency） | 単一操作を発行してから完了するまでの時間 | クロック／ミリ秒 | CPU が敏感；GPU は warp 切替で隠す |
| スループット（throughput） | 単位時間に完了する総作業量 | GFLOP/s、ピクセル／秒 | GPU の中核指標、バッチが大きいほど有利 |
| 帯域（bandwidth） | メモリ読み書きのデータ転送速度 | GB/s | メモリ集約型課題の天井 |
| 占有率（occupancy） | 実行単元上に同時に存在する warp の割合 | パーセント | レジスタと共有メモリ使用量で下がる |
| 発散（divergence） | 同一 warp 内で実行経路が一致しないこと | 割合 | 同じ warp 内では同じ分岐へ揃える |

CPU と GPU が**非同期**に動くことも絶対に忘れないでください。`device.queue.submit` はコマンドをキューへ入れただけで即座に戻り、この時点で GPU は計算を始めたばかりかもしれません。結果を確定したり時間を測ったりするには `device.queue.onSubmittedWorkDone()` を待つ、fence を使う、あるいは `timestamp-query` で GPU 側の時間を計る必要があります。毎フレームの工作量が極端に少ないと、GPU は二回の submit の間を空待ちし、ボトルネックはシェーダーではなく CPU の提出速度やバッチ数の少なさになります。ボトルネックを見極めるには「演算量 ÷ メモリ読み書き量」という roofline の直感が役立ちます。比值が高ければ演算集約型、低ければたいてい帯域で詰まっています。

:::tip[💡 ヒント]
まず複数の小さな描画や dispatch をより大きなバッチへまとめ、各 warp にメモリ遅延を隠せるだけの仕事を与えましょう。あわせて同じ warp の invocation が連続したメモリへアクセスする（coalesced access）ようにすると、一行のアルゴリズム微調整よりずっとスループットが上がることが多いものです。計時は必ず GPU の timestamp か `onSubmittedWorkDone()` を基準にしてください。
:::

:::warning[⚠️ よくある間違い]
`performance.now()` で `queue.submit` を挟んでそれを「GPU 実行時間」と呼ぶのは誤りで、CPU がキューへ並べる時間しか測れていません。もう一つの誤解は「スレッドが多いほど必ず速い」です。ハードウェアの並列容量を超え、レジスタスピルやメモリ帯域の飽和が起きると、workgroup を増やすほど遅くなることがあります。スピルはデータを行き来させ、キャッシュを壊す原因にもなります。
:::

:::example[📝 例題 1：分岐の発散が 1 warp に与える影響]
**問題**：32 レーンの warp で、16 レーンが `if (i % 2 == 0)` を満たして A 経路へ、残り 16 レーンが `else` の B 経路へ進みます。A・B それぞれ 10 クロックかかるとき、スケジューリング を無視するとこの warp は何クロックで終わるでしょうか。全レーンが同じ経路を通る場合と比べ、効率はどれほど落ちますか。

**ステップ**：

1. SIMD ハードウェアは warp 全体へ同じ命令を出すため、半分ずつ別経路を同時に走らせることはできない。
2. B レーンをマスクして A 経路を 10 クロック実行し、次に A レーンをマスクして B 経路を 10 クロック実行する。
3. 合計はおよそ 10 + 10 = 20 クロック。
4. 全レーンが同じ経路なら 10 クロックで済むため、二倍の時間がかかり実効並列度は半分になる。

**解答**：約 20 クロックで、効率はおおよそ半減します。改善には、分岐条件を warp 単位で揃える（workgroup や連続インデックスの塊で分ける）か、分岐のない `select()` による数式書き換えを用いる方法があります。
:::

:::example[📝 例題 2：一度の大きな dispatch と多数の小さな dispatch の比較]
**問題**：100 万個の `f32` に 2.0 を掛ける際、「1 回の `dispatchWorkgroups(15625)`（各グループ 64 本）」と「1000 回の `dispatchWorkgroups(16)`」を比べると、どちらのスループットが高いでしょうか。理由も述べてください。

**ステップ**：

1. 前者：15625 × 64 = 1,000,000 invocation で全要素をぴったり覆い、dispatch の符号化とスケジュールは 1 回だけ。
2. 後者：1 回あたり 16 × 64 = 1024 本で、1000 回合計 1,024,000 本。999 回分の追加 dispatch とコマンド符号化に加え、末尾の境界チェックも余分に必要。
3. 総演算量はほぼ同じだが、CPU 符号化・コマンド提出・GPU スケジュールの固定コストが何倍にも膨らみ、小バッチでは実行単元を埋めて遅延を隠しにくい。

**解答**：一度の大きな dispatch のほうがスループットは明確に高いです。GPU は「大きな荷を、少ない号令で」動くのが得意です。同種の仕事は少数の大きな dispatch や draw へまとめ、CPU の割り込みを減らして GPU を満載に保ちましょう。
:::

:::quiz[🧠 小テスト 1-3]
**1. GPU がメモリ読み込みレイテンシに対抗する主な仕組みは何ですか。**
- [x] 待機中の warp が止まっている間に、別の準備済み warp へ切り替えてレイテンシを隠す
- [ ] 単一スレッドを CPU より速く動かす
- [ ] すべての invocation を同期待ちにする

> 解説：GPU は多数の準備済み warp 間の高速な切替で演算単元を埋め続けます。これが占有率が重要な理由です。

**2. `@compute @workgroup_size(64)` と `dispatchWorkgroups(100)` について正しいのはどれですか。**
- [x] 合計 100 個の workgroup、6400 本の invocation が起動する
- [ ] 合計 64 個の workgroup、6400 本の invocation が起動する
- [ ] 合計 100 本の invocation が起動する

> 解説：workgroup 数は dispatch（100）、各 group の invocation 数は workgroup_size（64）で決まり、積は 6400 です。

**3. `performance.now()` で `queue.submit()` を挟んでも GPU 実行時間にならないのはなぜですか。**
- [x] `submit` は非同期で、CPU がコマンドをキューへ並べる時間しか測れないため
- [ ] `submit` は必ず GPU 完了まで同期待ちするため
- [ ] GPU には一切の計時機能がないため

> 解説：CPU と GPU は非同期です。実際の GPU 時間は `onSubmittedWorkDone()`、fence、または `timestamp-query` で得ます。
:::

## 1-4 応用の学習経路と開発環境

以降の九章には明確な依存関係があります。第 2 章は WGSL の型・制御フロー・アドレス空間を深掘りし、以降のすべてのシェーダーを読む言語基礎となります。第 3〜5 章は頂点・フラグメントシェーダー、ライティング、テクスチャを扱い、三角形を質感ある物体へ変えます。第 6 章はバッファとメモリ配置を扱い、CPU と GPU のデータ受け渡しで最も誤りやすい箇所を補います。第 7・8 章は計算シェーダーと workgroup 並列アルゴリズムへ入り、第 9 章は timestamp query でボトルネックを特定し、第 10 章は学んだ everything を GPU 駆動のリアルタイムシーンへ統合します。各章の例は実際に走らせてから次へ進むことをおすすめします。WebGPU の検証エラーは、実行してみないと現れないことが多いからです。

| ツール／項目 | 用途 | 推奨 |
| --- | --- | --- |
| ブラウザー | WebGPU の実際の実行環境 | Chrome / Edge 113+ または Safari 26+；Firefox は版により対応 |
| セキュアコンテキスト | `navigator.gpu` が存在する条件 | `https://` または `http://localhost` を使い、`file://` は不可 |
| エディター | WGSL と JS の記述 | VS Code ＋ WGSL 構文／型チェック拡張 |
| シェーダー検証 | 公開前の構文・意味チェック | Tint（Chrome 内蔵）、Naga、`getCompilationInfo()` |
| グラフィックデバッガー | パイプライン状態の確認とフレーム捕獲 | RenderDoc、PIX、Xcode GPU Debugger |
| 性能計測 | GPU 時間とボトルネックの計測 | `timestamp-query`、Chrome Performance／`about:gpu` |

環境が整ったら、最初に書くべきは回転する立方体ではなく「検出と縮退」の初期化処理です。`navigator.gpu` の存在を確認し、`powerPreference` を指定して adapter を要求し、必要な `features` と `limits` を交渉し、`uncapturederror` を購読します。次の JavaScript は以降すべての章の出発点として使えます。

```js
const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
const requiredFeatures = [];
if (adapter.features.has('timestamp-query')) {
  requiredFeatures.push('timestamp-query');
}
const device = await adapter.requestDevice({
  requiredFeatures,
  requiredLimits: {
    maxComputeWorkgroupSizeX: Math.min(256, adapter.limits.maxComputeWorkgroupSizeX),
  },
});

device.addEventListener('uncapturederror', (event) => {
  console.error('WebGPU error:', event.error.message);
});
```

ここで二つの要点があります。第一に**機能交渉**です。`adapter.features` と `adapter.limits` はハードウェアやブラウザーによって異なり、`timestamp-query` や大きな `maxStorageBufferBindingSize` がどこでも使えるわけではありません。`requestDevice` は adapter が実際に提供する項目しか要求できないため、まず `has()` で確認してから `requiredFeatures` に詰め、必要なら縮退経路を用意します。第二に**エラー処理**です。WebGPU の検証エラーの多くは同期の JavaScript 例外として投げられず、error scope や `uncapturederror` イベントで非同期に報告されます。デバッグ時は重要箇所の前後を `device.pushErrorScope('validation')` と `await device.popErrorScope()` で囲むか、シェーダーモジュールに `module.getCompilationInfo()` を呼んで行ごとのエラーを得ましょう。あわせて `device.lost` を購読してデバイスリセットに備えれば、ドライバー更新後に原因の分からない黒画面をユーザーに見せずに済みます。

:::tip[💡 ヒント]
固定の「最小サンドボックス」を作っておきましょう。三角形ひとつ、明示的な bind group layout、error scope の記録、`getCompilationInfo()` の出力です。新しい概念を学ぶたびに一つずつ足して即座に検証します。画面が突然黒くなったら、まずブラウザーの GPU エラーパネルを開いてください。最初の検証メッセージが根本原因を指すことがほとんどです。
:::

:::warning[⚠️ よくある間違い]
`file://` で HTML を直接開くと `navigator.gpu` が `undefined` になります。WebGPU はセキュアコンテキストを要求するため、`localhost` または HTTPS を使ってください。もう一つの落とし穴は、すべての端末が同じ features／limits を備えると決めつけることと、`device.queue.onSubmittedWorkDone()` を待たずに mapped buffer を読んで、まだ書き込まれていない古いデータを掴むことです。
:::

:::example[📝 例題 1：WebGPU 対応判定と縮退フローの設計]
**問題**：WebGPU をサポートするブラウザーでは高度な効果を有効にし、非対応なら 2D Canvas へ戻す webpage を作ります。完全な判定手順を書き、`navigator.gpu` だけを調べるのでは不十分な理由を説明してください。

**ステップ**：

1. `window.isSecureContext` と `navigator.gpu` の存在を確認する。
2. `navigator.gpu.requestAdapter()` を呼び、`null` なら利用可能な GPU adapter がないと判断する。
3. `adapter.features.has()` と `adapter.limits` で必要な機能が足りるか調べ、不足なら高度な効果を切るか縮退する。
4. `adapter.requestDevice()` を呼び、`uncapturederror` と `device.lost` を購読する。
5. いずれかの段階で失敗したら 2D Canvas へ切り替え、ユーザーに知らせる。

**解答**：`navigator.gpu` が存在するのはブラウザーが API を公開しているだけで、適切なハードウェアや権限がある保証ではありません。adapter が `null` のこともあり、features や limits が不足することもあります。したがって「セキュアコンテキスト → API → adapter → features/limits → device」の五段階をすべて確認し、各段に縮退経路を準備して初めて様々な端末で安定して動きます。
:::

:::example[📝 例題 2：例外が出ないのに画面が真っ黒なときの排查]
**問題**：JavaScript の例外は出ていないのに canvas が真っ黒です。筋道立てた切り分け手順と、各段で何を切り分けられるかを挙げてください。

**ステップ**：

1. シェーダーモジュールに `getCompilationInfo()` を呼び、WGSL の構文・型エラーを除外する。
2. パイプライン生成の前後を `pushErrorScope('validation')`／`popErrorScope()` で囲み、パイプラインと bind group の検証が通ることを確認する。
3. `context.configure()` の `format` がパイプラインの `targets[0].format` と一致するか、canvas サイズが零でないかを確かめる。
4. render pass の `loadOp` と `clearValue` を確認し、消去色が背景と同じでないこと、`storeOp: 'store'` であることを確かめる。
5. MVP 行列が頂点をクリップ空間へ写しているか、頂点バッファの `arrayStride`／`attributes` が揃っているかを確認する。

**解答**：WebGPU の検証エラーは大半が非同期でプログラムを止めないため、compilation info と error scope で 積極的に「拾い上げる」必要があります。そのうえで「シェーダー → パイプライン／bind group → アタッチメントと清除 → 頂点データと行列」の順に一層ずつ切り分ければ、黒画面の真因を早く特定できます。
:::

:::quiz[🧠 小テスト 1-4]
**1. ローカル開発で `file://` の HTML をダブルクリックせず `http://localhost` を使うのはなぜですか。**
- [x] WebGPU はセキュアコンテキストを要求し、`localhost` は満たすが `file://` は通常満たさないため
- [ ] `file://` では JavaScript が動かないため
- [ ] `localhost` にすると GPU クロックが自動で上がるため

> 解説：`navigator.gpu` はセキュアコンテキスト（HTTPS または localhost）でのみ利用でき、ローカルファイルを直接開くと `undefined` になります。

**2. 大半の WebGPU 検証エラーは開発者へどのように報告されますか。**
- [x] error scope または `uncapturederror` イベントによって非同期に
- [ ] 必ず同期の JavaScript 例外として投げられる
- [ ] WGSL ソースのコメントにだけ書かれる

> 解説：検証は GPU プロセス側で非同期に行われるため、`pushErrorScope`／`popErrorScope`、`uncapturederror`、`getCompilationInfo()` で積極的に取得します。

**3. `timestamp-query` を要求する前に `adapter.features.has('timestamp-query')` を調べるのはなぜですか。**
- [x] すべてのハードウェアとブラウザーが対応しているわけではなく、無条件に要求すると `requestDevice` が失敗するため
- [ ] WGSL が timestamp を禁じているため
- [ ] 調べるとクロックが安定するため

> 解説：`requestDevice` の `requiredFeatures` は adapter が実際にサポートする項目の部分集合でなければならず、先に交渉して縮退案を用意する必要があります。
:::

:::try[🧪 やってみよう]
`http://localhost` で最小ページを立ち上げ、1-1 の WGSL を貼って三角形を描きましょう。次に `pushErrorScope('validation')`、`getCompilationInfo()`、`uncapturederror` の購読を追加し、フラグメント入力の `@location(0)` 型をわざと壊して、エラーがどのように記録されるか観察します。最後に二つの異なるブラウザーでそれぞれ実行し、`adapter.features` と `adapter.limits` の違いを比べてみてください。
:::

:::challenge[🔥 チャレンジ問題]
「毎フレームカメラ更新、4 種類の材質、200 個のオブジェクト」というシーンの bind group 分けと pipeline layout を設計しましょう。group 0／1／2 にどのリソースを置くか、各 binding の `visibility` と型を明記し、一フレームの `setBindGroup` 呼び出し回数を見積もります。続いてモデル行列を storage buffer へ移して状態切替をさらに減らす案を提案し、必要な binding 種別と WGSL の組み込みインデックスを説明してください。
:::

:::key[🔑 用語カード]
**レンダリングパイプライン（render pipeline）**：頂点入力・シェーダー・トポロジー・深度・ブレンディングなどの状態を一括で凍結する不変オブジェクト。**WGSL**：`@vertex`、`@fragment`、`@compute` で入口を記す WebGPU のシェーダー言語。**bind group layout**：一組の binding のリソース型と可視ステージを定める型契約。**pipeline layout**：複数の bind group layout を group 番号で組み合わせてパイプラインに結び付けるもの。**bind group**：具体的なバッファ・テクスチャ・サンプラーを詰めたリソース包。**invocation**：シェーダー入口が一度呼ばれること、すなわち一スレッドに対応。**warp／wavefront**：SIMD／SIMT で揃って実行されるレーン群（多くは 32 または 64）。**workgroup**：compute で workgroup メモリと同期バリアを共有する invocation の群れ。**レイテンシ（latency）**：単一操作が完了するまでに要する時間。**スループット（throughput）**：単位時間あたりの総作業量。**占有率（occupancy）**：実行単元上に同時に存在する warp の割合。**発散（divergence）**：同一 warp 内の実行経路が一致しないことで生じる並列度の損失。**セキュアコンテキスト（secure context）**：`navigator.gpu` が使える条件で、HTTPS または localhost が必要。**error scope**：WebGPU の検証エラーを非同期に捕捉する仕組み。
:::

:::exam[🏆 大テスト：第 1 章]
**1. WebGPU のレンダリングパイプラインでプログラム可能なステージはどれですか。**
- [x] 頂点シェーダーとフラグメントシェーダー
- [ ] ラスタライズと深度テスト
- [ ] プリミティブアセンブリとブレンディング

> 解説：標準のレンダリングパイプラインで WGSL が制御するのは `@vertex` と `@fragment` で、他は記述子で設定する固定機能です。

**2. `GPURenderPipeline` を生成した後、ブレンドモードを変えたいときはどうすべきですか。**
- [x] 新しいブレンド設定を持つ別のパイプラインオブジェクトを生成する
- [ ] `pipeline.setBlend()` を呼んで即時変更する
- [ ] WGSL 文字列を直接書き換える

> 解説：パイプラインは不変で、状態や出力形式の変化には新規生成が必要です。それが実行時切替コストを低く保つ設計です。

**3. 頂点シェーダーが `@location(0) color : vec4f` を出力し、フラグメントシェーダーが `in : vec3f` と宣言した場合、結果はどうなりますか。**
- [x] パイプライン生成時に検証エラーが発生する
- [ ] alpha が自動で捨てられ正常に描画される
- [ ] 不足分が 0 で補われ正常に描画される

> 解説：頂点出力とフラグメント入力は `@location` 番号と型の両方が一致しなければならず、不一致なら検証に失敗します。

**4. 次のうち bind group layout が記述する内容でないのはどれですか。**
- [x] 頂点バッファの `arrayStride`
- [ ] binding 番号
- [ ] リソース型と `visibility`

> 解説：`arrayStride` は `vertex.buffers` の設定です。bind group layout は `@group`／`@binding` に対応するリソース型と可視ステージを記述します。

**5. `layout: 'auto'` と明示的な pipeline layout の主な違いを説明してください。**
- [x] 明示的 layout はパイプラインをまたいで bind group を共有でき、visibility を厳密に制御できる。`'auto'` は実装が自動推論する
- [ ] `'auto'` はすべての検証を無効にする
- [ ] 明示的 layout は binding を一つしか置けない

> 解説：明示的 layout は再利用と厳格な契約を与えます。`'auto'` は試作向きで、複数パイプライン間の bind group 共有には向きません。

**6. 読み書き可能な storage バッファ（`var<storage, read_write>`）を可視にできないステージはどれですか。**
- [x] VERTEX
- [ ] FRAGMENT
- [ ] COMPUTE

> 解説：WebGPU は頂点シェーダーによる storage バッファへの書き込みを禁じるため、`read_write` は VERTEX 可視にできません。

**7. `@compute @workgroup_size(64)` に `dispatchWorkgroups(8, 4, 1)` を組み合わせると、合計何本の invocation が起動しますか。**
- [x] 2048
- [ ] 512
- [ ] 64

> 解説：workgroup 数は 8 × 4 × 1 = 32、各 group 64 本を掛けて 2048 本になります。

**8. 同じ warp 内の invocation が異なる if／else 分岐へ入ると何が起きますか。**
- [x] 発散が起き、ハードウェアは各経路を順に実行してレーンをマスクするため並列度が下がる
- [ ] 二つの経路が追加コストなしで真に同時並列実行される
- [ ] ハードウェアが自動で二つの独立した workgroup へ分割する

> 解説：SIMD ハードウェアは一度に一命令しか実行できないため、分岐の発散で各経路が直列化し実効スループットが落ちます。

**9. GPU の実際の実行時間を測るにもっとも信頼できる方法はどれですか。**
- [x] `timestamp-query` を使う、または `onSubmittedWorkDone()`／fence で GPU 完了を待ってから計時する
- [ ] `performance.now()` で `queue.submit()` を挟む
- [ ] `draw()` の呼び出し回数を数える

> 解説：`submit` は非同期なので、GPU 側または完了待ち後の計測でなければ実際の実行時間を反映しません。

**10. WebGPU の初期化とデバッグについて正しい記述はどれですか。**
- [x] まずセキュアコンテキストと adapter を確認し、`adapter.features`／`limits` に基づいて `requestDevice` を交渉し、error scope で非同期の検証エラーを捕捉する
- [ ] `navigator.gpu` が存在すればすべての機能が必ず使える
- [ ] 検証エラーは必ず同期例外としてプログラムを止める

> 解説：機能と制限はハードウェアごとに異なり交渉と縮退が必要です。検証エラーは非同期に報告されるため、error scope、`uncapturederror`、`getCompilationInfo()` で積極的に取得します。
:::
