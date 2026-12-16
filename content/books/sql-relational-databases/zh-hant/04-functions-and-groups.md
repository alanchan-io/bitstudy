---
title: 函式、彙總與分組
order: 4
level: 2
minutes: 22
summary: '學會用 SQL 內建的字串、數值與日期函式整理資料，用 COUNT、SUM、AVG、MIN、MAX 算出統計數字，並用 GROUP BY 與 HAVING 做出「每一類有幾筆」的報表。'
---

:::note[📌 本章重點]
查詢不只是把資料挑出來，還要能「算」。本章學會三件事：處理文字與數字的函式、處理日期的函式，以及 SQL 最強大的統計工具——彙總函式與分組（GROUP BY）。
:::

## 4-1 字串與數值函式

SQL 內建許多函式，可以直接在 `SELECT` 裡使用，不用把資料搬出來再處理。

### 字串函式

| 函式 | 作用 | 例子 | 結果 |
| --- | --- | --- | --- |
| `UPPER(s)` | 轉大寫 | `UPPER('sql')` | `SQL` |
| `LOWER(s)` | 轉小寫 | `LOWER('SQL')` | `sql` |
| `LENGTH(s)` | 字元數 | `LENGTH('書店')` | `2` |
| `SUBSTR(s, 起點, 長度)` | 取部分字串（從 1 開始算） | `SUBSTR('abcdef', 2, 3)` | `bcd` |
| `TRIM(s)` | 去掉前後空白 | `TRIM('  SQL  ')` | `SQL` |
| `REPLACE(s, 舊, 新)` | 取代文字 | `REPLACE('入門','入門','基礎')` | `基礎` |
| `INSTR(s, 子字串)` | 子字串出現位置 | `INSTR('ming@example.com', '@')` | `5` |

```sql
SELECT email, UPPER(email) AS email_upper FROM customers ORDER BY id LIMIT 3;
```

```text
email              | email_upper
ming@example.com   | MING@EXAMPLE.COM
yating@example.com | YATING@EXAMPLE.COM
zhiming@example.com | ZHIMING@EXAMPLE.COM
```

把 `INSTR` 與 `SUBSTR` 合起來，就能從 Email 取出「@ 前面的帳號」：

```sql
SELECT name, SUBSTR(email, 1, INSTR(email, '@') - 1) AS username
FROM customers ORDER BY id LIMIT 5;
```

```text
name   | username
王小明 | ming
林雅婷 | yating
陳志明 | zhiming
黃美華 | meihua
張家豪 | jiahao
```

### 數值函式與型別轉換

| 函式 | 作用 | 例子 | 結果 |
| --- | --- | --- | --- |
| `ABS(x)` | 絕對值 | `ABS(-12.5)` | `12.5` |
| `ROUND(x, n)` | 四捨五入到小數 n 位 | `ROUND(4.567, 2)` | `4.57` |
| `CAST(x AS 型別)` | 轉換型別 | `CAST('2024' AS INTEGER)` | `2024` |

