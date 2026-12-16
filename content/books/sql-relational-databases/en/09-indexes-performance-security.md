---
title: 'Indexes, Performance and SQL Injection'
order: 9
level: 2
minutes: 22
summary: 'Understand how indexes speed up queries, how to read a query plan with EXPLAIN QUERY PLAN, which styles of writing make an index unusable, how to prevent SQL injection with parameterized queries, and the practical habits of performance and maintenance.'
---

:::note[📌 Chapter overview]
A database has to be not just able to find things, but fast and safe. This chapter covers indexes and query plans (two keys to performance), plus how SQL injection works and how to prevent it (the basics of security).
:::

## 9-1 What is an index?

Picture a 200-page book. To find "where the word 'index' is mentioned", without a table of contents or an index you have to flip page by page. Databases are the same: **without an index, finding rows that match a condition means scanning from the first row to the last** (called a **full table scan**). With millions of rows, that gets very slow.

An **index** is like the index at the back of a book: it sorts the values of a column and remembers which row each belongs to, so a query can jump straight to the spot. The SQL to create an index is `CREATE INDEX`:

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);
```

- Index name: `idx_orders_customer` (convention: `idx_table_column`).
- Column covered: `customer_id` in the `orders` table.

Once created with `CREATE INDEX`, an index is maintained automatically by the database: as you insert, update and delete data, the index is updated along with it. **The cost of building an index** is extra space and slightly slower writes (`INSERT` / `UPDATE` / `DELETE`), because the index has to be updated too.

### Indexes SQLite creates automatically

For primary keys and `UNIQUE` constraints, the database creates an index automatically. Query `sqlite_master` to see them:

```sql
SELECT name, sql FROM sqlite_master WHERE type = 'index' ORDER BY name;
```

```text
name                          | sql
idx_orders_customer           | CREATE INDEX idx_orders_customer ON orders(customer_id)
sqlite_autoindex_customers_1  | NULL
```

`sqlite_autoindex_customers_1` is the index created automatically by `customers.email UNIQUE`.

### Which columns should have an index?

| Common index columns | Why |
| --- | --- |
| Foreign-key columns (such as `orders.customer_id`) | Often used for JOINs and for looking up one person's orders |
| Columns that often appear in `WHERE` | Used a lot as filters |
| Columns that often appear in `ORDER BY` | Avoids an extra sort step |
| Columns that are rarely updated | Lower write cost |

**Don't create indexes at random**: every index slows writes and uses space. Find the **slow queries** first, then index the columns they need.

### Composite indexes

An index can cover several columns:

```sql
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);
```

This index helps both "a `customer_id` condition" and "a `customer_id` + `status` condition together". But it doesn't help much for a query that only filters `status` — because the index is ordered "by `customer_id` first, then `status`", and looking at only the later column can't locate rows directly (this is the **leftmost prefix principle**).

:::tip[💡 Tip]
Indexes on same-named columns pay off most in JOINs on foreign keys. When you design a foreign key, remember to add an index for it as well; a column like `order_items(order_id)` without an index turns "find the line items of an order" into a full table scan.
:::

:::warning[⚠️ Common mistake]
**More indexes isn't better.** Each extra index means every `INSERT` writes one more copy, which slows bulk imports dramatically; it also uses space. And small tables (a few hundred rows) scan so fast that they may not need an index at all.
:::

:::example[📝 Example 1: Which column should be indexed?]
**Question**: The bookstore website often runs `SELECT * FROM orders WHERE customer_id = 5;`. This query repeats a lot — which column should be indexed?

**Steps**:

1. The query's filter is on `customer_id`.
2. Create an index on that column: `CREATE INDEX idx_orders_customer ON orders(customer_id);`.
3. After creating it, confirm with `EXPLAIN QUERY PLAN` (next section).

**Answer**: Create an index on `orders(customer_id)`.
:::

:::example[📝 Example 2: Using a UNIQUE index to prevent duplicates]
**Question**: You want to "prevent duplicates" and "speed up lookups" on `customers.email`. Which SQL statement can do that?

**Steps**:

1. Preventing duplicates is a uniqueness constraint, so use `CREATE UNIQUE INDEX`.
2. Name the table and column: `ON customers(email)`.
3. However, the `email` column already has a `UNIQUE` constraint (`customers.email NOT NULL UNIQUE`), so the database has already created an index — you don't actually need another one.

**Answer**: `CREATE UNIQUE INDEX idx_customers_email ON customers(email);` would do it, but this column already has `UNIQUE`, so there's no need to create it again.
:::

:::try[🧪 Try it]
Create an index `idx_order_items_order` on `order_items(order_id)`, then check it exists with `SELECT name FROM sqlite_master WHERE type = 'index';`. You can keep it afterwards (this index helps the later queries too).
:::

:::key[🔑 Key terms]
**Index**: a structure that locates rows quickly by column value. **Full table scan**: checking every row when there is no index. **`CREATE INDEX`**: create an index. **Composite index**: an index over several columns. **Leftmost prefix principle**: a composite index can only be used efficiently starting from its leftmost column.
:::

:::quiz[🧠 Quiz 9-1]
**1. What is the main purpose of creating an index?**
- [x] To speed up queries
- [ ] To save disk space
- [ ] To make writes faster

> Explanation: An index lets the database locate data directly instead of scanning the whole table; the cost is space and slower writes.

**2. Which of these columns is the best candidate for an index?**
- [x] `customer_id`, often used in `WHERE`
- [ ] `gender`, with only 2 distinct values
- [ ] A notes column that is never queried

> Explanation: Columns often used in filters and with many distinct values benefit most.

**3. What is the cost of `CREATE INDEX`?**
- [x] Extra space, and extra index maintenance on every insert, update and delete
- [ ] Queries only get slower, with no benefit
- [ ] The table can no longer be dropped

> Explanation: Indexes have a cost, so build them for the queries that are actually slow.
:::

## 9-2 Reading the query plan: EXPLAIN QUERY PLAN

How do you know whether a query used an index? In SQLite and PostgreSQL, `EXPLAIN QUERY PLAN` (PostgreSQL: `EXPLAIN`) shows how the database "plans to execute" the query:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;
```

