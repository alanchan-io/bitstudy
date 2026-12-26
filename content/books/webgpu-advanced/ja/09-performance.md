---
title: '性能計測と最適化'
order: 9
level: 3
minutes: 20
summary: '推測より計測を先にする性能思考を築く。CPU と GPU のボトルネック、帯域と演算の制限を見分け、bind group とパイプラインの再利用で提出コストを下げ、timestamp query で GPU 時間を取得し、工作量・精度・柔軟性の間で根拠ある取捨を行う。'
---

:::note[📌 この章のポイント]
動く WebGPU プログラムを書くことと、滑らかに動くプログラムを書くことは別の事です。この章は「まず計測し、それから手を動かす」を出発点に、時間が CPU の命令準備か GPU の実際の実行かに費やされているかを見分け、さらにメモリ帯域か算術論理がスループットを制限しているかを判断します。続いて bind group とパイプラインの再利用が毎フレームの反復コストをどう消すか、timestamp query で GPU 時間軸の実データをどう得るかを示し、最後に一般的な最適化手法とその代償を整理します。
:::

## 9-1 ボトルネックの特定：CPU vs GPU、帯域 vs 演算

最適化でもっとも代償の高い誤りは、計測せずにコードを書き換えることです。一フレームの完了時間は二本の時間軸で決まります。**CPU 時間軸**はシミュレーション、資源管理、コマンド符号化、`queue.submit()` を担い、**GPU 時間軸**は頂点・フラグメント・計算シェーダーを実際に実行します。二本は重なり得ますが、全体のフレームレートは遅いほうに引きずられます。漏斗の流量が最も細い所で決まるのと同じです。したがって第一歩は常にボトルネックの特定であり、どこかが「遅そう」と推測することではありません。

**CPU ボトルネック**は、毎フレームの GPU オブジェクト生成（`createBuffer`、`createBindGroup`、`createRenderPipeline`）、過剰な `draw()` や `setBindGroup()` 呼び出し、フレーム中の `mapAsync()` による待機、あるいは JavaScript の短命オブジェクトが引き起こすガベージコレクション停止から生じます。典型症状は CPU 使用率が高く GPU に隙間があり、解像度を上げてもフレーム時間がほぼ変わらないことです。GPU がそもそも十分に餵されていないためです。

**GPU ボトルネック**はさらに「帯域制限」と「演算制限」に分かれます。鍵となる指標は**算術強度**（arithmetic intensity）で、実行した浮動小数点演算回数を読み書きバイト数で割った値です。roofline モデルと合わせれば、どの天井にぶつかっているかが分かります。ベクトル加算・画像ぼかし・テクスチャ標本化はバイトあたりの演算が少なく帯域制限になりがちで、反対に PBR ライティング・レイトレーシング・行列乗算は同じデータへ繰り返し計算するため算術強度が高く、実際に ALU 能力で頭打ちになります。

実務では三組の対照実験で答えに収束します。一つは CPU 提出時間と GPU 完了時間を同時に記録する、二つは解像度を半分にしてフレーム時間が大きく下がるか見る、三つはシェーダーをほとんど演算しない簡略版に差し替えて時間がほぼ変わらなければデータ搬運が主因と断定する、です。次のコードは `performance.now()` と `onSubmittedWorkDone()` で二本の時間軸を分けて観測します。

```js
async function measureFrame(device, buildAndSubmit) {
  const cpuStart = performance.now();
  const encoder = device.createCommandEncoder();
  buildAndSubmit(encoder);
  device.queue.submit([encoder.finish()]);
  const cpuEnd = performance.now();

  await device.queue.onSubmittedWorkDone();
  const gpuDone = performance.now();
  return {
    cpuSubmitMs: cpuEnd - cpuStart,
    gpuWaitMs: gpuDone - cpuEnd,
    frameMs: gpuDone - cpuStart,
  };
}
```

`cpuSubmitMs` は JS の符号化と提出のコスト、`gpuWaitMs` は待機と GPU 実実行を合わせた粗い上限です。単一 pass の GPU 時間を正確に分離するには 9-3 の timestamp query が必要です。

| ボトルネック種別 | 典型症状 | 検証実験 | 主な対策 |
| --- | --- | --- | --- |
| CPU 制限 | CPU 高負荷、GPU 空閑、解像度が効かない | draw call 削減や資源キャッシュでフレーム時間が下がる | パイプラインと bind group の重用、バッチ合併、フレーム中同期の回避 |
| GPU 帯域制限 | 工作量に比例して増加、解像度やビット深さを下げると即速くなる | 読み書きバイトを減らし比例して速くなるか確認 | 圧縮テクスチャ、f16、合併アクセス、共有メモリ重用 |
| GPU 演算制限 | 解像度を下げてもあまり効かず、数式を簡略にすると速くなる | 高密度数式を近似へ替えて比較 | アルゴリズム改良、精度低下、発散削減 |
| 同期待ち | フレーム時間に規則的なスパイク・カクつき | `mapAsync` 読み戻しを外すと消える | 二重バッファ、非同期読み戻し、取樣フレームをずらす |

:::tip[💡 ヒント]
最適化の前に**ベースライン**を記録しましょう。解像度、端末、画面内容、平均フレーム時間です。その後一度に一変因だけ変えて再計測すれば、改善が自分の変更によるものか、クロック上昇やたまたま軽いシーンによるものかを確定できます。
:::

