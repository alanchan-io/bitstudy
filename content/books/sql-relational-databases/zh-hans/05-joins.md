---
title: 用 JOIN 串起多张表
order: 5
level: 2
minutes: 22
summary: '学会用数据表别名与 JOIN 把多张表接起来：INNER JOIN 的配对原理、多表连接、LEFT JOIN 找「没有数据」的行，以及自连接、CROSS JOIN 与 UNION 的基本用法。'
---

:::note[📌 本章重点]
真实的数据库不会只有一张表。本章学会 SQL 最重要的技巧：**JOIN**——用主键与外键把数据表串起来，从「订单编号」一路查到「买了哪本书、哪一位客人买的」。
:::

## 5-1 为什么要拆表：JOIN 的概念

第 1 章提过：为了避免重复，我们把数据拆到不同表，用编号互相参照。例如 `order_items` 只存 `book_id`：

| id | order_id | book_id | quantity | unit_price |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 420 |
| 2 | 1 | 4 | 2 | 360 |

光看这张表，你只知道「买了编号 1 和编号 4 的书」。要知道书名，就得**把两张表接起来**。`JOIN` 就是在做这件事：**在同一个查询里，把两张表依某个条件配对，每一行配对成功的就合并成一行输出。**

```sql
SELECT oi.id, oi.book_id, b.title
FROM order_items oi
JOIN books b ON oi.book_id = b.id
ORDER BY oi.id
LIMIT 5;
```

```text
id | book_id | title
1  | 1       | 程式設計的第一步
2  | 4       | 深夜書店
3  | 7       | 小資理財術
4  | 2       | SQL 實戰手冊
5  | 9       | 簡單做菜 100 道
```

### 拆解这段 SQL

1. `FROM order_items oi`：从 `order_items` 表开始，给它一个**别名** `oi`（Alias）。
2. `JOIN books b`：要连接 `books` 表，别名叫 `b`。
3. `ON oi.book_id = b.id`：连接条件——`order_items` 的 `book_id` 要等于 `books` 的 `id`。
4. `SELECT oi.id, oi.book_id, b.title`：因为两个表都有 `id` 字段，必须用「别名.字段」指明是哪一张表的。

**为什么要取别名？** 当两张表有同名字段（例如都有 `id`），数据库需要你讲清楚；取了别名 `oi`、`b` 以后，写 `oi.id` 与 `b.id` 一目了然，也少打很多字。

:::tip[💡 小技巧]
别名习惯用表的英文缩写（`orders` → `o`、`books` → `b`、`customers` → `c`、`order_items` → `oi`）。当要连接三四张表时，统一规则能大幅降低写错字段的几率。
:::

:::warning[⚠️ 常见错误]
**忘记写 `ON` 条件**：`SELECT * FROM order_items, books;` 没有条件会变成「每一行与每一行都配对」（笛卡尔积），26 行的 `order_items` 乘上 12 行的 `books` 会得到 312 行，完全没有意义而且很慢。连接多张表时一定要写 `ON`。
:::

:::example[📝 例题 1：读懂 JOIN 查询]
**题目**：请说明这句 SQL 在做什么：
`SELECT oi.id, b.title FROM order_items oi JOIN books b ON oi.book_id = b.id WHERE oi.order_id = 1;`

**步骤**：

1. `FROM order_items oi JOIN books b ON oi.book_id = b.id`：把订单明细与书籍表用「明细的 book_id = 书的 id」配对。
2. `WHERE oi.order_id = 1`：只看订单 1 的明细。
3. `SELECT oi.id, b.title`：显示明细编号与书名。

**解答**：找出订单 1 所购买的每一本书，显示明细编号与书名。
:::

:::example[📝 例题 2：选择 JOIN 的连接条件]
**题目**：要把 `orders`（订单）与 `customers`（会员）接起来，应该用哪一个条件？

**步骤**：

1. `orders` 的 `customer_id` 是外键，指向 `customers` 的 `id`。
2. 所以连接条件是 `orders.customer_id = customers.id`。
3. 写成 `JOIN customers c ON c.id = o.customer_id`。

**解答**：`JOIN customers c ON c.id = o.customer_id`。
:::

:::try[🧪 试试看]
写一句 SQL，把 `books` 与 `categories` 接起来，显示书名与分类名称（提示：`b.category_id = c.id`），只取前 5 行。
:::

