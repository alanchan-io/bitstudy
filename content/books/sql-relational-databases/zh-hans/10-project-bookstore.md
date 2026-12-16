---
title: 实战项目：书店数据库
order: 10
level: 2
minutes: 22
summary: '把前面九章学到的东西整合起来：从需求与数据表开始，建立订单总额视图，写出分类营收、会员消费排行、每月营收、滞销书、库存警示与客单价六个报表，最后把结果导出并接上 Python。'
---

:::note[📌 本章重点]
这是一章**项目实战**。我们把「书香书店」当成一个真实的小项目：先确认需求与数据，再一步一步写出老板要的报表查询，最后把查询结果导出 CSV、接上 Python 程序。请打开你的 `bookstore.db`，跟着做一遍。
:::

## 10-1 项目目标：先读懂需求

书店老板传来一段话：

> 「我想知道：哪个分类最好卖、哪些客人花最多钱、每个月赚多少、有没有书卖不出去、哪些书快没货了、客人平均一笔订单花多少。每周给我一份报表就好。」

会用 SQL 的人，第一件事不是打开数据库，而是把这段话翻成**问题清单**。我们逐句拆解：

| 老板说的话 | 要回答的问题 | 需要的数据表 |
| --- | --- | --- |
| 哪个分类最好卖 | 每个分类的「已完成」订单营收 | `categories`、`books`、`order_items`、`orders` |
| 哪些客人花最多钱 | 每位会员的累计消费金额（前 5 名） | `customers`、`orders`、`order_items` |
| 每个月赚多少 | 每月（依订单日期）的营收 | `orders`、`order_items` |
| 有没有书卖不出去 | 没有出现在任何已完成订单的书 | `books`、`order_items`、`orders` |
| 哪些书快没货了 | 库存小于等于 5 的书 | `books` |
| 平均一笔订单花多少 | 已完成订单的平均金额 | `orders`、`order_items` |

### 项目数据表回顾

第 2 章建立的五张表：

```text
categories (id, name)
books (id, title, author, category_id, price, stock, published_year)
customers (id, name, email, city, joined_at)
orders (id, customer_id, ordered_at, status)
order_items (id, order_id, book_id, quantity, unit_price)
```

**关键字段提醒**：

- `orders.status`：只有 `'completed'` 的订单才算是实际营收。
- `order_items.unit_price`：下单当时的价格，计算金额要用它，而不是 `books.price`。
- 金额公式：`quantity * unit_price`。

:::tip[💡 小技巧]
做报表前先写下「口径」（也就是定义）：这份报表的「营收」是否包含 `pending` 与 `cancelled` 订单？本书一律**只算 `status = 'completed'`**。先定义清楚，之后才不会各说各话。
:::

:::warning[⚠️ 常见错误]
忘记过滤订单状态就直接 `SUM(quantity * unit_price)`，会把已取消与待处理的订单也算进营收。在本书的数据中，全部明细总额是 12640，但已完成订单的营收其实是 8240——差了一千多块。
:::

:::example[📝 例题 1：把需求翻成问题]
**题目**：老板又说：「我想知道哪些客人的最后一次消费是什么时候。」请问这要查哪些表、用什么顺序？

**步骤**：

1. 需要客人的姓名 → `customers`。
2. 每位客人的订单日期 → `orders`。
3. 每位客人取「最大的 `ordered_at`」，即 `MAX(ordered_at)`；分组条件是 `GROUP BY 客人`。
4. 结果没有订单的客人可用 `LEFT JOIN` 处理。

**解答**：`customers LEFT JOIN orders ON ...`，依客人分组并取 `MAX(ordered_at)`。
:::

:::example[📝 例题 2：确认「营收」的定义]
**题目**：下列哪一种写法算出的才是「已完成订单的营收」？
① `SELECT SUM(quantity * unit_price) FROM order_items;`
② 在 `order_items` 与 `orders` 连接后加上 `WHERE o.status = 'completed'` 的 `SUM`。
③ `SELECT SUM(price) FROM books;`

**步骤**：

1. ① 没有过滤订单状态，包含已取消与待处理。
2. ② 有连接 `orders` 并筛选 `completed`，正确。
3. ③ 算的是书籍定价总和，和营收无关。

**解答**：②。
:::

:::try[🧪 试试看]
把老板的话再读一遍，自己补上一个你觉得他「也会想知道」的问题（例如「哪个作者最畅销」），并写出需要哪些表。
:::

