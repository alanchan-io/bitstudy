---
title: 'Understand EXPLAIN and common bottlenecks'
order: 3
level: 3
minutes: 24
summary: 'Identify full table scans, index scans, sorting and merging bottlenecks, and learn to rewrite queries to make indexes truly useful.'
---

:::note[📌 Chapter Focus]
After understanding the execution plan, the next step is to turn it into specific actions: rewrite conditions, correct indexes, and avoid unnecessary sorting.
:::

## 3-1 EXPLAIN for SQLite and PostgreSQL

The output formats of the two common databases are different, but the ideas are the same:

| Database | Commands | Key fields |
| --- | --- | --- |
| SQLite | `EXPLAIN QUERY PLAN ...` | `SCAN`, `SEARCH`, `USE TEMP B-TREE`, `COMPOUND QUERY` |
| PostgreSQL | `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) ...` | `Seq Scan`, `Index Scan`, `Bitmap Heap Scan`, `Sort`, `Nested Loop`, `actual time`, `rows`, `Buffers` |
| MySQL | `EXPLAIN ANALYZE ...` | `type` (ALL/ref/range/const), `key`, `rows`, `Extra` |

PostgreSQL's `actual time=0.031..12.450 rows=500 loops=1` represents "0.031 ms for the first column, 12.450 ms for completion, 500 columns returned, and 1 execution." When there are multiple `loops`, the total time must be multiplied by the number of times.

:::example[📝 Example 1：Actual time to read PostgreSQL]
**Question:** A certain node displays `actual time=0.02..3.50 rows=10 loops=200`. How much total time does this node take?

**Steps:**

1. `loops=200` means that the node has been executed 200 times.
2. 3.50 ms each time, totaling about 200 × 3.50 = 700 ms.
3. This level of numbers is common when the inner layer of a nested loop is executed repeatedly.

**Answer:** About 700 ms; when you see high loops be sure to multiply by the count to find the real bottleneck.
:::

:::example[📝 Example 2：Compare scan marks from three databases]
**Question:** What do SQLite's `SCAN`, PostgreSQL's `Seq Scan`, and MySQL's `type=ALL` collectively represent?

**Steps:**

1. All three indicate that index positioning is not used, but the entire table is read sequentially.
2. It's completely reasonable on small tables, but it's a common performance bottleneck on large tables.
3. You should first confirm whether the column count is high, and then decide whether to add an index.

**Answer:** Both represent sequential scans of the entire table; whether this optimization depends on the table size and filtering ratio.
:::

:::try[🧪 Try It]
Use the `EXPLAIN` syntax of SQLite and PostgreSQL on the same query, indicating which operation name is used on both sides.
:::

:::key[🔑 Key Terms]
**Seq Scan **: PostgreSQL's full table sequential scan.** Index Scan **: Find the position through the index and then return to the table.** actual time/loops **: PostgreSQL actually measured single time consumption and execution times. The total cost is calculated by multiplying the two.
:::

:::quiz[🧠 Quick Quiz 3-1]
**1. The total time of PostgreSQL `actual time=0.1..5.0 rows=3 loops=100` is about?**
- [ ] 5 ms
- [ ] 0.1ms
- [x] 500ms
- [ ] 3ms

> Explanation: 5.0 ms each × 100 times = 500 ms.

**2. What does `type=ALL` represent in MySQL EXPLAIN?**
- [ ] Use primary key
- [x] Full table scan
- [ ] Constant lookup
- [ ] Do not use WHERE

> Explanation: `ALL` means scanning the entire table column by column.

**3. Which of the following PostgreSQL operations first scans the index and then returns to the table to capture the complete column by position?**
- [ ] Seq Scan
- [x] Index Scan
- [ ] CREATE INDEX
- [ ] COMMIT

> Explanation: `Index Scan` First use the index to locate, and then return to the table to read other required fields.
:::

## 3-2 Identify full table scans, index scans and sorting

The four most common bottleneck signals:

| Signal | Meaning | Common solutions |
| --- | --- | --- |
| Large table `SCAN`/`Seq Scan` | Read millions of columns column by column | Build indexes based on highly selective conditions |
| `USE TEMP B-TREE FOR ORDER BY`/`Sort` | Additional sorting is required | Build an index consistent with the order of `ORDER BY`, or reduce the result set |
| `Nested Loop` of high `loops` | Each outer column triggers the inner query | Confirm that the JOIN key has an index, or rewrite it as a batch/hash merge |
| The difference between the estimate and the actual number of columns is more than ten times | The statistics are inaccurate or the conditions cannot be estimated | `ANALYZE`, rewrite the function package field |

:::tip[💡 Tip]
`SELECT *` will force the return table to capture all fields, making the covering index invalid. Taking only the fields you really need will often turn `Index Scan` into `Index Only Scan`.
:::

