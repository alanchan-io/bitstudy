---
title: '索引原理：B-Tree 与复合索引'
order: 2
level: 3
minutes: 24
summary: '从全表扫描的成本出发，理解 B-Tree 索引的结构、最左前缀原则与覆盖索引。'
---

:::note[📌 本章重点]
索引是拿空间与写入成本，换取查询速度。懂得它的结构，才会知道为什么有些索引没被用上。
:::

## 2-1 没有索引时：全表扫描的成本

如果 `orders` 有 500 万列，要找 `member_id = 42`，没有索引时数据库必须逐列读出每一笔、比对条件，最坏情况要读完整张表。

假设每页可放 200 列，500 万列约 25,000 页；即使只需 10 笔结果，仍得读 25,000 页。这就是**全表扫描（full table scan）**的线性成本 `O(N)`。

```sql
-- 建立索引前：SCAN orders
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE member_id = 42;

CREATE INDEX idx_orders_member ON orders(member_id);

-- 建立索引後：SEARCH orders USING INDEX idx_orders_member (member_id=?)
EXPLAIN QUERY PLAN SELECT * FROM orders WHERE member_id = 42;
```

索引本身也是一份排好序的资料结构，存的是「键值 → 数据行位置」。查询时先查索引找到位置，再回表抓完整数据行。

:::example[📝 例题 1：估算扫描页数]
**题目：**`orders` 有 100 万列，每页约 100 列。没有索引时执行 `WHERE status = 'cancelled'`（约 1% 符合），大约要读几页？

**步骤：**

1. 没有索引就无法先知道哪 1% 符合，必须逐页检查。
2. 100 万 ÷ 100 = 10,000 页。
3. 即使最终只回传 1 万列，读取成本仍是 10,000 页。

**解答：**约 10,000 页；这说明了高选择性查询对索引的依赖。
:::

:::example[📝 例题 2：索引不是免费的]
**题目：**为什么不把每一个栏位都建索引？

**步骤：**

1. 每个索引都是一份额外储存的资料，占用磁碟空间。
2. 每次 INSERT／UPDATE／DELETE 都要同步更新所有相关索引，拖慢写入。
3. 规划器也要花时间评估更多索引。

**解答：**索引应针对高频查询条件与join键精心挑选，而非越多越好。
:::

:::try[🧪 试试看]
对一张自建的 10 万列测试表，先在没有索引时执行 `EXPLAIN QUERY PLAN`，再建立索引后重跑，记录两次操作名称与耗时差异。
:::

:::key[🔑 名词卡]
**全表扫描**：逐页读取整张表以寻找符合列，成本随资料量线性成长。**索引**：另存的排序结构，记录键值到数据行位置的对应。**回表**：由索引找到位置后，再读取数据表取得完整栏位。
:::

:::quiz[🧠 小测 2-1]
**1. 没有索引时，依非主键栏位查询通常需要？**
- [x] 全表扫描
- [ ] 直接跳到数据行
- [ ] 查询缓存
- [ ] 重建数据表

> 解析：缺少索引时只能在所有列中逐一比对。

**2. 建立索引的主要代价是？**
- [ ] 查询一定变慢
- [x] 占用空间并拖慢写入
- [ ] 不能使用 WHERE
- [ ] 主键消失

> 解析：索引需额外空间，且每次写入都要维护索引内容。

**3. 索引中通常存放什么对应关系？**
- [x] 键值 → 数据行位置
- [ ] 使用者 → 密码
- [ ] 栏位 → 字体
- [ ] 文件 → 图片

> 解析：索引以键值对应到实际数据行的位置（或主键）。
:::

## 2-2 B-Tree 索引如何缩短搜寻路径

关系型数据库最常用的索引结构是**B-Tree（平衡树）**：根节点分割键值范围，内部节点继续缩小范围，叶节点存放实际键值与列指标，且所有叶节点位在同一深度。

```text
              [ 100 | 500 ]
             /     |            [10|50]  [200|300]  [600|900]
         |         |          |
       葉節點（相連，支援範圍掃描）
```

查 `id = 350` 时，从根节点判断落在 100–500，再到该内部节点判断落在 300–600，约 3～4 次页读取就找到，而不是 25,000 次。这这是对数成本 `O(log N)`。

因为叶节点彼此相连且已排序，B-Tree 也擅长**范围查询**（`BETWEEN`、`>`、`ORDER BY`）与 `LIKE 'abc%'`（前缀比对），但对 `LIKE '%abc%'` 无能为力。

