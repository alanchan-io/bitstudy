---
title: '子查询、CTE 与检视表'
order: 7
level: 2
minutes: 22
summary: '用 IN、EXISTS 与纯量子查询表达复杂条件，用 WITH 让多步骤查询清晰可读，并用 VIEW 封装常用逻辑。'
---

:::note[📌 本章重点]
有些问题需要先算出一个答案，再用它去查另一批资料。子查询、CTE 与检视表，就是把「先算一步」写得干净俐落的三种工具。
:::

## 7-1 IN、EXISTS 与纯量子查询

**子查询（subquery）**是包在另一个 SQL 里的 `SELECT`。依回传形式分三种：

| 类型 | 回传 | 常见搭配 |
| --- | --- | --- |
| 纯量子查询 | 单列单栏 | `=`、`>`、`<` |
| 多行子查询 | 多列单栏 | `IN`、`NOT IN`、`ANY`、`ALL` |
| 存在性子查询 | 是否有列 | `EXISTS`、`NOT EXISTS` |

```sql
-- 找出定價高於平均定價的書（純量子查詢）
SELECT title, price FROM books
WHERE price > (SELECT AVG(price) FROM books);

-- 找出曾經下過訂單的會員（EXISTS）
SELECT name FROM members AS m
WHERE EXISTS (SELECT 1 FROM orders AS o WHERE o.member_id = m.id);
```

:::warning[⚠️ 常见错误]
`NOT IN` 遇到子查询回传值含 `NULL` 时，结果会是空集合（因为 `x NOT IN (1, NULL)` 不是真）。这类「找不存在」的需求，优先改用 `NOT EXISTS`，语意更安全可靠。
:::

:::example[📝 例题 1：找出高于平均的书]
**题目：**写出查询：列出定价高于全店平均定价的书名与价格。

**步骤：**

1. 先用 `(SELECT AVG(price) FROM books)` 算出平均。
2. 外层 `WHERE price > (...)` 逐列比较。
3. 纯量子查询 must 只回传一个值，否则执行时会报错。

**解答：**

```sql
SELECT title, price FROM books
WHERE price > (SELECT AVG(price) FROM books);
```
:::

:::example[📝 例题 2：EXISTS 与 NOT IN 的陷阱]
**题目：**`orders.member_id` 有些列为 NULL，为什么『找没下过单的会员』不建议用 `NOT IN (SELECT member_id FROM orders)`？

**步骤：**

1. 子查询结果含 NULL 时，`m.id NOT IN (..., NULL)` 的结果是未知，不会被选中。
2. 可能导致整份查询回传零列。
3. `NOT EXISTS` 只检查「有没有符合列」，不受 NULL 影响。

**解答：**改用 `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.member_id = m.id)`。
:::

:::try[🧪 试试看]
用子查询找出「订单总金额高于所有会员平均订单金额」的会员姓名与其总金额。
:::

:::key[🔑 名词卡]
**子查询**：镶嵌在另一个 `SELECT` 中的查询。**纯量子查询**：只回传单一值的子查询，可用于比较运算子。** EXISTS **：检查子查询是否至少回传一列，适合存在性判断。
:::

:::quiz[🧠 小测 7-1]
**1. `WHERE price > (SELECT AVG(price) FROM books)` 中的子查询回传？**
- [ ] 多列多栏
- [x] 单列单栏
- [ ] 零列
- [ ] 整张表

> 解析：`AVG` 不搭配 GROUP BY 时回传单一汇总值，属纯量子查询。

**2. 子查询回传多列时，哪个运算子不适用？**
- [ ] IN
- [ ] EXISTS
- [x] `=`（直接等号比较）
- [ ] ANY

> 解析：等号只能与单一值比较，多列须改用 `IN` 或 `ANY` 等。

**3. 子查询可能含 NULL 时，『找不存在』应优先使用？**
- [ ] NOT IN
- [x] NOT EXISTS
- [ ] COUNT(*)
- [ ] DISTINCT

> 解析：`NOT EXISTS` 不受子查询中的 NULL 干扰，语意更稳健。
:::

## 7-2 WITH 语法：可读性更高的 CTE

**CTE（Common Table Expression，通用表格运算式）**用 `WITH 名稱 AS (SELECT ...)` 先定义一个暂时结果，再在接下来的查询中像表格一样使用它：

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

