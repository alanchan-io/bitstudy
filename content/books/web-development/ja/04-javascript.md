---
title: 'JavaScript：ページを動かす'
order: 4
level: 2
minutes: 23
summary: '変数・型・関数でプログラム思考を築き、DOM 操作とイベントでページを利用者へ反応させ、Promise・async／await・fetch で非同期データを扱い、最後にモジュール分割とエラー処理で堅牢なコードを書く。'
---

:::note[📌 この章のポイント]
前二章で書いたページは、明快な HTML の骨格と見やすい CSS の外観を備えましたが、押してもまだ何も起きません。美しい静かなポスターにすぎません。JavaScript はページを「生きさせる」言語です。利用者の入力を読み、画面を即時に更新し、バックエンドへデータを取りに行き、何かが失敗したときに適切に対応します。この章は最も基礎的な変数と関数から始め、DOM イベント、非同期リクエスト、モジュール化まで進み、続くバックエンドと API の章に必要なプログラミングの土台を据えます。
:::

## 4-1 変数、型、関数

JavaScript はブラウザ内で実行され、ページに振る舞いを与えます。通常 HTML の `</body>` の直前に `<script src="app.js" defer></script>` で外部ファイルを読み込みます。`defer` は HTML の解析が終わってから実行するため、要素がまだ存在しないうちに操作してしまうのを防ぎます。

**変数**はデータに名前を付けるもので、現代では `const` と `let` で宣言し、初期の `var` は避けるべきです。

| 宣言方法 | 再代入できるか | スコープ | 使い分け |
| --- | --- | --- | --- |
| `const` | 不可 | ブロック `{}` | 既定の第一選択。意味が明確 |
| `let` | 可 | ブロック `{}` | 再代入が必要なときだけ |
| `var` | 可 | 関数レベル | 旧構文。巻き上げや重複宣言の問題があり非推奨 |

**型**はそのデータにどんな操作ができるかを決めます。

| 型 | 例 | 説明 |
| --- | --- | --- |
| 文字列（String） | `'こんにちは'` | テキスト。単引用符・二重引用符・テンプレート文字列が使える |
| 数値（Number） | `42`、`3.14` | 整数と浮動小数点数を一つの型で扱う |
| 真偽値（Boolean） | `true`、`false` | 真偽。条件分岐でよく使う |
| `null`／`undefined` | `null`、`undefined` | 前者は明示的に「値なし」、後者はまだ代入されていない状態 |
| オブジェクト（Object） | `{ name: '志さん' }` | キーと値の組の集合 |
| 配列（Array） | `[1, 2, 3]` | 順序のあるデータの並び |

比較には**厳密等価** `===` を使ってください。値と型の両方を調べます。緩い等価 `==` はこっそり型変換を行い、たとえば `0 == false` は `true` ですが `0 === false` は `false` です。**関数**は再利用できる処理をまとめ、引数を受け取って結果を返します。例：`function calcTotal(price, count) { return price * count; }`。アロー関数 `(n) => n * 2` で簡潔に書くこともできます。テンプレート文字列はバッククォートで囲み `${...}` で変数を埋め込むため、文字列連結より読みやすくなります。

:::tip[💡 ヒント]
変数はまず `const` で宣言し、再代入が確実に必要になったときだけ `let` へ変えてください。値を誤って書き換える機会が減り、コードを読む人にも「この値は変わるか」が一目で伝わります。比較は常に `===` を使い、型の確認には `typeof` や `Array.isArray()` を利用します。
:::

:::warning[⚠️ よくある間違い]
文字列と数値をそのまま足すことです。`'合計：' + 3 + 2` は `'合計：32'` になります。文字列に出会った時点で後続の数値も文字として連結されるためです。まず数値計算を済ませてから文字列化する、例 `` `合計：${3 + 2}` `` と書きます。もう一つの頻出ミスは `if` の条件に `=`（代入）を書くことで、等価判定には `===` を使います。
:::

:::example[📝 例題 1：割引計算の結果を判断する]
**問題**：カート金額を計算するプログラムを書きます。商品単価 `250` 円、数量 `4` 個、合計が `1000` 円以上なら二割引。変数宣言・条件分岐・最終金額を書いてください。

