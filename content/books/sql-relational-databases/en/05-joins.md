---
title: 'Joining Tables with JOIN'
order: 5
level: 2
minutes: 22
summary: 'Learn to link several tables using table aliases and JOIN: how INNER JOIN pairs rows, joining three tables, using LEFT JOIN to find rows with "no data", and the basics of self joins, CROSS JOIN and UNION.'
---

:::note[📌 Chapter overview]
A real database never has just one table. This chapter learns SQL's most important technique: **JOIN** — linking tables through primary and foreign keys, following an order number all the way to which book was bought and which customer bought it.
:::

## 5-1 Why split tables: the idea behind JOIN

Chapter 1 mentioned it: to avoid duplication we split data into different tables and refer to each other by number. For example, `order_items` stores only `book_id`:

| id | order_id | book_id | quantity | unit_price |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 420 |
| 2 | 1 | 4 | 2 | 360 |

From that table alone you only know "books number 1 and number 4 were bought". To learn the titles, you have to **link the two tables together**. That's what `JOIN` does: **in one query, pair rows of two tables on some condition, and merge every successful pair into one output row.**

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

### Breaking down this SQL

1. `FROM order_items oi`: start from the `order_items` table and give it an **alias** `oi`.
2. `JOIN books b`: join the `books` table, aliased `b`.
3. `ON oi.book_id = b.id`: the join condition — `order_items.book_id` must equal `books.id`.
4. `SELECT oi.id, oi.book_id, b.title`: since both tables have an `id` column, you must say which table's column you mean with "alias.column".

**Why use aliases?** When two tables have columns with the same name (such as `id`), the database needs you to be specific. Once you have aliases `oi` and `b`, writing `oi.id` and `b.id` is clear and much shorter to type.

:::tip[💡 Tip]
It's customary to use short English abbreviations for aliases (`orders` → `o`, `books` → `b`, `customers` → `c`, `order_items` → `oi`). With three or four tables joined, a consistent rule cuts the chance of naming the wrong column a lot.
:::

:::warning[⚠️ Common mistake]
**Forgetting the `ON` condition**: `SELECT * FROM order_items, books;` without a condition pairs every row with every row (a Cartesian product) — 26 rows of `order_items` times 12 rows of `books` gives 312 rows. Meaningless and slow. Always write `ON` when joining several tables.
:::

:::example[📝 Example 1: Read a JOIN query]
**Question**: Explain what this SQL does:
`SELECT oi.id, b.title FROM order_items oi JOIN books b ON oi.book_id = b.id WHERE oi.order_id = 1;`

**Steps**:

1. `FROM order_items oi JOIN books b ON oi.book_id = b.id`: pair order line items with the books table on "line's book_id = book's id".
2. `WHERE oi.order_id = 1`: look only at the line items of order 1.
3. `SELECT oi.id, b.title`: show the line item ID and the book title.

**Answer**: Find every book bought in order 1, showing the line item ID and the title.
:::

:::example[📝 Example 2: Choose the JOIN condition]
**Question**: To link `orders` with `customers`, which condition should you use?

**Steps**:

1. `orders.customer_id` is a foreign key pointing to `customers.id`.
2. So the join condition is `orders.customer_id = customers.id`.
3. Written as `JOIN customers c ON c.id = o.customer_id`.

**Answer**: `JOIN customers c ON c.id = o.customer_id`.
:::

:::try[🧪 Try it]
Write a SQL statement joining `books` and `categories`, showing the title and the category name (hint: `b.category_id = c.id`), taking only the first 5 rows.
:::

:::key[🔑 Key terms]
**JOIN**: link several tables. **Table alias**: the `b` in `FROM books b`. **`ON`**: specifies the join condition. **Cartesian product**: what you get without a join condition — the row counts of the two tables multiplied.
:::

:::quiz[🧠 Quiz 5-1]
**1. In `SELECT ... FROM order_items oi JOIN books b ON oi.book_id = b.id`, what does the condition after `ON` do?**
- [x] Specifies how the two tables are paired
- [ ] Filters books priced above 400
- [ ] Sorts the two tables

> Explanation: `ON` is the join condition; it decides which row pairs with which.

**2. Why write `oi.id` instead of just `id`?**
- [x] Both tables have an `id` column, so you need to say which table's you mean
- [ ] `id` is a reserved word
- [ ] It does nothing; it just looks nicer

