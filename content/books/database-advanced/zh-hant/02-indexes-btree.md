---
title: '索引原理：B-Tree 與複合索引'
order: 2
level: 3
minutes: 24
summary: '從全表掃描的成本出發，理解 B-Tree 索引的結構、最左前綴原則與覆蓋索引。'
---

:::note[📌 本章重點]
索引是拿空間與寫入成本，換取查詢速度。懂得它的結構，才會知道為什麼有些索引沒被用上。
:::

## 2-1 沒有索引時：全表掃描的成本

如果 `orders` 有 500 萬列，要找 `member_id = 42`，沒有索引時資料庫必須逐列讀出每一筆、比對條件，最壞情況要讀完整張表。

假設每頁可放 200 列，500 萬列約 25,000 頁；即使只需 10 筆結果，仍得讀 25,000 頁。這就是**全表掃描（full table scan）**的線性成本 `O(N)`。

```sql
-- 建立索引前：SCAN orders
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE member_id = 42;

CREATE INDEX idx_orders_member ON orders(member_id);

-- 建立索引後：SEARCH orders USING INDEX idx_orders_member (member_id=?)
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE member_id = 42;
```

索引本身也是一份排好序的資料結構，存的是「鍵值 → 資料列位置」。查詢時先查索引找到位置，再回表抓完整資料列。

:::example[📝 例題 1：估算掃描頁數]
**題目：**`orders` 有 100 萬列，每頁約 100 列。沒有索引時執行 `WHERE status = 'cancelled'`（約 1% 符合），大約要讀幾頁？

**步驟：**

1. 沒有索引就無法先知道哪 1% 符合，必須逐頁檢查。
2. 100 萬 ÷ 100 = 10,000 頁。
3. 即使最終只回傳 1 萬列，讀取成本仍是 10,000 頁。

**解答：**約 10,000 頁；這說明瞭高選擇性查詢對索引的依賴。
:::

:::example[📝 例題 2：索引不是免費的]
**題目：**為什麼不把每一個欄位都建索引？

**步驟：**

1. 每個索引都是一份額外儲存的資料，佔用磁碟空間。
2. 每次 INSERT／UPDATE／DELETE 都要同步更新所有相關索引，拖慢寫入。
3. 規劃器也要花時間評估更多索引。

**解答：**索引應針對高頻查詢條件與join鍵精心挑選，而非越多越好。
:::

:::try[🧪 試試看]
對一張自建的 10 萬列測試表，先在沒有索引時執行 `EXPLAIN QUERY PLAN`，再建立索引後重跑，記錄兩次操作名稱與耗時差異。
:::

:::key[🔑 名詞卡]
**全表掃描**：逐頁讀取整張表以尋找符合列，成本隨資料量線性成長。**索引**：另存的排序結構，記錄鍵值到資料列位置的對應。**回表**：由索引找到位置後，再讀取資料表取得完整欄位。
:::

:::quiz[🧠 小測 2-1]
**1. 沒有索引時，依非主鍵欄位查詢通常需要？**
- [x] 全表掃描
- [ ] 直接跳到資料列
- [ ] 查詢快取
- [ ] 重建資料表

> 解析：缺少索引時只能在所有列中逐一比對。

**2. 建立索引的主要代價是？**
- [ ] 查詢一定變慢
- [x] 佔用空間並拖慢寫入
- [ ] 不能使用 WHERE
- [ ] 主鍵消失

> 解析：索引需額外空間，且每次寫入都要維護索引內容。

**3. 索引中通常存放什麼對應關係？**
- [x] 鍵值 → 資料列位置
- [ ] 使用者 → 密碼
- [ ] 欄位 → 字體
- [ ] 檔案 → 圖片

> 解析：索引以鍵值對應到實際資料列的位置（或主鍵）。
:::

## 2-2 B-Tree 索引如何縮短搜尋路徑

關聯式資料庫最常用的索引結構是 **B-Tree（平衡樹）**：根節點分割鍵值範圍，內部節點繼續縮小範圍，葉節點存放實際鍵值與列指標，且所有葉節點位在同一深度。

```text
              [ 100 | 500 ]
             /     |            [10|50]  [200|300]  [600|900]
         |         |          |
       葉節點（相連，支援範圍掃描）
```

查 `id = 350` 時，從根節點判斷落在 100–500，再到該內部節點判斷落在 300–600，約 3～4 次頁讀取就找到，而不是 25,000 次。這這是對數成本 `O(log N)`。

因為葉節點彼此相連且已排序，B-Tree 也擅長 **範圍查詢**（`BETWEEN`、`>`、`ORDER BY`）與 `LIKE 'abc%'`（前綴比對），但對 `LIKE '%abc%'` 無能為力。

