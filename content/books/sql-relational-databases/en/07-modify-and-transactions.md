---
title: 'Inserting, Updating, Deleting and Transactions'
order: 7
level: 2
minutes: 22
summary: 'Learn to change data with INSERT and UPDATE, delete safely with DELETE, understand transactions — BEGIN / COMMIT / ROLLBACK and ACID — and guard data quality with UNIQUE, CHECK, UPSERT and foreign-key actions.'
---

:::note[📌 Chapter overview]
The previous chapters were mostly about reading data. This chapter is about writing data: adding (`INSERT`), updating (`UPDATE`) and deleting (`DELETE`), plus the mechanisms that stop data from being damaged — **transactions** and **constraints**.
:::

## 7-1 Inserting and updating data

### Different ways to write INSERT

The most common `INSERT` was covered in Chapter 2: name the columns and the values.

```sql
INSERT INTO categories (id, name) VALUES (5, '旅遊');
```

If the **`id` column is the primary key and you don't supply a value**, SQLite hands out the next number automatically. But we can also insert several rows at once, or follow `INSERT` with a `SELECT` to stuff query results straight into another table. For example, to create a "2023 books selection" table:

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

`INSERT INTO table (columns...) SELECT ...` is a very common form for moving, backing up and copying data.

### UPDATE: changing existing data

`UPDATE` modifies rows; the syntax is `UPDATE table SET column = new_value WHERE condition;`.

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

`SET` can change several columns at once (comma-separated), and can compute from existing values (`stock = stock + 5`).

### Don't forget WHERE

An `UPDATE` without `WHERE` **updates every row in the table** — usually a disaster.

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

The condition above specifies both `id = 8` and `status = 'pending'`: only if this order really is still "processing" is it marked cancelled, avoiding repeats or accidental edits. This kind of **conditional update** is especially important in situations like buying event tickets or decrementing stock.

:::tip[💡 Tip]
Before writing an `UPDATE` or `DELETE`, rewrite it as a `SELECT` and run it once to confirm the rows you selected are exactly the ones you mean to change, then swap `SELECT` for `UPDATE` / `DELETE`. For example, first run `SELECT * FROM books WHERE id = 3;` to confirm the scope, then edit.
:::

:::warning[⚠️ Common mistake]
**Forgetting `WHERE` on an `UPDATE`** changes every value in the whole table, and there is usually no "undo" button. In a real system, run it inside a transaction first (section 3 of this chapter) and `COMMIT` only once you've checked. Also, `UPDATE books SET price = 500;` turns every book into 500 — develop the habit of writing the `WHERE` first.
:::

