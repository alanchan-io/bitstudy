---
title: 'Index principle: B-Tree and composite index'
order: 2
level: 3
minutes: 24
summary: 'Starting from the cost of full table scan, understand the structure of B-Tree index, leftmost prefix principle and covering index.'
---

:::note[📌 Chapter Focus]
Indexes trade space and writing costs in exchange for query speed. Only by understanding its structure will you know why some indexes are not used.
:::

## 2-1 Without indexes: cost of full table scan

If `orders` has 5 million columns, and if you want to find `member_id = 42`, without an index, the database must read each transaction and compare the conditions column by column. In the worst case, the entire table must be read.

Assuming 200 columns per page, 5 million columns is about 25,000 pages; even if you only need 10 results, you still have to read 25,000 pages. This is the linear cost of **full table scan** `O(N)`.

```sql
-- 建立索引前：SCAN orders
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE member_id = 42;

CREATE INDEX idx_orders_member ON orders(member_id);

-- 建立索引後：SEARCH orders USING INDEX idx_orders_member (member_id=?)
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE member_id = 42;
```

The index itself is also a sorted data structure, which stores "key value → row position". When querying, first search the index to find the location, and then return to the table to capture the complete row.

:::example[📝 Example 1：Estimated number of scanned pages]
**Question:** `orders` has 1 million columns, about 100 columns per page. Execute `WHERE status = 'cancelled'` without index (about 1% match), approximately how many pages should be read?

**Steps:**

1. Without an index there is no way to know first which 1% matches, you have to check page by page.
2. 1 million ÷ 100 = 10,000 pages.
3. Even if only 10,000 columns end up being returned, the read cost is still 10,000 pages.

**Answer:** Approximately 10,000 pages; this illustrates the reliance on indexes for highly selective queries.
:::

:::example[📝 Example 2：Indexing is not free]
**Question:** Why not index every field?

**Steps:**

1. Each index is an additional piece of stored data, taking up disk space.
2. Each INSERT/UPDATE/DELETE must update all related indexes simultaneously, slowing down writing.
3. The planner also takes time to evaluate more indexes.

**Answer:** Indexes should be carefully selected for high-frequency query conditions and join keys, rather than more, the better.
:::

:::try[🧪 Try It]
For a self-built test table with 100,000 columns, first execute `EXPLAIN QUERY PLAN` when there is no index, then create the index and rerun it, and record the difference between the two operation names and time consumption.
:::

:::key[🔑 Key Terms]
**Full table scan **: Read the entire table page by page to find matching columns. The cost increases linearly with the amount of data.** Index **: A saved sorting structure that records the correspondence between key values ​​and row positions.** Return to table **: After finding the position from the index, read the data table to obtain the complete fields.
:::

:::quiz[🧠 Quick Quiz 2-1]
**1. When there is no index, is it usually necessary to query based on non-primary key fields?**
- [x] Full table scan
- [ ] Jump directly to the row
- [ ] query cache
- [ ] Rebuild data table

> Explanation: In the absence of an index, comparison can only be done one by one in all columns.

**2. What is the main cost of indexing?**
- [ ] Query must be slow
- [x] Takes up space and slows down writes
- [ ] WHERE cannot be used
- [ ] Primary key disappears

> Explanation: The index requires additional space, and the index content must be maintained for each write.

**3. What correspondences are usually stored in the index?**
- [x] key value → row position
- [ ] User → Password
- [ ] field → font
- [ ] Archives → Pictures

> Explanation: The index maps the key value to the location (or primary key) of the actual row.
:::

## 2-2 How B-Tree indexes shorten search paths

The most commonly used index structure for relational databases is **B-Tree (balanced tree)**: the root node divides the key value range, the internal nodes continue to reduce the range, the leaf nodes store the actual key values ​​and column indicators, and all leaf nodes are at the same depth.

```text
              [ 100 | 500 ]
             /     |            [10|50]  [200|300]  [600|900]
         |         |          |
       葉節點（相連，支援範圍掃描）
```

When checking `id = 350`, from the root node to 100–500, to the internal node to 300–600, it takes about 3 to 4 page reads to find it, instead of 25,000 times. This is the logarithmic cost `O(log N)`.

Because the leaf nodes are connected to each other and sorted, B-Tree is also good at **range queries** (`BETWEEN`, `>`, `ORDER BY`) and `LIKE 'abc%'` (prefix comparison), but not `LIKE '%abc%'`.

:::example[📝 Example 1：Under what conditions can B-Tree be used?]
**Question:** `books(title, price)` each has its own index. Which of the following conditions can make good use of the index: `price > 200`, `price * 2 > 400`, `title LIKE 'SQL%'`, title LIKE '%SQL%''?

**Steps:**

1. `price > 200` is a range condition and can be scanned with a B-Tree range.
2. `price * 2 > 400` performs operations on fields, destroys the order of key values, and generally cannot use indexes.
3. `LIKE 'SQL%'` is an available index for prefix comparison; `LIKE '%SQL%'` is an unknown prefix and cannot be used for indexing.

