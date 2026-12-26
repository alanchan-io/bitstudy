---
title: 'Creating data tables: types, primary keys and restrictions'
order: 2
level: 1
minutes: 20
summary: 'Use CREATE TABLE to define field types, primary keys, NOT NULL, UNIQUE and foreign keys, and let the database maintain data quality for you.'
---

:::note[📌 Chapter Focus]
The data table is not a random grid; good definitions will allow the database to actively block erroneous data. In this chapter, you learn to write your first `CREATE TABLE` and recognize the five most commonly used constraints.
:::

## 2-1 CREATE TABLE and data types

The basic syntax for creating a data table is `CREATE TABLE 表名 (欄位 型別 限制, ...);`. Choosing the right type can save space and avoid unreasonable input.

| Type | Usage | Example |
| --- | --- | --- |
| `INTEGER` | Integer, number, quantity | `18`, `0` |
| `REAL` | Floating point numbers and measurements other than amounts | `98.5` |
| `TEXT` | String, name, email, date string | `'阿明'` |
| `BLOB` | Binary data (pictures, files) | Bytes |
| `NUMERIC` | Decimal value (SQLite often used for amounts) | `199.00` |

```sql
CREATE TABLE books (
  id     INTEGER PRIMARY KEY,
  title  TEXT    NOT NULL,
  price  NUMERIC NOT NULL CHECK (price >= 0),
  stock  INTEGER NOT NULL DEFAULT 0
);
```

`DEFAULT 0` means that if `stock` is not given when inserting data, 0 will be automatically filled in; `CHECK (price >= 0)` blocks negative prices.**Do not use `REAL` for precise comparison of amounts **. In practice, they are often stored as integers in units of "cents" or `DECIMAL`.

:::example[📝 Example 1：Create membership table]
**Question:** Create the `members` table, including `id` (integer primary key), `name` (not nullable), `email` (not nullable and unique), and `joined_at` (text date).

**Steps:**

1. `id INTEGER PRIMARY KEY` defines the primary key.
2. `name TEXT NOT NULL` disallows null values.
3. `email TEXT NOT NULL UNIQUE` avoids duplicate mailboxes; `joined_at TEXT` stores `YYYY-MM-DD`.

