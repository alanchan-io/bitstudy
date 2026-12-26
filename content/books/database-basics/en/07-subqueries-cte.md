---
title: 'Subqueries, CTEs, and view tables'
order: 7
level: 2
minutes: 22
summary: 'Use IN, EXISTS and pure quantum queries to express complex conditions, use WITH to make multi-step queries clear and readable, and use VIEW to encapsulate common logic.'
---

:::note[📌 Chapter Focus]
Some questions require you to calculate an answer first and then use it to check another batch of information. Subquery, CTE and view table are three tools to write "calculate first" cleanly.
:::

## 7-1 IN, EXISTS and pure quantum queries

**Subquery** is `SELECT` wrapped in another SQL. There are three types according to the return form:

| Type | Postback | Common combinations |
| --- | --- | --- |
| Pure quantum query | Single column and single column | `=`, `>`, `<` |
| Multi-row subquery | Multi-column single column | `IN`, `NOT IN`, `ANY`, `ALL` |
| Existence subquery | Whether there are columns | `EXISTS`, `NOT EXISTS` |

```sql
-- 找出定價高於平均定價的書（純量子查詢）
SELECT title, price FROM books
WHERE price > (SELECT AVG(price) FROM books);

-- 找出曾經下過訂單的會員（EXISTS）
SELECT name FROM members AS m
WHERE EXISTS (SELECT 1 FROM orders AS o WHERE o.member_id = m.id);
```

:::warning[⚠️ Common Mistake]
When `NOT IN` encounters a subquery return value containing `NULL`, the result will be an empty set (because `x NOT IN (1, NULL)` is not true). For this kind of "finding that does not exist" requirement, priority is given to using `NOT EXISTS`, which has a safer and more reliable semantics.
:::

:::example[📝 Example 1：Find books that are above average]
**Question:** Write a query: List the titles and prices of books priced higher than the store's average price.

**Steps:**

1. First use `(SELECT AVG(price) FROM books)` to calculate the average.
2. Outer layer `WHERE price > (...)` compared column-by-column.
3. Pure quantum queries must return only one value, otherwise an error will be reported during execution.

**Answer:** 

```sql
SELECT title, price FROM books
WHERE price > (SELECT AVG(price) FROM books);
```
:::

:::example[📝 Example 2：The pitfalls of EXISTS and NOT IN]
**Question:** Some of `orders.member_id` are listed as NULL. Why is it not recommended to use `NOT IN (SELECT member_id FROM orders)` when "looking for members who have never placed an order"?

**Steps:**

1. When the subquery result contains NULL, the result of `m.id NOT IN (..., NULL)` is unknown and will not be selected.
2. May cause the entire query to return zero columns.
3. `NOT EXISTS` only checks "whether there is a matching column" and is not affected by NULL.

**Answer:** Use `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.member_id = m.id)` instead.
:::

:::try[🧪 Try It]
Use a subquery to find the names and total amounts of members whose "total order amount is higher than the average order amount of all members".
:::

:::key[🔑 Key Terms]
**Subquery **: A query embedded in another `SELECT`.** Pure quantum query **: A subquery that only returns a single value and can be used for comparison operators.** EXISTS **: Check whether the subquery returns at least one column, suitable for existence judgment.
:::

:::quiz[🧠 Quick Quiz 7-1]
**1. Subquery postback in `WHERE price > (SELECT AVG(price) FROM books)`?**
- [ ] Multiple columns and multiple columns
- [x] single column single column
- [ ] zero column
- [ ] whole table

> Explanation: `AVG` returns a summary value without GROUP BY, which is a pure quantum query.

**2. When a subquery returns multiple columns, which operator does not apply?**
- [ ] IN
- [ ] EXISTS
- [x] `=` (direct equal sign comparison)
- [ ] ANY

> Explanation: The equal sign can only be compared with a single value. For multiple columns, `IN` or `ANY` must be used instead.

**3. When the subquery may contain NULL, should "find not exist" be used first?**
- [ ] NOT IN
- [x] NOT EXISTS
- [ ] COUNT(*)
- [ ] DISTINCT

> Explanation: `NOT EXISTS` is not disturbed by NULL in the subquery and is semantically more robust.
:::

## 7-2 WITH syntax: a more readable CTE

**CTE (Common Table Expression, Common Table Expression)** Use `WITH 名稱 AS (SELECT ...)` to first define a temporary result, and then use it like a table in subsequent queries:

```sql
WITH monthly AS (
  SELECT substr(created_at, 1, 7) AS month,
         SUM(total) AS revenue
  FROM orders
  GROUP BY substr(created_at, 1, 7)
)
SELECT month, revenue
FROM monthly
WHERE revenue >= 1000
ORDER BY month;
```

