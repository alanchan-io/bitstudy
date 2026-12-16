---
title: 新增、修改、刪除與交易
order: 7
level: 2
minutes: 22
summary: '學會用 INSERT 與 UPDATE 修改資料、用 DELETE 安全地刪除，理解交易的 BEGIN／COMMIT／ROLLBACK 與 ACID，並用 UNIQUE、CHECK、UPSERT 與外鍵動作守住資料品質。'
---

:::note[📌 本章重點]
前面幾章幾乎都在「讀」資料。本章學會「寫」資料：新增（`INSERT`）、修改（`UPDATE`）、刪除（`DELETE`），以及保護資料不被改壞的機制——**交易**與**約束**。
:::

## 7-1 新增與修改資料

### INSERT 的不同寫法

最常見的 `INSERT` 在第 2 章學過：指定欄位與值。

```sql
INSERT INTO categories (id, name) VALUES (5, '旅遊');
```

如果欄位 **`id` 是主鍵且沒有指定值**，SQLite 會自動給下一個號碼。但我們也可以一次新增多筆、或在 `INSERT` 後面接一個 `SELECT`，把查到的資料直接塞進另一張表。例如要建立一張「2023 年出版書籍精選」的表：

```sql
CREATE TABLE books_2023 (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price INTEGER NOT NULL
);

INSERT INTO books_2023 (title, author, price)
SELECT title, author, price FROM books WHERE published_year = 2023;

SELECT * FROM books_2023 ORDER BY id;
```

```text
id | title                | author | price
1  | 城市漫遊記           | 李美玲 | 350
2  | Python 資料分析入門 | 陳育德 | 520
```

`INSERT INTO 表 (欄位...) SELECT ...` 是資料搬移、備份、複製時非常常用的句型。

### UPDATE：修改既有的資料

`UPDATE` 修改資料列，語法是 `UPDATE 表 SET 欄位 = 新值 WHERE 條件;`。

```sql
UPDATE books SET stock = stock + 5 WHERE id = 3;
```

```sql
SELECT id, title, stock FROM books WHERE id = 3;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 5
```

`SET` 可以同時改多個欄位（用逗號分隔），也可以用原本的值做計算（`stock = stock + 5`）。

### 不要忘記 WHERE

`UPDATE` 沒寫 `WHERE` 會**更新整張表的所有列**——這通常是災難。

```sql
UPDATE orders SET status = 'cancelled' WHERE id = 8 AND status = 'pending';
```

```sql
SELECT id, status FROM orders WHERE id = 8;
```

```text
id | status
8  | cancelled
```

上面的條件同時指定了 `id = 8` 與 `status = 'pending'`：只有當這筆訂單真的還是「處理中」才改成取消，避免重複或誤改。這種**「條件式更新」**在搶票、扣庫存之類的場合尤其重要。

:::tip[💡 小技巧]
寫 `UPDATE` 或 `DELETE` 前，先把它改寫成 `SELECT` 跑一次，確認選到的資料列正是你要改的那些，再把 `SELECT` 換成 `UPDATE`／`DELETE`。例如先跑 `SELECT * FROM books WHERE id = 3;` 確認範圍，再改。
:::

:::warning[⚠️ 常見錯誤]
**`UPDATE` 忘了加 `WHERE`**：會把整張表的欄位都改掉，而且通常沒有「復原鍵」。在正式環境，請先在交易中執行（本章第 3 節），確認無誤後再 `COMMIT`。另外，`UPDATE books SET price = 500;` 會把所有書都變成 500 元——請務必養成「先寫 WHERE」的習慣。
:::

:::example[📝 例題 1：把某位會員的城市改成台中]
**題目**：把 `id = 7` 的會員（吳俊宏）的城市欄位補上 `'台中'`。

**步驟**：

1. 用 `UPDATE 表 SET 欄位 = 新值`。
2. 指定 `city = '台中'`。
3. 用 `WHERE id = 7` 限定只有這一筆。

**解答**：

```sql
UPDATE customers SET city = '台中' WHERE id = 7;
```

