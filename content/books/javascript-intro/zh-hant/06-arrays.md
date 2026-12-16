---
title: '陣列：一次管理一組資料'
order: 6
level: 2
minutes: 24
summary: '學會建立與存取陣列，用 push、pop、slice、splice 增減元素，並用 map、filter、reduce、find、sort 等方法處理一整組資料。'
---

:::note[📌 本章重點]
當資料不只一個（例如五位同學的成績、十件待辦事項），就該用**陣列**。本章學會陣列的存取、增減元素，以及 `map`、`filter`、`reduce` 這幾個最常用、也最能讓程式變短的方法。
:::

## 6-1 建立與存取陣列

**陣列**（array）是「有順序的一組值」，用中括號 `[]` 建立，元素之間用逗號分隔：

```js
const fruits = ["蘋果", "香蕉", "橘子"];
console.log(fruits);        // [ '蘋果', '香蕉', '橘子' ]
console.log(fruits.length); // 3
console.log(fruits[0]);     // 蘋果
console.log(fruits[2]);     // 橘子
```

**索引從 0 開始**：第一個元素是 `fruits[0]`，最後一個是 `fruits[fruits.length - 1]`。

```js
console.log(fruits[fruits.length - 1]);   // 橘子
console.log(fruits.at(-1));               // 橘子（負索引從後面數）
console.log(fruits[3]);                   // undefined（超出範圍，不會出錯）
```

可以用索引**修改**元素，也可以**新增**到最後：

```js
fruits[1] = "芒果";
console.log(fruits);        // [ '蘋果', '芒果', '橘子' ]
fruits[3] = "葡萄";
console.log(fruits);        // [ '蘋果', '芒果', '橘子', '葡萄' ]
```

陣列可以放各種型別，也可以放另一個陣列（**巢狀陣列**）：

```js
const mixed = [1, "兩", true, null];
const grid = [
  [1, 2, 3],
  [4, 5, 6],
];
console.log(grid[1][2]);   // 6
```

長度是 `length`，它會隨著元素的增減自動更新：

```js
const list = [];
console.log(list.length);   // 0
list[0] = "A";
console.log(list.length);   // 1
```

:::tip[💡 小技巧]
想要「最後一個元素」時，`arr[arr.length - 1]` 是最通用的寫法；`arr.at(-1)` 更簡短，現代瀏覽器與 Node.js 20+ 都支援。
:::

:::warning[⚠️ 常見錯誤]
陣列的索引從 0 開始。長度為 3 的陣列，有效索引是 0、1、2；存取 `arr[3]` 不會報錯，而是得到 `undefined`。
:::

:::example[📝 例題 1：讀取成績]
**題目**：成績陣列 `[85, 92, 78, 90]` 中，第一位同學幾分？最後一位幾分？總共有幾個人？

**步驟**：

1. 第一位是索引 0 → `scores[0]`。
2. 最後一位是 `scores.length - 1` → `scores[3]`。
3. 人數用 `scores.length`。

**解答**：

```js
const scores = [85, 92, 78, 90];
console.log(scores[0]);                  // 85
console.log(scores[scores.length - 1]);  // 90
console.log(scores.length);              // 4
```
:::

:::example[📝 例題 2：修改陣列元素]
**題目**：把陣列 `["紅", "黃", "藍"]` 中的「黃」改成「綠」，再印出整個陣列。

**步驟**：

1. 「黃」在索引 1。
2. 用 `colors[1] = "綠"` 修改。
3. 印出 `colors`。

**解答**：

```js
const colors = ["紅", "黃", "藍"];
colors[1] = "綠";
console.log(colors);   // [ '紅', '綠', '藍' ]
```
:::

:::quiz[🧠 小測 6-1]
**1. `const a = ["x", "y", "z"];` 中，`a[1]` 是什麼？**
- [x] `"y"`
- [ ] `"x"`
- [ ] `"z"`

> 解析：索引從 0 開始：a[0] 是 "x"，a[1] 是 "y"。

**2. 長度為 5 的陣列，最後一個元素的索引是多少？**
- [x] `4`
- [ ] `5`
- [ ] `0`

> 解析：索引從 0 到 length - 1，所以是 4。

**3. `const a = [1, 2]; a[2] = 3;` 之後，`a.length` 是多少？**
- [x] `3`
- [ ] `2`
- [ ] `undefined`

> 解析：指定 a[2] 會把陣列擴充到索引 2，長度變成 3。

**4. `const a = [1, 2, 3];` 讀取 `a[5]` 會得到什麼？**
- [x] `undefined`
- [ ] 錯誤
- [ ] `0`

