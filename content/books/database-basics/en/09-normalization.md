---
title: 'Formalization: 1NF, 2NF, 3NF and practical trade-offs'
order: 9
level: 2
minutes: 22
summary: 'Recognize update anomalies caused by data redundancy, pass 1NF/2NF/3NF level by level, and know when to deliberately denormalize.'
---

:::note[📌 Chapter Focus]
Formalization is a method of "breaking down the watch just right". Instead of breaking it into smaller pieces, each column should be attached to the primary key it is attached to.
:::

## 9-1 Why regularization is needed: update anomalies and redundancy

Take a look at a table that crams everything together:

```text
orders(id, order_date, member_name, member_phone, book_title, book_price, qty)
```

If the same member places an order three times, the name and phone number will be repeated three times; this will lead to three **update exceptions **:

| Exception | Situation |
| --- | --- |
| Insertion exception | New members cannot write to this table because they have not purchased the book yet |
| Update exception | When a member changes his phone number, three columns need to be changed. If the changes are omitted, it will be inconsistent |
| Deletion exception | Deleted his only order, and even the member information disappeared |

The goal of **normalization** is to reduce duplication, store each fact in only one place, and prevent insertion, update, and deletion from interfering with each other.

:::example[📝 Example 1：Identify three types of update anomalies]
**Question:** Continuing from the `orders` big table, it explains what kind of anomalies correspond to "new members have not yet spent money" and "members have changed their phone numbers".

**Steps:**

1. The new member cannot fill the column without `book_title`, which is an insertion exception.
2. Changing the phone number requires updating all order lines of the member, which is an update exception.
3. If you only retain one order and then delete it, the member information will disappear, which is a deletion exception.

**Answer:** They are insertion exceptions, update exceptions, and deletion exceptions; they can be alleviated by removing the `members` table.
:::

:::example[📝 Example 2：Duplication disappears after disassembling the watch]
**Question:** After splitting the above table into `members(id, name, phone)`, `books(id, title, price)`, `orders(id, member_id, order_date)`, and `order_items(...)`, how many times will the member's phone number be saved?

**Steps:**

1. The phone number only appears in the `members` column.
2. `orders` Only `member_id` reference member remains.
3. When changing the phone number, only one column is `UPDATE members`.

**Answer:** Only save once, update exception disappears.
:::

:::try[🧪 Try It]
Find an example of "the same thing appearing repeatedly in multiple columns" in any spreadsheet you have, and tell how many changes you would need to make if you revised it.
:::

:::key[🔑 Key Terms]
**Formalization **: The process of systematically splitting data tables to reduce redundancy and update anomalies.** Redundant **: The same information is stored repeatedly in multiple places.** Update exception **: Inconsistency or loss when inserting, modifying or deleting due to duplication of data.
:::

:::quiz[🧠 Quick Quiz 9-1]
**1. Which of the following is not an update anomaly caused by duplication of data?**
- [ ] Insert exception
- [ ] Update exception
- [ ] Delete exception
- [x] Syntax exception

> Explanation: The classic three types of exceptions are insertion, update, and deletion; syntax errors have nothing to do with regularization.

**2. New members cannot be recorded before they place an order, so what?**
- [ ] Delete exception
- [x] Insert exception
- [ ] Update exception
- [ ] Reference exception

> Explanation: Because the table structure binds members and orders together, members cannot be inserted separately, which is an insertion exception.

**3. What is the main goal of formalization?**
- [ ] Make queries faster
- [x] Reduce redundancy and avoid update anomalies
- [ ] Reduce the number of data tables
- [ ] Automatic encryption

> Explanation: Formalization allows each fact to exist in only one place, maintaining consistency.
:::

## 9-2 1NF, 2NF, 3NF check level by level

Formalization has a series of "Normal Forms", and in practice 3NF is most commonly achieved:

| Hierarchy | Requirements | Vernacular Check |
| --- | --- | --- |
|**1NF** | Each cell is an indivisible single value; each column is uniquely identifiable | Do not stuff `電話: 0912, 0933` into the same cell, and do not duplicate group fields |
|**2NF** | Complies with 1NF, and the non-primary key field is ** completely dependent on the entire primary key** | When a composite primary key is used, it cannot be dependent on only half of it |
|**3NF** | Comply with 2NF, and the non-primary key field ** does not pass dependent on the primary key** | In "Order → Member Number → Member Phone", the phone number should not be left in the order table |

Take `order_items(order_id, book_id, qty, book_title)` as an example: the primary key is `(order_id, book_id)`; `qty` depends on the entire primary key (compliant with 2NF), but `book_title` only depends on `book_id` and has a transitive relationship with the primary key → Violates 2NF/3NF, `book_title` should be moved back to the `books` table.

