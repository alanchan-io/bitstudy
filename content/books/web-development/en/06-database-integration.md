---
title: 'Database Integration'
order: 6
level: 2
minutes: 23
summary: 'Understand why flat files fall short, learn how databases store and query data reliably, design tables with primary and foreign keys, perform safe reads, writes, and transactions from the backend, and eliminate SQL injection with parameterized queries.'
---

:::note[📌 Chapter Highlights]
Chapter 5's API handles requests and responses, yet every time the server restarts, user comments vanish—because data lived only in memory. This chapter connects your backend to real "memory": a database. You'll learn why flat text files fall short, model concepts into clean tables, safely run queries from the backend, and master preventing one of web history's most infamous vulnerabilities—SQL injection—by making parameterized queries second nature.
:::

## 6-1 Why Websites Need Databases

The simplest alternative—appending each comment to a plain text file—works briefly before hitting four walls:

| Pain Point | What Happens with Plain Files | How Databases Solve It |
| --- | --- | --- |
| Querying | Reads the entire file line by line | Locates matching rows fast with indexes |
| Concurrency | Simultaneous writes overwrite each other | Transactions and locks coordinate writes |
| Structure | Format relies on convention; typos corrupt data | Column types, required, and unique constraints enforce rules |
| Scale | Searching and editing slow to a crawl | Query optimizers and relations handle large datasets |

A **database** stores data **structurally, reliably, and efficiently over the long term**—rejecting bad types, blocking duplicates, and guaranteeing multi-step operations either all succeed or all cancel.

Databases come in two main families:

- **Relational databases**: Organize data into tables, columns, and relations queried via SQL (PostgreSQL, MySQL, SQLite). Ideal for members, orders, and articles.
- **Non-relational databases**: Store documents or key–value pairs (MongoDB, Redis). Useful for flexible schemas or ultra-fast reads/writes; Redis also excels at caching (Chapter 9).

For beginners, SQLite is ideal: a single file requiring no separate server, yet supporting full SQL and transactions. Moving later to PostgreSQL transfers nearly all concepts cleanly. Follow one key rule: **separate code from data**—keep code in Git where you can roll back freely, and keep data in the database backed up independently.

:::tip[💡 Quick Tip]
Pick a database based on scale: SQLite works great for prototypes and small single-server apps; high-concurrency multi-user writes favor PostgreSQL or MySQL. Master table design and SQL in SQLite first—switching later only swaps drivers and connection strings.
:::

:::warning[⚠️ Common Mistake]
Storing members in an in-memory JS array or overwriting one JSON file on disk. Arrays reset on restart; JSON files suffer "last write wins" data loss under concurrent requests. Anything that must persist belongs in a database.
:::

:::example[📝 Example 1: Deciding When You Need a Database]
**Problem**: Decide which of these require a database: (A) a company bio updated once a year; (B) a guestbook; (C) a live "users currently online" counter.

**Steps**:

1. (A) Identical for everyone and rarely changes → static file.
2. (B) Added by many users over time, must persist and be queried → database.
3. (C) Ephemeral number that doesn't need saving across restarts → memory or cache.

**Answer**: Only (B) needs a database—the criteria are long-term persistence and dynamic user/time-driven changes.
:::

:::example[📝 Example 2: Concurrent Write Risk]
**Problem**: Two users post comments simultaneously; the backend reads the text file, appends a line, and writes it back. What happens, and how does a database prevent it?

**Steps**:

1. Both read the same old snapshot (e.g., 10 comments).
2. Each appends one and writes back 11 comments—one comment gets silently overwritten ("lost update").
3. Databases coordinate concurrent writes via transactions and locking.

**Answer**: Flat files suffer lost updates; database concurrency control guarantees every write persists safely.
:::

:::quiz[🧠 Quiz 6-1]
**1. Which scenario best justifies using a database?**
- [x] Data must persist long term and be added/queried by multiple users
- [ ] A static paragraph that changes once a year
- [ ] Changing a button's color on hover

> Explanation: Persistent, multi-user read/write data belongs in a database.

**2. Two users writing simultaneously to the same plain text file risks:**
- [x] Later write overwriting the earlier one, losing data
- [ ] Automatic merging of both entries
- [ ] Automatic browser backups

