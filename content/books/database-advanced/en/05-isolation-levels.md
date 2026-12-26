---
title: 'Isolation levels and MVCC'
order: 5
level: 3
minutes: 24
summary: 'Understand dirty reads, non-repeatable reads, and phantom reads, compare the four SQL isolation levels, and understand how MVCC prevents reads and writes from blocking each other.'
---

:::note[📌 Chapter Focus]
If transactions are not isolated, parallel users will see each other's chaotic in-progress status; too strong isolation will slow down throughput. The SQL standard depicts this spectrum with four levels.
:::

## 5-1 Three anomalies caused by parallelism

| Exception | Vernacular description | Example |
| --- | --- | --- |
| Dirty Read | Read other people’s data that has not yet been COMMITted | A debits the money before it is sent, B reads the balance after the debit, but A ROLLBACK |
| Non-repeatable Read | Reading the same column twice in the same transaction has different values | A reads the balance of 100, B changes it to 50 and COMMITs, and A reads 50 again |
| Phantom Read | The same condition is checked twice in the same transaction, but the number of columns is different | A checks `status='paid'` and gets 3 transactions, B adds a new one and COMMITs, A checks again and gets 4 transactions |

The three are from least to most severe: non-repeatable read locks "existing columns", while phantom read involves "new columns that meet the conditions". The higher the isolation level, the more exceptions are blocked, but the degree of parallelism is usually lower.

:::example[📝 Example 1：Identify dirty reads]
**Question:** Transaction A executes `UPDATE accounts SET balance = 50 WHERE id = 1` but has not yet COMMITted; transaction B reads 50, and then A executes ROLLBACK. What did B encounter?

**Steps:**

1. B is reading material that never officially existed (50).
2. After A rollback, the actual balance is still the original value (such as 100).
3. This is exactly what a dirty read is, and only `READ UNCOMMITTED` allows it.

**Answer:** Dirty read; can be avoided by raising the isolation level to `READ COMMITTED`.
:::

:::example[📝 Example 2：Non-repeatable reads vs phantom reads]
**Question:** Transaction A first `SELECT * FROM orders WHERE member_id = 1` (3 transactions), then B adds an order with member_id=1 and COMMITs it, and A checks 4 more transactions. What kind of anomaly is it?

**Steps:**

1. The two query conditions of A are the same, but the result "number of columns" has increased.
2. The newly appeared column is like a phantom, which is a phantom read rather than a single existing column being changed.
3. If B only changes the total of an existing order, it is non-repeatable reading.

**Answer:** Phantom Read; `SERIALIZABLE` or gap lock can prevent it.
:::

:::try[🧪 Try It]
Use two psql connections (or two SQLite connections) to try to reproduce the "non-repeatable read" and observe whether it disappears after raising the isolation level.
:::

:::key[🔑 Key Terms]
**Dirty read **: Read unsent data.** Non-repeatable reading **: Rereading the same column within the same transaction results in different values.** Phantom reading **: A new matching column appears in the query with the same conditions in the same transaction.
:::

:::quiz[🧠 Quick Quiz 5-1]
**1. Which anomaly is caused by reading "Not yet COMMIT" data?**
- [x] dirty read
- [ ] non-repeatable read
- [ ] phantom reading
- [ ] Missing update

> Explanation: The definition of dirty reading is to read uncommitted data.

**2. Reading the same column twice in the same transaction and getting different values is called?**
- [ ] dirty read
- [x] non-repeatable read
- [ ] phantom reading
- [ ] deadlock

> Explanation: The value of the existing column is modified and submitted by other transactions, which is a non-repeatable read.

**3. Querying with the same conditions in the same transaction, a new matching column appears for the second time, called?**
- [ ] dirty read
- [ ] non-repeatable read
- [x] phantom reading
- [ ] Update exception

> Explanation: The newly inserted column is like a phantom and belongs to phantom reading.
:::

## 5-2 Four isolation levels and trade-offs

The SQL standard defines four isolation levels:

| Isolation level | Dirty read | Non-repeatable read | Phantom read | Common defaults |
| --- | --- | --- | --- | --- |
| `READ UNCOMMITTED` | Possible | Possible | Possible | Rarely used |
| `READ COMMITTED` | Impossible | Possible | Possible | PostgreSQL, Oracle |
| `REPEATABLE READ` | Impossible | Impossible | Possible (largely avoided by PG) | MySQL InnoDB |
| `SERIALIZABLE` | Impossible | Impossible | Impossible | Highest Consistency |

```sql
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN;
-- 交易內容
COMMIT;
```

:::tip[💡 Tip]
PostgreSQL's `REPEATABLE READ` is implemented with MVCC snapshots, and most phantom reads will not actually occur; MySQL InnoDB's `REPEATABLE READ` with next-key lock also blocks many phantom reads. The actual behavior of the isolation level depends on the database file used. For critical paths such as financial transfers, it is still recommended to explicitly select `SERIALIZABLE` or match the row lock.
:::

