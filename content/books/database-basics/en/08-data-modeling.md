---
title: 'Data table design: association and cardinality'
order: 8
level: 2
minutes: 22
summary: 'Based on requirements, identify one-to-one, one-to-many, and many-to-many, and use intermediary tables and primary and foreign keys to draw a clear ER model.'
---

:::note[📌 Chapter Focus]
Writing SQL is not difficult. What is difficult is getting the table cut right from the beginning. This chapter gives you a set of design processes from requirements to ER diagrams to avoid constantly changing the structure in the future.
:::

## 8-1 One-to-one, one-to-many and many-to-many

**Cardinality** describes "how many correspondences there can be" between two tables. The three basic relationships are as follows:

| Relationships | Examples | Where to put foreign keys |
| --- | --- | --- |
| One-to-one (1:1) | One member ↔ One member details file | Either side, usually put "optional" and set `UNIQUE` |
| One-to-many (1:N) | One member ↔ Multiple orders | One end of **many** (`orders.member_id`) |
| Many-to-many (M:N) | Multiple books ↔ Multiple orders | Must add **Mediation table** |

:::tip[💡 Tip]
Tips for determining the location of foreign keys: "**Take the primary key at the end with more keys **". When it is one-to-many, the order (many) stores the `id` of the member (one); when it is one-to-one, select the table that "may not be available for every transaction" to store the foreign key, and add `UNIQUE` to prevent two transactions from being allocated on one side.
:::

:::example[📝 Example 1：Determine relationships and foreign key positions]
**Question:** "A customer can have multiple credit cards, and one credit card belongs to only one customer": What is the base number? Which table should the foreign key be placed in?

**Steps:**

1. It's 1 from the customer, N from the credit card → one to many.
2. The foreign key is placed on the "many" end: `cards.customer_id` points to `customers.id`.
3. You can add `UNIQUE` if the business stipulates that a card can only be owned once (this example is single-owned).

**Answer:** One-to-many; `cards.customer_id` is a foreign key reference to `customers.id`.
:::

:::example[📝 Example 2：Why UNIQUE in one-to-one]
**Question:** `users` and `profiles` are one-to-one. If you only set a foreign key on `profiles.user_id` but not `UNIQUE`, what might happen?

**Steps:**

1. The same user may have two records in `profiles`.
2. Duplicate columns will appear when querying, and I don't know which file to use.
3. Adding `UNIQUE` guarantees that each `user_id` appears at most once.

**Answer:** In `profiles.user_id` declare `FOREIGN KEY` and `UNIQUE` simultaneously.
:::

:::try[🧪 Try It]
List three life situations, judge whether they are one-to-one, one-to-many or many-to-many respectively, and indicate how to design the foreign key (or intermediary table).
:::

:::key[🔑 Key Terms]
**Cardinality **: The allowed number of correspondences between two tables.** One-to-many **: 1 parent column can correspond to multiple sub-columns, and the foreign key is placed at multiple ends.** Many-to-many **: Both ends can correspond to multiple pens and must be disassembled with an intermediary table.
:::

:::quiz[🧠 Quick Quiz 8-1]
**1. In a one-to-many relationship, foreign keys are usually placed in?**
- [ ] one end of one
- [x] The more end
- [ ] Put it on both sides
- [ ] No need to put it down

> Explanation: Each column of multiple ends only needs to remember the correct id of the end it belongs to.

**2. In a one-to-one relationship, in order to avoid allocating multiple transactions on one side, should we add a foreign key?**
- [ ] DEFAULT
- [x] UNIQUE
- [ ] CHECK
- [ ] OFFSET

> Explanation: `UNIQUE` ensures that foreign key values are not repeated so that the correspondence remains one-to-one.

**3. "Students take multiple courses and each course has multiple students" belongs to?**
- [ ] One to one
- [ ] one to many
- [x] many to many
- [ ] Not relevant

> Explanation: Both ends can correspond to multiple pens, which is many-to-many and requires a course selection intermediary form.
:::

## 8-2 Intermediary tables and composite primary keys

Many-to-many must be split into **junction / bridge table **, turning a set of M:N into two 1:N. Take "book-author" as an example:

```sql
CREATE TABLE book_authors (
  book_id   INTEGER NOT NULL,
  author_id INTEGER NOT NULL,
  PRIMARY KEY (book_id, author_id),
  FOREIGN KEY (book_id) REFERENCES books(id),
  FOREIGN KEY (author_id) REFERENCES authors(id)
);
```

`PRIMARY KEY (book_id, author_id)` is a **composite primary key **: the two columns are unique together, which not only prevents the same author from being linked to the same book repeatedly, but also allows the index to be used when querying according to `book_id`. The intermediary table is also suitable for placing attributes that "belong to the relationship itself", such as `quantity`, `unit_price` for order details, or `grade` for course selection.

