---
title: '合併多張表：JOIN 與一對多'
order: 6
level: 2
minutes: 24
summary: '用 INNER JOIN 與 LEFT JOIN 把分散在多張表的資料串起來，並避免合併時的欄位混淆與列數暴增。'
---

:::note[📌 本章重點]
關聯式資料庫的威力，在於能用一道查詢把會員、訂單、書本串成完整資訊。本章從最直觀的 INNER JOIN 開始，再學會保留單邊資料的 LEFT JOIN。
:::

## 6-1 INNER JOIN：只取兩邊都有的資料

`INNER JOIN` 依據兩張表共同欄位（通常是主鍵與外鍵）配對，只留下**兩邊都找得到對應**的結果。

```sql
SELECT m.name, o.id AS order_id, o.total
FROM members AS m
INNER JOIN orders AS o ON o.member_id = m.id
ORDER BY o.id;
```

`ON` 寫的是「兩列如何算配對」；`AS m`、`AS o` 是表格別名，讓語句簡短且避免同名欄位打架（例如兩表都有 `id`）。若忘了加 `ON`，會變成**笛卡兒積**，列數等於兩表列數相乘，後果通常是災難。

:::example[📝 例題 1：串起會員與訂單]
**題目：**`members(1, 阿明)`、`members(2, 小美)`；`orders(101, member_id=1, total=250)`、`orders(102, member_id=1, total=180)`。Inner JOIN 後有幾列？

**步驟：**

1. `orders` 的兩筆 `member_id` 都是 1，都能配對到阿明。
2. 小美沒有訂單，不出現在 INNER JOIN 結果。
3. 因此回傳兩列，均顯示阿明，分別對應 101 與 102 兩筆訂單。

**解答：**2 列：(阿明, 101, 250) 與 (阿明, 102, 180)。
:::

:::example[📝 例題 2：避免同名欄位混淆]
**題目：**`members` 與 `orders` 都有 `id`，為什麼要寫 `m.name`、`o.id`？

**步驟：**

1. 若只寫 `SELECT id`，資料庫無法判斷要哪一張表的 `id`，會報 ambiguous column 錯誤。
2. 表格別名加上欄位名稱可明確指出來源。
3. `o.id AS order_id` 讓結果欄名更易讀。

**解答：**以 `m.`、`o.` 限定欄位來源，並用 `AS` 替重名結果欄取別名。
:::

:::try[🧪 試試看]
用 `INNER JOIN` 串接 `books` 與 `order_items`，列出每筆訂單明細的書名、數量與小計。
:::

:::key[🔑 名詞卡]
**INNER JOIN**：只回傳兩表皆符合 `ON` 條件的配對列。**ON**：指定兩表配對的條件。**表格別名**：`FROM members AS m` 中的 `m`，用來縮短與釐清欄位來源。
:::

:::quiz[🧠 小測 6-1]
**1. `INNER JOIN` 會回傳哪一類資料列？**
- [ ] 左表全部列
- [ ] 右表全部列
- [x] 兩邊都能配對成功的列
- [ ] 兩表列數相乘

> 解析：`INNER JOIN` 只保留滿足 `ON` 條件的配對。

**2.  `FROM a JOIN b ON a.id = b.a_id` 中，`ON` 的功能是？**
- [ ] 排序結果
- [x] 定義兩表如何配對
- [ ] 限制回傳欄位
- [ ] 建立索引

> 解析：`ON` 指定 join 的配對條件，通常是外鍵等於主鍵。

**3. 忘記寫 `ON` 條件的 `JOIN` 會產生？**
- [ ] 零列
- [x] 笛卡兒積（列數相乘）
- [ ] 語法錯誤
- [ ] 只有第一列

> 解析：缺少配對條件時，左表每一列都會與右表每一列配對，結果急遽膨脹。
:::

## 6-2 LEFT JOIN：保留左邊全部資料

有時我們想看「**所有**會員，以及他們各自的訂單；沒訂單的會員也要出現」。這時改用 `LEFT JOIN`（完整名稱 `LEFT OUTER JOIN`）：

```sql
SELECT m.name, o.id AS order_id, COALESCE(o.total, 0) AS total
FROM`members`AS m
LEFT JOIN orders AS o ON o.member_id = m.id
ORDER BY m.id, o.id;
```

左表（`members`）的列一定全部保留；右表找不到配對時，右表欄位補 `NULL`。因此要統計「每位會員的訂單數」時，`COUNT(o.id)` 才會把沒訂單的會員算成 0（`COUNT(*)` 則會算成 1，因為左列仍存在）。

:::example[📝 例題 1：找出還沒下單的會員]
**題目：**想列出「從未下過訂單的會員姓名」，用 `LEFT JOIN` 該如何篩選？

**步驟：**

