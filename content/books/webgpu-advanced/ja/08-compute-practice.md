---
title: '計算シェーダーの実践'
order: 8
level: 3
minutes: 20
summary: '計算シェーダーを実課題へ適用する。共有メモリによる畳み込みとぼかし、並列前缀和と還元、ping-pong バッファによる粒子状態更新、そして競態条件とメモリバリアの正しい配置を扱う。'
---

:::note[📌 この章のポイント]
第 7 章で最初の GPU ベクトル加算を動かしました。この章は計算の考え方を四つの一般的な場面へ広げます。画像畳み込みが `workgroup` 共有メモリで隣接データを再利用する方法、並列前缀和と還元が数ステップで集計を行う方法、粒子シミュレーションが ping-pong バッファを必要とする理由、そして競態条件と `workgroupBarrier`／ストレージバリアをどう配置すべきか。読み終えれば、逐次アルゴリズムを GPU 並列アルゴリズムへ書き換える基礎が身につきます。
:::

## 8-1 画像後処理：畳み込みとぼかし

**畳み込み**（convolution）は画像後処理の中核で、各出力ピクセルについて周囲の小さな neighbourhood（カーネル）に重みを掛けて足し合わせます。ガウスぼかし、鮮鋭化、エッジ検出はすべて異なる畳み込みカーネルです。各 invocation が 3×3 や 5×5 の近傍を毎回グローバルメモリから直接読むと、隣り合う invocation どうしで読み込みが大きく重なり、高価な帯域を重複読みに浪費します。

解法は **`var<workgroup>` 共有メモリ**です。64×1 や 8×8 の workgroup が協力して、境界の光輪（**halo**）を含む入力ブロックを共有メモリへ読み込み、`workgroupBarrier()` で全員の書き込み完了を待ってから、各自が必要な近傍を共有メモリから読みます。共有メモリはグローバルメモリより遅延がずっと低く、同一ブロックはグローバルから一度だけ読めばよいため、5×5 以上のカーネルで特に効果的です。

| 実装方式 | 1 ピクセルあたりのグローバル読み込み（3×3） | 利点 | 欠点 |
| --- | --- | --- | --- |
| 直接グローバル標本化 | 9 | コードが単純、同期不要 | 帯域の無駄が大きく大きなカーネルで遅い |
| 共有メモリ＋halo | 約 1（境界分を分担） | 重複データを workgroup 内に留める | バリアと境界添字の処理が必要 |
| 分離可能な二回の 1D | 3 + 3 = 6（共有メモリなら更に低減） | ガウスぼかしが O(k²) → O(2k) | 二 pass と中間テクスチャが要る |

次の WGSL は 64 個の invocation が協力して 66 個の float（左右各一つの halo）を読み込み、1D の 3-tap ぼかしを計算します。`global_id` と `local_id` の対応、およびバリアを挟んで読み書きを混ぜない点に注目してください。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
const WG: u32 = 64u;
var<workgroup> tile: array<f32, 66>;

