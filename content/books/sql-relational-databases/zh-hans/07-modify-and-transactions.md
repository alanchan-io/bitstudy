---
title: 新增、修改、删除与事务
order: 7
level: 2
minutes: 22
summary: '学会用 INSERT 与 UPDATE 修改数据、用 DELETE 安全地删除，理解事务的 BEGIN／COMMIT／ROLLBACK 与 ACID，并用 UNIQUE、CHECK、UPSERT 与外键动作守住数据质量。'
---

:::note[📌 本章重点]
前面几章几乎都在「读」数据。本章学会「写」数据：新增（`INSERT`）、修改（`UPDATE`）、删除（`DELETE`），以及保护数据不被改坏的机制——**事务**与**约束**。
:::

## 7-1 新增与修改数据

### INSERT 的不同写法

最常见的 `INSERT` 在第 2 章学过：指定字段与值。

```sql
INSERT INTO categories (id, name) VALUES (5, '旅遊');
```

如果字段 **`id` 是主键且没有指定值**，SQLite 会自动给下一个号码。但我们也可以一次新增多笔、或在 `INSERT` 后面接一个 `SELECT`，把查到的数据直接塞进另一张表。例如要建立一张「2023 年出版书籍精选」的表：

```sql
CREATE TABLE books_2023 (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price INTEGER NOT NULL
);

INSERT INTO books_2023 (title, author, price)
SELECT title, author, price FROM books WHERE published_year = 2023;

SELECT * FROM books_2023 ORDER BY id;
```

```text
id | title                | author | price
1  | 城市漫遊記           | 李美玲 | 350
2  | Python 資料分析入門 | 陳育德 | 520
```

`INSERT INTO 表 (字段...) SELECT ...` 是数据搬移、备份、复制时非常常用的句型。

### UPDATE：修改既有的数据

`UPDATE` 修改数据行，语法是 `UPDATE 表 SET 字段 = 新值 WHERE 条件;`。

```sql
UPDATE books SET stock = stock + 5 WHERE id = 3;
```

```sql
SELECT id, title, stock FROM books WHERE id = 3;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 5
```

`SET` 可以同时改多个字段（用逗号分隔），也可以用原本的值做计算（`stock = stock + 5`）。

### 不要忘记 WHERE

`UPDATE` 没写 `WHERE` 会**更新整张表的所有行**——这通常是灾难。

```sql
UPDATE orders SET status = 'cancelled' WHERE id = 8 AND status = 'pending';
```

```sql
SELECT id, status FROM orders WHERE id = 8;
```

```text
id | status
8  | cancelled
```

上面的条件同时指定了 `id = 8` 与 `status = 'pending'`：只有当这笔订单真的还是「处理中」才改成取消，避免重复或误改。这种**「条件式更新」**在抢票、扣库存之类的场合尤其重要。

:::tip[💡 小技巧]
写 `UPDATE` 或 `DELETE` 前，先把它改写成 `SELECT` 跑一次，确认选到的数据行正是你要改的那些，再把 `SELECT` 换成 `UPDATE`／`DELETE`。例如先跑 `SELECT * FROM books WHERE id = 3;` 确认范围，再改。
:::

:::warning[⚠️ 常见错误]
**`UPDATE` 忘了加 `WHERE`**：会把整张表的字段都改掉，而且通常没有「复原键」。在正式环境，请先在事务中执行（本章第 3 节），确认无误后再 `COMMIT`。另外，`UPDATE books SET price = 500;` 会把所有书都变成 500 元——请务必养成「先写 WHERE」的习惯。
:::

:::example[📝 例题 1：把某位会员的城市改成台中]
**题目**：把 `id = 7` 的会员（吳俊宏）的城市字段补上 `'台中'`。

**步骤**：

1. 用 `UPDATE 表 SET 字段 = 新值`。
2. 指定 `city = '台中'`。
3. 用 `WHERE id = 7` 限定只有这一笔。