```text
SEARCH orders USING INDEX idx_orders_customer (customer_id=?)
```

The two most important keywords:

| Message | Meaning | Good or bad |
| --- | --- | --- |
| `SCAN table` | **Full table scan**, checking row by row | Slow with lots of data |
| `SEARCH table USING INDEX ...` | Uses an index to locate rows directly | Fast |

Run before creating the index and you see `SCAN orders`; after creating `idx_orders_customer` it becomes `SEARCH orders USING INDEX ...`. **That's the proof the index is working.**

### Styles of writing that stop an index being used

Some ways of writing a query prevent the database from using the index:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE status = 'completed';
```

If `status` has no index, the result is `SCAN orders`.

**1. Applying a function or computation to the column**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';
```

The result is still `SCAN orders`: `strftime` computes a value for every row first, so the index on `ordered_at` can't be used. Rewrite it as a **date range** and the index works:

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

**2. LIKE with a leading `%`**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM books WHERE title LIKE '%入門%';
```

```text
SCAN books
```

With `%入門%` the start is unknown, so the index can't help; `LIKE '入門%'` can use an index (depending on the database's settings).

**3. A composite index used only on its later columns**

Section 9-1 already created `idx_orders_customer_status` (column order: `customer_id, status`). A query naming both columns can use it:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3 AND status = 'completed';
```

```text
SEARCH orders USING INDEX idx_orders_customer_status (customer_id=? AND status=?)
```

But a condition of only `WHERE status = 'completed'` is still a full table scan — because the composite index's **leftmost column `customer_id` isn't specified in the condition**.

