---
title: 建立数据表与写入数据
order: 2
level: 2
minutes: 22
summary: '学会用 CREATE TABLE 建立数据表与选择数据类型，用 INSERT 写入数据，用 SELECT 取出并整理字段，并完成本书「书香书店」示例数据库的搭建。'
---

:::note[📌 本章重点]
数据库的第一件事，就是把数据装进去。本章会学会三种最基本的指令：`CREATE TABLE`（建立数据表）、`INSERT`（新增数据）、`SELECT`（查询数据），并在最后建好本书从头用到尾的「书香书店」数据库。
:::

## 2-1 建立数据表：CREATE TABLE 与数据类型

在放数据之前，要先告诉数据库「这张表有哪些字段、每个字段放什么样子数据」。这就叫**建立数据表**，指令是 `CREATE TABLE`：

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  published_year INTEGER
);
```

这段指令的意思可以一行一行读：

| 写法 | 意思 |
| --- | --- |
| `CREATE TABLE categories (` | 建立一张叫做 `categories` 的数据表 |
| `id INTEGER PRIMARY KEY` | `id` 字段放整数，而且是主键（自动编号） |
| `name TEXT NOT NULL` | `name` 字段放文字，而且不能没有填值 |
| `DEFAULT 0` | 若新增数据时没有填这个字段，就自动填 0 |
| `);` | 结束这句指令 |

### 数据类型

SQLite 常用的数据类型只有五种，非常简单：

| 类型 | 放什么 | 例子 |
| --- | --- | --- |
| `INTEGER` | 整数 | 价格、库存、年份、编号 |
| `TEXT` | 文字（字符串） | 书名、姓名、日期文字 |
| `REAL` | 小数 | 平均分数、重量 |
| `NUMERIC` | 精确的十进制数字 | 金额（避免浮点误差） |
| `BLOB` | 二进制数据（图片、文件内容） | 较少使用 |

其他数据库会用不同的类型名称（例如 MySQL 的 `VARCHAR(100)`、`INT`、`DECIMAL(10,2)`，PostgreSQL 的 `text`、`integer`、`numeric`），但概念相通。**SQLite 对类型相当宽容**：即使某字段声明为 `INTEGER`，不小心塞进文字也不会马上报错，这是 SQLite 的特色，所以我们更要靠约束与检查来确保数据正确。

### 约束（constraint）

约束是「这个字段的数据必须遵守的规则」，常见的有：

| 约束 | 作用 | 例子 |
| --- | --- | --- |
| `PRIMARY KEY` | 唯一识别，不能重复 | `id INTEGER PRIMARY KEY` |
| `NOT NULL` | 禁止空值 | `title TEXT NOT NULL` |
| `UNIQUE` | 不允许重复值 | `email TEXT NOT NULL UNIQUE` |
| `DEFAULT` | 没填时自动给默认值 | `stock INTEGER NOT NULL DEFAULT 0` |
| `CHECK` | 自行定义条件 | `price INTEGER NOT NULL CHECK (price > 0)` |
| `REFERENCES` | 外键，指向另一张表 | `category_id INTEGER REFERENCES categories(id)` |

:::tip[💡 小技巧]
`CREATE TABLE IF NOT EXISTS books (...)` 的意思是「如果这张表还不存在才建立」。在重复执行的脚本里加上这一句，就不会因为「数据表已存在」而中断。
:::

:::warning[⚠️ 常见错误]
字段名称不要用空格或中文句子，建议用英文小写加上下划线（例如 `published_year`）。如果一定要用语义特殊的名字，在标准 SQL 中需加双引号 `"title"`；为了避免麻烦，请一律使用简单的英文字段名。
:::

:::example[📝 例题 1：选出适当的数据类型]
**题目**：请替下列字段选出最适合的数据类型：① 书名 ② 库存数量 ③ 平均分数（例如 4.5） ④ 出版年份。

**步骤**：

1. 书名是一串文字 → `TEXT`。
2. 库存是整数，例如 12、0 → `INTEGER`。
3. 平均分数有小数点 → `REAL`。
4. 出版年份是整数（2023）→ `INTEGER`。

**解答**：① `TEXT` ② `INTEGER` ③ `REAL` ④ `INTEGER`。
:::

:::example[📝 例题 2：加上适当的约束]
**题目**：`members`（会员）数据表有 `id`、`name`、`email` 三个字段。请写出建立这张表的 SQL，并要求：`id` 自动编号且为主键、`name` 不能空白、`email` 不能重复。

**步骤**：

1. 主键与自动编号：`id INTEGER PRIMARY KEY`。
2. `name` 不能空白：`name TEXT NOT NULL`。
3. `email` 不能重复：`email TEXT NOT NULL UNIQUE`。

**解答**：

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
```
:::

