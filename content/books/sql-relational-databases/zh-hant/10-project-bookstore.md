---
title: 實戰專案：書店資料庫
order: 10
level: 2
minutes: 22
summary: '把前面九章學到的東西整合起來：從需求與資料表開始，建立訂單總額檢視表，寫出分類營收、會員消費排行、每月營收、滯銷書、庫存警示與客單價六個報表，最後把結果匯出並接上 Python。'
---

:::note[📌 本章重點]
這是一章**專案實作**。我們把「書香書店」當成一個真實的小專案：先確認需求與資料，再一步一步寫出老闆要的報表查詢，最後把查詢結果匯出 CSV、接上 Python 程式。請打開你的 `bookstore.db`，跟著做一遍。
:::

## 10-1 專案目標：先讀懂需求

書店老闆傳來一段話：

> 「我想知道：哪個分類最好賣、哪些客人花最多錢、每個月賺多少、有沒有書賣不出去、哪些書快沒貨了、客人平均一筆訂單花多少。每週給我一份報表就好。」

會用 SQL 的人，第一件事不是打開資料庫，而是把這段話翻成**問題清單**。我們逐句拆解：

| 老闆說的話 | 要回答的問題 | 需要的資料表 |
| --- | --- | --- |
| 哪個分類最好賣 | 每個分類的「已完成」訂單營收 | `categories`、`books`、`order_items`、`orders` |
| 哪些客人花最多錢 | 每位會員的累計消費金額（前 5 名） | `customers`、`orders`、`order_items` |
| 每個月賺多少 | 每月（依訂單日期）的營收 | `orders`、`order_items` |
| 有沒有書賣不出去 | 沒有出現在任何已完成訂單的書 | `books`、`order_items`、`orders` |
| 哪些書快沒貨了 | 庫存小於等於 5 的書 | `books` |
| 平均一筆訂單花多少 | 已完成訂單的平均金額 | `orders`、`order_items` |

### 專案資料表回顧

第 2 章建立的五張表：

```text
categories (id, name)
books (id, title, author, category_id, price, stock, published_year)
customers (id, name, email, city, joined_at)
orders (id, customer_id, ordered_at, status)
order_items (id, order_id, book_id, quantity, unit_price)
```

**關鍵欄位提醒**：

- `orders.status`：只有 `'completed'` 的訂單才算是實際營收。
- `order_items.unit_price`：下單當時的價格，計算金額要用它，而不是 `books.price`。
- 金額公式：`quantity * unit_price`。

:::tip[💡 小技巧]
做報表前先寫下「口徑」（也就是定義）：這份報表的「營收」是否包含 `pending` 與 `cancelled` 訂單？本書一律**只算 `status = 'completed'`**。先定義清楚，之後才不會各說各話。
:::

:::warning[⚠️ 常見錯誤]
忘記過濾訂單狀態就直接 `SUM(quantity * unit_price)`，會把已取消與待處理的訂單也算進營收。在本書的資料中，全部明細總額是 12640，但已完成訂單的營收其實是 8240——差了一千多塊。
:::

:::example[📝 例題 1：把需求翻成問題]
**題目**：老闆又說：「我想知道哪些客人的最後一次消費是什麼時候。」請問這要查哪些表、用什麼順序？

**步驟**：

1. 需要客人的姓名 → `customers`。
2. 每位客人的訂單日期 → `orders`。
3. 每位客人取「最大的 `ordered_at`」，即 `MAX(ordered_at)`；分組條件是 `GROUP BY 客人`。
4. 結果沒有訂單的客人可用 `LEFT JOIN` 處理。

**解答**：`customers LEFT JOIN orders ON ...`，依客人分組並取 `MAX(ordered_at)`。
:::

:::example[📝 例題 2：確認「營收」的定義]
**題目**：下列哪一種寫法算出的才是「已完成訂單的營收」？
① `SELECT SUM(quantity * unit_price) FROM order_items;`
② 在 `order_items` 與 `orders` 連接後加上 `WHERE o.status = 'completed'` 的 `SUM`。
③ `SELECT SUM(price) FROM books;`

**步驟**：

1. ① 沒有過濾訂單狀態，包含已取消與待處理。
2. ② 有連接 `orders` 並篩選 `completed`，正確。
3. ③ 算的是書籍定價總和，和營收無關。

**解答**：②。
:::

:::try[🧪 試試看]
把老闆的話再讀一遍，自己補上一個你覺得他「也會想知道」的問題（例如「哪個作者最暢銷」），並寫出需要哪些表。
:::

