---
title: 'How queries are executed: parsing, planning, and execution'
order: 1
level: 3
minutes: 22
summary: 'Disassemble the four stages of database execution of SQL, understand the cost model, statistical information, and read the first execution plan.'
---

:::note[📌 Chapter Focus]
The same SQL may change from 20 milliseconds to 20 seconds if written differently. To adjust performance, you must first know how the database turns text into results.
:::

## 1-1 From SQL string to result: four stages

After the database receives a SQL sentence, it usually goes through four stages:

| Stages | What to do | Common messages on failure |
| --- | --- | --- |
| Parsing (Parse) | Lexical/grammatical checking, building syntax trees | `syntax error` |
| Binding (Bind/Analyze) | Check whether data tables and fields exist, check permissions and types | `no such column` |
| Planning (Plan/Optimize) | Estimate the costs of multiple execution methods and select the plan | Expired statistics lead to selecting the wrong plan |
| Execute | Actually read and write data according to the plan and return the results | Lock waiting, disk I/O bottleneck |

The **query planner** is the core of performance: it converts `WHERE`, `JOIN`, and `ORDER BY` into candidate operations (full table scan, index search, hash merge, sort, etc.), and then selects one based on the cost model.

```sql
-- 先確認語法與欄位，再查看規劃器選擇
EXPLAIN QUERY PLAN
SELECT title FROM books WHERE isbn = '978-000-000-001';
```

:::example[📝 Example 1：Distinguish between parsing errors and execution errors]
**Question:** At which stage will the execution of `SELECT titel FROM books;` (misspelled title) and `SELEC * FROM books;` fail?

**Steps:**

1. `SELEC` is not a legal keyword, and a syntax error will be reported during the parsing stage.
2. The syntax of `titel` is correct, but the field does not exist. `no such column` is reported during the binding phase.
3. Neither will advance to the planning and execution stages.

**Answer:** The former fails in parsing, the latter fails in binding/parsing.
:::

:::example[📝 Example 2：Why is the speed of the same statement so different?]
**Question:** The same `WHERE member_id = 42` is very fast when `orders` has only 50 columns, but slows down after it grows to 5 million columns. At which stage does the change occur?

**Steps:**

1. The syntax and bindings remain unchanged.
2. As the amount of data and statistics change, the planner may change from an index lookup to a full table scan, or vice versa.
3. The actual number of pages read increases and the execution cost increases.

**Answer:** Mainly in the planning and execution stages: changes in data distribution increase costs and the number of pages read.
:::

:::try[🧪 Try It]
On a small table with 10 data and a large table with 100,000 data, execute `EXPLAIN QUERY PLAN SELECT ... WHERE id = 1;` respectively to compare whether the planner uses indexes.
:::

:::key[🔑 Key Terms]
**Query Planner **: A component responsible for comparing multiple execution paths and selecting a low-cost plan.** Parsing **: Check whether the SQL syntax is legal.** Binding **: Verify tables, fields, types and permissions.
:::

:::quiz[🧠 Quick Quiz 1-1]
**1. At what stage are non-existent fields referenced in SQL usually discovered?**
- [ ] parse
- [x] Binding/Analysis
- [ ] After execution
- [ ] When backing up

> Explanation: The syntax itself is correct and therefore passes parsing; the presence of the field is checked during the binding phase.

**2. What is the query planner mainly responsible for?**
- [ ] Check spelling
- [x] Compare execution path costs and choose a plan
- [ ] Compress backup
- [ ] Manage user passwords

> Explanation: The planner determines how to read and combine data based on statistical information and cost models.

**3. Which of the following will directly affect the execution time?**
- [ ] Annotation length
- [x] The actual number of data pages that need to be read
- [ ] Keyword case
- [ ] Field alias

> Explanation: I/O and CPU are mainly spent on the actual number of pages scanned and the number of columns processed.
:::

## 1-2 Cost Models and Statistics

The planner cannot really run every plan. It relies on **statistics** for evaluation: how many columns the data table has, how many different values (selectivity) there are in a certain column, the distribution range of values, and the selectivity of the index.

-**Selectivity **: The proportion of columns that meet the conditions. The primary key `id = 1` has extremely high selectivity (up to 1 column); `gender = 'F'` has about half that and low selectivity.
-**Cost unit **: PostgreSQL uses "sequential read page = 1.0" as the benchmark; SQLite estimates based on "read page"; MySQL also has weighted costs.
-**Statistics expired **: If the statistics are not updated after importing a large amount of data, the planner may mistakenly think that the table is very small and select a full table scan.

```sql
-- PostgreSQL：更新統計資訊
ANALYZE orders;

-- SQLite：查詢規劃器使用的統計
PRAGMA analysis_limit = 1000;
ANALYZE;

-- MySQL
ANALYZE TABLE orders;
```

:::warning[⚠️ Common Mistake]
After inserting 100,000 columns in a transaction, I immediately feel that "the index is not effective". It is often not that the index is broken, but that the statistics have not been updated. First `ANALYZE` and then look at the execution plan.
:::