```sql
SELECT title, price, ROUND(price * 0.85) AS sale_price
FROM books ORDER BY price DESC LIMIT 4;
```

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 476.0
Python 資料分析入門 | 520   | 442.0
資料庫原理入門       | 480   | 408.0
創意行銷密碼         | 450   | 383.0
```

:::tip[💡 小技巧]
字串函式在不同資料庫的名稱略有差異：SQL Server 用 `LEN`、`SUBSTRING`；MySQL 的 `SUBSTRING` 與 `SUBSTR` 都可以；PostgreSQL 用 `LENGTH`、`SUBSTRING`。本節以 SQLite 為主，概念都相通。
:::

:::warning[⚠️ 常見錯誤]
`SUBSTR` 的起點從 **1** 開始，不是 0；取二到四個字元是 `SUBSTR('abcdef', 2, 3)`（得到 `bcd`）。另外，`LENGTH` 在 SQLite 算的是「字元數」，中文字也算 1 個字。
:::

:::example[📝 例題 1：把書名中的字詞替換掉]
**題目**：列出書名中含有「入門」的書，並把書名中的「入門」換成「基礎」顯示。

**步驟**：

1. 篩選：`WHERE title LIKE '%入門%'`。
2. 取代：`REPLACE(title, '入門', '基礎')`。
3. 取別名 `new_title`。

**解答**：

```sql
SELECT REPLACE(title, '入門', '基礎') AS new_title FROM books WHERE title LIKE '%入門%';
```

結果：《資料庫原理基礎》、《Python 資料分析基礎》。
:::

:::example[📝 例題 2：算出書名的字數]
**題目**：列出書名字數最多的前三本書（顯示書名與字數）。

**步驟**：

1. 用 `LENGTH(title)` 計算字數。
2. 依字數由多到少排序。
3. 取前三列。

**解答**：

```sql
SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC LIMIT 3;
```

```text
title                | title_len
Python 資料分析入門 | 13
簡單做菜 100 道      | 10
程式設計的第一步     | 8
```
:::

:::try[🧪 試試看]
用 `UPPER` 與 `LOWER` 寫一句 SQL，把 `customers` 表前三位會員的姓名與 Email 轉成全大寫或全小寫（中文姓名不太受影響，觀察英文 Email 的變化）。
:::

:::key[🔑 名詞卡]
**字串函式**：`UPPER`、`LOWER`、`LENGTH`、`SUBSTR`、`TRIM`、`REPLACE`、`INSTR`。**數值函式**：`ABS`、`ROUND`。**`CAST`**：型別轉換。**字串位置**：SQL 中字串位置從 1 開始。
:::

:::quiz[🧠 小測 4-1]
**1. `SUBSTR('abcdef', 2, 3)` 的結果是什麼？**
- [x] `bcd`
- [ ] `abc`
- [ ] `cde`

> 解析：從第 2 個字元開始取 3 個字元，得到 `bcd`（位置從 1 起算）。

**2. 想把字串前後的空白去掉，該用哪個函式？**
- [x] `TRIM`
- [ ] `CUT`
- [ ] `STRIP`

> 解析：`TRIM` 會移除字串開頭與結尾的空白。

**3. `ROUND(4.567, 2)` 的結果是什麼？**
- [x] 4.57
- [ ] 4.56
- [ ] 4.6

> 解析：`ROUND(x, n)` 四捨五入到小數第 n 位，4.567 取兩位小數是 4.57。
:::

## 4-2 日期與時間函式

SQLite 沒有專門的「日期」型別，而是把日期存成 `YYYY-MM-DD` 的文字。SQLite 提供幾個日期函式：

| 函式 | 作用 | 例子 |
| --- | --- | --- |
| `date('now')` | 今天的日期 | `'2026-12-16'` |
| `date(欄位, '+30 days')` | 日期加 30 天 | `'2023-02-09'` |
| `strftime('%Y', 欄位)` | 取出年份 | `'2023'` |
| `strftime('%m', 欄位)` | 取出月份 | `'01'` |
| `strftime('%Y-%m', 欄位)` | 年月 | `'2023-01'` |
| `julianday(欄位1) - julianday(欄位2)` | 兩個日期相差幾天 | `12.0` |

`strftime` 的格式代碼和一般常見的寫法一樣：`%Y` 四位年、`%m` 兩位月、`%d` 兩位日、`%H` 時、`%M` 分、`%S` 秒。

```sql
SELECT id, ordered_at, strftime('%Y', ordered_at) AS year, strftime('%m', ordered_at) AS month
FROM orders ORDER BY id LIMIT 5;
```

```text
id | ordered_at | year | month
1  | 2023-01-10 | 2023 | 01
2  | 2023-02-05 | 2023 | 02
3  | 2023-03-12 | 2023 | 03
4  | 2023-04-02 | 2023 | 04
5  | 2023-05-20 | 2023 | 05
```

計算日期加減，用 `date()` 的修飾詞：

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

```text
id | ordered_at | due_date
1  | 2023-01-10 | 2023-02-09
```

兩個日期差幾天：

```sql
SELECT julianday('2024-06-30') - julianday('2024-06-18') AS days_between;
```

```text
days_between
12.0
```

### 依年份查詢

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```

```text
name   | joined_at
吳俊宏 | 2024-01-20
郭佩君 | 2024-04-02
曾建國 | 2024-06-15
```

:::tip[💡 小技巧]
`strftime('%Y', 日期)` 也可以直接用 `LIKE '2024%'` 查詢，但用 `strftime` 比較明確也不受格式前後空白影響。用日期範圍查詢（`ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`）甚至可以用到索引，效能更好（第 9 章）。
:::

