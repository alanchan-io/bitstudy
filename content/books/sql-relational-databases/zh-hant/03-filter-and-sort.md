---
title: 條件篩選與排序
order: 3
level: 2
minutes: 22
summary: '學會用 WHERE 挑出符合條件的資料：比較運算子、AND／OR／NOT、BETWEEN、IN、LIKE、NULL 的處理、CASE 條件判斷，以及用 ORDER BY 與 LIMIT 排出正確順序。'
---

:::note[📌 本章重點]
真實的資料庫動輒數十萬列，我們很少需要「全部」的資料。本章學會用 `WHERE` 把符合條件的列挑出來，用 `ORDER BY` 排好順序、`LIMIT` 控制列數，並處理 `NULL` 這個最容易讓人出錯的值。
:::

## 3-1 用 WHERE 挑選資料

`WHERE` 放在 `FROM` 後面，用來指定「什麼條件下的資料才要」：

```sql
SELECT title, price FROM books WHERE price >= 400;
```

意思是：從 `books` 表取出書名與價格，但**只要價格大於或等於 400 的列**。常用的比較運算子有：

| 運算子 | 意思 | 例子 |
| --- | --- | --- |
| `=` | 等於 | `category_id = 2` |
| `<>` 或 `!=` | 不等於 | `status <> 'cancelled'` |
| `>`、`<` | 大於、小於 | `price > 300`、`price < 500` |
| `>=`、`<=` | 大於等於、小於等於 | `stock >= 10` |
| `BETWEEN ... AND ...` | 在某個範圍內（含頭尾） | `price BETWEEN 300 AND 400` |
| `IN (...)` | 等於清單中的任一個 | `category_id IN (1, 4)` |
| `LIKE '...'` | 文字樣式比對 | `title LIKE '%入門%'` |
| `IS NULL` | 是空值 | `city IS NULL` |

### 文字與日期怎麼比較

文字要用單引號包住，完全相符才算：

```sql
SELECT title, author FROM books WHERE author = '陳育德';
```

```text
title                | author
程式設計的第一步     | 陳育德
Python 資料分析入門 | 陳育德
```

日期在 SQLite 中常以 `YYYY-MM-DD` 的文字格式存放（例如 `'2024-01-03'`）。這種格式剛好可以用大小比較，因為「年月日」的排列順序和字典順序一致：

```sql
SELECT id, ordered_at, status FROM orders WHERE ordered_at >= '2024-01-01' ORDER BY ordered_at;
```

```text
id | ordered_at | status
10 | 2024-01-03 | completed
11 | 2024-02-14 | pending
12 | 2024-03-09 | completed
13 | 2024-04-22 | completed
14 | 2024-05-05 | cancelled
15 | 2024-06-18 | pending
```

請注意：**日期寫成 `YYYY-MM-DD`（補零）才能這樣比較**。若寫成 `2024-1-3`，字串比較就會出錯。

:::tip[💡 小技巧]
`WHERE` 條件中的欄位名稱不要加引號（加了會變字串），但文字值一定要加單引號。判斷方式是：這是「欄位」還是「內容」？`price` 是欄位，`'價格'` 是內容。
:::

:::warning[⚠️ 常見錯誤]
`SELECT * FROM books WHERE price = '420'` 能不能查到？在 SQLite 中，因為型別寬容，它會成功；但在 MySQL 這類需要轉型的資料庫可能變慢或行為不同。**數字就寫數字**（不加引號），文字才加引號，才是最穩定的寫法。
:::

:::example[📝 例題 1：找出 2020 年以前出版的書]
**題目**：請寫一句 SQL，列出 `published_year` 小於 2020 的書名與出版年。

**步驟**：

1. 要顯示的欄位：`title`、`published_year`。
2. 條件：`published_year < 2020`。
3. 資料表：`books`。

**解答**：

```sql
SELECT title, published_year FROM books WHERE published_year < 2020;
```

結果有 4 本書：《深夜書店》（2019）、《海邊的燈塔》（2018）、《居家收納指南》（2019）、《旅行英語速成》（2017）。
:::

:::example[📝 例題 2：找出已取消的訂單]
**題目**：列出狀態為 `cancelled` 的訂單編號與訂購日期。

**步驟**：

1. 資料表是 `orders`。
2. 顯示欄位：`id`、`ordered_at`。
3. 條件：`status = 'cancelled'`（文字值要加單引號）。

**解答**：

