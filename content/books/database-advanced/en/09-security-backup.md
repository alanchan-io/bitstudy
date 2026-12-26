---
title: 'Data security, backup and restore'
order: 9
level: 4
minutes: 24
summary: 'Stick to parameterized queries and least privileges, understand WAL and backup strategies, and use restore drills to ensure that the backup is really usable.'
---

:::note[📌 Chapter Focus]
No matter how good the performance is, it all means nothing if the data is injected, accidentally deleted, or cannot be recovered due to a hard drive failure. This chapter incorporates security and resiliency into database design.
:::

## 9-1 Parameterized queries and least privilege accounts

**SQL injection** comes from spelling user input directly into an SQL string:

```python
# 危險：字串拼接
sql = f"SELECT * FROM members WHERE email = '{user_input}'"
# 若輸入 ' OR '1'='1 --，條件被改寫而繞過驗證
```

The correct approach is to **parameterize the query (prepared statement)** so that the data is always treated as a value, not a syntax:

```python
cur.execute("SELECT * FROM members WHERE email = ?", (user_input,))
```

In addition to injection protection,**least privilege** must be implemented: the application connection account is only granted to the necessary `SELECT／INSERT／UPDATE／DELETE`, and super administrators are not shared; when reading and writing are separated, the reporting account is only given to `SELECT`. The key is placed in the environment variable or key management service and is not entered into the version library.

:::example[📝 Example 1：Fix string splicing]
**Question:** Rewrite `f"SELECT * FROM books WHERE title = '{q}'"` as a parameterized query and explain why it can block injection.

**Steps:**

1. Change to `cur.execute('SELECT * FROM books WHERE title = ?', (q,))`.
2. Parameter values are passed through the database protocol and are not parsed into SQL syntax.
3. Quotation marks, `--`, `OR` and other characters are only considered part of the book title.

**Answer:** Pass in the parameters using the placeholder `?` (`%s` for PostgreSQL psycopg).
:::

:::example[📝 Example 2：Design least privilege accounts]
**Question:** What permissions should be granted to a service that is only responsible for writing to anonymous feedback forms and needs to read bibliographic lists?

**Steps:**

1. `SELECT ON books` (reading only).
2. `INSERT ON feedback` (only write feedback, not UPDATE/DELETE).
3. `DROP`, `ALTER`, and super user permissions are not given, and are limited to source IP or connection methods.

**Answer:** Reduce the scope of damage caused by breaches or vulnerabilities by splitting roles by function and granting only necessary permissions.
:::

:::try[🧪 Try It]
Change a string splicing SQL you have written yourself into a parameterized query, and use the input `' OR 1=1 --` to measure the difference before and after the modification.
:::

:::key[🔑 Key Terms]
**SQL injection **: A vulnerability in which user input is interpreted as SQL syntax for execution.** Parameterized query **: Use placeholders to pass values ​​to separate data from syntax.** Least Permission **: Grant only the minimum permissions needed to get the job done.
:::

:::quiz[🧠 Quick Quiz 9-1]
**1. What is the most fundamental way to prevent SQL injection?**
- [ ] Filter single quotes
- [x] Parameterized query/prepared statement
- [ ] Encrypt SQL
- [ ] Use LIKE

> Explanation: The separation of parameters and syntax can fundamentally prevent input from being treated as instructions.

**2. What kind of account should the application use when connecting to the database?**
- [ ] super administrator
- [x] A minimally privileged account with only necessary operations
- [ ] shared root
- [ ] Account without password

> Explanation: Least privilege limits the damage caused by a vulnerability or breach.

**3. What is `?` in `cur.execute('... WHERE id = ?', (uid,))`?**
- [ ] annotation
- [x] parameter placeholder
- [ ] wildcards
- [ ] operator

> Explanation: `?` is a parameter placeholder for SQLite/most drivers.
:::

## 9-2 WAL, checkpoints and backup strategies

Only by understanding how to write to the database can you back up correctly:

-**WAL (Write-Ahead Log)**: Write changes to the log first and then apply them to the data file; in the event of a crash, the WAL can be replayed to restore to a consistent state.
-**Checkpoint **: Flushes the changes sent in the WAL into the main data file.
-**Logical backup **: `pg_dump`, `mysqldump`, `sqlite3 .backup`, export SQL or portable format, suitable for single database migration.
-**Physical backup **: Directly copy data files + WAL (such as PostgreSQL `pg_basebackup`), suitable for large databases and point-in-time restore (PITR).

| Backup Types | Advantages | Limitations |
| --- | --- | --- |
| Full volume | The easiest way to restore | Time-consuming and space-consuming |
| Incremental/WAL archiving | Can be restored to any point in time | Management is complex |
| Read-only replication | Share backup and report traffic | Not a backup, accidental deletion will be synchronized |