:::try[🧪 试试看]
在自己的数据库建立一张 `students` 表，包含 `id`（主键）、`name`（必填）、`score`（小数，默认 0）。建立后到数据库的「数据库结构」标签页确认字段是否正确。
:::

:::key[🔑 名词卡]
**`CREATE TABLE`**：建立数据表。**数据类型**：`INTEGER`（整数）、`TEXT`（文字）、`REAL`（小数）、`NUMERIC`（精确数值）、`BLOB`（二进制）。**约束（constraint）**：数据必须遵守的规则，如 `NOT NULL`、`UNIQUE`、`CHECK`、`DEFAULT`。
:::

:::quiz[🧠 小测 2-1]
**1. 想存放「商品价格（整数新台币）」，哪个数据类型最适合？**
- [x] INTEGER
- [ ] TEXT
- [ ] BLOB

> 解析：价格是整数，用 `INTEGER`；若要存有分毫的角度则可改用 `REAL` 或 `NUMERIC`。

**2. 想要让字段「不能是空值」，要加哪一个约束？**
- [x] NOT NULL
- [ ] UNIQUE
- [ ] DEFAULT

> 解析：`NOT NULL` 规定新增或修改数据时，该字段一定要有值。

**3. 下列哪一个写法可以「不重复地识别每一笔数据」？**
- [x] `id INTEGER PRIMARY KEY`
- [ ] `name TEXT NOT NULL`
- [ ] `price INTEGER DEFAULT 0`

> 解析：主键是每行的唯一识别；`NOT NULL` 与 `DEFAULT` 只管值能不能空、没填时给什么。
:::

## 2-2 新增数据：INSERT

数据表建好后是空的。要放数据进来，用 `INSERT INTO`：

```sql
INSERT INTO categories (id, name) VALUES (1, '文學小說');
```

读法是：「把 `id` 为 1、`name` 为 `'文學小說'` 的一行，插入 `categories` 表。」也可以一次插入多行，用逗号分隔。把剩下的三个分类一次补齐：

```sql
INSERT INTO categories (id, name) VALUES
  (2, '電腦科技'),
  (3, '商業理財'),
  (4, '生活風格');
```

接着把书店的书籍数据也放进来：

```sql
INSERT INTO books (id, title, author, price, stock, published_year) VALUES
  (1, '程式設計的第一步', '陳育德', 420, 12, 2021),
  (2, 'SQL 實戰手冊', '林佳蓉', 560, 8, 2022),
  (3, '資料庫原理入門', '黃建宏', 480, 0, 2020),
  (4, '深夜書店', '吳佩珊', 360, 25, 2019),
  (5, '海邊的燈塔', '張志豪', 320, 15, 2018),
  (6, '城市漫遊記', '李美玲', 350, 6, 2023),
  (7, '小資理財術', '王俊傑', 380, 18, 2022),
  (8, '創意行銷密碼', '蔡欣怡', 450, 5, 2021),
  (9, '簡單做菜 100 道', '許淑芬', 300, 30, 2020),
  (10, '居家收納指南', '鄭文華', 280, 0, 2019),
  (11, 'Python 資料分析入門', '陳育德', 520, 9, 2023),
  (12, '旅行英語速成', '劉雅婷', 260, 40, 2017);
```

