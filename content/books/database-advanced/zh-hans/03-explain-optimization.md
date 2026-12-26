---
title: '读懂 EXPLAIN 与常见瓶颈'
order: 3
level: 3
minutes: 24
summary: '辨识全表扫描、索引扫描、排序与合并瓶颈，并学会改写查询让索引真正派上用场。'
---

:::note[📌 本章重点]
看懂执行计画之后，下一步是把它变成具体动作：改写条件、补对索引、避开无谓排序。
:::

## 3-1 SQLite 与 PostgreSQL 的 EXPLAIN

两个常见数据库的输出格式不同，但思路一致：

| 数据库 | 指令 | 重点栏位 |
| --- | --- | --- |
| SQLite | `EXPLAIN QUERY PLAN ...` | `SCAN`、`SEARCH`、`USE TEMP B-TREE`、`COMPOUND QUERY` |
| PostgreSQL | `EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT) ...` | `Seq Scan`、`Index Scan`、`Bitmap Heap Scan`、`Sort`、`Nested Loop`、`actual time`、`rows`、`Buffers` |
| MySQL | `EXPLAIN ANALYZE ...` | `type`（ALL／ref／range／const）、`key`、`rows`、`Extra` |

PostgreSQL 的 `actual time=0.031..12.450 rows=500 loops=1` 代表「首列 0.031 ms，全部完成 12.450 ms，回传 500 列，执行 1 次」。有多个 `loops` 时，总时间要乘以次数。

:::example[📝 例题 1：读取 PostgreSQL 的 actual time]
**题目：**某节点显示 `actual time=0.02..3.50 rows=10 loops=200`，这个节点大约花多少总时间？

**步骤：**

1. `loops=200` 代表该节点被执行 200 次。
2. 每次 3.50 ms，总计约 200 × 3.50 = 700 ms。
3. 这级数字常见于巢状回圈内层被反覆执行。

**解答：**约 700 ms；看到高 loops 时务必乘上次数才能找出真正瓶颈。
:::

:::example[📝 例题 2：比对三种数据库的扫描标记]
**题目：**SQLite 的 `SCAN`、PostgreSQL 的 `Seq Scan`、MySQL 的 `type=ALL` 共同代表什么？

**步骤：**

1. 三者都表示没有利用索引定位，而是顺序读取整张表。
2. 在小表上完全合理，在大表上则是常见性能瓶颈。
3. 应先确认是否符合列数占比很高，再决定是否加索引。

**解答：**都代表全表顺序扫描；是否该优化取决于表大小与筛选比例。
:::

:::try[🧪 试试看]
在同一道查询上分别用 SQLite 与 PostgreSQL 的 `EXPLAIN` 语法，指出两边各自用了哪个操作名称。
:::

:::key[🔑 名词卡]
**Seq Scan **：PostgreSQL 的全表顺序扫描。** Index Scan **：经索引找位置再回表。** actual time／loops **：PostgreSQL 实测单次耗时与执行次数，两者相乘才是总成本。
:::

:::quiz[🧠 小测 3-1]
**1. PostgreSQL `actual time=0.1..5.0 rows=3 loops=100` 的总耗时约？**
- [ ] 5 ms
- [ ] 0.1 ms
- [x] 500 ms
- [ ] 3 ms

> 解析：每次 5.0 ms × 100 次 = 500 ms。

**2. MySQL EXPLAIN 中 `type=ALL` 代表？**
- [ ] 使用主键
- [x] 全表扫描
- [ ] 常数查找
- [ ] 不使用 WHERE

> 解析：`ALL` 表示逐列扫描整张表。

**3. 下列哪个 PostgreSQL 操作先扫索引再依位置回表抓完整列？**
- [ ] Seq Scan
- [x] Index Scan
- [ ] CREATE INDEX
- [ ] COMMIT

> 解析：`Index Scan` 先用索引定位，再回表读取所需的其他栏位。
:::

## 3-2 辨识全表扫描、索引扫描与排序

最常出现的四种瓶颈讯号：

| 讯号 | 意义 | 常见解法 |
| --- | --- | --- |
| 大表 `SCAN`／`Seq Scan` | 逐列读百万列 | 针对高选择性条件建索引 |
| `USE TEMP B-TREE FOR ORDER BY`／`Sort` | 需额外排序 | 建与 `ORDER BY` 顺序一致的索引，或缩小结果集 |
| 高 `loops` 的 `Nested Loop` | 外层每列都触发内层查询 | 确认 JOIN 键有索引，或改写为批次／杂凑合并 |
| 估计与实际列数差十倍以上 | 统计失准或条件不可估 | `ANALYZE`、改写函式包裹栏位 |

:::tip[💡 小技巧]
`SELECT *` 会强迫回表抓取所有栏位，让覆盖索引失效。只取真正需要的栏位，常常就能把 `Index Scan` 变成 `Index Only Scan`。
:::

