---
title: 'Data and tables: from life lists to relational models'
order: 1
level: 1
minutes: 18
summary: 'Understand data tables, fields, rows and primary keys, understand why data should be split into multiple tables, and prepare a SQLite practice environment.'
---

:::note[📌 Chapter Focus]
The database is not mysterious: it turns the lists in life into structured data tables. This chapter first establishes the four core vocabulary of "field, row, primary key, foreign key", and then executes the first query.
:::

## 1-1 What is a data table: fields, rows and grids

Have you ever organized the address book for your class? A piece of paper usually has fields such as "name, student number, phone number, email", and each line is for a classmate. This is exactly what a **table** looks like.

| Nouns | Life Metaphors | Database Terms | Examples |
| --- | --- | --- | --- |
| vertical column | table title | column (column / field) | `name`, `email` |
| Horizontal column | A classmate's information | Row (row/record) | Ming's record |
| One cell | A certain classmate’s phone number | Value (value) | `0912-345-678` |
| Unique number | Student number | Primary key | `S001` |

Data tables have two important characteristics:**the data type of each column is the same **, and ** each column represents the same thing **. Mixing "students" and "orders" in the same table will cause confusion in statistics and maintenance in the future.

```sql
-- 一張最簡單的會員表（註解以 -- 開頭）
id   name    city
--   ----    ----
1    阿明    臺北
2    小美    臺中
3    大雄    高雄
```

:::tip[💡 Tip]
How to judge "should this be a table?": Use one sentence to say what it represents, such as "one for each member" and "one for each order." If "and" appears in one sentence and describes two different things, it should be split into two tables.
:::

:::tip[💡 Tip]
It is recommended that the field names be in English lowercase and underlined, such as `member_id`, `created_at`, and avoid spaces and special symbols, which is the most worry-free when crossing databases.
:::

:::example[📝 Example 1：Identify fields and rows]
**Question:** How many columns and rows does the following address book have? `id / 姓名 / 電話` has three columns, the data are `(1, 阿明, 0912)` and `(2, 小美, 0933)`.

**Steps:**

1. Look straight at the title: `id`, `姓名`, `電話`, a total of 3 fields.
2. Horizontal number of data: Ming and Xiaomei each have one column, a total of 2 rows.
3. Each cell stores a single value. For example, Ming's phone number is `0912`.

**Answer:** 3 fields, 2 rows.
:::

:::example[📝 Example 2：Identify inappropriate table designs]
**Question:** A certain table has four columns: `姓名、電話、訂單編號、訂單金額`. If the same customer purchases three times, the three columns are repeated, and each part of the phone number is inconsistent. What's wrong?

**Steps:**

1. "Guest" and "order" are two different things, mixed in the same table.
2. Guest information (name, phone number) will be repeated with the number of orders, creating redundancy.
3. When modifying the phone number, multiple columns need to be modified, and it is easy to miss changes and become inconsistent.

**Answer:** It should be split into two tables: "Members" and "Orders". Orders use member numbers to refer to members.
:::

:::try[🧪 Try It]
Take a list you commonly use (e.g. to-do list, shopping list), write 4 column names, and mark which column can be used as a unique identifier.
:::

:::key[🔑 Key Terms]
**Data table (table)**: A two-dimensional structure that stores the same thing, consisting of fields and rows.** Column **: Defines a certain attribute and type of data.** Data row (row)**: a complete record.** Value **: The actual content of a column in a column.
:::

:::quiz[🧠 Quick Quiz 1-1]
**1. In the data table, what is called "all the information of a member"?**
- [ ] a field
- [x] a row of data
- [ ] a value
- [ ] a database

> Explanation: An entire horizontal row represents a complete record, called a row (row/record).

**2. Which of the following is the most appropriate primary key for the member data table?**
- [ ] name
- [ ] city
- [x] Member number
- [ ] Remarks

> Explanation: Names may be repeated and cities may change; member numbers are assigned by the system and are unique, making them most suitable as primary keys.

**3. What characteristics should the values in each column have in the same column?**
- [x] consistent type
- [ ] Length must be the same
- [ ] Not nullable
- [ ] Must be arranged from small to large

> Explanation: The data types of the same field are consistent (for example, they are all integers or both are dates); whether they can be empty and whether they are sorted are determined by restrictions and queries.
:::

## 1-2 Relational model: why it should be split into multiple tables

**Relational model** was proposed by E. F. Codd in 1970: the data is divided into multiple tables, and "keys" are used to establish relationships between tables, instead of stuffing all the information into one large table.

Taking a bookstore as an example, it can be divided into at least three tables:

| Data table | Primary key | Content | Association with other tables |
| --- | --- | --- | --- |
| `members` | `id` | Member name, phone number | One member can have multiple orders |
| `books` | `id` | Book title, author, pricing | A book can appear in multiple order details |
| `orders` | `id` | Member number, order time | `member_id` points to `members.id` |

`orders.member_id` is a **foreign key **: it refers to the primary key of another table, so that we do not have to copy the member's name and phone number repeatedly for each order. After disassembly, you only need to change the `members` column to change the phone number, and all orders will see the new phone number immediately.