執行後可用 `SELECT id, name, city FROM customers WHERE id = 7;` 確認。
:::

:::example[📝 例題 2：用 INSERT ... SELECT 複製資料]
**題目**：把 `books` 中價格大於等於 500 的書，複製到一張新表 `premium_books`（欄位與 `books` 完全相同）。

**步驟**：

1. 用 `CREATE TABLE premium_books AS SELECT ...` 可以一次建立並填入。
2. 條件：`WHERE price >= 500`。
3. 之後用 `SELECT * FROM premium_books;` 確認。

**解答**：

```sql
CREATE TABLE premium_books AS
SELECT * FROM books WHERE price >= 500;
```

從此 `premium_books` 就有一張獨立的資料表（之後要刪除可用 `DROP TABLE premium_books;`）。
:::

:::try[🧪 試試看]
把 `id = 6` 的書（城市漫遊記）的 `price` 改成 370，再用 `SELECT` 確認。接著試著把剛才的 `WHERE` 拿掉、只寫 `UPDATE books SET price = 370;`（**請先備份資料庫再試**），觀察發生什麼事。
:::

:::key[🔑 名詞卡]
**`UPDATE`**：修改資料列，語法 `UPDATE 表 SET 欄位 = 值 WHERE 條件`。**`INSERT INTO ... SELECT`**：把查詢結果插入另一張表。**條件式更新**：在 `WHERE` 條件中檢查目前狀態，避免誤改。
:::

:::quiz[🧠 小測 7-1]
**1. 想修改某一筆資料的欄位值，正確的指令是？**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `MODIFY books SET price = 500;`
- [ ] `CHANGE books price = 500;`

> 解析：修改資料用 `UPDATE ... SET ... WHERE ...`。

**2. `UPDATE books SET price = 500;` 沒加 `WHERE` 的結果是什麼？**
- [x] 所有書的價格都變成 500
- [ ] 只有第一本書變成 500
- [ ] 會出錯，不會執行

> 解析：沒有 `WHERE`，條件等於「所有列」，整張表都會被更新。

**3. 下列哪一種寫法可以把查詢的結果直接新增到另一張表？**
- [x] `INSERT INTO new_table (欄位...) SELECT ... FROM ...;`
- [ ] `INSERT INTO new_table VALUES (SELECT ...);`
- [ ] `UPDATE new_table FROM SELECT ...;`

> 解析：`INSERT INTO 表 SELECT` 可以把查詢結果插入表中。
:::

## 7-2 刪除資料：DELETE 與安全操作

`DELETE FROM 表 WHERE 條件;` 會刪除符合條件的列：

```sql
DELETE FROM categories WHERE id = 5;
```

**沒有 `WHERE` 的 `DELETE` 會刪除整張表的所有資料**（但表結構還在）：

```text
-- ⛔ 危險示範：不要直接執行
DELETE FROM orders;
```

如果真的想清空整張表，要非常確定。清理資料的正確流程：

1. **先查詢要刪的列**：`SELECT * FROM categories WHERE id = 5;`
2. **確認範圍**：這個條件對不對？會不會刪到其他資料？
3. **確認有無關聯**：其他表是否參照到這些列？直接刪可能違反外鍵。
4. **執行**（最好放在交易中，見下一節）。
5. **檢查結果**：`SELECT COUNT(*) FROM categories;`

```sql
SELECT * FROM categories ORDER BY id;
```

```text
id | name
1  | 文學小說
2  | 電腦科技
3  | 商業理財
4  | 生活風格
```

### 刪除與外鍵的順序

`order_items` 參照 `orders`，`orders` 參照 `customers`。如果想把某位客人連同他的訂單全部刪掉，順序必須是：**先刪 `order_items`，再刪 `orders`，最後刪 `customers`**。否則會出現 `FOREIGN KEY constraint failed`。

也可以設計成自動連鎖刪除（`ON DELETE CASCADE`），第 7-4 節會示範。

### DELETE 與 DROP 與 TRUNCATE

