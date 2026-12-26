---
title: 'Transactions and ACID: ensuring data is not half-finished'
order: 3
level: 3
minutes: 24
summary: 'Use BEGIN/COMMIT/ROLLBACK and storage points to wrap multi-step operations into indivisible units, and understand ACID one by one.'
---

:::note[📌 Chapter Focus]
Deducting money from a transfer but not being credited to the account is the most unacceptable error for the database. A transaction is a mechanism that allows a set of operations to "either all succeed or none of them count."
:::

## 3-1 BEGIN, COMMIT, ROLLBACK and save points

Three basic instructions for trading:

- `BEGIN` (or `START TRANSACTION`): Start a transaction.
- `COMMIT`: Confirm sending, all changes will take effect permanently.
- `ROLLBACK`: Abandon all changes in the transaction and return to the state before the start.
- `SAVEPOINT 名稱`/`ROLLBACK TO 名稱`: Set up a mid-way checkpoint within the transaction, allowing partial rollback without giving up the entire transaction.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
-- 檢查餘額無誤後才送出
COMMIT;
```

If the second `UPDATE` fails and `ROLLBACK;` is executed, the first deduction will also be canceled and no semi-finished product will be left.

:::warning[⚠️ Common Mistake]
Different databases have different default behaviors: each PostgreSQL statement is defaulted to an implicit transaction, and SQLite's DDL (CREATE TABLE, etc.) will be implicitly committed in some modes. When writing portable programs, clearly manage transaction boundaries.
:::

:::example[📝 Example 1：Wrap transfer with transaction]
**Question:** Transfer 100 yuan from account 1 to account 2 and write out the complete transaction; if you find that account 2 does not exist, how to cancel it?

**Steps:**

1. `BEGIN;` opens the transaction.
2. Article 1 `UPDATE accounts SET balance = balance - 100 WHERE id = 1;`.
3. Article 2 `UPDATE ... + 100 WHERE id = 2;` If the number of affected columns is 0, execute `ROLLBACK;`; if all are successful, then `COMMIT;`.

**Answer:** Wrap it with `BEGIN → 兩條 UPDATE → 檢查 → COMMIT／ROLLBACK`, and the deduction will be revoked if it fails.
:::

:::example[📝 Example 2：Use SAVEPOINT for partial rollback]
**Question:** In an order process, inventory is deducted first and then points are given. The point service may fail but I want to keep the deducted inventory. How to design it?

**Steps:**

1. `BEGIN;` executes inventory deduction first.
2. `SAVEPOINT before_points;` Set checkpoint.
3. When the point fails, `ROLLBACK TO before_points;` only cancels the point step, and then `COMMIT;` retains the inventory change (in practice, it usually compensates or changes to a full refund).

**Answer:** `SAVEPOINT` provides a local fallback point within the transaction; however, compensation must be carefully designed when cross-system consistency is involved.
:::

:::try[🧪 Try It]
Create two account data in SQLite. First, intentionally only perform deduction without COMMIT. Open another connection to see if unsent changes cannot be seen, and then perform ROLLBACK verification and restoration.
:::

:::key[🔑 Key Terms]
**Transaction **: A set of database operations treated as a single unit.** COMMIT **: Permanently confirms changes within the transaction.** ROLLBACK **: Cancel unsent transactions.** SAVEPOINT **: Named fallback point within the transaction.
:::

:::quiz[🧠 Quick Quiz 3-1]
**1. What is the effect of `ROLLBACK`?**
- [ ] Submit all changes
- [x] Undo the changes that have not yet been sent for this transaction
- [ ] Only undo the last SQL
- [ ] Delete the entire table

> Explanation: `ROLLBACK` Abandones the entire transaction (or falls back to the specified SAVEPOINT).

**2. Which instruction means that the change in the transaction has become permanent?**
- [ ] BEGIN
- [ ] SAVEPOINT
- [x] COMMIT
- [ ] PRAGMA

> Explanation: `COMMIT` officially writes the transaction results and makes them visible to other connections.

**3. What is `SAVEPOINT` used for?**
- [ ] Create new data table
- [x] Set up local fallback points within the transaction
- [ ] Automatic database backup
- [ ] SPEED SELECT

> Explanation: `ROLLBACK TO savepoint` Only undo operations after this checkpoint.
:::

## 3-2 ACID’s four properties are broken down one by one

**ACID** are four guarantees of transaction reliability:

| Letter | Name | Vernacular meaning |
| --- | --- | --- |
| A | Atomicity | All operations in the transaction are either successful or canceled |
| C | Consistency | Satisfy the restrictions of the data table before and after the transaction (primary key, foreign key, CHECK) |
| I | Isolation | Parallel transactions do not see each other's unsent status |
| D | Durability Persistence | Once the COMMIT is successful, it should not be lost even if the power is turned off |

Take transfer as an example: atomicity guarantees that debits and deposits are paired; consistency guarantees that the balance is not negative (if `CHECK (balance >= 0)` is set); isolation guarantees that another query will not see the moment of "deducted but not credited"; durability guarantees that it will still be there after restarting after COMMIT.

:::warning[⚠️ Common Mistake]
Successful COMMIT return does not mean "never lost": if the operating system or disk firmware cache is not flushed (fsync is turned off), data may still be lost during a power outage. The formal environment must confirm the persistence settings (such as PostgreSQL's `synchronous_commit`, SQLite's `PRAGMA synchronous`).
:::

:::example[📝 Example 1：Connect constraints with consistency]
**Question:** `accounts` has `CHECK (balance >= 0)`, transferring 200 yuan but account 1 only has 150 yuan. How does the database maintain consistency?

**Steps:**

1. `UPDATE` makes balance = -50, violating the CHECK limit.
2. This statement fails; if it is included in the transaction and the error is not caught, COMMIT is executed and the entire transaction is rolled back.
3. Account 1 maintains 150, Account 2 does not add 200, and the constraints are not broken.

**Answer:** Rely on `CHECK` limit and transaction rollback to ensure that consistency is not destroyed.
:::

:::example[📝 Example 2：Distinguish between atomicity and consistency]
**Question:** Both debit and credit were successfully sent, but because there was no foreign key, the order pointed to a non-existent member. Which one does this mainly damage?

**Steps:**

1. Atomicity is no problem: both operations are completed.
2. The problem is that the data violates the reference rules that the business should have and is consistent.
3. Adding foreign keys allows the database to block such writes during automatic checking.

**Answer:** Destroys consistency (Consistency); foreign keys or business rules should be checked.
:::

:::try[🧪 Try It]
Write an example: add `accounts.balance` to `CHECK (balance >= 0)`, then intentionally overraise in the transaction, and observe whether the data remains intact after the error and rollback.
:::

:::key[🔑 Key Terms]
**Atomicity **: Transactions cannot be cut.** Consistency **: All database constraints are met after the transaction.** Isolation **: Parallel transactions do not interfere with each other and do not send data.** Durability **: Committed changes are resistant to failures.
:::

:::quiz[🧠 Quick Quiz 3-2]
**1. "Either all succeed or all undo" is in ACID?**
- [x] Atomicity
- [ ] Consistency
- [ ] Isolation
- [ ] Durability

> Explanation: This is the definition of atomicity.

**2. After the transaction is sent, the data can still be read after the database is restarted. Does it belong to?**
- [ ] atomicity
- [ ] Consistency
- [ ] Isolation
- [x] persistence

> Explanation: Durability guarantees that COMMITted results will not disappear due to subsequent failures.

**3. `CHECK (balance >= 0)` mainly supports ACID?**
- [x] Consistency
- [ ] persistence
- [ ] Isolation
- [ ] Query speed

> Explanation: Constraints ensure that the state is always legal and are part of consistency.
:::

## 3-3 Transfer Example: Using Transactions to Maintain Consistency

Combine the first two sections into an executable transfer template (taking PostgreSQL as an example, with `SELECT ... FOR UPDATE` to lock two columns to avoid parallel race conditions):

```sql
BEGIN;

