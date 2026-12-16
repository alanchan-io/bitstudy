---
title: 'Functions, Aggregates and Grouping'
order: 4
level: 2
minutes: 22
summary: 'Learn to tidy up data with SQL’s built-in string, number and date functions, compute statistics with COUNT, SUM, AVG, MIN and MAX, and build "how many per category" reports with GROUP BY and HAVING.'
---

:::note[📌 Chapter overview]
Querying isn't just about picking data out — you also have to be able to compute with it. This chapter covers three things: functions for text and numbers, functions for dates, and SQL's most powerful statistics tool — aggregate functions and grouping with `GROUP BY`.
:::

## 4-1 String and number functions

SQL has many built-in functions you can use straight inside `SELECT`, with no need to pull the data out first.

### String functions

| Function | What it does | Example | Result |
| --- | --- | --- | --- |
| `UPPER(s)` | To upper case | `UPPER('sql')` | `SQL` |
| `LOWER(s)` | To lower case | `LOWER('SQL')` | `sql` |
| `LENGTH(s)` | Number of characters | `LENGTH('書店')` | `2` |
| `SUBSTR(s, start, length)` | Take part of a string (counting from 1) | `SUBSTR('abcdef', 2, 3)` | `bcd` |
| `TRIM(s)` | Remove leading and trailing spaces | `TRIM('  SQL  ')` | `SQL` |
| `REPLACE(s, old, new)` | Replace text | `REPLACE('入門','入門','基礎')` | `基礎` |
| `INSTR(s, substring)` | Position of a substring | `INSTR('ming@example.com', '@')` | `5` |

```sql
SELECT email, UPPER(email) AS email_upper FROM customers ORDER BY id LIMIT 3;
```

```text
email              | email_upper
ming@example.com   | MING@EXAMPLE.COM
yating@example.com | YATING@EXAMPLE.COM
zhiming@example.com | ZHIMING@EXAMPLE.COM
```

Put `INSTR` and `SUBSTR` together and you can pull the "username before the @" out of an email address:

```sql
SELECT name, SUBSTR(email, 1, INSTR(email, '@') - 1) AS username
FROM customers ORDER BY id LIMIT 5;
```

```text
name   | username
王小明 | ming
林雅婷 | yating
陳志明 | zhiming
黃美華 | meihua
張家豪 | jiahao
```

### Number functions and type conversion

| Function | What it does | Example | Result |
| --- | --- | --- | --- |
| `ABS(x)` | Absolute value | `ABS(-12.5)` | `12.5` |
| `ROUND(x, n)` | Round to n decimal places | `ROUND(4.567, 2)` | `4.57` |
| `CAST(x AS type)` | Convert the type | `CAST('2024' AS INTEGER)` | `2024` |