:::key[🔑 名詞卡]
**專案需求**：使用者想知道的問題。**口徑**：報表數字的計算定義（例如是否含已取消訂單）。**營收**：本書定義為 `completed` 訂單的 `SUM(quantity * unit_price)`。
:::

:::quiz[🧠 小測 10-1]
**1. 老闆說「哪個分類最好賣」，最適合用什麼來回答？**
- [x] 依分類分組，計算已完成訂單的營收（或銷售量）
- [ ] 直接用 `SELECT * FROM books;`
- [ ] 查詢 `customers` 的數量

> 解析：要「每個分類有一個數字」，就要 JOIN 分類並 `GROUP BY` 分類。

**2. 本書計算營收時，只算哪一種狀態的訂單？**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> 解析：只有已完成的訂單才算實際營收。

**3. 計算訂單明細金額時，應該使用哪一個價格欄位？**
- [x] `order_items.unit_price`
- [ ] `books.price`
- [ ] `books.published_year`

> 解析：`unit_price` 是下單當時的價格，才是歷史金額的正確依據。
:::

## 10-2 檢查資料與建立訂單總額檢視表

### 第一步：確認資料都在

```sql
SELECT COUNT(*) AS orders, (SELECT COUNT(*) FROM order_items) AS items,
       (SELECT COUNT(*) FROM customers) AS customers
FROM orders;
```

```text
orders | items | customers
15     | 26    | 9
```

結果應該是 15 張訂單、26 筆明細、9 位會員。如果數字不對，請回到第 2 章重新執行完整的建立指令碼。

### 第二步：建立「訂單總額」檢視表

很多報表都以「一張訂單多少錢」為基礎，所以先把它做成 VIEW `v_order_totals`：

```sql
CREATE VIEW v_order_totals AS
SELECT o.id AS order_id,
       o.customer_id,
       o.ordered_at,
       o.status,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id;
```

查詢前五張訂單：

```sql
SELECT * FROM v_order_totals ORDER BY order_id LIMIT 5;
```

```text
order_id | customer_id | ordered_at | status    | total
1        | 1           | 2023-01-10 | completed | 1140
2        | 2           | 2023-02-05 | completed | 380
3        | 1           | 2023-03-12 | completed | 860
4        | 3           | 2023-04-02 | completed | 1040
5        | 4           | 2023-05-20 | cancelled | 760
```

有了這個 VIEW，之後要用「訂單總額」就很方便。例如各狀態的平均訂單金額：

```sql
SELECT status, COUNT(*) AS orders, ROUND(AVG(total), 1) AS avg_total
FROM v_order_totals
GROUP BY status
ORDER BY orders DESC;
```

```text
status    | orders | avg_total
completed | 10     | 824.0
pending   | 3      | 1120.0
cancelled | 2      | 520.0
```

（`pending` 的平均更高，是因為訂單 15 與 11 的內容較多，而且還沒付款，所以不算營收。）

:::tip[💡 小技巧]
看到 `COALESCE(SUM(...), 0)` 了嗎？因為用的是 `LEFT JOIN`，如果一張訂單完全沒有明細，`SUM` 會是 `NULL`，用 `COALESCE` 讓它變成 0，報表上看起來才不會有空白的金額。
:::

:::warning[⚠️ 常見錯誤]
「建立 VIEW」只需要做一次。如果你重複執行 `CREATE VIEW v_order_totals AS ...` 會得到 `table v_order_totals already exists`。想重建可先 `DROP VIEW v_order_totals;` 再建立。
:::

:::example[📝 例題 1：訂單總額檢視表的用途]
**題目**：為什麼要把「訂單總額」做成 VIEW，而不是每次查詢都重新寫？

**步驟**：

1. 訂單總額需要 JOIN `order_items` 並 `SUM(quantity * unit_price)`，每次都寫很長。
2. 多個報表都會用到同樣的計算。
3. 做成 VIEW 之後只要一句 `SELECT * FROM v_order_totals`，也確保大家算法一致。

**解答**：減少重複、確保計算方式一致且可重複使用。
:::

:::example[📝 例題 2：找出總額最高的訂單]
**題目**：用 `v_order_totals` 找出總額最高的前三張訂單（顯示編號、日期、狀態、總額）。

**步驟**：

1. 查詢 `v_order_totals`。
2. `ORDER BY total DESC`。
3. `LIMIT 3`。

**解答**：