:::key[🔑 名词卡]
**项目需求**：用户想知道的问题。**口径**：报表数字的计算定义（例如是否含已取消订单）。**营收**：本书定义为 `completed` 订单的 `SUM(quantity * unit_price)`。
:::

:::quiz[🧠 小测 10-1]
**1. 老板说「哪个分类最好卖」，最适合用什么来回答？**
- [x] 依分类分组，计算已完成订单的营收（或销售量）
- [ ] 直接用 `SELECT * FROM books;`
- [ ] 查询 `customers` 的数量

> 解析：要「每个分类有一个数字」，就要 JOIN 分类并 `GROUP BY` 分类。

**2. 本书计算营收时，只算哪一种状态的订单？**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> 解析：只有已完成的订单才算实际营收。

**3. 计算订单明细金额时，应该使用哪一个价格字段？**
- [x] `order_items.unit_price`
- [ ] `books.price`
- [ ] `books.published_year`

> 解析：`unit_price` 是下单当时的价格，才是历史金额的正确依据。
:::

## 10-2 检查数据与建立订单总额视图

### 第一步：确认数据都在

```sql
SELECT COUNT(*) AS orders, (SELECT COUNT(*) FROM order_items) AS items,
       (SELECT COUNT(*) FROM customers) AS customers
FROM orders;
```

```text
orders | items | customers
15     | 26    | 9
```

结果应该是 15 张订单、26 笔明细、9 位会员。如果数字不对，请回到第 2 章重新执行完整的建立脚本。

### 第二步：建立「订单总额」视图

很多报表都以「一张订单多少钱」为基础，所以先把它做成 VIEW `v_order_totals`：

```sql
CREATE VIEW v_order_totals AS
SELECT o.id AS order_id,
       o.customer_id,
       o.ordered_at,
       o.status,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id;
```

查询前五张订单：

```sql
SELECT * FROM v_order_totals ORDER BY order_id LIMIT 5;
```

```text
order_id | customer_id | ordered_at | status    | total
1        | 1           | 2023-01-10 | completed | 1140
2        | 2           | 2023-02-05 | completed | 380
3        | 1           | 2023-03-12 | completed | 860
4        | 3           | 2023-04-02 | completed | 1040
5        | 4           | 2023-05-20 | cancelled | 760
```

有了这个 VIEW，之后要用「订单总额」就很方便。例如各状态的平均订单金额：

```sql
SELECT status, COUNT(*) AS orders, ROUND(AVG(total), 1) AS avg_total
FROM v_order_totals
GROUP BY status
ORDER BY orders DESC;
```

```text
status    | orders | avg_total
completed | 10     | 824.0
pending   | 3      | 1120.0
cancelled | 2      | 520.0
```

（`pending` 的平均更高，是因为订单 15 与 11 的内容较多，而且还没付款，所以不算营收。）

:::tip[💡 小技巧]
看到 `COALESCE(SUM(...), 0)` 了吗？因为用的是 `LEFT JOIN`，如果一张订单完全没有明细，`SUM` 会是 `NULL`，用 `COALESCE` 让它变成 0，报表上看起来才不会有空白的金额。
:::

:::warning[⚠️ 常见错误]
「建立 VIEW」只需要做一次。如果你重复执行 `CREATE VIEW v_order_totals AS ...` 会得到 `table v_order_totals already exists`。想重建可先 `DROP VIEW v_order_totals;` 再建立。
:::

:::example[📝 例题 1：订单总额视图的用途]
**题目**：为什么要把「订单总额」做成 VIEW，而不是每次查询都重新写？

**步骤**：

1. 订单总额需要 JOIN `order_items` 并 `SUM(quantity * unit_price)`，每次都写很长。
2. 多个报表都会用到同样的计算。
3. 做成 VIEW 之后只要一句 `SELECT * FROM v_order_totals`，也确保大家算法一致。

**解答**：减少重复、确保计算方式一致且可重复使用。
:::

:::example[📝 例题 2：找出总额最高的订单]
**题目**：用 `v_order_totals` 找出总额最高的前三张订单（显示编号、日期、状态、总额）。

**步骤**：

1. 查询 `v_order_totals`。
2. `ORDER BY total DESC`。
3. `LIMIT 3`。

**解答**：

