---
title: 'Subqueries, CTEs and Views'
order: 6
level: 2
minutes: 22
summary: 'Learn to put one query inside another: scalar subqueries, IN and EXISTS with correlated subqueries, derived tables in FROM, CTEs with WITH (including recursive ones), and saving common queries with VIEW.'
---

:::note[📌 Chapter overview]
Some questions need you to "work out one result first, then use it as a condition": for example, "which books cost more than the average price?". This chapter covers **subqueries** (a query inside a query), **CTEs** (`WITH`, naming a query) and **views** (`VIEW`, saving a query into the database).
:::

## 6-1 Subqueries: using a query result as a condition

A **subquery** is "a query inside a query", wrapped in parentheses. The simplest use is inside `WHERE`, producing a value to compare against:

```sql
SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;
```

```text
title                | price
SQL 實戰手冊         | 560
Python 資料分析入門 | 520
資料庫原理入門       | 480
創意行銷密碼         | 450
程式設計的第一步     | 420
```

When it runs, the database first executes the parenthesised `(SELECT AVG(price) FROM books)`, computes the average price 390.0, and then compares it with the outer `price`. This kind of subquery that **returns only one value** (one row, one column) is called a **scalar subquery**.

### IN with a subquery

When a subquery returns a whole column of values, you can pair it with `IN`:

```sql
SELECT name, email
FROM customers
WHERE city IN (SELECT city FROM customers WHERE name = '王小明')
ORDER BY id;
```

```text
name   | email
王小明 | ming@example.com
黃美華 | meihua@example.com
郭佩君 | peijun@example.com
```

It means: "first find the city where 王小明 lives (台北), then find every member living in 台北." You can also nest several levels deep:

```sql
SELECT name
FROM customers
WHERE id IN (
  SELECT customer_id
  FROM orders
  WHERE id IN (
    SELECT order_id
    FROM order_items
    WHERE book_id = 2
  )
)
ORDER BY id;
```

```text
name
王小明
陳志明
李心怡
```

This query asks: "who bought 《SQL 實戰手冊》 (`book_id = 2`)?" (the innermost level finds the orders → the middle level finds customer IDs → the outer level finds the names).

### Correlated subqueries

A subquery can also **refer to a column of the outer query**; that's called a correlated subquery. For example, "find books priced above the average of **their own category**":

```sql
SELECT title, price
FROM books b
WHERE price > (SELECT AVG(price) FROM books WHERE category_id = b.category_id)
ORDER BY b.id;
```

```text
title                | price
SQL 實戰手冊         | 560
深夜書店             | 360
城市漫遊記           | 350
創意行銷密碼         | 450
簡單做菜 100 道      | 300
Python 資料分析入門 | 520
```

For each row of the outer query, the database runs the inner subquery once (with `b.category_id` changing along), so the result is "the books in each category that cost more than its average".

:::tip[💡 Tip]
Another form of subquery goes in `SELECT`, computing a value for each row along the way:
`SELECT title, (SELECT COUNT(*) FROM order_items oi WHERE oi.book_id = b.id) AS sold FROM books b;` This lists the number of order lines each book appears in. With large data, though, `JOIN + GROUP BY` is usually more efficient.
:::

:::warning[⚠️ Common mistake]
A scalar subquery must **return only one value**. If you write `WHERE price > (SELECT price FROM books WHERE category_id = 2)`, then because that category has four books you get `sub-select returns 4 columns - expected 1` (or `more than one row`) — remember that error message: the query in parentheses may return several rows. To compare against a list, use `IN`, `EXISTS` or add `MAX()`.
:::

:::example[📝 Example 1: Books above the overall average price]
**Question**: List the titles and prices of books priced above the average of all books, most expensive first.

**Steps**:

1. Work out the average first: `SELECT AVG(price) FROM books`.
2. Use it as a condition: `WHERE price > (SELECT AVG(price) FROM books)`.
3. Sort: `ORDER BY price DESC`.

**Answer**:

```sql
SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;
```
:::