:::example[📝 Example 1：Select a level for financial transactions]
**Question:** A transfer system reads the balance and then deducts money based on the result. If parallel transactions do not want to interfere with the judgment, which isolation level should be selected?

**Steps:**

1. Under `READ COMMITTED`, two transactions may read 100 at the same time and deduct 80 each, resulting in a balance of -60.
2. Use `SERIALIZABLE` or `REPEATABLE READ` with `FOR UPDATE` to lock the column.
3. If the simplest correctness is emphasized, `SERIALIZABLE` is preferred and be prepared to try again.

**Answer:** `SERIALIZABLE` (or `REPEATABLE READ` + `FOR UPDATE`), try again if the cooperation fails.
:::

:::example[📝 Example 2：Level selection of report query]
**Question:** A month-end reconciliation report needs to read multiple tables, and requires the entire report to see a consistent snapshot at the same point in time, but does not want to block other writes. Is this suitable?

**Steps:**

1. `READ COMMITTED` Each statement may be seen at different time points, and the report may be inconsistent.
2. `REPEATABLE READ` Creates a consistent snapshot when a transaction is first read.
3. MVCC allows reading without blocking writing, and does not require full library locking.

**Answer:** `REPEATABLE READ` (PostgreSQL/MySQL all use snapshots to implement consistent reading).
:::

:::try[🧪 Try It]
Execute `SET TRANSACTION ISOLATION LEVEL` in two connections in PostgreSQL, and compare the results of two SELECTs in the same transaction under `READ COMMITTED` and `REPEATABLE READ`.
:::

:::key[🔑 Key Terms]
**Isolation Level **: Defines the level of visibility and tolerance of exceptions between transactions.** SERIALIZABLE **: The effect is equivalent to the highest isolation of transactions executed sequentially.** Consistent Snapshot **: A transaction sees a version of data at a certain point in time.
:::

:::quiz[🧠 Quick Quiz 5-2]
**1. What is the default isolation level of PostgreSQL?**
- [ ] READ UNCOMMITTED
- [x] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> Explanation: PostgreSQL defaults to `READ COMMITTED`.

**2. What is the level that can avoid all three exceptions (dirty reads, non-repeatable reads, phantom reads)?**
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [x] SERIALIZABLE
- [ ] AUTOCOMMIT

> Explanation: `SERIALIZABLE` is the highest isolation level in the SQL standard.

**3. Which level allows dirty reads?**
- [x] READ UNCOMMITTED
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> Explanation: Only `READ UNCOMMITTED` is allowed to read uncommitted data.
:::

## 5-3 MVCC: a mechanism for reading without blocking writes

The core idea of **MVCC (Multi-Version Concurrency Control)** is not to directly overwrite old data, but to retain multiple versions. Each transaction determines which version to look at based on its own snapshot.

```text
accounts(id=1) 的歷史版本：
  v1 balance=100  (txn 10 提交)
  v2 balance=80   (txn 12 提交)
                    ↑ 交易 A 的快照停在 v1，仍讀到 100
                    ↑ 交易 B 的快照在 txn 12 之後，讀到 80
```

The advantage is that **readers do not block writers and writers do not block readers **, which greatly improves parallel throughput. The price is that the old version needs to be retained for a period of time, so PostgreSQL needs `VACUUM` to recycle the old version that no one reads anymore; if transactions that have not been submitted for a long time keep old snapshots, VACUUM cannot clean them, which may cause table expansion.

SQLite uses WAL (Write-Ahead Log) with version pages to achieve similar effects; MySQL InnoDB uses undo log to save old versions.

:::example[📝 Example 1：Understanding snapshot visibility]
**Question:** Transaction A creates a snapshot at t1 and reads `balance=100`; transaction B changes it to 80 at t2 and commits it; A reads the same column (REPEATABLE READ) at t3. How many will it see?

**Steps:**

1. MVCC uses transaction snapshots to determine the visible version.
2. B's commit is later than A's snapshot.
3. A reads v1's 100 both times and will not see B's new version.

**Answer:** 100; this is exactly the snapshot semantics of repeatable reads.
:::

:::example[📝 Example 2：Why long transactions cause table inflation]
**Question:** If an analysis transaction is opened without COMMIT for three hours, and the system is updated a thousand times per minute during this period, why can't VACUUM recycle the old version?

**Steps:**

1. This transaction snapshot may still read a version from three hours ago at any time.
2. The database must retain all old versions that are still visible by any snapshot.
3. Old versions accumulate, disk usage and scanning costs increase.

**Answer:** Long transactions prevent old versions from being recycled; transactions should be shortened, batched, and submitted or rolled back in a timely manner.
:::

:::try[🧪 Try It]
Create a small table in PostgreSQL, start a transaction without submitting it, update another transaction 10,000 times, observe the changes in dead tuples in `pg_stat_user_tables`, then submit the first transaction and execute `VACUUM`.
:::

