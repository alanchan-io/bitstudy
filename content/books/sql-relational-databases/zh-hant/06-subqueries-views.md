---
title: 子查詢、CTE 與檢視表
order: 6
level: 2
minutes: 22
summary: '學會把一個查詢放進另一個查詢裡：純量子查詢、IN 與 EXISTS 的相關子查詢、FROM 中的衍生表、WITH 的 CTE（含遞迴），以及用 VIEW 把常用查詢存下來。'
---

:::note[📌 本章重點]
有些問題要「先算一個結果，再拿來當條件」：例如「比平均價格貴的書有哪些？」。本章學會**子查詢**（在查詢裡放另一個查詢）、**CTE**（`WITH`，替查詢取名字）與**檢視表**（`VIEW`，把查詢存進資料庫）。
:::

## 6-1 子查詢：把查詢結果當成條件

**子查詢（subquery）** 就是「查詢裡面的查詢」，用小括號包住。最簡單的用法是放在 `WHERE` 裡，產生一個可以比較的值：

```sql
SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;
```

```text
title                | price
SQL 實戰手冊         | 560
Python 資料分析入門 | 520
資料庫原理入門       | 480
創意行銷密碼         | 450
程式設計的第一步     | 420
```

執行時，資料庫會先執行括號裡的 `(SELECT AVG(price) FROM books)`，算出平均價格 390.0，再拿去和外層的 `price` 比較。這種**只回傳一個值**（一列一欄）的子查詢叫做**純量子查詢（scalar subquery）**。

### IN 搭配子查詢

子查詢回傳的是一整欄清單時，可以搭配 `IN`：

```sql
SELECT name, email
FROM customers
WHERE city IN (SELECT city FROM customers WHERE name = '王小明')
ORDER BY id;
```

```text
name   | email
王小明 | ming@example.com
黃美華 | meihua@example.com
郭佩君 | peijun@example.com
```

意思是：「先找出王小明住的城市（台北），再找出所有住在台北的會員。」也可以多層嵌套：

```sql
SELECT name
FROM customers
WHERE id IN (
  SELECT customer_id
  FROM orders
  WHERE id IN (
    SELECT order_id
    FROM order_items
    WHERE book_id = 2
  )
)
ORDER BY id;
```

```text
name
王小明
陳志明
李心怡
```

這句查的是：「買過《SQL 實戰手冊》（`book_id = 2`）的會員是誰？」（內層找訂單 → 中層找客人編號 → 外層找姓名。）

### 相關子查詢

子查詢也可以**參考外層的欄位**，這種叫相關子查詢（correlated subquery）。例如「找出價格高於**同分類**平均價的書」：

```sql
SELECT title, price
FROM books b
WHERE price > (SELECT AVG(price) FROM books WHERE category_id = b.category_id)
ORDER BY b.id;
```

```text
title                | price
SQL 實戰手冊         | 560
深夜書店             | 360
城市漫遊記           | 350
創意行銷密碼         | 450
簡單做菜 100 道      | 300
Python 資料分析入門 | 520
```

外層的每一列，資料庫都替它跑一次內層子查詢（`b.category_id` 會跟著變），所以結果是「各分類中比平均貴的書」。

:::tip[💡 小技巧]
子查詢的另一種型態是放在 `SELECT` 裡，為每一列順便算一個數值：
`SELECT title, (SELECT COUNT(*) FROM order_items oi WHERE oi.book_id = b.id) AS sold FROM books b;` 這會列出每本書被訂購的「明細筆數」。不過資料量大時，通常用 `JOIN + GROUP BY` 比較有效率。
:::

:::warning[⚠️ 常見錯誤]
純量子查詢一定要**只回傳一個值**。如果寫成 `WHERE price > (SELECT price FROM books WHERE category_id = 2)`，因為該分類有四本書，會得到 `sub-select returns 4 columns - expected 1`（或 `more than one row`）——這個錯誤訊息要記得住：括號裡的查詢可能回傳多列。想比對清單要用 `IN`、`EXISTS` 或加 `MAX()`。
:::

