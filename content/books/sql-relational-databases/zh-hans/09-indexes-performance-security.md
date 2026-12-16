---
title: 索引、性能与 SQL 注入
order: 9
level: 2
minutes: 22
summary: '理解索引如何加速查询、如何用 EXPLAIN QUERY PLAN 读懂查询计划、哪些写法会让索引失效，并学会用参数化查询防范 SQL 注入，以及性能与运维的实务习惯。'
---

:::note[📌 本章重点]
数据库不但要「查得到」，还要「查得快」与「查得安全」。本章学会索引与查询计划（性能的两把钥匙），以及 SQL 注入的原理与防范（安全的基本功）。
:::

## 9-1 索引是什么

想象一本两百页的书，如果要找「写到『索引』这个词的地方」，没有目录与索引就只能一页一页翻。数据库也是一样：**没有索引时，要找到符合条件的行，只能从第一行扫到最后一行**（称为**全表扫描**，full table scan）。数据库有数百万行时，就非常慢。

**索引（index）** 就像书末的「索引」：先排好某一列的值，并记住它们在哪一行，查询时就能直接跳到位。SQL 建索引的指令是 `CREATE INDEX`：

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);
```

- 索引名称：`idx_orders_customer`（惯例是 `idx_表_字段`）。
- 作用字段：`orders` 表的 `customer_id`。

索引建立在 `CREATE INDEX` 之后就会被数据库自动维护：之后新增、修改、删除数据时，索引也会同步更新。**建立索引的代价**是：占用额外空间、写入（`INSERT`/`UPDATE`/`DELETE`）变慢一点，因为索引也要一起更新。

### SQLite 自动建的索引

主键与 `UNIQUE` 约束，数据库会自动建立索引。查询 `sqlite_master` 可以看到：

```sql
SELECT name, sql FROM sqlite_master WHERE type = 'index' ORDER BY name;
```

```text
name                          | sql
idx_orders_customer           | CREATE INDEX idx_orders_customer ON orders(customer_id)
sqlite_autoindex_customers_1  | NULL
```

`sqlite_autoindex_customers_1` 就是 `customers.email UNIQUE` 自动产生的索引。

### 该在哪些字段建索引？

| 常见的索引字段 | 原因 |
| --- | --- |
| 外键字段（例如 `orders.customer_id`） | 常用来 JOIN、查询某人的订单 |
| 常出现在 `WHERE` 的字段 | 筛选条件用得多 |
| 常出现在 `ORDER BY` 的字段 | 可以避免额外排序 |
| 很少更新的字段 | 写入成本较低 |

**不要太随意建索引**：每个索引都会让写入变慢、占用空间。先找出**慢的查询**，再针对它需要的字段建索引。

### 复合索引

索引也可以包含多个字段：

```sql
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);
```

这个索引同时有助于「`customer_id` 条件」与「`customer_id` + `status` 一起的条件」。但对于「只有查 `status`」的查询帮助不大——因为索引的字段顺序是「先排 `customer_id`，再排 `status`」，只看后面的字段就无法直接定位（这称为**最左前缀原则**）。

:::tip[💡 小技巧]
同名字段索引通常对 JOIN 的外键最有效。设计外键时，记得顺手加一个索引；像 `order_items(order_id)` 这种字段，若没有索引，之后「查某张订单的明细」就会变全表扫描。
:::

:::warning[⚠️ 常见错误]
**索引不是越多越好**。每多一个索引，每次 `INSERT` 都要多写一份，数据量大时会让导入大幅变慢；而且占用空间。另外，小小的数据表（几百行）全表扫描已经很快，不一定需要索引。
:::

:::example[📝 例题 1：该为哪一个字段建索引？]
**题目**：书店网站常执行 `SELECT * FROM orders WHERE customer_id = 5;`。这个查询重复很频繁，应在什么字段建索引？

**步骤**：

1. 查询的筛选条件是 `customer_id`。
2. 在这个字段上建立索引：`CREATE INDEX idx_orders_customer ON orders(customer_id);`。
3. 建好后可用 `EXPLAIN QUERY PLAN` 确认（下一节）。

**解答**：在 `orders(customer_id)` 建立索引。
:::

:::example[📝 例题 2：用 UNIQUE 索引防止重复]
**题目**：想在 `customers.email` 上「防止重复」并「加速查询」，可以用哪一句 SQL？

**步骤**：

1. 防止重复是唯一性，使用 `CREATE UNIQUE INDEX`。
2. 指定表与字段：`ON customers(email)`。
3. 不过 `email` 字段已经有 `UNIQUE` 约束（`customers.email NOT NULL UNIQUE`），数据库已自动建好索引，所以其实**不需要再建**。

**解答**：`CREATE UNIQUE INDEX idx_customers_email ON customers(email);` 可以达到效果；但这个字段已有 `UNIQUE`，不必重复建。
:::

:::try[🧪 试试看]
对 `order_items(order_id)` 建立索引 `idx_order_items_order`，再用 `SELECT name FROM sqlite_master WHERE type = 'index';` 确认索引存在。之后可以保留它（这个索引对后面的查询也有帮助）。
:::

:::key[🔑 名词卡]
**索引（index）**：用字段值快速定位数据行的结构。**全表扫描**：没有索引时逐行检查。**`CREATE INDEX`**：建立索引。**复合索引**：多个字段组成的索引。**最左前缀原则**：复合索引从最左列开始才能有效利用。
:::

:::quiz[🧠 小测 9-1]
**1. 建立索引最主要的目的是什么？**
- [x] 加速查询
- [ ] 节省硬盘空间
- [ ] 让写入变快

> 解析：索引让数据库能直接定位数据，而不必全表扫描；代价是占空间与写入较慢。

**2. 下列哪一个字段最适合建立索引？**
- [x] 常在 `WHERE` 中使用的 `customer_id`
- [ ] 只有 2 行的 `gender`
- [ ] 从来不查的备注列

> 解析：筛选条件常用、值不重复的字段最有帮助。

**3. `CREATE INDEX` 后的代价是什么？**
- [x] 占用空间，且新增、修改、删除要多维护索引
- [ ] 查询只会变慢，不会有任何好处
- [ ] 数据表不能删除

> 解析：索引是有成本的，所以要针对「慢的查询」选择建立。
:::

## 9-2 读懂查询计划：EXPLAIN QUERY PLAN

怎么知道查询有没有用到索引？在 SQLite、PostgreSQL 等数据库，用 `EXPLAIN QUERY PLAN`（PostgreSQL 是 `EXPLAIN`）可以看数据库「打算怎么执行」：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;
```

