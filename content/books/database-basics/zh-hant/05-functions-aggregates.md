---
title: '函式、彙總與分組'
order: 5
level: 2
minutes: 22
summary: '用純量函式整理文字與日期，用 COUNT／SUM／AVG 彙總，再用 GROUP BY 與 HAVING 做出統計報表。'
---

:::note[📌 本章重點]
一筆一筆看資料是「查詢」，把多筆資料整理成數字是「分析」。本章學會將明細轉成有意義的報表。
:::

## 5-1 常用純量函式與 CASE

**純量函式（scalar function）**對每一列逐筆計算，回傳一個值。常用族系包括：

| 類別 | 函式 | 範例 |
| --- | --- | --- |
| 文字 | `UPPER`、`LOWER`、`LENGTH`、`TRIM`、`SUBSTR` | `UPPER(name)` |
| 數字 | `ROUND`、`ABS`、`MAX`、`MIN`（多參數） | `ROUND(price * 0.9, 0)` |
| 日期時間 | `DATE`、`strftime` | `strftime('%Y', joined_at)` |
| 空值 | `COALESCE`、`IFNULL` | `COALESCE(phone, '未填')` |

`CASE WHEN ... THEN ... ELSE ... END` 則是 SQL 裡的條件分支，常用於分級或標籤：

```sql
SELECT title,
       CASE WHEN price >= 300 THEN '高價'
            WHEN price >= 150 THEN '中價'
            ELSE '平價' END AS price_band
FROM books;
```

:::warning[⚠️ 常見錯誤]
`NULL` 參與任何算術運算結果仍是 `NULL`，例如 `price + discount` 若 `discount` 為 NULL，整欄會變 NULL。用 `COALESCE(discount, 0)` 先給預設值。
:::

:::example[📝 例題 1：combine文字函式]
**題目：**把會員姓名轉大寫、取出信箱網域，並把空電話顯示為『未填』。

**步驟：**

1. `UPPER(name)` 轉大寫；`SUBSTR(email, INSTR(email, '@') + 1)` 取 `@` 之後的網域。
2. `COALESCE(phone, '未填')` 處理 NULL。
3. 以 `AS` 替三個結果欄位命名。

**解答：**

```sql
SELECT UPPER(name) AS name_up,
       SUBSTR(email, INSTR(email, '@') + 1) AS domain,
       COALESCE(phone, '未填') AS phone
FROM members;
```
:::

:::example[📝 例題 2：用 CASE 做價格分級]
**題目：**依 `price` 把書分成 `>=300 高價`、`150–299 中價`、`<150 平價`，該如何查詢？

**步驟：**

1. `CASE WHEN` 由上而下判斷，第一個成立就採用。
2. 先判斷 `price >= 300`，再判斷 `price >= 150`，其餘 `ELSE '平價'`。
3. 以 `END AS level` 收尾。

**解答：**如本節 `CASE` 範例所示；條件順序不可倒置，否則高價書會先落入中價。
:::

:::try[🧪 試試看]
寫一道查詢，把 `books` 的書名轉小寫、四捨五入到整數的九折價，並用 `CASE` 標示 `stock = 0` 為『缺貨』。
:::

:::key[🔑 名詞卡]
**純量函式**：對單一列單一值計算並回傳單一結果的函式。**COALESCE**：回傳第一個非 NULL 的參數，常用於補預設值。**CASE**：SQL 的條件運算式。
:::

:::quiz[🧠 小測 5-1]
**1. `COALESCE(phone, '未填')` 在 `phone` 為 NULL 時回傳？**
- [ ] NULL
- [x] '未填'
- [ ] 空字串
- [ ] 報錯

> 解析：`COALESCE` 會跳過 NULL，回傳第一個非 NULL 的值。

**2. `ROUND(19.567, 2)` 的結果是？**
- [ ] 19.56
- [x] 19.57
- [ ] 20
- [ ] 19.5

> 解析：四捨五入到小數第二位為 19.57。

**3. `CASE WHEN` 的判斷順序是？**
- [ ] 隨機
- [x] 由上而下，取第一個成立
- [ ] 由下而上
- [ ] 全部都算再平均

> 解析：由上而下依序判斷，命中第一個條件即停止，因此條件順序很重要。
:::

## 5-2 COUNT、SUM、AVG、MIN、MAX

**彙總函式（aggregate function）**把多列的某個欄位化成一個數字：

| 函式 | 用途 | 注意 |
| --- | --- | --- |
| `COUNT(*)` | 計算資料列數（含 NULL 列） | 最常用 |
| `COUNT(欄位)` | 計算該欄位「非 NULL」的個數 | 會忽略 NULL |
| `SUM(欄位)` | 加總 | 忽略 NULL，全為 NULL 時回傳 NULL |
| `AVG(欄位)` | 平均 | 忽略 NULL |
| `MIN` / `MAX` | 最小／最大值 | 可用於數字、文字、日期 |