| 指令 | 作用 | 表結構 | 資料 | 可回滾（在交易中） |
| --- | --- | --- | --- | --- |
| `DELETE FROM 表 WHERE ...` | 刪除部分或全部列 | 保留 | 符合條件的列被刪 | 可以 |
| `DROP TABLE 表` | 刪除整張表 | 刪除 | 全部刪除 | 可以（SQLite 中） |
| `TRUNCATE TABLE 表`（MySQL、PostgreSQL） | 一次清空整張表 | 保留 | 全部清空 | 依資料庫而異 |

:::tip[💡 小技巧]
刪除前先算一下「刪完剩幾列」：`SELECT COUNT(*) FROM 表 WHERE NOT (條件);` 或在交易中先刪再 `ROLLBACK`。如果真的誤刪了，**立刻停止操作、不要讓其他程式繼續寫入**，越早處理越有機會用備份或交易紀錄救回。
:::

:::warning[⚠️ 常見錯誤]
`DELETE FROM books WHERE category_id = 1;` 若 `order_items` 中有指向這些書的外鍵，會被外鍵擋下（`FOREIGN KEY constraint failed`）——這是好事，代表資料有保護。請先處理子資料（刪除 `order_items` 對應的列）或改成 `ON DELETE CASCADE`。另外，**沒有 `WHERE` 的 `DELETE` 不是「執行失敗」而是「全部刪掉」**，語法完全正確。
:::

:::example[📝 例題 1：安全地刪除一筆測試資料]
**題目**：`categories` 表不小心多了一筆 `id = 5, name = '旅遊'`，請寫出「先查詢、再刪除、後確認」的三句 SQL。

**步驟**：

1. 查詢：`SELECT * FROM categories WHERE id = 5;`
2. 刪除：`DELETE FROM categories WHERE id = 5;`
3. 確認：`SELECT id, name FROM categories ORDER BY id;`

**解答**：

```sql
SELECT * FROM categories WHERE id = 5;
DELETE FROM categories WHERE id = 5;
SELECT id, name FROM categories ORDER BY id;
```
:::

:::example[📝 例題 2：刪除某位客人的所有訂單明細]
**題目**：請寫出刪除訂單 15 的所有明細、再刪除該訂單本身兩句 SQL。

**步驟**：

1. 先刪子資料：`DELETE FROM order_items WHERE order_id = 15;`
2. 再刪父資料：`DELETE FROM orders WHERE id = 15;`
3. 順序不能顛倒，否則外鍵會擋下。

**解答**：

```sql
BEGIN;
DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;
ROLLBACK;
```

（這裡刻意包在交易裡，最後用 `ROLLBACK` 還原，所以資料不會真的被刪掉。你可以自己拿掉 `ROLLBACK`、改成 `COMMIT` 試試看，之後再重新匯入資料庫即可。）
:::

:::try[🧪 試試看]
在一份副本資料庫中，試著執行 `DELETE FROM books WHERE id = 1;`，看看會得到什麼錯誤訊息；再執行 `DELETE FROM order_items WHERE book_id = 1;` 之後重試，觀察差別。
:::

:::key[🔑 名詞卡]
**`DELETE`**：刪除資料列。**`WHERE` 的不可或缺**：沒有 `WHERE` 會刪除整張表資料。**刪除順序**：先刪子表（外鍵所在的表），再刪父表。**`FOREIGN KEY constraint failed`**：外鍵擋下了會破壞關聯的刪除。
:::

:::quiz[🧠 小測 7-2]
**1. `DELETE FROM orders;` 會做什麼？**
- [x] 刪除 `orders` 表裡的所有資料列
- [ ] 刪除 `orders` 這張表本身
- [ ] 只刪除第一列

> 解析：沒有 `WHERE` 的 `DELETE` 會清空整張表，但表結構還在。

**2. 要同時刪除某張訂單與它的明細，正確順序是？**
- [x] 先刪 `order_items`，再刪 `orders`
- [ ] 先刪 `orders`，再刪 `order_items`
- [ ] 順序無關

