---
title: 'Performance tuning: N+1, batch and connection pool'
order: 8
level: 4
minutes: 24
summary: 'Find out the most common N+1 queries in the application layer, and learn batch writing, UPSERT, connection pooling and cache tiering.'
---

:::note[📌 Chapter Focus]
Slowness does not mean that the SQL is written incorrectly: many bottlenecks actually come from the application hitting the database in circles. This chapter makes overall adjustments from the application layer perspective.
:::

## 8-1 N+1 query problems and solutions

**N+1 problem **: Check once to get the main information of N pens, and then check the related information once for each pen, issuing a total of `1 + N` queries.

```python
# 反例：1 次查 100 筆訂單，再 100 次查會員
orders = db.execute("SELECT * FROM orders LIMIT 100").fetchall()
for o in orders:
    m = db.execute("SELECT name FROM members WHERE id = ?", (o["member_id"],)).fetchone()
    print(o["id"], m["name"])
```

If each network round trip takes 2ms, 100 transactions will take an extra 200ms; 1,000 transactions will take up to 2 seconds. Three solutions:

1. **JOIN one time retrieval **: `SELECT o.id, m.name FROM orders o JOIN members m ON ... LIMIT 100`.
2. **IN batch query **: First collect `member_ids`, then `SELECT id, name FROM members WHERE id IN (?, ?, ...)`, and create a dictionary in the memory.
3. **DataLoader/ORM selectinload **: Let the framework automatically merge batches.

:::example[📝 Example 1：Rewrite N+1 as JOIN]
**Question:** The above Python program needs to display 100 order numbers and member names, and is rewritten into a query.

**Steps:**

1. Take `orders` as the main table `JOIN members`.
2. `SELECT o.id, m.name FROM orders AS o JOIN members AS m ON m.id = o.member_id LIMIT 100`.
3. If the member may not exist and still want to display the order, use `LEFT JOIN` instead.

**Answer:** 

```sql
SELECT o.id, m.name FROM orders AS o
JOIN members AS m ON m.id = o.member_id
LIMIT 100;
```
:::

:::example[📝 Example 2：Avoid JOIN column amps with IN batches]
**Question:** If each order needs to aggregate multiple tables, JOIN will multiply the number of columns. How to use IN batch solution?

**Steps:**

1. First use 1 query to get 100 orders.
2. Collect unique `member_id` and retrieve all members at once with `WHERE id IN (...)`.
3. Correspond with `{m['id']: m['name']}` in the program to avoid Cartesian amplification of JOIN.

**Answer:** Two queries replace 101 times, and there will be no duplicate columns due to many-to-many JOIN.
:::

:::try[🧪 Try It]
Use `EXPLAIN` or database query counting to measure the number of SQL times and total time spent on a piece of N+1 code before and after being rewritten.
:::

:::key[🔑 Key Terms]
**N+1 problem **: 1 main query plus N column-wise join queries.** Round trip **: The delay in response to a request between the application and the database.** Batch loading **: Use `IN` to retrieve multiple related data at one time.
:::

:::quiz[🧠 Quick Quiz 8-1]
**1. What will the N+1 problem cause?**
- [x] The number of queries increases linearly with the number of rows
- [ ] Duplicate primary key
- [ ] Index disappears automatically
- [ ] Foreign key invalidation

> Explanation: Each master data triggers an additional query, the number of times is 1+N.

**2. Which of the following is not a common solution to N+1?**
- [ ] JOIN one time retrieval
- [ ] IN batch query
- [ ] DataLoader batch loading
- [x] Add LIMIT 1 to the loop

> Explanation: Adding LIMIT 1 to the loop still results in N queries, which does not solve the fundamental problem.

**3. When is IN Batch more appropriate than JOIN?**
- [ ] The association is one to one
- [x] When aggregating multiple many-to-many tables, JOIN will enlarge the number of columns.
- [ ] Data table has less than 10 columns
- [ ] No membership information required

> Explanation: Avoid column multiplication and duplicate data caused by many-to-many JOIN.
:::

## 8-2 Batch writing, UPSERT and connection pooling

`INSERT` one by one 10,000 times, each time requires network round-trip and separate transaction; changing to multiple columns of `VALUES` or `executemany` with a single transaction can often be an order of magnitude faster.

**UPSERT** (`INSERT ... ON CONFLICT DO UPDATE`, PostgreSQL/SQLite; MySQL uses `ON DUPLICATE KEY UPDATE`) allows "update if there is any, add if there is no" to complete at once, avoiding the race condition of checking first and writing later:

```sql
INSERT INTO inventory (book_id, qty)
VALUES (7, 5)
ON CONFLICT (book_id) DO UPDATE SET qty = inventory.qty + excluded.qty;
```

**Connection pool** Pre-establishes and reuses database connections to prevent each request from going through TCP handshake, TLS negotiation and verification. The bigger the pool size, the better: PostgreSQL has a background program for each connection, and too many connections will waste memory and context switching.