### 字段名称一定要写吗？

可以省略。例如 `INSERT INTO categories VALUES (5, '旅遊');` 会依数据表的字段顺序填入。但**强烈建议写出字段名称**：如果日后在数据表中间新增了字段，没写字段名称的写法就会错位，造成难以发现的错误。

如果某一列有默认值或允许空值（没有加 `NOT NULL`），可以略过不填，数据库会自动填默认值或 `NULL`：

```sql
INSERT INTO books (id, title, author, price) VALUES (13, '時間管理入門', '廖美琪', 330);
```

这一行没有填 `stock` 与 `published_year`：`stock` 得到默认值 `0`，`published_year` 得到 `NULL`（代表「不知道」）。

:::tip[💡 小技巧]
`INSERT` 之后马上用 `SELECT * FROM 表名;` 确认结果，是很好的习惯。若写错，可以用 `DELETE` 删掉那一行重来（第 7 章会教），不必把整个数据库砍掉重建。
:::

:::warning[⚠️ 常见错误]
常见的插入错误：

1. **字段数与值数不一致**：写了 6 个字段名称却只给 5 个值，会出现 `table books has 6 columns but 5 values were supplied`。
2. **忘了主键造成重复**：再执行一次相同的 `INSERT`，若 `id` 已存在会出错 `UNIQUE constraint failed: categories.id`。
3. **文字忘了加单引号**：`VALUES (1, 文學小說)` 会被当成字段名称而报错。
4. **以为 `NULL` 和 `0` 一样**：`NULL` 是「没有值」，`0` 是数字零，两者不同（第 3 章会细谈）。
:::

:::example[📝 例题 1：写出一句 INSERT]
**题目**：请写出把一本书插入 `books` 表的 SQL：`id = 14`、书名 `資料結構入門`、作者 `林志偉`、价格 `450`、库存 `7`、出版年 `2022`。

**步骤**：

1. 先写指令：`INSERT INTO books (`。
2. 列出六个字段：`id, title, author, price, stock, published_year`。
3. 依序填入值：数字直接写，文字用单引号包住。

**解答**：

```sql
INSERT INTO books (id, title, author, price, stock, published_year)
VALUES (14, '資料結構入門', '林志偉', 450, 7, 2022);
```
:::

:::example[📝 例题 2：找出 INSERT 的错误]
**题目**：阿华写了这句：
`INSERT INTO categories (id, name) VALUES (4, 生活風格);`
执行后出现 `no column named 生活風格`。错在哪里？

**步骤**：

1. 错误消息说找不到叫做「生活風格」的字段。
2. 原因是文字没有加单引号，数据库把 `生活風格` 当成字段名称。
3. 加上单引号：`'生活風格'`。

**解答**：文字值要用单引号包住，应写成 `VALUES (4, '生活風格')`。
:::

:::try[🧪 试试看]
新增一本自己的书进 `books` 表（`id` 用 14），`stock` 与 `published_year` 先不填，再查表看看这两列变成什么值。
:::

:::key[🔑 名词卡]
**`INSERT INTO ... VALUES`**：新增数据行。**略过字段**：有默认值或允许空值的字段可以不填。**`NULL`**：没有值，和数字 0、空字符串 `''` 不同。
:::

:::quiz[🧠 小测 2-2]
**1. 想新增一笔客户数据，下列哪一句正确？**
- [x] `INSERT INTO customers (name, email) VALUES ('王小明', 'ming@example.com');`
- [ ] `INSERT customers VALUES '王小明'`
- [ ] `ADD INTO customers (name) VALUES (王小明);`

> 解析：指令是 `INSERT INTO 表名 (字段...) VALUES (值...)`，文字值要用单引号包住。