:::example[📝 Example 2: Members in the same city]
**Question**: List the names and emails of members who live in the same city as "王小明".

**Steps**:

1. A subquery finds 王小明's city: `SELECT city FROM customers WHERE name = '王小明'`.
2. The outer query uses `WHERE city IN (...)` to find members in that city.
3. Sort with `ORDER BY id`.

**Answer**:

```sql
SELECT name, email
FROM customers
WHERE city IN (SELECT city FROM customers WHERE name = '王小明')
ORDER BY id;
```

The result is three Taipei members: 王小明, 黃美華 and 郭佩君.
:::

:::try[🧪 Try it]
Write a SQL statement listing the titles and prices of books priced above the average price of the "computer & tech" category (first think: what is that average? It's 495.0).
:::

:::key[🔑 Key terms]
**Subquery**: another query inside parentheses. **Scalar subquery**: returns only one value. **Correlated subquery**: a subquery that refers to a column of the outer query.
:::

:::quiz[🧠 Quiz 6-1]
**1. Which kind of subquery can be placed in `WHERE price > (...)`?**
- [x] A query returning a single value (one row, one column)
- [ ] A query returning several columns
- [ ] Any query at all

> Explanation: A scalar subquery can only return one value; multiple rows or extra columns cause an error.

**2. What does `WHERE city IN (SELECT city FROM customers WHERE name = '王小明')` mean?**
- [x] Find members living in the same city as 王小明
- [ ] Find members not living in Taipei
- [ ] Delete 王小明's data

> Explanation: The subquery first finds 王小明's city, then `IN` matches other members in that city.

**3. Which statement about a correlated subquery is correct?**
- [x] The subquery refers to a column value from the outer query
- [ ] The subquery must come after `SELECT`
- [ ] Correlated subqueries cannot use `WHERE`

> Explanation: A correlated subquery uses an outer column, so the inner query may be recomputed for each outer row.
:::

## 6-2 EXISTS and NOT EXISTS

`EXISTS` asks "**does anything** match the condition?" As long as the subquery returns any row at all, the result is true — it doesn't care what is returned. That pairs naturally with correlated subqueries:

```sql
SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'completed'
)
ORDER BY c.id;
```

```text
name
王小明
林雅婷
陳志明
黃美華
張家豪
郭佩君
```

This means: "list the members who have **at least one completed order**." The `SELECT 1` inside is just a placeholder (`SELECT *` works too), because `EXISTS` only cares whether anything exists.

### NOT EXISTS: finding "never happened"

Add `NOT` and it becomes "does not exist":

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

These two books only appear in cancelled orders (orders 5 and 14), so they have never really been sold. The same trick finds customers with no orders:

```sql
SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
ORDER BY c.id;
```

```text
name
曾建國
```

### EXISTS versus IN

| Comparison | `IN` | `EXISTS` |
| --- | --- | --- |
| Meaning | The value is in the list | The subquery has rows |
| NULL in the subquery | `NOT IN` may return no rows at all (take care) | Unaffected by NULL |
| Good when | The subquery result is small | The subquery can quickly tell "is there one" |

:::tip[💡 Tip]
`NOT EXISTS` is often safer than `NOT IN`: with `WHERE id NOT IN (SELECT customer_id FROM orders)`, if the `customer_id` column contains a `NULL` the whole condition becomes "unknown" and you get no rows. `NOT EXISTS` avoids that trap.
:::

:::warning[⚠️ Common mistake]
Always include the link to the outer query in an `EXISTS` subquery (for example `o.customer_id = c.id`); otherwise the subquery has no relation to the outer query and the result becomes "as long as Orders has any rows, every member matches".
:::

:::example[📝 Example 1: List members with completed orders]
**Question**: List the names of members who have at least one completed order.

**Steps**:

1. The outer query selects from `customers c`.
2. Use `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed')`.
3. Sort by `c.id`.

**Answer**: As in this section's first query — the result is 王小明, 林雅婷, 陳志明, 黃美華, 張家豪, 郭佩君.
:::

:::example[📝 Example 2: Books never bought on a completed order]
**Question**: Find books that do not appear on any line item of a `completed` order.

**Steps**:

1. The outer query selects from `books b`.
2. The inner query uses `NOT EXISTS` over `order_items` joined to `orders`, with `status = 'completed'`.
3. The condition must link `oi.book_id = b.id`.

**Answer**:

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

The result is 《資料庫原理入門》 and 《居家收納指南》.
:::

:::try[🧪 Try it]
Use `EXISTS` to write a SQL statement listing the category IDs and names of "categories that contain a book priced above 500" (hint: the subquery can be `SELECT 1 FROM books b WHERE b.category_id = c.id AND b.price > 500`).
:::

:::key[🔑 Key terms]
**`EXISTS`**: the subquery has rows. **`NOT EXISTS`**: the subquery has no rows. **Correlated subquery**: the subquery uses an outer column to decide what to look for.
:::

:::quiz[🧠 Quiz 6-2]
**1. What does `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` mean?**
- [x] The outer customer has at least one order
- [ ] Every customer has orders
- [ ] The number of orders equals 1

> Explanation: `EXISTS` only checks whether the subquery returns any rows, i.e. "at least one".

**2. Which way of finding "customers with no orders" is the safest?**
- [x] `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`
- [ ] `WHERE NOT ID IN (SELECT customer_id FROM orders)`
- [ ] `WHERE orders = 0`

> Explanation: `NOT EXISTS` is unaffected by NULL; if a `NOT IN` list contains NULL, the result may be empty.

**3. Why do `EXISTS` subqueries often write `SELECT 1`?**
- [x] Because only "are there rows" matters; which columns are returned doesn't
- [ ] Because `SELECT *` causes an error
- [ ] Because SQL requires writing 1

> Explanation: `EXISTS` only looks at whether the subquery produces results; `SELECT 1` is simple and clear.
:::

## 6-3 Derived tables and CTEs

### A subquery in FROM: the derived table

A subquery can go not only in `WHERE` but in `FROM`, acting as a "temporary table" called a **derived table**. **It must be given an alias**:

```sql
SELECT *
FROM (
  SELECT category_id, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
) t
WHERE avg_price > 400
ORDER BY category_id;
```

```text
category_id | avg_price
2           | 495.0
3           | 415.0
```

The database first runs the grouped query inside the parentheses (the result is called `t`), then filters `t`. This style splits "compute first, then filter" into two clear layers that are easy to read.

### The WITH clause: CTEs (Common Table Expressions)

`WITH` gives a query a name so it can be referenced later; this named query is called a **CTE (Common Table Expression)**. It reads much more easily than nested subqueries:

```sql
WITH category_stats AS (
  SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
)
SELECT cs.category_id, c.name, cs.books, cs.avg_price
FROM category_stats cs
JOIN categories c ON c.id = cs.category_id
ORDER BY cs.avg_price DESC;
```

```text
category_id | name     | books | avg_price
2           | 電腦科技 | 4     | 495.0
3           | 商業理財 | 2     | 415.0
1           | 文學小說 | 4     | 322.5
4           | 生活風格 | 2     | 290.0
```

`WITH category_stats AS (...)` defines a temporary table that exists only for this query; the main query then uses it like an ordinary table (and can JOIN other tables to it).

### Several CTEs and "small steps first"

You can define several CTEs, and later ones can refer to earlier ones. For example, first compute each customer's total on completed orders, then `LEFT JOIN` it to the customer list:

```sql
WITH totals AS (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS amount
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'completed'
  GROUP BY o.customer_id
)
SELECT c.name, COALESCE(t.amount, 0) AS amount
FROM customers c
LEFT JOIN totals t ON t.customer_id = c.id
ORDER BY amount DESC, c.id;
```

```text
name   | amount
王小明 | 2420
陳志明 | 2160
林雅婷 | 1470
張家豪 | 900
郭佩君 | 670
黃美華 | 620
李心怡 | 0
吳俊宏 | 0
曾建國 | 0
```

### Recursive CTEs: generating a sequence of numbers

Putting `RECURSIVE` before a CTE lets the query "call itself", which is commonly used to generate number sequences or expand a tree structure:

```sql
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT n FROM nums;
```

```text
n
1
2
3
4
5
6
7
8
9
10
```

This SQL means: put in `1` first, then keep "adding 1 and putting it back" until `n` reaches 10. In practice you'll also use it to expand hierarchical data such as "employee → subordinate → subordinate's subordinate".

:::tip[💡 Tip]
When a query starts showing three or more levels of subqueries, move to `WITH` and split it into a few named CTEs. Besides being easier to read, you can run a single CTE on its own while debugging to check its result.
:::

:::warning[⚠️ Common mistake]
A `FROM (SELECT ...)` must have an alias — `SELECT * FROM (SELECT ...)` gives `subquery in FROM must have an alias`. Also, SQLite and PostgreSQL usually "materialise" CTEs by default (compute and store them first), which can be slower than a direct JOIN in extremely complex queries; if you find a performance problem, check the query plan (Chapter 9).
:::

:::example[📝 Example 1: Per-category statistics with a CTE]
**Question**: Use `WITH` to write each category's name, number of books and average price, sorted by average price from high to low.

**Steps**:

1. CTE `category_stats`: group by `category_id`, compute `COUNT(*)` and `ROUND(AVG(price), 1)`.
2. Main query: JOIN `category_stats` to `categories` to get the category name.
3. Sort by `avg_price DESC`.

**Answer**:

```sql
WITH category_stats AS (
  SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
)
SELECT cs.category_id, c.name, cs.books, cs.avg_price
FROM category_stats cs
JOIN categories c ON c.id = cs.category_id
ORDER BY cs.avg_price DESC;
```
:::

:::example[📝 Example 2: Find the category with the highest average price]
**Question**: Write a SQL statement finding the ID of the category with the highest average price (hint: group first, then `ORDER BY ... LIMIT 1`).

**Steps**:

1. Group and average: `SELECT category_id, AVG(price) AS avg_price FROM books GROUP BY category_id`.
2. Sort by average price from high to low.
3. Take only the first row: `LIMIT 1`.

**Answer**:

```sql
SELECT category_id, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY avg_price DESC
LIMIT 1;
```

The category with the highest average price is category 2, "電腦科技" (495.0).
:::

:::try[🧪 Try it]
Use `WITH RECURSIVE` to generate the numbers 1 to 5, then try adding a column `n * n` (the square).
:::

:::key[🔑 Key terms]
**Derived table**: a subquery in `FROM`; it must have an alias. **CTE (Common Table Expression)**: a named temporary query defined by `WITH name AS (...)`. **Recursive CTE**: `WITH RECURSIVE`, which can refer to itself to produce sequences or hierarchies.
:::

:::quiz[🧠 Quiz 6-3]
**1. What is `t` in `FROM (SELECT ...) t`?**
- [x] The derived table's alias (required)
- [ ] A table name that must be `t`
- [ ] A column name

> Explanation: A subquery in FROM must have an alias, otherwise the database says `subquery in FROM must have an alias`.

**2. What is `WITH stats AS (...)` for?**
- [x] Naming a query so the main query can reference it
- [ ] Creating a permanent table
- [ ] Deleting a table

> Explanation: `WITH` defines a CTE that exists only for that query — easy to read and reuse.

**3. What is `WITH RECURSIVE` most commonly used for?**
- [x] Generating a number sequence or expanding a hierarchy
- [ ] Deleting a table
- [ ] Changing data types

> Explanation: A recursive CTE keeps referring to itself until a stopping condition holds; the classic example is generating 1 to N.
:::

## 6-4 Views: saving common queries in the database

If a query gets used a lot (like per-category statistics), rewriting it every time is a nuisance. A **view (`VIEW`)** "stores and names" a query so you can then query it like a table:

```sql
CREATE VIEW v_category_stats AS
SELECT c.id AS category_id,
       c.name AS category_name,
       COUNT(b.id) AS book_count,
       ROUND(AVG(b.price), 1) AS avg_price
FROM categories c
LEFT JOIN books b ON b.category_id = c.id
GROUP BY c.id;
```

Once created, it behaves like a table:

```sql
SELECT * FROM v_category_stats ORDER BY category_id;
```

```text
category_id | category_name | book_count | avg_price
1           | 文學小說      | 4          | 322.5
2           | 電腦科技      | 4          | 495.0
3           | 商業理財      | 2          | 415.0
4           | 生活風格      | 2          | 290.0
```

You can also add conditions:

```sql
SELECT * FROM v_category_stats WHERE book_count >= 3 ORDER BY category_id;
```

To see which views exist in the database:

```sql
SELECT name FROM sqlite_master WHERE type = 'view';
```

When you no longer want it, use `DROP VIEW`:

```sql
DROP VIEW v_category_stats;
```

### The benefits of views

- **Simpler queries**: a complicated JOIN and aggregation hides inside the VIEW; the application just writes a simple `SELECT`.
- **Consistency**: everyone uses the same VIEW, so statistics definitions don't drift.
- **Security**: you can expose only the VIEW instead of the underlying tables, hiding unnecessary columns (such as passwords).
- **No extra storage**: a VIEW stores only its "query definition"; the data still comes from the original tables (recomputed on every query).

### The limits of views

A view is **usually read-only**: in SQLite, only a "simple SELECT" without aggregation or computation can potentially be `INSERT`ed or `UPDATE`d (many conditions apply, and writing through a VIEW is not recommended in practice). To change data, change the underlying tables; if you really need to write through a VIEW, SQLite offers `INSTEAD OF` triggers — an advanced topic.

:::tip[💡 Tip]
When naming a view, add a `v_` prefix (like `v_category_stats`) so you can tell at a glance it's a VIEW rather than a real table. In SQLite, views and tables share one namespace, so the names must not clash.
:::

:::warning[⚠️ Common mistake]
After creating a VIEW, if the underlying table's columns are renamed or dropped, querying the VIEW will error (because the VIEW still holds the old column names). So check which VIEWs depend on a table before changing its structure.
:::

:::example[📝 Example 1: Create a "sales summary per book" view]
**Question**: Create a view `v_book_sales` showing each book's `book_id`, `title` and the quantity sold on completed orders (0 if none sold).

**Steps**:

1. Start from `books`, `LEFT JOIN order_items` and `orders` (with `status = 'completed'` in the join condition).
2. Group by book and compute the quantity with `COALESCE(SUM(oi.quantity), 0)`.
3. `CREATE VIEW v_book_sales AS ...`.

**Answer**:

```sql
CREATE VIEW v_book_sales AS
SELECT b.id AS book_id, b.title,
       COALESCE(SUM(CASE WHEN o.status = 'completed' THEN oi.quantity END), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
LEFT JOIN orders o ON o.id = oi.order_id
GROUP BY b.id;
```

Afterwards you can look at it with `SELECT * FROM v_book_sales ORDER BY sold DESC;`.
:::

:::example[📝 Example 2: Views versus CTEs]
**Question**: Explain when you should use a VIEW and when you should use a CTE.

**Steps**:

1. A VIEW lives in the database and is used every time it's queried — good for a fixed query used by many people in many places.
2. A CTE exists only for one query — good for a temporary step used once inside that query.
3. So long-lived shared reports use VIEWs; one-off analysis uses CTEs.

**Answer**: Use VIEWs for queries that are reused long-term, shared, or used for security; use CTEs for temporary tidying within a single query.
:::

:::try[🧪 Try it]
Create a VIEW `v_expensive_books` containing only the titles, authors and prices of books priced above 400, then query it; finally remove it with `DROP VIEW v_expensive_books;`.
:::

:::key[🔑 Key terms]
**View (VIEW)**: a stored query that can be queried like a table. **`CREATE VIEW` / `DROP VIEW`**: create and drop a view. **Read-only**: a view generally can't be inserted into or updated directly. **`sqlite_master`**: `type = 'view'` finds all views.
:::

:::quiz[🧠 Quiz 6-4]
**1. What is the correct syntax to create a view?**
- [x] `CREATE VIEW v_stats AS SELECT ...;`
- [ ] `CREATE TABLE VIEW v_stats (...);`
- [ ] `SAVE VIEW v_stats AS ...;`

> Explanation: `CREATE VIEW name AS query;`.

**2. Which statement about a VIEW is correct?**
- [x] A VIEW stores only the query definition; the data still comes from the original tables
- [ ] A VIEW makes another copy of the data, using up space
- [ ] Once a VIEW exists, the original tables can no longer be used

> Explanation: A VIEW is a "stored query" executed afresh on each query; no data copy is kept.

**3. To see which views exist in a SQLite database, what should you query?**
- [x] `SELECT name FROM sqlite_master WHERE type = 'view';`
- [ ] `SHOW VIEWS;`
- [ ] `SELECT * FROM views;`

> Explanation: SQLite's `sqlite_master` records every table, index, view and trigger.
:::

:::challenge[🔥 Challenge]
The bookstore wants a "member spending ranking": use CTEs to compute each member's total on `completed` orders, list the top 3 names and amounts, and include the member's number of orders (hint: you'll need two CTEs, one for the amount and one for the order count, then LEFT JOIN with `customers`).
:::

:::exam[🏆 Chapter 6 test]
**1. In `WHERE price > (SELECT AVG(price) FROM books)`, what is the query in parentheses called?**
- [x] A subquery
- [ ] A view (VIEW)
- [ ] A trigger

> Explanation: A query embedded inside another query is called a subquery.

**2. Which kind of subquery can go inside `price > (...)`?**
- [x] A scalar subquery returning one value
- [ ] A query returning many rows
- [ ] A query returning a whole table

> Explanation: The right-hand side of a comparison operator needs a single value.

**3. To find members with "at least one completed order", which form is most suitable?**
- [x] `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed')`
- [ ] `WHERE COUNT(orders) > 0`
- [ ] `WHERE orders.status = 'completed'` (with no JOIN)

> Explanation: `EXISTS` with a correlated subquery directly tests whether a matching order row exists.

**4. To find "members who have never had an order", which form is safest?**
- [x] `NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`
- [ ] `NOT IN` (the subquery may contain NULL)
- [ ] `orders = NULL`

> Explanation: `NOT EXISTS` is unaffected by NULL and is safer than `NOT IN`.

**5. What is `FROM (SELECT ... GROUP BY ...) t` called?**
- [x] A derived table
- [ ] A scalar subquery
- [ ] A view

> Explanation: A subquery in FROM is a derived table, and the alias `t` is required.

**6. What is the keyword that starts a CTE?**
- [x] `WITH`
- [ ] `VIEW`
- [ ] `TEMP`

> Explanation: `WITH name AS (...)` defines a CTE.

**7. To generate the number sequence 1 to 100, which tool is the most suitable?**
- [x] A `WITH RECURSIVE` CTE
- [ ] An ordinary `SELECT *`
- [ ] `CREATE VIEW`

> Explanation: A recursive CTE refers to itself, which suits continuous sequences and expanding trees.

**8. Which of the following is NOT a main benefit of a VIEW?**
- [x] Automatically copying the data to speed up writes
- [ ] Simplifying complex queries
- [ ] Offering a read-only angle that protects sensitive columns

> Explanation: A VIEW doesn't copy data or speed up writes.

**9. Which statement about `DROP VIEW v_category_stats;` is correct?**
- [x] It only removes the view definition; the original tables and data are unaffected
- [ ] It also drops `categories` and `books`
- [ ] It empties the data in `categories`

> Explanation: A VIEW is only a query definition; dropping it doesn't affect the underlying tables.

**10. Which of these returns "the quantity sold of each book" and lets other people query it later directly?**
- [x] `CREATE VIEW v_book_sales AS SELECT ...;`
- [ ] `SELECT ...` (a one-off query)
- [ ] `DELETE FROM books;`

> Explanation: When you need to reuse a query, use `CREATE VIEW` to save it.
:::
