---
title: '隔离层级与 MVCC'
order: 5
level: 3
minutes: 24
summary: '认识脏读、不可重复读与幻读，比较四种 SQL 隔离层级，并理解 MVCC 如何让读写不互相阻塞。'
---

:::note[📌 本章重点]
事务如果不隔离，并行使用者会看到彼此混乱的中途状态；隔离太强又会拖慢吞吐。 SQL 标准用四个层级描绘这条光谱。
:::

## 5-1 并行造成的三种异常

| 异常 | 白话描述 | 范例 |
| --- | --- | --- |
| 脏读（Dirty Read） | 读到别人尚未 COMMIT 的资料 | A 扣款未送出，B 就读到扣款后余额，A 却 ROLLBACK |
| 不可重复读（Non-repeatable Read） | 同一事务内两次读同一列，值不同 | A 读余额 100，B 改为 50 并 COMMIT，A 再读得 50 |
| 幻读（Phantom Read） | 同一事务内两次查同一条件，列数不同 | A 查 `status='paid'` 得 3 笔，B 新增一笔并 COMMIT，A 再查得 4 笔 |

三者由轻到重：不可重复读锁定「既有列」，幻读则涉及「符合条件的新增列」。隔离层级越高，挡住的异常越多，但并行度通常越低。

:::example[📝 例题 1：辨识脏读]
**题目：**事务 A 执行 `UPDATE accounts SET balance = 50 WHERE id = 1` 但尚未 COMMIT；事务 B 读到 50，随后 A 执行 ROLLBACK。 B 遇到了什么？

**步骤：**

1. B 读到的是从未正式存在的资料（50）。
2. A 回滚后，实际余额仍为原值（如 100）。
3. 这正是脏读，只有 `READ UNCOMMITTED` 容许。

**解答：**脏读；将隔离层级提高到 `READ COMMITTED` 即可避免。
:::

:::example[📝 例题 2：不可重复读 vs 幻读]
**题目：**事务 A 先 `SELECT * FROM orders WHERE member_id = 1`（3 笔），之后 B 新增一笔 member_id=1 的订单并 COMMIT，A 再查得 4 笔。是哪种异常？

**步骤：**

1. A 的两次查询条件相同，但结果「列数」增加了。
2. 新出现的列像幻影一样，属于幻读而非单一既有栏位被改。
3. 若 B 只是把既有某笔订单的 total 改掉，才是不可重复读。

**解答：**幻读（Phantom Read）；`SERIALIZABLE` 或间隙锁可防范。
:::

:::try[🧪 试试看]
用两个 psql 连线（或两个 SQLite 连线）尝试重现『不可重复读』，并观察提高隔离层级后是否消失。
:::

:::key[🔑 名词卡]
**脏读**：读到未送出的资料。**不可重复读**：同事务内重读同一列得到不同值。**幻读**：同事务内同条件查询出现新的符合列。
:::

:::quiz[🧠 小测 5-1]
**1. 哪一种异常是因为读到『尚未 COMMIT』的资料？**
- [x] 脏读
- [ ] 不可重复读
- [ ] 幻读
- [ ] 遗失更新

> 解析：脏读定义即读取未提交资料。

**2. 同事务内两次读同一列得到不同值，称为？**
- [ ] 脏读
- [x] 不可重复读
- [ ] 幻读
- [ ] 死锁

> 解析：既有列的值被其他事务修改并提交，属不可重复读。

**3. 同事务内同条件查询，第二次多出符合的新列，称为？**
- [ ] 脏读
- [ ] 不可重复读
- [x] 幻读
- [ ] 更新异常

> 解析：新插入的列如同幻影，属幻读。
:::

## 5-2 四种隔离层级与取舍

SQL 标准定义四个隔离层级：

| 隔离层级 | 脏读 | 不可重复读 | 幻读 | 常见默认 |
| --- | --- | --- | --- | --- |
| `READ UNCOMMITTED` | 可能 | 可能 | 可能 | 很少使用 |
| `READ COMMITTED` | 不可能 | 可能 | 可能 | PostgreSQL、Oracle |
| `REPEATABLE READ` | 不可能 | 不可能 | 可能（PG 已大幅避免） | MySQL InnoDB |
| `SERIALIZABLE` | 不可能 | 不可能 | 不可能 | 最高一致性 |

```sql
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN;
-- 交易內容
COMMIT;
```

:::tip[💡 小技巧]
PostgreSQL 的 `REPEATABLE READ` 以 MVCC 快照实作，实际上也不会发生大多数幻读；MySQL InnoDB 的 `REPEATABLE READ` 搭配 next-key lock 也挡住不少幻读。隔离等级的实际行为请以所用数据库文件为准，金融转帐这类关键路径仍建议明确选 `SERIALIZABLE` 或搭配行锁。
:::

