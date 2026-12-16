---
title: 'DOM とイベント：Web ページを動かす'
order: 9
level: 2
minutes: 26
summary: 'DOM ツリーを知り、Web ページの要素を取得・変更・追加・削除し、addEventListener でクリック・入力・フォーム送信などのイベントを扱えるようにします。'
---

:::note[📌 この章のポイント]
これまでの章はコンソールでプログラムを書いてきました。この章では JavaScript を本当に Web ページに働かせます。要素を取得し、文字を変え、スタイルを切り替え、項目を追加し、ユーザーがクリックしたり入力したりしたときに反応する。これが「インタラクティブな Web ページ」の出発点です。
:::

## 9-1 DOM の基本と要素の取得

ブラウザは HTML を読み込むと、各タグを**ノード**からなる木に変換します。これが **DOM**（Document Object Model）です。JavaScript は DOM を通して Web ページを読み取り、変更します：

```html
<body>
  <h1 id="title">ようこそ</h1>
  <p class="lead">これは最初の段落です</p>
  <ul id="list">
    <li>項目 1</li>
    <li>項目 2</li>
  </ul>
</body>
```

```js
// 要素を取得する
const title = document.querySelector("#title");
console.log(title.textContent);   // ようこそ

const lead = document.querySelector(".lead");   // class で取得
const items = document.querySelectorAll("#list li");
console.log(items.length);        // 2

const byId = document.getElementById("title");   // id で取得
console.log(byId.textContent);   // ようこそ
```

| メソッド | 取得のしかた | 戻り値 |
| --- | --- | --- |
| `document.querySelector(selector)` | CSS セレクターで、最初に一致したもの | 要素 1 つ、または `null` |
| `document.querySelectorAll(selector)` | CSS セレクターで、すべて取得 | NodeList（`forEach` が使える） |
| `document.getElementById(id)` | id 名で取得 | 要素 1 つ、または `null` |

CSS セレクターの書き方：`#id` は id、`.class` は class、`tag` はタグ名、`#list li` は「#list の中の li」です。

要素が見つからないとき、`querySelector` は `null` を返します。そのまま操作するとエラーになるので、先に存在を確認します：

```js
const box = document.querySelector("#not-found");
if (box) {
  box.textContent = "見つかりました";
}
```

:::tip[💡 ヒント]
ブラウザのデベロッパーツールの「Elements」タブで、任意の要素を右クリック →「Copy → Copy selector」を選ぶと、その要素を取得する CSS セレクターがすぐに手に入ります。
:::

:::warning[⚠️ よくある間違い]
`<script>` を `<head>` に書くと、要素の読み込みが終わっていないため、`querySelector` は何も見つけられず `null` を返します。最も簡単な解決方法は、`<script>` を `</body>` の直前の一番最後に置くか、`defer` を付けることです。
:::

:::example[📝 例題 1：見出しを取得する]
**問題**：Web ページに `<h1 id="title">ようこそ</h1>` があります。JavaScript でこれを取得し、テキストの内容を表示してください。

**手順**：

1. `document.querySelector("#title")` でこの要素を取得する。
2. `.textContent` でテキストを読む。
3. 結果「ようこそ」を表示する。

**解答**：

```js
const title = document.querySelector("#title");
console.log(title.textContent);   // ようこそ
```
:::

:::example[📝 例題 2：項目の数を数える]
**問題**：`<ul id="list">` の中に `<li>` が三つあります。JavaScript で項目の数を数えてください。

**手順**：

1. `document.querySelectorAll("#list li")` で li をすべて選び出す。
2. `.length` を読む。
3. 結果は 3。

**解答**：

```js
const items = document.querySelectorAll("#list li");
console.log(items.length);   // 3
```
:::

:::quiz[🧠 小テスト 9-1]
**1. `document.querySelector(".lead")` は何を取得しますか？**
- [x] class が lead の最初の要素
- [ ] id が lead の要素
- [ ] タグ名が lead の要素

> 解説：ピリオド . は class セレクターを表します。# が id を表します。

**2. `querySelector` が要素を見つけられなかったとき、何を返しますか？**
- [x] `null`
- [ ] `undefined`
- [ ] 空文字列

> 解説：querySelector は一致する要素がないとき null を返します。

**3. すべての `<li>` 要素を一度に取得したいとき、どのメソッドを使いますか？**
- [x] `document.querySelectorAll("li")`
- [ ] `document.getElementById("li")`
- [ ] `document.querySelector("li")`

> 解説：querySelectorAll は一致するすべての要素を返します。querySelector は最初の一つだけを取ります。