```sql
SELECT order_id, ordered_at, status, total
FROM v_order_totals
ORDER BY total DESC
LIMIT 3;
```
:::

:::try[🧪 試試看]
用 `v_order_totals` 寫一句 SQL，列出狀態為 `completed` 而且總額大於 1000 的訂單編號與總額。
:::

:::key[🔑 名詞卡]
**`v_order_totals`**：每張訂單的總額檢視表。**`COALESCE` 搭配彙總**：把沒有明細的 `NULL` 轉成 0。**`DROP VIEW ...`**：刪除檢視表，才能在修改定義後重建。
:::

:::quiz[🧠 小測 10-2]
**1. 建立 `v_order_totals` 時，為什麼用 `LEFT JOIN order_items` 而不是 `INNER JOIN`？**
- [x] 才能保留「沒有任何明細」的訂單，總額顯示 0
- [ ] `INNER JOIN` 的語法比較長
- [ ] 沒有差別，結果一模一樣

> 解析：`LEFT JOIN` 才不會漏掉沒有明細的訂單；搭配 `COALESCE` 把 NULL 變 0。

**2. 如果重複執行同一個 `CREATE VIEW` 指令會發生什麼？**
- [x] 會出現 `table v_order_totals already exists` 的錯誤
- [ ] 會自動重新定義，不會出錯
- [ ] 會刪除原本的資料

> 解析：建立前要先 `DROP VIEW` 或改用 `CREATE VIEW IF NOT EXISTS`（後者不會更新舊定義）。

**3. 建立 `v_order_totals` 時，為什麼要用 `COALESCE(SUM(...), 0)`？**
- [x] 讓沒有明細的訂單總額顯示為 0，而不是 NULL
- [ ] 讓總額變成文字
- [ ] 防止 SQL 注入

> 解析：LEFT JOIN 沒有配對時 `SUM` 會回傳 NULL，用 `COALESCE` 轉成 0，報表才不會出現空白。
:::

## 10-3 完成核心報表查詢

以下六個查詢就是老闆要的核心報表。每一個都寫在 `v_order_totals` 之外，直接從原始資料表 JOIN 取得。

### 報表 1：各分類營收

```sql
SELECT c.name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
FROM categories c
JOIN books b ON b.category_id = c.id
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY revenue DESC;
```

```text
category | revenue
電腦科技 | 3980
文學小說 | 2680
商業理財 | 1280
生活風格 | 300
```

### 報表 2：會員消費排行（前 5 名）

```sql
SELECT c.name AS customer, COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY spent DESC
LIMIT 5;
```

```text
customer | orders | spent
王小明   | 3      | 2420
陳志明   | 2      | 2160
林雅婷   | 2      | 1470
張家豪   | 1      | 900
郭佩君   | 1      | 670
```

注意 `COUNT(DISTINCT o.id)`：因為連接了 `order_items`，一張訂單會出現在多列，必須用 `DISTINCT` 才不會把訂單數算多。

### 報表 3：每月營收

```sql
SELECT strftime('%Y-%m', o.ordered_at) AS month,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY month
ORDER BY month;
```

```text
month   | orders | revenue
2023-01 | 1      | 1140
2023-02 | 1      | 380
2023-03 | 1      | 860
2023-04 | 1      | 1040
2023-07 | 1      | 1090
2023-08 | 1      | 900
2023-11 | 1      | 620
2024-01 | 1      | 420
2024-03 | 1      | 1120
2024-04 | 1      | 670
```

### 報表 4：從未賣出的書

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

這兩本書只在取消的訂單中出現過，等於從來沒有真正賣出去。

### 報表 5：庫存警示

```sql
SELECT id, title, stock
FROM books
WHERE stock <= 5
ORDER BY stock, id;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 0
10 | 居家收納指南     | 0
8  | 創意行銷密碼     | 5
```

### 報表 6：平均訂單金額（客單價）

```sql
SELECT ROUND(SUM(oi.quantity * oi.unit_price) / 10.0, 1) AS avg_order_value
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed';
```

```text
avg_order_value
824.0
```

`10.0` 是已完成訂單的筆數。在實務上，應該用 `COUNT(DISTINCT o.id)` 動態算出筆數，而不是寫死——可以試著把 `/ 10.0` 換成 `/ (SELECT COUNT(*) FROM orders WHERE status = 'completed')` 看看。

:::tip[💡 小技巧]
把每個報表存成一個 `.sql` 檔（例如 `report_category_revenue.sql`），並在檔案頂端用 `--` 註解寫清楚：用途、口徑（是否只算已完成）、修改紀錄。下週老闆要同樣的報表時，直接執行這個檔案就好。
:::