> 解析：超出範圍的索引會回傳 undefined，不會丟出錯誤。
:::

## 6-2 新增與移除元素

JavaScript 的陣列提供許多方法來增減元素。先看最常用的幾個：

| 方法 | 作用 | 會不會改動原陣列 | 回傳值 |
| --- | --- | --- | --- |
| `push(x)` | 加到最後面 | 會 | 新的長度 |
| `pop()` | 移除最後一個 | 會 | 被移除的元素 |
| `unshift(x)` | 加到最前面 | 會 | 新的長度 |
| `shift()` | 移除第一個 | 會 | 被移除的元素 |
| `slice(a, b)` | 取出子陣列（不含 b） | 不會 | 新陣列 |
| `splice(a, n)` | 從 a 開始刪除 n 個 | 會 | 被刪掉的元素 |
| `concat(...)` | 合併陣列 | 不會 | 新陣列 |

```js
const queue = ["A", "B"];
queue.push("C");            // 加到最後：["A", "B", "C"]
console.log(queue);

const last = queue.pop();   // 移除最後一個，last 是 "C"
console.log(queue);         // ["A", "B"]

queue.unshift("Z");         // 加到最前面：["Z", "A", "B"]
console.log(queue);

const first = queue.shift();   // 移除第一個，first 是 "Z"
console.log(queue);            // ["A", "B"]
```

**slice 與 splice 很容易搞混**：

```js
const letters = ["a", "b", "c", "d", "e"];

console.log(letters.slice(1, 3));   // ["b", "c"]（不會改原陣列）
console.log(letters);               // 還是 ["a", "b", "c", "d", "e"]

const removed = letters.splice(1, 2);   // 從索引 1 刪 2 個
console.log(removed);               // ["b", "c"]
console.log(letters);               // ["a", "d", "e"]（原陣列被改動）
```

其他的好幫手：

```js
console.log(["a", "b"].concat(["c"]));   // ["a", "b", "c"]
console.log(["a", "b", "c"].join("-"));  // "a-b-c"
console.log(["a", "b", "c"].includes("b")); // true
console.log(["a", "b", "c"].indexOf("c"));  // 2
```

:::tip[💡 小技巧]
`slice()` 不給參數會回傳一份**淺拷貝**：`const copy = arr.slice();`。想保留原陣列、又要修改某個元素時，先複製一份是好習慣。
:::

:::warning[⚠️ 常見錯誤]
`slice` 不會改動原陣列，`splice` 會。而且 `slice(1, 3)` 取到的是索引 1、2（不含 3）；`splice(1, 2)` 的第二個參數是「刪幾個」，不是「到哪裡」。
:::

:::example[📝 例題 1：購物清單]
**題目**：購物清單 `["牛奶", "蛋"]`，加入「麵包」，再買到後把「蛋」移除，印出最後的清單。

**步驟**：

1. 加到最後：`list.push("麵包")` → `["牛奶", "蛋", "麵包"]`。
2. 找出「蛋」的索引：`list.indexOf("蛋")` → 1。
3. 用 `splice(1, 1)` 刪掉 1 個。

**解答**：

```js
const list = ["牛奶", "蛋"];
list.push("麵包");
list.splice(list.indexOf("蛋"), 1);
console.log(list);   // [ '牛奶', '麵包' ]
```
:::

:::example[📝 例題 2：slice 取出前三個]
**題目**：從 `[10, 20, 30, 40, 50]` 取出前三個元素，並確認原陣列沒有被改動。

**步驟**：

1. 前三個是索引 0、1、2，所以 `slice(0, 3)`。
2. 印出新陣列。
3. 再印出原陣列確認沒有改變。

**解答**：

```js
const nums = [10, 20, 30, 40, 50];
const top3 = nums.slice(0, 3);
console.log(top3);   // [10, 20, 30]
console.log(nums);   // [10, 20, 30, 40, 50]
```
:::

:::quiz[🧠 小測 6-2]
**1. 想在陣列最後面加入一個元素，應使用哪個方法？**
- [x] `push`
- [ ] `pop`
- [ ] `shift`

> 解析：push 把元素加到最後面；pop 是移除最後一個，shift 是移除第一個。

**2. `[1, 2, 3].slice(1, 2)` 的結果是什麼？**
- [x] `[2]`
- [ ] `[2, 3]`
- [ ] `[1, 2]`

> 解析：slice(1, 2) 從索引 1 開始、到索引 2 之前（不含 2），所以只有 [2]。

**3. 哪一個方法會「改動」原陣列？**
- [x] `splice`
- [ ] `slice`
- [ ] `concat`