:::key[🔑 名词卡]
**JOIN**：连接多张数据表。**表别名（table alias）**：`FROM books b` 中的 `b`。**`ON`**：指定连接条件。**笛卡尔积**：没有连接条件时，两表行数相乘的结果。
:::

:::quiz[🧠 小测 5-1]
**1. `SELECT ... FROM order_items oi JOIN books b ON oi.book_id = b.id` 中，`ON` 后面的条件在做什么？**
- [x] 指定两张表要如何配对
- [ ] 筛选价格大于 400 的书
- [ ] 把两张表排序

> 解析：`ON` 是连接条件，决定哪一行与哪一行配对。

**2. 为什么要写 `oi.id` 而不是只写 `id`？**
- [x] 两张表都有 `id` 字段，需要指明是哪一张表的
- [ ] `id` 是保留字
- [ ] 没有作用，只是好看

> 解析：同名字段在 JOIN 时会产生歧义，必须用表别名指定。

**3. 如果 `JOIN` 没有写 `ON` 条件，会发生什么？**
- [x] 两表的每一行都和另一表的每一行配对（笛卡尔积）
- [ ] 查询一定出错
- [ ] 自动依 `id` 连接

> 解析：没有连接条件就会做交叉连接，结果笔数暴增。
:::

## 5-2 INNER JOIN 与多表连接

`JOIN` 默认就是 `INNER JOIN`（内部连接）：**两边都配对成功的行才会出现在结果中**。如果一笔订单的 `customer_id` 在 `customers` 表里找不到对应的客人，那一笔就不会被列出来。

```sql
SELECT o.id AS order_id, c.name AS customer, o.ordered_at, o.status
FROM orders o
JOIN customers c ON o.customer_id = c.id
ORDER BY o.id
LIMIT 5;
```

```text
order_id | customer | ordered_at | status
1        | 王小明   | 2023-01-10 | completed
2        | 林雅婷   | 2023-02-05 | completed
3        | 王小明   | 2023-03-12 | completed
4        | 陳志明   | 2023-04-02 | completed
5        | 黃美華   | 2023-05-20 | cancelled
```

### 连接三张表

每多一张表，就多一个 `JOIN ... ON ...`。要看订单 1 买了哪几本书、各买几本，需要 `orders`、`order_items`、`books` 三张表：

```sql
SELECT o.id AS order_id, b.title, oi.quantity, oi.unit_price,
       oi.quantity * oi.unit_price AS subtotal
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN books b ON b.id = oi.book_id
WHERE o.id = 1
ORDER BY oi.id;
```

```text
order_id | title            | quantity | unit_price | subtotal
1        | 程式設計的第一步 | 1        | 420        | 420
1        | 深夜書店         | 2        | 360        | 720
```

### JOIN 搭配汇总与筛选

JOIN 之后一样可以 `WHERE`、`GROUP BY`、`ORDER BY`。例如「**已完成的订单中，各书销量前五名**」：

```sql
SELECT b.title, SUM(oi.quantity) AS sold
FROM books b
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY b.id
ORDER BY sold DESC, b.id
LIMIT 5;
```

```text
title            | sold
程式設計的第一步 | 3
SQL 實戰手冊     | 3
深夜書店         | 3
海邊的燈塔       | 2
城市漫遊記       | 2
```

### 计算营业额

把 `order_items` 与 `orders` 连接只取「已完成」的订单，就能算营业额：

```sql
SELECT SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed';
```

```text
revenue
8240
```

:::tip[💡 小技巧]
JOIN 有几张表，就要在一个条件句里写清楚「表 A 怎么接表 B、表 B 怎么接表 C」。如果顺序随意插，很可能造成多对多配对、结果重复计算。写多表 JOIN 前，可以先在纸上画出 `order_items → orders → customers` 的连接路线。
:::

:::warning[⚠️ 常见错误]
别把条件写错位置：`WHERE o.status = 'completed'` 是「连接完成后再筛选行」，和把条件写在 `ON` 后面（`LEFT JOIN` 时才会不同，下一节说明）意义不一样。另外，JOIN 之后用 `COUNT(*)` 时要小心：一笔订单配到多笔明细，会被算成多行，若想算订单数要用 `COUNT(DISTINCT o.id)`。
:::

:::example[📝 例题 1：查某位客人的所有订单]
**题目**：请写一句 SQL，找出「王小明」的所有订单编号与订购日期，依日期排序。

