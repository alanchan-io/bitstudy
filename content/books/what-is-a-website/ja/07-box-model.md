---
title: 'ボックスモデル：余白、内側の余白、枠線'
order: 7
level: 1
minutes: 18
summary: 'どの要素も 1 つのボックスであることを理解します。内容・パディング・枠線・マージンの構成を学び、padding、margin、border、box-sizing の設定、display による表示方法、背景の装飾を知ります。'
---

:::note[📌 本章のポイント]
CSS の目には、Web ページ上のどの要素も 1 つの**長方形のボックス**に映ります。このボックスには内容があり、パディングがあり、枠線があり、マージンがあります。ボックスモデルを理解すれば、要素の距離、大きさ、位置を正確に制御できます。この章は CSS で最も大切なレッスンです。手を動かしながらゆっくり進めましょう。
:::

## 7-1 どの要素も 1 つのボックス

CSS はどの要素も長方形のボックスとして描き、内側から外側へ 4 つの層に分けます。

```text
┌─────────────── margin 外側の余白 ────────────────┐
│  ┌──────────── border 枠線 ────────────┐   │
│  │  ┌──────── padding 内側の余白 ────────┐   │   │
│  │  │      content 内容            │   │   │
│  │  │        （文字／画像）          │   │   │
│  │  └─────────────────────────────┘   │   │
│  └────────────────────────────────────┘   │
└────────────────────────────────────────────┘
```

| 層 | 英語 | 何か | どこで使うか |
| --- | --- | --- | --- |
| 内容 | content | 文字、画像、または子要素そのもの | 要素の内容と `width`／`height` で決まります |
| 内側の余白 | padding | 内容と枠線の間の**内側の空間** | 内容が枠線に貼り付かないようにします |
| 枠線 | border | ボックスの周りの線 | カードやボタンを囲みます |
| 外側の余白 | margin | ボックスと**ほかのボックス**の間の距離 | 段落の間のすき間 |

ひとことで覚えましょう。**padding は「ボックスの中の余白」、margin は「ボックスの外の余白」**です。padding は枠線を外側へ押し出します（ボックスが大きくなります）。margin はボックスそのものの大きさを変えず、ほかの要素から押し離すだけです。

```css
.card {
  padding: 20px;     /* 内容と枠線の間に 20px の余白 */
  border: 2px solid #0c6b5d;
  margin: 16px;      /* 外のほかの要素との距離 */
}
```

ブラウザーの開発者ツール（`F12` → Elements）で、マウスをどの要素の上に乗せても、色付きの箱の図が見えます。青が内容、緑が padding、黄橙色が border、橙色が margin です。この図がボックスモデルです。

:::tip[💡 ヒント]
CSS を書くときは、まず `* { box-sizing: border-box; }` をスタイルシートのいちばん前に置きましょう（`*` は「すべての要素」のセレクターです）。そうすれば、あとで `width` を設定したときに padding と border も含むので、大きさの計算がずっと楽になります。次の節でその理由を説明します。
:::

:::warning[⚠️ よくある間違い]
**margin と padding の向きをよく取り違えます**。「ボタンの中の文字」をボタンの端に貼り付けないようにしたい → `padding`。「2 つのボタンの間」に距離を付けたい → `margin`。思い出せないときは、padding は内側、margin は外側、と覚えましょう。
:::

:::example[📝 例題 1：このボックスはどれだけの幅？]
**問題**：ある `<div>` に `width: 200px; padding: 10px; border: 2px solid black; margin: 20px;` を設定しました。このボックスが画面で「実際に占める幅」はいくつですか？外側の余白が占める合計はいくつですか？

**手順**：

1. 既定の `content-box` モードでは、`width` は内容の幅だけを数える：200px。
2. 左右の padding（10 × 2 = 20px）と左右の border（2 × 2 = 4px）を足す → 200 + 20 + 4 = 224px。
3. margin はボックス自体には含まれないが、左右各 20px が隣との距離を増やし、全体の占める幅は 224 + 40 = 264px。

**解答**：ボックス自体の幅は 224px。左右の外側の余白を含めると 264px の幅を占めます。
:::

