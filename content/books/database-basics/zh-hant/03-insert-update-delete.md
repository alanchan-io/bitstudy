---
title: '寫入與維護資料：INSERT、UPDATE、DELETE'
order: 3
level: 1
minutes: 20
summary: '熟練 INSERT、UPDATE、DELETE 三種寫入指令，體會 WHERE 的重要性，並學會安全刪除。'
---

:::note[📌 本章重點]
建立好資料表之後，就要把資料放進去並維護它。本章的三個指令都會改變資料，因此「先確認 WHERE 條件」是最關鍵的習慣。
:::

## 3-1 INSERT：一次寫入一筆與多筆

`INSERT INTO 表名 (欄位清單) VALUES (值清單);` 是最基本的寫入語法。欄位清單與值清單的**順序必須一一對應**；字串用單引號，數字不用引號。

```sql
INSERT INTO members (name, email, joined_at)
VALUES ('阿明', 'ming@example.com', '2026-01-05');

-- 一次插入多筆，效率遠高於執行三次 INSERT
INSERT INTO members (name, email, joined_at) VALUES
  ('小美', 'mei@example.com', '2026-01-06'),
  ('大雄', 'nobita@example.com', '2026-01-07');
```

省略 `id` 時，SQLite 會自動分配遞增值。若某些欄位有 `DEFAULT`，也可省略不寫。想確認寫入結果，接著執行 `SELECT * FROM members;` 即可。

:::example[📝 例題 1：插入一筆會員]
**題目：**對 `books(id, title, price, stock)` 插入一本書：《SQL 入門》，定價 280，庫存 12，不指定 `id`。

**步驟：**

1. 欄位清單不含 `id`，讓 SQLite 自動遞增。
2. 字串 `'SQL 入門'` 加單引號，數字 `280`、`12` 不加。
3. 執行 `INSERT INTO books (title, price, stock) VALUES ('SQL 入門', 280, 12);`

**解答：**新增一列，`id` 由 SQLite 自動分配。
:::

:::example[📝 例題 2：一次插入多筆與常見錯誤]
**題目：**想一次插入兩本書，卻把 `VALUES` 寫成 `VALUES ('A', 100), ('B', 200, 3)`，會發生什麼？

**步驟：**

1. 第一組有 2 個值，第二組有 3 個值，與欄位清單不一致。
2. SQLite 會回報 `2 values for 3 columns` 之類的欄位數錯誤。
3. 每一組括號的值個數都必須與欄位清單完全相同。

**解答：**整句 INSERT 失敗，沒有任何一列被寫入；須補齊每組的值。
:::

:::try[🧪 試試看]
插入三筆你自己的書單資料到 `books`，再執行 `SELECT * FROM books;` 確認筆數與內容。
:::

:::key[🔑 名詞卡]
**INSERT**：新增資料列的 SQL 指令。**VALUES**：提供插入值的子句。**批次插入**：在一個 `INSERT` 語句附上多組 `VALUES`，可減少往返成本。
:::

:::quiz[🧠 小測 3-1]
**1. 在 SQL 中，字串值should該如何書寫？**
- [ ] 用雙引號
- [x] 用單引號
- [ ] 不用引號
- [ ] 用方括號

> 解析：SQL 標準以單引號包住字串，例如 `'阿明'`；雙引號多用於識別碼。

**2. `INSERT INTO books (title, price) VALUES ('A', 100)` 未指定 `id`，若 `id` 是 `INTEGER PRIMARY KEY` 會如何？**
- [ ] 報錯
- [x] 自動分配唯一整數
- [ ] 存成 NULL
- [ ] 存成 0

> 解析：SQLite 會自動為 INTEGER PRIMARY KEY 分配下一個可用整數。

**3. 一次插入多筆資料的正確寫法是？**
- [x] `VALUES (...), (...), (...)`
- [ ] `VALUES (...) AND (...)`
- [ ] `INSERT` 重複三次逗號分隔
- [ ] `ADD ROW`

> 解析：在 `VALUES` 後以逗號分隔多組括號，是最常見的批次插入語法。
:::

## 3-2 UPDATE：精準修改與 WHERE 的重要性

`UPDATE 表名 SET 欄位 = 新值 WHERE 條件;` 用來修改既有的資料列。**如果忘了寫 `WHERE`，整張表的每一列都會被改掉**，這是最常釀成事故 SQL 之一。

```sql
-- 只改 id = 1 的這一位會員
UPDATE members SET email = 'new@example.com' WHERE id = 1;

-- 同時改兩個欄位
UPDATE books SET price = 260, stock = stock - 1 WHERE id = 3;
```

右側可以引用原有欄位值，例如 `stock = stock - 1` 會以該列目前庫存為基礎扣 1。養成習慣：**先寫 `SELECT * FROM 表名 WHERE 條件;` 確認會命中哪些列，再改寫成 `UPDATE`。**