**2. `INSERT` 时字段有默认值（`DEFAULT 0`），而且没填，那一列会得到什么？**
- [x] 0
- [ ] 一定会出错
- [ ] 文字 '0'

> 解析：有 `DEFAULT` 的字段，没填时自动带入默认值。

**3. 某字段没有 `NOT NULL` 也没有 `DEFAULT`，新增数据时不填，会得到什么？**
- [x] NULL
- [ ] 0
- [ ] 空字符串

> 解析：未填且没有默认值时，数据库填入 `NULL`，表示「没有值」。
:::

## 2-3 查询数据：SELECT 的基本用法

`SELECT` 是最常用的 SQL 指令。最基本的写法是 `SELECT 字段 FROM 数据表;`。

```sql
SELECT id, title, price FROM books;
```

结果会是一张如表：

```text
id | title            | price
1  | 程式設計的第一步 | 420
2  | SQL 實戰手冊     | 560
3  | 資料庫原理入門   | 480
...（共 13 列，依資料表內的順序顯示）
```

如果只想看前几行，可以用 `LIMIT`：

```sql
SELECT id, title, price FROM books LIMIT 5;
```

```text
id | title            | price
1  | 程式設計的第一步 | 420
2  | SQL 實戰手冊     | 560
3  | 資料庫原理入門   | 480
4  | 深夜書店         | 360
5  | 海邊的燈塔       | 320
```

### 字段别名：AS

查询结果的字段名称可以自己取，方便阅读，这叫**别名**：

```sql
SELECT title AS book_title, author AS writer FROM books LIMIT 3;
```

```text
book_title       | writer
程式設計的第一步 | 陳育德
SQL 實戰手冊     | 林佳蓉
資料庫原理入門   | 黃建宏
```

### 计算字段

`SELECT` 的字段不只能列出原本的字段，也可以直接做计算：

```sql
SELECT title, price, price * 0.9 AS sale_price
FROM books
WHERE price >= 400
ORDER BY price DESC;
```

