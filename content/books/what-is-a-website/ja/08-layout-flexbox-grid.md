---
title: 'レイアウト：Flexbox と Grid 入門'
order: 8
level: 1
minutes: 20
summary: 'Flexbox で要素を 1 列や 1 段に並べ、Grid で 2 次元の格子レイアウトを組み、position による位置指定と z-index のレイヤーの基本も知ります。'
---

:::note[📌 本章のポイント]
前の章までの Web ページは、すべて「上から下へ」1 つずつ並んでいました。でも実際の Web ページには**横並び**が必要です。メニューの項目を 1 列に並べ、作品カードを 2 欄にし、サイドバーを右に置く。この章では 2 つの現代的なレイアウトの道具を学びます。**Flexbox**（1 次元の並び）と **Grid**（2 次元の格子）、それに少しの `position` による位置指定です。
:::

## 8-1 レイアウトの概念：コンテナーと項目

レイアウトを始める前に、2 つの言葉を用意しましょう。

- **コンテナー（container）**：レイアウトを担当する層の要素。たとえば `<header>`、`<main>`、`<div class="cards">` です。
- **項目（item）**：コンテナーの中の子ども。たとえばメニューの中の各 `<li>`、各作品カードです。

Flexbox も Grid も「コンテナーにレイアウトの方法を宣言する」もので、項目は自動でそれに従って並びます。

```css
.cards {
  display: flex;   /* このコンテナーの中の項目を横に並べる */
}
```

2 つの道具の違い：

| 道具 | 方向 | いつ使うか |
| --- | --- | --- |
| Flexbox | **1 次元**：1 列または 1 行 | メニューバー、ボタンの列、カードの内部（画像＋文字） |
| Grid | **2 次元**：行と列が同時にある | ページ全体の欄、カードの壁、ダッシュボード |

**現代の Web ページのレイアウトはほとんどこの 2 つを使います**。もう `float`、`table`、`position: absolute` で無理に並べることはしません。まず Flexbox を学びましょう。

:::tip[💡 ヒント]
設計図を受け取ったら、まず聞いてみましょう：「この部分は主に 1 列？それともたくさんの列と行がある？」1 列（または少数の列）なら Flexbox、整った多列・多行の格子なら Grid です。正解は 1 つだけではありません。多くは 2 つを組み合わせて使います。たとえば Grid でカードの壁を並べ、カードの内部は Flexbox で画像と文字を並べる、というように。
:::

:::warning[⚠️ よくある間違い]
`display: flex` は**コンテナー**に設定します。項目に設定するのではありません。たとえば `<li>` を横に並べたいときは、`display: flex` を `<li>` ではなく `<ul>` に書きます。

```css
/* 正しい：コンテナーの ul に設定 */
nav ul { display: flex; }
```

:::

:::example[📝 例題 1：コンテナーと項目を見つける]
**問題**：次の HTML を見てください。ミミさんはデスクトップ版で 3 つの `<article>` を横に並べたいと思っています。`display: flex;` はどの要素の CSS に書くべきですか？

```html
<section class="works">
  <article class="card">作品 1</article>
  <article class="card">作品 2</article>
  <article class="card">作品 3</article>
</section>
```

**手順**：

1. 横に並べたいのは 3 つの `<article class="card">` で、これらが「項目」。
2. それらの親要素は `<section class="works">` で、「コンテナー」。
3. `display: flex;` は `.works` に書く。

**解答**：`.works`、つまりコンテナーの CSS に書きます：`.works { display: flex; }`。
:::

:::example[📝 例題 2：Flexbox か Grid か？]
**問題**：次の 3 つの要求には、それぞれ Flexbox と Grid のどちらが向いているでしょうか。(A) サイトのナビゲーションバーで、5 つのリンクを 1 列に並べる (B) 2 欄のページ：左が記事、右がサイドバー (C) 3 欄 × 2 行の作品カードの壁

**手順**：

1. (A) は 1 列 → Flexbox。
2. (B) は左右の欄 → Flexbox（1 列 2 欄）でも Grid（2 欄）でもできる。まず単純な 1 列 2 欄としては Flexbox が最も直接的。
3. (C) ははっきりした 3 欄 × 2 行の格子 → Grid。

