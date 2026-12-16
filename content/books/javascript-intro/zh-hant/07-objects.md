---
title: '物件：用名字整理資料'
order: 7
level: 2
minutes: 22
summary: '學會用物件把相關的資料放在一起，存取與修改屬性、使用方法與 this，並認識解構、展開、JSON 與可選鏈。'
---

:::note[📌 本章重點]
一個人有姓名、年齡、email，用三個分開的變數很容易搞混。**物件**（object）讓我們把相關的資料放進同一個容器，用名字（鍵）來取用。本章學會物件的存取、方法與 `this`，以及解構、展開、JSON 等實用技巧。
:::

## 7-1 物件的基本用法

**物件**用大括號 `{}` 建立，裡面的資料是「鍵（key）與值（value）」的配對，稱為**屬性**（property）：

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

存取屬性有兩種方式：

| 方式 | 寫法 | 什麼時候用 |
| --- | --- | --- |
| 點號 | `person.name` | 屬性名稱是固定的 |
| 中括號 | `person["name"]` | 屬性名稱放在變數裡、或含有特殊字元 |

```js
const key = "age";
console.log(person[key]);   // 20（用變數的值當屬性名稱）
```

**新增與修改**屬性：

```js
person.age = 21;              // 修改
person.email = "a@b.com";     // 新增
console.log(person);
delete person.city;           // 刪除
console.log(person);
```

**巢狀物件**：屬性裡也可以是另一個物件或陣列。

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

物件與陣列的差別：**陣列用順序（索引）取資料，物件用名字（鍵）取資料**。不確定某個屬性是否存在時，可以用 `in` 檢查：

```js
console.log("name" in student);   // true
console.log("address" in student); // false
```

:::tip[💡 小技巧]
屬性名稱如果是由變數決定，用中括號：`person[fieldName]`。如果屬性名稱含空格或連字號（例如 `"full name"`），也只有中括號能用：`person["full name"]`。
:::

:::warning[⚠️ 常見錯誤]
讀取不存在的屬性不會報錯，而是得到 `undefined`：`person.height` 是 `undefined`。如果接著做 `.length` 之類的操作，就會出現 `TypeError`。
:::

:::example[📝 例題 1：建立與讀取]
**題目**：建立一個 `book` 物件，有 `title`（"JavaScript 入門"）、`pages`（320）與 `author`（"Alan"）三個屬性，並印出書名與頁數。

**步驟**：

1. 用大括號建立物件，屬性名稱與值用冒號分隔。
2. 用 `book.title` 取得書名。
3. 用 `book.pages` 取得頁數。

**解答**：

```js
const book = { title: "JavaScript 入門", pages: 320, author: "Alan" };
console.log(book.title);   // JavaScript 入門
console.log(book.pages);   // 320
```
:::

:::example[📝 例題 2：修改與新增屬性]
**題目**：把 `person` 的年齡改成 21，再新增 `email` 屬性，最後刪除 `city`。

**步驟**：

1. `person.age = 21;` 修改。
2. `person.email = "ming@example.com";` 新增。
3. `delete person.city;` 刪除。

**解答**：

```js
const person = { name: "小明", age: 20, city: "台北" };
person.age = 21;
person.email = "ming@example.com";
delete person.city;
console.log(person);   // { name: '小明', age: 21, email: 'ming@example.com' }
```
:::

:::quiz[🧠 小測 7-1]
**1. `const p = { a: 1, b: 2 };`，`p.b` 是什麼？**
- [x] `2`
- [ ] `1`
- [ ] `undefined`

> 解析：p.b 取出鍵為 b 的值，也就是 2。

**2. 下列哪一種方式可以取得物件中變數 `key` 所指向的屬性？**
- [x] `obj[key]`
- [ ] `obj.key` 一定對應到變數的值
- [ ] `obj(key)`

> 解析：中括號會把變數的值當成屬性名稱；obj.key 是指固定名稱 "key"。

**3. 讀取物件中不存在的屬性，會得到什麼？**
- [x] `undefined`
- [ ] 立即出現錯誤
- [ ] `null`

> 解析：讀取不存在的屬性會回傳 undefined，不會在讀取時就丟出錯誤。