:::warning[⚠️ よくある間違い]
`queue.submit()` は非同期で、戻った時点で GPU はこれから動き始めることが多いものです。`performance.now()` で submit を挟んで「GPU 実行時間」と呼ぶと大幅に過小評価します。逆に `onSubmittedWorkDone()` は待機時間も含むため純 GPU 時間ではなく、両者を突き合わせて解釈すべきです。
:::

:::example[📝 例題 1：どちらの時間軸がフレームを支配しているか]
**問題**：60 FPS（16.7 ms／フレーム）を目標のシーンで、`cpuSubmitMs` 平均 12.4 ms、`gpuWaitMs` 平均 3.1 ms。1920×1080 を 960×540 へ下げても総フレーム時間は 15.6 ms にしかなりませんでした。ボトルネックを判定し改善方向を二つ提案してください。

**ステップ**：

1. 二軸を比較：CPU 提出 12.4 ms は 16.7 ms 予算に近く、GPU 待機は 3.1 ms だけで、CPU が明らかに遅い。
2. 交差検証：解像度半分でピクセル数は 1/4 なのに約 1 ms しか改善せず、「GPU が使い切れていない」推論と一致する。
3. CPU 側の代表コストを疑う：毎フレームの bind group 生成、パイプライン再生成、過剰な draw call、同期読み戻し。
4. 対策：GPU オブジェクトをキャッシュして重用し、毎フレームの命令数を減らす。

**解答**：ボトルネックは GPU ではなく CPU です。一つは `GPUBindGroupLayout`、`GPUPipelineLayout`、パイプラインを初期化時に一度だけ作り、フレーム中は bind group の切替だけを行う方法（9-2 参照）。もう一つはバッチ合併やインスタンス化で draw call を減らし、フレーム中に `mapAsync()` による同期待ちがないことを確認する方法です。
:::

:::example[📝 例題 2：算術強度でぼかし畳み込みを読む]
**問題**：3×3 と 7×7 のガウスぼかしを比較します。両版とも画像タイルを `var<workgroup>` 共有メモリへ読み込んでから畳み込むため、画像はグローバルから一度だけ読まれます。7×7 は乗加算回数が約五倍なのに、実測フレーム時間は約 20% 増にとどまりました。理由と次に優先すべきことを説明してください。

**ステップ**：

1. 両版のグローバルメモリ読み書き量はほぼ同じで、共有メモリ reuse により一度読んで一度書くだけ。
2. 乗加算五倍で時間 20% 増なら、ALU が主因ではなく、まだデータ搬運と固定コストに多くの時間が掛かっている。
3. 算術強度で見れば 7×7 はバイトあたりの演算を上げたが帯域の天井を突き抜けておらず、時間はいまだバイト数で決まっている。
4. よって次に効くのは乗加算のさらなる削減ではなく、読み書きバイト数の圧縮である。

**解答**：典型的な memory-bound の兆候です。数式を削るより、テクスチャを圧縮形式や f16 にする、隣接チャネルのアクセスを合併する、あるいは処理解像度を下げるなど、バイト数を直接減らす手法のほうがはるかに効果的です。
:::

:::quiz[🧠 小テスト 9-1]
**1. 解像度を半分にしてもフレーム時間がほぼ変わらないとき、最も合理的な推論は？**
- [x] ボトルネックは CPU かピクセル無関係の段階にあり、GPU が使い切れていない
- [ ] ボトルネックは必ずフラグメントシェーダーの演算量だ
- [ ] 帯域が完全に飽和しているので直ちに解像度を上げるべきだ

> 解説：ピクセル数が 1/4 になっても時間が変わらなければ、コストはピクセルごとの処理ではありません。CPU 提出・draw call・同期待ちを調べましょう。

**2. 算術強度がもっとも低く、帯域制限に陥りやすいのはどれですか。**
- [x] ベクトル加算：要素ごとに一度の加算しかしないのに二つ読み一つ書く
- [ ] 1024×1024 行列乗算：各出力に千回以上の乗加算
- [ ] 多数回反復するレイトレーシング核心

> 解説：算術強度は演算数÷バイト数。ベクトル加算は 12 バイトに一度の加算で、ALU を飽和させるには程遠い値です。

**3. `onSubmittedWorkDone()` について正しいのはどれですか。**
- [x] 提出済み仕事の完了時に解決するが、待機時間を含み純 GPU 実行時間ではない
- [ ] `queue.submit()` 呼び出しの瞬間に同期的に GPU 時間を返す
- [ ] CPU 側 JavaScript の符号化時間だけを測る

> 解説：キューが空になるまで待つため CPU 送出速度と GPU 実行の両方を反映します。単一 pass の分離には timestamp query が必要です。
:::

## 9-2 bind group とパイプラインの重用

WebGPU の `createRenderPipeline`、`createComputePipeline`、`createBindGroup` は安価ではありません。背後にはシェーダーコンパイル、状態検証、記述子の確保があります。毎フレームこれらを再生成すると CPU 時間軸は瞬く間に消費され、ガベージコレクションの圧力も増します。最適化の核心は**生成コストを初期化へ移し、フレーム中は軽い切替だけに留める**ことです。

もっとも踏みやすい罠が `layout: 'auto'` です。この便利設定はパイプラインごとに専用の `GPUBindGroupLayout` を推論するため、二本のパイプラインの WGSL `binding` 宣言がまったく同じでも、二つの layout は別物件となり bind group を共有できません。`GPUBindGroupLayout` と `GPUPipelineLayout` を明示的に作って共有すべきパイプラインへ渡せば、bind group をそのまま再利用でき、切替時に再束縛する必要もありません。

