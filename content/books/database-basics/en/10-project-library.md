---
title: 'Practical project: Design and query the book lending database'
order: 10
level: 2
minutes: 26
summary: 'From requirements to creating tables, importing data and ten practical queries, we will completely walk through the design process of the book lending system.'
---

:::note[📌 Chapter Focus]
The building blocks of the previous nine chapters are assembled into a complete work in this chapter: you will design the "Bit Library" book lending database and use SQL to answer questions that librarians encounter every day.
:::

## 10-1 Requirements inventory and data sheet design

**Requirements **: Readers can borrow multiple books, and each book can only be borrowed by one reader at a time; librarians must record the loan date, due date and return date, and can check overdue and popular books.

Find four core tables from nouns:

| Data table | Primary key | Important fields | Association |
| --- | --- | --- | --- |
| `readers` | `id` | `name`, `email UNIQUE` | One-to-many → `loans` |
| `books` | `id` | `title`, `author`, `isbn UNIQUE`, `copies` | One to many → `loans` |
| `loans` | `id` | `reader_id`, `book_id`, `borrowed_at`, `due_at`, `returned_at` | Many to one → the two tables above |
| `book_copies` | `id` | `book_id`, `barcode UNIQUE`, `status` | One to many → `loans` |

If there are multiple books with the same name in the library, a more rigorous approach is to remove `book_copies` (physical collection), and `loans` refers to `copy_id` instead of `book_id`, so that we can accurately know "which book has been borrowed." This project first uses `books` to record the total number of volumes in the collection, and `loans` to record borrowing events, keeping the entry burden moderate and extending the challenges.

:::example[📝 Example 1：Determine foreign keys and restrictions]
**Question:** `loans` What foreign keys and restrictions should be in place to avoid "non-existent readers borrowing books" and "the return date is earlier than the lending date"?

**Steps:**

1. `reader_id INTEGER NOT NULL` refers to `readers(id)`; `book_id` refers to `books(id)`.
2. `borrowed_at TEXT NOT NULL`, `due_at TEXT NOT NULL`.
3. Add `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` to prevent unreasonable return dates.

**Answer:** Use two foreign keys + check restrictions to allow the database to reject unreasonable data.
:::

:::example[📝 Example 2：Determine whether an intermediary table is needed]
**Question:** Are readers and books "many-to-many"? Why can `loans` itself be considered an intermediary table?

**Steps:**

1. One reader can borrow multiple books, and one book can be borrowed by different readers successively → many-to-many.
2. `loans` holds the foreign keys at both ends of `reader_id` and `book_id`, which is in line with the role of the intermediary table.
3. It also has more relationship attributes such as `borrowed_at` and `due_at`.

**Answer:** `loans` is an intermediary table with time attributes, which breaks down the many-to-many relationship between readers and books.
:::

:::try[🧪 Try It]
Add `categories(id, name)` and ZZI47​​ZZ to this project, write the modified `CREATE TABLE`, and explain that this is a several-to-several relationship.
:::

:::key[🔑 Key Terms]
**Demand-oriented design **: First find entities, fields and associations from business terms and rules.** Intermediary table role **: The borrowing record table simultaneously records the foreign keys and borrowing time at both ends, which is a natural implementation of many-to-many.
:::

:::quiz[🧠 Quick Quiz 10-1]
**1. Is `loans.reader_id` in the data model?**
- [ ] primary key
- [x] foreign key
- [ ] unique index
- [ ] Alias

> Explanation: It refers to `readers.id` and is used to indicate which reader borrowed the book.

**2. "A book can only be borrowed by one reader at a time" What kind of design support is most suitable?**
- [ ] Delete books table
- [x] With holdings copy status or only valid borrowing limit
- [ ] Put all book titles in the same column
- [ ] Cancel foreign key

> Explanation: It is necessary to be able to distinguish physical copies or limit the same copy to only one unreturned loan at the same time.

**3. Which situation is allowed by `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)`?**
- [x] Not returned yet
- [ ] The return date is earlier than the loan date
- [ ] Return date required
- [ ] Lending date is NULL

