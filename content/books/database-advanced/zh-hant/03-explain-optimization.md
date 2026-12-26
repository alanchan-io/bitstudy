---
title: '讀懂 EXPLAIN 與常見瓶頸'
order: 3
level: 3
minutes: 24
summary: '辨識全表掃描、索引掃描、排序與合併瓶頸，並學會改寫查詢讓索引真正派上用場。'
---

:::note[📌 本章重點]
看懂執行計畫之後，下一步是把它變成具體動作：改寫條件、補對索引、避開無謂排序。
:::

## 3-1 SQLite 與 PostgreSQL 的 EXPLAIN

兩個常見資料庫的輸出格式不同，但思路一致：

| 資料庫 | 指令 | 重點欄位 |
| --- | --- | --- |
| SQLite | `EXPLAIN QUERY PLAN ...` | `SCAN`、`SEARCH`、`USE TEMP B-TREE`、`COMPOUND QUERY` |
| PostgreSQL | `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) ...` | `Seq Scan`、`Index Scan`、`Bitmap Heap Scan`、`Sort`、`Nested Loop`、`actual time`、`rows`、`Buffers` |
| MySQL | `EXPLAIN ANALYZE ...` | `type`（ALL／ref／range／const）、`key`、`rows`、`Extra` |

PostgreSQL 的 `actual time=0.031..12.450 rows=500 loops=1` 代表「首列 0.031 ms，全部完成 12.450 ms，回傳 500 列，執行 1 次」。有多個 `loops` 時，總時間要乘以次數。

:::example[📝 例題 1：讀取 PostgreSQL 的 actual time]
**題目：**某節點顯示 `actual time=0.02..3.50 rows=10 loops=200`，這個節點大約花多少總時間？

**步驟：**

1. `loops=200` 代表該節點被執行 200 次。
2. 每次 3.50 ms，總計約 200 × 3.50 = 700 ms。
3. 這級數字常見於巢狀迴圈內層被反覆執行。

**解答：**約 700 ms；看到高 loops 時務必乘上次數才能找出真正瓶頸。
:::

:::example[📝 例題 2：比對三種資料庫的掃描標記]
**題目：**SQLite 的 `SCAN`、PostgreSQL 的 `Seq Scan`、MySQL 的 `type=ALL` 共同代表什麼？

**步驟：**

1. 三者都表示沒有利用索引定位，而是順序讀取整張表。
2. 在小表上完全合理，在大表上則是常見效能瓶頸。
3. 應先確認是否符合列數佔比很高，再決定是否加索引。

**解答：**都代表全表順序掃描；是否該優化取決於表大小與篩選比例。
:::

:::try[🧪 試試看]
在同一道查詢上分別用 SQLite 與 PostgreSQL 的 `EXPLAIN` 語法，指出兩邊各自用了哪個操作名稱。
:::

:::key[🔑 名詞卡]
**Seq Scan**：PostgreSQL 的全表順序掃描。**Index Scan**：經索引找位置再回表。**actual time／loops**：PostgreSQL 實測單次耗時與執行次數，兩者相乘纔是總成本。
:::

:::quiz[🧠 小測 3-1]
**1. PostgreSQL `actual time=0.1..5.0 rows=3 loops=100` 的總耗時約？**
- [ ] 5 ms
- [ ] 0.1 ms
- [x] 500 ms
- [ ] 3 ms

> 解析：每次 5.0 ms × 100 次 = 500 ms。

**2. MySQL EXPLAIN 中 `type=ALL` 代表？**
- [ ] 使用主鍵
- [x] 全表掃描
- [ ] 常數查找
- [ ] 不使用 WHERE

> 解析：`ALL` 表示逐列掃描整張表。

**3. 下列哪個 PostgreSQL 操作先掃索引再依位置回表抓完整列？**
- [ ] Seq Scan
- [x] Index Scan
- [ ] CREATE INDEX
- [ ] COMMIT

> 解析：`Index Scan` 先用索引定位，再回表讀取所需的其他欄位。
:::

## 3-2 辨識全表掃描、索引掃描與排序

最常出現的四種瓶頸訊號：

| 訊號 | 意義 | 常見解法 |
| --- | --- | --- |
| 大表 `SCAN`／`Seq Scan` | 逐列讀百萬列 | 針對高選擇性條件建索引 |
| `USE TEMP B-TREE FOR ORDER BY`／`Sort` | 需額外排序 | 建與 `ORDER BY` 順序一致的索引，或縮小結果集 |
| 高 `loops` 的 `Nested Loop` | 外層每列都觸發內層查詢 | 確認 JOIN 鍵有索引，或改寫為批次／雜湊合併 |
| 估計與實際列數差十倍以上 | 統計失準或條件不可估 | `ANALYZE`、改寫函式包裹欄位 |

:::tip[💡 小技巧]
`SELECT *` 會強迫回表抓取所有欄位，讓覆蓋索引失效。只取真正需要的欄位，常常就能把 `Index Scan` 變成 `Index Only Scan`。
:::

