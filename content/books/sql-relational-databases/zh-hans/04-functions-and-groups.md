---
title: 函数、汇总与分组
order: 4
level: 2
minutes: 22
summary: '学会用 SQL 内置的字符串、数值与日期函数整理数据，用 COUNT、SUM、AVG、MIN、MAX 算出统计数字，并用 GROUP BY 与 HAVING 做出「每一类有几笔」的报表。'
---

:::note[📌 本章重点]
查询不只是把数据挑出来，还要能「算」。本章学会三件事：处理文字与数字的函数、处理日期的函数，以及 SQL 最强大的统计工具——汇总函数与分组（GROUP BY）。
:::

## 4-1 字符串与数值函数

SQL 内置许多函数，可以直接在 `SELECT` 里使用，不用把数据搬出来再处理。

### 字符串函数

| 函数 | 作用 | 例子 | 结果 |
| --- | --- | --- | --- |
| `UPPER(s)` | 转大写 | `UPPER('sql')` | `SQL` |
| `LOWER(s)` | 转小写 | `LOWER('SQL')` | `sql` |
| `LENGTH(s)` | 字符数 | `LENGTH('書店')` | `2` |
| `SUBSTR(s, 起点, 长度)` | 取部分字符串（从 1 开始算） | `SUBSTR('abcdef', 2, 3)` | `bcd` |
| `TRIM(s)` | 去掉前后空白 | `TRIM('  SQL  ')` | `SQL` |
| `REPLACE(s, 旧, 新)` | 替换文字 | `REPLACE('入門','入門','基礎')` | `基礎` |
| `INSTR(s, 子字符串)` | 子字符串出现位置 | `INSTR('ming@example.com', '@')` | `5` |

```sql
SELECT email, UPPER(email) AS email_upper FROM customers ORDER BY id LIMIT 3;
```

```text
email              | email_upper
ming@example.com   | MING@EXAMPLE.COM
yating@example.com | YATING@EXAMPLE.COM
zhiming@example.com | ZHIMING@EXAMPLE.COM
```

把 `INSTR` 与 `SUBSTR` 合起来，就能从 Email 取出「@ 前面的账号」：

```sql
SELECT name, SUBSTR(email, 1, INSTR(email, '@') - 1) AS username
FROM customers ORDER BY id LIMIT 5;
```

```text
name   | username
王小明 | ming
林雅婷 | yating
陳志明 | zhiming
黃美華 | meihua
張家豪 | jiahao
```

### 数值函数与类型转换

| 函数 | 作用 | 例子 | 结果 |
| --- | --- | --- | --- |
| `ABS(x)` | 绝对值 | `ABS(-12.5)` | `12.5` |
| `ROUND(x, n)` | 四舍五入到小数 n 位 | `ROUND(4.567, 2)` | `4.57` |
| `CAST(x AS 类型)` | 转换类型 | `CAST('2024' AS INTEGER)` | `2024` |

