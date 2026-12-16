---
title: 'オブジェクト：名前でデータを整理する'
order: 7
level: 2
minutes: 22
summary: 'オブジェクトを使って関連するデータをまとめ、プロパティの参照と変更、メソッドと this の使い方を学び、分割代入・スプレッド構文・JSON・オプショナルチェーンも知ります。'
---

:::note[📌 この章のポイント]
人には名前、年齢、email がありますが、三つの別々の変数に入れるとすぐにごちゃごちゃになります。**オブジェクト**（object）を使えば、関連するデータを一つの入れ物にまとめ、名前（キー）で取り出せます。この章ではオブジェクトの参照、メソッドと `this`、そして分割代入・スプレッド・JSON などの実用的なテクニックを学びます。
:::

## 7-1 オブジェクトの基本

**オブジェクト**は波かっこ `{}` で作ります。中身は「キー（key）と値（value）」の組み合わせで、これを**プロパティ**（property）と呼びます：

```js
const person = {
  name: "小明",
  age: 20,
  city: "台北",
};

console.log(person.name);      // 小明
console.log(person["age"]);    // 20
console.log(person);           // { name: '小明', age: 20, city: '台北' }
```

プロパティを参照する方法は二つあります：

| 方法 | 書き方 | いつ使うか |
| --- | --- | --- |
| ドット記法 | `person.name` | プロパティ名が決まっているとき |
| 角かっこ | `person["name"]` | プロパティ名が変数に入っているとき、または特殊な文字を含むとき |

```js
const key = "age";
console.log(person[key]);   // 20（変数の値をプロパティ名として使う）
```

**プロパティの追加と変更**：

```js
person.age = 21;              // 変更
person.email = "a@b.com";     // 追加
console.log(person);
delete person.city;           // 削除
console.log(person);
```

**ネストしたオブジェクト**：プロパティの中身は、別のオブジェクトや配列でもかまいません。

```js
const student = {
  name: "小美",
  scores: [90, 85, 78],
  contact: {
    email: "mei@example.com",
    phone: "0900-000-000",
  },
};

console.log(student.contact.email);   // mei@example.com
console.log(student.scores[1]);       // 85
console.log(student.name);            // 小美
```

オブジェクトと配列の違い：**配列は順番（インデックス）でデータを取り、オブジェクトは名前（キー）でデータを取ります**。あるプロパティがあるかどうかわからないときは、`in` で調べられます：

```js
console.log("name" in student);   // true
console.log("address" in student); // false
```

:::tip[💡 ヒント]
プロパティ名が変数で決まる場合は角かっこを使います：`person[fieldName]`。プロパティ名にスペースやハイフンが含まれる場合（例：`"full name"`）も、角かっこでしか書けません：`person["full name"]`。
:::

:::warning[⚠️ よくある間違い]
存在しないプロパティを読んでもエラーにはならず、`undefined` が返ります：`person.height` は `undefined` です。そのまま `.length` などの操作を続けると、`TypeError` になります。
:::

:::example[📝 例題 1：作成と読み取り]
**問題**：`book` オブジェクトを作り、`title`（"JavaScript 入門"）、`pages`（320）、`author`（"Alan"）の三つのプロパティを持たせ、書名とページ数を表示してください。

**手順**：

1. 波かっこでオブジェクトを作り、プロパティ名と値をコロンで区切る。
2. `book.title` で書名を取得する。
3. `book.pages` でページ数を取得する。

**解答**：

```js
const book = { title: "JavaScript 入門", pages: 320, author: "Alan" };
console.log(book.title);   // JavaScript 入門
console.log(book.pages);   // 320
```
:::

:::example[📝 例題 2：プロパティの変更と追加]
**問題**：`person` の年齢を 21 に変更し、`email` プロパティを追加し、最後に `city` を削除してください。

**手順**：

1. `person.age = 21;` で変更する。
2. `person.email = "ming@example.com";` で追加する。
3. `delete person.city;` で削除する。

**解答**：

```js
const person = { name: "小明", age: 20, city: "台北" };
person.age = 21;
person.email = "ming@example.com";
delete person.city;
console.log(person);   // { name: '小明', age: 21, email: 'ming@example.com' }
```
:::