**步骤**：

1. 连接 `orders o` 与 `customers c`，条件 `o.customer_id = c.id`。
2. 筛选 `WHERE c.name = '王小明'`。
3. 显示 `o.id`、`o.ordered_at`，排序 `ORDER BY o.id`。

**解答**：

```sql
SELECT o.id, o.ordered_at
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE c.name = '王小明'
ORDER BY o.id;
```

结果：订单 1（2023-01-10）、订单 3（2023-03-12）、订单 10（2024-01-03）。
:::

:::example[📝 例题 2：列出电脑科技类的书与分类名称]
**题目**：列出分类名称为「電腦科技」的所有书名，依书籍编号排序。

**步骤**：

1. 连接 `books b` 与 `categories c`：`ON b.category_id = c.id`。
2. 筛选：`WHERE c.name = '電腦科技'`。
3. 显示 `b.title`。

**解答**：

```sql
SELECT b.title
FROM books b
JOIN categories c ON b.category_id = c.id
WHERE c.name = '電腦科技'
ORDER BY b.id;
```

结果是《程式設計的第一步》、《SQL 實戰手冊》、《資料庫原理入門》、《Python 資料分析入門》四本。
:::

:::try[🧪 试试看]
写一句 SQL，连接 `orders` 与 `order_items`，算出每张「已完成」订单的明细金额加总（提示：`GROUP BY o.id`、`SUM(oi.quantity * oi.unit_price)`）。
:::

:::key[🔑 名词卡]
**INNER JOIN**：只保留两边都配对成功的行。**多表连接**：`FROM a JOIN b ON ... JOIN c ON ...`。**`COUNT(DISTINCT 字段)`**：连接后避免重复计算行数的技巧。
:::

:::quiz[🧠 小测 5-2]
**1. `JOIN` 默认是哪一种连接？**
- [x] INNER JOIN（只保留两边都配对成功的行）
- [ ] LEFT JOIN
- [ ] CROSS JOIN

> 解析：写 `JOIN` 等同于写 `INNER JOIN`。

**2. 连接 `orders`、`order_items`、`books` 三张表，需要几个 `ON` 条件？**
- [x] 2 个
- [ ] 1 个
- [ ] 3 个

> 解析：每多接一张表就多一个 `ON`；从第一张表「接一次」算一个，三张表共两个连接。

**3. 在 JOIN 之后用 `COUNT(*)` 计算订单数，可能出现什么问题？**
- [x] 一笔订单对到多笔明细时，会被重复计算
- [ ] 不会有任何问题
- [ ] `COUNT(*)` 在 JOIN 中不能使用

> 解析：结果的行数是配对后的行数，因此要用 `COUNT(DISTINCT o.id)` 才是真正的订单数。
:::

## 5-3 LEFT JOIN：连「没有」的数据也找出来

`INNER JOIN` 只留下配对成功的行。但如果想看「**每一位客人有几笔订单**」，包含「一笔订单都没有」的客人呢？这就要用 `LEFT JOIN`（左连接）：

**左边的表（`customers`）每一行都会保留**，右边（`orders`）没有对应数据的话，就补上 `NULL`。

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

```text
name   | order_count
王小明 | 3
林雅婷 | 3
陳志明 | 2
黃美華 | 2
李心怡 | 2
張家豪 | 1
吳俊宏 | 1
郭佩君 | 1
曾建國 | 0
```

请注意「曾建國」：他没有任何订单，如果用 `INNER JOIN` 就不会出现在结果中；`LEFT JOIN` 保留了他，并让 `COUNT(o.id)` 得到 0（`COUNT` 会略过 NULL）。

### 找出「没有订单的客人」

反过来利用 `NULL`，就可以找出没有对应数据的行：

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

```text
name
曾建國
```

因为 `LEFT JOIN` 会把「找不到订单」的那一行补成 `o.id = NULL`，再用 `WHERE o.id IS NULL` 把它挑出来。这是找出「**从未发生过的关联**」的标准写法（例如：哪些商品从来没被买过、哪些会员不曾下单）。

### 用 LEFT JOIN 做城市统计

```sql
SELECT c.city, COUNT(DISTINCT c.id) AS customers, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.city
ORDER BY orders DESC, c.city;
```

```text
city   | customers | orders
台北   | 3         | 6
台中   | 3         | 4
台南   | 1         | 2
高雄   | 1         | 2
NULL   | 1         | 1
```