> Explanation: Without concurrency control, flat-file writes suffer lost updates.

**3. Which statement about SQLite is accurate?**
- [x] Stores data in a single file with no extra server, great for learning and small apps
- [ ] Cannot execute SQL queries
- [ ] Only works with one programming language

> Explanation: SQLite is lightweight, embedded, and fully supports SQL and transactions.
:::

## 6-2 Basics of Table Design

Relational databases organize data into **tables** made of vertical **columns** and horizontal **rows**—like spreadsheets with strict rules.

| Term | Meaning | Example |
| --- | --- | --- |
| Primary key | Uniquely identifies every row; non-null and unique | User `id` |
| Foreign key | Points to another table's primary key to form a relation | Post `user_id` |
| Unique / Not Null | `UNIQUE` prevents duplicates; `NOT NULL` requires a value | Member `email`, post `title` |
| Index | Auxiliary structure accelerating lookups | Frequently searched `email` |

Choose column types carefully: `INTEGER` for whole numbers, `TEXT` for strings, `TIMESTAMP` for dates/times. Storing prices as text sorts `'100'` before `'20'`, and arbitrary date strings break chronological comparisons. Relations take three forms: **one-to-one**, **one-to-many** (foreign key goes on the "many" side), and **many-to-many** (uses an extra join table).

Example schema for the "Book Notes Sharing Site":

```sql
CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL);
CREATE TABLE posts (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL,
  book_title TEXT NOT NULL, content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id));
```

`posts` stores only `user_id` instead of repeating author names—changing a name updates just one row in `users`. That's **normalization**: store each fact once and link via foreign keys.

:::tip[💡 Quick Tip]
Before writing `CREATE TABLE`, sketch an entity-relationship diagram on paper: boxes for users, posts, comments; arrows for one-to-many or many-to-many. Foreign key placement and join tables jump right off the page.
:::

:::warning[⚠️ Common Mistake]
Using `email` or name as a primary key. Emails change and names repeat, forcing cascading updates across referencing tables. Always use a meaningless auto-generated `id`. Also remember SQLite disables foreign key checks by default—run `PRAGMA foreign_keys = ON`.
:::

:::example[📝 Example 1: Designing an Event Registration Join Table]
**Problem**: One user can register for many events, one event has many users, and no one may register twice for the same event. Design the join table.

**Steps**:

1. Start with `events(id, ...)` and `users(id, ...)`.
2. Add join table `registrations` holding foreign keys `event_id` and `user_id`.
3. Add composite unique constraint `UNIQUE (event_id, user_id)`.

**Answer**:

```sql
CREATE TABLE registrations (
  id INTEGER PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  UNIQUE (event_id, user_id)
);
```
:::

:::example[📝 Example 2: Spotting Schema Flaws]
**Problem**: A beginner designs `posts(id, author_name, author_email, title, content, tags)` stuffing comma-separated tags into `tags`. List three issues and fixes.

**Steps**:

1. Duplicated author data: ten posts repeat the same name/email ten times → extract `users` table and store `user_id`.
2. Comma-separated `tags`: hard to query "all Python posts" → extract `tags` and `post_tags` join table.
3. Missing constraints: `title` / `content` lack `NOT NULL`, and there is no `created_at` timestamp for sorting.

**Answer**: Split into `users`, `posts`, `tags`, and `post_tags` with foreign keys, `NOT NULL`, and timestamps so every cell holds one atomic value.
:::

:::quiz[🧠 Quiz 6-2]
**1. Which column uniquely identifies every row in a table?**
- [x] Primary key
- [ ] Foreign key
- [ ] Index

> Explanation: Primary keys are unique and non-null identifiers; foreign keys link tables, and indexes accelerate queries.

**2. "One author writes many posts; each post has one author." Where does the foreign key go?**
- [x] Posts table (the "many" side), storing `author_id`
- [ ] Authors table, storing all post titles
- [ ] Neither table

> Explanation: One-to-many places the foreign key on the "many" side to avoid repetition or multi-value columns.

**3. Why shouldn't `email` be a primary key?**
- [x] Emails can change, forcing updates across all referencing foreign keys
- [ ] Emails aren't text
- [ ] Databases forbid text primary keys