```text
SEARCH orders USING INDEX idx_orders_customer (customer_id=?)
```

最重要的两个关键字：

| 消息 | 意思 | 好坏 |
| --- | --- | --- |
| `SCAN 表名` | **全表扫描**，逐行检查 | 数据多时较慢 |
| `SEARCH 表名 USING INDEX ...` | 使用索引直接定位 | 快 |

如果在建索引之前执行，会看到 `SCAN orders`；建立 `idx_orders_customer` 之后变成 `SEARCH orders USING INDEX ...`。**这就是索引生效的证据。**

### 哪些写法会让索引失效？

有些写法会让数据库无法使用索引：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE status = 'completed';
```

如果 `status` 没有索引，结果是 `SCAN orders`。

**1. 在字段上套用函数或运算**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';
```

结果仍是 `SCAN orders`：因为 `strftime` 把每一行先算过，原本 `ordered_at` 的索引无法使用。改写成**日期范围**就能使用索引：

```sql
CREATE INDEX idx_orders_date ON orders(ordered_at);
```

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders
WHERE ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01';
```

```text
SEARCH orders USING INDEX idx_orders_date (ordered_at>? AND ordered_at<?)
```

**2. 前开头有 `%` 的 LIKE**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM books WHERE title LIKE '%入門%';
```

```text
SCAN books
```

`%入門%` 的前面不确定，索引帮不上忙；`LIKE '入門%'` 才有机会用到索引（依数据库设置而定）。

**3. 复合索引只用后面的字段**