**解答**：(A) Flexbox、(B) Flexbox（または Grid の 2 欄）、(C) Grid。
:::

:::quiz[🧠 小テスト 8-1]
**1. コンテナーの中の 3 つの `<li>` を 1 行に並べたいとき、`display: flex;` はどこに書きますか？**
- [x] `<ul>` の CSS に書く
- [ ] 各 `<li>` の CSS に書く
- [ ] `<body>` の `<title>` に書く

> 解説：`display: flex` は「コンテナー」に設定します。コンテナーは `<ul>` で、項目の `<li>` が自動で横に並びます。

**2. Flexbox が最も向いているレイアウトは？**
- [x] 1 次元：1 列または 1 行
- [ ] 3 次元の立体
- [ ] 色だけを扱うもの

> 解説：Flexbox は 1 次元の配置（1 列または 1 行）です。欄と行が同時にある格子は Grid のほうが適しています。

**3. Flexbox を使うとき、「項目」とは何ですか？**
- [x] コンテナーの中の子要素
- [ ] Web ページ全体
- [ ] CSS ファイル

> 解説：コンテナーはレイアウトを担当する層で、その中の子どもが項目です。
:::

## 8-2 Flexbox：項目を 1 列に並べる

Flexbox の基本の手順は、**コンテナーに `display: flex;` と書く**ことです。中の項目は既定で 1 列に並びます。

```css
.nav-list {
  display: flex;
  gap: 24px;                  /* 項目の間のすき間 */
  justify-content: center;    /* 主軸（水平）の配置 */
  align-items: center;        /* 交差軸（垂直）の配置 */
  list-style: none;           /* リストの黒い点を消す */
  padding: 0;
  margin: 0;
}
```

最もよく使う 4 つのプロパティ：

| プロパティ | 働き | よく使う値 |
| --- | --- | --- |
| `gap` | 項目の間のすき間 | `16px`、`1rem` |
| `justify-content` | **水平**方向の配置（主軸） | `flex-start`、`center`、`space-between` |
| `align-items` | **垂直**方向の配置 | `flex-start`、`center`、`stretch` |
| `flex-wrap` | 入りきらないとき改行するか | `nowrap`（既定）、`wrap` |

`justify-content` のいくつかの値は覚えやすいです。

- `flex-start`：左寄せ（始点）。
- `center`：中央。
- `flex-end`：右寄せ（終点）。
- `space-between`：両端にぴったり寄せ、間を均等に空ける（ナビゲーションバーに最適：左にロゴ、右にメニュー）。

ほかにも、よく組み合わせるプロパティが 2 つあります。

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-links {
  display: flex;
  gap: 20px;
}

/* ある 1 つの項目に残りの空間いっぱいに広がらせる */
.grow {
  flex: 1;
}