:::quiz[🧠 小テスト 7-1]
**1. `const p = { a: 1, b: 2 };` のとき、`p.b` は何ですか？**
- [x] `2`
- [ ] `1`
- [ ] `undefined`

> 解説：p.b はキー b の値を取り出すので、2 です。

**2. オブジェクトの中で変数 `key` が指すプロパティを取得する方法は、次のどれですか？**
- [x] `obj[key]`
- [ ] `obj.key` は必ず変数の値に対応する
- [ ] `obj(key)`

> 解説：角かっこは変数の値をプロパティ名として扱います。obj.key は固定の名前 "key" を指します。

**3. オブジェクトに存在しないプロパティを読むと、何が得られますか？**
- [x] `undefined`
- [ ] すぐにエラーが出る
- [ ] `null`

> 解説：存在しないプロパティを読むと undefined が返り、読んだ時点でエラーにはなりません。

**4. オブジェクトと配列の最も大きな違いは何ですか？**
- [x] 配列はインデックス（順番）で、オブジェクトは名前（キー）でデータを取る
- [ ] 配列には文字列を入れられない
- [ ] オブジェクトは変更できない

> 解説：配列はインデックスの位置、オブジェクトはキーの名前で取り出します。これが両者の根本的な違いです。
:::

## 7-2 オブジェクトとメソッド、this

オブジェクトにはデータだけでなく関数も入れられます。オブジェクトに入れた関数を**メソッド**（method）と呼びます：

```js
const counter = {
  count: 0,
  increment() {
    this.count++;
    return this.count;
  },
};

console.log(counter.increment());   // 1
console.log(counter.increment());   // 2
console.log(counter.count);         // 2
```

`increment() { ... }` は `increment: function () { ... }` の省略形です。

メソッドの中では、`this` は「このメソッドを呼び出したオブジェクト」を表します：

```js
const user = {
  name: "小明",
  introduce() {
    return `私は ${this.name}`;
  },
};
console.log(user.introduce());   // 私は 小明
```

**注意：アロー関数には自分の `this` がありません**：オブジェクトの中でアロー関数をメソッドとして書くと、`this` はそのオブジェクトを指しません：

```js
const bad = {
  name: "小明",
  introduce: () => `私は ${this.name}`,   // この this は bad ではない
};
console.log(bad.introduce());   // 私は undefined
```

なので：**オブジェクトのメソッドは一般の関数（またはメソッドの省略記法）で書き、アロー関数は使わないでください。**

:::tip[💡 ヒント]
メソッドの中で小さな関数がもう一つ必要なとき（例えば `forEach` の中）は、外側で先に `const self = this;` と保存するか、アロー関数をそのまま使います（アロー関数は外側のメソッドの `this` を引き継ぎます）。
:::

:::warning[⚠️ よくある間違い]
メソッドを単独で取り出して呼び出すと `this` を失います：`const fn = counter.increment; fn();` はエラーになるか `undefined` になります。オブジェクトと一緒に呼び出しましょう：`counter.increment()`。
:::

:::example[📝 例題 1：自己紹介するメソッド]
**問題**：`student` オブジェクトを作り、`name` と `score` を持たせ、`report()` というメソッドが「小明さんは 90 点を取りました」を返すようにしてください。

**手順**：

1. オブジェクトに `name` と `score` を入れる。
2. メソッドの省略記法で `report() { ... }` を書く。
3. メソッドの中で `this.name` と `this.score` を使う。

**解答**：

```js
const student = {
  name: "小明",
  score: 90,
  report() {
    return `${this.name}さんは ${this.score} 点を取りました`;
  },
};
console.log(student.report());   // 小明さんは 90 点を取りました
```
:::

:::example[📝 例題 2：なぜ undefined と表示されるのか？]
**問題**：次のプログラムは「私は undefined」と表示します。問題はどこにあるでしょうか？

```js
const user = {
  name: "小美",
  introduce: () => `私は ${this.name}`,
};
console.log(user.introduce());
```