:::example[📝 Example 1：Determine field selectivity]
**Question:** `orders` has 1 million columns: `id` is unique, `status` has only 5 values, and `created_at` is spread over three years. Which field has the best chance of quickly locating a single column using an index?

**Steps:**

1. `id` Each value corresponds to only 1 column, which is the most selective.
2. Each value of `status` corresponds to approximately 200,000 columns. Even with an index, a large number of columns need to be read.
3. For low-selectivity columns, a full table scan is often cheaper than a round-trip index lookup.

**Answer:** `id`;Highly selective fields are best for indexing for quick targeting.
:::

:::example[📝 Example 2：Misjudgments caused by expired statistics]
**Question:** `orders`, which originally had 10,000 columns, imported 2 million columns at a time. The query suddenly slowed down, and the execution plan showed that indexes were used in the past but now the entire table is scanned. What’s the first step?

**Steps:**

1. First confirm whether the statistics are still at 10,000 columns.
2. Execute `ANALYZE orders;` (PostgreSQL/MySQL syntax is slightly different) to update statistics.
3. Recheck the planner selection with `EXPLAIN`.

**Answer:** Update the statistics first and then review the execution plan; do not rush to rebuild the index or change the program.
:::

:::try[🧪 Try It]
Execute `ANALYZE` on PostgreSQL or SQLite on a table that has newly imported a large amount of data, and compare the estimated number of columns and scan methods of `EXPLAIN` before and after.
:::

:::key[🔑 Key Terms]
**Statistics **: Metadata about the number of data table columns, value distribution, and index selectivity.** Selectivity **: The proportion of columns that meet the conditions. The higher the number, the more suitable it is for the index.** ANALYZE **: A command to re-gather statistical information.
:::

:::quiz[🧠 Quick Quiz 1-2]
**1. Which fields are best for indexing to speed up equation queries?**
- [ ] Flags with only two values
- [x] Unique or highly selective fields
- [ ] Fields that are never queried
- [ ] Large BLOB

> Explanation: High selectivity means that each value corresponds to only a few columns, and the index can greatly reduce the read range.

**2. After importing a large amount of data, which maintenance action should be considered first to assist the planner?**
- [ ] Reorganization data table
- [x] ANALYZE update statistics
- [ ] Delete all indexes
- [ ] Restart the server

> Explanation: Update statistics allow the planner to grasp the latest data volume and distribution.

**3. If the planner selects a full table scan, does it necessarily mean that the index is invalid?**
- [ ] It must be
- [x] Not necessarily, it may be that low conditional selectivity makes full table scans cheaper
- [ ] It must be special effects
- [ ] Represents data corruption

> Explanation: A full table scan is more efficient when it matches most columns or when the table is small.
:::

## 1-3 Reading the execution plan for the first time

Taking SQLite as an example, `EXPLAIN QUERY PLAN` will use tree indentation to display the sequence of operations:

```text
SEARCH books USING INDEX sqlite_autoindex_books_2 (isbn=?)
```