**4. `ORDER BY` can use an index too**

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books
USE TEMP B-TREE FOR ORDER BY
```

`USE TEMP B-TREE FOR ORDER BY` means the database has to store the rows temporarily and sort them. If we index `price`:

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

Then no extra sort is needed (depending on the database's implementation, it may switch to an index scan). After checking, you can drop the index again: `DROP INDEX idx_books_price;`

:::tip[💡 Tip]
**Rewriting conditions so the column stands alone** is the most effective trick for getting an index used: change `WHERE strftime('%Y', ordered_at) = '2024'` into a range query, and change `WHERE LOWER(email) = 'ming@example.com'` into storing emails lowercased and comparing the column directly.
:::

:::warning[⚠️ Common mistake]
Seeing `SCAN` and assuming it's always bad. **Full-table scans on small tables are usually faster than using an index** (for example `books` with just 12 rows); the database picks whichever plan is cheapest. Only when **the data is large and the query matters** should you deliberately deal with `SCAN`.
:::

:::example[📝 Example 1: Read the query plan]
**Question**: `EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 3;` returns `SCAN orders`. What does that mean, and how could you improve it?

**Steps**:

1. `SCAN orders` means a full table scan, checking `customer_id` row by row.
2. That gets slow with lots of data.
3. Create an index on `customer_id`:
   `CREATE INDEX idx_orders_customer ON orders(customer_id);`.

**Answer**: A full table scan; after creating an index on `orders(customer_id)`, running it again gives `SEARCH orders USING INDEX ...`.
:::

:::example[📝 Example 2: Why does filtering a year with a function get slow?]
**Question**: Why can't `SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';` use the index on `ordered_at`? How would you rewrite it?

**Steps**:

1. `strftime` has to be computed for every row before comparing, whereas the index is ordered by the "original date" — no use for a computed result.
2. Rewrite as `ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`.
3. The condition is now a comparison on the original column, so the index can be used.

**Answer**: Because a function is applied to the column; rewrite it as a date-range query.
:::

:::try[🧪 Try it]
Use `EXPLAIN QUERY PLAN` to compare ① `SELECT * FROM orders WHERE customer_id = 1;` and ② `SELECT * FROM orders WHERE customer_id + 0 = 1;` (remember to create `idx_orders_customer` first). Watch whether the index still gets used.
:::

:::key[🔑 Key terms]
**`EXPLAIN QUERY PLAN`**: shows a query's execution plan. **`SCAN`**: full table scan. **`SEARCH ... USING INDEX`**: uses an index. **Index unusable**: a function on the column, arithmetic on it, LIKE with a leading `%`, or a composite index whose leftmost column isn't used. **`USE TEMP B-TREE FOR ORDER BY`**: an extra sorting step is needed.
:::

:::quiz[🧠 Quiz 9-2]
**1. `EXPLAIN QUERY PLAN` shows `SCAN orders`. What does that mean?**
- [x] A full table scan, checking row by row
- [ ] Using an index to locate rows quickly
- [ ] The query has a syntax error

> Explanation: `SCAN` is a full table scan, which may be slow with a lot of data.

**2. Why can't `WHERE strftime('%Y', ordered_at) = '2024'` use the index on `ordered_at`?**
- [x] The column is wrapped in a function, so the database computes it for every row first
- [ ] `strftime` is the wrong function
- [ ] Dates cannot be indexed

> Explanation: An index is ordered by the raw column values; values transformed by a function can't use it directly.

**3. To get `SEARCH ... USING INDEX` from `EXPLAIN QUERY PLAN`, which condition is most likely to work (assuming the matching index exists)?**
- [x] `WHERE customer_id = 3`
- [ ] `WHERE customer_id + 1 = 4`
- [ ] `WHERE UPPER(customer_name) = '王小明'` (assuming the index is on customer_name)

> Explanation: Let the column stand alone on one side of the comparison and the index can be used.