:::warning[⚠️ Common Mistake]
Directly copy `.db` or the folder as a backup while the database is running, and you may get half-written files. Please use the backup instructions provided by the database (such as `sqlite3 db .backup out.db`, `pg_dump`).
:::

:::example[📝 Example 1：Choose backup method]
**Question:** A 500GB PostgreSQL online system requires "recoverability to 5 minutes before the failure". How to plan?

**Steps:**

1. Daily or weekly `pg_basebackup` full physical backup.
2. continuous archiving Continuous archiving of WAL (with `archive_command`).
3. In the event of a failure, first restore the latest full backup, and then replay the WAL to the target point in time (PITR).

**Answer:** Full physical backup + WAL archiving, achieving PITR and 5-minute RPO.
:::

:::example[📝 Example 2：SQLite secure hot backup]
**Question:** The SQLite database is being written to by the website, how to get a consistent backup without downtime?

**Steps:**

1. Execute `sqlite3 app.db ".backup '/backup/app-20261226.db'"`.
2. `.backup` will be copied at consistent transaction boundaries to avoid half-written states.
3. You can also set WAL mode and use it with `VACUUM INTO`.

**Answer:** When using `.backup` or `VACUUM INTO`, do not directly `cp` the running file.
:::

:::try[🧪 Try It]
Practice `sqlite3 app.db ".backup backup.db"` on native SQLite, and then perform `PRAGMA integrity_check;` on the backup file to verify the integrity.
:::

:::key[🔑 Key Terms]
**WAL **: The mechanism of writing logs first and then modifying data files supports crash recovery.** Checkpoint **: Change WAL to More and flush the master data file.** PITR **: Point-In-Time Recovery, restore to a specified point in time.
:::

:::quiz[🧠 Quick Quiz 9-2]
**1. Why is it not recommended to directly copy the running database file as a backup?**
- [ ] must be too slow
- [x] May be copied to half-written state with incomplete commit
- [ ] will be automatically encrypted
- [ ] cannot be compressed

> Explanation: The hot backup facility provided by the database should be used to ensure consistency.

**2. Which command can be used to obtain consistent hot backup in SQLite?**
- [ ] cp app.db backup.db
- [x] sqlite3 app.db ".backup backup.db"
- [ ] DROP TABLE
- [ ] PRAGMA cache_size

> Explanation: `.backup` will replicate in a consistent state.

**3. To achieve "restore to 5 minutes before the failure", what is usually required?**
- [ ] Only do the full amount every month
- [x] Full backup + WAL/log archive
- [ ] Only read-write copy
- [ ] Index only

> Explanation: PITR relies on full base plus continuous log replay.
:::

## 9-3 Restoration drills and key monitoring indicators

**There is no backup to restore the walkthrough, just treat it as "hope it works"**. Regularly perform actual restoration in an isolation environment and measure two indicators:

-**RPO (Recovery Point Objective)**: The maximum length of data loss that can be tolerated (determines the backup frequency).
-**RTO (Recovery Time Objective)**: How long does it take to restore services after a failure (determines the recovery process and automation).

Monitoring keeps an eye on: disk usage, WAL backlog and checkpoints, number of slow queries, number of connections, replication delay, number of deadlocks, success of the backup job and last success time.

```sql
-- SQLite：驗證備份檔完整性
PRAGMA integrity_check;

-- PostgreSQL：查看檢查點與 WAL 活動（簡化）
SELECT checkpoints_timed, checkpoints_req, buffers_checkpoint
FROM pg_stat_bgwriter;
```

:::example[📝 Example 1：Establish RPO/RTO and backup frequency]
**Question:** Business requirements require data to be lost for up to 15 minutes and restored within 2 hours. How to set up backup and drill?

**Steps:**

1. RPO 15 minutes → Back up or continuously archive WAL at least every 15 minutes.
2. RTO 2 hours → Write the restoration script in advance and conduct regular drills to confirm that it can be completed within the time limit.
3. The backup is stored off-site and isolated from the official environment account, and is encrypted by anti-ransomware software.

**Answer:** Use RPO to determine frequency, RTO to determine the degree of process automation, and verify it with drills.
:::

:::example[📝 Example 2：Backup in case of ransomware]
**Question:** The ransomware encrypted the official host and the NAS backup in the same computer room. Which design can save the data?

**Steps:**

1. Offline/immutable backup isolated from the formal network.
2. Copies for different accounts and regions make it impossible for attackers to delete using the same credentials.
3. Periodic restore drills confirm that copies are not silently destroyed.

**Answer:** 3-2-1, coupled with offline/immutable replicas, is key to fighting blackmail.
:::