> Explanation: Same-named columns are ambiguous in a JOIN, so table aliases are required.

**3. What happens if a `JOIN` has no `ON` condition?**
- [x] Every row of each table is paired with every row of the other (a Cartesian product)
- [ ] The query always errors out
- [ ] It joins automatically on `id`

> Explanation: Without a join condition you get a cross join and the row count explodes.
:::

## 5-2 INNER JOIN and joining three tables

A plain `JOIN` is an `INNER JOIN`: **only rows that pair up on both sides appear in the result**. If an order's `customer_id` doesn't match any customer in `customers`, that order is not listed.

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

### Joining three tables

Each extra table adds another `JOIN ... ON ...`. To see which books order 1 bought and how many of each, you need `orders`, `order_items` and `books`:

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

### JOIN with aggregates and filters

After a JOIN you can still use `WHERE`, `GROUP BY` and `ORDER BY`. For example, "**the top five best-selling books among completed orders**":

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

### Calculating revenue

Join `order_items` to `orders`, keep only `completed` orders, and you can work out revenue:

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

:::tip[💡 Tip]
However many tables a JOIN has, spell out the path in one condition line after another: "A joins B on …, B joins C on …". Random join order can produce many-to-many pairings and double-count results. Before writing a multi-table JOIN, sketch the path `order_items → orders → customers` on paper first.
:::

:::warning[⚠️ Common mistake]
Don't put the condition in the wrong place: `WHERE o.status = 'completed'` filters rows after the join, and means something different from putting the condition after `ON` — that difference only shows up with `LEFT JOIN`, explained in the next section. Also be careful with `COUNT(*)` after a JOIN: one order paired with several line items is counted several times, so use `COUNT(DISTINCT o.id)` to count orders.
:::

:::example[📝 Example 1: All orders of one customer]
**Question**: Write a SQL statement finding all of "王小明"'s order IDs and order dates, sorted by date.

**Steps**:

1. Join `orders o` with `customers c` on `o.customer_id = c.id`.
2. Filter with `WHERE c.name = '王小明'`.
3. Show `o.id`, `o.ordered_at`, sorted with `ORDER BY o.id`.

**Answer**:

```sql
SELECT o.id, o.ordered_at
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE c.name = '王小明'
ORDER BY o.id;
```

Result: order 1 (2023-01-10), order 3 (2023-03-12), order 10 (2024-01-03).
:::

:::example[📝 Example 2: List the computer & tech books with the category name]
**Question**: List every title in the category named "電腦科技", sorted by the book's ID.

**Steps**:

1. Join `books b` with `categories c`: `ON b.category_id = c.id`.
2. Filter: `WHERE c.name = '電腦科技'`.
3. Show `b.title`.

**Answer**:

```sql
SELECT b.title
FROM books b
JOIN categories c ON b.category_id = c.id
WHERE c.name = '電腦科技'
ORDER BY b.id;
```

The result is four books: 《程式設計的第一步》, 《SQL 實戰手冊》, 《資料庫原理入門》 and 《Python 資料分析入門》.
:::

:::try[🧪 Try it]
Write a SQL statement joining `orders` and `order_items` to compute the total amount of line items for each `completed` order (hint: `GROUP BY o.id`, `SUM(oi.quantity * oi.unit_price)`).
:::

:::key[🔑 Key terms]
**INNER JOIN**: keeps only rows that pair on both sides. **Multi-table join**: `FROM a JOIN b ON ... JOIN c ON ...`. **`COUNT(DISTINCT column)`**: the trick for not counting rows twice after a join.
:::

:::quiz[🧠 Quiz 5-2]
**1. What kind of join is a plain `JOIN`?**
- [x] INNER JOIN (keeps only rows paired on both sides)
- [ ] LEFT JOIN
- [ ] CROSS JOIN

> Explanation: Writing `JOIN` is the same as writing `INNER JOIN`.

**2. How many `ON` conditions do you need to join `orders`, `order_items` and `books`?**
- [x] 2
- [ ] 1
- [ ] 3

> Explanation: Each additional table adds one `ON`; joining from the first table once counts as one, so three tables need two joins.

