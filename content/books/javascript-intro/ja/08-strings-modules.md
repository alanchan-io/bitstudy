---
title: '文字列・正規表現・モジュール'
order: 8
level: 2
minutes: 22
summary: '文字列のよく使うメソッドと正規表現の入門を学び、import／export のモジュールを理解し、try／catch でエラーを上手に処理します。'
---

:::note[📌 この章のポイント]
文字のデータは、ほとんどどのプログラムにも出てきます。この章ではまず文字列のよく使うメソッドを学び、次に「文字のパターンを比べる」正規表現を知り、それからプログラムをファイルに分ける（モジュール）方法を学び、最後に `try`／`catch` でエラーになりそうな場面に備える方法を身につけます。
:::

## 8-1 文字列のよく使うメソッド

文字列（string）は不変です。どの文字列メソッドも元の文字列を書き換えず、新しい文字列を返します。

```js
const text = "  Hello, JavaScript!  ";

console.log(text.length);            // 23（前後の空白を含む）
console.log(text.trim());            // "Hello, JavaScript!"（前後の空白を取り除く）
console.log(text.trim().toUpperCase()); // "HELLO, JAVASCRIPT!"
console.log(text.trim().toLowerCase()); // "hello, javascript!"
```

よく使う文字列メソッドは次のとおりです：

| メソッド | 働き | 例 |
| --- | --- | --- |
| `length` | 文字列の長さ | `"abc".length` → 3 |
| `trim()` | 前後の空白を取り除く | `"  hi  ".trim()` → `"hi"` |
| `toUpperCase()` | 大文字に変換 | `"hi".toUpperCase()` → `"HI"` |
| `toLowerCase()` | 小文字に変換 | `"HI".toLowerCase()` → `"hi"` |
| `includes(s)` | ある文字列を含むかどうか | `"hello".includes("ell")` → true |
| `startsWith(s)`／`endsWith(s)` | 先頭／末尾がその文字列かどうか | `"hello".startsWith("he")` → true |
| `indexOf(s)` | 最初に現れる位置（見つからなければ -1） | `"hello".indexOf("l")` → 2 |
| `slice(a, b)` | 一部の文字列を取り出す | `"hello".slice(1, 4)` → `"ell"` |
| `split(sep)` | 区切り文字で配列に分ける | `"a,b".split(",")` → `["a", "b"]` |
| `replace(a, b)` | 最初に一致した部分を置き換える | `"a-a".replace("a", "b")` → `"b-a"` |
| `replaceAll(a, b)` | すべて置き換える | `"a-a".replaceAll("a", "b")` → `"b-b"` |
| `repeat(n)` | n 回繰り返す | `"ha".repeat(3)` → `"hahaha"` |
| `padStart(n, s)` | 前を文字で埋めて長さ n にする | `"7".padStart(3, "0")` → `"007"` |

```js
const fruits = "りんご,バナナ,みかん";
const list = fruits.split(",");
console.log(list);            // ['りんご', 'バナナ', 'みかん']
console.log(list.join("、 ")); // りんご、 バナナ、 みかん

const line = "ユーザー: 小明";
console.log(line.startsWith("ユーザー:"));   // true
console.log(line.replace("小明", "小華")); // ユーザー: 小華
```

インデックスで文字を取り出すこともできます：

```js
const word = "JavaScript";
console.log(word[0]);     // J
console.log(word.at(-1)); // t（最後の 1 文字）
```

:::tip[💡 ヒント]
ユーザーが入力したものを扱うときは、先に `trim()` してから比べると、余分な空白が入っているだけで「等しくない」と誤判定されるのを防げます。たとえば `name.trim() === "小明"`。
:::

:::warning[⚠️ よくある間違い]
文字列は不変です。`str.toUpperCase();` だけでは `str` は変わりません。`str = str.toUpperCase();` と書くか、戻り値を使います。
:::

:::example[📝 例題 1：入力を整える]
**問題**：ユーザーが `"  小明  "` と入力しました。空白を取り除いて小文字に変換し、変数に保存してから表示してください。

**手順**：

1. まず `trim()` で前後の空白を取り除く。
2. 次に `toLowerCase()` を使う。
3. メソッドは新しい値を返すので、変数に戻して保存する。