:::example[📝 例题 1：消除排序瓶颈]
**题目：**`SELECT id, total FROM orders WHERE member_id = 42 ORDER BY created_at DESC LIMIT 10;` 出现 `Sort`。该如何建索引避免排序？

**步骤：**

1. 先依 equality 条件 `member_id`，再依排序栏位 `created_at`。
2. 建 `CREATE INDEX idx ON orders(member_id, created_at DESC);`。
3. 索引在相同 member_id 内已按 created_at 排好，可直接取前 10 笔。

**解答：**ZZI47​​ZZ 同时服务筛选与排序，消除 `Sort`。
:::

:::example[📝 例题 2：找出高 loops 的巢状回圈]
**题目：**`orders` JOIN `members` 时，执行计画显示对 `members` 做 5 万次 `Seq Scan`。最可能缺少什么？

**步骤：**

1. 外层每读一列订单，就重新扫一次 `members` 表。
2. 通常是 JOIN 键（此处 `members.id` 或 `orders.member_id`）没有可用索引。
3. 主键会自动有索引，但若 JOIN 到非主键栏位就可能漏建。

**解答：**检查并补上 JOIN 键的索引；此例确认 `members.id` 为主键、`orders.member_id` 有索引。
:::

:::try[🧪 试试看]
故意对 `orders` 下 `SELECT * FROM orders WHERE status = 'paid' ORDER BY total DESC`，记录计画中的 `SCAN` 与 `Sort`，再尝试加索引消除其中之一。
:::

:::key[🔑 名词卡]
**Sort／Temp B-Tree **：数据库为 `ORDER BY` 建立的暂时排序。** Nested Loop **：外层每列逐一到内层找匹配列的合并方式。**覆盖索引**：包含查询全部所需栏位，可避免回表。
:::

:::quiz[🧠 小测 3-2]
**1. `USE TEMP B-TREE FOR ORDER BY` 代表？**
- [ ] 索引已生效
- [x] 数据库必须额外排序
- [ ] 已建立暂存表
- [ ] 事务已回滚

> 解析：表示排序无法由现有索引顺序直接满足。

**2. 查询 `WHERE a = 1 ORDER BY b` 最适合的复合索引是？**
- [ ] (b, a)
- [x] (a, b)
- [ ] 只有 a
- [ ] 只有 b

> 解析：先以 a 过滤，再在同一个 a 群组内依 b 排序。

**3. `SELECT *` 对索引使用的常见影响是？**
- [ ] 一定更快
- [x] 需回表抓所有栏位，不利覆盖索引
- [ ] 自动建立索引
- [ ] 省略 WHERE

> 解析：取回全部栏位通常需回表，无法只靠索引完成。
:::

## 3-3 改写查询：让索引真正被用上

就算有索引，以下写法仍可能让它失效：

1. **对栏位套函式**：`WHERE YEAR(created_at) = 2026` → 改为 `created_at >= '2026-01-01' AND created_at < '2027-01-01'`。
2. **对栏位做运算**：`WHERE price * 0.9 > 100` → 改为 `WHERE price > 100 / 0.9`。
3. **前置万用字元**：`LIKE '%SQL'` → 若业务允许，改用全文搜寻索引或 `LIKE 'SQL%'`。
4. **隐含型别转换**：把数字栏位与字符串比较，可能使索引失效；保持型别一致。
5. **OR 跨不同栏**：`WHERE a = 1 OR b = 2` 可能无法用单一索引；可拆为 `UNION` 或分别建索引让规划器合并。

```sql
-- 改寫前：對欄位套函式，索引失效
SELECT * FROM orders WHERE substr(created_at, 1, 7) = '2026-01';

-- 改寫後：範圍條件，可用 (created_at) 索引
SELECT * FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01';
```

:::example[📝 例题 1：改写日期函式]
**题目：**把 `WHERE strftime('%Y', created_at) = '2026'` 改写成可用索引的范围条件。

**步骤：**

1. `strftime` 包住栏位会让索引键无法直接比对。
2. 2026 年为 `2026-01-01`（含）到 `2027-01-01`（不含）。
3. 改用 `created_at >= '2026-01-01' AND created_at < '2027-01-01'`。

**解答：**如左列范围条件，既语意相同又能使用 `created_at` 索引。
:::

:::example[📝 例题 2：改写算术条件]
**题目：**`WHERE price + 20 > 300` 如何等价改写，让 `price` 索引可用？

**步骤：**

1. 把常数移到右侧：`price > 300 - 20`。
2. 化成 `price > 280`，左侧只剩下裸栏位。
3. 注意若涉及 NULL 或负数除法，语意需仔细验证。

**解答：**`WHERE price > 280`。
:::

:::try[🧪 试试看]
任选三道你写过的 `WHERE` 条件，检查是否对栏位套了函式或运算，改写后用 `EXPLAIN QUERY PLAN` 验证是否改用索引。
:::