This design solves four types of problems at the same time:**Less duplicate data **,** Modification is less error-prone **,** Queries are more flexible **, and ** Permissions can be divided according to tables **.

:::example[📝 Example 1：Use foreign keys to avoid duplication]
**Question:** Design "class-student" data. A student only belongs to one class, and there are many students in a class. How to disassemble the watch?

**Steps:**

1. Create `classes(id, name)`, `id` as the primary key.
2. Create `students(id, name, class_id)`, `class_id` is the foreign key pointing to `classes.id`.
3. When renaming the class, only change the `classes` column.

**Answer:** Split into two tables `classes` and `students`, and use `students.class_id` to establish a one-to-many relationship.
:::

:::example[📝 Example 2：Decide whether you should dismantle the watch again]
**Question:** Someone suggested putting "member's county and city of residence" together with "county and city population" into the `members` table. Do you agree?

**Steps:**

1. County and city population is an attribute of "county and city", not "member".
2. Each member of the same county or city will repeatedly store the same population, causing redundancy.
3. When updating the population, the member columns of all counties and cities must be updated.

**Answer:** Disapproved; `cities(code, name, population)` should be built separately, `members` only has `city_code`.
:::

:::try[🧪 Try It]
Draw the relationship between the three tables "Teacher-Course-Student": Which fields will be the primary keys? Which ones will be foreign keys? One teacher can teach multiple courses, and one course can have multiple students.
:::

:::key[🔑 Key Terms]
**Associative model **: A model that organizes data by associating multiple data tables with key values.** Foreign key **: A field pointing to the primary key of another table, used to establish a reference between tables.** One-to-many **: One parent data can correspond to multiple child data, for example, one member corresponds to multiple orders.
:::

:::quiz[🧠 Quick Quiz 1-2]
**1. What purpose are foreign keys usually used to achieve?**
- [ ] Speed up screen rendering
- [x] Reference data from another table and maintain the association
- [ ] Automatically compress files
- [ ] replace primary key

> Explanation: The foreign key stores the primary key value of the referenced table, allowing the data in the two tables to correspond, and can be combined with restrictions to ensure that the reference is valid.

**2. What is the main risk of repeatedly copying member addresses on every order?**
- [ ] Query slows down a bit
- [x] When a member moves, multiple columns need to be changed, which can lead to inconsistencies.
- [ ] Unable to use primary key
- [ ] Orders cannot be sorted

> Explanation: Duplicate storage causes update abnormalities: changing only some columns will cause the same member to have different addresses in new and old orders.

**3. In the relationship "one course has two teachers and one teacher teaches three courses", what is the base number?**
- [ ] One to one
- [ ] one to many
- [x] many to many
- [ ] It doesn't matter

> Explanation: Both sides can correspond to multiple transactions, so it is many-to-many and requires an intermediary table to record the matching.
:::

## 1-3 Prepare practice environment and tool recommendations

All SQL examples in this book are based on **SQLite **. It is a single file database and does not require server installation. Python has a built-in `sqlite3` module, which is most suitable for getting started.

Enter `sqlite3 demo.db` in the terminal to open it; or use Python to verify immediately:

```python
import sqlite3

conn = sqlite3.connect("demo.db")   # 不存在時會自動建立
cur = conn.cursor()
cur.execute("SELECT sqlite_version()")
print("SQLite", cur.fetchone()[0])
conn.close()
```

If you don’t want to install anything, you can also use the browser version of SQLite (such as SQLite Online) to paste SQL for execution. Once you're familiar with it, bring the same syntax to MySQL or PostgreSQL, with only the type names and a few functions different.

| Tools | Usage | Cost | Who it’s suitable for |
| --- | --- | --- | --- |
| `sqlite3` command line | Directly download SQL, import and export | Free | People who want to be familiar with commands |
| DB Browser for SQLite | Graphical interface for browsing and editing data tables | Free | Like WYSIWYG |
| Python `sqlite3` | Manipulating databases in programs | Built-in | People who learn Python |
| SQLite Online | No installation required, practice immediately in the browser | Free | Temporary practice and teaching |
| VS Code SQLite extension module | Preview query results in the editor | Free | People who have used VS Code |

:::example[📝 Example 1：Create the first database file]
**Question:** Write a Python program to create `club.db` and query the current SQLite version.

**Steps:**

1. `import sqlite3` loads the standard library.
2. `sqlite3.connect('club.db')` creates a connection. If the file does not exist, it will be created automatically.
3. Execute `SELECT sqlite_version()` and retrieve the result as `fetchone()[0]`.

**Answer:** As shown in the above equation code; after execution, you will see `club.db` in the current folder.
:::

:::example[📝 Example 2：Choose the right starter tool]
**Question:** Xiaomei has never used a terminal before. She just wants to see what the data table looks like and click on the information. Which tool should I recommend?

**Steps:**

1. The command line requires entering commands, which is difficult for complete novices.
2. DB Browser for SQLite provides a graphical interface for visually browsing data tables and executing SQL.
3. After you become proficient, you can gradually get into contact with the ZZI47​​ZZ command line.

