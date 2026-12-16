---
title: 'What Is a Database? From Spreadsheets to Tables'
order: 1
level: 2
minutes: 22
summary: 'The basic ideas behind databases and relational tables: tables, columns, rows, primary keys and foreign keys, the roles of the DBMS and SQL — plus getting your practice environment ready and writing your first query.'
---

:::note[📌 Chapter overview]
A database is a tool for storing and querying data in an organised way. This chapter skips complicated syntax for now: we will get the core terms clear — table, column, row, primary key, foreign key, SQL — then set up our practice environment and write your first query.
:::

## 1-1 What is a database? Why not just use a spreadsheet?

**A database is an organised place to store data.** The contacts list on your phone, a convenience store's member records, your school's grade system, an online shop's order history — all of them are backed by databases.

Before databases existed, people commonly used **spreadsheets** (Excel, Google Sheets). Spreadsheets are great: you can type, calculate and draw charts. But in certain situations they run into clear limits:

| Situation | The trouble with a spreadsheet | How a database handles it |
| --- | --- | --- |
| Two people editing the same file at once | They overwrite each other; versions get messy | Many users can read and write at the same time without overwriting one another |
| Tens of thousands or millions of rows | Slow to open, easy to freeze | Built for large amounts of data; queries stay fast |
| "Find the members in Taipei who spent more than 5,000 last year" | You have to write complicated formulas or filter by hand | One SQL query does it |
| The same bit of data repeated in many places | Easy to miss an edit; values end up inconsistent | Store the data in one place and refer to it by number elsewhere |
| Who can see it and who can change it | Coarse permissions; often you share the whole file | You can restrict what each account can view and edit |
| A power cut or a program crash halfway through | The data may be only half written | Transactions guarantee all-or-nothing changes |

The simplest way to think about it: **a spreadsheet is a tool for people to look at and calculate with; a database is a tool for programs to store and query.**

This doesn't mean spreadsheets are useless. For a twenty-person event list or a month of household spending, a spreadsheet is still a good choice. But once the data has to be kept for a long time, shared by many people, and queried over and over by programs, it's time for a database.

:::tip[💡 Tip]
To decide whether you need a database, ask three questions: will this data be used by **many people** at once? Will it **keep growing** and be **queried** often? Must edits **never go wrong**? If any answer is yes, it's worth considering a database.
:::

:::warning[⚠️ Common mistake]
The most common misconception is thinking a database is just "an Excel file". A database is not one big sheet in a file; it is a data store managed by a **database management system** (DBMS), where several programs can query and update it at the same time.
:::

:::example[📝 Example 1: Spreadsheet or database?]
**Question**: A-Ming works part-time at a small bookstore, and his boss asks him to record each customer's orders. There are currently 30 customers and about 10 orders a day, and the boss opens the file himself each day. Should they use a spreadsheet or a database for now?

**Steps**:

1. Few people are involved right now (only the boss and A-Ming), and there aren't many orders per day → low concurrency needs.
2. The data is small: ten rows a day, only a few hundred rows after a month or two → a spreadsheet handles it easily.
3. But keep this in mind: if orders grow and several clerks need to enter them at the same time, it's time to move to a database.

**Answer**: Use a spreadsheet for now; move to a database later if the workload grows, several people edit at once, or you need report queries.
:::

:::example[📝 Example 2: The advantages of a database]
**Question**: A website's member data used to live in one Excel file, and recently "the same member appeared in two places with different birthdays". Which limitation of a spreadsheet is this? How could a database improve it?

**Steps**:

1. The same member's details were copied to two places — that is **duplication (redundancy)**.
2. When updating, only one of them was changed, so the two records disagree.
3. A database can use a "member ID" as the unique identifier; all orders store just that ID, so birthdays are never duplicated all over the place.

**Answer**: This is the "duplicated data that becomes inconsistent on edits" limitation; a database improves it by managing the data centrally and referring to it by ID.
:::

