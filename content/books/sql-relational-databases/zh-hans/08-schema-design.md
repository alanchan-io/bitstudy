---
title: 数据表设计与规范化
order: 8
level: 2
minutes: 22
summary: '学会从需求画出 ER 图并转成数据表：一对一、一对多、多对多与中间表，理解规范化第一到第三范式及何时该反规范化，以及命名、类型、金额与日期的设计惯例。'
---

:::note[📌 本章重点]
前面的章节都在「使用」已经建好的数据表。本章换到设计者的位置：怎么从需求想出数据表、怎么分表才不会重复、什么是「规范化」，以及实际动手时的命名与类型惯例。
:::

## 8-1 从需求到数据表：ER 图与实体

数据库设计的第一步，不是打开电脑，而是**读懂需求**。假设老板说：「我要一个在线书店，可以记录有哪些书、有哪些分类、有哪些会员，还有谁在什么时候买了什么书。」

### 找出名词、动词与关系

| 句子 | 名词（实体） | 动词（关系） |
| --- | --- | --- |
| 有哪些书 | 书（book） | — |
| 有哪些分类 | 分类（category） | — |
| 有哪些会员 | 会员（customer） | — |
| 谁在什么时候买了什么书 | 订单（order）、订单明细（order_item） | 会员「下」订单；订单「包含」书籍 |

**实体（entity）**是我们要记录的「东西」，通常就是数据表的主角。**属性（attribute）**是东西的特征（书名、价格），也就是字段。**关系（relationship）**则用主键与外键表达。

### ER 图（实体关系图）

ER 图是用来讨论设计的图，用方框表示实体、连线表示关系：

```text
+------------+       +--------+       +-------------+       +------------+
| categories | 1   N | books  | 1   N | order_items | N   1 |  orders    |
| id (PK)    |------>| id (PK)|------>| id (PK)     |<------| id (PK)    |
| name       |       | title  |       | order_id(FK)|       | customer_id|
+------------+       | ...    |       | book_id(FK) |       | ordered_at |
                     +--------+       +-------------+       +------------+
                                                                   | N
                                                                   |
                                                                 1 |
                                                           +--------------+
                                                           |  customers   |
                                                           |  id (PK)     |
                                                           |  name        |
                                                           +--------------+
```

读法是：「一个分类有**多本**书；一张订单有**多笔**明细；一笔明细属于**一本**书；一位客人有**多张**订单。」

### 设计的四个步骤

1. **找实体**：每个「需要记录的东西」给一张表。
2. **列属性**：这张表要记哪些字段？数据类型是什么？
3. **定主键**：每张表要有唯一识别（通常叫 `id`）。
4. **拉关系**：一对多就把外键放在「多」的那一边；多对多就开一张中间表（下一节）。

:::tip[💡 小技巧]
设计时可以先把数据表写在纸上，用箭头画出「谁指向谁」。如果发现两张表「你指我、我指你」，通常代表其中一个方向使用中间表会更好（例如「订单与书」是透过 `order_items` 连接的）。
:::

:::warning[⚠️ 常见错误]
**把所有东西塞进一张表**是最常见的设计错误。例如把订单与书本明细都放在 `orders`：「订单 1 买了《A》《B》」写成一格字符串。这样既难查询、也无法计算，之后要加第三本书时就要改动所有查询语法。正确做法是拆成 `orders` 与 `order_items`。
:::

:::example[📝 例题 1：图书馆借还书系统的实体]
**题目**：请列出「图书馆借还书系统」可能需要的实体与属性（至少三张表）。

**步骤**：

1. 找名词：书（book）、会员（member）、借阅记录（loan）。
2. 属性：书有书名、作者；会员有姓名、电话；借阅记录有借书日、还书日。
3. 关系：一位会员可借多本书；一本书可被借多次，每次是一笔借阅记录。

**解答**：`books`、`members`、`loans` 三张表；`loans` 用 `book_id` 与 `member_id` 两个外键指向书与会员。
:::