> 解析：`order_items` 有外鍵指向 `orders`，必須先刪子資料才能刪父資料（除非設了串聯刪除）。

**3. 關於 `DELETE` 與 `DROP TABLE`，下列敘述何者正確？**
- [x] `DELETE` 保留表結構，`DROP TABLE` 連表結構一起刪除
- [ ] 兩者完全相同
- [ ] `DROP TABLE` 只刪資料

> 解析：`DELETE` 只是移除資料列；`DROP TABLE` 是刪除整張表（DDL）。
:::

## 7-3 交易：要嘛全部成功，要嘛全部失敗

想像轉帳：A 扣 100 元、B 加 100 元。如果第一步成功、第二步失敗，錢就憑空消失了。**交易（transaction）** 就是讓一連串操作「綑綁」在一起：要嘛全部生效、要嘛全部不生效。

```sql
BEGIN;

UPDATE books SET stock = stock - 1 WHERE id = 1;

INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (16, 1, '2024-07-01', 'completed');

COMMIT;
```

- `BEGIN;`：開始交易。
- 中間的 SQL 都屬於同一個交易。
- `COMMIT;`：確認生效，把全部變更寫進資料庫。
- `ROLLBACK;`：取消，回到 `BEGIN` 之前的狀態。

### 用 ROLLBACK 取消整個交易

```sql
BEGIN;

DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;

SELECT COUNT(*) AS orders_after_delete FROM orders;

ROLLBACK;

SELECT COUNT(*) AS orders_after_rollback FROM orders;
```

```text
orders_after_delete
15
```

```text
orders_after_rollback
16
```

（上面的交易範例新增了一張訂單，所以此時資料庫裡共有 16 張訂單。）刪除後查詢看到 15 筆；`ROLLBACK` 之後又回復成 16 筆。**交易內的變更在提交前不會真正生效。**

### 交易的另一個好處：讓別人看不到「做一半」的資料

在交易提交前，其他連線看不到你未提交的變更；提交後才一起出現。所以不會出現「點數扣了、但訂單還沒建立」的中間狀態。

### ACID：交易的四大性質

| 性質 | 意思 |
| --- | --- |
| **A（Atomicity 原子性）** | 交易內的操作全部成功或全部失敗 |
| **C（Consistency 一致性）** | 交易前後資料都滿足約束（例如外鍵、CHECK） |
| **I（Isolation 隔離性）** | 同時進行的交易互不干擾，像是一個接一個執行 |
| **D（Durability 持久性）** | 一旦提交，就算斷電資料也不會消失 |

:::tip[💡 小技巧]
重要的批次操作（例如結帳、扣庫存、刪除使用者）都應該包在交易裡。SQLite 中預設每條 SQL 自動成為自己的交易；`BEGIN` 開始後，直到 `COMMIT` 或 `ROLLBACK` 才結束。**連線中途斷掉時，未提交的交易通常會自動取消**，這是保護機制。
:::

:::warning[⚠️ 常見錯誤]
交易中若遇到錯誤（例如違反約束），**後續操作可能仍會留在交易中**，需要視情況 `ROLLBACK`。在應用程式（例如 Python）中，通常用「try ... 成功才 commit，出錯就 rollback」的模式。另外，有些資料庫會隱式提交 DDL（CREATE TABLE 等），SQLite 則是把 DDL 也放在交易內，可回滾。
:::

:::example[📝 例題 1：交易示範——扣庫存並建立訂單]
**題目**：請寫一段交易：把書 1 的庫存減 1、新增一筆訂單（id 17、客人 1、日期 2024-07-01、狀態 completed），成功後提交。

**步驟**：

1. `BEGIN;` 開始交易。
2. `UPDATE books SET stock = stock - 1 WHERE id = 1;`。
3. `INSERT INTO orders (...) VALUES (...);`。
4. `COMMIT;`。

**解答**：

```sql
BEGIN;
UPDATE books SET stock = stock - 1 WHERE id = 1;
INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (17, 1, '2024-07-01', 'completed');
COMMIT;
```
:::

