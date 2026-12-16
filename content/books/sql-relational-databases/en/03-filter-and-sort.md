---
title: 'Filtering and Sorting'
order: 3
level: 2
minutes: 22
summary: 'Learn to pick the rows that meet a condition with WHERE: comparison operators, AND / OR / NOT, BETWEEN, IN, LIKE, handling NULL, CASE expressions — and putting results in the right order with ORDER BY and LIMIT.'
---

:::note[📌 Chapter overview]
Real databases routinely hold hundreds of thousands of rows, and we rarely want "all" of the data. This chapter learns to pick the rows that meet a condition with `WHERE`, sort them with `ORDER BY`, control how many come back with `LIMIT`, and handle `NULL` — the value that trips people up most.
:::

## 3-1 Picking data with WHERE

`WHERE` goes after `FROM` and specifies "which data we want":

```sql
SELECT title, price FROM books WHERE price >= 400;
```

It means: take the title and price from the `books` table, but **only the rows whose price is 400 or more**. The comparison operators you'll use most:

| Operator | Meaning | Example |
| --- | --- | --- |
| `=` | equal to | `category_id = 2` |
| `<>` or `!=` | not equal to | `status <> 'cancelled'` |
| `>`, `<` | greater than, less than | `price > 300`, `price < 500` |
| `>=`, `<=` | greater than or equal, less than or equal | `stock >= 10` |
| `BETWEEN ... AND ...` | within a range (inclusive) | `price BETWEEN 300 AND 400` |
| `IN (...)` | equals any item in the list | `category_id IN (1, 4)` |
| `LIKE '...'` | text pattern matching | `title LIKE '%入門%'` |
| `IS NULL` | is a missing value | `city IS NULL` |

### Comparing text and dates

Text goes in single quotes and must match exactly:

```sql
SELECT title, author FROM books WHERE author = '陳育德';
```

```text
title                | author
程式設計的第一步     | 陳育德
Python 資料分析入門 | 陳育德
```

In SQLite, dates are usually stored as `YYYY-MM-DD` text (for example `'2024-01-03'`). That format happens to compare correctly with `<` and `>`, because the year-month-day ordering matches alphabetical ordering:

```sql
SELECT id, ordered_at, status FROM orders WHERE ordered_at >= '2024-01-01' ORDER BY ordered_at;
```

```text
id | ordered_at | status
10 | 2024-01-03 | completed
11 | 2024-02-14 | pending
12 | 2024-03-09 | completed
13 | 2024-04-22 | completed
14 | 2024-05-05 | cancelled
15 | 2024-06-18 | pending
```

Note: **dates have to be written as `YYYY-MM-DD` (zero-padded) for this comparison to work**. Written as `2024-1-3`, string comparison goes wrong.

:::tip[💡 Tip]
Don't put quotes around the column name in a `WHERE` condition (it would become a string), but always put single quotes around text values. How to tell? Is it a "column" or a "value"? `price` is a column; `'價格'` is a value.
:::

:::warning[⚠️ Common mistake]
Does `SELECT * FROM books WHERE price = '420'` work? In SQLite, because types are lenient, yes; but in a database like MySQL that has to convert the type it may be slower or behave differently. **Write numbers as numbers** (no quotes) and only quote text — that's the most reliable style.
:::

:::example[📝 Example 1: Find books published before 2020]
**Question**: Write a SQL statement listing the titles and publication years of books whose `published_year` is less than 2020.

**Steps**:

1. Columns to show: `title`, `published_year`.
2. Condition: `published_year < 2020`.
3. Table: `books`.

**Answer**:

```sql
SELECT title, published_year FROM books WHERE published_year < 2020;
```

There are 4 books: 《深夜書店》 (2019), 《海邊的燈塔》 (2018), 《居家收納指南》 (2019) and 《旅行英語速成》 (2017).
:::

:::example[📝 Example 2: Find cancelled orders]
**Question**: List the order IDs and order dates of orders with status `cancelled`.

**Steps**:

1. The table is `orders`.
2. Columns to show: `id`, `ordered_at`.
3. Condition: `status = 'cancelled'` (text values need single quotes).

**Answer**:

