---
title: 'Structural changes and zero-downtime deployment'
order: 7
level: 4
minutes: 24
summary: 'Use versioned migration to manage structural changes, achieve non-stop revisions through Expand-Migrate-Contract, and safely backfill large amounts of data.'
---

:::note[📌 Chapter Focus]
The data table will still evolve after going online. A direct `ALTER TABLE` may lock the entire table on millions of columns, causing service interruption; this chapter teaches you how to break down the revision into safe steps.
:::

## 7-1 Migration tools and version discipline

**Migration (database migration)** is to write structural changes into a script with a version number, reproducible, and rollback, and the tool will record which ones have been applied.

| Tools | Applicability | Features |
| --- | --- | --- |
| Alembic | Python／SQLAlchemy | Automatic generation and version diagram |
| Flyway | Java／General | Named after `V001__...sql` |
| Prisma Migrate | Node.js | schema declarative |
| Rails Active Record | Ruby | Built-in migration DSL |

Discipline:

1. **Migration that has been executed in the official environment cannot be modified **. If you want to modify it, add a new version.
2. Each migration should be **short, single-purpose, repeatable, or idempotent **.
3. First conduct a drill in the local and preliminary environments to estimate the locking time and backfill cost.
4. Separate the structure and program release: first make the program compatible with the old and new structures at the same time, and then switch.

:::example[📝 Example 1：Safely add fields]
**Question:** To replace `orders` add `coupon_code TEXT`. PostgreSQL 11+ How to do it with minimum lock time?

**Steps:**

1. `ALTER TABLE orders ADD COLUMN coupon_code TEXT;` in PostgreSQL 11+ only updates metadata and does not rewrite the entire table.
2. Avoid adding `DEFAULT` at the same time with some complex calculations (older versions may rewrite the entire table).
3. Backfilling old data will be done in separate batches `UPDATE`.

**Answer:** Direct `ADD COLUMN` (can be NULL) is almost instantaneous; presets are handled separately from backfilling.
:::

:::example[📝 Example 2：why migrated script cannot be changed]
**Question:** A colleague directly modified the `V007__add_email.sql` that was launched last week. What problems will it cause?

**Steps:**

1. The formal environment has recorded the checksum of V007.
2. When applied to other environments or new administrators, either the verification fails or the structure is different from the official environment.
3. The correct approach is to add `V012__alter_email.sql`.

**Answer:** It will destroy reproducibility and environmental consistency; new versions should be added instead of old files.
:::

:::try[🧪 Try It]
Write the first two migrations for a small project: V001 creates `users`, V002 adds a `phone` field to `users`, and explains why V001 is not changed directly.
:::

:::key[🔑 Key Terms]
**Migration **: Versioned database structure change script.** checksum **: A hash value tool used to verify that the applied script has not been tampered with.** Forward Compatibility **: New programs can run safely on old structures.
:::

:::quiz[🧠 Quick Quiz 7-1]
**1. What should the migration that has been applied to the production environment be?**
- [ ] Directly modify saved files
- [x] Remain unchanged, add new version
- [ ] Delete and reapply
- [ ] Merge into V001

> Explanation: Modifying old files will cause environment inconsistencies and checksum errors.

**2. PostgreSQL 11+ adds a new field that can be NULL?**
- [ ] Rewrite the entire table
- [x] Only the metadata needs to be changed, almost instantly.
- [ ] Must shut down
- [ ] index will be deleted

> Explanation: Only the catalog metadata is updated, no rows need to be rewritten.

**3. Migration script design principles are not included?**
- [ ] single purpose
- [ ] reproducible
- [ ] Pre-environment drills
- [x] Change all structures and data at once

> Explanation: Large changes should be broken down into small steps that can be safely rolled out gradually.
:::

## 7-2 Expand–Migrate–Contract security modification

To rename or retype a category, the safest three-stage **Expand–Migrate–Contract (expand-move-contract)** is:

| Phase | Action | Program Status |
| --- | --- | --- |
| 1. Expand | Add a new `email_new` column without deleting the old one | Write both the new and old columns at the same time |
| 2. Migrate | Backfill the old `email` data into `email_new` in batches | Read and gradually change the new columns |
| 3. Contract | After confirming that no one is using it, remove the old column | Only read and write the new column |

Take "Change `status TEXT` to enum/integer number" as an example: first add `status_code`, let the program double-write, then backfill in batches, and then drop the old column after verifying that it is consistent. Each stage can be deployed and rolled back independently without any downtime.

:::warning[⚠️ Common Mistake]
Directly `ALTER TABLE orders RENAME COLUMN status TO state` seems painless at the moment, but the old version of the program that is running will immediately report an error because `status` cannot be found. The key to zero downtime is "expand first, switch later, and remove last."
:::

