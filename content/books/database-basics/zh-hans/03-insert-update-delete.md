---
title: '写入与维护资料：INSERT、UPDATE、DELETE'
order: 3
level: 1
minutes: 20
summary: '熟练 INSERT、UPDATE、DELETE 三种写入指令，体会 WHERE 的重要性，并学会安全删除。'
---

:::note[📌 本章重点]
建立好数据表之后，就要把资料放进去并维护它。本章的三个指令都会改变资料，因此「先确认 WHERE 条件」是最关键的习惯。
:::

## 3-1 INSERT：一次写入一笔与多笔

`INSERT INTO 表名 (欄位清單) VALUES (值清單);` 是最基本的写入语法。栏位清单与值清单的**顺序必须一一对应**；字符串用单引号，数字不用引号。

```sql
INSERT INTO members (name, email, joined_at)
VALUES ('阿明', 'ming@example.com', '2026-01-05');

-- 一次插入多筆，效率遠高於執行三次 INSERT
INSERT INTO members (name, email, joined_at) VALUES
  ('小美', 'mei@example.com', '2026-01-06'),
  ('大雄', 'nobita@example.com', '2026-01-07');
```

省略 `id` 时，SQLite 会自动分配递增值。若某些栏位有 `DEFAULT`，也可省略不写。想确认写入结果，接着执行 `SELECT * FROM members;` 即可。

:::example[📝 例题 1：插入一笔会员]
**题目：**对 `books(id, title, price, stock)` 插入一本书：《SQL 入门》，定价 280，库存 12，不指定 `id`。

**步骤：**

1. 栏位清单不含 `id`，让 SQLite 自动递增。
2. 字符串 `'SQL 入門'` 加单引号，数字 `280`、`12` 不加。
3. 执行 `INSERT INTO books (title, price, stock) VALUES ('SQL 入門', 280, 12);`

**解答：**新增一列，`id` 由 SQLite 自动分配。
:::

:::example[📝 例题 2：一次插入多笔与常见错误]
**题目：**想一次插入两本书，却把 `VALUES` 写成 `VALUES ('A', 100), ('B', 200, 3)`，会发生什么？

**步骤：**

1. 第一组有 2 个值，第二组有 3 个值，与栏位清单不一致。
2. SQLite 会回报 `2 values for 3 columns` 之类的栏位数错误。
3. 每一组括号的值个数都必须与栏位清单完全相同。

**解答：**整句 INSERT 失败，没有任何一列被写入；须补齐每组的值。
:::

:::try[🧪 试试看]
插入三笔你自己的书单资料到 `books`，再执行 `SELECT * FROM books;` 确认笔数与内容。
:::

:::key[🔑 名词卡]
**INSERT **：新增数据行的 SQL 指令。** VALUES **：提供插入值的子句。**批次插入**：在一个 `INSERT` 语句附上多组 `VALUES`，可减少往返成本。
:::

:::quiz[🧠 小测 3-1]
**1. 在 SQL 中，字符串值should该如何书写？**
- [ ] 用双引号
- [x] 用单引号
- [ ] 不用引号
- [ ] 用方括号

> 解析：SQL 标准以单引号包住字符串，例如 `'阿明'`；双引号多用于识别码。

**2. `INSERT INTO books (title, price) VALUES ('A', 100)` 未指定 `id`，若 `id` 是 `INTEGER PRIMARY KEY` 会如何？**
- [ ] 报错
- [x] 自动分配唯一整数
- [ ] 存成 NULL
- [ ] 存成 0

> 解析：SQLite 会自动为 INTEGER PRIMARY KEY 分配下一个可用整数。

**3. 一次插入多笔资料的正确写法是？**
- [x] `VALUES (...), (...), (...)`
- [ ] `VALUES (...) AND (...)`
- [ ] `INSERT` 重复三次逗号分隔
- [ ] `ADD ROW`

> 解析：在 `VALUES` 后以逗号分隔多组括号，是最常见的批次插入语法。
:::

## 3-2 UPDATE：精准修改与 WHERE 的重要性

`UPDATE 表名 SET 欄位 = 新值 WHERE 條件;` 用来修改既有的数据行。**如果忘了写 `WHERE`，整张表的每一列都会被改掉**，这是最常酿成事故 SQL 之一。

```sql
-- 只改 id = 1 的這一位會員
UPDATE members SET email = 'new@example.com' WHERE id = 1;

-- 同時改兩個欄位
UPDATE books SET price = 260, stock = stock - 1 WHERE id = 3;
```

右侧可以引用原有栏位值，例如 `stock = stock - 1` 会以该列目前库存为基础扣 1。养成习惯：**先写 `SELECT * FROM 表名 WHERE 條件;` 确认会命中哪些列，再改写成 `UPDATE`。**