:::example[📝 例題 1：高於總平均價格的書]
**題目**：列出價格高於全部書籍平均價的書名與價格，依價格由高到低排序。

**步驟**：

1. 先算平均：`SELECT AVG(price) FROM books`。
2. 當成條件：`WHERE price > (SELECT AVG(price) FROM books)`。
3. 排序：`ORDER BY price DESC`。

**解答**：

```sql
SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;
```
:::

:::example[📝 例題 2：住在相同城市的會員]
**題目**：列出與「王小明」住在同一城市的會員姓名與 Email。

**步驟**：

1. 子查詢找出王小明的城市：`SELECT city FROM customers WHERE name = '王小明'`。
2. 外層用 `WHERE city IN (...)` 找出同城市的會員。
3. 用 `ORDER BY id` 排序。

**解答**：

```sql
SELECT name, email
FROM customers
WHERE city IN (SELECT city FROM customers WHERE name = '王小明')
ORDER BY id;
```

結果是王小明、黃美華、郭佩君三位台北會員。
:::

:::try[🧪 試試看]
寫一句 SQL：列出價格高於「電腦科技類平均價格」的書名與價格（先想想：電腦科技類平均是多少？是 495.0）。
:::

:::key[🔑 名詞卡]
**子查詢（subquery）**：括號裡的另一個查詢。**純量子查詢**：只回傳一個值。**相關子查詢**：子查詢參考到外層查詢的欄位。
:::

:::quiz[🧠 小測 6-1]
**1. 下列哪一種子查詢可以放在 `WHERE price > (...)` 中？**
- [x] 只回傳單一值（一列一欄）的查詢
- [ ] 回傳多欄的查詢
- [ ] 任何查詢都可以

> 解析：純量子查詢只能回傳一個值；多列或多了欄位的查詢會造成錯誤。

**2. `WHERE city IN (SELECT city FROM customers WHERE name = '王小明')` 的意思是什麼？**
- [x] 找出與王小明居住城市相同的會員
- [ ] 找出不在台北的會員
- [ ] 刪除王小明的資料

> 解析：子查詢先找出「王小明」的城市，再由 `IN` 比對同城市。

**3. 關於相關子查詢（correlated subquery），下列敘述何者正確？**
- [x] 子查詢會參考到外層查詢的欄位值
- [ ] 子查詢一定要放在 `SELECT` 後面
- [ ] 相關子查詢不能用 `WHERE`

> 解析：相關子查詢會用到外層的欄位，因此外層的每一列都可能使內層重新計算一次。
:::

## 6-2 EXISTS 與 NOT EXISTS

`EXISTS` 用來問「**存不存在**符合條件的資料？」只要子查詢有回傳任何一列，結果就是真，不在乎回傳什麼。這很適合搭配相關子查詢：

```sql
SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'completed'
)
ORDER BY c.id;
```

```text
name
王小明
林雅婷
陳志明
黃美華
張家豪
郭佩君
```

這句是：「列出**至少有一筆已完成訂單**的會員」。子查詢裡的 `SELECT 1` 只是一個佔位（寫 `SELECT *` 也可以），因為 `EXISTS` 只關心「有沒有」。

### NOT EXISTS：找出「從來沒有」

加上 `NOT` 就變成「不存在」：

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

```text
title
資料庫原理入門
居家收納指南
```

這兩本書只在「已取消」的訂單中出現過（訂單 5 與 14），所以從來沒有真正賣出去。同樣的技巧可以找出沒有訂單的客人：

```sql
SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
ORDER BY c.id;
```

```text
name
曾建國
```

### EXISTS 與 IN 的差別

