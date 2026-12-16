---
title: 'Creating Tables and Inserting Data'
order: 2
level: 2
minutes: 22
summary: 'Learn to create tables with CREATE TABLE and choose data types, insert data with INSERT, retrieve and refine columns with SELECT — and build the book’s "Bookish Bookstore" sample database.'
---

:::note[📌 Chapter overview]
The first job of a database is getting data into it. This chapter teaches three of the most basic statements — `CREATE TABLE` (create a table), `INSERT` (add data) and `SELECT` (query data) — and at the end builds the "Bookish Bookstore" database used throughout the book.
:::

## 2-1 Creating tables: CREATE TABLE and data types

Before adding data, you have to tell the database which columns the table has and what kind of data each column holds. This is called **creating a table**, and the statement is `CREATE TABLE`:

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

This statement can be read line by line:

| Code | Meaning |
| --- | --- |
| `CREATE TABLE categories (` | Create a table called `categories` |
| `id INTEGER PRIMARY KEY` | The `id` column holds integers and is the primary key (auto-numbered) |
| `name TEXT NOT NULL` | The `name` column holds text and must never be left empty |
| `DEFAULT 0` | If no value is given on insert, fill in 0 automatically |
| `);` | End the statement |

### Data types

SQLite has only five commonly used data types, which keeps things simple:

| Type | What it holds | Examples |
| --- | --- | --- |
| `INTEGER` | Whole numbers | prices, stock, years, IDs |
| `TEXT` | Text (strings) | book titles, names, date text |
| `REAL` | Decimals | average scores, weights |
| `NUMERIC` | Exact decimal values | money amounts (avoiding floating-point error) |
| `BLOB` | Binary data (images, file contents) | rarely used |

Other databases use different type names (for example MySQL's `VARCHAR(100)`, `INT`, `DECIMAL(10,2)`, or PostgreSQL's `text`, `integer`, `numeric`), but the concepts are the same. **SQLite is quite lenient about types**: even if a column is declared `INTEGER`, accidentally storing text in it won't immediately raise an error. That's a SQLite characteristic, which is exactly why we should rely on constraints and checks to keep data correct.

### Constraints

A constraint is a rule that the data in a column must obey. Common ones:

| Constraint | Effect | Example |
| --- | --- | --- |
| `PRIMARY KEY` | Unique identifier, cannot repeat | `id INTEGER PRIMARY KEY` |
| `NOT NULL` | Empty values forbidden | `title TEXT NOT NULL` |
| `UNIQUE` | Duplicate values not allowed | `email TEXT NOT NULL UNIQUE` |
| `DEFAULT` | Supplies a default when no value is given | `stock INTEGER NOT NULL DEFAULT 0` |
| `CHECK` | A condition of your own | `price INTEGER NOT NULL CHECK (price > 0)` |
| `REFERENCES` | A foreign key pointing to another table | `category_id INTEGER REFERENCES categories(id)` |

:::tip[💡 Tip]
`CREATE TABLE IF NOT EXISTS books (...)` means "create this table only if it doesn't exist yet". Add it in scripts that may run repeatedly and the script won't stop just because the table is already there.
:::

:::warning[⚠️ Common mistake]
Don't use spaces or whole Chinese sentences in column names; lowercase English with underscores is recommended (for example `published_year`). If you really must use an unusual name, standard SQL requires double quotes such as `"title"` — to keep life simple, always use plain English column names.
:::

:::example[📝 Example 1: Choose the right data types]
**Question**: Pick the best data type for each column: ① book title ② stock quantity ③ average score (for example 4.5) ④ publication year.

**Steps**:

1. A book title is a string of text → `TEXT`.
2. Stock is a whole number such as 12 or 0 → `INTEGER`.
3. An average score has a decimal point → `REAL`.
4. A publication year is a whole number (2023) → `INTEGER`.

**Answer**: ① `TEXT` ② `INTEGER` ③ `REAL` ④ `INTEGER`.
:::