> 解析：splice 會直接修改原陣列；slice 與 concat 會回傳新陣列。

**4. `[1, 2, 3].pop()` 的回傳值是什麼？**
- [x] `3`
- [ ] `1`
- [ ] `[1, 2]`

> 解析：pop 會移除並回傳最後一個元素，也就是 3。
:::

## 6-3 map、filter 與 forEach

走訪陣列時，除了 `for...of`，JavaScript 提供了更口語化的方法，通常搭配箭頭函式使用。

**forEach**：對每個元素做一件事（不回傳新陣列）。

```js
const fruits = ["蘋果", "香蕉", "橘子"];
fruits.forEach((fruit, index) => {
  console.log(`${index + 1}. ${fruit}`);
});
// 1. 蘋果
// 2. 香蕉
// 3. 橘子
```

**map**：把每個元素「轉換」成新的值，回傳一個長度相同的新陣列。

```js
const numbers = [1, 2, 3, 4];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6, 8]

const names = ["小明", "小華"];
const greetings = names.map((name) => `你好，${name}`);
console.log(greetings);   // ['你好，小明', '你好，小華']
```

**filter**：留下符合條件的元素，回傳一個新陣列。

```js
const scores = [55, 80, 92, 40, 76];
const passed = scores.filter((score) => score >= 60);
console.log(passed);   // [80, 92, 76]

const evens = [1, 2, 3, 4, 5, 6].filter((n) => n % 2 === 0);
console.log(evens);    // [2, 4, 6]
```

三者怎麼選？想**做一件事**用 `forEach`；想**轉換清單**用 `map`；想**篩選**用 `filter`。而且 `map` 與 `filter` 不會改動原陣列，可以放心串接：

```js
const result = [1, 2, 3, 4, 5]
  .filter((n) => n % 2 === 1)   // 留下奇數 [1, 3, 5]
  .map((n) => n * n);           // 平方 [1, 9, 25]
console.log(result);
```

:::tip[💡 小技巧]
箭頭函式的參數可以省略小括號，例如 `numbers.map(n => n * 2)`；只有一個參數時，兩種寫法都常見，重點是保持整個專案一致。
:::

:::warning[⚠️ 常見錯誤]
`map` 的箭頭函式如果用了大括號 `{}`，就一定要寫 `return`：`numbers.map((n) => { n * 2 })` 會得到 `[undefined, undefined, ...]`。只有一行算式時請不要加大括號。
:::

:::example[📝 例題 1：把分數加上加分]
**題目**：把 `[70, 85, 60]` 每個分數都加 5 分，回傳新陣列。

**步驟**：

1. 逐一轉換 → 用 `map`。
2. 箭頭函式回傳 `score + 5`。
3. 印出新陣列。

**解答**：

```js
const scores = [70, 85, 60];
const bumped = scores.map((score) => score + 5);
console.log(bumped);      // [75, 90, 65]
console.log(scores);      // [70, 85, 60]（原陣列不變）
```
:::

:::example[📝 例題 2：篩選偶數]
**題目**：從 `[12, 7, 30, 5, 18]` 中挑出所有偶數。

**步驟**：

1. 條件是 `n % 2 === 0`。
2. 用 `filter` 留下符合條件的元素。
3. 結果是 `[12, 30, 18]`。

**解答**：

```js
const nums = [12, 7, 30, 5, 18];
const evens = nums.filter((n) => n % 2 === 0);
console.log(evens);   // [12, 30, 18]
```
:::

:::quiz[🧠 小測 6-3]
**1. 想把陣列每個元素乘 2，應該用哪個方法？**
- [x] `map`
- [ ] `filter`
- [ ] `forEach`

> 解析：map 會把每個元素轉換成新值，回傳新陣列。

**2. `[1, 2, 3, 4].filter((n) => n > 2)` 的結果是什麼？**
- [x] `[3, 4]`
- [ ] `[1, 2]`
- [ ] `[true, true]`

> 解析：filter 留下符合 n > 2 的元素，也就是 3、4。

**3. 下面程式的 `result` 會是什麼？**

```js
const result = [1, 2, 3].map((n) => { n * 2 });
```
- [x] `[undefined, undefined, undefined]`
- [ ] `[2, 4, 6]`
- [ ] `[1, 2, 3]`

> 解析：箭頭函式有 {} 但沒有 return，所以每個元素都回傳 undefined。

**4. `map` 與 `filter` 對原陣列的影響是？**
- [x] 不會改動原陣列
- [ ] 會直接改動原陣列
- [ ] 會把原陣列清空

> 解析：map 與 filter 都回傳新陣列，原陣列保持不變。
:::