:::try[🧪 Try it]
Think of three services you used today (for example a convenience store membership card, your school grade system, a food delivery app). For each, write one reason it "definitely needs a database" — for example, some record gets updated concurrently, or only certain people may see it.
:::

:::key[🔑 Key terms]
**Database**: an organised place to store data, managed by a database management system. **Database management system (DBMS)**: software that manages databases, such as SQLite, MySQL or PostgreSQL. **Data duplication (redundancy)**: the same data stored in several places. **Concurrency**: several users using the same data at the same time.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of these situations is best handled by switching to a database instead of a spreadsheet?**
- [ ] A fifteen-person event list you edit at home
- [x] Hundreds of clerks entering orders at the same time, with the data growing continuously
- [ ] Adding up a month of pocket money

> Explanation: Large volumes, many simultaneous users and long-term growth are exactly what databases are for; a list and a sum you handle yourself are easier in a spreadsheet.

**2. What is the best solution to the "duplicated data" problem common in spreadsheets?**
- [x] Store the data in one place and let other tables refer to it by ID
- [ ] Change every copy each time you edit
- [ ] Make more copies of the sheet so nothing is lost

> Explanation: Duplication is what database design tries to avoid; referring to centrally-stored data by ID means one edit keeps everything consistent.

**3. Which statement about a "database" is correct?**
- [ ] A database is just another name for an Excel file
- [ ] A database can only be used by one person
- [x] A database is managed by a database management system, so several programs can query and update it at the same time

> Explanation: A database is the software system plus the data it stores, managed by a DBMS and supporting simultaneous access.
:::

## 1-2 Tables, columns and relationships

The most common kind of database today is called a **relational database**. Its idea is simple: **data lives in tables**, and tables refer to each other by ID.

First, a table called `books`:

| id | title | author | price |
| --- | --- | --- | --- |
| 1 | 程式設計的第一步 | 陳育德 | 420 |
| 2 | SQL 實戰手冊 | 林佳蓉 | 560 |
| 3 | 資料庫原理入門 | 黃建宏 | 480 |

Remember these terms — we will use them for the rest of the book:

| Term | Meaning | In the example above |
| --- | --- | --- |
| Table | One whole table, storing one kind of thing | `books` (books) |
| Column | One "upright" column in the table; each has a name and a data type | `title`, `author`, `price` |
| Row | One "horizontal" row in the table, representing one record | `2 \| SQL 實戰手冊 \| ...` |
| Primary key | The **unique identifier** of each row; it cannot repeat | `id` |
| Foreign key | A column that points to another table's primary key, creating a relationship | `customer_id` in the orders table |

**Primary keys** are one of the most important design decisions in a table. Each row's `id` is different, so we can use `id` to find exactly one book. Names can repeat and prices can repeat, so don't use them as the primary key.

**Foreign keys** create relationships between two tables. For example the `orders` table stores only the customer's ID, `customer_id`, instead of repeating the customer's name and address:

| id | customer_id | ordered_at | status |
| --- | --- | --- | --- |
| 1 | 1 | 2023-01-10 | completed |
| 2 | 2 | 2023-02-05 | completed |

If you don't know the name of the customer on order 1, take `customer_id = 1` to the `customers` table and look up the row where `id = 1`. This kind of relationship — **one order belongs to one customer, and one customer can have many orders** — is called a one-to-many relationship.

```text
customers                    orders
+----+---------+             +----+-------------+
| id | name    |             | id | customer_id |
+----+---------+             +----+-------------+
|  1 | 王小明  | <---------- |  1 |     1       |
|  2 | 林雅婷  |             |  2 |     2       |
+----+---------+             +----+-------------+
         一位客人              多筆訂單
```

:::tip[💡 Tip]
When designing a table, first ask yourself: **can the value in this column uniquely identify a row?** If the answer is no, it's not a good primary key. Adding an auto-numbered `id` column to the table is usually the most reliable approach.
:::

:::warning[⚠️ Common mistake]
Don't use "name" or "phone number" as the primary key: names easily repeat, phone numbers change, and either might be typed wrongly. **A primary key should never be a value that gets edited.**
:::