:::example[📝 Example 1：Batch inserts and UPSERT]
**Question:** The inventory of 500 devices is reported every second, and the same device may appear repeatedly. How to accumulate using UPSERT?

**Steps:**

1. Set the unique limit to `(device_id, item_id)`.
2. Multiple columns of `VALUES` are fed in at once, paired with `ON CONFLICT ... DO UPDATE`.
3. `excluded.qty` represents the new value attempted to be inserted this time, which is accumulated to the existing `qty`.

**Answer:** 

```sql
INSERT INTO inventory (device_id, item_id, qty) VALUES
  (1, 10, 3), (1, 11, 2)
ON CONFLICT (device_id, item_id)
DO UPDATE SET qty = inventory.qty + excluded.qty;
```
:::

:::example[📝 Example 2：Estimate connection pool size]
**Question:** For a 4-core/16GB PostgreSQL service, the front end has 500 connections opened and all are active. Why does the performance deteriorate?

**Steps:**

1. PostgreSQL uses program-per-connection, and 500 active connections consumes a lot of memory and CPU scheduling.
2. Disk I/O and lock competition intensify, and throughput decreases.
3. In practice, `核心數 × 2 + 有效磁碟數` is often used as the upper limit of the pool, and the front end uses a small connection pool to queue.

**Answer:** Too many connections create resource contention; reduce pool size and queue requests.
:::

:::try[🧪 Try It]
Using Python `executemany` to batch insert 10,000 columns in a single transaction is more time-consuming than automatically submitting each transaction; practice UPSERT accumulation again.
:::

:::key[🔑 Key Terms]
**UPSERT **: Insert statement updated in case of conflict.** excluded **: The keyword in PostgreSQL/SQLite UPSERT that represents the data to be inserted this time.** Connection Pool **: Reuse a group of database connections to spread the cost of creation.
:::

:::quiz[🧠 Quick Quiz 8-2]
**1. What is the UPSERT syntax of PostgreSQL/SQLite?**
- [x] INSERT ... ON CONFLICT DO UPDATE
- [ ] UPDATE OR INSERT ONLY
- [ ] REPLACE ALL
- [ ] MERGE INTO ROW

> Explanation: `ON CONFLICT` specifies conflicting keys and update actions.

**2. What are the advantages of UPSERT compared to "SELECT first and then INSERT/UPDATE"?**
- [x] Avoid race conditions and reduce round trips
- [ ] No need for unique restrictions
- [ ] Must not write WAL
- [ ] Primary key can be omitted

> Explanation: Completed atomically by the database, avoiding gaps between parallel checks and writes.

**3. What is the typical connection pool size?**
- [ ] Bigger is better
- [x] The upper limit needs to be set based on hardware resources and workload.
- [ ] Fixed 1000
- [ ] CPU independent

> Explanation: Too many active connections consume memory and increase contention.
:::

## 8-3 Cache tiering and expiration strategies

No matter how good the index is, it can't stop hundreds of thousands of the same queries per second. Caching puts results closer together:

| Level | Location | Features |
| --- | --- | --- |
| In-application cache | Program memory | Fastest, but inconsistent across multiple instances and invalid upon restart |
| Distributed cache | Redis/Memcached | Multi-instance sharing, network delay needs to be dealt with |
| Database cache | shared buffers/page cache | Automatic management, adjustment `work_mem`, `shared_buffers` |

The most difficult thing is **invalidation **: how to ensure that the cache is not stale after the data is updated? Common strategies include Cache-Aside (backfill when reading, delete when writing), Write-Through (write synchronization update cache) and TTL guarantee.

:::tip[💡 Tip]
First, speed up the retrieval of data that "reads far more than writes and tolerates expiration in a few seconds" (such as popular book lists, category statistics); for data with extremely high consistency requirements (balance, inventory), database transactions should be the only source of truth, and do not rely on cache to decide whether to deduct money.
:::

:::example[📝 Example 1：Design Cache-Aside]
**Question:** The popular book details page is read 5,000 times per second and updated once an hour. Write out the Cache-Aside read and write process.

**Steps:**

1. Read: Check the cache first, and return if hit; check the database and write to cache if no hit occurs (set TTL).
2. Write: After successfully updating the database, delete the cache key of the book.
3. The next read will naturally backfill the latest data; TTL serves as a guarantee for deletion failure.

**Answer:** Backfill when reading and delete when writing (delete, not update, to avoid concurrent overwriting).
:::

:::example[📝 Example 2：Avoid cache inconsistencies with the database]
**Question:** Why does Cache-Aside recommend "delete cache after updating DB" instead of "update cache"?

**Steps:**

1. When A and B are updated concurrently, if they update the cache respectively, the old values will be written back out of order.
2. After deleting the cache, the next read will get the latest value from the database.
3. TTL and monitoring must still be used to handle extreme race conditions.