:::example[📝 例题 1：为金融事务选层级]
**题目：**一个转帐系统读取余额后依结果扣款，不希望并行事务干扰判断，该选哪个隔离层级？

**步骤：**

1. `READ COMMITTED` 下，两笔事务可能同时读到 100 并各自扣 80，造成余额 -60。
2. 使用 `SERIALIZABLE` 或 `REPEATABLE READ` 搭配 `FOR UPDATE` 锁定列。
3. 若强调最简单的正确性，首选 `SERIALIZABLE` 并做好重试。

**解答：**`SERIALIZABLE`（或 `REPEATABLE READ` + `FOR UPDATE`），配合失败重试。
:::

:::example[📝 例题 2：报表查询的层级取舍]
**题目：**一份月底对帐报表要读多张表，要求整份报表看到同一时间点的一致快照，但不想阻塞其他写入，适合？

**步骤：**

1. `READ COMMITTED` 每条语句可能看到不同时间点，报表可能前后不一致。
2. `REPEATABLE READ` 在事务首次读取时建立一致快照。
3. MVCC 让读取不阻塞写入，不需全库加锁。

**解答：**`REPEATABLE READ`（PostgreSQL／MySQL 皆以快照实作一致读）。
:::

:::try[🧪 试试看]
在 PostgreSQL 以两个连线分别执行 `SET TRANSACTION ISOLATION LEVEL`，对照 `READ COMMITTED` 与 `REPEATABLE READ` 下同一事务内两次 SELECT 的结果。
:::

:::key[🔑 名词卡]
**隔离层级**：定义事务间可见性与容许异常程度的等级。** SERIALIZABLE **：效果等同事务依序执行的最高隔离。**一致快照**：事务看到某个时间点的资料版本。
:::

:::quiz[🧠 小测 5-2]
**1. PostgreSQL 默认的隔离层级是？**
- [ ] READ UNCOMMITTED
- [x] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：PostgreSQL 默认为 `READ COMMITTED`。

**2. 能避免所有三种异常（脏读、不可重复读、幻读）的层级是？**
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [x] SERIALIZABLE
- [ ] AUTOCOMMIT

> 解析：`SERIALIZABLE` 是 SQL 标准最高的隔离层级。

**3. 哪个层级允许脏读？**
- [x] READ UNCOMMITTED
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：只有 `READ UNCOMMITTED` 容许读取未提交资料。
:::

## 5-3 MVCC：读取不阻塞写入的机制

**MVCC（Multi-Version Concurrency Control，多版本并行控制）**的核心想法是：不直接覆盖旧资料，而是保留多个版本，每笔事务依自己的快照决定看哪个版本。

```text
accounts(id=1) 的歷史版本：
  v1 balance=100  (txn 10 提交)
  v2 balance=80   (txn 12 提交)
                    ↑ 交易 A 的快照停在 v1，仍讀到 100
                    ↑ 交易 B 的快照在 txn 12 之後，讀到 80
```

好处是**读者不挡写者、写者不挡读者**，大幅提高并行吞吐量。代价是旧版本要保留一段时间，因此 PostgreSQL 需要 `VACUUM` 回收无人再看的旧版本；若长期不提交的事务一直持有旧快照，VACUUM 就无法清理，可能造成表膨胀。

SQLite 以 WAL（Write-Ahead Log）搭配版本页面达成类似效果；MySQL InnoDB 以 undo log 保存旧版本。

:::example[📝 例题 1：理解快照可见性]
**题目：**事务 A 在 t1 建立快照读到 `balance=100`；事务 B 在 t2 改为 80 并提交；A 在 t3 再读同一列（REPEATABLE READ），会看到多少？

**步骤：**

1. MVCC 以事务快照判断可见版本。
2. B 的提交晚于 A 的快照。
3. A 两次都读到 v1 的 100，不会看到 B 的新版本。

**解答：**100；这正是可重复读的快照语意。
:::

:::example[📝 例题 2：长事务为什么会害表膨胀]
**题目：**一个分析事务开启后三小时不 COMMIT，期间系统每分钟更新一千次，为什么 VACUUM 无法回收旧版本？

**步骤：**

1. 该事务快照仍可能随时读取三小时前的版本。
2. 数据库必须保留所有仍被任何快照可见的旧版本。
3. 旧版本堆积，磁碟用量与扫描成本上升。

**解答：**长事务阻碍旧版本回收；应缩短事务、分批处理并及时提交或回滚。
:::

:::try[🧪 试试看]
在 PostgreSQL 建立一张小表，开启一个事务不提交，另一个事务更新 1 万次，观察 `pg_stat_user_tables` 中 dead tuples 的变化，再提交第一笔事务并执行 `VACUUM`。
:::