**手順**：

1. 変わらない単価と数量は `const` で宣言し、まず元の小計 `subtotal` を計算します。
2. `if` で割引基準に達しているか判定し、達していれば `0.8` を掛けます。
3. 最終金額は再代入されるため `let` で宣言して出力します。

```javascript
const unitPrice = 250;
const count = 4;
let total = unitPrice * count;
if (total >= 1000) total *= 0.8;
console.log(total); // 800
```

**解答**：元の金額は `1000` 円で割引条件を満たし、二割引後の `800` 円になります。`total` は再代入するので `let`、単価と数量は不変なので `const` です。
:::

:::example[📝 例題 2：繰り返す処理を関数へ切り出す]
**問題**：三件の注文すべてに送料を計算します。規則は「`500` 円以上で送料無料、それ以外は `60` 円」。関数を設計し、三つの金額への適用例を示してください。

**手順**：

1. 変わる入力（注文金額）を関数の引数にします。
2. 「一定額以上で無料」の規則を関数本体に書き、送料を返します。
3. 三つの金額に対してそれぞれ呼び出し、同じ `if` を貼り直すのを避けます。

```javascript
function getShippingFee(amount) {
  return amount >= 500 ? 0 : 60;
}
for (const amount of [320, 580, 120]) {
  console.log(`${amount} 円 → 送料 ${getShippingFee(amount)} 円`);
}
```

**解答**：関数へ切り出すことで規則の管理箇所が一つになります。後で「`600` 円以上で無料」へ変えても関数を直すだけで三件すべてに反映されます。これが関数の再利用価値です。
:::

:::quiz[🧠 小テスト 4-1]
**1. 「後から再代入が必要な合計金額」に適した宣言はどれか。**
- [x] `let total = 0;`
- [ ] `const total = 0;`
- [ ] `var` だけが合法である

> 解説：`let` は再代入できブロックスコープを持ちます。`const` は一度代入すると変更できず、`var` は避けるべき旧構文です。

**2. `0 === false` の評価結果は何か。**
- [x] `false`。厳密等価は型も比較するから
- [ ] `true`。どちらも偽値として扱われるから
- [ ] 例外が投げられる

> 解説：`===` は値と型の一致を要求します。`0` は数値、`false` は真偽値なので `false` です。`==` なら型変換で `true` になります。

**3. 割引が渡されないとき既定で「割引なし」にしたい場合、どう書くか。**
- [x] `function f(price, discount = 0) { ... }`
- [ ] `function f(price, discount == 0) { ... }`
- [ ] 必ず第二引数を手で渡さねばならない

> 解説：引数の既定値は `=` で指定し、呼び出し時に省略すると自動的に `0` が使われます。
:::

## 4-2 DOM 操作とイベント

ブラウザは HTML を読み込むと、タグをオブジェクトの木へ変換します。これを**ドキュメントオブジェクトモデル（DOM）**と呼びます。JavaScript はこの木を操作してページの内容・スタイル・構造を変えます。**要素の選択**が第一歩です。

| メソッド | 返り値 | 向いている場面 |
| --- | --- | --- |
| `querySelector(selector)` | 一致する最初の要素 | CSS セレクタで単一要素を掴む |
| `querySelectorAll(selector)` | 一致する全要素（NodeList） | 同じ種類の複数要素をまとめて処理 |
| `getElementById(id)` | 指定 `id` の要素 | 一意な識別子が分かっているとき |

選んだ要素には内容や属性を読み書きできます。`textContent` は純文字、`classList.add()`／`toggle()` は CSS クラスの切替、`value` はフォーム入力の読み取り、`createElement()` と `append()` は要素の動的追加です。**イベント**は利用者やブラウザが起こす動作（クリック、入力、フォーム送信など）で、`addEventListener` に監視関数を登録します。例 `btn.addEventListener('click', () => { ... })`。監視関数は**イベントオブジェクト**を受け取り、よく使うのが `event.target`（実際に発生した要素）、`event.preventDefault()`（フォーム送信などの既定動作を止める）、`event.stopPropagation()`（イベントのバブリングを止める）です。

