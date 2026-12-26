---
title: '合并多张表：JOIN 与一对多'
order: 6
level: 2
minutes: 24
summary: '用 INNER JOIN 与 LEFT JOIN 把分散在多张表的资料串起来，并避免合并时的栏位混淆与列数暴增。'
---

:::note[📌 本章重点]
关系型数据库的威力，在于能用一道查询把会员、订单、书本串成完整信息。本章从最直观的 INNER JOIN 开始，再学会保留单边资料的 LEFT JOIN。
:::

## 6-1 INNER JOIN：只取两边都有的资料

`INNER JOIN` 依据两张表共同栏位（通常是主键与外键）配对，只留下**两边都找得到对应**的结果。

```sql
SELECT m.name, o.id AS order_id, o.total
FROM members AS m
INNER JOIN orders AS o ON o.member_id = m.id
ORDER BY o.id;
```

`ON` 写的是「两列如何算配对」；`AS m`、`AS o` 是表格别名，让语句简短且避免同名栏位打架（例如两表都有 `id`）。若忘了加 `ON`，会变成**笛卡儿积**，列数等于两表列数相乘，后果通常是灾难。

:::example[📝 例题 1：串起会员与订单]
**题目：**`members(1, 阿明)`、`members(2, 小美)`；`orders(101, member_id=1, total=250)`、`orders(102, member_id=1, total=180)`。 Inner JOIN 后有几列？

**步骤：**

1. `orders` 的两笔 `member_id` 都是 1，都能配对到阿明。
2. 小美没有订单，不出现在 INNER JOIN 结果。
3. 因此回传两列，均显示阿明，分别对应 101 与 102 两笔订单。

**解答：**2 列：(阿明, 101, 250) 与 (阿明, 102, 180)。
:::

:::example[📝 例题 2：避免同名栏位混淆]
**题目：**`members` 与 `orders` 都有 `id`，为什么要写 `m.name`、`o.id`？

**步骤：**

1. 若只写 `SELECT id`，数据库无法判断要哪一张表的 `id`，会报 ambiguous column 错误。
2. 表格别名加上栏位名称可明确指出来源。
3. `o.id AS order_id` 让结果栏名更易读。

**解答：**以 `m.`、`o.` 限定栏位来源，并用 `AS` 替重名结果栏取别名。
:::

:::try[🧪 试试看]
用 `INNER JOIN` 串接 `books` 与 `order_items`，列出每笔订单明细的书名、数量与小计。
:::

:::key[🔑 名词卡]
**INNER JOIN **：只回传两表皆符合 `ON` 条件的配对列。** ON **：指定两表配对的条件。**表格别名**：`FROM members AS m` 中的 `m`，用来缩短与厘清栏位来源。
:::

:::quiz[🧠 小测 6-1]
**1. `INNER JOIN` 会回传哪一类数据行？**
- [ ] 左表全部列
- [ ] 右表全部列
- [x] 两边都能配对成功的列
- [ ] 两表列数相乘

> 解析：`INNER JOIN` 只保留满足 `ON` 条件的配对。

**2.  `FROM a JOIN b ON a.id = b.a_id` 中，`ON` 的功能是？**
- [ ] 排序结果
- [x] 定义两表如何配对
- [ ] 限制回传栏位
- [ ] 建立索引

> 解析：`ON` 指定 join 的配对条件，通常是外键等于主键。

**3. 忘记写 `ON` 条件的 `JOIN` 会产生？**
- [ ] 零列
- [x] 笛卡儿积（列数相乘）
- [ ] 语法错误
- [ ] 只有第一列

> 解析：缺少配对条件时，左表每一列都会与右表每一列配对，结果急遽膨胀。
:::

## 6-2 LEFT JOIN：保留左边全部资料

有时我们想看「**所有**会员，以及他们各自的订单；没订单的会员也要出现」。这时改用 `LEFT JOIN`（完整名称 `LEFT OUTER JOIN`）：

```sql
SELECT m.name, o.id AS order_id, COALESCE(o.total, 0) AS total
FROM`members`AS m
LEFT JOIN orders AS o ON o.member_id = m.id
ORDER BY m.id, o.id;
```

左表（`members`）的列一定全部保留；右表找不到配对时，右表栏位补 `NULL`。因此要统计「每位会员的订单数」时，`COUNT(o.id)` 才会把没订单的会员算成 0（`COUNT(*)` 则会算成 1，因为左列仍存在）。

:::example[📝 例题 1：找出还没下单的会员]
**题目：**想列出「从未下过订单的会员姓名」，用 `LEFT JOIN` 该如何筛选？

**步骤：**

1. `LEFT JOIN orders` 保留所有会员。
2. 没订单者的 `o.id` 为 NULL。
3. 加 `WHERE o.id IS NULL` 即可挑出这些会员。

