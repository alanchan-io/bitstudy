---
title: '非同期、fetch と小さなプロジェクト'
order: 10
level: 2
minutes: 28
summary: '同期と非同期の違いを理解し、Promise と async／await で fetch を呼び出してネットワークからデータを取得する方法を学び、localStorage で ToDo リストの小さなプロジェクトを作ります。'
---

:::note[📌 この章のポイント]
ユーザーがボタンを押したり、ネットワークにデータを要求したりしても、結果が「すぐに出る」わけではありません。この章では **Promise** と **async／await** を学び、`fetch` で公開 API のデータを取得し、`localStorage` でデータをブラウザに保存し、最後にそれまで学んだことを組み合わせて ToDo リストの小さなプロジェクトを作ります。
:::

## 10-1 同期・非同期・コールバック

ふつうに書くプログラムは、一行ずつ**同期**で実行されます：前の行が終わってから次の行に進みます。しかし、中には「待つ」必要があるものがあります。たとえばウェブサイトにデータを要求するときは、数秒かかることがあります。JavaScript はただ待つのではなく、**非同期**の方法で処理します：

```js
console.log("1. 開始");

setTimeout(() => {
  console.log("3. 1 秒後");
}, 1000);

console.log("2. 先にこの行を表示");
```

実行結果は `1. 開始` → `2. 先にこの行を表示` → `3. 1 秒後` です。`setTimeout` は 1000 ミリ秒後に関数を実行するよう「予約」するだけで、プログラムは止まって待ちません。

**コールバック（callback）** は非同期を扱うもっとも古い方法です：「あとでやるべきこと」を関数として渡します。しかし、いくつもの非同期の手順を順番に実行しようとすると、こうなります：

```js
step1(() => {
  step2(() => {
    step3(() => {
      // 一層一層重なる、これを「コールバック地獄」と呼ぶ
    });
  });
});
```

この問題を解決するために、JavaScript は Promise と async／await を用意しています。

:::tip[💡 ヒント]
`setTimeout(() => console.log("やあ"), 0)` は、時間を 0 にしても現在のコードの後ろに実行されます──「待ち行列」に入れられ、元のプログラムが終わってから順番が回ってくるからです。
:::

:::warning[⚠️ よくある間違い]
非同期の結果はすぐには現れません。`setTimeout` の中で変数を設定して、外でそのまま読み取ると `undefined` になります──そのとき関数はまだ実行されていないからです。
:::

:::example[📝 例題 1：実行順序を考える]
**問題**：次のプログラムは順番に何を表示しますか？

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

**手順**：

1. まず `console.log("A")` が実行され、A を表示する。
2. `setTimeout` は関数を予約するだけで、まだ実行しない。
3. 次に `console.log("C")` が実行され、C を表示する。
4. 最後にイベントループが待ち行列に入った関数を実行し、B を表示する。

**解答**：`A`、`C`、`B`。
:::

:::example[📝 例題 2：コールバックで結果を渡す]
**問題**：500 ミリ秒後に `callback("完了")` を呼び出す `later(callback)` 関数を書いてください。

**手順**：

1. 関数は `callback` 引数を一つ受け取る。
2. `setTimeout` で 500 ミリ秒後に `callback("完了")` を実行する。
3. 呼び出すときはアロー関数で結果を受け取り、表示する。

**解答**：

```js
function later(callback) {
  setTimeout(() => {
    callback("完了");
  }, 500);
}

later((message) => {
  console.log(message);   // 完了（約 0.5 秒後）
});
```
:::