:::tip[💡 ヒント]
見た目は CSS、振る舞いは JavaScript に任せましょう。`element.style.color = 'red'` と直接書くより `classList.toggle('active')` でクラスを切り替え、外観は CSS に定義します。リスト内の多数の子要素を監視するなら、共通の親要素へリスナーを一つ掛け、バブリングと `event.target` で発生元を判別します。これを**イベント委譲**と呼び、子項目を追加しても再バインドが不要です。
:::

:::warning[⚠️ よくある間違い]
DOM の解析が終わる前に `querySelector` を実行し、`null` に対して `.value` へアクセスして `TypeError` を投げることです。スクリプトを `</body>` の前に置くか `defer` を付けます。もう一つの高リスクな誤りは、利用者入力をそのまま `innerHTML` へ入れることです。悪意あるタグが含まれるとクロスサイトスクリプティング（第 7 章で詳論）を招きます。利用者の文字を表示するには必ず `textContent` を使ってください。
:::

:::example[📝 例題 1：文字数カウンターを作る]
**問題**：ページに `<textarea id="note">` と `<span id="count">0</span>` があります。利用者が一字入力するたびに文字数を即時更新するプログラムを書いてください。

**手順**：

1. textarea と文字数を表示する span を取得します。
2. 内容が変わるたびに発火する `input` イベントを監視します。
3. `textarea.value` を読み、前後の空白を除いた長さを `span.textContent` へ書き込みます。

```javascript
const note = document.querySelector('#note');
const count = document.querySelector('#count');
note.addEventListener('input', () => {
  count.textContent = note.value.trim().length;
});
```

**解答**：`click` ではなく `input` を使うことで、入力のたびに即座に反映されます。数字の更新に `textContent` を使うため安全で、既存の構造も壊しません。
:::

:::example[📝 例題 2：フォーム送信と既定動作]
**問題**：ログインフォーム `<form id="loginForm">` の送信をいったん止め、ページを再読み込みせずにアカウントをコンソールへ出力したいです。プログラムと重要な一行を説明してください。

**手順**：

1. フォーム要素を取得し、`submit` イベントを監視します。
2. 最初に `event.preventDefault()` で既定のページ全体送信を止めます。
3. フォーム内の入力欄から値を取り、コンソールへ出力します。

```javascript
const form = document.querySelector('#loginForm');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const account = form.querySelector('#account').value;
  console.log('送信アカウント：', account);
});
```

**解答**：要は `event.preventDefault()` です。これがないとフォームはブラウザの既定動作でページを再読み込みし、出力が一瞬で消えるか、まったく見えなくなります。
:::

:::quiz[🧠 小テスト 4-2]
**1. ページ上のすべての `.item` 要素を一度に取得するにはどのメソッドを使うか。**
- [x] `document.querySelectorAll('.item')`
- [ ] `document.querySelector('.item')`
- [ ] `document.getElementById('.item')`

> 解説：`querySelectorAll` は条件に合う全要素の集合を返します。`querySelector` は最初の一つ、`getElementById` は `id` による単一取得です。

**2. 利用者が入力欄に書いた文字を表示する、より安全な方法はどれか。**
- [x] 要素の `textContent` を設定する
- [ ] 要素の `innerHTML` を設定する
- [ ] 文字を `style` 属性へ直接書く

> 解説：`textContent` は特殊文字をエスケープして純文字として扱います。`innerHTML` はタグを解釈するため、利用者入力を入れるとスクリプト注入の恐れがあります。

