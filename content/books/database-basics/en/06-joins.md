---
title: 'Merge multiple tables: JOIN and one-to-many'
order: 6
level: 2
minutes: 24
summary: 'Use INNER JOIN and LEFT JOIN to string together data scattered in multiple tables and avoid field confusion and sudden increase in the number of columns during merging.'
---

:::note[📌 Chapter Focus]
The power of a relational database lies in its ability to string together members, orders, and books into complete information with one query. This chapter starts with the most intuitive INNER JOIN, and then learns the LEFT JOIN that retains unilateral data.
:::

## 6-1 INNER JOIN: Only take data that exists on both sides

`INNER JOIN` pairs two tables based on common fields (usually primary keys and foreign keys), leaving only **results that can be found on both sides **.

```sql
SELECT m.name, o.id AS order_id, o.total
FROM members AS m
INNER JOIN orders AS o ON o.member_id = m.id
ORDER BY o.id;
```

`ON` writes "how to calculate pairing of two columns"; `AS m` and `AS o` are table aliases to keep the statement short and avoid conflicts between fields with the same name (for example, both tables have `id`). If you forget to add `ON`, it will become a **Cartesian product **, where the number of columns is equal to the multiplication of the column numbers of the two tables, and the consequences are usually disaster.

:::example[📝 Example 1：Connect members and orders]
**Question:** `members(1, 阿明)`, `members(2, 小美)`; `orders(101, member_id=1, total=250)`, `orders(102, member_id=1, total=180)`. How many columns are there after Inner JOIN?

**Steps:**

1. The two strokes of `orders` are both 1, and can be matched to A Ming.
2. Xiaomei has no order and does not appear in the INNER JOIN results.
3. Therefore, two columns are returned, both showing Ming, corresponding to the two orders of 101 and 102 respectively.

**Answer:** 2 columns: (Ming, 101, 250) and (Ming, 102, 180).
:::

:::example[📝 Example 2：Avoid confusion between fields with the same name]
**Question:** `members` and `orders` both have `id`, why should we write `m.name` and `o.id`?

**Steps:**

1. If only `SELECT id` is written, the database cannot determine which table `id` is required, and an ambiguous column error will be reported.
2. Table aliases plus field names clearly indicate the source.
3. `o.id AS order_id` makes the result column names more readable.

**Answer:** Use `m.` and `o.` to limit the field source, and use `AS` to alias the same-named result column.
:::

:::try[🧪 Try It]
Use `INNER JOIN` to connect `books` and `order_items` to list the book title, quantity and subtotal of each order details.
:::

:::key[🔑 Key Terms]
**INNER JOIN **: Only return matching columns that meet the `ON` condition in both tables.** ON **: Specify the conditions for pairing two tables.** Table alias **: `m` in `FROM members AS m`, used to shorten and clarify the field source.
:::

:::quiz[🧠 Quick Quiz 6-1]
**1. What kind of row will `INNER JOIN` return?**
- [ ] All columns in the left table
- [ ] All columns in the right table
- [x] Columns that can be successfully matched on both sides
- [ ] Multiply the numbers in two tables

> Explanation: `INNER JOIN` only retains pairs that meet the `ON` conditions.

**2.  Among `FROM a JOIN b ON a.id = b.a_id`, what is the function of `ON`?**
- [ ] Sort results
- [x] Define how two tables are paired
- [ ] Limit postback fields
- [ ] index

> Explanation: `ON` specifies the matching condition for join, usually the foreign key is equal to the primary key.

**3. Will `JOIN` be generated if you forget to write `ON` condition?**
- [ ] zero column
- [x] Cartesian product (multiplying columns)
- [ ] syntax error
- [ ] Only the first column

> Explanation: When there is no matching condition, each column in the left table will be paired with each column in the right table, and the result will expand rapidly.
:::

## 6-2 LEFT JOIN: Keep all the data on the left

Sometimes we want to see "**all** members and their respective orders; members without orders should also appear." Then use `LEFT JOIN` (full name `LEFT OUTER JOIN`):

```sql
SELECT m.name, o.id AS order_id, COALESCE(o.total, 0) AS total
FROM`members`AS m
LEFT JOIN orders AS o ON o.member_id = m.id
ORDER BY m.id, o.id;
```

All columns in the left table (`members`) must be retained; when no match is found in the right table, `NULL` will be added to the right table column. Therefore, when counting the "number of orders per member", `COUNT(o.id)` will count members who have no orders as 0 (`COUNT(*)` will count them as 1, because the left column still exists).

:::example[📝 Example 1：Find members who haven’t placed an order yet]
**Question:** I want to list "names of members who have never placed an order", how to filter using `LEFT JOIN`?

**Steps:**

1. `LEFT JOIN orders` reserves all memberships.
2. `o.id` for those without orders is NULL.
3. Add `WHERE o.id IS NULL` to single out these members.