:::example[📝 Example 1：Check 1NF]
**Question:** `members(id, name, phones)` in `phones = '0912, 0933'`, does it comply with 1NF? How to fix it?

**Steps:**

1. 1NF requires each cell to be an atomic value, and commas separate multiple phone calls that do not match.
2. If each member can have multiple phones, create another `member_phones(member_id, phone)`.
3. If at most two are fixed, they should also be split into two columns: `phone1` and `phone2` (it is still more inconvenient to query).

**Answer:** Does not comply with 1NF; it is recommended to build another `member_phones` one-to-many table.
:::

:::example[📝 Example 2：Check for transitive dependencies in 3NF]
**Question:** Among `orders(id, member_id, member_name, total)`, why does `member_name` violate 3NF?

**Steps:**

1. The primary key is `id`, and `member_id` depends on `id`.
2. `member_name` is dependent on `member_id`, forming a transitive dependency on `id → member_id → member_name`.
3. `member_name` should be moved to `members(id, name)`, leaving only `member_id` in the order.

**Answer:** `member_name` transitively depends on the primary key and should be moved back to the `members` table.
:::

:::try[🧪 Try It]
Check to which NF `enrollments(student_id, course_id, student_name, course_name, grade)` corresponds, and gradually dismantle it to 3NF.
:::

:::key[🔑 Key Terms]
**1NF **: Field values cannot be subdivided, and each column can be uniquely identified.** 2NF **: Non-primary key fields are completely dependent on the entire primary key.** 3NF **: Non-primary key fields do not pass dependent primary keys.** Transitive attachment **: A → B → C, C is indirectly attached to A.
:::

:::quiz[🧠 Quick Quiz 9-2]
**1. 1NF requires that the value of each cell must be?**
- [ ] The longer the better
- [x] indivisible single value
- [ ] Must be numbers
- [ ] Not repeatable

> Explanation: 1NF requires atomic value and avoids stuffing a list or multiple values into one cell.

**2. What kind of problems does 2NF mainly deal with under composite primary keys?**
- [x] partial attachment
- [ ] network delay
- [ ] font encoding
- [ ] Backup frequency

> Explanation: 2NF excludes "partial dependencies" where a non-primary key field depends only on part of a composite primary key.

**3. In `id → city_id → city_name`, `city_name` violates?**
- [ ] 1NF
- [ ] 2NF
- [x] 3NF (transitive dependency)
- [ ] no violation

> Explanation: A non-primary key field is indirectly dependent on the primary key through another non-primary key field, which is a transitive dependency to be excluded by 3NF.
:::

## 9-3 When to denormalize appropriately

Normalization makes writes consistent, but reports may require frequent JOINs on multiple tables. In order to read performance,**deliberately adding a small amount of controlled repetition** is called ** denormalization **.

A common approach is to retain "derived fields" or make "read models": for example, retain `member_name_snapshot` (a snapshot of the name at the time of placing the order) in the `orders` table, or retain `review_count` and `avg_rating` in the `books` table to avoid real-time statistics every time.

| Situation | Suggestions |
| --- | --- |
| General transaction information needs to be highly consistent | Achieve 3NF first |
| High-traffic reading reports and statistics pages | Can be denormalized, matched with batches or triggered updates |
| A historical snapshot is required (such as the address at the time of shipment) | This field should be saved redundantly, it is not an error |

:::warning[⚠️ Common Mistake]
Denormalization is not about "just copying a few more columns." Every redundancy must be answered: Who updates it? How long does it take to sync? How to tolerate the gap if there is one? If you don't have an answer, don't add it.
:::

:::example[📝 Example 1：Should avg_rating be saved?]
**Question:** The book details page displays the average rating every time, and there are millions of ratings. Should that be `AVG` or `books` plus `avg_rating`?

**Steps:**

1. Instant `AVG` Large number of ratings per scan, high cost.
2. Add `avg_rating` and `review_count` to `books`, and the scores will be updated simultaneously or recalculated regularly when new scores are added.
3. This is a reasonable denormalization when short delays (e.g. updates within minutes) are acceptable.

**Answer:** Suitable for denormalization: retain `avg_rating` and establish an explicit update mechanism.
:::

:::example[📝 Example 2：Historical snapshots are not redundant errors]
**Question:** Why does the order form need to record the "address when placing the order" instead of just storing `member_id` and letting it check the member's current address?

**Steps:**

1. After a member moves, the shipping address of old orders should not change.
2. Accounting and shipping audits require current facts.
3. This type of "point-in-time snapshot" is necessary business redundancy, which is different from repeated copying of variable data.

**Answer:** The `shipping_address` snapshot should be saved in the order table.
:::

:::try[🧪 Try It]
Find a website you have used, speculate on which fields it may have denormalized (e.g. article views, product inventory summary), and explain the update strategy.
:::