**手順**：

1. `introduce` はアロー関数で書かれている。
2. アロー関数には自分の `this` がなく、外側（グローバル）の `this` を使う。
3. グローバルの `this` には `name` プロパティがない → `undefined`。

**解答**：`introduce` を一般のメソッドに変えます：`introduce() { return \`私は ${this.name}\`; }`。
:::

:::quiz[🧠 小テスト 7-2]
**1. オブジェクトのメソッドの中で、`this` は何を表しますか？**
- [x] このメソッドを呼び出したオブジェクト
- [ ] この関数そのもの
- [ ] ブラウザーのアドレス

> 解説：メソッドの中では、this は「メソッドを呼び出したオブジェクト」を指します。

**2. 次のうち、オブジェクトのメソッドとして適切な書き方はどれですか？**
- [x] `name() { return this.name; }`
- [ ] `name: () => this.name`
- [ ] `name = this.name`

> 解説：アロー関数には自分の this がないので、オブジェクトのメソッドには向きません。

**3. `const counter = { count: 0, inc() { this.count++; return this.count; } };` で `counter.inc()` を 2 回呼んだあと、`counter.count` はいくつですか？**
- [x] `2`
- [ ] `1`
- [ ] `0`

> 解説：inc を呼ぶたびにオブジェクトの count が 1 増えるので、2 回後は 2 です。

**4. メソッドを単独で取り出して呼び出すと、なぜエラーになることがありますか？**
- [x] もとの this の参照先を失うから
- [ ] メソッドが自動で削除されるから
- [ ] オブジェクトが配列になるから

> 解説：this は「どう呼び出すか」で決まります。単独で呼び出すと、this はもとのオブジェクトを指さなくなります。
:::

## 7-3 分割代入、スプレッド、オプショナルチェーン

**オブジェクトの分割代入**：オブジェクトのプロパティを一度に取り出して変数に入れます。

```js
const user = { name: "小明", age: 20, city: "台北" };
const { name, age } = user;
console.log(name);   // 小明
console.log(age);    // 20
```

名前を変えたり、既定値を設定したりもできます：

```js
const { name: userName, city = "未記入" } = user;
console.log(userName);   // 小明
```

関数の引数にも分割代入が使えます：

```js
function greet({ name, age }) {
  return `${name}さんは ${age} 歳`;
}
console.log(greet({ name: "小華", age: 18 }));   // 小華さんは 18 歳
```

**オブジェクトのスプレッド**：オブジェクトのプロパティをコピーしたり、複数のオブジェクトをまとめたりします。

```js
const base = { name: "小明", age: 20 };
const copy = { ...base, city: "台北" };
console.log(copy);   // { name: '小明', age: 20, city: '台北' }

const merged = { ...base, age: 21 };   // 後ろのプロパティが前のものを上書きする
console.log(merged.age);   // 21
```

**オブジェクトのキーと値のたどり方**：`Object.keys()`、`Object.values()`、`Object.entries()`。

```js
const scores = { 国語: 85, 数学: 92, 英語: 78 };
console.log(Object.keys(scores));    // ['国語', '数学', '英語']
console.log(Object.values(scores));  // [85, 92, 78]

for (const [subject, score] of Object.entries(scores)) {
  console.log(`${subject}: ${score}`);
}
```

**オプショナルチェーン `?.`**：`null` や `undefined` に出会ったら、エラーを出さずに安全に止まります。

```js
const student = { name: "小美", contact: null };
console.log(student.contact?.email);   // undefined（エラーにならない）
```

**null 合体演算子 `??`**：左辺が `null` または `undefined` のときだけ右辺の値を使います（`||` と違い、`0` と `""` は置き換えられません）。

```js
const count = 0;
console.log(count || 5);   // 5（0 は falsy なので置き換えられる）
console.log(count ?? 5);   // 0（0 は null/undefined ではないので残る）
```

:::tip[💡 ヒント]
「データがないかもしれない」API のレスポンスを扱うときによく使う書き方が `data?.items ?? []` です。あれば `data.items`、なければ空の配列を使うので、後続のエラーを防げます。
:::

