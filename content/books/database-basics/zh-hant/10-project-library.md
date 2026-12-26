---
title: '專案實戰：設計並查詢圖書借閱資料庫'
order: 10
level: 2
minutes: 26
summary: '從需求到建表、匯入資料與十道實務查詢，完整走一遍圖書借閱系統的設計流程。'
---

:::note[📌 本章重點]
前面九章的積木，在這一章組裝成一個完整作品：你將設計《位元書房》圖書借閱資料庫，並用 SQL 回答館員每天會遇到的問題。
:::

## 10-1 需求盤點與資料表設計

**需求**：讀者可借多本書、每本書一次只能被一位讀者借走；館員要記錄借出日、應還日與歸還日，並能查詢逾期與熱門書籍。

由名詞找出四張核心表：

| 資料表 | 主鍵 | 重要欄位 | 關聯 |
| --- | --- | --- | --- |
| `readers` | `id` | `name`, `email UNIQUE` | 一對多 → `loans` |
| `books` | `id` | `title`, `author`, `isbn UNIQUE`, `copies` | 一對多 → `loans` |
| `loans` | `id` | `reader_id`, `book_id`, `borrowed_at`, `due_at`, `returned_at` | 多對一 → 上面兩表 |
| `book_copies` | `id` | `book_id`, `barcode UNIQUE`, `status` | 一對多 → `loans` |

若圖書館有多本同名書，更嚴謹的做法是拆出 `book_copies`（實體館藏），`loans` 參照 `copy_id` 而非 `book_id`，才能精準知道「哪一本被借走」。本專案先以 `books` 記錄館藏總冊數、`loans` 記錄借閱事件，保持入門負擔適中，並在挑戰題延伸。

:::example[📝 例題 1：決定外鍵與限制]
**題目：**`loans` 應該有哪些外鍵與限制，才能避免『不存在的讀者借書』與『歸還日早於借出日』？

**步驟：**

1. `reader_id INTEGER NOT NULL` 參照 `readers(id)`；`book_id` 參照 `books(id)`。
2. `borrowed_at TEXT NOT NULL`、`due_at TEXT NOT NULL`。
3. 加 `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` 防止不合理的歸還日。

**解答：**以兩條外鍵＋檢查限制把關，讓資料庫 拒絕不合理資料。
:::

:::example[📝 例題 2：判斷是否需要中介表]
**題目：**讀者與書是『多對多』嗎？為什麼 `loans` 本身可以視為中介表？

**步驟：**

1. 一位讀者可借多本書，一本書可被不同讀者先後借閱 → 多對多。
2. `loans` 持有 `reader_id` 與 `book_id` 兩端外鍵，正符合中介表角色。
3. 它還多了 `borrowed_at`、`due_at` 等關係屬性。

**解答：**`loans` 就是帶時間屬性的中介表，拆解了讀者與書的多對多。
:::

:::try[🧪 試試看]
替這個專案補上 `categories(id, name)` 與 `books.category_id`，寫出修改後的 `CREATE TABLE`，並說明這是幾對幾關係。
:::

:::key[🔑 名詞卡]
**需求導向設計**：先從業務名詞與規則找出實體、欄位與關聯。**中介表角色**：借閱紀錄表同時記錄兩端外鍵與借還時間，是多對多的自然實作。
:::

:::quiz[🧠 小測 10-1]
**1. `loans.reader_id` 在資料模型中是？**
- [ ] 主鍵
- [x] 外鍵
- [ ] 唯一索引
- [ ] 別名

> 解析：它參照 `readers.id`，用來指出是哪位讀者借書。

**2. 『一本書一次只能被一位讀者借走』最適合用何種設計支援？**
- [ ] 刪掉 books 表
- [x] 以館藏副本狀態或唯一有效借閱限制
- [ ] 把所有書名放進同一欄
- [ ] 取消外鍵

> 解析：需要能區分實體副本或限制同一副本同時只有一筆未歸還借閱。

**3. `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` 允許哪種情況？**
- [x] 還沒歸還
- [ ] 歸還日早於借出日
- [ ] 歸還日必填
- [ ] 借出日為 NULL