@compute @workgroup_size(64)
fn blur1d(@builtin(global_invocation_id) gid: vec3u,
          @builtin(local_invocation_id) lid: vec3u,
          @builtin(workgroup_id) wid: vec3u) {
  let base = wid.x * WG;
  let i = lid.x;
  // Load center and one halo element on each side
  tile[i + 1u] = src[min(base + i, arrayLength(&src) - 1u)];
  if (i == 0u) {
    tile[0] = src[base > 0u ? base - 1u : 0u];
  }
  if (i == WG - 1u) {
    tile[WG + 1u] = src[min(base + WG, arrayLength(&src) - 1u)];
  }
  workgroupBarrier();

  let g = base + i;
  if (g < arrayLength(&dst)) {
    dst[g] = 0.25 * tile[i] + 0.5 * tile[i + 1u] + 0.25 * tile[i + 2u];
  }
}
```

2D ぼかしは水平 pass と垂直 pass に分ける（**分離可能畳み込み**）ことで `O(k²)` を `O(2k)` へ下げられます。データが `GPUTexture` なら `textureLoad` と `var<workgroup>` の `vec4f` 配列を組み合わせ、読み込み時に座標をクランプして境界を処理することもできます。

:::tip[💡 ヒント]
halo の幅は畳み込み半径 `r` と同じにします（3×3 なら 1、5×5 なら 2）。共有配列サイズ `WG + 2r` を先に求め、先頭と末尾の invocation が左右の halo を補っているか確認すれば、境界ピクセルの誤りはほとんど防げます。
:::

:::warning[⚠️ よくある間違い]
共有メモリ書き込み後に `workgroupBarrier()` を呼ばないと未定義の古い値を読みます。逆にバリアの後に共有メモリを書き換えて、別のバリアなしで他人に読ませても競態になります。また共有配列の添字に `global_id.x` を使い、`local_id.x` にしない誤りも頻繁です。
:::

:::example[📝 例題 1：5×5 畳み込みの共有メモリサイズを求める]
**問題**：8×8 の workgroup で 5×5 ガウスぼかしを行い、x・y 両方向に半径 2 の halo を取る二次元共有ウィンドウを使います。共有配列の次元と総要素数（`vec4f` 単位）、および境界を読み込む invocation を説明してください。

**ステップ**：

1. workgroup は 8×8 の出力を担当し、halo 半径 r = 2。
2. 共有ウィンドウは `(8 + 2×2) × (8 + 2×2) = 12 × 12 = 144` 要素。
3. 64 個の invocation で 144 件を分担するため、たとえば `for (var y = lid.y; y < 12; y += 8)`、`for (var x = lid.x; x < 12; x += 8)` のように二次元ループを回す。
4. グローバル座標は `base + (x - 2)` で計算し、画像範囲へ `clamp` して越界読みを防ぐ。

**解答**：`array<vec4f, 144>`（または `array<vec4f, 12 * 12>`）を用意し、64  invocation が x・y とも歩幅 8 で協力して埋めます。全境界を `[0, width-1]` と `[0, height-1]` へクランプし、読み込み完了後に一度 `workgroupBarrier()` を呼んでから畳み込みへ進みます。
:::

:::example[📝 例題 2：ぼかしの右端一列だけが常に間違う理由]
**問題**：上記 1D ぼかしで `tile[i + 1]` だけを読み込み、左右の halo を補うのを忘れました。中央は正しいのに、各 workgroup の最後の出力が暗く、次の workgroup の先頭出力も異常です。説明して直してください。

**ステップ**：

1. invocation 63 は `tile[63]` を計算する際に右隣の `tile[64]` を要するが、誰も書き込んでいない。
2. invocation 0 の左隣 `tile[0]` も未初期化のまま。
3. 修正：`i == 0` が `tile[0]`、`i == WG - 1` が `tile[WG + 1]` を読み込み、三つの書き込みが終わってから `workgroupBarrier()` を呼ぶ。
4. 最後の workgroup が配列末尾を読まぬようグローバル添字を `clamp` する。

**解答**：halo 不足により workgroup 境界が未初期化共有メモリを読んでいました。左右各一格の halo を補い、全書き込み後にバリアを置けば 64 ピクセルごとの継ぎ目は消えます。
:::

:::quiz[🧠 小テスト 8-1]
**1. 畳み込みで `var<workgroup>` 共有メモリを使う主な目的は？**
- [x] 重複する近傍データをグローバルメモリから一度だけ読めるようにするため
- [ ] レジスタの代わりにして各 invocation の変数を減らすため
- [ ] 画像境界のクランプを自動化するため

> 解説：共有メモリは workgroup 内で重複する近傍をチップ上に留め、グローバル帯域を大幅に削ります。

**2. `workgroupBarrier()` はどこへ置くべきですか。**
- [x] 全 invocation が共有メモリへ書き終えた後、誰かが読み始める前
- [ ] 各 invocation が個別に読み書きする前
- [ ] カーネル終了後で、置かなくてもよい

> 解説：バリアは全員の書き込み完了を保証し、後続の読み出しが未定義値を見ないようにします。

**3. 8×8 workgroup で 5×5 畳み込みの二次元 halo 共有ウィンドウはいくつですか。**
- [x] 12 × 12
- [ ] 8 × 8
- [ ] 10 × 10

> 解説：半径 r = 2 で両側に 2 ずつ足すため `(8 + 4) × (8 + 4) = 12 × 12` です。
:::

## 8-2 並列前缀和と還元

**還元**（reduction）は配列を総和・最大値などの単一結果へまとめる操作、**前缀和**（prefix sum／scan）は各位置 i について `out[i] = src[0] + ... + src[i]` を求める操作です。どちらも並列アルゴリズムの基礎部品で、集計・ヒストグラム・stream compaction・ソート前処理に使われます。

もっとも素朴なのは一スレッドで N 件を loop する方法で、GPU は一核心しか使いません。並列還元は**ペアwise な合併**を行います。第一轮は隣接ペアを足して N/2 件、次は N/4 件……と進み、`log₂N` 轮で終わります。各 workgroup は通常共有メモリ内で局所還元を行い、グループ結果をグローバルへ書き、二つ目の pass か単一 workgroup で最終結果へ統合します。

| 課題 | 逐次 | 並列還元／スキャン | 適用場面 |
| --- | --- | --- | --- |
| 総和・最大 | O(N)、1 スレッド | O(N/P + log P)、P スレッド | 任意長の統計 |
| 包含式前缀和 | O(N) | Blelloch／Hillis–Steele、約 2N 作業・O(log N) 深さ | 圧縮、配置オフセット |
| 排除式前缀和 | O(N) | 同上、出力を一つ右へずらす | 各要素の書き込み位置決定 |
| ヒストグラム | O(N) | 各 workgroup 私有バケット＋atomic 加算 | 画像統計、ソート |

**Hillis–Steele 包含式スキャン**は、`offset = 1, 2, 4, ...` の各轮で各位置 i が `src[i - offset]` を加えるという単純な考え方です。ただし全員がその轮の入力を読み終えてから書き込む必要があるため、**二重バッファ**（二つの共有配列を交互に使う）または同期された読み書き分離が要ります。そうでなければ、先に終えたスレッドが同じ轮で更新済みの値を読んで誤った前缀を生みます。Blelloch スキャンは「上掃（reduce）」のあと「下掃（down-sweep）」を行い、Hillis–Steele の約半分の作業量で大きな配列に向きます。

次の WGSL は、二重バッファで読み書き衝突を避けつつ、単一 workgroup 内で 64 要素の包含式前缀和を計算します。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<u32>;
@group(0) @binding(1) var<storage, read_write> dst: array<u32>;
var<workgroup> a: array<u32, 64>;
var<workgroup> b: array<u32, 64>;

@compute @workgroup_size(64)
fn scan64(@builtin(local_invocation_id) lid: vec3u,
          @builtin(workgroup_id) wid: vec3u) {
  let i = lid.x;
  let g = wid.x * 64u + i;
  a[i] = src[g];
  workgroupBarrier();

  var offset = 1u;
  loop {
    if (offset >= 64u) { break; }
    if (i >= offset) {
      b[i] = a[i] + a[i - offset];
    } else {
      b[i] = a[i];
    }
    workgroupBarrier();
    a[i] = b[i];
    workgroupBarrier();
    offset = offset * 2u;
  }
  dst[g] = a[i];
}
```