```sql
SELECT title, price, ROUND(price * 0.85) AS sale_price
FROM books ORDER BY price DESC LIMIT 4;
```

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 476.0
Python 資料分析入門 | 520   | 442.0
資料庫原理入門       | 480   | 408.0
創意行銷密碼         | 450   | 383.0
```

:::tip[💡 Tip]
String functions have slightly different names in different databases: SQL Server uses `LEN` and `SUBSTRING`; MySQL accepts both `SUBSTRING` and `SUBSTR`; PostgreSQL uses `LENGTH` and `SUBSTRING`. This section follows SQLite, but the concepts carry across.
:::

:::warning[⚠️ Common mistake]
`SUBSTR` starts counting from **1**, not 0: to take characters two through four, use `SUBSTR('abcdef', 2, 3)` (which gives `bcd`). Also, in SQLite `LENGTH` counts characters, and each Chinese character counts as 1.
:::

:::example[📝 Example 1: Replacing a word in titles]
**Question**: List the books whose title contains "入門", showing the title with "入門" replaced by "基礎".

**Steps**:

1. Filter: `WHERE title LIKE '%入門%'`.
2. Replace: `REPLACE(title, '入門', '基礎')`.
3. Give it the alias `new_title`.

**Answer**:

```sql
SELECT REPLACE(title, '入門', '基礎') AS new_title FROM books WHERE title LIKE '%入門%';
```

The results are 《資料庫原理基礎》 and 《Python 資料分析基礎》.
:::

:::example[📝 Example 2: Counting the characters in a title]
**Question**: List the three books with the longest titles (showing the title and the character count).

**Steps**:

1. Compute the count with `LENGTH(title)`.
2. Sort from most characters to fewest.
3. Take the first three rows.

**Answer**:

```sql
SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC LIMIT 3;
```

```text
title                | title_len
Python 資料分析入門 | 13
簡單做菜 100 道      | 10
程式設計的第一步     | 8
```
:::

:::try[🧪 Try it]
Use `UPPER` and `LOWER` to write a SQL statement showing the names and emails of the first three members of `customers` converted to upper case or lower case (Chinese names barely change — watch what happens to the English emails).
:::

:::key[🔑 Key terms]
**String functions**: `UPPER`, `LOWER`, `LENGTH`, `SUBSTR`, `TRIM`, `REPLACE`, `INSTR`. **Number functions**: `ABS`, `ROUND`. **`CAST`**: type conversion. **String positions**: in SQL, string positions start at 1.
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the result of `SUBSTR('abcdef', 2, 3)`?**
- [x] `bcd`
- [ ] `abc`
- [ ] `cde`

> Explanation: Start at the 2nd character and take 3 characters, giving `bcd` (positions count from 1).

**2. Which function removes leading and trailing spaces from a string?**
- [x] `TRIM`
- [ ] `CUT`
- [ ] `STRIP`

> Explanation: `TRIM` removes whitespace from the beginning and end of a string.

**3. What is the result of `ROUND(4.567, 2)`?**
- [x] 4.57
- [ ] 4.56
- [ ] 4.6

> Explanation: `ROUND(x, n)` rounds to n decimal places; 4.567 to two places is 4.57.
:::

## 4-2 Date and time functions

SQLite has no dedicated "date" type; dates are stored as `YYYY-MM-DD` text. SQLite provides several date functions:

| Function | What it does | Example |
| --- | --- | --- |
| `date('now')` | Today's date | `'2026-12-16'` |
| `date(column, '+30 days')` | Add 30 days to a date | `'2023-02-09'` |
| `strftime('%Y', column)` | Extract the year | `'2023'` |
| `strftime('%m', column)` | Extract the month | `'01'` |
| `strftime('%Y-%m', column)` | Year and month | `'2023-01'` |
| `julianday(column1) - julianday(column2)` | Days between two dates | `12.0` |

`strftime`'s format codes are the familiar ones: `%Y` four-digit year, `%m` two-digit month, `%d` two-digit day, `%H` hour, `%M` minute, `%S` second.

```sql
SELECT id, ordered_at, strftime('%Y', ordered_at) AS year, strftime('%m', ordered_at) AS month
FROM orders ORDER BY id LIMIT 5;
```

```text
id | ordered_at | year | month
1  | 2023-01-10 | 2023 | 01
2  | 2023-02-05 | 2023 | 02
3  | 2023-03-12 | 2023 | 03
4  | 2023-04-02 | 2023 | 04
5  | 2023-05-20 | 2023 | 05
```

For adding or subtracting days, use the modifiers of `date()`:

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

```text
id | ordered_at | due_date
1  | 2023-01-10 | 2023-02-09
```

Days between two dates:

```sql
SELECT julianday('2024-06-30') - julianday('2024-06-18') AS days_between;
```

```text
days_between
12.0
```

### Querying by year

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```

```text
name   | joined_at
吳俊宏 | 2024-01-20
郭佩君 | 2024-04-02
曾建國 | 2024-06-15
```

:::tip[💡 Tip]
You could also query `strftime('%Y', date)` with `LIKE '2024%'`, but `strftime` is clearer and unaffected by stray whitespace. A date-range query (`ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`) can even use an index, so it performs better (Chapter 9).
:::