**解答**：

```js
let name = "  小明  ";
name = name.trim().toLowerCase();
console.log(name);   // 小明
```
:::

:::example[📝 例題 2：日付を取り出す]
**問題**：文字列 `"2026-12-16"` は `-` で区切られています。`split` を使って年、月、日の 3 つの部分を取り出してください。

**手順**：

1. `split("-")` で配列に分ける。
2. インデックス 0、1、2 で各部分を取り出す。
3. 結果を表示する。

**解答**：

```js
const date = "2026-12-16";
const [year, month, day] = date.split("-");
console.log(year, month, day);   // 2026 12 16
```
:::

:::quiz[🧠 小テスト 8-1]
**1. `"  hello  ".trim()` の結果は何ですか？**
- [x] `"hello"`
- [ ] `"  hello"`
- [ ] `"hello  "`

> 解説：trim() は文字列の先頭と末尾の空白を取り除きます。

**2. `"a,b,c".split(",")` の結果は何ですか？**
- [x] `["a", "b", "c"]`
- [ ] `"a b c"`
- [ ] `["a,b,c"]`

> 解説：split() は指定した区切り文字で切り分け、配列を返します。

**3. `"hello".indexOf("z")` の結果は何ですか？**
- [x] `-1`
- [ ] `0`
- [ ] `undefined`

> 解説：indexOf は見つからないとき -1 を返します。

**4. `"7".padStart(3, "0")` の結果は何ですか？**
- [x] `"007"`
- [ ] `"700"`
- [ ] `"0"`

> 解説：padStart は文字列の前に指定した文字を、長さが 3 になるまで補います。
:::

## 8-2 正規表現入門

**正規表現**（regular expression、略して regex）は「文字のパターン」を表す文法です。文字列が決まった形式に合うかを確かめたり、合う部分を見つけたり置き換えたりするのに使えます。

パターンを 2 つのスラッシュで囲みます：

```js
const pattern = /^[0-9]+$/;
console.log(pattern.test("12345"));   // true
console.log(pattern.test("12a45"));   // false
```

`/^[0-9]+$/` の意味は「文字列全体がすべて数字で、しかも 1 文字以上」です。

よく使う記号をまとめると次のとおりです：

| 記号 | 意味 | 例 |
| --- | --- | --- |
| `.` | 任意の 1 文字 | `a.c` は abc、a1c に一致 |
| `\d` | 数字 1 つ（0–9） | `\d\d` は 12 に一致 |
| `\w` | 英字、数字、アンダースコア | `\w+` は hello に一致 |
| `\s` | 空白文字 | `a\sb` は `a b` に一致 |
| `+` | 直前の項目が 1 回以上 | `\d+` は 123 に一致 |
| `*` | 直前の項目が 0 回以上 | `ab*` は a、ab、abbb に一致 |
| `?` | 直前の項目が 0 回か 1 回 | `a?b` は b、ab に一致 |
| `{3}`／`{2,4}` | 指定した回数／範囲 | `\d{4}` は 2026 に一致 |
| `^`／`$` | 文字列の先頭／末尾 | `^A` は A で始まることを表す |
| `[abc]` | かっこ内のどれか 1 文字 | `[aeiou]` は母音に一致 |
| `[^abc]` | かっこ内以外の文字 | `[^0-9]` は数字以外を表す |
| `\|` | または | `cat\|dog` は cat または dog に一致 |
| `i` フラグ | 大文字と小文字を区別しない | `/hello/i` |

いくつか実際の例を見てみましょう：

```js
// 4 桁の数字かどうかをチェックする
console.log(/^\d{4}$/.test("2026"));   // true
console.log(/^\d{4}$/.test("26"));     // false

// email の基本的な形式をチェックする
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
console.log(emailPattern.test("mei@example.com"));   // true
console.log(emailPattern.test("mei@example"));       // false

// すべての数字を置き換える
console.log("a1b2c3".replace(/\d/g, "#"));   // a#b#c#
```

`g` フラグは「グローバル」、つまり最初の 1 か所だけでなく、一致するすべての場所を探すという意味です。`replace` と `replaceAll` はどちらも正規表現と組み合わせて使えます。`match` なら一致した内容を取り出せます：