:::example[📝 例題 1：消除排序瓶頸]
**題目：**`SELECT id, total FROM orders WHERE member_id = 42 ORDER BY created_at DESC LIMIT 10;` 出現 `Sort`。該如何建索引避免排序？

**步驟：**

1. 先依 equality 條件 `member_id`，再依排序欄位 `created_at`。
2. 建 `CREATE INDEX idx ON orders(member_id, created_at DESC);`。
3. 索引在相同 member_id 內已按 created_at 排好，可直接取前 10 筆。

**解答：**`(member_id, created_at DESC)` 同時服務篩選與排序，消除 `Sort`。
:::

:::example[📝 例題 2：找出高 loops 的巢狀迴圈]
**題目：**`orders` JOIN `members` 時，執行計畫顯示對 `members` 做 5 萬次 `Seq Scan`。最可能缺少什麼？

**步驟：**

1. 外層每讀一列訂單，就重新掃一次 `members` 表。
2. 通常是 JOIN 鍵（此處 `members.id` 或 `orders.member_id`）沒有可用索引。
3. 主鍵會自動有索引，但若 JOIN 到非主鍵欄位就可能漏建。

**解答：**檢查並補上 JOIN 鍵的索引；此例確認 `members.id` 為主鍵、`orders.member_id` 有索引。
:::

:::try[🧪 試試看]
故意對 `orders` 下 `SELECT * FROM orders WHERE status = 'paid' ORDER BY total DESC`，記錄計畫中的 `SCAN` 與 `Sort`，再嘗試加索引消除其中之一。
:::

:::key[🔑 名詞卡]
**Sort／Temp B-Tree**：資料庫為 `ORDER BY` 建立的暫時排序。**Nested Loop**：外層每列逐一到內層找匹配列的合併方式。**覆蓋索引**：包含查詢全部所需欄位，可避免回表。
:::

:::quiz[🧠 小測 3-2]
**1. `USE TEMP B-TREE FOR ORDER BY` 代表？**
- [ ] 索引已生效
- [x] 資料庫必須額外排序
- [ ] 已建立暫存表
- [ ] 交易已回滾

> 解析：表示排序無法由現有索引順序直接滿足。

**2. 查詢 `WHERE a = 1 ORDER BY b` 最適合的複合索引是？**
- [ ] (b, a)
- [x] (a, b)
- [ ] 只有 a
- [ ] 只有 b

> 解析：先以 a 過濾，再在同一個 a 羣組內依 b 排序。

**3. `SELECT *` 對索引使用的常見影響是？**
- [ ] 一定更快
- [x] 需回表抓所有欄位，不利覆蓋索引
- [ ] 自動建立索引
- [ ] 省略 WHERE

> 解析：取回全部欄位通常需回表，無法只靠索引完成。
:::

## 3-3 改寫查詢：讓索引真正被用上

就算有索引，以下寫法仍可能讓它失效：

1. **對欄位套函式**：`WHERE YEAR(created_at) = 2026` → 改為 `created_at >= '2026-01-01' AND created_at < '2027-01-01'`。
2. **對欄位做運算**：`WHERE price * 0.9 > 100` → 改為 `WHERE price > 100 / 0.9`。
3. **前置萬用字元**：`LIKE '%SQL'` → 若業務允許，改用全文搜尋索引或 `LIKE 'SQL%'`。
4. **隱含型別轉換**：把數字欄位與字串比較，可能使索引失效；保持型別一致。
5. **OR 跨不同欄**：`WHERE a = 1 OR b = 2` 可能無法用單一索引；可拆為 `UNION` 或分別建索引讓規劃器合併。

```sql
-- 改寫前：對欄位套函式，索引失效
SELECT * FROM orders WHERE substr(created_at, 1, 7) = '2026-01';

-- 改寫後：範圍條件，可用 (created_at) 索引
SELECT * FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01';
```

:::example[📝 例題 1：改寫日期函式]
**題目：**把 `WHERE strftime('%Y', created_at) = '2026'` 改寫成可用索引的範圍條件。

**步驟：**

1. `strftime` 包住欄位會讓索引鍵無法直接比對。
2. 2026 年為 `2026-01-01`（含）到 `2027-01-01`（不含）。
3. 改用 `created_at >= '2026-01-01' AND created_at < '2027-01-01'`。

**解答：**如左列範圍條件，既語意相同又能使用 `created_at` 索引。
:::

:::example[📝 例題 2：改寫算術條件]
**題目：**`WHERE price + 20 > 300` 如何等價改寫，讓 `price` 索引可用？

**步驟：**

1. 把常數移到右側：`price > 300 - 20`。
2. 化成 `price > 280`，左側只剩下裸欄位。
3. 注意若涉及 NULL 或負數除法，語意需仔細驗證。

**解答：**`WHERE price > 280`。
:::

:::try[🧪 試試看]
任選三道你寫過的 `WHERE` 條件，檢查是否對欄位套了函式或運算，改寫後用 `EXPLAIN QUERY PLAN` 驗證是否改用索引。
:::