さらに**更新頻度**で bind group を階層化します。group 0 にはフレームまたはシーン全体で不変のカメラ・光源・共用サンプラー、group 1 には材質ごとのテクスチャと材質パラメータ、group 2 にはオブジェクトごとのモデル行列を置きます。描画時は group 0 を一度だけ設定し、材質・オブジェクトの境目で変わった group だけを切り替えれば、コマンドバッファ量も CPU 呼び出し回数も大きく減ります。

bind group は**不変**であることも覚えておきましょう。生成後に resource 項目を書き換えることはできません。uniform 値を更新するなら、その bind group が指すバッファを書き換える（必要なら `hasDynamicOffset` や ring buffer 構成を使う）のであって、bind group を作り直すのではありません。パイプラインもキャッシュに向きます。シェーダーモジュールと描画状態の組をキーにインスタンスを保存し、初期化時に `createRenderPipelineAsync()` を使ってコンパイルでメインスレッドが止まるのを避けます。

```js
const bindGroupLayout = device.createBindGroupLayout({
  entries: [
    { binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
      buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT,
      texture: { sampleType: 'float' } },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT,
      sampler: { type: 'filtering' } },
  ],
});
const pipelineLayout = device.createPipelineLayout({
  bindGroupLayouts: [bindGroupLayout],
});
const opaquePipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_main' },
  fragment: { module, entryPoint: 'fs_opaque', targets: [{ format }] },
  primitive: { topology: 'triangle-list' },
});
const cutoutPipeline = device.createRenderPipeline({
  layout: pipelineLayout,
  vertex: { module, entryPoint: 'vs_main' },
  fragment: { module, entryPoint: 'fs_cutout', targets: [{ format }] },
  primitive: { topology: 'triangle-list' },
});
const sharedBindGroup = device.createBindGroup({
  layout: bindGroupLayout,
  entries: [
    { binding: 0, resource: { buffer: cameraBuffer } },
    { binding: 1, resource: textureView },
    { binding: 2, resource: sampler },
  ],
});
```

上の例で `opaquePipeline` と `cutoutPipeline` は同じ `pipelineLayout` を共有するため、同一の `sharedBindGroup` をそのまま両方へ渡せ、パイプラインごとに作り直す必要がありません。

| 階層 | 更新頻度 | 典型内容 | 利点 |
| --- | --- | --- | --- |
| group 0 | 毎フレーム一度以下 | カメラ行列、全域光源、共用サンプラー | シーン全体で一度だけ束縛 |
| group 1 | 材質切替ごと | テクスチャビュー、材質パラメータ、混合設定 | 同材質オブジェクト間で重用 |
| group 2 | オブジェクト切替ごと | モデル行列、実例オフセット、dynamic offset | 単一 bind group を偏移量で共有 |
| パイプラインキャッシュ | 初期化または初回使用 | シェーダーモジュール＋描画状態の組 | フレーム中のコンパイルを回避 |

:::tip[💡 ヒント]
もっとも変化の少ない資源を group 0、もっとも頻繁に変わる資源を group 2 に置き、パイプラインの bind group 列を group 0 → 1 → 2 の順に宣言してください。多くの実装で前置 group のキャッシュが最も効き、更新時の無効化も減ります。
:::

:::warning[⚠️ よくある間違い]
`layout: 'auto'` が推論した同構 layout は 互換 だと思い込み、A パイプラインの bind group を B へ渡して検証に失敗すること。もう一つは、uniform 一値を変えるために毎フレーム `createBindGroup()` を呼ぶことです。bind group を保持して指すバッファを書くか、dynamic offset を使いましょう。
:::

:::example[📝 例題 1：重用前後の生成回数を見積もる]
**問題**：1000 個のオブジェクト、20 種類の材質があり、全オブジェクトが同じカメラパラメータを共有します。毎フレームオブジェクトごとに bind group を作る場合と、三層分組＋キャッシュの場合で、1 フレームの `createBindGroup()` 回数はそれぞれいくつでしょうか。

**ステップ**：

1. 重用なし：オブジェクトごとに完全な bind group を 1 個ずつ → 1000 回。
2. 三層分組：group 0 はシーン共通で 1 回、group 1 は 20 材質分キャッシュして最大 20 回、group 2 はモデル行列を一本の大きなバッファへ置き dynamic offset で参照すれば 1 個。
3. 合計 1 + 20 + 1 = 22 回を初期化時またはキャッシュミス時に作り、定常フレームでは新規生成 0 回、あとは `setBindGroup` と偏移更新だけ。
4. 比較：毎フレーム 1000 回の確保からほぼゼロへ減り、CPU 提出時間が大幅に縮む。

**解答**：元は毎フレーム 1000 回。三層＋キャッシュなら定常状態で毎フレーム 0 回（初回約 22 個を作成）で、代わりに毎フレーム約 1000 回の `setBindGroup(2, ...)` または偏移更新が残りますが、後者は物件生成よりずっと安価です。
:::

:::example[📝 例題 2：二本のパイプラインが bind group を共有できるか]
**問題**：`createRenderPipeline({ layout: 'auto', ... })` で `pipelineA` と `pipelineB` を別々に作りました。両者が参照する WGSL モジュールの `@group(0)` binding 宣言はほぼ同じで、ただ一つ `@binding(3)` の型だけが違います。`pipelineA.getBindGroupLayout(0)` で作った bind group を `pipelineB` へそのまま渡せますか。共有するにはどう直しますか。