```sql
SELECT COUNT(*) AS total_books,
       SUM(stock) AS total_stock,
       ROUND(AVG(price), 1) AS avg_price,
       MIN(price) AS cheapest,
       MAX(price) AS priciest
FROM books;
```

:::tip[💡 小技巧]
`COUNT(*)` 與 `COUNT(price)` 的結果可能不同：若某列 `price` 為 NULL，`COUNT(*)` 仍算它，`COUNT(price)` 則不算。要算「有填價格的書有幾本」用 `COUNT(price)`。
:::

:::example[📝 例題 1：計算庫存總值]
**題目：**要知道書店所有書的「總庫存數量」與「庫存總價（price × stock 加總）」，該如何寫？

**步驟：**

1. `SUM(stock)` 得總庫存數量。
2. `SUM(price * stock)` 先逐列算金額再相加。
3. 若 `price` 或 `stock` 可能為 NULL，用 `COALESCE` 補 0。

**解答：**

```sql
SELECT SUM(stock) AS total_copies,
       SUM(price * stock) AS inventory_value
FROM books;
```
:::

:::example[📝 例題 2：COUNT(*) 與 COUNT(欄位)]
**題目：**`members` 有 5 列，其中 2 列 `phone` 為 NULL。`COUNT(*)` 與 `COUNT(phone)` 各是多少？

**步驟：**

1. `COUNT(*)` 計算列數，不論欄位值，得 5。
2. `COUNT(phone)` 只計非 NULL 的 phone，得 3。
3. 兩者相差即為空值筆數。

**解答：**`COUNT(*) = 5`，`COUNT(phone) = 3`。
:::

:::try[🧪 試試看]
在 `books` 上同時算出：總書種數、總冊數、平均定價、最高價與最低價，並替每個結果取中文別名。
:::

:::key[🔑 名詞卡]
**彙總函式**：將多筆資料列合併計算出單一結果的函式。**COUNT(*)**：計算列數，不忽略任何列。**COUNT(欄位)**：只計算非 NULL 值。
:::

:::quiz[🧠 小測 5-2]
**1. `COUNT(phone)` 會如何處理 NULL？**
- [ ] 算作 0
- [x] 忽略不計
- [ ] 算作 1
- [ ] 報錯

> 解析：`COUNT(欄位)` 只計算非 NULL 的值。

**2. 要計算所有書的總庫存數，應使用？**
- [ ] COUNT(stock)
- [x] SUM(stock)
- [ ] AVG(stock)
- [ ] MAX(stock)

> 解析：`SUM` 將數值欄位加總。

**3. 若 `books` 沒有任何資料列，`COUNT(*)` 回傳？**
- [ ] NULL
- [x] 0
- [ ] 1
- [ ] 錯誤

> 解析：`COUNT(*)` 永遠回傳整數，空表時為 0；但 `SUM` 在空表時回傳 NULL。
:::

## 5-3 GROUP BY 與 HAVING

`GROUP BY 欄位` 會先把資料依該欄位分組，再對每一組個別套用彙總函式。例如「每個城市各有幾位會員」：

```sql
SELECT city, COUNT(*) AS members
FROM members
GROUP BY city
ORDER BY members DESC;
```

`WHERE` 在分組**前**過濾列，`HAVING` 在分組**後**過濾組。想找「會員數至少 3 人的城市」：

```sql
SELECT city, COUNT(*) AS members
FROM members
WHERE deleted_at IS NULL
GROUP BY city
HAVING COUNT(*) >= 3
ORDER BY members DESC;
```

:::warning[⚠️ 常見錯誤]
使用 `GROUP BY` 時，`SELECT` 列出的欄位要嘛出現在 `GROUP BY` 中，要嘛被彙總函式包住。把未分組的 `name` 直接寫進 `SELECT` 會得到不可預期的結果（部分資料庫直接報錯）。
:::

:::example[📝 例題 1：分組統計各分類]
**題目：**`books` 有 `category` 欄位，請列出每個分類的書種數與平均價格。

**步驟：**

1. `GROUP BY category` 依分類分組。
2. `COUNT(*)` 算書種數，`ROUND(AVG(price), 1)` 算平均價。
3. 加 `ORDER BY category` 讓報表穩定。

**解答：**

```sql
SELECT category, COUNT(*) AS titles,
       ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category
ORDER BY category;
```
:::

:::example[📝 例題 2：WHERE 與 HAVING 分工]
**題目：**要統計「定價 100 元以上的書」，且只顯示「書種數 ≥ 2」的分類，兩個條件各該放哪裡？

**步驟：**

1. `price >= 100` 是針對單一列，放在分組前的 `WHERE`。
2. `COUNT(*) >= 2` 是針對分組後的結果，放在 `HAVING`。
3. 順序為 `WHERE → GROUP BY → HAVING → ORDER BY`。