```sql
SELECT id, ordered_at FROM orders WHERE status = 'cancelled';
```

結果是訂單 5（2023-05-20）與訂單 14（2024-05-05）。
:::

:::try[🧪 試試看]
寫一句 SQL，找出 `stock`（庫存）為 0 的書名與價格。再寫一句，找出 `category_id` 不等於 2 的書。
:::

:::key[🔑 名詞卡]
**`WHERE`**：條件篩選子句。**比較運算子**：`=`、`<>`、`>`、`<`、`>=`、`<=`。**ISO 日期格式**：`YYYY-MM-DD`，可直接用字串大小比較。
:::

:::quiz[🧠 小測 3-1]
**1. 想查出「價格大於 400」的書，條件該怎麼寫？**
- [x] `WHERE price > 400`
- [ ] `WHERE price => 400`
- [ ] `WHERE price > '400'` 最為標準

> 解析：數字直接寫，不須加引號；比較運算子是 `>=` 而不是 `=>`。

**2. 在 SQL 中「不等於」可以用哪個運算子？**
- [x] `<>`
- [ ] `==`
- [ ] `=/=`

> 解析：SQL 的不等於寫作 `<>`（也可用 `!=`）。

**3. 要查詢 `YYYY-MM-DD` 格式的日期欄位，下列哪個條件可以找出 2024 年以後的訂單？**
- [x] `ordered_at >= '2024-01-01'`
- [ ] `ordered_at >= 2024`
- [ ] `ordered_at LIKE 2024`

> 解析：日期是文字格式，要和相同格式的文字比較：`ordered_at >= '2024-01-01'`。
:::

## 3-2 組合多個條件：AND、OR、NOT

實務上很少只有一個條件。用 `AND`、`OR`、`NOT` 可以把條件組起來：

- `AND`：兩個條件都成立才成立。
- `OR`：至少一個成立就成立。
- `NOT`：把結果反過來。

```sql
SELECT title, price FROM books WHERE category_id = 2 AND price < 500;
```

```text
title            | price
程式設計的第一步 | 420
資料庫原理入門   | 480
```

### 括號與優先順序

`AND` 的優先順序比 `OR` 高——就像乘法比加法先算。以下的寫法**不是**你想的那樣：

```text
category_id = 1 OR category_id = 4 AND price > 300
```

資料庫會先算右半邊的 `category_id = 4 AND price > 300`，再和左邊用 `OR` 結合。想表達「先選這些分類，再限制價格」一定要加括號：

```sql
SELECT title, price FROM books
WHERE (category_id = 2 OR category_id = 3) AND price >= 450
ORDER BY price;
```

```text
title                | price
創意行銷密碼         | 450
資料庫原理入門       | 480
Python 資料分析入門 | 520
SQL 實戰手冊         | 560
```

### BETWEEN、IN 與 LIKE

`BETWEEN a AND b` 的意思是「介於 a 與 b 之間（含頭尾）」：

```sql
SELECT title, price FROM books WHERE price BETWEEN 300 AND 400 ORDER BY price;
```

```text
title          | price
簡單做菜 100 道 | 300
海邊的燈塔     | 320
城市漫遊記     | 350
深夜書店       | 360
小資理財術     | 380
```

`IN (清單)` 等於一連串的 `OR`，寫起來更簡潔：

```sql
SELECT title FROM books WHERE category_id IN (1, 4) ORDER BY title;
```

`LIKE` 用於文字樣式比對。兩個常用符號：`%` 代表「零個或多個字元」，`_` 代表「剛好一個字元」。

```sql
SELECT title FROM books WHERE title LIKE '%入門%';
```

```text
title
資料庫原理入門
Python 資料分析入門
```

| 寫法 | 意思 |
| --- | --- |
| `LIKE '王%'` | 以「王」開頭 |
| `LIKE '%書店'` | 以「書店」結尾 |
| `LIKE '%入門%'` | 包含「入門」 |
| `LIKE '__書店'` | 兩個字加上「書店」（例如「深夜書店」） |

:::tip[💡 小技巧]
多個條件用 `OR`，又不想漏掉重複的資料時，可以用 `IN`；想排除一組值可以用 `NOT IN (1, 2)`。但要注意 `NOT IN` 的清單裡如果有 `NULL`，結果會全部查不到（這是 SQL 三值邏輯的陷阱，第 3-3 節會說明）。
:::