**解答**：

```sql
UPDATE customers SET city = '台中' WHERE id = 7;
```

执行后可用 `SELECT id, name, city FROM customers WHERE id = 7;` 确认。
:::

:::example[📝 例题 2：用 INSERT ... SELECT 复制数据]
**题目**：把 `books` 中价格大于等于 500 的书，复制到一张新表 `premium_books`（字段与 `books` 完全相同）。

**步骤**：

1. 用 `CREATE TABLE premium_books AS SELECT ...` 可以一次建立并填入。
2. 条件：`WHERE price >= 500`。
3. 之后用 `SELECT * FROM premium_books;` 确认。

**解答**：

```sql
CREATE TABLE premium_books AS
SELECT * FROM books WHERE price >= 500;
```

从此 `premium_books` 就有一张独立的数据表（之后要删除可用 `DROP TABLE premium_books;`）。
:::

:::try[🧪 试试看]
把 `id = 6` 的书（城市漫遊記）的 `price` 改成 370，再用 `SELECT` 确认。接着试着把刚才的 `WHERE` 拿掉、只写 `UPDATE books SET price = 370;`（**请先备份数据库再试**），观察发生什么事。
:::

:::key[🔑 名词卡]
**`UPDATE`**：修改数据行，语法 `UPDATE 表 SET 字段 = 值 WHERE 条件`。**`INSERT INTO ... SELECT`**：把查询结果插入另一张表。**条件式更新**：在 `WHERE` 条件中检查目前状态，避免误改。
:::

:::quiz[🧠 小测 7-1]
**1. 想修改某一笔数据的字段值，正确的指令是？**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `MODIFY books SET price = 500;`
- [ ] `CHANGE books price = 500;`

> 解析：修改数据用 `UPDATE ... SET ... WHERE ...`。

**2. `UPDATE books SET price = 500;` 没加 `WHERE` 的结果是什么？**
- [x] 所有书的价格都变成 500
- [ ] 只有第一本书变成 500
- [ ] 会出错，不会执行

> 解析：没有 `WHERE`，条件等于「所有行」，整张表都会被更新。

**3. 下列哪一种写法可以把查询的结果直接新增到另一张表？**
- [x] `INSERT INTO new_table (字段...) SELECT ... FROM ...;`
- [ ] `INSERT INTO new_table VALUES (SELECT ...);`
- [ ] `UPDATE new_table FROM SELECT ...;`

> 解析：`INSERT INTO 表 SELECT` 可以把查询结果插入表中。
:::

## 7-2 删除数据：DELETE 与安全操作

`DELETE FROM 表 WHERE 条件;` 会删除符合条件的行：

```sql
DELETE FROM categories WHERE id = 5;
```

**没有 `WHERE` 的 `DELETE` 会删除整张表的所有数据**（但表结构还在）：

```text
-- ⛔ 危險示範：不要直接執行
DELETE FROM orders;
```

如果真的想清空整张表，要非常确定。清理数据的正确流程：

1. **先查询要删的行**：`SELECT * FROM categories WHERE id = 5;`
2. **确认范围**：这个条件对不对？会不会删到其他数据？
3. **确认有无关联**：其他表是否参照到这些行？直接删可能违反外键。
4. **执行**（最好放在事务中，见下一节）。
5. **检查结果**：`SELECT COUNT(*) FROM categories;`

```sql
SELECT * FROM categories ORDER BY id;
```

```text
id | name
1  | 文學小說
2  | 電腦科技
3  | 商業理財
4  | 生活風格
```

### 删除与外键的顺序

`order_items` 参照 `orders`，`orders` 参照 `customers`。如果想把某位客人连同他的订单全部删掉，顺序必须是：**先删 `order_items`，再删 `orders`，最后删 `customers`**。否则会出现 `FOREIGN KEY constraint failed`。

也可以设计成自动级联删除（`ON DELETE CASCADE`），第 7-4 节会示范。