**4. `<script>` はなぜ `</body>` の前に置くのが一般的ですか？**
- [x] HTML 要素が読み込まれてから取得できるようにするため
- [ ] JavaScript が速く動くようになるから
- [ ] 前の位置には script を置けないから

> 解説：ブラウザは HTML を上から下へ解析するので、最後に置くと要素がすでに DOM にあることを確実にできます。
:::

## 9-2 内容・スタイル・属性を変更する

要素を取得したら、そのテキストの内容やスタイルを変更できます。

```js
const title = document.querySelector("#title");

title.textContent = "JavaScript へようこそ";   // テキストの内容を変更
title.classList.add("highlight");            // class を追加
title.style.color = "crimson";               // インラインスタイルを直接設定
```

**textContent と innerHTML の違い**：

```js
const box = document.querySelector("#box");

box.textContent = "<strong>太字</strong>";
// 画面には：<strong>太字</strong>（ただの文字）

box.innerHTML = "<strong>太字</strong>";
// 画面には：太字（本当に太字になる）
```

`textContent` は内容をただの文字として扱うだけで安全です。`innerHTML` は文字列を HTML として解析します。**ユーザーの入力を innerHTML に入れないでください**（悪意あるコードになる可能性があります。これを XSS と呼びます）。ふだん文字を変えるときは `textContent` を使います。

**classList** は class を操作するのに最も便利な道具です：

```js
el.classList.add("active");       // class を追加
el.classList.remove("active");    // class を削除
el.classList.toggle("active");    // あれば削除、なければ追加
console.log(el.classList.contains("active"));   // 含まれているか
```

**属性**：

```js
const link = document.querySelector("a");
console.log(link.getAttribute("href"));   // 属性を読む
link.setAttribute("href", "https://example.com");
link.href = "https://example.com";        // プロパティ名で直接設定もできる
```

:::tip[💡 ヒント]
見た目を切り替えたいとき（昼／夜、オン／オフなど）は、`classList.toggle("active")` と CSS の `.active { ... }` を組み合わせるのが一番すっきりします。JavaScript に `style` をたくさん書き込むのは避けましょう。
:::

:::warning[⚠️ よくある間違い]
ユーザーの入力をそのまま `innerHTML` に入れるのはよくあるセキュリティの穴です。内容が安全な HTML だと確かでない限り、`textContent` を使ってください。また、`querySelector` が `null` を返したときにそのまま `.textContent` を設定すると `TypeError` になります。
:::

:::example[📝 例題 1：ボタンの文字を変える]
**問題**：`<button id="btn">送信</button>` があります。文字を「送信済み」に変え、`done` という class を追加してください。

**手順**：

1. `#btn` を取得する。
2. `textContent = "送信済み"` を設定する。
3. `classList.add("done")`。

**解答**：

```js
const btn = document.querySelector("#btn");
btn.textContent = "送信済み";
btn.classList.add("done");
```
:::

:::example[📝 例題 2：ヒントの文字を表示する]
**問題**：ユーザーが入力したニックネームは `<b>小明</b>` です。これを `innerHTML` に入れると何が起きますか？なぜ `textContent` を使うのですか？

**手順**：

1. `innerHTML` は `<b>小明</b>` を HTML として扱うので、小明は太字になります。
2. ユーザーが `<img src=x onerror=...>` のような内容を入力すると、悪意あるプログラムが実行される可能性があります。
3. `textContent` なら文字がそのまま表示されるので、ずっと安全です。

**解答**：`textContent` に変えて、ニックネームをただの文字として表示します。
:::

:::quiz[🧠 小テスト 9-2]
**1. 要素の中のテキストを変更し、HTML として扱われないようにするには、どのプロパティを使いますか？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `value`

> 解説：textContent はただの文字として扱い、HTML を解析しないので安全です。

**2. `el.classList.toggle("active")` は何をしますか？**
- [x] active があれば削除し、なければ追加する
- [ ] 必ず active を追加する
- [ ] 要素を削除する

> 解説：toggle は「切り替え」で、あれば削除、なければ追加します。

**3. リンクの `href` 属性を `https://example.com` に変えたいとき、どうすればよいですか？**
- [x] `link.setAttribute("href", "https://example.com")`
- [ ] `link.textContent = "https://example.com"`
- [ ] `link.remove()`

> 解説：setAttribute で要素の属性値を設定できます。

**4. ユーザーの入力をそのまま `innerHTML` に入れるのが勧められないのはなぜですか？**
- [x] 悪意ある HTML やプログラムを注入される可能性があるから
- [ ] ブラウザが遅くなるから
- [ ] innerHTML は数字の表示にしか使えないから

