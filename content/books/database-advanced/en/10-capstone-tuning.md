---
title: 'Practical combat: Adjust slow query from 2 seconds to 20 milliseconds'
order: 10
level: 4
minutes: 26
summary: 'From reproduction, measurement, execution plan, indexing and rewriting to regression prevention, go through the real-life performance tuning process.'
---

:::note[📌 Chapter Focus]
This is the overall acceptance of this book: a 2-second report query, we do not guess or take chances, but use evidence to reduce it to less than 20 milliseconds step by step.
:::

## 10-1 重现问题与建立效能基线

The first step in calibration is always **reproducible measurement **. Prepare a 2 million column "Bookstore Order Report" test data and record the target query:

```sql
-- 業務需求：查某會員 2026 年『已付款』訂單，依時間倒序取最近 20 筆與總金額
SELECT o.id, o.created_at, o.total
FROM orders AS o
WHERE o.member_id = 42
  AND o.status = 'paid'
  AND substr(o.created_at, 1, 4) = '2026'
ORDER BY o.created_at DESC
LIMIT 20;
```

Recorded during measurement: ① The first and second execution times (differentiating cold/hot cache); ② The actual number of columns, scanned pages and sorting of `EXPLAIN (ANALYZE, BUFFERS)`; ③ CPU/I/O in the same period. Without a baseline, there is no way to prove that subsequent changes are effective.

:::example[📝 Example 1：Create a baseline record sheet]
**Question:**  designs What fields should at least be included in a calibration record sheet to avoid the illusion of "feeling faster"?

**Steps:**

1. Environment and data volume (number of columns, index list, PostgreSQL version).
2. Query the original text, execution times, and cold/hot time consumption (ms).
3. Execution plan summary: scan method, estimated/actual number of columns, Buffers, Sort and loops.

**Answer:** Replace subjective feelings with a data baseline, change only one item at a time and retest.
:::

:::example[📝 Example 2：Find the bottles most worth optimizing]
**Question:** The execution plan shows `Seq Scan on orders (actual rows=1800000)` and then `Sort`, but in the end only 20 columns are returned. What are the main bottlenecks?

**Steps:**

1. The entire table was scanned with 1.8 million columns and a large number of columns were sorted.
2. Of the three conditions, `substr(created_at,1,4)` also invalidates the date index.
3. The goal is to have the index directly locate member_id + status + date range, and fetch 20 transactions in sequence.

**Answer:** The bottleneck is "full table scan + function condition + sorting", rather than returning the 20 columns themselves.
:::

:::try[🧪 Try It]
Create 100,000 columns of test data, run the above query three times, and record the cold/hot time consumption and `EXPLAIN` output as the baseline for the next two sections.
:::

:::key[🔑 Key Terms]
**Baseline **: A quantifiable performance record before tuning.** Cold Cache/Hot Cache **: Whether the data is already in the memory cache will greatly affect the first and subsequent time consumption.** Single variable factor measurement **: Only change one item at a time to attribute it.
:::

:::quiz[🧠 Quick Quiz 10-1]
**1. What should be the first step before tuning?**
- [ ] Directly add ten indexes
- [x] Establish a reproducible performance baseline
- [ ] Restart database
- [ ] Rewrite all programs

> Explanation: Without a baseline it is impossible to demonstrate the magnitude of improvement.

**2. The problem with `substr(o.created_at, 1, 4) = '2026'`?**
- [ ] Grammatical error
- [x] Apply a function to a field to invalidate the date index
- [ ] Cannot ORDER BY
- [ ] Only 4 columns will be returned

> Explanation: Should be rewritten as `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.

**3. Why should we distinguish between cold cache and hot cache?**
- [ ] Different fonts
- [x] The time-consuming difference between the two may be very different, which affects the interpretation.
- [ ] Indexes are only valid for cold caches
- [ ] Hot cache cannot use JOIN

> Explanation: The first time it needs to be read from the disk, the subsequent data may be all in the memory and need to be recorded separately.
:::

## 10-2 Indexing, rewriting and batching

For the three problems found in the baseline, we will prescribe the corrective measures one by one:

**① Rewrite SARGable condition **: Replace `substr(created_at,1,4) = '2026'` with range comparison.

**② Design compound index **: put the equation condition first and the sort field last:

```sql
CREATE INDEX idx_orders_member_status_created
ON orders (member_id, status, created_at DESC);
```

`member_id` and `status` are used for precise positioning, and `created_at DESC` allows `ORDER BY created_at DESC LIMIT 20` to directly retrieve the first 20 transactions along the index without further sorting.

**③ Avoid unnecessary fields **: Only take `id, created_at, total`. If these are still insufficient when combined with the index key, consider adding `INCLUDE (total)` (PostgreSQL) as a covering index.

After rewriting, run `EXPLAIN (ANALYZE, BUFFERS)`, and expect to see `Index Scan` (or `Index Only Scan`) reduced from the original 1.8 million columns to dozens of columns, no `Sort`, and buffer page reads dropped significantly.

:::example[📝 Example 1：Write the final index and query]
**Question:** Write the rewritten query and the corresponding composite index, explaining the role of each field in the index.

**Steps:**

1. Index `(member_id, status, created_at DESC)`: Equality filtering in the first two columns, and sorting supported in the third column.
2. The date is changed to `created_at >= '2026-01-01' AND created_at < '2027-01-01'`.
3. Keep `LIMIT 20` to allow the database to end the scan early.

**Answer:** 

```sql
CREATE INDEX idx_orders_m_s_c
  ON orders (member_id, status, created_at DESC);

