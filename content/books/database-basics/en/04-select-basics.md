---
title: 'Getting started with queries: SELECT, WHERE, ORDER BY, LIMIT'
order: 4
level: 2
minutes: 22
summary: 'From SELECT field projection to WHERE conditions, sorting and paging, learn to accurately retrieve the required data.'
---

:::note[📌 Chapter Focus]
Query is the most commonly used function of the database. This chapter breaks down `SELECT` into four building blocks: which fields to choose, which columns to choose, how to arrange them, and how many moves to make.
:::

## 4-1 SELECT and field projection

The most basic query is `SELECT 欄位 FROM 表名;`. `*` stands for "all fields" and is suitable for exploring data, but the official program recommends **listing only the required fields** to reduce the amount of transmission and make the intention clearer.

```sql
SELECT name, email FROM members;
SELECT * FROM books;

-- 為欄位取別名，讓報表標題更好讀
SELECT title AS 書名, price AS 定價 FROM books;
```

`DISTINCT` can remove duplicate results. For example, if you want to know which cities the members are located in: `SELECT DISTINCT city FROM members;`. The alias only affects the returned column names and does not change the data table itself.

:::example[📝 Example 1：Get only the required fields]
**Question:** `members` has `id, name, email, phone, city, joined_at`. How to make a "name + city" address book?

**Steps:**

1. Do not use `SELECT *` and avoid bringing out personal data `phone` and `email`.
2. Write `SELECT name, city FROM members;`.
3. Add an alias if necessary: `SELECT name AS 姓名, city AS 城市 FROM members;`

**Answer:** `SELECT name, city FROM members;` (an alias can be added to make the report clearer).
:::

:::example[📝 Example 2：Cities with unique statistics]
**Question:** There are 100 pieces of information in the membership table. I want to list "cities that have appeared" once each. Which keyword should I use?

**Steps:**

1. Directly `SELECT city` will list the same city repeatedly.
2. `SELECT DISTINCT city FROM members;` will remove duplicate columns.
3. If you want to ignore null values, add `WHERE city IS NOT NULL`.

**Answer:** Use `DISTINCT`: `SELECT DISTINCT city FROM members;`.
:::

:::try[🧪 Try It]
Practice three queries on the `books` table: `SELECT *`, `SELECT title, price`, `SELECT DISTINCT price`. Compare the number of columns and columns returned by the three.
:::

:::key[🔑 Key Terms]
**SELECT **: Instruction for querying data.** Projection **: The action of selecting only some fields.** DISTINCT **: Remove keywords from duplicate result columns.** AS **: Alias ​​the field or table.
:::

:::quiz[🧠 Quick Quiz 4-1]
**1. What does `*` stand for in `SELECT * FROM books;`?**
- [ ] All rows
- [x] All fields
- [ ] Get only primary key
- [ ] random column

> Explanation: `*` is the abbreviation of all fields, and all rows that meet the conditions will still be returned.

**2. To list unique `city` values, you should use ?**
- [ ] SELECT ONLY city
- [x] SELECT DISTINCT city
- [ ] SELECT UNIQUE city
- [ ] SELECT DIFF city

> Explanation: `DISTINCT` removes duplicate columns from the results.

**3. What is the function of `AS` in `SELECT title AS book_title FROM books`?**
- [ ] Add new field
- [x] Alias the result field
- [ ] sort
- [ ] index

> Explanation: `AS` specifies an alias for the result field of this query without changing the original data table.
:::

## 4-2 WHERE conditions: comparison, logical and fuzzy comparison

`WHERE` decides "which columns to keep". In addition to `=`, `!=`, `<`, `>`, `>=`, and `<=`, there are three commonly used operators:

| Operator | Meaning | Example |
| --- | --- | --- |
| `AND` / `OR` / `NOT` | Logical combination | `city = '臺北' AND price < 300` |
| `IN (...)` | Belongs to any value | `city IN ('臺北', '臺中')` |
| `BETWEEN a AND b` | Between both ends (including endpoints) | `price BETWEEN 100 AND 300` |
| `LIKE` | Fuzzy comparison (`%` any string, ZZI47​​ZZ single character) | `title LIKE '%SQL%'` |
| `IS NULL` | Judge null value | `deleted_at IS NULL` |

:::warning[⚠️ Common Mistake]
Null values cannot be compared with `= NULL` and must be written as `IS NULL` or `IS NOT NULL`. Because `NULL` represents "unknown", the result of `NULL = NULL` is not true, but unknown.
:::

:::example[📝 Example 1：Combine multiple conditions]
**Question:** How to find out the names of "Taipei members whose registration date is in 2026 and whose mailbox is not empty"? How should I set the conditions?