CTE 只在这一道语句期间存在，不会建立永久表格。它需要 SQLite 3.8.3+、PostgreSQL 8.4+、MySQL 8+。相较于层层套叠的子查询，CTE **由上往下阅读**，也方便在同一道语句重复引用同一个中间结果。

:::example[📝 例题 1：改写巢状子查询为 CTE]
**题目：**把『先算每位会员订单总额，再找出总额前 3 名』改写成 CTE。

**步骤：**

1. 第一个 CTE `spending` 依 `member_id` 分组求 `SUM(total)`。
2. 外层 `SELECT` 从 `spending` 取资料，join `members` 拿姓名。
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

:::example[📝 例题 2：串接多个 CTE]
**题目：**需要先用一个 CTE 筛出 2026 年订单，再用另一个 CTE 算各会员总额，如何组织？

**步骤：**

1. `WITH recent AS (...), totals AS (SELECT ... FROM recent ...)`，以逗号分隔多个 CTE。

**解答：**`WITH recent AS (...), totals AS (...) SELECT * FROM totals;`，第二个 CTE 可直接参照第一个，阅读顺序清楚。
:::

:::try[🧪 试试看]
把上一节『高于平均定价的书』改写成 CTE：先用 CTE 算出 `AVG(price)`，再与 `books` 比较。
:::

:::key[🔑 名词卡]
**CTE **：`WITH` 定义的暂时命名结果，仅在单一语句内有效。**可读性**：CTE 让多步骤计算由上而下展开，不必由内而外拆读巢状子查询。
:::

:::quiz[🧠 小测 7-2]
**1. CTE 的生命周期是？**
- [ ] 永久存在于数据库
- [x] 只在该道 SQL 语句执行期间
- [ ] 直到数据库重启
- [ ] 直到手动 DROP

> 解析：`WITH` 建立的暂时结果只在该次查询有效，不会写入磁碟成为表格。

**2. 定义多个 CTE 时，使用什么分隔？**
- [ ] 分号
- [x] 逗号
- [ ] AND
- [ ] UNION

> 解析：语法为 `WITH a AS (...), b AS (...) SELECT ...`。

**3. CTE 相较于巢状子查询的主要优点是？**
- [ ] 一定执行更快
- [x] 由上而下阅读、方便重复引用
- [ ] 可省略 SELECT
- [ ] 不需要 FROM

> 解析：CTE 主要的价值是组织与可读性；性能仍需看执行计画。
:::

## 7-3 VIEW：把常用查询存成虚拟表

如果某道查询每天都要用，可以用 `CREATE VIEW` 把它存成**检视表（view）**：

```sql
CREATE VIEW v_book_stock AS
SELECT category, COUNT(*) AS titles, SUM(stock) AS copies
FROM books
GROUP BY category;
```

之后只要 `SELECT * FROM v_book_stock;` 就能取得结果，就像查一张真实表一样。 View **不存放资料副本**，每次查询时才动态执行背后的 `SELECT`，因此底层资料更新后，View 永远看到最新结果。

| 比较 | VIEW | 实际数据表 |
| --- | --- | --- |
| 是否存放资料 | 否，只存定义 | 是 |
| 底层更新后 | 立即反映 | 需自行更新 |
| 可用来简化权限 | 可只公开部分栏位 | 需栏位级权限 |
| 适合场景 | 固定报表、简化介面 | 长期保存资料 |

:::example[📝 例题 1：建立并查询检视表]
**题目：**建立 `v_member_orders` 检视表，显示每位会员的姓名与订单笔数（含 0 笔），并查询它。

**步骤：**

1. ZZI47​​ZZ
2. 以 `LEFT JOIN` 保留所有会员，`GROUP BY m.id, m.name`。
3. 之后 `SELECT * FROM v_member_orders ORDER BY orders DESC;`

**解答：**View 随时反映 `members` 与 `orders` 的最新状态，不需手动同步。
:::

:::example[📝 例题 2：View 与数据表更新差异]
**题目：**把 `books` 的一笔 `stock` 加 1 后，`v_book_stock` 需要重建吗？

**步骤：**

1. View 只储存 SQL 定义，没有资料副本。
2. 每次 `SELECT` View 时，数据库会重新执行其内部查询。
3. 因此会立即看到加 1 后的总册数。

**解答：**不需要重建，View 自动呈现最新结果。
:::