```js
const text = "電話：0912-345-678";
const numbers = text.match(/\d+/g);
console.log(numbers);   // ['0912', '345', '678']
```

:::tip[💡 ヒント]
正規表現は丸暗記しなくて大丈夫です。まずは「形式のチェック」から使ってみましょう：数字 `/^\d+$/`、英数字 `/^[A-Za-z0-9]+$/`、email `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`。ブラウザのコンソールで `pattern.test("文字列")` とすれば、すぐに試せます。
:::

:::warning[⚠️ よくある間違い]
正規表現がゆるすぎても厳しすぎても、よくあることです。たとえば `/^\d+$/` で電話番号を判定すると、`-` を含む書き方は弾かれてしまいます。求めているのが「完璧な検証」ではなく「形式のチェック」なら、まずはシンプルで読みやすいパターンから始めましょう。
:::

:::example[📝 例題 1：数字かどうかをチェック]
**問題**：`"12a"` と `"1234"` が「すべて数字」かどうかを判定してください。

**手順**：

1. `^\d+$` で「文字列全体が数字で、少なくとも 1 文字」を表す。
2. `"12a"` には a が含まれる → `false`。
3. `"1234"` はすべて数字 → `true`。

**解答**：

```js
const isDigits = /^\d+$/;
console.log(isDigits.test("12a"));    // false
console.log(isDigits.test("1234"));   // true
```
:::

:::example[📝 例題 2：空白をカンマに変える]
**問題**：文字列 `"りんご バナナ みかん"` は空白で区切られています。カンマ区切りに変えてください。

**手順**：

1. 正規表現 `/\s+/` で「1 つ以上の空白」を表す。
2. `replace` で `","` に置き換える。
3. 結果は `"りんご,バナナ,みかん"`。

**解答**：

```js
const text = "りんご バナナ みかん";
console.log(text.replace(/\s+/g, ","));   // りんご,バナナ,みかん
```
:::

:::quiz[🧠 小テスト 8-2]
**1. 正規表現 `/^\d+$/` は何を表しますか？**
- [x] 文字列全体がすべて数字で、少なくとも 1 文字
- [ ] 文字列にナンバープレートの形式が含まれている
- [ ] 数字で始まっていればよい

> 解説：^ は先頭、$ は末尾、\d+ は 1 文字以上の数字を表すので、文字列全体が数字でなければなりません。

**2. `/abc/.test("xabcy")` の結果は何ですか？**
- [x] `true`
- [ ] `false`
- [ ] `"abc"`

> 解説：^ と $ を使っていないときは、文字列に abc が含まれていれば一致します。

**3. `"a1b2".replace(/\d/g, "#")` の結果は何ですか？**
- [x] `"a#b#"`
- [ ] `"a#b2"`
- [ ] `"a1b2"`

> 解説：g フラグはグローバルを表し、すべての数字が # に置き換わります。

**4. 「1 つの数字」を表す記号はどれですか？**
- [x] `\d`
- [ ] `\w`
- [ ] `\s`

> 解説：\d は数字 0–9、\w は英字・数字・アンダースコア、\s は空白を表します。
:::

## 8-3 モジュール：import と export

プログラムが大きくなるほど、すべてを 1 つのファイルに置いておくと保守が難しくなります。**モジュール**（module）を使えば、プログラムを複数のファイルに分け、共有したい関数や変数を `export` で「エクスポート」し、`import` で「インポート」できます。

まず `math.js` というファイルを作ります：

```js
// math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14;
```

別のファイル `main.js` で使ってみます：

```js
// main.js
import { add, PI } from "./math.js";

console.log(add(2, 3));   // 5
console.log(PI);          // 3.14
```

- 2 つのファイルは同じフォルダに置き、パス `./math.js` には `.js` を含めます。
- `import * as math from "./math.js"` を使えば、あとから `math.add()`、`math.PI` として使えます。
- 名前を変えたいときは `as` を使います：`import { add as plus } from "./math.js"`。

**デフォルトエクスポート（default export）**：1 つのモジュールにデフォルトエクスポートは 1 つだけです。

```js
// greet.js
export default function greet(name) {
  return `こんにちは、${name}`;
}
```