前面 9-1 已经建立过 `idx_orders_customer_status`（字段顺序是 `customer_id, status`）。查询同时指定两列时可以用到它：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3 AND status = 'completed';
```

```text
SEARCH orders USING INDEX idx_orders_customer_status (customer_id=? AND status=?)
```

但如果条件只有 `WHERE status = 'completed'`，仍然会是全表扫描——因为复合索引的**最左列 `customer_id` 没有被条件指定**。

**4. 用 `ORDER BY` 也可能用到索引**

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books
USE TEMP B-TREE FOR ORDER BY
```

`USE TEMP B-TREE FOR ORDER BY` 表示数据库要先暂存再排序。若在 `price` 建索引：

```sql
CREATE INDEX idx_books_price ON books(price);
```

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books USING INDEX idx_books_price
```

就不需要额外排序了（依数据库实现，有可能改走索引扫描）。查询完成后可以删掉这个索引：`DROP INDEX idx_books_price;`

:::tip[💡 小技巧]
**改写条件、让字段单独出现**是让索引生效最有效的技巧：`WHERE strftime('%Y', ordered_at) = '2024'` 改成范围查询，`WHERE LOWER(email) = 'ming@example.com'` 改成存储时就统一转小写并对字段直接比对。
:::

:::warning[⚠️ 常见错误]
看到 `SCAN` 就以为一定是坏事。**小表全表扫描通常比走索引还快**（例如只有 12 行的 `books`）；数据库的查询计划是自己选最划算的。只有当**数据量大、而且是重要查询**时，才需要特意处理 `SCAN`。
:::

:::example[📝 例题 1：读懂查询计划]
**题目**：`EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 3;` 的结果是 `SCAN orders`。这是什么意思？可以怎么改善？

**步骤**：

1. `SCAN orders` 代表全表扫描，逐行检查 `customer_id`。
2. 数据量大时会很慢。
3. 在 `customer_id` 建立索引：
   `CREATE INDEX idx_orders_customer ON orders(customer_id);`。

**解答**：全表扫描；在 `orders(customer_id)` 建立索引后再跑一次，会变成 `SEARCH orders USING INDEX ...`。
:::

:::example[📝 例题 2：为什么查年份用了函数就变慢？]
**题目**：`SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';` 为什么用不到 `ordered_at` 的索引？怎样改写？

**步骤**：

1. `strftime` 必须对每一行都计算一次才能比较，索引是「原始日期」的排序，对算过的结果没有帮助。
2. 改写成 `ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`。
3. 条件变成对原始字段的大小比较，索引就能派上用场。

**解答**：因为在字段上套了函数；改写成日期范围查询。
:::

:::try[🧪 试试看]
用 `EXPLAIN QUERY PLAN` 比较下列两句的差异：① `SELECT * FROM orders WHERE customer_id = 1;` ② `SELECT * FROM orders WHERE customer_id + 0 = 1;`（记得先建立 `idx_orders_customer`）。观察索引是否仍然生效。
:::

:::key[🔑 名词卡]
**`EXPLAIN QUERY PLAN`**：显示查询的执行计划。**`SCAN`**：全表扫描。**`SEARCH ... USING INDEX`**：使用索引。**索引失效**：在字段上套函数、计算、前导 `%` 的 LIKE、复合索引的最左列没用。**`USE TEMP B-TREE FOR ORDER BY`**：表示需要额外的排序步骤。
:::

:::quiz[🧠 小测 9-2]
**1. `EXPLAIN QUERY PLAN` 的输出显示 `SCAN orders`，代表？**
- [x] 全表扫描，逐行检查
- [ ] 使用索引快速定位
- [ ] 查询有语法错误

> 解析：`SCAN` 是全表扫描，数据量大时可能会慢。

**2. `WHERE strftime('%Y', ordered_at) = '2024'` 为什么用不到 `ordered_at` 的索引？**
- [x] 字段被函数包住，数据库需对每一行先计算
- [ ] `strftime` 是错的函数
- [ ] 日期不能索引

> 解析：索引是依原始字段值排序，被函数转换过的值无法直接使用。

**3. 要让 `EXPLAIN QUERY PLAN` 读到 `SEARCH ... USING INDEX`，下列哪一种条件最可能生效（假设数据表上有对应索引）？**
- [x] `WHERE customer_id = 3`
- [ ] `WHERE customer_id + 1 = 4`
- [ ] `WHERE UPPER(customer_name) = '王小明'`（假设索引在 customer_name）