一 workgroup を超える配列では**二段階スキャン**を使います。第一 pass で各 workgroup が局所総和と局所前缀和を求め、第二 pass で局所総和をスキャンしてブロックごとの基底オフセットを得、第三 pass で各ブロックの局所前缀和に基底を足します。これは条件を満たす要素を配列先頭へ詰める stream compaction の定番レシピです。

:::tip[💡 ヒント]
前缀和のデバッグでは、すべて 1 の配列を入力してください。包含式なら `1, 2, 3, ..., N` が出るはずで、バリア位置が誤っていれば `offset = 2` のあとすぐに不正な値が現れます。
:::

:::warning[⚠️ よくある間違い]
Hillis–Steele で二重バッファや同期なしに `a[i - offset]` を読んで `a[i]` へ書き戻すと、同じ轮の更新値を他人が読んで結果が壊れます。もう一つは最後の結果をグローバルバッファへ書き戻し忘れることです。
:::

:::example[📝 例題 1：8 要素の包含式前缀和を手計算する]
**問題**：`src = [1, 2, 3, 4, 5, 6, 7, 8]` に対し、Hillis–Steele の `offset = 1, 2, 4` 各轮後の配列を求め、最終結果を確認してください。

**ステップ**：

1. 初期：`[1, 2, 3, 4, 5, 6, 7, 8]`。
2. `offset = 1`：各項に直前を足す → `[1, 3, 5, 7, 9, 11, 13, 15]`。
3. `offset = 2`：二つ前を足す → `[1, 3, 6, 10, 14, 18, 22, 26]`。
4. `offset = 4`：四つ前を足す → `[1, 3, 6, 10, 15, 21, 28, 36]`。

**解答**：最終包含式前缀和は `[1, 3, 6, 10, 15, 21, 28, 36]` で、逐次加算と一致します。排除式前缀和（直前までの総和）は右へ一格ずらして先頭に 0 を置き `[0, 1, 3, 6, 10, 15, 21, 28]` となります。
:::