```sql
SELECT id, ordered_at FROM orders WHERE status = 'cancelled';
```

The result is order 5 (2023-05-20) and order 14 (2024-05-05).
:::

:::try[🧪 Try it]
Write a SQL statement to find the titles and prices of books whose `stock` is 0. Then write another to find books whose `category_id` is not 2.
:::

:::key[🔑 Key terms]
**`WHERE`**: the filtering clause. **Comparison operators**: `=`, `<>`, `>`, `<`, `>=`, `<=`. **ISO date format**: `YYYY-MM-DD`, which can be compared directly as text.
:::

:::quiz[🧠 Quiz 3-1]
**1. To find books priced above 400, how should the condition be written?**
- [x] `WHERE price > 400`
- [ ] `WHERE price => 400`
- [ ] `WHERE price > '400'` — the most standard form

> Explanation: Write numbers bare, with no quotes; the comparison operator is `>=`, not `=>`.

**2. Which operator means "not equal to" in SQL?**
- [x] `<>`
- [ ] `==`
- [ ] `=/=`

> Explanation: SQL writes not-equal as `<>` (you may also use `!=`).

**3. For a date column in `YYYY-MM-DD` format, which condition finds orders from 2024 onward?**
- [x] `ordered_at >= '2024-01-01'`
- [ ] `ordered_at >= 2024`
- [ ] `ordered_at LIKE 2024`

> Explanation: Dates are stored as text, so compare them with text in the same format: `ordered_at >= '2024-01-01'`.
:::

## 3-2 Combining conditions: AND, OR, NOT

In practice there is rarely just one condition. Use `AND`, `OR` and `NOT` to combine them:

- `AND`: true only when both conditions are true.
- `OR`: true when at least one is true.
- `NOT`: flips the result.

```sql
SELECT title, price FROM books WHERE category_id = 2 AND price < 500;
```

```text
title            | price
程式設計的第一步 | 420
資料庫原理入門   | 480
```

### Parentheses and precedence

`AND` binds tighter than `OR` — just like multiplication before addition. This condition **does not** mean what you might think:

```text
category_id = 1 OR category_id = 4 AND price > 300
```

The database evaluates the right-hand side `category_id = 4 AND price > 300` first, then combines it with the left-hand side using `OR`. To say "first pick these categories, then limit the price", you must add parentheses:

```sql
SELECT title, price FROM books
WHERE (category_id = 2 OR category_id = 3) AND price >= 450
ORDER BY price;
```

```text
title                | price
創意行銷密碼         | 450
資料庫原理入門       | 480
Python 資料分析入門 | 520
SQL 實戰手冊         | 560
```

### BETWEEN, IN and LIKE

`BETWEEN a AND b` means "between a and b, inclusive":

```sql
SELECT title, price FROM books WHERE price BETWEEN 300 AND 400 ORDER BY price;
```

```text
title          | price
簡單做菜 100 道 | 300
海邊的燈塔     | 320
城市漫遊記     | 350
深夜書店       | 360
小資理財術     | 380
```

`IN (list)` is a chain of `OR`s written more compactly:

```sql
SELECT title FROM books WHERE category_id IN (1, 4) ORDER BY title;
```

`LIKE` is for text pattern matching. Two common wildcards: `%` means "zero or more characters", and `_` means "exactly one character".

```sql
SELECT title FROM books WHERE title LIKE '%入門%';
```

```text
title
資料庫原理入門
Python 資料分析入門
```

| Pattern | Meaning |
| --- | --- |
| `LIKE '王%'` | starts with "王" |
| `LIKE '%書店'` | ends with "書店" |
| `LIKE '%入門%'` | contains "入門" |
| `LIKE '__書店'` | two characters followed by "書店" (for example "深夜書店") |

:::tip[💡 Tip]
When several conditions share the same column with `OR`, `IN` is shorter; to exclude a set of values, use `NOT IN (1, 2)`. But beware: if the `NOT IN` list contains `NULL`, the result can come back completely empty (the three-valued-logic trap in SQL, explained in section 3-3).
:::