> 解析：让字段单独出现在比较的一侧，索引才用得上。

**4. 复合索引 `(customer_id, status)` 对下列哪个查询最有帮助？**
- [x] `WHERE customer_id = 3 AND status = 'completed'`
- [ ] `WHERE status = 'completed'`（没有 customer_id 条件）
- [ ] `WHERE status = 'pending'`

> 解析：最左前缀原则：先用最左列 `customer_id`，才轮到 `status`。
:::

## 9-3 SQL 注入：最常见的数据库攻击

**SQL 注入（SQL injection）** 是：用户输入的文字被**直接拼进 SQL 里**，结果输入被当成 SQL 语法执行。

看一段危险的 Python 代码：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")
print(cur.fetchall())
```

看起来正常，但如果用户输入的不是姓名，而是：

```text
' OR '1'='1
```

那 SQL 就变成：

```sql
SELECT * FROM customers WHERE name = '' OR '1'='1';
```

`'1'='1'` 永远成立，所以**所有会员数据都会被查出来**。更恶劣的输入可能是：

```text
'; DROP TABLE orders; --
```

这会变成 `... WHERE name = ''; DROP TABLE orders; --'`：除了查询数据，还把订单表删掉。在真实的网站上，最常见的后果是**整张数据库的数据被外泄**（例如管理员账号密码、客户名单）。

### 防范方法：参数化查询（参数预处理）

最根本的解法是**不要把用户输入放进 SQL 字符串里**，而是使用**参数化查询（parameterized query）**：SQL 里写 `?` 当占位符，再把值另外传进去。

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute("SELECT * FROM customers WHERE name = ?", (name,))
print(cur.fetchall())
```

这样 `name` 的值会**被当成纯数据**传送，就算输入 `' OR '1'='1`，数据库也只会去找「名字刚好叫这个字符串」的会员，查不到就返回空结果，不可能变成语法。

其他语言与函数库也是同一个概念：

| 工具 | 占位符写法 |
| --- | --- |
| Python `sqlite3` | `cur.execute("... WHERE name = ?", (name,))` |
| Python `psycopg`（PostgreSQL） | `cur.execute("... WHERE name = %s", (name,))` |
| Node.js `pg` | `pool.query("... WHERE name = $1", [name])` |
| PHP PDO | `$stmt = $pdo->prepare("... WHERE name = ?"); $stmt->execute([$name]);` |

### 做不到参数化的地方：表名与字段名

SQL 的参数只能用在**值**上，**不能用在表名、字段名或 `ORDER BY` 的字段**。如果用户要选「依价格排序」或「依书名排序」，不能直接拼：

```python
# ❌ 危險：使用者輸入「price」以外的東西就出事
sort = input("排序欄位：")
cur.execute(f"SELECT * FROM books ORDER BY {sort}")
```

正确做法是用**白名单**（只允许事先写好的选项）：

```python
allowed = {"price": "price DESC", "title": "title ASC"}
sort_key = input("排序鍵（price 或 title）：")
if sort_key not in allowed:
    raise ValueError("不合法的排序欄位")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[sort_key]}")