:::example[📝 Example 1：Three stages of planning field renaming]
**Question:** To rename `members.nickname` to `display_name`, write down the three-stage rough SQL and program coordination method.

**Steps:**

1. Expand: `ALTER TABLE members ADD COLUMN display_name TEXT;`; the program updates two columns at the same time when writing.
2. Migrate: batch `UPDATE members SET display_name = nickname WHERE display_name IS NULL AND id BETWEEN ...`, read first `COALESCE(display_name, nickname)`.
3. Contract: After confirming that the backfill is 100% and the program has read the new column, `ALTER TABLE members DROP COLUMN nickname;`.

**Answer:** According to the three stages of Expand → Migrate → Contract, both old and new programs can be run throughout the process.
:::

:::example[📝 Example 2：Risks of remodeling]
**Question:** Why is `ALTER TABLE orders ALTER COLUMN total TYPE INTEGER` on the tens of millions list likely to cause long downtime?

**Steps:**

1. Changing types usually requires rewriting the entire table and related indexes.
2. An exclusive lock may be held during execution, blocking all reads and writes.
3. The method of adding new fields + backfilling in batches + switching should be used instead.

**Answer:** Change type changes to Expand–Migrate–Contract to avoid full table rewrites and long locks.
:::

:::try[🧪 Try It]
Choose a field renaming requirement that you are familiar with, and write out three complete Migration files and the corresponding program switching timing.
:::

:::key[🔑 Key Terms]
**Expand–Migrate–Contract **: A three-stage model of non-stop revision.** Double write **: During the transition period, the new and old fields are written simultaneously to ensure that no data is lost during the switch.** Contract **: Remove the old structure after confirming the transition is complete.
:::

:::quiz[🧠 Quick Quiz 7-2]
**1. What is the first phase of Expand–Migrate–Contract?**
- [ ] Delete old columns
- [x] Add new fields and keep old ones
- [ ] Cut off old programs immediately
- [ ] Rebuild database

> Explanation: Expand the new structure first so that the old and new versions can coexist.

**2. What is the purpose of "writing both old and new fields simultaneously" during the transition period?**
- [ ] Increase the number of backup copies
- [x] Avoid data loss caused by switching at any time
- [ ] Let the index increase
- [ ] Bypass foreign keys

> Explanation: Double writing ensures that the latest data can be seen whether reading new or old columns.

**3. What should be confirmed before executing the Contract phase?**
- [x] The old column has no program or query dependencies at all.
- [ ] Data table has less than 100 columns
- [ ] no primary key
- [ ] All indexes have been deleted

> Explanation: Removing the old column if there are still dependencies will lead to online errors.
:::

## 7-3 Massive data backfilling and long-term lock avoidance

If `UPDATE orders SET status_code = 1 WHERE status_code IS NULL` affects tens of millions of columns at a time, it will generate a large amount of WAL, hold column locks for a long time, and even cause replication lag.

Principles of safe backfilling:

1. **Batching **: Process 1,000 to 10,000 columns at a time in the primary key range, with short breaks between batches.
2. **Update only the required columns **: `WHERE id > :last_id AND id <= :last_id + 5000 AND status_code IS NULL`.
3. **Monitoring lagging and lock waiting **: Observe the replication delay and the wait event of `pg_stat_activity`.
4. **Can be interrupted and resumed **: Record the progress and continue from the last primary key after interruption without starting over.

```sql
-- 單次回填一批（PostgreSQL 範例）
UPDATE orders SET status_code = 1
WHERE id IN (
  SELECT id FROM orders
  WHERE status_code IS NULL
  ORDER BY id LIMIT 5000
);
```

:::example[📝 Example 1：Designed for continuous backfilling]
**Question:** To backfill 20 million columns of `orders.status_code`, write out the batch strategy and discontinuous running method.

**Steps:**

1. Use the primary key `id` to batch in increments, and take 5,000 unbackfilled columns in each batch.
2. After each batch is executed, the current maximum `id` and progress are recorded, and there is a pause of 50~200ms between batches.
3. When interrupted, continue from the recorded `id`, without the need to rescan the entire table.

**Answer:** Primary key cursor type batching + progress record + throttling, taking into account safety and recoverability.
:::

:::example[📝 Example 2：Avoid backfilling from affecting online traffic]
**Question:** Monitoring during backfill found that the replication delay increased from 0.2 seconds to 30 seconds. How should I adjust it?

**Steps:**