1. `LEFT JOIN orders` 保留所有會員。
2. 沒訂單者的 `o.id` 為 NULL。
3. 加 `WHERE o.id IS NULL` 即可挑出這些會員。

**解答：**

```sql
SELECT m.name FROM members AS m
LEFT JOIN orders AS o ON o.member_id = m.id
WHERE o.id IS NULL;
```
:::

:::example[📝 例題 2：計算每位會員的訂單數]
**題目：**為什麼 `LEFT JOIN` 後要用 `COUNT(o.id)` 而不是 `COUNT(*)` 來算訂單數？

**步驟：**

1. 沒訂單的會員仍有一列，左表欄位有值。
2. `COUNT(*)` 會把這列算成 1，誤以為有一筆訂單。
3. `o.id` 為 NULL，`COUNT(o.id)` 忽略 NULL，得 0。

**解答：**應使用 `COUNT(o.id)`，並搭配 `GROUP BY m.id, m.name`。
:::

:::try[🧪 試試看]
列出所有書籍，以及每本書曾被訂購的總數量；沒有被訂購過的書也要顯示，數量顯示為 0。
:::

:::key[🔑 名詞卡]
**LEFT JOIN**：保留左表所有列，右表無配對時以 NULL 補齊。**RIGHT JOIN**：保留右表所有列（可由調整 FROM 順序改用 LEFT JOIN 表達）。**外連接（OUTER JOIN）**：保留單邊未配對列的合併方式統稱。
:::

:::quiz[🧠 小測 6-2]
**1. `LEFT JOIN` 中，右表沒有符合的列時，右表欄位會是？**
- [ ] 0
- [ ] 空字串
- [x] NULL
- [ ] 左表的值

> 解析：未配對的右表欄位補 NULL。

**2. 要找出『沒有任何訂單的會員』，最合適的寫法是？**
- [ ] INNER JOIN + WHERE o.id IS NULL
- [x] LEFT JOIN + WHERE o.id IS NULL
- [ ] RIGHT JOIN + WHERE m.id IS NULL
- [ ] CROSS JOIN

> 解析：`LEFT JOIN` 保留全部會員，再以右表主鍵為 NULL 判斷無配對。

**3. `LEFT JOIN` 後統計每位會員訂單筆數，應使用？**
- [ ] COUNT(*)
- [x] COUNT(o.id)
- [ ] SUM(m.id)
- [ ] MAX(m.id)

> 解析：`COUNT(o.id)` 忽略右表為 NULL 的未配對列，才能正確得到 0。
:::

## 6-3 別名、自合併與多表串接

一張查詢可以串接多張表，也可以**把一張表與自己合併**（self join），例如找出「同一城市的其他會員」或「員工與直屬主管」。

```sql
SELECT e.name AS employee, m.name AS manager
FROM staff AS e
LEFT JOIN staff AS m ON e.manager_id = m.id;
```

自合併必須給同一張表兩個不同別名，否則欄位無法區分。串接三張表時，則逐次補上 `JOIN` 與 `ON`：

```sql
SELECT m.name, o.id AS order_id, b.title
FROM orders AS o
JOIN members AS m ON m.id = o.member_id
JOIN order_items AS oi ON oi.order_id = o.id
JOIN books AS b ON b.id = oi.book_id;
```

:::tip[💡 小技巧]
合併前先確認「基數」：若右表對同一個左鍵有多筆，合併後左列會重複出現。若不想重複，先用 `GROUP BY` 或子查詢把右表整理成一鍵一列，再進行 JOIN。
:::

:::example[📝 例題 1：自合併找主管姓名]
**題目：**`staff(id, name, manager_id)`，其中 `manager_id` 指向同表的 `id`。寫出列出「員工—主管」的查詢。

**步驟：**

1. 同一張表用兩個別名：`e`（員工）與 `m`（主管）。
2. `ON e.manager_id = m.id` 把員工的主管編號對應到主管列。
3. 最高主管沒有 `manager_id`，用 `LEFT JOIN` 纔不會被漏掉。

**解答：**

```sql
SELECT e.name AS employee, m.name AS manager
FROM staff AS e
LEFT JOIN staff AS m ON e.manager_id = m.id;
```
:::

:::example[📝 例題 2：串接四張表]
**題目：**要列出「會員姓名、訂單編號、書名、購買數量」，涉及 `members`、`orders`、`order_items`、`books`，如何串接？

**步驟：**

1. 以 `orders` 為中心，向外連到 `members`。
2. 再連 `order_items`（用 `order_id`），最後連 `books`（用 `book_id`）。
3. 每一個 `JOIN` 都要有自己的 `ON` 條件。

**解答：**如本節四表串接範例；鍵值路徑為 `members.id ← orders.member_id`、`orders.id ← order_items.order_id`、`books.id ← order_items.book_id`。
:::

:::try[🧪 試試看]
在 `staff` 表上練習自合併，找出「與自己同一位主管的所有同事」，並體會別名為何不可省略。
:::