:::example[📝 例題 2：前缀和による stream compaction]
**問題**：長さ 8 の配列 `[3, 0, 5, 0, 0, 7, 2, 0]` の非零要素を元の順序で先頭へ詰めるとき、排除式前缀和がどう書き込み位置を決めるか説明してください。

**ステップ**：

1. 非零を 1、零を 0 に変える：mask `[1, 0, 1, 0, 0, 1, 1, 0]`。
2. mask の排除式前缀和は位置 `[0, 1, 1, 2, 2, 2, 3, 4]`（零要素の位置は意味を持たない）。
3. `mask[i] == 1` の各要素 `src[i]` を `dst[positions[i]]` へ書く。
4. 結果 `dst[0]=3, dst[1]=5, dst[2]=7, dst[3]=2`、有効長は mask の総和 4。

**解答**：排除式前缀和は「手前に何個の保留要素があるか」に等しく、そのまま目標添字になります。atomic 操作なしで順序を保った圧縮ができ、粒子フィルタや不可視オブジェクトの除去、疎データ圧縮に広く使われます。
:::

:::quiz[🧠 小テスト 8-2]
**1. 並列還元の必要な轮数はおよそいくつですか。**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N²)

> 解説：各ラウンドでデータが半分になるため、総和や最大なら約 log₂N 轮で済みます。

**2. Hillis–Steele スキャンに二重バッファが必要なのはなぜですか。**
- [x] 同じ轮で先に更新された値を他の invocation が古い値として読むのを防ぐため
- [ ] 共有メモリの容量が足りないため
- [ ] atomic 操作を支えるため

> 解説：各轮は前轮の完全なスナップショットを読む必要があり、その場で読み書きすると同期性が壊れます。

**3. stream compaction で排除式前缀和は何に使われますか。**
- [x] 各保留要素の詰め合わせ後配列における書き込み位置を決めるため
- [ ] 要素順をランダムに.shuffleするため
- [ ] 深度テストの代わりにするため

> 解説：排除式前缀和は「前に保留された要素数」であり、atomic なしで順序保持の目標索引を与えます。
:::

## 8-3 粒子シミュレーションと状態更新

粒子システムは典型の**状態依存**計算です。フレーム t の位置はフレーム t−1 の位置と速度から導かれます。計算シェーダーが同じバッファを読み書きすると、異なる invocation が他人の更新済み値を読んでしまい、実行順によって結果が変わる可能性があります。標準解が **ping-pong バッファ**です。書式の同じ storage バッファを二つ用意し、ある pass は A を読んで B へ書き、次の pass は B を読んで A へ書く、と毎フレーム役割を入れ替えます。

粒子は通常 `pos: vec2f`、`vel: vec2f`、`life: f32` などを持ちます。WGSL 構造体は配置規則に従うため（例：`vec2f` は 8 バイト配置）、JS の `Float32Array` も同じストライドで埋め、両側で同一の欄定義を共有します。更新手順は、速度による位置積分、重力や渦流などの外力、寿命の衰減、境界での反転・重生、そして新状態の書き込みです。

粒子どうしが影響し合う必要がある場合（衝突や群れ）は単純な ping-pong だけでは足りません。近傍検索には空間ハッシュやグリッド分桶（一般に `atomicAdd` で各セル粒子数を数える）と複数 pass が必要で、コストがぐっと上がります。そのため多くのリアルタイム粒子効果は力場とのみ相互作用させ、全ペア計算は避けます。

| 設計項目 | 做法 | 考慮点 |
| --- | --- | --- |
| 状態格納 | 二つの storage バッファ（ping-pong） | 同一 pass で同じバッファを読み書きしない |
| 積分 | オイラー法 `p += v * dt` | 単純高速、`dt` が大きいと不安定 |
| 外力 | 重力・風・渦流・抵抗 | 分岐より閉じた数式を好む |
| 寿命と重生 | `life -= dt`、尽きたら再初期化 | `select` で発散を減らす |
| 粒子間相互作用 | 空間ハッシュ＋複数 pass | 必要なときだけ |
| 描画 | 頂点シェーダーが `@builtin(vertex_index)` で粒子を読む | データは GPU 上に留まり CPU 往復なし |

次の WGSL は ping-pong で 2D 粒子を更新し、寿命が尽きたらランダム位置へ重生します。`storage` の `read` と `read_write` は別バッファへ束縛され、JS 側が毎フレーム bind group を交換します。