**4. 物件與陣列最主要的差別是什麼？**
- [x] 陣列用索引（順序）取資料，物件用名稱（鍵）取資料
- [ ] 陣列不能放字串
- [ ] 物件不能修改

> 解析：陣列靠索引位置，物件靠鍵名，這是兩者的根本差異。
:::

## 7-2 物件與方法、this

物件不只能放資料，也能放函式。放在物件裡的函式稱為**方法**（method）：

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

`increment() { ... }` 是 `increment: function () { ... }` 的簡寫。

在方法裡面，`this` 代表「呼叫這個方法的物件」：

```js
const user = {
  name: "小明",
  introduce() {
    return `我是 ${this.name}`;
  },
};
console.log(user.introduce());   // 我是 小明
```

**注意箭頭函式沒有自己的 `this`**：如果在物件裡用箭頭函式寫方法，`this` 不會指向那個物件：

```js
const bad = {
  name: "小明",
  introduce: () => `我是 ${this.name}`,   // 這個 this 不是 bad
};
console.log(bad.introduce());   // 我是 undefined
```

所以：**物件的方法請用一般函式（或方法簡寫），不要用箭頭函式。**

:::tip[💡 小技巧]
如果方法內還需要一個小函式（例如在 `forEach` 裡），可以在外面先存 `const self = this;` 或直接用箭頭函式（箭頭函式會沿用外層方法的 `this`）。
:::

:::warning[⚠️ 常見錯誤]
把方法單獨取出來呼叫會失去 `this`：`const fn = counter.increment; fn();` 會出現錯誤或得到 `undefined`。要把物件一起帶著：`counter.increment()`。
:::

:::example[📝 例題 1：自我介紹的方法]
**題目**：建立 `student` 物件，有 `name` 與 `score`，寫一個方法 `report()` 回傳「小明 考了 90 分」。

**步驟**：

1. 物件裡放 `name` 與 `score`。
2. 用方法簡寫寫 `report() { ... }`。
3. 在方法裡用 `this.name` 與 `this.score`。

**解答**：

```js
const student = {
  name: "小明",
  score: 90,
  report() {
    return `${this.name} 考了 ${this.score} 分`;
  },
};
console.log(student.report());   // 小明 考了 90 分
```
:::

:::example[📝 例題 2：為什麼印出 undefined？]
**題目**：下面的程式印出「我是 undefined」，問題在哪裡？

```js
const user = {
  name: "小美",
  introduce: () => `我是 ${this.name}`,
};
console.log(user.introduce());
```

**步驟**：

1. `introduce` 是用箭頭函式寫的。
2. 箭頭函式沒有自己的 `this`，會使用外層（全域）的 `this`。
3. 全域的 `this` 沒有 `name` 屬性 → `undefined`。

**解答**：把 `introduce` 改成一般方法：`introduce() { return \`我是 ${this.name}\`; }`。
:::

:::quiz[🧠 小測 7-2]
**1. 在物件的方法裡，`this` 代表什麼？**
- [x] 呼叫這個方法的物件
- [ ] 這個函式本身
- [ ] 瀏覽器的網址

> 解析：在方法中，this 指向「呼叫方法的物件」。

**2. 下列哪一種寫法適合當作物件的方法？**
- [x] `name() { return this.name; }`
- [ ] `name: () => this.name`
- [ ] `name = this.name`

> 解析：箭頭函式沒有自己的 this，不適合當物件方法。

**3. `const counter = { count: 0, inc() { this.count++; return this.count; } };` 呼叫 `counter.inc()` 兩次後，`counter.count` 是多少？**
- [x] `2`
- [ ] `1`
- [ ] `0`

> 解析：每次呼叫 inc 都會把物件的 count 加 1，兩次後是 2。

**4. 把方法單獨取出呼叫，為什麼可能出錯？**
- [x] 會失去原本的 this 指向
- [ ] 方法會自動被刪除
- [ ] 物件會變成陣列

> 解析：this 取決於「怎麼呼叫」，單獨呼叫時 this 不再指向原來的物件。
:::

## 7-3 解構、展開與可選鏈

**物件解構**：把物件的屬性一次取出來，放進變數。

```js
const user = { name: "小明", age: 20, city: "台北" };
const { name, age } = user;
console.log(name);   // 小明
console.log(age);    // 20
```

可以重新命名、設定預設值：