**4. A composite index `(customer_id, status)` is most helpful for which query?**
- [x] `WHERE customer_id = 3 AND status = 'completed'`
- [ ] `WHERE status = 'completed'` (no customer_id condition)
- [ ] `WHERE status = 'pending'`

> Explanation: The leftmost prefix principle: use the leftmost column `customer_id` first, then `status`.
:::

## 9-3 SQL injection: the most common database attack

**SQL injection** is when text entered by a user is **pasted straight into SQL**, so that the input gets executed as SQL syntax.

Look at this dangerous Python code:

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")
print(cur.fetchall())
```

It looks normal, but what if the user types something that isn't a name:

```text
' OR '1'='1
```

Then the SQL becomes:

```sql
SELECT * FROM customers WHERE name = '' OR '1'='1';
```

`'1'='1'` is always true, so **every member's data comes back**. An even nastier input might be:

```text
'; DROP TABLE orders; --
```

This turns into `... WHERE name = ''; DROP TABLE orders; --'`: besides querying data, it drops the orders table. On real websites the most common outcome is **the whole database leaking** (admin usernames and passwords, customer lists and so on).

### The defence: parameterized queries

The fundamental fix is **never putting user input into the SQL string**: use a **parameterized query** — write `?` as a placeholder in the SQL, and pass the value in separately.

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute("SELECT * FROM customers WHERE name = ?", (name,))
print(cur.fetchall())
```

Now the value of `name` is sent **as pure data**; even if the input is `' OR '1'='1`, the database just looks for a member whose name happens to be that string, finds none, returns an empty result, and it can never become syntax.

Other languages and libraries follow the same idea:

| Tool | Placeholder syntax |
| --- | --- |
| Python `sqlite3` | `cur.execute("... WHERE name = ?", (name,))` |
| Python `psycopg` (PostgreSQL) | `cur.execute("... WHERE name = %s", (name,))` |
| Node.js `pg` | `pool.query("... WHERE name = $1", [name])` |
| PHP PDO | `$stmt = $pdo->prepare("... WHERE name = ?"); $stmt->execute([$name]);` |

### What can't be parameterized: table and column names

SQL parameters only work for **values** — **not for table names, column names or the column in `ORDER BY`**. If the user wants to pick "sort by price" or "sort by title", you can't paste it in directly:

```python
# ❌ 危險：使用者輸入「price」以外的東西就出事
sort = input("排序欄位：")
cur.execute(f"SELECT * FROM books ORDER BY {sort}")
```

The right approach is a **whitelist** (only options you've written in advance are allowed):

```python
allowed = {"price": "price DESC", "title": "title ASC"}
sort_key = input("排序鍵（price 或 title）：")
if sort_key not in allowed:
    raise ValueError("不合法的排序欄位")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[sort_key]}")