:::example[📝 Example 1：Eliminate sorting bottlenecks]
**Question:** `SELECT id, total FROM orders WHERE member_id = 42 ORDER BY created_at DESC LIMIT 10;` appears `Sort`. How to build an index to avoid sorting?

**Steps:**

1. First according to the equality condition `member_id`, then according to the sorting field `created_at`.
2. Build `CREATE INDEX idx ON orders(member_id, created_at DESC);`.
3. The index has been sorted by created_at within the same member_id, and the first 10 items can be fetched directly.

**Answer:** ZZI47​​ZZ simultaneously serves filtering and sorting, eliminating `Sort`.
:::

:::example[📝 Example 2：Find nested loops with high loops]
**Question:** When `orders` JOIN `members`, the execution plan shows that `Seq Scan` is performed 50,000 times on `members`. What is most likely missing?

**Steps:**

1. Every time the outer layer reads a column of orders, it scans the `members` table again.
2. Usually there is no index available for the JOIN key (here `members.id` or `orders.member_id`).
3. The primary key will automatically have an index, but if JOIN is performed on a non-primary key field, it may be missed.

**Answer:** Check and add the index of the JOIN key; this example confirms that `members.id` is the primary key and `orders.member_id` has an index.
:::

:::try[🧪 Try It]
Deliberately download `SELECT * FROM orders WHERE status = 'paid' ORDER BY total DESC` to `orders`, record `SCAN` and `Sort` in the plan, and then try to add an index to eliminate one of them.
:::

:::key[🔑 Key Terms]
**Sort／Temp B-Tree **: The temporary sorting created by the database for `ORDER BY`.** Nested Loop **: A merging method in which each column in the outer layer goes to the inner layer one by one to find matching columns.** Covering index **: Contains all required fields for the query to avoid table backing.
:::

:::quiz[🧠 Quick Quiz 3-2]
**1. `USE TEMP B-TREE FOR ORDER BY` stands for?**
- [ ] Index has taken effect
- [x] Database must be sorted additionally
- [ ] Temporary table created
- [ ] Transaction rolled back

> Explanation: Indicates that the ordering cannot be directly satisfied by the existing index order.

**2. What is the most suitable composite index for the query `WHERE a = 1 ORDER BY b`?**
- [ ] (b, a)
- [x] (a,b)
- [ ] only a
- [ ] only b

> Explanation: First filter by a, then sort by b within the same a group.

**3. What are the common effects of `SELECT *` on index usage?**
- [ ] Must be faster
- [x] It is necessary to return to the table to capture all fields, which is not conducive to overwriting the index.
- [ ] Automatic indexing
- [ ] Omit WHERE

> Explanation: Retrieving all fields usually requires a table return, which cannot be accomplished by indexing alone.
:::

## 3-3 Rewrite the query: make the index actually used

Even if there is an index, the following writing may still make it invalid:

1. **Apply function to field **: `WHERE YEAR(created_at) = 2026` → changed to `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.
2. **Perform operations on fields **: `WHERE price * 0.9 > 100` → changed to `WHERE price > 100 / 0.9`.
3. **Prefix wildcard **: `LIKE '%SQL'` → If business permits, use full-text search indexing or `LIKE 'SQL%'` instead.
4. **Implicit type conversion **: Comparing numeric fields with strings may invalidate the index; keep the types consistent.
5. **OR across different columns **: `WHERE a = 1 OR b = 2` may not be able to use a single index; it can be split into `UNION` or create separate indexes for the planner to merge.

```sql
-- 改寫前：對欄位套函式，索引失效
SELECT * FROM orders WHERE substr(created_at, 1, 7) = '2026-01';