> 解析：`returned_at IS NULL` 代表尚未歸還，符合限制；有填寫時則不得早於借出日。
:::

## 10-2 建立資料表與填入範例資料

把設計化為可執行的 SQL（先開啟外鍵檢查）：

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE readers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn TEXT NOT NULL UNIQUE,
  copies INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 0)
);

CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  reader_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  borrowed_at TEXT NOT NULL,
  due_at TEXT NOT NULL,
  returned_at TEXT,
  FOREIGN KEY (reader_id) REFERENCES readers(id),
  FOREIGN KEY (book_id) REFERENCES books(id),
  CHECK (returned_at IS NULL OR returned_at >= borrowed_at)
);
```

再以批次 `INSERT` 建立三位讀者、四本書和五筆借閱紀錄，即可開始練習查詢。日期一律用 ISO 格式 `YYYY-MM-DD`，字串比較順序與時間順序一致。

:::example[📝 例題 1：填入種子資料]
**題目：**寫出插入讀者阿明（ming@example.com）與小美（mei@example.com）的 SQL，並插入一筆《SQL 入門》的書籍資料。

**步驟：**

1. `INSERT INTO readers (name, email) VALUES ('阿明', 'ming@example.com'), ('小美', 'mei@example.com');`
2. `INSERT INTO books (title, author, isbn, copies) VALUES ('SQL 入門', '陳老師', '978-000-000-001', 3);`
3. 省略主鍵讓 SQLite 自動編號，後續以 `id` 或 `email` 參照。

**解答：**如上述兩道批次 INSERT；可用 `SELECT * FROM readers;` 與 `SELECT * FROM books;` 驗證。
:::

:::example[📝 例題 2：插入一筆借閱並檢查限制]
**題目：**阿明（`id=1`）今天 `2026-12-01` 借走《SQL 入門》（`id=1`），應還日 `2026-12-15`，尚未歸還。

**步驟：**

1. `INSERT INTO loans (reader_id, book_id, borrowed_at, due_at) VALUES (1, 1, '2026-12-01', '2026-12-15');`。
2. `returned_at` 省略，自動為 NULL。
3. 若改用不存在的 `reader_id = 99`，外鍵檢查會拒絕這筆寫入。

**解答：**成功新增一筆 `returned_at IS NULL` 的借閱紀錄。
:::

:::try[🧪 試試看]
把本節的建表語句存成 `library.sql`，用 `sqlite3 library.db < library.sql` 建立資料庫，再自行插入至少 3 位讀者、5 本書、8 筆借閱紀錄。
:::

:::key[🔑 名詞卡]
**種子資料（seed data）**：為了開發與測試預先放入的少量示範資料。**ISO 日期格式**：`YYYY-MM-DD`，字典序即時間序，方便比較與排序。
:::

:::quiz[🧠 小測 10-2]
**1. 為什麼日期建議存成 `YYYY-MM-DD` 字串？**
- [ ] 比較短
- [x] 字母順序與時間順序一致，便於比較排序
- [ ] 不能設索引
- [ ] 自動加密

> 解析：固定寬度的 ISO 日期讓字串比較等同日期比較。

**2. `copies INTEGER CHECK (copies >= 0)` 會擋下？**
- [ ] copies = 0
- [ ] copies = 3
- [x] copies = -1
- [ ] copies = NULL

> 解析：-1 不滿足 `>= 0`，會被 `CHECK` 拒絕。

**3. 插入 `loans` 時省略 `returned_at`，其值為？**
- [ ] 今天日期
- [ ] 0
- [x] NULL
- [ ] 空字串

> 解析：未指定且無 DEFAULT 的欄位值為 NULL，代表尚未歸還。
:::

## 10-3 完成十道實務查詢與驗收

以下是館員最常問的十個問題與對應思路，涵蓋本書所學的每一個積木：

| # | 問題 | 關鍵技巧 |
| --- | --- | --- |
| 1 | 列出所有書名與作者 | `SELECT` |
| 2 | 找出尚未歸還的借閱 | `WHERE returned_at IS NULL` |
| 3 | 找出目前的逾期紀錄 | `WHERE returned_at IS NULL AND due_at < '2026-12-26'` |
| 4 | 每位讀者目前借了幾本 | `LEFT JOIN` + `GROUP BY` + `COUNT(l.id)` |
| 5 | 每位讀者從未借過書的是誰 | `LEFT JOIN` + `WHERE l.id IS NULL` |
| 6 | 每本書被借閱的總次數 | `GROUP BY book_id` + `COUNT(*)` |
| 7 | 熱門前三名書籍 | `JOIN` + `GROUP BY` + `ORDER BY COUNT(*) DESC LIMIT 3` |
| 8 | 各作者的館藏冊數 | `SUM(copies)` + `GROUP BY author` |
| 9 | 從未借出的書 | `NOT EXISTS` |
| 10 | 平均借閱天數 | `AVG(julianday(returned_at) - julianday(borrowed_at))` |

```sql
-- 第 3 題：目前逾期（以今天 2026-12-26 為例）
SELECT r.name, b.title, l.due_at
FROM loans AS l
JOIN readers AS r ON r.id = l.reader_id
JOIN books AS b ON b.id = l.book_id
WHERE l.returned_at IS NULL AND l.due_at < '2026-12-26';
```

:::example[📝 例題 1：寫出『從未借出的書』]
**題目：**用 `NOT EXISTS` 找出沒有任何借閱紀錄的書名。

**步驟：**

1. 外層 `SELECT title FROM books AS b`。
2. `WHERE NOT EXISTS (SELECT 1 FROM loans AS l WHERE l.book_id = b.id)`。
3. 相較 `NOT IN`，此寫法不受 NULL 影響。

**解答：**

```sql
SELECT title FROM books AS b
WHERE NOT EXISTS (
  SELECT 1 FROM loans AS l WHERE l.book_id = b.id
);
```
:::

:::example[📝 例題 2：計算平均借閱天數]
**題目：**SQLite 要如何計算已歸還書籍的平均借閱天數？

**步驟：**

1. `julianday(returned_at) - julianday(borrowed_at)` 回傳相差天數（含小數）。
2. 先 `WHERE returned_at IS NOT NULL` 排除未歸還。
3. 再 `ROUND(AVG(...), 1)` 取平均。

**解答：**

```sql
SELECT ROUND(AVG(julianday(returned_at) - julianday(borrowed_at)), 1) AS avg_days
FROM loans WHERE returned_at IS NOT NULL;
```
:::

:::try[🧪 試試看]
把上表十道查詢全部在你的 `library.db` 上實際執行，逐題核對結果是否合理；故意把 `due_at` 改成過去日期，確認逾期查詢能找到它。
:::

:::key[🔑 名詞卡]
**驗收（acceptance）**：用真實資料逐題執行查詢，確認結果與業務直覺相符。**julianday**：SQLite 把日期轉為儒略日以計算天數差的函式。
:::

:::quiz[🧠 小測 10-3]
**1. 找出『目前逾期』的條件是？**
- [ ] due_at < 今天
- [x] returned_at IS NULL AND due_at < 今天
- [ ] returned_at IS NOT NULL
- [ ] due_at > 今天

> 解析：逾期必須同時「尚未歸還」且「應還日已過」。

**2. 『每位讀者借了幾本，含 0 本』應使用？**
- [ ] INNER JOIN
- [x] LEFT JOIN + COUNT(l.id)
- [ ] RIGHT JOIN + COUNT(*)
- [ ] DISTINCT

> 解析：`LEFT JOIN` 保留所有讀者，`COUNT(l.id)` 忽略未配對的 NULL 得 0。

**3. SQLite 計算兩個 ISO 日期相差天數，可用？**
- [ ] DATEDIFF
- [x] julianday(a) - julianday(b)
- [ ] SUBSTR
- [ ] LENGTH

> 解析：`julianday()` 將日期轉為可相減的數值，差即為天數。
:::

:::challenge[🔥 挑戰題]
把圖書借閱專案再推一步：① 新增 `book_copies` 表，讓每一本實體館藏有獨立條碼；② 修改 `loans` 參照 `copy_id`；③ 寫出『列出目前被借走的館藏條碼與借閱人』以及『統計各書目前可借冊數』兩道查詢。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| DB Browser for SQLite | 建表、輸入資料、執行查詢 | 免費 | 視覺化除錯 |
| `sqlite3` CLI | 以 `.read library.sql` 批次建表 | 免費 | 可重現的腳本流程 |
| draw.io / Mermaid | 畫 ER 圖 | 免費 | 設計階段與團隊溝通 |
| VS Code SQLite 延伸模組 | 在編輯器內檢視結果 | 免費 | 已用 VS Code 者 |
:::

:::exam[🏆 大測：第 10 章]
**1. 在本書的 `loans` 表中，`returned_at IS NULL` 代表？**
- [ ] 還沒借出
- [x] 尚未歸還
- [ ] 已經逾期
- [ ] 讀者已註銷

> 解析：NULL 表示沒有歸還時間，也就是書還在讀者手上。

**2. `SELECT r.name, COUNT(l.id) FROM readers r LEFT JOIN loans l ON ... GROUP BY r.id` 可得？**
- [x] 每位讀者的累計借閱筆數
- [ ] 每位讀者的姓名長度
- [ ] 書籍總冊數
- [ ] 逾期天數

> 解析：以 `COUNT(l.id)` 統計配對到的借閱列，未配對者為 0。

**3. 要找出『從未被借過的書』，下列哪個寫法最穩健？**
- [ ] NOT IN (SELECT book_id FROM loans)
- [x] NOT EXISTS (SELECT 1 FROM loans WHERE book_id = b.id)
- [ ] WHERE book_id = NULL
- [ ] HAVING COUNT(*) = 0

> 解析：`NOT EXISTS` 不受 `loans.book_id` 可能為 NULL 的影響。

**4. 統計『每本書被借閱次數』，應使用的分組欄位是？**
- [ ] readers.id
- [x] books.id（或 loans.book_id）
- [ ] loans.id
- [ ] books.title 一定要

> 解析：以書的主鍵分組最精確，書名可能重複。

**5. `AVG(julianday(returned_at) - julianday(borrowed_at))` 計算的是？**
- [ ] 平均館藏冊數
- [x] 平均借閱天數
- [ ] 平均書價
- [ ] 逾期率

> 解析：兩個日期的儒略日差即為借閱天數，再取平均。

**6. 若要避免『同一本館藏同時被兩人借走』，最根本的設計是？**
- [ ] 在程式裡加 if
- [x] 讓每本館藏有唯一副本紀錄並限制同時一筆未歸還借閱
- [ ] 把 copies 設很大
- [ ] 每天手動核對

> 解析：需能識別個別副本，並以限制或唯一條件約束未歸還借閱。

**7. 日期存成 `YYYY-MM-DD` 的好處是？**
- [x] 可直接使用 `>`、`<` 比較先後
- [ ] 自動壓縮
- [ ] 不能設 NOT NULL
- [ ] 一定比整數省空間

> 解析：固定格式使字串序與時間序一致，方便比較與排序。

**8. `GROUP BY author` 搭配 `SUM(copies)` 可得？**
- [ ] 每位作者的臨時借閱數
- [x] 每位作者的館藏總冊數
- [ ] 每本書的價格
- [ ] 讀者人數

> 解析：依作者分組後加總 `copies`，就是該作者的館藏冊數。

**9. 要列出『熱門前三名書籍』，排序依據與限制是？**
- [ ] ORDER BY 書名 LIMIT 3
- [x] ORDER BY 借閱次數 DESC LIMIT 3
- [ ] ORDER BY id ASC LIMIT 3
- [ ] WHERE id <= 3

> 解析：先統計次數再遞減排序，用 LIMIT 3 取前三名。

**10. 完成資料模型驗證後，最合適的下一步是？**
- [ ] 刪除所有外鍵
- [x] 實際執行十道查詢並核對結果
- [ ] 把所有欄位改 TEXT
- [ ] 不再備份

> 解析：以真實資料跑過常見查詢，才能確認設計與需求相符。
:::