:::example[📝 例题 2：把一段话翻成数据表]
**题目**：「每位员工属于一个部门，每个部门有一位主管。」需要哪几张表？外键放在哪里？

**步骤**：

1. 实体：员工（employee）、部门（department）。
2. 「员工属于一个部门」→ 一对多 → `employees` 放 `department_id` 外键。
3. 「部门有主管」→ 主管本身也是员工 → `departments` 可放 `manager_id`（指向 `employees.id`）。

**解答**：两张表 `employees` 与 `departments`；`employees.department_id` 指向 `departments.id`，`departments.manager_id` 指向 `employees.id`。
:::

:::try[🧪 试试看]
逛一下常去的餐厅或咖啡店：请替它设计「点餐系统」的 ER 图，至少写出 3 个实体、每个实体 3 个属性和彼此关系。
:::

:::key[🔑 名词卡]
**实体（entity）**：需要记录的「东西」，通常对应一张表。**属性（attribute）**：实体的特征，即字段。**关系（relationship）**：实体之间的关联。**ER 图**：用图表示实体与关系的设计文件。
:::

:::quiz[🧠 小测 8-1]
**1. 在 ER 图中，「实体」通常对应到数据库的什么？**
- [x] 一张数据表
- [ ] 一个字段
- [ ] 一行数据

> 解析：实体是「要记录的东西」，对应一张数据表；属性才是字段。

**2. 「一位客人有多笔订单」是哪一种关系？**
- [x] 一对多
- [ ] 一对一
- [ ] 多对多

> 解析：一位客人对应多笔订单，每笔订单只属于一位客人，是一对多。

**3. 「学生选课」中，一位学生可以选多门课、一门课有多位学生，这是哪一种关系？**
- [x] 多对多
- [ ] 一对一
- [ ] 一对多

> 解析：两边都是「多」，需要中间表（选课表）来表达。
:::

## 8-2 规范化：消除重复与异常

假设不分表，所有数据都放在一张大表 `orders_flat`：

| order_id | customer_name | customer_phone | book_title | book_price | author_name | quantity |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 王小明 | 0912-000-001 | 程式設計的第一步 | 420 | 陳育德 | 1 |
| 1 | 王小明 | 0912-000-001 | 深夜書店 | 360 | 吳佩珊 | 2 |
| 2 | 林雅婷 | 0923-000-002 | 小資理財術 | 380 | 王俊傑 | 1 |

这张表会发生三种问题：

- **更新异常**：王小明搬家要改电话，得改两行；漏改一行就不一致。
- **新增异常**：想先登记一本新书，但还没有订单，就没有地方放（没有 `order_id`）。
- **删除异常**：删掉最后一笔订单，连「这本书有陳育德写」的数据也一起消失。

**规范化（normalization）** 就是一步步把数据表拆开，消除这些问题。最常见的是前三级：

### 第一范式（1NF）

**每个字段都只能放一个「不可再分割」的值**，不能把多个值塞在同一个格子里。

- ❌ `tags` = `'程式, 入門'`（两个标签挤在一起）
- ✅ 拆成独立的中间表 `book_tags`（下一节示范）

### 第二范式（2NF）

**已符合 1NF，且每个非主键字段都必须「完全」依赖整个主键**，不能只依赖主键的一部分。

例如 `order_items` 的主键是 `(order_id, book_id)`，若把 `book_title` 放进来，它只依赖 `book_id`（主键的一半）→ 违反 2NF。做法是把书名留在 `books` 表。

### 第三范式（3NF）

**已符合 2NF，且非主键字段之间不能有依赖关系**（不能有「甲决定乙」）。

例如员工表有 `employee_id`、`department_id` 与 `department_name`：`department_name` 依赖的是 `department_id`，而不是 `employee_id` → 应该独立成 `departments` 表。

```text
違反 3NF：
employees(employee_id, name, department_id, department_name)

符合 3NF：
employees(employee_id, name, department_id)
departments(department_id, name)
```