:::example[📝 Example 1: Which column makes a good primary key?]
**Question**: A student table has the columns `Name`, `Birthday`, `Class`, `Student ID` and `Seat Number`. Which column is the best primary key?

**Steps**:

1. Names can repeat (two "Wang Xiaoming" in the same class is not impossible).
2. Birthday and class repeat, and seat numbers are unique only within a class but restart when students change class or seats are renumbered.
3. A student ID is a unique number the school assigns permanently to each student — it doesn't repeat and doesn't change over time.

**Answer**: `Student ID` is the best primary key.
:::

:::example[📝 Example 2: Where does the foreign key go?]
**Question**: A library system has two kinds of data: "readers" and "loan records". Which table should hold the foreign key, and what should the column be called?

**Steps**:

1. One reader can have many loan records, and each loan record belongs to one reader → one-to-many.
2. In a one-to-many relationship, the foreign key goes on the "many" side — the loan records.
3. Add a `reader_id` column to the loan records table, storing the `id` from the readers table.

**Answer**: The foreign key goes in the loan records table, named `reader_id`, holding the `id` of the readers table.
:::

:::try[🧪 Try it]
Design a table for "convenience store member data": write the column names (for example `member_id`, `name`, `phone`) and point out which column is the primary key.
:::

:::key[🔑 Key terms]
**Relational database**: data stored in tables, linked by primary and foreign keys. **Table**: a grid storing one kind of data. **Column**: one upright field in a table. **Row**: one record in a table. **Primary key**: the column that uniquely identifies each row. **Foreign key**: a column pointing to another table's primary key. **One-to-many relationship**: one A corresponds to many Bs, and each B stores A's ID.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which of the following columns is the best primary key for an employee table?**
- [ ] Name
- [x] Employee number
- [ ] Phone number

> Explanation: The employee number is a unique value the company assigns permanently; names can repeat and phone numbers can change, so neither is stable.

**2. In a one-to-many relationship, where should the foreign key go?**
- [ ] Always on the "one" side
- [ ] A copy of the pointer on both sides
- [x] On the "many" side, pointing to the primary key of the "one" side

> Explanation: For example, one customer has many orders; each order storing `customer_id` is enough to express the relationship.

**3. What does one row in a table represent?**
- [ ] The name of a column
- [x] One record, such as all the details of one customer
- [ ] The database's file name

> Explanation: Columns are fields and rows are records; one row is one complete record.
:::

## 1-3 Database management systems and SQL

A **database management system (DBMS)** is software that manages databases. You give the DBMS commands; it reads and writes data, checks formats, manages permissions and handles simultaneous access. Common systems include:

| System | Characteristics | Typical uses |
| --- | --- | --- |
| **SQLite** | The whole database is one file; no install, no account | Learning, mobile apps, desktop programs, small websites |
| **MySQL / MariaDB** | Free, easy to set up, big community | Website back ends, all kinds of services |
| **PostgreSQL** | Full-featured, standards-compliant, supports many advanced functions | Websites and services that need complex queries |
| **SQL Server** | Microsoft's commercial product | Enterprise internal systems, Windows environments |
| **Oracle Database** | Large commercial database | Large systems in finance, telecom and so on |

This book's exercises **mainly use SQLite**: it comes built into browsers and Python, needs no server, and the SQL you learn works in MySQL and PostgreSQL too (the three share almost all of their SQL; only a few functions and bits of syntax differ, and this book will point those out).

**SQL** (Structured Query Language) is how we talk to a relational database. SQL statements fall into several categories:

| Category | Full name | What it does | Typical statements |
| --- | --- | --- | --- |
| DQL | Data Query Language | Queries data | `SELECT` |
| DML | Data Manipulation Language | Inserts, updates, deletes data | `INSERT`, `UPDATE`, `DELETE` |
| DDL | Data Definition Language | Creates, alters, drops tables | `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE` |
| TCL | Transaction Control Language | Controls transactions | `BEGIN`, `COMMIT`, `ROLLBACK` |
| DCL | Data Control Language | Manages permissions | `GRANT`, `REVOKE` |