```wgsl
struct Particle {
  pos: vec2f,
  vel: vec2f,
  life: f32,
  seed: f32,
};
@group(0) @binding(0) var<storage, read> src: array<Particle>;
@group(0) @binding(1) var<storage, read_write> dst: array<Particle>;
@group(0) @binding(2) var<uniform> sim: vec4f; // dt, gravity, drag, time

fn hash(x: f32) -> f32 {
  return fract(sin(x * 12.9898 + sim.w) * 43758.5453);
}

@compute @workgroup_size(64)
fn update(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&src)) { return; }
  var p = src[i];
  let dt = sim.x;
  p.vel.y = p.vel.y + sim.y * dt;             // gravity
  p.vel = p.vel * (1.0 - sim.z * dt);          // drag
  p.pos = p.pos + p.vel * dt;                  // integrate
  p.life = p.life - dt;

  // Wrap around the screen; respawn when life expires
  p.pos = select(p.pos, vec2f(-1.0, hash(p.seed)), p.pos.x > 1.0);
  let respawn = p.life <= 0.0;
  if (respawn) {
    p.pos = vec2f(-1.0, hash(p.seed + sim.w) * 2.0 - 1.0);
    p.vel = vec2f(0.4 + hash(p.seed + 1.0) * 0.8, 0.0);
    p.life = 1.0 + hash(p.seed + 2.0) * 2.0;
  }
  dst[i] = p;
}
```

JS 側は二つの bind group（A→B と B→A）を作って毎フレーム交互に使います。計算 pass と渲染 pass を同じ command encoder に並べれば、渲染は書き込まれたばかりの目的バッファを直接読め、`mapAsync` で粒子を CPU へ戻す必要はありません。

:::tip[💡 ヒント]
粒子 struct の欄を 16 バイトの倍数へ自然に揃える（例：`vec2f pos, vec2f vel, vec2f extra`）と、WGSL の隠し Padding と JS `Float32Array` のストライドが食い違うデバッグ地獄を避けられます。両側で共有する `FLOATS_PER_PARTICLE` 定数を用意しましょう。
:::

:::warning[⚠️ よくある間違い]
同じバッファを `var<storage, read>` と `var<storage, read_write>` の両方へ束縛して「読んでから書くから安全」と思うことです。WebGPU は同一 pass 内での読み書きエイリアスを禁じます。必ず別バッファ二つで ping-pong し、JS 側で bind group を交換してください。
:::

:::example[📝 例題 1：ping-pong のフレームの流れを設計する]
**問題**：A・B 二つの粒子バッファがあり、初期データは A にあります。最初の三フレームの読み書き方向と bind group 選択、および渲染 pass が最新粒子を読めるタイミングを答えてください。

**ステップ**：

1. フレーム 1：計算 pass は `src = A`、`dst = B` で B へ書き、同じエンコーダの渲染 pass は B を読む。
2. フレーム 2：役割を入れ替え `src = B`、`dst = A` で A へ書き、渲染は A を読む。
3. フレーム 3：再び入れ替え `src = A`、`dst = B`、渲染は B を読む。
4. 計算と渲染が同じ `GPUCommandBuffer` にあれば、GPU は計算完了後に渲染を実行することを保証する。

**解答**：読み書きは A→B、B→A、A→B と交互に入れ替わり、毎フレーム bind group を交換します。渲染 pass は常に「そのフレームの `dst`」を読み、`mapAsync` も CPU 待ちも不要です。
:::

:::example[📝 例題 2：粒子が画面外へ出ても重生しない]
**問題**：粒子が右端を飛び出すと消えたまま戻りません。`p.life` は `p.pos.x > 1.0` のときだけ 0 にされるのに、重生判定は更新前にあり、`p.life -= dt` も抜けています。指摘して直してください。

**ステップ**：

1. `p.life = p.life - dt` が欠けているため寿命は自然に尽きない。
2. 境界条件で `life` を 0 にしても、判定が更新前なら一フレーム遅れる。まず寿命を更新し、その後で統一して判定する。
3. `if (p.life <= 0.0 || p.pos.x > 1.0)` を一つの重生分岐へ統合し、`pos`、`vel`、`life` を初期化する。
4. `hash(p.seed + sim.w)` で粒子・フレームごとに重生位置を変える。

**解答**：寿命の衰減を足し、「越界」と「寿命尽き」を同じ重生分岐へまとめて位置・速度・寿命をリセットします。粒子は画面内で循環し続け、消えることはありません。
:::

:::quiz[🧠 小テスト 8-3]
**1. 粒子シミュレーションに ping-pong バッファが必要な理由は？**
- [x] 同一 pass で同じバッファを読み書きすると未定義になるのを避けるため
- [ ] 粒子数を二倍にするため
- [ ] WGSL が `vec2f` をサポートしないため