:::key[🔑 名詞卡]
**SARGable（可搜尋條件）**：能直接利用索引的條件形式，左側保持裸欄位。**隱含轉換**：資料庫為比較不同型別而自動轉型，可能使索引失效。
:::

:::quiz[🧠 小測 3-3]
**1. 哪個條件最可能使用 `created_at` 索引？**
- [ ] WHERE YEAR(created_at) = 2026
- [x] WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'
- [ ] WHERE LOWER(created_at) LIKE '2026%'
- [ ] WHERE created_at || '' = '2026'

> 解析：只對裸欄位做範圍比較的條件可利用 B-Tree 索引。

**2. `WHERE price * 2 > 100` 的等價可索引寫法是？**
- [x] WHERE price > 50
- [ ] WHERE 2 * price > 100
- [ ] WHERE price * 2 >= 101
- [ ] 無法改寫

> 解析：化簡為 `price > 50`，左側只剩欄位本身。

**3. 為什麼 `WHERE a = 1 OR b = 2` 有時較難優化？**
- [ ] OR 是非法語法
- [x] 可能無法用單一複合索引一次滿足兩個不同欄位
- [ ] 一定要排序
- [ ] 會違反外鍵

> 解析：不同欄位的 OR 需靠多個索引合併或改寫為 UNION。
:::

:::challenge[🔥 挑戰題]
給定 `orders(id, member_id, status, created_at, total)` 與索引 `idx_member_created(member_id, created_at)`，分析下列查詢為何慢，並逐一改寫與補索引：① `WHERE substr(created_at,1,7)='2026-03'`；② `WHERE total/quantity > 100 ORDER BY id`；③ `SELECT * FROM orders WHERE member_id=7 ORDER BY total DESC`。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | SQLite 計畫檢查 | 內建 | 日常開發 |
| `EXPLAIN (ANALYZE, BUFFERS)` | PostgreSQL 實測 | 內建 | 深度調校 |
| `EXPLAIN ANALYZE` | MySQL 8.0.18+ 實測 | 內建 | MySQL 調校 |
| pg_stat_statements | 找慢查詢排行榜 | 免費擴充 | 持續監控 |
:::

:::exam[🏆 大測：第 3 章]
**1. SQLite 中查看查詢計畫的語句是？**
- [x] EXPLAIN QUERY PLAN
- [ ] SHOW PLAN
- [ ] DESCRIBE QUERY
- [ ] DEBUG

> 解析：`EXPLAIN QUERY PLAN` 顯示 SCAN／SEARCH 等操作步驟。

**2. PostgreSQL 哪個欄位顯示節點被執行的次數？**
- [ ] rows
- [x] loops
- [ ] width
- [ ] cost

> 解析：`loops` 是執行次數，總耗時需乘上它。

**3. `Seq Scan` 在 PostgreSQL 代表？**
- [ ] 索引掃描
- [x] 全表順序掃描
- [ ] 排序
- [ ] 合併

> 解析：`Seq Scan` 即順序讀取整張表。

**4. `Index Only Scan` 必須滿足？**
- [ ] 表小於 100 列
- [x] 索引含查詢所需全部欄位
- [ ] 沒有 WHERE
- [ ] 關閉外鍵

> 解析：所有欄位皆在索引中才不需回表。

**5. 索引 `(a, b)` 對 `WHERE b = 5` 的效果通常為？**
- [ ] 完全命中
- [x] 無法有效使用最左前綴
- [ ] 一定比 `(b)` 快
- [ ] 自動建立 b 索引

> 解析：缺少最左欄 a，無法直接定位 b。

**6. `WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01'` 是？**
- [x] SARGable 條件
- [ ] 對欄位套函式
- [ ] OR 條件
- [ ] 全表掃描

> 解析：左側為裸欄位、範圍明確，可善用索引。

**7. `ORDER BY created_at DESC` 要避免 Sort，索引應？**
- [x] 包含 created_at 且順序相符
- [ ] 包含 id
- [ ] 關閉排序
- [ ] 使用 TEXT

> 解析：索引依 created_at DESC 排列即可依序取出。

**8. 估計 20 列實際 20 萬列，最不該先做的是？**
- [ ] ANALYZE
- [ ] 檢查條件函式
- [x] 盲目重建整庫
- [ ] 查看執行計畫

> 解析：應先診斷統計與條件，而非無目的地重建資料庫。

**9. 高 loops 的 Nested Loop 通常暗示？**
- [ ] 索引設計良好
- [x] 內層查找缺少合適索引或資料量估計錯誤
- [ ] 查詢已經最快
- [ ] 要增加 LIMIT

> 解析：內層被反覆掃描時，優先檢查 JOIN 鍵索引。

**10. 調校 SQL 的正確流程是？**
- [ ] 先加索引再量測
- [x] 量測 → 讀計畫 → 改寫／補索引 → 再量測
- [ ] 先刪統計
- [ ] 直接換硬體

> 解析：以量測為依據的迭代，才能確認每個改動真的有效。
:::