```

Even if the user types nonsense, it is simply rejected — there's no chance to inject odd SQL.

### Other protections

- **Least privilege**: the account the website uses to connect gets only the permissions it needs. A read-only report page can use an account that may only `SELECT` — even if it were injected, it couldn't delete data.
- **Don't show raw error messages** to users: error messages can leak table names.
- **Limit input length and format**: check email formats, check that numeric fields are numbers.
- **Extra protection at the database layer**: for example SQLite's `PRAGMA query_only = ON;` makes a connection read-only (good for reporting tools). Real database systems often add a defence layer too (a WAF).

:::tip[💡 Tip]
Remember this saying: **"Parameters for values, whitelists for structure."** Any changing "value" goes through a `?` parameter; anything that affects the shape of the SQL (table names, column names, sort direction) may only be chosen from a fixed whitelist.
:::

:::warning[⚠️ Common mistake]
Thinking "escaping single quotes to full-width" or "using `replace("'", "''")`" is safe — it easily misses other special characters and encoding issues. **The only recommended approach is parameterized queries.** Also, some ORM APIs (raw SQL methods that concatenate strings) can carry injection risk too, so read their documentation carefully.
:::

:::example[📝 Example 1: Find the danger and fix it]
**Question**: What's wrong with this code, and how would you rewrite it?
`cur.execute(f"SELECT * FROM orders WHERE id = {order_id}")`

**Steps**:

1. `order_id` is pasted into the SQL with an f-string.
2. If `order_id` comes from user input (a URL parameter, say), the user can type something like `1 OR 1=1`.
3. Change to a parameterized query: `cur.execute("SELECT * FROM orders WHERE id = ?", (order_id,))`.

**Answer**: It has an SQL injection risk; use a `?` placeholder and pass the value in the tuple as the second argument.
:::

:::example[📝 Example 2: Let the user choose the sort order safely]
**Question**: The user can pick "price high to low" or "title A to Z". Write a safe way to do it.

**Steps**:

1. You can't append user input straight after `ORDER BY`.
2. Prepare a whitelist dictionary: `{"price": "price DESC", "title": "title ASC"}`.
3. Check whether the input is in the whitelist, and reject it if not.

**Answer**:

```python
allowed = {"price": "price DESC", "title": "title ASC"}
key = input("排序依據（price 或 title）：")
if key not in allowed:
    raise ValueError("不合法的排序依據")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[key]}")
```
:::

:::try[🧪 Try it]
Use Python to make a small test database (one or two rows): first try running `SELECT * FROM customers WHERE name = '...'` with string concatenation and enter `' OR '1'='1` to see the result; then switch to a `?` parameterized query with the same input and compare.
:::

:::key[🔑 Key terms]
**SQL injection**: pasting user input into an SQL string, causing unexpected syntax to run. **Parameterized query**: sending values separately from the SQL using placeholders like `?`. **Whitelist**: only allowing options listed in advance. **Least privilege**: giving a database account only the permissions it needs.
:::

:::quiz[🧠 Quiz 9-3]
**1. Which style of code is most likely to allow SQL injection?**
- [x] Using an f-string to paste user input into the SQL
- [ ] Using a `?` placeholder with a parameter tuple
- [ ] Connecting with `sqlite3.connect()`

> Explanation: Pasting input into the string lets the input be treated as SQL syntax.

**2. What does `?` do in `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))`?**
- [x] It's a placeholder; the real value arrives through the second argument and is never treated as syntax
- [ ] It's a wildcard meaning any name
- [ ] It's a comment symbol

> Explanation: A parameterized query handles values separately from the SQL syntax.

**3. The user chooses which column to sort by (`ORDER BY`). How should you handle it?**
- [x] Use a whitelist to limit the allowed columns and direction
- [ ] Append the input straight after `ORDER BY`
- [ ] Use a `?` placeholder (`ORDER BY ?`)

> Explanation: Column names can't use parameter placeholders and need a whitelist. `ORDER BY ?` is treated as a literal value, not a column.
:::

## 9-4 Practical performance and maintenance

Now that you know indexes and query plans, here are a few common performance traps and maintenance habits.

### 1. Avoid querying inside a loop (the N+1 problem)

Suppose you want to list every member and their number of orders. A common mistake when coding:

```python
# ❌ 每個人再查一次：1 + N 次查詢
for row in cur.execute("SELECT id, name FROM customers"):
    count = cur.execute("SELECT COUNT(*) FROM orders WHERE customer_id = ?", (row[0],)).fetchone()[0]
    print(row[1], count)