:::example[📝 例題 2：用交易練習不可回復的動作]
**題目**：阿明想試試 `DELETE FROM orders;` 的效果又怕毀掉資料，應該怎麼做？

**步驟**：

1. 先 `BEGIN;` 開始交易。
2. 執行 `DELETE FROM orders;`（會因外鍵失敗，因為 `order_items` 參照它；可先刪明細）。
3. 看結果後執行 `ROLLBACK;` 取消全部變更。

**解答**：在交易中執行，做完立刻 `ROLLBACK;`，資料就會恢復到交易前的狀態；確認沒有問題才 `COMMIT;`。
:::

:::try[🧪 試試看]
在資料庫副本中執行 `BEGIN;`，新增一筆分類 `(6, '音樂')`，查詢確認看到它；然後執行 `ROLLBACK;`，再查一次，確認它消失了。
:::

:::key[🔑 名詞卡]
**交易（transaction）**：一組要以「全部成功或全部失敗」方式執行的 SQL。**`BEGIN`／`COMMIT`／`ROLLBACK`**：開始、提交、回滾。**ACID**：原子性、一致性、隔離性、持久性。
:::

:::quiz[🧠 小測 7-3]
**1. 交易的哪一個指令會「確認變更並永久寫入」？**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> 解析：`COMMIT` 提交交易，讓變更生效；`ROLLBACK` 是取消。

**2. ACID 中的 “A” 代表什麼？**
- [x] 原子性：全部成功或全部失敗
- [ ] 可用性
- [ ] 自動性

> 解析：Atomicity（原子性）指交易是不可分割的單位，不會只做一半。

**3. 執行 `BEGIN;` → `DELETE FROM orders;` → `ROLLBACK;` 之後，資料的狀態是？**
- [x] 和執行前一樣，刪除被取消
- [ ] 訂單全部刪除
- [ ] 資料表被刪除

> 解析：`ROLLBACK` 會取消交易內的所有變更。
:::

## 7-4 約束、UPSERT 與外鍵動作

光靠 `WHERE` 還不夠，資料庫還可以用**約束**主動阻止錯誤資料寫入。

### UNIQUE：不允許重複

`customers.email` 有 `UNIQUE` 約束。試著新增一位 Email 與別人相同的會員：

```text
-- ⛔ 會失敗：email 重複
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');
```

資料庫回應 `UNIQUE constraint failed: customers.email`。想要「重複就忽略」，可用 `INSERT OR IGNORE`：

```sql
INSERT OR IGNORE INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');

SELECT changes() AS inserted_rows;
```

```text
inserted_rows
0
```

`changes()` 回傳上一句 SQL 影響了幾個列，`0` 表示被忽略了。

### UPSERT：有就更新、沒有就新增

`ON CONFLICT ... DO UPDATE`（稱為 UPSERT）先嘗試新增；若發生衝突（例如主鍵重複），就改成更新：

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '桃園', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name,
  email = excluded.email,
  city = excluded.city;
```

`excluded` 指的是「這次原本要插入、但因為衝突沒進去的值」。第一次執行會新增 id = 10；若再執行一次把城市改成 `'新竹'`：

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '新竹', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET city = excluded.city;

SELECT id, name, city FROM customers WHERE id = 10;
```

```text
id | name   | city
10 | 張小華 | 新竹
```

### CHECK：自訂條件

`order_items.quantity` 有 `CHECK (quantity > 0)`。試著寫入數量 0：

```text
-- ⛔ 會失敗：CHECK 約束
INSERT INTO order_items (id, order_id, book_id, quantity, unit_price)
VALUES (27, 1, 1, 0, 420);
```

會得到 `CHECK constraint failed: quantity > 0`。約束就像門口的警衛，錯誤資料根本進不了資料表。

### 外鍵動作：ON DELETE CASCADE

外鍵還可以設定「父資料被刪除時，子資料要怎麼辦」：

