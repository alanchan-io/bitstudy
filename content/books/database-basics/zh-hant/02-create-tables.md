---
title: '建立資料表：型別、主鍵與限制'
order: 2
level: 1
minutes: 20
summary: '用 CREATE TABLE 定義欄位型別、主鍵、NOT NULL、UNIQUE 與外鍵，讓資料庫替你守住資料品質。'
---

:::note[📌 本章重點]
資料表不是隨便開的格子；良好的定義會讓資料庫主動擋掉錯誤資料。本章學會寫出第一份 `CREATE TABLE`，並認識五種最常用的限制。
:::

## 2-1 CREATE TABLE 與資料型別

建立資料表的基本語法是 `CREATE TABLE 表名 (欄位 型別 限制, ...);`。選對型別既能省空間，也能避免不合理的輸入。

| 型別 | 用途 | 範例 |
| --- | --- | --- |
| `INTEGER` | 整數、編號、數量 | `18`、`0` |
| `REAL` | 浮點數、金額以外的度量 | `98.5` |
| `TEXT` | 字串、姓名、email、日期字串 | `'阿明'` |
| `BLOB` | 二進位資料（圖片、檔案） | 位元組 |
| `NUMERIC` | 十進位數值（SQLite 常用於金額） | `199.00` |

```sql
CREATE TABLE books (
  id     INTEGER PRIMARY KEY,
  title  TEXT    NOT NULL,
  price  NUMERIC NOT NULL CHECK (price >= 0),
  stock  INTEGER NOT NULL DEFAULT 0
);
```

`DEFAULT 0` 表示插入資料時若沒給 `stock`，自動填入 0；`CHECK (price >= 0)` 擋掉負價格。**金額不要用 `REAL` 精確比較**，實務上常以「分」為單位的整數或 `DECIMAL` 儲存。

:::example[📝 例題 1：建立會員表]
**題目：**建立 `members` 表，包含 `id`（整數主鍵）、`name`（不可為空）、`email`（不可為空且唯一）、`joined_at`（文字日期）。

**步驟：**

1. `id INTEGER PRIMARY KEY` 定義主鍵。
2. `name TEXT NOT NULL` 禁止空值。
3. `email TEXT NOT NULL UNIQUE` 避免重複信箱；`joined_at TEXT` 存 `YYYY-MM-DD`。