The CTE only exists for the duration of this statement and does not create a permanent table. It requires SQLite 3.8.3+, PostgreSQL 8.4+, MySQL 8+. Compared with nested subqueries, CTE **reads from top to bottom **, making it easier to repeatedly reference the same intermediate result in the same statement.

:::example[📝 Example 1：Rewrite the nested subquery as CTE]
**Question:** Rewrite "First calculate the total order amount of each member, and then find the top 3 total orders" as CTE.

**Steps:**

1. The first CTE `spending` is grouped by `member_id` to find `SUM(total)`.
2. The outer layer `SELECT` gets the data from `spending`, and joins `members` to get the name.
3. Plus `ORDER BY total_spent DESC LIMIT 3`.

**Answer:** 

```sql
WITH spending AS (
  SELECT member_id, SUM(total) AS s FROM orders GROUP BY member_id
)
SELECT m.name, s.s FROM spending AS s
JOIN members AS m ON m.id = s.member_id
ORDER BY s.s DESC LIMIT 3;
```
:::

:::example[📝 Example 2：Concatenate multiple CTEs]
**Question:** We need to first use one CTE to filter out orders for 2026, and then use another CTE to calculate the total number of members. How to organize it?

**Steps:**

1. `WITH recent AS (...), totals AS (SELECT ... FROM recent ...)`, multiple CTEs separated by commas.

**Answer:** `WITH recent AS (...), totals AS (...) SELECT * FROM totals;`, the second CTE can directly refer to the first one, and the reading order is clear.
:::

:::try[🧪 Try It]
Rewrite the previous section "Books priced above average" into CTE: first use CTE to calculate `AVG(price)`, and then compare it with `books`.
:::

:::key[🔑 Key Terms]
**CTE **: The temporary naming result defined by `WITH` is only valid within a single statement.** Readability **: CTE allows multi-step calculations to be carried out from top to bottom, without having to read nested subqueries from the inside out.
:::

:::quiz[🧠 Quick Quiz 7-2]
**1. What is the life cycle of CTE?**
- [ ] Permanently exists in the database
- [x] Only during the execution of this SQL statement
- [ ] until the database is restarted
- [ ] Until manual DROP

> Explanation: The temporary results created by `WITH` are only valid for this query and will not be written to the disk to become a table.

**2. When defining multiple CTEs, what separation is used?**
- [ ] semicolon
- [x] comma
- [ ] AND
- [ ] UNION

> Explanation: The syntax is `WITH a AS (...), b AS (...) SELECT ...`.

**3. What are the main advantages of CTE over nested subqueries?**
- [ ] Must execute faster
- [x] Read from top to bottom to facilitate repeated citations
- [ ] SELECT can be omitted
- [ ] FROM is not required

> Explanation: The primary value of CTE is organization and readability; performance still depends on the execution plan.
:::

## 7-3 VIEW: Save commonly used queries as virtual tables

If a certain query is used every day, you can use `CREATE VIEW` to save it as a **view table (view)**:

```sql
CREATE VIEW v_book_stock AS
SELECT category, COUNT(*) AS titles, SUM(stock) AS copies
FROM books
GROUP BY category;
```

Then just `SELECT * FROM v_book_stock;` to get the result, just like looking up a real table. View **does not store a copy of the data **, and dynamically executes the underlying `SELECT` every time it is queried. Therefore, after the underlying data is updated, View will always see the latest results.

| COMPARISON | VIEW | ACTUAL FACTS TABLE |
| --- | --- | --- |
| Whether to store data | No, only save definitions | Yes |
| After the bottom layer is updated | Reflected immediately | Need to update by yourself |
| Can be used to simplify permissions | Only some fields can be exposed | Requires field-level permissions |
| Suitable for scenarios | Fixed reports, simplified interface | Long-term data storage |

:::example[📝 Example 1：Create and query the view table]
**Question:** Create a `v_member_orders` view table, display each member's name and order number (including 0), and query it.

**Steps:**

1. ZZI47​​ZZ
2. Reserve all members as `LEFT JOIN`, `GROUP BY m.id, m.name`.
3. After `SELECT * FROM v_member_orders ORDER BY orders DESC;`

**Answer:** View reflects the latest status of `members` and `orders` at any time, without manual synchronization.
:::

:::example[📝 Example 2：Differences between View and table updates]
**Question:** After adding 1 to `stock`, does `v_book_stock` need to be rebuilt?

**Steps:**

1. View only stores SQL definitions, no data copies.
2. The database re-executes its internal query each time `SELECT` Views.
3. So you immediately see the total number of volumes plus 1.

