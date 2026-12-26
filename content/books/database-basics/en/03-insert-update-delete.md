---
title: 'Writing and maintaining data: INSERT, UPDATE, DELETE'
order: 3
level: 1
minutes: 20
summary: 'Be proficient in the three writing instructions of INSERT, UPDATE, and DELETE, understand the importance of WHERE, and learn to delete safely.'
---

:::note[📌 Chapter Focus]
After creating the data table, you must put the data into it and maintain it. The three instructions in this chapter will all change data, so "confirm the WHERE condition first" is the most critical habit.
:::

## 3-1 INSERT: Write one or more items at a time

`INSERT INTO 表名 (欄位清單) VALUES (值清單);` is the most basic writing syntax. The **order of the field list and the value list must correspond** one-to-one; use single quotes for strings and no quotes for numbers.

```sql
INSERT INTO members (name, email, joined_at)
VALUES ('阿明', 'ming@example.com', '2026-01-05');

-- 一次插入多筆，效率遠高於執行三次 INSERT
INSERT INTO members (name, email, joined_at) VALUES
  ('小美', 'mei@example.com', '2026-01-06'),
  ('大雄', 'nobita@example.com', '2026-01-07');
```

When `id` is omitted, SQLite automatically assigns an incremental value. If some fields contain `DEFAULT`, they can be omitted. If you want to confirm the writing result, then execute `SELECT * FROM members;`.

:::example[📝 Example 1：Insert a member]
**Question:** Insert a book into `books(id, title, price, stock)`: "Introduction to SQL", list price 280, stock 12, do not specify `id`.

**Steps:**

1. The field list does not contain `id`, allowing SQLite to auto-increment it.
2. Add single quotes to the string `'SQL 入門'`, but do not add single quotes to the numbers `280` and `12`.
3. Execute `INSERT INTO books (title, price, stock) VALUES ('SQL 入門', 280, 12);`

**Answer:** A new column is added, `id` is automatically assigned by SQLite.
:::

:::example[📝 Example 2：Inserting multiple items at once and common mistakes]
**Question:** What happens if you want to insert two books at once and write `VALUES` instead of `VALUES ('A', 100), ('B', 200, 3)`?

**Steps:**

1. The first set has 2 values and the second set has 3 values, which is inconsistent with the field list.
2. SQLite will report an incorrect number of fields such as `2 values for 3 columns`.
3. Each set of brackets must have exactly the same number of values as the field list.

**Answer:** The entire INSERT statement failed, and no column was written; the value of each group must be filled in.
:::

:::try[🧪 Try It]
Insert three items of your own book list information into `books`, and then execute `SELECT * FROM books;` to confirm the number and content.
:::

:::key[🔑 Key Terms]
**INSERT **: SQL command to add new rows.** VALUES **: Provides clauses for inserting values.** Batch Insertion **: Attaching multiple groups of `VALUES` to one `INSERT` statement can reduce round-trip costs.
:::

:::quiz[🧠 Quick Quiz 3-1]
**1. In SQL, how should string values be written?**
- [ ] Use double quotes
- [x] Use single quotes
- [ ] No quotation marks
- [ ] Use square brackets

> Explanation: The SQL standard uses single quotes to enclose strings, such as `'阿明'`; double quotes are mostly used for identification codes.

**2. `INSERT INTO books (title, price) VALUES ('A', 100)` does not specify `id`, what happens if `id` is `INTEGER PRIMARY KEY`?**
- [ ] Report an error
- [x] Automatically assign unique integers
- [ ] Save as NULL
- [ ] Save as 0

> Explanation: SQLite automatically assigns the INTEGER PRIMARY KEY to the next available integer.

**3. What is the correct way to insert multiple pieces of information at one time?**
- [x] `VALUES (...), (...), (...)`
- [ ] `VALUES (...) AND (...)`
- [ ] `INSERT` repeated three times comma separated
- [ ] `ADD ROW`

> Explanation: Multiple sets of brackets separated by commas after `VALUES` are the most common batch insertion syntax.
:::

## 3-2 UPDATE: Accurate modification and the importance of WHERE

`UPDATE 表名 SET 欄位 = 新值 WHERE 條件;` is used to modify existing rows.**If you forget to write `WHERE`, every column of the entire table will be changed **. This is one of the most common SQL accidents that cause accidents.

```sql
-- 只改 id = 1 的這一位會員
UPDATE members SET email = 'new@example.com' WHERE id = 1;

-- 同時改兩個欄位
UPDATE books SET price = 260, stock = stock - 1 WHERE id = 3;
```

The original field value can be referenced on the right side. For example, `stock = stock - 1` will deduct 1 based on the current inventory of the column. Make it a habit:**Write `SELECT * FROM 表名 WHERE 條件;` first to see which columns it will hit, then rewrite it as `UPDATE`.**