> 解説：状態更新は前フレームのスナップショットを読み別バッファへ書き、次フレームで役割を入れ替える必要があります。

**2. 計算と渲染がどちらも GPU 上で動くとき、毎フレーム `mapAsync` で粒子を読み戻す必要はありますか。**
- [x] いいえ、同じコマンドバッファ内の render pass が計算出力を直接読める
- [ ] はい、読まないと計算結果が反映されない
- [ ] 粒子数が 1024 を超える場合だけ必要

> 解説：データは GPU 上に留まり、高価な CPU↔GPU 往復を避けられます。

**3. 粒子同士の衝突や群れ処理には通常何が追加で必要ですか。**
- [x] 空間ハッシュ／分桶と複数 pass による近傍検索
- [ ] `workgroup_size` を 1 にする
- [ ] ping-pong をやめてその場で書き換える

> 解説：全ペアは O(N²) なので、空間分桶で近傍範囲を狭め追加 pass を組みます。
:::

## 8-4 競態条件とメモリバリア

並列計算でもっとも見つけにくいバグは構文ではなく**競態条件**（race condition）です。二つ以上の invocation が同じメモリ位置へアクセスし、少なくとも一つが書き込むと、結果はスケジュール順に依存します。典型は複数スレッドが一つの全域カウンタへ `counter += 1` を実行する例で、これは「読み → 加算 → 書き」に分解されるため、同時実行で加算が失われます。

WebGPU/WGSL は三層の同期手段を提供します。

1. **`workgroupBarrier()`**：同じ workgroup 内の全 invocation を同期し、バリア前の `workgroup` メモリ書き込みをバリア後の読み出しへ可視にします。別 workgroup どうしは待ち合いません。
2. **`storageBarrier()`**：workgroup 内での `var<storage>` 読み書きの順序と可視性を保証し、多くの場合 `workgroupBarrier()` と組み合わせます（`workgroupUniformLoad` も利用可能）。
3. **`atomic<T>`**：`atomicAdd`、`atomicMin`、`atomicMax`、`atomicCompareExchangeWeak` などが単一 32 ビット整数に対してハードウェアの原子性を提供し、workgroup を跨いでも動きます。全域ヒストグラム、配置カウンタ、タスクキューに最適です。

| 場面 | 正しい道具 | 説明 |
| --- | --- | --- |
| 同一 workgroup 内で共有メモリを書いてから読む | `workgroupBarrier()` | もっとも一般的、畳み込み・還元・スキャン |
| 同一 workgroup 内で `var<storage>` の読み書きを順序付ける | `storageBarrier()` | storage の可視性を保証 |
| 複数 workgroup で全域カウンタをインクリメントする | `atomicAdd(&counter, 1u)` | 横断的に安全な唯一の方法 |
| 書き込み途中の作業領域を他人に読ませない | バリア＋別 pass | 単一バリアは workgroup を跨げない |
| 二 pass 間の依存 | 別 compute pass／コマンドエンコーダ | GPU は pass を順に実行することを保証 |

次の WGSL は `atomicAdd` で条件を満たす粒子数を数え、それぞれの緊密な書き込み位置を得ます。

```wgsl
@group(0) @binding(0) var<storage, read> src: array<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<f32>;
@group(0) @binding(2) var<storage, read_write> count: atomic<u32>;

@compute @workgroup_size(64)
fn compact(@builtin(global_invocation_id) gid: vec3u) {
  let i = gid.x;
  if (i >= arrayLength(&src)) { return; }
  let value = src[i];
  if (value > 0.0) {
    let slot = atomicAdd(&count, 1u);
    dst[slot] = value;
  }
}
```

`atomicAdd` は**加算前の古い値**を返すため、そのまま重複のない書き込みスロットになります。ただしスケジュール順は固定されないため、出力内の保留要素の**相対順は入力と一致するとは限りません**。順序が要るなら 8-2 の排除式前缀和を使いましょう。もう一つの重要制限は、**バリアを非均一制御フローへ置いてはならない**ことです。`if` のなかを一部 invocation だけが通って `workgroupBarrier()` を呼ぶと、他の invocation が永久に待ち、プログラムがハングしたり検証エラーになったりします。バリアは workgroup 全員が到達できる位置に置かねばなりません。

:::tip[💡 ヒント]
「結果がたまにだけおかしく、再走すると直る」計算バグに出会ったら、まず競態を疑ってください。未同期の共有メモリ読み書き、同じ位置を指す非原子 `+=`、一部スレッドしか通らない分岐内のバリア、の三つを順に調べます。
:::