```

With more data, this "fetch the list once, then query once per row" (the N+1 problem) gets very slow. The right way is one SQL statement (`GROUP BY` or `LEFT JOIN`) that works it all out at once:

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

### 2. Select only the columns you need

`SELECT *` reads every column; with large text columns (like a product description) that wastes a lot of bandwidth and memory. **Listing only the columns you need** is a simple, effective habit.

### 3. Paging: the bigger the OFFSET, the slower

`LIMIT 3 OFFSET 9000` scans through the first 9000 rows and throws them away, so it gets slower and slower as page numbers grow. A better approach is **keyset pagination**: remember the last row's `id` on the previous page, and use `WHERE id > last id` on the next page:

```sql
SELECT id, title, price FROM books WHERE id > 5 ORDER BY id LIMIT 3;
```

```text
id | title       | price
6  | 城市漫遊記   | 350
7  | 小資理財術   | 380
8  | 創意行銷密碼 | 450
```

Because `id` is the primary key (indexed), this locates the rows quickly regardless of page number.

### 4. Regular maintenance

- **`ANALYZE;`**: SQLite collects statistics to help the query plan choose better (the optimiser then knows roughly how many rows each index has).
- **`VACUUM;`**: tidies up the database file and reclaims space left behind after deleting data (takes some time and disk space).
- **Backups**: back up the database file regularly (with SQLite you can use the command-line tool `sqlite3 bookstore.db ".backup backup.db"`, or the `.backup()` API in code). After backing up, **actually test a restore once**.

### 5. Measure, don't guess

After changing an index or a query, time it on realistic data (for example with Python's `time.perf_counter()`) and compare before and after. "It feels faster" without measurement is usually an illusion.

:::tip[💡 Tip]
SQLite has `PRAGMA optimize;`, which you can run at the end of a program so it gathers the statistics it needs; setting `PRAGMA journal_mode = WAL;` makes several readers and writers coexist more smoothly, though that's an advanced setting — leave the default for now.
:::

:::warning[⚠️ Common mistake]
**Premature optimization**: adding piles of indexes and fiddling with SQL when the data only has 100 rows. First get the program correct and the features done; when a query really is slow (usually once data reaches tens of thousands of rows), use `EXPLAIN QUERY PLAN` and timing tools to find the bottleneck.
:::

:::example[📝 Example 1: Fix the N+1 problem]
**Question**: The code first fetches all books, then runs one query per book for "total quantity ordered". Rewrite it as one SQL statement.

**Steps**:

1. You need each book's `title` and `SUM(quantity)`.
2. Use `LEFT JOIN` to keep books that were never ordered (showing 0).
3. Group by book: `GROUP BY b.id`.

**Answer**:

```sql
SELECT b.title, COALESCE(SUM(oi.quantity), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.id
ORDER BY sold DESC, b.id;
```
:::

:::example[📝 Example 2: Keyset pagination]
**Question**: 3 rows per page, sorted by `id`. Page one is `id` 1–3; how do you write the next page (`id` 4–6)?

**Steps**:

1. Remember the `id` of the last row on the previous page (3).
2. Write the condition `WHERE id > 3`.
3. Sort `ORDER BY id` and limit `LIMIT 3`.

**Answer**:

```sql
SELECT id, title FROM books WHERE id > 3 ORDER BY id LIMIT 3;
```

The result is the three books with `id` 4, 5 and 6.
:::

:::try[🧪 Try it]
In your own database run `ANALYZE;` and `EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;` and see how the query plan differs. Then run `SELECT id, title FROM books ORDER BY id LIMIT 3 OFFSET 9;` — the result should be the three books with `id` 10, 11 and 12.
:::

:::key[🔑 Key terms]
**N+1 problem**: fetch N rows and then query once per row; fix it with a JOIN or subquery done in one go. **Keyset pagination**: use "the last id of the previous page" as the condition instead of a large `OFFSET`. **`ANALYZE`**: gather statistics. **`VACUUM`**: tidy the database file's space. **Backup and restore test**: back up regularly and actually try restoring.
:::

:::quiz[🧠 Quiz 9-4]
**1. What is the N+1 problem?**
- [x] Fetching a list once, then querying once for each row (1 + N queries in total)
- [ ] A query result with N+1 rows
- [ ] Having too many indexes on a database

> Explanation: This pattern multiplies the number of queries; use JOIN or GROUP BY to do it in one go.

**2. For paging, which style is usually faster when page numbers are large?**
- [x] `WHERE id > last_id_from_previous_page ORDER BY id LIMIT 10`
- [ ] `LIMIT 10 OFFSET 9000`
- [ ] `WHERE id > 0 ORDER BY RANDOM() LIMIT 10`

> Explanation: Keyset pagination uses the indexed id to jump straight there, without scanning all the earlier pages' data.

**3. What does SQLite's `ANALYZE` command do?**
- [x] Collects statistics that help the query planner choose better
- [ ] Deletes all duplicate data
- [ ] Creates a new table

> Explanation: `ANALYZE` updates statistics so the query optimiser understands the data distribution better.
:::

:::challenge[🔥 Challenge]
Prepare an `orders` table (copy the test data or generate a few hundred rows yourself) and write three queries: ① one customer's orders; ② orders in January 2024; ③ the 10 most recent orders by date. Run `EXPLAIN QUERY PLAN` on each; if you see `SCAN orders`, think about which column to index and verify the improvement.
:::

:::exam[🏆 Chapter 9 test]
**1. What is the main job of an index?**
- [x] Speeding up queries for matching data
- [ ] Reducing disk usage
- [ ] Encrypting data

> Explanation: An index lets the database locate data without scanning every row.

**2. What does `SCAN` in the output of `EXPLAIN QUERY PLAN` mean?**
- [x] A full table scan
- [ ] An index is being used
- [ ] A syntax error

> Explanation: `SCAN` is a row-by-row scan; `SEARCH ... USING INDEX` is using an index.

**3. Which condition is most likely to use an index (assuming the column is indexed)?**
- [x] `WHERE price > 400`
- [ ] `WHERE price * 2 > 800`
- [ ] `WHERE UPPER(author) = '陳育德'`

> Explanation: The column must stand alone on one side of the comparison for the index to be usable.

**4. Which of the following is NOT a cost of creating an index?**
- [x] Making query results incorrect
- [ ] Using extra disk space
- [ ] Slowing down writes (INSERT / UPDATE / DELETE)

> Explanation: An index only affects performance; it never makes query results wrong.

**5. What is SQL injection?**
- [x] An attack where user input is executed as SQL syntax
- [ ] A technique for speeding up queries
- [ ] A way to normalize a table

> Explanation: SQL injection exploits string concatenation to make input part of the SQL.

**6. Which Python code best prevents SQL injection?**
- [x] `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))`
- [ ] `cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")`
- [ ] `cur.execute("SELECT * FROM customers WHERE name = '" + name + "'")`

> Explanation: Parameterized queries send values separately from the SQL syntax.

**7. The user chooses the column for `ORDER BY` — can a parameterized query handle it directly?**
- [x] No, column names need a whitelist
- [ ] Yes, just write `ORDER BY ?`
- [ ] It can be solved with `UNION`

> Explanation: Parameters only cover "values"; table and column names always go through a whitelist.

**8. How do you avoid the N+1 query problem?**
- [x] Compute the needed data in one go with JOIN or GROUP BY
- [ ] Query again for each row, and speed up the loop
- [ ] Add more `SELECT *`

> Explanation: Fewer round trips, and let the database compute it all at once.

**9. For paging through large amounts of data, which approach stays efficient at large page numbers?**
- [x] Use the previous page's last id in `WHERE id > ?`
- [ ] Use a very large `OFFSET`
- [ ] Re-sort all the data on every query

> Explanation: Keyset pagination uses an index to locate rows, without scanning everything before them.

**10. Which maintenance habit is the most correct?**
- [x] Back up regularly and actually test restoring
- [ ] No backup needed as long as the database isn't broken
- [ ] Keeping the backup on the same disk is safe enough

> Explanation: A backup you've never tested restoring is as good as no backup.
:::