```sql
SELECT order_id, ordered_at, status, total
FROM v_order_totals
ORDER BY total DESC
LIMIT 3;
```
:::

:::try[🧪 试试看]
用 `v_order_totals` 写一句 SQL，列出状态为 `completed` 而且总额大于 1000 的订单编号与总额。
:::

:::key[🔑 名词卡]
**`v_order_totals`**：每张订单的总额视图。**`COALESCE` 搭配汇总**：把没有明细的 `NULL` 转成 0。**`DROP VIEW ...`**：删除视图，才能在修改定义后重建。
:::

:::quiz[🧠 小测 10-2]
**1. 建立 `v_order_totals` 时，为什么用 `LEFT JOIN order_items` 而不是 `INNER JOIN`？**
- [x] 才能保留「没有任何明细」的订单，总额显示 0
- [ ] `INNER JOIN` 的语法比较长
- [ ] 没有差别，结果一模一样

> 解析：`LEFT JOIN` 才不会漏掉没有明细的订单；搭配 `COALESCE` 把 NULL 变 0。

**2. 如果重复执行同一个 `CREATE VIEW` 指令会发生什么？**
- [x] 会出现 `table v_order_totals already exists` 的错误
- [ ] 会自动重新定义，不会出错
- [ ] 会删除原本的数据

> 解析：建立前要先 `DROP VIEW` 或改用 `CREATE VIEW IF NOT EXISTS`（后者不会更新旧定义）。

**3. 建立 `v_order_totals` 时，为什么要用 `COALESCE(SUM(...), 0)`？**
- [x] 让没有明细的订单总额显示为 0，而不是 NULL
- [ ] 让总额变成文字
- [ ] 防止 SQL 注入

> 解析：LEFT JOIN 没有配对时 `SUM` 会返回 NULL，用 `COALESCE` 转成 0，报表才不会出现空白。
:::

## 10-3 完成核心报表查询

以下六个查询就是老板要的核心报表。每一个都写在 `v_order_totals` 之外，直接从原始数据表 JOIN 取得。

### 报表 1：各分类营收

```sql
SELECT c.name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
FROM categories c
JOIN books b ON b.category_id = c.id
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY revenue DESC;
```

```text
category | revenue
電腦科技 | 3980
文學小說 | 2680
商業理財 | 1280
生活風格 | 300
```

### 报表 2：会员消费排行（前 5 名）

```sql
SELECT c.name AS customer, COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY spent DESC
LIMIT 5;
```

```text
customer | orders | spent
王小明   | 3      | 2420
陳志明   | 2      | 2160
林雅婷   | 2      | 1470
張家豪   | 1      | 900
郭佩君   | 1      | 670
```

注意 `COUNT(DISTINCT o.id)`：因为连接了 `order_items`，一张订单会出现在多行，必须用 `DISTINCT` 才不会把订单数算多。

### 报表 3：每月营收

```sql
SELECT strftime('%Y-%m', o.ordered_at) AS month,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY month
ORDER BY month;
```

```text
month   | orders | revenue
2023-01 | 1      | 1140
2023-02 | 1      | 380
2023-03 | 1      | 860
2023-04 | 1      | 1040
2023-07 | 1      | 1090
2023-08 | 1      | 900
2023-11 | 1      | 620
2024-01 | 1      | 420
2024-03 | 1      | 1120
2024-04 | 1      | 670
```

### 报表 4：从未卖出的书

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

```text
title
資料庫原理入門
居家收納指南
```

这两本书只在取消的订单中出现过，等于从来没有真正卖出去。

### 报表 5：库存警示

```sql
SELECT id, title, stock
FROM books
WHERE stock <= 5
ORDER BY stock, id;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 0
10 | 居家收納指南     | 0
8  | 創意行銷密碼     | 5
```

### 报表 6：平均订单金额（客单价）

```sql
SELECT ROUND(SUM(oi.quantity * oi.unit_price) / 10.0, 1) AS avg_order_value
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed';
```

```text
avg_order_value
824.0
```

`10.0` 是已完成订单的笔数。在实务上，应该用 `COUNT(DISTINCT o.id)` 动态算出笔数，而不是写死——可以试着把 `/ 10.0` 换成 `/ (SELECT COUNT(*) FROM orders WHERE status = 'completed')` 看看。