:::warning[⚠️ 常見錯誤]
其他資料庫的日期函式完全不同：MySQL 用 `YEAR(date_col)`、`DATE_ADD(date_col, INTERVAL 30 DAY)`、`DATEDIFF(a, b)`；PostgreSQL 用 `EXTRACT(YEAR FROM col)`、`col + INTERVAL '30 days'`。學 SQL 時要留意「這是 SQLite 寫法還是標準寫法」，本書會標明。
:::

:::example[📝 例題 1：找出 2024 年加入的會員]
**題目**：列出 2024 年加入的會員姓名與加入日期，依日期排序。

**步驟**：

1. 用 `strftime('%Y', joined_at)` 取出年份，和高字串 `'2024'` 比較。
2. 顯示 `name`、`joined_at`。
3. 排序 `ORDER BY joined_at`。

**解答**：

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```
:::

:::example[📝 例題 2：到貨日是哪一天？]
**題目**：訂單 1 的訂購日是 `2023-01-10`。假設書籍需要 30 天到貨，請用 SQL 算出到貨日。

**步驟**：

1. 用 `date(ordered_at, '+30 days')` 加上 30 天。
2. 只查詢 `id = 1`。
3. 欄位取別名 `due_date`。

**解答**：

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

到貨日是 `2023-02-09`。
:::

:::try[🧪 試試看]
寫一句 SQL，列出 2023 年成立的訂單有幾筆（提示：先用 `WHERE strftime('%Y', ordered_at) = '2023'`；計數函式下一節會教）。
:::

:::key[🔑 名詞卡]
**`date()`**：處理日期（搭配 `'+30 days'` 等修飾詞）。**`strftime(格式, 日期)`**：把日期轉成指定格式。**`julianday()`**：把日期轉成「儒略日數」，相減可得天數差。
:::

:::quiz[🧠 小測 4-2]
**1. 想在 SQLite 取出 `ordered_at` 的年份，正確寫法是？**
- [x] `strftime('%Y', ordered_at)`
- [ ] `YEAR(ordered_at)`
- [ ] `ordered_at.year`

> 解析：SQLite 用 `strftime`；`YEAR()` 是 MySQL／SQL Server 的函式。

**2. `date('2024-01-31', '+30 days')` 的結果是什麼？**
- [x] 2024-03-01（含閏年 2 月 29 天）
- [ ] 2024-02-30
- [ ] 2024-01-61

> 解析：2024 年是閏年，1 月 31 日加 30 天：2 月有 29 天，到達 3 月 1 日。

**3. 想算兩個日期相差幾天，下列哪個做法正確？**
- [x] `julianday(日期1) - julianday(日期2)`
- [ ] `日期1 - 日期2`
- [ ] `days(日期1, 日期2)`

> 解析：兩者轉成儒略日後相減即可得天數差（在 SQLite 中是浮點數）。
:::

## 4-3 彙總函式：把多列變成一個數字

**彙總函式**把很多列合成一個結果。最常用的有五個：

| 函式 | 意思 | 例子 |
| --- | --- | --- |
| `COUNT(*)` | 有幾列 | 書籍總數 |
| `COUNT(欄位)` | 該欄位有幾列「有值」 | 有填城市的會員數 |
| `SUM(欄位)` | 總和 | 庫存總數 |
| `AVG(欄位)` | 平均 | 平均書價 |
| `MIN`／`MAX` | 最小／最大值 | 最便宜／最貴的書 |

```sql
SELECT
  COUNT(*) AS total_books,
  MIN(price) AS min_price,
  MAX(price) AS max_price,
  ROUND(AVG(price), 1) AS avg_price,
  SUM(stock) AS total_stock