:::tip[💡 小技巧]
`LEFT JOIN` 的第三步要记住两个口诀：**「把条件放在 `WHERE`」与「放在 `ON`」是不一样的**。放在 `WHERE` 会把 `NULL` 补齐的行（没配对到的）也一起滤掉，常常就变成了 `INNER JOIN`。若想维持「左表全部保留」，筛选右表的条件要写在 `ON` 后面。
:::

:::warning[⚠️ 常见错误]
`WHERE o.status = 'completed'` 写在 `LEFT JOIN` 的 `WHERE` 中，会把「没有订单的客人」滤掉，因为他们的 `o.status` 是 `NULL`。如果你希望「没订单的客人也算 0」，要把条件写成 `WHERE o.status = 'completed' OR o.status IS NULL`，或更正确地放到 `ON`：`LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'`。
:::

:::example[📝 例题 1：找出没有订单的客人]
**题目**：写一句 SQL，列出从未下单的客人姓名。

**步骤**：

1. `customers c LEFT JOIN orders o ON o.customer_id = c.id`。
2. 没配对到的那一行，`o.id` 会是 `NULL`。
3. 加 `WHERE o.id IS NULL`。

**解答**：

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

结果：曾建國。
:::

:::example[📝 例题 2：每位客人的下单次数]
**题目**：列出每位客人的姓名与订单数（包括 0 笔），订单数多的排前面。

**步骤**：

1. 用 `LEFT JOIN` 才能保留 0 笔订单的客人。
2. 依 `c.id` 分组，`COUNT(o.id)` 计算订单数。
3. 排序 `ORDER BY order_count DESC`。

**解答**：

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```
:::

:::try[🧪 试试看]
写一句 SQL，找出「从来没有出现在任何订单明细中」的书（提示：从 `books` 开始 `LEFT JOIN order_items`，再 `WHERE oi.id IS NULL`）。
:::

:::key[🔑 名词卡]
**LEFT JOIN**：保留左表全部行，右表没有对应时补 `NULL`。**找「没有」的数据**：`LEFT JOIN ... WHERE 右表.id IS NULL`。**`ON` 与 `WHERE` 的差别**：条件的位置影响是否保留左表未配对的行。
:::

:::quiz[🧠 小测 5-3]
**1. 要列出所有客人（含没有订单的），该用哪一种 JOIN？**
- [x] `customers LEFT JOIN orders`
- [ ] `customers INNER JOIN orders`
- [ ] `orders INNER JOIN customers`

> 解析：需要保留左表所有行，即使没有对应的订单，因此用 `LEFT JOIN`。

**2. 只想找出「没有订单的客人」，最常用的写法是？**
- [x] `LEFT JOIN ... WHERE o.id IS NULL`
- [ ] `INNER JOIN ... WHERE o.id = 0`
- [ ] `JOIN ... ON o.customer_id = NULL`

> 解析：`LEFT JOIN` 后右表没配对到的字段是 NULL，用 `IS NULL` 过滤即可。

**3. 执行 `customers LEFT JOIN orders ... WHERE o.status = 'completed'` 后，没有订单的客人会怎样？**
- [x] 不会出现在结果中，因为他的 `o.status` 是 NULL，不符合条件
- [ ] 一定会出现在结果中
- [ ] 会出现在结果中但 `o.status` 变成 0

> 解析：`WHERE` 的条件对 NULL 不成立，所以被滤掉；若想保留他们，条件要放在 `ON`。
:::

## 5-4 其他连接方式：自连接、CROSS JOIN 与 UNION

### 自连接（Self Join）：把同一张表当成两张表

有时一张表要「自己跟自己」比对。例如想找出「同一位作者写了两本以上的书」——我们把 `books` 表用两个别名 `a`、`b` 当成两张表：

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id;
```

```text
book1            | book2
程式設計的第一步 | Python 資料分析入門
```

- `a.author = b.author`：同一作者。
- `a.id < b.id`：避免自己和自己配对，也避免同一组出现两次（A→B 与 B→A 只留一个）。
- 这样「陳育德的兩本書」就只会出现一行。

自连接常用于「员工与他的主管都在同一张表」、或「找出同分的人」等情境。

### CROSS JOIN：两张表的「任意组合」

`CROSS JOIN` 没有 `ON` 条件，会把两张表的每一行都和另一张表的每一行配对：

