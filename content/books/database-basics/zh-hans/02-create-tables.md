---
title: '建立数据表：型别、主键与限制'
order: 2
level: 1
minutes: 20
summary: '用 CREATE TABLE 定义栏位型别、主键、NOT NULL、UNIQUE 与外键，让数据库替你守住资料品质。'
---

:::note[📌 本章重点]
数据表不是随便开的格子；良好的定义会让数据库主动挡掉错误资料。本章学会写出第一份 `CREATE TABLE`，并认识五种最常用的限制。
:::

## 2-1 CREATE TABLE 与数据类型

建立数据表的基本语法是 `CREATE TABLE 表名 (欄位 型別 限制, ...);`。选对型别既能省空间，也能避免不合理的输入。

| 型别 | 用途 | 范例 |
| --- | --- | --- |
| `INTEGER` | 整数、编号、数量 | `18`、`0` |
| `REAL` | 浮点数、金额以外的度量 | `98.5` |
| `TEXT` | 字符串、姓名、email、日期字符串 | `'阿明'` |
| `BLOB` | 二进位资料（图片、文件） | 位元组 |
| `NUMERIC` | 十进位数值（SQLite 常用于金额） | `199.00` |

```sql
CREATE TABLE books (
  id     INTEGER PRIMARY KEY,
  title  TEXT    NOT NULL,
  price  NUMERIC NOT NULL CHECK (price >= 0),
  stock  INTEGER NOT NULL DEFAULT 0
);
```

`DEFAULT 0` 表示插入资料时若没给 `stock`，自动填入 0；`CHECK (price >= 0)` 挡掉负价格。**金额不要用 `REAL` 精确比较**，实务上常以「分」为单位的整数或 `DECIMAL` 储存。

:::example[📝 例题 1：建立会员表]
**题目：**建立 `members` 表，包含 `id`（整数主键）、`name`（不可为空）、`email`（不可为空且唯一）、`joined_at`（文字日期）。

**步骤：**

1. `id INTEGER PRIMARY KEY` 定义主键。
2. `name TEXT NOT NULL` 禁止空值。
3. `email TEXT NOT NULL UNIQUE` 避免重复信箱；`joined_at TEXT` 存 `YYYY-MM-DD`。