-- 依固定順序鎖定兩帳號，避免死鎖
SELECT id, balance FROM accounts
WHERE id IN (1, 2)
ORDER BY id
FOR UPDATE;

UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100;
-- 檢查影響列數是否為 1，否則 ROLLBACK
UPDATE accounts SET balance = balance + 100 WHERE id = 2;

COMMIT;
```

There are three key points:**① Lock first and then read the balance **,**② Lock in a fixed order **,**③ Clearly check the number of affected columns **. Relying only on `if (balance >= 100)` and then `UPDATE` in programming language, a lost update will occur when two transfers occur at the same time.

:::example[📝 Example 1：Added impact column number check]
**Question:** Found that `UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100` affects column 0, what should I do next?

**Steps:**

1. It means the balance is insufficient or the account does not exist.
2. The posting should not continue, `ROLLBACK;` immediately.
3. Return "insufficient balance" to the user.

**Answer:** Execute `ROLLBACK` and report the failure to avoid the contradiction of only crediting the account but not deducting the money.
:::

:::example[📝 Example 2：Why should the locking order be fixed?]
**Question:** What happens when transaction A locks 1 and then locks 2, and transaction B locks 2 and then locks 1? What happens at the same time?

**Steps:**

1. A holds 1 equal to 2, and B holds 2 equal to 1.
2. Forming a loop of waiting, that is, deadlock (deadlock).
3. The database will abort one of the transactions; if they are all locked according to `ORDER BY id`, there will be no cycle.

**Answer:** Deadlock will occur; it can be prevented by unifying the locking order "from small to large".
:::

:::try[🧪 Try It]
Redo the transfer as `BEGIN IMMEDIATE` on SQLite and use two Python threads to transfer the money simultaneously and see if the total balance remains the same.
:::

:::key[🔑 Key Terms]
**Lost update **: Two transactions read the same old value and overwrite it successively to make one of the updates disappear.** FOR UPDATE **: PostgreSQL adds an exclusive lock to the selected columns within the transaction.** Number of affected columns **: The number of columns modified after SQL execution, which can be used to verify expectations.
:::

:::quiz[🧠 Quick Quiz 3-3]
**1. Directly in the program `if balance >= 100` and then UPDATE, what are the main risks?**
- [ ] syntax error
- [x] Missing updates may occur when running in parallel
- [ ] Unable to use primary key
- [ ] Must be sorted

> Explanation: If other transactions are involved between the check and the update, the basis for judgment will expire.

**2. What does `SELECT ... FOR UPDATE` do?**
- [ ] Read only, no lock
- [x] Lock selected columns within a transaction until the transaction ends
- [ ] Permanently delete a column
- [ ] index

> Explanation: It prevents other transactions from modifying these columns at the same time and must be used within a transaction.

**3. What might happen if two transactions lock the same two columns in different orders?**
- [ ] Query becomes faster
- [x] deadlock
- [ ] autocommit
- [ ] Foreign key invalidation

> Explanation: Loop waiting forms a deadlock, so locks should be locked in a fixed order.
:::

:::challenge[🔥 Challenge]
Design a transaction process of "inventory deduction + order creation + accounting": write out the complete SQL steps, fallback conditions in case of failure, and explain how each ACID is satisfied; and then explain how to avoid cross-system semi-finished products if the accounting service is in another system.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `BEGIN`／`COMMIT`／`ROLLBACK` | Transaction Control | Built-in | All relational databases |
| ZZI47​​ZZ | Partial rollback within transaction | Built-in | Multi-step process |
| `SELECT ... FOR UPDATE` | Explicitly lock selected columns | Built-in | PostgreSQL/MySQL |
| `PRAGMA synchronous` | SQLite persistence level | Built-in | When you need to balance security and speed |
:::

:::exam[🏆 Chapter Exam：Chapter 4]
**1. What is the PostgreSQL command to start a transaction?**
- [x] BEGIN / START TRANSACTION
- [ ] START
- [ ] OPEN TRANS
- [ ] INITDB

> Explanation: Either `BEGIN` or `START TRANSACTION` can start trading.

**2. What is the order to abandon all unsent changes in the current transaction?**
- [ ] COMMIT
- [x] ROLLBACK
- [ ] CANCEL
- [ ] DISCARD ALL

> Explanation: `ROLLBACK` Undo changes within the transaction.

**3. What does I in ACID stand for?**
- [ ] Index
- [x] Isolation
- [ ] Integrity
- [ ] Insert

> Explanation: I is Isolation.

**4. It is only visible to other connections after COMMIT, mainly involving?**
- [x] Atomicity and isolation
- [ ] font size
- [ ] Backup frequency
- [ ] Index order

> Explanation: The transaction does not take effect until COMMIT (atomicity), and the intermediate status is not exposed to the outside world (isolation).

**5. Where must SAVEPOINT be used?**
- [ ] outside of trading
- [x] Within a transaction that has been started
- [ ] Within CREATE TABLE
- [ ] Automatically after SELECT

> Explanation: SAVEPOINT is a checkpoint within a transaction.

**6. `CHECK (balance >= 0)` What happens to the database when it is violated?**
- [ ] Automatically deducted to 0
- [x] reject the write
- [ ] Ignore restrictions
- [ ] Delete columns

> Explanation: The statement fails when the limit is violated and the transaction can be rolled back.

**7. Which of the following can best combat "COMMIT was lost due to power outage"?**
- [ ] increase LIMIT
- [x] Confirm persistence settings such as fsync/synchronous_commit
- [ ] Add more indexes
- [ ] Turn off foreign keys

> Explanation: Durability relies on a successful placement strategy, not just the COMMIT instruction itself.

**8. In the _transfer function, money is deducted first and then credited to the account. There is no transaction in the middle. What is the most direct risk?**
- [x] The debit was successful but the credit failed, leaving inconsistencies.
- [ ] Indexing slows down
- [ ] Field type change
- [ ] Query cannot be sorted

> Explanation: Lack of atomicity creates half-finished writes.

**9. PostgreSQL's `FOR UPDATE` must be matched?**
- [x] Transaction (BEGIN ... COMMIT)
- [ ] GROUP BY
- [ ] LIKE
- [ ] VIEW

> Explanation: Row locks are released at the end of the transaction, so they need to be used within the transaction.

**10. What is the main purpose of locking two transfer accounts in order of ID?**
- [ ] Make the amount bigger
- [x] avoid deadlock
- [ ] accelerated sorting
- [ ] Close CHECK

> Explanation: Fixed locking order eliminates cyclic waits.
:::