| 動作 | 意思 |
| --- | --- |
| `ON DELETE CASCADE` | 一起刪除 |
| `ON DELETE SET NULL` | 把外鍵欄位設成 NULL |
| `ON DELETE RESTRICT`／預設 | 不允許刪除（有子資料時擋下） |

示範：

```sql
CREATE TABLE demo_parent (id INTEGER PRIMARY KEY);

CREATE TABLE demo_child (
  id INTEGER PRIMARY KEY,
  parent_id INTEGER REFERENCES demo_parent(id) ON DELETE CASCADE
);

INSERT INTO demo_parent VALUES (1);
INSERT INTO demo_child VALUES (1, 1);

DELETE FROM demo_parent WHERE id = 1;

SELECT COUNT(*) AS remaining_children FROM demo_child;

DROP TABLE demo_child;
DROP TABLE demo_parent;
```

```text
remaining_children
0
```

刪掉父資料之後，子資料也自動被刪除，剩 0 筆。**注意：SQLite 必須先執行 `PRAGMA foreign_keys = ON;`，外鍵動作才會生效**（每個連線都要執行一次）。

:::tip[💡 小技巧]
「有就更新、沒有就新增」的情境很常見（例如同步外部資料），SQLite、PostgreSQL、MySQL 8 都支援 `ON CONFLICT ... DO UPDATE`（PostgreSQL 亦寫作 `ON CONFLICT`，MySQL 則寫 `ON DUPLICATE KEY UPDATE`）。寫法不同，但概念相同。
:::

:::warning[⚠️ 常見錯誤]
`INSERT OR REPLACE`（SQLite 的寫法）雖然也能達到「重複就取代」的效果，但它的動作其實是「**先刪除舊列，再插入新列**」：若舊列被其他資料表參照且設了 `ON DELETE CASCADE`，可能連帶刪掉其他資料，且自動編號可能會改變。要更新既有資料，優先使用 `ON CONFLICT ... DO UPDATE`。
:::

:::example[📝 例題 1：用 UPSERT 更新會員城市]
**題目**：已有 `id = 10` 的會員，想把他從「桃園」改成「新竹」，請用 UPSERT 寫法完成。

**步驟**：

1. `INSERT INTO customers (...) VALUES (...)` 填入 id 10 與新城市。
2. 結尾加 `ON CONFLICT (id) DO UPDATE SET city = excluded.city;`。
3. 用 `SELECT` 確認 `city` 已變成 `'新竹'`。

**解答**：見本節 UPSERT 的範例 SQL。
:::

:::example[📝 例題 2：新增重複的 Email 會怎樣？]
**題目**：如果執行 `INSERT INTO customers (id, name, email, city, joined_at) VALUES (11, '小李', 'ming@example.com', '台北', '2024-08-01');` 會發生什麼事？怎麼寫才能「重複時不要出錯」？

**步驟**：

1. `ming@example.com` 已被 `id = 1` 使用，`email` 有 `UNIQUE` 約束。
2. 執行會得到 `UNIQUE constraint failed: customers.email`。
3. 若想忽略，改成 `INSERT OR IGNORE INTO customers ...`。

**解答**：會因 `UNIQUE` 約束失敗；若要忽略重複，改用 `INSERT OR IGNORE INTO customers ...`。
:::

:::try[🧪 試試看]
在自己的資料庫中執行本節的「⛔ 會失敗」示範，記下實際的錯誤訊息；再試試把 `quantity` 改成 1，確認可以成功新增。
:::

:::key[🔑 名詞卡]
**約束（constraint）**：`NOT NULL`、`UNIQUE`、`CHECK`、`PRIMARY KEY`、外鍵。**UPSERT**：`INSERT ... ON CONFLICT ... DO UPDATE`。**`excluded`**：衝突時準備插入的值。**`ON DELETE CASCADE`**：父資料刪除時自動刪除子資料。**`changes()`**：上一句 SQL 影響的列數。
:::

:::quiz[🧠 小測 7-4]
**1. 哪一個約束可以阻止同一個 Email 被註冊兩次？**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> 解析：`UNIQUE` 不允許重複值。