**Steps:**

1. `city = '臺北'` Limited cities.
2. `joined_at >= '2026-01-01' AND joined_at < '2027-01-01'` Limited year (ISO date strings can be directly compared).
3. `email IS NOT NULL` excludes null values, and finally `SELECT name`.

**Answer:** 

```sql
SELECT name FROM members
WHERE city = '臺北'
  AND joined_at >= '2026-01-01'
  AND joined_at < '2027-01-01'
  AND email IS NOT NULL;
```
:::

:::example[📝 Example 2：Fuzzy search for book titles]
**Question:** How to find all books whose titles contain "database" and avoid capitalization problems?

**Steps:**

1. In `LIKE '%資料庫%'`, `%` means there can be words of any length before and after.
2. If English is not case-sensitive, SQLite's `LIKE` is case-insensitive for ASCII by default; PostgreSQL can use `ILIKE`.
3. It can also be used with `LOWER(title) LIKE '%sql%'` to uniformly convert to lowercase for comparison.

**Answer:** `SELECT title FROM books WHERE title LIKE '%資料庫%';`
:::

:::try[🧪 Try It]
Write four queries in the `books` table: ① The price is greater than 300; ② The price is between 100 and 300; ③ The inventory is 0; ④ The book title starts with "SQL".
:::

:::key[🔑 Key Terms]
**WHERE **: Conditional clause for filtering rows.** LIKE **: Fuzzy comparison of `%` (any length) and `_` (single character).** IS NULL **: Special syntax for judging null values.
:::

:::quiz[🧠 Quick Quiz 4-2]
**1. To find out which members `phone` is null, one should write?**
- [ ] WHERE phone = NULL
- [x] WHERE phone IS NULL
- [ ] WHERE phone == ''
- [ ] WHERE phone = 'NULL'

> Explanation: SQL uses `IS NULL` to determine unknown values and cannot use the equal sign for comparison.

**2. Does `WHERE price BETWEEN 100 AND 300` contain 100 and 300?**
- [ ] None included
- [ ] Contains only 100
- [x] Both ends are included
- [ ] Contains only 300

> Explanation: `BETWEEN` is a closed interval containing two endpoints.

**3. Which item will `LIKE 'A_%'` compare to?**
- [ ] `A`
- [x] `AB`
- [ ] `A_B`
- [ ] `BA`

> Explanation: `_` represents exactly one character, `%` represents zero or more characters; `AB` matches A plus one character.
:::

## 4-3 ORDER BY, LIMIT and paging

The found data can be sorted and intercepted: `ORDER BY 欄位 [ASC|DESC]` is preset from small to large (`ASC`), add `DESC` and it will be from large to small; `LIMIT n` limits the number of responses.

```sql
SELECT title, price FROM books
ORDER BY price DESC, title ASC
LIMIT 5;
```

The above will first be sorted by price from high to low, and if the prices are the same, then sorted by book title from low to high, and the top 5 books will be selected.**Paging** is `LIMIT 每頁筆數 OFFSET 跳過筆數`, for example, page 3, 10 strokes per page: `LIMIT 10 OFFSET 20`.

:::tip[💡 Tip]
`ORDER BY` When encountering `NULL`, the sorting positions of SQLite/PostgreSQL and MySQL are different. If the results are to be stable, it is best to handle null values ​​explicitly (e.g. `ORDER BY price IS NULL, price DESC`). Be sure to match the fixed `ORDER BY` when paginating, otherwise the same data may be repeated or missed.
:::

:::example[📝 Example 1：Ranking query]
**Question:** To list the "three most expensive books", display the book titles and prices, sorting them from high to low.

**Steps:**

1. `SELECT title, price FROM books`.
2. `ORDER BY price DESC` from high to low.
3. `LIMIT 3` takes the first three transactions; if the prices are the same, `, id ASC` can be added to make the sequence stable.

**Answer:** 

```sql
SELECT title, price FROM books
ORDER BY price DESC, id ASC
LIMIT 3;
```
:::

:::example[📝 Example 2：Compute paging OFFSET]
**Question:** Each page displays 8 pens. When the user clicks to page 4, please write `LIMIT` and `OFFSET`.

**Steps:**

1. The first 3 pages show a total of `3 × 8 = 24` pens, so `OFFSET 24`.
2. This page can take up to 8 entries, so `LIMIT 8`.
3. Don’t forget to add a fixed sort like `ORDER BY id`.

**Answer:** `ORDER BY id LIMIT 8 OFFSET 24;` (MySQL also supports `LIMIT 24, 8`).
:::

:::try[🧪 Try It]
Query for `books`: Arrange from low to high according to `price`, skip the first 2 transactions, take the next 5 transactions, and observe whether the results are in the same order on each page.
:::