:::warning[⚠️ 常見錯誤]
`WHERE category_id = 1 OR category_id = 4 AND price > 300` 這種沒加括號的條件，會因為優先順序而產生錯誤結果。**不確定時一律加括號**，可讀性也更好。
:::

:::example[📝 例題 1：加上括號的條件]
**題目**：想找出「文學小說或生活風格」類，而且價格高於 300 的書。請寫出 SQL 條件。

**步驟**：

1. 「文學小說」是 `category_id = 1`，「生活風格」是 `category_id = 4` → 用 `OR` 連起來並加括號。
2. 價格高於 300 → `price > 300`。
3. 兩個部分用 `AND` 結合。

**解答**：`WHERE (category_id = 1 OR category_id = 4) AND price > 300`。
:::

:::example[📝 例題 2：用 LIKE 找書名]
**題目**：列出所有書名含有「書店」兩個字的書。

**步驟**：

1. 文字比對用 `LIKE`。
2. 關鍵字在字串中，前後不確定 → 前後都用 `%`。
3. 寫成 `WHERE title LIKE '%書店%'`。

**解答**：結果是《深夜書店》。
:::

:::try[🧪 試試看]
寫一句 SQL，找出「電腦科技類、庫存超過 0」的書；再寫一句，找出「2023 年或 2024 年加入」的會員（提示：`joined_at >= '2023-01-01'`）。
:::

:::key[🔑 名詞卡]
**`AND`／`OR`／`NOT`**：邏輯運算子。**優先順序**：`AND` 先於 `OR`，加括號可改變順序。**`BETWEEN a AND b`**：含頭尾的範圍。**`IN`**：符合清單之一。**`LIKE`**：萬用字元比對，`%` 任意字元、`_` 單一字元。
:::

:::quiz[🧠 小測 3-2]
**1. 想找出「價格低於 300 **且** 是生活風格類」的書，條件怎麼寫？**
- [x] `WHERE category_id = 4 AND price < 300`
- [ ] `WHERE category_id = 4 OR price < 300`
- [ ] `WHERE category_id = 4 NOT price < 300`

> 解析：兩個條件都必須成立，使用 `AND`。

**2. `price BETWEEN 300 AND 400` 是否包含 300 與 400？**
- [x] 包含頭尾
- [ ] 不含頭尾
- [ ] 只含 300

> 解析：`BETWEEN` 是閉區間，等於 `price >= 300 AND price <= 400`。

**3. `title LIKE '%入門%'` 會找到什麼？**
- [x] 書名中任何位置含有「入門」的書
- [ ] 書名開頭是「入門」的書
- [ ] 書名結尾是「入門」的書

> 解析：`%` 代表任意長度的字元，放前面與後面都可以。
:::

## 3-3 處理空值與條件判斷

**`NULL` 的意思是「沒有值」**，例如新會員的 `city` 欄位還沒填。它不是空白字串 `''`，也不是數字 0。`NULL` 和任何值比較的結果都**不是真也不是假，而是「未知」**。

```sql
SELECT name, city FROM customers WHERE city IS NULL;
```

```text
name   | city
吳俊宏 | NULL
```

想找「不是空值」的資料，要用 `IS NOT NULL`：

```sql
SELECT name, city FROM customers WHERE city IS NOT NULL;
```

以下兩種寫法是**錯的**，查不到資料：

```text
WHERE city = NULL      -- 永遠是「未知」，不會成立
WHERE city <> NULL     -- 同樣不會成立
```

### COALESCE：把 NULL 換成看得懂的內容

`COALESCE(欄位, 替代值)` 會回傳第一個不是 `NULL` 的值。很適合用在顯示時：

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers ORDER BY id;
```

```text
name   | city
王小明 | 台北
林雅婷 | 台中
陳志明 | 高雄
黃美華 | 台北
張家豪 | 台中
李心怡 | 台南
吳俊宏 | 未填
郭佩君 | 台北
曾建國 | 台中
```

`IFNULL(欄位, 替代值)` 在 SQLite 與 MySQL 也能用，效果相同（SQL Server 叫 `ISNULL`，PostgreSQL 是 `COALESCE`）。

### CASE：在查詢裡套用 if...else

`CASE WHEN ... THEN ... ELSE ... END` 可以根據條件產生不同結果。例如把價格分成三級：

```sql
SELECT title, price,
  CASE
    WHEN price >= 500 THEN '高'
    WHEN price >= 350 THEN '中'
    ELSE '低'
  END AS level