:::quiz[🧠 小テスト 10-1]
**1. 次のプログラムの出力順はどれですか？**

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");
```
- [x] `1` → `3` → `2`
- [ ] `1` → `2` → `3`
- [ ] `2` → `1` → `3`

> 解説：setTimeout の関数は順番待ちに入れられ、現在のプログラムが終わってから実行されるので、1、3 が先に表示されます。

**2. 非同期処理の「コールバック」とは何ですか？**
- [x] 関数を先に渡しておき、適切なときが来たら呼び出してもらうもの
- [ ] 関数をすぐに実行すること
- [ ] コードを表示すること

> 解説：コールバックは「あとで実行する関数」で、別の何かが適切なときに呼び出します。

**3. callback を何重にも入れ子にすると「コールバック地獄」になるのはなぜですか？**
- [x] いくつもの手順を順番に行う必要があり、コードが一層一層重なって読むのが難しくなるから
- [ ] 関数は値を返せないから
- [ ] JavaScript は関数をサポートしていないから

> 解説：コールバックが何層も重なるとコードが右へ深くなり、デバッグも保守も難しくなります。

**4. setTimeout の 2 番目の引数は何を表しますか？**
- [x] 遅らせるミリ秒数
- [ ] 繰り返す回数
- [ ] 命令の番号

> 解説：setTimeout(関数, ミリ秒数) は、指定したミリ秒数だけ遅らせてから関数を実行します。
:::

## 10-2 Promise

**Promise**（約束）は「未来に手に入る結果」を表すオブジェクトです。三つの状態があります：

- **pending**（待機中）：最初の状態。
- **fulfilled**（完了）：結果が得られた。
- **rejected**（失敗）：エラーが起きた。

成功した結果は `.then()` で、失敗の理由は `.catch()` で受け取ります：

```js
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("データが届いた");
  }, 500);
});

promise
  .then((data) => console.log(data))     // データが届いた
  .catch((error) => console.log(error)); // エラーがあるときだけ実行
```

複数の非同期の手順は `.then` でつなげます。同時に複数のリクエストを送り、`Promise.all` ですべての完了を待つこともできます：

```js
Promise.all([
  Promise.resolve(1),
  Promise.resolve(2),
  Promise.resolve(3),
]).then((values) => console.log(values));   // [1, 2, 3]
```

`Promise.resolve(値)` はすぐに完了した Promise を作り、`Promise.reject(エラー)` は失敗した Promise を作ります。

Promise は少し抽象的ですが、**自分で `new Promise` を書くことはほとんどありません**。実際には、`fetch` などが返す Promise を使い、`await` で結果を受け取ります（次の節）。

:::tip[💡 ヒント]
`.then()` の中で新しい Promise を `return` すれば、`.then()` をつなげて続けられます。順番に処理したいだけなら、`async／await` で書いたほうがふつうのプログラムに近くなります。
:::

:::warning[⚠️ よくある間違い]
Promise が失敗しても `.catch()` で処理しないと、ブラウザのコンソールに `Uncaught (in promise)` というエラーメッセージが出ます。`catch` を付けるか、`try／catch`（await と組み合わせる）を使いましょう。
:::

:::example[📝 例題 1：Promise の成功と失敗]
**問題**：`checkScore(score)` を書き、60 以上なら成功した Promise（値は「合格」）を、そうでなければ失敗した Promise（エラーは「不合格」）を返してください。二つの場合を表示しましょう。

**手順**：

1. `new Promise((resolve, reject) => { ... })` を使う。
2. 条件が成り立てば `resolve("合格")`、そうでなければ `reject(new Error("不合格"))`。
3. `.then` と `.catch` で結果を表示する。

**解答**：

```js
function checkScore(score) {
  return new Promise((resolve, reject) => {
    if (score >= 60) {
      resolve("合格");
    } else {
      reject(new Error("不合格"));
    }
  });
}

