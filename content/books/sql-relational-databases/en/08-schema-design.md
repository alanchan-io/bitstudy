---
title: 'Table Design and Normalization'
order: 8
level: 2
minutes: 22
summary: 'Learn to draw an ER diagram from requirements and turn it into tables: one-to-one, one-to-many, many-to-many and junction tables; understand first to third normal form and when to denormalise; and the naming, type, money and date conventions designers actually use.'
---

:::note[📌 Chapter overview]
The previous chapters were about using tables that already exist. This chapter moves you to the designer's chair: how to get tables out of a set of requirements, how to split them so nothing repeats, what "normalization" means, and the naming and type conventions you'll use in practice.
:::

## 8-1 From requirements to tables: ER diagrams and entities

The first step in database design isn't opening the computer — it's **reading the requirements**. Suppose the boss says: "I want an online bookstore that records which books there are, which categories there are, which members there are, and who bought what book and when."

### Finding nouns, verbs and relationships

| Sentence | Nouns (entities) | Verbs (relationships) |
| --- | --- | --- |
| which books there are | book | — |
| which categories there are | category | — |
| which members there are | customer | — |
| who bought what book, and when | order, order item | a customer "places" an order; an order "contains" books |

An **entity** is a "thing" we want to record — usually the star of one table. An **attribute** is a characteristic of the thing (title, price), which is a column. A **relationship** is expressed with primary and foreign keys.

### The ER diagram (entity–relationship diagram)

An ER diagram is a drawing for discussing a design: boxes for entities, lines for relationships:

```text
+------------+       +--------+       +-------------+       +------------+
| categories | 1   N | books  | 1   N | order_items | N   1 |  orders    |
| id (PK)    |------>| id (PK)|------>| id (PK)     |<------| id (PK)    |
| name       |       | title  |       | order_id(FK)|       | customer_id|
+------------+       | ...    |       | book_id(FK) |       | ordered_at |
                     +--------+       +-------------+       +------------+
                                                                   | N
                                                                   |
                                                                 1 |
                                                           +--------------+
                                                           |  customers   |
                                                           |  id (PK)     |
                                                           |  name        |
                                                           +--------------+
```

It reads: "one category has **many** books; one order has **many** line items; each line item belongs to **one** book; one customer has **many** orders."

### The four steps of design

1. **Find the entities**: give every "thing we need to record" its own table.
2. **List the attributes**: which columns does this table need? What data type is each?
3. **Choose the primary key**: every table needs a unique identifier (usually called `id`).
4. **Draw the relationships**: for one-to-many put the foreign key on the "many" side; for many-to-many open a junction table (next section).

:::tip[💡 Tip]
When designing, write the tables on paper first and draw arrows for "who points to whom". If you find two tables pointing at each other, it usually means one direction would be better off with a junction table (for example, "orders and books" are connected through `order_items`).
:::

:::warning[⚠️ Common mistake]
**Cramming everything into one table** is the most common design mistake. For example, putting both the order and the book lines in `orders`: "order 1 bought A and B" written as one cell of text. That's hard to query, impossible to calculate with, and adding a third book means rewriting every query. The right move is to split into `orders` and `order_items`.
:::

:::example[📝 Example 1: Entities for a library lending system]
**Question**: List the entities and attributes a "library lending system" might need (at least three tables).

**Steps**:

1. Nouns: book, member, loan.
2. Attributes: books have a title and author; members have a name and phone; loans have a borrow date and a return date.
3. Relationships: one member can borrow many books; one book can be borrowed many times, each time a loan record.

**Answer**: Three tables `books`, `members`, `loans`; `loans` has two foreign keys, `book_id` and `member_id`, pointing at books and members.
:::

:::example[📝 Example 2: Turning a sentence into tables]
**Question**: "Each employee belongs to one department, and each department has one manager." Which tables do you need, and where do the foreign keys go?

**Steps**:

1. Entities: employee, department.
2. "An employee belongs to a department" → one-to-many → `employees` gets a `department_id` foreign key.
3. "A department has a manager" → the manager is also an employee → `departments` can have a `manager_id` (pointing at `employees.id`).

**Answer**: Two tables, `employees` and `departments`; `employees.department_id` points at `departments.id`, and `departments.manager_id` points at `employees.id`.
:::

