---
title: '查询入门：SELECT、WHERE、ORDER BY、LIMIT'
order: 4
level: 2
minutes: 22
summary: '从 SELECT 栏位投影到 WHERE 条件、排序与分页，学会精准取出需要的资料。'
---

:::note[📌 本章重点]
查询是数据库最常被使用的功能。本章把 `SELECT` 拆成四个积木：选哪些栏位、挑哪些列、怎么排、要几笔。
:::

## 4-1 SELECT 与栏位投影

最基本的查询是 `SELECT 欄位 FROM 表名;`。 `*` 代表「所有栏位」，适合探索资料，但正式程序建议**只列出需要的栏位**，减少传输量也让意图更清楚。

```sql
SELECT name, email FROM members;
SELECT * FROM books;

-- 為欄位取別名，讓報表標題更好讀
SELECT title AS 書名, price AS 定價 FROM books;
```

`DISTINCT` 可去除重复结果，例如想知道会员分布在哪些城市：`SELECT DISTINCT city FROM members;`。别名只影响回传的栏名，不会改变数据表本身。

:::example[📝 例题 1：只取需要的栏位]
**题目：**`members` 有 `id, name, email, phone, city, joined_at`。要制作一份「姓名＋城市」通讯录，该如何查询？

**步骤：**

1. 不使用 `SELECT *`，避免带出个资 `phone` 与 `email`。
2. 写 `SELECT name, city FROM members;`。
3. 需要时加别名：`SELECT name AS 姓名, city AS 城市 FROM members;`

**解答：**`SELECT name, city FROM members;`（可加别名让报表更清楚）。
:::

:::example[📝 例题 2：统计不重复的城市]
**题目：**会员表有 100 笔资料，想列出「曾经出现过的城市」各一次，该用哪个关键字？

**步骤：**

1. 直接 `SELECT city` 会重复列出同一城市。
2. `SELECT DISTINCT city FROM members;` 会去除重复列。
3. 若想忽略空值可再加 `WHERE city IS NOT NULL`。

**解答：**使用 `DISTINCT`：`SELECT DISTINCT city FROM members;`。
:::

:::try[🧪 试试看]
对 `books` 表练习三种查询：`SELECT *`、`SELECT title, price`、`SELECT DISTINCT price`。比较三者回传的栏数与列数。
:::

:::key[🔑 名词卡]
**SELECT **：查询资料的指令。**投影（projection）**：只挑选部分栏位的动作。** DISTINCT **：去除重复结果列的关键字。** AS **：替栏位或表格取别名。
:::

:::quiz[🧠 小测 4-1]
**1. `SELECT * FROM books;` 中的 `*` 代表？**
- [ ] 所有数据行
- [x] 所有栏位
- [ ] 只取主键
- [ ] 随机一栏

> 解析：`*` 是所有栏位的简写，仍会回传符合条件的全部数据行。

**2. 想列出不重复的 `city` 值，应使用？**
- [ ] SELECT ONLY city
- [x] SELECT DISTINCT city
- [ ] SELECT UNIQUE city
- [ ] SELECT DIFF city

> 解析：`DISTINCT` 会去除结果中重复的列。

**3. `SELECT title AS book_title FROM books` 中的 `AS` 功能是？**
- [ ] 新增栏位
- [x] 替结果栏位取别名
- [ ] 排序
- [ ] 建立索引

> 解析：`AS` 为该次查询的结果栏位指定别名，不改变原数据表。
:::

## 4-2 WHERE 条件：比较、逻辑与模糊比对

`WHERE` 决定「哪些列要留下」。除了 `=`、`!=`、`<`、`>`、`>=`、`<=`，还有三个常用运算子：

| 运算子 | 意义 | 范例 |
| --- | --- | --- |
| `AND` / `OR` / `NOT` | 逻辑组合 | `city = '臺北' AND price < 300` |
| `IN (...)` | 属于任一值 | `city IN ('臺北', '臺中')` |
| `BETWEEN a AND b` | 介于两端（含端点） | `price BETWEEN 100 AND 300` |
| `LIKE` | 模糊比对（`%` 任意字符串、ZZI47​​ZZ 单一字元） | `title LIKE '%SQL%'` |
| `IS NULL` | 判断空值 | `deleted_at IS NULL` |

:::warning[⚠️ 常见错误]
空值不能用 `= NULL` 比较，必须写 `IS NULL` 或 `IS NOT NULL`。因为 `NULL` 代表「未知」，`NULL = NULL` 的结果不是真，而是未知。
:::

:::example[📝 例题 1：组合多个条件]
**题目：**找出「台北会员中，注册日期在 2026 年且信箱不为空」的姓名，该如何下条件？