checkScore(80).then((msg) => console.log(msg));        // 合格
checkScore(50).catch((err) => console.log(err.message)); // 不合格
```
:::

:::example[📝 例題 2：並行して待つ]
**問題**：`Promise.all` を使って、すでに完了している三つの Promise を同時に待ち、その結果の配列を表示してください。

**手順**：

1. 三つの `Promise.resolve(...)` を入れた配列を用意する。
2. `Promise.all([...])` で包む。
3. `.then` で値を表示する。

**解答**：

```js
Promise.all([
  Promise.resolve("A"),
  Promise.resolve("B"),
  Promise.resolve("C"),
]).then((values) => console.log(values));   // ["A", "B", "C"]
```
:::

:::quiz[🧠 小テスト 10-2]
**1. Promise の三つの状態に含まれないのはどれですか？**
- [x] cancelled
- [ ] pending
- [ ] fulfilled

> 解説：Promise の状態は pending、fulfilled、rejected の三つです。

**2. Promise が失敗した理由を受け取るには、どのメソッドを使いますか？**
- [x] `.catch()`
- [ ] `.then()`
- [ ] `.finallyOnly()`

> 解説：.then() は成功した結果を、.catch() は失敗の理由を受け取ります。

**3. `Promise.resolve(42).then((v) => console.log(v))` は何を表示しますか？**
- [x] `42`
- [ ] `undefined`
- [ ] `Promise`

> 解説：Promise.resolve(42) は完了済みの Promise で、値は 42 なので、then が 42 を受け取ります。

**4. 三つの非同期の作業が「すべて終わってから」まとめて結果を処理したいとき、向いているメソッドはどれですか？**
- [x] `Promise.all`
- [ ] `Promise.race`
- [ ] `setTimeout`

> 解説：Promise.all は配列の中のすべての Promise が完了するのを待ち、それから結果の配列を返します。
:::

## 10-3 async／await と fetch

**async／await** は Promise を使うもっと簡潔な書き方です。関数の前に `async` を付けると、その関数の中で `await` を使って Promise の結果を「待つ」ことができます：

```js
async function loadData() {
  const result = await Promise.resolve("データ");
  console.log(result);   // データ
}

loadData();
```

`await` はその関数の実行を一時停止し、Promise が完了してから続きへ進みます。ただし、**他のプログラムを止めることはありません**。

`async` を付けた関数は必ず Promise を返します。その戻り値を取り出すには `.then()` を使うか、別の async 関数の中で `await` します。

**fetch** はブラウザに組み込まれた、HTTP リクエストを送るための関数で、Promise を返します。ネットワーク上の JSON データを取得するには、ふつう二つの手順を踏みます：

```js
async function getWeather() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
  );
  const data = await response.json();
  console.log(data.current_weather.temperature);
}

getWeather();
```

分解してみましょう：

1. `await fetch(url)`：リクエストを送り、サーバーの応答を待つ（`response` が得られる）。
2. `await response.json()`：応答の中身を JavaScript のオブジェクトに解析する（これも非同期）。
3. `data.current_weather.temperature`：必要な項目を取り出す。

**エラーの処理**：`try／catch` で包みます。`response.ok` を調べると、リクエストが成功したかどうか（ステータスコード 200–299）がわかります：

```js
async function getWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP エラー：${response.status}`);
    }
    const data = await response.json();
    console.log(`気温：${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("データの取得に失敗しました：", error.message);
  }
}

getWeather();
```

:::tip[💡 ヒント]
ブラウザの開発者ツールの「Network」タブでは、`fetch` のリクエストと応答の中身を毎回見られます。API の問題をデバッグするときの一番の味方です。
:::

:::warning[⚠️ よくある間違い]
`fetch` が reject されるのは「ネットワークのレベル」で失敗したときだけです。サーバーが 404 や 500 を返しても reject されず、`response.ok` が `false` になります。だから自分で `response.ok` を必ず確認しましょう。
:::

:::example[📝 例題 1：天気のデータを読み取る]
**問題**：`fetch` で Open-Meteo の気象データを取得し、`current_weather.temperature` を表示してください。

**手順**：

1. `await fetch(url)` で応答を取得する。
2. `await response.json()` で応答をオブジェクトに変換する。
3. `data.current_weather.temperature` を表示する。

**解答**：

```js
async function showWeather() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
  );
  const data = await response.json();
  console.log(data.current_weather.temperature);
}

showWeather();
```
:::

:::example[📝 例題 2：エラー処理を加える]
**問題**：前の例に「response.ok が false ならエラーを投げる」チェックを加え、try／catch でエラーメッセージを表示してください。

**手順**：

1. `await fetch(...)` のあとで `response.ok` を確認する。
2. OK でなければ `throw new Error(...)`。
3. `try／catch` で包み、エラーのときは `error.message` を表示する。

**解答**：

```js
async function showWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP エラー：${response.status}`);
    }
    const data = await response.json();
    console.log(`気温：${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("データの取得に失敗しました：", error.message);
  }
}