:::warning[⚠️ Common mistake]
Other databases' date functions are completely different: MySQL uses `YEAR(date_col)`, `DATE_ADD(date_col, INTERVAL 30 DAY)` and `DATEDIFF(a, b)`; PostgreSQL uses `EXTRACT(YEAR FROM col)` and `col + INTERVAL '30 days'`. When learning SQL, notice whether something is "SQLite syntax or standard syntax" — this book flags the difference.
:::

:::example[📝 Example 1: Members who joined in 2024]
**Question**: List the names and join dates of members who joined in 2024, ordered by date.

**Steps**:

1. Extract the year with `strftime('%Y', joined_at)` and compare it with the string `'2024'`.
2. Show `name`, `joined_at`.
3. Sort with `ORDER BY joined_at`.

**Answer**:

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```
:::

:::example[📝 Example 2: When does it arrive?]
**Question**: Order 1 was placed on `2023-01-10`. Assuming delivery takes 30 days, use SQL to calculate the arrival date.

**Steps**:

1. Use `date(ordered_at, '+30 days')` to add 30 days.
2. Query only `id = 1`.
3. Alias the column `due_date`.

**Answer**:

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

The arrival date is `2023-02-09`.
:::

:::try[🧪 Try it]
Write a SQL statement listing how many orders were placed in 2023 (hint: start with `WHERE strftime('%Y', ordered_at) = '2023'`; the counting function comes in the next section).
:::

:::key[🔑 Key terms]
**`date()`**: handle dates (with modifiers such as `'+30 days'`). **`strftime(format, date)`**: convert a date to a given format. **`julianday()`**: convert a date to a Julian day number; subtracting two gives the days between them.
:::

:::quiz[🧠 Quiz 4-2]
**1. To extract the year from `ordered_at` in SQLite, what is the correct form?**
- [x] `strftime('%Y', ordered_at)`
- [ ] `YEAR(ordered_at)`
- [ ] `ordered_at.year`

> Explanation: SQLite uses `strftime`; `YEAR()` is a MySQL / SQL Server function.

**2. What is the result of `date('2024-01-31', '+30 days')`?**
- [x] 2024-03-01 (2024 is a leap year, so February has 29 days)
- [ ] 2024-02-30
- [ ] 2024-01-61

> Explanation: 2024 is a leap year: 31 January plus 30 days lands on 1 March, because February has 29 days.

**3. To calculate the number of days between two dates, which approach is correct?**
- [x] `julianday(date1) - julianday(date2)`
- [ ] `date1 - date2`
- [ ] `days(date1, date2)`

> Explanation: Convert both to Julian day numbers and subtract (in SQLite the result is a floating-point number).
:::

## 4-3 Aggregate functions: turning many rows into one number

An **aggregate function** combines many rows into a single result. The five most used are:

| Function | Meaning | Example |
| --- | --- | --- |
| `COUNT(*)` | How many rows | total number of books |
| `COUNT(column)` | How many rows have a value in that column | members who filled in a city |
| `SUM(column)` | Total | total stock |
| `AVG(column)` | Average | average book price |
| `MIN` / `MAX` | Minimum / maximum | cheapest / most expensive book |

```sql
SELECT
  COUNT(*) AS total_books,
  MIN(price) AS min_price,
  MAX(price) AS max_price,
  ROUND(AVG(price), 1) AS avg_price,
  SUM(stock) AS total_stock