FROM books;
```

```text
total_books | min_price | max_price | avg_price | total_stock
12          | 260       | 560       | 390.0     | 168
```

### COUNT(*) 與 COUNT(欄位) 的差別

`COUNT(*)` 計算「列數」；`COUNT(欄位)` 只計算該欄位**不是 NULL** 的列數：

```sql
SELECT COUNT(*) AS total, COUNT(city) AS with_city FROM customers;
```

```text
total | with_city
9     | 8
```

9 位會員裡有 1 位的城市沒填（`NULL`），所以 `COUNT(city)` 只有 8。

### 配合 DISTINCT

彙總函式可以和 `DISTINCT` 一起用，計算「不重複」的數量：

```sql
SELECT COUNT(*) AS n, COUNT(DISTINCT category_id) AS cats FROM books;
```

```text
n  | cats
12 | 4
```

12 本書，但只有 4 個不同的分類。

### 計算金額：SUM 搭配運算式

`order_items` 記錄了每筆明細的數量與單價，把兩者相乘再全部加總就是總金額：

```sql
SELECT SUM(quantity * unit_price) AS total_amount FROM order_items;
```

```text
total_amount
12640
```

:::tip[💡 小技巧]
`AVG` 會**略過 NULL**，只除以有值的列數。例如 9 位會員有 8 位有城市，`COUNT(city)` 是 8，`AVG` 若用在只有 NULL 的欄位回傳的也是 NULL。若想讓 NULL 當成 0 計算，要先用 `COALESCE(欄位, 0)`。
:::

:::warning[⚠️ 常見錯誤]
`SELECT title, COUNT(*) FROM books;` 會出錯或得到不明所以的結果——因為 `title` 是「每一列的值」，`COUNT(*)` 是「全部列的總數」，兩者不能混在同一個查詢裡。要顯示明細欄位必須分組（下一節的 `GROUP BY`）。
:::

:::example[📝 例題 1：計算平均書價與庫存總數]
**題目**：算出 `books` 表的書籍總數、平均價格（四捨五入到小數一位）與庫存總數。

**步驟**：

1. 書籍總數：`COUNT(*)`。
2. 平均價格：`ROUND(AVG(price), 1)`。
3. 庫存總數：`SUM(stock)`。

**解答**：

```sql
SELECT COUNT(*) AS total_books, ROUND(AVG(price), 1) AS avg_price, SUM(stock) AS total_stock FROM books;
```

結果：總數 12、平均價格 390.0、庫存總數 168。
:::

:::example[📝 例題 2：有多少訂單已被取消？]
**題目**：請寫一句 SQL，算出狀態為 `cancelled` 的訂單數量。

**步驟**：

1. 先用 `WHERE status = 'cancelled'` 篩出已取消的訂單。
2. 用 `COUNT(*)` 計數。
3. 取別名 `cancelled_orders`。

**解答**：

```sql
SELECT COUNT(*) AS cancelled_orders FROM orders WHERE status = 'cancelled';
```

答案是 2 筆。
:::

:::try[🧪 試試看]
寫一句 SQL，算出 `order_items` 表裡最貴的單價（`MAX(unit_price)`）與最便宜的單價（`MIN(unit_price)`）。
:::

:::key[🔑 名詞卡]
**彙總函式**：把多列合成一個數值，例如 `COUNT`、`SUM`、`AVG`、`MIN`、`MAX`。**`COUNT(*)`**：計算列數。**`COUNT(欄位)`**：只計算非 NULL 的列數。**`DISTINCT` 搭配彙總**：計算不重複的數量。
:::

:::quiz[🧠 小測 4-3]
**1. `COUNT(*)` 與 `COUNT(city)` 的差別是什麼？**
- [x] `COUNT(*)` 算全部列數；`COUNT(city)` 只算 `city` 不是 NULL 的列數
- [ ] 完全一樣
- [ ] `COUNT(*)` 只算第一列

> 解析：彙總函式會忽略 NULL，所以 `COUNT(欄位)` 和 `COUNT(*)` 的結果可能不同。

**2. 想算出 `order_items` 的總金額，最合適的寫法是？**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`
- [ ] `SELECT ADD(quantity, unit_price) FROM order_items;`

> 解析：先逐列相乘，再用 `SUM` 加總。

**3. `SELECT COUNT(DISTINCT city) FROM customers;` 的作用是什麼？**
- [x] 計算有幾個不同的城市（不含 NULL）
- [ ] 計算所有會員人數
- [ ] 把城市排序

> 解析：`DISTINCT` 先去重，再交由 `COUNT` 計算，得出不重複的城市數。
:::

## 4-4 分組：GROUP BY 與 HAVING

「每個分類有幾本書、平均價格多少？」這種**分組統計**是資料庫最常用的功能之一。`GROUP BY` 會把同一個值的列放進同一組，再對每組計算彙總：

```sql
SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY category_id;
```

```text
category_id | books | avg_price
1           | 4     | 322.5
2           | 4     | 495.0
3           | 2     | 415.0
4           | 2     | 290.0
```