**Answer:** Available: `price > 200`, `title LIKE 'SQL%'`; the latter two are not available.
:::

:::example[📝 Example 2：Why ORDER BY sometimes does not need to be sorted]
**Question:** `CREATE INDEX idx_orders_created ON orders(created_at);`, why is `SELECT * FROM orders ORDER BY created_at LIMIT 20;` so fast?

**Steps:**

1. The leaf nodes of the index themselves are sorted by `created_at`.
2. The database can directly fetch the first 20 entries in index order without having to sort the entire table first.
3. You only need to read 20 entries to return the form.

**Answer:** The index order is the same as the sorting requirement, `Sort` is omitted and can be ended early with `LIMIT`.
:::

:::try[🧪 Try It]
Create `idx_books_price`, execute `EXPLAIN QUERY PLAN` on `WHERE price = 200`, `WHERE price + 10 = 210`, and `WHERE price BETWEEN 100 AND 200` respectively, and record which ones use the index.
:::

:::key[🔑 Key Terms]
**B-Tree **: Balanced multi-path search tree, the mainstream structure of relational database indexes.** Leaf node **: The underlying node that stores key values ​​and column indicators, connected to each other to support range scanning.** Prefix comparison **: This type of string comparison starts with `LIKE 'abc%'`.
:::

:::quiz[🧠 Quick Quiz 2-2]
**1. The complexity of searching a single key value in a B-Tree index is approximately?**
- [ ] O(N)
- [x] O(log N)
- [ ] O(N²)
- [ ] O(1) forever

> Explanation: Each level of the balanced tree excludes a large area, and the number of pages grows approximately with log N.

**2. Which of the following LIKE conditions typically cannot be used with a B-Tree index?**
- [ ] LIKE 'SQL%'
- [x] LIKE '%SQL%'
- [ ] LIKE 'S%'
- [ ] LIKE 'SQL_'

> Explanation: When the prefix is a wildcard, the index cannot locate the starting point.

**3. Why does indexing speed up `ORDER BY created_at LIMIT 20`?**
- [x] The index has been sorted, and the first 20 transactions can be fetched in order.
- [ ] Indexes are automatically compressed
- [ ] LIMIT turns off other conditions
- [ ] Indexes can replace WHERE

> Explanation: Scan along a sorted index without sorting all results first.
:::

## 2-3 Composite index, leftmost prefix and covering index

When putting multiple fields into the same index, such as `CREATE INDEX idx_orders_member_status ON orders(member_id, status);`, the order is **very important **.

**Leftmost prefix principle **: The index `(A, B, C)` can be used for `A`, `A AND B`, and `A AND B AND C`, but this index is usually not used to query `B` or `C` alone. The reason is that B-Tree sorts by A first, and then sorts by B if A is the same.

| Query conditions | Can `(member_id, status)` be used |
| --- | --- |
| `WHERE member_id = 42` | Yes (use the leftmost column) |
| `WHERE member_id = 42 AND status = 'paid'` | Yes (use both columns) |
| `WHERE status = 'paid'` | Usually not possible (leftmost column missing) |
| `WHERE member_id = 42 ORDER BY status` | Yes (also supports sorting) |

**Covering index **: If all the fields required for the query are in the index (for example, ZZI47​​ZZ matches the index `(member_id, status)`), there is no need to return the table, which is called an index-only scan, which is faster.

:::example[📝 Example 1：Determine composite index field order]
**Question:** The most commonly run query is `WHERE member_id = ? AND status = ?`, and `status` is rarely searched separately. Should the index be built as `(status, member_id)` or `(member_id, status)`?

**Steps:**

1. The leftmost prefix should be placed in fields that are frequently used for equation filtering and are more selective.
2. `member_id` is highly selective, and when the two columns are searched together, it is placed on the left side to serve the scenario of "checking only member_id" at the same time.
3. The `(member_id, status)` is more versatile than the other way around.

**Answer:** Select `(member_id, status)`; if there is a large need to query `status` separately, consider creating another index.
:::

:::example[📝 Example 2：Design covering index]
**Question:** `SELECT COUNT(*) FROM orders WHERE member_id = ? AND status = 'paid'` is executed thousands of times per second, how to avoid returning the table?

**Steps:**

1. Create `(member_id, status)` composite index.
2. Both fields required by the query are in the index, and the count can directly scan the index leaf nodes.
3. PostgreSQL/MySQL can confirm the plan display `Index Only Scan`/`Using index`.

**Answer:** `(member_id, status)` is the covering index for this query and does not require access to the data table.
:::

:::try[🧪 Try It]
Create `(member_id, status)` for `orders`, use `EXPLAIN QUERY PLAN` to test four condition combinations, and verify the leftmost prefix principle.
:::