> Explanation: Primary keys should remain stable and meaningless, typically auto-generated integer `id`s.
:::

## 6-3 Reading and Writing from the Backend

With tables ready, hook the backend up to the database. Across languages, the flow is **connect → build SQL → bind parameters → handle results**:

| Operation | HTTP Method | SQL Statement | Example Endpoint |
| --- | --- | --- | --- |
| Create | POST | `INSERT INTO ...` | `POST /api/posts` |
| Read | GET | `SELECT ...` | `GET /api/posts` |
| Update | PATCH | `UPDATE ... SET ...` | `PATCH /api/posts/:id` |
| Delete | DELETE | `DELETE FROM ...` | `DELETE /api/posts/:id` |

Here is Node.js with `better-sqlite3`, using `?` placeholders to guard against SQL injection (next section):

```js
import Database from 'better-sqlite3';
const db = new Database('data/app.db');
db.pragma('foreign_keys = ON');
const listPosts = () => db.prepare('SELECT * FROM posts ORDER BY id DESC').all();
const getPost = (id) => db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
const createPost = ({ userId, bookTitle, content }) =>
  getPost(db.prepare('INSERT INTO posts (user_id, book_title, content) VALUES (?, ?, ?)')
    .run(userId, bookTitle, content).lastInsertRowid);
```

Routes validate input first, call `createPost`, and respond `201`. Multi-step writes belong inside a **transaction** ("all succeed or all cancel") so transfers never debit one account without crediting the other.

Two common production tools: **connection pools** reuse open connections under concurrency, and **ORMs** (like Prisma) map objects to SQL—though SQL still runs underneath, so injection rules still apply.

:::tip[💡 Quick Tip]
Isolate database queries inside a dedicated module (e.g., `posts.js`) so routes focus on validation, authorization, and HTTP responses. Swapping SQLite for PostgreSQL later edits only this layer.
:::

:::warning[⚠️ Common Mistake]
Returning raw database errors straight to the frontend hands attackers your schema blueprint. Log full errors on the server and return a generic message with the proper status code.
:::

:::example[📝 Example 1: Implementing an Update Endpoint]
**Problem**: Build `PATCH /api/posts/:id` updating `book_title` and `content`, validating neither is blank, returning 404 if missing, and 200 with updated data on success.

**Steps**:

1. Validate `bookTitle` and `content` are non-empty, else `400`.
2. Run `UPDATE` and inspect `changes`.
3. `changes === 0` means no row existed → `404`; otherwise return `getPost(id)`.

**Answer**:

```js
router.patch('/api/posts/:id', (req, res) => {
  const { bookTitle, content } = req.body;
  if (!bookTitle?.trim() || !content?.trim()) return res.status(400).json({ error: 'Fields cannot be empty' });
  const { changes } = db.prepare('UPDATE posts SET book_title = ?, content = ? WHERE id = ?')
    .run(bookTitle, content, req.params.id);
  if (!changes) return res.status(404).json({ error: 'Post not found' });
  res.json({ data: getPost(req.params.id) });
});
```
:::

:::example[📝 Example 2: Transaction for Stock Check + Order Creation]
**Problem**: Placing an order checks stock, decrements stock by 1, and inserts an order. Wrap all three in a transaction.

**Steps**:

1. Without a transaction, crashing after decrementing stock leaves stock missing with no order.
2. Transactions roll back everything if any step throws.

**Answer**:

```js
const placeOrder = db.transaction((productId, userId) => {
  const p = db.prepare('SELECT stock FROM products WHERE id = ?').get(productId);
  if (!p || p.stock < 1) throw new Error('Out of stock');
  db.prepare('UPDATE products SET stock = stock - 1 WHERE id = ?').run(productId);
  db.prepare('INSERT INTO orders (user_id, product_id) VALUES (?, ?)').run(userId, productId);
});
```
:::

:::quiz[🧠 Quiz 6-3]
**1. In `better-sqlite3`, how do you insert a row and read its generated primary key?**
- [x] `run()`, then read `lastInsertRowid`
- [ ] `all()`
- [ ] `get()`

> Explanation: `run()` executes writes returning `lastInsertRowid`; `all()` and `get()` read rows.

**2. Which mechanism prevents a transfer from debiting without crediting?**
- [x] Wrapping both writes in a single transaction
- [ ] Putting them in separate files
- [ ] Asking the user to refresh