:::example[📝 Example 2: Add the right constraints]
**Question**: A `members` table has three columns: `id`, `name` and `email`. Write the SQL to create it, with these requirements: `id` is auto-numbered and the primary key, `name` cannot be blank, and `email` cannot repeat.

**Steps**:

1. Primary key and auto-numbering: `id INTEGER PRIMARY KEY`.
2. `name` cannot be blank: `name TEXT NOT NULL`.
3. `email` cannot repeat: `email TEXT NOT NULL UNIQUE`.

**Answer**:

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
```
:::

:::try[🧪 Try it]
Create a `students` table in your own database with `id` (primary key), `name` (required) and `score` (decimal, default 0). Afterwards, check the Database Structure tab to confirm the columns are right.
:::

:::key[🔑 Key terms]
**`CREATE TABLE`**: create a table. **Data types**: `INTEGER` (whole numbers), `TEXT` (text), `REAL` (decimals), `NUMERIC` (exact numeric values), `BLOB` (binary). **Constraint**: a rule the data must obey, such as `NOT NULL`, `UNIQUE`, `CHECK` or `DEFAULT`.
:::

:::quiz[🧠 Quiz 2-1]
**1. Which data type best fits "product price (a whole number of dollars)"?**
- [x] INTEGER
- [ ] TEXT
- [ ] BLOB

> Explanation: A price that is a whole number uses `INTEGER`; if you need cents as well, switch to `REAL` or `NUMERIC`.

**2. Which constraint should you add to make a column "never empty"?**
- [x] NOT NULL
- [ ] UNIQUE
- [ ] DEFAULT

> Explanation: `NOT NULL` requires the column to always have a value whenever a row is inserted or updated.

**3. Which of these snippets "uniquely identifies every record"?**
- [x] `id INTEGER PRIMARY KEY`
- [ ] `name TEXT NOT NULL`
- [ ] `price INTEGER DEFAULT 0`

> Explanation: The primary key is the unique identifier of each row; `NOT NULL` and `DEFAULT` only govern emptiness and the default value.
:::

## 2-2 Adding data: INSERT

Once a table is created, it's empty. To put data into it, use `INSERT INTO`:

```sql
INSERT INTO categories (id, name) VALUES (1, '文學小說');
```

It reads: "insert one row with `id` 1 and `name` `'文學小說'` into the `categories` table." You can also insert several rows at once, separated by commas. Here we fill in the remaining three categories in one go:

```sql
INSERT INTO categories (id, name) VALUES
  (2, '電腦科技'),
  (3, '商業理財'),
  (4, '生活風格');
