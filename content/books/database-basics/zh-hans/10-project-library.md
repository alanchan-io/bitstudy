---
title: '专案实战：设计并查询图书借阅数据库'
order: 10
level: 2
minutes: 26
summary: '从需求到建表、汇入资料与十道实务查询，完整走一遍图书借阅系统的设计流程。'
---

:::note[📌 本章重点]
前面九章的积木，在这一章组装成一个完整作品：你将设计《位元书房》图书借阅数据库，并用 SQL 回答馆员每天会遇到的问题。
:::

## 10-1 需求盘点与数据表设计

**需求**：读者可借多本书、每本书一次只能被一位读者借走；馆员要记录借出日、应还日与归还日，并能查询逾期与热门书籍。

由名词找出四张核心表：

| 数据表 | 主键 | 重要栏位 | 关联 |
| --- | --- | --- | --- |
| `readers` | `id` | `name`, `email UNIQUE` | 一对多 → `loans` |
| `books` | `id` | `title`, `author`, `isbn UNIQUE`, `copies` | 一对多 → `loans` |
| `loans` | `id` | `reader_id`, `book_id`, `borrowed_at`, `due_at`, `returned_at` | 多对一 → 上面两表 |
| `book_copies` | `id` | `book_id`, `barcode UNIQUE`, `status` | 一对多 → `loans` |

若图书馆有多本同名书，更严谨的做法是拆出 `book_copies`（实体馆藏），`loans` 参照 `copy_id` 而非 `book_id`，才能精准知道「哪一本被借走」。本专案先以 `books` 记录馆藏总册数、`loans` 记录借阅事件，保持入门负担适中，并在挑战题延伸。

:::example[📝 例题 1：决定外键与限制]
**题目：**`loans` 应该有哪些外键与限制，才能避免『不存在的读者借书』与『归还日早于借出日』？

**步骤：**

1. `reader_id INTEGER NOT NULL` 参照 `readers(id)`；`book_id` 参照 `books(id)`。
2. `borrowed_at TEXT NOT NULL`、`due_at TEXT NOT NULL`。
3. 加 `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` 防止不合理的归还日。

**解答：**以两条外键＋检查限制把关，让数据库 拒绝不合理资料。
:::

:::example[📝 例题 2：判断是否需要中介表]
**题目：**读者与书是『多对多』吗？为什么 `loans` 本身可以视为中介表？

**步骤：**

1. 一位读者可借多本书，一本书可被不同读者先后借阅 → 多对多。
2. `loans` 持有 `reader_id` 与 `book_id` 两端外键，正符合中介表角色。
3. 它还多了 `borrowed_at`、`due_at` 等关系属性。

**解答：**`loans` 就是带时间属性的中介表，拆解了读者与书的多对多。
:::

:::try[🧪 试试看]
替这个专案补上 `categories(id, name)` 与 ZZI47​​ZZ，写出修改后的 `CREATE TABLE`，并说明这是几对几关系。
:::

:::key[🔑 名词卡]
**需求导向设计**：先从业务名词与规则找出实体、栏位与关联。**中介表角色**：借阅记录表同时记录两端外键与借还时间，是多对多的自然实作。
:::

:::quiz[🧠 小测 10-1]
**1. `loans.reader_id` 在数据模型中是？**
- [ ] 主键
- [x] 外键
- [ ] 唯一索引
- [ ] 别名

> 解析：它参照 `readers.id`，用来指出是哪位读者借书。

**2. 『一本书一次只能被一位读者借走』最适合用何种设计支援？**
- [ ] 删掉 books 表
- [x] 以馆藏副本状态或唯一有效借阅限制
- [ ] 把所有书名放进同一栏
- [ ] 取消外键

> 解析：需要能区分实体副本或限制同一副本同时只有一笔未归还借阅。

**3. `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` 允许哪种情况？**
- [x] 还没归还
- [ ] 归还日早于借出日
- [ ] 归还日必填
- [ ] 借出日为 NULL

