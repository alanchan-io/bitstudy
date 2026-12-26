---
title: 'Locking, Deadlock and Retry Strategies'
order: 6
level: 4
minutes: 24
summary: 'Compare pessimistic locking and optimistic locking, dismantle the causes of deadlock, and implement exponential backoff retry and idempotent design.'
---

:::note[📌 Chapter Focus]
When thousands of requests modify the same data at the same time, isolation levels alone are not enough. This L4 chapter will help you establish lock and retry disciplines under high parallelism.
:::

## 6-1 Pessimistic locking and optimistic locking

There are two schools of thought for dealing with parallel modifications:

| Strategy | Practice | Suitable for scenarios |
| --- | --- | --- |
|**Pessimistic lock** | `SELECT ... FOR UPDATE` lock the column first, then modify | Frequent conflicts and high failure costs (financial deductions) |
|**Optimistic Lock** | Note down `version` or `updated_at` when reading, check unchanged when updating | Fewer conflicts, more reads and less writes, and hope for low latency |

Optimistic lock example (taking the `version` field as an example):

```sql
-- 1. 讀取目前 version
SELECT id, stock, version FROM books WHERE id = 7;

-- 2. 更新時順便比對 version，並遞增
UPDATE books
SET stock = stock - 1, version = version + 1
WHERE id = 7 AND version = 3;
-- 若影響列數為 0，代表期間被別人改過：重試或回報失敗
```

The advantage is that it **does not hold the lock for a long time **; the disadvantage is that the number of retries increases when conflicts are high.

:::example[📝 Example 1：Implement optimistic lock update]
**Question:** Reading `books(id=7, stock=5, version=3)` will deduct 1 copy. Write an optimistic locking UPDATE and explain what to do if column 0 is affected.

**Steps:**

1. `WHERE id = 7 AND version = 3` ensures that no one has modified it during the period.
2. When successful, `stock` becomes 4 and `version` becomes 4.
3. Impact column 0 means that the version has changed. You should reread the latest data and try again, or report "data has been updated, please try again".

**Answer:** 

```sql
UPDATE books SET stock = stock - 1, version = version + 1
WHERE id = 7 AND version = 3;
```
:::

:::example[📝 Example 2：Select lock strategy]
**Question:** Scenario A: The last 10 tickets for a popular concert are available to 5,000 people at the same time. Scenario B: Multiple people edit files collaboratively and occasionally make changes at the same time. Which lock is suitable for each?

**Steps:**

1. A The conflict is extremely high, and if optimistic locking is used, a large number of retries will occur; it is suitable for pessimistic locking with queuing or atomic UPDATE conditions.
2. B has few conflicts and wants smooth editing, so it is suitable for optimistic locking + conflict prompts.
3. Hot ticket sales more often use `UPDATE ... WHERE stock > 0` with atomic deductions.

**Answer:** A uses pessimistic locking/atomic condition deduction; B uses optimistic locking (version) which is more appropriate.
:::

:::try[🧪 Try It]
Add `version INTEGER NOT NULL DEFAULT 0` to `books`, use two connections to read the same column at the same time and try an optimistic lock update, and observe that one of them affects column 0.
:::

:::key[🔑 Key Terms]
**Pessimistic lock **: Lock first and then modify, assuming that a conflict will occur.** Optimistic locking **: Use version number or timestamp to verify that the data has not been modified by others, assuming that conflicts are rare.** Version number **: A field that is incremented every time it is updated, used for optimistic lock comparison.
:::

:::quiz[🧠 Quick Quiz 6-1]
**1. What field does optimistic locking usually rely on to determine whether it has been modified by others?**
- [ ] font size
- [x] version or updated_at
- [ ] Primary key name
- [ ] Backup time

> Explanation: Each update increments the version number or update time, and brings in the original value for comparison when updating.

**2. Optimistic Locking UPDATE Affects 0 Column Representatives?**
- [ ] Update successful
- [x] The period data has changed or the column does not exist
- [ ] Index corruption
- [ ] NULL value

> Explanation: The version condition in WHERE is no longer met and needs to be read again and tried again.

**3. Is it more suitable when conflicts are very frequent and failure is costly?**
- [ ] optimistic locking
- [x] Pessimistic lock or atomic conditional update
- [ ] Cancel transaction
- [ ] Remove restrictions

> Explanation: The cost of optimistic lock retry under high conflicts is too high, so it should be locked first or atomically reduced.
:::

## 6-2 How deadlock is formed and how to solve it

**Deadlock** is when two or more transactions hold the locks required by each other, forming a loop of waiting:

```text
交易 A：持有 accounts(1)，等待 accounts(2)
交易 B：持有 accounts(2)，等待 accounts(1)   ← 循環
```

The database usually has a built-in **deadlock detector **, which checks the waiting graph at regular intervals. If a loop is found, the "less expensive" transaction is selected and aborted (PostgreSQL/MySQL InnoDB will roll it back), and another transaction can be continued.