:::example[📝 例題 2：padding それとも margin？]
**問題**：ミミさんは 2 つのことをしたいと思っています。(A) カードの中の文字を枠線から 16px 離す。(B) 2 枚のカードの間に 24px の距離を取る。それぞれどのプロパティを使うべきですか？

**手順**：

1. (A) は「カードの内部の空間」 → `padding: 16px;` を使う。
2. (B) は「カードとカードの間」 → `margin: 24px;`（または `margin-bottom`）を使う。
3. 2 つの言葉を取り違えないこと。padding は内側、margin は外側。

**解答**：(A) `padding: 16px;`、(B) `margin: 24px;`。
:::

:::quiz[🧠 小テスト 7-1]
**1. ボックスモデルの中で、内容と枠線の間の空間を何と呼びますか？**
- [x] padding（内側の余白）
- [ ] margin（外側の余白）
- [ ] border（枠線）

> 解説：padding は内容と枠線の間の内側の空間、margin はボックスの外の距離です。

**2. 「2 つの段落の間の距離」はどのプロパティで調整しますか？**
- [x] `margin`
- [ ] `padding`
- [ ] `color`

> 解説：要素と要素の間の距離は外側の余白 `margin` です。`padding` は要素の内部の空間です。

**3. ボックスモデルを内側から外側へ並べた正しい順序はどれですか？**
- [x] content → padding → border → margin
- [ ] margin → border → padding → content
- [ ] content → border → padding → margin

> 解説：最も内側が内容（content）、外へ向かって内側の余白、枠線、外側の余白の順です。
:::

## 7-2 padding、margin、border、box-sizing

**padding と margin の省略形**（4 辺が同じとき）：

```css
.box {
  padding: 16px;      /* 4 辺とも 16px */
  margin: 0;          /* 4 辺とも 0。ブラウザーの既定値を戻すのによく使う */
}
```

4 辺が違うときは、2 つの書き方があります。

```css
.box {
  padding: 10px 20px;        /* 上下 10px、左右 20px */
  padding: 10px 20px 30px 40px;  /* 上、右、下、左（時計回り） */
  margin-top: 8px;           /* 上の辺だけ調整 */
  margin-bottom: 16px;
}
```

4 つの値の順序は**上 → 右 → 下 → 左**です（「時計回り」：上、右、下、左と考えるとよいです）。2 つだけ書けば「上下、左右」です。片側だけ設定することもできます。`padding-left`、`margin-top` などです。

**border** の省略形は 3 つのことを一度に書きます。

```css
.box {
  border: 2px solid #0c6b5d;   /* 太さ、種類、色 */
  border-radius: 12px;         /* 角の丸み */
  border-bottom: 3px solid #f2c14e;  /* 下の線だけ */
}
```

枠線の種類は `solid`（実線）、`dashed`（破線）、`dotted`（点線）をよく使います。

**box-sizing**：このプロパティは、`width` が「内容」を数えるのか、「padding と border を含んだ全体の幅」を数えるのかを決めます。

| 値 | `width: 200px` が表すもの |
| --- | --- |
| `content-box`（既定） | 内容だけが 200px。padding と border がさらに足される → 実際は大きくなる |
| `border-box` | 内容＋padding＋border の合計が 200px |

実務では、ほぼ必ずスタイルシートのいちばん前にこれを加えます。

```css
* {
  box-sizing: border-box;
}
```

これを加えれば、`width: 200px` と言えば 200px で、padding に勝手に広げられることはありません。この技は必ず覚えましょう。

**文字の配置**にも `margin` を使えます。`div { width: 400px; margin: 0 auto; }` は、固定幅の区画を水平に中央ぞろえにします（`auto` が左右に残りの空間を均等に分けます）。

:::tip[💡 ヒント]
`margin: 0 auto;` は「水平中央ぞろえ」の定番の書き方です。要素に固定の `width`（または `max-width`）を与え、左右の margin を `auto` にすると中央に来ます。`max-width: 800px;` と組み合わせれば、スマートフォンでも画面からはみ出しません。
:::