### DELETE 与 DROP 与 TRUNCATE

| 指令 | 作用 | 表结构 | 数据 | 可回滚（在事务中） |
| --- | --- | --- | --- | --- |
| `DELETE FROM 表 WHERE ...` | 删除部分或全部行 | 保留 | 符合条件的行被删 | 可以 |
| `DROP TABLE 表` | 删除整张表 | 删除 | 全部删除 | 可以（SQLite 中） |
| `TRUNCATE TABLE 表`（MySQL、PostgreSQL） | 一次清空整张表 | 保留 | 全部清空 | 依数据库而异 |

:::tip[💡 小技巧]
删除前先算一下「删完剩几行」：`SELECT COUNT(*) FROM 表 WHERE NOT (条件);` 或在事务中先删再 `ROLLBACK`。如果真的误删了，**立刻停止操作、不要让其他程序继续写入**，越早处理越有机会用备份或事务记录救回。
:::

:::warning[⚠️ 常见错误]
`DELETE FROM books WHERE category_id = 1;` 若 `order_items` 中有指向这些书的外键，会被外键挡下（`FOREIGN KEY constraint failed`）——这是好事，代表数据有保护。请先处理子数据（删除 `order_items` 对应的行）或改成 `ON DELETE CASCADE`。另外，**没有 `WHERE` 的 `DELETE` 不是「执行失败」而是「全部删掉」**，语法完全正确。
:::

:::example[📝 例题 1：安全地删除一笔测试数据]
**题目**：`categories` 表不小心多了一笔 `id = 5, name = '旅遊'`，请写出「先查询、再删除、后确认」的三句 SQL。

**步骤**：

1. 查询：`SELECT * FROM categories WHERE id = 5;`
2. 删除：`DELETE FROM categories WHERE id = 5;`
3. 确认：`SELECT id, name FROM categories ORDER BY id;`

**解答**：

```sql
SELECT * FROM categories WHERE id = 5;
DELETE FROM categories WHERE id = 5;
SELECT id, name FROM categories ORDER BY id;
```
:::

:::example[📝 例题 2：删除某位客人的所有订单明细]
**题目**：请写出删除订单 15 的所有明细、再删除该订单本身两句 SQL。

**步骤**：

1. 先删子数据：`DELETE FROM order_items WHERE order_id = 15;`
2. 再删父数据：`DELETE FROM orders WHERE id = 15;`
3. 顺序不能颠倒，否则外键会挡下。

**解答**：

```sql
BEGIN;
DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;
ROLLBACK;
```

（这里刻意包在事务里，最后用 `ROLLBACK` 还原，所以数据不会真的被删掉。你可以自己拿掉 `ROLLBACK`、改成 `COMMIT` 试试看，之后再重新导入数据库即可。）
:::

:::try[🧪 试试看]
在一份副本数据库中，试着执行 `DELETE FROM books WHERE id = 1;`，看看会得到什么错误消息；再执行 `DELETE FROM order_items WHERE book_id = 1;` 之后重试，观察差别。
:::

:::key[🔑 名词卡]
**`DELETE`**：删除数据行。**`WHERE` 的不可或缺**：没有 `WHERE` 会删除整张表数据。**删除顺序**：先删子表（外键所在的表），再删父表。**`FOREIGN KEY constraint failed`**：外键挡下了会破坏关联的删除。
:::

:::quiz[🧠 小测 7-2]
**1. `DELETE FROM orders;` 会做什么？**
- [x] 删除 `orders` 表里的所有数据行
- [ ] 删除 `orders` 这张表本身
- [ ] 只删除第一行

> 解析：没有 `WHERE` 的 `DELETE` 会清空整张表，但表结构还在。

**2. 要同时删除某张订单与它的明细，正确顺序是？**
- [x] 先删 `order_items`，再删 `orders`
- [ ] 先删 `orders`，再删 `order_items`
- [ ] 顺序无关