:::try[🧪 Try it]
Visit a favourite restaurant or café: design an ER diagram for its ordering system, writing at least 3 entities, 3 attributes each and the relationships between them.
:::

:::key[🔑 Key terms]
**Entity**: a "thing" to record, usually one table. **Attribute**: a characteristic of an entity — a column. **Relationship**: how entities relate. **ER diagram**: a design drawing showing entities and relationships.
:::

:::quiz[🧠 Quiz 8-1]
**1. In an ER diagram, what does an "entity" usually correspond to in a database?**
- [x] A table
- [ ] A column
- [ ] A row

> Explanation: An entity is a "thing to record", so it's a table; attributes are the columns.

**2. "One customer has many orders" is what kind of relationship?**
- [x] One-to-many
- [ ] One-to-one
- [ ] Many-to-many

> Explanation: One customer corresponds to many orders, and each order belongs to one customer — one-to-many.

**3. In "students choose courses", one student can take many courses and one course has many students. What kind of relationship is that?**
- [x] Many-to-many
- [ ] One-to-one
- [ ] One-to-many

> Explanation: Both sides are "many", so you need a junction table (the enrolment table).
:::

## 8-2 Normalization: removing duplication and anomalies

Suppose we don't split anything and put all the data into one big table `orders_flat`:

| order_id | customer_name | customer_phone | book_title | book_price | author_name | quantity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 王小明 | 0912-000-001 | 程式設計的第一步 | 420 | 陳育德 | 1 |
| 1 | 王小明 | 0912-000-001 | 深夜書店 | 360 | 吳佩珊 | 2 |
| 2 | 林雅婷 | 0923-000-002 | 小資理財術 | 380 | 王俊傑 | 1 |

Three problems show up:

- **Update anomaly**: when 王小明 moves and changes phone number, two rows have to change; miss one and they disagree.
- **Insert anomaly**: you want to add a new book before anyone orders it, but there's nowhere to put it (no `order_id`).
- **Delete anomaly**: delete the last order and the fact that "this book was written by 陳育德" disappears with it.

**Normalization** is the step-by-step splitting of tables to remove these problems. The first three forms are the ones you meet most:

### First normal form (1NF)

**Every column holds only one "indivisible" value**; you can't stuff several values into one cell.

- ❌ `tags` = `'程式, 入門'` (two tags crammed together)
- ✅ split into a separate junction table `book_tags` (shown in the next section)

### Second normal form (2NF)

**Already in 1NF, and every non-key column must depend on the whole primary key**, not just part of it.

For example, if `order_items` had a primary key `(order_id, book_id)` and you put `book_title` in it, the title depends only on `book_id` (half the key) → violates 2NF. The fix is to leave titles in the `books` table.

### Third normal form (3NF)

**Already in 2NF, and no non-key column may depend on another non-key column** (no "A decides B").

For example, an employee table with `employee_id`, `department_id` and `department_name`: `department_name` depends on `department_id`, not on `employee_id` → it should become its own `departments` table.

```text
違反 3NF：
employees(employee_id, name, department_id, department_name)

符合 3NF：
employees(employee_id, name, department_id)
departments(department_id, name)
```

### A saying for normalization

> "**Every column holds one value** (1NF), **every column belongs to the whole key** (2NF), **every column only talks about itself** (3NF)."

### When to denormalize

Normalization is not an absolute truth. **Denormalization** is the deliberate keeping of some duplication in exchange for query speed or historical accuracy. Example: our `order_items` stores `unit_price` (the price at the time of ordering). It's a different thing from `books.price` (the price now): after a price rise, old orders still show the price they were bought at. That's a **deliberately kept** column, not a design error.

| Situation | Suggestion |
| --- | --- |
| Small database, data changes frequently | Normalize first |
| Many report queries, every JOIN is slow | Consider denormalizing (or add indexes, build good VIEWs) |
| Need to keep "the price or state at the time" | Keep a snapshot column (such as `unit_price`) |

:::tip[💡 Tip]
To check for 3NF, ask of each non-key column: "who is this column describing?" If the answer is "another column", it's time to split the table. For example `department_name` describes the department, not the employee.
:::

:::warning[⚠️ Common mistake]
Treating "performance is bad so merge the two tables" as the first option. Performance usually comes from **indexes** (Chapter 9), not from sacrificing correctness. Normalize first, measure performance, then consider denormalizing — that's the steadier order.
:::