:::warning[⚠️ Common mistake]
A condition without parentheses like `WHERE category_id = 1 OR category_id = 4 AND price > 300` gives wrong results because of precedence. **When in doubt, always add parentheses** — it also reads better.
:::

:::example[📝 Example 1: A condition with parentheses]
**Question**: Find books in the "literature" or "lifestyle" categories whose price is above 300. Write the SQL condition.

**Steps**:

1. "Literature" is `category_id = 1` and "lifestyle" is `category_id = 4` → join them with `OR` and wrap in parentheses.
2. Price above 300 → `price > 300`.
3. Combine the two parts with `AND`.

**Answer**: `WHERE (category_id = 1 OR category_id = 4) AND price > 300`.
:::

:::example[📝 Example 2: Finding a title with LIKE]
**Question**: List every book whose title contains the two characters "書店".

**Steps**:

1. Text matching uses `LIKE`.
2. The keyword is somewhere inside the string, position unknown → use `%` on both sides.
3. Write `WHERE title LIKE '%書店%'`.

**Answer**: The result is 《深夜書店》.
:::

:::try[🧪 Try it]
Write a SQL statement to find "computer & tech" books with stock above 0; then another to find members who joined in 2023 or 2024 (hint: `joined_at >= '2023-01-01'`).
:::

:::key[🔑 Key terms]
**`AND` / `OR` / `NOT`**: logical operators. **Precedence**: `AND` before `OR`; parentheses change the order. **`BETWEEN a AND b`**: an inclusive range. **`IN`**: matches one item in a list. **`LIKE`**: wildcard matching — `%` any characters, `_` one character.
:::

:::quiz[🧠 Quiz 3-2]
**1. To find books "cheaper than 300 **and** in the lifestyle category", how is the condition written?**
- [x] `WHERE category_id = 4 AND price < 300`
- [ ] `WHERE category_id = 4 OR price < 300`
- [ ] `WHERE category_id = 4 NOT price < 300`

> Explanation: Both conditions must hold, so use `AND`.

**2. Does `price BETWEEN 300 AND 400` include 300 and 400?**
- [x] Both endpoints are included
- [ ] Neither endpoint is included
- [ ] Only 300 is included

> Explanation: `BETWEEN` is a closed interval, equal to `price >= 300 AND price <= 400`.

**3. What does `title LIKE '%入門%'` find?**
- [x] Books whose title contains "入門" anywhere
- [ ] Books whose title starts with "入門"
- [ ] Books whose title ends with "入門"

> Explanation: `%` stands for any number of characters, so it can go before and after.
:::

## 3-3 Handling NULL and conditional logic

**`NULL` means "no value"** — for example a new member's `city` hasn't been filled in yet. It is not the empty string `''`, and it is not the number 0. Comparing `NULL` with anything is **neither true nor false — it's "unknown"**.

```sql
SELECT name, city FROM customers WHERE city IS NULL;
```

```text
name   | city
吳俊宏 | NULL
```

To find data that is not null, use `IS NOT NULL`:

```sql
SELECT name, city FROM customers WHERE city IS NOT NULL;
```

These two forms are **wrong** and return nothing:

```text
WHERE city = NULL      -- 永遠是「未知」，不會成立
WHERE city <> NULL     -- 同樣不會成立
```

### COALESCE: replacing NULL with something readable

`COALESCE(column, replacement)` returns the first value that is not `NULL`. Handy for display:

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers ORDER BY id;
```

```text
name   | city
王小明 | 台北
林雅婷 | 台中
陳志明 | 高雄
黃美華 | 台北
張家豪 | 台中
李心怡 | 台南
吳俊宏 | 未填
郭佩君 | 台北
曾建國 | 台中
```

`IFNULL(column, replacement)` also works in SQLite and MySQL with the same effect (SQL Server calls it `ISNULL`, PostgreSQL uses `COALESCE`).

### CASE: an if...else inside a query

`CASE WHEN ... THEN ... ELSE ... END` produces different results depending on conditions. For example, splitting prices into three levels:

```sql
SELECT title, price,
  CASE
    WHEN price >= 500 THEN '高'
    WHEN price >= 350 THEN '中'
    ELSE '低'
  END AS level