**Answer:** DB Browser for SQLite is recommended, followed by the command line or Python.
:::

:::try[🧪 Try It]
Use any tool to create `practice.db`, execute `SELECT 1 + 1;`, and a confirmation of 2 is returned, indicating that the environment is ready.
:::

:::key[🔑 Key Terms]
**SQLite **: A lightweight, single-file, server-free relational database with built-in support for the Python standard library.** DBMS **: Database management system, software responsible for establishing, querying, and maintaining databases, such as SQLite, MySQL, and PostgreSQL.
:::

:::quiz[🧠 Quick Quiz 1-3]
**1. What’s the main reason why SQLite is the best way to get started?**
- [ ] Supports thousands of people writing at the same time
- [x] Single file, no server setup, and Python built-in
- [ ] Only text can be stored
- [ ] No SQL required

> Explanation: SQLite does not require a separate server, the connection is just a file, and it has a Python built-in module, with the lowest installation cost.

**2. Python To establish a SQLite connection, which module should be used?**
- [ ] sqlite
- [x] sqlite3
- [ ] db
- [ ] sqlserver

> Explanation: The Python standard library provides the `sqlite3` module (`import sqlite3`).

**3. Which of the following tools provides a graphical interface for browsing SQLite databases?**
- [x] DB Browser for SQLite
- [ ] git
- [ ] curl
- [ ] pytest

> Explanation: DB Browser for SQLite is a free graphical interface tool suitable for beginners to visually view data tables.
:::

:::challenge[🔥 Challenge]
Design a "Personal Book List" table by yourself: it should contain at least five columns: `id`, `title`, `author`, `status`, and `rating`. Write down the data types you think are appropriate, and think about which columns should be set as primary keys and which columns should not allow null values.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Cost | Who it’s suitable for |
| --- | --- | --- | --- |
| `sqlite3` command line | Directly download SQL, import and export | Free | People who want to be familiar with commands |
| DB Browser for SQLite | Graphical interface for browsing and editing data tables | Free | Like WYSIWYG |
| Python `sqlite3` | Operating databases in programs | Built-in | People who learn Python |
| SQLite Online | No installation required, practice immediately in the browser | Free | Temporary practice and teaching |
| VS Code SQLite extension module | Preview query results in the editor | Free | People who have used VS Code |
:::

:::exam[🏆 Chapter Exam：Chapter 1]
**1. In a data table, what is an entire horizontal row called?**
- [ ] field
- [x] Row
- [ ] primary key
- [ ] Index

> Explanation: The horizontal direction represents a record, called a row (row).

**2. Which of the following is not the basic unit of a relational database?**
- [ ] Data sheet
- [ ] field
- [ ] Row
- [x] slides

> Explanation: A slide is a unit of presentation software and has nothing to do with a relational database.

**3. What is the most important use of primary keys?**
- [ ] Make font larger
- [x] Uniquely identify each row
- [ ] Automatic backup
- [ ] sort screen

> Explanation: The value of the primary key must be unique within the table and not empty, and is used to accurately locate a column.

**4. Where do foreign key values usually come from?**
- [ ] Randomly generated
- [x] primary key of another table
- [ ] current time
- [ ] File size

> Explanation: Foreign keys refer to the primary keys of the referenced tables to establish relationships between tables.

**5. A member's name has appeared repeatedly in multiple orders. What kind of problems are most likely to cause?**
- [x] Update exception
- [ ] Insufficient screen resolution
- [ ] Unable to use UTF-8
- [ ] network delay

> Explanation: Duplicate data causes multiple changes to be made during modification, which is prone to inconsistency and is called update anomaly.

**6. What does the SQLite database usually look like on this machine?**
- [ ] a folder
- [x] a file
- [ ] a web page
- [ ] a thread

> Explanation: SQLite stores the entire database in a single file.

**7. In Python, which program opens a SQLite database named app.db?**
- [ ] sqlite.open('app.db')
- [x] sqlite3.connect('app.db')
- [ ] db.connect('app.db')
- [ ] connect.sqlite('app.db')

> Explanation: Use the `connect()` function of the standard library `sqlite3`.

**8. What kind of relationship does "One member can have multiple orders" belong to?**
- [ ] One to one
- [x] one to many
- [ ] many to many
- [ ] Not relevant

> Explanation: It is 1 when viewed from the member side and N when viewed from the order side, so it is one-to-many.

**9. Which of the following is suitable for storing "date of birth"?**
- [ ] TEXT and enter whatever you want
- [x] DATE / TEXT (ISO format YYYY-MM-DD)
- [ ] BLOB
- [ ] BOOLEAN

> Explanation: Dates should use DATE type or fixed ISO format strings for correct comparison and sorting.

**10. What design principle is violated by placing "county and city population" in each member's information column?**
- [x] Avoid duplication of data
- [ ] Use primary key
- [ ] index
- [ ] Write in batches

> Explanation: This will cause the same county and city population to appear repeatedly in multiple columns, and should be separated into county and city tables to reduce redundancy.
:::
