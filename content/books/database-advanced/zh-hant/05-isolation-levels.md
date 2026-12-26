---
title: '隔離層級與 MVCC'
order: 5
level: 3
minutes: 24
summary: '認識髒讀、不可重複讀與幻讀，比較四種 SQL 隔離層級，並理解 MVCC 如何讓讀寫不互相阻塞。'
---

:::note[📌 本章重點]
交易如果不隔離，並行使用者會看到彼此混亂的中途狀態；隔離太強又會拖慢吞吐。SQL 標準用四個層級描繪這條光譜。
:::

## 5-1 並行造成的三種異常

| 異常 | 白話描述 | 範例 |
| --- | --- | --- |
| 髒讀（Dirty Read） | 讀到別人尚未 COMMIT 的資料 | A 扣款未送出，B 就讀到扣款後餘額，A 卻 ROLLBACK |
| 不可重複讀（Non-repeatable Read） | 同一交易內兩次讀同一列，值不同 | A 讀餘額 100，B 改為 50 並 COMMIT，A 再讀得 50 |
| 幻讀（Phantom Read） | 同一交易內兩次查同一條件，列數不同 | A 查 `status='paid'` 得 3 筆，B 新增一筆並 COMMIT，A 再查得 4 筆 |

三者由輕到重：不可重複讀鎖定「既有列」，幻讀則涉及「符合條件的新增列」。隔離層級越高，擋住的異常越多，但並行度通常越低。

:::example[📝 例題 1：辨識髒讀]
**題目：**交易 A 執行 `UPDATE accounts SET balance = 50 WHERE id = 1` 但尚未 COMMIT；交易 B 讀到 50，隨後 A 執行 ROLLBACK。B 遇到了什麼？

**步驟：**

1. B 讀到的是從未正式存在的資料（50）。
2. A 回滾後，實際餘額仍為原值（如 100）。
3. 這正是髒讀，只有 `READ UNCOMMITTED` 容許。

**解答：**髒讀；將隔離層級提高到 `READ COMMITTED` 即可避免。
:::

:::example[📝 例題 2：不可重複讀 vs 幻讀]
**題目：**交易 A 先 `SELECT * FROM orders WHERE member_id = 1`（3 筆），之後 B 新增一筆 member_id=1 的訂單並 COMMIT，A 再查得 4 筆。是哪種異常？

**步驟：**

1. A 的兩次查詢條件相同，但結果「列數」增加了。
2. 新出現的列像幻影一樣，屬於幻讀而非單一既有欄位被改。
3. 若 B 只是把既有某筆訂單的 total 改掉，纔是不可重複讀。

**解答：**幻讀（Phantom Read）；`SERIALIZABLE` 或間隙鎖可防範。
:::

:::try[🧪 試試看]
用兩個 psql 連線（或兩個 SQLite 連線）嘗試重現『不可重複讀』，並觀察提高隔離層級後是否消失。
:::

:::key[🔑 名詞卡]
**髒讀**：讀到未送出的資料。**不可重複讀**：同交易內重讀同一列得到不同值。**幻讀**：同交易內同條件查詢出現新的符合列。
:::

:::quiz[🧠 小測 5-1]
**1. 哪一種異常是因為讀到『尚未 COMMIT』的資料？**
- [x] 髒讀
- [ ] 不可重複讀
- [ ] 幻讀
- [ ] 遺失更新

> 解析：髒讀定義即讀取未提交資料。

**2. 同交易內兩次讀同一列得到不同值，稱為？**
- [ ] 髒讀
- [x] 不可重複讀
- [ ] 幻讀
- [ ] 死鎖

> 解析：既有列的值被其他交易修改並提交，屬不可重複讀。

**3. 同交易內同條件查詢，第二次多出符合的新列，稱為？**
- [ ] 髒讀
- [ ] 不可重複讀
- [x] 幻讀
- [ ] 更新異常

> 解析：新插入的列如同幻影，屬幻讀。
:::

## 5-2 四種隔離層級與取捨

SQL 標準定義四個隔離層級：

| 隔離層級 | 髒讀 | 不可重複讀 | 幻讀 | 常見預設 |
| --- | --- | --- | --- | --- |
| `READ UNCOMMITTED` | 可能 | 可能 | 可能 | 很少使用 |
| `READ COMMITTED` | 不可能 | 可能 | 可能 | PostgreSQL、Oracle |
| `REPEATABLE READ` | 不可能 | 不可能 | 可能（PG 已大幅避免） | MySQL InnoDB |
| `SERIALIZABLE` | 不可能 | 不可能 | 不可能 | 最高一致性 |

```sql
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN;
-- 交易內容
COMMIT;
```

:::tip[💡 小技巧]
PostgreSQL 的 `REPEATABLE READ` 以 MVCC 快照實作，實際上也不會發生大多數幻讀；MySQL InnoDB 的 `REPEATABLE READ` 搭配 next-key lock 也擋住不少幻讀。隔離等級的實際行為請以所用資料庫文件為準，金融轉帳這類關鍵路徑仍建議明確選 `SERIALIZABLE` 或搭配行鎖。
:::