:::warning[⚠️ 常見錯誤]
報表 2 用的是「JOIN 之後分組」：如果沒有加 `WHERE o.status = 'completed'`，所有訂單（含取消）都會算進 `spent`。另一種常見錯誤是在多表 JOIN 中用 `COUNT(*)` 算訂單數，結果會變成「明細筆數」。請改用 `COUNT(DISTINCT o.id)`。
:::

:::example[📝 例題 1：年平均訂單金額]
**題目**：請寫一句 SQL，算出 2023 年與 2024 年「各自」的年營收與訂單筆數。

**步驟**：

1. 用 `strftime('%Y', o.ordered_at)` 取年份並分組。
2. 過濾 `o.status = 'completed'`。
3. 計算 `COUNT(DISTINCT o.id)` 與 `SUM(oi.quantity * oi.unit_price)`。

**解答**：

```sql
SELECT strftime('%Y', o.ordered_at) AS year,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY year
ORDER BY year;
```

結果：2023 年 7 筆訂單、營收 6030；2024 年 3 筆訂單、營收 2210。
:::

:::example[📝 例題 2：找出「賣得最好的書」]
**題目**：請寫一句 SQL，列出已完成訂單中銷量（數量加總）前 5 名的書名與銷量。

**步驟**：

1. JOIN `books`、`order_items`、`orders`。
2. 條件 `o.status = 'completed'`。
3. 依書分組：`GROUP BY b.id`，計算 `SUM(oi.quantity)`，排序後 `LIMIT 5`。

**解答**：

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
:::

:::try[🧪 試試看]
寫一句 SQL，找出「從未有過已完成訂單」的會員（應只有曾建國一人），再試著算出每位會員的「最後一次完成訂單日期」。
:::

:::key[🔑 名詞卡]
**`COUNT(DISTINCT o.id)`**：多表連接後正確計算訂單數的方法。**`strftime('%Y-%m', ...)`**：按月分組的常用寫法。**口徑一致**：所有營收報表都只算 `completed`。**`NOT EXISTS`**：找出從未發生的關聯。
:::

:::quiz[🧠 小測 10-3]
**1. 要計算「每個分類的營收」，下列哪一句最正確？**
- [x] `SELECT c.name, SUM(oi.quantity * oi.unit_price) FROM categories c JOIN books b ON b.category_id = c.id JOIN order_items oi ON oi.book_id = b.id JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed' GROUP BY c.id;`
- [ ] `SELECT c.name, SUM(b.price) FROM categories c JOIN books b ON b.category_id = c.id GROUP BY c.id;`
- [ ] `SELECT name, COUNT(*) FROM categories GROUP BY id;`

> 解析：要串起分類、書、明細、訂單，過濾狀態後依分類加總明細金額。

**2. 報表「會員消費排行」中，為什麼要用 `COUNT(DISTINCT o.id)` 計算訂單數？**
- [x] 因為 JOIN 明細後同一張訂單會出現多列，必須去重
- [ ] 因為 `COUNT(*)` 不能用在 JOIN
- [ ] 因為 `DISTINCT` 會讓查詢變快

> 解析：一筆訂單配到多筆明細會重複出現，`DISTINCT` 才不會算多。

**3. 要找出「從來沒有被完成訂單買過」的書，最直接的做法是？**
- [x] 用 `NOT EXISTS` 檢查該書在已完成訂單的明細中是否存在
- [ ] 用 `SELECT * FROM books;`
- [ ] 用 `LEFT JOIN` 後不加任何條件

> 解析：`NOT EXISTS` 能精準找出「不存在」的關聯。
:::

## 10-4 匯出報表、接上 Python 與延伸練習

### 匯出 CSV

**DB Browser for SQLite**：在 Execute SQL 分頁執行查詢後，於結果表格上方選「匯出」→ 選擇 CSV。

**命令列工具（可選）**：`sqlite3` 已經內建 CSV 匯出：

```text
sqlite3 -header -csv bookstore.db "SELECT * FROM v_order_totals ORDER BY order_id;" > orders.csv
```

`-header` 會把欄位名稱放在第一列，`-csv` 以 CSV 格式輸出。

### 用 Python 執行查詢

Python 內建 `sqlite3` 模組，不用安裝任何東西：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
con.row_factory = sqlite3.Row