```sql
SELECT title, price, ROUND(price * 0.85) AS sale_price
FROM books ORDER BY price DESC LIMIT 4;
```

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 476.0
Python 資料分析入門 | 520   | 442.0
資料庫原理入門       | 480   | 408.0
創意行銷密碼         | 450   | 383.0
```

:::tip[💡 小技巧]
字符串函数在不同数据库的名称略有差异：SQL Server 用 `LEN`、`SUBSTRING`；MySQL 的 `SUBSTRING` 与 `SUBSTR` 都可以；PostgreSQL 用 `LENGTH`、`SUBSTRING`。本节以 SQLite 为主，概念都相通。
:::

:::warning[⚠️ 常见错误]
`SUBSTR` 的起点从 **1** 开始，不是 0；取二到四个字符是 `SUBSTR('abcdef', 2, 3)`（得到 `bcd`）。另外，`LENGTH` 在 SQLite 算的是「字符数」，中文字也算 1 个字。
:::

:::example[📝 例题 1：把书名中的字词替换掉]
**题目**：列出书名中含有「入門」的书，并把书名中的「入門」换成「基礎」显示。

**步骤**：

1. 筛选：`WHERE title LIKE '%入門%'`。
2. 替换：`REPLACE(title, '入門', '基礎')`。
3. 取别名 `new_title`。

**解答**：

```sql
SELECT REPLACE(title, '入門', '基礎') AS new_title FROM books WHERE title LIKE '%入門%';
```

结果：《資料庫原理基礎》、《Python 資料分析基礎》。
:::

:::example[📝 例题 2：算出书名的字数]
**题目**：列出书名字数最多的前三本书（显示书名与字数）。

**步骤**：

1. 用 `LENGTH(title)` 计算字数。
2. 依字数由多到少排序。
3. 取前三行。

**解答**：

```sql
SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC LIMIT 3;
```

```text
title                | title_len
Python 資料分析入門 | 13
簡單做菜 100 道      | 10
程式設計的第一步     | 8
```
:::

:::try[🧪 试试看]
用 `UPPER` 与 `LOWER` 写一句 SQL，把 `customers` 表前三位会员的姓名与 Email 转成全部大写或全部小写（中文姓名不太受影响，观察英文 Email 的变化）。
:::

:::key[🔑 名词卡]
**字符串函数**：`UPPER`、`LOWER`、`LENGTH`、`SUBSTR`、`TRIM`、`REPLACE`、`INSTR`。**数值函数**：`ABS`、`ROUND`。**`CAST`**：类型转换。**字符串位置**：SQL 中字符串位置从 1 开始。
:::

:::quiz[🧠 小测 4-1]
**1. `SUBSTR('abcdef', 2, 3)` 的结果是什么？**
- [x] `bcd`
- [ ] `abc`
- [ ] `cde`

> 解析：从第 2 个字符开始取 3 个字符，得到 `bcd`（位置从 1 起算）。

**2. 想把字符串前后的空白去掉，该用哪个函数？**
- [x] `TRIM`
- [ ] `CUT`
- [ ] `STRIP`

> 解析：`TRIM` 会移除字符串开头与结尾的空白。

**3. `ROUND(4.567, 2)` 的结果是什么？**
- [x] 4.57
- [ ] 4.56
- [ ] 4.6

> 解析：`ROUND(x, n)` 四舍五入到小数第 n 位，4.567 取两位小数是 4.57。
:::

## 4-2 日期与时间函数

SQLite 没有专门的「日期」类型，而是把日期存成 `YYYY-MM-DD` 的文字。SQLite 提供几个日期函数：

| 函数 | 作用 | 例子 |
| --- | --- | --- |
| `date('now')` | 今天的日期 | `'2026-12-16'` |
| `date(字段, '+30 days')` | 日期加 30 天 | `'2023-02-09'` |
| `strftime('%Y', 字段)` | 取年份 | `'2023'` |
| `strftime('%m', 字段)` | 取月份 | `'01'` |
| `strftime('%Y-%m', 字段)` | 年月 | `'2023-01'` |
| `julianday(字段1) - julianday(字段2)` | 两个日期相差几天 | `12.0` |

`strftime` 的格式代码和一般常见的写法一样：`%Y` 四位年、`%m` 两位月、`%d` 两位日、`%H` 时、`%M` 分、`%S` 秒。

```sql
SELECT id, ordered_at, strftime('%Y', ordered_at) AS year, strftime('%m', ordered_at) AS month
FROM orders ORDER BY id LIMIT 5;
```

```text
id | ordered_at | year | month
1  | 2023-01-10 | 2023 | 01
2  | 2023-02-05 | 2023 | 02
3  | 2023-03-12 | 2023 | 03
4  | 2023-04-02 | 2023 | 04
5  | 2023-05-20 | 2023 | 05
```

计算日期加减，用 `date()` 的修饰词：

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

```text
id | ordered_at | due_date
1  | 2023-01-10 | 2023-02-09
```

两个日期差几天：

```sql
SELECT julianday('2024-06-30') - julianday('2024-06-18') AS days_between;
```

```text
days_between
12.0
```

### 按年份查询

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```

```text
name   | joined_at
吳俊宏 | 2024-01-20
郭佩君 | 2024-04-02
曾建國 | 2024-06-15
```

:::tip[💡 小技巧]
`strftime('%Y', 日期)` 也可以直接用 `LIKE '2024%'` 查询，但用 `strftime` 比较明确也不受格式前后空白影响。用日期范围查询（`ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`）甚至可以用到索引，性能更好（第 9 章）。
:::