这段查询用到还没正式教的 `WHERE` 与 `ORDER BY`（第 3 章会详细说明），意思只是「只挑出价格 400 以上的书，并由贵到便宜排序」。结果如下：

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 504.0
Python 資料分析入門 | 520   | 468.0
資料庫原理入門       | 480   | 432.0
創意行銷密碼         | 450   | 405.0
程式設計的第一步     | 420   | 378.0
```

### DISTINCT：去掉重复的值

想知道数据库里有「哪些出版年份」时，用 `DISTINCT` 去掉重复：

```sql
SELECT DISTINCT published_year FROM books ORDER BY published_year;
```

```text
published_year
2017
2018
2019
2020
2021
2022
2023
```

`books` 里有 12 本书，但出版年份只有 7 种，所以结果只有七行。

:::tip[💡 小技巧]
`SELECT *` 很方便，但在正式的工作环境最好**只列出需要的字段**：除了省读取量，也能避免数据表增减字段时程序突然坏掉。
:::

:::warning[⚠️ 常见错误]
`LIMIT` 只是限制「显示几行」，**不会自动排序**。没有指定顺序时，数据库返回的顺序不保证固定；想要「前 3 名」一定要搭配 `ORDER BY`（第 3 章会教）。
:::

:::example[📝 例题 1：用 DISTINCT 找出所有出版年份]
**题目**：`books` 表有 `published_year` 字段。写一句 SQL，列出书店里有哪些出版年份（不要重复），由早到晚排序。

**步骤**：

1. 只要看出版年份 → `SELECT published_year FROM books`。
2. 出版年份会重复出现很多次 → 加 `DISTINCT`。
3. 排序：`ORDER BY published_year`。

**解答**：

```sql
SELECT DISTINCT published_year FROM books ORDER BY published_year;
```

结果为 2017 到 2023 共七个年份。
:::

:::example[📝 例题 2：算出打折后的价格]
**题目**：书店要把所有书籍打八折。请写一句 SQL，显示书名、原价与打折后的价格（字段名称取为 `sale_price`），只显示前 3 行。

**步骤**：

1. 字段是 `title`、`price`，加上计算字段 `price * 0.8 AS sale_price`。
2. 从 `books` 取得数据。
3. 限制前 3 行：`LIMIT 3`。

**解答**：

```sql
SELECT title, price, price * 0.8 AS sale_price FROM books LIMIT 3;
```
:::

:::try[🧪 试试看]
写一句 SQL，显示 `books` 表中所有的 `title` 与 `published_year`，只取前 4 行，并把字段名取成中文友好的英文别名（例如 `year`）。
:::

:::key[🔑 名词卡]
**`SELECT`**：查询数据。**`AS`**：字段别名。**`DISTINCT`**：去除重复。**`LIMIT`**：限制返回的行数。**计算字段**：把运算式放在 `SELECT` 中，直接算出新字段。
:::

:::quiz[🧠 小测 2-3]
**1. 想在结果中只显示「书名」与「价格」两个字段，要怎么写？**
- [x] `SELECT title, price FROM books;`
- [ ] `SELECT * FROM books;`
- [ ] `SELECT books FROM title, price;`

> 解析：`SELECT` 后面列出字段名称即可；`SELECT *` 会显示全部字段。

**2. `SELECT DISTINCT published_year FROM books;` 的用途是什么？**
- [x] 列出不重复的出版年份
- [ ] 显示出版年份的总数
- [ ] 依出版年份排序

> 解析：`DISTINCT` 去掉重复值；要知道总数要用 `COUNT(DISTINCT ...)`（第 4 章）。

**3. 关于 `LIMIT 5`，下列叙述何者正确？**
- [x] 只会返回最多 5 行，但不保证是哪 5 行
- [ ] 一定会返回价格最高的 5 本书
- [ ] 只能用在 `WHERE` 后面

> 解析：`LIMIT` 只限制行数；内容与顺序要用 `WHERE` 与 `ORDER BY` 控制。
:::

## 2-4 修改表结构、删除与建好完整示例数据库

数据表建好之后，还是可能需要调整：加一个字段、改个名字，甚至整张表删掉。这些属于 DDL。

### 新增字段：ALTER TABLE ... ADD COLUMN

```sql
ALTER TABLE books ADD COLUMN isbn TEXT;
```

这句会在所有既有的书籍数据中新增一个 `isbn` 字段，既有的行会自动填入 `NULL`。想移除字段则用 `DROP COLUMN`（SQLite 3.35 以上支持）：

```sql
ALTER TABLE books DROP COLUMN isbn;
```

### 删除数据表：DROP TABLE

```sql
CREATE TABLE temp_demo (id INTEGER PRIMARY KEY, note TEXT);
DROP TABLE temp_demo;
```

`DROP TABLE` 会把**整张表的结构与数据一起**删除，且通常无法复原，执行前一定要确认。若只想清空数据而保留结构，用 `DELETE FROM 表名;`（第 7 章）。

### 查看数据库里有哪些表

在 SQLite 中，所有数据表的名称都记在 `sqlite_master`：

```sql
SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;
```

```text
name
books
categories
```

（本章只建了两张表，所以只列出两个。）

### 建立完整的「书香书店」数据库

最后，把本书从第 3 章开始要用的五张表与数据一次建好。请在 DB Browser for SQLite 开一个新的数据库文件（例如 `bookstore.db`），把下面整段复制进去执行：

```sql
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  published_year INTEGER
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  city TEXT,
  joined_at TEXT NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  ordered_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  book_id INTEGER NOT NULL REFERENCES books(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price INTEGER NOT NULL
);

INSERT INTO categories (id, name) VALUES
  (1, '文學小說'),
  (2, '電腦科技'),
  (3, '商業理財'),
  (4, '生活風格');

