---
title: 用 JOIN 串起多張表
order: 5
level: 2
minutes: 22
summary: '學會用資料表別名與 JOIN 把多張表接起來：INNER JOIN 的配對原理、多表連接、LEFT JOIN 找「沒有資料」的列，以及自連接、CROSS JOIN 與 UNION 的基本用法。'
---

:::note[📌 本章重點]
真實的資料庫不會只有一張表。本章學會 SQL 最重要的技巧：**JOIN**——用主鍵與外鍵把資料表串起來，從「訂單編號」一路查到「買了哪本書、哪一位客人買的」。
:::

## 5-1 為什麼要拆表：JOIN 的概念

第 1 章提過：為了避免重複，我們把資料拆到不同表，用編號互相參照。例如 `order_items` 只存 `book_id`：

| id | order_id | book_id | quantity | unit_price |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 420 |
| 2 | 1 | 4 | 2 | 360 |

光看這張表，你只知道「買了編號 1 和編號 4 的書」。要知道書名，就得**把兩張表接起來**。`JOIN` 就是在做這件事：**在同一個查詢裡，把兩張表依某個條件配對，每一列配對成功的就合併成一列輸出。**

```sql
SELECT oi.id, oi.book_id, b.title
FROM order_items oi
JOIN books b ON oi.book_id = b.id
ORDER BY oi.id
LIMIT 5;
```

```text
id | book_id | title
1  | 1       | 程式設計的第一步
2  | 4       | 深夜書店
3  | 7       | 小資理財術
4  | 2       | SQL 實戰手冊
5  | 9       | 簡單做菜 100 道
```

### 拆解這段 SQL

1. `FROM order_items oi`：從 `order_items` 表開始，給它一個**別名** `oi`（Alias）。
2. `JOIN books b`：要連接 `books` 表，別名叫 `b`。
3. `ON oi.book_id = b.id`：連接條件——`order_items` 的 `book_id` 要等於 `books` 的 `id`。
4. `SELECT oi.id, oi.book_id, b.title`：因為兩個表都有 `id` 欄位，必須用「別名.欄位」指明是哪一張表的。

**為什麼要取別名？** 當兩張表有同名欄位（例如都有 `id`），資料庫需要你講清楚；取了別名 `oi`、`b` 以後，寫 `oi.id` 與 `b.id` 一目了然，也少打很多字。

:::tip[💡 小技巧]
別名習慣用表的英文縮寫（`orders` → `o`、`books` → `b`、`customers` → `c`、`order_items` → `oi`）。當要連接三四張表時，統一規則能大幅降低寫錯欄位的機率。
:::

:::warning[⚠️ 常見錯誤]
**忘記寫 `ON` 條件**：`SELECT * FROM order_items, books;` 沒有條件會變成「每一列與每一列都配對」（笛卡爾積），26 列的 `order_items` 乘上 12 列的 `books` 會得到 312 列，完全沒有意義而且很慢。連接多張表時一定要寫 `ON`。
:::

:::example[📝 例題 1：讀懂 JOIN 查詢]
**題目**：請說明這句 SQL 在做什麼：
`SELECT oi.id, b.title FROM order_items oi JOIN books b ON oi.book_id = b.id WHERE oi.order_id = 1;`

**步驟**：

1. `FROM order_items oi JOIN books b ON oi.book_id = b.id`：把訂單明細與書籍表用「明細的 book_id = 書的 id」配對。
2. `WHERE oi.order_id = 1`：只看訂單 1 的明細。
3. `SELECT oi.id, b.title`：顯示明細編號與書名。

**解答**：找出訂單 1 所購買的每一本書，顯示明細編號與書名。
:::

:::example[📝 例題 2：選擇 JOIN 的連接條件]
**題目**：要把 `orders`（訂單）與 `customers`（會員）接起來，應該用哪一個條件？

**步驟**：

1. `orders` 的 `customer_id` 是外鍵，指向 `customers` 的 `id`。
2. 所以連接條件是 `orders.customer_id = customers.id`。
3. 寫成 `JOIN customers c ON c.id = o.customer_id`。

**解答**：`JOIN customers c ON c.id = o.customer_id`。
:::

:::try[🧪 試試看]
寫一句 SQL，把 `books` 與 `categories` 接起來，顯示書名與分類名稱（提示：`b.category_id = c.id`），只取前 5 列。
:::

:::key[🔑 名詞卡]
**JOIN**：連接多張資料表。**表別名（table alias）**：`FROM books b` 中的 `b`。**`ON`**：指定連接條件。**笛卡爾積**：沒有連接條件時，兩表列數相乘的結果。
:::

