---
title: '計算シェーダー入門'
order: 7
level: 3
minutes: 20
summary: 'レンダリングパイプラインから計算パイプラインへ視点を切り替え、workgroup・local_invocation_id・dispatchWorkgroups の対応を理解し、workgroup 共有メモリと workgroupBarrier 同期を押さえて、最初の GPU ベクトル加算を実装する。'
---

:::note[📌 この章のポイント]
これまでの六章はすべて「絵を描く」話でした。頂点が入りフラグメントが出て、最後にテクスチャや画面へ落ちます。この章では視点をひっくり返します。GPU は必ずしもピクセルを出力する必要はなく、大規模並列計算エンジンとしてだけ働かせることもできます。まず計算パイプラインとレンダリングパイプラインの違いを比べ、次に workgroup とスレッド添字の対応、共有メモリとバリア同期を理解し、最後に GPU 上で並列実行される最初のベクトル加算を自ら書きます。
:::

## 7-1 描画から計算へ：パイプラインの違い

これまでの章を振り返ると、**レンダリングパイプライン**（render pipeline）は一連のステージの連なりです。頂点フェッチと頂点シェーダーが幾何位置を決め、固定機能の細分割・クリッピング・ラスタライズが続き、フラグメントシェーダーが各ピクセルの色を計算し、最後に深度やブレンディングといった固定機能を経てカラーアタッチメントへ書き込みます。起点は `draw()` または `drawIndexed()`、終点はほぼ必ず何らかの `GPUTexture` アタッチメントで、表示するつもりがなくても出力を受け止めるオフスクリーンテクスチャを用意する必要があります。

**計算パイプライン**（compute pipeline）はこの荷物をすべて降ろします。プログラム可能なステージは `@compute` シェーダー一つだけで、頂点入力もラスタライズもカラーアタッチメントもなく、深度やブレンディング状態も不要です。起動する命令は `draw` ではなく `dispatchWorkgroups(x, y, z)` で、「何個の workgroup を起動するか」を GPU に伝え、各 workgroup がさらに複数の並列 invocation（スレッド）へ展開されます。データの出入りは属性やアタッチメントではなく `var<storage>` のストレージバッファやストレージテクスチャを通じます。そのため計算シェーダーは同じバッファを読み書きでき、数値シミュレーション・画像後処理・還元・ソート前処理といった汎用計算（GPGPU）に適しています。

計算パイプラインの生成 API は渲染より簡潔です。`device.createComputePipeline({ layout, compute: { module, entryPoint } })` にはシェーダーモジュールと入口点を指定するだけで、`vertex`、`primitive`、`fragment` の記述は不要です。実行時は `GPUComputePassEncoder`（`encoder.beginComputePass()`）を開き、パイプラインと bind group を束縛して `dispatchWorkgroups` を呼び、`end()` の後に渲染 pass と同じ `GPUCommandBuffer` へ入れて `queue.submit()` します。つまり計算と描画は継ぎ目なく交互に並べられます。計算 pass で粒子位置を更新し、渲染 pass で粒子を描く、データはずっと GPU 上に留まり CPU へ戻る必要がありません。

| 比較項目 | レンダリングパイプライン | 計算パイプライン |
| --- | --- | --- |
| 生成 API | `createRenderPipeline` | `createComputePipeline` |
| プログラム可能ステージ | 頂点・フラグメント（任意で細分割／mesh） | `@compute` のみ |
| 起動命令 | `draw()` / `drawIndexed()` | `dispatchWorkgroups(x, y, z)` |
| 固定機能ステージ | ラスタライズ・クリッピング・ブレンディング・深度テスト | なし |
| 出力先 | カラー／深度アタッチメント（テクスチャ） | `var<storage>` バッファまたはストレージテクスチャ |
| スレッド添字 | `@builtin(vertex_index)` など | `@builtin(global_invocation_id)` など |
| 典型的な用途 | 幾何と画面の描画 | 並列数値演算・データ変換 |

次のコードは計算パイプラインを生成し、compute pass で仕事を分派します。`dispatchWorkgroups` の引数は **workgroup の個数**であってスレッド総数ではない点に注意してください。ここが初心者が最初に踏むもっとも多い罠です。

```js
const module = device.createShaderModule({ code: wgslCode });
const pipeline = device.createComputePipeline({
  layout: 'auto',
  compute: { module, entryPoint: 'main' },
});
const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 0, resource: { buffer: inputBuffer } },
    { binding: 1, resource: { buffer: outputBuffer } },
  ],
});
const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass();
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(16);
pass.end();
device.queue.submit([encoder.finish()]);
```

ラスタライズもアタッチメントもないため計算パイプラインの起動コストは一般に低く、頻繁な呼び出しに向きます。しかし固定機能がすべて消えた分、「どのスレッドがどのデータを扱うか」「スレッド間で情報をやり取りするか」はすべて添字と同期プリミティブで自分が設計しなければなりません。これが次二節のテーマです。