**Answer:** 

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  joined_at TEXT NOT NULL
);
```
:::

:::example[📝 Example 2：Select amount field type]
**Question:** The bookstore wants to store the price `19.99` and do an accurate sum. Should it choose `REAL` or `INTEGER`?

**Steps:**

1. Floating point numbers are represented in binary approximation, `0.1 + 0.2` may appear `0.30000000000000004`.
2. Convert the amount to whole points: `1999` represents 19.99 yuan, and the total is completely accurate.
3. Just divide it by 100 for formatting when displaying.

**Answer:** It is recommended to store integer "minutes" (`price_cents INTEGER`), or use a database that supports `DECIMAL` instead.
:::

:::try[🧪 Try It]
Create a `tasks` table: `id`, `title` (required), `done` (default 0), `created_at` (required), and insert a piece of data to verify whether the field restrictions are effective.
:::

:::key[🔑 Key Terms]
**CREATE TABLE **: SQL command used to define a new data table.** Data type (data type)**: The type of data that can be stored in the field, such as `INTEGER`, `TEXT`, `NUMERIC`.** DEFAULT **: The default value for field values ​​that are not specified when inserting.
:::

:::quiz[🧠 Quick Quiz 2-1]
**1. To store Boolean values such as "has it been completed", which type is commonly used in SQLite?**
- [x] INTEGER (0/1)
- [ ] BLOB
- [ ] ARRAY
- [ ] JSON

> Explanation: SQLite does not have an independent BOOLEAN type, and is actually represented by 0/1 of `INTEGER`.

**2. Which of the following restrictions ensures that there are no duplicate values in the same field?**
- [ ] NOT NULL
- [x] UNIQUE
- [ ] DEFAULT
- [ ] CHECK

> Explanation: `UNIQUE` requires field values to be unique within the table; `NOT NULL` only prohibits null values.

**3. What is the function of `price NUMERIC CHECK (price >= 0)`?**
- [ ] automatic sorting
- [x] Reject negative prices
- [ ] Automatically add 0
- [ ] index

> Explanation: ZZI47​​ZZ checks the conditions when writing, and rejects the data if it is not met.
:::

## 2-2 Primary keys, unique values, and NOT NULL

**PRIMARY KEY** is the ID of each column: the value must be unique and cannot be `NULL`. In SQLite, `INTEGER PRIMARY KEY` will also be automatically incremented, and this field can be omitted when inserting.

**NOT NULL** guarantees that the field must have a value;** UNIQUE** guarantees no duplication but allows `NULL` (depending on the database, SQLite allows multiple NULLs). The two roles are different:

| Limitation | Only? | Can be NULL? | How many tables can there be? |
| --- | --- | --- | --- |
| `PRIMARY KEY` | Yes | No | 1 (can be compounded with multiple columns) |
| `UNIQUE` | Yes | Usually | Multiple |
| `NOT NULL` | Not required | No | Multiple |

```sql
INSERT INTO members (name, email, joined_at)
VALUES ('阿明', 'ming@example.com', '2026-01-05');
-- id 未填，SQLite 自動給 1
```

:::warning[⚠️ Common Mistake]
Don't use "name" or "mobile phone number" as the primary key: names will be repeated and mobile phone numbers will change. The primary key should be a never-changing, system-managed number (surrogate key), such as `id`.
:::

:::example[📝 Example 1：Primary key auto-increment]
**Question:** Continuing from the `members` table, insert two pieces of data in sequence without giving `id`. What are the final `id`?

**Steps:**

1. The first `INSERT` omits `id`, and SQLite specifies `id = 1`.
2. The second `INSERT` omits `id`, and SQLite specifies `id = 2`.
3. Even if the 1st entry is deleted later, the newly inserted column will not necessarily reuse 1.

**Answer:** The `id` of the two data are 1 and 2 respectively.
:::

:::example[📝 Example 2：Prevent duplicate registration]
**Question:** Two users have registered with the same `email`. How can the database directly reject the second transaction?

**Steps:**

1. In the `email` field add `UNIQUE` (preferably also `NOT NULL`).
2. The second `INSERT` triggers the `UNIQUE constraint failed` error.
3. The program can catch this error and reply "This mailbox is already registered".

**Answer:** For `email`, set `NOT NULL UNIQUE`, and the uniqueness is guaranteed by the database instead of just relying on program checking.
:::

:::try[🧪 Try It]
Try inserting `price = -5` and omitting `title` data in the `books` table, observe the error message reported by the database, and explain which restriction is violated.
:::

:::key[🔑 Key Terms]
**PRIMARY KEY **: A unique and non-empty column identification field. There can only be one in a table.** NOT NULL **: Prohibits fields from storing null values.** UNIQUE **: Requires field values ​​to be non-duplicate.** Surrogate key **: A numbered primary key generated by the system that has nothing to do with actual meaning.
:::

:::quiz[🧠 Quick Quiz 2-2]
**1. How many primary keys can a data table have?**
- [x] Only 1 (can be composed of multiple columns to form a composite primary key)
- [ ] Up to 2
- [ ] Unlimited quantity
- [ ] Must be 3

> Explanation: There can only be one primary key, but multiple fields can be combined to form a composite primary key.

**2. What will happen if `INTEGER PRIMARY KEY` is not given a value when inserted in SQLite?**
- [ ] Report an error
- [x] Autofill incrementing integer
- [ ] Fill in NULL
- [ ] Fill in 0

> Explanation: This is SQLite's alias column (rowid alias) feature that automatically assigns unique increasing integers.

**3. How to declare "email cannot be empty and cannot be repeated"?**
- [ ] email TEXT PRIMARY KEY
- [x] email TEXT NOT NULL UNIQUE
- [ ] email TEXT DEFAULT NULL
- [ ] emailINTEGER

> Explanation: `NOT NULL` has a neutral value and `UNIQUE` has a repeat value. The combination of the two is most suitable for this kind of needs.
:::

## 2-3 Foreign keys and data integrity

**FOREIGN KEY** allows the database to actively check "whether the referenced data exists." In SQLite, foreign key checking is not enabled by default and must be executed first for each connection:

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE orders (
  id        INTEGER PRIMARY KEY,
  member_id INTEGER NOT NULL,
  total     NUMERIC NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);
```

From now on, if you try to insert `member_id = 999` but `members` does not have the 999 member, the database will reject it.**Referential integrity (referential integrity)** Therefore, it is checked by the database, and there is no need to rely on the program to write if judgments everywhere.

The foreign key can also specify the reaction when the parent data is deleted: `ON DELETE RESTRICT` (not allowed to be deleted), `ON DELETE CASCADE` (the child data is also deleted), `ON DELETE SET NULL` (the child field is set to NULL). Before deleting your membership, please consider whether you want to keep your historical orders.

:::example[📝 Example 1：Create foreign keys and test rejection]
**Question:** Create a `orders` table pointing to `members(id)`, open `PRAGMA foreign_keys = ON`, and then insert `member_id = 99`. What will happen?

**Steps:**

1. First perform the `PRAGMA foreign_keys = ON;` enablement check.
2. Create `orders` and declare `FOREIGN KEY (member_id) REFERENCES members(id)`.
3. If `members` does not have `id = 99`, `INSERT` will return `FOREIGN KEY constraint failed`.

**Answer:** The insert was rejected and the database successfully prevented the orphan order.
:::

:::example[📝 Example 2：Choose a deletion strategy]
**Question:** A member cancels his account, but accounting regulations require that order records be retained for five years. How should `ON DELETE` be set up?

**Steps:**

1. `CASCADE` will delete the order together and does not meet the retention requirements.
2. `SET NULL` will cause the order to lose membership and is not conducive to auditing.
3. Select `ON DELETE RESTRICT`, or use the "Deactivated Account" field instead of actually deleting the row.

**Answer:** Use `RESTRICT` and preserve historical data with soft delete (disable flag).
:::

:::try[🧪 Try It]
In the same database file, first insert a member, and then insert an order for him; then deliberately insert an order with a non-existent member number, and write down the error message.
:::