```sql
SELECT COUNT(*) AS combinations FROM categories CROSS JOIN categories;
```

```text
combinations
16
```

4 个分类 × 4 个分类 = 16 种组合。适合用来「产生所有搭配」：例如把 `<分店 × 分类>` 的每一种组合都列出一行，再用 `LEFT JOIN` 补上实际的销售数字（没卖出的就会是 NULL）。不小心写成 `FROM A, B` 没有加条件时，也会变成 CROSS JOIN。

### UNION：把两个查询结果接在一起

`UNION` 是「上下相接」，和 `JOIN` 的「左右扩展」不同。例如把旧书与新书列在一起：

```sql
SELECT title, '舊書' AS tag FROM books WHERE published_year <= 2020
UNION ALL
SELECT title, '新書' AS tag FROM books WHERE published_year >= 2023
ORDER BY tag, title;
```

```text
title                | tag
Python 資料分析入門 | 新書
城市漫遊記           | 新書
居家收納指南         | 舊書
旅行英語速成         | 舊書
海邊的燈塔           | 舊書
深夜書店             | 舊書
簡單做菜 100 道      | 舊書
資料庫原理入門       | 舊書
```

`UNION ALL` 保留重复；`UNION`（不加 ALL）会自动**去掉完全相同的行**。要合并两个查询，必须**字段数相同、类型兼容**。`ORDER BY` 只能写在最后一个查询后面。

### USING：两表字段同名时的简写

当两张表连接的字段名称相同，可以用 `USING (字段)` 取代 `ON a.字段 = b.字段`。例如自连接找同作者时，也可以写成 `JOIN books b USING (author)`。但 SQLite 中若两个表都有相同的 `id` 字段，可能会造成 `SELECT a.title` 以外的字段歧义，所以本书主要还是会用 `ON`。

:::tip[💡 小技巧]
`UNION` 会自动去重，因此比 `UNION ALL` 慢一点。如果两边的数据本来就不会重复（例如两个不同年份的区间），用 `UNION ALL` 性能更好。
:::

:::warning[⚠️ 常见错误]
`UNION` 的两个查询，字段**数量与顺序**要对齐，`SELECT title FROM ... UNION SELECT id, name FROM ...` 会因为字段数不同而报错；而 `UNION SELECT author FROM ...` 虽然数量相同，却会把「书名」与「作者」混在一起——字段的**意义**也要对齐。
:::

:::example[📝 例题 1：找出同一位作者写了哪些书]
**题目**：请用自连接找出「陳育德」的两本书的书名组合。

**步骤**：

1. 把 `books` 当成 `a` 与 `b` 两张表。
2. 连接条件：`a.author = b.author AND a.id < b.id`。
3. 再加筛选 `WHERE a.author = '陳育德'`。