SELECT o.id, o.created_at, o.total FROM orders AS o
WHERE o.member_id = 42 AND o.status = 'paid'
  AND o.created_at >= '2026-01-01'
  AND o.created_at < '2027-01-01'
ORDER BY o.created_at DESC LIMIT 20;
```
:::

:::example[📝 Example 2：Why can’t the order of fields be changed at will?]
**Question:** What happens if I change the index to `(created_at DESC, member_id, status)`?

**Steps:**

1. The leftmost column is `created_at`, and the query is a range condition on it.
2. The fields after the range criteria can no longer be used for precise index targeting.
3. It may be returned to scan all members' orders throughout 2026 and then filtered.

**Answer:** The order is important: equation fields first, range/sort fields last.
:::

:::try[🧪 Try It]
Actually create the above index and rewrite query in the test database, compare the time consumption before and after, the number of `EXPLAIN` scanned columns and whether `Sort` disappears, and fill in the calibration record table.
:::

:::key[🔑 Key Terms]
**SARGable Override **: Remove functions/operations on fields to restore index availability.** Compound index order **: The equation column takes precedence, followed by the range or sort column.** Early termination **: Ordered index with `LIMIT` read-only required number of transactions.
:::

:::quiz[🧠 Quick Quiz 10-2]
**1. Composite index `(member_id, status, created_at DESC)` is best suited for which query?**
- [ ] WHERE status='paid' ORDER BY id
- [x] WHERE member_id=42 AND status='paid' ORDER BY created_at DESC LIMIT 20
- [ ] WHERE created_at > '2026-01-01'
- [ ] WHERE total > 100

> Explanation: Completely consistent with the leftmost prefix and sort order.

**2. Why are equation fields usually placed before composite indexes?**
- [ ] Allow the index to be reduced to a few columns first, and then deal with range/sorting
- [x] The font is smaller
- [ ] The primary key will automatically disappear
- [ ] WHERE can be omitted

> Explanation: Scope conditions interrupt the ability to accurately target subsequent fields.

**3. Main purpose of `INCLUDE (total)` for PostgreSQL?**
- [ ] Set total as primary key
- [x] Make indexes with extra fields to support covering indexes
- [ ] SPEED DELETE
- [ ] Automatic backup

> Explanation: `INCLUDE` Attach non-key fields to the index leaf nodes, and the query does not need to return the table.
:::

## 10-3 Verify effectiveness and establish regression protection

Once you improve from 2,000ms to 20ms, don’t call it a day. Also confirm:

1. **Write Cost **: How much slower does the new index make `INSERT／UPDATE`? Is it within the acceptable range?
2. **Execution plan stability **: After the data volume doubles and the distribution changes, will the plan still select the right index? When is `ANALYZE` needed?
3. **Automatic regression protection **: Put the slow query threshold and `EXPLAIN` assertion into CI/monitoring (such as PostgreSQL `auto_explain.log_min_duration = '100ms'`) to prevent someone from rewriting and falling back to a full table scan in the future.
4. **Documentation **: Write down problems, rewrites, before and after data, and choices in the calibration record for the team to learn from.

```sql
-- 驗證：應出現 Index Scan 且無 Sort
EXPLAIN (ANALYZE, BUFFERS)
SELECT o.id, o.created_at, o.total FROM orders AS o
WHERE o.member_id = 42 AND o.status = 'paid'
  AND o.created_at >= '2026-01-01' AND o.created_at < '2027-01-01'