> 解析：`order_items` 有外键指向 `orders`，必须先删子数据才能删父数据（除非设了级联删除）。

**3. 关于 `DELETE` 与 `DROP TABLE`，下列叙述何者正确？**
- [x] `DELETE` 保留表结构，`DROP TABLE` 连表结构一起删除
- [ ] 两者完全相同
- [ ] `DROP TABLE` 只删数据

> 解析：`DELETE` 只是移除数据行；`DROP TABLE` 是删除整张表（DDL）。
:::

## 7-3 事务：要么全部成功，要么全部失败

想象转账：A 扣 100 元、B 加 100 元。如果第一步成功、第二步失败，钱就凭空消失了。**事务（transaction）** 就是让一连串操作「捆绑」在一起：要么全部生效、要么全部不生效。

```sql
BEGIN;

UPDATE books SET stock = stock - 1 WHERE id = 1;

INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (16, 1, '2024-07-01', 'completed');

COMMIT;
```

- `BEGIN;`：开始事务。
- 中间的 SQL 都属于同一个事务。
- `COMMIT;`：确认生效，把全部变更写进数据库。
- `ROLLBACK;`：取消，回到 `BEGIN` 之前的状态。

### 用 ROLLBACK 取消整个事务

```sql
BEGIN;

DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;

SELECT COUNT(*) AS orders_after_delete FROM orders;

ROLLBACK;

SELECT COUNT(*) AS orders_after_rollback FROM orders;
```

```text
orders_after_delete
15
```

```text
orders_after_rollback
16
```

（上面的事务范例新增了一张订单，所以此时数据库里共有 16 张订单。）删除后查询看到 15 笔；`ROLLBACK` 之后又恢复成 16 笔。**事务内的变更在提交前不会真正生效。**

### 事务的另一个好处：让别人看不到「做一半」的数据

在事务提交前，其他连接看不到你未提交的变更；提交后才一起出现。所以不会出现「点数扣了、但订单还没建立」的中间状态。

### ACID：事务的四大性质

| 性质 | 意思 |
| --- | --- |
| **A（Atomicity 原子性）** | 事务内的操作全部成功或全部失败 |
| **C（Consistency 一致性）** | 事务前后数据都满足约束（例如外键、CHECK） |
| **I（Isolation 隔离性）** | 同时进行的事务互不干扰，像是一个接一个执行 |
| **D（Durability 持久性）** | 一旦提交，就算断电数据也不会消失 |

:::tip[💡 小技巧]
重要的批次操作（例如结账、扣库存、删除用户）都应该包在事务里。SQLite 中默认每条 SQL 自动成为自己的事务；`BEGIN` 开始后，直到 `COMMIT` 或 `ROLLBACK` 才结束。**连接中途断掉时，未提交的事务通常会自动取消**，这是保护机制。
:::

:::warning[⚠️ 常见错误]
事务中若遇到错误（例如违反约束），**后续操作可能仍会留在事务中**，需要视情况 `ROLLBACK`。在应用程序（例如 Python）中，通常用「try ... 成功才 commit，出错就 rollback」的模式。另外，有些数据库会隐式提交 DDL（CREATE TABLE 等），SQLite 则是把 DDL 也放在事务内，可回滚。
:::

:::example[📝 例题 1：事务示范——扣库存并建立订单]
**题目**：请写一段事务：把书 1 的库存减 1、新增一笔订单（id 17、客人 1、日期 2024-07-01、状态 completed），成功后提交。

**步骤**：

1. `BEGIN;` 开始事务。
2. `UPDATE books SET stock = stock - 1 WHERE id = 1;`。
3. `INSERT INTO orders (...) VALUES (...);`。
4. `COMMIT;`。

**解答**：

```sql
BEGIN;
UPDATE books SET stock = stock - 1 WHERE id = 1;
INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (17, 1, '2024-07-01', 'completed');
COMMIT;
```
:::