:::key[🔑 Key Terms]
**Compound index **: An index containing multiple fields.** Leftmost prefix principle **: Compound indexes can only be used sequentially starting from the leftmost column.** Covered index **: An index that contains all the fields required for the query, eliminating the need for table back.
:::

:::quiz[🧠 Quick Quiz 2-3]
**1. Which of the following individual conditions can be directly supported by index `(a, b, c)`?**
- [ ] WHERE b = 1
- [ ] WHERE c = 1
- [x] WHERE a = 1
- [ ] All of the above are possible

> Explanation: The leftmost prefix principle requires starting from a.

**2. Composite index `(member_id, status)` Help on `WHERE status='paid' ORDER BY member_id`?**
- [ ] Exactly equivalent to having (status, member_id)
- [x] The leftmost prefix cannot usually be used efficiently
- [ ] Must be the fastest
- [ ] will be automatically rebuilt

> Explanation: The leftmost column member_id is missing, and the index cannot directly locate status.

**3. What are the main benefits of covering indexes?**
- [x] No need to return the table, obtain the required fields directly from the index
- [ ] replace foreign key
- [ ] Automatically compress backups
- [ ] Make writing faster

> Explanation: All required fields are in the index, which eliminates the cost of reading data tables based on indicators.
:::

:::challenge[🔥 Challenge]
Designing an index for `orders(member_id, status, created_at, total)`: The system often executes "Check the total orders of a member in a certain status in the past month" and "Check all orders in a certain status". Write index suggestions and explain them with leftmost prefixes and covering indexes.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | Verify that the index is being used | Built-in | SQLite development |
| `EXPLAIN (ANALYZE, BUFFERS)` | Measured plans and I/O | Built-in | PostgreSQL tuning |
| `pg_stat_user_indexes` | Find indexes that have never been used | Built-in/free | Clean redundant indexes |
| pg_stat_statements | Find the most time-consuming SQL | Free extension | Online performance management |
:::

:::exam[🏆 Chapter Exam：Chapter 2]
**1. How does the cost of full table scan increase with the amount of data?**
- [ ] O(1)
- [ ] O(log N)
- [x] O(N)
- [ ] O(N log N) but has nothing to do with the data

> Explanation: Checking column-by-column means that the cost is proportional to the number of columns.

**2. What kinds of queries are B-Tree indexes bad at?**
- [ ] primary key equation
- [ ] range comparison
- [ ] Prefix LIKE 'abc%'
- [x] Infix LIKE '%abc%'

> Explanation: Unknown prefix cannot locate the starting point in the tree.

**3. Will creating too many indexes have a direct impact?**
- [ ] SELECT must be slower
- [x] INSERT/UPDATE slows down and disk usage increases
- [ ] Primary key invalid
- [ ] foreign key disappears

> Explanation: All indexes must be maintained simultaneously for each write.

**4. The leftmost prefix principle explains that the composite index `(A, B)` can be used?**
- [x] Just use A
- [ ] Just use B
- [ ] A and B are optional
- [ ] Can only use B

> Explanation: Must be used starting from leftmost column A.

**5. Index `(member_id, status)` vs. `(status, member_id)` on the query?**
- [ ] Exactly equivalent
- [x] Sequence affects available scenarios and sorting
- [ ] The latter must be faster
- [ ] The former cannot be sorted

> Explanation: The order of the fields determines the filtering and sorting modes that can be served.

**6. What is the premise for the establishment of Index Only Scan?**
- [x] The query fields are all in the index
- [ ] Table has no primary key
- [ ] Use LIKE
- [ ] Turn off foreign keys

> Explanation: Only if the index contains all required fields, there is no need to return the table.

**7. If `WHERE DATE(created_at) = '2026-01-01'` does not use the `created_at` index, rewrite it as?**
- [ ] WHERE created_at = '2026-01-01'
- [x] WHERE created_at >= '2026-01-01' AND created_at < '2026-01-02'
- [ ] WHERE LOWER(created_at) = ...
- [ ] Remove WHERE

> Explanation: The range condition does not apply functions to the fields, that is, the B-Tree index can be used for range scanning.

**8. What is a helpful index for `ORDER BY a, b`?**
- [ ] (b, a)
- [x] (a,b)
- [ ] only b
- [ ] no index

> Explanation: When the index order is consistent with the order of the sort fields, they can be read directly in sequence.

**9. Which command can be used to view the actual execution plan and time consumption in PostgreSQL?**
- [x] EXPLAIN ANALYZE
- [ ] SHOW INDEX
- [ ] DESC TABLE
- [ ] CHECK PLAN

> Explanation: `EXPLAIN ANALYZE` actually executes and reports the actual number of columns and time.

**10. What does "high index selectivity" mean?**
- [ ] Each value corresponds to many columns
- [x] Each value corresponds to few columns
- [ ] Index file is small
- [ ] Index cannot be used in JOIN

> Explanation: High selectivity means that the range of matching columns can be narrowed down accurately.
:::