**ステップ**：

1. `layout: 'auto'` は各パイプラインへ別々の layout オブジェクトを生成するため、同一の `GPUBindGroupLayout` ではない。
2. 一部 binding が同じでも、WebGPU は layout 物件単位で互換性を判定するため直接混用できない。
3. そもそも binding 宣言が異なるため、推論結果も必然的に異なる。
4. 解法は両者を満たす一つの `GPUBindGroupLayout` を明示的に作り、同じ `GPUPipelineLayout` で二本を生成すること。

**解答**：共有できません。明示的な `GPUBindGroupLayout` と `GPUPipelineLayout` を作って `layout` に設定してください。binding 集合が本当に異なる場合は、共通部分を group 0、差異を group 1 に分ければ group 0 の bind group は再利用できます。
:::

:::quiz[🧠 小テスト 9-2]
**1. 二本のパイプラインがともに `layout: 'auto'` を使うとき、通常 bind group を共有できないのはなぜですか。**
- [x] 各パイプラインが独立した `GPUBindGroupLayout` 物件を推論し、互換性は物件単位で判定されるため
- [ ] `auto` モードが bind group 生成を禁じるため
- [ ] WGSL が二本のパイプラインに同じ binding 番号を許さないため

> 解説：`layout: 'auto'` はパイプラインごとに専用 layout を生成します。共有には明示的な `GPUBindGroupLayout`／`GPUPipelineLayout` が必要です。

**2. uniform バッファのカメラ行列を更新する最も適切な方法は？**
- [x] 既存バッファへ直接書き込み、元の bind group を保持する
- [ ] 毎フレーム新しいバッファを指す bind group を再生成する
- [ ] 記述子を更新するために渲染パイプライン全体を再生成する

> 解説：bind group は不変ですが、指すバッファの内容は更新できます。dynamic offset や ring buffer を組み合わせればフレーム内の上書き衝突も避けられます。

**3. 更新頻度で階層化するとき、オブジェクトごとに違うモデル行列はどの層へ置きますか。**
- [x] もっとも更新頻度の高い層（例：group 2）で、dynamic offset を併用する
- [ ] カメラ行列と一緒に group 0
- [ ] シェーダーソースコードへ直接書き込む

> 解説：モデル行列はオブジェクト切替ごとに変わるため、最外層に置き dynamic offset を使えば単一 bind group で全オブジェクトを低コストに扱えます。
:::

## 9-3 timestamp query と性能計測

CPU 側の `performance.now()` は「命令を送ってから GPU 完了を待つまで」の時間しか教えてくれず、「この compute pass 一声何ミリ秒だったか」には答えられません。**Timestamp query** は WebGPU の GPU 時間軸計測機構で、pass の開始と終了にそれぞれタイムスタンプを書き、差を取ることで CPU 待機に邪魔されない実実行区間を得ます。

これは**選択機能**で、全端末が保証するわけではありません。使用前には `adapter.features.has('timestamp-query')` を確認し、`requestDevice({ requiredFeatures: ['timestamp-query'] })` で明示的に要求します。使えなければ CPU 側計測へ縮退するか計測を飛ばし、クラッシュさせないでください。ブラウザーによってはセキュリティ上タイムスタンプを量子化したり雑音を混ぜたりするため、値は同一端末上の相対比較向きで、_クロスハードウェア_ の絶対ベンチマークには向きません。

計測手順は四步で固定です。`GPUQuerySet`（`type: 'timestamp'`、`count` はタイムスタンプ数）を作る、`beginComputePass()` または `beginRenderPass()` の `timestampWrites` に書き込み索引を指定する、`encoder.resolveQuerySet()` で `QUERY_RESOLVE` 用途のバッファへ解決する、`copyBufferToBuffer()` でマップ可能な読み戻しバッファへ移し `submit()` 後に `mapAsync()` で `BigUint64Array` を読む、です。一タイムスタンプは 8 バイトで単位はナノ秒です。

```js
const adapter = await navigator.gpu.requestAdapter();
const hasTimestamps = adapter.features.has('timestamp-query');
const device = await adapter.requestDevice({
  requiredFeatures: hasTimestamps ? ['timestamp-query'] : [],
});

if (hasTimestamps) {
  const querySet = device.createQuerySet({ type: 'timestamp', count: 2 });
  const resolveBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
  });
  const readbackBuffer = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
  });

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass({
    timestampWrites: {
      querySet,
      beginningOfPassWriteIndex: 0,
      endOfPassWriteIndex: 1,
    },
  });
  pass.setPipeline(computePipeline);
  pass.setBindGroup(0, computeBindGroup);
  pass.dispatchWorkgroups(64);
  pass.end();

  encoder.resolveQuerySet(querySet, 0, 2, resolveBuffer, 0);
  encoder.copyBufferToBuffer(resolveBuffer, 0, readbackBuffer, 0, 16);
  device.queue.submit([encoder.finish()]);

  await readbackBuffer.mapAsync(GPUMapMode.READ);
  const times = new BigUint64Array(readbackBuffer.getMappedRange());
  const gpuMs = Number(times[1] - times[0]) / 1e6;
  readbackBuffer.unmap();
  console.log(`compute pass: ${gpuMs.toFixed(3)} ms`);
}
```