Three principles of prevention:

1. **Fixed locking order **: All programs are locked according to the primary key in ascending order.
2. **Shorten transactions **: Don't make external HTTP calls or wait for user input in transactions.
3. **Reduce lock granularity and scope **: Only lock necessary columns to avoid locking the entire table.

:::warning[⚠️ Common Mistake]
Calling the external payment API between `BEGIN` and `COMMIT` is the number one culprit of deadlocks and connection exhaustion: network delays will keep the lock open for a long time, so you should complete the local transaction first before making external calls, or use outbox mode.
:::

:::example[📝 Example 1：Reproduce and understand deadlocks]
**Question:** Transaction A first `UPDATE accounts SET ... WHERE id=1` (not submitted), transaction B first `UPDATE ... WHERE id=2` (not submitted); then A changes id=2, and B changes id=1. what happens?

**Steps:**

1. A holds 1 and equals 2, and B holds 2 and equals 1, forming a cycle.
2. The database detects a deadlock, rolls back one transaction and returns a deadlock detected error.
3. Another transaction can continue to complete.

**Answer:** A deadlock occurs; one transaction is aborted by the database, and the application must catch the error and try again.
:::

:::example[📝 Example 2：Apply fixed locking sequence prevention]
**Question:** If both transactions in the above example are changed to "process the one with the smaller id first, then the larger one", will there still be a deadlock?

**Steps:**

1. Both transactions will first request the lock with id=1.
2. One of them is received first, and the other one is waiting. There will be no loop waiting.
3. After the first COMMIT is released, the second transaction can continue smoothly.

**Answer:** No deadlock will occur; only short lock waits are possible.
:::

:::try[🧪 Try It]
Use two psql connections to manually create a deadlock according to the above steps, read the error message, and then change the fixed order and try again.
:::

:::key[🔑 Key Terms]
**Deadlock **: Multiple transactions wait in a loop for locks held by each other.** Deadlock Detection **: The database periodically checks the wait graph and aborts one of the transactions.** Lock waiting **: Waiting for other transactions to release the lock.
:::

:::quiz[🧠 Quick Quiz 6-2]
**1. What are the common ways to deal with deadlocks in databases?**
- [ ] Permanent crash
- [x] Abort and rollback one of the transactions
- [ ] Ignore and do not process
- [ ] Automatically delete two tables

> Explanation: Most databases will roll back a transaction to break the cycle.

**2. What is the most effective discipline to prevent transfer deadlock?**
- [x] Fixed locking sequence
- [ ] Extend transaction time
- [ ] Turn off foreign keys
- [ ] Use SELECT *

> Explanation: Unified locking from small to large can eliminate circular waiting.

**3. Why shouldn't you call external APIs from within a transaction?**
- [ ] Grammatically illegal
- [x] Extend the lock holding time and increase the risk of deadlock and connection exhaustion
- [ ] Cannot use primary key
- [ ] Will automatically COMMIT

> Explanation: External network delays are uncontrollable and waiting in a locked state should be avoided.
:::

## 6-3 Exponential backoff retry and idempotent design

Deadlocks, serialization failures, and transient lock timeouts are all **transient errors **. The application should automatically retry, but it must be paired with two things:

1. **Exponential backoff with jitter (exponential backoff with jitter)**: Wait for `50ms → 100ms → 200ms …`, plus a random small delay to avoid a panic caused by a large number of clients retrying at the same time.
2. **Idempotency **: Retrying the same request multiple times must have the same effect as executing it once.

```python
import random, time

def run_with_retry(fn, attempts=5):
    for i in range(attempts):
        try:
            return fn()
        except TransientDbError:
            if i == attempts - 1:
                raise
            time.sleep(min(0.05 * (2 ** i), 2.0) + random.random() * 0.05)
```

When making payment or creating an order, you can pass in the `idempotency_key` generated by the client and set `UNIQUE`. If it already exists during retry, the existing result will be directly returned to avoid repeated deductions.

:::example[📝 Example 1：Design retry logic]
**Question:** The transaction occasionally returns `deadlock detected` (SQLSTATE 40P01). Write a retry strategy and explain which errors should not be retried.

**Steps:**

1. Retry only for transient errors (deadlock 40P01, serialization failure 40001, lock timeout).
2. Up to 3 to 5 times, using exponential backoff and dithering.
3. Primary key conflicts, CHECK violations, and syntax errors are permanent errors and should be reported immediately without retry.

**Answer:** Capture specific SQLSTATE → Limited exponential backoff retries → Throw an error only if it still fails.
:::

:::example[📝 Example 2：Idempotent order creation]
**Question:** The user's network was unstable and the "Create Order" request was sent twice. How to use the database to avoid creating two orders?

**Steps:**

1. The client generates a unique `idempotency_key` (such as UUID) for each order.
2. `orders` table sets `UNIQUE` for this field.
3. When the second insertion hits the unique limit, the order feedback created for the first time is checked back.

