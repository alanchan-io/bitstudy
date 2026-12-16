---
title: 索引、效能與 SQL 注入
order: 9
level: 2
minutes: 22
summary: '理解索引如何加速查詢、如何用 EXPLAIN QUERY PLAN 看懂查詢計畫、哪些寫法會讓索引失效，並學會用參數化查詢防範 SQL 注入，以及效能與維運的實務習慣。'
---

:::note[📌 本章重點]
資料庫不但要「查得到」，還要「查得快」與「查得安全」。本章學會索引與查詢計畫（效能的兩把鑰匙），以及 SQL 注入的原理與防範（安全的基本功）。
:::

## 9-1 索引是什麼

想像一本兩百頁的書，如果要找「寫到『索引』這個詞的地方」，沒有目錄與索引就只能一頁一頁翻。資料庫也是一樣：**沒有索引時，要找到符合條件的列，只能從第一列掃到最後一列**（稱為**全表掃描**，full table scan）。資料庫有數百萬列時，就非常慢。

**索引（index）** 就像書末的「索引」：先排好某一欄的值，並記住它們在哪一列，查詢時就能直接跳到位。SQL 建索引的指令是 `CREATE INDEX`：

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);
```

- 索引名稱：`idx_orders_customer`（慣例是 `idx_表_欄位`）。
- 作用欄位：`orders` 表的 `customer_id`。

索引建立在 `CREATE INDEX` 之後就會被資料庫自動維護：之後新增、修改、刪除資料時，索引也會同步更新。**建立索引的代價**是：佔用額外空間、寫入（`INSERT`/`UPDATE`/`DELETE`）變慢一點，因為索引也要一起更新。

### SQLite 自動建的索引

主鍵與 `UNIQUE` 約束，資料庫會自動建立索引。查詢 `sqlite_master` 可以看到：

```sql
SELECT name, sql FROM sqlite_master WHERE type = 'index' ORDER BY name;
```

```text
name                          | sql
idx_orders_customer           | CREATE INDEX idx_orders_customer ON orders(customer_id)
sqlite_autoindex_customers_1  | NULL
```

`sqlite_autoindex_customers_1` 就是 `customers.email UNIQUE` 自動產生的索引。

### 該在哪些欄位建索引？

| 常見的索引欄位 | 原因 |
| --- | --- |
| 外鍵欄位（例如 `orders.customer_id`） | 常常用來 JOIN、查詢某人的訂單 |
| 常出現在 `WHERE` 的欄位 | 篩選條件用得多 |
| 常出現在 `ORDER BY` 的欄位 | 可以避免額外排序 |
| 很少更新的欄位 | 寫入成本較低 |

**不要太隨意建索引**：每個索引都會讓寫入變慢、佔用空間。先找出**慢的查詢**，再針對它需要的欄位建索引。

### 複合索引

索引也可以包含多個欄位：

```sql
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);
```

這個索引同時有助於「`customer_id` 條件」與「`customer_id` + `status` 一起的條件」。但對於「只有查 `status`」的查詢幫助不大——因為索引的欄位順序是「先排 `customer_id`，再排 `status`」，只看後面的欄位就無法直接定位（這稱為**最左前綴原則**）。

:::tip[💡 小技巧]
同名欄位索引通常對 JOIN 的外鍵最有感。設計外鍵時，記得順手加一個索引；像 `order_items(order_id)` 這種欄位，若沒有索引，之後「查某張訂單的明細」就會變全表掃描。
:::

:::warning[⚠️ 常見錯誤]
**索引不是越多越好**。每多一個索引，每次 `INSERT` 都要多寫一份，資料量大時會讓匯入大幅變慢；而且佔用空間。另外，小小的資料表（幾百列）全表掃描已經很快，不一定需要索引。
:::

:::example[📝 例題 1：該為哪一個欄位建索引？]
**題目**：書店網站常執行 `SELECT * FROM orders WHERE customer_id = 5;`。這個查詢重複很頻繁，應在什麼欄位建索引？

**步驟**：

1. 查詢的篩選條件是 `customer_id`。
2. 在這個欄位上建立索引：`CREATE INDEX idx_orders_customer ON orders(customer_id);`。
3. 建好後可用 `EXPLAIN QUERY PLAN` 確認（下一節）。

**解答**：在 `orders(customer_id)` 建立索引。
:::

:::example[📝 例題 2：用 UNIQUE 索引防止重複]
**題目**：想在 `customers.email` 上「防止重複」並「加速查詢」，可以用哪一句 SQL？

**步驟**：

1. 防止重複是唯一性，使用 `CREATE UNIQUE INDEX`。
2. 指定表與欄位：`ON customers(email)`。
3. 不過 `email` 欄位已經有 `UNIQUE` 約束（`customers.email NOT NULL UNIQUE`），資料庫已自動建好索引，所以其實**不需要再建**。

**解答**：`CREATE UNIQUE INDEX idx_customers_email ON customers(email);` 可以達到效果；但這個欄位已有 `UNIQUE`，不必重複建。
:::

:::try[🧪 試試看]
對 `order_items(order_id)` 建立索引 `idx_order_items_order`，再用 `SELECT name FROM sqlite_master WHERE type = 'index';` 確認索引存在。之後可以保留它（這個索引對後面的查詢也有幫助）。
:::

:::key[🔑 名詞卡]
**索引（index）**：用欄位值快速定位資料列的結構。**全表掃描**：沒有索引時逐列檢查。**`CREATE INDEX`**：建立索引。**複合索引**：多個欄位組成的索引。**最左前綴原則**：複合索引從最左欄開始才能有效利用。
:::

:::quiz[🧠 小測 9-1]
**1. 建立索引最主要的目的是什麼？**
- [x] 加速查詢
- [ ] 節省硬碟空間
- [ ] 讓寫入變快

> 解析：索引讓資料庫能直接定位資料，而不必全表掃描；代價是佔空間與寫入較慢。

**2. 下列哪一個欄位最適合建立索引？**
- [x] 常在 `WHERE` 中使用的 `customer_id`
- [ ] 只有 2 列的 `gender`
- [ ] 從來不查的備註欄

> 解析：篩選條件常用、值不重複的欄位最有幫助。

**3. `CREATE INDEX` 後的代價是什麼？**
- [x] 佔用空間，且新增、修改、刪除要多維護索引
- [ ] 查詢只會變慢，不會有任何好處
- [ ] 資料表不能刪除

> 解析：索引是有成本的，所以要針對「慢的查詢」選擇建立。
:::

## 9-2 看懂查詢計畫：EXPLAIN QUERY PLAN

怎麼知道查詢有沒有用到索引？在 SQLite、PostgreSQL 等資料庫，用 `EXPLAIN QUERY PLAN`（PostgreSQL 是 `EXPLAIN`）可以看資料庫「打算怎麼執行」：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;
```