:::warning[⚠️ 常见错误]
其他数据库的日期函数完全不同：MySQL 用 `YEAR(date_col)`、`DATE_ADD(date_col, INTERVAL 30 DAY)`、`DATEDIFF(a, b)`；PostgreSQL 用 `EXTRACT(YEAR FROM col)`、`col + INTERVAL '30 days'`。学 SQL 时要留意「这是 SQLite 写法还是标准写法」，本书会标明。
:::

:::example[📝 例题 1：找出 2024 年加入的会员]
**题目**：列出 2024 年加入的会员姓名与加入日期，依日期排序。

**步骤**：

1. 用 `strftime('%Y', joined_at)` 取年份，和高字符串 `'2024'` 比较。
2. 显示 `name`、`joined_at`。
3. 排序 `ORDER BY joined_at`。

**解答**：

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```
:::

:::example[📝 例题 2：到货日是哪一天？]
**题目**：订单 1 的订购日是 `2023-01-10`。假设书籍需要 30 天到货，请用 SQL 算出到货日。

**步骤**：

1. 用 `date(ordered_at, '+30 days')` 加上 30 天。
2. 只查询 `id = 1`。
3. 字段取别名 `due_date`。

**解答**：

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

到货日是 `2023-02-09`。
:::

:::try[🧪 试试看]
写一句 SQL，列出 2023 年成立的订单有几笔（提示：先用 `WHERE strftime('%Y', ordered_at) = '2023'`；计数函数下一节会教）。
:::

:::key[🔑 名词卡]
**`date()`**：处理日期（搭配 `'+30 days'` 等修饰词）。**`strftime(格式, 日期)`**：把日期转成指定格式。**`julianday()`**：把日期转成「儒略日数」，相减可得天数差。
:::

:::quiz[🧠 小测 4-2]
**1. 想在 SQLite 取出 `ordered_at` 的年份，正确写法是？**
- [x] `strftime('%Y', ordered_at)`
- [ ] `YEAR(ordered_at)`
- [ ] `ordered_at.year`

> 解析：SQLite 用 `strftime`；`YEAR()` 是 MySQL／SQL Server 的函数。

**2. `date('2024-01-31', '+30 days')` 的结果是什么？**
- [x] 2024-03-01（含闰年 2 月 29 天）
- [ ] 2024-02-30
- [ ] 2024-01-61

> 解析：2024 年是闰年，1 月 31 日加 30 天：2 月有 29 天，到达 3 月 1 日。

**3. 想算两个日期相差几天，下列哪个做法正确？**
- [x] `julianday(日期1) - julianday(日期2)`
- [ ] `日期1 - 日期2`
- [ ] `days(日期1, 日期2)`

> 解析：两者转成儒略日后相减即可得天数差（在 SQLite 中是浮点数）。
:::

## 4-3 汇总函数：把多行变成一个数字

**汇总函数**把很多行合成一个结果。最常用的有五个：

| 函数 | 意思 | 例子 |
| --- | --- | --- |
| `COUNT(*)` | 有几行 | 书籍总数 |
| `COUNT(字段)` | 该字段有几行「有值」 | 有填城市的会员数 |
| `SUM(字段)` | 总和 | 库存总数 |
| `AVG(字段)` | 平均 | 平均书价 |
| `MIN`／`MAX` | 最小／最大值 | 最便宜／最贵的书 |

```sql
SELECT
  COUNT(*) AS total_books,
  MIN(price) AS min_price,
  MAX(price) AS max_price,
  ROUND(AVG(price), 1) AS avg_price,
  SUM(stock) AS total_stock