showWeather();
```
:::

:::quiz[🧠 小テスト 10-3]
**1. async 関数の中で、Promise の結果を待つにはどのキーワードを使いますか？**
- [x] `await`
- [ ] `wait`
- [ ] `defer`

> 解説：await は Promise の完了を待って結果を取得します。async 関数の中で書く必要があります。

**2. `await response.json()` の役割は何ですか？**
- [x] 応答の中身を JavaScript のオブジェクトに解析する
- [ ] オブジェクトを JSON 文字列に変換する
- [ ] 新しいリクエストを送る

> 解説：response.json() は応答を読み取り、JavaScript のオブジェクトや配列に解析します。

**3. fetch が返す Promise は、いつ reject されますか？**
- [x] ネットワークレベルの失敗（たとえば接続が切れた、接続できない）
- [ ] サーバーが 404 を返したとき
- [ ] 返された JSON がオブジェクトでないとき

> 解説：サーバーが 404 や 500 を返しても fetch は成功します。response.ok で確認しましょう。

**4. HTTP リクエストが成功したか（ステータスコード 200–299）を判断するには、どのプロパティを確認しますか？**
- [x] `response.ok`
- [ ] `response.status === 200` なら必ず十分
- [ ] `response.success`

> 解説：response.ok はステータスコードが 200–299 のとき true です。成功のステータスは 200 だけではないことも覚えておきましょう。
:::

## 10-4 localStorage で ToDo リストを作る

基礎をこれだけ学んだので、最後に学んだことを組み合わせて、「再読み込みしても残っている」ToDo リストを作ります。

**localStorage** を使うと、ブラウザが自分のパソコンにデータを保存でき、タブを閉じて開き直してもデータは残っています。保存できるのは文字列だけなので、オブジェクトは先に `JSON.stringify()` して、読み出すときに `JSON.parse()` します：

```js
localStorage.setItem("name", "小明");
console.log(localStorage.getItem("name"));   // 小明

localStorage.setItem("user", JSON.stringify({ name: "小明" }));
const user = JSON.parse(localStorage.getItem("user"));
console.log(user.name);   // 小明

localStorage.removeItem("name");
```

**小さなプロジェクト：ToDo リスト**

HTML ファイルを一つ用意して、ブラウザで開けばすぐ使えます：

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>ToDo リスト</title>
</head>
<body>
  <h1>ToDo リスト</h1>
  <form id="form">
    <input id="input" placeholder="新しい用事を入力" />
    <button type="submit">追加</button>
  </form>
  <ul id="list"></ul>

  <script>
    const form = document.querySelector("#form");
    const input = document.querySelector("#input");
    const list = document.querySelector("#list");

    // localStorage からデータを読み戻す。なければ空の配列を使う
    let todos = JSON.parse(localStorage.getItem("todos") ?? "[]");

    function save() {
      localStorage.setItem("todos", JSON.stringify(todos));
    }

    function render() {
      list.textContent = "";
      for (const todo of todos) {
        const li = document.createElement("li");
        li.textContent = todo;
        list.append(li);
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (text === "") return;

      todos.push(text);
      save();
      render();
      input.value = "";
    });

    render();
  </script>
</body>
</html>
```

この小さなプロジェクトは、前に学んだ何を使っているでしょうか？

- 配列と `push`（第 6 章）
- オブジェクト、`JSON.stringify`／`JSON.parse`（第 7 章）
- `try／catch`（第 8 章）
- DOM の取得と要素の作成（第 9 章）
- フォームの `submit` イベントと `preventDefault`（第 9 章）
- `??` null 合体演算子（第 7 章）

:::tip[💡 ヒント]
`localStorage.getItem("todos")` はデータがないとき `null` です。`?? "[]"` で既定値 `"[]"` を与えると、`JSON.parse` はエラーにならず空の配列を得られます。
:::