:::quiz[🧠 小測 5-1]
**1. `SELECT ... FROM order_items oi JOIN books b ON oi.book_id = b.id` 中，`ON` 後面的條件在做什麼？**
- [x] 指定兩張表要如何配對
- [ ] 篩選價格大於 400 的書
- [ ] 把兩張表排序

> 解析：`ON` 是連接條件，決定哪一列與哪一列配對。

**2. 為什麼要寫 `oi.id` 而不是只寫 `id`？**
- [x] 兩張表都有 `id` 欄位，需要指明是哪一張表的
- [ ] `id` 是保留字
- [ ] 沒有作用，只是好看

> 解析：同名欄位在 JOIN 時會產生歧義，必須用表別名指定。

**3. 如果 `JOIN` 沒有寫 `ON` 條件，會發生什麼？**
- [x] 兩表的每一列都和另一表的每一列配對（笛卡爾積）
- [ ] 查詢一定出錯
- [ ] 自動依 `id` 連接

> 解析：沒有連接條件就會做交叉連接，結果筆數暴增。
:::

## 5-2 INNER JOIN 與多表連接

`JOIN` 預設就是 `INNER JOIN`（內部連接）：**兩邊都配對成功的列才會出現在結果中**。如果一筆訂單的 `customer_id` 在 `customers` 表裡找不到對應的客人，那一筆就不會被列出來。

```sql
SELECT o.id AS order_id, c.name AS customer, o.ordered_at, o.status
FROM orders o
JOIN customers c ON o.customer_id = c.id
ORDER BY o.id
LIMIT 5;
```

```text
order_id | customer | ordered_at | status
1        | 王小明   | 2023-01-10 | completed
2        | 林雅婷   | 2023-02-05 | completed
3        | 王小明   | 2023-03-12 | completed
4        | 陳志明   | 2023-04-02 | completed
5        | 黃美華   | 2023-05-20 | cancelled
```

### 連接三張表

每多一張表，就多一個 `JOIN ... ON ...`。要看訂單 1 買了哪幾本書、各買幾本，需要 `orders`、`order_items`、`books` 三張表：

```sql
SELECT o.id AS order_id, b.title, oi.quantity, oi.unit_price,
       oi.quantity * oi.unit_price AS subtotal
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN books b ON b.id = oi.book_id
WHERE o.id = 1
ORDER BY oi.id;
```

```text
order_id | title            | quantity | unit_price | subtotal
1        | 程式設計的第一步 | 1        | 420        | 420
1        | 深夜書店         | 2        | 360        | 720
```

### JOIN 搭配彙總與篩選

JOIN 之後一樣可以 `WHERE`、`GROUP BY`、`ORDER BY`。例如「**已完成的訂單中，各書銷量前五名**」：

```sql
SELECT b.title, SUM(oi.quantity) AS sold
FROM books b
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY b.id
ORDER BY sold DESC, b.id
LIMIT 5;
```

```text
title            | sold
程式設計的第一步 | 3
SQL 實戰手冊     | 3
深夜書店         | 3
海邊的燈塔       | 2
城市漫遊記       | 2
```

### 計算營業額

把 `order_items` 與 `orders` 連接只取「已完成」的訂單，就能算營業額：

```sql
SELECT SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed';
```

```text
revenue
8240
```

:::tip[💡 小技巧]
JOIN 有幾張表，要在一個條件句裡寫清楚「表 A 怎麼接表 B、表 B 怎麼接表 C」。如果順序隨意插，很可能造成多對多配對、結果重複計算。寫多表 JOIN 前，可以先在紙上畫出 `order_items → orders → customers` 的連接路線。
:::

:::warning[⚠️ 常見錯誤]
別把條件寫錯位置：`WHERE o.status = 'completed'` 是「連接完成後再篩選列」，和把條件寫在 `ON` 後面（`LEFT JOIN` 時才會不同，下一節說明）意義不一樣。另外，JOIN 之後用 `COUNT(*)` 時要小心：一筆訂單配到多筆明細，會被算成多列，若想算訂單數要用 `COUNT(DISTINCT o.id)`。
:::

:::example[📝 例題 1：查某位客人的所有訂單]
**題目**：請寫一句 SQL，找出「王小明」的所有訂單編號與訂購日期，依日期排序。

**步驟**：