/* 項目を改行させる。画面が小さいときに使う */
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cards .card {
  flex: 1 1 260px;   /* 幅は少なくとも 260px。空間が足りれば大きくなる */
}
```

`flex-direction: column;` とすると、方向を横並びではなく「縦並び」に変えられます。

:::tip[💡 ヒント]
「水平中央ぞろえ + 垂直中央ぞろえ」は CSS の古典的な難問ですが、Flexbox なら 3 行で解決します。

```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
```

この方法は「ホームページの大見出しを中央に置く」とか「ポップアップを中央に出す」ときによく使います。
:::

:::warning[⚠️ よくある間違い]
`justify-content` と `align-items` をよく取り違えます。**`justify-content` は水平（主軸）**、`align-items` は垂直（交差軸）を担当します。覚え方：既定の flex の方向は左から右なので、その線に沿ったものが「主軸」です。それで中央ぞろえにするのが `justify-content: center;` です。
:::

:::example[📝 例題 1：このナビゲーションバーはどう見える？]
**問題**：次の CSS を `<nav class="nav">`（中に `<h1>` が 1 つと `<ul>` が 1 つ）に適用すると、どう見えるでしょうか。

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

**手順**：

1. `display: flex`：`<h1>` と `<ul>` が横に並んで 1 列になる。
2. `justify-content: space-between`：2 つがそれぞれ左右の両端に寄り、間が空く。
3. `align-items: center`：2 つが垂直方向で中央にそろう。

**解答**：サイトの見出しが左に、メニューが右に来て、2 つが同じ列で垂直に中央ぞろえになります。
:::

:::example[📝 例題 2：カードが入りきらないときは改行]
**問題**：ミミさんは `display: flex;` で 6 枚のカードを並べました。広い画面では 1 列に並んで問題ありませんが、スマートフォンでは窮屈に重なってしまいます。どのプロパティを加えるべきですか？加えたあと、ほかに何を設定する必要がありますか？

**手順**：

1. `flex-wrap: wrap;` を加え、項目が入りきらないとき自動で次の行へ改行させる。
2. さらに `gap: 16px;` を加えてカードの間にすき間を取る。
3. 必要なら、カードに「最小幅」を設定する：`.card { flex: 1 1 260px; }`。

**解答**：コンテナーに `flex-wrap: wrap;` を加えれば（`gap` とカードの最小幅も一緒に）、自動で改行されます。
:::

:::quiz[🧠 小テスト 8-2]
**1. Flexbox の項目を「水平に中央ぞろえ」にしたいとき、どのプロパティを設定しますか？**
- [x] `justify-content: center;`
- [ ] `align-items: center;`
- [ ] `text-align: center;`

> 解説：`justify-content` は主軸（既定では水平）をそろえます。`align-items` は垂直方向です。

**2. 項目の間にすき間を取りたいとき、今いちばんおすすめのプロパティはどれですか？**
- [x] `gap`
- [ ] `border`
- [ ] `font-size`

> 解説：`gap` は項目の間のすき間を直接設定するので、各項目に margin を加える必要はありません。

**3. ナビゲーションバーを「ロゴは左、メニューは右」にしたいとき、`justify-content` はどの値を使いますか？**
- [x] `space-between`
- [ ] `center`
- [ ] `flex-start`

> 解説：`space-between` は最初の項目を左、最後の項目を右に寄せ、間の空間を均等に分けます。
:::

## 8-3 Grid：2 次元の欄と行を組む

**Grid** は「欄と行が同時にある」レイアウトに向いています。まず最も基本的な 2 欄のレイアウトを見てみましょう。

```css
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;  /* 左の欄が 2 つ分、右の欄が 1 つ分 */
  gap: 24px;
}
```

```html
<div class="layout">
  <main>記事の内容</main>
  <aside>サイドバー</aside>
</div>
```

上の `2fr 1fr` の意味は、空間を 3 つ分に分け、左が 2 つ分、右が 1 つ分を取るということです。`fr` は「fraction（割合）」の単位で、Grid が最も便利なところです。

次は 3 欄のカードの壁です。

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);  /* 3 欄、どの欄も同じ幅 */
  gap: 20px;
}
```

