---
title: '查詢入門：SELECT、WHERE、ORDER BY、LIMIT'
order: 4
level: 2
minutes: 22
summary: '從 SELECT 欄位投影到 WHERE 條件、排序與分頁，學會精準取出需要的資料。'
---

:::note[📌 本章重點]
查詢是資料庫最常被使用的功能。本章把 `SELECT` 拆成四個積木：選哪些欄位、挑哪些列、怎麼排、要幾筆。
:::

## 4-1 SELECT 與欄位投影

最基本的查詢是 `SELECT 欄位 FROM 表名;`。`*` 代表「所有欄位」，適合探索資料，但正式程式建議**只列出需要的欄位**，減少傳輸量也讓意圖更清楚。

```sql
SELECT name, email FROM members;
SELECT * FROM books;

-- 為欄位取別名，讓報表標題更好讀
SELECT title AS 書名, price AS 定價 FROM books;
```

`DISTINCT` 可去除重複結果，例如想知道會員分佈在哪些城市：`SELECT DISTINCT city FROM members;`。別名隻影響回傳的欄名，不會改變資料表本身。

:::example[📝 例題 1：只取需要的欄位]
**題目：**`members` 有 `id, name, email, phone, city, joined_at`。要製作一份「姓名＋城市」通訊錄，該如何查詢？

**步驟：**

1. 不使用 `SELECT *`，避免帶出個資 `phone` 與 `email`。
2. 寫 `SELECT name, city FROM members;`。
3. 需要時加別名：`SELECT name AS 姓名, city AS 城市 FROM members;`

**解答：**`SELECT name, city FROM members;`（可加別名讓報表更清楚）。
:::

:::example[📝 例題 2：統計不重複的城市]
**題目：**會員表有 100 筆資料，想列出「曾經出現過的城市」各一次，該用哪個關鍵字？

**步驟：**

1. 直接 `SELECT city` 會重複列出同一城市。
2. `SELECT DISTINCT city FROM members;` 會去除重複列。
3. 若想忽略空值可再加 `WHERE city IS NOT NULL`。

**解答：**使用 `DISTINCT`：`SELECT DISTINCT city FROM members;`。
:::

:::try[🧪 試試看]
對 `books` 表練習三種查詢：`SELECT *`、`SELECT title, price`、`SELECT DISTINCT price`。比較三者回傳的欄數與列數。
:::

:::key[🔑 名詞卡]
**SELECT**：查詢資料的指令。**投影（projection）**：只挑選部分欄位的動作。**DISTINCT**：去除重複結果列的關鍵字。**AS**：替欄位或表格取別名。
:::

:::quiz[🧠 小測 4-1]
**1. `SELECT * FROM books;` 中的 `*` 代表？**
- [ ] 所有資料列
- [x] 所有欄位
- [ ] 只取主鍵
- [ ] 隨機一欄

> 解析：`*` 是所有欄位的簡寫，仍會回傳符合條件的全部資料列。

**2. 想列出不重複的 `city` 值，應使用？**
- [ ] SELECT ONLY city
- [x] SELECT DISTINCT city
- [ ] SELECT UNIQUE city
- [ ] SELECT DIFF city

> 解析：`DISTINCT` 會去除結果中重複的列。

**3. `SELECT title AS book_title FROM books` 中的 `AS` 功能是？**
- [ ] 新增欄位
- [x] 替結果欄位取別名
- [ ] 排序
- [ ] 建立索引

> 解析：`AS` 為該次查詢的結果欄位指定別名，不改變原資料表。
:::

## 4-2 WHERE 條件：比較、邏輯與模糊比對

`WHERE` 決定「哪些列要留下」。除了 `=`、`!=`、`<`、`>`、`>=`、`<=`，還有三個常用運算子：

| 運算子 | 意義 | 範例 |
| --- | --- | --- |
| `AND` / `OR` / `NOT` | 邏輯組合 | `city = '臺北' AND price < 300` |
| `IN (...)` | 屬於任一值 | `city IN ('臺北', '臺中')` |
| `BETWEEN a AND b` | 介於兩端（含端點） | `price BETWEEN 100 AND 300` |
| `LIKE` | 模糊比對（`%` 任意字串、`_` 單一字元） | `title LIKE '%SQL%'` |
| `IS NULL` | 判斷空值 | `deleted_at IS NULL` |

:::warning[⚠️ 常見錯誤]
空值不能用 `= NULL` 比較，必須寫 `IS NULL` 或 `IS NOT NULL`。因為 `NULL` 代表「未知」，`NULL = NULL` 的結果不是真，而是未知。
:::

:::example[📝 例題 1：組合多個條件]
**題目：**找出「臺北會員中，註冊日期在 2026 年且信箱不為空」的姓名，該如何下條件？