1. 連接 `orders o` 與 `customers c`，條件 `o.customer_id = c.id`。
2. 篩選 `WHERE c.name = '王小明'`。
3. 顯示 `o.id`、`o.ordered_at`，排序 `ORDER BY o.id`。

**解答**：

```sql
SELECT o.id, o.ordered_at
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE c.name = '王小明'
ORDER BY o.id;
```

結果：訂單 1（2023-01-10）、訂單 3（2023-03-12）、訂單 10（2024-01-03）。
:::

:::example[📝 例題 2：列出電腦科技類的書與分類名稱]
**題目**：列出分類名稱為「電腦科技」的所有書名，依書籍編號排序。

**步驟**：

1. 連接 `books b` 與 `categories c`：`ON b.category_id = c.id`。
2. 篩選：`WHERE c.name = '電腦科技'`。
3. 顯示 `b.title`。

**解答**：

```sql
SELECT b.title
FROM books b
JOIN categories c ON b.category_id = c.id
WHERE c.name = '電腦科技'
ORDER BY b.id;
```

結果是《程式設計的第一步》、《SQL 實戰手冊》、《資料庫原理入門》、《Python 資料分析入門》四本。
:::

:::try[🧪 試試看]
寫一句 SQL，連接 `orders` 與 `order_items`，算出每張「已完成」訂單的明細金額加總（提示：`GROUP BY o.id`、`SUM(oi.quantity * oi.unit_price)`）。
:::

:::key[🔑 名詞卡]
**INNER JOIN**：只保留兩邊都配對成功的列。**多表連接**：`FROM a JOIN b ON ... JOIN c ON ...`。**`COUNT(DISTINCT 欄位)`**：連接後避免重複計算列數的技巧。
:::

:::quiz[🧠 小測 5-2]
**1. `JOIN` 預設是哪一種連接？**
- [x] INNER JOIN（只保留兩邊都配對成功的列）
- [ ] LEFT JOIN
- [ ] CROSS JOIN

> 解析：寫 `JOIN` 等同於寫 `INNER JOIN`。

**2. 連接 `orders`、`order_items`、`books` 三張表，需要幾個 `ON` 條件？**
- [x] 2 個
- [ ] 1 個
- [ ] 3 個

> 解析：每多接一張表就多一個 `ON`；從第一張表「接一次」算一個，三張表共兩個連接。

**3. 在 JOIN 之後用 `COUNT(*)` 計算訂單數，可能出現什麼問題？**
- [x] 一筆訂單對到多筆明細時，會被重複計算
- [ ] 不會有任何問題
- [ ] `COUNT(*)` 在 JOIN 中不能使用

> 解析：結果的列數是配對後的列數，因此要用 `COUNT(DISTINCT o.id)` 才是真正的訂單數。
:::

## 5-3 LEFT JOIN：連「沒有」的資料也找出來

`INNER JOIN` 只留下配對成功的列。但如果想看「**每一位客人有幾筆訂單**」，包含「一筆訂單都沒有」的客人呢？這就要用 `LEFT JOIN`（左連接）：

**左邊的表（`customers`）每一列都會保留**，右邊（`orders`）沒有對應資料的話，就補上 `NULL`。

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

```text
name   | order_count
王小明 | 3
林雅婷 | 3
陳志明 | 2
黃美華 | 2
李心怡 | 2
張家豪 | 1
吳俊宏 | 1
郭佩君 | 1
曾建國 | 0
```

請注意「曾建國」：他沒有任何訂單，如果用 `INNER JOIN` 就不會出現在結果中；`LEFT JOIN` 保留了他，並讓 `COUNT(o.id)` 得到 0（`COUNT` 會略過 NULL）。

### 找出「沒有訂單的客人」

反過來利用 `NULL`，就可以找出沒有對應資料的列：

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

```text
name
曾建國
```

因為 `LEFT JOIN` 會把「找不到訂單」的那一列補成 `o.id = NULL`，再用 `WHERE o.id IS NULL` 把它挑出來。這是找出「**從未發生過的關聯**」的標準寫法（例如：哪些商品從來沒被買過、哪些會員不曾下單）。

### 用 LEFT JOIN 做城市統計

```sql
SELECT c.city, COUNT(DISTINCT c.id) AS customers, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.city
ORDER BY orders DESC, c.city;
```

```text
city   | customers | orders
台北   | 3         | 6
台中   | 3         | 4
台南   | 1         | 2
高雄   | 1         | 2
NULL   | 1         | 1
```