:::example[📝 例题 2：用事务练习不可恢复的动作]
**题目**：阿明想试试 `DELETE FROM orders;` 的效果又怕毁掉数据，应该怎么做？

**步骤**：

1. 先 `BEGIN;` 开始事务。
2. 执行 `DELETE FROM orders;`（会因外键失败，因为 `order_items` 参照它；可先删明细）。
3. 看结果后执行 `ROLLBACK;` 取消全部变更。

**解答**：在事务中执行，做完立刻 `ROLLBACK;`，数据就会恢复到事务前的状态；确认没有问题才 `COMMIT;`。
:::

:::try[🧪 试试看]
在数据库副本中执行 `BEGIN;`，新增一笔分类 `(6, '音樂')`，查询确认看到它；然后执行 `ROLLBACK;`，再查一次，确认它消失了。
:::

:::key[🔑 名词卡]
**事务（transaction）**：一组要以「全部成功或全部失败」方式执行的 SQL。**`BEGIN`／`COMMIT`／`ROLLBACK`**：开始、提交、回滚。**ACID**：原子性、一致性、隔离性、持久性。
:::

:::quiz[🧠 小测 7-3]
**1. 事务的哪一个指令会「确认变更并永久写入」？**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> 解析：`COMMIT` 提交事务，让变更生效；`ROLLBACK` 是取消。

**2. ACID 中的 “A” 代表什么？**
- [x] 原子性：全部成功或全部失败
- [ ] 可用性
- [ ] 自动性

> 解析：Atomicity（原子性）指事务是不可分割的单位，不会只做一半。

**3. 执行 `BEGIN;` → `DELETE FROM orders;` → `ROLLBACK;` 之后，数据的状态是？**
- [x] 和执行前一样，删除被取消
- [ ] 订单全部删除
- [ ] 数据表被删除

> 解析：`ROLLBACK` 会取消事务内的所有变更。
:::

## 7-4 约束、UPSERT 与外键动作

光靠 `WHERE` 还不够，数据库还可以用**约束**主动阻止错误数据写入。

### UNIQUE：不允许重复

`customers.email` 有 `UNIQUE` 约束。试着新增一位 Email 与别人相同的会员：

```text
-- ⛔ 會失敗：email 重複
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');
```

数据库回应 `UNIQUE constraint failed: customers.email`。想要「重复就忽略」，可用 `INSERT OR IGNORE`：

```sql
INSERT OR IGNORE INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');

SELECT changes() AS inserted_rows;
```

```text
inserted_rows
0
```

`changes()` 返回上一句 SQL 影响了几个行，`0` 表示被忽略了。

### UPSERT：有就更新、没有就新增

`ON CONFLICT ... DO UPDATE`（称为 UPSERT）先尝试新增；若发生冲突（例如主键重复），就改成更新：

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '桃園', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name,
  email = excluded.email,
  city = excluded.city;
```

`excluded` 指的是「这次原本要插入、但因为冲突没进去的值」。第一次执行会新增 id = 10；若再执行一次把城市改成 `'新竹'`：

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '新竹', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET city = excluded.city;

SELECT id, name, city FROM customers WHERE id = 10;
```

```text
id | name   | city
10 | 張小華 | 新竹
```

### CHECK：自定义条件

`order_items.quantity` 有 `CHECK (quantity > 0)`。试着写入数量 0：

```text
-- ⛔ 會失敗：CHECK 約束
INSERT INTO order_items (id, order_id, book_id, quantity, unit_price)
VALUES (27, 1, 1, 0, 420);
```

会得到 `CHECK constraint failed: quantity > 0`。约束就像门口的警卫，错误数据根本进不了数据表。

### 外键动作：ON DELETE CASCADE

外键还可以设置「父数据被删除时，子数据要怎么办」：

| 动作 | 意思 |
| --- | --- |
| `ON DELETE CASCADE` | 一起删除 |
| `ON DELETE SET NULL` | 把外键字段设成 NULL |
| `ON DELETE RESTRICT`／默认 | 不允许删除（有子数据时挡下） |