FROM books;
```

```text
title                | price | level
程式設計的第一步     | 420   | 中
SQL 實戰手冊         | 560   | 高
資料庫原理入門       | 480   | 中
深夜書店             | 360   | 中
海邊的燈塔           | 320   | 低
城市漫遊記           | 350   | 中
小資理財術           | 380   | 中
創意行銷密碼         | 450   | 中
簡單做菜 100 道      | 300   | 低
居家收納指南         | 280   | 低
Python 資料分析入門 | 520   | 高
旅行英語速成         | 260   | 低
```

`CASE` 會**從上往下**檢查 `WHEN`，條件成立就回傳那一個 `THEN`，後面的就不再檢查。所以 `WHEN` 的順序很重要：如果先寫 `price >= 350`，那 560 元的書也會被判成「中」。

:::tip[💡 小技巧]
判斷式只要找出「成立的第一個」，因此 `CASE` 的條件由**嚴格到寬鬆**排列（先 `>= 500`、再 `>= 350`、最後 `ELSE`）才不會被前面的條件攔截。
:::

:::warning[⚠️ 常見錯誤]
`WHERE city = NULL` 與 `WHERE city <> NULL` 都查不到任何資料；請改成 `IS NULL`／`IS NOT NULL`。另外，`''`（空字串）不是 `NULL`，用 `WHERE city = ''` 會查到的是「有值但是空字串」的資料，兩者不可混用。
:::

:::example[📝 例題 1：用 COALESCE 補上預設文字]
**題目**：列出所有會員姓名與城市，城市沒填的顯示為「未填」。

**步驟**：

1. 欄位是 `name` 與 `city`。
2. 城市可能是 `NULL`，用 `COALESCE(city, '未填')` 取代。
3. 取別名 `city` 方便閱讀。

**解答**：

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers;
```
:::

:::example[📝 例題 2：用 CASE 替庫存分級]
**題目**：請寫出 SQL，顯示書名與庫存狀態：庫存 0 顯示「缺貨」、1 到 10 顯示「偏低」、其他顯示「充足」。

**步驟**：

1. 先判斷最嚴格的情況：`WHEN stock = 0 THEN '缺貨'`。
2. 再判斷 `WHEN stock <= 10 THEN '偏低'`。
3. 剩下的用 `ELSE '充足'`。

**解答**：

```sql
SELECT title, stock,
  CASE
    WHEN stock = 0 THEN '缺貨'
    WHEN stock <= 10 THEN '偏低'
    ELSE '充足'
  END AS stock_status
FROM books;
```
:::

:::try[🧪 試試看]
用 `CASE` 寫一句 SQL，把訂單狀態 `completed` 顯示為「完成」、`pending` 顯示為「處理中」、其他顯示「其他」。再體會看看：如果沒有 `ELSE`，不符合的列會得到什麼（提示：是 `NULL`）。
:::

:::key[🔑 名詞卡]
**`NULL`**：沒有值，與 0、空字串不同。**`IS NULL`／`IS NOT NULL`**：判斷空值的正確寫法。**`COALESCE`**：取第一個非空值。**`CASE`**：條件判斷運算式。
:::