:::warning[⚠️ よくある間違い]
`workgroupBarrier()` が「別 workgroup 間のグローバルバッファ書き込みも同期してくれる」と思い込むことです。バリアは同一 workgroup 内のみで、横断的な依存には別 compute pass か atomic 操作が必要です。また `atomic<u32>` に対して `count = count + 1u` と書いて原子命令を迂回するのも誤りです。
:::

:::example[📝 例題 1：失われたインクリメントを見つける]
**問題**：全要素 1 の長さ 10,000 の配列を 10,000 個の invocation で処理し、各々が `total = total + 1u;`（`total` は `var<storage, read_write> total: u32`）を実行したところ、読み戻し値が 10,000 ではなく 9xxx でした。原因と修正を説明してください。

**ステップ**：

1. `total = total + 1u` は読み・加算・書きの三段にコンパイルされ、原子操作ではない。
2. 複数 invocation が同じ古い値を読んでそれぞれ +1 し同じ新値を書き戻すため、更新が失われる。
3. `total` を `var<storage, read_write> total: atomic<u32>` と宣言し、`atomicAdd(&total, 1u)` を使う。
4. 最終値は別 pass または `atomicLoad(&total)` で取得する。

**解答**：典型の競態です。`atomic<u32>` と `atomicAdd` ならハードウェアが各インクリメントを不可分にし、10,000  invocation で必ず 10,000 になります。atomic が熱点になるなら、各 workgroup 内で局所還元してからグループ結果一つずつを合併する方法もあります。
:::

:::example[📝 例題 2：`if` の中のバリアがハングを招く]
**問題**：`workgroup_size` 64 の compute shader に `if (i < 32u) { tile[i] = src[i]; workgroupBarrier(); }` と書いたところ実行が止まりました。問題と修正を説明してください。

**ステップ**：

1. `workgroupBarrier()` は workgroup の全 64 invocation が到達する必要があるが、`if` へ入るのは先頭 32 個だけ。残り 32 個は絶対にバリアへ到達しない。
2. 条件付き書き込みとバリアを分離し、全 invocation がバリアへ進めるようにする。
3. `if (i < 32u) { tile[i] = src[i]; } workgroupBarrier();` に書き換える。
4. 以降のバリアもすべて均一制御フローへ置く。

**解答**：`workgroupBarrier()` を `if` の外へ移し、64 個全員が通過させるください。条件は書き込みだけを守り、同期点は守りません。「バリアは workgroup 全員の約束」が鉄則です。
:::

:::quiz[🧠 小テスト 8-4]
**1. 複数 workgroup が一つの全域カウンタを安全にインクリメントするには？**
- [x] `atomic<u32>` と `atomicAdd`
- [ ] `workgroupBarrier()`
- [ ] 普通の `counter = counter + 1u`

> 解説：バリアは workgroup を跨がず、普通の加算は非原子です。横断的な安全な更新には atomic 命令だけが使えます。

**2. `workgroupBarrier()` はどこへ置けますか。**
- [x] workgroup の全 invocation が到達する均一制御フロー
- [ ] 任意の `if` 分岐の中
- [ ] 一 workgroup につき一 invocation だけが呼ぶ位置

> 解説：バリアは集団同期点で、全員が到達しなければなりません。経路が一致しないと待機または検証エラーになります。

**3. `atomicAdd(&count, 1u)` の戻り値は？**
- [x] 加算前の古い値
- [ ] 加算後の新しい値
- [ ] 成功したかを示す真偽値

> 解説：古い値がそのまま一意な書き込みスロットになりますが、順序は入力と一致する保証はありません。
:::

:::try[🧪 やってみよう]
第 7 章のベクトル加算を Gaussian 1D ぼかしへ変え、まず直接グローバル標本化する 3-tap 版を書いて所要時間を記録してください。次に `var<workgroup>` と halo を使う版へ書き換えて同じ 1 MB データで比較します。続いて `workgroupBarrier()` をわざと `if (lid.x == 0u)` 内へ移して報告されるエラーを観察し、均一制御フローへ戻してください。
:::

:::challenge[🔥 チャレンジ問題]
「条件を満たす要素の圧縮」を二通り実装してください。第一は `atomicAdd` で書き込み位置を得る版、第二は 8-2 の排除式前缀和を使う版です。同じ 4096 件のデータで両者の出力集合が一致することを確認し、順序が一致するか比べます。次に `atomic<u32>` を普通の `u32` インクリメントへわざと戻して複数回走らせ、スケジュールによって結果がどう揺れるかを記録し、競態とバリアについての観察を書き留めてください。
:::