```js
// main.js
import greet from "./greet.js";
console.log(greet("小明"));
```

Web ページでモジュールを使うときは、`<script>` に `type="module"` を付けます。Node.js で実行するときは、ファイル名に `.mjs` を使うか、`package.json` に `"type": "module"` を追加することがおすすめです。

:::tip[💡 ヒント]
インポートするときは、必ず `./` と `.js` を含めた完全な相対パスを書きましょう。ブラウザでも Node.js でも問題なく動き、間違いも起こりにくくなります。
:::

:::warning[⚠️ よくある間違い]
`export` した関数は `import { 名前 }` でインポートします。`export default` のときは、好きな名前でそのまま `import 名前` と書けます。両方を使うとき（`import greet, { add } from "./greet.js"`）は、デフォルトエクスポートの名前を前に書きます。
:::

:::example[📝 例題 1：関数をエクスポートする]
**問題**：`double(n)` を `utils.js` からエクスポートし、`main.js` でインポートして `double(5)` を呼び出してください。

**手順**：

1. `utils.js` に `export function double(n) { return n * 2; }` と書く。
2. `main.js` に `import { double } from "./utils.js";` と書く。
3. 呼び出して結果 10 を表示する。

**解答**：

```js
// utils.js
export function double(n) {
  return n * 2;
}

// main.js
import { double } from "./utils.js";
console.log(double(5));   // 10
```
:::

:::example[📝 例題 2：デフォルトエクスポート]
**問題**：`formatPrice(price)` を default export でエクスポートし、別のファイルで使ってください。

**手順**：

1. `export default function formatPrice(price) { return `$${price}`; }`。
2. インポートするときは波かっこを付けない：`import formatPrice from "./format.js";`。
3. 呼び出して結果を見る。

**解答**：

```js
// format.js
export default function formatPrice(price) {
  return `$${price}`;
}

// main.js
import formatPrice from "./format.js";
console.log(formatPrice(99));   // $99
```
:::

:::quiz[🧠 小テスト 8-3]
**1. 関数をエクスポートして別のファイルから使えるようにするには、どのキーワードを使いますか？**
- [x] `export`
- [ ] `import`
- [ ] `share`

> 解説：export はエクスポートに使います。import はインポートする側で使います。

**2. `export function add()` をインポートするとき、正しい書き方はどれですか？**
- [x] `import { add } from "./math.js";`
- [ ] `import add from "./math.js";`
- [ ] `include add from "./math.js";`

> 解説：名前付きエクスポートは波かっこを付けてインポートします。

**3. default export について、正しい説明はどれですか？**
- [x] 1 つのモジュールに default export は 1 つだけ
- [ ] 1 つのモジュールに default export をいくつも書ける
- [ ] default export に export キーワードは要らない

> 解説：デフォルトエクスポートは 1 つだけで、インポートするときは波かっこを付けません。

**4. HTML で import／export を使うコードを書くとき、`<script>` タグに何を付けますか？**
- [x] `type="module"`
- [ ] `type="text/javascript"`
- [ ] `async`

> 解説：モジュール構文を使うには、script タグに type="module" を付ける必要があります。
:::

## 8-4 エラー処理：try／catch

「起こるかもしれない」エラーもあります。たとえば、ユーザーが JSON ではない文字列を入力したり、ネットワークが切れたりする場合です。プログラム全体を止めてしまう代わりに、備えを用意しておけます。それが **try／catch** です。

```js
try {
  const data = JSON.parse("{ JSON ではない }");
  console.log(data);
} catch (error) {
  console.log("解析に失敗：", error.message);
}
```

- `try { }` の中には「エラーになるかもしれない」プログラムを書きます。
- エラーが起きた瞬間に、プログラムはすぐ `catch (error) { }` へ飛びます。`error` はエラーオブジェクトです。
- `error.name` はエラーの種類（たとえば `SyntaxError`）、`error.message` はエラーメッセージです。

自分でエラーを投げることもできます：`throw new Error("メッセージ")`。