FROM books;
```

```text
total_books | min_price | max_price | avg_price | total_stock
12          | 260       | 560       | 390.0     | 168
```

### COUNT(*) versus COUNT(column)

`COUNT(*)` counts **rows**; `COUNT(column)` only counts rows where that column is **not NULL**:

```sql
SELECT COUNT(*) AS total, COUNT(city) AS with_city FROM customers;
```

```text
total | with_city
9     | 8
```

One of the 9 members hasn't filled in a city (`NULL`), so `COUNT(city)` is only 8.

### Pairing with DISTINCT

Aggregate functions can be combined with `DISTINCT` to count **distinct** values:

```sql
SELECT COUNT(*) AS n, COUNT(DISTINCT category_id) AS cats FROM books;
```

```text
n  | cats
12 | 4
```

There are 12 books, but only 4 different categories.

### Calculating amounts: SUM with an expression

`order_items` records the quantity and unit price of each line; multiply the two and add them all up for the total amount:

```sql
SELECT SUM(quantity * unit_price) AS total_amount FROM order_items;
```

```text
total_amount
12640
```

:::tip[💡 Tip]
`AVG` **skips NULLs** and divides only by the rows that have a value. For example, 8 of the 9 members have a city, so `COUNT(city)` is 8; if you `AVG` a column that only contains NULLs, the result is NULL too. To treat NULLs as 0, first use `COALESCE(column, 0)`.
:::

:::warning[⚠️ Common mistake]
`SELECT title, COUNT(*) FROM books;` either errors out or gives a result that makes no sense — because `title` is "a value for each row" while `COUNT(*)` is "the total over all rows", and the two can't be mixed in one query. To show detail columns you need grouping (the `GROUP BY` in the next section).
:::

:::example[📝 Example 1: Average price and total stock]
**Question**: Compute the total number of books in `books`, the average price (rounded to one decimal place) and the total stock.

**Steps**:

1. Total books: `COUNT(*)`.
2. Average price: `ROUND(AVG(price), 1)`.
3. Total stock: `SUM(stock)`.

**Answer**:

```sql
SELECT COUNT(*) AS total_books, ROUND(AVG(price), 1) AS avg_price, SUM(stock) AS total_stock FROM books;
```

Result: 12 books, average price 390.0, total stock 168.
:::

:::example[📝 Example 2: How many orders were cancelled?]
**Question**: Write a SQL statement that counts orders with status `cancelled`.

**Steps**:

1. First filter the cancelled orders with `WHERE status = 'cancelled'`.
2. Count them with `COUNT(*)`.
3. Alias the column `cancelled_orders`.

**Answer**:

```sql
SELECT COUNT(*) AS cancelled_orders FROM orders WHERE status = 'cancelled';
```

The answer is 2 orders.
:::

:::try[🧪 Try it]
Write a SQL statement computing the most expensive unit price (`MAX(unit_price)`) and the cheapest unit price (`MIN(unit_price)`) in `order_items`.
:::

:::key[🔑 Key terms]
**Aggregate function**: combines many rows into one value, such as `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. **`COUNT(*)`**: counts rows. **`COUNT(column)`**: counts only rows where the column is not NULL. **`DISTINCT` with aggregates**: count distinct values.
:::

:::quiz[🧠 Quiz 4-3]
**1. What is the difference between `COUNT(*)` and `COUNT(city)`?**
- [x] `COUNT(*)` counts every row; `COUNT(city)` only counts rows where `city` is not NULL
- [ ] They are exactly the same
- [ ] `COUNT(*)` only counts the first row

> Explanation: Aggregate functions ignore NULLs, so `COUNT(column)` and `COUNT(*)` can give different results.