```

这样就算用户乱填，也只会被拒绝，不会有机会插入奇怪的 SQL。

### 其他防护措施

- **最小权限**：网站连数据库的账号，只给它需要的最小权限。例如只读的报表页只使用只能 `SELECT` 的账号——就算被注入，也无法删数据。
- **不要显示原始错误消息**给用户：错误消息可能泄漏数据表名称。
- **限制输入长度与格式**：Email 就检查格式、数字字段就检查是不是数字。
- **数据库层的额外保护**：例如 SQLite 的 `PRAGMA query_only = ON;` 可以让连接变成只读（适合报表工具）。真实的数据库系统也多有防御层（WAF）。

:::tip[💡 小技巧]
记住这句口诀：**「值用参数，结构用白名单。」** 任何会变动的「值」都走 `?` 参数；任何会影响 SQL 结构的东西（表名、字段名、排序方向）只能从固定的白名单中选。
:::

:::warning[⚠️ 常见错误]
以为「把单引号换成全角」或「用 `replace("'", "''")` 转义」就很安全——这很容易漏掉其他特殊符号与编码问题。**唯一推荐的做法是参数化查询**。另外，ORM 的某些 API（例如拼接字符串的 raw SQL 方法）也可能有注入风险，要查清楚它们的文档。
:::

:::example[📝 例题 1：找出危险的地方并修正]
**题目**：以下代码有什么问题？如何改写？
`cur.execute(f"SELECT * FROM orders WHERE id = {order_id}")`

**步骤**：

1. `order_id` 被直接用 f-string 拼进 SQL。
2. 若 `order_id` 来自用户输入（例如网址参数），可以输入 `1 OR 1=1` 之类的内容。
3. 改成参数化：`cur.execute("SELECT * FROM orders WHERE id = ?", (order_id,))`。

**解答**：有 SQL 注入风险；改用 `?` 占位符并把值放在第二个参数的 tuple 中。
:::

:::example[📝 例题 2：安全地让用户选排序方式]
**题目**：用户可以选「价格由高到低」或「书名由 A 到 Z」排序。请写出安全的做法。

**步骤**：

1. 不能把用户输入直接接在 `ORDER BY` 后面。
2. 准备白名单字典：`{"price": "price DESC", "title": "title ASC"}`。
3. 检查输入是否在白名单中，不在就拒绝。

**解答**：

```python
allowed = {"price": "price DESC", "title": "title ASC"}
key = input("排序依據（price 或 title）：")
if key not in allowed:
    raise ValueError("不合法的排序依據")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[key]}")
```
:::

:::try[🧪 试试看]
用 Python 建立一个测试数据库（只有一两笔数据），先试着用字符串拼接执行 `SELECT * FROM customers WHERE name = '...'`，输入 `' OR '1'='1` 观察结果；再改用 `?` 参数化查询，输入同样的字符串，看看结果差别。
:::

:::key[🔑 名词卡]
**SQL 注入**：把用户输入拼入 SQL 字符串，导致执行意外的语法。**参数化查询**：用 `?` 等占位符把值与 SQL 分开传送。**白名单**：只允许事先列好的合法选项。**最小权限**：数据库账号只给必要权限。
:::

:::quiz[🧠 小测 9-3]
**1. 下列哪一种写法最容易造成 SQL 注入？**
- [x] 用 f-string 把用户输入拼进 SQL
- [ ] 使用 `?` 占位符与参数 tuple
- [ ] 使用 `sqlite3.connect()` 连接

> 解析：把输入直接拼进字符串，输入就可能被当成 SQL 语法。

**2. `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))` 中 `?` 的作用是？**
- [x] 占位符，实际值由第二个参数传入，不会被当成语法
- [ ] 通配符，代表任何姓名
- [ ] 注释符号

> 解析：参数化查询会把值与 SQL 语法分开处理。

**3. 用户要选择排序的字段（`ORDER BY`），应如何处理？**
- [x] 用白名单限定可选的字段与排序方向
- [ ] 直接把输入接在 `ORDER BY` 后面
- [ ] 用 `?` 占位符即可（`ORDER BY ?`）

> 解析：字段名称不能用参数占位符，必须用白名单。`ORDER BY ?` 会被当成字面值，不是字段。
:::

## 9-4 性能与运维实务

学会索引与查询计划之后，再来看几个实务上常见的性能陷阱与运维习惯。

### 1. 避免在循环里查询（N+1 问题）

假设要列出所有会员与他们的订单数，写程序时常见的错误是：

```python
# ❌ 每個人再查一次：1 + N 次查詢
for row in cur.execute("SELECT id, name FROM customers"):
    count = cur.execute("SELECT COUNT(*) FROM orders WHERE customer_id = ?", (row[0],)).fetchone()[0]
    print(row[1], count)