```text
SEARCH orders USING INDEX idx_orders_customer (customer_id=?)
```

最重要的兩個關鍵字：

| 訊息 | 意思 | 好壞 |
| --- | --- | --- |
| `SCAN 表名` | **全表掃描**，逐列檢查 | 資料多時較慢 |
| `SEARCH 表名 USING INDEX ...` | 使用索引直接定位 | 快 |

如果在建索引之前執行，會看到 `SCAN orders`；建立 `idx_orders_customer` 之後變成 `SEARCH orders USING INDEX ...`。**這就是索引生效的證據。**

### 哪些寫法會讓索引失效？

有些寫法會讓資料庫無法使用索引：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE status = 'completed';
```

如果 `status` 沒有索引，結果是 `SCAN orders`。

**1. 在欄位上套用函式或運算**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';
```

結果仍是 `SCAN orders`：因為 `strftime` 把每一列先算過，原本 `ordered_at` 的索引無法使用。改寫成**日期範圍**就能使用索引：

```sql
CREATE INDEX idx_orders_date ON orders(ordered_at);
```

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders
WHERE ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01';
```

```text
SEARCH orders USING INDEX idx_orders_date (ordered_at>? AND ordered_at<?)
```

**2. 前開頭有 `%` 的 LIKE**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM books WHERE title LIKE '%入門%';
```

```text
SCAN books
```

`%入門%` 的前面不確定，索引幫不上忙；`LIKE '入門%'` 才有機會用到索引（依資料庫設定而定）。

**3. 複合索引只用後面的欄位**