```

Next, add the bookstore's book data:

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

### Do I have to list the column names?

You may leave them out. For example, `INSERT INTO categories VALUES (5, '旅遊');` fills the values in the table's column order. But **you're strongly advised to list the columns**: if a column is later added in the middle of the table, inserts without column names shift into the wrong places and cause hard-to-spot bugs.

If a column has a default value or allows empty values (no `NOT NULL`), you can skip it, and the database supplies the default or `NULL`:

```sql
INSERT INTO books (id, title, author, price) VALUES (13, '時間管理入門', '廖美琪', 330);
```

This row omitted `stock` and `published_year`: `stock` gets the default value `0`, and `published_year` gets `NULL` (meaning "unknown").

:::tip[💡 Tip]
Running `SELECT * FROM your_table;` right after an `INSERT` to confirm the result is a good habit. If you made a mistake, use `DELETE` to remove that row and try again (Chapter 7 teaches it) rather than dropping and rebuilding the whole database.
:::

:::warning[⚠️ Common mistake]
Common insert mistakes:

1. **Column count doesn't match value count**: naming 6 columns but giving only 5 values produces `table books has 6 columns but 5 values were supplied`.
2. **Forgetting the primary key and creating duplicates**: running the same `INSERT` again fails with `UNIQUE constraint failed: categories.id` if the `id` already exists.
3. **Forgetting quotes around text**: `VALUES (1, 文學小說)` is read as a column name and errors out.
4. **Thinking `NULL` is the same as `0`**: `NULL` means "no value", `0` is the number zero — they're different (Chapter 3 covers this in detail).
:::

:::example[📝 Example 1: Write an INSERT]
**Question**: Write the SQL to insert a book into `books`: `id = 14`, title `資料結構入門`, author `林志偉`, price `450`, stock `7`, publication year `2022`.

**Steps**:

1. Start with the statement: `INSERT INTO books (`.
2. List the six columns: `id, title, author, price, stock, published_year`.
3. Fill in the values in order: numbers bare, text wrapped in single quotes.

**Answer**:

```sql
INSERT INTO books (id, title, author, price, stock, published_year)
VALUES (14, '資料結構入門', '林志偉', 450, 7, 2022);
```
:::

:::example[📝 Example 2: Find the INSERT mistake]
**Question**: Ah-Hua wrote:
`INSERT INTO categories (id, name) VALUES (4, 生活風格);`
and got `no column named 生活風格`. What's wrong?

**Steps**:

1. The error says there's no column called "生活風格".
2. The reason is that the text isn't in single quotes, so the database treats `生活風格` as a column name.
3. Add the quotes: `'生活風格'`.

**Answer**: Text values must be wrapped in single quotes; write `VALUES (4, '生活風格')`.
:::

:::try[🧪 Try it]
Add a book of your own to the `books` table (`id` 14), leaving `stock` and `published_year` out for now, then query the table to see what those two columns hold.
:::

:::key[🔑 Key terms]
**`INSERT INTO ... VALUES`**: add a row. **Skipping a column**: columns with a default or allowing empty values need not be filled in. **`NULL`**: no value — different from the number 0 and the empty string `''`.
:::

:::quiz[🧠 Quiz 2-2]
**1. Which of these statements correctly inserts a customer?**
- [x] `INSERT INTO customers (name, email) VALUES ('王小明', 'ming@example.com');`
- [ ] `INSERT customers VALUES '王小明'`
- [ ] `ADD INTO customers (name) VALUES (王小明);`

> Explanation: The form is `INSERT INTO table (columns...) VALUES (values...)`, and text values need single quotes.

**2. A column has a default value (`DEFAULT 0`) and you don't supply it on `INSERT`. What does that column get?**
- [x] 0
- [ ] It always errors out
- [ ] The text '0'

> Explanation: Columns with a `DEFAULT` automatically receive the default when left out.

**3. A column has neither `NOT NULL` nor `DEFAULT`, and you omit it on `INSERT`. What does it get?**
- [x] NULL
- [ ] 0
- [ ] An empty string

> Explanation: When omitted and without a default, the database stores `NULL`, meaning "no value".
:::

## 2-3 Querying data: the basics of SELECT

`SELECT` is the most-used SQL statement. The most basic form is `SELECT columns FROM table;`.

```sql
SELECT id, title, price FROM books;
```

The result is a table like this:

```text
id | title            | price
1  | 程式設計的第一步 | 420
2  | SQL 實戰手冊     | 560
3  | 資料庫原理入門   | 480
...（共 13 列，依資料表內的順序顯示）
```

If you only want to see the first few rows, use `LIMIT`:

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

### Column aliases: AS

You can rename a column in the result to make it easier to read — this is called an **alias**:

```sql
SELECT title AS book_title, author AS writer FROM books LIMIT 3;
```

```text
book_title       | writer
程式設計的第一步 | 陳育德
SQL 實戰手冊     | 林佳蓉
資料庫原理入門   | 黃建宏
```

### Calculated columns

The columns in a `SELECT` need not be existing columns — you can compute directly:

```sql
SELECT title, price, price * 0.9 AS sale_price
FROM books
WHERE price >= 400
ORDER BY price DESC;
```

This query uses `WHERE` and `ORDER BY`, which haven't been formally taught yet (Chapter 3 covers them in detail); all it means is "pick only books priced 400 or more, and sort from most expensive to cheapest." The result:

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 504.0
Python 資料分析入門 | 520   | 468.0
資料庫原理入門       | 480   | 432.0
創意行銷密碼         | 450   | 405.0
程式設計的第一步     | 420   | 378.0
```

### DISTINCT: removing duplicate values

When you want to know which publication years exist in the database, use `DISTINCT` to remove duplicates:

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

There are 12 books in `books`, but only 7 different publication years, so the result has just seven rows.

:::tip[💡 Tip]
`SELECT *` is convenient, but in real work it's better to **list only the columns you need**: it saves reading work and avoids programs breaking suddenly when columns are added to or removed from the table.
:::

:::warning[⚠️ Common mistake]
`LIMIT` only limits "how many rows are shown" — it does **not sort**. Without a specified order, the database makes no guarantee about the order of the rows it returns; to get "the top 3", always pair it with `ORDER BY` (Chapter 3 teaches it).
:::

:::example[📝 Example 1: Use DISTINCT to list publication years]
**Question**: The `books` table has a `published_year` column. Write a SQL statement listing the publication years in the bookstore (without duplicates), from earliest to latest.

**Steps**:

1. Only look at publication years → `SELECT published_year FROM books`.
2. Publication years repeat many times → add `DISTINCT`.
3. Sort: `ORDER BY published_year`.

**Answer**:

```sql
SELECT DISTINCT published_year FROM books ORDER BY published_year;
```

The result is the seven years from 2017 to 2023.
:::

:::example[📝 Example 2: Calculate discounted prices]
**Question**: The bookstore is putting every book on sale at 20% off. Write a SQL statement showing the title, the original price and the discounted price (name the column `sale_price`), showing only the first 3 rows.

**Steps**:

1. The columns are `title` and `price`, plus a computed column `price * 0.8 AS sale_price`.
2. Take the data from `books`.
3. Limit to the first 3 rows: `LIMIT 3`.

**Answer**:

```sql
SELECT title, price, price * 0.8 AS sale_price FROM books LIMIT 3;
```
:::

:::try[🧪 Try it]
Write a SQL statement showing every `title` and `published_year` in `books`, only the first 4 rows, with a friendly English alias for the year column (for example `year`).
:::

:::key[🔑 Key terms]
**`SELECT`**: query data. **`AS`**: a column alias. **`DISTINCT`**: remove duplicates. **`LIMIT`**: limit how many rows come back. **Calculated column**: an expression placed in `SELECT` that produces a new column.
:::

:::quiz[🧠 Quiz 2-3]
**1. How do you show only the "title" and "price" columns in the result?**
- [x] `SELECT title, price FROM books;`
- [ ] `SELECT * FROM books;`
- [ ] `SELECT books FROM title, price;`

> Explanation: List the column names after `SELECT`; `SELECT *` shows every column.

**2. What does `SELECT DISTINCT published_year FROM books;` do?**
- [x] Lists the publication years without duplicates
- [ ] Shows the total number of publication years
- [ ] Sorts by publication year

> Explanation: `DISTINCT` removes duplicate values; to count them you need `COUNT(DISTINCT ...)` (Chapter 4).

**3. Which statement about `LIMIT 5` is correct?**
- [x] It returns at most 5 rows, but doesn't guarantee which 5
- [ ] It always returns the 5 most expensive books
- [ ] It can only be used after `WHERE`

> Explanation: `LIMIT` only limits the number of rows; content and order are controlled with `WHERE` and `ORDER BY`.
:::

## 2-4 Changing a table, dropping tables, and building the full sample database

Once a table is built, you may still need to adjust it: add a column, rename something, or even drop the whole table. All of this belongs to DDL.

### Adding a column: ALTER TABLE ... ADD COLUMN

```sql
ALTER TABLE books ADD COLUMN isbn TEXT;
```

This adds an `isbn` column to every existing book; existing rows get `NULL`. To remove a column, use `DROP COLUMN` (supported in SQLite 3.35 and later):

```sql
ALTER TABLE books DROP COLUMN isbn;
```

### Dropping a table: DROP TABLE

```sql
CREATE TABLE temp_demo (id INTEGER PRIMARY KEY, note TEXT);
DROP TABLE temp_demo;
```

`DROP TABLE` deletes **the table's structure together with all its data**, usually with no way back, so always check before you run it. If you only want to empty the data and keep the structure, use `DELETE FROM your_table;` (Chapter 7).

### Listing the tables in a database

In SQLite, the names of all tables are recorded in `sqlite_master`:

```sql
SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;
```

```text
name
books
categories
```

(This chapter only created two tables, so only two are listed.)

### Building the full "Bookish Bookstore" database

Finally, let's create the five tables and all the data the book will use from Chapter 3 onward in one go. Open a new database file in DB Browser for SQLite (for example `bookstore.db`) and paste this whole block in and run it:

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

After it runs, check with a query:

```sql
SELECT COUNT(*) AS total_books FROM books;
```

```text
total_books
12
```

#### Notes on this script

- `PRAGMA foreign_keys = ON;`: **turns on foreign-key checking in SQLite** (it must be run on each connection, which is why it comes first). Once on, inserting a `customer_id` that doesn't exist will be rejected.
- `DROP TABLE IF EXISTS ...`: drops any old tables first so the whole script can run again without error.
- `CHECK (quantity > 0)`: quantity must be greater than 0 — a real-world use of a constraint.
- `REFERENCES categories(id)`: a foreign key declaration — the syntax will be discussed again in the design chapter.

:::tip[💡 Tip]
A "SQL file that can rebuild the whole database from scratch" is very valuable: it's a reliable backup and the quickest way to get a colleague the exact same data when working together. We recommend saving this script as `bookstore.sql`.
:::

:::warning[⚠️ Common mistake]
`ALTER TABLE` and `DROP TABLE` are irreversible DDL operations: some databases apply them immediately with no confirmation dialog. Back up before dropping tables or columns, or run them inside a transaction (Chapter 7 explains transactions).
:::

:::example[📝 Example 1: Add a column]
**Question**: The bookstore wants to add a "publisher" column `publisher` (text) to the `books` table. How do you write it?

**Steps**:

1. Use `ALTER TABLE table ADD COLUMN column type;`.
2. Choose `TEXT` as the type.
3. Since existing rows have no publisher, don't add `NOT NULL`.

**Answer**: `ALTER TABLE books ADD COLUMN publisher TEXT;` (later you can fill in values with `UPDATE` — Chapter 7 teaches it.)
:::

:::example[📝 Example 2: Check before deleting]
**Question**: A-Ming wants to delete the `temp_demo` table and runs `DROP TABLE temp_demo;`. List two checks he could have done first.

**Steps**:

1. Confirm the table really exists and the name is right with `SELECT name FROM sqlite_master WHERE type = 'table';`.
2. Back up the database file (or keep the SQL that creates the table in a script) so a mistake can be undone.
3. Confirm no other table has a foreign key pointing at it (for example `books` cannot be dropped freely while `order_items` refers to it).

**Answer**: Confirm the table name exists, back up the database (or the script), and confirm no other table depends on it.
:::

:::try[🧪 Try it]
Run the full script above in your own database, then use `SELECT COUNT(*) FROM orders;` and `SELECT COUNT(*) FROM order_items;` to confirm how many orders and order line items there are (the answers should be 15 and 26). Then try inserting an `order_items` row with `quantity` 0 and see what error message you get.
:::

:::key[🔑 Key terms]
**`ALTER TABLE`**: change a table's structure (add or remove columns). **`DROP TABLE`**: delete a whole table. **`PRAGMA foreign_keys`**: SQLite's foreign-key switch. **`sqlite_master`**: SQLite's system table that stores the database structure. **Re-runnable script**: adding `IF EXISTS` / `IF NOT EXISTS` so a script can run several times without error.
:::

:::quiz[🧠 Quiz 2-4]
**1. Which statement correctly adds a `publisher TEXT` column to the existing `books` table?**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `UPDATE books ADD publisher TEXT;`
- [ ] `INSERT INTO books (publisher) TYPE TEXT;`

> Explanation: Changing a table structure uses `ALTER TABLE ... ADD COLUMN`.

**2. Which operation "deletes both the table structure and its data"?**
- [x] `DROP TABLE books;`
- [ ] `DELETE FROM books;`
- [ ] `SELECT * FROM books;`

> Explanation: `DROP TABLE` deletes the whole table; `DELETE FROM` only deletes the data, leaving the table structure in place.

**3. In SQLite, what must you do for foreign-key constraints to actually take effect?**
- [x] Run `PRAGMA foreign_keys = ON;`
- [ ] Nothing — SQLite checks foreign keys by default
- [ ] Rename the table

> Explanation: SQLite doesn't enforce foreign keys by default; you need to run `PRAGMA foreign_keys = ON;` on the connection to turn it on.
:::

:::challenge[🔥 Challenge]
Design the `CREATE TABLE` statements for three tables for an "online course platform" (choose your own columns, including primary and foreign keys). Include at least these constraints: one `NOT NULL` column, one `UNIQUE` column and one column using `DEFAULT`. Then run the statements and use `SELECT name FROM sqlite_master WHERE type = 'table';` to confirm all three tables exist.
:::

:::exam[🏆 Chapter 2 test]
**1. Which data type best fits storing a book title?**
- [x] TEXT
- [ ] INTEGER
- [ ] REAL

> Explanation: A book title is text, so use `TEXT`.

**2. Which statement creates a table?**
- [x] `CREATE TABLE books (...);`
- [ ] `MAKE TABLE books;`
- [ ] `NEW TABLE books (...);`

> Explanation: Creating a table uses `CREATE TABLE`.

**3. What does `id INTEGER PRIMARY KEY` do?**
- [x] Makes `id` the unique identifier of each row, which cannot repeat
- [ ] Makes `id` always 0
- [ ] Automatically deletes duplicate rows

> Explanation: A primary key guarantees uniqueness and is usually how each record is identified.

**4. Which of these `INSERT` statements is written correctly?**
- [x] `INSERT INTO books (title, author) VALUES ('新書', '作者');`
- [ ] `INSERT books SET title = '新書';`
- [ ] `INSERT INTO books VALUES ('新書');`

> Explanation: INSERT names the columns and their matching values, and the counts must agree (the third option gives too few values for the table).

**5. In a query result you want the column renamed to `book_title` — what do you use?**
- [x] `title AS book_title`
- [ ] `title RENAME book_title`
- [ ] `title = book_title`

> Explanation: SQL uses `AS` to give a column an alias.

**6. What does `SELECT DISTINCT category_id FROM books;` return?**
- [x] The distinct category IDs
- [ ] Every book's category ID, including duplicates
- [ ] The total number of category IDs

> Explanation: `DISTINCT` removes duplicate values.

**7. Which statement adds a new column to an existing table?**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `ALTER TABLE books COLUMN publisher TEXT;`
- [ ] `CREATE TABLE books ADD COLUMN publisher TEXT;`

> Explanation: `ALTER TABLE ... ADD COLUMN` is the correct syntax for adding a column.

**8. What is the difference between `DELETE FROM books;` and `DROP TABLE books;`?**
- [x] The first deletes all data but keeps the table structure; the second removes the structure too
- [ ] They are exactly the same
- [ ] The first drops the structure; the second only deletes data

> Explanation: `DELETE` only clears the data; `DROP TABLE` removes the whole table.

**9. Which constraint ensures the `email` column never repeats a value?**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> Explanation: `UNIQUE` forbids duplicate values; `NOT NULL` only requires a value to be present.

**10. In SQLite, which statement lists all the tables in the current database?**
- [x] `SELECT name FROM sqlite_master WHERE type = 'table';`
- [ ] `SHOW TABLES;`
- [ ] `SELECT TABLES FROM database;`

> Explanation: MySQL has `SHOW TABLES;`, but SQLite doesn't — you query `sqlite_master` instead.
:::