:::example[📝 例題 1：安全修改單筆資料]
**題目：**會員 `id = 2` 搬家到臺南，要更新 `city` 欄位，請寫出先查後改的兩道語句。

**步驟：**

1. 先執行 `SELECT id, name, city FROM members WHERE id = 2;` 確認只有一列。
2. 再執行 `UPDATE members SET city = '臺南' WHERE id = 2;`。
3. 最後再次 `SELECT` 驗證結果。

**解答：**先選後改再驗證，可避免誤改多列。
:::

:::example[📝 例題 2：不忘記 WHERE 的後果]
**題目：**有人執行 `UPDATE books SET price = 0;`（沒有 WHERE），會造成什麼結果？

**步驟：**

1. `WHERE` 省略代表條件為真，適用於所有資料列。
2. 整張 `books` 表的定價全部變成 0。
3. 若已 COMMIT，需靠備份或交易回滾補救。

**解答：**全部書籍價格被清零；因此執行 UPDATE 前務必先確認 WHERE 條件。
:::

:::try[🧪 試試看]
把 `books` 中 `stock < 5` 的書全部把 `stock` 加 10，並先用 `SELECT` 確認命中列數。
:::

:::key[🔑 名詞卡]
**UPDATE**：修改既有資料列的指令。**SET**：指定要更新的欄位與新值。**WHERE**：篩選要被影響的列；省略時會影響整張表。
:::

:::quiz[🧠 小測 3-2]
**1. 執行 `UPDATE members SET city = '臺北';` 會影響哪些列？**
- [ ] 只有第一列
- [x] 整張表的所有列
- [ ] 沒有任何列
- [ ] 只有主鍵為 1 的列

> 解析：沒有 `WHERE` 時，條件視為全部成立，所有列都會被更新。

**2. `UPDATE books SET stock = stock - 1 WHERE id = 5;` 的意義是？**
- [ ] 把 stock 設為 -1
- [x] 把 id=5 那本書的庫存減 1
- [ ] 把所有書庫存減 1
- [ ] 刪除 id=5

> 解析：右側 `stock` 是該列原值，故只對 id=5 的庫存扣 1。

**3. 更新資料前最安全的做法是？**
- [ ] 直接執行 UPDATE
- [x] 先用相同 WHERE 的 SELECT 確認命中範圍
- [ ] 先刪除整張表
- [ ] 關掉資料庫

> 解析：先以 `SELECT` 預覽受影響的列，可大幅降低誤改風險。
:::

## 3-3 DELETE 與安全刪除資料

`DELETE FROM 表名 WHERE 條件;` 刪除符合條件的列；**省略 `WHERE` 會清空整張表**。

```sql
DELETE FROM members WHERE id = 3;
```

若只是不想讓某筆資料出現在一般查詢，卻需要保留歷史紀錄，實務常改用**軟刪除（soft delete）**：加一個 `is_active` 或 `deleted_at` 欄位，查詢時再加上 `WHERE deleted_at IS NULL`。

| 方式 | 語句 | 特點 |
| --- | --- | --- |
| 硬刪除 | `DELETE FROM ... WHERE ...` | 資料列真的消失，不可直接復原 |
| 清空資料表 | `DELETE FROM table`／`TRUNCATE`（MySQL／PG） | 移除全部列；SQLite 可用 `DELETE FROM sqlite_sequence` 重設計數 |
| 軟刪除 | `UPDATE ... SET deleted_at = ...` | 保留稽覈與復原能力，查詢需加條件 |

:::example[📝 例題 1：刪除單筆與驗證外鍵]
**題目：**刪除 `members` 中 `id = 3` 的會員，若他還有訂單且外鍵設為 `RESTRICT`，會怎樣？

**步驟：**

1. 執行 `DELETE FROM members WHERE id = 3;`。
2. 資料庫檢查 `orders` 是否有 `member_id = 3` 的子列。
3. 若有， Delete 被拒絕並回報外鍵限制錯誤。

**解答：**刪除失敗；必須先處理子資料（或被允許 CASCADE），才能刪除父列。
:::

:::example[📝 例題 2：選擇軟刪除]
**題目：**一個會員管理系統要求「帳號停用後，過去兩年仍能查詢他的訂單」，該如何設計？

**步驟：**

1. 在 `members` 加 `deleted_at TEXT` 欄位。
2. 停用時執行 `UPDATE members SET deleted_at = '2026-12-26' WHERE id = 7;`。
3. 一般.query 加上 `WHERE deleted_at IS NULL`，稽覈報表則可查全部。

**解答：**使用軟刪除，兼顧日常畫面與歷史稽覈。
:::

:::try[🧪 試試看]
建立一張 `notes` 表並插入三筆，練習只刪除其中一筆，再觀察主鍵編號是否會補回被刪的號碼。
:::