:::example[📝 Example 1: Set a member's city to Taichung]
**Question**: Fill in the city of member `id = 7` (吳俊宏) with `'台中'`.

**Steps**:

1. Use `UPDATE table SET column = new_value`.
2. Set `city = '台中'`.
3. Limit it to that one row with `WHERE id = 7`.

**Answer**:

```sql
UPDATE customers SET city = '台中' WHERE id = 7;
```

After running it, check with `SELECT id, name, city FROM customers WHERE id = 7;`.
:::

:::example[📝 Example 2: Copy data with INSERT ... SELECT]
**Question**: Copy books in `books` priced 500 or more into a new table `premium_books` (with exactly the same columns as `books`).

**Steps**:

1. `CREATE TABLE premium_books AS SELECT ...` creates and fills the table in one go.
2. Condition: `WHERE price >= 500`.
3. Check afterwards with `SELECT * FROM premium_books;`.

**Answer**:

```sql
CREATE TABLE premium_books AS
SELECT * FROM books WHERE price >= 500;
```

`premium_books` is now an independent table (to remove it later, use `DROP TABLE premium_books;`).
:::

:::try[🧪 Try it]
Change the `price` of book `id = 6` (城市漫遊記) to 370 and confirm with `SELECT`. Then try removing the `WHERE` and writing just `UPDATE books SET price = 370;` (**back up your database first**), and see what happens.
:::

:::key[🔑 Key terms]
**`UPDATE`**: change rows; the syntax is `UPDATE table SET column = value WHERE condition`. **`INSERT INTO ... SELECT`**: insert query results into another table. **Conditional update**: check the current state in the `WHERE` condition so nothing is changed by accident.
:::

:::quiz[🧠 Quiz 7-1]
**1. Which statement correctly changes a field value in one row?**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `MODIFY books SET price = 500;`
- [ ] `CHANGE books price = 500;`

> Explanation: Changing data uses `UPDATE ... SET ... WHERE ...`.

**2. What is the result of `UPDATE books SET price = 500;` with no `WHERE`?**
- [x] Every book's price becomes 500
- [ ] Only the first book becomes 500
- [ ] It errors out and does nothing

> Explanation: Without `WHERE` the condition matches "all rows", so the whole table is updated.

**3. Which form inserts the results of a query directly into another table?**
- [x] `INSERT INTO new_table (columns...) SELECT ... FROM ...;`
- [ ] `INSERT INTO new_table VALUES (SELECT ...);`
- [ ] `UPDATE new_table FROM SELECT ...;`

> Explanation: `INSERT INTO table SELECT` inserts query results into the table.
:::

## 7-2 Deleting data: DELETE and safe practice

`DELETE FROM table WHERE condition;` deletes the rows that match:

```sql
DELETE FROM categories WHERE id = 5;
```

**A `DELETE` without `WHERE` removes every row in the table** (the table structure remains):

```text
-- ⛔ 危險示範：不要直接執行
DELETE FROM orders;
```

If you really do want to empty a whole table, be very sure. The proper process for cleaning up data:

1. **Query the rows to delete first**: `SELECT * FROM categories WHERE id = 5;`
2. **Confirm the scope**: is this the right condition? will it delete other data?
3. **Check for relationships**: do other tables refer to these rows? Deleting directly may violate a foreign key.
4. **Run it** (ideally inside a transaction — see the next section).
5. **Check the result**: `SELECT COUNT(*) FROM categories;`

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

### Delete order and foreign keys

`order_items` refers to `orders`, and `orders` refers to `customers`. To delete a customer along with their orders, the order must be: **delete `order_items` first, then `orders`, and finally `customers`**. Otherwise you'll get `FOREIGN KEY constraint failed`.

You can also design automatic cascading deletes (`ON DELETE CASCADE`), demonstrated in section 7-4.

### DELETE versus DROP versus TRUNCATE

| Statement | Effect | Table structure | Data | Rollback (in a transaction) |
| --- | --- | --- | --- | --- |
| `DELETE FROM table_name WHERE ...` | Delete some or all rows | Kept | Matching rows removed | Yes |
| `DROP TABLE table_name` | Delete the whole table | Removed | All removed | Yes (in SQLite) |
| `TRUNCATE TABLE table_name` (MySQL, PostgreSQL) | Empty the whole table at once | Kept | All emptied | Depends on the database |

:::tip[💡 Tip]
Before deleting, work out "how many rows will be left": `SELECT COUNT(*) FROM table_name WHERE NOT (condition);`, or delete inside a transaction and then `ROLLBACK`. If you really do delete by mistake, **stop immediately and stop other programs from writing**: the sooner you deal with it, the better the chance of recovery from a backup or the transaction log.
:::

:::warning[⚠️ Common mistake]
`DELETE FROM books WHERE category_id = 1;` will be blocked by the foreign key (`FOREIGN KEY constraint failed`) if `order_items` has rows pointing at those books — which is a good thing: the data is protected. Deal with the child data first (delete the matching `order_items` rows) or switch to `ON DELETE CASCADE`. Also, **a `DELETE` with no `WHERE` doesn't "fail" — it deletes everything**, and the syntax is perfectly valid.
:::

:::example[📝 Example 1: Safely delete a piece of test data]
**Question**: A stray row `id = 5, name = '旅遊'` ended up in `categories`. Write the three statements "query, delete, verify".

**Steps**:

1. Query: `SELECT * FROM categories WHERE id = 5;`
2. Delete: `DELETE FROM categories WHERE id = 5;`
3. Verify: `SELECT id, name FROM categories ORDER BY id;`

**Answer**:

```sql
SELECT * FROM categories WHERE id = 5;
DELETE FROM categories WHERE id = 5;
SELECT id, name FROM categories ORDER BY id;
```
:::

:::example[📝 Example 2: Delete all line items of one order]
**Question**: Write two statements: delete every line item of order 15, then delete the order itself.

**Steps**:

1. Delete the child data first: `DELETE FROM order_items WHERE order_id = 15;`
2. Then the parent data: `DELETE FROM orders WHERE id = 15;`
3. The order can't be reversed, or the foreign key will block it.

**Answer**:

```sql
BEGIN;
DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;
ROLLBACK;
```

(Here it's deliberately wrapped in a transaction ending with `ROLLBACK`, so the data isn't really deleted. You can take out `ROLLBACK`, put `COMMIT` instead and try it yourself, then reload the database.)
:::

:::try[🧪 Try it]
In a copy of the database, try running `DELETE FROM books WHERE id = 1;` and see what error you get; then run `DELETE FROM order_items WHERE book_id = 1;` and try again, and notice the difference.
:::

:::key[🔑 Key terms]
**`DELETE`**: delete rows. **`WHERE` is essential**: without it, the whole table is emptied. **Deletion order**: delete the child table first (the one holding the foreign key), then the parent table. **`FOREIGN KEY constraint failed`**: the foreign key blocked a delete that would break a relationship.
:::

:::quiz[🧠 Quiz 7-2]
**1. What does `DELETE FROM orders;` do?**
- [x] Delete every row in the `orders` table
- [ ] Delete the `orders` table itself
- [ ] Delete only the first row

> Explanation: A `DELETE` without `WHERE` empties the whole table, but the table structure stays.

**2. What is the correct order to delete an order together with its line items?**
- [x] Delete `order_items` first, then `orders`
- [ ] Delete `orders` first, then `order_items`
- [ ] The order doesn't matter

> Explanation: `order_items` has a foreign key pointing to `orders`, so the child data has to go before the parent (unless cascade delete is configured).

**3. Which statement about `DELETE` and `DROP TABLE` is correct?**
- [x] `DELETE` keeps the table structure; `DROP TABLE` removes the structure too
- [ ] They are exactly the same
- [ ] `DROP TABLE` only deletes the data

> Explanation: `DELETE` only removes rows; `DROP TABLE` deletes the whole table (DDL).
:::

## 7-3 Transactions: all or nothing

Picture a bank transfer: take 100 from A, add 100 to B. If step one succeeds and step two fails, the money vanished into thin air. A **transaction** bundles a series of operations together: all take effect, or none do.

```sql
BEGIN;

UPDATE books SET stock = stock - 1 WHERE id = 1;

INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (16, 1, '2024-07-01', 'completed');

COMMIT;
```

- `BEGIN;`: start the transaction.
- The SQL in between all belongs to the same transaction.
- `COMMIT;`: confirm and write all the changes into the database.
- `ROLLBACK;`: cancel and return to the state before `BEGIN`.

### Cancelling a whole transaction with ROLLBACK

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

(The transaction example above added one order, so there are 16 orders in the database at this point.) After the delete the query shows 15; after `ROLLBACK` it is back to 16. **Changes inside a transaction don't really take effect until it is committed.**

### Another benefit: nobody sees work that is half done

Before a transaction commits, other connections can't see your uncommitted changes; they all appear together at commit. So you never get an intermediate state where "the points were deducted but the order hasn't been created yet".

### ACID: the four properties of a transaction

| Property | Meaning |
| --- | --- |
| **A (Atomicity)** | All operations in a transaction succeed or all fail |
| **C (Consistency)** | Before and after, data satisfies constraints (for example foreign keys, CHECK) |
| **I (Isolation)** | Transactions running at the same time don't interfere, as if run one after another |
| **D (Durability)** | Once committed, data survives even a power cut |

:::tip[💡 Tip]
Important batch operations (checking out, decrementing stock, deleting a user) should all be wrapped in a transaction. In SQLite each statement is its own transaction by default; once `BEGIN` starts, it runs until `COMMIT` or `ROLLBACK`. **If the connection drops midway, an uncommitted transaction is normally cancelled automatically** — that's a protection mechanism.
:::

:::warning[⚠️ Common mistake]
If an error occurs inside a transaction (for example a constraint violation), **the operations so far may still sit inside the transaction**, so you may need to `ROLLBACK` depending on the situation. In application code (such as Python), the usual pattern is "try ... commit on success, rollback on error". Also, some databases implicitly commit DDL (CREATE TABLE etc.), while SQLite keeps DDL inside the transaction and can roll it back.
:::

:::example[📝 Example 1: A transaction — decrement stock and create an order]
**Question**: Write a transaction: reduce book 1's stock by 1 and add an order (id 17, customer 1, date 2024-07-01, status completed), then commit on success.

**Steps**:

1. `BEGIN;` starts the transaction.
2. `UPDATE books SET stock = stock - 1 WHERE id = 1;`.
3. `INSERT INTO orders (...) VALUES (...);`.
4. `COMMIT;`.

**Answer**:

```sql
BEGIN;
UPDATE books SET stock = stock - 1 WHERE id = 1;
INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (17, 1, '2024-07-01', 'completed');
COMMIT;
```
:::

:::example[📝 Example 2: Practising undoable actions inside a transaction]
**Question**: A-Ming wants to see what `DELETE FROM orders;` does but is afraid of destroying the data. What should he do?

**Steps**:

1. First `BEGIN;` to start a transaction.
2. Run `DELETE FROM orders;` (it will fail on the foreign key because `order_items` refers to it; he can delete the line items first).
3. Look at the result, then run `ROLLBACK;` to cancel all changes.

**Answer**: Run it inside a transaction, then immediately `ROLLBACK;`; the data returns to how it was before. Only `COMMIT;` once you're sure.
:::

:::try[🧪 Try it]
In a copy of the database, run `BEGIN;`, add a category `(6, '音樂')`, and query to confirm you can see it; then run `ROLLBACK;` and query again to confirm it has disappeared.
:::

:::key[🔑 Key terms]
**Transaction**: a group of SQL statements to be executed all-or-nothing. **`BEGIN` / `COMMIT` / `ROLLBACK`**: start, commit, roll back. **ACID**: atomicity, consistency, isolation, durability.
:::

:::quiz[🧠 Quiz 7-3]
**1. Which transaction statement "confirms the changes and writes them permanently"?**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> Explanation: `COMMIT` commits the transaction and makes the changes take effect; `ROLLBACK` cancels them.

**2. What does "A" stand for in ACID?**
- [x] Atomicity: all succeed or all fail
- [ ] Availability
- [ ] Automation

> Explanation: Atomicity means the transaction is an indivisible unit — it never does half the work.

**3. After `BEGIN;` → `DELETE FROM orders;` → `ROLLBACK;`, what is the state of the data?**
- [x] The same as before; the delete was cancelled
- [ ] All orders are deleted
- [ ] The table is deleted

> Explanation: `ROLLBACK` cancels every change made inside the transaction.
:::

## 7-4 Constraints, UPSERT and foreign-key actions

`WHERE` alone isn't enough — the database can also actively block bad data using **constraints**.

### UNIQUE: no duplicates

`customers.email` has a `UNIQUE` constraint. Try adding a member whose email is already used:

```text
-- ⛔ 會失敗：email 重複
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');
```

The database answers `UNIQUE constraint failed: customers.email`. To "ignore on duplicate", use `INSERT OR IGNORE`:

```sql
INSERT OR IGNORE INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');

SELECT changes() AS inserted_rows;
```

```text
inserted_rows
0
```

`changes()` returns how many rows the previous SQL statement affected; `0` means it was ignored.

### UPSERT: update if it exists, insert if not

`ON CONFLICT ... DO UPDATE` (called an UPSERT) tries an insert first; if a conflict happens (for example the primary key is taken), it updates instead:

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '桃園', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name,
  email = excluded.email,
  city = excluded.city;
```

`excluded` refers to "the values that were about to be inserted but didn't get in because of the conflict". The first run inserts id = 10; running it again with the city changed to `'新竹'`:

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

### CHECK: your own conditions

`order_items.quantity` has `CHECK (quantity > 0)`. Try inserting quantity 0:

```text
-- ⛔ 會失敗：CHECK 約束
INSERT INTO order_items (id, order_id, book_id, quantity, unit_price)
VALUES (27, 1, 1, 0, 420);
```

You get `CHECK constraint failed: quantity > 0`. Constraints are like a guard at the door: bad data can't get into the table at all.

### Foreign-key actions: ON DELETE CASCADE

A foreign key can also specify what happens to child rows when a parent row is deleted:

| Action | Meaning |
| --- | --- |
| `ON DELETE CASCADE` | Delete them too |
| `ON DELETE SET NULL` | Set the foreign-key column to NULL |
| `ON DELETE RESTRICT` / default | Disallow the delete (blocked while child rows exist) |

A demonstration:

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

After deleting the parent, the child rows are deleted automatically, leaving 0. **Note: SQLite must first run `PRAGMA foreign_keys = ON;` for foreign-key actions to take effect** (once per connection).

:::tip[💡 Tip]
"Update if it exists, insert if not" comes up all the time (syncing external data, for example). SQLite, PostgreSQL and MySQL 8 all support `ON CONFLICT ... DO UPDATE` (PostgreSQL also spells it `ON CONFLICT`; MySQL writes `ON DUPLICATE KEY UPDATE`). The syntax differs, but the idea is the same.
:::

:::warning[⚠️ Common mistake]
`INSERT OR REPLACE` (SQLite's syntax) also achieves "replace on duplicate", but what it actually does is "**delete the old row, then insert the new one**": if the old row is referenced by other tables with `ON DELETE CASCADE`, other data may get deleted along with it, and the auto-numbered ID may change. To update existing data, prefer `ON CONFLICT ... DO UPDATE`.
:::

:::example[📝 Example 1: Update a member's city with UPSERT]
**Question**: Member `id = 10` exists; change their city from "桃園" to "新竹" using UPSERT.

**Steps**:

1. `INSERT INTO customers (...) VALUES (...)` with id 10 and the new city.
2. Finish with `ON CONFLICT (id) DO UPDATE SET city = excluded.city;`.
3. Use a `SELECT` to confirm `city` is now `'新竹'`.

**Answer**: See the UPSERT example SQL in this section.
:::

:::example[📝 Example 2: What happens with a duplicate email?]
**Question**: What happens if you run `INSERT INTO customers (id, name, email, city, joined_at) VALUES (11, '小李', 'ming@example.com', '台北', '2024-08-01');`? How do you write it so "no error on duplicate"?

**Steps**:

1. `ming@example.com` is already used by `id = 1`, and `email` has a `UNIQUE` constraint.
2. Running it gives `UNIQUE constraint failed: customers.email`.
3. To ignore it, change to `INSERT OR IGNORE INTO customers ...`.

**Answer**: It fails on the `UNIQUE` constraint; to ignore duplicates, use `INSERT OR IGNORE INTO customers ...`.
:::

:::try[🧪 Try it]
Run this section's "⛔ will fail" examples in your own database and note the actual error messages; then try changing `quantity` to 1 and confirm the insert succeeds.
:::

:::key[🔑 Key terms]
**Constraint**: `NOT NULL`, `UNIQUE`, `CHECK`, `PRIMARY KEY`, foreign keys. **UPSERT**: `INSERT ... ON CONFLICT ... DO UPDATE`. **`excluded`**: the values that were about to be inserted on conflict. **`ON DELETE CASCADE`**: delete child rows automatically when the parent is deleted. **`changes()`**: the number of rows affected by the previous SQL statement.
:::

:::quiz[🧠 Quiz 7-4]
**1. Which constraint stops the same email from being registered twice?**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> Explanation: `UNIQUE` does not allow duplicate values.

**2. What does `ON CONFLICT (id) DO UPDATE SET city = excluded.city` mean?**
- [x] On a primary-key conflict, update the existing row with the `city` value being inserted this time
- [ ] Insert a new row every time, duplicates included
- [ ] Delete the conflicting row

> Explanation: That's the UPSERT form — update instead when there's a conflict.

**3. What does `ON DELETE CASCADE` do?**
- [x] When a parent row is deleted, child rows are deleted automatically too
- [ ] Shows a confirmation dialog on delete
- [ ] Moves the data to another table

> Explanation: Cascading delete suits relationships like "delete the order, delete its line items too".
:::

:::challenge[🔥 Challenge]
Write a transaction: change order 8's status to `completed`, and subtract each of order 8's two line items' (`id = 13`, `14`) quantity from the corresponding book's stock (`quantity` is 1 in both). `COMMIT` only if everything succeeds, and `ROLLBACK` if any step fails. Hint: first `SELECT` the two `book_id`s and quantities.
:::

:::exam[🏆 Chapter 7 test]
**1. Which statement updates one record in a table?**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `INSERT INTO books SET price = 500;`
- [ ] `DELETE FROM books WHERE id = 2;`

> Explanation: Changing data uses `UPDATE ... SET ... WHERE`.

**2. What happens if an `UPDATE` forgets `WHERE`?**
- [x] Every row in the table gets updated
- [ ] Only one row gets updated
- [ ] It turns into a `SELECT` automatically

> Explanation: With no limiting condition, it applies to all rows.

**3. Which statement "deletes all the data but keeps the table structure"?**
- [x] `DELETE FROM orders;`
- [ ] `DROP TABLE orders;`
- [ ] `SELECT * FROM orders;`

> Explanation: `DELETE FROM table;` empties the data; the table remains.

**4. Which statement "confirms and commits" a transaction?**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> Explanation: `COMMIT` makes the changes inside the transaction take effect.

**5. You run a `DELETE` inside a transaction and then `ROLLBACK`. What is the result?**
- [x] The data returns to how it was before the transaction
- [ ] All the data disappears
- [ ] The system has to restart

> Explanation: `ROLLBACK` cancels all the changes of the whole transaction.

**6. To delete data from two tables joined by a foreign key, which one should be deleted first?**
- [x] The child table first (the one with a foreign key pointing elsewhere)
- [ ] The parent table first
- [ ] The order doesn't matter; it always succeeds

> Explanation: Deleting the child data first is what avoids violating the foreign-key constraint.

**7. Which should you use to write "insert if not there, update if it exists"?**
- [x] `INSERT ... ON CONFLICT (...) DO UPDATE ...`
- [ ] `UPDATE ... INSERT ...`
- [ ] `SELECT ... IF NOT EXISTS ...`

> Explanation: The UPSERT syntax in SQLite and PostgreSQL is `ON CONFLICT ... DO UPDATE`.

**8. What happens with a `CHECK (quantity > 0)` constraint when you insert `quantity = 0`?**
- [x] The insert fails with `CHECK constraint failed`
- [ ] It automatically becomes 1
- [ ] The insert succeeds but is flagged

> Explanation: When a `CHECK` constraint isn't met, the write is refused outright.

**9. Which of these is the "D" in ACID?**
- [x] Durability: once committed, data doesn't vanish in a power cut
- [ ] Debuggability
- [ ] Dependency

> Explanation: Durability means that once `COMMIT` succeeds, the changes are kept permanently.

**10. In a transaction that "deducts payment, then creates the order", if creating the order fails, what is the right thing to do?**
- [x] Run `ROLLBACK` so the deduction is cancelled too
- [ ] Go ahead and `COMMIT`
- [ ] Do nothing — the database will keep half automatically

> Explanation: The whole point of a transaction is all-or-nothing; any failed step should roll back.
:::