INSERT INTO books (id, title, author, category_id, price, stock, published_year) VALUES
  (1, '程式設計的第一步', '陳育德', 2, 420, 12, 2021),
  (2, 'SQL 實戰手冊', '林佳蓉', 2, 560, 8, 2022),
  (3, '資料庫原理入門', '黃建宏', 2, 480, 0, 2020),
  (4, '深夜書店', '吳佩珊', 1, 360, 25, 2019),
  (5, '海邊的燈塔', '張志豪', 1, 320, 15, 2018),
  (6, '城市漫遊記', '李美玲', 1, 350, 6, 2023),
  (7, '小資理財術', '王俊傑', 3, 380, 18, 2022),
  (8, '創意行銷密碼', '蔡欣怡', 3, 450, 5, 2021),
  (9, '簡單做菜 100 道', '許淑芬', 4, 300, 30, 2020),
  (10, '居家收納指南', '鄭文華', 4, 280, 0, 2019),
  (11, 'Python 資料分析入門', '陳育德', 2, 520, 9, 2023),
  (12, '旅行英語速成', '劉雅婷', 1, 260, 40, 2017);

INSERT INTO customers (id, name, email, city, joined_at) VALUES
  (1, '王小明', 'ming@example.com', '台北', '2022-01-15'),
  (2, '林雅婷', 'yating@example.com', '台中', '2022-03-22'),
  (3, '陳志明', 'zhiming@example.com', '高雄', '2022-07-01'),
  (4, '黃美華', 'meihua@example.com', '台北', '2023-02-11'),
  (5, '張家豪', 'jiahao@example.com', '台中', '2023-05-30'),
  (6, '李心怡', 'xinyi@example.com', '台南', '2023-09-08'),
  (7, '吳俊宏', 'junhong@example.com', NULL, '2024-01-20'),
  (8, '郭佩君', 'peijun@example.com', '台北', '2024-04-02'),
  (9, '曾建國', 'jianguo@example.com', '台中', '2024-06-15');

INSERT INTO orders (id, customer_id, ordered_at, status) VALUES
  (1, 1, '2023-01-10', 'completed'),
  (2, 2, '2023-02-05', 'completed'),
  (3, 1, '2023-03-12', 'completed'),
  (4, 3, '2023-04-02', 'completed'),
  (5, 4, '2023-05-20', 'cancelled'),
  (6, 2, '2023-07-08', 'completed'),
  (7, 5, '2023-08-19', 'completed'),
  (8, 6, '2023-10-01', 'pending'),
  (9, 4, '2023-11-11', 'completed'),
  (10, 1, '2024-01-03', 'completed'),
  (11, 7, '2024-02-14', 'pending'),
  (12, 3, '2024-03-09', 'completed'),
  (13, 8, '2024-04-22', 'completed'),
  (14, 6, '2024-05-05', 'cancelled'),
  (15, 2, '2024-06-18', 'pending');

INSERT INTO order_items (id, order_id, book_id, quantity, unit_price) VALUES
  (1, 1, 1, 1, 420),
  (2, 1, 4, 2, 360),
  (3, 2, 7, 1, 380),
  (4, 3, 2, 1, 560),
  (5, 3, 9, 1, 300),
  (6, 4, 11, 2, 520),
  (7, 5, 3, 1, 480),
  (8, 5, 10, 1, 280),
  (9, 6, 5, 1, 320),
  (10, 6, 6, 1, 350),
  (11, 6, 1, 1, 420),
  (12, 7, 8, 2, 450),
  (13, 8, 2, 1, 560),
  (14, 8, 11, 1, 520),
  (15, 9, 4, 1, 360),
  (16, 9, 12, 1, 260),
  (17, 10, 1, 1, 420),
  (18, 11, 9, 2, 300),
  (19, 11, 7, 1, 380),
  (20, 12, 2, 2, 560),
  (21, 13, 5, 1, 320),
  (22, 13, 6, 1, 350),
  (23, 14, 10, 1, 280),
  (24, 15, 11, 1, 520),
  (25, 15, 1, 1, 420),
  (26, 15, 4, 1, 360);