:::tip[💡 ヒント]
試作段階では `layout: 'auto'` がもっとも手軽です。計算と渲染で bind group layout を共有したいとき、あるいは複数のパイプラインで同じ bind group を再利用したいときに、`GPUBindGroupLayout` と `GPUPipelineLayout` を明示的に作りましょう。
:::

:::warning[⚠️ よくある間違い]
`dispatchWorkgroups(1024)` を「1024 個のスレッドを起動する」と誤解しないでください。起動されるのは 1024 個の **workgroup** で、`@workgroup_size(64)` なら実際には 65,536 個の invocation が走り、リソース枯渇や GPU タイムアウトを招くことがあります。
:::

:::example[📝 例題 1：渲染か計算かを選ぶ]
**問題**：1920×1080 の画像にガウスぼかしを掛け、結果をそのまま画面へ表示するアプリがあります。パイプラインをどう配置すべきでしょうか。理由も述べてください。

**ステップ**：

1. 仕事の性質を見分ける：ガウスぼかしはピクセルごとの加重和で、大量並列の数値演算であり新しい幾何は生まない。
2. ラスタライズが必要か：入出力とも規則的なグリッドデータで頂点や三角形は不要だから、計算パイプラインが合う。
3. 表示を考える：ぼかし結果を画面へ出すには、そのテクスチャを全画面四角形として描くレンダリングパイプラインが依然として要る。
4. データフローを組む：計算 pass が元画像を読んでぼかしテクスチャへ書き、同じコマンドバッファの渲染 pass がそれを使う。

**解答**：「計算 pass でぼかし＋渲染 pass で表示」の二段を直列にします。計算パイプラインが畳み込みを担い、計算のためにラスタライズを無理に使わずに済みます。レンダリングパイプラインは最後の表示だけを担当し、両者は同じコマンドエンコーダを共有してデータは終始 GPU 上に留まります。
:::

:::example[📝 例題 2：計算パイプライン生成コードの誤りを探す]
**問題**：次のコードは計算パイプラインを作ろうとしています。二つの問題を指摘して直してください。

> `device.createComputePipeline({ layout: 'auto', vertex: { module, entryPoint: 'vs_main' }, fragment: { module, entryPoint: 'fs_main' } });`

**ステップ**：

1. `createComputePipeline` が受け取る記述子を確認する：`compute` 欄のみを認識し、`vertex` と `fragment` は受け付けない。
2. シェーダー入口を確認する：計算シェーダーは `@compute` が付いていなければならず、入口点はその関数を指す。
3. 正しい `compute: { module, entryPoint: 'cs_main' }` を補う。

**解答**：第一の誤りはレンダリングパイプラインの `vertex`／`fragment` 欄を使ったこと、第二は `compute` 記述子を与えていないことです。`device.createComputePipeline({ layout: 'auto', compute: { module, entryPoint: 'cs_main' } })` に直し、WGSL 側でその関数に `@compute @workgroup_size(...)` が付いていることを確認してください。
:::

:::quiz[🧠 小テスト 7-1]
**1. 計算パイプラインとレンダリングパイプラインのもっとも中核的な違いは？**
- [x] 計算パイプラインにはラスタライズとアタッチメントがなく、`dispatchWorkgroups` で起動し storage 資源を読み書きする
- [ ] 計算パイプラインには必ず頂点バッファが必要
- [ ] 計算パイプラインは画面へしか出力できない

> 解説：計算パイプラインには `@compute` ステージだけがあり、固定機能ラスタライズやカラーアタッチメントはありません。`dispatchWorkgroups` で起動し storage バッファ／テクスチャで入出力します。

**2. `dispatchWorkgroups(8, 4, 1)` の意味は？**
- [x] 8×4×1 個の workgroup を分派する
- [ ] 8+4+1 個のスレッドを分派する
- [ ] 8 ピクセルと 4 チャネルを分派する

> 解説：三引数は三次元それぞれの workgroup 数で、合計 8×4×1 = 32 個。実際の invocation 数にはさらに各 group のサイズを掛けます。

**3. 計算結果を続けて描画へ渡すのに適した方法は？**
- [x] 一つのコマンドエンコーダ内で compute pass の後に render pass を走らせ、GPU 資源を共有する
- [ ] まず CPU へ読み戻してから頂点バッファへ再アップロードする
- [ ] フラグメントシェーダー内で `dispatchWorkgroups` を呼ぶ

> 解説：compute pass と render pass は同じコマンドバッファに並べられ、データは GPU 上で直接受け渡せるため高価な CPU↔GPU 往復を避けられます。`dispatchWorkgroups` はホスト側のエンコーダからしか呼べません。
:::

## 7-2 workgroup、local_invocation_id と dispatch