`repeat(3, 1fr)` は `1fr 1fr 1fr` と同じです。カードの壁を、画面が狭くなったら自動で 2 欄、1 欄にしたいときは、次の技を使います（第 9 章のレスポンシブと組み合わせます）。

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
```

`repeat(auto-fit, minmax(260px, 1fr))` の意味は「各欄は最低 260px、最大では残りの空間を分け合う。入るだけの欄を詰め込み、入らなければ改行する」です。この技はスマートフォンでもデスクトップでも、別に media query を書く必要がなく、とても実用的です。

ほかのあまり使わない Grid のプロパティは、名前だけ知っておけば十分です。`grid-template-rows`（行の高さ）、`grid-column`／`grid-row`（ある項目がどの欄と行を占めるか指定）。

:::tip[💡 ヒント]
「外枠は Grid、中身は Flex」はよくある組み合わせです。`<main class="layout">` の `display: grid` で「本文＋サイドバー」の 2 欄に分け、それから Flexbox で各ブロックの中のボタンや画像と文字を並べます。
:::

:::warning[⚠️ よくある間違い]
Grid の `gap` は Flexbox の `gap` と同じく、**コンテナー**に書きます。項目に書いてはいけません。また、`grid-template-columns` の値は**欄の数**ではなく「欄の幅」を書きます（`100px` は固定幅、`1fr` は均等割り）。均等に分けたいときは `repeat(3, 1fr)` を使います。
:::

:::example[📝 例題 1：この Grid は全部で何欄？]
**問題**：`grid-template-columns: 200px 1fr 2fr; gap: 20px;` と書いたコンテナーは、全部で何欄ですか？どの欄がいちばん広いですか？

**手順**：

1. 値が 3 つある → 3 欄。
2. 1 つめの欄は 200px で固定。残りの空間から gap を 2 つ分引いたものを、1 + 2 = 3 つ分に分ける。
3. 右の欄は 2fr で 2 つ分を取るので、いちばん広い。

**解答**：3 欄。3 つめの欄（`2fr`）がいちばん広いです。
:::

:::example[📝 例題 2：なぜカードの壁が自動で改行した？]
**問題**：ミミさんは `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));` と書きました。幅 1200px の画面では何欄になるでしょうか？（まず gap は考えません）

**手順**：

1. 各欄は最低 260px。
2. 1200 ÷ 260 ≈ 4.6 → 最大で 4 欄入る。
3. 残りの空間をこの 4 欄で分け合う → 各欄はおよそ 300px。

**解答**：4 欄（1200 ÷ 260 の整数部分）。
:::

:::quiz[🧠 小テスト 8-3]
**1. 「左の欄 2 つ分、右の欄 1 つ分」の 2 欄レイアウトを作るには、`grid-template-columns` をどう書きますか？**
- [x] `2fr 1fr`
- [ ] `2px 1px`
- [ ] `grid: 2, 1`

> 解説：`fr` は割合の単位で、`2fr 1fr` は左が 2 つ分、右が 1 つ分を取ることを表します。

**2. `repeat(3, 1fr)` は何を表しますか？**
- [x] 3 欄で、どの欄も同じ幅
- [ ] 3 行で、どの行も同じ高さ
- [ ] 同じ要素を 3 回繰り返す

> 解説：`repeat(3, 1fr)` は `1fr 1fr 1fr` と同じで、3 つの同じ幅の欄です。

**3. Grid の `gap: 20px;` はどこに書きますか？**
- [x] `display: grid` を設定したコンテナーに書く
- [ ] 各項目に書く
- [ ] `<body>` の `font-size` に書く

> 解説：`gap` はコンテナーの層のプロパティで、コンテナー内の項目の間のすき間を管理します。
:::

## 8-4 position：要素を指定した位置に置く

普通の要素は、これまでのレイアウトに従って自動で流れます。でもときには、ある要素を「列から離して」指定した位置に置きたいことがあります。たとえば画面の右上に固定する「先頭へ戻る」ボタン、カードの隅に貼る「特価」ラベルです。

`position` プロパティにはよく使う値が 5 つあります。

| 値 | 振る舞い |
| --- | --- |
| `static` | 既定の値。通常のレイアウトに従って流れる |
| `relative` | 自分本来の位置を基準に少し調整する（`top`、`left` などを使う） |
| `absolute` | 「最も近い位置指定された祖先」を基準に自由に位置を決める |
| `fixed` | ブラウザーのウィンドウの決まった位置に固定され、画面をスクロールしても動かない |
| `sticky` | ふだんは普通に流れ、ある位置までスクロールすると画面の上に「くっつく」 |

一緒に使うプロパティ：`top`、`right`、`bottom`、`left`（端からどれだけ離れるか）と `z-index`（どちらが上になるか）。

例：**右下に固定された「先頭へ戻る」ボタン**。

```css
.back-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  background-color: #0c6b5d;
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
}
```

例：**カード右上の「特価」ラベル**（`absolute` と `relative` の古典的な組み合わせ）。

```css
.card {
  position: relative;   /* absolute の項目をこのカードを基準にする */
}