:::key[🔑 Key Terms]
**Denormalization **: Deliberately adding controlled repetitions to improve reading performance.** Derived fields **: Fields that can be calculated from other data and saved in advance.** Snapshot **: Record the facts at a certain point in time to avoid being overwritten by changes in the future.
:::

:::quiz[🧠 Quick Quiz 9-3]
**1. What is usually the main purpose of denormalization?**
- [ ] Reduce the number of fields
- [x] Sacrifice a small amount of space for read performance
- [ ] replace primary key
- [ ] avoid backup

> Explanation: Denormalization trades controlled redundancy for fewer JOINs and faster queries.

**2. Which of the following is a "necessary historical snapshot" rather than poor design?**
- [ ] Repeat member's current phone number for each order
- [x] Save the order and save the shipping address when placing the order.
- [ ] Book titles exist in two tables at the same time and are not synchronized.
- [ ] The city's population is listed in each member's column

> Explanation: The address at the time of placing the order is a point-in-time fact and should not change when the member moves.

**3. What should you confirm first before importing denormalization?**
- [ ] Is the font good-looking?
- [x] Who is responsible for synchronization and how much delay is tolerated?
- [ ] Is it possible to delete the primary key?
- [ ] Database Brand

> Explanation: Without a clear synchronization and consistency strategy, redundancies can quickly turn into data inconsistencies.
:::

:::challenge[🔥 Challenge]
Take a Yangchun table `(student_id, student_name, course_id, course_name, grade, teacher_name)` of "Student Course Selection and Grades", formalize it step by step to 3NF, draw the split table, and then explain how you will do controlled denormalization if the home page of the academic administration system wants to display "Number of Course Selection Numbers for Each Course".
:::

:::exam[🏆 Chapter Exam：Chapter 9]
**1. After normalizing to 3NF, usually let the number of data tables?**
- [ ] become less
- [x] become more
- [ ] Must remain unchanged
- [ ] becomes zero

> Explanation: Split to eliminate redundancy and dependency issues, the number of tables is usually increased.

**2. What is the relationship between 1NF, 2NF and 3NF?**
- [ ] independent of each other
- [x] 3NF must first conform to 2NF, 2NF must first conform to 1NF
- [ ] 1NF is the most stringent
- [ ] 3NF does not require a primary key

> Explanation: The formal form is a layer-by-layer progression: the lower order must be satisfied before the higher order is satisfied.

**3. "Storing two telephone numbers 0912 and 0933 in one cell" is a violation?**
- [x] 1NF
- [ ] 2NF
- [ ] 3NF
- [ ] None except BCNF

> Explanation: One cell containing multiple values does not meet the atomicity requirement of 1NF.

**4. Composite primary key `(A, B)`, column C only depends on A, violation?**
- [ ] 1NF
- [x] 2NF
- [ ] 3NF
- [ ] no violation

> Explanation: C forms a partial dependence on the primary key, violating 2NF.

**5. Among `order_id → member_id → member_email`, `member_email` violates?**
- [ ] 1NF
- [ ] 2NF
- [x] 3NF
- [ ] 4NF

> Explanation: This is a transitive dependency, and 3NF requires that non-primary key fields must not transitively depend on the primary key.

**6. The main benefits of formalization are not included?**
- [ ] Reduce data duplication
- [ ] Avoid update exceptions
- [ ] Improve data consistency
- [x] Ensure query does not require JOIN

> Explanation: Normalization often increases JOIN requirements; query performance depends on indexing and moderate denormalization.

**7.  Order_items Reserved `unit_price` (order unit price), what is this?**
- [ ] Violation of 1NF
- [x] Necessary point-in-time snapshots
- [ ] transitive attachment
- [ ] no primary key

> Explanation: The transaction price at the time the order is placed is a historical fact and should not change with the book pricing.

**8. If a high-traffic homepage wants to display the number of comments on an article, what is a more pragmatic approach?**
- [ ] Full table COUNT each time
- [x] Save comment_count in the articles table and synchronize it explicitly
- [ ] Delete message form
- [ ] Don't use primary key

> Explanation: Controlled denormalization can avoid real-time statistics every time, but a synchronization strategy is required.

**9. What are the possible risks of de-formalization?**
- [ ] Unable to sort
- [x] Updates are out of sync causing inconsistencies
- [ ] Cannot set primary key
- [ ] Automatic data compression

> Explanation: If the same fact is stored in multiple places, it will be inconsistent if synchronization is missed.

**10. When designing a new system, what is the generally recommended sequence?**
- [ ] Let’s talk about denormalization first
- [x] First normalize to a reasonable level, and then deregularize locally according to performance requirements
- [ ] No design at all
- [ ] Use TEXT for all fields

> Explanation: First make sure it is correct and consistent, and then optimize with evidence based on measured bottlenecks.
:::