正しい計算シェーダーを書くには、三層の梯子を頭の中に描く必要があります。**dispatch グリッド → workgroup → invocation**。`dispatchWorkgroups(gx, gy, gz)` は `gx × gy × gz` の workgroup グリッドを作り、各 workgroup はエントリーポイントの `@workgroup_size(sx, sy, sz)` に従って `sx × sy × sz` 個の invocation へ展開されます。省略された次元は既定で 1 なので、`@workgroup_size(64)` は `@workgroup_size(64, 1, 1)` と同じです。したがって総スレッド数は `(gx·sx) × (gy·sy) × (gz·sz)` で、どれか一辺だけを見てはなりません。

WGSL は各 invocation がグリッド内で自分の位置を知るための組み込み変数（`@builtin`）を提供します。

| 組み込み変数 | 型 | 意味 |
| --- | --- | --- |
| `@builtin(local_invocation_id)` | `vec3<u32>` | 所属 workgroup 内の局所番号、`0..workgroup_size-1` |
| `@builtin(local_invocation_index)` | `u32` | 局所番号を一次元へ平坦化した値 |
| `@builtin(workgroup_id)` | `vec3<u32>` | dispatch グリッド内での workgroup 番号 |
| `@builtin(global_invocation_id)` | `vec3<u32>` | `workgroup_id * workgroup_size + local_invocation_id` |
| `@builtin(num_workgroups)` | `vec3<u32>` | 各次元の workgroup 数 |

もっともよく使うのは `global_invocation_id` で、これをそのまま配列添字にすれば各スレッドが一要素ずつ処理できます。ただし現実のデータ長 `N` が workgroup サイズのちょうど倍数になることは稀なので、分派時は `Math.ceil(N / 64)` と切り上げ、シェーダー先頭で `if (gid.x >= arrayLength(&data)) { return; }`（あるいは uniform で `N` を渡す）と境界チェックを入れます。余分な invocation は即座に戻るだけで、越界アクセスもゴミ書き込みも起きません。