## 6-4 reduce、find 與 sort

**reduce**：把整個陣列「收縮」成一個值，例如總和、最大值或一個物件。

```js
const nums = [1, 2, 3, 4, 5];
const sum = nums.reduce((acc, n) => acc + n, 0);
console.log(sum);   // 15
```

`reduce` 的第一個參數是回呼函式 `(累計值, 目前元素)`，第二個參數是累計值的初始值。

```js
const cart = [
  { name: "筆記本", price: 45, count: 2 },
  { name: "鉛筆", price: 10, count: 5 },
];
const total = cart.reduce((acc, item) => acc + item.price * item.count, 0);
console.log(total);   // 140
```

**find／findIndex**：找出符合條件的第一個元素（或索引）。

```js
const users = [
  { id: 1, name: "小明" },
  { id: 2, name: "小華" },
];
const user = users.find((u) => u.id === 2);
console.log(user.name);   // 小華

const index = users.findIndex((u) => u.id === 2);
console.log(index);       // 1
```

**some／every**：檢查是不是「至少一個」或「全部」符合條件。

```js
const scores = [80, 55, 90];
console.log(scores.some((s) => s < 60));   // true（有至少一個不及格）
console.log(scores.every((s) => s >= 60)); // false（不是全部都及格）
```

**sort**：排序。注意預設是「轉成字串後逐字比較」，對數字會排錯：

```js
console.log([10, 2, 1].sort());              // [1, 10, 2]（字典順序，不是你要的）
console.log([10, 2, 1].sort((a, b) => a - b)); // [1, 2, 10]（由小到大）
console.log([10, 2, 1].sort((a, b) => b - a)); // [10, 2, 1]（由大到小）
```

另外，**解構賦值**可以一次取出多個值：

```js
const [first, second, ...rest] = [10, 20, 30, 40];
console.log(first);   // 10
console.log(second);  // 20
console.log(rest);    // [30, 40]

const [x, y] = [1, 2];
console.log(x + y);   // 3
```

:::tip[💡 小技巧]
`sort` 會改動原陣列。想保留原順序，可以先複製再排：`const sorted = [...scores].sort((a, b) => a - b);`。
:::

:::warning[⚠️ 常見錯誤]
`reduce` 的第二個參數（初始值）記得傳：不傳的話，第一個元素會被當成初始值，在空陣列上會直接丟出錯誤。做加總時初始值通常是 `0`。
:::

:::example[📝 例題 1：用 reduce 加總]
**題目**：用 `reduce` 算出 `[5, 10, 15, 20]` 的總和。

**步驟**：

1. 回呼函式是 `(acc, n) => acc + n`。
2. 初始值是 `0`。
3. 結果為 50。

**解答**：

```js
const nums = [5, 10, 15, 20];
const total = nums.reduce((acc, n) => acc + n, 0);
console.log(total);   // 50
```
:::

:::example[📝 例題 2：把成績由高到低排序]
**題目**：把 `[72, 95, 88]` 由高到低排序，且不要改動原陣列。

**步驟**：

1. 用 `[...scores]` 複製一份，或 `scores.slice()`。
2. `sort` 的比較函式用 `(a, b) => b - a` 表示由大到小。
3. 印出排序結果與原陣列。

**解答**：

```js
const scores = [72, 95, 88];
const sorted = [...scores].sort((a, b) => b - a);
console.log(sorted);    // [95, 88, 72]
console.log(scores);    // [72, 95, 88]
```
:::

:::quiz[🧠 小測 6-4]
**1. `[1, 2, 3, 4].reduce((acc, n) => acc + n, 0)` 的結果是什麼？**
- [x] `10`
- [ ] `4`
- [ ] `24`

> 解析：reduce 把 1 + 2 + 3 + 4 累加起來，初始值是 0，結果是 10。

**2. `[10, 2, 1].sort()` 的結果是什麼？**
- [x] `[1, 10, 2]`
- [ ] `[1, 2, 10]`
- [ ] `[10, 2, 1]`

> 解析：沒有比較函式時，sort 會把元素轉成字串再比較，"10" 排在 "2" 前面。

**3. 要找出陣列中第一個符合條件的元素，應用哪個方法？**
- [x] `find`
- [ ] `filter`
- [ ] `map`

> 解析：find 回傳第一個符合的元素；filter 會回傳所有符合的元素陣列。

**4. `[80, 70, 60].every((s) => s >= 60)` 的結果是什麼？**
- [x] `true`
- [ ] `false`
- [ ] `[true, true, true]`

> 解析：三個分數都大於等於 60，every 回傳 true。
:::