**Answer:** 

```sql
SELECT m.name FROM members AS m
LEFT JOIN orders AS o ON o.member_id = m.id
WHERE o.id IS NULL;
```
:::

:::example[📝 Example 2：Calculate the number of orders for each member]
**Question:** Why do we need to use `COUNT(o.id)` instead of `COUNT(*)` after ZZI47​​ZZ to calculate the number of orders?

**Steps:**

1. There is still a column for members who have no orders, and the left table column has a value.
2. `COUNT(*)` will count this column as 1, mistakenly thinking that there is an order.
3. `o.id` is NULL, `COUNT(o.id)` ignores NULL and gets 0.

**Answer:** `COUNT(o.id)` should be used in conjunction with `GROUP BY m.id, m.name`.
:::

:::try[🧪 Try It]
List all books, and the total quantity of each book that has been ordered; books that have not been ordered are also displayed, and the quantity is displayed as 0.
:::

:::key[🔑 Key Terms]
**LEFT JOIN **: Keep all columns of the left table, and fill them with NULL if there is no matching in the right table.** RIGHT JOIN **: Keep all columns of the right table (can be expressed by adjusting the FROM order and use LEFT JOIN instead).** OUTER JOIN **: The collective name for merging methods that retain single-sided unpaired columns.
:::

:::quiz[🧠 Quick Quiz 6-2]
**1. In `LEFT JOIN`, when there is no matching column in the right table, what will be the column in the right table?**
- [ ] 0
- [ ] empty string
- [x] NULL
- [ ] Values from left table

> Explanation: Unmatched right table fields are filled with NULL.

**2. To find out "members without any orders", what is the most appropriate way to write it?**
- [ ] INNER JOIN + WHERE o.id IS NULL
- [x] LEFT JOIN + WHERE o.id IS NULL
- [ ] RIGHT JOIN + WHERE m.id IS NULL
- [ ] CROSS JOIN

> Explanation: `LEFT JOIN` retains all members, and then determines that there is no matching if the primary key of the right table is NULL.

**3. `LEFT JOIN` should be used to count the number of orders for each member?**
- [ ] COUNT(*)
- [x] COUNT(o.id)
- [ ] SUM(m.id)
- [ ] MAX(m.id)

> Explanation: `COUNT(o.id)` Ignore the unpaired column that is NULL in the right table to get 0 correctly.
:::

## 6-3 Alias, self-merge and multi-table concatenation

One query can concatenate multiple tables, or **merge one table with itself** (self join), such as finding "other members in the same city" or "employees and direct supervisors".

```sql
SELECT e.name AS employee, m.name AS manager
FROM staff AS e
LEFT JOIN staff AS m ON e.manager_id = m.id;
```

Self-merge must give two different aliases to the same table, otherwise the fields cannot be distinguished. When three tables are concatenated, `JOIN` and `ON` are added one after another:

```sql
SELECT m.name, o.id AS order_id, b.title
FROM orders AS o
JOIN members AS m ON m.id = o.member_id
JOIN order_items AS oi ON oi.order_id = o.id
JOIN books AS b ON b.id = oi.book_id;
```

:::tip[💡 Tip]
Confirm the "cardinality" before merging: If there are multiple entries for the same left button in the right table, the left column will appear repeatedly after merging. If you don’t want to repeat it, first use `GROUP BY` or subquery to organize the right table into one column per key, and then perform JOIN.
:::

:::example[📝 Example 1：Find the name of the supervisor since the merger]
**Question:** `staff(id, name, manager_id)`, where `manager_id` points to `id` of the same table. Write a query that lists "employees - supervisors".

**Steps:**

1. Two aliases are used for the same table: `e` (employee) and `m` (supervisor).
2. `ON e.manager_id = m.id` maps the employee's supervisor number to the supervisor column.
3. The top executive doesn't have `manager_id`, so he needs `LEFT JOIN` to avoid being missed.

**Answer:** 

```sql
SELECT e.name AS employee, m.name AS manager
FROM staff AS e
LEFT JOIN staff AS m ON e.manager_id = m.id;
```
:::

:::example[📝 Example 2：Concatenate four tables]
**Question:** To list "member name, order number, book title, purchase quantity" involving `members`, `orders`, `order_items`, `books`, how to connect them?

**Steps:**

1. Centered on `orders` and connected outward to `members`.
2. Then connect `order_items` (using `order_id`), and finally connect `books` (using `book_id`).
3. Each `JOIN` must have its own `ON` conditions.

**Answer:** Take the four-table concatenation example in this section; the key value paths are `members.id ← orders.member_id`, `orders.id ← order_items.order_id`, and `books.id ← order_items.book_id`.
:::

:::try[🧪 Try It]
Practice self-merging on the `staff` table to find "all colleagues with the same supervisor as yourself" and understand why aliases cannot be omitted.
:::