### 规范化的口诀

> 「**每一列都只放一个值**（1NF）、**每一列都属于整个主键**（2NF）、**每一列都只说自己的事**（3NF）。」

### 何时「反规范化」

规范化不是绝对的真理。**反规范化（denormalization）** 是刻意保留一些重复，换取查询速度或历史准确性。例子：我们的 `order_items` 存了 `unit_price`（订购当下的价格）。它和 `books.price`（现在价格）是两件事：书价调涨后，旧订单仍要显示当时的价格。这是**刻意保留**的字段，不是设计错误。

| 情况 | 建议 |
| --- | --- |
| 小型数据库、数据变动频繁 | 先规范化 |
| 报表查询很多、每次 JOIN 很慢 | 考虑反规范化（或加索引、建好 VIEW） |
| 需要保存「当时」的价格或状态 | 保留快照字段（如 `unit_price`） |

:::tip[💡 小技巧]
判断是不是 3NF，可以对每个非主键字段问：「这个字段是在描述谁？」如果答案是「另一个字段」，就该拆表。例如 `department_name` 描述的是「部门」，不是「员工」。
:::

:::warning[⚠️ 常见错误]
把「因为性能不好所以把两张表合并」当成第一选择。性能通常是靠**索引**解决（第 9 章），而不是靠牺牲数据正确性。先规范化、测量性能、再考虑反规范化，是比较稳健的顺序。
:::

:::example[📝 例题 1：找出重复的数据]
**题目**：一张 `students` 表同时存了 `student_id`、`name`、`class_id`、`class_name`、`teacher_name`。这张表有什么问题？

**步骤**：

1. `class_name` 与 `teacher_name` 只依赖 `class_id`，不依赖 `student_id` → 违反 3NF。
2. 若某班的导师换人，所有该班学生的数据都要改，容易漏改。
3. 应该拆出 `classes` 表（`class_id`、`class_name`、`teacher_name`），`students` 只留 `class_id`。

**解答**：违反第三范式（有传递依赖）；应拆成 `students` 与 `classes` 两张表。
:::

:::example[📝 例题 2：哪些字段是「故意」不拆的？]
**题目**：`order_items` 同时存了 `book_id` 与 `unit_price`，这算不算重复数据？

**步骤**：

1. `unit_price` 是「下单当下的价格」，和 `books.price`（现在的定价）可能不同。
2. 如果只靠 `books.price`，涨价后旧订单金额会跟着变动，账目就错了。
3. 所以 `unit_price` 是必要的历史快照，属于慎重的反规范化。

**解答**：不算设计错误，而是为了保存历史价格的必要字段。
:::

:::try[🧪 试试看]
找出一个你手上的电子表格，里面有没有一列重复的数据（例如每行都写着同一个部门名称）？试着用 3NF 的概念判断它应该拆到哪张表。
:::

:::key[🔑 名词卡]
**规范化**：用拆表消除重复与异常。**1NF**：每格只放一个值。**2NF**：非主键字段完全依赖整个主键。**3NF**：非主键字段不依赖其他非主键字段。**反规范化**：刻意保留重复以换取速度或历史记录。
:::

:::quiz[🧠 小测 8-2]
**1. 把「多个标签」写成一个字段 `'程式, 入門'`，违反哪一个规范化？**
- [x] 第一范式（1NF）
- [ ] 第三范式（3NF）
- [ ] 违反 ACID

> 解析：同一格放多个值违反 1NF，应该拆成独立的中间表。

**2. `employees(employee_id, name, department_id, department_name)` 中，`department_name` 造成什么问题？**
- [x] 违反 3NF：`department_name` 依赖的是 `department_id`
- [ ] 违反 1NF：字段里有多个值
- [ ] 没有问题

> 解析：非主键字段依赖另一个非主键字段（传递依赖），属于 3NF 问题。