:::warning[⚠️ よくある間違い]
localStorage に保存できるのは文字列だけです。配列をそのまま保存すると `"a,b"` のような文字列に変わり、読み戻すと配列ではなく文字列になります。必ず `JSON.stringify()` で保存し、`JSON.parse()` で読みましょう。
:::

:::example[📝 例題 1：配列を保存する]
**問題**：`["牛乳を買う", "宿題をする"]` を localStorage に保存し（key は `todos`）、読み出して最初の項目を表示してください。

**手順**：

1. `JSON.stringify` で配列を文字列にしてから `setItem` する。
2. `getItem` で文字列を読み戻し、`JSON.parse` で配列に戻す。
3. インデックス 0 を取り出す。

**解答**：

```js
localStorage.setItem("todos", JSON.stringify(["牛乳を買う", "宿題をする"]));
const todos = JSON.parse(localStorage.getItem("todos"));
console.log(todos[0]);   // 牛乳を買う
```
:::

:::example[📝 例題 2：データを消す]
**問題**：localStorage の `todos` を削除し、読み出した結果が `null` であることを確認してください。

**手順**：

1. `localStorage.removeItem("todos")` を使う。
2. `getItem("todos")` は `null` を返す。

**解答**：

```js
localStorage.removeItem("todos");
console.log(localStorage.getItem("todos"));   // null
```
:::

:::quiz[🧠 小テスト 10-4]
**1. localStorage に保存できるデータの型はどれですか？**
- [x] 文字列
- [ ] 配列
- [ ] どの型でもそのまま保存できる

> 解説：localStorage は文字列しか保存できません。オブジェクトや配列は先に JSON 文字列に変換します。

**2. オブジェクトを localStorage に保存するには、先に何をすべきですか？**
- [x] `JSON.stringify(obj)`
- [ ] `JSON.parse(obj)`
- [ ] `obj.toString()` でよい

> 解説：オブジェクトは先に JSON.stringify() で文字列にしてからでないと、localStorage に保存できません。

**3. `JSON.parse(localStorage.getItem("todos") ?? "[]")` で、key が存在しないとき何が得られますか？**
- [x] 空の配列 `[]`
- [ ] `null`
- [ ] エラーになる

> 解説：getItem は null を返し、`?? "[]"` で "[]" になり、それを JSON.parse で空の配列に変換します。

**4. localStorage の項目を削除できるのは次のうちどのメソッドですか？**
- [x] `localStorage.removeItem("key")`
- [ ] `localStorage.delete("key")`
- [ ] `localStorage.clear("key")`

> 解説：removeItem は指定した key を削除します。clear() はすべてのデータを消します。
:::

:::try[🧪 やってみよう]
この節の「ToDo リスト」の HTML を `todo.html` として保存し、ブラウザで開いてみましょう：用事をいくつか追加し、ページを再読み込みして、データがまだ残っているか確かめます。さらに開発者ツール → Application タブ → Local Storage を開いて、中に保存されている内容を見てみましょう。
:::

:::challenge[🔥 チャレンジ]
ToDo リストに「削除」機能を加えてください：各項目の後に「✕」ボタンを付け、押すと対応する項目を配列から取り除き、保存し直して再表示します。ヒント：`splice`、`render()`、`addEventListener("click", ...)` を使います。
:::

:::key[🔑 キーワード]
**同期**：一行ずつ順番に実行すること。**非同期**：待たずに、先に予定を入れて後で実行すること。**コールバック関数**：後になってから呼び出される関数。**Promise**：未来の結果を表すオブジェクトで、pending／fulfilled／rejected の三つの状態がある。**then／catch**：成功した結果／失敗の理由を受け取るメソッド。**Promise.all**：複数の Promise がすべて完了するのを待つ。**async**：関数を非同期関数として印付けする。Promise を返す。**await**：async 関数の中で Promise の結果を待つ。**fetch**：HTTP リクエストを送る関数で、Promise を返す。**response.ok**：HTTP ステータスコードが 200–299 かどうか。**response.json()**：応答をオブジェクトに解析する。**localStorage**：ブラウザが提供するローカルの保存領域（文字列のみ）。**JSON.stringify／JSON.parse**：オブジェクトと JSON 文字列を相互に変換する。**ToDo リストプロジェクト**：DOM、イベント、配列、localStorage を組み合わせた小さなアプリ。
:::