複数 pass を同時に測るなら `count` を `2 × pass 数` に拡張し、各 pass へ重ならない `beginningOfPassWriteIndex` と `endOfPassWriteIndex` を割り当てます。必ず `BigInt` 同士で引いてから `Number` へ変換してください。絶対ナノ秒値を先に浮動小数点へ変換すると精度が落ちます。

| 比較項目 | CPU 側 `performance.now()` | GPU timestamp query |
| --- | --- | --- |
| 測定対象 | 提出と完了待ちの壁時計時間 | GPU 時間軸上の pass 実行区間 |
| 待機時間を含むか | はい | いいえ |
| 粒度 | submit 全体またはフレーム全体 | 単一 render／compute pass |
| 必要条件 | なし | `timestamp-query` 機能と `GPUQuerySet` |
| 主な制限 | GPU 内部段階を分離できない | 選択機能、量子化の可能性、読み戻しバッファが必要 |

:::tip[💡 ヒント]
計測をオン／オフできる profiler モジュールに包みましょう。開発環境では timestamp query を有効にして各 pass の耗時を出力し、本番では `adapter.features` に応じて自動縮退させれば、診断能力を保ちつつ未対応端末で例外を投げずに済みます。
:::

:::warning[⚠️ よくある間違い]
毎フレーム `mapAsync()` でタイムスタンプを読み戻さないでください。マッピングは CPU に GPU 完了を待たせ、自ら同期ボトルネックを作って測定値を歪めます。一定フレームごとに標本化するか、複数の読み戻しバッファをローテーションさせて GPU を満載に保ちましょう。
:::

:::example[📝 例題 1：CPU と GPU の数値を合わせてフレームを読む]
**問題**：あるフレームの総時間は 16.7 ms です。timestamp query は compute pass 7.8 ms、render pass 2.4 ms、その他約 0.5 ms を示し、CPU 側 `cpuSubmitMs` は 3.2 ms でした。GPU 合計が約 10.7 ms なのにフレーム全体が 16.7 ms なのはなぜでしょうか。

**ステップ**：

1. GPU 各 pass を足す：7.8 + 2.4 + 0.5 = 10.7 ms で、16.7 ms 予算より小さい。
2. CPU 提出も 3.2 ms で予算内であり、どちらか単独の過負荷ではない。
3. 残り約 6 ms の代表的な由来は垂直同期（vsync）待ち、ブラウザーの合成・提示遅延、あるいは submit 外の CPU シミュレーションと資源準備。
4. 結論：消費電力削減や余裕確保なら 7.8 ms の compute pass を削るのが先、更新率向上なら提示パイプラインとシミュレーションも併せて調べる。

**解答**：GPU 実処理 約 10.7 ms、CPU 提出 3.2 ms で両者は重なり得るため、ボトルネックはそのどちらでもなく、多くの場合 vsync 節流か submit 外の CPU 処理です。timestamp query の価値は「GPU が遅い」という誤判定を排除し、本当に未最適化の区間へ注意を向けることにあります。
:::

:::example[📝 例題 2：タイムスタンプ読み戻しが異常なときの排查]
**問題**：timestamp query を有効にしたところ、`times[0]` と `times[1]` がともに 0、あるいは `times[1]` が `times[0]` より小さくなります。考えられる三つの原因と確認方法を挙げてください。

**ステップ**：

1. `adapter.features.has('timestamp-query')` が真か、`requestDevice` に実際に `requiredFeatures` が入っているかを確認する。機能が無効ならタイムスタンプは書かれない。
2. `querySet.count` と `beginningOfPassWriteIndex`／`endOfPassWriteIndex` が範囲内で、重複や逆転がないか確認する。
3. `resolveQuerySet()` の `firstQuery`、`queryCount`、目的バッファサイズ（`queryCount × 8` バイト）が正しく、`resolveBuffer` に `QUERY_RESOLVE` usage があるか確認する。
4. 一部ブラウザーはタイムスタンプを量子化・マスクする点にも注意し、有効値が得られない実装では相対比較や CPU 計測へ縮退する。

**解答**：機能有効化、索引と count、resolve 先と usage の順に照合し、最後にブラウザーの精度制限を確認します。「すべて 0」の大半は `requiredFeatures` の書き忘れか `resolveQuerySet()` の呼び忘れです。
:::

:::quiz[🧠 小テスト 9-3]
**1. timestamp query を使う前の必須手順は？**
- [x] `adapter.features.has('timestamp-query')` を確認し `requestDevice` でその機能を要求する
- [ ] シェーダーへ `@builtin(timestamp)` と宣言するだけ
- [ ] 確認不要。すべての WebGPU 端末が保証する

> 解説：`timestamp-query` は選択機能です。適配器能力を照会しデバイス生成時に明示要求しなければ、timestamp `GPUQuerySet` を作れません。

**2. `GPUQuerySet` からタイムスタンプ値を得る正しい流れは？**
- [x] `resolveQuerySet()` → マップ可能なバッファへ複製 → `mapAsync()` 後に `BigUint64Array` で読む
- [ ] `querySet.read()` を直接呼んでミリ秒を得る
- [ ] `queue.submit()` の直後に `querySet` を同期読み出しする

> 解説：`GPUQuerySet` は CPU から直接読めません。`QUERY_RESOLVE` バッファへ解決し、複製とマッピングを経て 64 ビットナノ秒整数を取得します。