:::example[📝 例题 1：安全修改单笔资料]
**题目：**会员 `id = 2` 搬家到台南，要更新 `city` 栏位，请写出先查后改的两道语句。

**步骤：**

1. 先执行 `SELECT id, name, city FROM members WHERE id = 2;` 确认只有一列。
2. 再执行 `UPDATE members SET city = '臺南' WHERE id = 2;`。
3. 最后再次 `SELECT` 验证结果。

**解答：**先选后改再验证，可避免误改多列。
:::

:::example[📝 例题 2：不忘记 WHERE 的后果]
**题目：**有人执行 `UPDATE books SET price = 0;`（没有 WHERE），会造成什么结果？

**步骤：**

1. `WHERE` 省略代表条件为真，适用于所有数据行。
2. 整张 `books` 表的定价全部变成 0。
3. 若已 COMMIT，需靠备份或事务回滚补救。

**解答：**全部书籍价格被清零；因此执行 UPDATE 前务必先确认 WHERE 条件。
:::

:::try[🧪 试试看]
把 `books` 中 `stock < 5` 的书全部把 `stock` 加 10，并先用 `SELECT` 确认命中列数。
:::

:::key[🔑 名词卡]
**UPDATE **：修改既有数据行的指令。** SET **：指定要更新的栏位与新值。** WHERE **：筛选要被影响的列；省略时会影响整张表。
:::

:::quiz[🧠 小测 3-2]
**1. 执行 `UPDATE members SET city = '臺北';` 会影响哪些列？**
- [ ] 只有第一列
- [x] 整张表的所有列
- [ ] 没有任何列
- [ ] 只有主键为 1 的列

> 解析：没有 ZZI47​​ZZ 时，条件视为全部成立，所有列都会被更新。

**2. `UPDATE books SET stock = stock - 1 WHERE id = 5;` 的意义是？**
- [ ] 把 stock 设为 -1
- [x] 把 id=5 那本书的库存减 1
- [ ] 把所有书库存减 1
- [ ] 删除 id=5

> 解析：右侧 `stock` 是该列原值，故只对 id=5 的库存扣 1。

**3. 更新资料前最安全的做法是？**
- [ ] 直接执行 UPDATE
- [x] 先用相同 WHERE 的 SELECT 确认命中范围
- [ ] 先删除整张表
- [ ] 关掉数据库

> 解析：先以 `SELECT` 预览受影响的列，可大幅降低误改风险。
:::

## 3-3 DELETE 与安全删除资料

`DELETE FROM 表名 WHERE 條件;` 删除符合条件的列；**省略 `WHERE` 会清空整张表**。

```sql
DELETE FROM members WHERE id = 3;
```

若只是不想让某笔资料出现在一般查询，却需要保留历史记录，实务常改用**软删除（soft delete）**：加一个 `is_active` 或 `deleted_at` 栏位，查询时再加上 `WHERE deleted_at IS NULL`。

| 方式 | 语句 | 特点 |
| --- | --- | --- |
| 硬删除 | `DELETE FROM ... WHERE ...` | 数据行真的消失，不可直接恢复 |
| 清空数据表 | `DELETE FROM table`／`TRUNCATE`（MySQL／PG） | 移除全部列；SQLite 可用 `DELETE FROM sqlite_sequence` 重设计数 |
| 软删除 | `UPDATE ... SET deleted_at = ...` | 保留审计与恢复能力，查询需加条件 |

:::example[📝 例题 1：删除单笔与验证外键]
**题目：**删除 `members` 中 `id = 3` 的会员，若他还有订单且外键设为 `RESTRICT`，会怎样？

**步骤：**

1. 执行 `DELETE FROM members WHERE id = 3;`。
2. 数据库检查 `orders` 是否有 `member_id = 3` 的子列。
3. 若有， Delete 被拒绝并回报外键限制错误。

**解答：**删除失败；必须先处理子资料（或被允许 CASCADE），才能删除父列。
:::

:::example[📝 例题 2：选择软删除]
**题目：**一个会员管理系统要求「账号停用后，过去两年仍能查询他的订单」，该如何设计？

**步骤：**

1. 在 `members` 加 `deleted_at TEXT` 栏位。
2. 停用时执行 `UPDATE members SET deleted_at = '2026-12-26' WHERE id = 7;`。
3. 一般.query 加上 `WHERE deleted_at IS NULL`，审计报表则可查全部。

**解答：**使用软删除，兼顾日常画面与历史审计。
:::