**步驟：**

1. `city = '臺北'` 限定城市。
2. `joined_at >= '2026-01-01' AND joined_at < '2027-01-01'` 限定年份（ISO 日期字串可直接比較）。
3. `email IS NOT NULL` 排除空值，最後 `SELECT name`。

**解答：**

```sql
SELECT name FROM members
WHERE city = '臺北'
  AND joined_at >= '2026-01-01'
  AND joined_at < '2027-01-01'
  AND email IS NOT NULL;
```
:::

:::example[📝 例題 2：模糊搜尋書名]
**題目：**要找出所有書名包含「資料庫」的書，並避開大小寫困擾，該如何寫？

**步驟：**

1. `LIKE '%資料庫%'` 中 `%` 代表前後可有任意長度的字。
2. 若英文大小寫不敏感，SQLite 的 `LIKE` 對 ASCII 預設不區分大小寫；PostgreSQL 可用 `ILIKE`。
3. 也可搭配 `LOWER(title) LIKE '%sql%'` 統一轉小寫比對。

**解答：**`SELECT title FROM books WHERE title LIKE '%資料庫%';`
:::

:::try[🧪 試試看]
在 `books` 表寫出四道查詢：① 價格大於 300；② 價格介於 100 到 300；③ 庫存為 0；④ 書名以「SQL」開頭。
:::

:::key[🔑 名詞卡]
**WHERE**：篩選資料列的條件子句。**LIKE**：以 `%`（任意長度）與 `_`（單一字元）進行模糊比對。**IS NULL**：專門判斷空值的語法。
:::

:::quiz[🧠 小測 4-2]
**1. 要找出 `phone` 為空值的會員，應寫？**
- [ ] WHERE phone = NULL
- [x] WHERE phone IS NULL
- [ ] WHERE phone == ''
- [ ] WHERE phone = 'NULL'

> 解析：SQL 以 `IS NULL` 判斷未知值，不能用等號比較。

**2. `WHERE price BETWEEN 100 AND 300` 包含 100 與 300 嗎？**
- [ ] 都不包含
- [ ] 只包含 100
- [x] 兩端都包含
- [ ] 只包含 300

> 解析：`BETWEEN` 是閉區間，包含兩個端點。

**3. `LIKE 'A_%'` 會比對到哪一項？**
- [ ] `A`
- [x] `AB`
- [ ] `A_B`
- [ ] `BA`

> 解析：`_` 代表恰好一個字元，`%` 代表零個或多個字元；`AB` 符合 A 加一個字元。
:::

## 4-3 ORDER BY、LIMIT 與分頁

查出的資料可以排序與截取：`ORDER BY 欄位 [ASC|DESC]` 預設由小到大（`ASC`），加 `DESC` 則由大到小；`LIMIT n` 限制回傳筆數。

```sql
SELECT title, price FROM books
ORDER BY price DESC, title ASC
LIMIT 5;
```

上述會先按價格由高到低，價格相同時再按書名由低到高，取前 5 本。**分頁**則是 `LIMIT 每頁筆數 OFFSET 跳過筆數`，例如第 3 頁、每頁 10 筆：`LIMIT 10 OFFSET 20`。

:::tip[💡 小技巧]
`ORDER BY` 遇到 `NULL` 時，SQLite／PostgreSQL 與 MySQL 的排序位置不同。若結果要穩定，最好明確處理空值（例如 `ORDER BY price IS NULL, price DESC`）。分頁時也務必搭配固定的 `ORDER BY`，否則同一筆資料可能重複或漏掉。
:::

:::example[📝 例題 1：排行榜查詢]
**題目：**要列出「最貴的三本書」，顯示書名與價格，由高到低排序。

**步驟：**

1. `SELECT title, price FROM books`。
2. `ORDER BY price DESC` 由高到低。
3. `LIMIT 3` 取前三筆；若價格相同可再加 `, id ASC` 讓順序穩定。

**解答：**

```sql
SELECT title, price FROM books
ORDER BY price DESC, id ASC
LIMIT 3;
```
:::

:::example[📝 例題 2：計算分頁 OFFSET]
**題目：**每頁顯示 8 筆，使用者點到第 4 頁，請寫出 `LIMIT` 與 `OFFSET`。

**步驟：**

1. 前 3 頁共顯示 `3 × 8 = 24` 筆，故 `OFFSET 24`。
2. 本頁最多取 8 筆，故 `LIMIT 8`。
3. 別忘了加 `ORDER BY id` 之類的固定排序。

**解答：**`ORDER BY id LIMIT 8 OFFSET 24;`（MySQL 也支援 `LIMIT 24, 8`）。
:::