| 比較 | `IN` | `EXISTS` |
| --- | --- | --- |
| 意義 | 值在清單中 | 子查詢有資料列 |
| 子查詢裡有 NULL | `NOT IN` 可能一列都查不到（需特別小心） | 不受 NULL 影響 |
| 合適情境 | 子查詢結果小 | 子查詢能快速判斷「有沒有」 |

:::tip[💡 小技巧]
`NOT EXISTS` 常常比 `NOT IN` 安全：`WHERE id NOT IN (SELECT customer_id FROM orders)` 若 `customer_id` 欄位有 `NULL`，整個條件會變成「未知」，結果一列都沒有。改用 `NOT EXISTS` 就能避免這種陷阱。
:::

:::warning[⚠️ 常見錯誤]
`EXISTS` 的子查詢要務必寫上與外層關聯的條件（例如 `o.customer_id = c.id`），否則子查詢和外面沒有關係，結果會變成「只要 Orders 表有資料，所有會員都符合」。
:::

:::example[📝 例題 1：列出有已完成訂單的會員]
**題目**：列出至少有一筆已完成訂單的會員姓名。

**步驟**：

1. 外層查 `customers c`。
2. 用 `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed')`。
3. 依 `c.id` 排序。

**解答**：如本節第一個查詢，結果為王小明、林雅婷、陳志明、黃美華、張家豪、郭佩君。
:::

:::example[📝 例題 2：從未被完成訂單購買的書]
**題目**：找出沒有出現在任何「已完成」訂單明細中的書。

**步驟**：

1. 外層查 `books b`。
2. 內層用 `NOT EXISTS` 判斷 `order_items` 連接 `orders` 之後的 `status = 'completed'`。
3. 條件要連結 `oi.book_id = b.id`。

**解答**：

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

結果是《資料庫原理入門》與《居家收納指南》。
:::

:::try[🧪 試試看]
用 `EXISTS` 寫一句 SQL：列出「有價格高於 500 的書」的分類編號與分類名稱（提示：子查詢可以是 `SELECT 1 FROM books b WHERE b.category_id = c.id AND b.price > 500`）。
:::

:::key[🔑 名詞卡]
**`EXISTS`**：子查詢有沒有資料列。**`NOT EXISTS`**：子查詢沒有任何資料列。**相關子查詢**：子查詢用外層欄位決定要查什麼。
:::

:::quiz[🧠 小測 6-2]
**1. `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` 的意義是？**
- [x] 外層的客人至少有一筆訂單
- [ ] 所有客人都有訂單
- [ ] 訂單數量等於 1

> 解析：`EXISTS` 只判斷子查詢是否回傳任何列，等同於「至少有一筆」。

**2. 要找出「沒有任何訂單的客人」，下列寫法最安全的是？**
- [x] `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`
- [ ] `WHERE NOT ID IN (SELECT customer_id FROM orders)`
- [ ] `WHERE orders = 0`

> 解析：`NOT EXISTS` 不會受 NULL 影響；若 `NOT IN` 的清單裡有 NULL，結果可能全空。

**3. 為什麼 `EXISTS` 的子查詢常寫 `SELECT 1`？**
- [x] 因為只關心「有沒有資料列」，回傳什麼欄位並不重要
- [ ] 因為 `SELECT *` 會出錯
- [ ] 因為 SQL 規定一定要寫 1

> 解析：`EXISTS` 只看子查詢有沒有結果，用 `SELECT 1` 簡單明瞭。
:::

## 6-3 衍生表與 CTE

### FROM 裡的子查詢：衍生表

子查詢不只可以放在 `WHERE`，也可以放在 `FROM` 裡，當成一張「臨時的表」，稱為**衍生表（derived table）**。**必須給它一個別名**：

```sql
SELECT *
FROM (
  SELECT category_id, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
) t
WHERE avg_price > 400
ORDER BY category_id;
```

```text
category_id | avg_price
2           | 495.0
3           | 415.0
```