:::key[🔑 名詞卡]
**自合併（self join）**：把同一張表以兩個別名當成兩張表來合併。**多表串接**：連續使用多個 `JOIN ... ON ...` 取得分散在多張表的資訊。**基數效應**：一對多合併會讓「一」端重複出現。
:::

:::quiz[🧠 小測 6-3]
**1. 自合併時為什麼一定要使用表格別名？**
- [ ] 為了排序
- [x] 區分同一張表的兩個角色
- [ ] 自動建立索引
- [ ] 避免 NULL

> 解析：沒有兩個不同別名，無法指明 `id` 或 `manager_id` 來自哪個角色。

**2. 串接三張以上資料表時，每個 JOIN 通常需要？**
- [ ] 一個 LIMIT
- [x] 一個 ON 配對條件
- [ ] 一個 GROUP BY
- [ ] 一個 DEFAULT

> 解析：每次合併都要說明配對規則，避免笛卡兒積。

**3. 一對多 JOIN 後，『一』端的資料列會如何？**
- [ ] 永遠消失
- [x] 重複出現以對應多端各列
- [ ] 合併成NULL
- [ ] 自動排序

> 解析：一筆父列會與每一筆符合的子列各配成一列，故父列重複。
:::

:::challenge[🔥 挑戰題]
設計一個三表查詢：列出每位會員姓名、訂單編號、訂單總額，包含尚未下單的會員（總額顯示 0），並依會員編號與訂單編號排序。
:::

:::exam[🏆 大測：第 6 章]
**1. `INNER JOIN` 與 `LEFT JOIN` 的主要差別是？**
- [ ] 前者可排序，後者不可
- [x] 前者只留配對列，後者保留左表全部列
- [ ] 前者只能兩表，後者只能三表
- [ ] 沒有差別

> 解析：`LEFT JOIN` 會保留左表未配對的列，右表欄位填 NULL。

**2. `FROM a AS x JOIN b AS y ON x.id = y.a_id` 中 `x`、`y` 是？**
- [ ] 新欄位
- [x] 表格別名
- [ ] 函式名稱
- [ ] 索引名稱

> 解析：`AS` 為表格取別名，讓查詢簡潔且避免同名欄位衝突。

**3. `orders` 有 3 筆、`members` 有 5 位，每位會員最多一筆訂單且都配對成功，INNER JOIN 有幾列？**
- [ ] 5
- [x] 3
- [ ] 15
- [ ] 8

> 解析：只有 3 筆訂單能配對，故 INNER JOIN 回傳 3 列。

**4. 上述資料改為 LEFT JOIN（members 在左），有幾列？**
- [ ] 3
- [x] 5
- [ ] 15
- [ ] 8

> 解析：`LEFT JOIN` 保留 5 位會員，其中 2 位的訂單欄位為 NULL。

**5. 要列出『沒有訂單的會員』，哪個條件最正確？**
- [ ] WHERE o.id = 0
- [x] WHERE o.id IS NULL（搭配 LEFT JOIN）
- [ ] WHERE o.id IS NOT NULL
- [ ] HAVING COUNT(*) > 0

> 解析：LEFT JOIN 未配對時右表主鍵為 NULL，據此篩選。

**6. 合併後想避免『一』端重複，可先對『多』端做什麼？**
- [ ] DELETE
- [x] GROUP BY 整理成一鍵一列
- [ ] DROP TABLE
- [ ] ORDER BY

> 解析：先把多端壓縮成每個鍵一列，JOIN 後就不會放大列數。

**7. `staff` 表自合併時，兩個別名的作用為？**
- [ ] 加快寫入
- [x] 區分員工與主管兩個角色
- [ ] 自動去重
- [ ] 建立備份

> 解析：自合併必須以不同別名代表同一張表的不同角色。

**8. 在三表串接中，第二個 JOIN 的 `ON` 通常參照？**
- [ ] 任意欄位
- [x] 前兩表已出現的鍵與第三表的鍵
- [ ] 只參照第一張表的主鍵
- [ ] 不需要 ON

> 解析：每個 JOIN 都依當前已串接結果與新表的關聯鍵配對。

**9. JOIN 若省略 `ON` 且兩表各有 4、6 列，結果有幾列？**
- [ ] 10
- [x] 24
- [ ] 4
- [ ] 6

> 解析：笛卡兒積 4 × 6 = 24 列。

**10. 哪種合併最適合『顯示所有商品，以及曾被訂購的次數（含 0 次）』？**
- [ ] INNER JOIN
- [x] LEFT JOIN（商品在左）
- [ ] RIGHT JOIN（商品在右）
- [ ] CROSS JOIN

> 解析：保留所有商品需用 `LEFT JOIN`，再用 `COUNT(訂單明細.id)` 計算次數。
:::