示范：

```sql
CREATE TABLE demo_parent (id INTEGER PRIMARY KEY);

CREATE TABLE demo_child (
  id INTEGER PRIMARY KEY,
  parent_id INTEGER REFERENCES demo_parent(id) ON DELETE CASCADE
);

INSERT INTO demo_parent VALUES (1);
INSERT INTO demo_child VALUES (1, 1);

DELETE FROM demo_parent WHERE id = 1;

SELECT COUNT(*) AS remaining_children FROM demo_child;

DROP TABLE demo_child;
DROP TABLE demo_parent;
```

```text
remaining_children
0
```

删掉父数据之后，子数据也自动被删除，剩 0 笔。**注意：SQLite 必须先执行 `PRAGMA foreign_keys = ON;`，外键动作才会生效**（每个连接都要执行一次）。

:::tip[💡 小技巧]
「有就更新、没有就新增」的情境很常见（例如同步外部数据），SQLite、PostgreSQL、MySQL 8 都支持 `ON CONFLICT ... DO UPDATE`（PostgreSQL 亦写作 `ON CONFLICT`，MySQL 则写 `ON DUPLICATE KEY UPDATE`）。写法不同，但概念相同。
:::

:::warning[⚠️ 常见错误]
`INSERT OR REPLACE`（SQLite 的写法）虽然也能达到「重复就取代」的效果，但它的动作其实是「**先删除旧行，再插入新行**」：若旧行被其他数据表参照且设了 `ON DELETE CASCADE`，可能连带删掉其他数据，且自动编号可能会改变。要更新既有数据，优先使用 `ON CONFLICT ... DO UPDATE`。
:::

:::example[📝 例题 1：用 UPSERT 更新会员城市]
**题目**：已有 `id = 10` 的会员，想把他从「桃園」改成「新竹」，请用 UPSERT 写法完成。

**步骤**：

1. `INSERT INTO customers (...) VALUES (...)` 填入 id 10 与新城市。
2. 结尾加 `ON CONFLICT (id) DO UPDATE SET city = excluded.city;`。
3. 用 `SELECT` 确认 `city` 已变成 `'新竹'`。

**解答**：见本节 UPSERT 的示例 SQL。
:::

:::example[📝 例题 2：新增重复的 Email 会怎样？]
**题目**：如果执行 `INSERT INTO customers (id, name, email, city, joined_at) VALUES (11, '小李', 'ming@example.com', '台北', '2024-08-01');` 会发生什么事？怎么写才能「重复时不要出错」？

**步骤**：

1. `ming@example.com` 已被 `id = 1` 使用，`email` 有 `UNIQUE` 约束。
2. 执行会得到 `UNIQUE constraint failed: customers.email`。
3. 若想忽略，改成 `INSERT OR IGNORE INTO customers ...`。

**解答**：会因 `UNIQUE` 约束失败；若要忽略重复，改用 `INSERT OR IGNORE INTO customers ...`。
:::

:::try[🧪 试试看]
在自己的数据库中执行本节的「⛔ 会失败」示范，记下实际的错误消息；再试试把 `quantity` 改成 1，确认可以成功新增。
:::

:::key[🔑 名词卡]
**约束（constraint）**：`NOT NULL`、`UNIQUE`、`CHECK`、`PRIMARY KEY`、外键。**UPSERT**：`INSERT ... ON CONFLICT ... DO UPDATE`。**`excluded`**：冲突时准备插入的值。**`ON DELETE CASCADE`**：父数据删除时自动删除子数据。**`changes()`**：上一句 SQL 影响的行数。
:::

:::quiz[🧠 小测 7-4]
**1. 哪一个约束可以阻止同一个 Email 被注册两次？**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> 解析：`UNIQUE` 不允许重复值。