> Explanation: Transactions guarantee all-or-nothing atomicity.

**3. How should the backend respond when a database error occurs?**
- [x] Log details server-side and return a generic error with proper status code
- [ ] Send raw SQL and table names to the browser
- [ ] Hang without responding

> Explanation: Raw SQL errors leak schema details and should stay strictly in server logs.
:::

## 6-4 Preventing SQL Injection

Suppose login code concatenates strings directly: `SELECT * FROM users WHERE email = '${email}'`. Entering `x' OR '1'='1'` makes `'1'='1'` always true, bypassing login—or worse, appending `; DELETE FROM users`. **SQL injection** happens when user input gets interpreted as executable SQL syntax instead of plain data.

The fundamental fix is **parameterized queries** (prepared statements): compile the SQL structure first, passing inputs separately as bound values so they are *never* parsed as syntax: `db.prepare('SELECT * FROM users WHERE email = ?').get(email)`.

| Defense Layer | Practice | Note |
| --- | --- | --- |
| Primary (Root fix) | Parameterized queries / prepared statements | Eliminates injection at the source |
| Secondary | Input validation & type checks | E.g., `id` must be a positive integer |
| Tertiary | Least-privilege database user | App account should lack `DROP TABLE` |

Blind spot: **not just `WHERE` clauses need protection**. Anywhere input enters SQL—`INSERT`, `UPDATE`, `LIMIT`, `ORDER BY`—requires care. Since column names in `ORDER BY` usually cannot use `?`, map them with an **allowlist**:

```js
const allowedSort = { newest: 'created_at DESC', title: 'book_title ASC' };
const orderBy = allowedSort[req.query.sort] ?? allowedSort.newest;
const rows = db.prepare(`SELECT * FROM posts ORDER BY ${orderBy}`).all();
```

:::tip[💡 Quick Tip]
Make it an iron rule: "Only `?` or named placeholders appear in SQL strings—never raw user input." Pass values via `.run()`, `.get()`, and `.all()` out of habit.
:::

:::warning[⚠️ Common Mistake]
Thinking stripping quotes on the frontend or manually escaping `'` makes SQL safe. Frontend filters are easily bypassed, and manual escaping misses edge cases. Only parameterized queries reliably stop injection across every query—login, search, sorting, and updates alike.
:::

:::example[📝 Example 1: Comment Truncation Bypass]
**Problem**: String-concatenated SQL `SELECT * FROM users WHERE email = '${email}'` logs in if any row matches. What happens with `admin@example.com' --`?

**Steps**:

1. `--` starts a SQL comment, silencing the rest of the query.
2. The password condition vanishes, granting passwordless access.
3. Parameterize with `?` and always verify a hashed password (Chapter 7).

**Answer**: Comments truncate queries in classic injection attacks; parameterized queries plus password hash verification close the hole completely.
:::

:::example[📝 Example 2: Hardening a Search Query]
**Problem**: Fix `SELECT * FROM posts WHERE book_title LIKE '%${keyword}%' ORDER BY ${sort}`.

**Steps**:

1. Bind `LIKE ?` with `` `%${keyword}%` ``.
2. Map `sort` through an allowlist.

**Answer**:

```js
const allowedSort = { newest: 'created_at DESC', title: 'book_title ASC' };
const orderBy = allowedSort[sort] ?? allowedSort.newest;
const rows = db.prepare(`SELECT * FROM posts WHERE book_title LIKE ? ORDER BY ${orderBy}`)
  .all(`%${keyword}%`);
```
:::

:::quiz[🧠 Quiz 6-4]
**1. What is the most fundamental defense against SQL injection?**
- [x] Parameterized queries, treating input strictly as data
- [ ] Stripping spaces on the frontend
- [ ] Hand-writing a quote-escaping function

> Explanation: Parameterization separates SQL structure from data so input cannot alter query syntax.

**2. When user input picks an `ORDER BY` column, what should you do?**
- [x] Map it through an allowlist of approved column names
- [ ] Concatenate it right after `ORDER BY`
- [ ] Uppercase it first

> Explanation: Column names cannot typically use `?`, so allowlists ensure only approved identifiers enter SQL.