.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #f2c14e;
  padding: 4px 8px;
  border-radius: 4px;
}
```

注意してください。`absolute` を使うときは、その親の層に `position: relative` を付けます。そうしないと、ページ全体の隅まで飛んでいってしまいます。

**`z-index`** はどちらが上に重なるかを決めます。数字が大きいほど上になり、「`position` が設定されている（static ではない）」要素にだけ効きます。

:::tip[💡 ヒント]
とてもよくある「中央ぞろえ」の小技です。`position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);` を使うと、要素を親の層のちょうど中央に置けます。今は Flexbox のほうをよく使いますが、ほかの人のコードでこう書いてあったら、中央ぞろえをしているのだと知っておきましょう。
:::

:::warning[⚠️ よくある間違い]
`position: absolute` の要素は**元のレイアウトから離れ**、場所を占めなくなるので、下の要素が上に詰まってきます。「カードの隅の小さなラベル」のようにほかの内容に影響しない装飾にはとても向いています。でも主要な内容なら Flexbox か Grid で並べ、`absolute` で無理に置かないでください。画面をちょっと拡大縮小しただけで崩れてしまいます。
:::

:::example[📝 例題 1：このラベルは何を基準にする？]
**問題**：`.card` に `position: relative;`、その中の `.badge` に `position: absolute; top: 10px; right: 10px;` を設定しました。このラベルはどこに現れるでしょうか。

**手順**：

1. `absolute` は「最も近い位置指定された祖先」を探す。それが `.card`（`relative` を設定したから）。
2. `top: 10px; right: 10px;` は、カードの上端から 10px、右端から 10px という意味。
3. だからラベルはカードの右上に現れる。

**解答**：カードの中で、右上から 10px の位置。
:::

:::example[📝 例題 2：正しい position の値を選ぶ]
**問題**：次の状況には `position` のどの値を使うべきですか。(A) ページ右下の「サポート」ボタンで、スクロールしてもずっと見えている (B) 表の見出しの行で、そこまでスクロールすると画面の上にくっつく (C) カードの隅の特価ラベル

**手順**：

1. (A) ウィンドウに固定され、スクロールで動かない → `fixed`。
2. (B) 上までスクロールするとくっつく → `sticky`。
3. (C) カードの隅に置き、カードを基準にする → `absolute`（親の層に `relative` を組み合わせる）。

**解答**：(A) `fixed`、(B) `sticky`、(C) `absolute`。
:::

:::quiz[🧠 小テスト 8-4]
**1. 「先頭へ戻る」ボタンを画面の右下に固定し、スクロールで動かないようにしたいとき、どの値を使いますか？**
- [x] `position: fixed;`
- [ ] `position: static;`
- [ ] `position: relative;`

> 解説：`fixed` はブラウザーのウィンドウに固定する指定方法です。`static` は既定で、スクロールに従って動きます。

**2. `position: absolute;` を使うとき、その親の層によく付ける設定はどれですか。位置を親の層を基準にするためです。**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `font-weight: bold;`

> 解説：`absolute` は「最も近い位置指定された祖先」を基準にします。親の層に `relative` を付けると、それが基準になります。

**3. `z-index` の数字は何を表しますか？**
- [x] 数字が大きいほど、層が上になる
- [ ] 数字が大きいほど、文字が大きくなる
- [ ] 数字が小さいほど、優先して表示される

> 解説：`z-index` は重なったときの上下の順序を制御し、数字が大きいものが上になります。
:::

:::try[🧪 やってみよう]
第 5 章のホームページの `<nav>` を Flexbox のメニューに変えましょう：`.nav ul { display: flex; gap: 20px; list-style: none; padding: 0; }`。次に `<main>` を 2 欄にします：`display: grid; grid-template-columns: 2fr 1fr; gap: 24px;`。そして `<main>` の中に `<aside>` をもう 1 つ加えてサイドバーにします。ブラウザーのウィンドウの大きさを変えて、欄がどう変わるか見てみましょう。
:::

:::challenge[🔥 チャレンジ]
3 欄の「作品カードの壁」を作りましょう。HTML では 1 つの `<div class="cards">` で 6 つの `<article class="card">` を包み、各カードに `<h3>` の見出しと `<p>` を 1 つずつ置きます。CSS は `display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;` を使います。さらにそのうち 1 枚のカードに `position: relative;` を付け、中に `<span class="badge">NEW</span>`（`position: absolute; top: 8px; right: 8px;`）を置きます。ブラウザーのウィンドウを広げたり狭めたりして、欄の数がどう変わるか観察しましょう。
:::

:::key[🔑 用語カード]
**コンテナー／項目**：レイアウトを担当する層の要素と、コンテナーの中の子要素。**Flexbox**：1 次元のレイアウト。`display: flex`。**`gap`**：項目の間のすき間。**`justify-content`**：主軸（水平）の配置。**`align-items`**：交差軸（垂直）の配置。**`flex-wrap`**：入りきらないとき改行します。**`flex: 1`**：項目に残りの空間いっぱいに広がらせます。**Grid**：2 次元のレイアウト。`display: grid`。**`grid-template-columns`**：欄を定義します。**`fr`**：割合の単位。**`repeat(auto-fit, minmax(260px, 1fr))`**：欄の数を自動で決めるカードの壁の書き方。**`position`**：位置指定の方法。**`relative`**：自分本来の位置を基準に調整します。**`absolute`**：最も近い位置指定された祖先を基準にします。**`fixed`**：ウィンドウに固定します。**`sticky`**：ある位置までスクロールするとくっつきます。**`z-index`**：上下の層。
:::

:::exam[🏆 大テスト：第 8 章]
**1. 3 つの `<li>` を横に並べたいとき、`display: flex;` はどの要素の CSS に書きますか？**
- [x] `<ul>`
- [ ] `<li>`
- [ ] `<a>`

> 解説：Flexbox の `display: flex` はコンテナー（`<ul>`）に設定し、中の項目が横に並びます。

**2. Flexbox の `justify-content` は主にどの方向の配置を担当しますか？**
- [x] 主軸（既定では水平）
- [ ] 垂直
- [ ] フォントの大きさ

> 解説：`justify-content` は主軸をそろえます。既定の flex の方向は左から右で、垂直方向には `align-items` を使います。

**3. 項目の間に一定のすき間を取りたいとき、最も直接的なプロパティはどれですか？**
- [x] `gap`
- [ ] `border`
- [ ] `text-decoration`

> 解説：`gap` は項目の間のすき間を設定し、Flexbox でも Grid でも使えます。

**4. `grid-template-columns: 1fr 2fr;` は何欄を表しますか？**
- [x] 2 欄で、幅の割合は 1：2
- [ ] 2 行
- [ ] 3 欄

> 解説：値が 2 つ = 2 欄。`1fr` と `2fr` は幅の割合が 1 対 2 であることを表します。

**5. `repeat(3, 1fr)` は次のどれと同じですか？**
- [x] `1fr 1fr 1fr`
- [ ] `3fr`
- [ ] `1fr 3fr`

> 解説：`repeat(3, 1fr)` は `1fr` を 3 回繰り返すことで、3 つの同じ幅の欄と同じです。

**6. 要素をブラウザーのウィンドウに固定し、ページをスクロールしても動かないようにしたいとき、どの `position` の値を使いますか？**
- [x] `fixed`
- [ ] `static`
- [ ] `relative`

> 解説：`fixed` はブラウザーのウィンドウを基準にし、ページのスクロールでウィンドウから離れません。

**7. `position: absolute;` を使うとき、親の要素はふつう何に設定しますか？**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `position: fixed;`

> 解説：`absolute` は最も近い位置指定された祖先を基準に探します。親の要素を `relative` にするのが最もよくあるやり方です。

**8. カードの壁を「画面が狭くなったら自動で少ない欄」にしたいとき、次のうち最も便利な書き方はどれですか？**
- [x] `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`
- [ ] `grid-template-columns: 260px;`
- [ ] `display: block;`

> 解説：`auto-fit` と `minmax` は使える幅に応じて欄の数を自動で決めます。別に media query を書く必要はありません。

**9. `z-index` の用途は何ですか？**
- [x] 重なった要素の上下の層を決める
- [ ] フォントの太さを設定する
- [ ] 要素の幅を変える

> 解説：`z-index` は数字が大きいほど上になり、ドロップダウンメニュー、ポップアップ、ラベルによく使います。

**10. 次のうち Flexbox が最も向いているレイアウトはどれですか？**
- [x] ナビゲーションバー：1 列に並んだリンク
- [ ] 3 欄 4 行の写真の壁
- [ ] ページ全体の大きな格子

> 解説：Flexbox は 1 次元の配置で、ナビゲーションバーのような「1 列に並べる」レイアウトに最も向いています。多欄・多行の格子は Grid です。
:::