:::try[🧪 試試看]
在主控台輸入下面這一段，觀察 `filter` 與 `map` 串接的結果，再改成只留下偶數並平方：

```js
const result = [1, 2, 3, 4, 5]
  .filter((n) => n > 2)
  .map((n) => n * 10);
console.log(result);
```
:::

:::challenge[🔥 挑戰題]
有一個學生成績陣列：
`const students = [{ name: "小明", score: 82 }, { name: "小華", score: 58 }, { name: "小美", score: 91 }];`
請用 `filter` 與 `map` 找出「及格的人的名字」，再用 `reduce` 算出平均分數。
:::

:::key[🔑 名詞卡]
**陣列**：有順序的一組值，用中括號 `[]` 建立。**索引**：元素的位置編號，從 0 開始。**length**：陣列的長度。**push／pop**：在尾端加入／移除元素。**unshift／shift**：在前端加入／移除元素。**slice**：取出子陣列（不改原陣列）。**splice**：刪除或插入元素（會改原陣列）。**join**：把陣列元素接成字串。**includes**：檢查陣列是否包含某個值。**forEach**：逐一走訪、不回傳新陣列。**map**：逐一轉換、回傳新陣列。**filter**：依條件篩選、回傳新陣列。**reduce**：把陣列收縮成一個值。**find**：找出第一個符合條件的元素。**some／every**：檢查是否至少一個／全部符合。**sort**：排序（數字要提供比較函式）。**解構賦值**：用 `const [a, b] = arr` 一次取出多個值。**展開運算子**：`...arr` 把陣列攤開。
:::

:::exam[🏆 大測：第 6 章]
**1. `const a = [5, 6, 7];`，`a[0]` 是多少？**
- [x] `5`
- [ ] `6`
- [ ] `7`

> 解析：索引從 0 開始，第一個元素是 5。

**2. 陣列的長度用哪一個屬性取得？**
- [x] `length`
- [ ] `size`
- [ ] `count`

> 解析：JavaScript 陣列用 length 屬性取得長度。

**3. 想在陣列最後面加一個元素，會用哪一個方法？**
- [x] `push`
- [ ] `pop`
- [ ] `shift`

> 解析：push 把元素加到最後面並回傳新的長度。

**4. 哪一個方法會「直接改動」原本的陣列？**
- [x] `splice`
- [ ] `slice`
- [ ] `map`

> 解析：splice 會直接修改原陣列；slice 與 map 會回傳新陣列。

**5. `[1, 2, 3].map((n) => n + 1)` 的結果是什麼？**
- [x] `[2, 3, 4]`
- [ ] `[1, 2, 3]`
- [ ] `4`

> 解析：map 把每個元素加 1，回傳長度相同的新陣列。

**6. `[1, 2, 3, 4, 5].filter((n) => n % 2 === 0)` 的結果是什麼？**
- [x] `[2, 4]`
- [ ] `[1, 3, 5]`
- [ ] `[true, true]`

> 解析：filter 留下偶數 2 與 4。

**7. `[1, 2, 3].reduce((acc, n) => acc + n, 0)` 的結果是什麼？**
- [x] `6`
- [ ] `3`
- [ ] `[1, 2, 3]`

> 解析：累加 1 + 2 + 3 = 6。

**8. `[1, 2, 10, 20].sort()` 的結果是什麼？**
- [x] `[1, 10, 2, 20]`
- [ ] `[1, 2, 10, 20]`
- [ ] `[20, 10, 2, 1]`

> 解析：預設的 sort 把元素當字串比較，所以 "10" 排在 "2" 前面。

**9. 要由小到大排序數字，正確的寫法是？**
- [x] `arr.sort((a, b) => a - b)`
- [ ] `arr.sort()`
- [ ] `arr.sort("asc")`

> 解析：提供比較函式 (a, b) => a - b 才能按數值大小排序。

**10. `[10, 20, 30].find((n) => n > 15)` 的結果是什麼？**
- [x] `20`
- [ ] `[20, 30]`
- [ ] `1`

> 解析：find 回傳第一個符合條件的元素，也就是 20。

**11. `const [a, b] = [7, 8];` 之後，`a + b` 是多少？**
- [x] `15`
- [ ] `78`
- [ ] `7`

> 解析：解構把 7 給 a、8 給 b，相加是 15。

**12. `[1, 2, 3].forEach((n) => console.log(n))` 的回傳值是什麼？**
- [x] `undefined`
- [ ] `[1, 2, 3]`
- [ ] `3`

> 解析：forEach 只做走訪，不會回傳新陣列，回傳值是 undefined。
:::