```js
const { name: userName, city = "未填" } = user;
console.log(userName);   // 小明
```

函式的參數也可以用解構：

```js
function greet({ name, age }) {
  return `${name}，${age} 歲`;
}
console.log(greet({ name: "小華", age: 18 }));   // 小華，18 歲
```

**展開物件**：複製一個物件的屬性，或合併多個物件。

```js
const base = { name: "小明", age: 20 };
const copy = { ...base, city: "台北" };
console.log(copy);   // { name: '小明', age: 20, city: '台北' }

const merged = { ...base, age: 21 };   // 後面的屬性會覆蓋前面的
console.log(merged.age);   // 21
```

**走訪物件的鍵與值**：`Object.keys()`、`Object.values()`、`Object.entries()`。

```js
const scores = { 國文: 85, 數學: 92, 英文: 78 };
console.log(Object.keys(scores));    // ['國文', '數學', '英文']
console.log(Object.values(scores));  // [85, 92, 78]

for (const [subject, score] of Object.entries(scores)) {
  console.log(`${subject}: ${score}`);
}
```

**可選鏈 `?.`**：遇到 `null` 或 `undefined` 時安全地停下，而不是丟出錯誤。

```js
const student = { name: "小美", contact: null };
console.log(student.contact?.email);   // undefined（不會出錯）
```

**空值合併 `??`**：左邊是 `null` 或 `undefined` 時才用右邊的值（與 `||` 不同，`0` 與 `""` 不會被取代）。

```js
const count = 0;
console.log(count || 5);   // 5（0 是 falsy，被取代）
console.log(count ?? 5);   // 0（0 不是 null/undefined，保留）
```

:::tip[💡 小技巧]
處理「可能沒有資料」的 API 回應時，常見的寫法是 `data?.items ?? []`：有就用 `data.items`，沒有就用空陣列，可以避免後續的錯誤。
:::

:::warning[⚠️ 常見錯誤]
解構時寫成 `const { name } = user;` 若 `user` 是 `undefined` 會丟出 `TypeError`。不確定物件是否存在時，先用 `?.` 或加上預設值：`const { name } = user ?? {};`。
:::

:::example[📝 例題 1：解構與預設值]
**題目**：物件 `{ name: "阿明" }` 沒有 `age` 屬性。請解構取出 `name` 與 `age`，並讓 `age` 預設為 18。

**步驟**：

1. 用 `const { name, age = 18 } = user;`。
2. 因為沒有 `age` 屬性，會使用預設值 18。
3. 印出兩個變數。

**解答**：

```js
const user = { name: "阿明" };
const { name, age = 18 } = user;
console.log(name);   // 阿明
console.log(age);    // 18
```
:::

:::example[📝 例題 2：安全讀取深層資料]
**題目**：`const data = { user: null };`，請在不發生錯誤的情況下取得 `data.user.name`。

**步驟**：

1. `data.user` 是 `null`。
2. 直接用 `data.user.name` 會出現 TypeError。
3. 用可選鏈：`data.user?.name`，得到 `undefined`。

**解答**：

```js
const data = { user: null };
console.log(data.user?.name);   // undefined
```
:::

:::quiz[🧠 小測 7-3]
**1. `const { a, b } = { a: 1, b: 2 };` 之後，`a + b` 是多少？**
- [x] `3`
- [ ] `12`
- [ ] `undefined`

> 解析：解構把 a 取成 1、b 取成 2，相加是 3。

**2. 下列哪一個可以取得 `null` 安全的屬性存取？**
- [x] `obj?.name`
- [ ] `obj?.name` 與 `obj.name` 完全相同
- [ ] `obj..name`

> 解析：`?.` 在 obj 是 null 或 undefined 時會回傳 undefined，而不是丟出錯誤。

**3. `const x = 0; console.log(x ?? 10);` 的結果是什麼？**
- [x] `0`
- [ ] `10`
- [ ] `null`

> 解析：?? 只在左邊是 null 或 undefined 時才用右邊；0 會保留。

**4. `{ ...a, b: 2 }` 的作用是什麼？**
- [x] 複製 a 的屬性並加上 b
- [ ] 把 a 變成陣列
- [ ] 刪除 a 的屬性