ハードウェア制限も覚えておきましょう。WebGPU 仕様は単一 workgroup の invocation 総数を 256 以下（各次元の上限 X=256、Y=256、Z=64 で積 ≤ 256）、各次元の workgroup 数を 65,535 以下と定めています。実務では 64、128、256 が `@workgroup_size` の定番で、GPU の wave／warp をちょうど埋めつつ柔軟性も残せます。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&src)) {
    return;
  }
  dst[i] = src[i] * 2.0;
}
```

このシェーダーは各入力要素に 2 を掛けます。`src` が 1000 要素ならホストは `dispatchWorkgroups(Math.ceil(1000 / 64))` ＝ 16 個の workgroup、計 1024 個の invocation を起動し、最後の 24 個は `gid.x >= 1000` で境界チェックに止められます。「分派数 × workgroup サイズ ≥ データ量、末尾は境界チェックで締める」という型を掴めば、一次元計算プログラムの大部分は書けるようになります。

:::tip[💡 ヒント]
添字のデバッグでは、一時的に `dst[i] = f32(gid.x)` と出力して読み戻してください。workgroup と invocation の実際の対応が一目で分かり、`workgroup_id * workgroup_size + local_invocation_id` を頭で計算するよりずっと速いものです。
:::

:::warning[⚠️ よくある間違い]
境界チェックを忘れると余分な invocation がバッファ範囲外へ読み書きします。WGSL の配列アクセスには定義された境界処理があり任意のメモリを読むわけではありませんが、越界書き込みは破棄されたり論理エラーになったりするため、明示的な `return` がもっとも確実です。
:::

:::example[📝 例題 1：実際の invocation 数を計算する]
**問題**：`@compute @workgroup_size(8, 8, 1)` のシェーダーに対し、ホストが `dispatchWorkgroups(4, 3, 1)` を呼びました。workgroup 数と invocation 総数、および `workgroup_id` と `global_invocation_id` の範囲を答えてください。

**ステップ**：

1. workgroup 数＝`4 × 3 × 1 = 12`。
2. 各 workgroup の invocation 数＝`8 × 8 × 1 = 64`。
3. 総 invocation 数＝`12 × 64 = 768`。
4. `workgroup_id` は x `0..3`、y `0..2`、z `0`。`local_invocation_id` の x・y は各 `0..7`。
5. `global_invocation_id.x = workgroup_id.x * 8 + local_invocation_id.x` より x は `0..31`、y は同様に `0..23`。

**解答**：12 個の workgroup、768 個の invocation。`global_invocation_id` の x は 0..31、y は 0..23、z は 0 で、ちょうど 32×24 の二次元グリッドに対応します。
:::

:::example[📝 例題 2：切り上げと境界チェックを直す]
**問題**：長さ 500 の `array<f32>` へ要素ごとの演算を適用するプログラムが `@workgroup_size(64)` を使い、`dispatchWorkgroups(500 / 64)` を呼んでいます。シェーダーに境界チェックもありません。問題を指摘して修正してください。

**ステップ**：

1. JS の `500 / 64 = 7.8125` は整数ではなく、`dispatchWorkgroups` は整数を要します。切り捨てると 7×64＝448 要素しか処理せず 52 要素が漏れる。
2. `Math.ceil(500 / 64) = 8` へ直し、8×64＝512 個の invocation を分派する。
3. シェーダー先頭に境界チェックを入れ、`gid.x >= 500` の 12 個を即座に戻す。

**解答**：ホストは `pass.dispatchWorkgroups(Math.ceil(500 / 64))`、シェーダーは `if (gid.x >= arrayLength(&data)) { return; }`。これで 500 要素すべてが処理され、越界書き込みも起きません。
:::

:::quiz[🧠 小テスト 7-2]
**1. `@builtin(global_invocation_id)` はどう計算されますか。**
- [x] `workgroup_id * workgroup_size + local_invocation_id`
- [ ] `local_invocation_id - workgroup_id`
- [ ] 常に `local_invocation_index` と等しい

> 解説：全域番号は所属 workgroup の開始位置に局所番号を足したもので、一次元・多次元の配列添字へそのまま使えます。

**2. `@workgroup_size(64)` に `dispatchWorkgroups(10)` を組み合わせると、総 invocation 数は？**
- [x] 640
- [ ] 64
- [ ] 10

> 解説：10 個の workgroup × 各 64 個の invocation ＝ 640 本の並列スレッドです。

**3. データ長が workgroup サイズの倍数でないときの正しい締め方は？**
- [x] 分派数を切り上げ、シェーダー先頭の境界チェックで余分な invocation を戻す
- [ ] 分派数を切り捨てて末尾を無視する
- [ ] バッファを大きく確保するだけで検査しない

> 解説：切り上げで全データを覆い、境界チェックで余分な invocation の読み書きを防ぎます。
:::

## 7-3 共有メモリと同期：workgroupBarrier

同じ workgroup 内の invocation は各自で走るだけでなく、高速で私有な共有メモリを通じて協働できます。WGSL では `var<workgroup>` として宣言します（例：`var<workgroup> tile: array<f32, 256>;`）。寿命はその workgroup の終了までで、**同じ workgroup 内の invocation からしか見えず**、別の workgroup からはアクセスできません。`var<storage>` がグローバルメモリを経由するのに対し、`workgroup` アドレス空間は一般に GPU チップ上の高速な共有メモリに対応するため、データ再利用（畳み込みのタイル、行列乗算の分塊、ブロック還元）の鍵になります。

共有メモリは新たな問題、**競態**（race）を連れてきます。invocation A が `tile` へ書き込んだ直後に B が A の完了を待たず読むと、古い値や未定義値を掴みます。解法が `workgroupBarrier()` です。これは同 workgroup の全 invocation を一つの会合点へ揃え、全員が到達するまで次へ進ませません。同時に、バリア前の `workgroup` メモリ書き込みをバリア後の読み出しから可視にします。典型は「タイル読み込み → `workgroupBarrier()` → タイルから計算」の三段で、同じタイルを上書きするなら上書き前にもう一道のバリアを置きます。

見落とされがちなのが**均一制御フロー**（uniform control flow）の規則です。`workgroupBarrier()` は全 invocation が必ず通る位置に置かねばなりません。`if (tid < 32) { workgroupBarrier(); }` のように一部のスレッドしか入らない分岐へ置くと、永久デッドロックまたはコンパイルエラーになります。WGSL の均一性解析は大半をコンパイル時に検出しますが、「バリアは workgroup 全体の約束であり、単一スレッドの命令ではない」と覚えておきましょう。

`workgroupBarrier()` のほか、WGSL には `storageBarrier()` と `textureBarrier()` があり、それぞれ workgroup 内での `storage` バッファとストレージテクスチャの可視性を扱います。workgroup と storage を同時に同期する必要がある場合は `workgroupUniformLoad` や適切なバリアの組み合わせを使います。主な対応を表にまとめます。

| アドレス空間／資源 | 宣言 | 可視範囲 | 対応する同期 |
| --- | --- | --- | --- |
| `workgroup` | `var<workgroup>` | 単一 workgroup 内 | `workgroupBarrier()` |
| `storage` | `var<storage, read_write>` | 全 workgroup | `storageBarrier()` |
| ストレージテクスチャ | `texture_storage_2d` | 全 workgroup | `textureBarrier()` |
| `uniform` | `var<uniform>` | 読み取り専用、全 workgroup | バリア不要 |

次の例は共有メモリを使って workgroup 内のブロック総和を求めます。各 invocation がグローバルデータを `tile` へ読み込み、バリアの後に先頭の invocation が累加して結果を書き出します。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
var<workgroup> tile: array<f32, 64>;

@compute @workgroup_size(64)
fn main(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_index) tid: u32,
) {
  let n = arrayLength(&src);
  tile[tid] = select(0.0, src[gid.x], gid.x < n);
  workgroupBarrier();
  if (tid == 0u) {
    var sum = 0.0;
    for (var k = 0u; k < 64u; k = k + 1u) {
      sum = sum + tile[k];
    }
    dst[gid.x] = sum;
  }
}
```