:::warning[⚠️ よくある間違い]
分割代入で `const { name } = user;` と書いたとき、`user` が `undefined` なら `TypeError` になります。オブジェクトがあるかわからないときは、先に `?.` を使うか、既定値を付けましょう：`const { name } = user ?? {};`。
:::

:::example[📝 例題 1：分割代入と既定値]
**問題**：オブジェクト `{ name: "阿明" }` には `age` プロパティがありません。分割代入で `name` と `age` を取り出し、`age` の既定値を 18 にしてください。

**手順**：

1. `const { name, age = 18 } = user;` と書く。
2. `age` プロパティがないので、既定値の 18 が使われる。
3. 二つの変数を表示する。

**解答**：

```js
const user = { name: "阿明" };
const { name, age = 18 } = user;
console.log(name);   // 阿明
console.log(age);    // 18
```
:::

:::example[📝 例題 2：深いデータを安全に読む]
**問題**：`const data = { user: null };` のとき、エラーを出さずに `data.user.name` を取得してください。

**手順**：

1. `data.user` は `null`。
2. `data.user.name` をそのまま書くと TypeError になる。
3. オプショナルチェーンを使う：`data.user?.name` で `undefined` が得られる。

**解答**：

```js
const data = { user: null };
console.log(data.user?.name);   // undefined
```
:::

:::quiz[🧠 小テスト 7-3]
**1. `const { a, b } = { a: 1, b: 2 };` のあと、`a + b` はいくつですか？**
- [x] `3`
- [ ] `12`
- [ ] `undefined`

> 解説：分割代入で a は 1、b は 2 になり、足すと 3 です。

**2. 次のうち、`null` でも安全なプロパティの参照になるのはどれですか？**
- [x] `obj?.name`
- [ ] `obj?.name` と `obj.name` はまったく同じ
- [ ] `obj..name`

> 解説：`?.` は obj が null または undefined のとき、エラーではなく undefined を返します。

**3. `const x = 0; console.log(x ?? 10);` の結果は何ですか？**
- [x] `0`
- [ ] `10`
- [ ] `null`

> 解説：?? は左辺が null または undefined のときだけ右辺を使います。0 は残ります。

**4. `{ ...a, b: 2 }` は何をしますか？**
- [x] a のプロパティをコピーして b を加える
- [ ] a を配列に変える
- [ ] a のプロパティを削除する

> 解説：オブジェクトのスプレッドは a のすべてのプロパティを新しいオブジェクトにコピーし、そこに b を加えます。
:::

## 7-4 JSON とオブジェクトの配列

現実のプログラムでは、オブジェクトが配列の中に入り、「一件一件のデータ」になることがよくあります。これを**オブジェクトの配列**と呼び、API が返すデータでもっともよくある形式でもあります：

```js
const students = [
  { name: "小明", score: 82 },
  { name: "小華", score: 58 },
  { name: "小美", score: 91 },
];

console.log(students[0].name);   // 小明
console.log(students.map((s) => s.score));   // [82, 58, 91]

const passed = students.filter((s) => s.score >= 60);
console.log(passed.length);   // 2
```

**JSON** はネットワークでデータをやり取りするためのテキスト形式で、JavaScript のオブジェクトに似ていますが、規格はもっと厳しくなっています：キーは必ず二重引用符、コメントは不可、関数も不可。JavaScript には相互に変換する二つのメソッドがあります：

```js
const data = { name: "小明", scores: [90, 80] };

const text = JSON.stringify(data);
console.log(text);   // {"name":"小明","scores":[90,80]}

const back = JSON.parse(text);
console.log(back.name);   // 小明
```

**オブジェクトの配列から「あるフィールド」を取り出すよくある書き方**：

```js
const names = students.map((s) => s.name);          // ["小明", "小華", "小美"]
const top = [...students].sort((a, b) => b.score - a.score)[0];
console.log(top.name);   // 小美

const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);    // 77
```

:::tip[💡 ヒント]
ブラウザーの古いデータ（例えば `localStorage`）から読み込んだものは JSON 文字列です。`JSON.parse()` でオブジェクトに戻してから使うのを忘れないように。保存するときは `JSON.stringify()` を使います（第 10 章で使います）。
:::