> 解析：物件展開會把 a 的所有屬性複製到新物件，再補上 b。
:::

## 7-4 JSON 與物件陣列

在真實的程式裡，物件常常放在陣列裡，形成「一筆一筆的資料」。這稱為**物件陣列**，也是 API 回傳資料最常見的格式：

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

**JSON** 是網路上交換資料的文字格式，長得和 JavaScript 的物件很像，但規格更嚴格：鍵一定要用雙引號、不能有註解、不能有函式。JavaScript 提供兩個方法互相轉換：

```js
const data = { name: "小明", scores: [90, 80] };

const text = JSON.stringify(data);
console.log(text);   // {"name":"小明","scores":[90,80]}

const back = JSON.parse(text);
console.log(back.name);   // 小明
```

**由物件陣列取出「某個欄位」的幾種常見寫法**：

```js
const names = students.map((s) => s.name);          // ["小明", "小華", "小美"]
const top = [...students].sort((a, b) => b.score - a.score)[0];
console.log(top.name);   // 小美

const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);    // 77
```

:::tip[💡 小技巧]
從瀏覽器的舊資料（例如 `localStorage`）讀到的是 JSON 字串。記得用 `JSON.parse()` 轉回物件再使用；要存回去時用 `JSON.stringify()`（第 10 章會用到）。
:::

:::warning[⚠️ 常見錯誤]
JSON 的鍵一定要用雙引號，`'{ name: "小明" }'` 不是合法的 JSON，`JSON.parse()` 會丟出 `SyntaxError`。正確寫法是 `'{"name":"小明"}'`。
:::

:::example[📝 例題 1：算出平均分數]
**題目**：用 `students` 陣列算出平均分數。

**步驟**：

1. 用 `reduce` 把每個人的分數加總，初始值 0。
2. 除以 `students.length`。
3. 結果是 77。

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

:::example[📝 例題 2：JSON 來回轉換]
**題目**：把 `{ id: 1, ok: true }` 轉成 JSON 字串，再轉回物件並印出 `ok`。

**步驟**：

1. `JSON.stringify({ id: 1, ok: true })` → `'{"id":1,"ok":true}'`。
2. `JSON.parse()` 轉回物件。
3. 讀取 `ok` 屬性。

**解答**：

```js
const text = JSON.stringify({ id: 1, ok: true });
console.log(text);             // {"id":1,"ok":true}
const obj = JSON.parse(text);
console.log(obj.ok);           // true
```
:::

:::quiz[🧠 小測 7-4]
**1. 把物件轉成 JSON 字串，要用哪個方法？**
- [x] `JSON.stringify()`
- [ ] `JSON.parse()`
- [ ] `String()`

> 解析：JSON.stringify() 把 JavaScript 的值轉成 JSON 字串；JSON.parse() 相反。

**2. 下列哪一個是合法的 JSON？**
- [x] `{"name":"小明"}`
- [ ] `{ name: "小明" }`
- [ ] `{name: '小明'}`

> 解析：JSON 的鍵與字串都必須用雙引號，也不能省略鍵的引號。

**3. 物件陣列 `[{ name: "A", score: 60 }, { name: "B", score: 90 }]` 經過 `filter((s) => s.score >= 80)` 後剩下幾個？**
- [x] 1 個
- [ ] 2 個
- [ ] 0 個

> 解析：只有 B 的分數 90 符合 >= 80，所以剩一個。

**4. `JSON.parse('{"a":1}')` 的結果是什麼？**
- [x] 物件 `{ a: 1 }`
- [ ] 字串 `'{"a":1}'`
- [ ] 數字 1

> 解析：JSON.parse() 把 JSON 字串轉回 JavaScript 的物件。
:::

:::try[🧪 試試看]
在主控台輸入下面的程式，觀察解構與剩餘運算子的結果，再把 `city` 改成不存在的屬性看看會得到什麼：

```js
const user = { name: "小美", age: 18, city: "台中" };
const { name, ...others } = user;
console.log(name);     // 小美
console.log(others);   // { age: 18, city: '台中' }
```
:::

:::challenge[🔥 挑戰題]
有一份商品清單：
`const items = [{ name: "筆", price: 10 }, { name: "筆記本", price: 45 }, { name: "橡皮擦", price: 8 }];`
請用 `filter` 找出 10 元以上的商品，用 `map` 取出名稱，並用 `reduce` 算出全部商品的總價。
:::