:::warning[⚠️ よくある間違い]
上下に隣接する 2 つの区画の両方に `margin` を設定すると、ブラウザーはそれらの **margin を結合**（collapse）させます。足し算ではなく、大きいほうを取ります。たとえば上の区画が `margin-bottom: 20px`、下の区画が `margin-top: 30px` なら、間の距離は 50px ではなく 30px です。これはバグではなく、CSS のルールです。両方を効かせたいときは、padding を使うかレイアウトの方法を変えます。
:::

:::example[📝 例題 1：4 辺の padding はどう書く？]
**問題**：ある区画を「上 8px、右 16px、下 24px、左 16px」にしたいとき、4 つの値の省略形で書きなさい。

**手順**：

1. 4 つの値の順序は「上、右、下、左」。
2. 上 8、右 16、下 24、左 16。
3. `padding: 8px 16px 24px 16px;` と書く。

**解答**：`padding: 8px 16px 24px 16px;`（2 つの値や 3 つの値の省略形も使えます：`padding: 8px 16px 24px;`。左右が同じなら 3 つの値に省けます）。
:::

:::example[📝 例題 2：border-box を加えるとどれだけの幅？]
**問題**：`* { box-sizing: border-box; }` を加えたあと、`width: 200px; padding: 10px; border: 2px solid black;` の区画が実際に占める幅はいくつですか？

**手順**：

1. `border-box` は `width` に content、padding、border を含めます。
2. だから全体の幅は設定した 200px のまま。
3. そのうち内容が実際に使える幅は 200 − 20（padding）− 4（border）= 176px。

**解答**：全体の幅は 200px、内容の領域の幅は 176px。
:::

:::quiz[🧠 小テスト 7-2]
**1. `padding: 10px 20px;` はどういう意味ですか？**
- [x] 上下 10px、左右 20px
- [ ] 上 10px、下 20px
- [ ] 4 辺とも 30px

> 解説：2 つの値の省略形は、1 つめが上下、2 つめが左右です。

**2. `border: 2px solid #0c6b5d;` の `solid` は何ですか？**
- [x] 枠線の種類（実線）
- [ ] 色
- [ ] 太さ

> 解説：順に、太さ `2px`、種類 `solid`（実線）、色 `#0c6b5d` です。

**3. `box-sizing: border-box;` を加えたあと、`width: 200px` の区画の実際の幅はいくつですか？**
- [x] 200px（padding と border を含む）
- [ ] 200px に padding と border をそれぞれ足したもの
- [ ] 100px

> 解説：`border-box` は `width` に padding と border を含めるので、全体は 200px で固定です。
:::

## 7-3 display：要素はどう並ぶか

すべての要素には `display` の値があり、画面上で「どう場所を占めるか」を決めます。

| `display` | 振る舞い | 例 |
| --- | --- | --- |
| `block` | 1 行を独占し、幅と高さを設定できる | `<h1>`、`<p>`、`<div>`、`<section>` |
| `inline` | 文字と一緒に同じ行に並び、幅と高さを設定できない | `<a>`、`<span>`、`<strong>`、`<em>` |
| `inline-block` | 文字と同じ行に並ぶが、幅と高さを設定できる | ボタン、ラベル |
| `none` | まったく表示されず、場所も占めない | 一時的に隠したい要素 |

ブロック（block）要素とインライン（inline）要素の違い：

```html
<p>これは 1 つの段落です。</p>
<p>これは 2 つめの段落です。</p>
```

2 つの `<p>` は**それぞれ 1 行を占めます**。`<p>` は block だからです。もし 2 つの `<span>` にすれば、**同じ行に並びます**。`<span>` は inline だからです。

`<span>` は「意味を持たないインラインの入れ物」です。それ自体は改行せず、CSS で文字の一部を包んで色を付けるのに便利です。たとえば次のように。

```html
<p>価格は<span class="price">300 円</span>で、今日は特価です。</p>
```

```css
.price {
  color: #c0392b;
  font-weight: bold;
}
```

要素の表示の仕方を変えたいときは、CSS で `display` を直接変えられます。

```css
nav li {
  display: inline-block;   /* リスト項目を並べれば、横並びのメニューにできる */
  margin-right: 12px;
}

.hidden {
  display: none;           /* 表示したくないときは none */
}
```