**解答：**

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  joined_at TEXT NOT NULL
);
```
:::

:::example[📝 例題 2：挑選金額欄位型別]
**題目：**書店要存定價 `19.99` 並做精確加總，該選 `REAL` 還是 `INTEGER`？

**步驟：**

1. 浮點數以二進位近似表示，`0.1 + 0.2` 可能出現 `0.30000000000000004`。
2. 把金額換算成整數分：`1999` 代表 19.99 元，加總完全精確。
3. 顯示時再除以 100 格式化即可。

**解答：**建議以整數「分」儲存（`price_cents INTEGER`），或改用支援 `DECIMAL` 的資料庫。
:::

:::try[🧪 試試看]
建立一張 `tasks` 表：`id`、`title`（必填）、`done`（預設 0）、`created_at`（必填），並插入一筆資料驗證欄位限制是否生效。
:::

:::key[🔑 名詞卡]
**CREATE TABLE**：用來定義新資料表的 SQL 指令。**資料型別（data type）**：欄位可存放的資料種類，如 `INTEGER`、`TEXT`、`NUMERIC`。**DEFAULT**：插入時未指定欄位值所採用的預設值。
:::

:::quiz[🧠 小測 2-1]
**1. 要存放『是否已完成』這類布林值，在 SQLite 中常用哪個型別？**
- [x] INTEGER（0／1）
- [ ] BLOB
- [ ] ARRAY
- [ ] JSON

> 解析：SQLite 沒有獨立 BOOLEAN 型別，實務以 `INTEGER` 的 0／1 表示。

**2. 下列哪個限制可保證同一欄位不出現重複值？**
- [ ] NOT NULL
- [x] UNIQUE
- [ ] DEFAULT
- [ ] CHECK

> 解析：`UNIQUE` 要求欄位值在表內唯一；`NOT NULL` 只禁止空值。

**3. `price NUMERIC CHECK (price >= 0)` 的作用是？**
- [ ] 自動排序
- [x] 拒絕負數價格
- [ ] 自動補 0
- [ ] 建立索引

> 解析：`CHECK` 在寫入時檢查條件，不滿足就拒絕該筆資料。
:::

## 2-2 主鍵、唯一值與 NOT NULL

**主鍵（PRIMARY KEY）**是每一列的身分證：值必須唯一，也不能是 `NULL`。在 SQLite 中，`INTEGER PRIMARY KEY` 還會自動遞增，插入時可省略該欄位。

**NOT NULL** 保證欄位一定有值；**UNIQUE** 保證不重複但允許 `NULL`（依資料庫而異，SQLite 允許多個 NULL）。兩者角色不同：

| 限制 | 唯一？ | 可為 NULL？ | 一張表可有幾個？ |
| --- | --- | --- | --- |
| `PRIMARY KEY` | 是 | 否 | 1 個（可為多欄複合） |
| `UNIQUE` | 是 | 通常可 | 多個 |
| `NOT NULL` | 不要求 | 否 | 多個 |

```sql
INSERT INTO members (name, email, joined_at)
VALUES ('阿明', 'ming@example.com', '2026-01-05');
-- id 未填，SQLite 自動給 1
```

:::warning[⚠️ 常見錯誤]
別用「姓名」或「手機號碼」當主鍵：姓名會重複，手機會換號。主鍵應該是永遠不變、由系統管理的編號（代理鍵），例如 `id`。
:::

:::example[📝 例題 1：主鍵自動遞增]
**題目：**承上 `members` 表，依序插入兩筆資料但不給 `id`，最後 `id` 分別是多少？

**步驟：**

1. 第一筆 `INSERT` 省略 `id`，SQLite 指定 `id = 1`。
2. 第二筆 `INSERT` 省略 `id`，SQLite 指定 `id = 2`。
3. 即使之後刪除第 1 筆，新插入的列也不一定重用 1。

**解答：**兩筆資料的 `id` 分別為 1 與 2。
:::

:::example[📝 例題 2：預防重複註冊]
**題目：**兩位使用者先後用同一個 `email` 註冊，如何讓資料庫直接拒絕第二筆？

**步驟：**

1. 在 `email` 欄位加上 `UNIQUE`（最好同時 `NOT NULL`）。
2. 第二筆 `INSERT` 會觸發 `UNIQUE constraint failed` 錯誤。
3. 程式端捕捉這個錯誤，回覆「此信箱已註冊」即可。

**解答：**對 `email` 設 `NOT NULL UNIQUE`，由資料庫保證唯一性，而不是隻靠程式檢查。
:::

:::try[🧪 試試看]
在 `books` 表試著插入 `price = -5` 與省略 `title` 的資料，觀察資料庫回報的錯誤訊息，並說明各違反了哪個限制。
:::

:::key[🔑 名詞卡]
**主鍵（PRIMARY KEY）**：唯一且非空的列識別欄位，一張表只能有一個。**NOT NULL**：禁止欄位存放空值。**UNIQUE**：要求欄位值不重複。**代理鍵（surrogate key）**：與現實意義無關、由系統產生的編號主鍵。
:::

:::quiz[🧠 小測 2-2]
**1. 一張資料表可以有幾個主鍵？**
- [x] 只能 1 個（可由多欄組成複合主鍵）
- [ ] 最多 2 個
- [ ] 不限數量
- [ ] 一定要 3 個

> 解析：主鍵只能有一個，但可以由多個欄位共同組成複合主鍵。

**2. SQLite 中 `INTEGER PRIMARY KEY` 若插入時不給值，會如何？**
- [ ] 報錯
- [x] 自動填入遞增整數
- [ ] 填入 NULL
- [ ] 填入 0

> 解析：這是 SQLite 的別名列（rowid alias）特性，會自動分配唯一遞增整數。

**3. 『email 不可為空且不可重複』應如何宣告？**
- [ ] email TEXT PRIMARY KEY
- [x] email TEXT NOT NULL UNIQUE
- [ ] email TEXT DEFAULT NULL
- [ ] email INTEGER

> 解析：`NOT NULL` 擋空值，`UNIQUE` 擋重複，兩者合用最適合這類需求。
:::

## 2-3 外鍵與資料完整性

**外鍵（FOREIGN KEY）**讓資料庫主動檢查「引用的資料是否存在」。在 SQLite 中，預設不會開啟外鍵檢查，每次連線都要先執行：

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE orders (
  id        INTEGER PRIMARY KEY,
  member_id INTEGER NOT NULL,
  total     NUMERIC NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);
```

