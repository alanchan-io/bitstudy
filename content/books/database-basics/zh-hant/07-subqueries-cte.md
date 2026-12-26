---
title: '子查詢、CTE 與檢視表'
order: 7
level: 2
minutes: 22
summary: '用 IN、EXISTS 與純量子查詢表達複雜條件，用 WITH 讓多步驟查詢清晰可讀，並用 VIEW 封裝常用邏輯。'
---

:::note[📌 本章重點]
有些問題需要先算出一個答案，再用它去查另一批資料。子查詢、CTE 與檢視表，就是把「先算一步」寫得乾淨俐落的三種工具。
:::

## 7-1 IN、EXISTS 與純量子查詢

**子查詢（subquery）**是包在另一個 SQL 裡的 `SELECT`。依回傳形式分三種：

| 類型 | 回傳 | 常見搭配 |
| --- | --- | --- |
| 純量子查詢 | 單列單欄 | `=`、`>`、`<` |
| 多行子查詢 | 多列單欄 | `IN`、`NOT IN`、`ANY`、`ALL` |
| 存在性子查詢 | 是否有列 | `EXISTS`、`NOT EXISTS` |

```sql
-- 找出定價高於平均定價的書（純量子查詢）
SELECT title, price FROM books
WHERE price > (SELECT AVG(price) FROM books);

-- 找出曾經下過訂單的會員（EXISTS）
SELECT name FROM members AS m
WHERE EXISTS (SELECT 1 FROM orders AS o WHERE o.member_id = m.id);
```

:::warning[⚠️ 常見錯誤]
`NOT IN` 遇到子查詢回傳值含 `NULL` 時，結果會是空集合（因為 `x NOT IN (1, NULL)` 不是真）。這類「找不存在」的需求，優先改用 `NOT EXISTS`，語意更安全可靠。
:::

:::example[📝 例題 1：找出高於平均的書]
**題目：**寫出查詢：列出定價高於全店平均定價的書名與價格。

**步驟：**

1. 先用 `(SELECT AVG(price) FROM books)` 算出平均。
2. 外層 `WHERE price > (...)` 逐列比較。
3. 純量子查詢 must 只回傳一個值，否則執行時會報錯。

**解答：**

```sql
SELECT title, price FROM books
WHERE price > (SELECT AVG(price) FROM books);
```
:::

:::example[📝 例題 2：EXISTS 與 NOT IN 的陷阱]
**題目：**`orders.member_id` 有些列為 NULL，為什麼『找沒下過單的會員』不建議用 `NOT IN (SELECT member_id FROM orders)`？

**步驟：**

1. 子查詢結果含 NULL 時，`m.id NOT IN (..., NULL)` 的結果是未知，不會被選中。
2. 可能導致整份查詢回傳零列。
3. `NOT EXISTS` 只檢查「有沒有符合列」，不受 NULL 影響。

**解答：**改用 `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.member_id = m.id)`。
:::

:::try[🧪 試試看]
用子查詢找出「訂單總金額高於所有會員平均訂單金額」的會員姓名與其總金額。
:::

:::key[🔑 名詞卡]
**子查詢**：鑲嵌在另一個 `SELECT` 中的查詢。**純量子查詢**：只回傳單一值的子查詢，可用於比較運算子。**EXISTS**：檢查子查詢是否至少回傳一列，適合存在性判斷。
:::

:::quiz[🧠 小測 7-1]
**1. `WHERE price > (SELECT AVG(price) FROM books)` 中的子查詢回傳？**
- [ ] 多列多欄
- [x] 單列單欄
- [ ] 零列
- [ ] 整張表

> 解析：`AVG` 不搭配 GROUP BY 時回傳單一彙總值，屬純量子查詢。

**2. 子查詢回傳多列時，哪個運算子不適用？**
- [ ] IN
- [ ] EXISTS
- [x] `=`（直接等號比較）
- [ ] ANY

> 解析：等號只能與單一值比較，多列須改用 `IN` 或 `ANY` 等。

**3. 子查詢可能含 NULL 時，『找不存在』應優先使用？**
- [ ] NOT IN
- [x] NOT EXISTS
- [ ] COUNT(*)
- [ ] DISTINCT

> 解析：`NOT EXISTS` 不受子查詢中的 NULL 幹擾，語意更穩健。
:::

## 7-2 WITH 語法：可讀性更高的 CTE

**CTE（Common Table Expression，通用表格運算式）**用 `WITH 名稱 AS (SELECT ...)` 先定義一個暫時結果，再在接下來的查詢中像表格一樣使用它：

```sql
WITH monthly AS (
  SELECT substr(created_at, 1, 7) AS month,
         SUM(total) AS revenue
  FROM orders
  GROUP BY substr(created_at, 1, 7)
)
SELECT month, revenue
FROM monthly
WHERE revenue >= 1000
ORDER BY month;
```