:::warning[⚠️ よくある間違い]
JSON のキーは必ず二重引用符で囲みます。`'{ name: "小明" }'` は正しい JSON ではなく、`JSON.parse()` は `SyntaxError` になります。正しい書き方は `'{"name":"小明"}'` です。
:::

:::example[📝 例題 1：平均点を出す]
**問題**：`students` 配列を使って平均点を出してください。

**手順**：

1. `reduce` で一人ずつの点数を合計する。初期値は 0。
2. `students.length` で割る。
3. 結果は 77。

**解答**：

```js
const students = [
  { name: "小明", score: 82 },
  { name: "小華", score: 58 },
  { name: "小美", score: 91 },
];
const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);   // 77
```
:::

:::example[📝 例題 2：JSON の往復変換]
**問題**：`{ id: 1, ok: true }` を JSON 文字列にしてから、オブジェクトに戻し、`ok` を表示してください。

**手順**：

1. `JSON.stringify({ id: 1, ok: true })` → `'{"id":1,"ok":true}'`。
2. `JSON.parse()` でオブジェクトに戻す。
3. `ok` プロパティを読む。

**解答**：

```js
const text = JSON.stringify({ id: 1, ok: true });
console.log(text);             // {"id":1,"ok":true}
const obj = JSON.parse(text);
console.log(obj.ok);           // true
```
:::

:::quiz[🧠 小テスト 7-4]
**1. オブジェクトを JSON 文字列に変換するには、どのメソッドを使いますか？**
- [x] `JSON.stringify()`
- [ ] `JSON.parse()`
- [ ] `String()`

> 解説：JSON.stringify() は JavaScript の値を JSON 文字列に変換します。JSON.parse() はその逆です。

**2. 次のうち、正しい JSON はどれですか？**
- [x] `{"name":"小明"}`
- [ ] `{ name: "小明" }`
- [ ] `{name: '小明'}`

> 解説：JSON のキーと文字列にはどちらも二重引用符が必要で、キーの引用符も省略できません。

**3. オブジェクトの配列 `[{ name: "A", score: 60 }, { name: "B", score: 90 }]` を `filter((s) => s.score >= 80)` にかけると、何件残りますか？**
- [x] 1 件
- [ ] 2 件
- [ ] 0 件

> 解説：B の点数 90 だけが >= 80 に当てはまるので、1 件残ります。

**4. `JSON.parse('{"a":1}')` の結果は何ですか？**
- [x] オブジェクト `{ a: 1 }`
- [ ] 文字列 `'{"a":1}'`
- [ ] 数値 1

> 解説：JSON.parse() は JSON 文字列を JavaScript のオブジェクトに戻します。
:::

:::try[🧪 やってみよう]
コンソールに次のプログラムを入力して、分割代入と残余演算子の結果を確認し、`city` を存在しないプロパティに変えると何が得られるか試してみましょう：

```js
const user = { name: "小美", age: 18, city: "台中" };
const { name, ...others } = user;
console.log(name);     // 小美
console.log(others);   // { age: 18, city: '台中' }
```
:::

:::challenge[🔥 チャレンジ]
商品リストがあります：
`const items = [{ name: "ペン", price: 10 }, { name: "ノート", price: 45 }, { name: "消しゴム", price: 8 }];`
`filter` で 10 元以上の商品を探し、`map` で名前を取り出し、`reduce` で全商品の合計金額を計算してください。
:::

:::key[🔑 キーワード]
**オブジェクト**：キーと値でデータを整理する入れ物。**プロパティ**：オブジェクトの中の「キー：値」の組み合わせ。**メソッド**：オブジェクトに入れた関数。**this**：メソッドの中で、呼び出したオブジェクトを指すもの。**分割代入**：`const { a, b } = obj` で複数のプロパティを一度に取り出すこと。**スプレッド構文**：`{ ...obj }` でオブジェクトをコピーしたりまとめたりすること。**Object.keys／values／entries**：オブジェクトのキー、値、キーと値の組み合わせを取得するもの。**オプショナルチェーン `?.`**：null や undefined に出会ったら安全に止まる。**null 合体演算子 `??`**：左辺が null または undefined のときだけ右辺を使う。**JSON**：データをやり取りするテキスト形式。**JSON.stringify**：オブジェクトから文字列へ。**JSON.parse**：文字列からオブジェクトへ。**オブジェクトの配列**：一件一件のオブジェクトからなる配列。
:::