從此若嘗試插入 `member_id = 999` 但 `members` 沒有 999 這位會員，資料庫會拒絕。**參照完整性（referential integrity）**因此由資料庫把關，不必靠程式到處寫 if 判斷。

外鍵還能指定父資料被刪時的反應：`ON DELETE RESTRICT`（不允許刪除）、`ON DELETE CASCADE`（一併刪除子資料）、`ON DELETE SET NULL`（把子欄位設為 NULL）。刪除會員前，請先想清楚歷史訂單要不要保留。

:::example[📝 例題 1：建立外鍵並測試拒絕]
**題目：**建立 `orders` 表指向 `members(id)`，開啟 `PRAGMA foreign_keys = ON`，再插入 `member_id = 99` 會發生什麼？

**步驟：**

1. 先執行 `PRAGMA foreign_keys = ON;` 啟用檢查。
2. 建立 `orders` 並宣告 `FOREIGN KEY (member_id) REFERENCES members(id)`。
3. 若 `members` 沒有 `id = 99`，`INSERT` 會回報 `FOREIGN KEY constraint failed`。

**解答：**插入被拒絕，資料庫成功防止了孤兒訂單。
:::

:::example[📝 例題 2：選擇刪除策略]
**題目：**會員註銷帳號，但會計法規要求保留五年訂單紀錄，`ON DELETE` 該怎麼設？

**步驟：**

1. `CASCADE` 會連訂單一起刪，不符合留存要求。
2. `SET NULL` 會讓訂單失去會員歸屬，也不利稽覈。
3. 選 `ON DELETE RESTRICT`，或改用「停用帳號」欄位而不真的刪除列。

**解答：**使用 `RESTRICT` 並以軟刪除（停用旗標）保留歷史資料。
:::

:::try[🧪 試試看]
在同一個資料庫檔中，先插入一位會員，再為他插入一筆訂單；接著故意插入一筆不存在的會員編號訂單，記下錯誤訊息。
:::

:::key[🔑 名詞卡]
**外鍵（FOREIGN KEY）**：指向另一張表主鍵的欄位。**參照完整性**：確保外鍵值必定能在被參照表中找到。**PRAGMA foreign_keys**：SQLite 用來啟用外鍵檢查的連線設定。
:::

:::quiz[🧠 小測 2-3]
**1. SQLite 要讓外鍵限制生效，連線後應執行哪一行？**
- [x] PRAGMA foreign_keys = ON;
- [ ] SET FOREIGN ON;
- [ ] ENABLE KEY;
- [ ] CHECK FOREIGN;

> 解析：SQLite 預設關閉外鍵檢查，每次連線須執行 `PRAGMA foreign_keys = ON;`。

**2. 希望刪除會員時，其訂單也一併刪除，應使用？**
- [ ] ON DELETE RESTRICT
- [x] ON DELETE CASCADE
- [ ] ON DELETE IGNORE
- [ ] ON UPDATE NULL

> 解析：`CASCADE` 會連帶刪除所有參照到該父列的子列。

**3. 外鍵能防止下列哪種問題？**
- [ ]  niemand 可見的資料
- [x] 引用到不存在的父資料
- [ ] SQL 語法錯誤
- [ ] 網路斷線