:::tip[💡 小技巧]
`LEFT JOIN` 的第三步要記住兩個口訣：**「把條件放在 `WHERE`」與「放在 `ON`」是不一樣的**。放在 `WHERE` 會把 `NULL` 補齊的列（沒配對到的）也一起濾掉，常常就變成了 `INNER JOIN`。若想維持「左表全部保留」，篩選右表的條件要寫在 `ON` 後面。
:::

:::warning[⚠️ 常見錯誤]
`WHERE o.status = 'completed'` 寫在 `LEFT JOIN` 的 `WHERE` 中，會把「沒有訂單的客人」濾掉，因為他們的 `o.status` 是 `NULL`。如果你希望「沒訂單的客人也算 0」，要把條件寫成 `WHERE o.status = 'completed' OR o.status IS NULL`，或更正確地放到 `ON`：`LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'`。
:::

:::example[📝 例題 1：找出沒有訂單的客人]
**題目**：寫一句 SQL，列出從未下單的客人姓名。

**步驟**：

1. `customers c LEFT JOIN orders o ON o.customer_id = c.id`。
2. 沒配對到的那一列，`o.id` 會是 `NULL`。
3. 加 `WHERE o.id IS NULL`。

**解答**：

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

結果：曾建國。
:::

:::example[📝 例題 2：每位客人的下單次數]
**題目**：列出每位客人的姓名與訂單數（包括 0 筆），訂單數多的排前面。

**步驟**：

1. 用 `LEFT JOIN` 才能保留 0 筆訂單的客人。
2. 依 `c.id` 分組，`COUNT(o.id)` 計算訂單數。
3. 排序 `ORDER BY order_count DESC`。

**解答**：

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```
:::

:::try[🧪 試試看]
寫一句 SQL，找出「從來沒有出現在任何訂單明細中」的書（提示：從 `books` 開始 `LEFT JOIN order_items`，再 `WHERE oi.id IS NULL`）。
:::

:::key[🔑 名詞卡]
**LEFT JOIN**：保留左表全部列，右表沒有對應時補 `NULL`。**找「沒有」的資料**：`LEFT JOIN ... WHERE 右表.id IS NULL`。**`ON` 與 `WHERE` 的差別**：條件的位置影響是否保留左表未配對的列。
:::

:::quiz[🧠 小測 5-3]
**1. 要列出所有客人（含沒有訂單的），該用哪一種 JOIN？**
- [x] `customers LEFT JOIN orders`
- [ ] `customers INNER JOIN orders`
- [ ] `orders INNER JOIN customers`

> 解析：需要保留左表所有列，即使沒有對應的訂單，因此用 `LEFT JOIN`。

**2. 只想找出「沒有訂單的客人」，最常用的寫法是？**
- [x] `LEFT JOIN ... WHERE o.id IS NULL`
- [ ] `INNER JOIN ... WHERE o.id = 0`
- [ ] `JOIN ... ON o.customer_id = NULL`

> 解析：`LEFT JOIN` 後右表沒配對到的欄位是 NULL，用 `IS NULL` 過濾即可。

**3. 執行 `customers LEFT JOIN orders ... WHERE o.status = 'completed'` 後，沒有訂單的客人會怎樣？**
- [x] 不會出現在結果中，因為他的 `o.status` 是 NULL，不符合條件
- [ ] 一定會出現在結果中
- [ ] 會出現在結果中但 `o.status` 變成 0

> 解析：`WHERE` 的條件對 NULL 不成立，所以被濾掉；若想保留他們，條件要放在 `ON`。
:::

## 5-4 其他連接方式：自連接、CROSS JOIN 與 UNION

### 自連接（Self Join）：把同一張表當成兩張表

有時一張表要「自己跟自己」比對。例如想找出「同一位作者寫了兩本以上的書」——我們把 `books` 表用兩個別名 `a`、`b` 當成兩張表：

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id;
```

```text
book1            | book2
程式設計的第一步 | Python 資料分析入門
```

- `a.author = b.author`：同一作者。
- `a.id < b.id`：避免自己和自己配對，也避免同一組出現兩次（A→B 與 B→A 只留一個）。
- 這樣「陳育德的兩本書」就只會出現一列。

自連接常用於「員工與他的主管都在同一張表」、或「找出同分的人」等情境。

### CROSS JOIN：兩張表的「任意組合」

`CROSS JOIN` 沒有 `ON` 條件，會把兩張表的每一列都和另一張表的每一列配對：

```sql
SELECT COUNT(*) AS combinations FROM categories CROSS JOIN categories;
```