**2. `ON CONFLICT (id) DO UPDATE SET city = excluded.city` 是什么意思？**
- [x] 主键冲突时，用这次要插入的 `city` 值去更新既有数据
- [ ] 每次插入都新增一行，重复也一样
- [ ] 删除冲突的那一笔

> 解析：这就是 UPSERT 的写法，冲突时改成更新。

**3. `ON DELETE CASCADE` 的作用是什么？**
- [x] 父数据被删除时，子数据自动一起删除
- [ ] 删除时出现确认窗口
- [ ] 把数据搬到另一张表

> 解析：级联删除，适合「订单删除，明细一并删除」的关系。
:::

:::challenge[🔥 挑战题]
请写一段事务：把订单 8 的状态改成 `completed`，并把订单 8 的两笔明细（`id = 13`、`14`）对应的书本库存各减去其数量（`quantity` 为 1）。全部成功才 `COMMIT`，若中途有任何一步失败就 `ROLLBACK`。提示：先用 `SELECT` 查出两个 `book_id` 与数量。
:::

:::exam[🏆 大测：第 7 章]
**1. 想修改数据表中某一笔数据，应使用哪一句？**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `INSERT INTO books SET price = 500;`
- [ ] `DELETE FROM books WHERE id = 2;`

> 解析：修改数据用 `UPDATE ... SET ... WHERE`。

**2. `UPDATE` 忘记加 `WHERE` 会怎样？**
- [x] 整张表的所有行都会被修改
- [ ] 只有一行被修改
- [ ] 自动变成 `SELECT`

> 解析：没有限制条件，等于对所有行生效。

**3. 下列哪一句会「删掉所有数据，但保留数据表结构」？**
- [x] `DELETE FROM orders;`
- [ ] `DROP TABLE orders;`
- [ ] `SELECT * FROM orders;`

> 解析：`DELETE FROM 表;` 清空数据，表仍在。

**4. 事务中「确认提交」的指令是？**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> 解析：`COMMIT` 让事务内的变更生效。

**5. 在事务中执行 `DELETE`，接着执行 `ROLLBACK`，结果是？**
- [x] 数据恢复到事务前的样子
- [ ] 数据全部消失
- [ ] 系统需要重新启动

> 解析：`ROLLBACK` 取消整个事务的所有变更。

**6. 要把两张有外键关联的表都删掉数据，应该先删哪一张？**
- [x] 先删子表（有外键指向别人的表）
- [ ] 先删父表
- [ ] 顺序无关，一定都会成功

> 解析：先删子数据，才不会违反外键约束。

**7. 想写出「没有就新增、已存在就更新」的语句，应使用？**
- [x] `INSERT ... ON CONFLICT (...) DO UPDATE ...`
- [ ] `UPDATE ... INSERT ...`
- [ ] `SELECT ... IF NOT EXISTS ...`

> 解析：SQLite 与 PostgreSQL 的 UPSERT 语法是 `ON CONFLICT ... DO UPDATE`。

**8. `CHECK (quantity > 0)` 约束在新增 `quantity = 0` 的数据时会发生什么？**
- [x] 新增失败，返回 `CHECK constraint failed`
- [ ] 自动改成 1
- [ ] 新增成功但标记为异常

> 解析：`CHECK` 约束不符时直接拒绝写入。

**9. 下列哪一项是事务 ACID 中的「D」？**
- [x] 持久性（Durability）：提交后数据不会因断电而消失
- [ ] 除错性
- [ ] 依存性

> 解析：Durability 代表一旦 `COMMIT`，变更就会持久保存。

**10. 在一次事务中「先扣款、再新增订单」时，如果新增订单失败，正确的做法是？**
- [x] 执行 `ROLLBACK`，让扣款也取消
- [ ] 继续执行 `COMMIT`
- [ ] 什么都不做，数据库会自动保留一半

> 解析：事务的精神是全部成功或全部失败，任何一步失败都应回滚。
:::