:::tip[💡 ヒント]
`display: inline` の要素には `width`、`height` を設定**できません**。上下方向の `margin` も効かないことがあります。設定したのに反応がないときは、まず `display` を `inline-block` か `block` に変えてみましょう。
:::

:::warning[⚠️ よくある間違い]
`display: none` で隠した要素は、スクリーンリーダー**も読みません**（アクセシビリティにも影響します）。「見た目だけ隠して、支援ツールには知らせたい」ときは、あとでより進んだ書き方を学びます。この章ではまず、完全に消したいなら `display: none`、ほかの要素と横に並べたいなら `display: inline-block`、と覚えておきましょう。
:::

:::example[📝 例題 1：なぜ 3 つの div がそれぞれ 1 行を占める？]
**問題**：ミミさんは 3 つの `<div>1</div><div>2</div><div>3</div>` を書きました。どれも 1 行ずつを占めています。3 つを横に並べたいとき、どう直せばよいでしょうか。

**手順**：

1. `<div>` は既定で `display: block` なので、1 行を独占する。
2. CSS で横に並べたいなら、まず `div { display: inline-block; }` にする。
3. または、あとで Flexbox の `display: flex;` を外側のコンテナーに付ける（次の章で学びます。最もよく使う現代的な方法です）。

**解答**：`div` の `display` を `inline-block` にするか、それを包む外側のコンテナーに `display: flex;` を加えます。
:::

:::example[📝 例題 2：span と div は何が違う？]
**問題**：「この文の中の『無料』を赤くしてください。」カネさんは `<div class="red">無料</div>` でこの 2 文字を包んだところ、文全体が 2 行に切れてしまいました。なぜですか。どのタグを使うべきですか。

**手順**：

1. `<div>` はブロック（block）要素で 1 行を独占するので、文を切ってしまう。
2. 文の中の少しの文字だけに印を付けたいなら、インライン（inline）の入れ物 `<span>` を使う。
3. `<span class="red">無料</span>` に書き換える。

**解答**：`<div>` は block 要素で改行するからです。`<span>`（inline）に変えれば改行されません。
:::

:::quiz[🧠 小テスト 7-3]
**1. 既定で `display` が `block`（1 行を独占）の要素はどれですか？**
- [x] `<p>`
- [ ] `<a>`
- [ ] `<span>`

> 解説：`<p>`、`<div>`、`<h1>` などは block 要素です。`<a>`、`<span>`、`<strong>` は inline です。

**2. リスト項目を横に並べて 1 列にしたいとき、CSS で何ができますか？**
- [x] `li` を `display: inline-block;` にする
- [ ] `li` を `display: none;` にする
- [ ] `ul` の色を変える

> 解説：`inline-block` は項目を同じ行に並べます。`display: none` は完全に消してしまいます。

**3. 次のうち「意味を持たないインラインの入れ物」はどれですか？**
- [x] `<span>`
- [ ] `<div>`
- [ ] `<section>`

> 解説：`<span>` は意味を持たないインラインの入れ物です。`<div>` はブロックの入れ物、`<section>` には意味があります。
:::

## 7-4 背景、角の丸み、影

ボックスの見た目はもっと美しくできます。

**背景**：

```css
.box {
  background-color: #16212a;                    /* 背景の色 */
  background-image: url("images/pattern.png"); /* 背景の画像 */
  background-size: cover;                       /* 画像でボックス全体を覆う */
  background-repeat: no-repeat;                 /* 繰り返し並べない */
  background-position: center;                 /* 中央に置く */
}
```

**角の丸み**：`border-radius` を 8px にすると少し丸い感じになります。`50%` にすると正方形を円にできます。

```css
.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;     /* 正円のアイコン写真 */
  border: 3px solid #fff;
}
```

**影**：

- `box-shadow`: 長方形のボックスの影。
- `text-shadow`: 文字の影。

```css
.card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

h1 {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}
```

`0 2px 8px rgba(0, 0, 0, 0.15)` の順序は、水平のずれ 0、垂直のずれ 2px、ぼかし 8px、色は 15% の透明度の黒です。`rgba()` の `a` は透明度（alpha）で、1 が不透明、0 が完全な透明です。