:::example[📝 例题 1：哪些条件能用上 B-Tree]
**题目：**`books(title, price)` 各有索引。下列条件哪些能善用索引：`price > 200`、`price * 2 > 400`、`title LIKE 'SQL%'`、title LIKE '%SQL%'`？

**步骤：**

1. `price > 200` 是范围条件，可用 B-Tree 范围扫描。
2. `price * 2 > 400` 对栏位做运算，破坏键值顺序，通常无法用索引。
3. `LIKE 'SQL%'` 是前缀比对可用索引；`LIKE '%SQL%'` 前缀未知，无法用索引。

**解答：**可用：`price > 200`、`title LIKE 'SQL%'`；不可用后两者。
:::

:::example[📝 例题 2：为何 ORDER BY 有时不需排序]
**题目：**`CREATE INDEX idx_orders_created ON orders(created_at);`，执行 `SELECT * FROM orders ORDER BY created_at LIMIT 20;` 为什么特别快？

**步骤：**

1. 索引的叶节点本身已按 `created_at` 排序。
2. 数据库可直接沿索引顺序取前 20 笔，不必先排序整张表。
3. 只需读 20 笔回表即可回传。

**解答：**索引顺序等同排序需求，省去 `Sort` 并能配合 `LIMIT` 提前结束。
:::

:::try[🧪 试试看]
建立 `idx_books_price`，分别对 `WHERE price = 200`、`WHERE price + 10 = 210`、`WHERE price BETWEEN 100 AND 200` 执行 `EXPLAIN QUERY PLAN`，记录哪些用上索引。
:::

:::key[🔑 名词卡]
**B-Tree **：平衡多路搜寻树，关系型数据库索引的主流结构。**叶节点**：存放键值与列指标的底层节点，彼此相连以支援范围扫描。**前缀比对**：`LIKE 'abc%'` 这类开头确定的字符串比对。
:::

:::quiz[🧠 小测 2-2]
**1. B-Tree 索引搜寻单一键值的复杂度约为？**
- [ ] O(N)
- [x] O(log N)
- [ ] O(N²)
- [ ] O(1) 永远

> 解析：平衡树每层排除一大片范围，页数约随 log N 成长。

**2. 下列哪个 LIKE 条件通常无法使用 B-Tree 索引？**
- [ ] LIKE 'SQL%'
- [x] LIKE '%SQL%'
- [ ] LIKE 'S%'
- [ ] LIKE 'SQL_'

> 解析：前缀为万用字元时，索引无法定位起点。

**3. 为什么索引可以加速 `ORDER BY created_at LIMIT 20`？**
- [x] 索引已排序，可依序取前 20 笔
- [ ] 索引会自动压缩
- [ ] LIMIT 会关闭其他条件
- [ ] 索引可取代 WHERE

> 解析：沿着已排序的索引扫描，无须先对全部结果排序。
:::

## 2-3 复合索引、最左前缀与覆盖索引

把多个栏位放进同一个索引，例如 `CREATE INDEX idx_orders_member_status ON orders(member_id, status);`，顺序**非常重要**。

**最左前缀原则**：索引 `(A, B, C)` 可用于 `A`、`A AND B`、`A AND B AND C`，但单独查 `B` 或 `C` 通常用不上这个索引。理由是 B-Tree 先依 A 排序，A 相同才依 B 排序。

| 查询条件 | 能否用 `(member_id, status)` |
| --- | --- |
| `WHERE member_id = 42` | 可以（用最左栏） |
| `WHERE member_id = 42 AND status = 'paid'` | 可以（两栏皆用） |
| `WHERE status = 'paid'` | 通常不行（缺最左栏） |
| `WHERE member_id = 42 ORDER BY status` | 可以（同时支援排序） |

**覆盖索引（covering index）**：若查询需要的栏位全都在索引里（例如 ZZI47​​ZZ 搭配索引 `(member_id, status)`），就不必回表，称为 index-only scan，速度更快。

:::example[📝 例题 1：决定复合索引栏位顺序]
**题目：**常跑的查询是 `WHERE member_id = ? AND status = ?`，较少单独查 `status`。索引该建 `(status, member_id)` 还是 `(member_id, status)`？

**步骤：**

1. 最左前缀应放经常用于等式筛选且选择性较高的栏位。
2. `member_id` 选择性高，且两栏合查时放左边可同时服务『只查 member_id』的场景。
3. `(member_id, status)` 的用途比反过来更广。

**解答：**选 `(member_id, status)`；若另有大量单独查 `status` 的需求，再考虑另建索引。
:::

:::example[📝 例题 2：设计覆盖索引]
**题目：**`SELECT COUNT(*) FROM orders WHERE member_id = ? AND status = 'paid'` 每秒执行数千次，如何避免回表？

**步骤：**

1. 建立 `(member_id, status)` 复合索引。
2. 查询所需的两个栏位都在索引中，计数可直接扫描索引叶节点。
3. PostgreSQL／MySQL 可确认计画显示 `Index Only Scan`／`Using index`。

**解答：**`(member_id, status)` 即为此查询的覆盖索引，无须存取数据表。
:::

:::try[🧪 试试看]
对 `orders` 建立 `(member_id, status)`，用 `EXPLAIN QUERY PLAN` 测试四种条件组合，验证最左前缀原则。
:::

:::key[🔑 名词卡]
**复合索引**：包含多个栏位的索引。**最左前缀原则**：复合索引只能从最左栏开始依序使用。**覆盖索引**：包含查询所需全部栏位的索引，可免回表。
:::

:::quiz[🧠 小测 2-3]
**1. 索引 `(a, b, c)` 可直接支援下列哪个单独条件？**
- [ ] WHERE b = 1
- [ ] WHERE c = 1
- [x] WHERE a = 1
- [ ] 以上皆可

> 解析：最左前缀原则要求从 a 开始使用。

**2. 复合索引 `(member_id, status)` 对 `WHERE status='paid' ORDER BY member_id` 的帮助？**
- [ ] 完全等同于有 (status, member_id)
- [x] 通常无法有效使用最左前缀
- [ ] 一定最快
- [ ] 会自动重建

> 解析：缺少最左栏 member_id，该索引无法直接定位 status。

**3. 覆盖索引的主要好处是？**
- [x] 免回表，直接由索引取得所需栏位
- [ ] 取代外键
- [ ] 自动压缩备份
- [ ] 让写入更快

> 解析：所需栏位全在索引内，可省去依指标读取数据表的成本。
:::

:::challenge[🔥 挑战题]
为 `orders(member_id, status, created_at, total)` 设计索引：系统常执行『查某会员某状态近一个月订单总额』与『查某状态的全部订单』。写出索引建议并以最左前缀与覆盖索引解释。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| `EXPLAIN QUERY PLAN` | 验证索引是否被使用 | 内建 | SQLite 开发 |
| `EXPLAIN (ANALYZE, BUFFERS)` | 实测计画与 I/O | 内建 | PostgreSQL 调校 |
| `pg_stat_user_indexes` | 找出从未被使用的索引 | 内建／免费 | 清理多余索引 |
| pg_stat_statements | 找最耗时 SQL | 免费扩充 | 线上性能治理 |
:::

:::exam[🏆 大测：第 2 章]
**1. 全表扫描的成本随资料量如何成长？**
- [ ] O(1)
- [ ] O(log N)
- [x] O(N)
- [ ] O(N log N) 但与资料无关

> 解析：逐列检查意味著成本与列数成正比。

**2. B-Tree 索引不擅长哪种查询？**
- [ ] 主键等式
- [ ] 范围比较
- [ ] 前缀 LIKE 'abc%'
- [x] 中缀 LIKE '%abc%'

> 解析：前缀未知无法定位树中起点。

**3. 建立过多索引会直接影响？**
- [ ] SELECT 一定变慢
- [x] INSERT／UPDATE 变慢与磁碟占用增加
- [ ] 主键失效
- [ ] 外键消失

> 解析：每次写入都须同步维护所有索引。

**4. 最左前缀原则说明复合索引 `(A, B)` 可用于？**
- [x] 只用 A
- [ ] 只用 B
- [ ] A 与 B 随意
- [ ] 只能用 B

> 解析：必须从最左栏 A 开始使用。

**5. 索引 `(member_id, status)` 与 `(status, member_id)` 在查询上？**
- [ ] 完全等价
- [x] 顺序影响可用场景与排序
- [ ] 后者一定较快
- [ ] 前者不能排序

> 解析：栏位顺序决定可服务的筛选与排序模式。

**6. Index Only Scan 成立的前提是？**
- [x] 查询栏位都在索引中
- [ ] 表没有主键
- [ ] 使用 LIKE
- [ ] 关闭外键

> 解析：只有索引已包含全部所需栏位，才不必回表。

**7. 若 `WHERE DATE(created_at) = '2026-01-01'` 用不到 `created_at` 索引，改写为？**
- [ ] WHERE created_at = '2026-01-01'
- [x] WHERE created_at >= '2026-01-01' AND created_at < '2026-01-02'
- [ ] WHERE LOWER(created_at) = ...
- [ ] 移除 WHERE

> 解析：范围 条件不对栏位套函式，即可用 B-Tree 索引做范围扫描。

**8. 对 `ORDER BY a, b` 有帮助的索引是？**
- [ ] (b, a)
- [x] (a, b)
- [ ] 只有 b
- [ ] 没有索引

> 解析：索引顺序与排序栏位顺序一致时，可直接依序读取。

**9. 哪个命令可在 PostgreSQL 查看实际执行计画与耗时？**
- [x] EXPLAIN ANALYZE
- [ ] SHOW INDEX
- [ ] DESC TABLE
- [ ] CHECK PLAN

> 解析：`EXPLAIN ANALYZE` 实际执行并回报真实列数与时间。

**10. 『索引选择性高』的意思是？**
- [ ] 每个值对应很多列
- [x] 每个值对应很少列
- [ ] 索引文件很小
- [ ] 索引不能在 JOIN 使用

> 解析：高选择性代表能精准缩小符合列范围。
:::