> 解析：`returned_at IS NULL` 代表尚未归还，符合限制；有填写时则不得早于借出日。
:::

## 10-2 建立数据表与填入范例资料

把设计化为可执行的 SQL（先开启外键检查）：

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE readers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn TEXT NOT NULL UNIQUE,
  copies INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 0)
);

CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  reader_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  borrowed_at TEXT NOT NULL,
  due_at TEXT NOT NULL,
  returned_at TEXT,
  FOREIGN KEY (reader_id) REFERENCES readers(id),
  FOREIGN KEY (book_id) REFERENCES books(id),
  CHECK (returned_at IS NULL OR returned_at >= borrowed_at)
);
```

再以批次 `INSERT` 建立三位读者、四本书和五笔借阅记录，即可开始练习查询。日期一律用 ISO 格式 `YYYY-MM-DD`，字符串比较顺序与时间顺序一致。

:::example[📝 例题 1：填入种子资料]
**题目：**写出插入读者阿明（ming@example.com）与小美（mei@example.com）的 SQL，并插入一笔《SQL 入门》的书籍资料。

**步骤：**

1. `INSERT INTO readers (name, email) VALUES ('阿明', 'ming@example.com'), ('小美', 'mei@example.com');`
2. `INSERT INTO books (title, author, isbn, copies) VALUES ('SQL 入門', '陳老師', '978-000-000-001', 3);`
3. 省略主键让 SQLite 自动编号，后续以 `id` 或 `email` 参照。

**解答：**如上述两道批次 INSERT；可用 `SELECT * FROM readers;` 与 `SELECT * FROM books;` 验证。
:::

:::example[📝 例题 2：插入一笔借阅并检查限制]
**题目：**阿明（`id=1`）今天 `2026-12-01` 借走《SQL 入门》（`id=1`），应还日 `2026-12-15`，尚未归还。

**步骤：**

1. `INSERT INTO loans (reader_id, book_id, borrowed_at, due_at) VALUES (1, 1, '2026-12-01', '2026-12-15');`。
2. `returned_at` 省略，自动为 NULL。
3. 若改用不存在的 `reader_id = 99`，外键检查会拒绝这笔写入。

**解答：**成功新增一笔 `returned_at IS NULL` 的借阅记录。
:::

:::try[🧪 试试看]
把本节的建表语句存成 `library.sql`，用 `sqlite3 library.db < library.sql` 建立数据库，再自行插入至少 3 位读者、5 本书、8 笔借阅记录。
:::

:::key[🔑 名词卡]
**种子资料（seed data）**：为了开发与测试预先放入的少量示范资料。** ISO 日期格式**：`YYYY-MM-DD`，字典序即时间序，方便比较与排序。
:::

:::quiz[🧠 小测 10-2]
**1. 为什么日期建议存成 `YYYY-MM-DD` 字符串？**
- [ ] 比较短
- [x] 字母顺序与时间顺序一致，便于比较排序
- [ ] 不能设索引
- [ ] 自动加密

> 解析：固定宽度的 ISO 日期让字符串比较等同日期比较。

**2. `copies INTEGER CHECK (copies >= 0)` 会挡下？**
- [ ] copies = 0
- [ ] copies = 3
- [x] copies = -1
- [ ] copies = NULL

> 解析：-1 不满足 `>= 0`，会被 `CHECK` 拒绝。

**3. 插入 `loans` 时省略 `returned_at`，其值为？**
- [ ] 今天日期
- [ ] 0
- [x] NULL
- [ ] 空字符串

> 解析：未指定且无 DEFAULT 的栏位值为 NULL，代表尚未归还。
:::

## 10-3 完成十道实务查询与验收

以下是馆员最常问的十个问题与对应思路，涵盖本书所学的每一个积木：

| # | 问题 | 关键技巧 |
| --- | --- | --- |
| 1 | 列出所有书名与作者 | `SELECT` |
| 2 | 找出尚未归还的借阅 | `WHERE returned_at IS NULL` |
| 3 | 找出目前的逾期记录 | `WHERE returned_at IS NULL AND due_at < '2026-12-26'` |
| 4 | 每位读者目前借了几本 | `LEFT JOIN` + `GROUP BY` + `COUNT(l.id)` |
| 5 | 每位读者从未借过书的是谁 | `LEFT JOIN` + `WHERE l.id IS NULL` |
| 6 | 每本书被借阅的总次数 | `GROUP BY book_id` + `COUNT(*)` |
| 7 | 热门前三名书籍 | `JOIN` + `GROUP BY` + `ORDER BY COUNT(*) DESC LIMIT 3` |
| 8 | 各作者的馆藏册数 | `SUM(copies)` + `GROUP BY author` |
| 9 | 从未借出的书 | `NOT EXISTS` |
| 10 | 平均借阅天数 | `AVG(julianday(returned_at) - julianday(borrowed_at))` |

```sql
-- 第 3 題：目前逾期（以今天 2026-12-26 為例）
SELECT r.name, b.title, l.due_at
FROM loans AS l
JOIN readers AS r ON r.id = l.reader_id
JOIN books AS b ON b.id = l.book_id
WHERE l.returned_at IS NULL AND l.due_at < '2026-12-26';
```

:::example[📝 例题 1：写出『从未借出的书』]
**题目：**用 `NOT EXISTS` 找出没有任何借阅记录的书名。

**步骤：**

1. 外层 `SELECT title FROM books AS b`。
2. `WHERE NOT EXISTS (SELECT 1 FROM loans AS l WHERE l.book_id = b.id)`。
3. 相较 `NOT IN`，此写法不受 NULL 影响。

**解答：**

```sql
SELECT title FROM books AS b
WHERE NOT EXISTS (
  SELECT 1 FROM loans AS l WHERE l.book_id = b.id
);
```
:::

:::example[📝 例题 2：计算平均借阅天数]
**题目：**SQLite 要如何计算已归还书籍的平均借阅天数？

**步骤：**

1. `julianday(returned_at) - julianday(borrowed_at)` 回传相差天数（含小数）。
2. 先 `WHERE returned_at IS NOT NULL` 排除未归还。
3. 再 `ROUND(AVG(...), 1)` 取平均。

**解答：**

```sql
SELECT ROUND(AVG(julianday(returned_at) - julianday(borrowed_at)), 1) AS avg_days
FROM loans WHERE returned_at IS NOT NULL;
```
:::

:::try[🧪 试试看]
把上表十道查询全部在你的 `library.db` 上实际执行，逐题核对结果是否合理；故意把 `due_at` 改成过去日期，确认逾期查询能找到它。
:::

:::key[🔑 名词卡]
**验收（acceptance）**：用真实资料逐题执行查询，确认结果与业务直觉相符。** julianday **：SQLite 把日期转为儒略日以计算天数差的函式。
:::

:::quiz[🧠 小测 10-3]
**1. 找出『目前逾期』的条件是？**
- [ ] due_at < 今天
- [x] returned_at IS NULL AND due_at < 今天
- [ ] returned_at IS NOT NULL
- [ ] due_at > 今天

> 解析：逾期必须同时「尚未归还」且「应还日已过」。

**2. 『每位读者借了几本，含 0 本』应使用？**
- [ ] INNER JOIN
- [x] LEFT JOIN + COUNT(l.id)
- [ ] RIGHT JOIN + COUNT(*)
- [ ] DISTINCT

> 解析：`LEFT JOIN` 保留所有读者，`COUNT(l.id)` 忽略未配对的 NULL 得 0。

**3. SQLite 计算两个 ISO 日期相差天数，可用？**
- [ ] DATEDIFF
- [x] julianday(a) - julianday(b)
- [ ] SUBSTR
- [ ] LENGTH

> 解析：`julianday()` 将日期转为可相减的数值，差即为天数。
:::

:::challenge[🔥 挑战题]
把图书借阅专案再推一步：① 新增 `book_copies` 表，让每一本实体馆藏有独立条码；② 修改 `loans` 参照 `copy_id`；③ 写出『列出目前被借走的馆藏条码与借阅人』以及『统计各书目前可借册数』两道查询。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| DB Browser for SQLite | 建表、输入资料、执行查询 | 免费 | 视觉化除错 |
| `sqlite3` CLI | 以 `.read library.sql` 批次建表 | 免费 | 可重现的脚本流​​程 |
| draw.io / Mermaid | 画 ER 图 | 免费 | 设计阶段与团队沟通 |
| VS Code SQLite 延伸模组 | 在编辑器内检视结果 | 免费 | 已用 VS Code 者 |
:::

:::exam[🏆 大测：第 10 章]
**1. 在本书的 `loans` 表中，`returned_at IS NULL` 代表？**
- [ ] 还没借出
- [x] 尚未归还
- [ ] 已经逾期
- [ ] 读者已注销

> 解析：NULL 表示没有归还时间，也就是书还在读者手上。

**2. `SELECT r.name, COUNT(l.id) FROM readers r LEFT JOIN loans l ON ... GROUP BY r.id` 可得？**
- [x] 每位读者的累计借阅笔数
- [ ] 每位读者的姓名长度
- [ ] 书籍总册数
- [ ] 逾期天数

> 解析：以 `COUNT(l.id)` 统计配对到的借阅列，未配对者为 0。

**3. 要找出『从未被借过的书』，下列哪个写法最稳健？**
- [ ] NOT IN (SELECT book_id FROM loans)
- [x] NOT EXISTS (SELECT 1 FROM loans WHERE book_id = b.id)
- [ ] WHERE book_id = NULL
- [ ] HAVING COUNT(*) = 0

> 解析：`NOT EXISTS` 不受 `loans.book_id` 可能为 NULL 的影响。

**4. 统计『每本书被借阅次数』，应使用的分组栏位是？**
- [ ] readers.id
- [x] books.id（或 loans.book_id）
- [ ] loans.id
- [ ] books.title 一定要

> 解析：以书的主键分组最精确，书名可能重复。

**5. `AVG(julianday(returned_at) - julianday(borrowed_at))` 计算的是？**
- [ ] 平均馆藏册数
- [x] 平均借阅天数
- [ ] 平均书价
- [ ] 逾期率

> 解析：两个日期的儒略日差即为借阅天数，再取平均。

**6. 若要避免『同一本馆藏同时被两人借走』，最根本的设计是？**
- [ ] 在程序里加 if
- [x] 让每本馆藏有唯一副本记录并限制同时一笔未归还借阅
- [ ] 把 copies 设很大
- [ ] 每天手动核对

> 解析：需能识别个别副本，并以限制或唯一条件约束未归还借阅。

**7. 日期存成 `YYYY-MM-DD` 的好处是？**
- [x] 可直接使用 `>`、`<` 比较先后
- [ ] 自动压缩
- [ ] 不能设 NOT NULL
- [ ] 一定比整数省空间

> 解析：固定格式使字符串序与时间序一致，方便比较与排序。

**8. `GROUP BY author` 搭配 `SUM(copies)` 可得？**
- [ ] 每位作者的临时借阅数
- [x] 每位作者的馆藏总册数
- [ ] 每本书的价格
- [ ] 读者人数

> 解析：依作者分组后加总 `copies`，就是该作者的馆藏册数。

**9. 要列出『热门前三名书籍』，排序依据与限制是？**
- [ ] ORDER BY 书名 LIMIT 3
- [x] ORDER BY 借阅次数 DESC LIMIT 3
- [ ] ORDER BY id ASC LIMIT 3
- [ ] WHERE id <= 3

> 解析：先统计次数再递减排序，用 LIMIT 3 取前三名。

**10. 完成数据模型验证后，最合适的下一步是？**
- [ ] 删除所有外键
- [x] 实际执行十道查询并核对结果
- [ ] 把所有栏位改 TEXT
- [ ] 不再备份

> 解析：以真实资料跑过常见查询，才能确认设计与需求相符。
:::
