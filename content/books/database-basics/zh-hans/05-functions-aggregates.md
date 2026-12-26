---
title: '函式、汇总与分组'
order: 5
level: 2
minutes: 22
summary: '用纯量函式整理文字与日期，用 COUNT／SUM／AVG 汇总，再用 GROUP BY 与 HAVING 做出统计报表。'
---

:::note[📌 本章重点]
一笔一笔看资料是「查询」，把多笔资料整理成数字是「分析」。本章学会将明细转成有意义的报表。
:::

## 5-1 常用纯量函式与 CASE

**纯量函式（scalar function）**对每一列逐笔计算，回传一个值。常用族系包括：

| 类别 | 函式 | 范例 |
| --- | --- | --- |
| 文字 | `UPPER`、`LOWER`、`LENGTH`、`TRIM`、`SUBSTR` | `UPPER(name)` |
| 数字 | `ROUND`、`ABS`、`MAX`、`MIN`（多参数） | `ROUND(price * 0.9, 0)` |
| 日期时间 | `DATE`、`strftime` | `strftime('%Y', joined_at)` |
| 空值 | `COALESCE`、`IFNULL` | `COALESCE(phone, '未填')` |

`CASE WHEN ... THEN ... ELSE ... END` 则是 SQL 里的条件分支，常用于分级或标签：

```sql
SELECT title,
       CASE WHEN price >= 300 THEN '高價'
            WHEN price >= 150 THEN '中價'
            ELSE '平價' END AS price_band
FROM books;
```

:::warning[⚠️ 常见错误]
`NULL` 参与任何算术运算结果仍是 `NULL`，例如 `price + discount` 若 `discount` 为 NULL，整栏会变 NULL。用 `COALESCE(discount, 0)` 先给默认值。
:::

:::example[📝 例题 1：combine文字函式]
**题目：**把会员姓名转大写、取出信箱域名，并把空电话显示为『未填』。

**步骤：**

1. `UPPER(name)` 转大写；`SUBSTR(email, INSTR(email, '@') + 1)` 取 `@` 之后的域名。
2. `COALESCE(phone, '未填')` 处理 NULL。
3. 以 `AS` 替三个结果栏位命名。

**解答：**

```sql
SELECT UPPER(name) AS name_up,
       SUBSTR(email, INSTR(email, '@') + 1) AS domain,
       COALESCE(phone, '未填') AS phone
FROM members;
```
:::

:::example[📝 例题 2：用 CASE 做价格分级]
**题目：**依 `price` 把书分成 `>=300 高價`、`150–299 中價`、`<150 平價`，该如何查询？

**步骤：**

1. `CASE WHEN` 由上而下判断，第一个成立就采用。
2. 先判断 `price >= 300`，再判断 `price >= 150`，其余 `ELSE '平價'`。
3. 以 `END AS level` 收尾。

**解答：**如本节 `CASE` 范例所示；条件顺序不可倒置，否则高价书会先落入中价。
:::

:::try[🧪 试试看]
写一道查询，把 `books` 的书名转小写、四舍五入到整数的九折价，并用 `CASE` 标示 `stock = 0` 为『缺货』。
:::

:::key[🔑 名词卡]
**纯量函式**：对单一列单一值计算并回传单一结果的函式。** COALESCE **：回传第一个非 NULL 的参数，常用于补默认值。** CASE **：SQL 的条件运算式。
:::

:::quiz[🧠 小测 5-1]
**1. `COALESCE(phone, '未填')` 在 `phone` 为 NULL 时回传？**
- [ ] NULL
- [x] '未填'
- [ ] 空字符串
- [ ] 报错

> 解析：`COALESCE` 会跳过 NULL，回传第一个非 NULL 的值。

**2. `ROUND(19.567, 2)` 的结果是？**
- [ ] 19.56
- [x] 19.57
- [ ] 20
- [ ] 19.5

> 解析：四舍五入到小数第二位为 19.57。

**3. `CASE WHEN` 的判断顺序是？**
- [ ] 随机
- [x] 由上而下，取第一个成立
- [ ] 由下而上
- [ ] 全部都算再平均

> 解析：由上而下依序判断，命中第一个条件即停止，因此条件顺序很重要。
:::

## 5-2 COUNT、SUM、AVG、MIN、MAX

**汇总函式（aggregate function）**把多列的某个栏位化成一个数字：

| 函式 | 用途 | 注意 |
| --- | --- | --- |
| `COUNT(*)` | 计算数据行数（含 NULL 列） | 最常用 |
| ZZI47​​ZZ | 计算该栏位「非 NULL」的个数 | 会忽略 NULL |
| `SUM(欄位)` | 加总 | 忽略 NULL，全为 NULL 时回传 NULL |
| `AVG(欄位)` | 平均 | 忽略 NULL |
| `MIN` / `MAX` | 最小／最大值 | 可用于数字、文字、日期 |