資料庫先執行括號內的分組查詢（結果稱為 `t`），再對 `t` 做篩選。這種寫法可以讓「先統計、再篩選」的步驟分成兩層，清楚好讀。

### WITH 子句：CTE（共同資料表運算式）

`WITH` 可以把一個查詢命名，後面再引用它，這個命名查詢叫 **CTE（Common Table Expression）**。它比巢狀子查詢好讀很多：

```sql
WITH category_stats AS (
  SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
)
SELECT cs.category_id, c.name, cs.books, cs.avg_price
FROM category_stats cs
JOIN categories c ON c.id = cs.category_id
ORDER BY cs.avg_price DESC;
```

```text
category_id | name     | books | avg_price
2           | 電腦科技 | 4     | 495.0
3           | 商業理財 | 2     | 415.0
1           | 文學小說 | 4     | 322.5
4           | 生活風格 | 2     | 290.0
```

`WITH category_stats AS (...)` 定義了一張只存在於這次查詢中的臨時表，接著在主查詢裡就像用一般資料表一樣使用它（並可 JOIN 其他表）。

### 多個 CTE 與「先用小步驟」

可以定義多個 CTE，後面的可以引用前面的。例如先算每位客人完成訂單的總金額，再和客人名單做 `LEFT JOIN`：

```sql
WITH totals AS (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS amount
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'completed'
  GROUP BY o.customer_id
)
SELECT c.name, COALESCE(t.amount, 0) AS amount
FROM customers c
LEFT JOIN totals t ON t.customer_id = c.id
ORDER BY amount DESC, c.id;
```

```text
name   | amount
王小明 | 2420
陳志明 | 2160
林雅婷 | 1470
張家豪 | 900
郭佩君 | 670
黃美華 | 620
李心怡 | 0
吳俊宏 | 0
曾建國 | 0
```

### 遞迴 CTE：自己產生一連串數字

在 CTE 前面加 `RECURSIVE`，可以讓查詢「自己呼叫自己」，常用來產生數列或展開樹狀結構：

```sql
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT n FROM nums;
```

```text
n
1
2
3
4
5
6
7
8
9
10
```

這段 SQL 的意思是：先放進 `1`，然後不斷「加 1 放回來」，直到 `n` 達到 10 為止。實務上還會用它來展開「員工 → 下屬 → 下屬的下屬」這種階層資料。

:::tip[💡 小技巧]
當一段 SQL 開始出現三層以上的子查詢，就該改用 `WITH` 拆成幾個有名字的 CTE。除了好讀，除錯時也可以單獨執行某個 CTE 看看它的結果對不對。
:::

:::warning[⚠️ 常見錯誤]
`FROM (SELECT ...)` 裡面一定要有別名，`SELECT * FROM (SELECT ...)` 會出現 `subquery in FROM must have an alias`。另外，SQLite 與 PostgreSQL 的 CTE 預設通常會被「具體化」（先算完存起來），在極複雜的查詢中可能比直接 JOIN 慢；若發現效能問題，需要檢查查詢計畫（第 9 章）。
:::

:::example[📝 例題 1：用 CTE 寫出各分類統計]
**題目**：用 `WITH` 寫出每個分類的名稱、書本數與平均價格，並依平均價格由高到低排序。

**步驟**：

1. CTE `category_stats`：依 `category_id` 分組，算 `COUNT(*)` 與 `ROUND(AVG(price), 1)`。
2. 主查詢：`category_stats` JOIN `categories` 取得分類名稱。
3. 依 `avg_price DESC` 排序。

**解答**：

```sql
WITH category_stats AS (
  SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
)
SELECT cs.category_id, c.name, cs.books, cs.avg_price
FROM category_stats cs
JOIN categories c ON c.id = cs.category_id
ORDER BY cs.avg_price DESC;
```
:::