**3. なぜタイムスタンプ差は `BigInt` で引いてから `Number` へ変えるのですか。**
- [x] 大きな絶対ナノ秒値を先に浮動小数点へ変えると精度が落ちるため
- [ ] `BigUint64Array` は文字列しか格納できないため
- [ ] WebGPU がタイムスタンプを 32 ビット整数と定めているため

> 解説：タイムスタンプは 64 ビットナノ秒整数で、先に `Number` へ変換すると 53 ビットの正確な整数範囲を超えます。`BigInt` で引いてから 1e6 で割る必要があります。
:::

## 9-4 一般的な最適化手法と取捨

計測データが揃えば、原因に合わせて対処できます。手法は三層に分かれます。**工作量を減らす**（解像度低下、overdraw 削減、数式簡略化）、**データ搬運を減らす**（圧縮テクスチャ、f16 格納、合併アクセス、`var<workgroup>` によるタイル重用）、**CPU 負荷を減らす**（パイプラインと bind group の重用、バッチ合併、インスタンス化、フレーム中同期読み戻しの回避）。肝心なのはすべてを詰め込むことではなく、9-1 で特定したボトルネックへ手法を対応させることです。帯域制限のコードへ必死に ALU を簡略化してもほとんど利得はありません。

データ重用の例では、行列乗算や画像畳み込みで同じデータを何度もグローバルから読むと帯域がすぐ枯渇します。小さなタイルを `var<workgroup>` へ載せれば group 内の全 invocation が低遅延の共有メモリから読め、グローバル読み込みを一桁減らせます。次の WGSL は 16×16 タイルで行列乗算を行い、読み込みと計算の間に `workgroupBarrier()` で同期します。

```wgsl
@group(0) @binding(0) var<storage, read> A: array<f32>;
@group(0) @binding(1) var<storage, read> B: array<f32>;
@group(0) @binding(2) var<storage, read_write> C: array<f32>;

const N: u32 = 1024u;
const TILE: u32 = 16u;
var<workgroup> tileA: array<array<f32, 16>, 16>;
var<workgroup> tileB: array<array<f32, 16>, 16>;

@compute @workgroup_size(16, 16)
fn matmul(
  @builtin(global_invocation_id) gid: vec3<u32>,
  @builtin(local_invocation_id) lid: vec3<u32>,
) {
  let row = gid.y;
  let col = gid.x;
  var acc = 0.0;
  for (var t: u32 = 0u; t < N / TILE; t = t + 1u) {
    tileA[lid.y][lid.x] = A[row * N + t * TILE + lid.x];
    tileB[lid.y][lid.x] = B[(t * TILE + lid.y) * N + col];
    workgroupBarrier();
    for (var k: u32 = 0u; k < TILE; k = k + 1u) {
      acc = acc + tileA[lid.y][k] * tileB[k][lid.x];
    }
    workgroupBarrier();
  }
  C[row * N + col] = acc;
}
```

しかしどの最適化にも代償があり、取捨は避けられません。精度を半分にすれば帯域は半減しますがバンディングや数値不安定を招き、WGSL で `f16` 型を使うには `shader-f16` 機能が必要です（頂点の `float16x2`／`float16x4` 形式と `rgba16float` テクスチャは基礎 WebGPU で使えます）。深度事前パスは overdraw を抑えますが幾何 pass が一つ増えます。共有メモリは帯域を節約しますが同期と bank conflict の複雑さが増します。バッチ合併は draw call を減らしますが個別オブジェクトの更新が硬直します。低電力端末の発熱、モバイル帯域、将来の保守性も秤にかける必要があります。

| 手法 | 対象ボトルネック | 主な利得 | 支払う代償 |
| --- | --- | --- | --- |
| パイプラインと bind group の重用 | CPU 制限 | 毎フレームの生成・検証を除去 | layout とキャッシュキーの事前設計が必要 |
| インスタンス化／バッチ合併 | CPU 制限 | draw call を大幅削減 | 個別材質・更新の柔軟性が落ちる |
| 共有メモリタイル | GPU 帯域制限 | グローバル読み込みを削減 | 同期増加、workgroup メモリを消費 |
| f16／圧縮テクスチャ | GPU 帯域制限 | データ量を半分以下に | 精度・画質低下、機能サポート確認が必要 |
| 深度事前パス | 過度描画（overdraw） | 遮蔽ピクセルの高価な着色を回避 | 幾何と深度書き込みがもう一回増える |
| 解像度低下／動的解像度 | ピクセル・帯域制限 | ピクセル工作量を比例縮小 | 鮮明さ低下、良いアップサンプリングが必要 |

:::tip[💡 ヒント]
固定の順番で進めましょう。まず計測してベースラインを記録 → CPU 側の明白な無駄（資源再生成・同期読み戻し）を潰す → 確定した GPU ボトルネックへ手法を選ぶ → 最後にシェーダー命令を微調整する。各 step のあと同じ計測を再実行し、利得が実在することを確認します。
:::

:::warning[⚠️ よくある間違い]
過早な最適化は無最適化より悪いことがあります。ボトルネックを確認せずに AoS を SoA へ変えたり無理に共有メモリを入れたりすると、bank conflict と余分なバリアを生んで遅く読みづらくなるだけです。すべての最適化は前後比較のデータに裏打ちされ、正確性を壊してはなりません。
:::