**Answer:** Delete is better than update to avoid cache staleness caused by concurrent writes.
:::

:::try[🧪 Try It]
Implement Cache-Aside for a hypothetical API and simulate "two concurrent updates" to illustrate why deleting the cache is safer than updating the cache.
:::

:::key[🔑 Key Terms]
**Cache-Aside **: A mode in which the application actively manages cache reads and writes.** Cache invalidation **: After data changes, the old cache will no longer be used.** TTL **: The upper limit of cache item survival time.
:::

:::quiz[🧠 Quick Quiz 8-3]
**1. What actions does Cache-Aside usually take to dispose of the cache after updating the database?**
- [ ] Update cache value
- [x] Delete cache key
- [ ] Clear the entire Redis
- [ ] don't do anything

> Explanation: Deleting the cache allows the next read to obtain the latest value from the database and avoid concurrent overwriting.

**2. What type of data is least suitable for caching to decide?**
- [ ] Popular article content
- [ ] Classification statistics
- [x] Account balance and inventory deduction judgment
- [ ] Blog Tags

> Explanation: Strongly consistent transaction data should use database transactions as the only source of truth.

**3. What is the role of TTL in caching strategy?**
- [ ] speed up writing
- [x] As a guarantee mechanism for failure to prevent the permanent retention of old data
- [ ] index
- [ ] Alternative foreign key

> Explanation: Even if cache deletion fails, TTL expiration will force a backfill.
:::

:::challenge[🔥 Challenge]
A product details API faces: ① 20 subqueries per request; ② occasional oversold inventory deductions; ③ the same category statistics 5,000 times per second. Please provide specific solutions for N+1, transaction/lock, and cache respectively and explain the trade-offs.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `pg_stat_statements` | Find the most time-consuming/most frequent SQL | Free extension | Find N+1 first and slow query |
| PgBouncer | PostgreSQL connection pool | Free | Highly parallel connection management |
| Redis | Distributed cache | Open source free/hosted paid | Hot data acceleration |
| `EXPLAIN (ANALYZE, BUFFERS)` | Verify single sentence improvement | Built-in | Review after each adjustment |
:::

:::exam[🏆 Chapter Exam：Chapter 8]
**1. What are the immediate symptoms of the N+1 problem?**
- [ ] SQL syntax error
- [x] SQL times increase linearly with the number of result columns
- [ ] Index disappears
- [ ] Duplicate primary key

> Explanation: 1 main query plus N subqueries.

**2. What are the advantages of multi-column INSERT compared to automatically submitting INSERT one by one?**
- [x] Reduce network round-trip and transaction costs
- [ ] Do not use index
- [ ] automatic normalization
- [ ] Primary key can be omitted

> Explanation: Batch writes can significantly reduce fixed costs.

**3. What is the keyword used in PostgreSQL UPSERT to refer to the new value passed in this time?**
- [ ] new
- [x] excluded
- [ ] inserted
- [ ] source

> Explanation: `excluded` represents the column of data that was not inserted due to conflict.

**4. What are the common consequences of a connection pool that is too large?**
- [ ] Query automatically becomes faster
- [x] Memory and context switching increase, throughput decreases
- [ ] Automatic data compression
- [ ] Foreign key invalidation

> Explanation: Each database connection has a cost, and a reasonable upper limit should be set.

**5. What is the Cache-Aside reading order?**
- [ ] DB first then cache
- [x] Cache first, then check the DB and backfill if there is a miss.
- [ ] Check cache only
- [ ] Write cache first and then check DB

> Explanation: The read hits the cache first, and then returns to the source and backfills if it misses.

**6. What are the main challenges of cache invalidation?**
- [ ] font size
- [x] How to avoid reading old values after updating data
- [ ] primary key uniqueness
- [ ] SQL syntax

> Explanation: Consistency and expiration timing are core issues in cache design.

**7. Which data should be traded in databases as the only truth?**
- [ ] Popular article clicks
- [x] Account Balances and Inventory
- [ ] Page color
- [ ] tag list

> Explanation: Strongly consistent transaction data should not be adjudicated by cache.

**8. Why does IN batch query alleviate N+1?**
- [x] Combine N round trips into 1
- [ ] Automatic indexing
- [ ] Delete association
- [ ] close transaction

> Explanation: Get all required related columns at once.

**9. What is the benefit of keeping a single transaction when writing heavily?**
- [x] Reduce COMMIT costs
- [ ] Cancel foreign key
- [ ] Automatic sharding
- [ ] Make WAL disappear

> Explanation: Placing batches in the same transaction can amortize transaction opening and submission costs, but the size of individual transactions must still be controlled.

**10. Where does Redis belong in cache tiering?**
- [ ] In-app cache
- [x] Distributed cache
- [ ] database buffer
- [ ] DNS cache

> Explanation: Redis is independent of application instances and can be shared by multiple services.
:::