:::example[📝 例題 2：找出價格最高的分類]
**題目**：寫一句 SQL，找出平均價格最高的分類編號（提示：可以先分組，再用 `ORDER BY ... LIMIT 1`）。

**步驟**：

1. 分組算平均：`SELECT category_id, AVG(price) AS avg_price FROM books GROUP BY category_id`。
2. 依平均價格由高到低排序。
3. 只取第一列：`LIMIT 1`。

**解答**：

```sql
SELECT category_id, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY avg_price DESC
LIMIT 1;
```

平均價格最高的是分類 2「電腦科技」（495.0）。
:::

:::try[🧪 試試看]
用 `WITH RECURSIVE` 產生 1 到 5 的數字，並試著再加上一欄 `n * n`（平方）。
:::

:::key[🔑 名詞卡]
**衍生表**：`FROM` 裡的子查詢，必須取別名。**CTE（Common Table Expression）**：`WITH 名稱 AS (...)` 定義的具名臨時查詢。**遞迴 CTE**：`WITH RECURSIVE`，可自我引用產生數列或階層。
:::

:::quiz[🧠 小測 6-3]
**1. `FROM (SELECT ...) t` 中的 `t` 是什麼？**
- [x] 衍生表的別名（必須有）
- [ ] 資料表名稱一定要叫 `t`
- [ ] 欄位名稱

> 解析：FROM 裡的子查詢必須有別名，否則資料庫會說 `subquery in FROM must have an alias`。

**2. `WITH stats AS (...)` 的用途是什麼？**
- [x] 把一個查詢命名，讓主查詢引用它
- [ ] 建立一個永久存在的資料表
- [ ] 刪除資料表

> 解析：`WITH` 定義 CTE，只在該次查詢內有效，好讀又方便重複引用。

**3. `WITH RECURSIVE` 最常被用來做什麼？**
- [x] 產生數列或展開階層結構
- [ ] 刪除資料表
- [ ] 改變資料型別

> 解析：遞迴 CTE 會不斷引用自己，直到停止條件成立，最常見的例子就是產生 1 到 N。
:::

## 6-4 檢視表：把常用查詢存進資料庫

如果某個查詢很常被用到（例如各分類統計），每次都要重寫一次很麻煩。**檢視表（VIEW）** 就是把查詢「存起來、取個名字」，之後像表格一樣查詢它：

```sql
CREATE VIEW v_category_stats AS
SELECT c.id AS category_id,
       c.name AS category_name,
       COUNT(b.id) AS book_count,
       ROUND(AVG(b.price), 1) AS avg_price
FROM categories c
LEFT JOIN books b ON b.category_id = c.id
GROUP BY c.id;
```

建立之後就像使用資料表：

```sql
SELECT * FROM v_category_stats ORDER BY category_id;
```

```text
category_id | category_name | book_count | avg_price
1           | 文學小說      | 4          | 322.5
2           | 電腦科技      | 4          | 495.0
3           | 商業理財      | 2          | 415.0
4           | 生活風格      | 2          | 290.0
```

也可以加上條件：

```sql
SELECT * FROM v_category_stats WHERE book_count >= 3 ORDER BY category_id;
```

查看資料庫裡有哪些檢視表：

```sql
SELECT name FROM sqlite_master WHERE type = 'view';
```

不想要了就用 `DROP VIEW`：

```sql
DROP VIEW v_category_stats;
```

### 檢視表的好處

- **簡化查詢**：複雜的 JOIN 與統計藏進 VIEW，前台程式只要寫一句簡單的 `SELECT`。
- **一致性**：大家用同一個 VIEW，統計定義不會各寫各的。
- **安全性**：可以只開放 VIEW，而不直接開放底層資料表，隱藏不必要的欄位（例如密碼）。
- **不占空間**：VIEW 只存「查詢定義」，資料本身還是來自原來的資料表（每次查詢都會重算）。

### 檢視表的限制