```text
combinations
16
```

4 個分類 × 4 個分類 = 16 種組合。適合用來「產生所有搭配」：例如把 `<分店 × 分類>` 的每一種組合都列出一列，再用 `LEFT JOIN` 補上實際的銷售數字（沒賣出的就會是 NULL）。不小心寫成 `FROM A, B` 沒有加條件時，也會變成 CROSS JOIN。

### UNION：把兩個查詢結果接在一起

`UNION` 是「上下相接」，和 `JOIN` 的「左右擴展」不同。例如把舊書與新書列在一起：

```sql
SELECT title, '舊書' AS tag FROM books WHERE published_year <= 2020
UNION ALL
SELECT title, '新書' AS tag FROM books WHERE published_year >= 2023
ORDER BY tag, title;
```

```text
title                | tag
Python 資料分析入門 | 新書
城市漫遊記           | 新書
居家收納指南         | 舊書
旅行英語速成         | 舊書
海邊的燈塔           | 舊書
深夜書店             | 舊書
簡單做菜 100 道      | 舊書
資料庫原理入門       | 舊書
```

`UNION ALL` 保留重複；`UNION`（不加 ALL）會自動**去掉完全相同的列**。要合併兩個查詢，必須**欄位數相同、型別相容**。`ORDER BY` 只能寫在最後一個查詢後面。

### USING：兩表欄位同名時的簡寫

當兩張表連接的欄位名稱相同，可以用 `USING (欄位)` 取代 `ON a.欄位 = b.欄位`。例如自連接找同作者時，也可以寫成 `JOIN books b USING (author)`。但 SQLite 中若兩個表都有相同的 `id` 欄位，可能會造成 `SELECT a.title` 以外的欄位歧義，所以本書主要還是用 `ON`。

:::tip[💡 小技巧]
`UNION` 會自動去重，因此比 `UNION ALL` 慢一點。如果兩邊的資料本來就不會重複（例如兩個不同年份的區間），用 `UNION ALL` 效能更好。
:::

:::warning[⚠️ 常見錯誤]
`UNION` 的兩個查詢，欄位**數量與順序**要對齊，`SELECT title FROM ... UNION SELECT id, name FROM ...` 會因為欄位數不同而報錯；而 `UNION SELECT author FROM ...` 雖然數量相同，卻會把「書名」與「作者」混在一起——欄位的**意義**也要對齊。
:::

:::example[📝 例題 1：找出同一位作者寫了哪些書]
**題目**：請用自連接找出「陳育德」的兩本書的書名組合。

**步驟**：

1. 把 `books` 當成 `a` 與 `b` 兩張表。
2. 連接條件：`a.author = b.author AND a.id < b.id`。
3. 再加篩選 `WHERE a.author = '陳育德'`。