:::key[🔑 名词卡]
**MVCC **：保留资料多个版本以让读写并行互不阻塞的技术。**快照**：事务可见资料版本的时间点。** VACUUM **：PostgreSQL 回收不再可见旧版本的维护程序。
:::

:::quiz[🧠 小测 5-3]
**1. MVCC 最主要的效益是？**
- [x] 读取不阻塞写入，写入不阻塞读取
- [ ] 完全不需要索引
- [ ] 自动压缩备份
- [ ] 取消外键

> 解析：依靠多版本可见性，读写可同时进行。

**2. PostgreSQL 长期不提交的事务会导致？**
- [x] VACUUM 无法回收旧版本，造成表膨胀
- [ ] 自动加速查询
- [ ] 主键重复
- [ ] 索引消失

> 解析：旧快照仍可能需要旧版本，回收被迫延后。

**3. MySQL InnoDB 主要依靠什么保存旧版本以实作 MVCC？**
- [x] undo log
- [ ] HTML 缓存
- [ ] DNS 记录
- [ ] 吗Z

> 解析：InnoDB 以 undo log 记录旧值供一致性读取。
:::

:::challenge[🔥 挑战题]
设计一个具有高并行读取的『库存Query服务』：说明你会选用的隔离层级、MVCC 带来的好处、如何避免长事务，以及扣库存时如何用行锁或 SERIALIZABLE 防止超卖。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| `SET TRANSACTION ISOLATION LEVEL` | 设置事务隔离 | 内建 | 依业务正确性选择 |
| `pg_stat_activity` | 查看长时间未完成事务 | 内建 | 找出快照阻塞源 |
| `VACUUM VERBOSE` | 观察旧版本回收 | 内建 | PostgreSQL 维护 |
| `PRAGMA journal_mode=WAL` | SQLite 读写并行 | 内建 | SQLite 并行场景 |
:::

:::exam[🏆 大测：第 5 章]
**1. SQL 标准中最低的隔离层级是？**
- [x] READ UNCOMMITTED
- [ ] READ COMMITTED
- [ ] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：`READ UNCOMMITTED` 容许脏读，隔离最弱。

**2. 『同事务内重读同一列值不同』在 READ COMMITTED 下？**
- [ ] 不可能发生
- [x] 可能发生
- [ ] 一定发生
- [ ] 会报错

> 解析：`READ COMMITTED` 每条语句都看最新已提交资料，故可能发生不可重复读。

**3. MySQL InnoDB 默认隔离层级是？**
- [ ] READ UNCOMMITTED
- [ ] READ COMMITTED
- [x] REPEATABLE READ
- [ ] SERIALIZABLE

> 解析：InnoDB 默认 `REPEATABLE READ`，并搭配 next-key lock 抑制幻读。

**4. MVCC 中事务看到的资料版本范囲称为？**
- [x] 快照
- [ ] 分区
- [ ] bloom filter
- [ ] 触发器

> 解析：事务依快照决定哪些版本可见。

**5. PostgreSQL 回收无人可见旧版本的程序是？**
- [x] VACUUM
- [ ] FLUSH
- [ ] COMPACT TABLE
- [ ] RESET

> 解析：`VACUUM` 清理 dead tuples 并更新可见性地图。

**6. 下列哪种做法会让 MVCC 旧版本难以回收？**
- [ ] 短事务及时提交
- [x] 长时间不提交的分析事务
- [ ] 定期 VACUUM
- [ ] 监控事务持续时间

> 解析：老旧快照会让数据库保留大量旧版本。

**7. 避免『两个事务同时扣最后一件库存』可采用？**
- [ ] 提高字体大小
- [x] SERIALIZABLE 或 SELECT ... FOR UPDATE
- [ ] 移除主键
- [ ] 使用 LIKE

> 解析：需要序列化或行锁才能避免遗失更新与超卖。

**8. 隔离层级越高，通常意味着？**
- [ ] 并行度越高、异常越多
- [x] 容许异常越少、.concurrent 水泵越低
- [ ] 不需要索引
- [ ] 自动备份

> 解析：高隔离减少异常但可能增加锁等待或重试。

**9. SERIALIZABLE 下若发生序列化失败，应用程序应？**
- [ ] 忽略错误继续
- [x] 重试该笔事务
- [ ] 永久关闭数据库
- [ ] 删除索引

> 解析：PostgreSQL 等数据库会中止其中一笔事务并要求重试。

**10. 脏读与不可重复读的差别在于？**
- [x] 前者读未提交资料，后者读已提交但同事务内先后不同
- [ ] 两者完全相同
- [ ] 前者只发生在 DELETE
- [ ] 后者只发生在 INSERT

> 解析：关键差别是所读资料是否已 COMMIT。
:::