:::key[🔑 Key Terms]
**MVCC **: A technology that retains multiple versions of data so that parallel reads and writes do not block each other.** Snapshot **: The point in time when a transaction's data version is visible.** VACUUM **: PostgreSQL recycles maintenance procedures for older versions that are no longer visible.
:::

:::quiz[🧠 Quick Quiz 5-3]
**1. What is the main benefit of MVCC?**
- [x] Reading does not block writing, and writing does not block reading.
- [ ] No indexing required at all
- [ ] Automatically compress backups
- [ ] Cancel foreign key

> Explanation: With multi-version visibility, reading and writing can occur simultaneously.

**2. What will happen if PostgreSQL does not commit transactions for a long time?**
- [x] VACUUM cannot recycle old versions, causing table expansion
- [ ] Automatically speed up queries
- [ ] Duplicate primary key
- [ ] Index disappears

> Explanation: Old snapshots may still require older versions, forcing recycling to be delayed.

**3. What does MySQL InnoDB mainly rely on to save old versions to implement MVCC?**
- [x] undo log
- [ ] HTML cache
- [ ] DNS records
- [ ] ?Z

> Explanation: InnoDB uses undo log to record old values for consistent reading.
:::

:::challenge[🔥 Challenge]
Design an "Inventory Query Service" with high parallel reading: explain the isolation level you will choose, the benefits of MVCC, how to avoid long transactions, and how to use row locks or SERIALIZABLE to prevent overselling when deducting inventory.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `SET TRANSACTION ISOLATION LEVEL` | Set transaction isolation | Built-in | Select based on business correctness |
| `pg_stat_activity` | View long-standing outstanding transactions | Built-in | Find the source of snapshot blocking |
| `VACUUM VERBOSE` | Observe old version recycling | Built-in | PostgreSQL maintenance |
| `PRAGMA journal_mode=WAL` | SQLite read and write parallelism | Built-in | SQLite parallel scenario |
:::

:::exam[🏆 Chapter Exam：Chapter 5]
**1. What is the lowest isolation level in the SQL standard?**
- [x] READ UNCOMMITTED
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> Explanation: `READ UNCOMMITTED` allows dirty reads and has the weakest isolation.

**2. "Rereading the same column value within the same transaction is different" under READ COMMITTED?**
- [ ] Can't happen
- [x] may happen
- [ ] must happen
- [ ] Will report an error

> Explanation: `READ COMMITTED` Each statement looks at the latest submitted data, so non-repeatable reads may occur.

**3. What is the default isolation level of MySQL InnoDB?**
- [ ] READ UNCOMMITTED
- [ ] READ COMMITTED
- [x] REPEATABLE READ
- [ ] SERIALIZABLE

> Explanation: InnoDB defaults to `REPEATABLE READ`, and is used with next-key lock to suppress phantom reads.

**4. What is the data version range seen by transactions in MVCC?**
- [x] Snapshot
- [ ] Partition
- [ ] bloom filter
- [ ] trigger

> Explanation: Transactions depend on snapshots to determine which versions are visible.

**5. What is the procedure for PostgreSQL to recycle old versions that no one can see?**
- [x] VACUUM
- [ ] FLUSH
- [ ] COMPACT TABLE
- [ ] RESET

> Explanation: `VACUUM` Clean up dead tuples and update visibility map.

**6. Which of the following practices would make it difficult to recycle older versions of MVCC?**
- [ ] Short transactions are submitted in a timely manner
- [x] Analysis transactions that are not submitted for a long time
- [ ] Periodic VACUUM
- [ ] Monitor transaction duration

> Explanation: Stale snapshots leave a large number of old versions of the database retained.

**7. Is there any way to avoid "deducting the last item of inventory in two transactions at the same time"?**
- [ ] Increase font size
- [x] SERIALIZABLE or SELECT ... FOR UPDATE
- [ ] Remove primary key
- [ ] Use LIKE

> Explanation: Serialization or row locking is required to avoid missing updates and overselling.

**8. What does a higher isolation level usually mean?**
- [ ] The higher the degree of parallelism, the more exceptions
- [x] The fewer exceptions are allowed, the lower the .concurrent water pump will be.
- [ ] No index required
- [ ] Automatic backup

> Explanation: High isolation reduces exceptions but may increase lock waits or retries.

**9. What should the application do if a serialization failure occurs under SERIALIZABLE?**
- [ ] Ignore errors and continue
- [x] Retry the transaction
- [ ] Close database permanently
- [ ] Delete index

> Explanation: Databases such as PostgreSQL will abort one of the transactions and ask for a retry.

**10. What is the difference between dirty read and non-repeatable read?**
- [x] The former reads uncommitted data, while the latter reads submitted data but in different order within the same transaction.
- [ ] Both are exactly the same
- [ ] The former only occurs in DELETE
- [ ] The latter only happens with INSERT

> Explanation: The key difference is whether the data being read has been COMMITted.
:::