**3. `order_items` 保留 `unit_price` 的主要原因是什么？**
- [x] 保存订购当下的价格，避免未来价格变动影响历史账目
- [ ] 为了让查询更快
- [ ] 因为数据库不能 JOIN

> 解析：这是刻意的反规范化，用于保存历史快照。
:::

## 8-3 一对多与多对多：中间表与复合主键

### 一对多：外键放在「多」的那一边

在前面几章已经看过：`orders.customer_id` 指向 `customers.id`。**外键永远放在「多」的那一边**。这样一位客人的数据只存一份。

### 多对多：需要一张「中间表」

如果一本书可以有多个标签、一个标签也可以贴在多本书上，两边都是「多」。这时要把外键拆到一张新的中间表：

```sql
CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE book_tags (
  book_id INTEGER NOT NULL REFERENCES books(id),
  tag_id INTEGER NOT NULL REFERENCES tags(id),
  PRIMARY KEY (book_id, tag_id)
);
```

`book_tags` 的中间表只放两个外键，没有自己的 `id`；而是把 `(book_id, tag_id)` 两个字段一起当主键，这叫做**复合主键（composite primary key）**，也同时确保「同一本书不会被重复贴同一个标签」。

新增一些标签试试看：

```sql
INSERT INTO tags (name) VALUES ('程式'), ('入門'), ('資料');

INSERT INTO book_tags (book_id, tag_id) VALUES
  (1, 1), (1, 2), (2, 1), (2, 3), (11, 1), (11, 2), (11, 3);
```

查询一本书有哪些标签，需要连接三张表：

```sql
SELECT b.title, t.name AS tag
FROM books b
JOIN book_tags bt ON bt.book_id = b.id
JOIN tags t ON t.id = bt.tag_id
WHERE b.id = 11
ORDER BY t.name;
```

```text
title                | tag
Python 資料分析入門 | 入門
Python 資料分析入門 | 程式
Python 資料分析入門 | 資料
```

反过来，查询每个标签贴在几本书上：

```sql
SELECT t.name, COUNT(*) AS books
FROM tags t
JOIN book_tags bt ON bt.tag_id = t.id
GROUP BY t.id
ORDER BY books DESC, t.name;
```

```text
name | books
程式 | 3
入門 | 2
資料 | 2
```

### 一对一：少见但有用的情况

例如会员的「个人资料」有很敏感的字段（身份证号），可以另外放一张表，用相同的 `id` 对应。一对一通常是把「很少查询、较敏感、或很大」的数据分开存放。

### 直接把中间表当成主表

我们的 `order_items` 其实也是一张中间表：它连接了 `orders` 与 `books`，但是「一笔明细」还需要记录 `quantity`、`unit_price`，所以它有自己独立的 `id` 主键。**中间表若有自己的属性，就应该有自己的主键**；若只是单纯的配对关系，通常用复合主键。

:::tip[💡 小技巧]
中间表命名惯例是用「表A_表B」（`book_tags`、`student_courses`）。如果字段顺序常用到「从另一边查」，可以在中间表再加一个索引（例如 `CREATE INDEX idx_book_tags_tag ON book_tags(tag_id);`），第 9 章会聊索引。
:::

:::warning[⚠️ 常见错误]
把多对多硬塞进字段：`books.tags = '程式,入門,資料'`。这样查询「所有被标了『資料』标签的书」时，只能用 `LIKE '%資料%'`，性能差又会误判（例如「資料庫」也被算进去）。多对多一律用中间表。
:::

:::example[📝 例题 1：设计学生选课的中间表]
**题目**：有 `students(id, name)` 与 `courses(id, title)`。请写出「学生选课」中间表的建表 SQL。

**步骤**：

1. 中间表名称：`enrollments`。
2. 字段：`student_id` 指向 `students(id)`、`course_id` 指向 `courses(id)`。
3. 复合主键 `(student_id, course_id)` 防止重复选同一门课。

**解答**：

