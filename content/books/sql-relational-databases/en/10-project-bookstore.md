---
title: 'Hands-on Project: A Bookstore Database'
order: 10
level: 2
minutes: 22
summary: 'Bring together everything from the first nine chapters: start from requirements and tables, build an order-total view, write six reports (category revenue, member spending ranking, monthly revenue, unsold books, stock alerts and average order value), then export the results and connect them to Python.'
---

:::note[📌 Chapter overview]
This is a **project chapter**. We treat "Bookish Bookstore" as a small real-world project: confirm the requirements and data, then write the report queries the owner asked for step by step, and finally export the results to CSV and hook them up to a Python program. Open your `bookstore.db` and follow along.
:::

## 10-1 Project goal: read the requirements first

The bookstore owner sends a message:

> "I'd like to know: which category sells best, which customers spend the most, how much we make each month, whether any book isn't selling, which books are nearly out of stock, and how much an average order is worth. Just send me a report every week."

Someone who knows SQL doesn't open the database first — they turn that message into a **list of questions**. Taking it sentence by sentence:

| What the owner said | The question to answer | Tables needed |
| --- | --- | --- |
| which category sells best | Revenue from `completed` orders per category | `categories`, `books`, `order_items`, `orders` |
| which customers spend the most | Cumulative spending per member (top 5) | `customers`, `orders`, `order_items` |
| how much we make each month | Monthly revenue (by order date) | `orders`, `order_items` |
| whether any book isn't selling | Books that don't appear on any completed order | `books`, `order_items`, `orders` |
| which books are nearly out of stock | Books with stock at or below 5 | `books` |
| how much an average order is worth | Average amount of a completed order | `orders`, `order_items` |

### The project tables, recapped

The five tables created in Chapter 2:

```text
categories (id, name)
books (id, title, author, category_id, price, stock, published_year)
customers (id, name, email, city, joined_at)
orders (id, customer_id, ordered_at, status)
order_items (id, order_id, book_id, quantity, unit_price)
```

**Key columns to remember**:

- `orders.status`: only orders with `'completed'` count as real revenue.
- `order_items.unit_price`: the price at the time of ordering — use it to calculate amounts, not `books.price`.
- The amount formula: `quantity * unit_price`.

:::tip[💡 Tip]
Before building a report, write down its "definition" (how the number is calculated): does "revenue" for this report include `pending` and `cancelled` orders? This book always counts **only `status = 'completed'`**. Define it clearly up front so nobody argues later.
:::

:::warning[⚠️ Common mistake]
Forgetting to filter order status and simply running `SUM(quantity * unit_price)` counts cancelled and pending orders as revenue too. In this book's data the total of all line items is 12640, but the revenue of completed orders is really 8240 — over a thousand more than it should be.
:::

:::example[📝 Example 1: Turn a requirement into a question]
**Question**: The owner adds: "I'd like to know when each customer last bought something." Which tables would you query, and in what order?

**Steps**:

1. You need the customer's name → `customers`.
2. Each customer's order dates → `orders`.
3. Take the largest `ordered_at` per customer, `MAX(ordered_at)`, with a group per customer (`GROUP BY customer`).
4. Customers with no orders can be kept with `LEFT JOIN`.

**Answer**: `customers LEFT JOIN orders ON ...`, group by customer and take `MAX(ordered_at)`.
:::

:::example[📝 Example 2: Confirm the definition of "revenue"]
**Question**: Which of these calculations gives "revenue from completed orders"?
① `SELECT SUM(quantity * unit_price) FROM order_items;`
② A `SUM` after joining `order_items` and `orders` with `WHERE o.status = 'completed'`.
③ `SELECT SUM(price) FROM books;`

**Steps**:

1. ① doesn't filter order status, so it includes cancelled and pending orders.
2. ② joins `orders` and filters for `completed` — correct.
3. ③ totals the list prices of the books, which has nothing to do with revenue.

**Answer**: ②.
:::

:::try[🧪 Try it]
Read the owner's message again and add one question you think he'd "also like to know" (for example, "which author sells best"), then write down which tables it needs.
:::