**3. What problem can `COUNT(*)` after a JOIN cause when counting orders?**
- [x] An order paired with several line items gets counted more than once
- [ ] There is no problem at all
- [ ] `COUNT(*)` cannot be used in a JOIN

> Explanation: The result's row count is the number of paired rows, so `COUNT(DISTINCT o.id)` is the true order count.
:::

## 5-3 LEFT JOIN: finding the data that isn't there

`INNER JOIN` keeps only rows that paired successfully. But what if you want "**how many orders each customer has**", including customers with no orders at all? That's where `LEFT JOIN` comes in:

**Every row of the left table (`customers`) is kept**, and where the right table (`orders`) has no match, `NULL` is filled in.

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

Notice 曾建國: he has no orders at all, so with `INNER JOIN` he wouldn't appear; `LEFT JOIN` keeps him and makes `COUNT(o.id)` give 0 (`COUNT` skips NULLs).

### Finding "customers with no orders"

Using that NULL the other way round lets you find rows with no match:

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

`LEFT JOIN` fills `o.id = NULL` for the row with no matching order, and `WHERE o.id IS NULL` picks it out. This is the standard idiom for finding "**a relationship that never happened**" (for example, which products were never bought, which members never placed an order).

### City statistics with LEFT JOIN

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

:::tip[💡 Tip]
When using `LEFT JOIN`, remember two sayings: **"a condition in `WHERE` is not the same as a condition in `ON`"**. Put in `WHERE`, it filters out the rows filled with `NULL` (the ones that didn't match), and the query quietly turns into an `INNER JOIN`. If you want to "keep everything from the left table", put the filter on the right table after `ON`.
:::

:::warning[⚠️ Common mistake]
`WHERE o.status = 'completed'` in a `LEFT JOIN`'s `WHERE` filters out the customers with no orders, because their `o.status` is `NULL`. If you want customers with no orders to count as 0, write `WHERE o.status = 'completed' OR o.status IS NULL`, or — more correctly — move it after `ON`: `LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'`.
:::

:::example[📝 Example 1: Find customers with no orders]
**Question**: Write a SQL statement listing the names of customers who have never placed an order.

**Steps**:

1. `customers c LEFT JOIN orders o ON o.customer_id = c.id`.
2. For the row with no match, `o.id` is `NULL`.
3. Add `WHERE o.id IS NULL`.

**Answer**:

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

Result: 曾建國.
:::

:::example[📝 Example 2: Order count per customer]
**Question**: List every customer's name and order count (0 included), most orders first.

**Steps**:

1. Use `LEFT JOIN` so customers with 0 orders are kept.
2. Group by `c.id`, with `COUNT(o.id)` counting orders.
3. Sort with `ORDER BY order_count DESC`.

**Answer**:

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```
:::

:::try[🧪 Try it]
Write a SQL statement finding books that "never appear in any order line item" (hint: start from `books`, `LEFT JOIN order_items`, then `WHERE oi.id IS NULL`).
:::

:::key[🔑 Key terms]
**LEFT JOIN**: keeps every row of the left table and fills `NULL` where the right table has no match. **Finding "missing" data**: `LEFT JOIN ... WHERE right_table.id IS NULL`. **`ON` versus `WHERE`**: where you put the condition decides whether unmatched left rows are kept.
:::

:::quiz[🧠 Quiz 5-3]
**1. To list every customer (including those with no orders), which JOIN should you use?**
- [x] `customers LEFT JOIN orders`
- [ ] `customers INNER JOIN orders`
- [ ] `orders INNER JOIN customers`

> Explanation: You need to keep all rows of the left table even without a matching order, so use `LEFT JOIN`.

**2. What is the most common way to find "customers with no orders"?**
- [x] `LEFT JOIN ... WHERE o.id IS NULL`
- [ ] `INNER JOIN ... WHERE o.id = 0`
- [ ] `JOIN ... ON o.customer_id = NULL`

> Explanation: After a `LEFT JOIN`, the right table's columns are NULL where there was no match, so filter with `IS NULL`.

**3. After `customers LEFT JOIN orders ... WHERE o.status = 'completed'`, what happens to customers with no orders?**
- [x] They don't appear, because their `o.status` is NULL and doesn't satisfy the condition
- [ ] They always appear in the result
- [ ] They appear, but their `o.status` becomes 0

> Explanation: The `WHERE` condition is not true for NULL, so they get filtered out; to keep them, put the condition in `ON`.
:::

## 5-4 Other joins: self join, CROSS JOIN and UNION

### Self join: treating one table as two

Sometimes a table has to be compared with itself. For example, to find "an author who wrote two or more books", we use the `books` table twice with the aliases `a` and `b`:

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id;
```

```text
book1            | book2
程式設計的第一步 | Python 資料分析入門
```

- `a.author = b.author`: the same author.
- `a.id < b.id`: avoids pairing a row with itself and avoids the same pair appearing twice (only one of A→B and B→A is kept).
- That way "陳育德's two books" appears as a single row.

Self joins are common when "employees and their managers are in the same table" or when "finding people with the same score".

### CROSS JOIN: every combination of two tables

`CROSS JOIN` has no `ON` condition; it pairs every row of one table with every row of the other:

```sql
SELECT COUNT(*) AS combinations FROM categories CROSS JOIN categories;
```

```text
combinations
16
```

4 categories × 4 categories = 16 combinations. It's handy for "generating every pairing": for example, list one row per `<branch × category>` combination, then `LEFT JOIN` the actual sales figures onto it (anything unsold comes out NULL). Accidentally writing `FROM A, B` with no condition also produces a CROSS JOIN.

### UNION: stacking two query results together

`UNION` joins results "top to bottom", unlike `JOIN` which extends "left to right". For example, listing old books and new books together:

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

`UNION ALL` keeps duplicates; `UNION` (without ALL) automatically **removes rows that are exactly identical**. To combine two queries they must have **the same number of columns and compatible types**. `ORDER BY` can only be written after the last query.

### USING: shorthand when the column names match

When the columns joined on have the same name in both tables, `USING (column)` can replace `ON a.column = b.column`. For example, the author self join could be written `JOIN books b USING (author)`. But in SQLite, if both tables also have an `id` column, columns other than `SELECT a.title` can become ambiguous, which is why this book mostly uses `ON`.

:::tip[💡 Tip]
`UNION` removes duplicates automatically, so it's a little slower than `UNION ALL`. If the two sides can't overlap anyway (for example two disjoint year ranges), `UNION ALL` performs better.
:::

:::warning[⚠️ Common mistake]
The two queries in a `UNION` must match in **column count and order**: `SELECT title FROM ... UNION SELECT id, name FROM ...` errors out because the column counts differ. And while `UNION SELECT author FROM ...` has the same count, it mixes "titles" with "authors" — the columns must also match in **meaning**.
:::

:::example[📝 Example 1: Which books the same author wrote]
**Question**: Use a self join to find the pair of titles for 陳育德's two books.

**Steps**:

1. Treat `books` as two tables, `a` and `b`.
2. Join condition: `a.author = b.author AND a.id < b.id`.
3. Add the filter `WHERE a.author = '陳育德'`.

**Answer**:

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id
WHERE a.author = '陳育德';
```

The result is 《程式設計的第一步》 and 《Python 資料分析入門》.
:::

:::example[📝 Example 2: UNION ALL versus UNION]
**Question**: Two queries both return 《深夜書店》. What difference in row count do you get with `UNION` versus `UNION ALL`?

**Steps**:

1. Suppose the first query returns 2 rows and the second also returns 2, with 1 row the same on both sides.
2. `UNION ALL`: just stack them → 4 rows.
3. `UNION`: stack them and remove exact duplicates → 3 rows.

**Answer**: `UNION` removes duplicates so there are fewer rows; `UNION ALL` keeps everything, so the count is the sum of the two.
:::

:::try[🧪 Try it]
Write a `UNION ALL` listing "completed order IDs" and "cancelled order IDs", with an extra column marking which status each is (hint: `SELECT id, 'completed' AS kind FROM orders WHERE status = 'completed' UNION ALL ...`).
:::

:::key[🔑 Key terms]
**Self join**: joining a table to itself using aliases. **`CROSS JOIN`**: pairs every row of one table with every row of the other (Cartesian product). **`UNION`**: stacks query results and removes duplicates. **`UNION ALL`**: stacks them and keeps duplicates. **`USING`**: shorthand for joining on same-named columns.
:::

:::quiz[🧠 Quiz 5-4]
**1. In a self join, why add `a.id < b.id` to the `ON` clause?**
- [x] To avoid pairing a row with itself and avoid the same pair appearing twice
- [ ] It makes the query faster
- [ ] SQL syntax requires it

> Explanation: `a.id < b.id` keeps only "smaller pairs with larger" once, so each pair appears as one row.

**2. What is the difference between `UNION` and `UNION ALL`?**
- [x] `UNION` removes duplicate rows; `UNION ALL` keeps them all
- [ ] They are exactly the same
- [ ] `UNION ALL` sorts, `UNION` doesn't

> Explanation: `UNION` merges and deduplicates; `UNION ALL` just stacks the results.

**3. Which kind of join has no `ON` condition and pairs every row of one table with every row of the other?**
- [x] CROSS JOIN
- [ ] INNER JOIN
- [ ] LEFT JOIN

> Explanation: CROSS JOIN is a Cartesian product; it should be used deliberately, otherwise it produces a huge result.
:::

:::challenge[🔥 Challenge]
Write a "member shopping report": list every member's name, the number of completed orders, and the total amount of their completed orders (show 0 when there are none). Hint: you'll probably need `LEFT JOIN orders`, then `LEFT JOIN order_items`, and to handle the "order status" condition carefully (think about whether it belongs in `ON` or `WHERE`).
:::

:::exam[🏆 Chapter 5 test]
**1. In `JOIN ... ON a.id = b.a_id`, what does `ON` do?**
- [x] Specifies the join condition
- [ ] Sorts the rows
- [ ] Limits which columns are shown

> Explanation: `ON` decides how rows of the two tables are paired.

**2. Which kind of join is a plain `JOIN`?**
- [x] INNER JOIN
- [ ] LEFT JOIN
- [ ] FULL JOIN

> Explanation: Writing `JOIN` equals `INNER JOIN`, returning only rows paired on both sides.

**3. To list "all members, even those with no orders", what should you do?**
- [x] `customers c LEFT JOIN orders o ON o.customer_id = c.id`
- [ ] `orders LEFT JOIN customers`
- [ ] `customers INNER JOIN orders`

> Explanation: The left table is `customers`; only `LEFT JOIN` keeps members with no orders.

**4. After a `LEFT JOIN`, what does `WHERE o.id IS NULL` find?**
- [x] Rows with no matching data on the right (for example customers with no orders)
- [ ] All orders
- [ ] All customers

> Explanation: For unmatched rows the right side's columns are NULL, so `IS NULL` finds the ones with "no data".

**5. When joining the three tables `orders`, `order_items` and `books`, at least how many `ON` clauses are needed?**
- [x] 2
- [ ] 1
- [ ] 3

> Explanation: Three tables need two "bridges": orders ↔ order_items and order_items ↔ books.

**6. What is the main purpose of adding `a.id < b.id` in a self join?**
- [x] To avoid self-pairing and duplicate combinations
- [ ] To sort the result by id
- [ ] To make the query return twice the data

> Explanation: `a.id < b.id` keeps only one direction of each pairing.

**7. To stack two query results without repeating duplicate rows, which should you use?**
- [x] `UNION`
- [ ] `UNION ALL`
- [ ] `JOIN`

> Explanation: `UNION` removes duplicates; `UNION ALL` doesn't.

**8. How is the row count of a `CROSS JOIN` result calculated?**
- [x] The row counts of the two tables multiplied
- [ ] The row counts added
- [ ] The row count of the larger table

> Explanation: Every row of one table pairs with every row of the other, so it's a product (a Cartesian product).

**9. With `LEFT JOIN`, what can happen if a "right table condition" goes in `WHERE` instead of `ON`?**
- [x] Unmatched rows (right side NULL) get filtered out, so it acts like an INNER JOIN
- [ ] The query always errors out
- [ ] It turns into a CROSS JOIN automatically

> Explanation: NULL fails the `WHERE` condition and is removed, so the left-table rows you wanted to keep disappear.

**10. Which query correctly computes "the total amount of completed orders"?**
- [x] `SELECT SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed';`
- [ ] `SELECT SUM(quantity) FROM order_items WHERE status = 'completed';`
- [ ] `SELECT SUM(oi.unit_price) FROM orders o WHERE o.status = 'completed';`

> Explanation: You need to JOIN `orders` to filter the status and multiply by quantity to get the amount; `order_items` itself has no `status` column.
:::