意思是：「把 `books` 依照 `category_id` 分成四組，各組算出有幾本、平均多少錢。」

### 依訂單狀態分組統計

```sql
SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n DESC;
```

```text
status    | n
completed | 10
pending   | 3
cancelled | 2
```

### 依年份統計訂單數

`GROUP BY` 不只能用在原始欄位，也可以用在運算式上：

```sql
SELECT strftime('%Y', ordered_at) AS year, COUNT(*) AS orders
FROM orders GROUP BY year ORDER BY year;
```

```text
year | orders
2023 | 9
2024 | 6
```

### 熱銷排行

```sql
SELECT book_id, SUM(quantity) AS sold
FROM order_items
GROUP BY book_id
ORDER BY sold DESC, book_id
LIMIT 5;
```

```text
book_id | sold
1       | 4
2       | 4
4       | 4
11      | 4
9       | 3
```

### HAVING：篩選「分組後的結果」

`WHERE` 是「分組前」篩選列；`HAVING` 是「分組後」篩選組。例如只看書本數超過 3 的分類：

```sql
SELECT category_id, COUNT(*) AS n FROM books GROUP BY category_id HAVING COUNT(*) >= 3;
```

```text
category_id | n
1           | 4
2           | 4
```

### 一訣竅：SQL 的執行順序

想像一下資料庫執行 SQL 的順序：

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

這張順序表能解釋很多常見疑問：為什麼 `HAVING` 可以用彙總函式而 `WHERE` 不行（因為 `GROUP BY` 還沒發生）、為什麼 `WHERE` 不能直接用 `SELECT` 的別名（別名還不算出來）。

:::tip[💡 小技巧]
SQLite 與 MySQL 預設允許 `SELECT` 出現沒有放進 `GROUP BY` 的欄位（結果會挑其中一列的值），但**標準 SQL 不允許**；PostgreSQL 與開啟 `ONLY_FULL_GROUP_BY` 的 MySQL 會報錯。好習慣是：`SELECT` 裡只放「分組欄位」與「彙總函式」。
:::

:::warning[⚠️ 常見錯誤]
「分組後條件」誤寫在 `WHERE`：例如 `SELECT category_id, COUNT(*) FROM books WHERE COUNT(*) > 3 GROUP BY category_id;` 會出現 `misuse of aggregate function`。請改用 `HAVING`。另外，`GROUP BY` 之後沒有出現的欄位（像書名）也不能直接選。
:::

:::example[📝 例題 1：每個城市的會員人數]
**題目**：依城市分組，列出各城市的會員人數，人數多的排前面。

**步驟**：

1. 依 `city` 分組：`GROUP BY city`。
2. 計算人數：`COUNT(*) AS members`。
3. 排序：`ORDER BY members DESC`。

**解答**：

```sql
SELECT city, COUNT(*) AS members FROM customers GROUP BY city ORDER BY members DESC, city;
```

```text
city   | members
台中   | 3
台北   | 3
NULL   | 1
台南   | 1
高雄   | 1
```
:::

:::example[📝 例題 2：平均價格超過 400 的分類]
**題目**：找出平均書價超過 400 的分類編號與其平均價格。

**步驟**：

1. 依 `category_id` 分組並計算 `AVG(price)`。
2. 分組後條件用 `HAVING AVG(price) > 400`。
3. 依平均價格由高到低排序。

**解答**：

```sql
SELECT category_id, AVG(price) AS avg_price
FROM books
GROUP BY category_id
HAVING AVG(price) > 400
ORDER BY avg_price DESC;
```

結果為分類 2（495.0）與分類 3（415.0）。
:::

:::try[🧪 試試看]
寫一句 SQL，算出「每本書被訂購的總數量」（依 `book_id` 分組、`SUM(quantity)`），再只留下總數量至少 3 的書。
:::

:::key[🔑 名詞卡]
**`GROUP BY`**：分組統計。**`HAVING`**：分組後的條件篩選。**執行順序**：`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`。**熱銷排行**：先分組加總，再排序取前幾名。
:::

:::quiz[🧠 小測 4-4]
**1. 想統計「每種訂單狀態各有幾筆」，應該用哪一句？**
- [x] `SELECT status, COUNT(*) FROM orders GROUP BY status;`
- [ ] `SELECT COUNT(*) FROM orders WHERE status = status;`
- [ ] `SELECT status FROM orders ORDER BY status;`