CTE 只在這一道語句期間存在，不會建立永久表格。它需要 SQLite 3.8.3+、PostgreSQL 8.4+、MySQL 8+。相較於層層套疊的子查詢，CTE **由上往下閱讀**，也方便在同一道語句重複引用同一個中間結果。

:::example[📝 例題 1：改寫巢狀子查詢為 CTE]
**題目：**把『先算每位會員訂單總額，再找出總額前 3 名』改寫成 CTE。

**步驟：**

1. 第一個 CTE `spending` 依 `member_id` 分組求 `SUM(total)`。
2. 外層 `SELECT` 從 `spending` 取資料，join `members` 拿姓名。
3. 加上 `ORDER BY total_spent DESC LIMIT 3`。

**解答：**

```sql
WITH spending AS (
  SELECT member_id, SUM(total) AS s FROM orders GROUP BY member_id
)
SELECT m.name, s.s FROM spending AS s
JOIN members AS m ON m.id = s.member_id
ORDER BY s.s DESC LIMIT 3;
```
:::

:::example[📝 例題 2：串接多個 CTE]
**題目：**需要先用一個 CTE 篩出 2026 年訂單，再用另一個 CTE 算各會員總額，如何組織？

**步驟：**

1. `WITH recent AS (...), totals AS (SELECT ... FROM recent ...)`，以逗號分隔多個 CTE。

**解答：**`WITH recent AS (...), totals AS (...) SELECT * FROM totals;`，第二個 CTE 可直接參照第一個，閱讀順序清楚。
:::

:::try[🧪 試試看]
把上一節『高於平均定價的書』改寫成 CTE：先用 CTE 算出 `AVG(price)`，再與 `books` 比較。
:::

:::key[🔑 名詞卡]
**CTE**：`WITH` 定義的暫時命名結果，僅在單一語句內有效。**可讀性**：CTE 讓多步驟計算由上而下展開，不必由內而外拆讀巢狀子查詢。
:::

:::quiz[🧠 小測 7-2]
**1. CTE 的生命週期是？**
- [ ] 永久存在於資料庫
- [x] 只在該道 SQL 語句執行期間
- [ ] 直到資料庫重啟
- [ ] 直到手動 DROP

> 解析：`WITH` 建立的暫時結果只在該次查詢有效，不會寫入磁碟成為表格。

**2. 定義多個 CTE 時，使用什麼分隔？**
- [ ] 分號
- [x] 逗號
- [ ] AND
- [ ] UNION

> 解析：語法為 `WITH a AS (...), b AS (...) SELECT ...`。

**3. CTE 相較於巢狀子查詢的主要優點是？**
- [ ] 一定執行更快
- [x] 由上而下閱讀、方便重複引用
- [ ] 可省略 SELECT
- [ ] 不需要 FROM

> 解析：CTE 主要的價值是組織與可讀性；效能仍需看執行計畫。
:::

## 7-3 VIEW：把常用查詢存成虛擬表

如果某道查詢每天都要用，可以用 `CREATE VIEW` 把它存成**檢視表（view）**：

```sql
CREATE VIEW v_book_stock AS
SELECT category, COUNT(*) AS titles, SUM(stock) AS copies
FROM books
GROUP BY category;
```

之後只要 `SELECT * FROM v_book_stock;` 就能取得結果，就像查一張真實表一樣。View **不存放資料副本**，每次查詢時才動態執行背後的 `SELECT`，因此底層資料更新後，View 永遠看到最新結果。

| 比較 | VIEW | 實際資料表 |
| --- | --- | --- |
| 是否存放資料 | 否，只存定義 | 是 |
| 底層更新後 | 立即反映 | 需自行更新 |
| 可用來簡化權限 | 可只公開部分欄位 | 需欄位級權限 |
| 適合場景 | 固定報表、簡化介面 | 長期保存資料 |

:::example[📝 例題 1：建立並查詢檢視表]
**題目：**建立 `v_member_orders` 檢視表，顯示每位會員的姓名與訂單筆數（含 0 筆），並查詢它。

**步驟：**

1. `CREATE VIEW v_member_orders AS SELECT m.name, COUNT(o.id) AS orders ...`
2. 以 `LEFT JOIN` 保留所有會員，`GROUP BY m.id, m.name`。
3. 之後 `SELECT * FROM v_member_orders ORDER BY orders DESC;`

**解答：**View 隨時反映 `members` 與 `orders` 的最新狀態，不需手動同步。
:::

:::example[📝 例題 2：View 與資料表更新差異]
**題目：**把 `books` 的一筆 `stock` 加 1 後，`v_book_stock` 需要重建嗎？

**步驟：**