:::key[🔑 Key terms]
**Project requirement**: a question the user wants answered. **Definition**: the rule for how a report's numbers are calculated (for example, whether cancelled orders count). **Revenue**: in this book, `SUM(quantity * unit_price)` over `completed` orders.
:::

:::quiz[🧠 Quiz 10-1]
**1. The owner says "which category sells best" — what's the best way to answer?**
- [x] Group by category and compute revenue (or quantity) from completed orders
- [ ] Just run `SELECT * FROM books;`
- [ ] Count the rows in `customers`

> Explanation: "One number per category" means JOIN the categories and `GROUP BY` category.

**2. Which order status does this book count when calculating revenue?**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> Explanation: Only completed orders count as real revenue.

**3. Which price column should you use to calculate the amount of an order line item?**
- [x] `order_items.unit_price`
- [ ] `books.price`
- [ ] `books.published_year`

> Explanation: `unit_price` is the price at the time of ordering — the right basis for historical amounts.
:::

## 10-2 Check the data and build an order-total view

### Step 1: Confirm the data is all there

```sql
SELECT COUNT(*) AS orders, (SELECT COUNT(*) FROM order_items) AS items,
       (SELECT COUNT(*) FROM customers) AS customers
FROM orders;
```

```text
orders | items | customers
15     | 26    | 9
```

The result should be 15 orders, 26 line items and 9 members. If the numbers are off, go back to Chapter 2 and re-run the full creation script.

### Step 2: Create an "order total" view

Many reports are based on "how much one order was worth", so let's make it a VIEW called `v_order_totals`:

```sql
CREATE VIEW v_order_totals AS
SELECT o.id AS order_id,
       o.customer_id,
       o.ordered_at,
       o.status,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id;
```

Query the first five orders:

```sql
SELECT * FROM v_order_totals ORDER BY order_id LIMIT 5;
```

```text
order_id | customer_id | ordered_at | status    | total
1        | 1           | 2023-01-10 | completed | 1140
2        | 2           | 2023-02-05 | completed | 380
3        | 1           | 2023-03-12 | completed | 860
4        | 3           | 2023-04-02 | completed | 1040
5        | 4           | 2023-05-20 | cancelled | 760
```

With this VIEW in place, "order total" is easy to use later. For example, the average order amount per status:

```sql
SELECT status, COUNT(*) AS orders, ROUND(AVG(total), 1) AS avg_total
FROM v_order_totals
GROUP BY status
ORDER BY orders DESC;
```

```text
status    | orders | avg_total
completed | 10     | 824.0
pending   | 3      | 1120.0
cancelled | 2      | 520.0
```

(`pending` averages higher because orders 15 and 11 have more items — and they aren't paid yet, so they don't count as revenue.)

:::tip[💡 Tip]
See `COALESCE(SUM(...), 0)`? Because we used `LEFT JOIN`, if an order had no line items at all, `SUM` would be `NULL`; `COALESCE` turns it into 0 so the report doesn't show a blank amount.
:::

:::warning[⚠️ Common mistake]
"Creating a VIEW" only needs doing once. If you run `CREATE VIEW v_order_totals AS ...` a second time you get `table v_order_totals already exists`. To rebuild it, `DROP VIEW v_order_totals;` first, then create it again.
:::

:::example[📝 Example 1: Why an order-total view?]
**Question**: Why make "order total" a VIEW instead of rewriting it on every query?

**Steps**:

1. The order total needs a JOIN to `order_items` and `SUM(quantity * unit_price)` — long to write each time.
2. Several reports use the same calculation.
3. As a VIEW it's just `SELECT * FROM v_order_totals`, and everyone uses the same definition.

**Answer**: It reduces repetition, guarantees a consistent calculation and can be reused.
:::

:::example[📝 Example 2: Find the highest-total orders]
**Question**: Use `v_order_totals` to find the top three orders by total (showing ID, date, status and total).

**Steps**:

1. Query `v_order_totals`.
2. `ORDER BY total DESC`.
3. `LIMIT 3`.

**Answer**:

```sql
SELECT order_id, ordered_at, status, total
FROM v_order_totals
ORDER BY total DESC
LIMIT 3;
```
:::

