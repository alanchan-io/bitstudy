---
title: '交易與 ACID：確保資料不出半成品'
order: 3
level: 3
minutes: 24
summary: '用 BEGIN／COMMIT／ROLLBACK 與儲存點把多步操作包成不可分割的單位，並逐項理解 ACID。'
---

:::note[📌 本章重點]
轉帳扣了款卻沒入帳，是資料庫最不能接受的錯誤。交易（transaction）就是讓一組操作「要麼全成功、要麼全不作數」的機制。
:::

## 3-1 BEGIN、COMMIT、ROLLBACK 與儲存點

交易的三個基本指令：

- `BEGIN`（或 `START TRANSACTION`）：開始一筆交易。
- `COMMIT`：確認送出，所有變更永久生效。
- `ROLLBACK`：放棄交易內的所有變更，回到開始前的狀態。
- `SAVEPOINT 名稱`／`ROLLBACK TO 名稱`：在交易內設中途檢查點，局部回退而不必放棄整筆交易。

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
-- 檢查餘額無誤後才送出
COMMIT;
```

若第二條 `UPDATE` 失敗，執行 `ROLLBACK;`，第一條扣款也會一併撤銷，不會留下半成品。

:::warning[⚠️ 常見錯誤]
不同資料庫的預設行為不同：PostgreSQL 每條語句預設都在隱含交易中，SQLite 的 DDL（CREATE TABLE 等）在某些模式會隱含提交。撰寫可攜程式時，請明確管理交易邊界。
:::

:::example[📝 例題 1：用交易包住轉帳]
**題目：**從帳號 1 轉 100 元到帳號 2，寫出完整交易；若發現帳號 2 不存在，要如何取消？

**步驟：**

1. `BEGIN;` 開啟交易。
2. 第一條 `UPDATE accounts SET balance = balance - 100 WHERE id = 1;`。
3. 第二條 `UPDATE ... + 100 WHERE id = 2;` 若影響列數為 0，執行 `ROLLBACK;`；皆成功才 `COMMIT;`。

**解答：**以 `BEGIN → 兩條 UPDATE → 檢查 → COMMIT／ROLLBACK` 包住，失敗時扣款會被撤銷。
:::

:::example[📝 例題 2：使用 SAVEPOINT 局部回退]
**題目：**一筆訂單流程先扣庫存、再送點數，點數服務可能失敗但希望保留扣庫存，如何設計？

**步驟：**

1. `BEGIN;` 後先執行扣庫存。
2. `SAVEPOINT before_points;` 設檢查點。
3. 點數失敗時 `ROLLBACK TO before_points;` 只撤銷點數步驟，接著 `COMMIT;` 保留庫存變更（實務上通常會補償或改為整筆回退）。

**解答：**`SAVEPOINT` 提供交易內的局部回退點；但涉及跨系統一致性時仍須審慎設計補償。
:::

:::try[🧪 試試看]
在 SQLite 中建立兩筆帳戶資料，先故意只執行扣款不 COMMIT，另開連線觀察是否看不到未送出的變更，再執行 ROLLBACK 驗證還原。
:::

:::key[🔑 名詞卡]
**交易（transaction）**：一組視為單一單元的資料庫操作。**COMMIT**：永久確認交易內變更。**ROLLBACK**：撤銷未送出的交易。**SAVEPOINT**：交易內的命名回退點。
:::

:::quiz[🧠 小測 3-1]
**1. `ROLLBACK` 的效果是？**
- [ ] 送出所有變更
- [x] 撤銷本次交易尚未送出的變更
- [ ] 只撤銷最後一條 SQL
- [ ] 刪除整張表

> 解析：`ROLLBACK` 放棄整筆交易（或回退到指定 SAVEPOINT）。

**2. 哪個指令代表交易內變更已永久生效？**
- [ ] BEGIN
- [ ] SAVEPOINT
- [x] COMMIT
- [ ] PRAGMA

> 解析：`COMMIT` 將交易結果正式寫入並對其他連線可見。

**3. `SAVEPOINT` 的用途是？**
- [ ] 建立新資料表
- [x] 在交易內設局部回退點
- [ ] 自動備份資料庫
- [ ] 加快 SELECT

> 解析：`ROLLBACK TO savepoint` 只撤銷該檢查點之後的操作。
:::

## 3-2 ACID 四性質逐項拆解

**ACID** 是交易可靠性的四項保證：

| 字母 | 名稱 | 白話意義 |
| --- | --- | --- |
| A | Atomicity 原子性 | 交易內所有操作要嘛全成功、要嘛全撤銷 |
| C | Consistency 一致性 | 交易前後都滿足資料表的限制（主鍵、外鍵、CHECK） |
| I | Isolation 隔離性 | 並行交易彼此不互相看到未送出的中途狀態 |
| D | Durability 持久性 | 一旦 COMMIT 成功，即使斷電也不該遺失 |

以轉帳為例：原子性保證扣款與入帳成對；一致性保證餘額不為負（若設 `CHECK (balance >= 0)`）；隔離性保證另一筆查詢不會看到「已扣未入」的瞬間；持久性保證 COMMIT 後重啟仍在。

:::warning[⚠️ 常見錯誤]
COMMIT 回傳成功不代表「永遠不會遺失」：若作業系統或磁碟韌體快取未落盤（fsync 被關閉），斷電仍可能丟資料。正式環境須確認持久化設定（如 PostgreSQL 的 `synchronous_commit`、SQLite 的 `PRAGMA synchronous`）。
:::

:::example[📝 例題 1：把限制與一致性連起來]
**題目：**`accounts` 有 `CHECK (balance >= 0)`，轉帳 200 元但帳號 1 只有 150 元。資料庫如何維持一致性？

**步驟：**

1. `UPDATE` 使 balance = -50，違反 CHECK 限制。
2. 該語句失敗；若包在交易內且未捕捉錯誤就 COMMIT，整筆交易回滾。
3. 帳號 1 維持 150、帳號 2 未加 200，約束未被破壞。

**解答：**靠 `CHECK` 限制搭配交易回滾，確保一致性不受破壞。
:::

:::example[📝 例題 2：區分原子性與一致性]
**題目：**扣款與入帳都成功送出，但因為沒有外鍵，訂單指向了不存在的會員。這主要破壞哪一項？

**步驟：**

1. 原子性沒問題：兩條操作都完成了。
2. 問題是資料違反了業務應有的參照規則，屬一致性。
3. 加上外鍵可讓資料庫在主動檢查時擋下這種寫入。

**解答：**破壞一致性（Consistency）；應以外鍵或 業務規則 檢查把關。
:::

:::try[🧪 試試看]
寫出一個示範：把 `accounts.balance` 加上 `CHECK (balance >= 0)`，再於交易中故意超提，觀察錯誤與回滾後資料是否保持原狀。
:::

:::key[🔑 名詞卡]
**原子性**：交易不可切割。**一致性**：交易後仍滿足所有資料庫限制。**隔離性**：並行交易互不幹擾未送出資料。**持久性**：已送出的變更能對抗故障。
:::

:::quiz[🧠 小測 3-2]
**1. 『要嘛全部成功，要嘛全部撤銷』是 ACID 中的？**
- [x] Atomicity
- [ ] Consistency
- [ ] Isolation
- [ ] Durability

> 解析：這是原子性的定義。

**2. 交易送出後，資料庫重新啟動仍能讀到資料，屬於？**
- [ ] 原子性
- [ ] 一致性
- [ ] 隔離性
- [x] 持久性

> 解析：持久性保證已 COMMIT 的結果不會因後續故障消失。

**3. `CHECK (balance >= 0)` 主要支援 ACID 中的？**
- [x] 一致性
- [ ] 持久性
- [ ] 隔離性
- [ ] 查詢速度

> 解析：限制條件確保狀態始終合法，屬一致性的一環。
:::

## 3-3 轉帳範例：用交易維持一致性

把前兩節組合成一份可執行的轉帳範本（以 PostgreSQL 為例，搭配 `SELECT ... FOR UPDATE` 鎖住兩列避免並行競態）：

```sql
BEGIN;