:::key[🔑 Key Terms]
**ORDER BY **: Sorting clause, multiple columns and `ASC`/`DESC` can be specified.** LIMIT **: Limit the number of return transactions.** OFFSET **: Skip the previous number, often used with `LIMIT` for paging.
:::

:::quiz[🧠 Quick Quiz 4-3]
**1. `ORDER BY price` What is the default sorting direction?**
- [ ] From big to small
- [x] From small to large
- [ ] random
- [ ] In order of insertion

> Explanation: If not specified, the default is `ASC` (increasingly, from small to large).

**2. 10 pens per page, to take page 2, should use?**
- [x] LIMIT 10 OFFSET 10
- [ ] LIMIT 10 OFFSET 20
- [ ] LIMIT 20 OFFSET 10
- [ ] LIMIT 2 OFFSET 10

> Explanation: Page 1 is OFFSET 0, and page 2 skips 10 entries, so it is OFFSET 10.

**3. Why is it recommended to add fixed `ORDER BY` when paginating?**
- [ ] Make fonts consistent
- [x] Avoid duplication or missing columns on different pages
- [ ] Speed up disk formatting
- [ ] Automatically create primary keys

> Explanation: Without stable sorting, the database may be returned in a different order, resulting in duplicate paging or skipped data.
:::

:::challenge[🔥 Challenge]
Use the `books` table to complete a "search and paging" query: the price is between 100 and 500, the book title contains "Getting Started", in order of price from high to low, take page 2 with 5 entries per page, and explain the role of each clause.
:::

:::exam[🏆 Chapter Exam：Chapter 4]
**1. What is `SELECT` used for?**
- [ ] Delete data
- [x] Query information
- [ ] Create table
- [ ] Modify permissions

> Explanation: `SELECT` is the command to query data.

**2. Will `SELECT DISTINCT city FROM members` send back?**
- [ ] Cities for all members (repeatable)
- [x] Unique list of cities
- [ ] Number of cities
- [ ] first city

> Explanation: `DISTINCT` Remove duplicate result columns.

**3. What does `WHERE name = '阿明' OR city = '臺北'` mean?**
- [ ] Both conditions must be met
- [x] Any condition is met
- [ ] Neither condition holds
- [ ] Exclude Taipei

> Explanation: `OR` is satisfied as long as any condition is true.

**4. `WHERE price > 100 AND stock > 0` means?**
- [ ] Price is greater than 100 or inventory is greater than 0
- [ ] Both price and inventory must be greater than 100
- [x] Price is greater than 100 and in stock
- [ ] Price is less than or equal to 100

> Explanation: `AND` requires both conditions to be true at the same time.

**5. `WHERE city IN ('臺北', '臺中')` is equal to?**
- [x] city = 'Taipei' OR city = 'Taichung'
- [ ] city = 'Taipei' AND city = 'Taichung'
- [ ] city LIKE '台%'
- [ ] city IS NULL

> Explanation: `IN` is a shortened form of multiple `OR` equal sign conditions.

**6. Which string will `LIKE '%SQL'` match?**
- [ ] `SQL入門`
- [x] `入門SQL`
- [ ] `S Q L`
- [ ] `sql`

> Explanation: The prefix `%` is allowed to be preceded by any word, and the end must be `SQL`.

**7. `WHERE deleted_at IS NULL` usually stands for?**
- [ ] Deleted data
- [x] Data not yet deleted
- [ ] Date is zero
- [ ] All information

> Explanation: For columns that have not been soft deleted, `deleted_at` is NULL.

**8. What is the sorting logic of `ORDER BY price DESC, id ASC`?**
- [ ] Press id first, then price
- [x] First, sort by price from high to low, and then sort by ID from small to large if the price is the same.
- [ ] First, sort by price from low to high
- [ ] random

> Explanation: `ORDER BY` is applied in the order of fields, and each column can specify the direction independently.

**9. How many transactions will `LIMIT 5 OFFSET 10` skip and how many transactions will be sent back?**
- [ ] Skip 5 transactions and return 10 transactions
- [x] Skip 10 transactions, return up to 5 transactions
- [ ] Return the 5th to 10th strokes
- [ ] Return all

> Explanation: `OFFSET` is the number of skipped transactions, and `LIMIT` is the upper limit of return.

**10. Which of the following fields is most suitable for using `LIKE` plus `%` for fuzzy comparison?**
- [ ] primary key id
- [ ] brin is_active
- [x] book title title
- [ ] Foreign key member_id

> Explanation: Fuzzy comparison is mainly used for text fields, such as book titles, names, or notes.
:::