前面 9-1 已經建立過 `idx_orders_customer_status`（欄位順序是 `customer_id, status`）。查詢同時指定兩欄時可以用到它：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3 AND status = 'completed';
```

```text
SEARCH orders USING INDEX idx_orders_customer_status (customer_id=? AND status=?)
```

但如果條件只有 `WHERE status = 'completed'`，仍然會是全表掃描——因為複合索引的**最左欄 `customer_id` 沒有被條件指定**。

**4. 用 `ORDER BY` 也可能用到索引**

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books
USE TEMP B-TREE FOR ORDER BY
```

`USE TEMP B-TREE FOR ORDER BY` 表示資料庫要先暫存再排序。若在 `price` 建索引：

```sql
CREATE INDEX idx_books_price ON books(price);
```

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books USING INDEX idx_books_price
```

就不需要額外排序了（依資料庫實作，有可能改走索引掃描）。查詢完成後可以刪掉這個索引：`DROP INDEX idx_books_price;`

:::tip[💡 小技巧]
**改寫條件、讓欄位單獨出現**是讓索引生效最有效的技巧：`WHERE strftime('%Y', ordered_at) = '2024'` 改成範圍查詢，`WHERE LOWER(email) = 'ming@example.com'` 改成儲存時就統一轉小寫並對欄位直接比對。
:::

:::warning[⚠️ 常見錯誤]
看到 `SCAN` 就以為一定是壞事。**小表全表掃描通常比走索引還快**（例如只有 12 列的 `books`）；資料庫的查詢計畫是自己選最划算的。只有當**資料量大、而且是重要查詢**時，才需要特意處理 `SCAN`。
:::

:::example[📝 例題 1：讀懂查詢計畫]
**題目**：`EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 3;` 的結果是 `SCAN orders`。這是什麼意思？可以怎麼改善？

**步驟**：

1. `SCAN orders` 代表全表掃描，逐列檢查 `customer_id`。
2. 資料量大時會很慢。
3. 在 `customer_id` 建立索引：
   `CREATE INDEX idx_orders_customer ON orders(customer_id);`。

**解答**：全表掃描；在 `orders(customer_id)` 建立索引後再跑一次，會變成 `SEARCH orders USING INDEX ...`。
:::

:::example[📝 例題 2：為什麼查年份用了函式就變慢？]
**題目**：`SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';` 為什麼用不到 `ordered_at` 的索引？怎樣改寫？

**步驟**：

1. `strftime` 必須對每一列都計算一次才能比較，索引是「原始日期」的排序，對算過的結果沒有幫助。
2. 改寫成 `ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`。
3. 條件變成對原始欄位的大小比較，索引就能派上用場。

**解答**：因為在欄位上套了函式；改寫成日期範圍查詢。
:::

:::try[🧪 試試看]
用 `EXPLAIN QUERY PLAN` 比較下列兩句的差異：① `SELECT * FROM orders WHERE customer_id = 1;` ② `SELECT * FROM orders WHERE customer_id + 0 = 1;`（記得先建立 `idx_orders_customer`）。觀察索引是否仍然生效。
:::

:::key[🔑 名詞卡]
**`EXPLAIN QUERY PLAN`**：顯示查詢的執行計畫。**`SCAN`**：全表掃描。**`SEARCH ... USING INDEX`**：使用索引。**索引失效**：在欄位上套函式、計算、前導 `%` 的 LIKE、複合索引的最左欄沒用。**`USE TEMP B-TREE FOR ORDER BY`**：表示需要額外的排序步驟。
:::

:::quiz[🧠 小測 9-2]
**1. `EXPLAIN QUERY PLAN` 的輸出顯示 `SCAN orders`，代表？**
- [x] 全表掃描，逐列檢查
- [ ] 使用索引快速定位
- [ ] 查詢有語法錯誤

> 解析：`SCAN` 是全表掃描，資料量大時可能會慢。

**2. `WHERE strftime('%Y', ordered_at) = '2024'` 為什麼用不到 `ordered_at` 的索引？**
- [x] 欄位被函式包住，資料庫需對每一列先計算
- [ ] `strftime` 是錯的函式
- [ ] 日期不能索引

> 解析：索引是依原始欄位值排序，被函式轉換過的值無法直接使用。

**3. 要讓 `EXPLAIN QUERY PLAN` 讀到 `SEARCH ... USING INDEX`，下列哪一種條件最可能生效（假設資料表上有對應索引）？**
- [x] `WHERE customer_id = 3`
- [ ] `WHERE customer_id + 1 = 4`
- [ ] `WHERE UPPER(customer_name) = '王小明'`（假設索引在 customer_name）