```

数据量一多，这个「先查一次清单，再对每一行各查一次」（N+1 问题）会非常慢。正确做法是用一句 SQL（`GROUP BY` 或 `LEFT JOIN`）一次算完：

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

### 2. 只选需要的字段

`SELECT *` 会读出全部字段，尤其遇到很大的文字字段（例如商品描述）时浪费很多带宽与内存。**只列需要的字段**是简单又有效的习惯。

### 3. 分页：OFFSET 越大越慢

`LIMIT 3 OFFSET 9000` 会先扫过前 9000 行再丢掉，页数大了就越来越慢。较好的做法是**键集分页（keyset pagination）**：记住上一页最后一行的 `id`，下一页用 `WHERE id > 上一页最后的 id`：

```sql
SELECT id, title, price FROM books WHERE id > 5 ORDER BY id LIMIT 3;
```

```text
id | title       | price
6  | 城市漫遊記   | 350
7  | 小資理財術   | 380
8  | 創意行銷密碼 | 450
```

因为 `id` 是主键（有索引），这句可以快速定位，不受页数影响。

### 4. 定期维护

- **`ANALYZE;`**：SQLite 会收集统计信息，帮助查询计划选得更好（优化器因此知道每个索引大约有多少行）。
- **`VACUUM;`**：重新整理数据库文件，减少删除数据后留下的空洞（需要一些时间与磁盘空间）。
- **备份**：定期备份数据库文件（SQLite 可使用 `sqlite3 bookstore.db ".backup backup.db"` 命令行工具；程序里也有 `.backup()` API）。备份之后记得**实际测试还原一次**。

### 5. 测量，不要猜

改完索引或 SQL 后，用实际数据测量时间（例如 Python 的 `time.perf_counter()`），再比较前后差异。没有测量的「感觉变快」通常是错觉。

:::tip[💡 小技巧]
SQLite 有 `PRAGMA optimize;`，可以在程序结束前执行，让它收集需要的统计信息；设置 `PRAGMA journal_mode = WAL;` 可以让多个读者与写者更和谐，不过这是进阶设置，先维持默认即可。
:::

:::warning[⚠️ 常见错误]
**过早优化**：在数据量只有 100 行时就开始加一堆索引、反复调整 SQL。先让程序正确、功能完成，真的遇到慢的查询（通常数据到几万行以上）时，再用 `EXPLAIN QUERY PLAN` 与计时工具找出瓶颈。
:::

:::example[📝 例题 1：解决 N+1 问题]
**题目**：程序先查所有书籍，再针对每本书查一次「被订购的总数量」。请改写成一句 SQL。

**步骤**：

1. 需要每本书的 `title` 与 `SUM(quantity)`。
2. 用 `LEFT JOIN` 保留没被订购的书（显示 0）。
3. 依 `book_id` 分组：`GROUP BY b.id`。

**解答**：

```sql
SELECT b.title, COALESCE(SUM(oi.quantity), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.id
ORDER BY sold DESC, b.id;
```
:::

:::example[📝 例题 2：键集分页]
**题目**：每页 3 笔，依 `id` 排序。第一页是 `id` 1～3，下一页（id 4～6）要怎么写？

**步骤**：

1. 记住前一页最后一行的 `id`（３）。
2. 条件写 `WHERE id > 3`。
3. 排序 `ORDER BY id`，限制 `LIMIT 3`。

**解答**：

```sql
SELECT id, title FROM books WHERE id > 3 ORDER BY id LIMIT 3;
```

结果是 `id` 4、5、6 的三本书。
:::

:::try[🧪 试试看]
在自己的数据库执行 `ANALYZE;` 与 `EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;`，看看查询计划的差异。再执行 `SELECT id, title FROM books ORDER BY id LIMIT 3 OFFSET 9;`，结果会是 `id` 10、11、12 的三本书。
:::

:::key[🔑 名词卡]
**N+1 问题**：先查 N 笔，再对每笔各查一次，应改用 JOIN 或子查询一次完成。**键集分页**：用「上一页最后的 id」做条件取代大 `OFFSET`。**`ANALYZE`**：收集统计信息。**`VACUUM`**：整理数据库文件空间。**备份与还原测试**：定期备份，并实际试过还原。
:::

:::quiz[🧠 小测 9-4]
**1. 什么是 N+1 问题？**
- [x] 先查一次清单，再对每一行各查一次（共 1 + N 次查询）
- [ ] 查询结果有 N+1 行
- [ ] 数据库的索引数量太多

> 解析：这种写法会让查询次数暴增，应改用 JOIN 或 GROUP BY 一次完成。

**2. 关于分页，下列哪一种写法在页数很大时通常比较快？**
- [x] `WHERE id > 上一页最后的 id ORDER BY id LIMIT 10`
- [ ] `LIMIT 10 OFFSET 9000`
- [ ] `WHERE id > 0 ORDER BY RANDOM() LIMIT 10`

> 解析：键集分页利用有索引的 id 直接定位，不必扫过前面所有页的数据。

**3. SQLite 的 `ANALYZE` 指令做什么？**
- [x] 收集统计信息，帮助查询计划做出更好的选择
- [ ] 删除所有重复数据
- [ ] 建立新的数据表

> 解析：`ANALYZE` 更新统计信息，让查询优化器更了解数据分布。
:::

:::challenge[🔥 挑战题]
准备一份 `orders` 表（可以复制测试数据或自己产生数百笔），写出三个查询：① 查某位客人的订单；② 查 2024 年 1 月的订单；③ 依日期由新到旧列出前 10 笔。对每个查询执行 `EXPLAIN QUERY PLAN`，若有 `SCAN orders`，思考应该在哪一个字段建索引并验证改善。
:::

:::exam[🏆 大测：第 9 章]
**1. 索引的主要作用是？**
- [x] 加速符合条件的数据查询
- [ ] 减少硬盘用量
- [ ] 加密数据

> 解析：索引让数据库不必逐行扫描即可定位数据。

**2. `EXPLAIN QUERY PLAN` 的输出出现 `SCAN` 代表？**
- [x] 全表扫描
- [ ] 使用索引
- [ ] 语法错误

> 解析：`SCAN` 是逐行扫描；`SEARCH ... USING INDEX` 才是使用索引。

**3. 下列哪一种条件最可能用到索引（假设该字段有索引）？**
- [x] `WHERE price > 400`
- [ ] `WHERE price * 2 > 800`
- [ ] `WHERE UPPER(author) = '陳育德'`

> 解析：字段单独出现在比较的一侧，索引才用得上。

**4. 建立索引的代价不包括下列哪一项？**
- [x] 让查询的结果变得不正确
- [ ] 占用额外磁盘空间
- [ ] 让写入（INSERT／UPDATE／DELETE）变慢

> 解析：索引只影响性能，不会让查询结果出错。

**5. 什么是 SQL 注入？**
- [x] 用户输入被当成 SQL 语法执行的攻击
- [ ] 一种加速查询的技术
- [ ] 数据表被规范化的方法

> 解析：SQL 注入利用拼接字符串的漏洞，把输入变成 SQL 的一部分。

**6. 下列哪一句 Python 代码最能防范 SQL 注入？**
- [x] `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))`
- [ ] `cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")`
- [ ] `cur.execute("SELECT * FROM customers WHERE name = '" + name + "'")`