A few conventions for writing SQL:

- **Keywords are not case-sensitive**: `SELECT`, `select` and `Select` are the same. This book writes keywords in capitals for readability.
- **End each statement with a semicolon `;`**: it marks the end of the statement. Database tools often run several statements at once, so the semicolon can't be left out.
- **Strings use single quotes**: `'SQL 實戰手冊'`. Some databases accept double quotes, but the standard is single quotes.
- **Comments**: `-- a single-line comment` (two hyphens), or `/* a multi-line comment */`.

:::tip[💡 Tip]
When writing SQL, get into the habit of **one clause per line**: put `SELECT`, `FROM`, `WHERE`… each on its own indented line. When a statement gets long, the structure is obvious at a glance and errors are easier to find.
:::

:::warning[⚠️ Common mistake]
SQL strings need **single quotes**. Written with double quotes, `SELECT * FROM books WHERE title = "SQL 實戰手冊";` often works in MySQL, but in standard SQL and SQLite the double quotes may be read as a **column name** — it returns nothing without raising an error, which is very confusing.
:::

:::example[📝 Example 1: Classify the SQL statement]
**Question**: Which category does each of these belong to? ① `SELECT title FROM books;` ② `DELETE FROM orders WHERE id = 5;` ③ `CREATE TABLE authors (...);`

**Steps**:

1. `SELECT` queries data → DQL.
2. `DELETE` removes data from a table → DML.
3. `CREATE TABLE` creates the structure of a table → DDL.

**Answer**: ① DQL ② DML ③ DDL.
:::

:::example[📝 Example 2: Read a SQL statement]
**Question**: In your own words, say what this SQL statement does:
`SELECT title, price FROM books WHERE price > 400 ORDER BY price DESC;`

**Steps**:

1. `SELECT title, price`: I only want the `title` and `price` columns.
2. `FROM books`: the data comes from the `books` table.
3. `WHERE price > 400`: keep only books costing more than 400.
4. `ORDER BY price DESC`: sort from the highest price to the lowest.

**Answer**: From the `books` table, find the books priced above 400, show only the title and price, and sort them from highest price to lowest.
:::