**解答：**

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  joined_at TEXT NOT NULL
);
```
:::

:::example[📝 例题 2：挑选金额栏位型别]
**题目：**书店要存定价 `19.99` 并做精确加总，该选 `REAL` 还是 `INTEGER`？

**步骤：**

1. 浮点数以二进位近似表示，`0.1 + 0.2` 可能出现 `0.30000000000000004`。
2. 把金额换算成整数分：`1999` 代表 19.99 元，加总完全精确。
3. 显示时再除以 100 格式化即可。

**解答：**建议以整数「分」储存（`price_cents INTEGER`），或改用支援 `DECIMAL` 的数据库。
:::

:::try[🧪 试试看]
建立一张 `tasks` 表：`id`、`title`（必填）、`done`（默认 0）、`created_at`（必填），并插入一笔资料验证栏位限制是否生效。
:::

:::key[🔑 名词卡]
**CREATE TABLE **：用来定义新数据表的 SQL 指令。**数据类型（data type）**：栏位可存放的资料种类，如 `INTEGER`、`TEXT`、`NUMERIC`。** DEFAULT **：插入时未指定栏位值所采用的默认值。
:::

:::quiz[🧠 小测 2-1]
**1. 要存放『是否已完成』这类布尔值，在 SQLite 中常用哪个型别？**
- [x] INTEGER（0／1）
- [ ] BLOB
- [ ] ARRAY
- [ ] JSON

> 解析：SQLite 没有独立 BOOLEAN 型别，实务以 `INTEGER` 的 0／1 表示。

**2. 下列哪个限制可保证同一栏位不出现重复值？**
- [ ] NOT NULL
- [x] UNIQUE
- [ ] DEFAULT
- [ ] CHECK

> 解析：`UNIQUE` 要求栏位值在表内唯一；`NOT NULL` 只禁止空值。

**3. `price NUMERIC CHECK (price >= 0)` 的作用是？**
- [ ] 自动排序
- [x] 拒绝负数价格
- [ ] 自动补 0
- [ ] 建立索引

> 解析：ZZI47​​ZZ 在写入时检查条件，不满足就拒绝该笔资料。
:::

## 2-2 主键、唯一值与 NOT NULL

**主键（PRIMARY KEY）**是每一列的身分证：值必须唯一，也不能是 `NULL`。在 SQLite 中，`INTEGER PRIMARY KEY` 还会自动递增，插入时可省略该栏位。

**NOT NULL** 保证栏位一定有值；** UNIQUE** 保证不重复但允许 `NULL`（依数据库而异，SQLite 允许多个 NULL）。两者角色不同：

| 限制 | 唯一？ | 可为 NULL？ | 一张表可有几个？ |
| --- | --- | --- | --- |
| `PRIMARY KEY` | 是 | 否 | 1 个（可为多栏复合） |
| `UNIQUE` | 是 | 通常可 | 多个 |
| `NOT NULL` | 不要求 | 否 | 多个 |

```sql
INSERT INTO members (name, email, joined_at)
VALUES ('阿明', 'ming@example.com', '2026-01-05');
-- id 未填，SQLite 自動給 1
```

:::warning[⚠️ 常见错误]
别用「姓名」或「手机号码」当主键：姓名会重复，手机会换号。主键应该是永远不变、由系统管理的编号（代理键），例如 `id`。
:::

:::example[📝 例题 1：主键自动递增]
**题目：**承上 `members` 表，依序插入两笔资料但不给 `id`，最后 `id` 分别是多少？

**步骤：**

1. 第一笔 `INSERT` 省略 `id`，SQLite 指定 `id = 1`。
2. 第二笔 `INSERT` 省略 `id`，SQLite 指定 `id = 2`。
3. 即使之后删除第 1 笔，新插入的列也不一定重用 1。

**解答：**两笔资料的 `id` 分别为 1 与 2。
:::

:::example[📝 例题 2：预防重复注册]
**题目：**两位使用者先后用同一个 `email` 注册，如何让数据库直接拒绝第二笔？

**步骤：**

1. 在 `email` 栏位加上 `UNIQUE`（最好同时 `NOT NULL`）。
2. 第二笔 `INSERT` 会触发 `UNIQUE constraint failed` 错误。
3. 程序端捕捉这个错误，回覆「此信箱已注册」即可。

**解答：**对 `email` 设 `NOT NULL UNIQUE`，由数据库保证唯一性，而不是只靠程序检查。
:::

:::try[🧪 试试看]
在 `books` 表试着插入 `price = -5` 与省略 `title` 的资料，观察数据库回报的错误讯息，并说明各违反了哪个限制。
:::

:::key[🔑 名词卡]
**主键（PRIMARY KEY）**：唯一且非空的列识别栏位，一张表只能有一个。** NOT NULL **：禁止栏位存放空值。** UNIQUE **：要求栏位值不重复。**代理键（surrogate key）**：与现实意义无关、由系统产生的编号主键。
:::

:::quiz[🧠 小测 2-2]
**1. 一张数据表可以有几个主键？**
- [x] 只能 1 个（可由多栏组成复合主键）
- [ ] 最多 2 个
- [ ] 不限数量
- [ ] 一定要 3 个

> 解析：主键只能有一个，但可以由多个栏位共同组成复合主键。

**2. SQLite 中 `INTEGER PRIMARY KEY` 若插入时不给值，会如何？**
- [ ] 报错
- [x] 自动填入递增整数
- [ ] 填入 NULL
- [ ] 填入 0

> 解析：这是 SQLite 的别名列（rowid alias）特性，会自动分配唯一递增整数。

**3. 『email 不可为空且不可重复』应如何宣告？**
- [ ] email TEXT PRIMARY KEY
- [x] email TEXT NOT NULL UNIQUE
- [ ] email TEXT DEFAULT NULL
- [ ] email INTEGER

> 解析：`NOT NULL` 挡空值，`UNIQUE` 挡重复，两者合用最适合这类需求。
:::

## 2-3 外键与数据完整性

**外键（FOREIGN KEY）**让数据库主动检查「引用的资料是否存在」。在 SQLite 中，默认不会开启外键检查，每次连线都要先执行：

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE orders (
  id        INTEGER PRIMARY KEY,
  member_id INTEGER NOT NULL,
  total     NUMERIC NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id)
);
```

从此若尝试插入 `member_id = 999` 但 `members` 没有 999 这位会员，数据库会拒绝。**参照完整性（referential integrity）**因此由数据库把关，不必靠程序到处写 if 判断。

外键还能指定父资料被删时的反应：`ON DELETE RESTRICT`（不允许删除）、`ON DELETE CASCADE`（一并删除子资料）、`ON DELETE SET NULL`（把子栏位设为 NULL）。删除会员前，请先想清楚历史订单要不要保留。

:::example[📝 例题 1：建立外键并测试拒绝]
**题目：**建立 `orders` 表指向 `members(id)`，开启 `PRAGMA foreign_keys = ON`，再插入 `member_id = 99` 会发生什么？

**步骤：**

1. 先执行 `PRAGMA foreign_keys = ON;` 启用检查。
2. 建立 `orders` 并宣告 `FOREIGN KEY (member_id) REFERENCES members(id)`。
3. 若 `members` 没有 `id = 99`，`INSERT` 会回报 `FOREIGN KEY constraint failed`。

**解答：**插入被拒绝，数据库成功防止了孤儿订单。
:::

:::example[📝 例题 2：选择删除策略]
**题目：**会员注销账号，但会计法规要求保留五年订单记录，`ON DELETE` 该怎么设？

**步骤：**

1. `CASCADE` 会连订单一起删，不符合留存要求。
2. `SET NULL` 会让订单失去会员归属，也不利审计。
3. 选 `ON DELETE RESTRICT`，或改用「停用账号」栏位而不真的删除列。

**解答：**使用 `RESTRICT` 并以软删除（停用旗标）保留历史资料。
:::