檢視表**通常唯讀**：在 SQLite 中，只有「單純的 SELECT」與沒有聚合、運算的簡單 VIEW 才可能被 `INSERT` 或 `UPDATE`（條件很多，實務上不建議直接在 VIEW 上寫入）。要修改資料，請改底層的資料表；若真的需要透過 VIEW 寫入，SQLite 提供 `INSTEAD OF` 觸發器，屬於進階主題。

:::tip[💡 小技巧]
命名檢視表時，加上 `v_` 前綴（例如 `v_category_stats`）可以一眼分辨它是 VIEW 而不是真實的資料表。在 SQLite 中，VIEW 與資料表共享同一個命名空間，所以不能用相同的名稱。
:::

:::warning[⚠️ 常見錯誤]
建立 VIEW 後，若底層資料表的欄位被改名或刪除，查詢 VIEW 時就會出錯（因為 VIEW 記的是舊的欄位名）。所以改資料表結構前，記得檢查有哪些 VIEW 相依。
:::

:::example[📝 例題 1：建立「每本書的銷售摘要」檢視表]
**題目**：建立一個檢視表 `v_book_sales`，顯示每本書的 `book_id`、`title` 與完成訂單的銷售數量（沒賣出的顯示 0）。

**步驟**：

1. 以 `books` 為主表，`LEFT JOIN order_items` 與 `orders`（條件含 `status = 'completed'`）。
2. 依書分組，用 `COALESCE(SUM(oi.quantity), 0)` 計算數量。
3. `CREATE VIEW v_book_sales AS ...`。

**解答**：

```sql
CREATE VIEW v_book_sales AS
SELECT b.id AS book_id, b.title,
       COALESCE(SUM(CASE WHEN o.status = 'completed' THEN oi.quantity END), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
LEFT JOIN orders o ON o.id = oi.order_id
GROUP BY b.id;
```

之後就可以用 `SELECT * FROM v_book_sales ORDER BY sold DESC;` 查看。
:::

:::example[📝 例題 2：VIEW 與 CTE 的差別]
**題目**：請說明在什麼情況下應該用 VIEW，什麼情況下用 CTE。

**步驟**：

1. VIEW 存在資料庫中，每次查詢都會用到，適合「很多人、很多地方都會用」的固定查詢。
2. CTE 只存在於一次查詢，適合「只在這個查詢裡用一次」的臨時步驟。
3. 因此長期的共用報表用 VIEW，一次性的分析用 CTE。

**解答**：長期重用、需要共享或用於安全的查詢用 VIEW；單次查詢的臨時整理用 CTE。
:::

:::try[🧪 試試看]
建立一個 VIEW `v_expensive_books`，只包含價格大於 400 的書名、作者、價格，然後查詢它；最後用 `DROP VIEW v_expensive_books;` 刪除。
:::

:::key[🔑 名詞卡]
**檢視表（VIEW）**：儲存起來的查詢，可以像資料表一樣查詢。**`CREATE VIEW`／`DROP VIEW`**：建立與刪除檢視表。**唯讀**：VIEW 通常不能直接新增或修改資料。**`sqlite_master`**：可用 `type = 'view'` 找出所有 VIEW。
:::

:::quiz[🧠 小測 6-4]
**1. 建立檢視表的正確語法是？**
- [x] `CREATE VIEW v_stats AS SELECT ...;`
- [ ] `CREATE TABLE VIEW v_stats (...);`
- [ ] `SAVE VIEW v_stats AS ...;`

> 解析：`CREATE VIEW 名稱 AS 查詢;`。

**2. 關於 VIEW，下列敘述何者正確？**
- [x] VIEW 只儲存查詢定義，資料仍來自原本的資料表
- [ ] VIEW 會另外複製一份資料，佔用空間
- [ ] 建立 VIEW 後，原資料表就不能用

> 解析：VIEW 是「儲存的查詢」，每次查詢時動態執行，不儲存資料副本。