```sql
SELECT COUNT(*) AS total_books,
       SUM(stock) AS total_stock,
       ROUND(AVG(price), 1) AS avg_price,
       MIN(price) AS cheapest,
       MAX(price) AS priciest
FROM books;
```

:::tip[💡 小技巧]
`COUNT(*)` 与 `COUNT(price)` 的结果可能不同：若某列 `price` 为 NULL，`COUNT(*)` 仍算它，`COUNT(price)` 则不算。要算「有填价格的书有几本」用 `COUNT(price)`。
:::

:::example[📝 例题 1：计算库存总值]
**题目：**要知道书店所有书的「总库存数量」与「库存总价（price × stock 加总）」，该如何写？

**步骤：**

1. `SUM(stock)` 得总库存数量。
2. `SUM(price * stock)` 先逐列算金额再相加。
3. 若 `price` 或 `stock` 可能为 NULL，用 `COALESCE` 补 0。

**解答：**

```sql
SELECT SUM(stock) AS total_copies,
       SUM(price * stock) AS inventory_value
FROM books;
```
:::

:::example[📝 例题 2：COUNT(*) 与 COUNT(栏位)]
**题目：**`members` 有 5 列，其中 2 列 `phone` 为 NULL。 `COUNT(*)` 与 `COUNT(phone)` 各是多少？

**步骤：**

1. `COUNT(*)` 计算列数，不论栏位值，得 5。
2. `COUNT(phone)` 只计非 NULL 的 phone，得 3。
3. 两者相差即为空值笔数。

**解答：**`COUNT(*) = 5`，`COUNT(phone) = 3`。
:::

:::try[🧪 试试看]
在 `books` 上同时算出：总书种数、总册数、平均定价、最高价与最低价，并替每个结果取中文别名。
:::

:::key[🔑 名词卡]
**汇总函式**：将多笔数据行合并计算出单一结果的函式。** COUNT(*)**：计算列数，不忽略任何列。** COUNT(栏位)**：只计算非 NULL 值。
:::

:::quiz[🧠 小测 5-2]
**1. `COUNT(phone)` 会如何处理 NULL？**
- [ ] 算作 0
- [x] 忽略不计
- [ ] 算作 1
- [ ] 报错

> 解析：`COUNT(欄位)` 只计算非 NULL 的值。

**2. 要计算所有书的总库存数，应使用？**
- [ ] COUNT(stock)
- [x] SUM(stock)
- [ ] AVG(stock)
- [ ] MAX(stock)

> 解析：`SUM` 将数值栏位加总。

**3. 若 `books` 没有任何数据行，`COUNT(*)` 回传？**
- [ ] NULL
- [x] 0
- [ ] 1
- [ ] 错误

> 解析：`COUNT(*)` 永远回传整数，空表时为 0；但 `SUM` 在空表时回传 NULL。
:::

## 5-3 GROUP BY 与 HAVING

`GROUP BY 欄位` 会先把资料依该栏位分组，再对每一组个别套用汇总函式。例如「每个城市各有几位会员」：

```sql
SELECT city, COUNT(*) AS members
FROM members
GROUP BY city
ORDER BY members DESC;
```

`WHERE` 在分组**前**过滤列，`HAVING` 在分组**后**过滤组。想找「会员数至少 3 人的城市」：

```sql
SELECT city, COUNT(*) AS members
FROM members
WHERE deleted_at IS NULL
GROUP BY city
HAVING COUNT(*) >= 3
ORDER BY members DESC;
```

:::warning[⚠️ 常见错误]
使用 `GROUP BY` 时，`SELECT` 列出的栏位要嘛出现在 `GROUP BY` 中，要嘛被汇总函式包住。把未分组的 `name` 直接写进 `SELECT` 会得到不可预期的结果（部分数据库直接报错）。
:::

:::example[📝 例题 1：分组统计各分类]
**题目：**`books` 有 `category` 栏位，请列出每个分类的书种数与平均价格。

**步骤：**

1. `GROUP BY category` 依分类分组。
2. `COUNT(*)` 算书种数，`ROUND(AVG(price), 1)` 算平均价。
3. 加 `ORDER BY category` 让报表稳定。

**解答：**

```sql
SELECT category, COUNT(*) AS titles,
       ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category
ORDER BY category;
```
:::

:::example[📝 例题 2：WHERE 与 HAVING 分工]
**题目：**要统计「定价 100 元以上的书」，且只显示「书种数 ≥ 2」的分类，两个条件各该放哪里？

**步骤：**

1. `price >= 100` 是针对单一列，放在分组前的 `WHERE`。
2. `COUNT(*) >= 2` 是针对分组后的结果，放在 `HAVING`。
3. 顺序为 `WHERE → GROUP BY → HAVING → ORDER BY`。