:::exam[🏆 章末テスト：第 10 章]
**1. 次のうち、最初に表示される行はどれですか？**

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```
- [x] `A`
- [ ] `B`
- [ ] `C`

> 解説：プログラムは上から下へ実行されるので、まず A が表示されます。setTimeout の関数は順番待ちに入れられ、最後に実行されます。

**2. Promise の三つの状態は何ですか？**
- [x] pending、fulfilled、rejected
- [ ] loading、done、stop
- [ ] start、wait、end

> 解説：Promise には待機中（pending）、完了（fulfilled）、失敗（rejected）の三つの状態があります。

**3. Promise の成功した結果を受け取るには、どのメソッドを使いますか？**
- [x] `.then()`
- [ ] `.catch()`
- [ ] `.wait()`

> 解説：.then() は成功した結果を、.catch() は失敗の理由を受け取ります。

**4. async 関数の中で非同期の結果を待つには、どのキーワードを使いますか？**
- [x] `await`
- [ ] `yield` は await にしか使えない
- [ ] `wait`

> 解説：await は Promise を待つために使い、async 関数の中に書く必要があります。

**5. `await response.json()` の用途は何ですか？**
- [x] 応答の中身を JavaScript のオブジェクトに解析する
- [ ] オブジェクトを JSON 文字列に変換する
- [ ] 接続を閉じる

> 解説：response.json() は解析したオブジェクトを返します。前に await を付けて完了を待ちます。

**6. fetch が HTTP 404 に遭遇したとき、どうなりますか？**
- [x] Promise は完了するが、`response.ok` は false になる
- [ ] Promise はすぐに reject される
- [ ] ブラウザが強制的にページを閉じる

> 解説：fetch が reject されるのはネットワークの失敗のときだけです。HTTP のエラーは response.ok で判断します。

**7. 三つの Promise がすべて完了するのを待つには、どのメソッドを使いますか？**
- [x] `Promise.all`
- [ ] `Promise.one`
- [ ] `Promise.then`

> 解説：Promise.all はすべての Promise が完了するのを待ってから、結果の配列を返します。

**8. localStorage のデータを読み取る `getItem` メソッドは、key が存在しないとき何を返しますか？**
- [x] `null`
- [ ] `undefined`
- [ ] 空の文字列

> 解説：getItem は key が見つからないとき null を返します。

**9. 配列を localStorage に保存する正しい方法はどれですか？**
- [x] 先に `JSON.stringify` で文字列にしてから保存する
- [ ] そのまま保存すれば、自動で配列になる
- [ ] 数字として保存する

> 解説：localStorage は文字列しか保存できないので、配列は先に JSON.stringify で変換します。

**10. localStorage のデータはどこに保存されますか？**
- [x] 読者のブラウザ（ローカル）
- [ ] ウェブサイトのサーバーのデータベース
- [ ] クラウドドライブ

> 解説：localStorage はユーザー自身のブラウザに保存され、サーバー側ではありません。

**11. ユーザーがフォームに入力した内容を読めるのは、次のどのイベントですか？**
- [x] `input` イベント（または `input.value` を読む）
- [ ] `click` イベントなら必ず読める
- [ ] `keydown` でないと値は取れない

> 解説：input イベントはユーザーが入力したときに発生し、event.target.value で現在の値を取得できます。

**12. 非同期のコードで、`try／catch` は `await` のエラーを捕まえられますか？**
- [x] はい。await が失敗するとエラーを投げるので、try／catch が受け取れる
- [ ] いいえ。.then しか使えない
- [ ] 数値型のときだけできる

> 解説：async 関数の中で失敗した Promise を await するとエラーが投げられ、try／catch で捕まえられます。
:::