> 解析：分組統計需要 `GROUP BY` 加上彙總函式。

**2. 下列哪個條件必須寫在 `HAVING` 而不能寫在 `WHERE`？**
- [x] `COUNT(*) > 3`
- [ ] `price > 400`
- [ ] `status = 'completed'`

> 解析：彙總函式（`COUNT`、`SUM` 等）的條件要放在 `HAVING`，因為分組後才有結果。

**3. SQL 的執行順序中，`WHERE` 與 `GROUP BY` 哪個先？**
- [x] `WHERE` 先
- [ ] `GROUP BY` 先
- [ ] 兩者同時

> 解析：先由 `WHERE` 篩選列，再對篩選後的列做 `GROUP BY` 分組。

**4. `SELECT category_id, COUNT(*) FROM books GROUP BY category_id;` 的結果共有幾列？**
- [x] 4 列（每個分類一列）
- [ ] 1 列（總數）
- [ ] 12 列（每本書一列）

> 解析：`GROUP BY category_id` 把資料分成 4 組，因此結果有 4 列。
:::

:::challenge[🔥 挑戰題]
書店老闆想知道：「每個月完成（`completed`）的訂單，總共有幾筆、總金額多少？」請寫出一句 SQL：只考慮 `status = 'completed'` 的訂單，依年-月分組，顯示月份、訂單筆數，以及該月訂單明細的總金額（需要把 `orders` 與 `order_items` 用 `order_id` 對起來，這是下一章 JOIN 的內容，你可以先試試看）。
:::

:::exam[🏆 大測：第 4 章]
**1. `UPPER('sql')` 的結果是什麼？**
- [x] `SQL`
- [ ] `sql`
- [ ] `Sql`

> 解析：`UPPER` 把字串轉成大寫。

**2. `LENGTH('書店')` 的結果是什麼？**
- [x] 2
- [ ] 4
- [ ] 1

> 解析：SQLite 的 `LENGTH` 計算字元數，兩個中文字就是 2。

**3. `SUBSTR('abcdef', 2, 3)` 的結果是什麼？**
- [x] `bcd`
- [ ] `abc`
- [ ] `def`

> 解析：從第 2 個字元開始取 3 個，得到 `bcd`。

**4. 在 SQLite 中，取出日期年份要用哪個函式？**
- [x] `strftime('%Y', 日期)`
- [ ] `YEAR(日期)`
- [ ] `DATEYEAR(日期)`

> 解析：SQLite 用 `strftime` 的 `%Y` 代碼。

**5. `SELECT COUNT(*), COUNT(city) FROM customers;` 結果是？**
- [x] 9 與 8
- [ ] 9 與 9
- [ ] 8 與 8

> 解析：9 位會員中有 1 位城市為 NULL，所以 `COUNT(city)` 是 8。

**6. 想計算 `order_items` 的總金額（quantity × unit_price），正確寫法是？**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT SUM(quantity) * SUM(unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`

> 解析：每一列先相乘再全部相加；第二個選項會把兩個總和相乘，結果錯得離譜。

**7. 要統計每個分類有幾本書，`GROUP BY` 後面應該放什麼？**
- [x] `category_id`
- [ ] `price`
- [ ] `title`

> 解析：要「每類一列」，就依 `category_id` 分組。

**8. 哪一個子句可以篩選「平均價格大於 400」的分組？**
- [x] `HAVING AVG(price) > 400`
- [ ] `WHERE AVG(price) > 400`
- [ ] `ORDER BY AVG(price) > 400`

> 解析：`HAVING` 才是分組後的條件；`WHERE` 不能直接使用彙總函式。

**9. `SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n;` 排在第一列的是哪一個狀態？**
- [x] `cancelled`（2 筆）
- [ ] `completed`（10 筆）
- [ ] `pending`（3 筆）

> 解析：`ORDER BY n` 是遞增排序，最小的 2 筆（cancelled）排第一。

**10. SQL 的執行順序，下列哪一個是正確的？**
- [x] `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`
- [ ] `SELECT → FROM → WHERE → GROUP BY → HAVING`
- [ ] `GROUP BY → FROM → WHERE → HAVING → SELECT`

> 解析：先確定資料來源（FROM），篩選列（WHERE），分組（GROUP BY），篩選分組（HAVING），再選欄位輸出（SELECT）。
:::