`select(0.0, src[gid.x], gid.x < n)` の書き方に注目してください。越界の invocation も `tile` へ 0 を書き込む形で参加するため、全員が安全に `workgroupBarrier()` へ到達し均一制御フローを壊しません。バリアの前に `return` するよりずっと確実です。

:::tip[💡 ヒント]
`workgroupBarrier()` は「全組の点呼」だと考えてください。点呼より前に終えた書き込みは点呼後に全員が見えます。点呼に一人でも欠ける（早期 return や別分岐へ入る）と組全体が止まります。
:::

:::warning[⚠️ よくある間違い]
バリアの前に一部の invocation を早期 `return` させたり、`workgroupBarrier()` を条件分岐へ入れたりすると均一制御フローに違反し、コンパイル失敗か実行時デッドロックを招きます。越界データをスキップしたい場合は `return` の代わりに `select` や 0 埋めを使ってください。
:::

:::example[📝 例題 1：共有メモリによるブロック還元]
**問題**：上記のブロック総和で `@workgroup_size(64)`、`src` の長さが 100 のとき、最後の workgroup に有効データは 36 件です。`tile` の内容と `dst[64]` の値はどうなりますか。

**ステップ**：

1. 最初の workgroup は 0..63 をすべて有効に処理し、`dst[0]` はこの 64 件の総和。
2. 二つ目の workgroup の `gid.x` は 64..127 で、64..99 が有効、100..127 が越界。
3. 越界 invocation は `select` で `tile[tid] = 0.0` を書き、残り 36 個が `src[64..99]` を格納する。
4. `workgroupBarrier()` により 64 スロットすべてが書かれてから `tid == 0` が加算し、越界スロットは 0 を貢献する。
5. よって `dst[64]` は `src[64] + ... + src[99]` に等しい。

**解答**：`tile` の先頭 36 格が `src[64..99]`、残り 28 格が `0.0`。`dst[64]` は索引 64〜99 の 36 件の総和そのもので、過不足ありません。
:::

:::example[📝 例題 2：バリアの位置は正しいか]
**問題**：あるプログラムが同じ workgroup 内で `tile` から古い値を読み、次に新しい値を書き、そのあとで一度だけ `workgroupBarrier()` を呼んで終えています。安全でしょうか。説明して直してください。

**ステップ**：

1. データ依存を調べる：新値を書く前に、全 invocation が古い値を読み終えていなければならない。でないと誰かが書き換え済みの値を読む。
2. 元のプログラムは書き込み後にしかバリアがなく、「古い値を読む」と「新しい値を書く」の順序を守れていない。
3. 正しくは読み終えた後・書き込む前に一道バリアを置き、さらに新値を読むなら書き込み後にもう一道置く。

**解答**：安全ではないです。「古い値を読む → `workgroupBarrier()` → 新しい値を書く → `workgroupBarrier()` → 新しい値を読む」と二道のバリアで読み書き段階を分け、誰も遅れずに進めるようにします。
:::

:::quiz[🧠 小テスト 7-3]
**1. `var<workgroup>` 変数へアクセスできるのはどの invocation ですか。**
- [x] 同じ workgroup 内の invocation のみ
- [ ] dispatch 全体の全 invocation
- [ ] `tid == 0` の invocation のみ

> 解説：workgroup アドレス空間は workgroup ごとに私有の共有メモリで、同組内では可視、組間は隔離され、workgroup 終了とともに消えます。

**2. `workgroupBarrier()` の主な役割は？**
- [x] 同組の全 invocation を会合させ、バリア前の workgroup 書き込みをバリア後の読み出しへ可視にする
- [ ] 別の workgroup どうしでデータを交換する
- [ ] 仕事を CPU と GPU へ均等に分ける

> 解説：バリアは実行の同期点であると同時に workgroup メモリの可視性境界であり、共有メモリの競態を避ける鍵です。

**3. 次の `workgroupBarrier()` の使い方で誤っているのはどれですか。**
- [x] 一部の invocation しか実行しない `if` 分岐へ置く
- [ ] 全 invocation が必ず通る位置へ置く
- [ ] タイルの読み込み後、タイルの読み出し前に置く

> 解説：バリアは均一制御フローに置き、組の全員が到達させる必要があります。条件分岐内ではデッドロックかコンパイルエラーになります。
:::

## 7-4 最初の計算プログラム：GPU ベクトル加算

最初の三節を寄せ集めれば、最初の完全な GPU 計算プログラム、**ベクトル加算** `C[i] = A[i] + B[i]` が書けます。一見単純ですが、計算シェーダーの必須要素をすべて含みます。入出力バッファの確保、読み取り専用／書き込み storage の bind group、平坦化添字と境界チェック、workgroup サイズと分派数の換算、そして結果を GPU から読み戻して検証する手順です。

