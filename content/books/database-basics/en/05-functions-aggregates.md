---
title: 'Functions, summarization and grouping'
order: 5
level: 2
minutes: 22
summary: 'Use scalar functions to organize text and dates, use COUNT/SUM/AVG to summarize, and then use GROUP BY and HAVING to make statistical reports.'
---

:::note[📌 Chapter Focus]
Looking at data one by one is "inquiry", and organizing multiple data into numbers is "analysis". In this chapter, you learn to convert details into meaningful reports.
:::

## 5-1 Commonly used scalar functions and CASE

**Scalar function** calculates each column one by one and returns a value. Commonly used families include:

| Category | Function | Example |
| --- | --- | --- |
| Text | `UPPER`, `LOWER`, `LENGTH`, `TRIM`, `SUBSTR` | `UPPER(name)` |
| Numbers | `ROUND`, `ABS`, `MAX`, `MIN` (multiple parameters) | `ROUND(price * 0.9, 0)` |
| Date time | `DATE`, `strftime` | `strftime('%Y', joined_at)` |
| Null value | `COALESCE`, `IFNULL` | `COALESCE(phone, '未填')` |

`CASE WHEN ... THEN ... ELSE ... END` is a conditional branch in SQL, often used for classification or labeling:

```sql
SELECT title,
       CASE WHEN price >= 300 THEN '高價'
            WHEN price >= 150 THEN '中價'
            ELSE '平價' END AS price_band
FROM books;
```

:::warning[⚠️ Common Mistake]
The result of `NULL` participating in any arithmetic operation is still `NULL`, for example, `price + discount`. If `discount` is NULL, the entire column will become NULL. Use `COALESCE(discount, 0)` to give the preset value first.
:::

:::example[📝 Example 1：combine literal function]
**Question:** Convert the member's name to uppercase letters, remove the mailbox domain, and display empty phone numbers as "not filled in".

**Steps:**

1. `UPPER(name)` is converted to uppercase; `SUBSTR(email, INSTR(email, '@') + 1)` is the domain after `@`.
2. `COALESCE(phone, '未填')` handles NULL.
3. Name the three result fields `AS`.

**Answer:** 

```sql
SELECT UPPER(name) AS name_up,
       SUBSTR(email, INSTR(email, '@') + 1) AS domain,
       COALESCE(phone, '未填') AS phone
FROM members;
```
:::

:::example[📝 Example 2：Use CASE for price grading]
**Question:** According to `price`, the book is divided into `>=300 高價`, `150–299 中價`, and `<150 平價`. How to query?

**Steps:**

1. `CASE WHEN` Judge from top to bottom and adopt the first one established.
2. Judge `price >= 300` first, then `price >= 150`, and the rest `ELSE '平價'`.
3. Ending with `END AS level`.

**Answer:** As shown in the `CASE` example in this section; the order of conditions cannot be reversed, otherwise the high-priced book will fall into the middle price first.
:::

:::try[🧪 Try It]
Write a query to convert the book title of `books` to lower case, round it to an integer with a 10% discount, and use `CASE` to mark `stock = 0` as "out of stock".
:::

:::key[🔑 Key Terms]
**Scalar function **: A function that calculates a single value in a single column and returns a single result.** COALESCE **: Returns the first non-NULL parameter, often used to supplement the default value.** CASE **: SQL conditional expression.
:::

:::quiz[🧠 Quick Quiz 5-1]
**1. Return `COALESCE(phone, '未填')` when `phone` is NULL?**
- [ ] NULL
- [x] 'Not filled in'
- [ ] empty string
- [ ] Report an error

> Explanation: `COALESCE` will skip NULL and return the first non-NULL value.

**2. What is the result of `ROUND(19.567, 2)`?**
- [ ] 19.56
- [x] 19.57
- [ ] 20
- [ ] 19.5

> Explanation: Rounded to the second decimal place is 19.57.

**3. What is the order of judgment for `CASE WHEN`?**
- [ ] random
- [x] From top to bottom, take the first one that is established
- [ ] bottom up
- [ ] Everything is considered average

> Explanation: Judge in order from top to bottom, and stop when the first condition is hit, so the order of conditions is very important.
:::

## 5-2 COUNT, SUM, AVG, MIN, MAX

**Aggregate function** converts a field in multiple columns into a number:

| Function | Purpose | Note |
| --- | --- | --- |
| `COUNT(*)` | Calculate the number of rows (including NULL columns) | Most commonly used |
| ZZI47​​ZZ | Count the number of "not NULL" in this field | NULL will be ignored |
| `SUM(欄位)` | Sum | Ignore NULL, return NULL if all are NULL |
| `AVG(欄位)` | Average | Ignore NULL |
| `MIN` / `MAX` | Minimum/maximum value | Can be used for numbers, text, dates |