:::try[🧪 试试看]
建立一个 `v_cheap_books` 检视表，只暴露 `title` 与 `price` 两栏且限价格低于 150，并说明它如何兼顾简化查询与权限。
:::

:::key[🔑 名词卡]
**检视表（VIEW）**：以 `SELECT` 定义的虚拟表，只存定义不存资料。** CREATE VIEW **：建立检视表的指令。** DROP VIEW **：移除检视表定义（不影响底层资料）。
:::

:::quiz[🧠 小测 7-3]
**1. VIEW 是否会另外存放一份资料副本？**
- [ ] 会，且需手动同步
- [x] 不会，只存查询定义
- [ ] 只存主键
- [ ] 只存索引

> 解析：VIEW 是虚拟表，查询时才执行其定义的 `SELECT`。

**2. 建立检视表使用哪个指令？**
- [ ] CREATE TABLE
- [x] CREATE VIEW
- [ ] MAKE VIEW
- [ ] INSERT VIEW

> 解析：语法为 `CREATE VIEW 名稱 AS SELECT ...`。

**3. View 常用于哪一项实务用途？**
- [ ] 永久备份资料
- [x] 封装常用查询并限制可见栏位
- [ ] 取代主键
- [ ] 加速所有写入

> 解析：View 可简化复杂报表，也可只对外公开部分栏位与列。
:::

:::challenge[🔥 挑战题]
为书店建立两个 CTE 与一个 VIEW：① CTE 算出每位会员的订单总额；② CTE 找出总额高于平均的会员；③ View 封装『各分类书种数与总库存』，并写出查询 View 的语句。
:::

:::exam[🏆 大测：第 7 章]
**1. 子查询可以出现在下列哪个位置？**
- [ ] SELECT 栏位清单
- [ ] WHERE 条件
- [ ] FROM 之后当作来源
- [x] 以上皆可

> 解析：子查询可出现在 SELECT、WHERE、FROM（衍生表）等多处。

**2. `IN (SELECT ...)` 对子查询的要求是？**
- [ ] 回传单一值
- [x] 回传单栏多列的值清单
- [ ] 回传整张表
- [ ] 不可含 WHERE

> 解析：`IN` 用来比对一组值，子查询应回传单栏多列。

**3. `EXISTS (SELECT 1 FROM ...)` 关注的是？**
- [ ] 子查询回传的数字
- [x] 子查询是否至少有一列
- [ ] 栏位总数
- [ ] 平均数

> 解析：`EXISTS` 只判断有无符合列，不关心回传的实际栏值。

**4. 哪个关键字用来定义 CTE？**
- [x] WITH
- [ ] VIEW
- [ ] USING
- [ ] TEMP

> 解析：语法为 `WITH name AS (SELECT ...)`。

**5. CTE 可以在同一道语句中被引用多次吗？**
- [ ] 不可以
- [x] 可以
- [ ] 只能引用一次
- [ ] 只能引用主键

> 解析：CTE 在该语句内可多次参照，有利于重复使用中间结果。

**6. `CREATE VIEW` 之后，底层资料变动时 View 的结果？**
- [ ] 需手动 REFRESH
- [x] 立即反映最新资料
- [ ] 永远不变
- [ ] 变成 NULL

> 解析：View 不存资料，每次查询都重新执行定义。

**7. `DROP VIEW v` 会不会删除底层数据表的资料？**
- [ ] 会全删
- [x] 不会，只移除 View 定义
- [ ] 只删主键
- [ ] 只删一列

> 解析：`DROP VIEW` 只移除检视表定义，不影响底层表。

**8. 想避免 `NOT IN` 因 NULL 得出空结果，应改用？**
- [x] NOT EXISTS
- [ ] NOT LIKE
- [ ] NOT BETWEEN
- [ ] NOT ORDER

> 解析：`NOT EXISTS` 以列是否存在判断，不受 NULL 值干扰。

**9. 纯量子查询若意外回传两列，会发生？**
- [ ] 自动取第一列
- [x] 执行时报错
- [ ] 回传 NULL
- [ ] 自动加 DISTINCT

> 解析：纯量子查询要求单列单栏，多列会触发执行错误。

**10. 下列哪项不是 VIEW 的适用情境？**
- [ ] 简化常用报表
- [ ] 限制对外可见的栏位
- [x] 长期存放事务明细的实际资料
- [ ] 统一计算逻辑

> 解析：实际资料应存放在数据表，View 是虚拟的查询封装。
:::