:::example[📝 Example 1：Design order detail intermediary table]
**Question:** `orders` and `books` are many-to-many: one order can buy multiple books, and one book can appear in multiple orders. Design `order_items`.

**Steps:**

1. `order_items(order_id, book_id, quantity, unit_price)`.
2. Composite primary key `(order_id, book_id)` prevents the same book from duplicating two columns in the same order.
3. `unit_price` records the current price of the order. Future book price adjustments will not affect historical orders.

**Answer:** 

```sql
CREATE TABLE order_items (
  order_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC NOT NULL,
  PRIMARY KEY (order_id, book_id),
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (book_id) REFERENCES books(id)
);
```
:::

:::example[📝 Example 2：Mediating table puts relationship attributes]
**Question:** When "students choose courses", should the score `grade` be placed in the `students` table, `courses` table, or the intermediary table?

**Steps:**

1. A grade is the result of "a certain student taking a certain course", not just the student or the course.
2. It is most appropriate to put it in `enrollments(student_id, course_id, grade)`.
3. The same student taking different courses can have different grades, which is consistent with the composite primary key.

**Answer:** Place it in the intermediary table `enrollments`, and use `(student_id, course_id)` as the composite primary key.
:::

:::try[🧪 Try It]
Write `CREATE TABLE` of the three tables `students`, `courses`, and `enrollments`, including the composite primary key, foreign key, and `grade` fields.
:::

:::key[🔑 Key Terms]
**Mediating table **: A data table used to break down many-to-many relationships, holding foreign keys at both ends.** Compound primary key **: A primary key composed of two or more fields, with a unique combined value.** Relationship attributes **: Information that describes the relationship between two pieces of information, such as quantity, price, and performance.
:::

:::quiz[🧠 Quick Quiz 8-2]
**1. How are many-to-many relationships typically implemented in relational databases?**
- [ ] Add two fields directly to the same table
- [x] Add intermediary table
- [ ] Delete primary key
- [ ] Use BLOB

> Explanation: The intermediary table decomposes M:N into two 1:N and pairs them with foreign key records at both ends.

**2. What is the meaning of the composite primary key `(a, b)`?**
- [ ] a and b must each be unique
- [x] The combination of a and b must be unique
- [ ] There can only be two columns
- [ ] a must be greater than b

> Explanation: They can be repeated separately, but the same pair (a, b) cannot appear repeatedly.

**3. In which table should the "unit price" of the order details be placed?**
- [ ] books
- [ ] orders
- [x] order_items (mediation table)
- [ ] members

> Explanation: The unit price is the current transaction price of "a certain order to buy a certain book" and is an attribute of the relationship.
:::

## 8-3 From Requirements to ER Diagrams: The Design Process

Designing a database can avoid creating structural debt in the first place by following five steps:

1. **List nouns **: Circle candidate entities such as "member, book, order, category" from the demand description.
2. **Define attributes **: List the required fields and types for each entity, and select the primary key.
3. **Judge the relationship **: Ask one by one "How many B can A have? How many A can B have?" Determine the cardinality.
4. **Draw an ER diagram **: Use boxes to represent entities, lines to represent relationships, and mark 1, N and foreign key positions.
5. **Verification query **: Practice the ten most commonly done queries and confirm that they can all be completed with a reasonable number of JOINs.

```text
  members(1) ───< orders(N) ───< order_items(N) >─── books(1)
                                     │
                                     └──> 複合主鍵 (order_id, book_id)
```

If a query requires concatenating five or six tables, or a large number of fields must be copied for it, it is often a design signal: go back and check whether it is time to merge, split, or add redundant fields.

:::example[📝 Example 1：List entities and relationships from requirements]
**Question:** Requirement: "Members can collect multiple books, and one book can be collected by multiple members; members can write book reviews, and one book can have multiple reviews." Draw entities and relationships.

**Steps:**

1. Entities: `members`, `books`, `reviews`.
2. `members` and ZZI47​​ZZ are many-to-many → `favorites` mediation tables.
3. `reviews` is one-to-many: `reviews(member_id, book_id, ...)` or `book_id` + `member_id` to limit one person to one comment.

**Answer:** Three main tables + one collection intermediary table; book reviews can be set to one-to-many or one-to-one according to the business rules.
:::

:::example[📝 Example 2：Validate designs with common queries]
**Question:** After the design is completed, the most common ones are to check "all the book titles collected by a certain member" and "the average rating of a certain book". What keys are required for these two queries?

**Steps:**

1. The former: `favorites.member_id` has an index, join `books.id` to get `title`.
2. The latter: `reviews.book_id` has an index, do `AVG` for `score`.
3. Both can be completed within 1 to 2 JOINs, indicating that the design meets the needs.

**Answer:** A usable index/primary key should be ensured on `favorites(member_id, book_id)` and `reviews(book_id)`.
:::