rows = con.execute("""
    SELECT c.name AS customer,
           SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

for row in rows:
    print(f"{row['customer']}: {row['spent']}")
```

輸出：

```text
王小明: 2420
陳志明: 2160
林雅婷: 1470
張家豪: 900
郭佩君: 670
```

幾個重點：

- **`con.row_factory = sqlite3.Row`** 讓查詢結果可以用欄位名稱取值（`row['spent']`），比用位置（`row[1]`）好讀。
- 記得用**參數化查詢**傳入變數（第 9 章）：`con.execute("SELECT * FROM books WHERE id = ?", (book_id,))`。
- 用完呼叫 `con.close()`；寫入操作記得 `con.commit()`。
- 若要在報表中顯示中文，確保輸出編碼是 UTF-8（Windows 命令提示字元可能需要設定 `chcp 65001`）。

### 延伸練習

1. **作者排行榜**：哪一位作者的書賣得最好（依銷售數量）？
2. **回購率**：有多少會員下過兩次以上的已完成訂單？
3. **分類平均折扣**：假設想促銷「電腦科技」類並提供九折，請算出折後的總價（`CAST` 或 `ROUND`）。
4. **分頁函式**：用 CTE 與 `ROW_NUMBER()`（SQLite 3.25+）做出「每個分類中價格最高的前三本書」。（`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`）
5. **設計一張新表**：加入「書評」（會員、書、星等、內容、日期），寫出建表 SQL 與查詢「平均星等最高的前五本書」。
6. **改用 PostgreSQL 或 MySQL**：把本章資料庫的建表語法改寫，體驗不同資料庫的差異（這會用到 MySQL 的 `AUTO_INCREMENT`、PostgreSQL 的 `SERIAL` 等）。

### 學完之後

你已經會從「一張表都看不懂」到寫出真實的報表。接下來推薦：

- 《用試算表做資料分析》：把查詢結果拿到試算表做樞紐分析與圖表。
- 《資料視覺化》：把 SQL 查出的數字畫成圖表。
- 《後端入門：HTTP、API 與資料庫》：把資料庫接到網站後端。
- 《資料工程入門：ETL、資料倉儲與管線》：資料量變大之後的世界。

:::tip[💡 小技巧]
把這章的六個報表查詢與 `create view` 整理成一個 `report.sql`，下次只要執行一次就能得到全部結果。當你持續維護這個檔案，你就已經在實踐資料工程的第一步了。
:::

:::warning[⚠️ 常見錯誤]
匯出的 CSV 如果直接用 Excel 開啟，中文可能變成亂碼。這通常是編碼問題：用「資料 → 從文字檔匯入」並選擇 UTF-8 編碼即可。另外，CSV 中的逗號與換行要正確加引號（大部分工具會自動處理）。
:::

:::example[📝 例題 1：用 Python 取得書名與庫存]
**題目**：寫一段 Python 程式，列出 `stock <= 5` 的書名與庫存。

**步驟**：

1. 使用 `sqlite3.connect` 連接。
2. 執行 `SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock`。
3. 逐列印出。

**解答**：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
for title, stock in con.execute("SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock"):
    print(title, stock)
con.close()
```
:::

:::example[📝 例題 2：把結果存成 CSV 檔]
**題目**：用 Python 把「會員消費排行」的結果寫入 `member_ranking.csv`。

**步驟**：

1. 執行排行查詢。
2. 用 `csv.writer` 寫入檔案，第一列寫欄位名稱。
3. 使用 `newline=""` 避免 Windows 出現多餘空白列。

**解答**：

```python
import csv
import sqlite3

con = sqlite3.connect("bookstore.db")
rows = con.execute("""
    SELECT c.name, SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

with open("member_ranking.csv", "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["customer", "spent"])
    writer.writerows(rows)

con.close()
```
:::

:::try[🧪 試試看]
執行一個你覺得最有趣的延伸練習（例如分組的 `ROW_NUMBER()`），並把 SQL 與結果存進 `report.sql`。
:::

:::key[🔑 名詞卡]
**CSV 匯出**：DB Browser 的匯出按鈕或 `sqlite3 -header -csv` 命令。**`sqlite3.Row`**：讓 Python 以欄位名取值的列物件。**`ROW_NUMBER()`**：視窗函式，常用於分組內排名。**`utf-8-sig`**：寫 CSV 時加 BOM，方便 Excel 正確辨識中文。
:::

:::quiz[🧠 小測 10-4]
**1. 在 Python 的 `sqlite3` 中，想用欄位名稱取值（`row['spent']`），應該先設定什麼？**
- [x] `con.row_factory = sqlite3.Row`
- [ ] `con.execute("PRAGMA header")`
- [ ] 什麼都不用設定，預設就可以

> 解析：預設回傳的是 tuple，要用 `sqlite3.Row` 才能用欄位名稱取值。

**2. 命令列工具 `sqlite3 -header -csv bookstore.db "SELECT ..."` 的輸出是？**
- [x] 包含標題欄位的 CSV 格式文字
- [ ] 圖片檔
- [ ] 一份 HTML 網頁

> 解析：`-header` 加標題列、`-csv` 指定輸出為 CSV。

**3. 用 Python 寫入 CSV 時，為何使用 `encoding="utf-8-sig"`？**
- [x] 讓 Excel 正確辨識 UTF-8 中文
- [ ] 可以用密碼保護檔案
- [ ] 讓檔案容量變大

> 解析：`utf-8-sig` 會加上 BOM，Excel 常用來判斷編碼，以免中文亂碼。
:::

:::challenge[🔥 挑戰題]
請設計一個「每週營運摘要」查詢（可以用一句 SQL，或分成幾個 CTE），一次回答老闆要的六件事中的三件：本月營收（以最新月份計）、目前庫存警示書目數量、消費排行第一名。並用 Python 把結果寫成一個 JSON 檔（提示：`json.dump`）。
:::

:::exam[🏆 大測：第 10 章]
**1. 報表中「營收」口徑預設只算哪一種訂單狀態？**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> 解析：只有已完成的訂單才算實際營收。

**2. `v_order_totals` 檢視表是用哪一種查詢建立的？**
- [x] `orders LEFT JOIN order_items` 後 `GROUP BY o.id` 加總
- [ ] `customers` 表的拷貝
- [ ] `books` 表的摘要

> 解析：每張訂單的總額來自它的明細加總。

**3. 報表「各分類營收」需要連接哪幾張表？**
- [x] `categories`、`books`、`order_items`、`orders`
- [ ] 只需要 `books`
- [ ] 只需要 `customers` 與 `orders`

> 解析：分類名稱在 `categories`、歸屬在 `books`、金額在 `order_items`、狀態在 `orders`。

**4. 在多表 JOIN 中，算「訂單筆數」應該用哪一個？**
- [x] `COUNT(DISTINCT o.id)`
- [ ] `COUNT(*)`
- [ ] `COUNT(oi.id)`

> 解析：JOIN 明細後訂單會重複，必須 `DISTINCT`。

**5. 要找出「從未出現在任何已完成訂單中的書」，最合適的是？**
- [x] `NOT EXISTS` 搭配子查詢
- [ ] `ORDER BY title`
- [ ] `LEFT JOIN` 後不加條件

> 解析：子查詢檢查該書是否有已完成訂單的明細，不存在者即為答案。

**6. 報表 6 的「客單價」等於什麼？**
- [x] 已完成訂單的總營收除以已完成訂單筆數
- [ ] 所有書本的定價總和
- [ ] 會員人數除以訂單數

> 解析：客單價是平均每張已完成訂單的金額。

**7. Python 中 `sqlite3` 回傳的列，預設可以用什麼取值？**
- [x] 位置索引（如 `row[1]`）
- [ ] 欄位名稱（如 `row['name']`）無須任何設定
- [ ] 只能用 `row.get()`

> 解析：預設是 tuple，用位置；要欄位名需設 `row_factory = sqlite3.Row`。

**8. 想把查詢結果交給 Excel 查看，最適合匯出成哪一種格式？**
- [x] CSV
- [ ] ZIP
- [ ] PDF 表單

> 解析：CSV 是通用的表格交換格式，Excel 可以直接開啟。

**9. 下列哪一個寫法可以「依年-月」分組統計營收？**
- [x] `GROUP BY strftime('%Y-%m', ordered_at)`
- [ ] `GROUP BY ordered_at`
- [ ] `GROUP BY month(ordered_at)`

> 解析：SQLite 用 `strftime('%Y-%m', ...)` 取出年-月字串後分組。

**10. 完成本書後，若想把 SQL 查詢接到網站使用者介面，最合理的下一步是讀哪一本書？**
- [x] 《後端入門：HTTP、API 與資料庫》
- [ ] 《量子運算入門》
- [ ] 《電腦包膜 DIY》

> 解析：把資料庫接到網站後端是「後端入門」的內容；SQL 是它的基礎。
:::