**2. `ON CONFLICT (id) DO UPDATE SET city = excluded.city` 是什麼意思？**
- [x] 主鍵衝突時，用這次要插入的 `city` 值去更新既有資料
- [ ] 每次插入都新增一列，重複也一樣
- [ ] 刪除衝突的那一筆

> 解析：這就是 UPSERT 的寫法，衝突時改成更新。

**3. `ON DELETE CASCADE` 的作用是什麼？**
- [x] 父資料被刪除時，子資料自動一起刪除
- [ ] 刪除時出現確認視窗
- [ ] 把資料搬到另一張表

> 解析：串聯刪除，適合「訂單刪除，明細一併刪除」的關係。
:::

:::challenge[🔥 挑戰題]
請寫一段交易：把訂單 8 的狀態改成 `completed`，並把訂單 8 的兩筆明細（`id = 13`、`14`）對應的書本庫存各減去其數量（`quantity` 為 1）。全部成功才 `COMMIT`，若中途有任何一步失敗就 `ROLLBACK`。提示：先用 `SELECT` 查出兩個 `book_id` 與數量。
:::

:::exam[🏆 大測：第 7 章]
**1. 想修改資料表中某一筆資料，應使用哪一句？**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `INSERT INTO books SET price = 500;`
- [ ] `DELETE FROM books WHERE id = 2;`

> 解析：修改資料用 `UPDATE ... SET ... WHERE`。

**2. `UPDATE` 忘記加 `WHERE` 會怎樣？**
- [x] 整張表的所有列都會被修改
- [ ] 只有一列被修改
- [ ] 自動變成 `SELECT`

> 解析：沒有限制條件，等於對所有列生效。

**3. 下列哪一句會「刪掉所有資料，但保留資料表結構」？**
- [x] `DELETE FROM orders;`
- [ ] `DROP TABLE orders;`
- [ ] `SELECT * FROM orders;`

> 解析：`DELETE FROM 表;` 清空資料，表仍在。

**4. 事務中「確認提交」的指令是？**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> 解析：`COMMIT` 讓交易內的變更生效。

**5. 在交易中執行 `DELETE`，接著執行 `ROLLBACK`，結果是？**
- [x] 資料恢復到交易前的樣子
- [ ] 資料全部消失
- [ ] 系統需要重新啟動

> 解析：`ROLLBACK` 取消整個交易的所有變更。

**6. 要把兩張有外鍵關聯的表都刪掉資料，應該先刪哪一張？**
- [x] 先刪子表（有外鍵指向別人的表）
- [ ] 先刪父表
- [ ] 順序無關，一定都會成功

> 解析：先刪子資料，才不會違反外鍵約束。

**7. 想寫出「沒有就新增、已存在就更新」的語句，應使用？**
- [x] `INSERT ... ON CONFLICT (...) DO UPDATE ...`
- [ ] `UPDATE ... INSERT ...`
- [ ] `SELECT ... IF NOT EXISTS ...`

> 解析：SQLite 與 PostgreSQL 的 UPSERT 語法是 `ON CONFLICT ... DO UPDATE`。

**8. `CHECK (quantity > 0)` 約束在新增 `quantity = 0` 的資料時會發生什麼？**
- [x] 新增失敗，回傳 `CHECK constraint failed`
- [ ] 自動改成 1
- [ ] 新增成功但標記為異常

> 解析：`CHECK` 約束不符時直接拒絕寫入。

**9. 下列哪一項是交易 ACID 中的「D」？**
- [x] 持久性（Durability）：提交後資料不會因斷電而消失
- [ ] 除錯性
- [ ] 依存性

> 解析：Durability 代表一旦 `COMMIT`，變更就會持久保存。

**10. 在一次交易中「先扣款、再新增訂單」時，如果新增訂單失敗，正確的做法是？**
- [x] 執行 `ROLLBACK`，讓扣款也取消
- [ ] 繼續執行 `COMMIT`
- [ ] 什麼都不做，資料庫會自動保留一半

> 解析：交易的精神是全部成功或全部失敗，任何一步失敗都應回滾。
:::