FROM books;
```

```text
total_books | min_price | max_price | avg_price | total_stock
12          | 260       | 560       | 390.0     | 168
```

### COUNT(*) 与 COUNT(字段) 的差别

`COUNT(*)` 计算「行数」；`COUNT(字段)` 只计算该字段**不是 NULL** 的行数：

```sql
SELECT COUNT(*) AS total, COUNT(city) AS with_city FROM customers;
```

```text
total | with_city
9     | 8
```

9 位会员里有 1 位的城市没填（`NULL`），所以 `COUNT(city)` 只有 8。

### 配合 DISTINCT

汇总函数可以和 `DISTINCT` 一起用，计算「不重复」的数量：

```sql
SELECT COUNT(*) AS n, COUNT(DISTINCT category_id) AS cats FROM books;
```

```text
n  | cats
12 | 4
```

12 本书，但只有 4 个不同的分类。

### 计算金额：SUM 搭配运算式

`order_items` 记录了每笔明细的数量与单价，把两者相乘再全部加总就是总金额：

```sql
SELECT SUM(quantity * unit_price) AS total_amount FROM order_items;
```

```text
total_amount
12640
```

:::tip[💡 小技巧]
`AVG` 会**略过 NULL**，只除以有值的行数。例如 9 位会员有 8 位有城市，`COUNT(city)` 是 8，`AVG` 若用在只有 NULL 的字段返回的也是 NULL。若想让 NULL 当成 0 计算，要先用 `COALESCE(字段, 0)`。
:::

:::warning[⚠️ 常见错误]
`SELECT title, COUNT(*) FROM books;` 会出错或得到不明所以的结果——因为 `title` 是「每一行的值」，`COUNT(*)` 是「全部行的总数」，两者不能混在同一个查询里。要显示明细字段必须分组（下一节的 `GROUP BY`）。
:::

:::example[📝 例题 1：计算平均书价与库存总数]
**题目**：算出 `books` 表的书籍总数、平均价格（四舍五入到小数一位）与库存总数。

**步骤**：

1. 书籍总数：`COUNT(*)`。
2. 平均价格：`ROUND(AVG(price), 1)`。
3. 库存总数：`SUM(stock)`。

**解答**：

```sql
SELECT COUNT(*) AS total_books, ROUND(AVG(price), 1) AS avg_price, SUM(stock) AS total_stock FROM books;
```

结果：总数 12、平均价格 390.0、库存总数 168。
:::

:::example[📝 例题 2：有多少订单已被取消？]
**题目**：请写一句 SQL，算出状态为 `cancelled` 的订单数量。

**步骤**：

1. 先用 `WHERE status = 'cancelled'` 筛出已取消的订单。
2. 用 `COUNT(*)` 计数。
3. 取别名 `cancelled_orders`。

**解答**：

```sql
SELECT COUNT(*) AS cancelled_orders FROM orders WHERE status = 'cancelled';
```

答案是 2 笔。
:::

:::try[🧪 试试看]
写一句 SQL，算出 `order_items` 表里最贵的单价（`MAX(unit_price)`）与最便宜的单价（`MIN(unit_price)`）。
:::

:::key[🔑 名词卡]
**汇总函数**：把多行合成一个数值，例如 `COUNT`、`SUM`、`AVG`、`MIN`、`MAX`。**`COUNT(*)`**：计算行数。**`COUNT(字段)`**：只计算非 NULL 的行数。**`DISTINCT` 搭配汇总**：计算不重复的数量。
:::

:::quiz[🧠 小测 4-3]
**1. `COUNT(*)` 与 `COUNT(city)` 的差别是什么？**
- [x] `COUNT(*)` 算全部行数；`COUNT(city)` 只算 `city` 不是 NULL 的行数
- [ ] 完全一样
- [ ] `COUNT(*)` 只算第一行

> 解析：汇总函数会忽略 NULL，所以 `COUNT(字段)` 和 `COUNT(*)` 的结果可能不同。

**2. 想算出 `order_items` 的总金额，最合适的写法是？**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`
- [ ] `SELECT ADD(quantity, unit_price) FROM order_items;`

> 解析：先逐行相乘，再用 `SUM` 加总。

**3. `SELECT COUNT(DISTINCT city) FROM customers;` 的作用是什么？**
- [x] 计算有几个不同的城市（不含 NULL）
- [ ] 计算所有会员人数
- [ ] 把城市排序

> 解析：`DISTINCT` 先去重，再交由 `COUNT` 计算，得出不重复的城市数。
:::

## 4-4 分组：GROUP BY 与 HAVING

「每个分类有几本书、平均价格多少？」这种**分组统计**是数据库最常用的功能之一。`GROUP BY` 会把同一个值的行放进同一组，再对每组计算汇总：

```sql
SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY category_id;
```

```text
category_id | books | avg_price
1           | 4     | 322.5
2           | 4     | 495.0
3           | 2     | 415.0
4           | 2     | 290.0
```