-- 依固定順序鎖定兩帳號，避免死鎖
SELECT id, balance FROM accounts
WHERE id IN (1, 2)
ORDER BY id
FOR UPDATE;

UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;
-- 檢查影響列數是否為 1，否則 ROLLBACK
UPDATE accounts SET balance = balance + 100 WHERE id = 2;

COMMIT;
```

重點有三：**① 先鎖再讀餘額**、**② 以固定次序加鎖**、**③ 明確檢查影響列數**。只靠程式語言的 `if (balance >= 100)` 再 `UPDATE`，在兩個轉帳同時發生時會產生遺失更新（lost update）。

:::example[📝 例題 1：補上影響列數檢查]
**題目：**發現 `UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100` 影響 0 列，接下來該怎麼做？

**步驟：**

1. 代表餘額不足或帳號不存在。
2. 不應繼續執行入帳，立即 `ROLLBACK;`。
3. 回傳「餘額不足」給使用者。

**解答：**執行 `ROLLBACK` 並回報失敗，避免只入帳不扣款的矛盾。
:::

:::example[📝 例題 2：為什麼要固定加鎖順序]
**題目：**交易 A 鎖 1 再鎖 2，交易 B 鎖 2 再鎖 1，同時發生時會怎樣？

**步驟：**

1. A 持有 1 等 2，B 持有 2 等 1。
2. 形成循環等待，即死鎖（deadlock）。
3. 資料庫會中止其中一筆交易；若都依 `ORDER BY id` 加鎖就不會循環。

**解答：**會發生死鎖；統一到「由小到大」的加鎖順序可預防。
:::

:::try[🧪 試試看]
在 SQLite 上以 `BEGIN IMMEDIATE` 重做轉帳，並用兩個 Python 執行緒同時轉帳，觀察是否仍保持總餘額不變。
:::

:::key[🔑 名詞卡]
**遺失更新（lost update）**：兩個交易讀到同一舊值，先後覆蓋使其中一次更新消失。**FOR UPDATE**：PostgreSQL 在交易內對選取列加排他鎖。**影響列數**：SQL 執行後被修改的列數，可用來驗證預期。
:::

:::quiz[🧠 小測 3-3]
**1. 直接在程式裡 `if balance >= 100` 再 UPDATE，主要風險是？**
- [ ] 語法錯誤
- [x] 並行時可能發生遺失更新
- [ ] 無法使用主鍵
- [ ] 一定要排序

> 解析：檢查與更新之間若有其他交易介入，判斷依據就過期了。

**2. `SELECT ... FOR UPDATE` 的作用是？**
- [ ] 只讀不鎖
- [x] 在交易內鎖住選取列直到交易結束
- [ ] 永久刪除列
- [ ] 建立索引

> 解析：它防止其他交易同時修改這些列，必須在交易內使用。

**3. 兩筆交易依不同順序鎖定相同兩列，可能導致？**
- [ ] 查詢變快
- [x] 死鎖
- [ ] 自動提交
- [ ] 外鍵失效

> 解析：循環等待形成死鎖，故應依固定順序加鎖。
:::

:::challenge[🔥 挑戰題]
設計一個「庫存扣減＋建立訂單＋記帳」的交易流程：寫出完整 SQL 步驟、失敗時的回退條件，並說明每一項 ACID 如何被滿足；再說明若記帳服務在另一個系統，該如何避免跨系統半成品。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| `BEGIN`／`COMMIT`／`ROLLBACK` | 交易控制 | 內建 | 所有關係型數據庫 |
| `SAVEPOINT` | 交易內局部回退 | 內建 | 多步驟流程 |
| `SELECT ... FOR UPDATE` | 明確鎖定選取列 | 內建 | PostgreSQL／MySQL |
| `PRAGMA synchronous` | SQLite 持久化等級 | 內建 | 需要兼顧安全與速度時 |
:::

:::exam[🏆 大測：第 4 章]
**1. 開始一筆交易的 PostgreSQL 指令是？**
- [x] BEGIN / START TRANSACTION
- [ ] START
- [ ] OPEN TRANS
- [ ] INIT DB

> 解析：`BEGIN` 或 `START TRANSACTION` 皆可開始交易。

**2. 放棄目前交易所有未送出變更的指令是？**
- [ ] COMMIT
- [x] ROLLBACK
- [ ] CANCEL
- [ ] DISCARD ALL

> 解析：`ROLLBACK` 撤銷交易內變更。

**3. ACID 中的 I 代表？**
- [ ] Index
- [x] Isolation
- [ ] Integrity
- [ ] Insert

> 解析：I 是 Isolation（隔離性）。

**4. COMMIT 之後才對其他連線可見，主要涉及？**
- [x] 原子性與隔離性
- [ ] 字體大小
- [ ] 備份頻率
- [ ] 索引順序

> 解析：交易直到 COMMIT 才一次生效（原子性），期間不對外暴露中途狀態（隔離性）。

**5. SAVEPOINT 必須在哪裡使用？**
- [ ] 交易之外
- [x] 已開始的交易之內
- [ ] CREATE TABLE 之內
- [ ] SELECT 之後自動

> 解析：SAVEPOINT 是交易內的檢查點。

**6. `CHECK (balance >= 0)` 被違反時，資料庫會？**
- [ ] 自動扣成 0
- [x] 拒絕該寫入
- [ ] 忽略限制
- [ ] 刪除 columns

> 解析：限制被違反時語句失敗，交易可回滾。

**7. 下列何者最能對抗『已 COMMIT 卻因斷電遺失』？**
- [ ] 增加 LIMIT
- [x] 確認 fsync／synchronous_commit 等持久化設定
- [ ] 多加索引
- [ ] 關掉外鍵

> 解析：持久性仰賴成功的落盤策略，不只是 COMMIT 指令本身。

**8. _transfer 函式裡先扣款再入帳，中間沒有交易，最直接的風險是？**
- [x] 扣款成功但入帳失敗，留下不一致
- [ ] 索引變慢
- [ ] 欄位型別改變
- [ ] 查詢不能排序

> 解析：缺少原子性會產生半成品 寫入。

**9. PostgreSQL 的 `FOR UPDATE` 必須搭配？**
- [x] 交易（BEGIN ... COMMIT）
- [ ] GROUP BY
- [ ] LIKE
- [ ] VIEW

> 解析：行鎖在交易結束時釋放，因此需在交易內使用。

**10. 為轉帳兩帳號依 id 排序加鎖，主要為了？**
- [ ] 讓金額變大
- [x] 避免死鎖
- [ ] 加速排序
- [ ] 關閉 CHECK

> 解析：固定加鎖順序消除循環等待。
:::