:::try[🧪 Try It]
Schedule a restore drill: restore to local machine from last week's backup, execute `PRAGMA integrity_check`, record actual time taken and compare with RTO.
:::

:::key[🔑 Key Terms]
**RPO **: Tolerable data loss time window.** RTO **: Tolerable service outage time.** Immutable backup **: A backup that cannot be modified or deleted during the retention period.
:::

:::quiz[🧠 Quick Quiz 9-3]
**1. RPO is mainly used to decide?**
- [x] Backup frequency and log archiving interval
- [ ] font size
- [ ] Number of indexes
- [ ] Field name

> Explanation: RPO is the maximum amount of time that data is allowed to be lost, which directly determines the backup density.

**2. RTO is mainly used to decide?**
- [x] Restoration process and automation investment
- [ ] Primary key type
- [ ] Query sorting
- [ ] regularization level

> Explanation: RTO is the upper limit of time to restore services, which affects the restoration architecture and frequency of drills.

**3. Why do backups need to be restored regularly?**
- [ ] Make files smaller
- [x] Verify that the backup is truly complete and that the process complies with the RTO
- [ ] Accelerate writing
- [ ] replace index

> Explanation: Only when the actual restore is successful can the backup be proven to be available.
:::

:::challenge[🔥 Challenge]
Designing a database maintenance plan for a small e-commerce company: List parameterized queries and permission rules, WAL and backup schedules, RPO/RTO goals, restore drill frequency, and six indicators you will monitor.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `pg_dump`／`pg_basebackup` | PostgreSQL logical/physical backup | Built-in | Based on RPO/RTO configuration |
| `sqlite3 .backup`／`VACUUM INTO` | SQLite consistent hot backup | built-in | single file database |
| `PRAGMA integrity_check` | Verify SQLite integrity | Built-in | Must-do walkthrough |
| pgBackRest／Barman | PostgreSQL backup management and PITR | Open source | Production environment |
:::

:::exam[🏆 Chapter Exam：Chapter 9]
**1. What is the fundamental protection against SQL injection?**
- [ ] Blacklist filter quotes
- [x] Parameterized query
- [ ] Close log
- [ ] Use BLOB

> Explanation: Parameterized queries separate data from SQL syntax.

**2. What does the principle of least privilege mean?**
- [ ] Everyone uses the same administrator account
- [x] Give only the minimum permissions needed to get the job done
- [ ] No permissions at all
- [ ] Read only but not write

> Explanation: Reduce the impact of account leaks or vulnerabilities.

**3. What is the main function of WAL?**
- [ ] Compress pictures
- [x] Write logs first to support crash recovery and parallelism
- [ ] Automatically back up to the cloud
- [ ] replace primary key

> Explanation: Write-Ahead Log ensures that changes are replayable and reads and writes can be parallelized.

**4. What kind of backup is `pg_dump`?**
- [x] logical backup
- [ ] Hardware image
- [ ] DNS backup
- [ ] cache snapshot

> Explanation: `pg_dump` exports structure and data, which is a logical backup.

**5. Why can't master-slave replication alone replace backup?**
- [ ] too cheap
- [x] Accidental deletion or blackmail will be synchronized to the replica
- [ ] cannot read
- [ ] No WAL

> Explanation: Replication mixes human error with malicious encryption.

**6. What is the SQLite statement to check the integrity of backup files?**
- [x] PRAGMA integrity_check;
- [ ] CHECK FILE;
- [ ] VERIFYDB;
- [ ] ANALYZE BACKUP;

> Explanation: `PRAGMA integrity_check` Check B-tree and page consistency.

**7. What does RPO = 0 mean?**
- [ ] No backup required at all
- [x] Theoretically, data loss is not allowed and mechanisms such as synchronous replication are required.
- [ ] Back up once a day
- [ ] Only kept for one week

> Explanation: Zero data loss requires synchronous writing and high-availability architecture, which is the most expensive.

**8. Which backup is most critical in ransomware protection?**
- [ ] NAS in the same computer room and same account
- [x] Offline or immutable off-site replica
- [ ] Leave only master-slave replication
- [ ] No device backup

> Explanation: Isolated copies that cannot be tampered with by attackers are reliable.

**9. During monitoring, "last successful backup time" is used to discover?**
- [ ] Font error
- [x] Backup failed silently
- [ ] Too many indexes
- [ ] CPU model

> Explanation: The backup schedule may fail silently and needs to be checked with a freshness alarm.

**10. What is the function of checkpoint?**
- [ ] Delete all indexes
- [x] Flush WAL committed changes into master data file
- [ ] Disconnect all connections
- [ ] Rebuild primary key

> Explanation: Checkpoints reduce the length of WAL required to replay crash recovery.
:::