:::try[🧪 試試看]
對 `books` 查詢：依 `price` 由低到高排列，跳過前 2 筆，取接下來的 5 筆，並觀察結果是否每頁順序一致。
:::

:::key[🔑 名詞卡]
**ORDER BY**：排序子句，可指定多欄與 `ASC`／`DESC`。**LIMIT**：限制回傳筆數。**OFFSET**：跳過前面的筆數，常與 `LIMIT` 搭配做分頁。
:::

:::quiz[🧠 小測 4-3]
**1. `ORDER BY price` 預設的排序方向是？**
- [ ] 由大到小
- [x] 由小到大
- [ ] 隨機
- [ ] 依插入順序

> 解析：未指定時預設為 `ASC`（遞增，由小到大）。

**2. 每頁 10 筆，要取第 2 頁，應使用？**
- [x] LIMIT 10 OFFSET 10
- [ ] LIMIT 10 OFFSET 20
- [ ] LIMIT 20 OFFSET 10
- [ ] LIMIT 2 OFFSET 10

> 解析：第 1 頁是 OFFSET 0，第 2 頁跳過 10 筆，所以 OFFSET 10。

**3. 為什麼分頁時建議加上固定 `ORDER BY`？**
- [ ] 讓字體一致
- [x] 避免不同頁出現重複或漏列
- [ ] 加快磁碟格式化
- [ ] 自動建立主鍵

> 解析：沒有穩定排序時，資料庫可能以不同順序回傳，造成分頁重複或跳過資料。
:::

:::challenge[🔥 挑戰題]
以 `books` 表完成一個「搜尋與分頁」查詢：價格在 100～500 之間、書名包含「入門」、依價格由高到低、每頁 5 筆取第 2 頁，並說明每個子句的角色。
:::

:::exam[🏆 大測：第 4 章]
**1. `SELECT` 用來做什麼？**
- [ ] 刪除資料
- [x] 查詢資料
- [ ] 建立表格
- [ ] 修改權限

> 解析：`SELECT` 是查詢資料的指令。

**2. `SELECT DISTINCT city FROM members` 會回傳？**
- [ ] 所有會員的城市（可重複）
- [x] 不重複的城市清單
- [ ] 城市數量
- [ ] 第一個城市

> 解析：`DISTINCT` 去除重複結果列。

**3. `WHERE name = '阿明' OR city = '臺北'` 的意義是？**
- [ ] 兩個條件都要成立
- [x] 任一條件成立即可
- [ ] 兩條件都不成立
- [ ] 排除臺北

> 解析：`OR` 只要任一條件為真即符合。

**4. `WHERE price > 100 AND stock > 0` 表示？**
- [ ] 價格大於 100 或庫存大於 0
- [ ] 價格與庫存都須大於 100
- [x] 價格大於 100 且有庫存
- [ ] 價格小於等於 100

> 解析：`AND` 要求兩條件同時成立。

**5. `WHERE city IN ('臺北', '臺中')` 等於？**
- [x] city = '臺北' OR city = '臺中'
- [ ] city = '臺北' AND city = '臺中'
- [ ] city LIKE '臺%'
- [ ] city IS NULL

> 解析：`IN` 是多個 `OR` 等號條件的精簡寫法。

**6. `LIKE '%SQL'` 會配對哪個字串？**
- [ ] `SQL入門`
- [x] `入門SQL`
- [ ] `S Q L`
- [ ] `sql`

> 解析：前綴 `%` 允許前面有任意字，結尾必須是 `SQL`。

**7. `WHERE deleted_at IS NULL` 通常代表？**
- [ ] 已刪除的資料
- [x] 尚未刪除的資料
- [ ] 日期為零
- [ ] 所有資料

> 解析：尚未軟刪除的列，`deleted_at` 為 NULL。

**8. `ORDER BY price DESC, id ASC` 的排序邏輯是？**
- [ ] 先按 id，再按價格
- [x] 先按價格由高到低，同價再按 id 由小到大
- [ ] 先按價格由低到高
- [ ] 隨機

> 解析：`ORDER BY` 依欄位順序套用，每欄可獨立指定方向。

**9. `LIMIT 5 OFFSET 10` 會跳過幾筆、回傳幾筆？**
- [ ] 跳過 5 筆、回傳 10 筆
- [x] 跳過 10 筆、最多回傳 5 筆
- [ ] 回傳第 5～10 筆
- [ ] 回傳全部

> 解析：`OFFSET` 是跳過筆數，`LIMIT` 是回傳上限。

**10. 下列哪個欄位最適合用 `LIKE` 加上 `%` 做模糊比對？**
- [ ] 主鍵 id
- [ ] 布林 is_active
- [x] 書名 title
- [ ] 外鍵 member_id

> 解析：模糊比對主要用於文字欄位，例如書名、姓名或備註。
:::