**步骤：**

1. `city = '臺北'` 限定城市。
2. `joined_at >= '2026-01-01' AND joined_at < '2027-01-01'` 限定年份（ISO 日期字符串可直接比较）。
3. `email IS NOT NULL` 排除空值，最后 `SELECT name`。

**解答：**

```sql
SELECT name FROM members
WHERE city = '臺北'
  AND joined_at >= '2026-01-01'
  AND joined_at < '2027-01-01'
  AND email IS NOT NULL;
```
:::

:::example[📝 例题 2：模糊搜寻书名]
**题目：**要找出所有书名包含「数据库」的书，并避开大小写困扰，该如何写？

**步骤：**

1. `LIKE '%資料庫%'` 中 `%` 代表前后可有任意长度的字。
2. 若英文大小写不敏感，SQLite 的 `LIKE` 对 ASCII 默认不区分大小写；PostgreSQL 可用 `ILIKE`。
3. 也可搭配 `LOWER(title) LIKE '%sql%'` 统一转小写比对。

**解答：**`SELECT title FROM books WHERE title LIKE '%資料庫%';`
:::

:::try[🧪 试试看]
在 `books` 表写出四道查询：① 价格大于 300；② 价格介于 100 到 300；③ 库存为 0；④ 书名以「SQL」开头。
:::

:::key[🔑 名词卡]
**WHERE **：筛选数据行的条件子句。** LIKE **：以 `%`（任意长度）与 `_`（单一字元）进行模糊比对。** IS NULL **：专门判断空值的语法。
:::

:::quiz[🧠 小测 4-2]
**1. 要找出 `phone` 为空值的会员，应写？**
- [ ] WHERE phone = NULL
- [x] WHERE phone IS NULL
- [ ] WHERE phone == ''
- [ ] WHERE phone = 'NULL'

> 解析：SQL 以 `IS NULL` 判断未知值，不能用等号比较。

**2. `WHERE price BETWEEN 100 AND 300` 包含 100 与 300 吗？**
- [ ] 都不包含
- [ ] 只包含 100
- [x] 两端都包含
- [ ] 只包含 300

> 解析：`BETWEEN` 是闭区间，包含两个端点。

**3. `LIKE 'A_%'` 会比对到哪一项？**
- [ ] `A`
- [x] `AB`
- [ ] `A_B`
- [ ] `BA`

> 解析：`_` 代表恰好一个字元，`%` 代表零个或多个字元；`AB` 符合 A 加一个字元。
:::

## 4-3 ORDER BY、LIMIT 与分页

查出的资料可以排序与截取：`ORDER BY 欄位 [ASC|DESC]` 默认由小到大（`ASC`），加 `DESC` 则由大到小；`LIMIT n` 限制回传笔数。

```sql
SELECT title, price FROM books
ORDER BY price DESC, title ASC
LIMIT 5;
```

上述会先按价格由高到低，价格相同时再按书名由低到高，取前 5 本。**分页**则是 `LIMIT 每頁筆數 OFFSET 跳過筆數`，例如第 3 页、每页 10 笔：`LIMIT 10 OFFSET 20`。

:::tip[💡 小技巧]
`ORDER BY` 遇到 `NULL` 时，SQLite／PostgreSQL 与 MySQL 的排序位置不同。若结果要稳定，最好明确处理空值（例如 `ORDER BY price IS NULL, price DESC`）。分页时也务必搭配固定的 `ORDER BY`，否则同一笔资料可能重复或漏掉。
:::

:::example[📝 例题 1：排行榜查询]
**题目：**要列出「最贵的三本书」，显示书名与价格，由高到低排序。

**步骤：**

1. `SELECT title, price FROM books`。
2. `ORDER BY price DESC` 由高到低。
3. `LIMIT 3` 取前三笔；若价格相同可再加 `, id ASC` 让顺序稳定。

**解答：**

```sql
SELECT title, price FROM books
ORDER BY price DESC, id ASC
LIMIT 3;
```
:::

:::example[📝 例题 2：计算分页 OFFSET]
**题目：**每页显示 8 笔，使用者点到第 4 页，请写出 `LIMIT` 与 `OFFSET`。

**步骤：**

1. 前 3 页共显示 `3 × 8 = 24` 笔，故 `OFFSET 24`。
2. 本页最多取 8 笔，故 `LIMIT 8`。
3. 别忘了加 `ORDER BY id` 之类的固定排序。

**解答：**`ORDER BY id LIMIT 8 OFFSET 24;`（MySQL 也支援 `LIMIT 24, 8`）。
:::