:::key[🔑 用語カード]
**畳み込み（convolution）**：近傍 texel に重みを掛けて出力ピクセルを求める操作。**halo**：畳み込みのために workgroup 共有ウィンドウへ追加で読み込む境界要素。**分離可能畳み込み**：2D 畳み込みを水平・垂直の二回の 1D へ分けること。**還元（reduction）**：配列を総和や最大値などの単一結果にまとめる。**前缀和（prefix sum／scan）**：各位置の直前までの総和を求める。**包含式／排除式スキャン**：現在位置を含むか含まないかの違い。**stream compaction**：条件を満たす要素を先頭へ詰めること。**ping-pong バッファ**：読み書きを毎フレーム入れ替える二つのバッファ。**競態条件（race condition）**：複数スレッドが未同期に同じ位置へアクセスし至少一つが書き込む状態。**`workgroupBarrier()`**：workgroup 内の集団同期点。**`storageBarrier()`**：storage バッファの可視性を保証するバリア。**`atomicAdd`**：加算前の古い値を返す不可分な原子加算。
:::

:::exam[🏆 大テスト：第 8 章]
**1. 畳み込みで共有メモリを使う主な利点は？**
- [x] 重複する近傍をグローバルメモリから一度だけ読めるようにする
- [ ] フラグメントシェーダーが自動的に速くなる
- [ ] 境界処理がすべて不要になる

> 解説：共有メモリは workgroup 内で重複する近傍をチップ上に留め、グローバル帯域を削ります。

**2. 3×3 畳み込みの片側 halo 幅は？**
- [x] 1
- [ ] 2
- [ ] 3

> 解説：半径 `(3-1)/2 = 1` で、左右各一格の余分な要素を読み込みます。

**3. 並列還元の轮数計算量は？**
- [x] O(log N)
- [ ] O(N)
- [ ] O(N log N)

> 解説：各ラウンドデータが半分になるため約 log₂N 轮です。

**4. Hillis–Steele スキャンに二重バッファが必要な理由は？**
- [x] 同じ轮で先に更新された値を他の invocation が古い値として読むのを防ぐため
- [ ] 共有メモリ容量が不足するため
- [ ] atomic 操作を支えるため

> 解説：各轮は前轮の完全なスナップショットを読む必要があります。その場読み書きでは同期性が壊れます。

**5. 粒子シミュレーションで ping-pong バッファを使う理由は？**
- [x] 同一 pass で同じバッファを読み書きして未定義結果になるのを避けるため
- [ ] 粒子数を二倍にするため
- [ ] 粒子データを圧縮するため

> 解説：状態更新は前フレームのスナップショットを読み別バッファへ書き、次フレームに入れ替えます。

**6. 計算と渲染がどちらも GPU 上にあるとき、毎フレーム `mapAsync` で粒子を読む必要はありますか。**
- [x] いいえ、同じコマンドバッファ内の render pass が計算出力を直接使える
- [ ] はい、読まないと計算が効かない
- [ ] 粒子数が 1024 を超える場合だけ必要

> 解説：データは GPU 上に留まり、高価なホスト往復を避けられます。

**7. 複数 workgroup から全域カウンタを安全にインクリメントするには？**
- [x] `atomic<u32>` と `atomicAdd`
- [ ] `workgroupBarrier()`
- [ ] `workgroup_size` を大きくする

> 解説：バリアは workgroup 内のみ。横断的な共有書き込みには atomic 操作が必須です。

**8. `workgroupBarrier()` を置けるのはどこですか。**
- [x] workgroup の全 invocation が通る均一制御フロー
- [ ] 一部の invocation しか入らない `if` 内
- [ ] 実行回数がスレッドごとに異なるループ内

> 解説：バリアは集団同期点で、全員が到達しなければなりません。経路不一致は待機や検証エラーになります。

**9. `atomicAdd(&count, 1u)` の返り値は？**
- [x] 加算前の古い値
- [ ] 加算後の新しい値
- [ ] 成功フラグ

> 解説：古い値が一意な書き込みスロットになりますが、順序は入力と一致する保証はありません。

**10. 順序を保つ stream compaction にはどの手法が適しますか。**
- [x] 排除式前缀和で書き込み位置を決める
- [ ] `atomicAdd` を増やす
- [ ] すべてのバリアを切る

> 解説：排除式前缀和は「前に残った要素数」を与えるため、順序保持の目標添字になります。
:::