**3. Which reflects database "least privilege"?**
- [x] App account only has read/write on needed tables—no `DROP TABLE` rights
- [ ] Sharing one admin account across all services
- [ ] Putting database passwords in the frontend

> Explanation: Limiting permissions contains blast radius if a bug ever occurs.
:::

:::try[🧪 Try It Yourself]
Create a local SQLite database with `users` and `posts` from Section 6-2, insert sample records, then write a script using `all()`, `get()`, and `run()`. Deliberately insert a book title containing a single quote (e.g., `It's a Wonderful Life`) and confirm parameterized queries store it cleanly with zero errors.
:::

:::challenge[🔥 Challenge]
Design the data model for your Chapter 10 project: sketch at least three related tables marking primary keys, foreign keys, required, and unique constraints; write the `CREATE TABLE` statements; and list five API endpoints noting SQL queries, transaction needs, and validation rules.
:::

:::key[🔑 Key Terms]
**Database**: Structured, reliable long-term storage and querying system. **Relational Database**: Tables + relations operated via SQL. **SQL**: Structured Query Language. **Table**: Collection of columns and rows. **Primary Key**: Unique row identifier. **Foreign Key**: Reference to another table's primary key. **Normalization**: Storing each fact once and linking via foreign keys. **CRUD**: Create, Read, Update, Delete. **Transaction**: All-or-nothing group of operations. **Connection Pool**: Reused database connections for efficiency. **ORM**: Object-relational mapper translating objects into SQL. **SQL Injection**: Vulnerability executing user input as SQL syntax. **Parameterized Query**: Separating SQL structure from data via placeholders. **Allowlist**: Validation strategy permitting only explicitly approved values.
:::

:::exam[🏆 Chapter 6 Exam]
**1. Which is NOT an advantage of databases over plain text files?**
- [x] No column rules needed; store any random format freely
- [ ] Accelerated lookup via indexes
- [ ] Safe concurrent writes via transactions

> Explanation: Structured rules (types, constraints) are precisely a core database strength.

**2. One author writes many posts; each post belongs to one author. Where does the foreign key go?**
- [x] Posts table (`author_id`)
- [ ] Authors table (`post_ids`)
- [ ] Neither

> Explanation: Foreign keys belong on the "many" side in one-to-many relations.

**3. What makes the best primary key?**
- [x] Auto-incrementing integer `id`
- [ ] Mutable email address
- [ ] Non-unique nickname

> Explanation: Primary keys must stay unique, non-null, and stable.

**4. Which constraint stops someone from registering twice for the same event?**
- [x] `UNIQUE (event_id, user_id)`
- [ ] `NOT NULL`
- [ ] `DEFAULT CURRENT_TIMESTAMP`

> Explanation: Composite unique constraint blocks duplicate pairs.

**5. In `better-sqlite3`, inserting a row and reading its new key uses:**
- [x] `run()` and `lastInsertRowid`
- [ ] `get()` and `changes`
- [ ] `all()` and `length`

> Explanation: `run()` executes writes and exposes `lastInsertRowid`.

**6. Guaranteeing debit and credit succeed together uses:**
- [x] Transactions
- [ ] Indexes
- [ ] Normalization

> Explanation: Transactions enforce all-or-nothing atomicity.

**7. The root cause of SQL injection is:**
- [x] Concatenating user input directly into SQL syntax
- [ ] Supporting UTF-8 column names
- [ ] Using POST forms

> Explanation: Mixing input and SQL structure lets data rewrite query logic.

**8. Most reliable defense against SQL injection:**
- [x] Parameterized queries binding inputs as parameters
- [ ] Stripping quotes on the frontend
- [ ] Hiding error messages alone

> Explanation: Parameterization stops injection at the source.

**9. Handling dynamic `ORDER BY` column names from users requires:**
- [x] Allowlisting approved column names
- [ ] Direct string concatenation
- [ ] Uppercasing input

> Explanation: Allowlists guarantee only pre-approved column identifiers are interpolated.

**10. Proper backend response to database errors:**
- [x] Log details server-side; return generic message + status code
- [ ] Return full SQL and table names to browser
- [ ] Print database passwords for bug reports

> Explanation: Hiding raw errors prevents leaking schema details.
:::