:::example[📝 例題 1：為金融交易選層級]
**題目：**一個轉帳系統讀取餘額後依結果扣款，不希望並行交易幹擾判斷，該選哪個隔離層級？

**步驟：**

1. `READ COMMITTED` 下，兩筆交易可能同時讀到 100 並各自扣 80，造成餘額 -60。
2. 使用 `SERIALIZABLE` 或 `REPEATABLE READ` 搭配 `FOR UPDATE` 鎖定列。
3. 若強調最簡單的正確性，首選 `SERIALIZABLE` 並做好重試。

**解答：**`SERIALIZABLE`（或 `REPEATABLE READ` + `FOR UPDATE`），配合失敗重試。
:::

:::example[📝 例題 2：報表查詢的層級取捨]
**題目：**一份月底對帳報表要讀多張表，要求整份報表看到同一時間點的一致快照，但不想阻塞其他寫入，適合？

**步驟：**

1. `READ COMMITTED` 每條語句可能看到不同時間點，報表可能前後不一致。
2. `REPEATABLE READ` 在交易首次讀取時建立一致快照。
3. MVCC 讓讀取不阻塞寫入，不需全庫加鎖。

**解答：**`REPEATABLE READ`（PostgreSQL／MySQL 皆以快照實作一致讀）。
:::

:::try[🧪 試試看]
在 PostgreSQL 以兩個連線分別執行 `SET TRANSACTION ISOLATION LEVEL`，對照 `READ COMMITTED` 與 `REPEATABLE READ` 下同一交易內兩次 SELECT 的結果。
:::

:::key[🔑 名詞卡]
**隔離層級**：定義交易間可見性與容許異常程度的等級。**SERIALIZABLE**：效果等同交易依序執行的最高隔離。**一致快照**：交易看到某個時間點的資料版本。
:::

:::quiz[🧠 小測 5-2]
**1. PostgreSQL 預設的隔離層級是？**
- [ ] READ UNCOMMITTED
- [x] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：PostgreSQL 預設為 `READ COMMITTED`。

**2. 能避免所有三種異常（髒讀、不可重複讀、幻讀）的層級是？**
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [x] SERIALIZABLE
- [ ] AUTOCOMMIT

> 解析：`SERIALIZABLE` 是 SQL 標準最高的隔離層級。

**3. 哪個層級允許髒讀？**
- [x] READ UNCOMMITTED
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：只有 `READ UNCOMMITTED` 容許讀取未提交資料。
:::

## 5-3 MVCC：讀取不阻塞寫入的機制

**MVCC（Multi-Version Concurrency Control，多版本並行控制）**的核心想法是：不直接覆蓋舊資料，而是保留多個版本，每筆交易依自己的快照決定看哪個版本。

```text
accounts(id=1) 的歷史版本：
  v1 balance=100  (txn 10 提交)
  v2 balance=80   (txn 12 提交)
                    ↑ 交易 A 的快照停在 v1，仍讀到 100
                    ↑ 交易 B 的快照在 txn 12 之後，讀到 80
```

好處是**讀者不擋寫者、寫者不擋讀者**，大幅提高並行吞吐量。代價是舊版本要保留一段時間，因此 PostgreSQL 需要 `VACUUM` 回收無人再看的舊版本；若長期不提交的交易一直持有舊快照，VACUUM 就無法清理，可能造成表膨脹。

SQLite 以 WAL（Write-Ahead Log）搭配版本頁面達成類似效果；MySQL InnoDB 以 undo log 保存舊版本。

:::example[📝 例題 1：理解快照可見性]
**題目：**交易 A 在 t1 建立快照讀到 `balance=100`；交易 B 在 t2 改為 80 並提交；A 在 t3 再讀同一列（REPEATABLE READ），會看到多少？

**步驟：**

1. MVCC 以交易快照判斷可見版本。
2. B 的提交晚於 A 的快照。
3. A 兩次都讀到 v1 的 100，不會看到 B 的新版本。

**解答：**100；這正是可重複讀的快照語意。
:::

:::example[📝 例題 2：長交易為什麼會害表膨脹]
**題目：**一個分析交易開啟後三小時不 COMMIT，期間系統每分鐘更新一千次，為什麼 VACUUM 無法回收舊版本？

**步驟：**

1. 該交易快照仍可能隨時讀取三小時前的版本。
2. 資料庫必須保留所有仍被任何快照可見的舊版本。
3. 舊版本堆積，磁碟用量與掃描成本上升。

**解答：**長交易阻礙舊版本回收；應縮短交易、分批處理並及時提交或回滾。
:::

:::try[🧪 試試看]
在 PostgreSQL 建立一張小表，開啟一個交易不提交，另一個交易更新 1 萬次，觀察 `pg_stat_user_tables` 中 dead tuples 的變化，再提交第一筆交易並執行 `VACUUM`。
:::