まずバッファを設計します。`A`、`B`、`C` はいずれも長さ `N` の `array<f32>` で、各要素 4 バイト、したがって `N * 4` バイトです。`A` と `B` は読まれるだけなので用途は `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST`、`C` はシェーダーが書き読み戻すため `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC` とします。アップロードは `device.queue.writeBuffer()` を使い、バイト数が 4 の倍数である必要がありますが `f32` 配列なら自動で満たされます。

シェーダー側は三つの `@group(0)` 束縛でバッファを受け取ります。`A`、`B` に `var<storage, read>`、`C` に `var<storage, read_write>` です。入口は `global_invocation_id.x` を添字とし、`i >= N` を確認してから `C[i] = A[i] + B[i]` を計算します。`N` を uniform で渡す方法と `arrayLength(&A)` を使う方法は等価で、`N` を渡す利点は `A`、`B`、`C` の長さが食い違った場合にどれを基準にするか明示できることです。

| 段階 | ホスト側の仕事 | シェーダー側の仕事 |
| --- | --- | --- |
| 1 | `A`、`B`、`C` バッファを作り `A`、`B` をアップロード | `var<storage>` 束縛を宣言 |
| 2 | シェーダーモジュールと計算パイプラインを生成 | `@compute @workgroup_size(64)` で入口を定義 |
| 3 | 三バッファを束縛する bind group を生成 | `global_invocation_id.x` で添字を得る |
| 4 | `dispatchWorkgroups(Math.ceil(N / 64))` | 境界チェック後に `C[i] = A[i] + B[i]` |
| 5 | `copyBufferToBuffer` 後に `mapAsync` で `C` を読む | — |

データアップロード・分派・読み戻し検証まで含めた完全な実装です。読み戻しには、まず `C` を `COPY_DST | MAP_READ` の staging バッファへ `copyBufferToBuffer` してから `mapAsync(GPUMapMode.READ)` を呼びます。`STORAGE` バッファは `MAP_READ` 用途を同時に持てないためです。

```js
const N = 1000;
const bytes = N * 4;
const usageIn = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
const A = device.createBuffer({ size: bytes, usage: usageIn });
const B = device.createBuffer({ size: bytes, usage: usageIn });
const C = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC,
});
const staging = device.createBuffer({
  size: bytes,
  usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
});
device.queue.writeBuffer(A, 0, new Float32Array(N).fill(1.5));
device.queue.writeBuffer(B, 0, new Float32Array(N).fill(2.5));

const wgsl = `
@group(0) @binding(0) var<storage, read> a: array<f32>;
@group(0) @binding(1) var<storage, read> b: array<f32>;
@group(0) @binding(2) var<storage, read_write> c: array<f32>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= arrayLength(&c)) { return; }
  c[i] = a[i] + b[i];
}`;
const module = device.createShaderModule({ code: wgsl });
const pipeline = device.createComputePipeline({
  layout: 'auto',
  compute: { module, entryPoint: 'main' },
});
const bindGroup = device.createBindGroup({
  layout: pipeline.getBindGroupLayout(0),
  entries: [
    { binding: 0, resource: { buffer: A } },
    { binding: 1, resource: { buffer: B } },
    { binding: 2, resource: { buffer: C } },
  ],
});
const encoder = device.createCommandEncoder();
const pass = encoder.beginComputePass();
pass.setPipeline(pipeline);
pass.setBindGroup(0, bindGroup);
pass.dispatchWorkgroups(Math.ceil(N / 64));
pass.end();
encoder.copyBufferToBuffer(C, 0, staging, 0, bytes);
device.queue.submit([encoder.finish()]);

await staging.mapAsync(GPUMapMode.READ);
const result = new Float32Array(staging.getMappedRange().slice(0));
staging.unmap();
```

`N = 1000`、両入力が定数 1.5 と 2.5 なら、`dispatchWorkgroups(Math.ceil(1000 / 64))` は 16 workgroup（1024 invocation）を分派し、先頭 1000 個が 4.0 を書き、後ろ 24 個は境界チェックに止められます。`result` を読み戻せば全要素が 4.0 です。加法しかしないプログラムですが、画像畳み込み・粒子更新・ニューラルネットワーク層など無数の高度な計算に共通する型です。データを一次元配列へ平坦化し、一次元添字を与え、十分な workgroup を分派し、末尾を締める、という型です。

:::tip[💡 ヒント]
まず小さな `N`（例：8 や 65）でテストし、わざと 64 の倍数にしないことで「通常データ」と「境界チェック」の両経路を一度に検証しましょう。確認できてから百万規模へ拡大してください。
:::