**Answer:** Use `UNIQUE(idempotency_key)` to ensure idempotence and retry safety.
:::

:::try[🧪 Try It]
Apply the above `run_with_retry` to the transfer function in this chapter, and use simulated temporary errors to test the number of retries and backoff time.
:::

:::key[🔑 Key Terms]
**Temporary errors **: Errors for which retry may succeed later, such as deadlock and serialization failure.** Exponential backoff **: The waiting time is doubled for each retry.** Impotence **: Repeating the same operation does not change the final result.
:::

:::quiz[🧠 Quick Quiz 6-3]
**1. Which of the following errors is best suited for automatic retry?**
- [ ] syntax error
- [ ] CHECK restriction violation
- [x] deadlock detected
- [ ] The data table does not exist

> Explanation: Deadlock is a temporary error and retrying usually succeeds.

**2. The main purpose of exponential backoff plus jitter?**
- [ ] Make fonts neater
- [x] Avoid a panic caused by a large number of clients retrying at the same time
- [ ] replace index
- [ ] close transaction

> Explanation: Randomized wait times spread out retry traffic.

**3. What does idempotency key mainly prevent?**
- [ ] Query sorting
- [x] Retrying will result in repeated orders or repeated deductions.
- [ ] Too many indexes
- [ ] NULL value

> Explanation: Use a unique key to identify the same business request, and repeated sending will only take effect once.
:::

:::challenge[🔥 Challenge]
Design a highly parallel "limited time coupon collection" API: explain the trade-off between optimistic locking and atomic UPDATE, how to avoid deadlock, which SQLSTATE retries are suitable, and use idempotent keys to prevent repeated collection.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `pg_locks`／`pg_stat_activity` | Observe PostgreSQL locks and waits | Built-in | Online deadlock diagnosis |
| `SHOW ENGINE INNODB STATUS` | View MySQL deadlock records | Built-in | MySQL Diagnostics |
| SQLSTATE 40P01/40001 | Determining retryable errors | Standard | Retry logic basis |
| UUID／idempotency key | Implement idempotent requests | Standard/built-in | Payment and order API |
:::

:::exam[🏆 Chapter Exam：Chapter 6]
**1. What is the typical SQL writing method for pessimistic locking?**
- [x] SELECT ... FOR UPDATE
- [ ] SELECT DISTINCT
- [ ] ORDER BY RANDOM()
- [ ] CREATE VIEW

> Explanation: `FOR UPDATE` Adds an exclusive lock to the column within the transaction.

**2. When comparing version numbers with optimistic locking, what does column 0 mean if it is affected?**
- [ ] The data has not been changed
- [x] The version has changed, you need to read it again and try again.
- [ ] Transaction COMMITted
- [ ] Index takes effect

> Explanation: The version condition in WHERE is no longer met.

**3. What are the necessary conditions for deadlock to form?**
- [ ] only one transaction
- [x] Loops waiting for locks held by each other
- [ ] Table has no index
- [ ] Used LIKE

> Explanation: Circular waiting is the core of deadlock.

**4. Which risk increases when calling a slow external API in a transaction?**
- [ ] Blurred font
- [x] Lock held for too long and connection exhausted
- [ ] Primary key missing
- [ ] query cache

> Explanation: External delays prevent database resources from being released for a long time.

**5. SQLSTATE 40001 (serialization failure) belongs to?**
- [ ] Permanent syntax error
- [x] Retryable transient error
- [ ] Insufficient permissions
- [ ] The data table does not exist

> Explanation: Serialization failures can usually be resolved by retrying the transaction.

**6. How does the waiting time for exponential backoff typically change?**
- [ ] fixed
- [x] Doubling each time and setting an upper limit
- [ ] Halve each time
- [ ] Completely random without upper limit

> Explanation: Such as 50ms, 100ms, 200ms..., combined with jitter.

**7. What does idempotence mean for the Payments API?**
- [ ] Deducted twice every time
- [x] Only one deduction will be deducted if the same request is retried multiple times.
- [ ] No transaction required
- [ ] There can be no primary key

> Explanation: Allow the network to retry without causing repeated deductions.

**8. What is the simplest and most effective common convention to avoid deadlock?**
- [ ] Everyone locks in different order
- [x] Everyone locks in the same fixed order
- [ ] Not locked at all
- [ ] ROLLBACK every time

> Explanation: Fixed order eliminates loop waiting.

**9. What scenarios are optimistic locks suitable for?**
- [ ] Conflict is extremely high and failure is costly
- [x] Read more and write less, conflicts are rare
- [ ] Never update information
- [ ] Full table lock required

> Explanation: Optimistic locking avoids long-term lock holding when conflicts are low, resulting in better throughput.

**10. What is the main reason for limiting the number of retries?**
- [x] Avoid infinite loops and overloads
- [ ] Syntax restrictions
- [ ] Index size
- [ ] primary key length

> Explanation: Limited retries plus backoff to avoid bringing down the system in the event of a permanent failure.
:::