:::try[🧪 Try it]
Read the SQL above aloud, then write an English draft of "find the books cheaper than 300, show only the title, and sort by title alphabetically" (you don't have to get the syntax right yet). The next chapter teaches you the correct version.
:::

:::key[🔑 Key terms]
**DBMS (database management system)**: software that manages databases. **SQL**: Structured Query Language, used to talk to relational databases. **SQLite**: a lightweight, file-based database that needs no installation. **DQL / DML / DDL / TCL / DCL**: the five categories of SQL statements. **Comment**: explanatory text starting with `--` that the database does not run.
:::

:::quiz[🧠 Quiz 1-3]
**1. Which category of SQL does `INSERT INTO customers ...` belong to?**
- [ ] DDL
- [x] DML
- [ ] DCL

> Explanation: `INSERT` adds data, which is Data Manipulation Language (DML); creating a table is DDL.

**2. Which of these SQL statements is the most standard and readable?**
- [x] `SELECT title FROM books WHERE price > 400;`
- [ ] `select title from books where title = "abc"`
- [ ] `SELECT * BOOKS`

> Explanation: Uppercase keywords, single quotes for strings and a closing semicolon are the standard style; `SELECT * BOOKS` is missing `FROM` and is invalid syntax anyway.

**3. Which symbol starts a comment in SQL?**
- [ ] `#`
- [x] `--`
- [ ] `//`

> Explanation: The standard single-line SQL comment starts with `--`; multi-line comments are `/* ... */`.
:::

## 1-4 Set up your practice environment: the first query

Practising SQL takes only two things: a database file and a tool that can run SQL. Pick one of these three:

| Tool | How to get it | Good for |
| --- | --- | --- |
| **DB Browser for SQLite** | Free download and install (graphical interface) | The main tool used in this book; what you see is what you get |
| Online SQLite in a browser | Search for "SQLite online" | When you can't install software |
| The `sqlite3` command line | For people who already have SQLite | Advanced, optional |

### Your first query

In DB Browser for SQLite, create a new database file (say `practice.db`), switch to the **Execute SQL** tab, paste the code below and press Run:

```sql
CREATE TABLE greetings (
  id INTEGER PRIMARY KEY,
  message TEXT NOT NULL
);

INSERT INTO greetings (message) VALUES ('Hello, SQL!');

SELECT * FROM greetings;
```

The result looks like this:

```text
id | message
1  | Hello, SQL!
```

Three short statements already do three things: `CREATE TABLE` creates a table, `INSERT` adds a row, and `SELECT * FROM greetings` shows the whole table.

**`*` means "all columns"**: `SELECT * FROM greetings` means "show every column of the `greetings` table".

### The sample database used in this book

Starting in Chapter 2, the book uses a small database for "**Bookish Bookstore**" throughout, with five tables:

```text
categories ──< books ──< order_items >── orders >── customers
```

| Table | What it stores | Primary key | Foreign keys |
| --- | --- | --- | --- |
| `categories` | Book categories | `id` | none |
| `books` | Book details | `id` | `category_id` → `categories.id` |
| `customers` | Member details | `id` | none |
| `orders` | Orders | `id` | `customer_id` → `customers.id` |
| `order_items` | Order line items | `id` | `order_id` → `orders.id`, `book_id` → `books.id` |

Chapter 2 builds these tables step by step. What you need to know now is: **every SQL statement from here on can be copied into your own database and actually run.**

:::tip[💡 Tip]
In the **Execute SQL** tab of DB Browser for SQLite, you can select a single statement with the mouse and press Run so that only the selected statement executes. To reset the whole database to a clean state, delete the database file and start again (or restore from the backup you made). Saving a copy of the file before each practice session is the simplest kind of backup.
:::

:::warning[⚠️ Common mistake]
The four mistakes beginners make most often:

1. **Forgetting the semicolon**: `SELECT * FROM books` without a closing semicolon leaves some tools waiting for you to finish typing.
2. **Wrong quotes**: strings need single quotes `'text'`; numbers need no quotes.
3. **Misspelling a column name**: `SELECT tilte FROM books;` gives `no such column: tilte`. Check the table structure letter by letter.
4. **Ignoring a failed run**: database error messages usually name the problem column or keyword — read the whole message, then fix it.
:::

:::example[📝 Example 1: Read an error message]
**Question**: After running a statement, the database answers `Error: no such table: books`. What could be wrong, and what should you do?

**Steps**:

1. The error message says it can't find a table called books.
2. Either the table hasn't been created yet, or you connected to an empty database file.
3. First check that the database file you have open is the right one, then run the `CREATE TABLE books ...` statement from Chapter 2.

**Answer**: The database you're connected to has no `books` table; confirm the database file, then create the table before querying.
:::

:::example[📝 Example 2: Fix a broken SQL statement]
**Question**: Ah-Hua wrote `SELECT tilte, price FROM books WHERE price > 400` and got `no such column: tilte`. Where's the mistake?

**Steps**:

1. The error message says the column `tilte` doesn't exist.
2. The correct column name in `books` is `title`; Ah-Hua typed `tilte` by mistake.
3. Change it to `SELECT title, price FROM books WHERE price > 400;`.

**Answer**: The column name is misspelled; it should be `title`.
:::

:::try[🧪 Try it]
In your own database, create a `todo` table with the columns `id`, `task` and `done`, add two to-do rows, and query them back. If you're unsure of the types, try `TEXT` and `INTEGER` for now — Chapter 2 explains them fully.
:::

:::key[🔑 Key terms]
**Database file**: in SQLite, one `.db` file is one complete database. **Query**: a statement that asks the database for data. **`SELECT *`**: show every column of the table. **Bookish Bookstore database**: the five sample tables used throughout this book.
:::

:::quiz[🧠 Quiz 1-4]
**1. Which of these is an advantage of SQLite?**
- [x] The whole database is one file and no server needs to be installed
- [ ] Only one person can use it at a time
- [ ] You must be connected to the internet to query it

> Explanation: SQLite is a file-based database with no install and no accounts — very convenient for practice and small projects.

**2. In `SELECT * FROM greetings;`, what does `*` stand for?**
- [x] All columns
- [ ] All tables
- [ ] The number of rows

> Explanation: `*` is a wildcard meaning "every column"; to show only some columns, list them one by one.

**3. When running SQL you see `no such column: tilte`. What is the most likely meaning?**
- [x] There is no column called `tilte` — probably a typo
- [ ] The database is corrupted
- [ ] The computer has run out of memory

> Explanation: `no such column` means the column can't be found; usually checking the table structure and fixing the spelling is all it takes.
:::

:::challenge[🔥 Challenge]
Your family wants a recipe collection. Each recipe has a name, an author and a number of servings; each recipe contains several ingredients, and each ingredient has a name, an amount and a unit. In words, write which tables you would need, which columns each table has, which column is the primary key and where the foreign keys go. (No need to write real SQL yet — Chapters 2 and 5 will teach you.)
:::

:::exam[🏆 Chapter 1 test]
**1. Which of the following is an advantage of a database over a spreadsheet?**
- [x] It supports many people accessing it at once and queries over large amounts of data
- [ ] It can draw tables in more colours
- [ ] Its files are always smaller

> Explanation: A database's strengths are concurrency, large data volumes and precise queries; colours and layout are a spreadsheet's strengths.

**2. What is the column that uniquely identifies every row of a table called?**
- [x] Primary key
- [ ] Column
- [ ] Foreign key

> Explanation: A primary key is unique — usually an auto-numbered `id`.

**3. In "one order belongs to one customer", `customer_id` sits in the `orders` table. What is it?**
- [x] A foreign key
- [ ] A primary key
- [ ] An index

> Explanation: `customer_id` points to the primary key of `customers`, so it is a foreign key.

**4. Which category of SQL does `DELETE FROM orders WHERE id = 5;` belong to?**
- [x] DML
- [ ] DDL
- [ ] DCL

> Explanation: `DELETE` changes data content, so it belongs to Data Manipulation Language, DML.

**5. Which category of SQL does `CREATE TABLE ...` belong to?**
- [x] DDL
- [ ] DML
- [ ] TCL

> Explanation: Statements that create, alter or drop table structures are DDL.

**6. Which of these SQL statements writes a string most correctly?**
- [x] `SELECT * FROM books WHERE title = 'SQL 實戰手冊';`
- [ ] `SELECT * FROM books WHERE title = "SQL 實戰手冊";`
- [ ] `SELECT * FROM books WHERE title = SQL 實戰手冊;`

> Explanation: A string needs single quotes around it and a semicolon at the end; the third option has no quotes at all.

**7. Which symbol starts a single-line comment in SQL?**
- [x] `--`
- [ ] `#`
- [ ] `//`

> Explanation: Standard SQL single-line comments start with `--`; multi-line comments are `/* ... */`.

**8. In SQLite, what is a database?**
- [x] A `.db` file
- [ ] A paper table
- [ ] A browser tab

> Explanation: SQLite is file-based: one database file holds all the tables.

**9. In the relational design of `customers` and `orders`, why not store the customer's name directly in `orders`?**
- [x] To avoid duplicated data — a name change only needs one edit in `customers`
- [ ] Because databases can't store Chinese characters
- [ ] Because names are too long

> Explanation: Referring to data by ID avoids redundancy and avoids inconsistencies when something is edited.

**10. After finishing this chapter, what is the most sensible next step?**
- [x] Create tables and add data so you can query them
- [ ] Delete the database
- [ ] Uninstall the database management system

> Explanation: You need tables and data before you can query anything; Chapter 2 shows you how to create tables and insert data.
:::