**解答：**

```sql
SELECT m.name FROM members AS m
LEFT JOIN orders AS o ON o.member_id = m.id
WHERE o.id IS NULL;
```
:::

:::example[📝 例题 2：计算每位会员的订单数]
**题目：**为什么 ZZI47​​ZZ 后要用 `COUNT(o.id)` 而不是 `COUNT(*)` 来算订单数？

**步骤：**

1. 没订单的会员仍有一列，左表栏位有值。
2. `COUNT(*)` 会把这列算成 1，误以为有一笔订单。
3. `o.id` 为 NULL，`COUNT(o.id)` 忽略 NULL，得 0。

**解答：**应使用 `COUNT(o.id)`，并搭配 `GROUP BY m.id, m.name`。
:::

:::try[🧪 试试看]
列出所有书籍，以及每本书曾被订购的总数量；没有被订购过的书也要显示，数量显示为 0。
:::

:::key[🔑 名词卡]
**LEFT JOIN **：保留左表所有列，右表无配对时以 NULL 补齐。** RIGHT JOIN **：保留右表所有列（可由调整 FROM 顺序改用 LEFT JOIN 表达）。**外连接（OUTER JOIN）**：保留单边未配对列的合并方式统称。
:::

:::quiz[🧠 小测 6-2]
**1. `LEFT JOIN` 中，右表没有符合的列时，右表栏位会是？**
- [ ] 0
- [ ] 空字符串
- [x] NULL
- [ ] 左表的值

> 解析：未配对的右表栏位补 NULL。

**2. 要找出『没有任何订单的会员』，最合适的写法是？**
- [ ] INNER JOIN + WHERE o.id IS NULL
- [x] LEFT JOIN + WHERE o.id IS NULL
- [ ] RIGHT JOIN + WHERE m.id IS NULL
- [ ] CROSS JOIN

> 解析：`LEFT JOIN` 保留全部会员，再以右表主键为 NULL 判断无配对。

**3. `LEFT JOIN` 后统计每位会员订单笔数，应使用？**
- [ ] COUNT(*)
- [x] COUNT(o.id)
- [ ] SUM(m.id)
- [ ] MAX(m.id)

> 解析：`COUNT(o.id)` 忽略右表为 NULL 的未配对列，才能正确得到 0。
:::

## 6-3 别名、自合并与多表串接

一张查询可以串接多张表，也可以**把一张表与自己合并**（self join），例如找出「同一城市的其他会员」或「员工与直属主管」。

```sql
SELECT e.name AS employee, m.name AS manager
FROM staff AS e
LEFT JOIN staff AS m ON e.manager_id = m.id;
```

自合并必须给同一张表两个不同别名，否则栏位无法区分。串接三张表时，则逐次补上 `JOIN` 与 `ON`：

```sql
SELECT m.name, o.id AS order_id, b.title
FROM orders AS o
JOIN members AS m ON m.id = o.member_id
JOIN order_items AS oi ON oi.order_id = o.id
JOIN books AS b ON b.id = oi.book_id;
```

:::tip[💡 小技巧]
合并前先确认「基数」：若右表对同一个左键有多笔，合并后左列会重复出现。若不想重复，先用 `GROUP BY` 或子查询把右表整理成一键一列，再进行 JOIN。
:::

:::example[📝 例题 1：自合并找主管姓名]
**题目：**`staff(id, name, manager_id)`，其中 `manager_id` 指向同表的 `id`。写出列出「员工—主管」的查询。

**步骤：**

1. 同一张表用两个别名：`e`（员工）与 `m`（主管）。
2. `ON e.manager_id = m.id` 把员工的主管编号对应到主管列。
3. 最高主管没有 `manager_id`，用 `LEFT JOIN` 才不会被漏掉。

**解答：**

```sql
SELECT e.name AS employee, m.name AS manager
FROM staff AS e
LEFT JOIN staff AS m ON e.manager_id = m.id;
```
:::

:::example[📝 例题 2：串接四张表]
**题目：**要列出「会员姓名、订单编号、书名、购买数量」，涉及 `members`、`orders`、`order_items`、`books`，如何串接？

**步骤：**

1. 以 `orders` 为中心，向外连到 `members`。
2. 再连 `order_items`（用 `order_id`），最后连 `books`（用 `book_id`）。
3. 每一个 `JOIN` 都要有自己的 `ON` 条件。

**解答：**如本节四表串接范例；键值路径为 `members.id ← orders.member_id`、`orders.id ← order_items.order_id`、`books.id ← order_items.book_id`。
:::