**3. 想查看 SQLite 資料庫中有哪些檢視表，應該查詢？**
- [x] `SELECT name FROM sqlite_master WHERE type = 'view';`
- [ ] `SHOW VIEWS;`
- [ ] `SELECT * FROM views;`

> 解析：SQLite 的 `sqlite_master` 記錄了所有 table、index、view、trigger。
:::

:::challenge[🔥 挑戰題]
書店想做一份「會員消費排行」：用 CTE 計算每位會員「已完成」訂單的總金額，列出前 3 名的姓名與金額，並附上該會員的訂單筆數（提示：需要兩個 CTE，一個算金額、一個算筆數，再與 `customers` LEFT JOIN）。
:::

:::exam[🏆 大測：第 6 章]
**1. `WHERE price > (SELECT AVG(price) FROM books)` 中，括號內的查詢叫做？**
- [x] 子查詢（subquery）
- [ ] 檢視表（VIEW）
- [ ] 觸發器（trigger）

> 解析：嵌在另一個查詢裡的查詢稱為子查詢。

**2. 下列哪一種子查詢可以放在 `price > (...)` 中？**
- [x] 只回傳一個值的純量子查詢
- [ ] 回傳多列的查詢
- [ ] 回傳整個資料表的查詢

> 解析：比較運算子的右邊需是單一值。

**3. 要找出「有至少一筆已完成訂單」的會員，最合適的寫法是？**
- [x] `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed')`
- [ ] `WHERE COUNT(orders) > 0`
- [ ] `WHERE orders.status = 'completed'`（沒有 JOIN）

> 解析：`EXISTS` 配合相關子查詢，直接判斷是否存在符合條件的訂單列。

**4. 要找出「從來沒有訂單的會員」，使用哪一種寫法最安全？**
- [x] `NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`
- [ ] `NOT IN`（子查詢可能含 NULL）
- [ ] `orders = NULL`

> 解析：`NOT EXISTS` 不受 NULL 影響，比 `NOT IN` 安全。

**5. `FROM (SELECT ... GROUP BY ...) t` 這種寫法叫做？**
- [x] 衍生表（derived table）
- [ ] 純量子查詢
- [ ] 檢視表

> 解析：放在 FROM 中的子查詢稱為衍生表，別名 `t` 是必須的。

**6. CTE 的語法關鍵字是？**
- [x] `WITH`
- [ ] `VIEW`
- [ ] `TEMP`

> 解析：`WITH 名稱 AS (...)` 定義 CTE。

**7. 想產生 1 到 100 的數字序列，最適合用哪一種工具？**
- [x] `WITH RECURSIVE` 遞迴 CTE
- [ ] 普通的 `SELECT *`
- [ ] `CREATE VIEW`

> 解析：遞迴 CTE 會自我引用，適合產生連續數列或展開樹狀結構。

**8. 檢視表（VIEW）的主要好處不包括下列哪一項？**
- [x] 自動複製一份資料，加速寫入
- [ ] 簡化複雜查詢
- [ ] 可以提供只讀的視角以保護敏感欄位

> 解析：VIEW 不會複製資料，也不會加速寫入。

**9. 關於 `DROP VIEW v_category_stats;`，下列敘述何者正確？**
- [x] 只是刪除檢視表定義，原本的資料表與資料不受影響
- [ ] 會把 `categories` 與 `books` 也一起刪除
- [ ] 會清空 `categories` 的資料

> 解析：VIEW 只是查詢定義，刪除它不影響底層資料表。

**10. 下列何者可以回傳「每本書的銷售數量」並讓其他人之後直接查詢？**
- [x] `CREATE VIEW v_book_sales AS SELECT ...;`
- [ ] `SELECT ...` 單次查詢
- [ ] `DELETE FROM books;`

> 解析：需要重複使用時，用 `CREATE VIEW` 把查詢存起來。
:::