:::key[🔑 名詞卡]
**DELETE**：移除資料列的指令。**軟刪除**：以旗標或時間欄位標記為已刪除，而不真正移除資料列。**TRUNCATE**：部分資料庫提供的一次清空整表指令，通常比逐列 DELETE 更快。
:::

:::quiz[🧠 小測 3-3]
**1. `DELETE FROM orders;`（無 WHERE）會造成什麼？**
- [ ] 只刪第一筆
- [x] 刪掉所有訂單
- [ ] 只刪今天訂單
- [ ] 報語法錯

> 解析：省略 `WHERE` 的 `DELETE` 會移除整張表的所有資料列。

**2. 軟刪除相較於硬刪除的主要優點是？**
- [ ] 查詢一定更快
- [x] 可保留歷史並復原
- [ ] 不需要主鍵
- [ ] 不佔任何空間

> 解析：軟刪除只更新標記，資料仍在，利於稽覈與誤操作復原。

**3. 外鍵設為 `ON DELETE RESTRICT` 時，刪除仍有子列的父列會？**
- [ ] 自動刪子列
- [x] 被資料庫拒絕
- [ ] 設為 NULL
- [ ] 靜默忽略

> 解析：`RESTRICT` 明確禁止在仍有參照子列時刪除父列。
:::

:::challenge[🔥 挑戰題]
寫出三道 SQL：① 一次插入三位會員；② 把其中一位的 `city` 改為你居住的縣市；③ 用軟刪除停用另一位會員（自行加上 `deleted_at` 欄位）。每道語句執行前先寫出對應的 `SELECT` 檢查語句。
:::

:::exam[🏆 大測：第 3 章]
**1. 插入資料的關鍵字是？**
- [x] INSERT
- [ ] PUT
- [ ] APPEND
- [ ] CREATE ROW

> 解析：使用 `INSERT INTO ... VALUES ...`。

**2. 修改資料的關鍵字是？**
- [ ] ALTER
- [x] UPDATE
- [ ] MODIFY
- [ ] CHANGE

> 解析：`UPDATE` 用來修改既有資料列；`ALTER` 是改資料表結構。

**3. 刪除資料列的關鍵字是？**
- [ ] DROP
- [x] DELETE
- [ ] REMOVE
- [ ] ERASE

> 解析：`DELETE` 移除資料列；`DROP TABLE` 移除整張表。

**4. `DROP TABLE members` 與 `DELETE FROM members` 的差別是？**
- [ ] 完全相同
- [x] 前者連表結構一起移除，後者只清資料
- [ ] 前者只刪一列
- [ ] 後者會備份

> 解析：`DROP TABLE` 移除資料表定義與資料，`DELETE` 只移除資料列。

**5. `INSERT INTO t (a, b) VALUES (1, 2), (3, 4)` 會插入幾列？**
- [ ] 1 列
- [x] 2 列
- [ ] 4 列
- [ ] 語法錯誤

> 解析：逗號分隔的每組括號代表一列，共 2 列。

**6. `UPDATE p SET qty = qty + 5 WHERE id = 1` 執行兩次後，原本 qty=10 會變成？**
- [ ] 15
- [x] 20
- [ ] 10
- [ ] 25

> 解析：每次都在原值上加 5，兩次後為 10 + 5 + 5 = 20。

**7. 哪一項最能避免 UPDATE／DELETE 誤傷整張表？**
- [ ] 把資料庫設為唯讀
- [x] 先以相同條件 SELECT 預覽再執行
- [ ] 不加 WHERE
- [ ] 每次都重新建表

> 解析：預覽命中範圍是業界最簡單有效的防呆措施。

**8. 軟刪除通常需要搭配什麼？**
- [ ] 自動重啟
- [x] `deleted_at` 或 `is_active` 欄位與查詢條件
- [ ] 移除主鍵
- [ ] 壓縮檔案

> 解析：需要有標記欄位，並在一般查詢過濾已刪除的列。

**9. 在 SQLite 中，若 `id` 為 `INTEGER PRIMARY KEY`，刪除最大 id 那一列後再插入（不給 id），新 id 可能是？**
- [ ] 一定重用被刪的號碼
- [x] 通常沿用最大值加一
- [ ] 一定變成 0
- [ ] 報錯

> 解析：SQLite 依目前最大 rowid 遞增，通常不會重用已刪除的最大號碼。

**10. 忘記在 `INSERT` 中提供 `NOT NULL` 欄位的值且沒有 `DEFAULT`，結果是？**
- [ ] 自動填空字串
- [x] 違反 NOT NULL 限制而失敗
- [ ] 自動填入 0
- [ ] 略過該欄位

> 解析：`NOT NULL` 且無預設值的欄位必須明確提供值，否則寫入被拒。
:::