FROM books;
```

```text
title                | price | level
程式設計的第一步     | 420   | 中
SQL 實戰手冊         | 560   | 高
資料庫原理入門       | 480   | 中
深夜書店             | 360   | 中
海邊的燈塔           | 320   | 低
城市漫遊記           | 350   | 中
小資理財術           | 380   | 中
創意行銷密碼         | 450   | 中
簡單做菜 100 道      | 300   | 低
居家收納指南         | 280   | 低
Python 資料分析入門 | 520   | 高
旅行英語速成         | 260   | 低
```

`CASE` checks the `WHEN`s **from top to bottom**; the first one that is true supplies its `THEN`, and nothing after it is checked. So the order of the `WHEN`s matters: if you wrote `price >= 350` first, the 560-dollar book would also be classified as "中" (medium).

:::tip[💡 Tip]
Since the expression only finds "the first one that is true", arrange `CASE` conditions from **most specific to broadest** (first `>= 500`, then `>= 350`, finally `ELSE`) so earlier conditions don't swallow later ones.
:::

:::warning[⚠️ Common mistake]
`WHERE city = NULL` and `WHERE city <> NULL` both return nothing; use `IS NULL` / `IS NOT NULL`. Also, `''` (the empty string) is not `NULL`: `WHERE city = ''` finds rows that do have a value that happens to be empty. Don't mix the two.
:::

:::example[📝 Example 1: Filling in default text with COALESCE]
**Question**: List every member's name and city, showing "未填" when the city isn't filled in.

**Steps**:

1. The columns are `name` and `city`.
2. City may be `NULL`, so replace it with `COALESCE(city, '未填')`.
3. Alias it back to `city` for readability.

**Answer**:

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers;
```
:::

:::example[📝 Example 2: Grading stock with CASE]
**Question**: Write SQL showing the title and a stock status: 0 shows "缺貨", 1 to 10 shows "偏低", everything else shows "充足".

**Steps**:

1. Check the narrowest case first: `WHEN stock = 0 THEN '缺貨'`.
2. Then `WHEN stock <= 10 THEN '偏低'`.
3. Everything else uses `ELSE '充足'`.

**Answer**:

```sql
SELECT title, stock,
  CASE
    WHEN stock = 0 THEN '缺貨'
    WHEN stock <= 10 THEN '偏低'
    ELSE '充足'
  END AS stock_status
FROM books;
```
:::

:::try[🧪 Try it]
Use `CASE` to write a SQL statement that shows the order status `completed` as "完成", `pending` as "處理中" and anything else as "其他". Then notice what happens to rows that match nothing if there is no `ELSE` (hint: they get `NULL`).
:::

:::key[🔑 Key terms]
**`NULL`**: no value — different from 0 and from the empty string. **`IS NULL` / `IS NOT NULL`**: the correct way to test for missing values. **`COALESCE`**: return the first non-null value. **`CASE`**: a conditional expression.
:::