PostgreSQL's `EXPLAIN (ANALYZE, BUFFERS)` also provides "estimated vs. actual" and buffer read numbers:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE member_id = 42 AND status = 'paid';
```

When reading the plan, ask three things first:**① Have you scanned the whole table? ② How many columns were scanned (how different is the estimate from the actual one)? ③ Is there any additional Sort/Temp or Nested Loop amplification?** If the estimate differs by more than an order of magnitude from the reality, it is usually a problem of statistics or conditions.

:::example[📝 Example 1：Understand SQLite’s SEARCH and SCAN]
**Question:** Compare the two lines of output: `SCAN orders` and `SEARCH orders USING INDEX idx_orders_member (member_id=?)`. Which one reads less data?

**Steps:**

1. `SCAN` means scanning the entire table from beginning to end.
2. `SEARCH` represents using the index to locate the column that meets the conditions.
3. If there are only a few matching columns, the number of pages read by `SEARCH` is much less than that of `SCAN`.

**Answer:** `SEARCH` usually reads less; `SCAN` is a column-by-column full table scan.
:::

:::example[📝 Example 2：Compare estimates to actuals]
**Question:** `EXPLAIN (ANALYZE)` shows an estimated 10 columns, actual 500,000 columns, followed by `Sort` which takes a long time. What does this reveal?

**Steps:**

1. Statistical or complex conditions cause the planner to seriously underestimate the number of matching columns.
2. Underestimation may lead to choosing an inappropriate nesting or sorting strategy.
3. You should first update statistics, simplify conditions, or add appropriate indexes.

**Answer:** A large gap between the estimate and the actual situation is a warning sign of inaccurate statistical/planning choices.
:::

:::try[🧪 Try It]
Write at least three `EXPLAIN QUERY PLAN`s for the `orders` table used later in this chapter, observing `SCAN`, `SEARCH` and `USE TEMP B-TREE FOR ORDER BY` respectively.
:::

:::key[🔑 Key Terms]
**Execution plan **: The operation tree of the database that actually executes the query.** SCAN **: Scan the entire table or index column by column.** SEARCH **: Use index to locate some columns.** EXPLAIN ANALYZE **: Actual execution and return the actual time consumption and number of columns.
:::

:::quiz[🧠 Quick Quiz 1-3]
**1. What does `SEARCH ... USING INDEX` represent in SQLite?**
- [ ] Full table scan
- [x] Use an index to locate qualifying columns
- [ ] Create new index
- [ ] Delete data

> Explanation: `SEARCH` means using the index to narrow the read range.

**2. What does ZZI47​​ZZ have compared to the simple `EXPLAIN`?**
- [ ] Show only syntax
- [x] Actual execution and return of the actual number of columns, time consumption and buffered reading
- [ ] Automatic indexing
- [ ] Backup database

> Explanation: `ANALYZE` will actually run a query, and `BUFFERS` will display the number of read and write cache pages.

**3. With an estimated number of columns of 10 and an actual number of columns of 500,000, what is the most reasonable next step?**
- [ ] ignore it
- [x] Check statistical information and conditional writing
- [ ] Restart the database immediately
- [ ] Delete WHERE

> Explanation: Large gaps usually come from out-of-date statistics or conditional forms that the planner cannot estimate.
:::

:::challenge[🔥 Challenge]
Construct a test table with 100,000 columns, compare `EXPLAIN QUERY PLAN` under three conditions: `id`, `status`, and `created_at`. Record the scanning method, estimated number of columns, and actual time consumption in a table, and write down your conclusion.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | SQLite View Query Plan | Built-in | The first choice for lightweight analysis |
| `EXPLAIN (ANALYZE, BUFFERS)` | PostgreSQL actual measurement plan and I/O | Built-in | In-depth tuning |
| pg_stat_statements | Find out the slowest/most frequently executed SQL in PostgreSQL | Free extension | Essential for online systems |
| AutoExplain | Automatic collection of slow query plans | Free | Availability Tracking |
:::

:::exam[🏆 Chapter Exam：Chapter 1]
**1. In the SQL execution sequence, "Verify whether the data table and fields exist" belongs to?**
- [ ] parse
- [x] Binding/Analysis
- [ ] execute
- [ ] Submit

> Explanation: The binding/Analyze phase resolves object names and types.

**2. What is the main basis for the query planner to select a plan?**
- [ ] Keyword order
- [x] Cost Models and Statistics
- [ ] Programmer's name
- [ ] File creation time

> Explanation: The planner selects paths based on estimated costs, which are derived from statistical information.

**3. Which of the following fields is the most selective?**
- [ ] brin is_paid
- [ ] Status (5 types)
- [x] unique email
- [ ] Countries (200 types)

> Explanation: Each value in the unique field corresponds to only one column, which is the most selective.

**4. What is the command to update statistics in PostgreSQL?**
- [ ] UPDATE STATS
- [x] ANALYZE
- [ ] REINDEX
- [ ] VACUUM FULL

> Explanation: `ANALYZE` Collects field distribution statistics for use by the planner.

**5. What is the common statement used to view query plans in SQLite?**
- [x] EXPLAIN QUERY PLAN
- [ ] SHOW PLAN
- [ ] DESCRIBE QUERY
- [ ] DEBUG SQL

> Explanation: SQLite provides `EXPLAIN QUERY PLAN` to display an easy-to-read plan tree.

**6. "Estimated 10 columns, actual 500,000 columns" is the most likely cause?**
- [ ] Query faster
- [x] Choosing the wrong Join method and sorting strategy
- [ ] Automatically create primary keys
- [ ] Automatic data repair

> Explanation: Underestimation can cause the planner to choose the wrong algorithm, which is a common source of performance bottlenecks.

**7. Is full table scan (SCAN) always slower than index lookup?**
- [ ] always
- [x] No, it is faster when the table is small or most columns need to be read.
- [ ] Only in MySQL
- [ ] depends on font

> Explanation: Index lookups have additional random I/O, and if most data needs to be read, a sequential full table scan may be more cost-effective.

**8. Main display of BUFFERS in `EXPLAIN (ANALYZE, BUFFERS)`?**
- [x] Cache page read and write times
- [ ] Restore row
- [ ] Number of HTML tags
- [ ] Maximum number of connections

> Explanation: `BUFFERS` displays the actual number of buffer pages read and hit, which helps determine I/O costs.

**9. If the `WHERE` condition includes a function, such as `WHERE DATE(created_at) = '2026-01-01'`, what are the common consequences?**
- [ ] faster
- [x] Index on created_at may not be used
- [ ] Automatically create split tables
- [ ] An error must be reported

> Explanation: Applying functions to fields will destroy the order of index key values and should be rewritten as range conditions.

**10. When tuning performance, what's the most reasonable starting point?**
- [ ] Indexing by intuition
- [x] First measure and read the execution plan to find the real bottleneck
- [ ] Delete all WHERE
- [ ] Add server fan

> Explanation: Measure first and then optimize to avoid blindly adding indexes that will slow down writing.
:::