:::key[🔑 名詞卡]
**MVCC**：保留資料多個版本以讓讀寫並行互不阻塞的技術。**快照**：交易可見資料版本的時間點。**VACUUM**：PostgreSQL 回收不再可見舊版本的維護程序。
:::

:::quiz[🧠 小測 5-3]
**1. MVCC 最主要的效益是？**
- [x] 讀取不阻塞寫入，寫入不阻塞讀取
- [ ] 完全不需要索引
- [ ] 自動壓縮備份
- [ ] 取消外鍵

> 解析：依靠多版本可見性，讀寫可同時進行。

**2. PostgreSQL 長期不提交的事務會導致？**
- [x] VACUUM 無法回收舊版本，造成表膨脹
- [ ] 自動加速查詢
- [ ] 主鍵重複
- [ ] 索引消失

> 解析：舊快照仍可能需要舊版本，回收被迫延後。

**3. MySQL InnoDB 主要依靠什麼保存舊版本以實作 MVCC？**
- [x] undo log
- [ ] HTML 快取
- [ ] DNS 紀錄
- [ ] 嗎Z

> 解析：InnoDB 以 undo log 記錄舊值供一致性讀取。
:::

:::challenge[🔥 挑戰題]
設計一個具有高並行讀取的『庫存Query服務』：說明你會選用的隔離層級、MVCC 帶來的好處、如何避免長交易，以及扣庫存時如何用行鎖或 SERIALIZABLE 防止超賣。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| `SET TRANSACTION ISOLATION LEVEL` | 設定交易隔離 | 內建 | 依業務正確性選擇 |
| `pg_stat_activity` | 查看長時間未完成交易 | 內建 | 找出快照阻塞源 |
| `VACUUM VERBOSE` | 觀察舊版本回收 | 內建 | PostgreSQL 維護 |
| `PRAGMA journal_mode=WAL` | SQLite 讀寫並行 | 內建 | SQLite 並行場景 |
:::

:::exam[🏆 大測：第 5 章]
**1. SQL 標準中最低的隔離層級是？**
- [x] READ UNCOMMITTED
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：`READ UNCOMMITTED` 容許髒讀，隔離最弱。

**2. 『同交易內重讀同一列值不同』在 READ COMMITTED 下？**
- [ ] 不可能發生
- [x] 可能發生
- [ ] 一定發生
- [ ] 會報錯

> 解析：`READ COMMITTED` 每條語句都看最新已提交資料，故可能發生不可重複讀。

**3. MySQL InnoDB 預設隔離層級是？**
- [ ] READ UNCOMMITTED
- [ ] READ COMMITTED
- [x] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：InnoDB 預設 `REPEATABLE READ`，並搭配 next-key lock 抑制幻讀。

**4. MVCC 中交易看到的資料版本範囲稱為？**
- [x] 快照
- [ ] 分區
- [ ] bloom filter
- [ ] 觸發器

> 解析：交易依快照決定哪些版本可見。

**5. PostgreSQL 回收無人可見舊版本的程序是？**
- [x] VACUUM
- [ ] FLUSH
- [ ] COMPACT TABLE
- [ ] RESET

> 解析：`VACUUM` 清理 dead tuples 並更新可見性地圖。

**6. 下列哪種做法會讓 MVCC 舊版本難以回收？**
- [ ] 短交易及時提交
- [x] 長時間不提交的分析交易
- [ ] 定期 VACUUM
- [ ] 監控交易持續時間

> 解析：老舊快照會讓資料庫保留大量舊版本。

**7. 避免『兩個交易同時扣最後一件庫存』可採用？**
- [ ] 提高字體大小
- [x] SERIALIZABLE 或 SELECT ... FOR UPDATE
- [ ] 移除主鍵
- [ ] 使用 LIKE

> 解析：需要序列化或行鎖才能避免遺失更新與超賣。

**8. 隔離層級越高，通常意味著？**
- [ ] 並行度越高、異常越多
- [x] 容許異常越少、.concurrent 水泵越低
- [ ] 不需要索引
- [ ] 自動備份

> 解析：高隔離減少異常但可能增加鎖等待或重試。

**9. SERIALIZABLE 下若發生序列化失敗，應用程式應？**
- [ ] 忽略錯誤繼續
- [x] 重試該筆交易
- [ ] 永久關閉資料庫
- [ ] 刪除索引

> 解析：PostgreSQL 等資料庫會中止其中一筆交易並要求重試。

**10. 髒讀與不可重複讀的差別在於？**
- [x] 前者讀未提交資料，後者讀已提交但同交易內先後不同
- [ ] 兩者完全相同
- [ ] 前者只發生在 DELETE
- [ ] 後者只發生在 INSERT

> 解析：關鍵差別是所讀資料是否已 COMMIT。
:::