:::warning[⚠️ よくある間違い]
`STORAGE` バッファへ直接 `mapAsync` を呼ぶこと、および `copyBufferToBuffer` より前に compute pass を `end()` し忘れることです。前者は用途衝突で例外になり、後者は計算完了前に複製が走って未更新の古い値を読みます。
:::

:::example[📝 例題 1：ベクトル加算の分派と結果検証]
**問題**：上記の例で `N = 130`、`A[i] = i`、`B[i] = 2 * i` のとき、分派する workgroup 数はいくつですか。また `result[129]` と `result[130]`（存在すれば）はいくつでしょうか。

**ステップ**：

1. `Math.ceil(130 / 64) = 3` より 3 個の workgroup、計 192 個の invocation。
2. 有効添字は 0..129 で、`i = 130..191` は `if (i >= arrayLength(&c))` に止められる。
3. `result[129] = A[129] + B[129] = 129 + 258 = 387`。
4. 出力バッファは 130 要素しかないため `result[130]` は存在せず、範囲外を読んではならない。

**解答**：3 個の workgroup。`result[129] = 387`。`result[130]` は配列長を超えて存在せず書き込まれもしない。余分な 62 個の invocation はすべて安全に戻ります。
:::

:::example[📝 例題 2：バッファ用途と読み戻し順を直す]
**問題**：あるプログラムが `C` を `GPUBufferUsage.STORAGE | GPUBufferUsage.MAP_READ` で生成し、`pass.end()` より前に `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)` を呼んでいます。二つの誤りを指摘して直してください。

**ステップ**：

1. `STORAGE` と `MAP_READ` は同一バッファへ同時に設定できず、WebGPU が明示的に禁じている。
2. `copyBufferToBuffer` は compute pass の `end()` の後に置かねば、計算完了後の結果を読む保証がない。
3. 修正：`C` は `STORAGE | COPY_SRC`、別に `staging`（`COPY_DST | MAP_READ`）を作り、複製を `pass.end()` の後へ移す。

**解答**：`C` を `GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC` に変更し、`COPY_DST | MAP_READ` の `staging` を追加。先に `pass.end()`、続いて `encoder.copyBufferToBuffer(C, 0, staging, 0, bytes)`、`submit`、最後に `staging.mapAsync(GPUMapMode.READ)` の順に実行します。
:::

:::quiz[🧠 小テスト 7-4]
**1. GPU ベクトル加算で出力バッファ `C` に必要な用途フラグは？**
- [x] `STORAGE | COPY_SRC`
- [ ] `STORAGE | MAP_READ`
- [ ] `COPY_DST | MAP_READ`

> 解説：`C` はシェーダーが書き込む（STORAGE）ため、マップ可能な staging へ複製する（COPY_SRC）必要があります。`STORAGE` は `MAP_READ` と併用できません。

**2. 長さ `N = 1000`、`@workgroup_size(64)` のとき分派すべき workgroup 数は？**
- [x] 16
- [ ] 15
- [ ] 1000

> 解説：`Math.ceil(1000 / 64) = 16` で 1024 個の invocation。先頭 1000 個がデータを処理し、残りは境界チェックで戻ります。

**3. なぜ別に `staging` バッファを作ってから `mapAsync` するのですか。**
- [x] `STORAGE` と `MAP_READ` の用途が非互換のため、先にマップ可能なバッファへ複製する必要があるから
- [ ] GPU が 64 要素未満のバッファしか扱えないから
- [ ] `writeBuffer` に staging が必須だから

> 解説：WebGPU は `STORAGE` と `MAP_READ` の共存を禁じるため、`copyBufferToBuffer` で `COPY_DST | MAP_READ` の staging へ移してから `mapAsync(GPUMapMode.READ)` で読みます。
:::

:::try[🧪 やってみよう]
7-4 のベクトル加算を**ベクトル減算**と**要素ごとの乗算**に書き換えてみましょう。WGSL の `c[i]` 行の演算子だけを替えれば済みます。続いて `N` を 65、127、256 の三値にして分派数と境界チェックが正しいか観察し、環境が許せば `@workgroup_size(64)` を 32 と 128 へ替えて必要な workgroup 数の変化を比べてください。
:::

:::challenge[🔥 チャレンジ問題]
7-4 を拡張し、**ベクトル内積**（dot product）の第一版を実装してください。一つの workgroup 内で各 invocation が `A[i] * B[i]` を 計算して `var<workgroup>` 配列へ入れ、`workgroupBarrier()` で同期したうえで `tid == 0` がブロック総和を `partial[workgroup_id.x]` へ書き出します。さらに、`N` が単一 workgroup の処理範囲を超える場合、すべての `partial` を単一の答えへ足し上げるにはどんな追加手順が必要か考えてみてください。
:::