> Explanation: `returned_at IS NULL` means it has not been returned yet and complies with the restrictions; if filled in, it cannot be earlier than the loan date.
:::

## 10-2 Create data tables and fill in sample data

Turn the design into executable SQL (turn on foreign key checking first):

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE readers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn TEXT NOT NULL UNIQUE,
  copies INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 0)
);

CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  reader_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  borrowed_at TEXT NOT NULL,
  due_at TEXT NOT NULL,
  returned_at TEXT,
  FOREIGN KEY (reader_id) REFERENCES readers(id),
  FOREIGN KEY (book_id) REFERENCES books(id),
  CHECK (returned_at IS NULL OR returned_at >= borrowed_at)
);
```

Then use batch `INSERT` to create three readers, four books and five borrowing records, and you can start practicing query. Dates are always in ISO format `YYYY-MM-DD`, and the string comparison order is consistent with the time order.

:::example[📝 Example 1：Fill in seed information]
**Question:** Write the SQL that inserts readers A Ming (ming@example.com) and Xiao Mei (mei@example.com), and insert a book of "Introduction to SQL".

**Steps:**

1. `INSERT INTO readers (name, email) VALUES ('阿明', 'ming@example.com'), ('小美', 'mei@example.com');`
2. `INSERT INTO books (title, author, isbn, copies) VALUES ('SQL 入門', '陳老師', '978-000-000-001', 3);`
3. Omit the primary key to let SQLite automatically number it, and refer to it later with `id` or `email`.

**Answer:** For example, the above two batch INSERTs can be verified with `SELECT * FROM readers;` and `SELECT * FROM books;`.
:::

:::example[📝 Example 2：Insert a loan and check limits]
**Question:** Ming (`id=1`) borrowed "Introduction to SQL" (`id=1`) today `2026-12-01` and should return it on `2026-12-15` but has not yet returned it.

**Steps:**

1. `INSERT INTO loans (reader_id, book_id, borrowed_at, due_at) VALUES (1, 1, '2026-12-01', '2026-12-15');`.
2. `returned_at` is omitted and automatically NULL.
3. If the non-existent `reader_id = 99` is used instead, the foreign key check will reject the write.

**Answer:** A borrowing record of `returned_at IS NULL` was successfully added.
:::

:::try[🧪 Try It]
Save the table creation statement in this section as `library.sql`, use `sqlite3 library.db < library.sql` to create the database, and then insert at least 3 readers, 5 books, and 8 borrowing records by yourself.
:::

:::key[🔑 Key Terms]
**Seed data **: A small amount of demonstration data placed in advance for development and testing.** ISO date format **: `YYYY-MM-DD`, dictionary order is time order, which is convenient for comparison and sorting.
:::

:::quiz[🧠 Quick Quiz 10-2]
**1. Why is it recommended to save the date as a `YYYY-MM-DD` string?**
- [ ] relatively short
- [x] Alphabetical order is consistent with chronological order for easy comparison and sorting
- [ ] Cannot set index
- [ ] Automatic encryption

> Explanation: Fixed-width ISO dates make string comparisons equivalent to date comparisons.

**2. Will `copies INTEGER CHECK (copies >= 0)` block it?**
- [ ] copies = 0
- [ ] copies = 3
- [x] copies = -1
- [ ] copies = NULL

> Explanation: -1 If it does not meet `>= 0`, it will be rejected by `CHECK`.

**3. Omitting `returned_at` when inserting `loans`, its value is?**
- [ ] Today's date
- [ ] 0
- [x] NULL
- [ ] empty string

> Explanation: Unspecified fields with no DEFAULT value are NULL, indicating that they have not been returned.
:::

## 10-3 Complete ten practical inquiries and acceptance

The following are the ten most frequently asked questions by librarians and their corresponding ideas, covering every building block learned in this book:

| # | Question | Key Tips |
| --- | --- | --- |
| 1 | List all book titles and authors | `SELECT` |
| 2 | Find the borrowed items that have not been returned | `WHERE returned_at IS NULL` |
| 3 | Find the current overdue record | `WHERE returned_at IS NULL AND due_at < '2026-12-26'` |
| 4 | How many books each reader has borrowed so far | `LEFT JOIN` + `GROUP BY` + `COUNT(l.id)` |
| 5 | Who has never borrowed a book from each reader | `LEFT JOIN` + `WHERE l.id IS NULL` |
| 6 | The total number of times each book has been borrowed | `GROUP BY book_id` + `COUNT(*)` |
| 7 | Top three popular books | `JOIN` + `GROUP BY` + `ORDER BY COUNT(*) DESC LIMIT 3` |
| 8 | Number of volumes in each author's collection | `SUM(copies)` + `GROUP BY author` |
| 9 | Books that have never been lent | `NOT EXISTS` |
| 10 | Average borrowing days | `AVG(julianday(returned_at) - julianday(borrowed_at))` |

```sql
-- 第 3 題：目前逾期（以今天 2026-12-26 為例）
SELECT r.name, b.title, l.due_at
FROM loans AS l
JOIN readers AS r ON r.id = l.reader_id
JOIN books AS b ON b.id = l.book_id
WHERE l.returned_at IS NULL AND l.due_at < '2026-12-26';
```

:::example[📝 Example 1：Write "a book that has never been lent"]
**Question:** Use `NOT EXISTS` to find book titles that do not have any borrowing records.

**Steps:**

1. Outer layer `SELECT title FROM books AS b`.
2. `WHERE NOT EXISTS (SELECT 1 FROM loans AS l WHERE l.book_id = b.id)`.
3. Compared with `NOT IN`, this writing method is not affected by NULL.

**Answer:** 

```sql
SELECT title FROM books AS b
WHERE NOT EXISTS (
  SELECT 1 FROM loans AS l WHERE l.book_id = b.id
);
```
:::

:::example[📝 Example 2：Calculate average borrowing days]
**Question:** SQLite How to calculate the average number of days a returned book has been borrowed?

**Steps:**

1. `julianday(returned_at) - julianday(borrowed_at)` returns the number of days (including decimals).
2. First `WHERE returned_at IS NOT NULL` is excluded and not returned.
3. Then average `ROUND(AVG(...), 1)`.

**Answer:** 

```sql
SELECT ROUND(AVG(julianday(returned_at) - julianday(borrowed_at)), 1) AS avg_days
FROM loans WHERE returned_at IS NOT NULL;
```
:::

:::try[🧪 Try It]
Execute all ten queries in the above table on your `library.db`, and check whether the results are reasonable one by one. Deliberately change `due_at` to a past date to confirm that overdue queries can find it.
:::

:::key[🔑 Key Terms]
**Acceptance **: Use real data to perform queries one by one and confirm that the results are consistent with business intuition.** julianday **: SQLite function that converts dates to Julian days to calculate the difference in days.
:::

:::quiz[🧠 Quick Quiz 10-3]
**1. What are the conditions for finding "currently overdue"?**
- [ ] due_at < today
- [x] returned_at IS NULL AND due_at < today
- [ ] returned_at IS NOT NULL
- [ ] due_at > today

> Explanation: Overdue items must both be "not yet returned" and "the due date has passed".

**2. Should "How many books did each reader borrow, including 0" should be used?**
- [ ] INNER JOIN
- [x] LEFT JOIN + COUNT(l.id)
- [ ] RIGHT JOIN + COUNT(*)
- [ ] DISTINCT

> Explanation: `LEFT JOIN` retains all readers, `COUNT(l.id)` ignores unpaired NULLs and gets 0.

**3. SQLite calculates the number of days difference between two ISO dates, is it available?**
- [ ] DATEDIFF
- [x] julianday(a) - julianday(b)
- [ ] SUBSTR
- [ ] LENGTH

> Explanation: `julianday()` Convert the date into a numerical value that can be subtracted, and the difference is the number of days.
:::

:::challenge[🔥 Challenge]
Push the book borrowing project one step further: ① Add the `book_copies` table so that each physical collection has an independent barcode; ② Modify `loans` to refer to `copy_id`; ③ Write two queries: "List the barcodes of the collections currently borrowed and the borrowers" and "Count the number of books currently available for borrowing."
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| DB Browser for SQLite | Create tables, enter data, and execute queries | Free | Visual debugging |
| `sqlite3` CLI | Create tables in batches with `.read library.sql` | Free | Reproducible script flow |
| draw.io / Mermaid | Draw ER diagrams | Free | Communicate with the team during the design stage |
| VS Code SQLite extension | View results in the editor | Free | For those who have used VS Code |
:::

:::exam[🏆 Chapter Exam：Chapter 10]
**1. In the `loans` table in this book, `returned_at IS NULL` stands for?**
- [ ] Not lent yet
- [x] Not yet returned
- [ ] Already overdue
- [ ] Reader has logged out

> Explanation: NULL means there is no return time, that is, the book is still in the reader's hands.

**2. Is `SELECT r.name, COUNT(l.id) FROM readers r LEFT JOIN loans l ON ... GROUP BY r.id` available?**
- [x] Cumulative number of borrowings per reader
- [ ] length of each reader's name
- [ ] Total number of books
- [ ] Days past due

> Explanation: Use `COUNT(l.id)` to count the matched borrowing columns, and the unmatched ones are 0.

**3. To find "books that have never been borrowed", which of the following is the most robust way of writing?**
- [ ] NOT IN (SELECT book_id FROM loans)
- [x] NOT EXISTS (SELECT 1 FROM loans WHERE book_id = b.id)
- [ ] WHERE book_id = NULL
- [ ] HAVING COUNT(*) = 0

> Explanation: `NOT EXISTS` is not affected by the possibility that `loans.book_id` is NULL.

**4. To count "the number of times each book has been borrowed", what grouping field should be used?**
- [ ] readers.id
- [x] books.id (or loans.book_id)
- [ ] loans.id
- [ ] books.title is required

> Explanation: The most accurate grouping is based on the primary key of the book. Book names may be repeated.

**5. What does `AVG(julianday(returned_at) - julianday(borrowed_at))` calculate?**
- [ ] Average number of volumes in collection
- [x] Average borrowing days
- [ ] average book price
- [ ] Overdue rate

> Explanation: The Julian day difference between the two dates is the number of borrowing days, and then the average is taken.

**6. What is the most fundamental design to avoid "the same collection being borrowed by two people at the same time"?**
- [ ] Add if to the program
- [x] Allow each collection to have a unique copy record and limit one unreturned loan at the same time
- [ ] Set copies very large
- [ ] Manually check every day

> Explanation: It is necessary to be able to identify individual copies and restrict unreturned borrowings with limited or unique conditions.

**7. What are the benefits of saving the date as `YYYY-MM-DD`?**
- [x] Can be used directly `>`, `<` to compare
- [ ] automatic compression
- [ ] NOT NULL cannot be set
- [ ] It must save space than integers

> Explanation: The fixed format makes the string order consistent with the time order, which facilitates comparison and sorting.

**8. Is `GROUP BY author` available with `SUM(copies)`?**
- [ ] Number of temporary loans per author
- [x] Total number of volumes in collection per author
- [ ] price per book
- [ ] Number of readers

> Explanation: After grouping by author and adding up `copies`, it is the number of volumes in the collection of that author.

**9. To list the "top three popular books", what are the sorting criteria and restrictions?**
- [ ] ORDER BY book title LIMIT 3
- [x] ORDER BY borrowing times DESC LIMIT 3
- [ ] ORDER BY id ASC LIMIT 3
- [ ] WHERE id <= 3

> Explanation: First count the times, then sort in descending order, and use LIMIT 3 to get the top three.

**10. After completing data model validation, what is the most appropriate next step?**
- [ ] Remove all foreign keys
- [x] Actual execution of ten queries and verification of results
- [ ] Change all fields to TEXT
- [ ] No more backups

> Explanation: Only by running through common queries with real data can you confirm that the design meets your needs.
:::