:::try[🧪 试试看]
对 `books` 查询：依 `price` 由低到高排列，跳过前 2 笔，取接下来的 5 笔，并观察结果是否每页顺序一致。
:::

:::key[🔑 名词卡]
**ORDER BY **：排序子句，可指定多栏与 `ASC`／`DESC`。** LIMIT **：限制回传笔数。** OFFSET **：跳过前面的笔数，常与 `LIMIT` 搭配做分页。
:::

:::quiz[🧠 小测 4-3]
**1. `ORDER BY price` 默认的排序方向是？**
- [ ] 由大到小
- [x] 由小到大
- [ ] 随机
- [ ] 依插入顺序

> 解析：未指定时默认为 `ASC`（递增，由小到大）。

**2. 每页 10 笔，要取第 2 页，应使用？**
- [x] LIMIT 10 OFFSET 10
- [ ] LIMIT 10 OFFSET 20
- [ ] LIMIT 20 OFFSET 10
- [ ] LIMIT 2 OFFSET 10

> 解析：第 1 页是 OFFSET 0，第 2 页跳过 10 笔，所以 OFFSET 10。

**3. 为什么分页时建议加上固定 `ORDER BY`？**
- [ ] 让字体一致
- [x] 避免不同页出现重复或漏列
- [ ] 加快磁碟格式化
- [ ] 自动建立主键

> 解析：没有稳定排序时，数据库可能以不同顺序回传，造成分页重复或跳过资料。
:::

:::challenge[🔥 挑战题]
以 `books` 表完成一个「搜寻与分页」查询：价格在 100～500 之间、书名包含「入门」、依价格由高到低、每页 5 笔取第 2 页，并说明每个子句的角色。
:::

:::exam[🏆 大测：第 4 章]
**1. `SELECT` 用来做什么？**
- [ ] 删除资料
- [x] 查询资料
- [ ] 建立表格
- [ ] 修改权限

> 解析：`SELECT` 是查询资料的指令。

**2. `SELECT DISTINCT city FROM members` 会回传？**
- [ ] 所有会员的城市（可重复）
- [x] 不重复的城市清单
- [ ] 城市数量
- [ ] 第一个城市

> 解析：`DISTINCT` 去除重复结果列。

**3. `WHERE name = '阿明' OR city = '臺北'` 的意义是？**
- [ ] 两个条件都要成立
- [x] 任一条件成立即可
- [ ] 两条件都不成立
- [ ] 排除台北

> 解析：`OR` 只要任一条件为真即符合。

**4. `WHERE price > 100 AND stock > 0` 表示？**
- [ ] 价格大于 100 或库存大于 0
- [ ] 价格与库存都须大于 100
- [x] 价格大于 100 且有库存
- [ ] 价格小于等于 100

> 解析：`AND` 要求两条件同时成立。

**5. `WHERE city IN ('臺北', '臺中')` 等于？**
- [x] city = '台北' OR city = '台中'
- [ ] city = '台北' AND city = '台中'
- [ ] city LIKE '台%'
- [ ] city IS NULL

> 解析：`IN` 是多个 `OR` 等号条件的精简写法。

**6. `LIKE '%SQL'` 会配对哪个字符串？**
- [ ] `SQL入門`
- [x] `入門SQL`
- [ ] `S Q L`
- [ ] `sql`

> 解析：前缀 `%` 允许前面有任意字，结尾必须是 `SQL`。

**7. `WHERE deleted_at IS NULL` 通常代表？**
- [ ] 已删除的资料
- [x] 尚未删除的资料
- [ ] 日期为零
- [ ] 所有资料

> 解析：尚未软删除的列，`deleted_at` 为 NULL。

**8. `ORDER BY price DESC, id ASC` 的排序逻辑是？**
- [ ] 先按 id，再按价格
- [x] 先按价格由高到低，同价再按 id 由小到大
- [ ] 先按价格由低到高
- [ ] 随机

> 解析：`ORDER BY` 依栏位顺序套用，每栏可独立指定方向。

**9. `LIMIT 5 OFFSET 10` 会跳过几笔、回传几笔？**
- [ ] 跳过 5 笔、回传 10 笔
- [x] 跳过 10 笔、最多回传 5 笔
- [ ] 回传第 5～10 笔
- [ ] 回传全部

> 解析：`OFFSET` 是跳过笔数，`LIMIT` 是回传上限。

**10. 下列哪个栏位最适合用 `LIKE` 加上 `%` 做模糊比对？**
- [ ] 主键 id
- [ ] 布尔 is_active
- [x] 书名 title
- [ ] 外键 member_id

> 解析：模糊比对主要用于文字栏位，例如书名、姓名或备注。
:::