**2. Which is the most suitable way to calculate the total amount of `order_items`?**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`
- [ ] `SELECT ADD(quantity, unit_price) FROM order_items;`

> Explanation: Multiply row by row first, then add up with `SUM`.

**3. What does `SELECT COUNT(DISTINCT city) FROM customers;` do?**
- [x] Counts how many different cities there are (excluding NULL)
- [ ] Counts all members
- [ ] Sorts the cities

> Explanation: `DISTINCT` removes duplicates first, then `COUNT` counts them, giving the number of distinct cities.
:::

## 4-4 Grouping: GROUP BY and HAVING

"How many books does each category have, and what is its average price?" — this kind of **grouped statistics** is one of a database's most used features. `GROUP BY` puts rows with the same value into one group, then computes an aggregate for each group:

```sql
SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY category_id;
```

```text
category_id | books | avg_price
1           | 4     | 322.5
2           | 4     | 495.0
3           | 2     | 415.0
4           | 2     | 290.0
```

It means: "split `books` into four groups by `category_id`, and for each group work out how many books there are and the average price."

### Grouping orders by status

```sql
SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n DESC;
```

```text
status    | n
completed | 10
pending   | 3
cancelled | 2
```

### Counting orders by year

`GROUP BY` doesn't just work on raw columns — it can take expressions too:

```sql
SELECT strftime('%Y', ordered_at) AS year, COUNT(*) AS orders
FROM orders GROUP BY year ORDER BY year;
```

```text
year | orders
2023 | 9
2024 | 6
```

### Best-seller rankings

```sql
SELECT book_id, SUM(quantity) AS sold
FROM order_items
GROUP BY book_id
ORDER BY sold DESC, book_id
LIMIT 5;
```

```text
book_id | sold
1       | 4
2       | 4
4       | 4
11      | 4
9       | 3
```

### HAVING: filtering the grouped results

`WHERE` filters rows **before** grouping; `HAVING` filters groups **after** grouping. For example, only categories with more than 3 books:

```sql
SELECT category_id, COUNT(*) AS n FROM books GROUP BY category_id HAVING COUNT(*) >= 3;
```

```text
category_id | n
1           | 4
2           | 4
```

### A key insight: the order SQL runs in

Picture the order a database executes a SQL statement:

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

This order explains many common questions: why `HAVING` can use aggregate functions but `WHERE` can't (because `GROUP BY` hasn't happened yet), and why `WHERE` can't use a `SELECT` alias (the alias hasn't been computed yet).

:::tip[💡 Tip]
SQLite and MySQL allow a `SELECT` column that isn't in the `GROUP BY` (they just pick a value from one of the rows), but **standard SQL does not**; PostgreSQL and MySQL with `ONLY_FULL_GROUP_BY` enabled raise an error. A good habit: put only "grouped columns" and "aggregate functions" in `SELECT`.
:::

:::warning[⚠️ Common mistake]
Putting a "post-grouping condition" in `WHERE` by mistake: for example `SELECT category_id, COUNT(*) FROM books WHERE COUNT(*) > 3 GROUP BY category_id;` gives `misuse of aggregate function`. Use `HAVING` instead. Also, a column that isn't in the `GROUP BY` (like a book title) can't simply be selected.
:::

:::example[📝 Example 1: Members per city]
**Question**: Group by city, list the number of members in each city, with the largest first.

**Steps**:

1. Group by `city`: `GROUP BY city`.
2. Count: `COUNT(*) AS members`.
3. Sort: `ORDER BY members DESC`.

**Answer**:

```sql
SELECT city, COUNT(*) AS members FROM customers GROUP BY city ORDER BY members DESC, city;
```

```text
city   | members
台中   | 3
台北   | 3
NULL   | 1
台南   | 1
高雄   | 1
```
:::

:::example[📝 Example 2: Categories with an average price above 400]
**Question**: Find the category IDs and average prices of categories whose average price is above 400.

**Steps**:

1. Group by `category_id` and compute `AVG(price)`.
2. Use `HAVING AVG(price) > 400` for the post-grouping condition.
3. Sort by average price, highest first.

**Answer**:

```sql
SELECT category_id, AVG(price) AS avg_price
FROM books
GROUP BY category_id
HAVING AVG(price) > 400
ORDER BY avg_price DESC;
```

The results are category 2 (495.0) and category 3 (415.0).
:::

:::try[🧪 Try it]
Write a SQL statement that computes "the total quantity ordered of each book" (group by `book_id`, `SUM(quantity)`), then keeps only books with a total of at least 3.
:::

:::key[🔑 Key terms]
**`GROUP BY`**: group rows for statistics. **`HAVING`**: a condition on groups after grouping. **Execution order**: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. **Best-seller ranking**: group and sum first, then sort and take the top few.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which statement counts "how many orders of each status there are"?**
- [x] `SELECT status, COUNT(*) FROM orders GROUP BY status;`
- [ ] `SELECT COUNT(*) FROM orders WHERE status = status;`
- [ ] `SELECT status FROM orders ORDER BY status;`

> Explanation: Grouped statistics need `GROUP BY` together with an aggregate function.

**2. Which of these conditions must go in `HAVING` and cannot go in `WHERE`?**
- [x] `COUNT(*) > 3`
- [ ] `price > 400`
- [ ] `status = 'completed'`

> Explanation: Conditions using aggregate functions (`COUNT`, `SUM` and so on) belong in `HAVING`, because the result only exists after grouping.

**3. In SQL's execution order, which comes first: `WHERE` or `GROUP BY`?**
- [x] `WHERE` first
- [ ] `GROUP BY` first
- [ ] Both at once

> Explanation: `WHERE` filters rows first, then `GROUP BY` groups the rows that survived.

**4. How many rows does `SELECT category_id, COUNT(*) FROM books GROUP BY category_id;` return?**
- [x] 4 rows (one per category)
- [ ] 1 row (the total)
- [ ] 12 rows (one per book)

> Explanation: `GROUP BY category_id` splits the data into 4 groups, so the result has 4 rows.
:::

:::challenge[🔥 Challenge]
The bookstore owner wants to know: "Each month, how many orders were `completed`, and what was their total amount?" Write a SQL statement: consider only orders with `status = 'completed'`, group by year-month, and show the month, the number of orders and the total amount of that month's order line items (you'll need to join `orders` and `order_items` on `order_id` — that's the JOIN chapter coming next, but you can try it now).
:::

:::exam[🏆 Chapter 4 test]
**1. What is the result of `UPPER('sql')`?**
- [x] `SQL`
- [ ] `sql`
- [ ] `Sql`

> Explanation: `UPPER` converts a string to upper case.

**2. What is the result of `LENGTH('書店')`?**
- [x] 2
- [ ] 4
- [ ] 1

> Explanation: SQLite's `LENGTH` counts characters, and the two Chinese characters count as 2.

**3. What is the result of `SUBSTR('abcdef', 2, 3)`?**
- [x] `bcd`
- [ ] `abc`
- [ ] `def`

> Explanation: Starting at the 2nd character and taking 3 gives `bcd`.

**4. In SQLite, which function extracts the year from a date?**
- [x] `strftime('%Y', date)`
- [ ] `YEAR(date)`
- [ ] `DATEYEAR(date)`

> Explanation: SQLite uses `strftime` with the `%Y` code.

**5. What is the result of `SELECT COUNT(*), COUNT(city) FROM customers;`?**
- [x] 9 and 8
- [ ] 9 and 9
- [ ] 8 and 8

> Explanation: One of the 9 members has a NULL city, so `COUNT(city)` is 8.

**6. Which is the correct way to compute the total amount of `order_items` (quantity × unit_price)?**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT SUM(quantity) * SUM(unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`