```sql
SELECT COUNT(*) AS total_books,
       SUM(stock) AS total_stock,
       ROUND(AVG(price), 1) AS avg_price,
       MIN(price) AS cheapest,
       MAX(price) AS priciest
FROM books;
```

:::tip[💡 Tip]
The results of `COUNT(*)` and `COUNT(price)` may be different: if a column `price` is NULL, `COUNT(*)` still counts it, but `COUNT(price)` does not. To calculate "how many books have prices filled in" use `COUNT(price)`.
:::

:::example[📝 Example 1：Calculate total inventory value]
**Question:** How to write the "total inventory quantity" and "total inventory price (sum of price × stock)" of all the books in the bookstore?

**Steps:**

1. `SUM(stock)` gets the total inventory quantity.
2. `SUM(price * stock)` Calculate the amounts column by column and then add them up.
3. If `price` or `stock` may be NULL, use `COALESCE` to add 0.

**Answer:** 

```sql
SELECT SUM(stock) AS total_copies,
       SUM(price * stock) AS inventory_value
FROM books;
```
:::

:::example[📝 Example 2：COUNT(*) and COUNT(field)]
**Question:** `members` has 5 columns, 2 of which `phone` are NULL. What are `COUNT(*)` and `COUNT(phone)`?

**Steps:**

1. `COUNT(*)` calculates the number of columns, regardless of field value, and gets 5.
2. `COUNT(phone)` only counts non-NULL phones, and gets 3.
3. The difference between the two is the number of null values.

**Answer:** `COUNT(*) = 5`, `COUNT(phone) = 3`.
:::

:::try[🧪 Try It]
Simultaneously calculate on `books`: total number of book types, total number of volumes, average price, highest price and lowest price, and give each result a Chinese alias.
:::

:::key[🔑 Key Terms]
**Aggregation function **: A function that combines multiple rows to calculate a single result.** COUNT(*)**: Counts the number of columns without ignoring any columns.** COUNT(field)**: Only count non-NULL values.
:::

:::quiz[🧠 Quick Quiz 5-2]
**1. How does `COUNT(phone)` handle NULL?**
- [ ] Counts as 0
- [x] Neglect
- [ ] Counts as 1
- [ ] Report an error

> Explanation: `COUNT(欄位)` only evaluates non-NULL values.

**2. To calculate the total inventory of all books, one should use ?**
- [ ] COUNT(stock)
- [x] SUM(stock)
- [ ] AVG(stock)
- [ ] MAX(stock)

> Explanation: `SUM` Sums numeric fields.

**3. If `books` does not have any row, `COUNT(*)` returns?**
- [ ] NULL
- [x] 0
- [ ] 1
- [ ] Error

> Explanation: `COUNT(*)` always returns an integer, which is 0 when the table is empty; but `SUM` returns NULL when the table is empty.
:::

## 5-3 GROUP BY and HAVING

`GROUP BY 欄位` will first group the data according to the field, and then apply the summary function to each group individually. For example, "How many members are there in each city":

```sql
SELECT city, COUNT(*) AS members
FROM members
GROUP BY city
ORDER BY members DESC;
```

`WHERE` filters columns **before** grouping, and `HAVING` filters groups ** after** grouping. Looking for "a city with at least 3 members":

```sql
SELECT city, COUNT(*) AS members
FROM members
WHERE deleted_at IS NULL
GROUP BY city
HAVING COUNT(*) >= 3
ORDER BY members DESC;
```

:::warning[⚠️ Common Mistake]
When using `GROUP BY`, the fields listed in `SELECT` either appear in `GROUP BY` or are wrapped by the summary function. Writing ungrouped `name` directly into `SELECT` will produce unexpected results (some databases will report errors directly).
:::

:::example[📝 Example 1：Group statistics for each category]
**Question:** `books` There is a `category` column. Please list the number of books in each category and the average price.

**Steps:**

1. `GROUP BY category` Group by category.
2. `COUNT(*)` counts the number of books, and `ROUND(AVG(price), 1)` counts the average price.
3. Add `ORDER BY category` to make the report stable.

**Answer:** 

```sql
SELECT category, COUNT(*) AS titles,
       ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category
ORDER BY category;
```
:::

:::example[📝 Example 2：WHERE and HAVING division of labor]
**Question:** If you want to count "books with a price of more than 100 yuan" and only display categories with "number of books ≥ 2", where should you put the two conditions?

**Steps:**

1. `price >= 100` is `WHERE` placed before grouping for a single column.
2. `COUNT(*) >= 2` is for the grouped results and is placed in `HAVING`.
3. The order is `WHERE → GROUP BY → HAVING → ORDER BY`.