```sql
CREATE TABLE enrollments (
  student_id INTEGER NOT NULL REFERENCES students(id),
  course_id INTEGER NOT NULL REFERENCES courses(id),
  PRIMARY KEY (student_id, course_id)
);
```
:::

:::example[📝 例题 2：查询某位学生的所有课程]
**题目**：用 `enrollments` 连接 `courses`，列出学号 `student_id = 1` 的所有课程名称。

**步骤**：

1. `enrollments e JOIN courses c ON c.id = e.course_id`。
2. 筛选 `WHERE e.student_id = 1`。
3. 显示 `c.title`。

**解答**：

```text
SELECT c.title
FROM enrollments e
JOIN courses c ON c.id = e.course_id
WHERE e.student_id = 1;
```

（这段查询对应的是例题 1 设计的 `students`／`courses`／`enrollments` 三张表，不是书香书店数据库；想实际执行，请先自行建立这三张表。）
:::

:::try[🧪 试试看]
在本章的 `book_tags` 表里，加一笔重复的 `(book_id, tag_id)` 数据，观察会得到什么错误消息（提示：`PRIMARY KEY` 或 `UNIQUE` 约束）。之后记得把测试用的 `book_tags`、`tags` 表删掉，免得影响后面章节。
:::

:::key[🔑 名词卡]
**中间表（junction table）**：多对多关系的桥梁，只放两个外键（可加属性）。**复合主键**：两个以上字段共同组成的主键。**一对一**：两张表用相同主键一一对应。**`order_items`**：带有属性的中间表。
:::

:::quiz[🧠 小测 8-3]
**1. 学生与课程是多对多关系，应该怎么设计？**
- [x] 加一张中间表（例如 `enrollments`），放 `student_id` 与 `course_id`
- [ ] 在 `students` 加一个 `courses` 字段存课程清单
- [ ] 在 `courses` 加一个 `students` 字段

> 解析：多对多需要中间表；把清单塞进字段违反 1NF。

**2. `book_tags` 表使用 `(book_id, tag_id)` 作为主键，这叫做？**
- [x] 复合主键
- [ ] 外键
- [ ] 代理主键

> 解析：两个以上字段一起组成的主键称复合主键。

**3. 关于「一对多」关系，外键应该放在？**
- [x] 「多」的那一边
- [ ] 「一」的那一边
- [ ] 另外开一张中间表

> 解析：例如一位客人有多张订单，`customer_id` 放在 `orders` 表。
:::

## 8-4 设计实务：命名、类型与时间

好的数据表设计不只是规范化，还包括很多「让自己和别人看得懂、改得动」的细节。

### 命名惯例

| 项目 | 惯例 | 例子 |
| --- | --- | --- |
| 数据表 | 小写、复数、snake_case | `books`、`order_items` |
| 字段 | 小写、snake_case | `published_year` |
| 主键 | `id`（或 `表名_id`） | `id` |
| 外键 | 单数表名 `_id` | `customer_id`、`book_id` |
| 布尔 | `is_` 或 `has_` 开头 | `is_active` |
| 时间 | `_at`（时间点）或 `_date`（日期） | `ordered_at`、`birth_date` |
| 索引 | `idx_表_字段` | `idx_orders_customer` |

### 数据类型选择

| 数据 | 建议类型 | 理由 |
| --- | --- | --- |
| 金额 | 整数（以最小单位计）或 `NUMERIC(10,2)` | 避免 `REAL` 的浮点误差（例如 `0.1 + 0.2` ≠ `0.3`） |
| 日期 | 文字 `YYYY-MM-DD`（SQLite）或 `DATE`／`TIMESTAMP` | 统一格式可排序与比较 |
| 时间点 | 建议存储 UTC（例如 `2024-01-03T08:30:00Z`） | 多时区时才不会乱 |
| 布尔值 | `INTEGER` 0／1（SQLite 没有 BOOLEAN 类型） | 存储与比较都方便 |
| 枚举（状态） | 文字＋`CHECK`，或另一张参考表 | 避免拼错，也保留可读性 |
| 长文字 | `TEXT` | 不限长度 |