**3. フォーム送信時にブラウザへページ再読み込みさせたくないとき、監視関数で呼ぶべきなのはどれか。**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.target.reset()`

> 解説：`preventDefault()` はブラウザの既定動作を止めます。`stopPropagation()` はバブリングを止めるもので、用途が異なります。
:::

## 4-3 非同期処理と fetch

バックエンドへデータを取りに行ったりタイマーを待ったりするには時間がかかります。JavaScript がその間ずっと止まって待てばページ全体が凍りつきます。そのためブラウザは**非同期**の仕組みを採ります。「後で終わったらこれを実行する」と登録し、待っている間も他の処理を続けるのです。**Promise（プロミス）**は「将来完成する結果」を表すオブジェクトで、三つの状態を持ちます。

| 状態 | 意味 | 対応する処理 |
| --- | --- | --- |
| `pending`（待定） | 処理の途中 | — |
| `fulfilled（完了）` | 成功し結果を得た | `.then()` または `await` |
| `rejected（拒否）` | 失敗し理由を得た | `.catch()` または `try/catch` |

`.then()` を何重にも繋げるより、現代では `async`／`await` が望ましいです。関数へ `async` を付け、その中で `await` を書くと Promise の完了を待て、同期コードのように読めます。**fetch** はブラウザ標準の HTTP リクエスト用インターフェースで、Promise を返します。よく使う要点は次のとおりです。

| やりたいこと | fetch の要点 |
| --- | --- |
| データを取得する | `fetch(url)`、既定は GET |
| JSON を送る | `method: 'POST'`、`headers: { 'Content-Type': 'application/json' }`、`body: JSON.stringify(data)` |
| 成功を確認する | `response.ok` を調べる（ステータス 200–299） |
| 応答を解析する | `await response.json()`。これも非同期 |

:::tip[💡 ヒント]
`fetch` が拒否するのは「ネットワーク自体に繋がらない」場合だけです。サーバーが `404` や `500` を返しても Promise は成功（fulfilled）したまま、単に `response.ok` が `false` になります。したがって fetch の後は必ず `response.ok` を確認してから `response.json()` を解析します。互いに独立した複数のリクエストは `Promise.all([fetch(a), fetch(b)])` で同時に発行すると、順番に `await` するよりずっと速くなります。
:::

:::warning[⚠️ よくある間違い]
`fetch` や `response.json()` の前に `await` を書き忘れ、未完成の Promise をそのまま操作して画面に `[object Promise]` や `undefined` が出ることです。また通常の関数の中で `async` を付けずに `await` を書くと即座に構文エラーになります。JSON 送信時に `Content-Type` ヘッダーや `JSON.stringify` を忘れると、バックエンドが正しい本文を読めないこともあります。
:::

:::example[📝 例題 1：記事見出しを非同期で読み込んで表示する]
**問題**：バックエンドは `GET /api/posts` で `id` と `title` を含む JSON 配列を返します。見出しを `<ul id="postList">` へ順に表示し、失敗にも対応するコードを書いてください。

**手順**：

1. `async` 関数を宣言し、`await fetch('/api/posts')` でリクエストを送ります。
2. `response.ok` を確認し、失敗なら例外を投げ、成功なら `await response.json()` で配列を得ます。
3. 一覧を空にしてから `<li>` を順に作り、`textContent` に見出しを入れます。`catch` でやさしい案内を表示します。

```javascript
async function renderPosts() {
  const list = document.querySelector('#postList');
  try {
    const res = await fetch('/api/posts');
    if (!res.ok) throw new Error('サーバーの応答が異常です');
    const posts = await res.json();
    list.replaceChildren();
    for (const post of posts) {
      const li = document.createElement('li');
      li.textContent = post.title;
      list.append(li);
    }
  } catch (err) {
    list.textContent = '記事を読み込めません。しばらくしてからお試しください。';
    console.error(err);
  }
}
renderPosts();
```

**解答**：ステータス確認 → JSON 解析 → DOM 更新の順です。`replaceChildren()` で古い内容を一度に消すため、再描画時に項目が積み重なりません。エラー時は利用者への案内とコンソール記録を両立させ、体験とデバッグを守っています。
:::

:::example[📝 例題 2：並列リクエストの待ち時間の差]
**問題**：ページで「作者一覧」と「カテゴリ一覧」の二つの API を取得する必要があります。「順番に await」と「Promise.all で同時発行」の待ち時間を比較し、より良い実装を書いてください。

**手順**：

1. 各リクエストに 300 ミリ秒かかるとすると、順番に `await` すると二つ目が一つ目の完了を待つため約 600 ミリ秒です。
2. 二つの fetch の Promise を先に作って `Promise.all` へ渡して一緒に待つと、合計は約 300 ミリ秒になります。
3. 返ってきた結果を分割代入し、後の描画へ渡します。

```javascript
async function loadMeta() {
  const [a, b] = await Promise.all([
    fetch('/api/authors'), fetch('/api/categories'),
  ]);
  if (!a.ok || !b.ok) throw new Error('基本データの読み込みに失敗しました');
  return { authors: await a.json(), categories: await b.json() };
}
```

**解答**：二つのリクエストに依存関係がないなら並列に発行して待ちを縮めるべきです。順番に `await` が適するのは「次のリクエストが前の結果を必要とする」場合だけです。
:::

:::quiz[🧠 小テスト 4-3]
**1. サーバーが 404 を返したとき、`fetch` の Promise はどうなるか。**
- [x] 引き続き成功（fulfilled）するが、`response.ok` は `false`
- [ ] 自動的に `catch` へ入り例外を投げる
- [ ] `null` を直接返す

> 解説：`fetch` はネットワーク層の失敗時のみ拒否します。HTTP のエラー状態は自ら `response.ok` または `response.status` で確認します。

**2. JavaScript オブジェクトを JSON 文字列へ変えてリクエスト本文に入れるには何を使うか。**
- [x] `JSON.stringify(data)`
- [ ] `JSON.parse(data)`
- [ ] `data.toString()`

> 解説：`stringify` はオブジェクトを JSON 文字列へ変換します。`parse` はその逆で JSON 文字列をオブジェクトへ戻します。

**3. 互いに依存しない二つのリクエストの総待ち時間を縮めるにはどれが向くか。**
- [x] `Promise.all` で同時に発行する
- [ ] ループ内で一つずつ `await` する
- [ ] `setTimeout` で二つ目を遅らせる

> 解説：同時発行ならリクエストが並行して進み、合計時間は二つの和ではなく最も遅い一つに支配されます。
:::

## 4-4 モジュール化とエラー処理

コードが長くなると、一つのファイルへ詰め込むのは読みにくく、変更も難しく、変数どうしがぶつかりやすくなります。**モジュール化**は責務ごとにファイルを分け、`export` と `import` で繋ぎ、HTML では `<script type="module" src="app.js">` で読み込みます。各モジュールは独立したスコープを持ち、グローバル変数を汚さず、既定で `defer` と同じタイミングで実行されます。名前付きエクスポートのほか、`export default` で主要な値を一つ公開できます。

**エラー処理**は予期しない事態でプログラム全体が落ちるのを防ぎます。`try / catch / finally` で例外を捕捉し、必要なら `throw` で自ら例外を投げます。例 `if (amount < 0) throw new TypeError('金額は負にできません');`。主な組み込みエラー型は次のとおりです。

| エラー型 | 典型的な原因 |
| --- | --- |
| `SyntaxError` | 構文が誤っていてプログラムを解析できない |
| `ReferenceError` | 宣言していない変数を使った |
| `TypeError` | 型に適さない操作（例 `null` のプロパティを読む） |
| `RangeError` | 値が許容範囲を超えた（例 無限再帰） |

:::tip[💡 ヒント]
モジュールは「ファイルサイズ」ではなく「責務」で分けてください。たとえば `api.js` はリクエスト送信用、`format.js` は整形用、`app.js` は繋ぎとイベント担当、という具合です。デバッグでは `console.log`、`console.error`、開発者ツールのブレークポイントを活用し、まずエラー型とメッセージを読み、続いてコールスタックを辿る方が一行ずつ推測するよりずっと速いです。
:::

:::warning[⚠️ よくある間違い]
空の `catch (e) {}` を書いたり、`console.log` で印しただけで処理済みとしたりして、エラーを黙って飲み込み利用者に何も知らせないことです。また HTML に `type="module"` を忘れたり、`import` のパスで `.js` 拡張子を落としたりすると、ブラウザがモジュールを見つけられずエラーになります。モジュールのパスは相対パスで、完全な拡張子を含めねばなりません。
:::

:::example[📝 例題 1：API 処理をモジュールへ分割する]
**問題**：一つのファイルに「価格の整形」と「商品の取得」が混在し、三つのページから重複利用されています。モジュールへ分割し、読み込み方を示してください。

**手順**：

1. `format.js` を作り、数値を桁区切りと通貨付き文字列へ変える `formatPrice` をエクスポートします。
2. `api.js` を作り、`GET /api/products` を送ってステータスを確認する `fetchProducts` をエクスポートします。
3. `app.js` で両者をインポートし、描画とイベントに集中します。

```javascript
// format.js
export function formatPrice(amount) {
  return `${amount.toLocaleString('zh-TW')} 元`;
}
// api.js
export async function fetchProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('商品データを取得できません');
  return res.json();
}
// app.js
import { formatPrice } from './format.js';
import { fetchProducts } from './api.js';
const products = await fetchProducts();
console.log(formatPrice(products[0].price));
```

**解答**：分割後は各モジュールが一つのことだけを行い、別ページからも再利用できます。後で API の URL や価格表記が変わっても、該当する単一ファイルを直すだけで済みます。
:::

:::example[📝 例題 2：try/catch でフォーム解析を守る]
**問題**：フォーム送信時に入力された価格文字列を数値へ変換して合計を計算します。入力が数値でない場合でもエラー表示で止まり、処理が中断しない安全な流れを書いてください。

**手順**：

1. 変換と妥当性検査を `parseAmount` にまとめ、不合格なら `throw new TypeError` します。
2. イベント処理では `try` の中で呼び、成功したときだけ画面を更新します。
3. `catch` で `error.message` を利用者へ示し、`return` で早期終了します。

```javascript
function parseAmount(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new TypeError('有効な非負の金額を入力してください');
  return n;
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const msg = document.querySelector('#msg');
  try {
    msg.textContent = `結果：${parseAmount(document.querySelector('#price').value) * 2} 元`;
  } catch (error) {
    msg.textContent = error.message;
  }
});
```

**解答**：失敗しうる入力を一箇所で検証して明確な例外を投げ、`catch` で利用者向けの案内へ変換します。`NaN` が計算へ混入するのを防ぎ、プログラム全体の稼働も維持できます。
:::

:::quiz[🧠 小テスト 4-4]
**1. HTML で ES モジュールを読み込むとき、`<script>` タグに付ける属性はどれか。**
- [x] `type="module"`
- [ ] `type="javascript"`
- [ ] `async="module"`

> 解説：`type="module"` によりブラウザはモジュールとして解析し、独立スコープと `import`／`export` 構文を扱います。

**2. `null` のプロパティ（例 `null.value`）を読むとどんなエラーになるか。**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `RangeError`

> 解説：型に適さない操作は `TypeError` です。`SyntaxError` は構文誤り、`RangeError` は値の範囲超過です。

**3. `finally` ブロックについて正しい記述はどれか。**
- [x] `try` が成功しても `catch` に入っても必ず実行される
- [ ] エラーが起きたときだけ実行される
- [ ] エラーが起きなかったときだけ実行される

> 解説：`finally` は読み込み状態の解除や資源の解放など、必ず行いたい後始末に適しています。
:::

:::try[🧪 やってみよう]
開発者ツールのコンソールで本章の構文を練習してください。まず `const` と `let` でそれぞれ変数を宣言し、`const` へ再代入してエラーメッセージを観察します。次に普段訪れるサイトの「ネットワーク」タブで JSON を返すリクエストを一つ選んで URL をコピーし、自分のページで `fetch` と `async／await` を使って取得して画面へ表示します。最後にわざと URL を間違え、`response.ok` と `catch` が失敗をどう受け止めてくれるか確認してください。
:::

:::challenge[🔥 チャレンジ問題]
「天気ミニカード」のインタラクティブ部品を作ってください。都市名を入力すると公開の天気 API（または自作テスト API）へ非同期に問い合わせ、気温と天気の説明を表示します。要件は——(1) リクエスト中は「読み込み中」と表示する；(2) 都市が見つからない、またはサーバーエラーならやさしい案内を出す；(3)「気温の整形」と「リクエストの発行」を二つのモジュールへ分ける；(4) 入力検証と非同期失敗の両方を `try/catch` で扱う。モジュール間のデータの流れを図示し、各層の責務を説明してください。
:::

:::key[🔑 用語カード]
**JavaScript**：ブラウザで実行されページへ振る舞いを与える言語。**変数（const／let）**：データに名前を付け、`const` は再代入不可、`let` は可。**厳密等価（===）**：値と型の両方を比べる演算子。**関数**：引数を受け取り結果を返す、再利用可能な処理のまとまり。**DOM（ドキュメントオブジェクトモデル）**：ブラウザが HTML から作る木状のオブジェクトで、プログラムからページを読み書きする。**イベント（event）**：利用者やブラウザが起こす動作を `addEventListener` で監視する。**イベント委譲**：親要素へリスナーを置き、バブリングで子要素のイベントを処理する。**非同期（asynchronous）**：完了を待たずに他の処理へ進める仕組み。**Promise**：非同期結果を表すオブジェクトで、pending・fulfilled・rejected の三状態。**async／await**：同期コードに近い構文で非同期処理を書く方法。**fetch**：ブラウザ標準の HTTP リクエスト用インターフェース。**モジュール（ES Module）**：`export`／`import` でコードを分割・再利用する仕組み。**例外処理（try／catch／finally）**：実行時エラーを捕捉し適切に対応する構造。
:::

:::exam[🏆 大テスト：第 4 章]
**1. ブロックスコープを持ち、かつ再代入ができる変数宣言はどれか。**
- [x] `let`
- [ ] `const`
- [ ] `var`

> 解説：`let` はブロックスコープで再代入可能です。`const` は再代入不可、`var` は関数スコープの旧構文です。

**2. `typeof []` の返り値は何か。**
- [x] `'object'`
- [ ] `'array'`
- [ ] `'undefined'`

> 解説：JavaScript で配列はオブジェクトの一種なので `typeof` は `'object'` を返します。配列判定には `Array.isArray()` を使います。

**3. フォーム入力欄の現在の値を読むにはどのプロパティを使うか。**
- [x] `value`
- [ ] `textContent`
- [ ] `innerHTML`

> 解説：フォームコントロール の値は `value` で読み書きします。`textContent` と `innerHTML` は一般要素向けです。

**4. 利用者が入力したニックネームを表示するとき、スクリプト注入を避けるには何を使うか。**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `document.write()`

> 解説：`textContent` は特殊文字をエスケープして純文字として表示するため、利用者入力の表示に安全です。

**5. フォームの `submit` イベントでページ全体の再読み込みを止めるには何を呼ぶか。**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.preventDefaultAll()`