> 解説：innerHTML は HTML を解析するので、ユーザーの入力に script やイベント属性が含まれていると XSS になる可能性があります。
:::

## 9-3 要素の追加と削除

JavaScript を使えば、ページ上で要素を動的に追加したり削除したりできます。

```js
const list = document.querySelector("#list");

// 新しい要素を作る
const item = document.createElement("li");
item.textContent = "項目 3";

// リストの最後に追加
list.append(item);

// 一番前に追加
list.prepend(item);

// ページから削除
item.remove();
```

**配列をリストにする**のはよく使う書き方です：

```js
const fruits = ["りんご", "バナナ", "みかん"];
const list = document.querySelector("#list");

list.textContent = "";   // まず元の内容を空にする

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```

`insertAdjacentHTML` や `innerHTML` も使えますが、ユーザーのデータには `createElement` と `textContent` を使ってください。安全でわかりやすいです。

ほかのよく使うメソッド：

```js
el.before(newEl);   // el の前に挿入
el.after(newEl);    // el の後に挿入
el.replaceWith(newEl);   // el を置き換える
el.remove();        // el を削除
```

:::tip[💡 ヒント]
リストを描き直したいときは、まず `list.textContent = ""` で空にしてから、新しい要素を一つずつ `append` します。これは「一つずつ探して削除する」より簡単で、間違いも起きにくいです。
:::

:::warning[⚠️ よくある間違い]
`append()` が受け取るのは「要素オブジェクト」で、文字列ではありません。`list.append("項目 3")` でも追加されますが、文字列を使いたいときは `insertAdjacentText` を使うか、先に `createElement` で要素を作って `textContent` を設定してください。HTML 文字列を挿入したいときだけ `insertAdjacentHTML` を使います。
:::

:::example[📝 例題 1：項目を一つ追加する]
**問題**：`#list` に `<li>` を一つ追加し、文字を「新しい項目」にして最後に置いてください。

**手順**：

1. `const li = document.createElement("li");`。
2. `li.textContent = "新しい項目";`。
3. `document.querySelector("#list").append(li);`。

**解答**：

```js
const li = document.createElement("li");
li.textContent = "新しい項目";
document.querySelector("#list").append(li);
```
:::

:::example[📝 例題 2：配列をリストとして表示する]
**問題**：`["りんご", "バナナ", "みかん"]` を `<ul id="fruit-list">` の中に表示してください。

**手順**：

1. `#fruit-list` を取得して空にする。
2. 配列を順に見て、果物ごとに `<li>` を作り、文字を設定する。
3. それぞれの `<li>` をリストに append する。

**解答**：

```js
const fruits = ["りんご", "バナナ", "みかん"];
const list = document.querySelector("#fruit-list");
list.textContent = "";

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```
:::

:::quiz[🧠 小テスト 9-3]
**1. 新しい `<li>` 要素を作るには、どのメソッドを使いますか？**
- [x] `document.createElement("li")`
- [ ] `document.query("li")`
- [ ] `document.newElement("li")`

> 解説：createElement は新しい要素ノードを作ります。

**2. 要素を親要素の最後に追加するには、どのメソッドを使いますか？**
- [x] `parent.append(child)`
- [ ] `parent.remove(child)`
- [ ] `child.append(parent)`

> 解説：append は親要素から呼び出し、子要素を最後に追加します。

**3. リストを空にする最も簡単な書き方は？**
- [x] `list.textContent = ""`
- [ ] `list.deleteAll()`
- [ ] `list = null`

> 解説：textContent を空文字列にすると子ノードがすべて取り除かれ、リストを描き直すときによく使われます。

**4. 要素を画面から削除するには、どのメソッドを使いますか？**
- [x] `el.remove()`
- [ ] `el.hide()`
- [ ] `el.delete()`

> 解説：remove() は要素を DOM から削除します。
:::

## 9-4 イベント：addEventListener

ユーザーが何かをすると（クリック、入力、フォームの送信）、ブラウザは**イベント**（event）を出します。`addEventListener` を使って「イベントが起きたときにどの関数を実行するか」を指定できます：

```js
const btn = document.querySelector("#btn");

btn.addEventListener("click", () => {
  console.log("ボタンが押されました！");
});
```

よく使うイベント：

| イベント | いつ発生するか |
| --- | --- |
| `click` | 要素をクリックしたとき |
| `input` | 入力欄に文字を打ち、内容が変わったとき |
| `change` | 入力欄からフォーカスが外れたとき、プルダウンの選択が変わったときなど |
| `submit` | フォームを送信したとき |
| `keydown`／`keyup` | キーボードを押したとき／離したとき |