:::example[📝 例題 1：哪些條件能用上 B-Tree]
**題目：**`books(title, price)` 各有索引。下列條件哪些能善用索引：`price > 200`、`price * 2 > 400`、`title LIKE 'SQL%'`、title LIKE '%SQL%'`？

**步驟：**

1. `price > 200` 是範圍條件，可用 B-Tree 範圍掃描。
2. `price * 2 > 400` 對欄位做運算，破壞鍵值順序，通常無法用索引。
3. `LIKE 'SQL%'` 是前綴比對可用索引；`LIKE '%SQL%'` 前綴未知，無法用索引。

**解答：**可用：`price > 200`、`title LIKE 'SQL%'`；不可用後兩者。
:::

:::example[📝 例題 2：為何 ORDER BY 有時不需排序]
**題目：**`CREATE INDEX idx_orders_created ON orders(created_at);`，執行 `SELECT * FROM orders ORDER BY created_at LIMIT 20;` 為什麼特別快？

**步驟：**

1. 索引的葉節點本身已按 `created_at` 排序。
2. 資料庫可直接沿索引順序取前 20 筆，不必先排序整張表。
3. 只需讀 20 筆回表即可回傳。

**解答：**索引順序等同排序需求，省去 `Sort` 並能配合 `LIMIT` 提前結束。
:::

:::try[🧪 試試看]
建立 `idx_books_price`，分別對 `WHERE price = 200`、`WHERE price + 10 = 210`、`WHERE price BETWEEN 100 AND 200` 執行 `EXPLAIN QUERY PLAN`，記錄哪些用上索引。
:::

:::key[🔑 名詞卡]
**B-Tree**：平衡多路搜尋樹，關聯式資料庫索引的主流結構。**葉節點**：存放鍵值與列指標的底層節點，彼此相連以支援範圍掃描。**前綴比對**：`LIKE 'abc%'` 這類開頭確定的字串比對。
:::

:::quiz[🧠 小測 2-2]
**1. B-Tree 索引搜尋單一鍵值的複雜度約為？**
- [ ] O(N)
- [x] O(log N)
- [ ] O(N²)
- [ ] O(1) 永遠

> 解析：平衡樹每層排除一大片範圍，頁數約隨 log N 成長。

**2. 下列哪個 LIKE 條件通常無法使用 B-Tree 索引？**
- [ ] LIKE 'SQL%'
- [x] LIKE '%SQL%'
- [ ] LIKE 'S%'
- [ ] LIKE 'SQL_'

> 解析：前綴為萬用字元時，索引無法定位起點。

**3. 為什麼索引可以加速 `ORDER BY created_at LIMIT 20`？**
- [x] 索引已排序，可依序取前 20 筆
- [ ] 索引會自動壓縮
- [ ] LIMIT 會關閉其他條件
- [ ] 索引可取代 WHERE

> 解析：沿著已排序的索引掃描，無須先對全部結果排序。
:::

## 2-3 複合索引、最左前綴與覆蓋索引

把多個欄位放進同一個索引，例如 `CREATE INDEX idx_orders_member_status ON orders(member_id, status);`，順序**非常重要**。

**最左前綴原則**：索引 `(A, B, C)` 可用於 `A`、`A AND B`、`A AND B AND C`，但單獨查 `B` 或 `C` 通常用不上這個索引。理由是 B-Tree 先依 A 排序，A 相同才依 B 排序。

| 查詢條件 | 能否用 `(member_id, status)` |
| --- | --- |
| `WHERE member_id = 42` | 可以（用最左欄） |
| `WHERE member_id = 42 AND status = 'paid'` | 可以（兩欄皆用） |
| `WHERE status = 'paid'` | 通常不行（缺最左欄） |
| `WHERE member_id = 42 ORDER BY status` | 可以（同時支援排序） |

**覆蓋索引（covering index）**：若查詢需要的欄位全都在索引裡（例如 `SELECT status FROM orders WHERE member_id = 42` 搭配索引 `(member_id, status)`），就不必回表，稱為 index-only scan，速度更快。

:::example[📝 例題 1：決定複合索引欄位順序]
**題目：**常跑的查詢是 `WHERE member_id = ? AND status = ?`，較少單獨查 `status`。索引該建 `(status, member_id)` 還是 `(member_id, status)`？

**步驟：**

1. 最左前綴應放經常用於等式篩選且選擇性較高的欄位。
2. `member_id` 選擇性高，且兩欄合查時放左邊可同時服務『只查 member_id』的場景。
3. `(member_id, status)` 的用途比反過來更廣。

**解答：**選 `(member_id, status)`；若另有大量單獨查 `status` 的需求，再考慮另建索引。
:::

:::example[📝 例題 2：設計覆蓋索引]
**題目：**`SELECT COUNT(*) FROM orders WHERE member_id = ? AND status = 'paid'` 每秒執行數千次，如何避免回表？

**步驟：**

1. 建立 `(member_id, status)` 複合索引。
2. 查詢所需的兩個欄位都在索引中，計數可直接掃描索引葉節點。
3. PostgreSQL／MySQL 可確認計畫顯示 `Index Only Scan`／`Using index`。

**解答：**`(member_id, status)` 即為此查詢的覆蓋索引，無須存取資料表。
:::

:::try[🧪 試試看]
對 `orders` 建立 `(member_id, status)`，用 `EXPLAIN QUERY PLAN` 測試四種條件組合，驗證最左前綴原則。
:::

:::key[🔑 名詞卡]
**複合索引**：包含多個欄位的索引。**最左前綴原則**：複合索引只能從最左欄開始依序使用。**覆蓋索引**：包含查詢所需全部欄位的索引，可免回表。
:::

:::quiz[🧠 小測 2-3]
**1. 索引 `(a, b, c)` 可直接支援下列哪個單獨條件？**
- [ ] WHERE b = 1
- [ ] WHERE c = 1
- [x] WHERE a = 1
- [ ] 以上皆可

> 解析：最左前綴原則要求從 a 開始使用。

**2. 複合索引 `(member_id, status)` 對 `WHERE status='paid' ORDER BY member_id` 的幫助？**
- [ ] 完全等同於有 (status, member_id)
- [x] 通常無法有效使用最左前綴
- [ ] 一定最快
- [ ] 會自動重建

> 解析：缺少最左欄 member_id，該索引無法直接定位 status。

**3. 覆蓋索引的主要好處是？**
- [x] 免回表，直接由索引取得所需欄位
- [ ] 取代外鍵
- [ ] 自動壓縮備份
- [ ] 讓寫入更快

> 解析：所需欄位全在索引內，可省去依指標讀取資料表的成本。
:::

:::challenge[🔥 挑戰題]
為 `orders(member_id, status, created_at, total)` 設計索引：系統常執行『查某會員某狀態近一個月訂單總額』與『查某狀態的全部訂單』。寫出索引建議並以最左前綴與覆蓋索引解釋。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | 驗證索引是否被使用 | 內建 | SQLite 開發 |
| `EXPLAIN (ANALYZE, BUFFERS)` | 實測計畫與 I/O | 內建 | PostgreSQL 調校 |
| `pg_stat_user_indexes` | 找出從未被使用的索引 | 內建／免費 | 清理多餘索引 |
| pg_stat_statements | 找最耗時 SQL | 免費擴充 | 線上效能治理 |
:::

:::exam[🏆 大測：第 2 章]
**1. 全表掃描的成本隨資料量如何成長？**
- [ ] O(1)
- [ ] O(log N)
- [x] O(N)
- [ ] O(N log N) 但與資料無關

> 解析：逐列檢查意味著成本與列數成正比。

**2. B-Tree 索引不擅長哪種查詢？**
- [ ] 主鍵等式
- [ ] 範圍比較
- [ ] 前綴 LIKE 'abc%'
- [x] 中綴 LIKE '%abc%'

> 解析：前綴未知無法定位樹中起點。

**3. 建立過多索引會直接影響？**
- [ ] SELECT 一定變慢
- [x] INSERT／UPDATE 變慢與磁碟佔用增加
- [ ] 主鍵失效
- [ ] 外鍵消失

> 解析：每次寫入都須同步維護所有索引。

**4. 最左前綴原則說明複合索引 `(A, B)` 可用於？**
- [x] 只用 A
- [ ] 只用 B
- [ ] A 與 B 隨意
- [ ] 只能用 B

> 解析：必須從最左欄 A 開始使用。

**5. 索引 `(member_id, status)` 與 `(status, member_id)` 在查詢上？**
- [ ] 完全等價
- [x] 順序影響可用場景與排序
- [ ] 後者一定較快
- [ ] 前者不能排序

> 解析：欄位順序決定可服務的篩選與排序模式。

**6. Index Only Scan 成立的前提是？**
- [x] 查詢欄位都在索引中
- [ ] 表沒有主鍵
- [ ] 使用 LIKE
- [ ] 關閉外鍵

> 解析：只有索引已包含全部所需欄位，纔不必回表。

**7. 若 `WHERE DATE(created_at) = '2026-01-01'` 用不到 `created_at` 索引，改寫為？**
- [ ] WHERE created_at = '2026-01-01'
- [x] WHERE created_at >= '2026-01-01' AND created_at < '2026-01-02'
- [ ] WHERE LOWER(created_at) = ...
- [ ] 移除 WHERE

> 解析：範圍 條件不對欄位套函式，即可用 B-Tree 索引做範圍掃描。

**8. 對 `ORDER BY a, b` 有幫助的索引是？**
- [ ] (b, a)
- [x] (a, b)
- [ ] 只有 b
- [ ] 沒有索引

> 解析：索引順序與排序欄位順序一致時，可直接依序讀取。

**9. 哪個命令可在 PostgreSQL 查看實際執行計畫與耗時？**
- [x] EXPLAIN ANALYZE
- [ ] SHOW INDEX
- [ ] DESC TABLE
- [ ] CHECK PLAN

> 解析：`EXPLAIN ANALYZE` 實際執行並回報真實列數與時間。

**10. 『索引選擇性高』的意思是？**
- [ ] 每個值對應很多列
- [x] 每個值對應很少列
- [ ] 索引檔案很小
- [ ] 索引不能在 JOIN 使用

> 解析：高選擇性代表能精準縮小符合列範圍。
:::