1. View 只儲存 SQL 定義，沒有資料副本。
2. 每次 `SELECT` View 時，資料庫會重新執行其內部查詢。
3. 因此會立即看到加 1 後的總冊數。

**解答：**不需要重建，View 自動呈現最新結果。
:::

:::try[🧪 試試看]
建立一個 `v_cheap_books` 檢視表，只暴露 `title` 與 `price` 兩欄且限價格低於 150，並說明它如何兼顧簡化查詢與權限。
:::

:::key[🔑 名詞卡]
**檢視表（VIEW）**：以 `SELECT` 定義的虛擬表，只存定義不存資料。**CREATE VIEW**：建立檢視表的指令。**DROP VIEW**：移除檢視表定義（不影響底層資料）。
:::

:::quiz[🧠 小測 7-3]
**1. VIEW 是否會另外存放一份資料副本？**
- [ ] 會，且需手動同步
- [x] 不會，只存查詢定義
- [ ] 只存主鍵
- [ ] 只存索引

> 解析：VIEW 是虛擬表，查詢時才執行其定義的 `SELECT`。

**2. 建立檢視表使用哪個指令？**
- [ ] CREATE TABLE
- [x] CREATE VIEW
- [ ] MAKE VIEW
- [ ] INSERT VIEW

> 解析：語法為 `CREATE VIEW 名稱 AS SELECT ...`。

**3. View 常用於哪一項實務用途？**
- [ ] 永久備份資料
- [x] 封裝常用查詢並限制可見欄位
- [ ] 取代主鍵
- [ ] 加速所有寫入

> 解析：View 可簡化複雜報表，也可只對外公開部分欄位與列。
:::

:::challenge[🔥 挑戰題]
為書店建立兩個 CTE 與一個 VIEW：① CTE 算出每位會員的訂單總額；② CTE 找出總額高於平均的會員；③ View 封裝『各分類書種數與總庫存』，並寫出查詢 View 的語句。
:::

:::exam[🏆 大測：第 7 章]
**1. 子查詢可以出現在下列哪個位置？**
- [ ] SELECT 欄位清單
- [ ] WHERE 條件
- [ ] FROM 之後當作來源
- [x] 以上皆可

> 解析：子查詢可出現在 SELECT、WHERE、FROM（衍生表）等多處。

**2. `IN (SELECT ...)` 對子查詢的要求是？**
- [ ] 回傳單一值
- [x] 回傳單欄多列的值清單
- [ ] 回傳整張表
- [ ] 不可含 WHERE

> 解析：`IN` 用來比對一組值，子查詢應回傳單欄多列。

**3. `EXISTS (SELECT 1 FROM ...)` 關注的是？**
- [ ] 子查詢回傳的數字
- [x] 子查詢是否至少有一列
- [ ] 欄位總數
- [ ] 平均數

> 解析：`EXISTS` 只判斷有無符合列，不關心回傳的實際欄值。

**4. 哪個關鍵字用來定義 CTE？**
- [x] WITH
- [ ] VIEW
- [ ] USING
- [ ] TEMP

> 解析：語法為 `WITH name AS (SELECT ...)`。

**5. CTE 可以在同一道語句中被引用多次嗎？**
- [ ] 不可以
- [x] 可以
- [ ] 只能引用一次
- [ ] 只能引用主鍵

> 解析：CTE 在該語句內可多次參照，有利於重複使用中間結果。

**6. `CREATE VIEW` 之後，底層資料變動時 View 的結果？**
- [ ] 需手動 REFRESH
- [x] 立即反映最新資料
- [ ] 永遠不變
- [ ] 變成 NULL

> 解析：View 不存資料，每次查詢都重新執行定義。

**7. `DROP VIEW v` 會不會刪除底層資料表的資料？**
- [ ] 會全刪
- [x] 不會，只移除 View 定義
- [ ] 只刪主鍵
- [ ] 只刪一列

> 解析：`DROP VIEW` 只移除檢視表定義，不影響底層表。

**8. 想避免 `NOT IN` 因 NULL 得出空結果，應改用？**
- [x] NOT EXISTS
- [ ] NOT LIKE
- [ ] NOT BETWEEN
- [ ] NOT ORDER

> 解析：`NOT EXISTS` 以列是否存在判斷，不受 NULL 值幹擾。

**9. 純量子查詢若意外回傳兩列，會發生？**
- [ ] 自動取第一列
- [x] 執行時報錯
- [ ] 回傳 NULL
- [ ] 自動加 DISTINCT

> 解析：純量子查詢要求單列單欄，多列會觸發執行錯誤。

**10. 下列哪項不是 VIEW 的適用情境？**
- [ ] 簡化常用報表
- [ ] 限制對外可見的欄位
- [x] 長期存放交易明細的實際資料
- [ ] 統一計算邏輯

> 解析：實際資料應存放在資料表，View 是虛擬的查詢封裝。
:::