> 解析：讓欄位單獨出現在比較的一側，索引才用得上。

**4. 複合索引 `(customer_id, status)` 對下列哪個查詢最有幫助？**
- [x] `WHERE customer_id = 3 AND status = 'completed'`
- [ ] `WHERE status = 'completed'`（沒有 customer_id 條件）
- [ ] `WHERE status = 'pending'`

> 解析：最左前綴原則：先用最左欄 `customer_id`，才輪到 `status`。
:::

## 9-3 SQL 注入：最常見的資料庫攻擊

**SQL 注入（SQL injection）** 是：使用者輸入的文字被**直接拼進 SQL 裡**，結果輸入被當成 SQL 語法執行。

看一段危險的 Python 程式碼：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")
print(cur.fetchall())
```

看起來正常，但如果使用者輸入的不是姓名，而是：

```text
' OR '1'='1
```

那 SQL 就變成：

```sql
SELECT * FROM customers WHERE name = '' OR '1'='1';
```

`'1'='1'` 永遠成立，所以**所有會員資料都會被查出來**。更惡劣的輸入可能是：

```text
'; DROP TABLE orders; --
```

這會變成 `... WHERE name = ''; DROP TABLE orders; --'`：除了查詢資料，還把訂單表刪掉。在真實的網站上，最常見的後果是**整張資料庫的資料被外洩**（例如管理員帳號密碼、客戶名單）。

### 防範方法：參數化查詢（參數預處理）

最根本的解法是**不要把使用者輸入放進 SQL 字串裡**，而是使用**參數化查詢（parameterized query）**：SQL 裡寫 `?` 當佔位符，再把值另外傳進去。

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute("SELECT * FROM customers WHERE name = ?", (name,))
print(cur.fetchall())
```

這樣 `name` 的值會**被當成純資料**傳送，就算輸入 `' OR '1'='1`，資料庫也只會去找「名字剛好叫這個字串」的會員，查不到就回傳空結果，不可能變成語法。

其他語言與函式庫也是同一個概念：

| 工具 | 佔位符寫法 |
| --- | --- |
| Python `sqlite3` | `cur.execute("... WHERE name = ?", (name,))` |
| Python `psycopg`（PostgreSQL） | `cur.execute("... WHERE name = %s", (name,))` |
| Node.js `pg` | `pool.query("... WHERE name = $1", [name])` |
| PHP PDO | `$stmt = $pdo->prepare("... WHERE name = ?"); $stmt->execute([$name]);` |

### 做不到參數化的地方：表名與欄位名

SQL 的參數只能用在**值**上，**不能用在表名、欄位名或 `ORDER BY` 的欄位**。如果使用者要選「依價格排序」或「依書名排序」，不能直接拼：

```python
# ❌ 危險：使用者輸入「price」以外的東西就出事
sort = input("排序欄位：")
cur.execute(f"SELECT * FROM books ORDER BY {sort}")
```

正確做法是用**白名單**（只允許事先寫好的選項）：

```python
allowed = {"price": "price DESC", "title": "title ASC"}
sort_key = input("排序鍵（price 或 title）：")
if sort_key not in allowed:
    raise ValueError("不合法的排序欄位")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[sort_key]}")