:::example[📝 Example 1：Safely modify single data]
**Question:** Member `id = 2` moved to Tainan. To update the `city` field, please write two sentences to check first and then modify.

**Steps:**

1. Execute `SELECT id, name, city FROM members WHERE id = 2;` first to confirm that there is only one column.
2. Execute `UPDATE members SET city = '臺南' WHERE id = 2;` again.
3. Finally, `SELECT` verifies the result again.

**Answer:** Select first, then change and then verify to avoid accidentally changing multiple columns.
:::

:::example[📝 Example 2：The consequences of not forgetting WHERE]
**Question:** If someone executes `UPDATE books SET price = 0;` (without WHERE), what will be the result?

**Steps:**

1. `WHERE` omission means the condition is true and applies to all rows.
2. The pricing of the entire `books` table becomes 0.
3. If COMMIT has occurred, backup or transaction rollback is required to remedy the situation.

**Answer:** All book prices are cleared; therefore, be sure to confirm the WHERE condition before executing UPDATE.
:::

:::try[🧪 Try It]
Add 10 to `stock` for all `stock < 5` books in `books`, and first use `SELECT` to confirm the hit column number.
:::

:::key[🔑 Key Terms]
**UPDATE **: A command to modify an existing row.** SET **: Specify the fields and new values ​​to be updated.** WHERE **: Filters the columns to be affected; when omitted, the entire table will be affected.
:::

:::quiz[🧠 Quick Quiz 3-2]
**1. What columns are affected by executing `UPDATE members SET city = '臺北';`?**
- [ ] Only the first column
- [x] All columns of the entire table
- [ ] no columns
- [ ] Only columns with primary key 1

> Explanation: Without ZZI47​​ZZ, the conditions are considered to be all true and all columns will be updated.

**2. What does `UPDATE books SET stock = stock - 1 WHERE id = 5;` mean?**
- [ ] Set stock to -1
- [x] Decrease the inventory of the book with id=5 by 1
- [ ] Reduce all library inventories by 1
- [ ] Delete id=5

> Explanation: `stock` on the right is the original value of this column, so only 1 is deducted for the inventory with id=5.

**3. What is the safest thing to do before updating your information?**
- [ ] Execute UPDATE directly
- [x] First use SELECT with the same WHERE to confirm the hit range
- [ ] Delete the entire table first
- [ ] Close database

> Explanation: Previewing the affected columns first with `SELECT` can greatly reduce the risk of erroneous modifications.
:::

## 3-3 DELETE and secure deletion of data

`DELETE FROM 表名 WHERE 條件;` deletes the columns that meet the conditions;**Omitting `WHERE` will clear the entire table **.

```sql
DELETE FROM members WHERE id = 3;
```

If you just don't want a certain piece of data to appear in general queries, but you need to keep historical records, you often use **soft delete **: add a `is_active` or `deleted_at` field, and add `WHERE deleted_at IS NULL` when querying.

| Method | Statement | Features |
| --- | --- | --- |
| Hard deletion | `DELETE FROM ... WHERE ...` | The row has really disappeared and cannot be restored directly |
| Clear the data table | `DELETE FROM table`/`TRUNCATE` (MySQL/PG) | Remove all columns; SQLite can use `DELETE FROM sqlite_sequence` to reset the data |
| Soft deletion | `UPDATE ... SET deleted_at = ...` | Retain audit and recovery capabilities, query needs to add conditions |

:::example[📝 Example 1：Delete single transaction and verify foreign key]
**Question:** Delete the member `id = 3` in `members`. What will happen if he still has orders and the foreign key is set to `RESTRICT`?

**Steps:**

1. Execute `DELETE FROM members WHERE id = 3;`.
2. The database checks whether `orders` has a subcolumn of `member_id = 3`.
3. If so, Delete is rejected and a foreign key restriction error is reported.

**Answer:** Delete failed; child data must be processed (or allowed to CASCADE) before parent column can be deleted.
:::

:::example[📝 Example 2：Select Soft Delete]
**Question:** A membership management system requires that "after the account is deactivated, his orders in the past two years can still be queried". How should it be designed?

**Steps:**

1. Add the `deleted_at TEXT` field to `members`.
2. Execute `UPDATE members SET deleted_at = '2026-12-26' WHERE id = 7;` on deactivation.
3. Generally, add `WHERE deleted_at IS NULL` to .query, and all audit reports can be viewed.

**Answer:** Use soft deletion to take into account both daily pictures and historical auditing.
:::

:::try[🧪 Try It]
Create a `notes` table and insert three entries, practice deleting only one of them, and then observe whether the primary key number will replace the deleted number.
:::