:::key[🔑 名詞卡]
**物件**：用鍵與值整理資料的容器。**屬性**：物件裡的「鍵：值」配對。**方法**：放在物件裡的函式。**this**：在方法裡指向呼叫它的物件。**解構賦值**：用 `const { a, b } = obj` 一次取出多個屬性。**展開運算子**：用 `{ ...obj }` 複製或合併物件。**Object.keys／values／entries**：取得物件的鍵、值或鍵值配對。**可選鏈 `?.`**：遇到 null 或 undefined 時安全停下。**空值合併 `??`**：左邊是 null 或 undefined 時才用右邊。**JSON**：交換資料的文字格式。**JSON.stringify**：物件轉字串。**JSON.parse**：字串轉物件。**物件陣列**：由一筆筆物件組成的陣列。
:::

:::exam[🏆 大測：第 7 章]
**1. `const o = { x: 1, y: 2 };`，`o.x` 是什麼？**
- [x] `1`
- [ ] `2`
- [ ] `"x"`

> 解析：o.x 取出鍵 x 的值，也就是 1。

**2. 要在物件中新增屬性 `z`，正確的寫法是？**
- [x] `o.z = 3;`
- [ ] `o.z(3);`
- [ ] `add o.z = 3;`

> 解析：用點號指定新名稱就會新增屬性。

**3. 讀取 `o.nothing`（不存在的屬性）會得到什麼？**
- [x] `undefined`
- [ ] 程式立刻結束
- [ ] `0`

> 解析：讀取不存在的屬性會回傳 undefined。

**4. 物件的方法裡，`this` 代表什麼？**
- [x] 呼叫該方法的物件
- [ ] 函式名稱
- [ ] 瀏覽器視窗的大小

> 解析：this 指向呼叫方法的物件，讓方法能存取同一個物件的其他屬性。

**5. 箭頭函式適合當作物件方法嗎？**
- [x] 不適合，因為它沒有自己的 this
- [ ] 適合，而且比一般函式更好
- [ ] 只有數字的方法才不適合

> 解析：箭頭函式沿用外層的 this，不會指向該物件。

**6. `const { a = 5 } = {};` 之後，`a` 是多少？**
- [x] `5`
- [ ] `undefined`
- [ ] `0`

> 解析：物件沒有 a 屬性，會使用解構時設定的預設值 5。

**7. `const o = { a: 1 }; const p = { ...o, b: 2 };` 的 `p` 是什麼？**
- [x] `{ a: 1, b: 2 }`
- [ ] `{ b: 2 }`
- [ ] `{ a: 1 }`

> 解析：展開 o 的屬性並加上 b，得到 { a: 1, b: 2 }。

**8. `const o = null; console.log(o?.name);` 的結果是什麼？**
- [x] `undefined`
- [ ] 出現 TypeError
- [ ] `null`

> 解析：可選鏈遇到 null 時安全地回傳 undefined。

**9. `JSON.stringify({ a: 1 })` 的結果是什麼？**
- [x] `'{"a":1}'`
- [ ] `{ a: 1 }`
- [ ] `'a: 1'`

> 解析：JSON.stringify 會把物件轉成 JSON 格式的字串。

**10. 下列哪一個是合法的 JSON？**
- [x] `[1, 2, 3]`
- [ ] `{ name: "A" }`
- [ ] `'hello'`（單引號）

> 解析：JSON 要求雙引號，但是陣列、數字、字串、布林、null 都是合法的 JSON 值；`[1,2,3]` 符合規格。

**11. 物件陣列 `[{ n: 1 }, { n: 2 }, { n: 3 }]` 經 `map((x) => x.n)` 的結果是什麼？**
- [x] `[1, 2, 3]`
- [ ] `[{ n: 1 }, { n: 2 }, { n: 3 }]`
- [ ] `6`

> 解析：map 逐一取出 n，回傳 [1, 2, 3]。

**12. `const x = null; console.log(x ?? "預設");` 的結果是什麼？**
- [x] `"預設"`
- [ ] `null`
- [ ] `undefined`

> 解析：?? 在左邊是 null 或 undefined 時會採用右邊的值。
:::