:::try[🧪 试试看]
在同一个数据库档中，先插入一位会员，再为他插入一笔订单；接着故意插入一笔不存在的会员编号订单，记下错误讯息。
:::

:::key[🔑 名词卡]
**外键（FOREIGN KEY）**：指向另一张表主键的栏位。**参照完整性**：确保外键值必定能在被参照表中找到。** PRAGMA foreign_keys **：SQLite 用来启用外键检查的连线设置。
:::

:::quiz[🧠 小测 2-3]
**1. SQLite 要让外键限制生效，连线后应执行哪一行？**
- [x] PRAGMA foreign_keys = ON;
- [ ] SET FOREIGN ON;
- [ ] ENABLE KEY;
- [ ] CHECK FOREIGN;

> 解析：SQLite 默认关闭外键检查，每次连线须执行 `PRAGMA foreign_keys = ON;`。

**2. 希望删除会员时，其订单也一并删除，应使用？**
- [ ] ON DELETE RESTRICT
- [x] ON DELETE CASCADE
- [ ] ON DELETE IGNORE
- [ ] ON UPDATE NULL

> 解析：`CASCADE` 会连带删除所有参照到该父列的子列。

**3. 外键能防止下列哪种问题？**
- [ ]  niemand 可见的资料
- [x] 引用到不存在的父资料
- [ ] SQL 语法错误
- [ ] 网络断线

> 解析：外键检查能挡下指向不存在父列的写入，维持参照完整性。
:::

:::challenge[🔥 挑战题]
设计一个「社团报名」数据库：至少三张表（社员、活动、报名记录），写出 `CREATE TABLE`，包含主键、外键、`NOT NULL` 与至少一个 `CHECK` 限制，并说明报名记录表为何需要复合主键或唯一限制。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| DB Browser for SQLite | 图形介面检查限制与外键 | 免费 | 初学除错首选 |
| `sqlite3` CLI | 用 `.schema` 查看建表语句 | 免费 | 熟悉指令 |
| SQLite 官方文件 | 查型别与限制语法 | 免费 | 遇到语法差异时查阅 |
:::

:::exam[🏆 大测：第 2 章]
**1. 建立数据表的 SQL 指令是？**
- [x] CREATE TABLE
- [ ] MAKE TABLE
- [ ] NEW TABLE
- [ ] ADD TABLE

> 解析：标准语法为 `CREATE TABLE 表名 (...)`。

**2. `NOT NULL` 与 `UNIQUE` 的差别是？**
- [ ] 完全相同
- [x] 前者禁止空值，后者禁止重复
- [ ] 前者禁止重复，后者禁止空值
- [ ] 两者都只用于主键

> 解析：`NOT NULL` 管空值，`UNIQUE` 管重复，两者可同时使用。

**3. 下列哪个栏位最适合宣告为 `UNIQUE`？**
- [x] 会员 email
- [ ] 会员城市
- [ ] 订单金额
- [ ] 商品分类

> 解析：email 用来登录与联络，不应重复；其余栏位本来就可能相同。

**4. SQLite 宣告外键时，用哪个关键字指向父表？**
- [ ] LINK TO
- [x] REFERENCES
- [ ] POINTS
- [ ] PARENT OF

> 解析：语法为 `FOREIGN KEY (欄位) REFERENCES 父表(主鍵)`。

**5. `CHECK (stock >= 0)` 会在什么时机检查？**
- [ ] 只有在建表时
- [x] 每次插入或更新该列时
- [ ] 只有查询时
- [ ] 数据库关机时

> 解析：`CHECK` 限制在写入（INSERT／UPDATE）时验证条件。

**6. 金额栏位使用 `REAL` 的主要风险是？**
- [ ] 不能排序
- [x] 浮点精度造成加总误差
- [ ] 不能设索引
- [ ] 只能存整数

> 解析：浮点数无法精确表示所有十进位小数，财务计算应改用整数分或 DECIMAL。

**7. `ON DELETE CASCADE` 的效果是？**
- [ ] 拒绝删除父列
- [x] 父列删除时连带删除子列
- [ ] 把子栏位设为 NULL
- [ ] 什么都不做

> 解析：CASCADE 会级联删除参照该父列的子列。

**8. Day 1 插入会员 id=1，Day 2 插入 id=2，Day 3 删除 id=1，Day 4 不给 id 再插入一笔，最可能得到哪个 id？**
- [ ] 1
- [ ] 2
- [x] 3
- [ ] NULL

> 解析：SQLite 的 INTEGER PRIMARY KEY 通常取目前最大值加一，不会重用已删的 1。

**9. 『主键不可为 NULL』属于哪一类完整性？**
- [x] 实体完整性
- [ ] 参照完整性
- [ ] 网络的完整性
- [ ] 画面的完整性

> 解析：主键唯一且非空称为实体完整性（entity integrity）。

**10. 教师表与课程表『一位教师可教多门课、一门课只有一位教师』，外键应放在哪里？**
- [ ] 教师表
- [x] 课程表
- [ ] 两边都要
- [ ] 不用外键

> 解析：外键放在「多」的一端，故 `courses.teacher_id` 指向 `teachers.id`。
:::