> 解析：参数化查询把值与 SQL 语法分开传送。

**7. 用户要选择 `ORDER BY` 的字段时，参数化查询可以直接处理吗？**
- [x] 不行，字段名称要用白名单
- [ ] 可以，写 `ORDER BY ?` 就好
- [ ] 可以用 `UNION` 解决

> 解析：参数只能用在「值」，表名与字段名一律走白名单。

**8. 要避免 N+1 查询问题，应该怎么做？**
- [x] 用 JOIN 或 GROUP BY 一次算出所需数据
- [ ] 对每一行再查一次，循环越快改越快
- [ ] 增加更多的 `SELECT *`

> 解析：减少往返次数，让数据库一次计算完成。

**9. 对于大量的数据分页，哪一种方式在页数很大时仍有效率？**
- [x] 用上一页最后的 id 做 `WHERE id > ?`
- [ ] 用很大的 `OFFSET`
- [ ] 每次查询都重新排序全部数据

> 解析：键集分页使用索引定位，不必扫过前面的所有数据。

**10. 下列哪一个运维习惯最正确？**
- [x] 定期备份，并实际测试还原
- [ ] 只要数据库没坏就不用备份
- [ ] 备份放在同一颗硬盘就够安全

> 解析：备份若没有验证过还原，等于没有备份。
:::