**解答：**

```sql
SELECT category, COUNT(*) AS n FROM books
WHERE price >= 100
GROUP BY category
HAVING COUNT(*) >= 2;
```
:::

:::try[🧪 试试看]
查询 `orders` 表：依 `member_id` 分组，列出每位会员的订单笔数与总金额，只显示总金额超过 1000 的会员，并依总金额由高到低排序。
:::

:::key[🔑 名词卡]
**GROUP BY **：依指定栏位分组后逐组汇总。** HAVING **：过滤分组后的结果。** WHERE vs HAVING **：`WHERE` 过滤分组前的数据行，`HAVING` 过滤分组后的组别。
:::

:::quiz[🧠 小测 5-3]
**1. `HAVING` 通常搭配哪个子句使用？**
- [ ] ORDER BY
- [x] GROUP BY
- [ ] INSERT
- [ ] PRAGMA

> 解析：`HAVING` 用来过滤 `GROUP BY` 产生的组别。

**2. 『只统计 2026 年的订单，再分组』，年份条件应放在？**
- [ ] HAVING
- [x] WHERE
- [ ] SELECT
- [ ] LIMIT

> 解析：年份是单一列条件，应在分组前的 `WHERE` 过滤。

**3. 想找『订单数 ≥ 3 的会员』，条件应写成？**
- [ ] WHERE COUNT(*) >= 3
- [x] HAVING COUNT(*) >= 3
- [ ] LIMIT COUNT(*) >= 3
- [ ] ORDER BY COUNT(*) >= 3

> 解析：汇总结果的筛选必须放在 `HAVING`。
:::

:::challenge[🔥 挑战题]
为书店设计一份月报查询：列出每个分类的书种数、总库存、平均定价，只保留总库存大于 10 的分类，并依平均定价由高到低排序；另外查出「价格最高的前 3 本书」。
:::

:::exam[🏆 大测：第 5 章]
**1. `COUNT(*)` 与 `COUNT(id)` 在一般主键不为 NULL 时通常？**
- [ ] 一定不同
- [x] 相同
- [ ] 前者必为 NULL
- [ ] 后者必为 0

> 解析：主键不为 NULL，两者计算的列数相同。

**2. `AVG(price)` 遇到 NULL 时会？**
- [ ] 当作 0 计算
- [x] 忽略 NULL
- [ ] 整列变 NULL
- [ ] 报错

> 解析：多数汇总函式（除 COUNT(*) 外）会忽略 NULL。

**3. `SUM(price)` 在没有任何数据行时回传？**
- [ ] 0
- [x] NULL
- [ ] 1
- [ ] 空字符串

> 解析：空集合的 SUM 回传 NULL；需要 0 时可用 `COALESCE(SUM(price), 0)`。

**4. `SELECT city, COUNT(*) FROM members GROUP BY city` 会回传几种数据行？**
- [ ] 与会员数相同
- [x] 每个城市一列
- [ ] 固定一列
- [ ] 零列

> 解析：`GROUP BY` 让每个不同的 city 值产生一列。

**5. 下列哪个函式可把 NULL 转成默认值？**
- [x] IFNULL／COALESCE
- [ ] UPPER
- [ ] LENGTH
- [ ] ROUND

> 解析：`COALESCE`（SQLite 另有 `IFNULL`）可补默认值。

**6. `SELECT category, COUNT(*), name FROM books GROUP BY category` 的问题是？**
- [ ] 少了 WHERE
- [x] `name` 未分组也未汇总，结果不可预期
- [ ] 不能用中文
- [ ] 一定要加 LIMIT

> 解析：未出现在 GROUP BY 且未被汇总的栏位，其值无明确定义。

**7. `strftime('%Y', joined_at)` 的用途是？**
- [x] 取出年份
- [ ] 格式化金额
- [ ] 计算字符串长度
- [ ] 转大写

> 解析：SQLite 的 `strftime` 可从日期字符串抽取年、月、日等部分。

**8. 要在分组之后再排除某些组别，应使用？**
- [ ] WHERE
- [x] HAVING
- [ ] DISTINCT
- [ ] OFFSET

> 解析：`HAVING` 专门过滤分组结果。

**9. SQL 查询子句的常见执行顺序是？**
- [ ] SELECT → FROM → WHERE
- [x] FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
- [ ] ORDER BY 最先
- [ ] LIMIT 最先

> 解析：理解执行顺序有助于判断条件该写在 WHERE 还是 HAVING。

**10. `ROUND(AVG(price), 2)` 的意义是？**
- [x] 取平均价并四舍五入到小数两位
- [ ] 把价格除以 2
- [ ] 取前两名
- [ ] 计算两倍平均

> 解析：`ROUND(值, 2)` 四舍五入至小数第二位。
:::