**Answer:** 

```sql
SELECT category, COUNT(*) AS n FROM books
WHERE price >= 100
GROUP BY category
HAVING COUNT(*) >= 2;
```
:::

:::try[🧪 Try It]
Query the `orders` table: Group by `member_id`, list the number of orders and total amount of each member, only display members whose total amount exceeds 1,000, and sort by the total amount from high to low.
:::

:::key[🔑 Key Terms]
**GROUP BY **: Group by specified fields and summarize group by group.** HAVING **: Filter the grouped results.** WHERE vs HAVING **: `WHERE` filters the rows before grouping, and `HAVING` filters the groups after grouping.
:::

:::quiz[🧠 Quick Quiz 5-3]
**1. `HAVING` is usually used with which clause?**
- [ ] ORDER BY
- [x] GROUP BY
- [ ] INSERT
- [ ] PRAGMA

> Explanation: `HAVING` is used to filter the groups generated by `GROUP BY`.

**2. "Only count orders in 2026 and then group them." Should the year condition be placed in?**
- [ ] HAVING
- [x] WHERE
- [ ] SELECT
- [ ] LIMIT

> Explanation: Year is a single column condition and should be filtered by `WHERE` before grouping.

**3. If you want to find "members with orders ≥ 3", what should the conditions be written as?**
- [ ] WHERE COUNT(*) >= 3
- [x] HAVING COUNT(*) >= 3
- [ ] LIMIT COUNT(*) >= 3
- [ ] ORDER BY COUNT(*) >= 3

> Explanation: Filtering of summary results must be placed on `HAVING`.
:::

:::challenge[🔥 Challenge]
Design a monthly report query for bookstores: list the number of book types, total inventory, and average pricing for each category. Only keep categories with a total inventory greater than 10, and sort them from high to low by average pricing. In addition, find the "top 3 books with the highest prices."
:::

:::exam[🏆 Chapter Exam：Chapter 5]
**1. `COUNT(*)` and `COUNT(id)` in general when the primary key is not NULL?**
- [ ] Must be different
- [x] Same
- [ ] The former must be NULL
- [ ] The latter must be 0

> Explanation: The primary key is not NULL and both count the same number of columns.

**2. What happens when `AVG(price)` encounters NULL?**
- [ ] Evaluated as 0
- [x] Ignore NULL
- [ ] The entire column becomes NULL
- [ ] Report an error

> Explanation: Most summary functions (except COUNT(*)) ignore NULL.

**3. `SUM(price)` Post back when there is no row?**
- [ ] 0
- [x] NULL
- [ ] 1
- [ ] empty string

> Explanation: SUM of an empty collection returns NULL; use `COALESCE(SUM(price), 0)` when 0 is required.

**4. What kind of rows will `SELECT city, COUNT(*) FROM members GROUP BY city` return?**
- [ ] Same as number of members
- [x] One column per city
- [ ] Fixed a column
- [ ] zero column

> Explanation: `GROUP BY` produces one column for each distinct city value.

**5. Which of the following functions converts NULL to the default value?**
- [x] IFNULL／COALESCE
- [ ] UPPER
- [ ] LENGTH
- [ ] ROUND

> Explanation: `COALESCE` (SQLite also has `IFNULL`) can supplement the default value.

**6. What is the problem with `SELECT category, COUNT(*), name FROM books GROUP BY category`?**
- [ ] Missing WHERE
- [x] `name` is not grouped or summarized, and the results are unpredictable.
- [ ] Cannot use Chinese
- [ ] Be sure to add LIMIT

> Explanation: Fields that do not appear in GROUP BY and are not summarized have undefined values.

**7. What is `strftime('%Y', joined_at)` used for?**
- [x] Take out the year
- [ ] Format amount
- [ ] Calculate string length
- [ ] Convert to uppercase

> Explanation: SQLite's `strftime` can extract the year, month, day and other parts from a date string.

**8. To exclude certain groups after grouping, use ?**
- [ ] WHERE
- [x] HAVING
- [ ] DISTINCT
- [ ] OFFSET

> Explanation: `HAVING` specializes in filtering group results.

**9. What is the common execution order of SQL query clauses?**
- [ ] SELECT → FROM → WHERE
- [x] FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
- [ ] ORDER BY first
- [ ] LIMIT first

> Explanation: Understanding the execution order helps determine whether the condition should be written in WHERE or HAVING.

**10. What does `ROUND(AVG(price), 2)` mean?**
- [x] Take the average price and round to two decimal places
- [ ] Divide the price by 2
- [ ] Take the top two
- [ ] Calculate twice the average

> Explanation: `ROUND(值, 2)` Rounded to the second decimal place.
:::