:::try[🧪 试试看]
在 `staff` 表上练习自合并，找出「与自己同一位主管的所有同事」，并体会别名为何不可省略。
:::

:::key[🔑 名词卡]
**自合并（self join）**：把同一张表以两个别名当成两张表来合并。**多表串接**：连续使用多个 `JOIN ... ON ...` 取得分散在多张表的信息。**基数效应**：一对多合并会让「一」端重复出现。
:::

:::quiz[🧠 小测 6-3]
**1. 自合并时为什么一定要使用表格别名？**
- [ ] 为了排序
- [x] 区分同一张表的两个角色
- [ ] 自动建立索引
- [ ] 避免 NULL

> 解析：没有两个不同别名，无法指明 `id` 或 `manager_id` 来自哪个角色。

**2. 串接三张以上数据表时，每个 JOIN 通常需要？**
- [ ] 一个 LIMIT
- [x] 一个 ON 配对条件
- [ ] 一个 GROUP BY
- [ ] 一个 DEFAULT

> 解析：每次合并都要说明配对规则，避免笛卡儿积。

**3. 一对多 JOIN 后，『一』端的数据行会如何？**
- [ ] 永远消失
- [x] 重复出现以对应多端各列
- [ ] 合并成NULL
- [ ] 自动排序

> 解析：一笔父列会与每一笔符合的子列各配成一列，故父列重复。
:::

:::challenge[🔥 挑战题]
设计一个三表查询：列出每位会员姓名、订单编号、订单总额，包含尚未下单的会员（总额显示 0），并依会员编号与订单编号排序。
:::

:::exam[🏆 大测：第 6 章]
**1. `INNER JOIN` 与 `LEFT JOIN` 的主要差别是？**
- [ ] 前者可排序，后者不可
- [x] 前者只留配对列，后者保留左表全部列
- [ ] 前者只能两表，后者只能三表
- [ ] 没有差别

> 解析：`LEFT JOIN` 会保留左表未配对的列，右表栏位填 NULL。

**2. `FROM a AS x JOIN b AS y ON x.id = y.a_id` 中 `x`、`y` 是？**
- [ ] 新栏位
- [x] 表格别名
- [ ] 函式名称
- [ ] 索引名称

> 解析：`AS` 为表格取别名，让查询简洁且避免同名栏位冲突。

**3. `orders` 有 3 笔、`members` 有 5 位，每位会员最多一笔订单且都配对成功，INNER JOIN 有几列？**
- [ ] 5
- [x] 3
- [ ] 15
- [ ] 8

> 解析：只有 3 笔订单能配对，故 INNER JOIN 回传 3 列。

**4. 上述资料改为 LEFT JOIN（members 在左），有几列？**
- [ ] 3
- [x] 5
- [ ] 15
- [ ] 8

> 解析：`LEFT JOIN` 保留 5 位会员，其中 2 位的订单栏位为 NULL。

**5. 要列出『没有订单的会员』，哪个条件最正确？**
- [ ] WHERE o.id = 0
- [x] WHERE o.id IS NULL（搭配 LEFT JOIN）
- [ ] WHERE o.id IS NOT NULL
- [ ] HAVING COUNT(*) > 0

> 解析：LEFT JOIN 未配对时右表主键为 NULL，据此筛选。

**6. 合并后想避免『一』端重复，可先对『多』端做什么？**
- [ ] DELETE
- [x] GROUP BY 整理成一键一列
- [ ] DROP TABLE
- [ ] ORDER BY

> 解析：先把多端压缩成每个键一列，JOIN 后就不会放大列数。

**7. `staff` 表自合并时，两个别名的作用为？**
- [ ] 加快写入
- [x] 区分员工与主管两个角色
- [ ] 自动去重
- [ ] 建立备份

> 解析：自合并必须以不同别名代表同一张表的不同角色。

**8. 在三表串接中，第二个 JOIN 的 `ON` 通常参照？**
- [ ] 任意栏位
- [x] 前两表已出现的键与第三表的键
- [ ] 只参照第一张表的主键
- [ ] 不需要 ON

> 解析：每个 JOIN 都依当前已串接结果与新表的关联键配对。

**9. JOIN 若省略 `ON` 且两表各有 4、6 列，结果有几列？**
- [ ] 10
- [x] 24
- [ ] 4
- [ ] 6

> 解析：笛卡儿积 4 × 6 = 24 列。

**10. 哪种合并最适合『显示所有商品，以及曾被订购的次数（含 0 次）』？**
- [ ] INNER JOIN
- [x] LEFT JOIN（商品在左）
- [ ] RIGHT JOIN（商品在右）
- [ ] CROSS JOIN

> 解析：保留所有商品需用 `LEFT JOIN`，再用 `COUNT(訂單明細.id)` 计算次数。
:::