### 主键的选择：整数 vs UUID

- **自动编号整数（`INTEGER PRIMARY KEY`）**：简单、短、快，是本书的选择。
- **UUID**：全球唯一、不会泄漏数据量、适合分布式系统（多台数据库合并数据）。缺点是比较长、索引较大。SQLite 可用 `TEXT` 存放 UUID。

### 状态字段的处理

`orders.status` 用了 `TEXT`。正常的值有 `pending`、`completed`、`cancelled` 等，最好加 `CHECK` 限制：

```text
status TEXT NOT NULL DEFAULT 'pending'
  CHECK (status IN ('pending', 'completed', 'cancelled'))
```

这样写错字（`completd`）时数据库会直接拒绝。

### 设计检查清单

1. 每张表都有明确的主键？
2. 每个外键都指向正确的表？
3. 有没有字段存了一串逗号分隔的值（违反 1NF）？
4. 有没有重复的数据可以拆出去（2NF、3NF）？
5. 金额、日期、状态有没有一致的格式与约束？
6. 数据表与字段的名字，别人看得懂吗？

:::tip[💡 小技巧]
刚开始设计时，可以用 `CREATE TABLE` 把想法写下来，再塞几笔真实的数据试试看。纸上设计很漂亮、实际填数据才发现「买一本书有两个作者要怎么放？」这种问题，早点发现比上线后才修改好得多。
:::

:::warning[⚠️ 常见错误]
用 `REAL` 存金额：`0.1 + 0.2` 在浮点运算中会是 `0.30000000000000004`，长期累积会造成金额对不上。金额请用整数（新台币的最小单位「元」或更细的「分」）或精确的 `NUMERIC`。另外，不要用「中文字」当字段名（例如 `價格`），工具与其他编程语言处理起来很麻烦。
:::

:::example[📝 例题 1：替字段选类型]
**题目**：以下字段该选什么类型？① 商品价格（新台币整数）② 下单时间 ③ 是否已付款 ④ 订单状态（pending／paid／cancelled）。

**步骤**：

1. 整数金额 → `INTEGER`（若需要分毫，用 `NUMERIC`）。
2. 时间点 → 文字 ISO 8601（SQLite）或 `TIMESTAMP`。
3. 是否已付款 → `INTEGER`，0 或 1，字段名 `is_paid`。
4. 状态 → `TEXT` 加上 `CHECK (status IN (...))`。

**解答**：① `INTEGER` ② `TEXT`（ISO 8601）或 `TIMESTAMP` ③ `INTEGER` 0／1 ④ `TEXT` 加 `CHECK`。
:::

:::example[📝 例题 2：修正命名]
**题目**：有人设计了字段 `BookName`、`customerID`、`publish_year`。请依照本章惯例改成一致的名称。

**步骤**：

1. 一律小写 snake_case：`BookName` → `book_name`。
2. `customerID` → `customer_id`。
3. `publish_year` → `published_year`（时态一致，语义更清楚）。

**解答**：`book_name`、`customer_id`、`published_year`。
:::

:::try[🧪 试试看]
请替「个人记账 App」设计 3 张表（账户、分类、交易记录），写出每张表的字段、类型、主键与外键，并检查是否符合前三范式。
:::

:::key[🔑 名词卡]
**命名惯例**：小写 snake_case、表名用复数、外键用单数表名 `_id`。**金额类型**：整数或 `NUMERIC`，不要用 `REAL`。**ISO 8601**：`YYYY-MM-DDTHH:MM:SSZ` 的时间格式。**UTC**：世界标准时间，存储时间点的推荐方式。
:::

:::quiz[🧠 小测 8-4]
**1. 为什么金额字段不建议使用 `REAL`？**
- [x] 浮点数会产生误差
- [ ] `REAL` 不能存大数字
- [ ] `REAL` 只能存整数