**解答：**

```sql
SELECT category, COUNT(*) AS n FROM books
WHERE price >= 100
GROUP BY category
HAVING COUNT(*) >= 2;
```
:::

:::try[🧪 試試看]
查詢 `orders` 表：依 `member_id` 分組，列出每位會員的訂單筆數與總金額，只顯示總金額超過 1000 的會員，並依總金額由高到低排序。
:::

:::key[🔑 名詞卡]
**GROUP BY**：依指定欄位分組後逐組彙總。**HAVING**：過濾分組後的結果。**WHERE vs HAVING**：`WHERE` 過濾分組前的資料列，`HAVING` 過濾分組後的組別。
:::

:::quiz[🧠 小測 5-3]
**1. `HAVING` 通常搭配哪個子句使用？**
- [ ] ORDER BY
- [x] GROUP BY
- [ ] INSERT
- [ ] PRAGMA

> 解析：`HAVING` 用來過濾 `GROUP BY` 產生的組別。

**2. 『只統計 2026 年的訂單，再分組』，年份條件應放在？**
- [ ] HAVING
- [x] WHERE
- [ ] SELECT
- [ ] LIMIT

> 解析：年份是單一列條件，應在分組前的 `WHERE` 過濾。

**3. 想找『訂單數 ≥ 3 的會員』，條件應寫成？**
- [ ] WHERE COUNT(*) >= 3
- [x] HAVING COUNT(*) >= 3
- [ ] LIMIT COUNT(*) >= 3
- [ ] ORDER BY COUNT(*) >= 3

> 解析：彙總結果的篩選必須放在 `HAVING`。
:::

:::challenge[🔥 挑戰題]
為書店設計一份月報查詢：列出每個分類的書種數、總庫存、平均定價，只保留總庫存大於 10 的分類，並依平均定價由高到低排序；另外查出「價格最高的前 3 本書」。
:::

:::exam[🏆 大測：第 5 章]
**1. `COUNT(*)` 與 `COUNT(id)` 在一般主鍵不為 NULL 時通常？**
- [ ] 一定不同
- [x] 相同
- [ ] 前者必為 NULL
- [ ] 後者必為 0

> 解析：主鍵不為 NULL，兩者計算的列數相同。

**2. `AVG(price)` 遇到 NULL 時會？**
- [ ] 當作 0 計算
- [x] 忽略 NULL
- [ ] 整列變 NULL
- [ ] 報錯

> 解析：多數彙總函式（除 COUNT(*) 外）會忽略 NULL。

**3. `SUM(price)` 在沒有任何資料列時回傳？**
- [ ] 0
- [x] NULL
- [ ] 1
- [ ] 空字串

> 解析：空集合的 SUM 回傳 NULL；需要 0 時可用 `COALESCE(SUM(price), 0)`。

**4. `SELECT city, COUNT(*) FROM members GROUP BY city` 會回傳幾種資料列？**
- [ ] 與會員數相同
- [x] 每個城市一列
- [ ] 固定一列
- [ ] 零列

> 解析：`GROUP BY` 讓每個不同的 city 值產生一列。

**5. 下列哪個函式可把 NULL 轉成預設值？**
- [x] IFNULL／COALESCE
- [ ] UPPER
- [ ] LENGTH
- [ ] ROUND

> 解析：`COALESCE`（SQLite 另有 `IFNULL`）可補預設值。

**6. `SELECT category, COUNT(*), name FROM books GROUP BY category` 的問題是？**
- [ ] 少了 WHERE
- [x] `name` 未分組也未彙總，結果不可預期
- [ ] 不能用中文
- [ ] 一定要加 LIMIT

> 解析：未出現在 GROUP BY 且未被彙總的欄位，其值無明確定義。

**7. `strftime('%Y', joined_at)` 的用途是？**
- [x] 取出年份
- [ ] 格式化金額
- [ ] 計算字串長度
- [ ] 轉大寫

> 解析：SQLite 的 `strftime` 可從日期字串抽取年、月、日等部分。

**8. 要在分組之後再排除某些組別，應使用？**
- [ ] WHERE
- [x] HAVING
- [ ] DISTINCT
- [ ] OFFSET

> 解析：`HAVING` 專門過濾分組結果。

**9. SQL 查詢子句的常見執行順序是？**
- [ ] SELECT → FROM → WHERE
- [x] FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
- [ ] ORDER BY 最先
- [ ] LIMIT 最先

> 解析：理解執行順序有助於判斷條件該寫在 WHERE 還是 HAVING。

**10. `ROUND(AVG(price), 2)` 的意義是？**
- [x] 取平均價並四捨五入到小數兩位
- [ ] 把價格除以 2
- [ ] 取前兩名
- [ ] 計算兩倍平均

> 解析：`ROUND(值, 2)` 四捨五入至小數第二位。
:::