-- 改寫後：範圍條件，可用 (created_at) 索引
SELECT * FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01';
```

:::example[📝 Example 1：Override date function]
**Question:** Rewrite `WHERE strftime('%Y', created_at) = '2026'` as a range condition for available indexes.

**Steps:**

1. `strftime` Wrapping fields prevents direct comparison of index keys.
2. 2026 is `2026-01-01` (inclusive) to `2027-01-01` (exclusive).
3. Use `created_at >= '2026-01-01' AND created_at < '2027-01-01'` instead.

**Answer:** For example, the range condition in the left column has the same semantics and can use the `created_at` index.
:::

:::example[📝 Example 2：Rewrite arithmetic conditions]
**Question:** How to rewrite `WHERE price + 20 > 300` equivalently to make `price` index available?

**Steps:**

1. Move the constant to the right: `price > 300 - 20`.
2. Transform into `price > 280`, leaving only the bare field on the left.
3. Note that if NULL or negative division is involved, the semantics need to be carefully verified.

**Answer:** `WHERE price > 280`.
:::

:::try[🧪 Try It]
Select any three `WHERE` conditions you have written to check whether a function or operation is applied to the field. After rewriting, use `EXPLAIN QUERY PLAN` to verify whether the index is used instead.
:::

:::key[🔑 Key Terms]
**SARGable (searchable condition)**: A conditional form that can directly use the index, leaving bare fields on the left.** Implicit conversion **: The database automatically converts to compare different types, which may invalidate the index.
:::

:::quiz[🧠 Quick Quiz 3-3]
**1. Which condition is most likely to use the `created_at` index?**
- [ ] WHERE YEAR(created_at) = 2026
- [x] WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'
- [ ] WHERE LOWER(created_at) LIKE '2026%'
- [ ] WHERE created_at || '' = '2026'

> Explanation: Conditions that only do range comparisons on bare fields can use B-Tree indexes.

**2. What is the indexable equivalent of `WHERE price * 2 > 100`?**
- [x] WHERE price > 50
- [ ] WHERE 2 * price > 100
- [ ] WHERE price * 2 >= 101
- [ ] cannot be rewritten

> Explanation: Simplified to `price > 50`, only the field itself is left on the left.

**3. Why is `WHERE a = 1 OR b = 2` sometimes difficult to optimize?**
- [ ] OR is illegal syntax
- [x] It may not be possible to satisfy two different fields at once with a single composite index
- [ ] Must be sorted
- [ ] Will violate foreign keys

> Explanation: The OR of different fields needs to be merged by multiple indexes or rewritten as UNION.
:::

:::challenge[🔥 Challenge]
Given `orders(id, member_id, status, created_at, total)` and index `idx_member_created(member_id, created_at)`, analyze why the following queries are slow, and rewrite and supplement the index one by one: ① `WHERE substr(created_at,1,7)='2026-03'`; ② `WHERE total/quantity > 100 ORDER BY id`; ③ `SELECT * FROM orders WHERE member_id=7 ORDER BY total DESC`.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | SQLite plan check | Built-in | Daily development |
| `EXPLAIN (ANALYZE, BUFFERS)` | PostgreSQL actual measurement | Built-in | In-depth tuning |
| `EXPLAIN ANALYZE` | MySQL 8.0.18+ actual test | built-in | MySQL tuning |
| pg_stat_statements | Find slow query rankings | Free expansion | Continuous monitoring |
:::

:::exam[🏆 Chapter Exam：Chapter 3]
**1. What is the statement to view query plan in SQLite?**
- [x] EXPLAIN QUERY PLAN
- [ ] SHOW PLAN
- [ ] DESCRIBE QUERY
- [ ] DEBUG

> Explanation: `EXPLAIN QUERY PLAN` displays SCAN/SEARCH and other operation steps.

**2. Which column in PostgreSQL displays the number of times a node has been executed?**
- [ ] rows
- [x] loops
- [ ] width
- [ ] cost

> Explanation: `loops` is the number of executions, and the total time taken must be multiplied by it.

**3. `Seq Scan` represents in PostgreSQL?**
- [ ] index scan
- [x] Full table sequential scan
- [ ] sort
- [ ] merge

> Explanation: `Seq Scan` reads the entire table sequentially.

**4. `Index Only Scan` Must satisfy?**
- [ ] Table has less than 100 columns
- [x] The index contains all the fields required for the query
- [ ] No WHERE
- [ ] Turn off foreign keys

> Explanation: If all fields are in the index, there is no need to return the table.

**5. The effect of index `(a, b)` on `WHERE b = 5` is usually?**
- [ ] Complete hit
- [x] The leftmost prefix cannot be used effectively
- [ ] Must be faster than `(b)`
- [ ] Automatically create b index

> Explanation: The leftmost column a is missing and b cannot be directly located.

**6. `WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01'` is?**
- [x] SARGable condition
- [ ] Apply functions to fields
- [ ] OR condition
- [ ] Full table scan

> Explanation: The left side is a bare field with a clear range, so you can make good use of the index.

**7. `ORDER BY created_at DESC` To avoid Sort, what index should be used?**
- [x] Contains created_at and the order matches
- [ ] Contains id
- [ ] Turn off sorting
- [ ] Use TEXT

> Explanation: The indexes are arranged according to created_at DESC and can be retrieved in order.

**8. It is estimated that 20 columns are actually 200,000 columns. What is the last thing to do first?**
- [ ] ANALYZE
- [ ] Check conditional function
- [x] Blindly rebuild the entire database
- [ ] View execution plan

> Explanation: Statistics and conditions should be diagnosed first rather than aimlessly rebuilding the database.

**9. Nested Loop with high loops usually implies?**
- [ ] Well-designed indexes
- [x] The inner search lacks a suitable index or the data volume is estimated incorrectly
- [ ] Query is already the fastest
- [ ] To increase LIMIT

> Explanation: When the inner layer is repeatedly scanned, the JOIN key index is checked first.

**10. What is the correct process for tuning SQL?**
- [ ] Index first and then measure
- [x] Measure → Read plan → Rewrite/Supplement index → Measure again
- [ ] Delete statistics first
- [ ] Replace hardware directly

> Explanation: Iteration based on measurement can confirm that each change is really effective.
:::