:::try[🧪 试试看]
建立一张 `notes` 表并插入三笔，练习只删除其中一笔，再观察主键编号是否会补回被删的号码。
:::

:::key[🔑 名词卡]
**DELETE **：移除数据行的指令。**软删除**：以旗标或时间栏位标记为已删除，而不真正移除数据行。** TRUNCATE **：部分数据库提供的一次清空整表指令，通常比逐列 DELETE 更快。
:::

:::quiz[🧠 小测 3-3]
**1. `DELETE FROM orders;`（无 WHERE）会造成什么？**
- [ ] 只删第一笔
- [x] 删掉所有订单
- [ ] 只删今天订单
- [ ] 报语法错

> 解析：省略 `WHERE` 的 `DELETE` 会移除整张表的所有数据行。

**2. 软删除相较于硬删除的主要优点是？**
- [ ] 查询一定更快
- [x] 可保留历史并恢复
- [ ] 不需要主键
- [ ] 不占任何空间

> 解析：软删除只更新标记，资料仍在，利于审计与误操作恢复。

**3. 外键设为 `ON DELETE RESTRICT` 时，删除仍有子列的父列会？**
- [ ] 自动删子列
- [x] 被数据库拒绝
- [ ] 设为 NULL
- [ ] 静默忽略

> 解析：`RESTRICT` 明确禁止在仍有参照子列时删除父列。
:::

:::challenge[🔥 挑战题]
写出三道 SQL：① 一次插入三位会员；② 把其中一位的 `city` 改为你居住的县市；③ 用软删除停用另一位会员（自行加上 `deleted_at` 栏位）。每道语句执行前先写出对应的 `SELECT` 检查语句。
:::

:::exam[🏆 大测：第 3 章]
**1. 插入资料的关键字是？**
- [x] INSERT
- [ ] PUT
- [ ] APPEND
- [ ] CREATE ROW

> 解析：使用 `INSERT INTO ... VALUES ...`。

**2. 修改资料的关键字是？**
- [ ] ALTER
- [x] UPDATE
- [ ] MODIFY
- [ ] CHANGE

> 解析：`UPDATE` 用来修改既有数据行；`ALTER` 是改数据表结构。

**3. 删除数据行的关键字是？**
- [ ] DROP
- [x] DELETE
- [ ] REMOVE
- [ ] ERASE

> 解析：`DELETE` 移除数据行；`DROP TABLE` 移除整张表。

**4. `DROP TABLE members` 与 `DELETE FROM members` 的差别是？**
- [ ] 完全相同
- [x] 前者连表结构一起移除，后者只清资料
- [ ] 前者只删一列
- [ ] 后者会备份

> 解析：`DROP TABLE` 移除数据表定义与资料，`DELETE` 只移除数据行。

**5. `INSERT INTO t (a, b) VALUES (1, 2), (3, 4)` 会插入几列？**
- [ ] 1 列
- [x] 2 列
- [ ] 4 列
- [ ] 语法错误

> 解析：逗号分隔的每组括号代表一列，共 2 列。

**6. `UPDATE p SET qty = qty + 5 WHERE id = 1` 执行两次后，原本 qty=10 会变成？**
- [ ] 15
- [x] 20
- [ ] 10
- [ ] 25

> 解析：每次都在原值上加 5，两次后为 10 + 5 + 5 = 20。

**7. 哪一项最能避免 UPDATE／DELETE 误伤整张表？**
- [ ] 把数据库设为唯读
- [x] 先以相同条件 SELECT 预览再执行
- [ ] 不加 WHERE
- [ ] 每次都重新建表

> 解析：预览命中范围是业界最简单有效的防呆措施。

**8. 软删除通常需要搭配什么？**
- [ ] 自动重启
- [x] `deleted_at` 或 `is_active` 栏位与查询条件
- [ ] 移除主键
- [ ] 压缩文件

> 解析：需要有标记栏位，并在一般查询过滤已删除的列。

**9. 在 SQLite 中，若 `id` 为 `INTEGER PRIMARY KEY`，删除最大 id 那一列后再插入（不给 id），新 id 可能是？**
- [ ] 一定重用被删的号码
- [x] 通常沿用最大值加一
- [ ] 一定变成 0
- [ ] 报错

> 解析：SQLite 依目前最大 rowid 递增，通常不会重用已删除的最大号码。

**10. 忘记在 `INSERT` 中提供 `NOT NULL` 栏位的值且没有 `DEFAULT`，结果是？**
- [ ] 自动填空字符串
- [x] 违反 NOT NULL 限制而失败
- [ ] 自动填入 0
- [ ] 略过该栏位

> 解析：`NOT NULL` 且无默认值的栏位必须明确提供值，否则写入被拒。
:::