**ユーザーの入力を読む**：

```js
const input = document.querySelector("#name");
const output = document.querySelector("#output");

input.addEventListener("input", (event) => {
  output.textContent = `こんにちは、${event.target.value}`;
});
```

コールバック関数は**イベントオブジェクト** `event` を受け取ります。`event.target` はイベントを起こした要素、`event.target.value` は入力欄の現在の値です。

**フォームの送信**：`submit` イベントは既定でページを再読み込みさせます。`event.preventDefault()` で止めます：

```js
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (input.value.trim() === "") return;

  const li = document.createElement("li");
  li.textContent = input.value;
  list.append(li);
  input.value = "";   // 入力欄を空にする
});
```

ここまでがミニ TODO リストです：文字を入力 → Enter を押す → リストに追加。第 10 章では `localStorage` への保存も加え、再読み込みしてもデータが残るようにします。

:::tip[💡 ヒント]
イベント処理関数では、まず `if (input.value.trim() === "") return;` で空の入力をはじくのがよくある書き方です。`return` はすぐに関数を抜けるので、後ろのコードは実行されません。
:::

:::warning[⚠️ よくある間違い]
フォームの送信ボタンを押すとページが何度も再読み込みされるのは、たいてい `event.preventDefault()` を書き忘れているからです。また、`input.value` はいつも**文字列**なので、計算に使う前に `Number()` で変換するのを忘れないでください。
:::

:::example[📝 例題 1：クリックカウンター]
**問題**：ボタン `#btn` と `<span id="count">0</span>` があります。ボタンを押すたびに、数字を 1 増やしてください。

**手順**：

1. 変数 `let count = 0;` を用意する。
2. `addEventListener("click", ...)` でボタンを監視する。
3. 押されるたびに `count++` し、新しい値を `#count` の `textContent` に書き込む。

**解答**：

```js
let count = 0;
const btn = document.querySelector("#btn");
const span = document.querySelector("#count");

btn.addEventListener("click", () => {
  count++;
  span.textContent = count;
});
```
:::

:::example[📝 例題 2：フォームの再読み込みを止める]
**問題**：なぜ「送信」ボタンを押すと、ページがすぐに再読み込みされるのですか？どうやって止めますか？

**手順**：

1. フォームの `submit` イベントの既定の動作は、送信してページを再読み込みすることです。
2. submit の処理関数で `event.preventDefault()` を呼びます。
3. これで JavaScript が自分でデータを処理でき、再読み込みされなくなります。

**解答**：

```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("フォームを止めました。再読み込みされません");
});
```
:::

:::quiz[🧠 小テスト 9-4]
**1. ボタンがクリックされたときに関数を実行するには、どのイベントを使いますか？**
- [x] `click`
- [ ] `hover`
- [ ] `load`

> 解説：click イベントは、ユーザーが要素をクリックしたときに発生します。

**2. input イベントで、イベントオブジェクト（event）のどのプロパティから入力欄の現在の値が得られますか？**
- [x] `event.target.value`
- [ ] `event.value.target`
- [ ] `event.input`

> 解説：event.target はイベントを起こした要素で、value はその値です。

**3. フォームの submit イベントがページを再読み込みし続けるとき、止めるにはどのメソッドを使いますか？**
- [x] `event.preventDefault()`
- [ ] `event.stop()`
- [ ] `return false` なら必ず止められる

> 解説：preventDefault() はイベントの既定の動作（フォームを送信するとページが再読み込みされる）を取り消します。

**4. ユーザーが文字を打ち、内容が変わるたびに発生し続けるイベントはどれですか？**
- [x] `input`
- [ ] `click`
- [ ] `submit`

> 解説：input イベントは入力欄の内容が変わると発生し、リアルタイムのプレビューに向いています。
:::

:::try[🧪 やってみよう]
自分のパソコンで `index.html` を作り、下のコードを貼り付けてブラウザで開いてみましょう。ボタンを押して数字の変化を見てから、コードを変えて効果を確かめてください。

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>DOM の練習</title>
</head>
<body>
  <h1 id="title">こんにちは</h1>
  <button id="btn">押してみて</button>
  <p id="status">まだ押していません</p>
  <script>
    const btn = document.querySelector("#btn");
    const status = document.querySelector("#status");
    btn.addEventListener("click", () => {
      status.textContent = "ボタンを押しました！";
    });
  </script>