:::example[📝 例題 1：深度事前パスを入れるべきか]
**問題**：多数の不透明建築物が互いに遮蔽し合うシーンで、フラグメントシェーダーに高価な PBR ライティングがあります。timestamp query は render pass 14 ms、約 65% のフラグメントが最終的に遮蔽されると推定しました。深度事前パス（深度のみ先に書き、`depthCompare: 'equal'` で着色）を追加すべきでしょうか。

**ステップ**：

1. コスト源を特定：遮蔽されたフラグメントが完全な PBR を実行しており、overdraw による無駄。
2. 利得を見積もる：事前深度で大半の遮蔽フラグメントを除けば、着色回数は大きく減る。
3. 代償を見積もる：頂点処理と深度書き込みの一回追加、二 pass と追加のパイプライン状態。
4. 判断：いま着色コストが非常に高く（14 ms）遮蔽率も大きいため、利得は幾何コストを上回りそう。幾何が単純で着色が軽ければ割に合わない。

**解答**：試す価値はあり、計測で検証します。事前パス＋正式着色の合計が元の 14 ms を下回れば純利得です。不透明物件を手前から奥へソートし適切な depth clip を有効にして剔除効果を最大化しましょう。幾何が単純・着色が軽いシーンでは再評価が必要で、万能薬ではありません。
:::

:::example[📝 例題 2：f16 の精度と互換性の取捨]
**問題**：粒子シミュレーションが `array<f32>` に位置・速度を保存しており帯域制限です。f16 へ替えてバッファを半減させたいが、累積誤差と端末互換性が心配です。帯域と精度を両立する設計を提案してください。

**ステップ**：

1. 格納と演算を分ける：グリッド格納を f16 にすれば帯域は半減するが、長時間の位置累積では誤差が溜まり得る。
2. 階層化：バッファ内の position と velocity を f16（または `float16x2`／`float16x4` 頂点形式、`rgba16float` テクスチャ）で保存し、レジスタへ読み込んでから f32 へ昇格させて積分し、書き戻し時に f16 へ戻す。
3. 機能を確認：WGSL ソースコードで `f16` 型を直接使うなら `device.features.has('shader-f16')` を確認して `requestDevice` で要求する。f16 頂点形式・テクスチャ形式だけなら基礎 WebGPU で足りる。
4. 画質を検証：長時間後の位置ドリフトを比較し、必要なら速度だけ f16・位置は f32 に残す。

**解答**：「f16 格納・f32 演算」の混合設計が適します。帯域は半減しつつ累積は f32 精度を保て、使う f16 の形に応じて `shader-f16` の要否を判断できます。最後に画質と数値ドリフトを計測して許容範囲か確かめ、帯域のためにシミュレーションの安定性を犠牲にしないでください。
:::

:::quiz[🧠 小テスト 9-4]
**1. 帯域制限と確認済みのシェーダーに、もっとも目立った改善をもたらすのはどれですか。**
- [x] `var<workgroup>` でタイルを重用する、または f16 で読み書きバイトを減らす
- [ ] メモリアクセス量を変えずにループ展開で分岐を減らす
- [ ] draw call を増やして仕事を細分化する

> 解説：帯域制限のコストは搬運バイト数で決まるため、グローバル読み書きの削減かデータ重用が対症療法です。ALU 効率だけではほとんど効きません。

**2. 深度事前パスの主な取捨は？**
- [x] 一回追加の幾何と深度書き込みを払い、遮蔽フラグメントの高価な着色を省く
- [ ] 高精度と引き換えに低帯域を得る
- [ ] 更多の CPU bind group と引き換えに GPU メモリを削る

> 解説：事前深度で後続 pass が隠れピクセルを飛ばせます。着色が高価で遮蔽が多いとき割に合い、逆なら損になることもあります。

**3. WGSL ソースコードで `f16` 型を直接使うには何が必要ですか。**
- [x] 端末が `shader-f16` 機能をサポートし、要求していること
- [ ] 何も不要。`f16` は WGSL の必須コア型
- [ ] `beginRenderPass` で `f16: true` と設定するだけ

> 解説：WGSL の `f16` 型は選択機能で `shader-f16` が必要です。一方 `float16x2`／`float16x4` 頂点形式と `rgba16float` テクスチャは基礎 WebGPU で使えるため混同しないでください。
:::

:::try[🧪 やってみよう]
以前書いた計算または描画プログラムを一つ選び、ベースライン（解像度、フレーム時間、`cpuSubmitMs`）を計測・記録してください。次に 9-1 の三組の対照実験でボトルネックを判定します。解像度を下げる、シェーダーを簡略化する、毎フレーム再生成している資源を除く、の三つです。端末が `timestamp-query` に対応していれば 9-3 の計測も加え、各 pass の GPU 時間を並べて自分の推測と一致するか確かめてください。
:::

:::challenge[🔥 チャレンジ問題]
1024×1024 の行列乗算を実装します。まず各要素をグローバルメモリから直接読む WGSL 核心を書いて計測し、次に 9-4 の 16×16 `var<workgroup>` タイル版へ替えて同じ入力で再計測してください。両版の GPU 時間と帯域見積もりを比較し、`TILE` を 8、16、32 に変えて共有メモリ容量と同期コストが結果へどう効くか観察し、最良設定とその理由を書き留めてください。
:::