:::example[📝 Example 1: Find the duplicated data]
**Question**: A `students` table stores `student_id`, `name`, `class_id`, `class_name` and `teacher_name` together. What's wrong with this table?

**Steps**:

1. `class_name` and `teacher_name` depend only on `class_id`, not on `student_id` → violates 3NF.
2. If a class's teacher changes, every student in that class has to be updated — easy to miss one.
3. Split out a `classes` table (`class_id`, `class_name`, `teacher_name`) and leave only `class_id` in `students`.

**Answer**: It violates third normal form (a transitive dependency); split into `students` and `classes`.
:::

:::example[📝 Example 2: Which columns are deliberately not split?]
**Question**: `order_items` stores both `book_id` and `unit_price`. Is that duplicated data?

**Steps**:

1. `unit_price` is "the price at the moment of ordering", which may differ from `books.price` (today's list price).
2. If you relied only on `books.price`, a price increase would change the amount of old orders, and the accounts would be wrong.
3. So `unit_price` is a necessary historical snapshot — a deliberate denormalization.

**Answer**: It's not a design error but a necessary column that preserves the historical price.
:::

:::try[🧪 Try it]
Take a spreadsheet you use and look for a column that repeats the same value on every row (for example every row naming the same department). Use the 3NF idea to decide which table it should move to.
:::

:::key[🔑 Key terms]
**Normalization**: splitting tables to remove duplication and anomalies. **1NF**: one value per cell. **2NF**: non-key columns depend on the whole primary key. **3NF**: non-key columns don't depend on other non-key columns. **Denormalization**: deliberately keeping duplication for speed or history.
:::

:::quiz[🧠 Quiz 8-2]
**1. Writing "several tags" as one column `'程式, 入門'` violates which normal form?**
- [x] First normal form (1NF)
- [ ] Third normal form (3NF)
- [ ] ACID

> Explanation: Several values in one cell violate 1NF; they belong in a separate junction table.

**2. In `employees(employee_id, name, department_id, department_name)`, what problem does `department_name` cause?**
- [x] It violates 3NF: `department_name` depends on `department_id`
- [ ] It violates 1NF: the column holds several values
- [ ] No problem at all

> Explanation: A non-key column depending on another non-key column is a transitive dependency — a 3NF problem.

**3. What is the main reason `order_items` keeps `unit_price`?**
- [x] To keep the price at the time of ordering so later price changes don't alter historical accounts
- [ ] To make queries faster
- [ ] Because databases can't JOIN

> Explanation: It's a deliberate denormalization that preserves a historical snapshot.
:::

## 8-3 One-to-many and many-to-many: junction tables and composite keys

### One-to-many: the foreign key goes on the "many" side

We've already seen it: `orders.customer_id` points at `customers.id`. **The foreign key always goes on the "many" side.** That way a customer's details are stored only once.

### Many-to-many: a junction table is needed

If a book can have several tags and a tag can be stuck on several books, both sides are "many". Then you move the foreign keys into a new junction table:

```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE book_tags (
  book_id INTEGER NOT NULL REFERENCES books(id),
  tag_id INTEGER NOT NULL REFERENCES tags(id),
  PRIMARY KEY (book_id, tag_id)
);
```

The `book_tags` junction table holds only the two foreign keys and has no `id` of its own; instead the pair `(book_id, tag_id)` together forms the primary key. That's called a **composite primary key**, and it also guarantees "the same book can't get the same tag twice".

Let's add some tags:

```sql
INSERT INTO tags (name) VALUES ('程式'), ('入門'), ('資料');

INSERT INTO book_tags (book_id, tag_id) VALUES
  (1, 1), (1, 2), (2, 1), (2, 3), (11, 1), (11, 2), (11, 3);
```

To list a book's tags you need to join three tables:

```sql
SELECT b.title, t.name AS tag
FROM books b
JOIN book_tags bt ON bt.book_id = b.id
JOIN tags t ON t.id = bt.tag_id
WHERE b.id = 11
ORDER BY t.name;
```

```text
title                | tag
Python 資料分析入門 | 入門
Python 資料分析入門 | 程式
Python 資料分析入門 | 資料
```

The other way round, count how many books each tag is on:

```sql
SELECT t.name, COUNT(*) AS books
FROM tags t
JOIN book_tags bt ON bt.tag_id = t.id
GROUP BY t.id
ORDER BY books DESC, t.name;
```

```text
name | books
程式 | 3
入門 | 2
資料 | 2
```

### One-to-one: uncommon but useful

For example, a member's "personal details" might contain very sensitive columns (an ID number), so they can live in a separate table linked by the same `id`. One-to-one is usually for splitting off data that is "rarely queried, sensitive, or very large".

### When the junction table is the main table

Our `order_items` is really a junction table too: it connects `orders` and `books`, but each line item also has to record `quantity` and `unit_price`, so it has its own `id` primary key. **If a junction table has attributes of its own, it should have its own primary key**; if it's just a plain pairing, a composite key is usual.

:::tip[💡 Tip]
Junction tables are conventionally named "tableA_tableB" (`book_tags`, `student_courses`). If you often look things up from the other side, add another index on the junction table (for example `CREATE INDEX idx_book_tags_tag ON book_tags(tag_id);`) — Chapter 9 covers indexes.
:::

:::warning[⚠️ Common mistake]
Cramming many-to-many into a column: `books.tags = '程式,入門,資料'`. Then to find "all books tagged 『資料』" you can only use `LIKE '%資料%'` — slow and error-prone (for example "資料庫" matches too). Always use a junction table for many-to-many.
:::

:::example[📝 Example 1: Design the student–course junction table]
**Question**: You have `students(id, name)` and `courses(id, title)`. Write the SQL to create the "student enrolment" junction table.

**Steps**:

1. Name the junction table `enrollments`.
2. Columns: `student_id` points at `students(id)`, `course_id` points at `courses(id)`.
3. Composite primary key `(student_id, course_id)` prevents signing up for the same course twice.

**Answer**:

```sql
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  PRIMARY KEY (student_id, course_id)
);
```
:::

:::example[📝 Example 2: Query all courses of one student]
**Question**: Join `enrollments` to `courses` to list all course titles for `student_id = 1`.

**Steps**:

1. `enrollments e JOIN courses c ON c.id = e.course_id`.
2. Filter with `WHERE e.student_id = 1`.
3. Show `c.title`.

**Answer**:

```text
SELECT c.title
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.student_id = 1;
```

(This query refers to the `students` / `courses` / `enrollments` tables designed in Example 1, not the Bookish Bookstore database; to run it for real, create those three tables yourself first.)
:::

:::try[🧪 Try it]
In this chapter's `book_tags` table, add a duplicate `(book_id, tag_id)` row and see what error you get (hint: the `PRIMARY KEY` or `UNIQUE` constraint). Afterwards remember to drop the test tables `book_tags` and `tags` so they don't affect later chapters.
:::

:::key[🔑 Key terms]
**Junction table**: the bridge for a many-to-many relationship, holding two foreign keys (with attributes optionally). **Composite primary key**: a primary key made of two or more columns. **One-to-one**: two tables matched by the same primary key. **`order_items`**: a junction table that carries attributes.
:::

:::quiz[🧠 Quiz 8-3]
**1. Students and courses are many-to-many. How should you design it?**
- [x] Add a junction table (for example `enrollments`) with `student_id` and `course_id`
- [ ] Add a `courses` column to `students` holding the list of courses
- [ ] Add a `students` column to `courses`

> Explanation: Many-to-many needs a junction table; squeezing a list into a column violates 1NF.

**2. `book_tags` uses `(book_id, tag_id)` as its primary key. What is that called?**
- [x] Composite primary key
- [ ] Foreign key
- [ ] Surrogate key

> Explanation: A primary key made of two or more columns is a composite primary key.

**3. In a one-to-many relationship, where should the foreign key go?**
- [x] On the "many" side
- [ ] On the "one" side
- [ ] In a separate junction table

> Explanation: For example, one customer has many orders, so `customer_id` goes in `orders`.
:::

## 8-4 Design practice: naming, types and time

Good table design is more than normalization; it also includes lots of details that make a schema "readable and changeable by you and by others".

### Naming conventions

| Item | Convention | Examples |
| --- | --- | --- |
| Tables | lowercase, plural, snake_case | `books`, `order_items` |
| Columns | lowercase, snake_case | `published_year` |
| Primary key | `id` (or `table_id`) | `id` |
| Foreign key | singular table name `_id` | `customer_id`, `book_id` |
| Boolean | starts with `is_` or `has_` | `is_active` |
| Time | `_at` (a point in time) or `_date` (a date) | `ordered_at`, `birth_date` |
| Index | `idx_table_column` | `idx_orders_customer` |

### Choosing data types

| Data | Recommended type | Why |
| --- | --- | --- |
| Money | An integer (in the smallest unit) or `NUMERIC(10,2)` | Avoids `REAL` floating-point error (for example `0.1 + 0.2` ≠ `0.3`) |
| Dates | Text `YYYY-MM-DD` (SQLite) or `DATE` / `TIMESTAMP` | A consistent format sorts and compares correctly |
| Timestamps | Store UTC (for example `2024-01-03T08:30:00Z`) | Multiple time zones stay sane |
| Booleans | `INTEGER` 0 / 1 (SQLite has no BOOLEAN type) | Easy to store and compare |
| Enumerations (status) | Text + `CHECK`, or a lookup table | Prevents typos while staying readable |
| Long text | `TEXT` | No length limit |

### Choosing a primary key: integer vs UUID

- **Auto-incrementing integer (`INTEGER PRIMARY KEY`)**: simple, short, fast — this book's choice.
- **UUID**: globally unique, doesn't leak how much data you have, suits distributed systems (merging data from several databases). The downsides: longer, and larger indexes. SQLite can store a UUID as `TEXT`.

### Handling status columns

`orders.status` uses `TEXT`. Valid values are `pending`, `completed`, `cancelled` and so on; better to add a `CHECK` restriction:

```text
status TEXT NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'completed', 'cancelled'))
```

Then typos (`completd`) are rejected outright by the database.

### A design checklist

1. Does every table have a clear primary key?
2. Does every foreign key point to the right table?
3. Is any column storing a comma-separated list (violating 1NF)?
4. Is any duplicated data still waiting to be split out (2NF, 3NF)?
5. Do money, dates and status have consistent formats and constraints?
6. Could someone else make sense of the table and column names?

:::tip[💡 Tip]
While you're starting out, write your ideas down as `CREATE TABLE` statements, then stuff in a few real rows to test them. A design that looks lovely on paper might stumble only when you fill in real data — "wait, a book has two authors, where do they go?" Catching that early beats fixing it after launch.
:::

:::warning[⚠️ Common mistake]
Storing money as `REAL`: in floating point `0.1 + 0.2` is `0.30000000000000004`, and over time the amounts stop adding up. Store money as an integer (the smallest unit — cents, or whole dollars if you don't need cents) or an exact `NUMERIC`. Also, don't use non-English words as column names (such as `價格`); tools and other programming languages find them a headache.
:::

:::example[📝 Example 1: Choose a type for each column]
**Question**: Which type for each column? ① product price (whole dollars) ② order time ③ whether it has been paid ④ order status (pending / paid / cancelled).

**Steps**:

1. Whole-number money → `INTEGER` (use `NUMERIC` if you need cents).
2. A point in time → ISO 8601 text (SQLite) or `TIMESTAMP`.
3. Whether paid → `INTEGER`, 0 or 1, column name `is_paid`.
4. Status → `TEXT` plus `CHECK (status IN (...))`.

**Answer**: ① `INTEGER` ② `TEXT` (ISO 8601) or `TIMESTAMP` ③ `INTEGER` 0 / 1 ④ `TEXT` with `CHECK`.
:::

:::example[📝 Example 2: Fix the names]
**Question**: Someone designed columns `BookName`, `customerID` and `publish_year`. Rename them consistently following this chapter's conventions.

**Steps**:

1. Lowercase snake_case throughout: `BookName` → `book_name`.
2. `customerID` → `customer_id`.
3. `publish_year` → `published_year` (consistent tense, clearer meaning).

**Answer**: `book_name`, `customer_id`, `published_year`.
:::

:::try[🧪 Try it]
Design three tables for a "personal budgeting app" (accounts, categories, transactions), writing each table's columns, types, primary key and foreign keys, and check whether they satisfy the first three normal forms.
:::

:::key[🔑 Key terms]
**Naming conventions**: lowercase snake_case, plural table names, foreign keys named after the singular table plus `_id`. **Money types**: integer or `NUMERIC`, never `REAL`. **ISO 8601**: the `YYYY-MM-DDTHH:MM:SSZ` time format. **UTC**: Coordinated Universal Time — the recommended way to store timestamps.
:::

:::quiz[🧠 Quiz 8-4]
**1. Why is `REAL` not recommended for a money column?**
- [x] Floating-point numbers introduce error
- [ ] `REAL` can't store large numbers
- [ ] `REAL` only stores integers

> Explanation: Floating point can't represent many decimals exactly (0.1, for example), so money should use an integer or `NUMERIC`.

**2. What is the common naming convention for a boolean (yes/no) column?**
- [x] A name starting with `is_` or `has_`, such as `is_active` or `has_paid`
- [ ] `active_bool`
- [ ] A Chinese name

> Explanation: Boolean columns usually start with `is_` or `has_`, so you can tell at a glance it's a boolean.

**3. To restrict `orders.status` to only `pending`, `completed` and `cancelled`, what should you use?**
- [x] `CHECK (status IN ('pending', 'completed', 'cancelled'))`
- [ ] Check it only in program code
- [ ] `NOT NULL`

> Explanation: A `CHECK` constraint restricts the legal values of a column.

**4. In what time zone should a timestamp column be stored?**
- [x] UTC
- [ ] Each user's own time zone
- [ ] It doesn't matter

> Explanation: Store UTC and convert to the user's time zone for display — that's least likely to go wrong.
:::

:::challenge[🔥 Challenge]
A school wants a "club activities" system: students can join several clubs, each club has several activities, and each activity needs one supervising teacher. Draw (in text) the tables and relationships, point out which are one-to-many and which are many-to-many, and write the `CREATE TABLE` statements for the three key tables (with primary keys, foreign keys and constraints).
:::

:::exam[🏆 Chapter 8 test]
**1. In an ER diagram, an entity usually corresponds to?**
- [x] A table
- [ ] A column
- [ ] An index

> Explanation: An entity is a table; an attribute corresponds to a column.

**2. "One customer has many orders" is what relationship?**
- [x] One-to-many
- [ ] One-to-one
- [ ] Many-to-many

> Explanation: One on one side and many on the other — that's one-to-many.

**3. How should a many-to-many relationship be stored in a database?**
- [x] Create a junction table holding two foreign keys
- [ ] Add a column holding a list to one of the tables
- [ ] Leave it and query with `LIKE`

> Explanation: A junction table turns many-to-many into two one-to-many relationships, avoiding duplication and string queries.

**4. Putting two or more values in one cell violates which normal form?**
- [x] 1NF
- [ ] 2NF
- [ ] 3NF

> Explanation: 1NF requires one indivisible value per column.

**5. What is wrong with `employees(employee_id, name, department_id, department_name)`?**
- [x] `department_name` depends on `department_id`, violating 3NF
- [ ] There is no primary key
- [ ] It violates 1NF

> Explanation: A non-key column depending on another non-key column is the transitive dependency 3NF deals with.

**6. When does a junction table need its own `id` primary key?**
- [x] When it has attributes of its own to record (for example `quantity`, `unit_price`)
- [ ] Never
- [ ] Only in a one-to-one relationship

> Explanation: A table like `order_items` has quantity and unit price, so it needs its own primary key.

**7. Which money type is the least recommended?**
- [x] `REAL`
- [ ] `INTEGER` (in whole dollars)
- [ ] `NUMERIC`

> Explanation: `REAL` is floating point, so money calculations pick up error.

**8. Which of these column names best follows this book's conventions?**
- [ ] `CustomerID`
- [x] `customer_id`
- [ ] `cust_id`

> Explanation: This book's convention is lowercase snake_case, with foreign keys named from the singular table plus `_id`.

**9. Which of these is a "deliberate denormalization"?**
- [x] `order_items` storing the `unit_price` at the time of ordering
- [ ] Forgetting to set up a foreign key
- [ ] Storing the customer's name in `orders`

> Explanation: Keeping the price at the time is for historical accuracy and is deliberate; storing a name in an order is usually a design slip.

**10. From the table design checklist, which item should be handled first?**
- [x] Every table has a clear primary key
- [ ] Column names should be uppercase
- [ ] Every column should allow NULL

> Explanation: The primary key is the foundation of a relational table; everything else builds on it.
:::