:::tip[💡 小技巧]
把每个报表存成一个 `.sql` 文件（例如 `report_category_revenue.sql`），并在文件顶端用 `--` 注释写清楚：用途、口径（是否只算已完成）、修改记录。下周老板要同样的报表时，直接执行这个文件就好。
:::

:::warning[⚠️ 常见错误]
报表 2 用的是「JOIN 之后分组」：如果没有加 `WHERE o.status = 'completed'`，所有订单（含取消）都会算进 `spent`。另一种常见错误是在多表 JOIN 中用 `COUNT(*)` 算订单数，结果会变成「明细笔数」。请改用 `COUNT(DISTINCT o.id)`。
:::

:::example[📝 例题 1：年平均订单金额]
**题目**：请写一句 SQL，算出 2023 年与 2024 年「各自」的年营收与订单笔数。

**步骤**：

1. 用 `strftime('%Y', o.ordered_at)` 取年份并分组。
2. 过滤 `o.status = 'completed'`。
3. 计算 `COUNT(DISTINCT o.id)` 与 `SUM(oi.quantity * oi.unit_price)`。

**解答**：

```sql
SELECT strftime('%Y', o.ordered_at) AS year,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY year
ORDER BY year;
```

结果：2023 年 7 笔订单、营收 6030；2024 年 3 笔订单、营收 2210。
:::

:::example[📝 例题 2：找出「卖得最好的书」]
**题目**：请写一句 SQL，列出已完成订单中销量（数量加总）前 5 名的书名与销量。

**步骤**：

1. JOIN `books`、`order_items`、`orders`。
2. 条件 `o.status = 'completed'`。
3. 依书分组：`GROUP BY b.id`，计算 `SUM(oi.quantity)`，排序后 `LIMIT 5`。

**解答**：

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
:::

:::try[🧪 试试看]
写一句 SQL，找出「从未有过已完成订单」的会员（应只有曾建國一人），再试着算出每位会员的「最后一次完成订单日期」。
:::

:::key[🔑 名词卡]
**`COUNT(DISTINCT o.id)`**：多表连接后正确计算订单数的方法。**`strftime('%Y-%m', ...)`**：按月分组的常用写法。**口径一致**：所有营收报表都只算 `completed`。**`NOT EXISTS`**：找出从未发生的关联。
:::

:::quiz[🧠 小测 10-3]
**1. 要计算「每个分类的营收」，下列哪一句最正确？**
- [x] `SELECT c.name, SUM(oi.quantity * oi.unit_price) FROM categories c JOIN books b ON b.category_id = c.id JOIN order_items oi ON oi.book_id = b.id JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed' GROUP BY c.id;`
- [ ] `SELECT c.name, SUM(b.price) FROM categories c JOIN books b ON b.category_id = c.id GROUP BY c.id;`
- [ ] `SELECT name, COUNT(*) FROM categories GROUP BY id;`

> 解析：要串起分类、书、明细、订单，过滤状态后依分类加总明细金额。

**2. 报表「会员消费排行」中，为什么要用 `COUNT(DISTINCT o.id)` 计算订单数？**
- [x] 因为 JOIN 明细后同一张订单会出现多行，必须去重
- [ ] 因为 `COUNT(*)` 不能用在 JOIN
- [ ] 因为 `DISTINCT` 会让查询变快

> 解析：一笔订单配到多笔明细会重复出现，`DISTINCT` 才不会算多。

**3. 要找出「从来没有被完成订单买过」的书，最直接的做法是？**
- [x] 用 `NOT EXISTS` 检查该书在已完成订单的明细中是否存在
- [ ] 用 `SELECT * FROM books;`
- [ ] 用 `LEFT JOIN` 后不加任何条件

> 解析：`NOT EXISTS` 能精准找出「不存在」的关联。
:::

## 10-4 导出报表、接上 Python 与延伸练习

### 导出 CSV

**DB Browser for SQLite**：在 Execute SQL 标签页执行查询后，于结果表格上方选「导出」→ 选择 CSV。

**命令行工具（可选）**：`sqlite3` 已经内置 CSV 导出：

```text
sqlite3 -header -csv bookstore.db "SELECT * FROM v_order_totals ORDER BY order_id;" > orders.csv
```

`-header` 会把字段名称放在第一行，`-csv` 以 CSV 格式输出。

### 用 Python 执行查询

Python 内置 `sqlite3` 模块，不用安装任何东西：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
con.row_factory = sqlite3.Row