:::key[🔑 名词卡]
**SARGable（可搜寻条件）**：能直接利用索引的条件形式，左侧保持裸栏位。**隐含转换**：数据库为比较不同型别而自动转型，可能使索引失效。
:::

:::quiz[🧠 小测 3-3]
**1. 哪个条件最可能使用 `created_at` 索引？**
- [ ] WHERE YEAR(created_at) = 2026
- [x] WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'
- [ ] WHERE LOWER(created_at) LIKE '2026%'
- [ ] WHERE created_at || '' = '2026'

> 解析：只对裸栏位做范围比较的条件可利用 B-Tree 索引。

**2. `WHERE price * 2 > 100` 的等价可索引写法是？**
- [x] WHERE price > 50
- [ ] WHERE 2 * price > 100
- [ ] WHERE price * 2 >= 101
- [ ] 无法改写

> 解析：化简为 `price > 50`，左侧只剩栏位本身。

**3. 为什么 `WHERE a = 1 OR b = 2` 有时较难优化？**
- [ ] OR 是非法语法
- [x] 可能无法用单一复合索引一次满足两个不同栏位
- [ ] 一定要排序
- [ ] 会违反外键

> 解析：不同栏位的 OR 需靠多个索引合并或改写为 UNION。
:::

:::challenge[🔥 挑战题]
给定 `orders(id, member_id, status, created_at, total)` 与索引 `idx_member_created(member_id, created_at)`，分析下列查询为何慢，并逐一改写与补索引：① `WHERE substr(created_at,1,7)='2026-03'`；② `WHERE total/quantity > 100 ORDER BY id`；③ `SELECT * FROM orders WHERE member_id=7 ORDER BY total DESC`。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | SQLite 计画检查 | 内建 | 日常开发 |
| `EXPLAIN (ANALYZE, BUFFERS)` | PostgreSQL 实测 | 内建 | 深度调校 |
| `EXPLAIN ANALYZE` | MySQL 8.0.18+ 实测 | 内建 | MySQL 调校 |
| pg_stat_statements | 找慢查询排行榜 | 免费扩充 | 持续监控 |
:::

:::exam[🏆 大测：第 3 章]
**1. SQLite 中查看查询计画的语句是？**
- [x] EXPLAIN QUERY PLAN
- [ ] SHOW PLAN
- [ ] DESCRIBE QUERY
- [ ] DEBUG

> 解析：`EXPLAIN QUERY PLAN` 显示 SCAN／SEARCH 等操作步骤。

**2. PostgreSQL 哪个栏位显示节点被执行的次数？**
- [ ] rows
- [x] loops
- [ ] width
- [ ] cost

> 解析：`loops` 是执行次数，总耗时需乘上它。

**3. `Seq Scan` 在 PostgreSQL 代表？**
- [ ] 索引扫描
- [x] 全表顺序扫描
- [ ] 排序
- [ ] 合并

> 解析：`Seq Scan` 即顺序读取整张表。

**4. `Index Only Scan` 必须满足？**
- [ ] 表小于 100 列
- [x] 索引含查询所需全部栏位
- [ ] 没有 WHERE
- [ ] 关闭外键

> 解析：所有栏位皆在索引中才不需回表。

**5. 索引 `(a, b)` 对 `WHERE b = 5` 的效果通常为？**
- [ ] 完全命中
- [x] 无法有效使用最左前缀
- [ ] 一定比 `(b)` 快
- [ ] 自动建立 b 索引

> 解析：缺少最左栏 a，无法直接定位 b。

**6. `WHERE created_at >= '2026-01-01' AND created_at < '2026-02-01'` 是？**
- [x] SARGable 条件
- [ ] 对栏位套函式
- [ ] OR 条件
- [ ] 全表扫描

> 解析：左侧为裸栏位、范围明确，可善用索引。

**7. `ORDER BY created_at DESC` 要避免 Sort，索引应？**
- [x] 包含 created_at 且顺序相符
- [ ] 包含 id
- [ ] 关闭排序
- [ ] 使用 TEXT

> 解析：索引依 created_at DESC 排列即可依序取出。

**8. 估计 20 列实际 20 万列，最不该先做的是？**
- [ ] ANALYZE
- [ ] 检查条件函式
- [x] 盲目重建整库
- [ ] 查看执行计画

> 解析：应先诊断统计与条件，而非无目的地重建数据库。

**9. 高 loops 的 Nested Loop 通常暗示？**
- [ ] 索引设计良好
- [x] 内层查找缺少合适索引或资料量估计错误
- [ ] 查询已经最快
- [ ] 要增加 LIMIT

> 解析：内层被反覆扫描时，优先检查 JOIN 键索引。

**10. 调校 SQL 的正确流程是？**
- [ ] 先加索引再量测
- [x] 量测 → 读计画 → 改写／补索引 → 再量测
- [ ] 先删统计
- [ ] 直接换硬件

> 解析：以量测为依据的迭代，才能确认每个改动真的有效。
:::