ORDER BY o.created_at DESC LIMIT 20;
```

:::example[📝 Example 1：Evaluate the write cost of an index]
**Question:** After adding the composite index, the query was 100 times faster, but the latency of writing 5,000 orders per second increased by 15%. How to decide?

**Steps:**

1. Compare the resource savings of queries versus the increased maintenance cost of writes.
2. Confirm whether 15% is still within the SLA; if not, consider streamlining the index fields or merging existing indexes.
3. Verify with actual traffic pressure testing, rather than just looking at a single query.

**Answer:** Based on the trade-off between overall throughput and SLA, reduce indexing when necessary instead of unconditionally retaining it.
:::

:::example[📝 Example 2：Create regression alert]
**Question:** How to prevent colleagues from changing the query three months later and causing the report to be returned for 2 seconds?

**Steps:**

1. Enable `auto_explain` to log query plans longer than 100ms in PostgreSQL.
2. `Seq Scan on orders` must not occur when executing the `EXPLAIN` assertion on CI with a fixed size seed data.
3. Monitor slow query_COUNT and p95 delay, and alarm if exceeded.

**Answer:** Combined with execution plan assertions, slow query logs and latency monitoring, regression prevention is formed.
:::

:::try[🧪 Try It]
Organize the baseline, index, SQL, execution plan and time consumption before and after adjustment into a one-page report, and write down two check conditions that can be put into CI.
:::

:::key[🔑 Key Terms]
**Regression **: Performance issues that were originally fixed reappear due to subsequent changes.** auto_explain **: An extension for PostgreSQL to automatically record slow query execution plans.** SLA **: Service level agreement that defines acceptable latency and availability.
:::

:::quiz[🧠 Quick Quiz 10-3]
**1. In addition to query speed after adding an index, what else should be evaluated?**
- [x] Write performance and disk space
- [ ] font size
- [ ] DNS settings
- [ ] Screen resolution

> Explanation: Indexes require additional space and increase write maintenance costs.

**2. What are the effective ways to avoid performance regression?**
- [ ] No more monitoring
- [x] Slow query log + execution plan assertion + delayed alarm
- [ ] Restart the database every day
- [ ] Remove all indexes

> Explanation: Automated monitoring and testing can detect degradation early.

**3. What is the effect of PostgreSQL `auto_explain.log_min_duration = '100ms'`?**
- [ ] Block all slow queries
- [x] Automatically record query plans longer than 100ms
- [ ] Automatic indexing
- [ ] Compressed WAL

> Explanation: Statements that exceed the threshold will write the execution plan to the log for analysis.
:::

:::challenge[🔥 Challenge]
Integrate what you have learned in this book into a "Database Performance Checklist": including eight major aspects: measurement, execution planning, indexing, transactions, parallelism, migration, security, and backup. Each list at least three executable check items, and explains the decision-making sequence when encountering bottlenecks.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `EXPLAIN (ANALYZE, BUFFERS)` | Measurement and Verification Plan | Built-in | Required for every change |
| auto_explain | Automatically log slow query plans | Built-in extensions | Regression protection |
| pg_stat_statements | Track p95/total elapsed time | Built-in extensions | Find the next bottleneck |
| pgbench | Stress test write and read throughput | Built-in | Evaluate the overall impact of indexes |
:::

:::exam[🏆 Chapter Exam：Chapter 10]
**1. What is the order that should be followed when adjusting?**
- [ ] Index first and then measure
- [x] Measurement → Read plan → Single factor rewriting → Verification → Regression protection
- [ ] Replace the hardware first
- [ ] Delete statistics first

> Explanation: Evidence-based iteration best ensures that improvements are real and effective.

**2. What is the main purpose of rewriting `substr(created_at,1,4)='2026'` as a range condition?**
- [ ]  decreases returns the number of columns
- [x] Make the created_at index available
- [ ] Cancel LIMIT
- [ ] Turn off sorting

> Explanation: B-Tree indexes can only be used with bare field range conditions.

**3. In the composite index `(member_id, status, created_at DESC)`, what are the roles in the leftmost two columns?**
- [ ] sort
- [x] Equation filter to narrow range
- [ ] Partition
- [ ] backup

> Explanation: Position the equation column with high selectivity first, then use the third column to sort.

**4. `ORDER BY created_at DESC LIMIT 20` can usually be omitted when matching the corresponding index?**
- [ ] WHERE
- [x] Sort sorting step
- [ ] JOIN
- [ ] COMMIT

> Explanation: The index itself has been sorted, and the first 20 transactions can be fetched directly.

**5. What are the typical costs of indexing?**
- [x] Writes slow down and space increases
- [ ] SELECT must be slower
- [ ] Primary key invalid
- [ ] foreign key disappears

> Explanation: The index is updated with each write, and the index itself takes up space.

**6. Can the BUFFERS in `EXPLAIN (ANALYZE, BUFFERS)` help determine?**
- [ ] Is the font loaded?
- [x] Actual number of pages read vs. I/O cost
- [ ] User age
- [ ] Domain name

> Explanation: Page reads are an important piece of evidence when evaluating I/O improvements.

**7. What are the basic safeguards that must still be retained in high-performance systems?**
- [ ] Skip backups for speed
- [x] Parameterized queries and least privilege
- [ ] Remove all transactions
- [ ] Close WAL

> Explanation: Safety and resiliency should not be sacrificed for performance.

**8. What are the definitions of RPO/RTO?**
- [x] Allowed time for loss/resumption of service
- [ ] Index size/number of columns
- [ ] Number of connections/number of queries
- [ ] Backup file name/compression rate

> Explanation: RPO manages the upper limit of data loss, and RTO manages the upper limit of shutdown.

**9. Which one can best prevent performance degradation caused by future SQL rewrites?**
- [ ] verbal reminder
- [x] Slow query monitoring and execution plan regression testing
- [ ] manual restart
- [ ] Turn off indexing

> Explanation: Automated checks can catch degradation before go-live or early.

**10. What is the core methodology behind this volume's move from 2 seconds to 20 milliseconds?**
- [ ] Try your luck and add index
- [x] Use measurement and execution plans to locate bottlenecks and verify each item
- [ ] All rewritten to NoSQL
- [ ] Add 100 connections

> Explanation: Evidence-oriented, single-factor, and verifiable iteration are replicable methods.
:::