:::key[🔑 Key Terms]
**FOREIGN KEY **: Points to the field of the primary key of another table.** Referential integrity **: Ensure that the foreign key value must be found in the referenced table.** PRAGMA foreign_keys **: SQLite connection settings used to enable foreign key checking.
:::

:::quiz[🧠 Quick Quiz 2-3]
**1. SQLite To make foreign key restrictions take effect, which line should be executed after connecting?**
- [x] PRAGMA foreign_keys = ON;
- [ ] SET FOREIGN ON;
- [ ] ENABLE KEY;
- [ ] CHECK FOREIGN;

> Explanation: SQLite turns off foreign key checking by default, and `PRAGMA foreign_keys = ON;` must be executed for each connection.

**2. When you want to delete a member, his orders will also be deleted. What should I use?**
- [ ] ON DELETE RESTRICT
- [x] ON DELETE CASCADE
- [ ] ON DELETE IGNORE
- [ ] ON UPDATE NULL

> Explanation: `CASCADE` will also delete all child columns that refer to the parent column.

**3. Which of the following problems can foreign keys prevent?**
- [ ]  niemand visible information
- [x] Reference to non-existent parent data
- [ ] SQL syntax error
- [ ] Network disconnection

> Explanation: Foreign key checking blocks writes to non-existent parent columns, maintaining referential integrity.
:::

:::challenge[🔥 Challenge]
Design a "Society Registration" database: at least three tables (members, activities, registration records), write `CREATE TABLE`, including primary key, foreign key, `NOT NULL` and at least one `CHECK` restriction, and explain why the registration record table needs a composite primary key or unique restriction.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| DB Browser for SQLite | Graphical interface to check restrictions and foreign keys | Free | First choice for beginners in debugging |
| `sqlite3` CLI | Use `.schema` to view table creation statements | Free | Familiar commands |
| SQLite official documentation | Check types and restricted syntax | Free | Check when encountering syntax differences |
:::

:::exam[🏆 Chapter Exam：Chapter 2]
**1. What is the SQL command to create a data table?**
- [x] CREATE TABLE
- [ ] MAKE TABLE
- [ ] NEW TABLE
- [ ] ADD TABLE

> Explanation: The standard syntax is `CREATE TABLE 表名 (...)`.

**2. What is the difference between `NOT NULL` and `UNIQUE`?**
- [ ] exactly the same
- [x] The former prohibits null values, while the latter prohibits duplication.
- [ ] The former prohibits duplication, and the latter prohibits null values.
- [ ] Both are used only for primary keys

> Explanation: `NOT NULL` tube is empty value, `UNIQUE` tube is repeated, both can be used at the same time.

**3. Which of the following fields is best declared as `UNIQUE`?**
- [x] Member email
- [ ] Member city
- [ ] Order amount
- [ ] Product classification

> Explanation: email is used for login and contact and should not be repeated; the other fields may be the same.

**4. When declaring a foreign key in SQLite, which keyword is used to point to the parent table?**
- [ ] LINK TO
- [x] REFERENCES
- [ ] POINTS
- [ ] PARENT OF

> Explanation: The syntax is `FOREIGN KEY (欄位) REFERENCES 父表(主鍵)`.

**5. When will `CHECK (stock >= 0)` be checked?**
- [ ] Only when creating a table
- [x] Every time the column is inserted or updated
- [ ] Only when querying
- [ ] When the database is shut down

> Explanation: `CHECK` Limits validation conditions when writing (INSERT/UPDATE).

**6. What are the main risks of using `REAL` in the amount field?**
- [ ] Cannot sort
- [x] Floating point precision causes summation error
- [ ] Cannot set index
- [ ] Can only store integers

> Explanation: Floating point numbers cannot accurately represent all decimal places, and financial calculations should use integer points or DECIMAL instead.

**7. What is the effect of `ON DELETE CASCADE`?**
- [ ] Refuse to delete parent column
- [x] When the parent column is deleted, the child column is also deleted.
- [ ] Set subfield to NULL
- [ ] do nothing

> Explanation: CASCADE cascades deletes of child columns that reference the parent column.

**8. On Day 1, insert member id=1, on Day 2, insert id=2, on Day 3, delete id=1, on Day 4, insert another one without giving an id. Which id is most likely to be obtained?**
- [ ] 1
- [ ] 2
- [x] 3
- [ ] NULL

> Explanation: SQLite's INTEGER PRIMARY KEY usually takes the current maximum value plus one and does not reuse the deleted 1.

**9. "Primary key cannot be NULL" belongs to which type of integrity?**
- [x] Entity integrity
- [ ] referential integrity
- [ ] network integrity
- [ ] completeness of picture

> Explanation: The primary key being unique and non-null is called entity integrity.

**10. Teacher table and course table "One teacher can teach multiple courses, and one course has only one teacher". Where should the foreign key be placed?**
- [ ] teacher list
- [x] Curriculum
- [ ] Want both sides
- [ ] No foreign keys

> Explanation: The foreign key is placed on the "many" end, so `courses.teacher_id` points to `teachers.id`.
:::