> Explanation: Multiply each row first, then add everything: the second option multiplies the two totals together, which is badly wrong.

**7. To count how many books are in each category, what goes after `GROUP BY`?**
- [x] `category_id`
- [ ] `price`
- [ ] `title`

> Explanation: For "one row per category", group by `category_id`.

**8. Which clause filters groups with "average price greater than 400"?**
- [x] `HAVING AVG(price) > 400`
- [ ] `WHERE AVG(price) > 400`
- [ ] `ORDER BY AVG(price) > 400`

> Explanation: `HAVING` is the post-grouping condition; `WHERE` cannot use aggregate functions directly.

**9. In `SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n;`, which status comes first?**
- [x] `cancelled` (2 orders)
- [ ] `completed` (10 orders)
- [ ] `pending` (3 orders)

> Explanation: `ORDER BY n` sorts ascending, so the smallest — 2 orders (cancelled) — comes first.

**10. Which of these is the correct execution order for SQL?**
- [x] `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`
- [ ] `SELECT → FROM → WHERE → GROUP BY → HAVING`
- [ ] `GROUP BY → FROM → WHERE → HAVING → SELECT`

> Explanation: First pick the data source (FROM), filter rows (WHERE), group (GROUP BY), filter groups (HAVING), then choose which columns to output (SELECT).
:::