**透明度**には `opacity` プロパティも使えます。

```css
.muted {
  opacity: 0.6;   /* 要素全体（文字と背景を含む）が 60% の不透明度になる */
}
```

区別に注意しましょう。`opacity` は要素全体が薄くなり、下の背景も含みます。`rgba()` は書いたその色だけに影響します。

:::tip[💡 ヒント]
写真を使ったアイコンを作るときは、`border-radius: 50%;` と `object-fit: cover;` を組み合わせると、正方形でない写真も変形せずに丸い枠いっぱいに入ります。`object-fit: cover` は「切り抜いて埋め、変形させない」という意味です。
:::

:::warning[⚠️ よくある間違い]
`box-shadow` の数字は 2 つだけではいけません。`box-shadow: 0 2px;` は誤りです（ずれだけで、ぼかしと色がなくても書けますが、色は既定で黒になり、見た目が変です）。よく使う 4 つの値の書き方は「水平、垂直、ぼかし、色」です。また、前のどこかに `inset` を加えると内側の影になります。
:::

:::example[📝 例題 1：丸いアイコン写真を作る]
**問題**：ミミさんは `images/avatar.jpg` を 120×120 の正円で表示したいと思っています。HTML と CSS を書きなさい。

**手順**：

1. HTML は `<img class="avatar" src="images/avatar.jpg" alt="アイコン写真">`。
2. CSS で `width: 120px; height: 120px;` を設定。
3. `border-radius: 50%;` を加えて円にし、`object-fit: cover;` で写真の変形を防ぐ。

**解答**：CSS：`.avatar { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; }`
:::

:::example[📝 例題 2：この影はどう書く？]
**問題**：`.card` に「少し下がって、淡くぼやけた」影を付ける CSS を 1 行書きなさい。

**手順**：

1. 影の順序：水平のずれ、垂直のずれ、ぼかしの半径、色。
2. 下へ 2px のずれ → `0 2px`。
3. ぼかし 8px、淡い黒 → `8px rgba(0, 0, 0, 0.15)`。
4. 合わせて：`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);`。

**解答**：`.card { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); }`
:::

:::quiz[🧠 小テスト 7-4]
**1. 正方形の画像を正円にしたいとき、`border-radius` はいくつにしますか？**
- [x] `50%`
- [ ] `10px`
- [ ] `solid`

> 解説：`border-radius: 50%` は正方形を正円にします。`10px` は小さな角の丸みにすぎません。

**2. 「ボックスの影」を付けるプロパティはどれですか？**
- [x] `box-shadow`
- [ ] `text-shadow`
- [ ] `background-color`

> 解説：`box-shadow` はボックスの影、`text-shadow` は文字の影です。

**3. `rgba(0, 0, 0, 0.15)` の最後の `0.15` は何を表しますか？**
- [x] 透明度（alpha）。大きいほど不透明
- [ ] 影の幅
- [ ] フォントの大きさ

> 解説：`rgba` の a は alpha の透明度で、0 が完全な透明、1 が不透明、`0.15` はとても淡い黒です。
:::

:::try[🧪 やってみよう]
`style.css` のいちばん前に `* { box-sizing: border-box; }` を加え、`<section>` に `class="card"` を付けます。そして `padding: 24px; border: 2px solid #0c6b5d; border-radius: 12px; margin-bottom: 24px; background-color: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);` を試してみましょう。保存して整えて、カードが「浮き上がって」見えるか確かめましょう。
:::

:::challenge[🔥 チャレンジ]
「ボタン」を作りましょう。HTML に `<a class="btn" href="#">押してください</a>` を置き、CSS で `.btn` に `display: inline-block; padding: 12px 24px; background-color: #0c6b5d; color: white; border-radius: 8px; text-decoration: none;` を設定します。さらに `:hover` でマウスを乗せると色が変わる効果を作ります：`.btn:hover { background-color: #094f45; }`。最後に `padding` と `border-radius` の数字を変えて、ボタンの変化を観察しましょう。
:::