:::try[🧪 Try It]
Design for a "food blog": articles, categories, tags, comments. Write the relationship between the entity list, cardinality and the required intermediary table.
:::

:::key[🔑 Key Terms]
**ER Diagram (Entity-Relationship Diagram)**: A diagram that visualizes the data model with entities, attributes and relationships.** Entity **: A thing that can be independently identified in reality, corresponding to a data table.** Design Verification **: Use actual queries to infer whether the data table segmentation is reasonable.
:::

:::quiz[🧠 Quick Quiz 8-3]
**1. What is usually the first step in designing a data model?**
- [ ] Build index first
- [x] List the nouns and entities in the requirements first
- [ ] Write the trigger first
- [ ] Choose a cloud provider first

> Explanation: First identify entities and attributes from requirements, and then talk about relationships and implementation details.

**2. What do the lines in the ER diagram mainly represent?**
- [ ] font size
- [x] relationships between entities
- [ ] Data backup frequency
- [ ] lines of code

> Explanation: The ER diagram uses boxes to represent entities, connections to represent relationships, and cardinality to indicate them.

**3. If commonly used queries almost always connect seven or eight tables, what might it mean?**
- [ ] The design is perfect
- [x] Model splits or associations may need to be revisited
- [ ] Just be sure to add more indexes
- [ ] Time to switch to NoSQL

> Explanation: Excessive disaggregation or missing key relationships can make common queries unwieldy and is a sign to re-examine the model.
:::

:::challenge[🔥 Challenge]
Completely design an "online course platform" data model: lecturers, courses, chapters, students, course selection records, and homework submissions. List the primary key, foreign key, and cardinality of each table, draw a text version of the ER diagram, and finally use five queries to verify the design.
:::

:::exam[🏆 Chapter Exam：Chapter 8]
**1. In a one-to-many relationship, does the "one" side usually correspond?**
- [x] One or more sub-data from another table
- [ ] Can only be the primary key
- [ ] An intermediary form is required
- [ ] cannot have foreign keys

> Explanation: One piece of parent data can correspond to multiple pieces of child data, and the foreign key on the child side points to the primary key on the parent side.

**2. How many one-to-many relationships will be obtained after dismantling the many-to-many relationship?**
- [ ] 0
- [ ] 1
- [x] 2
- [ ] 3

> Explanation: The intermediary table forms two one-to-many with the two ends respectively.

**3. What is the main use of composite primary keys?**
- [ ] Make sorting faster
- [x] Use multiple columns to uniquely identify a column
- [ ] Automatic encryption
- [ ] Replace all foreign keys

> Explanation: A composite primary key uses a combination of two or more fields to ensure uniqueness.

**4. In addition to foreign keys at both ends, what else is often placed in the intermediary table?**
- [ ] Operating system version
- [x] The attributes of the relationship itself (quantity, grades, time)
- [ ] Picture file
- [ ]  Zip archive

> Explanation: For example, the quantity and unit price of the order details, and the grades of the selected courses are all relational attributes.

**5. Why is UNIQUE added to the foreign key in a one-to-one relationship?**
- [ ] accelerated sorting
- [x] Prevent one side from being mapped to multiple pens
- [ ] Allow NULL
- [ ] auto-increment

> Explanation: `UNIQUE` prevents foreign key values from being repeated and maintains one-to-one.

**6. 1:N in ER diagrams is usually read as ?**
- [ ] One to one
- [x] one to many
- [ ] many to many
- [ ] Infinity versus infinity

> Explanation: 1:N means one transaction corresponds to multiple transactions.

**7. Which is a good way to verify the design after it is complete?**
- [ ] Just use SELECT * to see all
- [x] Take a practical walkthrough of common queries and check the number of JOINs
- [ ] Add one hundred indexes immediately
- [ ] Remove all foreign keys

> Explanation: Validation with real queries can provide early detection of improper segmentation or missing key values.

**8. "One lecturer teaches multiple courses, and one course has only one lecturer." Where is the foreign key?**
- [ ] lecturers
- [x] courses
- [ ] both sides
- [ ] relay table

> Explanation: Multiport `courses.lecturer_id` points to `lecturers.id`.

**9. Does the principle of primary key selection not include?**
- [ ] only
- [ ] stable
- [ ] Not NULL
- [x] Must be a readable Chinese name

> Explanation: The primary key should be unique, stable, and non-empty. Readability is not a necessary condition, and the name may be repeated or changed.

**10. Why is it not recommended to use "mobile phone number" as the primary member key?**
- [ ] too short
- [x] Numbers will be changed and may be recycled and reused, which is not stable enough.
- [ ] Cannot set index
- [ ] Only numbers can be stored

> Explanation: The primary key should remain unchanged for life; the mobile phone number may change or even be recycled by the telecom provider to others, which is inappropriate.
:::