```

這樣就算使用者亂填，也只會被拒絕，不會有機會插入奇怪的 SQL。

### 其他防護措施

- **最小權限**：網站連資料庫的帳號，只給它需要的最小權限。例如只讀的報表頁只使用只能 `SELECT` 的帳號——就算被注入，也無法刪資料。
- **不要顯示原始錯誤訊息**給使用者：錯誤訊息可能洩漏資料表名稱。
- **限制輸入長度與格式**：Email 就檢查格式、數字欄位就檢查是不是數字。
- **資料庫層的額外保護**：例如 SQLite 的 `PRAGMA query_only = ON;` 可以讓連線變成唯讀（適合報表工具）。真實的資料庫系統也多有防禦層（WAF）。

:::tip[💡 小技巧]
記住這句口訣：**「值用參數，結構用白名單。」** 任何會變動的「值」都走 `?` 參數；任何會影響 SQL 結構的東西（表名、欄位名、排序方向）只能從固定的白名單中選。
:::

:::warning[⚠️ 常見錯誤]
以為「把單引號換成全形」或「用 `replace("'", "''")` 跳脫」就很安全——這很容易漏掉其他特殊符號與編碼問題。**唯一推薦的做法是參數化查詢**。另外，ORM 的某些 API（例如拼接字串的 raw SQL 方法）也可能有注入風險，要查清楚它們的文件。
:::

:::example[📝 例題 1：找出危險的地方並修正]
**題目**：以下程式碼有什麼問題？如何改寫？
`cur.execute(f"SELECT * FROM orders WHERE id = {order_id}")`

**步驟**：

1. `order_id` 被直接用 f-string 拼進 SQL。
2. 若 `order_id` 來自使用者輸入（例如網址參數），可以輸入 `1 OR 1=1` 之類的內容。
3. 改成參數化：`cur.execute("SELECT * FROM orders WHERE id = ?", (order_id,))`。

**解答**：有 SQL 注入風險；改用 `?` 佔位符並把值放在第二個參數的 tuple 中。
:::

:::example[📝 例題 2：安全地讓使用者選排序方式]
**題目**：使用者可以選「價格由高到低」或「書名由 A 到 Z」排序。請寫出安全的做法。

**步驟**：

1. 不能把使用者輸入直接接在 `ORDER BY` 後面。
2. 準備白名單字典：`{"price": "price DESC", "title": "title ASC"}`。
3. 檢查輸入是否在白名單中，不在就拒絕。

**解答**：

```python
allowed = {"price": "price DESC", "title": "title ASC"}
key = input("排序依據（price 或 title）：")
if key not in allowed:
    raise ValueError("不合法的排序依據")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[key]}")
```
:::

:::try[🧪 試試看]
用 Python 建立一個測試資料庫（只有一兩筆資料），先試著用字串拼接執行 `SELECT * FROM customers WHERE name = '...'`，輸入 `' OR '1'='1` 觀察結果；再改用 `?` 參數化查詢，輸入同樣的字串，看看結果差別。
:::

:::key[🔑 名詞卡]
**SQL 注入**：把使用者輸入拼入 SQL 字串，導致執行意外的語法。**參數化查詢**：用 `?` 等佔位符把值與 SQL 分開傳送。**白名單**：只允許事先列好的合法選項。**最小權限**：資料庫帳號只給必要權限。
:::

:::quiz[🧠 小測 9-3]
**1. 下列哪一種寫法最容易造成 SQL 注入？**
- [x] 用 f-string 把使用者輸入拼進 SQL
- [ ] 使用 `?` 佔位符與參數 tuple
- [ ] 使用 `sqlite3.connect()` 連線

> 解析：把輸入直接拼進字串，輸入就可能被當成 SQL 語法。

**2. `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))` 中 `?` 的作用是？**
- [x] 佔位符，實際值由第二個參數傳入，不會被當成語法
- [ ] 萬用字元，代表任何姓名
- [ ] 註解符號

> 解析：參數化查詢會把值與 SQL 語法分開處理。

**3. 使用者要選擇排序的欄位（`ORDER BY`），應如何處理？**
- [x] 用白名單限定可選的欄位與排序方向
- [ ] 直接把輸入接在 `ORDER BY` 後面
- [ ] 用 `?` 佔位符即可（`ORDER BY ?`）

> 解析：欄位名稱不能用參數佔位符，必須用白名單。`ORDER BY ?` 會被當成字面值，不是欄位。
:::

## 9-4 效能與維運實務

學會索引與查詢計畫之後，再來看幾個實務上常見的效能陷阱與維運習慣。

### 1. 避免在迴圈裡查詢（N+1 問題）

假設要列出所有會員與他們的訂單數，寫程式時常見的錯誤是：

```python
# ❌ 每個人再查一次：1 + N 次查詢
for row in cur.execute("SELECT id, name FROM customers"):
    count = cur.execute("SELECT COUNT(*) FROM orders WHERE customer_id = ?", (row[0],)).fetchone()[0]
    print(row[1], count)