:::key[🔑 用語カード]
**ボックスモデル**：どの要素も、内容・内側の余白・枠線・外側の余白からなる長方形のボックスです。**content**：内容の領域。**padding**：内側の余白。内容と枠線の間の空間。**border**：枠線。**margin**：外側の余白。ボックスとほかの要素の距離。**`border-radius`**：角の丸み。**`box-sizing: border-box`**：`width` に padding と border を含めます。**`display`**：要素がどう場所を占めるか。**`block`**：1 行を独占するブロック要素。**`inline`**：文字と一緒に並ぶインライン要素。**`inline-block`**：横に並べつつ、幅と高さを設定できます。**`display: none`**：完全に隠します。**`<span>`**：意味を持たないインラインの入れ物。**`background-color`**：背景の色。**`box-shadow`／`text-shadow`**：ボックスの影／文字の影。**`rgba()`**：透明度付きの色。**`opacity`**：要素全体の透明度。
:::

:::exam[🏆 大テスト：第 7 章]
**1. ボックスモデルの中で、最も外側の空間を何と呼びますか？**
- [x] margin（外側の余白）
- [ ] padding（内側の余白）
- [ ] border（枠線）

> 解説：内側から外側へ content → padding → border → margin の順で、最も外側が margin です。

**2. `padding: 10px 20px 30px 40px;` の「上」はいくつですか？**
- [x] 10px
- [ ] 20px
- [ ] 40px

> 解説：4 つの値の順序は上、右、下、左です。1 つめの値が上の 10px です。

**3. `border: 2px solid #0c6b5d;` の中で、「太さ」はどの部分ですか？**
- [x] `2px`
- [ ] `solid`
- [ ] `#0c6b5d`

> 解説：順序は太さ、種類、色です。`2px` が太さ、`solid` が種類、`#0c6b5d` が色です。

**4. `box-sizing: border-box;` を加える主な利点は何ですか？**
- [x] `width` が padding と border を含み、大きさの計算が簡単になる
- [ ] 要素を隠せなくなる
- [ ] フォントが自動で大きくなる

> 解説：`border-box` は設定した幅と高さに padding と border を含めるので、自分で足し引きしなくてよくなります。

**5. 次のうち既定で `display: block` の要素はどれですか？**
- [x] `<div>`
- [ ] `<a>`
- [ ] `<span>`

> 解説：`<div>`、`<p>`、`<h1>` は block です。`<a>`、`<span>`、`<strong>` は inline です。

**6. 3 つの `<li>` を横に並べて横並びメニューにしたいとき、どうしますか？**
- [x] `li { display: inline-block; }`
- [ ] `li { display: none; }`
- [ ] `li { color: red; }`

> 解説：`inline-block` は要素を横に並べつつ、幅と高さも設定できます。`display: none` は非表示です。

**7. 画像を正円にする書き方はどれですか？**
- [x] `border-radius: 50%;`
- [ ] `border: 50px solid;`
- [ ] `margin: 50%;`

> 解説：`border-radius: 50%` は正方形の 4 つの角を円弧に削り、正円にします。

**8. `margin: 0 auto;` を固定の `width` と組み合わせるとどうなりますか？**
- [x] 要素が水平に中央ぞろえになる
- [ ] 要素が下へ移動する
- [ ] 要素が円になる

> 解説：左右の margin を auto にすると残りの空間を均等に分け、固定幅の要素を水平に中央ぞろえにします。

**9. 「要素全体」（背景を含む）を半透明にできるプロパティはどれですか？**
- [x] `opacity: 0.6;`
- [ ] `color: 0.6;`
- [ ] `font-size: 0.6;`

> 解説：`opacity` は要素全体の透明度を制御します。`color` は文字の色しか変えられません。

**10. 上下の 2 つの区画に margin（下が 20px、上が 30px）を設定しました。それらの間の距離はいくつになりますか？**
- [x] 30px（大きいほうを取る）
- [ ] 50px（足し算）
- [ ] 20px（小さいほうを取る）

> 解説：隣接する区画の垂直方向の margin は結合（collapse）し、足し算ではなく大きいほうの 30px になります。
:::