</body>
</html>
```
:::

:::challenge[🔥 チャレンジ]
「TODO リスト」のページを作ってみましょう。入力欄、「追加」ボタン、リストの三つを用意します。追加ボタンを押すか Enter キーを押すと、入力欄の文字を新しいリスト項目にします（空の入力は追加しないでください）。各項目をクリックすると取り消し線を切り替えられるようにします（`classList.toggle` と CSS を組み合わせて）。
:::

:::key[🔑 キーワード]
**DOM**：ブラウザが HTML を解析して作るノードの木。JavaScript はこれを通して Web ページを変更します。**querySelector**：CSS セレクターで最初に一致する要素を取得する。**querySelectorAll**：一致するすべての要素を取得する。**textContent**：要素のテキスト内容（ただの文字）。**innerHTML**：要素の HTML 内容（HTML を解析するので XSS に注意）。**classList**：要素の class を操作するメソッド（add、remove、toggle、contains）。**setAttribute／getAttribute**：属性を設定・取得する。**createElement**：新しい要素を作る。**append／prepend**：要素を最後／一番前に追加する。**remove**：要素を削除する。**イベント**：ユーザーの操作時にブラウザが出す通知。**addEventListener**：イベントが起きたときに実行する関数を設定する。**イベントオブジェクト event**：`target` などの情報を含む。**event.target.value**：入力欄の現在の値。**preventDefault**：イベントの既定の動作を取り消す。
:::

:::exam[🏆 章末テスト：第 9 章]
**1. id が title の要素を取得する書き方は、どれが正しいですか？**
- [x] `document.querySelector("#title")`
- [ ] `document.querySelector(".title")`
- [ ] `document.getElementById("title")` 以外はどれもだめ

> 解説：# は id を表す CSS セレクターです。`.title` は class です。

**2. `querySelectorAll("li")` が返すのは何ですか？**
- [x] 一致するすべての `<li>` 要素の集まり
- [ ] 最初に見つかった `<li>`
- [ ] 文字列

> 解説：querySelectorAll は一致するすべての要素（NodeList）を返します。

**3. 文字を安全に要素へ入れるには、どのプロパティが最適ですか？**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `outerHTML`

> 解説：textContent はただの文字として扱い、HTML を解析しないので XSS の危険がありません。

**4. `el.classList.toggle("open")` は何をしますか？**
- [x] open があれば削除し、なければ追加する
- [ ] open を必ず追加する
- [ ] open を必ず削除する

> 解説：toggle は切り替えで、オン／オフのスイッチを作るのに一番便利です。

**5. 新しい `<div>` 要素を作るには、どのメソッドを使いますか？**
- [x] `document.createElement("div")`
- [ ] `document.querySelector("div")`
- [ ] `document.getDiv()`

> 解説：createElement は新しい要素ノードを作ります。

**6. 子要素を親要素の最後に追加するメソッドはどれですか？**
- [x] `append`
- [ ] `remove`
- [ ] `querySelector`

> 解説：append は要素を親要素の最後に付け加えます。

**7. ユーザーがボタンをクリックしたときにコードを実行する、正しい書き方は？**
- [x] `btn.addEventListener("click", handler)`
- [ ] `btn.onClick = handler` 以外の書き方はすべて誤り
- [ ] `click(btn, handler)`

> 解説：標準的な方法は addEventListener にイベント名と処理関数を渡すことです。

**8. `event.target.value` はふだん何に使いますか？**
- [x] 入力欄の現在の値を取得する
- [ ] 要素の位置を取得する
- [ ] 要素の class を取得する

> 解説：event.target はイベントを起こした要素で、value はその値です。

**9. フォームの submit イベントの既定の動作は何ですか？**
- [x] フォームを送信してページを再読み込みする
- [ ] メッセージを表示するだけ
- [ ] 新しいウィンドウを開く

> 解説：フォームは既定でデータをサーバーに送り、ページを再読み込みします。ふつうは preventDefault() で止めます。

**10. `el.remove()` の働きは何ですか？**
- [x] 要素をページから削除する
- [ ] 要素を隠すが空間は残す
- [ ] 入力欄を空にする

> 解説：remove() は要素を DOM から削除します。

**11. 要素のテキスト内容を読めるプロパティはどれですか？**
- [x] `textContent`
- [ ] `value`
- [ ] `style`

> 解説：textContent は要素の中の文字です。value は主にフォーム要素で使います。

**12. 入力欄の `input.value` の型は何ですか？**
- [x] 文字列
- [ ] 数字
- [ ] 真偽値

> 解説：入力欄の値はいつも文字列です。計算するときは Number() で変換するのを忘れないでください。
:::