```

执行完后，查询确认一下：

```sql
SELECT COUNT(*) AS total_books FROM books;
```

```text
total_books
12
```

#### 这段指令的重点

- `PRAGMA foreign_keys = ON;`：**在 SQLite 中打开外键检查**（每个连接都要执行，所以放在最前面）。打开后，若跑出一个不存在的 `customer_id`，就会被拒绝。
- `DROP TABLE IF EXISTS ...`：先删掉旧表，让整段可以重复执行。
- `CHECK (quantity > 0)`：数量必须大于 0，这是约束的实际应用。
- `REFERENCES categories(id)`：外键声明，语法之后会在设计章节再讨论。

:::tip[💡 小技巧]
一份「可以从头重建整个数据库的 SQL 文件」很有价值：它同时是最可靠的备份，也是团队合作时最快让同事拥有相同数据的方法。建议把这段指令存成 `bookstore.sql`。
:::

:::warning[⚠️ 常见错误]
`ALTER TABLE` 与 `DROP TABLE` 是不可逆的 DDL 操作：某些数据库会在执行后立即生效，没有「确认窗口」。删表、删字段前请先备份，或在事务中执行（第 7 章会说明事务）。
:::

:::example[📝 例题 1：新增字段]
**题目**：书店想在 `books` 表加一个字段「出版商」`publisher`（文字）。该怎么写？

**步骤**：

1. 使用 `ALTER TABLE 表名 ADD COLUMN 字段 类型;`。
2. 类型选择 `TEXT`。
3. 因为既有数据没有出版商，所以不用 `NOT NULL`。

**解答**：`ALTER TABLE books ADD COLUMN publisher TEXT;`（之后可以再用 `UPDATE` 填值，第 7 章会教。）
:::

:::example[📝 例题 2：删除前先确认]
**题目**：阿明想删掉 `temp_demo` 数据表，写了 `DROP TABLE temp_demo;` 并执行。请列出执行前他可以先做的两个确认动作。

**步骤**：

1. 用 `SELECT name FROM sqlite_master WHERE type = 'table';` 确认这张表真的存在，确认名称无误。
2. 把数据库文件备份一份（或把建立这张表的 SQL 保存在脚本里），以免误删。
3. 确认这张表不是其他表格外键指向的目标（例如 `books` 被 `order_items` 参照时不能随意删除）。

**解答**：先确认表名存在、再备份数据库（或脚本），并确认没有其他数据表依赖它。
:::

:::try[🧪 试试看]
在自己的数据库执行上面的完整脚本，然后用 `SELECT COUNT(*) FROM orders;` 和 `SELECT COUNT(*) FROM order_items;` 确认订单与订单明细各有几行（答案应是 15 与 26）。接着试着新增一笔 `quantity` 为 0 的 `order_items`，看看会得到什么错误消息。
:::

:::key[🔑 名词卡]
**`ALTER TABLE`**：修改数据表结构（新增／移除字段）。**`DROP TABLE`**：删除整张表。**`PRAGMA foreign_keys`**：SQLite 的外键开关。**`sqlite_master`**：SQLite 存储数据库结构信息的系统表。**可重复执行的脚本**：加上 `IF EXISTS`／`IF NOT EXISTS` 让脚本执行多次不会出错。
:::

:::quiz[🧠 小测 2-4]
**1. 想在既有的 `books` 表加一个 `publisher TEXT` 字段，正确的指令是？**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `UPDATE books ADD publisher TEXT;`
- [ ] `INSERT INTO books (publisher) TYPE TEXT;`

> 解析：修改表结构用 `ALTER TABLE ... ADD COLUMN`。

**2. 下列哪一个操作「会把数据表结构与数据都删除」？**
- [x] `DROP TABLE books;`
- [ ] `DELETE FROM books;`
- [ ] `SELECT * FROM books;`

> 解析：`DROP TABLE` 删整张表；`DELETE FROM` 只删数据，表结构还在。

**3. 在 SQLite 中，要让外键约束真正生效，必须做什么？**
- [x] 执行 `PRAGMA foreign_keys = ON;`
- [ ] 什么都不用做，SQLite 默认就会检查外键
- [ ] 把数据表改名

> 解析：SQLite 默认不强制外键，需要在连接中执行 `PRAGMA foreign_keys = ON;` 开启。
:::

:::challenge[🔥 挑战题]
请为「在线课程平台」设计三张表的建立指令（字段自订，需包含主键与外键），至少写出以下的约束：一个字段 `NOT NULL`、一个字段 `UNIQUE`、一个字段使用 `DEFAULT`。写完后实际执行，并用 `SELECT name FROM sqlite_master WHERE type = 'table';` 确认三张表都建立了。
:::

:::exam[🏆 大测：第 2 章]
**1. 存放书名，最适合的数据类型是？**
- [x] TEXT
- [ ] INTEGER
- [ ] REAL

> 解析：书名是文字，用 `TEXT`。

**2. 哪一句指令可以建立数据表？**
- [x] `CREATE TABLE books (...);`
- [ ] `MAKE TABLE books;`
- [ ] `NEW TABLE books (...);`

> 解析：建立数据表使用 `CREATE TABLE`。

**3. `id INTEGER PRIMARY KEY` 的作用是什么？**
- [x] 让 `id` 成为每行唯一的识别，不能重复
- [ ] 让 `id` 只能是 0
- [ ] 自动删除重复的行

> 解析：主键保证唯一性，通常用来识别每一笔数据。

**4. 下列哪一句的 `INSERT` 写法正确？**
- [x] `INSERT INTO books (title, author) VALUES ('新書', '作者');`
- [ ] `INSERT books SET title = '新書';`
- [ ] `INSERT INTO books VALUES ('新書');`

> 解析：INSERT 要写字段与对应的值，数目必须一致（第三个选项字段数不符合，若未给定所有字段会出错）。

**5. 查询结果中字段名称想改成 `book_title`，应该用什么？**
- [x] `title AS book_title`
- [ ] `title RENAME book_title`
- [ ] `title = book_title`

> 解析：SQL 用 `AS` 取别名。

**6. `SELECT DISTINCT category_id FROM books;` 会返回什么？**
- [x] 不重复的分类编号
- [ ] 所有书籍的分类编号（含重复）
- [ ] 分类编号的总数

> 解析：`DISTINCT` 去除重复值。

**7. 想要新增一个字段到现有的数据表，应该用哪一句？**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `ALTER TABLE books COLUMN publisher TEXT;`
- [ ] `CREATE TABLE books ADD COLUMN publisher TEXT;`

> 解析：`ALTER TABLE ... ADD COLUMN` 是新增字段的正确语法。

**8. `DELETE FROM books;` 与 `DROP TABLE books;` 的差别是？**
- [x] 前者删除全部数据但保留表结构，后者连表结构一起删除
- [ ] 两者完全一样
- [ ] 前者删表结构，后者只删数据

> 解析：`DELETE` 只清数据；`DROP TABLE` 会删掉整张表。

**9. 下列哪个约束可以确保 `email` 字段不会重复？**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> 解析：`UNIQUE` 禁止重复值；`NOT NULL` 只要求不能空白。

**10. 在 SQLite 中，哪一句可以列出目前数据库的所有数据表？**
- [x] `SELECT name FROM sqlite_master WHERE type = 'table';`
- [ ] `SHOW TABLES;`
- [ ] `SELECT TABLES FROM database;`

> 解析：MySQL 有 `SHOW TABLES;`，但 SQLite 没有这个指令，要查 `sqlite_master`。
:::