```js
function divide(a, b) {
  if (b === 0) {
    throw new Error("除数は 0 にできません");
  }
  return a / b;
}

try {
  console.log(divide(10, 2));   // 5
  console.log(divide(10, 0));   // この行でエラーが投げられ、catch へ飛ぶ
} catch (error) {
  console.log(error.message);   // 除数は 0 にできません
}
```

`finally` ブロックは、エラーの有無に関係なく実行されます。「後片付け」の作業（ファイルを閉じる、読み込み中のアイコンを隠す）によく使われます：

```js
try {
  console.log("開始");
} catch (error) {
  console.log("エラー");
} finally {
  console.log("必ず実行される");
}
```

:::tip[💡 ヒント]
`catch (error)` の中で何もしないのはやめましょう（空の catch はエラーを隠してしまいます）。少なくとも `console.log(error.message)` を出すか、ユーザーにメッセージを表示しましょう。
:::

:::warning[⚠️ よくある間違い]
`throw new Error("x")` で投げたエラーが `try` で囲まれていないと、プログラム全体が止まってしまいます。すべてのエラーを try で囲めばよいわけではありません。プログラムの論理の誤りは直すべきで、「外部のデータ」や「失敗が予想される操作」のときにだけ try を使うのが適切です。
:::

:::example[📝 例題 1：安全な JSON 解析]
**問題**：JSON を解析できる `safeParse(text)` 関数を書いてください。失敗したら `null` を返します。

**手順**：

1. `JSON.parse(text)` を `try` で囲む。
2. 成功したら解析結果を `return` する。
3. `catch` の中で `return null` する。

**解答**：

```js
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}
console.log(safeParse('{"a":1}'));    // { a: 1 }
console.log(safeParse("oops"));       // null
```
:::

:::example[📝 例題 2：エラーメッセージを確認する]
**問題**：`JSON.parse("{oops}")` はどんなエラーを投げますか？ `try／catch` を使ってエラーの種類とメッセージを表示してください。

**手順**：

1. `try` の中で `JSON.parse("{oops}")` を実行する。
2. `catch (error)` の中で `error.name` と `error.message` を表示する。
3. エラーの種類は `SyntaxError`。

**解答**：

```js
try {
  JSON.parse("{oops}");
} catch (error) {
  console.log(error.name);     // SyntaxError
  console.log(error.message);
}
```
:::

:::quiz[🧠 小テスト 8-4]
**1. try／catch の用途は何ですか？**
- [x] 起こりうるエラーを捕まえ、プログラム全体が止まるのを防ぐ
- [ ] プログラムの速度を上げる
- [ ] 関数をアロー関数に変える

> 解説：try の中でエラーが起きると catch へ飛び、プログラムがきちんと対処できます。

**2. `catch (error)` の中で、エラーメッセージはエラーオブジェクトのどのプロパティにありますか？**
- [x] `error.message`
- [ ] `error.text`
- [ ] `error.info`

> 解説：エラーオブジェクトには name や message などのプロパティがあり、メッセージは message にあります。

**3. `throw new Error("除数は 0 にできません");` の働きは何ですか？**
- [x] 自分からエラーを投げる
- [ ] 警告メッセージを表示してから続ける
- [ ] 変数を 0 にする

> 解説：throw は今の実行を中断し、エラーを上の catch に渡します。

**4. エラーの有無に関係なく実行されるブロックはどれですか？**
- [x] `finally`
- [ ] `else`
- [ ] `default`

> 解説：finally は例外が起きても起きなくても実行されます。
:::

:::try[🧪 やってみよう]
コンソールに次のプログラムを入力して、出力されるエラーの種類とメッセージを確認し、`"oops"` を正しい JSON `'{"ok":true}'` に変えて結果を見てみましょう：

```js
try {
  const data = JSON.parse("oops");
  console.log(data);
} catch (error) {
  console.log("エラーの種類：", error.name);
  console.log("エラーメッセージ：", error.message);
}
```
:::

:::challenge[🔥 チャレンジ]
`utils.js` を作り（`export` で `toUpper(text)` と `countWords(text)` の 2 つの関数をエクスポート）、`main.js` でインポートして `toUpper("hello")` と `countWords("I love JavaScript")` の結果を出力してください。（1 つのファイルにこの 2 つの関数を書いて呼び出してもかまいません。）
:::