:::quiz[🧠 Quiz 3-3]
**1. To find members whose `city` column is missing, which condition is correct?**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = ''`

> Explanation: `NULL` can only be tested with `IS NULL`; `= NULL` is always "unknown".

**2. What is `COALESCE(city, '未填')` for?**
- [x] Show "未填" when `city` is NULL; otherwise show the original value
- [ ] Change every city to "未填"
- [ ] Delete the rows whose `city` is NULL

> Explanation: `COALESCE` returns the first value that is not NULL, which is perfect for supplying display text.

**3. In a `CASE` expression, if no `WHEN` matches and there is no `ELSE`, what is the result?**
- [x] NULL
- [ ] 0
- [ ] An error, and the query fails

> Explanation: With no `ELSE`, rows where nothing matched get `NULL`.
:::

## 3-4 Ordering and limiting: ORDER BY and LIMIT

The rows a database returns have no guaranteed order. To arrange the result by a column, use `ORDER BY`:

```sql
SELECT title, price FROM books ORDER BY price DESC;
```

- `ASC`: small to large (the default; can be omitted).
- `DESC`: large to small.

You can name several columns: it sorts by the first, and only looks at the second when values tie:

```sql
SELECT title, price FROM books ORDER BY price DESC, title LIMIT 5;
```

```text
title                | price
SQL 實戰手冊         | 560
Python 資料分析入門 | 520
資料庫原理入門       | 480
創意行銷密碼         | 450
程式設計的第一步     | 420
```

### Where does NULL sort?

With `ORDER BY city`, `NULL` comes first (SQLite's behaviour):

```sql
SELECT name, city FROM customers ORDER BY city, name;
```

```text
name   | city
吳俊宏 | NULL
張家豪 | 台中
曾建國 | 台中
林雅婷 | 台中
王小明 | 台北
郭佩君 | 台北
黃美華 | 台北
李心怡 | 台南
陳志明 | 高雄
```

Different databases behave differently (MySQL treats NULL as smallest or largest depending on ASC/DESC; PostgreSQL treats NULL as largest by default), so for important queries it's worth controlling it explicitly with something like `ORDER BY city IS NULL, city` (SQLite and MySQL support this boolean sort).

### Paging: LIMIT and OFFSET

`LIMIT 3` takes the first 3 rows; `OFFSET 3` skips the first 3 rows. Together they give you "pages":

```sql
SELECT title, price FROM books ORDER BY price DESC LIMIT 3 OFFSET 3;
```

```text
title          | price
創意行銷密碼   | 450
程式設計的第一步 | 420
小資理財術     | 380
```

Page 1 (`LIMIT 3 OFFSET 0`) is the top three; page 2 (`OFFSET 3`) is ranks 4 to 6. The `OFFSET` number equals "the rows in all the earlier pages added up".

:::tip[💡 Tip]
When sorting by a column that may tie, add a second sort column (for example `ORDER BY price DESC, id`) so the result is stable and predictable. This matters most when paging — otherwise the next page may repeat rows or miss some.
:::

:::warning[⚠️ Common mistake]
`SELECT * FROM books LIMIT 10;` is not "the 10 most expensive books" — it's just the first 10 rows in whatever order you get. To sort, you must write `ORDER BY`, and `ORDER BY` always goes before `LIMIT`. Another common slip is confusing `LIMIT` with `OFFSET`: `LIMIT 10, 3` (MySQL's shorthand) means something different — standard SQL uses `LIMIT ... OFFSET ...`.
:::

:::example[📝 Example 1: The three books with the most stock]
**Question**: Sort by stock, highest first, and list the top three books' titles and stock.

**Steps**:

1. Show `title`, `stock`.
2. Sort by `stock` from high to low → `ORDER BY stock DESC`.
3. Take only the first three rows → `LIMIT 3`.

**Answer**:

```sql
SELECT title, stock FROM books ORDER BY stock DESC LIMIT 3;
```

The results are 《旅行英語速成》 (40), 《簡單做菜 100 道》 (30) and 《深夜書店》 (25), in that order.
:::

:::example[📝 Example 2: Page two]
**Question**: The bookstore's web page shows 5 books per page, sorted by title. Which 5 books appear on page two?

**Steps**:

1. Page two skips the 5 rows of page one → `OFFSET 5`.
2. Take 5 rows per page → `LIMIT 5`.
3. Sort by title → `ORDER BY title`.

**Answer**:

```sql
SELECT title FROM books ORDER BY title LIMIT 5 OFFSET 5;
```
:::

:::try[🧪 Try it]
Write a SQL statement listing the first 4 members' names and `joined_at`, newest first. Then think: if you wanted to reverse the order, which word would you change?
:::

:::key[🔑 Key terms]
**`ORDER BY`**: the sorting clause — `ASC` ascending, `DESC` descending. **Multi-column sort**: sort by the first column, then the second for ties. **`LIMIT`**: how many rows to take. **`OFFSET`**: how many rows to skip. **Paging**: the `LIMIT ... OFFSET ...` combination.
:::

:::quiz[🧠 Quiz 3-4]
**1. To sort books by price from high to low, what is the correct form?**
- [x] `ORDER BY price DESC`
- [ ] `ORDER BY price ASC`
- [ ] `SORT BY price HIGH`

> Explanation: `DESC` (descending) goes from large to small; `ASC` goes from small to large.

**2. Which statement returns "the 4th to 6th most expensive books"?**
- [x] `ORDER BY price DESC LIMIT 3 OFFSET 3`
- [ ] `ORDER BY price DESC LIMIT 6`
- [ ] `ORDER BY price ASC LIMIT 3 OFFSET 6`

> Explanation: Sort first, then skip the first 3 rows and take 3 — that's ranks 4 to 6.

**3. Which statement about `ORDER BY` is correct?**
- [x] You can name several columns, for example `ORDER BY price DESC, title`
- [ ] It must come before `WHERE`
- [ ] It can only sort one column at a time

> Explanation: Multiple columns are separated by commas; `ORDER BY` goes after `WHERE` and before `LIMIT`.
:::

:::challenge[🔥 Challenge]
The bookstore wants to send "we miss you" reminder emails: find members who joined before 2024 and whose city is not "台北", sort them by join date oldest first, and use `CASE` to display the city as "外縣市（城市）". Write the complete SQL (hint: people with `city IS NULL` are not in Taipei — remember to handle them).
:::

:::exam[🏆 Chapter 3 test]
**1. Which condition finds books whose `price` is greater than 400?**
- [x] `WHERE price > 400`
- [ ] `WHERE price >= 400` (this includes 400)
- [ ] `WHERE price GT 400`

> Explanation: Greater than is `>`; `>=` also includes rows equal to 400.

**2. When `AND` and `OR` are mixed, which operator takes precedence?**
- [x] `AND`
- [ ] `OR`
- [ ] Whichever is written first

> Explanation: Just as multiplication comes before addition, `AND` comes before `OR`; parentheses change the order.

**3. To find members whose `city` column is NULL, the condition is?**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = 'NULL'`