:::try[🧪 Try it]
Use `v_order_totals` to write a SQL statement listing the order ID and total of orders with status `completed` whose total is above 1000.
:::

:::key[🔑 Key terms]
**`v_order_totals`**: a view with each order's total. **`COALESCE` with aggregates**: turns the `NULL` of an order with no line items into 0. **`DROP VIEW ...`**: removes a view so you can recreate it after changing its definition.
:::

:::quiz[🧠 Quiz 10-2]
**1. When creating `v_order_totals`, why use `LEFT JOIN order_items` rather than `INNER JOIN`?**
- [x] So orders with no line items are kept and show a total of 0
- [ ] Because `INNER JOIN` syntax is longer
- [ ] No difference; the results are identical

> Explanation: Only `LEFT JOIN` keeps orders without line items; paired with `COALESCE` it turns NULL into 0.

**2. What happens if you run the same `CREATE VIEW` statement twice?**
- [x] You get the error `table v_order_totals already exists`
- [ ] It redefines the view automatically with no error
- [ ] It deletes the original data

> Explanation: Drop the view first, or use `CREATE VIEW IF NOT EXISTS` (which won't update an existing definition).

**3. When creating `v_order_totals`, why use `COALESCE(SUM(...), 0)`?**
- [x] So orders without line items show a total of 0 instead of NULL
- [ ] To turn the total into text
- [ ] To prevent SQL injection

> Explanation: With a `LEFT JOIN` and no match, `SUM` returns NULL; `COALESCE` turns it into 0 so the report never shows a blank.
:::

## 10-3 Writing the core report queries

These six queries are the core reports the owner asked for. Each one is written without `v_order_totals`, joining the original tables directly.

### Report 1: Revenue by category

```sql
SELECT c.name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
FROM categories c
JOIN books b ON b.category_id = c.id
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY revenue DESC;
```

```text
category | revenue
電腦科技 | 3980
文學小說 | 2680
商業理財 | 1280
生活風格 | 300
```

### Report 2: Member spending ranking (top 5)

```sql
SELECT c.name AS customer, COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY spent DESC
LIMIT 5;
```

```text
customer | orders | spent
王小明   | 3      | 2420
陳志明   | 2      | 2160
林雅婷   | 2      | 1470
張家豪   | 1      | 900
郭佩君   | 1      | 670
```

Note `COUNT(DISTINCT o.id)`: because we joined `order_items`, one order appears on several rows, so `DISTINCT` is needed or the order count comes out too high.

### Report 3: Monthly revenue

```sql
SELECT strftime('%Y-%m', o.ordered_at) AS month,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY month
ORDER BY month;
```

```text
month   | orders | revenue
2023-01 | 1      | 1140
2023-02 | 1      | 380
2023-03 | 1      | 860
2023-04 | 1      | 1040
2023-07 | 1      | 1090
2023-08 | 1      | 900
2023-11 | 1      | 620
2024-01 | 1      | 420
2024-03 | 1      | 1120
2024-04 | 1      | 670
```

### Report 4: Books never sold

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

```text
title
資料庫原理入門
居家收納指南
```

These two books only ever appeared in cancelled orders, so they have never really been sold.

### Report 5: Stock alerts

```sql
SELECT id, title, stock
FROM books
WHERE stock <= 5
ORDER BY stock, id;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 0
10 | 居家收納指南     | 0
8  | 創意行銷密碼     | 5
```

### Report 6: Average order value

```sql
SELECT ROUND(SUM(oi.quantity * oi.unit_price) / 10.0, 1) AS avg_order_value
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed';
```

```text
avg_order_value
824.0
```

`10.0` is the number of completed orders. In real work you'd compute the count dynamically with `COUNT(DISTINCT o.id)` instead of hard-coding it — try replacing `/ 10.0` with `/ (SELECT COUNT(*) FROM orders WHERE status = 'completed')`.

:::tip[💡 Tip]
Save each report as a `.sql` file (for example `report_category_revenue.sql`) and write a `--` comment at the top spelling out: purpose, definition (only completed orders or not), and change history. Next week when the owner asks for the same report, just run the file.
:::

:::warning[⚠️ Common mistake]
Report 2 uses "group after JOIN": without `WHERE o.status = 'completed'`, every order (cancelled included) gets counted in `spent`. Another common slip is using `COUNT(*)` for the order count in a multi-table JOIN — that gives the number of line items instead. Use `COUNT(DISTINCT o.id)`.
:::

:::example[📝 Example 1: Revenue and order count per year]
**Question**: Write a SQL statement computing the annual revenue and order count for 2023 and 2024 separately.

**Steps**:

1. Extract the year with `strftime('%Y', o.ordered_at)` and group by it.
2. Filter `o.status = 'completed'`.
3. Compute `COUNT(DISTINCT o.id)` and `SUM(oi.quantity * oi.unit_price)`.

**Answer**:

```sql
SELECT strftime('%Y', o.ordered_at) AS year,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY year
ORDER BY year;
```

Result: 2023 has 7 orders with revenue 6030; 2024 has 3 orders with revenue 2210.
:::

:::example[📝 Example 2: The best-selling books]
**Question**: Write a SQL statement listing the top 5 titles by quantity sold (total quantity) on completed orders.

**Steps**:

1. JOIN `books`, `order_items` and `orders`.
2. Condition `o.status = 'completed'`.
3. Group by book: `GROUP BY b.id`, compute `SUM(oi.quantity)`, sort and `LIMIT 5`.

**Answer**:

```sql
SELECT b.title, SUM(oi.quantity) AS sold
FROM books b
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY b.id
ORDER BY sold DESC, b.id
LIMIT 5;
```
:::

:::try[🧪 Try it]
Write a SQL statement finding members who have "never had a completed order" (only 曾建國 should remain), then try computing each member's "date of their last completed order".
:::

:::key[🔑 Key terms]
**`COUNT(DISTINCT o.id)`**: the correct way to count orders after a multi-table join. **`strftime('%Y-%m', ...)`**: the usual way to group by month. **Consistent definition**: every revenue report counts only `completed`. **`NOT EXISTS`**: finds a relationship that never happened.
:::

:::quiz[🧠 Quiz 10-3]
**1. Which statement most correctly computes "revenue per category"?**
- [x] `SELECT c.name, SUM(oi.quantity * oi.unit_price) FROM categories c JOIN books b ON b.category_id = c.id JOIN order_items oi ON oi.book_id = b.id JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed' GROUP BY c.id;`
- [ ] `SELECT c.name, SUM(b.price) FROM categories c JOIN books b ON b.category_id = c.id GROUP BY c.id;`
- [ ] `SELECT name, COUNT(*) FROM categories GROUP BY id;`

> Explanation: You have to join categories, books, line items and orders, filter the status, then sum line-item amounts per category.

**2. In the "member spending ranking" report, why count orders with `COUNT(DISTINCT o.id)`?**
- [x] Because after joining `order_items` the same order appears on several rows, and needs deduplicating
- [ ] Because `COUNT(*)` can't be used in a JOIN
- [ ] Because `DISTINCT` makes the query faster

> Explanation: One order paired with several line items repeats, so `DISTINCT` stops the count being too high.

**3. What's the most direct way to find books "never bought on a completed order"?**
- [x] Use `NOT EXISTS` to check whether the book appears in the line items of completed orders
- [ ] Use `SELECT * FROM books;`
- [ ] Use `LEFT JOIN` with no conditions afterwards

> Explanation: `NOT EXISTS` pinpoints the relationships that don't exist.
:::

## 10-4 Exporting reports, connecting Python, and further practice

### Exporting to CSV

**DB Browser for SQLite**: run the query on the Execute SQL tab, then choose "Export" above the results grid → CSV.

**Command-line tool (optional)**: `sqlite3` has CSV export built in:

```text
sqlite3 -header -csv bookstore.db "SELECT * FROM v_order_totals ORDER BY order_id;" > orders.csv
```

`-header` puts the column names on the first row; `-csv` outputs CSV format.

### Running queries from Python

Python has a built-in `sqlite3` module — nothing to install:

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
con.row_factory = sqlite3.Row

rows = con.execute("""
    SELECT c.name AS customer,
           SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

for row in rows:
    print(f"{row['customer']}: {row['spent']}")
```

Output:

```text
王小明: 2420
陳志明: 2160
林雅婷: 1470
張家豪: 900
郭佩君: 670
```

A few points:

- **`con.row_factory = sqlite3.Row`** lets you read a result column by name (`row['spent']`), which is far more readable than by position (`row[1]`).
- Remember to pass variables with **parameterized queries** (Chapter 9): `con.execute("SELECT * FROM books WHERE id = ?", (book_id,))`.
- Call `con.close()` when done; remember `con.commit()` for writes.
- If you want Chinese text in reports, make sure output encoding is UTF-8 (on Windows, the command prompt may need `chcp 65001`).

### Further practice

1. **Author ranking**: which author's books sell best (by quantity sold)?
2. **Repeat purchase rate**: how many members have placed two or more completed orders?
3. **Category discount**: suppose you want to promote "電腦科技" with a 10% discount. Compute the discounted total (`CAST` or `ROUND`).
4. **Window functions**: use a CTE and `ROW_NUMBER()` (SQLite 3.25+) to produce "the top three most expensive books in each category". (`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`)
5. **Design a new table**: add "book reviews" (member, book, stars, text, date), write the create-table SQL and a query for "the top five books by average stars".
6. **Switch to PostgreSQL or MySQL**: rewrite this chapter's create-table SQL and experience the differences between databases (that uses MySQL's `AUTO_INCREMENT`, PostgreSQL's `SERIAL` and so on).

### After the book

You've gone from "can't read a single table" to writing real reports. Next up, we recommend:

- 《用試算表做資料分析》 (Spreadsheet Data Analysis): take query results into a spreadsheet for pivot tables and charts.
- 《資料視覺化》 (Data Visualization): turn the numbers from SQL into charts.
- 《後端入門：HTTP、API 與資料庫》 (Back-end Basics: HTTP, APIs and Databases): connect your database to a web back end.
- 《資料工程入門：ETL、資料倉儲與管線》 (Introduction to Data Engineering: ETL, Warehouses and Pipelines): the world after the data gets big.

:::tip[💡 Tip]
Put this chapter's six report queries and the `create view` into one `report.sql`, and next time a single run gives you every result. Keep maintaining that file and you're already practising the first step of data engineering.
:::

:::warning[⚠️ Common mistake]
If you open an exported CSV directly in Excel, Chinese text may come out garbled. That's usually an encoding problem: use "Data → From Text/CSV" and pick UTF-8. Also, commas and line breaks inside CSV fields must be properly quoted (most tools handle this automatically).
:::

:::example[📝 Example 1: Get titles and stock from Python]
**Question**: Write a Python program listing the title and stock of books with `stock <= 5`.

**Steps**:

1. Connect with `sqlite3.connect`.
2. Run `SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock`.
3. Print each row.

**Answer**:

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
for title, stock in con.execute("SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock"):
    print(title, stock)
con.close()
```
:::

:::example[📝 Example 2: Save the results to a CSV file]
**Question**: Use Python to write the "member spending ranking" results into `member_ranking.csv`.

**Steps**:

1. Run the ranking query.
2. Write the file with `csv.writer`, putting the column names on the first row.
3. Use `newline=""` to avoid extra blank lines on Windows.

**Answer**:

```python
import csv
import sqlite3

con = sqlite3.connect("bookstore.db")
rows = con.execute("""
    SELECT c.name, SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

with open("member_ranking.csv", "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["customer", "spent"])
    writer.writerows(rows)

con.close()
```
:::

:::try[🧪 Try it]
Try whichever further-practice exercise looks most fun (for example the `ROW_NUMBER()` per group), and save the SQL and its result into `report.sql`.
:::

:::key[🔑 Key terms]
**CSV export**: DB Browser's export button or the `sqlite3 -header -csv` command. **`sqlite3.Row`**: a Python row object that lets you read values by column name. **`ROW_NUMBER()`**: a window function, often used to rank within a group. **`utf-8-sig`**: writes a BOM when creating a CSV so Excel recognises Chinese correctly.
:::

:::quiz[🧠 Quiz 10-4]
**1. In Python's `sqlite3`, what must you set first to read values by column name (`row['spent']`)?**
- [x] `con.row_factory = sqlite3.Row`
- [ ] `con.execute("PRAGMA header")`
- [ ] Nothing — it works by default

> Explanation: By default rows come back as tuples; set `sqlite3.Row` to read them by column name.

**2. What does `sqlite3 -header -csv bookstore.db "SELECT ..."` output?**
- [x] CSV text including a header row
- [ ] An image file
- [ ] An HTML web page

> Explanation: `-header` adds a header row and `-csv` sets CSV output.

**3. When writing a CSV from Python, why use `encoding="utf-8-sig"`?**
- [x] So Excel recognises UTF-8 Chinese correctly
- [ ] It password-protects the file
- [ ] It makes the file bigger

> Explanation: `utf-8-sig` adds a BOM, which Excel uses to detect the encoding and avoid garbled Chinese.
:::

:::challenge[🔥 Challenge]
Design a "weekly operations summary" query (one SQL statement or several CTEs) that answers three of the owner's six questions at once: this month's revenue (using the latest month), the number of books currently flagged by the stock alert, and the top spender. Then use Python to write the result as a JSON file (hint: `json.dump`).
:::

:::exam[🏆 Chapter 10 test]
**1. Which order status does "revenue" count by default in the reports?**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> Explanation: Only completed orders count as real revenue.

**2. Which query builds the `v_order_totals` view?**
- [x] `orders LEFT JOIN order_items`, then `GROUP BY o.id` and sum
- [ ] A copy of the `customers` table
- [ ] A summary of the `books` table

> Explanation: Each order's total comes from summing its line items.

**3. The "revenue by category" report needs which tables?**
- [x] `categories`, `books`, `order_items`, `orders`
- [ ] Just `books`
- [ ] Just `customers` and `orders`

> Explanation: Category names are in `categories`, the mapping in `books`, amounts in `order_items` and status in `orders`.

**4. In a multi-table JOIN, which should you use to count orders?**
- [x] `COUNT(DISTINCT o.id)`
- [ ] `COUNT(*)`
- [ ] `COUNT(oi.id)`

> Explanation: After joining line items an order repeats, so `DISTINCT` is needed.

**5. To find books "never on any completed order", which is the most suitable?**
- [x] `NOT EXISTS` with a subquery
- [ ] `ORDER BY title`
- [ ] `LEFT JOIN` with no extra conditions

> Explanation: The subquery checks whether the book has any line item on a completed order; the ones without are the answer.

**6. What does the "average order value" in Report 6 equal?**
- [x] Total revenue of completed orders divided by the number of completed orders
- [ ] The sum of all book list prices
- [ ] Number of members divided by number of orders

> Explanation: Average order value is the average amount of a completed order.

**7. In Python, by default how do you read a value from a row returned by `sqlite3`?**
- [x] By positional index (like `row[1]`)
- [ ] By column name (like `row['name']`) without any setting
- [ ] Only with `row.get()`

> Explanation: Rows are tuples by default, so positional access works; for column names, set `row_factory = sqlite3.Row`.

**8. You want to hand query results to Excel to look at — which format is best to export?**
- [x] CSV
- [ ] ZIP
- [ ] A PDF form

> Explanation: CSV is the common table interchange format and Excel opens it directly.

**9. Which expression groups revenue by year-month?**
- [x] `GROUP BY strftime('%Y-%m', ordered_at)`
- [ ] `GROUP BY ordered_at`
- [ ] `GROUP BY month(ordered_at)`

> Explanation: SQLite extracts the year-month with `strftime('%Y-%m', ...)` and then groups by it.

**10. After finishing this book, which book is the most sensible next read if you want to connect SQL queries to a website user interface?**
- [x] 《後端入門：HTTP、API 與資料庫》 (Back-end Basics: HTTP, APIs and Databases)
- [ ] 《量子運算入門》 (Quantum Computing 101)
- [ ] 《電腦包膜 DIY》 (DIY Computer Wrapping)

> Explanation: Connecting a database to a web back end is the content of "Back-end Basics"; SQL is its foundation.
:::