意思是：「把 `books` 依照 `category_id` 分成四组，各组算出有几本、平均多少钱。」

### 按订单状态分组统计

```sql
SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n DESC;
```

```text
status    | n
completed | 10
pending   | 3
cancelled | 2
```

### 按年份统计订单数

`GROUP BY` 不只能用在原始字段，也可以用在运算式上：

```sql
SELECT strftime('%Y', ordered_at) AS year, COUNT(*) AS orders
FROM orders GROUP BY year ORDER BY year;
```

```text
year | orders
2023 | 9
2024 | 6
```

### 热销排行

```sql
SELECT book_id, SUM(quantity) AS sold
FROM order_items
GROUP BY book_id
ORDER BY sold DESC, book_id
LIMIT 5;
```

```text
book_id | sold
1       | 4
2       | 4
4       | 4
11      | 4
9       | 3
```

### HAVING：筛选「分组后的结果」

`WHERE` 是「分组前」筛选行；`HAVING` 是「分组后」筛选组。例如只看书本数超过 3 的分类：

```sql
SELECT category_id, COUNT(*) AS n FROM books GROUP BY category_id HAVING COUNT(*) >= 3;
```

```text
category_id | n
1           | 4
2           | 4
```

### 一个诀窍：SQL 的执行顺序

想象一下数据库执行 SQL 的顺序：

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

这张顺序表能解释很多常见疑问：为什么 `HAVING` 可以用汇总函数而 `WHERE` 不行（因为 `GROUP BY` 还没发生）、为什么 `WHERE` 不能直接用 `SELECT` 的别名（别名还不算出来）。

:::tip[💡 小技巧]
SQLite 与 MySQL 默认允许 `SELECT` 出现没有放进 `GROUP BY` 的字段（结果会挑其中一行的值），但**标准 SQL 不允许**；PostgreSQL 与开启 `ONLY_FULL_GROUP_BY` 的 MySQL 会报错。好习惯是：`SELECT` 里只放「分组字段」与「汇总函数」。
:::

:::warning[⚠️ 常见错误]
「分组后条件」误写在 `WHERE`：例如 `SELECT category_id, COUNT(*) FROM books WHERE COUNT(*) > 3 GROUP BY category_id;` 会出现 `misuse of aggregate function`。请改用 `HAVING`。另外，`GROUP BY` 之后没有出现的字段（像书名）也不能直接选。
:::

:::example[📝 例题 1：每个城市的会员人数]
**题目**：依城市分组，列出各城市的会员人数，人数多的排前面。

**步骤**：

1. 依 `city` 分组：`GROUP BY city`。
2. 计算人数：`COUNT(*) AS members`。
3. 排序：`ORDER BY members DESC`。

**解答**：

```sql
SELECT city, COUNT(*) AS members FROM customers GROUP BY city ORDER BY members DESC, city;
```

```text
city   | members
台中   | 3
台北   | 3
NULL   | 1
台南   | 1
高雄   | 1
```
:::

:::example[📝 例题 2：平均价格超过 400 的分类]
**题目**：找出平均书价超过 400 的分类编号与其平均价格。

**步骤**：

1. 依 `category_id` 分组并计算 `AVG(price)`。
2. 分组后条件用 `HAVING AVG(price) > 400`。
3. 依平均价格由高到低排序。

**解答**：

```sql
SELECT category_id, AVG(price) AS avg_price
FROM books
GROUP BY category_id
HAVING AVG(price) > 400
ORDER BY avg_price DESC;
```

结果为分类 2（495.0）与分类 3（415.0）。
:::

:::try[🧪 试试看]
写一句 SQL，算出「每本书被订购的总数量」（依 `book_id` 分组、`SUM(quantity)`），再只留下总数量至少 3 的书。
:::

:::key[🔑 名词卡]
**`GROUP BY`**：分组统计。**`HAVING`**：分组后的条件筛选。**执行顺序**：`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`。**热销排行**：先分组加总，再排序取前几名。
:::

:::quiz[🧠 小测 4-4]
**1. 想统计「每种订单状态各有几笔」，应该用哪一句？**
- [x] `SELECT status, COUNT(*) FROM orders GROUP BY status;`
- [ ] `SELECT COUNT(*) FROM orders WHERE status = status;`
- [ ] `SELECT status FROM orders ORDER BY status;`