> 解析：浮点数无法精确表示很多小数（例如 0.1），金额应使用整数或 `NUMERIC`。

**2. 布尔字段（是／否）的命名常见惯例是？**
- [x] `is_active`、`has_paid` 之类的 `is_`／`has_` 开头
- [ ] `active_bool`
- [ ] 用中文命名

> 解析：布尔字段通常以 `is_` 或 `has_` 开头，一看就懂是布尔值。

**3. 想把 `orders.status` 限制只能填 `pending`、`completed`、`cancelled`，应使用？**
- [x] `CHECK (status IN ('pending', 'completed', 'cancelled'))`
- [ ] 只能用程序检查
- [ ] `NOT NULL`

> 解析：`CHECK` 约束可以限制字段的合法值。

**4. 时间点字段建议存成什么时区？**
- [x] UTC
- [ ] 每个用户自己的时区
- [ ] 不用管

> 解析：存储 UTC，显示时再依用户时区转换，最不容易出错。
:::

:::challenge[🔥 挑战题]
学校想做一个「社团活动」系统：学生可以加入多个社团，每个社团有多次活动，每次活动需要一位指导老师。请画出（用文字表示）数据表与关系，指出哪些是一对多、哪些是多对多，并写出三张关键数据表的 `CREATE TABLE` 指令（含主键、外键与约束）。
:::

:::exam[🏆 大测：第 8 章]
**1. 在 ER 图中，实体通常对应到？**
- [x] 数据表
- [ ] 字段
- [ ] 索引

> 解析：实体就是数据表；属性对应字段。

**2. 「一位客人有多笔订单」是什么关系？**
- [x] 一对多
- [ ] 一对一
- [ ] 多对多

> 解析：一边一个、一边多个，是一对多。

**3. 多对多关系应该怎么放在数据库里？**
- [x] 建一张中间表，放两个外键
- [ ] 在任一张表加一个字段存清单
- [ ] 不处理，直接用 `LIKE` 查询

> 解析：中间表把多对多转成两个一对多，避免重复与字符串查询。

**4. 同一个格子放了两个以上的值，违反哪一范式？**
- [x] 1NF
- [ ] 2NF
- [ ] 3NF

> 解析：1NF 要求每个字段只放一个不可分割的值。

**5. `employees(employee_id, name, department_id, department_name)` 有哪一个问题？**
- [x] `department_name` 依赖 `department_id`，违反 3NF
- [ ] 没有主键
- [ ] 违反 1NF

> 解析：非主键字段依赖另一个非主键字段，是 3NF 要处理的传递依赖。

**6. 中间表什么时候需要自己的 `id` 主键？**
- [x] 当它有自己要记录的属性时（例如 `quantity`、`unit_price`）
- [ ] 永远不需要
- [ ] 只有一对一才需要

> 解析：像 `order_items` 有数量与单价等属性，就需要自己的主键。

**7. 下列哪一种金额类型最不建议？**
- [x] `REAL`
- [ ] `INTEGER`（以元为单位）
- [ ] `NUMERIC`

> 解析：`REAL` 是浮点数，计算金额会出现误差。

**8. 下列哪一个字段命名最符合本书的惯例？**
- [ ] `CustomerID`
- [x] `customer_id`
- [ ] `cust_id`

> 解析：本书惯例是小写 snake_case，外键用单数表名加上 `_id`。

**9. 下列何者属于「刻意的反规范化」？**
- [x] `order_items` 存下订购当时的 `unit_price`
- [ ] 忘记设置外键
- [ ] 把客户姓名存进 `orders`

> 解析：保存当时价格是为了历史正确性，属于刻意设计；把姓名存进订单通常是设计失误。

**10. 关于数据表设计的检查清单，下列哪一项应该优先处理？**
- [x] 每张表都有明确的主键
- [ ] 字段名称要用大写
- [ ] 所有字段都要允许 NULL

> 解析：主键是关系型数据表的基础，其他设计都要先建立在这之上。
:::