:::key[🔑 用語カード]
**計算パイプライン（compute pipeline）**：`@compute` ステージのみを持ち `dispatchWorkgroups` で起動されるパイプライン。**workgroup**：dispatch グリッド内の作業群で複数の invocation から成り、`var<workgroup>` を共有する。**invocation**：計算シェーダーの単一並列スレッド。**`@workgroup_size`**：一 workgroup のスレッド次元を宣言する。**`global_invocation_id`**：`workgroup_id * workgroup_size + local_invocation_id` で、配列添字に使われる。**`workgroupBarrier()`**：同組 invocation を会合させ共有メモリの可視性を保証する同期点。**均一制御フロー**：全 invocation が通る制御経路で、バリアは必ずここに置く。**staging buffer**：`MAP_READ` 用途を持ち GPU 結果を CPU へ読み戻す中転バッファ。
:::

:::exam[🏆 大テスト：第 7 章]
**1. 計算パイプラインにおけるグラフィックスのラスタライズ段階はどこにありますか。**
- [x] 存在しない。計算パイプラインにはラスタライズなどの固定機能ステージがない
- [ ] `@compute` の前に自動挿入される
- [ ] `dispatchWorkgroups` の第三引数で制御される

> 解説：計算パイプラインはプログラム可能な `@compute` のみで、頂点アセンブリ・ラスタライズ・ブレンディングを意図的に廃し汎用並列計算を得ています。

**2. `device.createComputePipeline` の記述子でシェーダー入口を指定する欄は？**
- [x] `compute`
- [ ] `vertex`
- [ ] `fragment`

> 解説：計算パイプラインは `compute: { module, entryPoint }` を使い、`vertex`／`fragment` はレンダリングパイプラインの欄です。

**3. `@compute @workgroup_size(128)` に `dispatchWorkgroups(4)` を組み合わせると、総 invocation 数は？**
- [x] 512
- [ ] 128
- [ ] 4

> 解説：4 個の workgroup × 各 128 個の invocation ＝ 512 です。

**4. `@builtin(local_invocation_id)` は何を表しますか。**
- [x] 所属 workgroup 内でのその invocation の番号
- [ ] dispatch グリッド全体での全域番号
- [ ] グリッド内での workgroup 番号

> 解説：`local_invocation_id` は workgroup 内の局所番号（`0..workgroup_size-1`）で、全域番号は `global_invocation_id`、Workgroup 番号は `workgroup_id` です。

**5. WebGPU が単一 workgroup に許す invocation 総数の上限は？**
- [x] 256
- [ ] 64
- [ ] 1024

> 解説：仕様は各次元上限 X=256・Y=256・Z=64 かつ積 ≤ 256 と定め、64・128・256 が実用の定番です。

**6. `var<workgroup>` 変数の可視性は？**
- [x] 同じ workgroup 内の invocation のみ
- [ ] 全 workgroup が同一のものを共有
- [ ] ホスト側のみ読み書き可能

> 解説：workgroup アドレス空間は workgroup ごとに私有のチップ上共有メモリで、workgroup 終了とともに消えます。

**7. `workgroupBarrier()` を一部 invocation しか通らない分岐へ置けないのはなぜですか。**
- [x] 均一制御フローに違反し、デッドロックやコンパイルエラーになるため
- [ ] バリアが自動で無効になってもプログラムは動き続けるため
- [ ] workgroup サイズが半分になるため

> 解説：バリアは組の全員が会合点へ到達する必要があり、一部が入らなければ残りは永遠に待ちます。WGSL の均一性解析がコンパイル時に検出します。

**8. 共有メモリの「読み込み → 計算」型で `workgroupBarrier()` はどこへ置きますか。**
- [x] `tile` の読み込み後、`tile` の読み出し前
- [ ] `tile` の読み出し後、`tile` の書き込み前
- [ ] 不要。GPU が自動同期する

> 解説：全 invocation が `tile` への書き込みを終えてから読み始めることを保証し、未設定の値を読むのを防ぎます。

**9. 長さ `N = 1000` のベクトル加算で `@workgroup_size(64)`、境界チェックを省くとどうなりますか。**
- [x] 最後の 24 個の invocation の添字が範囲外となり、越界書き込みが破棄されたり論理誤りが起きたりする
- [ ] 自動でゼロ埋めされまったく問題ない
- [ ] GPU が workgroup サイズを 40 へ自動変更する

> 解説：`16 × 64 = 1024 > 1000` で余分な invocation には対応要素がありません。`if (i >= arrayLength(&c)) { return; }` で締めるべきです。

**10. なぜ計算結果を `staging` バッファ（`COPY_DST | MAP_READ`）経由で読み戻すのですか。**
- [x] `STORAGE` と `MAP_READ` が非互換のため、先にマップ可能なバッファへ複製する必要があるから
- [ ] `STORAGE` バッファは `copyBufferToBuffer` で複製できないから
- [ ] `queue.submit()` は staging バッファしか受け付けないから

> 解説：WebGPU は同一バッファへの `STORAGE` と `MAP_READ` の共存を禁じるため、staging へ複製してから `mapAsync(GPUMapMode.READ)` で読みます。
:::