> 解析：外鍵檢查能擋下指向不存在父列的寫入，維持參照完整性。
:::

:::challenge[🔥 挑戰題]
設計一個「社團報名」資料庫：至少三張表（社員、活動、報名紀錄），寫出 `CREATE TABLE`，包含主鍵、外鍵、`NOT NULL` 與至少一個 `CHECK` 限制，並說明報名紀錄表為何需要複合主鍵或唯一限制。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| DB Browser for SQLite | 圖形介面檢查限制與外鍵 | 免費 | 初學除錯首選 |
| `sqlite3` CLI | 用 `.schema` 查看建表語句 | 免費 | 熟悉指令 |
| SQLite 官方文件 | 查型別與限制語法 | 免費 | 遇到語法差異時查閱 |
:::

:::exam[🏆 大測：第 2 章]
**1. 建立資料表的 SQL 指令是？**
- [x] CREATE TABLE
- [ ] MAKE TABLE
- [ ] NEW TABLE
- [ ] ADD TABLE

> 解析：標準語法為 `CREATE TABLE 表名 (...)`。

**2. `NOT NULL` 與 `UNIQUE` 的差別是？**
- [ ] 完全相同
- [x] 前者禁止空值，後者禁止重複
- [ ] 前者禁止重複，後者禁止空值
- [ ] 兩者都只用於主鍵

> 解析：`NOT NULL` 管空值，`UNIQUE` 管重複，兩者可同時使用。

**3. 下列哪個欄位最適合宣告為 `UNIQUE`？**
- [x] 會員 email
- [ ] 會員城市
- [ ] 訂單金額
- [ ] 商品分類

> 解析：email 用來登入與聯絡，不應重複；其餘欄位本來就可能相同。

**4. SQLite 宣告外鍵時，用哪個關鍵字指向父表？**
- [ ] LINK TO
- [x] REFERENCES
- [ ] POINTS
- [ ] PARENT OF

> 解析：語法為 `FOREIGN KEY (欄位) REFERENCES 父表(主鍵)`。

**5. `CHECK (stock >= 0)` 會在什麼時機檢查？**
- [ ] 只有在建表時
- [x] 每次插入或更新該列時
- [ ] 只有查詢時
- [ ] 資料庫關機時

> 解析：`CHECK` 限制在寫入（INSERT／UPDATE）時驗證條件。

**6. 金額欄位使用 `REAL` 的主要風險是？**
- [ ] 不能排序
- [x] 浮點精度造成加總誤差
- [ ] 不能設索引
- [ ] 只能存整數

> 解析：浮點數無法精確表示所有十進位小數，財務計算應改用整數分或 DECIMAL。

**7. `ON DELETE CASCADE` 的效果是？**
- [ ] 拒絕刪除父列
- [x] 父列刪除時連帶刪除子列
- [ ] 把子欄位設為 NULL
- [ ] 什麼都不做

> 解析：CASCADE 會級聯刪除參照該父列的子列。

**8. Day 1 插入會員 id=1，Day 2 插入 id=2，Day 3 刪除 id=1，Day 4 不給 id 再插入一筆，最可能得到哪個 id？**
- [ ] 1
- [ ] 2
- [x] 3
- [ ] NULL

> 解析：SQLite 的 INTEGER PRIMARY KEY 通常取目前最大值加一，不會重用已刪的 1。

**9. 『主鍵不可為 NULL』屬於哪一類完整性？**
- [x] 實體完整性
- [ ] 參照完整性
- [ ] 網路的完整性
- [ ] 畫面的完整性

> 解析：主鍵唯一且非空稱為實體完整性（entity integrity）。

**10. 教師表與課程表『一位教師可教多門課、一門課只有一位教師』，外鍵應放在哪裡？**
- [ ] 教師表
- [x] 課程表
- [ ] 兩邊都要
- [ ] 不用外鍵

> 解析：外鍵放在「多」的一端，故 `courses.teacher_id` 指向 `teachers.id`。
:::