:::key[🔑 キーワード]
**文字列メソッド**：`trim()`、`toUpperCase()`、`split()`、`slice()`、`replace()`、`includes()` など、文字を扱うメソッド。**不変**：文字列メソッドは元の文字列を変えず、新しい文字列を返す。**正規表現**：文字のパターンを表す文法で、`/.../ ` のように書く。**フラグ `g`**：グローバル比較（一致するすべてを探す）。**`test()`**：文字列がパターンに一致するか確かめる。**モジュール**：プログラムを複数のファイルに分ける仕組み。**export／import**：モジュールの中身をエクスポート／インポートする。**default export**：モジュールごとに 1 つだけ書けるデフォルトエクスポート。**try／catch**：エラーを捕まえて処理する文法。**throw**：自分からエラーを投げる。**Error オブジェクト**：`name` と `message` を持つエラー情報。**finally**：エラーの有無に関係なく実行されるブロック。
:::

:::exam[🏆 章末テスト：第 8 章]
**1. `"  hi  ".trim()` の結果は何ですか？**
- [x] `"hi"`
- [ ] `"  hi"`
- [ ] `"hi  "`

> 解説：trim() は前後の空白を取り除きます。

**2. `"hello".toUpperCase()` の結果は何ですか？**
- [x] `"HELLO"`
- [ ] `"hello"`
- [ ] `"Hello"`

> 解説：toUpperCase() は文字列を大文字に変換します。

**3. `"a-b-c".split("-")` の結果は何ですか？**
- [x] `["a", "b", "c"]`
- [ ] `"abc"`
- [ ] `["a-b-c"]`

> 解説：split() は区切り文字で切り分け、配列を返します。

**4. `"hello".slice(1, 3)` の結果は何ですか？**
- [x] `"el"`
- [ ] `"ell"`
- [ ] `"he"`

> 解説：slice(1, 3) はインデックス 1 から 2 まで（3 は含まない）を取り出すので "el" です。

**5. 正規表現の `\d` は何を表しますか？**
- [x] 1 つの数字
- [ ] 1 つの空白
- [ ] 1 つの英字

> 解説：\d は 0 から 9 までの数字を表します。

**6. 正規表現の `+` はどういう意味ですか？**
- [x] 直前の項目が 1 回以上現れる
- [ ] 必ずちょうど 1 回だけ現れる
- [ ] 足し算という意味

> 解説：+ は量詞で、直前の項目が 1 回以上繰り返されることを表します。

**7. `/^\w+$/` は何をチェックするのに使えますか？**
- [x] 文字列全体が英字・数字・アンダースコアだけ
- [ ] 文字列がスペースだけ
- [ ] 文字列が空である

> 解説：\w は英字・数字・アンダースコアで、^ と $ は文字列全体を表します。

**8. 関数をエクスポートする書き方はどれですか？**
- [x] `export function add(a, b) { return a + b; }`
- [ ] `import function add(a, b) {}`
- [ ] `function export add(a, b) {}`

> 解説：export を宣言の前に付けるとエクスポートできます。

**9. `import { PI } from "./math.js";` の波かっこは何を表しますか？**
- [x] 名前付きエクスポートのメンバーをインポートする
- [ ] デフォルトエクスポートをインポートする
- [ ] ファイル全体をインポートする

> 解説：波かっこは名前付きエクスポートに使います。default export をインポートするときは波かっこを付けません。

**10. try／catch の中で、エラーメッセージはどこにありますか？**
- [x] `error.message`
- [ ] `error.value`
- [ ] `error.result`

> 解説：catch が受け取るエラーオブジェクトでは、メッセージは message プロパティにあります。

**11. `finally` ブロックはいつ実行されますか？**
- [x] エラーが起きても起きなくても実行される
- [ ] エラーが起きたときだけ実行される
- [ ] 成功したときだけ実行される

> 解説：finally は必ず実行され、後片付けによく使われます。

**12. 次のうち、自分からエラーを投げる行はどれですか？**
- [x] `throw new Error("0 にはできない");`
- [ ] `catch new Error("0 にはできない");`
- [ ] `error("0 にはできない");`

> 解説：throw と new Error を組み合わせると、自分からエラーを作って投げられます。
:::