:::key[🔑 用語カード]
**ボトルネック（bottleneck）**：全体性能を制限する最遅の环节で、CPU と GPU の二時間軸に分かれる。**算術強度（arithmetic intensity）**：演算回数÷読み書きバイト数で、帯域制限と演算制限を分ける。**Roofline モデル**：算術強度と硬体帯域・算力上限を対比する性能図。**Overdraw**：同一ピクセルが複数回着色されること。**bind group 重用**：明示 layout により複数パイプラインが同じ資源束縛を共有すること。**Timestamp query**：GPU 時間軸で pass 実行区間を測る選択機能。**Dynamic offset**：bind group を替えずバッファ内偏移量を切り替える仕組み。**タイル化（tiling）**：データを小塊に分けて workgroup 共有メモリへ載せ重用する。**f16**：16 ビット浮動小数点で帯域を節約するが精度と `shader-f16` に注意。
:::

:::exam[🏆 大テスト：第 9 章]
**1. 最適化フローの第一歩は何ですか。**
- [x] まず計測してボトルネックを特定し、比較可能なベースラインを立てる
- [ ] すぐ全シェーダーを f16 へ書き換える
- [ ] 先に解像度を上げて硬体限界を試す

> 解説：計測なき最適化は対象を誤ります。ベースラインとボトルネック特定があって初めて後の各 step に明確な目標と検証根拠が生まれます。

**2. 16.7 ms のフレームで `cpuSubmitMs` 13 ms、`gpuWaitMs` 3 ms なら、最も可能性が高いボトルネックは？**
- [x] CPU 制限。毎フレームの GPU オブジェクト生成と draw call を減らすべき
- [ ] GPU 演算制限。フラグメントシェーダーを簡略化すべき
- [ ] ディスプレイのリフレッシュレート不足でコード変更不要

> 解説：CPU の命令準備が予算の大半を占め GPU には余裕があります。パイプラインと bind group の重用、バッチ合併など CPU 側から手を付けましょう。

**3. 「算術強度」の定義は？**
- [x] 実行した浮動小数点演算回数 ÷ 読み書きしたバイト数
- [ ] GPU クロック ÷ メモリ容量
- [ ] 頂点数 ÷ 三角形数

> 解説：バイトあたりどれだけ演算するかを表し、roofline モデルで帯域制限と演算制限を分ける鍵指標です。

**4. もっとも演算制限（compute-bound）になりやすいのはどれですか。**
- [x] 各出力要素に千回以上の乗加算を行う行列乗算
- [ ] 要素ごとに一度の加算しかしないベクトル加算
- [ ] テクスチャ色をそのまま画面へコピーする処理

> 解説：行列乗算は少ないデータへ多くの演算を行い算術強度が高く ALU を飽和させやすい。ほかはバイトあたりの演算が極めて少なく帯域制限です。

**5. `layout: 'auto'` が bind group 重用に不利なのはなぜですか。**
- [x] パイプラインごとに別々の layout を推論し、bind group を横断して共有できないため
- [ ] `createBindGroup` を自動で無効にするため
- [ ] binding を一つしか許さないため

> 解説：明示的な共通 `GPUBindGroupLayout` と `GPUPipelineLayout` を作って初めて複数パイプラインが同一 bind group を使えます。

**6. bind group 生成後に uniform 内容を更新するにはどうしますか。**
- [x] 指すバッファを更新するか、dynamic offset を使う
- [ ] `bindGroup.update()` で項目を差し替える
- [ ] bind group を破棄して再生成する

> 解説：bind group は不変ですが底层バッファは更新可能です。dynamic offset を使えば単一 bind group で複数データ区間を扱えます。

**7. 更新頻度で階層化するとき、group 0 には通常何を置きますか。**
- [x] シーン全体で共有され、もっとも変化の少ないカメラと全域光源パラメータ
- [ ] オブジェクトごとに異なるモデル行列
- [ ] 毎フレーム再生成する作業バッファ

> 解説：最も不変の資源を最内側 group 0 へ置きフレーム一度だけ束縛します。モデル行列などの高頻度データは外側 group へ dynamic offset と共に置きます。

**8. timestamp query のタイムスタンプの単位と型は？**
- [x] ナノ秒、64 ビット符号なし整数（`BigUint64`）
- [ ] ミリ秒、32 ビット浮動小数点
- [ ] フレーム数、文字列

> 解説：`resolveQuerySet()` で得る各タイムスタンプは 8 バイトのナノ秒整数です。`BigUint64Array` で読み `BigInt` 同士で引いてからミリ秒へ換算します。

**9. timestamp 結果を毎フレーム `mapAsync()` で読まないのはなぜですか。**
- [x] マッピングが CPU に GPU 完了を待たせ、同期ボトルネックを作って測定を歪めるため
- [ ] `GPUQuerySet` が自動で無効になるため
- [ ] ブラウザーが同一フレーム内で二回読むことを禁じているため

> 解説：頻繁な読み戻しは CPU・GPU の重なりを壊し測定値を歪めます。定周期の標本化か複数読み戻しバッファのローテーションを使いましょう。

**10. 最適化の取捨について、もっとも正確な記述はどれですか。**
- [x] 各手法に代償があり、確定したボトルネックへ合わせて選び、前後計測で純利得を検証すべき
- [ ] すべての最適化が画質・帯域・CPU 速度を同時に向上させ、trade-off はない
- [ ] 手法を多く重ねるほど必ず速くなる

> 解説：f16 は精度、深度事前パスは幾何コスト、共有メモリは同期複雑さを代償にします。ボトルネック対応と計測検証があって初めて最適化は意味を持ちます。
:::