> Explanation: Testing for a missing value requires `IS NULL`; `= NULL` is never true.

**4. Which statement finds books whose title starts with "深夜"?**
- [x] `WHERE title LIKE '深夜%'`
- [ ] `WHERE title LIKE '%深夜'`
- [ ] `WHERE title = '深夜'`

> Explanation: `%` on the right means "anything can follow", so the title starts with those characters.

**5. `price BETWEEN 300 AND 400` is equivalent to which condition?**
- [x] `price >= 300 AND price <= 400`
- [ ] `price > 300 AND price < 400`
- [ ] `price >= 300 OR price <= 400`

> Explanation: `BETWEEN` includes both ends, so it is the combination of `>=` and `<=`, joined by AND.

**6. What does `COALESCE(city, '未填')` return when `city` is `'台北'`?**
- [x] 台北
- [ ] 未填
- [ ] NULL

> Explanation: `COALESCE` returns the first non-null value; here `city` has a value, so it is returned directly.

**7. Which statement correctly sorts by stock from high to low and takes only the top 3 rows?**
- [x] `SELECT title FROM books ORDER BY stock DESC LIMIT 3;`
- [ ] `SELECT title FROM books LIMIT 3 ORDER BY stock DESC;`
- [ ] `SELECT title FROM books ORDER BY stock ASC LIMIT 3;`

> Explanation: `ORDER BY` must come before `LIMIT`, and high-to-low uses `DESC`.

**8. What does `LIMIT 5 OFFSET 10` mean?**
- [x] Skip the first 10 rows, then take the next 5
- [ ] Take rows 5 through 10
- [ ] Take 5 of the first 10 rows

> Explanation: `OFFSET` means "skip this many rows first", and `LIMIT` means "then take this many rows".

**9. In SQLite, when you `ORDER BY city`, where do `NULL`s sort?**
- [x] First
- [ ] Last
- [ ] They are deleted automatically

> Explanation: SQLite treats NULL as the smallest value, so it comes first in ascending order; other databases may differ.

**10. You want the result column renamed to `price_level` with a price-based grade. Which expression should you use?**
- [x] `CASE WHEN price >= 500 THEN '高' ELSE '低' END AS price_level`
- [ ] `COALESCE(price, 'price_level')`
- [ ] `price AS price_level = CASE END`

> Explanation: Grading needs conditional logic: `CASE ... WHEN ... THEN ... ELSE ... END`, with `AS` to give the alias.
:::