rows = con.execute("""
    SELECT c.name AS customer,
           SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

for row in rows:
    print(f"{row['customer']}: {row['spent']}")
```

输出：

```text
王小明: 2420
陳志明: 2160
林雅婷: 1470
張家豪: 900
郭佩君: 670
```

几个重点：

- **`con.row_factory = sqlite3.Row`** 让查询结果可以用字段名称取值（`row['spent']`），比用位置（`row[1]`）好读。
- 记得用**参数化查询**传入变量（第 9 章）：`con.execute("SELECT * FROM books WHERE id = ?", (book_id,))`。
- 用完调用 `con.close()`；写入操作记得 `con.commit()`。
- 若要在报表中显示中文，确保输出编码是 UTF-8（Windows 命令提示符可能需要设置 `chcp 65001`）。

### 延伸练习

1. **作者排行榜**：哪一位作者的书卖得最好（依销售数量）？
2. **回购率**：有多少会员下过两次以上的已完成订单？
3. **分类平均折扣**：假设想促销「電腦科技」类并提供九折，请算出折后的总价（`CAST` 或 `ROUND`）。
4. **分页函数**：用 CTE 与 `ROW_NUMBER()`（SQLite 3.25+）做出「每个分类中价格最高的前三本书」。（`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`）
5. **设计一张新表**：加入「书评」（会员、书、星等、内容、日期），写出建表 SQL 与查询「平均星等最高的前五本书」。
6. **改用 PostgreSQL 或 MySQL**：把本章数据库的建表语法改写，体验不同数据库的差异（这会用到 MySQL 的 `AUTO_INCREMENT`、PostgreSQL 的 `SERIAL` 等）。

### 学完之后

你已经会从「一张表都看不懂」到写出真实的报表。接下来推荐：

- 《用电子表格做数据分析》：把查询结果拿到电子表格做透视分析与图表。
- 《数据可视化》：把 SQL 查出的数字画成图表。
- 《后端入门：HTTP、API 与数据库》：把数据库接到网站后端。
- 《数据工程入门：ETL、数据仓库与管道》：数据量变大之后的世界。

:::tip[💡 小技巧]
把这一章的六个报表查询与 `create view` 整理成一个 `report.sql`，下次只要执行一次就能得到全部结果。当你持续维护这个文件，你就已经在实践数据工程的第一步了。
:::

:::warning[⚠️ 常见错误]
导出的 CSV 如果直接用 Excel 打开，中文可能变成乱码。这通常是编码问题：用「数据 → 从文本文件导入」并选择 UTF-8 编码即可。另外，CSV 中的逗号与换行要正确加引号（大部分工具会自动处理）。
:::

:::example[📝 例题 1：用 Python 取得书名与库存]
**题目**：写一段 Python 程序，列出 `stock <= 5` 的书名与库存。

**步骤**：

1. 使用 `sqlite3.connect` 连接。
2. 执行 `SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock`。
3. 逐行打印。

**解答**：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
for title, stock in con.execute("SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock"):
    print(title, stock)
con.close()
```
:::

:::example[📝 例题 2：把结果存成 CSV 文件]
**题目**：用 Python 把「会员消费排行」的结果写入 `member_ranking.csv`。

**步骤**：

1. 执行排行查询。
2. 用 `csv.writer` 写入文件，第一行写字段名称。
3. 使用 `newline=""` 避免 Windows 出现多余空白行。

**解答**：

```python
import csv
import sqlite3

con = sqlite3.connect("bookstore.db")
rows = con.execute("""
    SELECT c.name, SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

with open("member_ranking.csv", "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["customer", "spent"])
    writer.writerows(rows)

con.close()
```
:::

:::try[🧪 试试看]
执行一个你觉得最有趣的延伸练习（例如分组的 `ROW_NUMBER()`），并把 SQL 与结果存进 `report.sql`。
:::

:::key[🔑 名词卡]
**CSV 导出**：DB Browser 的导出按钮或 `sqlite3 -header -csv` 命令。**`sqlite3.Row`**：让 Python 以字段名取值的行对象。**`ROW_NUMBER()`**：窗口函数，常用于分组内排名。**`utf-8-sig`**：写 CSV 时加 BOM，方便 Excel 正确识别中文。
:::

:::quiz[🧠 小测 10-4]
**1. 在 Python 的 `sqlite3` 中，想用字段名称取值（`row['spent']`），应该先设置什么？**
- [x] `con.row_factory = sqlite3.Row`
- [ ] `con.execute("PRAGMA header")`
- [ ] 什么都不用设置，默认就可以

> 解析：默认返回的是 tuple，要用 `sqlite3.Row` 才能用字段名称取值。

**2. 命令行工具 `sqlite3 -header -csv bookstore.db "SELECT ..."` 的输出是？**
- [x] 包含标题字段的 CSV 格式文字
- [ ] 图片文件
- [ ] 一份 HTML 网页

> 解析：`-header` 加标题行、`-csv` 指定输出为 CSV。

**3. 用 Python 写入 CSV 时，为何使用 `encoding="utf-8-sig"`？**
- [x] 让 Excel 正确识别 UTF-8 中文
- [ ] 可以用密码保护文件
- [ ] 让文件容量变大

> 解析：`utf-8-sig` 会加上 BOM，Excel 常用它判断编码，以免中文乱码。
:::

:::challenge[🔥 挑战题]
请设计一个「每周运营摘要」查询（可以用一句 SQL，或分成几个 CTE），一次回答老板要的六件事中的三件：本月营收（以最新月份计）、目前库存警示书目数量、消费排行第一名。并用 Python 把结果写成一个 JSON 文件（提示：`json.dump`）。
:::

:::exam[🏆 大测：第 10 章]
**1. 报表中「营收」口径默认只算哪一种订单状态？**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> 解析：只有已完成的订单才算实际营收。

**2. `v_order_totals` 视图是用哪一种查询建立的？**
- [x] `orders LEFT JOIN order_items` 后 `GROUP BY o.id` 加总
- [ ] `customers` 表的拷贝
- [ ] `books` 表的摘要

> 解析：每张订单的总额来自它的明细加总。

**3. 报表「各分类营收」需要连接哪几张表？**
- [x] `categories`、`books`、`order_items`、`orders`
- [ ] 只需要 `books`
- [ ] 只需要 `customers` 与 `orders`

> 解析：分类名称在 `categories`、归属在 `books`、金额在 `order_items`、状态在 `orders`。

**4. 在多表 JOIN 中，算「订单笔数」应该用哪一个？**
- [x] `COUNT(DISTINCT o.id)`
- [ ] `COUNT(*)`
- [ ] `COUNT(oi.id)`

> 解析：JOIN 明细后订单会重复，必须 `DISTINCT`。

**5. 要找出「从未出现在任何已完成订单中的书」，最合适的是？**
- [x] `NOT EXISTS` 搭配子查询
- [ ] `ORDER BY title`
- [ ] `LEFT JOIN` 后不加条件

> 解析：子查询检查该书是否有已完成订单的明细，不存在者即为答案。

**6. 报表 6 的「客单价」等于什么？**
- [x] 已完成订单的总营收除以已完成订单笔数
- [ ] 所有书本的定价总和
- [ ] 会员人数除以订单数

> 解析：客单价是平均每张已完成订单的金额。

**7. Python 中 `sqlite3` 返回的行，默认可以用什么取值？**
- [x] 位置索引（如 `row[1]`）
- [ ] 字段名称（如 `row['name']`）无须任何设置
- [ ] 只能用 `row.get()`

> 解析：默认是 tuple，用位置；要字段名需设 `row_factory = sqlite3.Row`。

**8. 想把查询结果交给 Excel 查看，最适合导出成哪一种格式？**
- [x] CSV
- [ ] ZIP
- [ ] PDF 表单

> 解析：CSV 是通用的表格交换格式，Excel 可以直接打开。

**9. 下列哪一个写法可以「依年-月」分组统计营收？**
- [x] `GROUP BY strftime('%Y-%m', ordered_at)`
- [ ] `GROUP BY ordered_at`
- [ ] `GROUP BY month(ordered_at)`

> 解析：SQLite 用 `strftime('%Y-%m', ...)` 取出年-月字符串后分组。

**10. 完成本书后，若想把 SQL 查询接到网站使用者界面，最合理的下一步是读哪一本书？**
- [x] 《后端入门：HTTP、API 与数据库》
- [ ] 《量子计算入门》
- [ ] 《电脑贴膜 DIY》

> 解析：把数据库接到网站后端是「后端入门」的内容；SQL 是它的基础。
:::