:::quiz[🧠 小測 3-3]
**1. 要查出 `city` 欄位為空值的會員，正確條件是？**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = ''`

> 解析：`NULL` 只能用 `IS NULL` 判斷；`= NULL` 的結果永遠是「未知」。

**2. `COALESCE(city, '未填')` 的用途是什麼？**
- [x] `city` 是 NULL 時顯示「未填」，否則顯示原本的值
- [ ] 把所有的城市改成「未填」
- [ ] 刪除 `city` 為 NULL 的列

> 解析：`COALESCE` 回傳第一個不是 NULL 的值，適合補預設顯示文字。

**3. `CASE` 運算式中，如果沒有任何 `WHEN` 成立且沒有 `ELSE`，結果是什麼？**
- [x] NULL
- [ ] 0
- [ ] 會出錯，查詢失敗

> 解析：沒有 `ELSE` 時，全部條件都不符合的列會得到 `NULL`。
:::

## 3-4 排序與限制：ORDER BY 與 LIMIT

資料庫回傳的列沒有保證順序。要讓結果依某欄位排列，就用 `ORDER BY`：

```sql
SELECT title, price FROM books ORDER BY price DESC;
```

- `ASC`：由小到大（預設，可以省略）。
- `DESC`：由大到小。

可以同時指定多個欄位，會先依第一個欄位排，遇到相同值時才看第二個：

```sql
SELECT title, price FROM books ORDER BY price DESC, title LIMIT 5;
```

```text
title                | price
SQL 實戰手冊         | 560
Python 資料分析入門 | 520
資料庫原理入門       | 480
創意行銷密碼         | 450
程式設計的第一步     | 420
```

### NULL 排在哪裡？

`ORDER BY city` 時，`NULL` 排最前面（SQLite 的行為）：

```sql
SELECT name, city FROM customers ORDER BY city, name;
```

```text
name   | city
吳俊宏 | NULL
張家豪 | 台中
曾建國 | 台中
林雅婷 | 台中
王小明 | 台北
郭佩君 | 台北
黃美華 | 台北
李心怡 | 台南
陳志明 | 高雄
```

不同資料庫的行為不完全相同（MySQL 依 ASC／DESC 把 NULL 當最小值或最大值，PostgreSQL 預設把 NULL 當最大值），所以重要查詢最好用 `ORDER BY city IS NULL, city` 之類的寫法明確控制（SQLite 與 MySQL 支援這種布林排序）。

### 分頁：LIMIT 與 OFFSET

`LIMIT 3` 取前 3 列，`OFFSET 3` 跳過前 3 列。兩個合起來就是「分頁」：

```sql
SELECT title, price FROM books ORDER BY price DESC LIMIT 3 OFFSET 3;
```

```text
title          | price
創意行銷密碼   | 450
程式設計的第一步 | 420
小資理財術     | 380
```

第 1 頁（`LIMIT 3 OFFSET 0`）是前三名，第 2 頁（`OFFSET 3`）就是第 4 到第 6 名。`OFFSET` 的數字等於「前面幾頁的列數相加」。

:::tip[💡 小技巧]
排序時如果可能遇到相同值，最好加第二個排序欄位（例如 `ORDER BY price DESC, id`），結果才會穩定、可預期；分頁時尤其重要，否則下一頁可能出現重複或漏掉的列。
:::

:::warning[⚠️ 常見錯誤]
`SELECT * FROM books LIMIT 10;` 不是「最貴的 10 本」，只是隨機取前 10 列。要排序一定要寫 `ORDER BY`，而且 `ORDER BY` 一定放在 `LIMIT` 之前。另一個常見錯誤是把 `LIMIT` 誤當成 `OFFSET` 用：`LIMIT 10, 3`（MySQL 的寫法）意思不同，標準 SQL 請用 `LIMIT ... OFFSET ...`。
:::

:::example[📝 例題 1：找出庫存最多的前三本書]
**題目**：依庫存由高到低排列，列出前三本書的書名與庫存。

**步驟**：

1. 顯示 `title`、`stock`。
2. 依 `stock` 由大到小 → `ORDER BY stock DESC`。
3. 只取前三列 → `LIMIT 3`。

**解答**：

```sql
SELECT title, stock FROM books ORDER BY stock DESC LIMIT 3;
```

結果依序是《旅行英語速成》（40）、《簡單做菜 100 道》（30）、《深夜書店》（25）。
:::

:::example[📝 例題 2：第二頁的資料]
**題目**：書店網頁每頁顯示 5 本書，依書名排序。請問第二頁顯示哪 5 本書？

**步驟**：

1. 第二頁要跳過第一頁的 5 列 → `OFFSET 5`。
2. 每頁取 5 列 → `LIMIT 5`。
3. 依書名排序 → `ORDER BY title`。

**解答**：

```sql
SELECT title FROM books ORDER BY title LIMIT 5 OFFSET 5;
```
:::

:::try[🧪 試試看]
寫一句 SQL，依加入日期由新到舊列出前 4 位會員的姓名與 `joined_at`。再想一想：如果想把排序反過來，要改哪一個字？
:::

:::key[🔑 名詞卡]
**`ORDER BY`**：排序子句，`ASC` 遞增、`DESC` 遞減。**多欄排序**：先依第一欄，相同值再依第二欄。**`LIMIT`**：取幾列。**`OFFSET`**：跳過幾列。**分頁**：`LIMIT ... OFFSET ...` 的組合。
:::

:::quiz[🧠 小測 3-4]
**1. 想把書籍依價格由高到低排序，正確寫法是？**
- [x] `ORDER BY price DESC`
- [ ] `ORDER BY price ASC`
- [ ] `SORT BY price HIGH`

> 解析：由大到小是 `DESC`（遞減）；`ASC` 是由小到大。

**2. 下列哪一句會取出「價格第 4 到第 6 貴」的書？**
- [x] `ORDER BY price DESC LIMIT 3 OFFSET 3`
- [ ] `ORDER BY price DESC LIMIT 6`
- [ ] `ORDER BY price ASC LIMIT 3 OFFSET 6`

> 解析：先排序，再跳過前 3 列、取 3 列，就是第 4～6 名。

**3. 關於 `ORDER BY`，下列何者正確？**
- [x] 可以同時指定多個欄位，例如 `ORDER BY price DESC, title`
- [ ] 一定要放在 `WHERE` 前面
- [ ] 一次只能排序一個欄位

> 解析：多欄排序用逗號分隔；`ORDER BY` 放在 `WHERE` 之後、`LIMIT` 之前。
:::

:::challenge[🔥 挑戰題]
書店要發送「久未回頭」的提醒信：找出 2024 年以前加入、而且城市不是「台北」的會員，依加入日期由早到晚排列，並用 `CASE` 把城市顯示為「外縣市（城市）」。請寫出完整的 SQL（提示：`city IS NULL` 的人不算台北，記得處理）。
:::

:::exam[🏆 大測：第 3 章]
**1. 要找出 `price` 大於 400 的書，用哪個條件？**
- [x] `WHERE price > 400`
- [ ] `WHERE price >= 400`（這會包含 400）
- [ ] `WHERE price GT 400`

> 解析：大於用 `>`；`>=` 會包含等於 400 的列。

**2. `AND` 與 `OR` 混用時，哪一個運算子優先？**
- [x] `AND`
- [ ] `OR`
- [ ] 依寫的前後順序

> 解析：和乘法先於加法一樣，`AND` 先於 `OR`；要改變順序需加括號。

**3. 想找出 `city` 欄位為 NULL 的會員，條件是？**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = 'NULL'`