```

資料量一多，這個「先查一次清單，再對每一列各查一次」（N+1 問題）會非常慢。正確做法是用一句 SQL（`GROUP BY` 或 `LEFT JOIN`）一次算完：

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

### 2. 只選需要的欄位

`SELECT *` 會讀出全部欄位，尤其遇到很大的文字欄位（例如商品描述）時浪費很多頻寬與記憶體。**只列需要的欄位**是簡單又有效的習慣。

### 3. 分頁：OFFSET 越大越慢

`LIMIT 3 OFFSET 9000` 會先掃過前 9000 列再丟掉，頁數大了就越來越慢。較好的做法是**鍵集分頁（keyset pagination）**：記住上一頁最後一列的 `id`，下一頁用 `WHERE id > 上一頁最後的 id`：

```sql
SELECT id, title, price FROM books WHERE id > 5 ORDER BY id LIMIT 3;
```

```text
id | title       | price
6  | 城市漫遊記   | 350
7  | 小資理財術   | 380
8  | 創意行銷密碼 | 450
```

因為 `id` 是主鍵（有索引），這句可以快速定位，不受頁數影響。

### 4. 定期維護

- **`ANALYZE;`**：SQLite 會收集統計資訊，幫助查詢計畫選得更好（優化器因此知道每個索引大約有多少列）。
- **`VACUUM;`**：重新整理資料庫檔案，減少刪除資料後留下的空洞（需要一些時間與磁碟空間）。
- **備份**：定期備份資料庫檔案（SQLite 可使用 `sqlite3 bookstore.db ".backup backup.db"` 命令列工具；程式裡也有 `.backup()` API）。備份之後記得**實際測試還原一次**。

### 5. 量測，不要猜

改完索引或 SQL 後，用實際資料量測時間（例如 Python 的 `time.perf_counter()`），再比較前後差異。沒有量測的「感覺變快」通常是錯覺。

:::tip[💡 小技巧]
SQLite 有 `PRAGMA optimize;`，可以在程式結束前執行，讓它蒐集需要的統計資訊；設定 `PRAGMA journal_mode = WAL;` 可以讓多個讀者與寫者更和諧，不過這是進階設定，先維持預設即可。
:::

:::warning[⚠️ 常見錯誤]
**過早最佳化**：在資料量只有 100 列時就開始加一堆索引、反覆調整 SQL。先讓程式正確、功能完成，真的遇到慢的查詢（通常資料到幾萬列以上）時，再用 `EXPLAIN QUERY PLAN` 與計時工具找出瓶頸。
:::

:::example[📝 例題 1：解決 N+1 問題]
**題目**：程式先查所有書籍，再針對每本書查一次「被訂購的總數量」。請改寫成一句 SQL。

**步驟**：

1. 需要每本書的 `title` 與 `SUM(quantity)`。
2. 用 `LEFT JOIN` 保留沒被訂購的書（顯示 0）。
3. 依 `book_id` 分組：`GROUP BY b.id`。

**解答**：

```sql
SELECT b.title, COALESCE(SUM(oi.quantity), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.id
ORDER BY sold DESC, b.id;
```
:::

:::example[📝 例題 2：鍵集分頁]
**題目**：每頁 3 筆，依 `id` 排序。第一頁是 `id` 1～3，下一頁（id 4～6）要怎麼寫？

**步驟**：

1. 記住前一頁最後一列的 `id`（３）。
2. 條件寫 `WHERE id > 3`。
3. 排序 `ORDER BY id`，限制 `LIMIT 3`。

**解答**：

```sql
SELECT id, title FROM books WHERE id > 3 ORDER BY id LIMIT 3;
```

結果是 `id` 4、5、6 的三本書。
:::

:::try[🧪 試試看]
在自己的資料庫執行 `ANALYZE;` 與 `EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;`，看看查詢計畫的差異。再執行 `SELECT id, title FROM books ORDER BY id LIMIT 3 OFFSET 9;`，結果會是 `id` 10、11、12 的三本書。
:::

:::key[🔑 名詞卡]
**N+1 問題**：先查 N 筆，再對每筆各查一次，應改用 JOIN 或子查詢一次完成。**鍵集分頁**：用「上一頁最後的 id」做條件取代大 `OFFSET`。**`ANALYZE`**：收集統計資訊。**`VACUUM`**：整理資料庫檔案空間。**備份與還原測試**：定期備份，並實際試過還原。
:::

:::quiz[🧠 小測 9-4]
**1. 什麼是 N+1 問題？**
- [x] 先查一次清單，再對每一列各查一次（共 1 + N 次查詢）
- [ ] 查詢結果有 N+1 列
- [ ] 資料庫的索引數量太多

> 解析：這種寫法會讓查詢次數暴增，應改用 JOIN 或 GROUP BY 一次完成。

**2. 關於分頁，下列哪一種寫法在頁數很大時通常比較快？**
- [x] `WHERE id > 上一頁最後的 id ORDER BY id LIMIT 10`
- [ ] `LIMIT 10 OFFSET 9000`
- [ ] `WHERE id > 0 ORDER BY RANDOM() LIMIT 10`

> 解析：鍵集分頁利用有索引的 id 直接定位，不必掃過前面所有頁的資料。

**3. SQLite 的 `ANALYZE` 指令做什麼？**
- [x] 收集統計資訊，幫助查詢計畫做出更好的選擇
- [ ] 刪除所有重複資料
- [ ] 建立新的資料表

> 解析：`ANALYZE` 更新統計資訊，讓查詢優化器更了解資料分布。
:::

:::challenge[🔥 挑戰題]
準備一份 `orders` 表（可以複製測試資料或自己產生數百筆），寫出三個查詢：① 查某位客人的訂單；② 查 2024 年 1 月的訂單；③ 依日期由新到舊列出前 10 筆。對每個查詢執行 `EXPLAIN QUERY PLAN`，若有 `SCAN orders`，思考應該在哪一個欄位建索引並驗證改善。
:::

:::exam[🏆 大測：第 9 章]
**1. 索引的主要作用是？**
- [x] 加速符合條件的資料查詢
- [ ] 減少硬碟用量
- [ ] 加密資料

> 解析：索引讓資料庫不必逐列掃描即可定位資料。

**2. `EXPLAIN QUERY PLAN` 的輸出出現 `SCAN` 代表？**
- [x] 全表掃描
- [ ] 使用索引
- [ ] 語法錯誤

> 解析：`SCAN` 是逐列掃描；`SEARCH ... USING INDEX` 才是使用索引。

**3. 下列哪一種條件最可能用到索引（假設該欄位有索引）？**
- [x] `WHERE price > 400`
- [ ] `WHERE price * 2 > 800`
- [ ] `WHERE UPPER(author) = '陳育德'`

> 解析：欄位單獨出現在比較的一側，索引才用得上。

**4. 建立索引的代價不包括下列哪一項？**
- [x] 讓查詢的結果變得不正確
- [ ] 佔用額外磁碟空間
- [ ] 讓寫入（INSERT／UPDATE／DELETE）變慢

> 解析：索引只影響效能，不會讓查詢結果出錯。

**5. 什麼是 SQL 注入？**
- [x] 使用者輸入被當成 SQL 語法執行的攻擊
- [ ] 一種加速查詢的技術
- [ ] 資料表被正規化的方法

> 解析：SQL 注入利用拼接字串的漏洞，把輸入變成 SQL 的一部分。

**6. 下列哪一句 Python 程式碼最能防範 SQL 注入？**
- [x] `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))`
- [ ] `cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")`
- [ ] `cur.execute("SELECT * FROM customers WHERE name = '" + name + "'")`