1. Reduce the number of items per batch (e.g. 5,000 → 500) and lengthen the batch interval.
2. Avoid execution during peak business hours.
3. Pause backfilling if necessary and wait for lag to resume before continuing.

**Answer:** Throttle down or pause, prioritizing online services and copy health.
:::

:::try[🧪 Try It]
Write a Python script to backfill a table of 10,000 columns in batches with primary keys, each batch contains 1,000 columns, print out the progress and time taken, and simulate an interruption to continue from the last id.
:::

:::key[🔑 Key Terms]
**Batched Backfill **: Split a large number of UPDATEs into multiple small transactions.** Replication lag **: The time when the standby database lags behind the primary database in applying WAL.** Throttling **: Actively limit the speed of background jobs to protect online traffic.
:::

:::quiz[🧠 Quick Quiz 7-3]
**1. What are the main risks of updating tens of millions of columns at a time?**
- [ ] Long time lock
- [ ] Large amounts of WAL and replication delays
- [ ] Transaction record swells
- [x] Automatically create foreign keys

> Explanation: Mass updates will not automatically create foreign keys, and the remaining three are real risks.

**2. What progress is usually recorded in resumable backfill?**
- [x] The last primary key id processed
- [ ] Database file size
- [ ] CPU temperature
- [ ] User name

> Explanation: Use the primary key cursor to record the progress, and you can continue from this point after interruption.

**3. Increased replication latency occurs during backfill, what should be the first adjustment?**
- [ ] Increase batch size
- [x] Reduce batch size or pause throttling
- [ ] Delete index
- [ ] Restart all clients

> Explanation: Reducing the size of a single batch of writes can reduce WAL generation speed.
:::

:::challenge[🔥 Challenge]
Plan a complete migration plan for an online membership system that "splits a single name field into first_name and last_name": List the three-stage SQL, double-write program logic, backfill batching strategy, and rollback method for each step.
:::

:::exam[🏆 Chapter Exam：Chapter 7]
**1. What is the main value of Versioned Migration?**
- [x] Make structural changes reproducible and traceable
- [ ] Replace backup
- [ ] Automatic optimization query
- [ ] Cancel primary key

> Explanation: Version scripts make the structural evolution of each environment consistent and auditable.

**2. What should not be done during the Expand phase?**
- [ ] Add new field
- [x] Remove fields still used by old programs
- [ ] New index
- [ ] Allow old and new columns to coexist

> Explanation: Premature deletion will cause the old version of the program to malfunction immediately.

**3. What is the correct sequence for the three-stage pattern?**
- [ ] Contract → Migrate → Expand
- [x] Expand → Migrate → Contract
- [ ] Migrate → Expand → Contract
- [ ] Expand → Contract → Migrate

> Explanation: First expand, then move, and finally shrink.

**4. What burden does large UPDATE backfilling impose?**
- [x] WAL and lock wait
- [ ] DNS query
- [ ] Font download
- [ ] mouse delay

> Explanation: Each update generates WAL and may block other transactions.

**5. When backfilling in batches, what is the purpose of the brief pause between batches?**
- [ ] Just let the CPU cool down
- [x] Throttling to protect online traffic and replication latency
- [ ] Wait for user confirmation
- [ ] reset primary key

> Explanation: Throttling allows background work to coexist peacefully with online requests.

**6. When the checksum of the applied Migration does not match, the tool usually?**
- [ ] Automatically rewrite files
- [x] Reporting an error prevents subsequent application
- [ ] ignore differences
- [ ] Delete database

> Explanation: To avoid environmental drift, the tool aborts and requires manual handling.

**7. Why is it usually so fast to add NULL fields in PostgreSQL 11+?**
- [x] No need to rewrite the row, only change the metadata
- [ ] Because WAL is closed
- [ ] Because the index was deleted
- [ ] Because the table automatically becomes smaller

> Explanation: Relay data operations do not require scanning the entire table.

**8. "New programs can still read and write old structures correctly" is called?**
- [x] backward compatibility/forward compatibility
- [ ] Formalization
- [ ] Partition
- [ ] denormalization

> Explanation: When deploying in stages, the program needs to tolerate the coexistence of old and new structures.

**9. The backfill script is designed to run intermittently, mainly for?**
- [x] Convenient debugging and risk reduction
- [ ] Make the fields more
- [ ] avoid indexing
- [ ] Increase WAL

> Explanation: It is difficult to guarantee uninterrupted work for a long time, and progress records can avoid starting over.

**10. When is the best time to perform a large backfill?**
- [ ] business peak
- [x] Off-peak hours combined with throttling
- [ ] Transaction in progress
- [ ] When not monitoring at all

> Explanation: Off-peak + throttling + monitoring can minimize the impact on users.
:::