:::key[🔑 Key Terms]
**Self join **: Merge the same table as two tables with two aliases.** Multiple table concatenation **: Use multiple `JOIN ... ON ...` continuously to obtain information scattered in multiple tables.** Cardinal effect **: One-to-many merging will cause the "one" end to appear repeatedly.
:::

:::quiz[🧠 Quick Quiz 6-3]
**1. Why must we use table aliases when merging ourselves?**
- [ ] in order to sort
- [x] Distinguish between two roles in the same table
- [ ] Automatic indexing
- [ ] Avoid NULL

> Explanation: Without two different aliases, there's no way to indicate which character `id` or `manager_id` comes from.

**2. When concatenating more than three data tables, what is usually required for each JOIN?**
- [ ] a LIMIT
- [x] An ON pairing condition
- [ ] A GROUP BY
- [ ] a DEFAULT

> Explanation: The pairing rules must be stated for each merge to avoid Cartesian products.

**3. After one-to-many JOIN, what will happen to the data on the "one" end?**
- [ ] disappear forever
- [x] Repeat to correspond to multiple columns
- [ ] merge into NULL
- [ ] automatic sorting

> Explanation: The parent column of a stroke will be paired with each matching child column, so the parent column is repeated.
:::

:::challenge[🔥 Challenge]
Design a three-table query: list each member's name, order number, and order total, including members who have not yet placed an order (the total amount displays 0), and sort by member number and order number.
:::

:::exam[🏆 Chapter Exam：Chapter 6]
**1. What are the main differences between `INNER JOIN` and `LEFT JOIN`?**
- [ ] The former can be sorted, the latter cannot
- [x] The former only retains the matching columns, while the latter retains all columns of the left table.
- [ ] The former can only have two tables, and the latter can only have three tables.
- [ ] no difference

> Explanation: `LEFT JOIN` will retain the unmatched columns of the left table and fill NULL in the right table fields.

**2. Which of `FROM a AS x JOIN b AS y ON x.id = y.a_id` and `x` and `y` are?**
- [ ] new field
- [x] table alias
- [ ] function name
- [ ] Index name

> Explanation: `AS` Alias the table to make the query concise and avoid field conflicts with the same name.

**3. There are 3 orders for `orders` and 5 orders for `members`. Each member can have at most one order and all are matched successfully. How many columns are there in INNER JOIN?**
- [ ] 5
- [x] 3
- [ ] 15
- [ ] 8

> Explanation: Only 3 orders can be matched, so INNER JOIN returns 3 columns.

**4. The above data is changed to LEFT JOIN (members is on the left). How many columns are there?**
- [ ] 3
- [x] 5
- [ ] 15
- [ ] 8

> Explanation: `LEFT JOIN` reserves 5 members, 2 of whom have NULL order fields.

**5. To list "members without orders", which condition is most correct?**
- [ ] WHERE o.id = 0
- [x] WHERE o.id IS NULL (with LEFT JOIN)
- [ ] WHERE o.id IS NOT NULL
- [ ] HAVING COUNT(*) > 0

> Explanation: When LEFT JOIN is not paired, the primary key of the right table is NULL and is filtered accordingly.

**6. If you want to avoid duplication on the "one" side after merging, what can you do on the "many" side first?**
- [ ] DELETE
- [x] GROUP BY organize into one column with one click
- [ ] DROP TABLE
- [ ] ORDER BY

> Explanation: First compress the multi-end into one column for each key, and the number of columns will not be enlarged after JOIN.

**7. `staff` When tables are merged, what are the functions of the two aliases?**
- [ ] speed up writing
- [x] Distinguish between the roles of employee and supervisor
- [ ] Automatically remove duplicates
- [ ] Create a backup

> Explanation: Self-merge must use different aliases to represent different roles of the same table.

**8. In a three-table concatenation, the `ON` of the second JOIN usually refers to?**
- [ ] any field
- [x] Keys that have appeared in the first two tables and keys in the third table
- [ ] Only refer to the primary key of the first table
- [ ] No need to ON

> Explanation: Each JOIN is paired with the associated key of the new table based on the currently concatenated result.

**9. If `ON` is omitted in JOIN and the two tables each have 4 or 6 columns, how many columns will the result have?**
- [ ] 10
- [x] 24
- [ ] 4
- [ ] 6

> Explanation: Cartesian product 4 × 6 = 24 columns.

**10. Which merger is most suitable for "showing all products and the number of times they have been ordered (including 0 times)"?**
- [ ] INNER JOIN
- [x] LEFT JOIN (items are on the left)
- [ ] RIGHT JOIN (product is on the right)
- [ ] CROSS JOIN

> Explanation: To retain all products, use `LEFT JOIN`, and then use `COUNT(訂單明細.id)` to calculate the number of times.
:::