**解答**：

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id
WHERE a.author = '陳育德';
```

结果：《程式設計的第一步》与《Python 資料分析入門》。
:::

:::example[📝 例题 2：UNION ALL 与 UNION 的差别]
**题目**：有两句查询都会查出《深夜書店》，用 `UNION` 与用 `UNION ALL` 接起来，结果行数有什么不同？

**步骤**：

1. 假设第一句查出 2 行，第二句也查出 2 行，其中 1 行两边相同。
2. `UNION ALL`：直接接起来 → 4 行。
3. `UNION`：接起来后去掉完全重复的行 → 3 行。

**解答**：`UNION` 会去重，行数较少；`UNION ALL` 保留全部，行数是两者相加。
:::

:::try[🧪 试试看]
写一句 `UNION ALL`，列出「已完成的订单编号」与「已取消的订单编号」，并加上一个字段标记是哪一种状态（提示：`SELECT id, 'completed' AS kind FROM orders WHERE status = 'completed' UNION ALL ...`）。
:::

:::key[🔑 名词卡]
**自连接**：同一张表用别名当成多张表来连接。**`CROSS JOIN`**：两表每一行互相配对（笛卡尔积）。**`UNION`**：上下合并查询结果并去重。**`UNION ALL`**：合并但保留重复。**`USING`**：同名字段的连接简写。
:::

:::quiz[🧠 小测 5-4]
**1. 自连接时，为什么要在 `ON` 加上 `a.id < b.id`？**
- [x] 避免自己与自己配对，也避免同一组出现两次
- [ ] 这样可以加快查询速度
- [ ] 这是 SQL 语法规定的必要条件

> 解析：`a.id < b.id` 确保只保留「小的配大的」一次，结果中每组只出现一行。

**2. `UNION` 与 `UNION ALL` 的差别是什么？**
- [x] `UNION` 会去除重复行，`UNION ALL` 全部保留
- [ ] 两者完全一样
- [ ] `UNION ALL` 会排序，`UNION` 不会

> 解析：`UNION` 是去重合并；`UNION ALL` 是直接接起来。

**3. 下列哪一种连接「没有 `ON` 条件」，会把两表每一行两两配对？**
- [x] CROSS JOIN
- [ ] INNER JOIN
- [ ] LEFT JOIN

> 解析：CROSS JOIN 就是笛卡尔积，常需要明确的使用意图，否则会产生大量结果。
:::

:::challenge[🔥 挑战题]
请写出一份「会员购物报表」：列出每位会员的姓名、已完成的订单数，以及已完成订单的总金额（没有的显示 0）。提示：可能要用 `LEFT JOIN orders`、再 `LEFT JOIN order_items`，并把「订单状态」的条件小心处理（想清楚应该放在 `ON` 还是 `WHERE`）。
:::

:::exam[🏆 大测：第 5 章]
**1. `JOIN ... ON a.id = b.a_id` 中，`ON` 的作用是？**
- [x] 指定连接条件
- [ ] 排序
- [ ] 限制显示的字段

> 解析：`ON` 决定两张表的行要如何配对。

**2. `JOIN` 默认是哪一种？**
- [x] INNER JOIN
- [ ] LEFT JOIN
- [ ] FULL JOIN

> 解析：写 `JOIN` 等于 `INNER JOIN`，只返回两边都配对成功的行。

**3. 要列出「所有会员，即使他们没有任何订单」，该怎么做？**
- [x] `customers c LEFT JOIN orders o ON o.customer_id = c.id`
- [ ] `orders LEFT JOIN customers`
- [ ] `customers INNER JOIN orders`

> 解析：左表是 `customers`，用 `LEFT JOIN` 才能保留没有订单的会员。

**4. `LEFT JOIN` 之后，`WHERE o.id IS NULL` 会找出什么？**
- [x] 右表中没有对应数据的行（例如没有订单的客人）
- [ ] 所有订单
- [ ] 所有客人

> 解析：没有配对到的行，右表字段会是 NULL，用 `IS NULL` 就找到「没有数据」的那一批。

**5. 连接 `orders`、`order_items`、`books` 三张表格时，至少需要几个 `ON`？**
- [x] 2
- [ ] 1
- [ ] 3

> 解析：三张表需要两条「桥」：orders ↔ order_items、order_items ↔ books。

**6. 自连接时加上 `a.id < b.id` 的主要目的是？**
- [x] 避免自我配对与重复的组合
- [ ] 让结果依照 id 排序
- [ ] 让查询返回两倍数据

> 解析：`a.id < b.id` 只保留每一组配对的其中一个方向。

**7. 想把两段查询结果上下合并，且不希望重复的行出现两次，应使用？**
- [x] `UNION`
- [ ] `UNION ALL`
- [ ] `JOIN`

> 解析：`UNION` 会去除重复；`UNION ALL` 不会。

**8. `CROSS JOIN` 的结果行数如何计算？**
- [x] 两张表行数相乘
- [ ] 两张表行数相加
- [ ] 较大的一张表的行数

> 解析：每一行都与另一表的每一行配对，所以是相乘（笛卡尔积）。

**9. `LEFT JOIN` 时，若把「右表条件」写在 `WHERE` 而没有写在 `ON`，可能有什么后果？**
- [x] 没有配对到的行（右表为 NULL）会被滤掉，结果变得像 INNER JOIN
- [ ] 查询一定会出错
- [ ] 自动改成 CROSS JOIN

> 解析：NULL 不满足 `WHERE` 条件而被滤除，左表想保留的数据就消失了。

**10. 想算出「已完成的订单总金额」，正确的查询是？**
- [x] `SELECT SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed';`
- [ ] `SELECT SUM(quantity) FROM order_items WHERE status = 'completed';`
- [ ] `SELECT SUM(oi.unit_price) FROM orders o WHERE o.status = 'completed';`

> 解析：需要 JOIN `orders` 过滤状态，且要乘以数量才能算出金额；`order_items` 本身没有 `status` 字段。
:::