**解答**：

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id
WHERE a.author = '陳育德';
```

結果：《程式設計的第一步》與《Python 資料分析入門》。
:::

:::example[📝 例題 2：UNION ALL 與 UNION 的差別]
**題目**：有兩句查詢都會查出《深夜書店》，用 `UNION` 與用 `UNION ALL` 接起來，結果列數有什麼不同？

**步驟**：

1. 假設第一句查出 2 列，第二句也查出 2 列，其中 1 列兩邊相同。
2. `UNION ALL`：直接接起來 → 4 列。
3. `UNION`：接起來後去掉完全重複的列 → 3 列。

**解答**：`UNION` 會去重，列數較少；`UNION ALL` 保留全部，列數是兩者相加。
:::

:::try[🧪 試試看]
寫一句 `UNION ALL`，列出「已完成的訂單編號」與「已取消的訂單編號」，並加上一個欄位標記是哪一種狀態（提示：`SELECT id, 'completed' AS kind FROM orders WHERE status = 'completed' UNION ALL ...`）。
:::

:::key[🔑 名詞卡]
**自連接**：同一張表用別名當成多張表來連接。**`CROSS JOIN`**：兩表每一列互相配對（笛卡爾積）。**`UNION`**：上下合併查詢結果並去重。**`UNION ALL`**：合併但保留重複。**`USING`**：同名欄位的連接簡寫。
:::

:::quiz[🧠 小測 5-4]
**1. 自連接時，為什麼要在 `ON` 加上 `a.id < b.id`？**
- [x] 避免自己與自己配對，也避免同一組出現兩次
- [ ] 這樣可以加快查詢速度
- [ ] 這是 SQL 語法規定的必要條件

> 解析：`a.id < b.id` 確保只保留「小的配大的」一次，結果中每組只出現一列。

**2. `UNION` 與 `UNION ALL` 的差別是什麼？**
- [x] `UNION` 會去除重複列，`UNION ALL` 全部保留
- [ ] 兩者完全一樣
- [ ] `UNION ALL` 會排序，`UNION` 不會

> 解析：`UNION` 是去重合併；`UNION ALL` 是直接接起來。

**3. 下列哪一種連接「沒有 `ON` 條件」，會把兩表每一列兩兩配對？**
- [x] CROSS JOIN
- [ ] INNER JOIN
- [ ] LEFT JOIN

> 解析：CROSS JOIN 就是笛卡爾積，常需要明確的使用意圖，否則會產生大量結果。
:::

:::challenge[🔥 挑戰題]
請寫出一份「會員購物報表」：列出每位會員的姓名、已完成的訂單數，以及已完成訂單的總金額（沒有的顯示 0）。提示：可能要用 `LEFT JOIN orders`、再 `LEFT JOIN order_items`，並把「訂單狀態」的條件小心處理（想清楚應該放在 `ON` 還是 `WHERE`）。
:::

:::exam[🏆 大測：第 5 章]
**1. `JOIN ... ON a.id = b.a_id` 中，`ON` 的作用是？**
- [x] 指定連接條件
- [ ] 排序
- [ ] 限制顯示的欄位

> 解析：`ON` 決定兩張表的列要如何配對。

**2. `JOIN` 預設是哪一種？**
- [x] INNER JOIN
- [ ] LEFT JOIN
- [ ] FULL JOIN

> 解析：寫 `JOIN` 等於 `INNER JOIN`，只回傳兩邊都配對成功的列。

**3. 要列出「所有會員，即使他們沒有任何訂單」，該怎麼做？**
- [x] `customers c LEFT JOIN orders o ON o.customer_id = c.id`
- [ ] `orders LEFT JOIN customers`
- [ ] `customers INNER JOIN orders`

> 解析：左表是 `customers`，用 `LEFT JOIN` 才能保留沒有訂單的會員。

**4. `LEFT JOIN` 之後，`WHERE o.id IS NULL` 會找出什麼？**
- [x] 右表中沒有對應資料的列（例如沒有訂單的客人）
- [ ] 所有訂單
- [ ] 所有客人

> 解析：沒有配對到的列，右表欄位會是 NULL，用 `IS NULL` 就找到「沒有資料」的那一批。

**5. 連接 `orders`、`order_items`、`books` 三張表格時，至少需要幾個 `ON`？**
- [x] 2
- [ ] 1
- [ ] 3

> 解析：三張表需要兩條「橋」：orders ↔ order_items、order_items ↔ books。

**6. 自連接時加上 `a.id < b.id` 的主要目的是？**
- [x] 避免自我配對與重複的組合
- [ ] 讓結果依照 id 排序
- [ ] 讓查詢回傳兩倍資料

> 解析：`a.id < b.id` 只保留每一組配對的其中一個方向。

**7. 想把兩段查詢結果上下合併，且不希望重複的列出現兩次，應使用？**
- [x] `UNION`
- [ ] `UNION ALL`
- [ ] `JOIN`

> 解析：`UNION` 會去除重複；`UNION ALL` 不會。

**8. `CROSS JOIN` 的結果列數如何計算？**
- [x] 兩張表列數相乘
- [ ] 兩張表列數相加
- [ ] 較大的一張表的列數

> 解析：每一列都與另一表的每一列配對，所以是相乘（笛卡爾積）。

**9. `LEFT JOIN` 時，若把「右表條件」寫在 `WHERE` 而沒有寫在 `ON`，可能有什麼後果？**
- [x] 沒有配對到的列（右表為 NULL）會被濾掉，結果變成像 INNER JOIN
- [ ] 查詢一定會出錯
- [ ] 自動改成 CROSS JOIN

> 解析：NULL 不滿足 `WHERE` 條件而被濾除，左表想保留的資料就消失了。

**10. 想算出「已完成的訂單總金額」，正確的查詢是？**
- [x] `SELECT SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed';`
- [ ] `SELECT SUM(quantity) FROM order_items WHERE status = 'completed';`
- [ ] `SELECT SUM(oi.unit_price) FROM orders o WHERE o.status = 'completed';`

> 解析：需要 JOIN `orders` 過濾狀態，且要乘以數量才能算出金額；`order_items` 本身沒有 `status` 欄位。
:::