:::exam[🏆 章末テスト：第 7 章]
**1. `const o = { x: 1, y: 2 };` のとき、`o.x` は何ですか？**
- [x] `1`
- [ ] `2`
- [ ] `"x"`

> 解説：o.x はキー x の値を取り出すので、1 です。

**2. オブジェクトにプロパティ `z` を追加する正しい書き方は？**
- [x] `o.z = 3;`
- [ ] `o.z(3);`
- [ ] `add o.z = 3;`

> 解説：ドット記法で新しい名前を指定すれば、プロパティが追加されます。

**3. `o.nothing`（存在しないプロパティ）を読むと何が得られますか？**
- [x] `undefined`
- [ ] プログラムがすぐに終了する
- [ ] `0`

> 解説：存在しないプロパティを読むと undefined が返ります。

**4. オブジェクトのメソッドの中で、`this` は何を表しますか？**
- [x] そのメソッドを呼び出したオブジェクト
- [ ] 関数の名前
- [ ] ブラウザーのウィンドウの大きさ

> 解説：this はメソッドを呼び出したオブジェクトを指し、メソッドが同じオブジェクトのほかのプロパティにアクセスできるようにします。

**5. アロー関数はオブジェクトのメソッドに向いていますか？**
- [x] 向いていない。自分の this がないから
- [ ] 向いている。しかも一般の関数より良い
- [ ] 数値のメソッドだけが向いていない

> 解説：アロー関数は外側の this を引き継ぎ、そのオブジェクトを指しません。

**6. `const { a = 5 } = {};` のあと、`a` はいくつですか？**
- [x] `5`
- [ ] `undefined`
- [ ] `0`

> 解説：オブジェクトに a プロパティがないので、分割代入で設定した既定値 5 が使われます。

**7. `const o = { a: 1 }; const p = { ...o, b: 2 };` の `p` は何ですか？**
- [x] `{ a: 1, b: 2 }`
- [ ] `{ b: 2 }`
- [ ] `{ a: 1 }`

> 解説：o のプロパティをスプレッドして b を加えると、{ a: 1, b: 2 } になります。

**8. `const o = null; console.log(o?.name);` の結果は何ですか？**
- [x] `undefined`
- [ ] TypeError になる
- [ ] `null`

> 解説：オプショナルチェーンは null に出会うと安全に undefined を返します。

**9. `JSON.stringify({ a: 1 })` の結果は何ですか？**
- [x] `'{"a":1}'`
- [ ] `{ a: 1 }`
- [ ] `'a: 1'`

> 解説：JSON.stringify はオブジェクトを JSON 形式の文字列に変換します。

**10. 次のうち、正しい JSON はどれですか？**
- [x] `[1, 2, 3]`
- [ ] `{ name: "A" }`
- [ ] `'hello'`（単一引用符）

> 解説：JSON は二重引用符を要求しますが、配列・数値・文字列・真偽値・null はすべて正しい JSON の値です。`[1,2,3]` は規格に合っています。

**11. オブジェクトの配列 `[{ n: 1 }, { n: 2 }, { n: 3 }]` を `map((x) => x.n)` した結果は何ですか？**
- [x] `[1, 2, 3]`
- [ ] `[{ n: 1 }, { n: 2 }, { n: 3 }]`
- [ ] `6`

> 解説：map が n を一つずつ取り出し、[1, 2, 3] を返します。

**12. `const x = null; console.log(x ?? "デフォルト");` の結果は何ですか？**
- [x] `"デフォルト"`
- [ ] `null`
- [ ] `undefined`

> 解説：?? は左辺が null または undefined のとき、右辺の値を使います。
:::