:::key[🔑 Key Terms]
**DELETE **: A command to remove a data row.** Soft delete **: Mark the row as deleted with a flag or time field without actually removing the data row.** TRUNCATE **: A command provided by some databases to clear the entire table at once, which is usually faster than column-by-column DELETE.
:::

:::quiz[🧠 Quick Quiz 3-3]
**1. What does `DELETE FROM orders;` (no WHERE) cause?**
- [ ] Only delete the first one
- [x] Delete all orders
- [ ] Only delete today’s order
- [ ] Report a syntax error

> Explanation: `DELETE` with `WHERE` omitted will remove all rows from the entire table.

**2. What are the main advantages of soft deletion over hard deletion?**
- [ ] Query must be faster
- [x] History can be preserved and restored
- [ ] No primary key required
- [ ] Does not take up any space

> Explanation: Soft deletion only updates the mark, and the data is still there, which is convenient for auditing and misoperation recovery.

**3. When the foreign key is set to `ON DELETE RESTRICT`, what will happen if the parent column that still has child columns is deleted?**
- [ ] Automatically delete subcolumns
- [x] Rejected by database
- [ ] Set to NULL
- [ ] silently ignore

> Explanation: `RESTRICT` Explicitly prohibits deleting a parent column while there are still referenced child columns.
:::

:::challenge[🔥 Challenge]
Write three SQLs: ① Insert three members at a time; ② Change the `city` of one of them to the county or city where you live; ③ Use soft delete to deactivate another member (add the `deleted_at` field yourself). Before each statement is executed, write the corresponding `SELECT` check statement.
:::

:::exam[🏆 Chapter Exam：Chapter 3]
**1. What is the keyword for inserting data?**
- [x] INSERT
- [ ] PUT
- [ ] APPEND
- [ ] CREATE ROW

> Explanation: Use `INSERT INTO ... VALUES ...`.

**2. What is the keyword for modifying data?**
- [ ] ALTER
- [x] UPDATE
- [ ] MODIFY
- [ ] CHANGE

> Explanation: `UPDATE` is used to modify existing rows; `ALTER` is used to modify the data table structure.

**3. What is the keyword for deleting rows?**
- [ ] DROP
- [x] DELETE
- [ ] REMOVE
- [ ] ERASE

> Explanation: `DELETE` removes the row; `DROP TABLE` removes the entire table.

**4. What is the difference between `DROP TABLE members` and `DELETE FROM members`?**
- [ ] exactly the same
- [x] The former removes the table structure together, while the latter only clears the data.
- [ ] The former only deletes one column
- [ ] The latter will back up

> Explanation: `DROP TABLE` removes the data table definition and data, `DELETE` only removes the rows.

**5. How many columns will `INSERT INTO t (a, b) VALUES (1, 2), (3, 4)` insert?**
- [ ] 1 column
- [x] 2 columns
- [ ] 4 columns
- [ ] syntax error

> Explanation: Each comma-separated set of brackets represents a column, for a total of 2 columns.

**6. After `UPDATE p SET qty = qty + 5 WHERE id = 1` is executed twice, what will the original qty=10 become?**
- [ ] 15
- [x] 20
- [ ] 10
- [ ] 25

> Explanation: Each time, 5 is added to the original value, so after two attempts it is 10 + 5 + 5 = 20.

**7. Which one can best prevent UPDATE/DELETE from accidentally damaging the entire table?**
- [ ] Make database read-only
- [x] First preview and then execute SELECT with the same conditions
- [ ] Without WHERE
- [ ] Recreate the table every time

> Explanation: Preview hit range is the industry's simplest and most effective anti-fooling measure.

**8. What usually goes with soft deletion?**
- [ ] Automatic restart
- [x] `deleted_at` or `is_active` fields and query conditions
- [ ] Remove primary key
- [ ] Compressed archive

> Explanation: Required to have marked fields and filter deleted columns in general query.

**9. In SQLite, if `id` is `INTEGER PRIMARY KEY`, delete the column with the largest id and then insert it (without giving the id), what might the new id be?**
- [ ] Be sure to reuse deleted numbers
- [x] Usually the maximum value plus one is used
- [ ] must become 0
- [ ] Report an error

> Explanation: SQLite increments by the current largest rowid and usually does not reuse the largest number that has been removed.

**10. Forgot to provide the value of the `NOT NULL` field in `INSERT` and there is no `DEFAULT`, what is the result?**
- [ ] Auto fill in blank string
- [x] Failure due to NOT NULL restriction violation
- [ ] Autofill 0
- [ ] Skip this field

> Explanation: Fields that are `NOT NULL` and have no default value must explicitly provide a value, otherwise the write will be rejected.
:::