**Answer:** No rebuilding is required, the View automatically renders the latest results.
:::

:::try[🧪 Try It]
Create a `v_cheap_books` view table, exposing only the `title` and `price` columns and limiting the price to less than 150, and explain how it combines simplified query and permissions.
:::

:::key[🔑 Key Terms]
**View table (VIEW)**: A virtual table defined with `SELECT`, which only stores definitions but not data.** CREATE VIEW **: A command to create a view table.** DROP VIEW **: Remove the view table definition (does not affect the underlying data).
:::

:::quiz[🧠 Quick Quiz 7-3]
**1. Will VIEW store an additional copy of the data?**
- [ ] Yes, and manual synchronization is required
- [x] No, only the query definition is saved
- [ ] Save only primary key
- [ ] save index only

> Explanation: VIEW is a virtual table, and its defined `SELECT` is executed only when querying.

**2. Which command is used to create a view table?**
- [ ] CREATE TABLE
- [x] CREATE VIEW
- [ ] MAKE VIEW
- [ ] INSERT VIEW

> Explanation: The syntax is `CREATE VIEW 名稱 AS SELECT ...`.

**3. What practical use is View commonly used for?**
- [ ] Permanent backup of data
- [x] Encapsulate frequently used queries and limit visible fields
- [ ] replace primary key
- [ ] Speed up all writes

> Explanation: View can simplify complex reports or expose only some fields and columns.
:::

:::challenge[🔥 Challenge]
Create two CTEs and one VIEW for the bookstore: ① CTE calculates the total order amount of each member; ② CTE finds members whose total amount is higher than the average; ③ View encapsulates "number of books in each category and total inventory", and writes a query statement for the View.
:::

:::exam[🏆 Chapter Exam：Chapter 7]
**1. A subquery can appear in which of the following locations?**
- [ ] SELECT field list
- [ ] WHERE condition
- [ ] FROM is used as the source
- [x] All of the above are possible

> Explanation: Subqueries can appear in SELECT, WHERE, FROM (derived tables), etc.

**2. `IN (SELECT ...)` What is the requirement for subquery?**
- [ ] Reply to flyer one value
- [x] Return a list of values in a single column with multiple columns
- [ ] Return the entire table
- [ ] Cannot contain WHERE

> Explanation: `IN` is used to compare a set of values, and the subquery should return multiple columns.

**3. What is `EXISTS (SELECT 1 FROM ...)` concerned about?**
- [ ] The number returned by the subquery
- [x] Whether the subquery has at least one column
- [ ] Total number of fields
- [ ] average

> Explanation: `EXISTS` only determines whether there is a matching column and does not care about the actual column value returned.

**4. Which keyword is used to define CTE?**
- [x] WITH
- [ ] VIEW
- [ ] USING
- [ ] TEMP

> Explanation: The syntax is `WITH name AS (SELECT ...)`.

**5. Can a CTE be referenced multiple times in the same statement?**
- [ ] No
- [x] OK
- [ ] Can only be quoted once
- [ ] Only primary keys can be referenced

> Explanation: CTE can be referenced multiple times within this statement, which facilitates reuse of intermediate results.

**6. After `CREATE VIEW`, what is the result of View when the underlying data changes?**
- [ ] Requires manual REFRESH
- [x] Reflect the latest information immediately
- [ ] Never change
- [ ] becomes NULL

> Explanation: View does not store data, and the definition is re-executed for each query.

**7. Will `DROP VIEW v` delete the data in the underlying data table?**
- [ ] Will delete all
- [x] No, only remove the View definition
- [ ] Delete only primary key
- [ ] Delete only one column

> Explanation: `DROP VIEW` only removes the view table definition and does not affect the underlying table.

**8. Want to avoid `NOT IN` getting an empty result due to NULL, should you use it instead?**
- [x] NOT EXISTS
- [ ] NOT LIKE
- [ ] NOT BETWEEN
- [ ] NOT ORDER

> Explanation: `NOT EXISTS` is judged based on whether the column exists and is not affected by NULL values.

**9. What happens if a pure quantum query accidentally returns two columns?**
- [ ] Automatically take the first column
- [x] Error when executing
- [ ] Return NULL
- [ ] Automatically add DISTINCT

> Explanation: Pure quantum queries require a single column and a single column, and multiple columns will trigger an execution error.

**10. Which of the following is not a use case for VIEW?**
- [ ] Simplify commonly used reports
- [ ] Limit externally visible fields
- [x] Long-term storage of actual data of transaction details
- [ ] Unified computing logic

> Explanation: Actual data should be stored in the data table, and View is a virtual query encapsulation.
:::