> 解析：判斷空值必須用 `IS NULL`，`= NULL` 永遠不成立。

**4. 下列哪一句能找出「書名以『深夜』開頭」的書？**
- [x] `WHERE title LIKE '深夜%'`
- [ ] `WHERE title LIKE '%深夜'`
- [ ] `WHERE title = '深夜'`

> 解析：`%` 放在後面表示「後面接任意字元」，即開頭符合。

**5. `price BETWEEN 300 AND 400` 等於下列哪一個條件？**
- [x] `price >= 300 AND price <= 400`
- [ ] `price > 300 AND price < 400`
- [ ] `price >= 300 OR price <= 400`

> 解析：`BETWEEN` 包含頭尾，等於 `>=` 與 `<=` 的組合，前提是兩個條件都要成立（AND）。

**6. `COALESCE(city, '未填')` 當 `city` 是 `'台北'` 時，結果是？**
- [x] 台北
- [ ] 未填
- [ ] NULL

> 解析：`COALESCE` 回傳第一個非 NULL 的值，這裡 `city` 有值，直接回傳。

**7. 哪一句能正確地依庫存由多到少排列，只取前 3 列？**
- [x] `SELECT title FROM books ORDER BY stock DESC LIMIT 3;`
- [ ] `SELECT title FROM books LIMIT 3 ORDER BY stock DESC;`
- [ ] `SELECT title FROM books ORDER BY stock ASC LIMIT 3;`

> 解析：`ORDER BY` 必須在 `LIMIT` 之前；由多到少用 `DESC`。

**8. `LIMIT 5 OFFSET 10` 的意思是什麼？**
- [x] 跳過前 10 列，取之後的 5 列
- [ ] 取第 5 到第 10 列
- [ ] 取前 10 列中的 5 列

> 解析：`OFFSET` 是「先跳過幾列」，`LIMIT` 是「再取幾列」。

**9. 在 SQLite 中 `ORDER BY city` 時，`NULL` 會排在哪裡？**
- [x] 最前面
- [ ] 最後面
- [ ] 會被自動刪除

> 解析：SQLite 將 NULL 視為最小值，ASC 排序時排在最前面；其他資料庫可能不同。

**10. 想把查詢結果的欄位改名為 `price_level`，且依價格分級，應該用哪一個運算式？**
- [x] `CASE WHEN price >= 500 THEN '高' ELSE '低' END AS price_level`
- [ ] `COALESCE(price, 'price_level')`
- [ ] `price AS price_level = CASE END`

> 解析：分級需要條件判斷，用 `CASE ... WHEN ... THEN ... ELSE ... END`，再用 `AS` 取別名。
:::