> 解析：分组统计需要 `GROUP BY` 加上汇总函数。

**2. 下列哪个条件必须写在 `HAVING` 而不能写在 `WHERE`？**
- [x] `COUNT(*) > 3`
- [ ] `price > 400`
- [ ] `status = 'completed'`

> 解析：汇总函数（`COUNT`、`SUM` 等）的条件要放在 `HAVING`，因为分组后才有结果。

**3. SQL 的执行顺序中，`WHERE` 与 `GROUP BY` 哪个先？**
- [x] `WHERE` 先
- [ ] `GROUP BY` 先
- [ ] 两者同时

> 解析：先由 `WHERE` 筛选行，再对筛选后的行做 `GROUP BY` 分组。

**4. `SELECT category_id, COUNT(*) FROM books GROUP BY category_id;` 的结果共有几行？**
- [x] 4 行（每个分类一行）
- [ ] 1 行（总数）
- [ ] 12 行（每本书一行）

> 解析：`GROUP BY category_id` 把数据分成 4 组，因此结果有 4 行。
:::

:::challenge[🔥 挑战题]
书店老板想知道：「每个月完成（`completed`）的订单，总共有几笔、总金额多少？」请写出一句 SQL：只考虑 `status = 'completed'` 的订单，依年-月分组，显示月份、订单笔数，以及该月订单明细的总金额（需要把 `orders` 与 `order_items` 用 `order_id` 对起来，这是下一章 JOIN 的内容，你可以先试试看）。
:::

:::exam[🏆 大测：第 4 章]
**1. `UPPER('sql')` 的结果是什么？**
- [x] `SQL`
- [ ] `sql`
- [ ] `Sql`

> 解析：`UPPER` 把字符串转成大写。

**2. `LENGTH('書店')` 的结果是什么？**
- [x] 2
- [ ] 4
- [ ] 1

> 解析：SQLite 的 `LENGTH` 计算字符数，两个中文字就是 2。

**3. `SUBSTR('abcdef', 2, 3)` 的结果是什么？**
- [x] `bcd`
- [ ] `abc`
- [ ] `def`

> 解析：从第 2 个字符开始取 3 个，得到 `bcd`。

**4. 在 SQLite 中，取出日期年份要用哪个函数？**
- [x] `strftime('%Y', 日期)`
- [ ] `YEAR(日期)`
- [ ] `DATEYEAR(日期)`

> 解析：SQLite 用 `strftime` 的 `%Y` 代码。

**5. `SELECT COUNT(*), COUNT(city) FROM customers;` 结果是？**
- [x] 9 与 8
- [ ] 9 与 9
- [ ] 8 与 8

> 解析：9 位会员中有 1 位城市为 NULL，所以 `COUNT(city)` 是 8。

**6. 想计算 `order_items` 的总金额（quantity × unit_price），正确写法是？**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT SUM(quantity) * SUM(unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`

> 解析：每一行先相乘再全部相加；第二个选项会把两个总和相乘，结果错得离谱。

**7. 要统计每个分类有几本书，`GROUP BY` 后面应该放什么？**
- [x] `category_id`
- [ ] `price`
- [ ] `title`

> 解析：要「每类一行」，就依 `category_id` 分组。

**8. 哪一个子句可以筛选「平均价格大于 400」的分组？**
- [x] `HAVING AVG(price) > 400`
- [ ] `WHERE AVG(price) > 400`
- [ ] `ORDER BY AVG(price) > 400`

> 解析：`HAVING` 才是分组后的条件；`WHERE` 不能直接使用汇总函数。

**9. `SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n;` 排在第一行的是哪一个状态？**
- [x] `cancelled`（2 笔）
- [ ] `completed`（10 笔）
- [ ] `pending`（3 笔）

> 解析：`ORDER BY n` 是递增排序，最小的 2 笔（cancelled）排第一。

**10. SQL 的执行顺序，下列哪一个是正确的？**
- [x] `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`
- [ ] `SELECT → FROM → WHERE → GROUP BY → HAVING`
- [ ] `GROUP BY → FROM → WHERE → HAVING → SELECT`

> 解析：先确定数据来源（FROM），筛选行（WHERE），分组（GROUP BY），筛选分组（HAVING），再选字段输出（SELECT）。
:::