> 解説：`preventDefault()` はブラウザの既定動作を止めます。`stopPropagation()` はイベントのバブリングを止めます。

**6. Promise の三つの状態に**含まれない**のはどれか。**
- [x] `cancelled`
- [ ] `pending`
- [ ] `rejected`

> 解説：Promise の状態は pending（待定）・fulfilled（完了）・rejected（拒否）の三つだけです。

**7. `fetch` が 500 ステータスコード を受け取ったときの扱いとして正しいのはどれか。**
- [x] Promise は成功（fulfilled）したままなので `response.ok` を確認する必要がある
- [ ] 自動的に `catch` が発動する
- [ ] `undefined` を返す

> 解説：`fetch` はネットワーク失敗時のみ拒否します。HTTP エラー状態は `response.ok` で自ら判定します。

**8. JSON リクエスト本文を送る正しい組み合わせはどれか。**
- [x] `headers: { 'Content-Type': 'application/json' }` と `body: JSON.stringify(data)`
- [ ] `body: JSON.parse(data)` でヘッダーなし
- [ ] オブジェクトをそのまま `body` へ代入する

> 解説：本文は文字列でなければならないため `JSON.stringify` で符号化し、`Content-Type` で形式を伝えます。

**9. 互いに依存しない二つの API リクエストの総時間を縮めるには何を使うか。**
- [x] `Promise.all`
- [ ] 順番に `await`
- [ ] `setTimeout` で交互に発火

> 解説：並列発行により総時間は最も遅いリクエスト一つ分になり、 単純な足し算にはなりません。

**10. ES モジュールとエラー処理について正しい記述はどれか。**
- [x] `type="module"` で読み込み `export`／`import` で繋ぎ、`try/catch` は実行時の例外を捕捉できる
- [ ] モジュールはグローバル変数を共有し合って上書きしやすい
- [ ] `catch` を省略してもエラー処理は変わらない

> 解説：モジュールは独立スコープを持ち明示的な入出力を要します。`catch` を省くとエラーが飲み込まれ、利用者へ伝えられません。
:::