> 解析：參數化查詢把值與 SQL 語法分開傳送。

**7. 使用者要選擇 `ORDER BY` 的欄位時，參數化查詢可以直接處理嗎？**
- [x] 不行，欄位名稱要用白名單
- [ ] 可以，寫 `ORDER BY ?` 就好
- [ ] 可以用 `UNION` 解決

> 解析：參數只能用在「值」，表名與欄位名一律走白名單。

**8. 要避免 N+1 查詢問題，應該怎麼做？**
- [x] 用 JOIN 或 GROUP BY 一次算出所需資料
- [ ] 對每一列再查一次，迴圈越快改越快
- [ ] 增加更多的 `SELECT *`

> 解析：減少往返次數，讓資料庫一次計算完成。

**9. 對於大量的資料分頁，哪一種方式在頁數很大時仍有效率？**
- [x] 用上一頁最後的 id 做 `WHERE id > ?`
- [ ] 用很大的 `OFFSET`
- [ ] 每次查詢都重新排序全部資料

> 解析：鍵集分頁使用索引定位，不必掃過前面的所有資料。

**10. 下列哪一個維運習慣最正確？**
- [x] 定期備份，並實際測試還原
- [ ] 只要資料庫沒壞就不用備份
- [ ] 備份放在同一顆硬碟就夠安全

> 解析：備份若沒有驗證過還原，等於沒有備份。
:::
