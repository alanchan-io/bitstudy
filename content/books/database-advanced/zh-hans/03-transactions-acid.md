---
title: '事务与 ACID：确保资料不出半成品'
order: 3
level: 3
minutes: 24
summary: '用 BEGIN／COMMIT／ROLLBACK 与储存点把多步操作包成不可分割的单位，并逐项理解 ACID。'
---

:::note[📌 本章重点]
转帐扣了款却没入帐，是数据库最不能接受的错误。事务（transaction）就是让一组操作「要么全成功、要么全不作数」的机制。
:::

## 3-1 BEGIN、COMMIT、ROLLBACK 与储存点

事务的三个基本指令：

- `BEGIN`（或 `START TRANSACTION`）：开始一笔事务。
- `COMMIT`：确认送出，所有变更永久生效。
- `ROLLBACK`：放弃事务内的所有变更，回到开始前的状态。
- `SAVEPOINT 名稱`／`ROLLBACK TO 名稱`：在事务内设中途检查点，局部回退而不必放弃整笔事务。

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
-- 檢查餘額無誤後才送出
COMMIT;
```

若第二条 `UPDATE` 失败，执行 `ROLLBACK;`，第一条扣款也会一并撤销，不会留下半成品。

:::warning[⚠️ 常见错误]
不同数据库的默认行为不同：PostgreSQL 每条语句默认都在隐含事务中，SQLite 的 DDL（CREATE TABLE 等）在某些模式会隐含提交。撰写可携程序时，请明确管理事务边界。
:::

:::example[📝 例题 1：用事务包住转帐]
**题目：**从账号 1 转 100 元到账号 2，写出完整事务；若发现账号 2 不存在，要如何取消？

**步骤：**

1. `BEGIN;` 开启事务。
2. 第一条 `UPDATE accounts SET balance = balance - 100 WHERE id = 1;`。
3. 第二条 `UPDATE ... + 100 WHERE id = 2;` 若影响列数为 0，执行 `ROLLBACK;`；皆成功才 `COMMIT;`。

**解答：**以 `BEGIN → 兩條 UPDATE → 檢查 → COMMIT／ROLLBACK` 包住，失败时扣款会被撤销。
:::

:::example[📝 例题 2：使用 SAVEPOINT 局部回退]
**题目：**一笔订单流程先扣库存、再送点数，点数服务可能失败但希望保留扣库存，如何设计？

**步骤：**

1. `BEGIN;` 后先执行扣库存。
2. `SAVEPOINT before_points;` 设检查点。
3. 点​​数失败时 `ROLLBACK TO before_points;` 只撤销点数步骤，接着 `COMMIT;` 保留库存变更（实务上通常会补偿或改为整笔回退）。

**解答：**`SAVEPOINT` 提供事务内的局部回退点；但涉及跨系统一致性时仍须审慎设计补偿。
:::

:::try[🧪 试试看]
在 SQLite 中建立两笔帐户资料，先故意只执行扣款不 COMMIT，另开连线观察是否看不到未送出的变更，再执行 ROLLBACK 验证恢复。
:::

:::key[🔑 名词卡]
**事务（transaction）**：一组视为单一单元的数据库操作。** COMMIT **：永久确认事务内变更。** ROLLBACK **：撤销未送出的事务。** SAVEPOINT **：事务内的命名回退点。
:::

:::quiz[🧠 小测 3-1]
**1. `ROLLBACK` 的效果是？**
- [ ] 送出所有变更
- [x] 撤销本次事务尚未送出的变更
- [ ] 只撤销最后一条 SQL
- [ ] 删除整张表

> 解析：`ROLLBACK` 放弃整笔事务（或回退到指定 SAVEPOINT）。

**2. 哪个指令代表事务内变更已永久生效？**
- [ ] BEGIN
- [ ] SAVEPOINT
- [x] COMMIT
- [ ] PRAGMA

> 解析：`COMMIT` 将事务结果正式写入并对其他连线可见。

**3. `SAVEPOINT` 的用途是？**
- [ ] 建立新数据表
- [x] 在事务内设局部回退点
- [ ] 自动备份数据库
- [ ] 加快 SELECT

> 解析：`ROLLBACK TO savepoint` 只撤销该检查点之后的操作。
:::

## 3-2 ACID 四性质逐项拆解

**ACID** 是事务可靠性的四项保证：

| 字母 | 名称 | 白话意义 |
| --- | --- | --- |
| A | Atomicity 原子性 | 事务内所有操作要嘛全成功、要嘛全撤销 |
| C | Consistency 一致性 | 事务前后都满足数据表的限制（主键、外键、CHECK） |
| I | Isolation 隔离性 | 并行事务彼此不互相看到未送出的中途状态 |
| D | Durability 持久性 | 一旦 COMMIT 成功，即使断电也不该遗失 |

以转帐为例：原子性保证扣款与入帐成对；一致性保证余额不为负（若设 `CHECK (balance >= 0)`）；隔离性保证另一笔查询不会看到「已扣未入」的瞬间；持久性保证 COMMIT 后重启仍在。

:::warning[⚠️ 常见错误]
COMMIT 回传成功不代表「永远不会遗失」：若作业系统或磁碟韧体缓存未落盘（fsync 被关闭），断电仍可能丢资料。正式环境须确认持久化设置（如 PostgreSQL 的 `synchronous_commit`、SQLite 的 `PRAGMA synchronous`）。
:::

:::example[📝 例题 1：把限制与一致性连起来]
**题目：**`accounts` 有 `CHECK (balance >= 0)`，转帐 200 元但账号 1 只有 150 元。数据库如何维持一致性？

**步骤：**

1. `UPDATE` 使 balance = -50，违反 CHECK 限制。
2. 该语句失败；若包在事务内且未捕捉错误就 COMMIT，整笔事务回滚。
3. 账号 1 维持 150、账号 2 未加 200，约束未被破坏。

**解答：**靠 `CHECK` 限制搭配事务回滚，确保一致性不受破坏。
:::

:::example[📝 例题 2：区分原子性与一致性]
**题目：**扣款与入帐都成功送出，但因为没有外键，订单指向了不存在的会员。这主要破坏哪一项？

**步骤：**

1. 原子性没问题：两条操作都完成了。
2. 问题是资料违反了业务应有的参照规则，属一致性。
3. 加上外键可让数据库在主动检查时挡下这种写入。

**解答：**破坏一致性（Consistency）；应以外键或 业务规则 检查把关。
:::

:::try[🧪 试试看]
写出一个示范：把 `accounts.balance` 加上 `CHECK (balance >= 0)`，再于事务中故意超提，观察错误与回滚后资料是否保持原状。
:::

:::key[🔑 名词卡]
**原子性**：事务不可切割。**一致性**：事务后仍满足所有数据库限制。**隔离性**：并行事务互不干扰未送出资料。**持久性**：已送出的变更能对抗故障。
:::

:::quiz[🧠 小测 3-2]
**1. 『要嘛全部成功，要嘛全部撤销』是 ACID 中的？**
- [x] Atomicity
- [ ] Consistency
- [ ] Isolation
- [ ] Durability

> 解析：这是原子性的定义。

**2. 事务送出后，数据库重新启动仍能读到资料，属于？**
- [ ] 原子性
- [ ] 一致性
- [ ] 隔离性
- [x] 持久性

> 解析：持久性保证已 COMMIT 的结果不会因后续故障消失。

**3. `CHECK (balance >= 0)` 主要支援 ACID 中的？**
- [x] 一致性
- [ ] 持久性
- [ ] 隔离性
- [ ] 查询速度

> 解析：限制条件确保状态始终合法，属一致性的一环。
:::

## 3-3 转帐范例：用事务维持一致性

把前两节组合成一份可执行的转帐范本（以 PostgreSQL 为例，搭配 `SELECT ... FOR UPDATE` 锁住两列避免并行竞态）：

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

重点有三：**① 先锁再读余额**、**② 以固定次序加锁**、**③ 明确检查影响列数**。只靠程序语言的 `if (balance >= 100)` 再 `UPDATE`，在两个转帐同时发生时会产生遗失更新（lost update）。

:::example[📝 例题 1：补上影响列数检查]
**题目：**发现 `UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100` 影响 0 列，接下来该怎么做？

**步骤：**

1. 代表余额不足或账号不存在。
2. 不应继续执行入帐，立即 `ROLLBACK;`。
3. 回传「余额不足」给使用者。

**解答：**执行 `ROLLBACK` 并回报失败，避免只入帐不扣款的矛盾。
:::

:::example[📝 例题 2：为什么要固定加锁顺序]
**题目：**事务 A 锁 1 再锁 2，事务 B 锁 2 再锁 1，同时发生时会怎样？

**步骤：**

1. A 持有 1 等 2，B 持有 2 等 1。
2. 形成循环等待，即死锁（deadlock）。
3. 数据库会中止其中一笔事务；若都依 `ORDER BY id` 加锁就不会循环。

**解答：**会发生死锁；统一到「由小到大」的加锁顺序可预防。
:::

:::try[🧪 试试看]
在 SQLite 上以 `BEGIN IMMEDIATE` 重做转帐，并用两个 Python 线程同时转帐，观察是否仍保持总余额不变。
:::

:::key[🔑 名词卡]
**遗失更新（lost update）**：两个事务读到同一旧值，先后覆盖使其中一次更新消失。** FOR UPDATE **：PostgreSQL 在事务内对选取列加排他锁。**影响列数**：SQL 执行后被修改的列数，可用来验证预期。
:::

:::quiz[🧠 小测 3-3]
**1. 直接在程序里 `if balance >= 100` 再 UPDATE，主要风险是？**
- [ ] 语法错误
- [x] 并行时可能发生遗失更新
- [ ] 无法使用主键
- [ ] 一定要排序

> 解析：检查与更新之间若有其他事务介入，判断依据就过期了。

**2. `SELECT ... FOR UPDATE` 的作用是？**
- [ ] 只读不锁
- [x] 在事务内锁住选取列直到事务结束
- [ ] 永久删除列
- [ ] 建立索引

> 解析：它防止其他事务同时修改这些列，必须在事务内使用。

**3. 两笔事务依不同顺序锁定相同两列，可能导致？**
- [ ] 查询变快
- [x] 死锁
- [ ] 自动提交
- [ ] 外键失效

> 解析：循环等待形成死锁，故应依固定顺序加锁。
:::

:::challenge[🔥 挑战题]
设计一个「库存扣减＋建立订单＋记帐」的事务流程：写出完整 SQL 步骤、失败时的回退条件，并说明每一项 ACID 如何被满足；再说明若记帐服务在另一个系统，该如何避免跨系统半成品。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| `BEGIN`／`COMMIT`／`ROLLBACK` | 事务控制 | 内建 | 所有关系型数据库 |
| ZZI47​​ZZ | 事务内局部回退 | 内建 | 多步骤流程 |
| `SELECT ... FOR UPDATE` | 明确锁定选取列 | 内建 | PostgreSQL／MySQL |
| `PRAGMA synchronous` | SQLite 持久化等级 | 内建 | 需要兼顾安全与速度时 |
:::

:::exam[🏆 大测：第 4 章]
**1. 开始一笔事务的 PostgreSQL 指令是？**
- [x] BEGIN / START TRANSACTION
- [ ] START
- [ ] OPEN TRANS
- [ ] INIT DB

> 解析：`BEGIN` 或 `START TRANSACTION` 皆可开始事务。

**2. 放弃目前事务所有未送出变更的指令是？**
- [ ] COMMIT
- [x] ROLLBACK
- [ ] CANCEL
- [ ] DISCARD ALL

> 解析：`ROLLBACK` 撤销事务内变更。

**3. ACID 中的 I 代表？**
- [ ] Index
- [x] Isolation
- [ ] Integrity
- [ ] Insert

> 解析：I 是 Isolation（隔离性）。

**4. COMMIT 之后才对其他连线可见，主要涉及？**
- [x] 原子性与隔离性
- [ ] 字体大小
- [ ] 备份频率
- [ ] 索引顺序

> 解析：事务直到 COMMIT 才一次生效（原子性），期间不对外暴露中途状态（隔离性）。

**5. SAVEPOINT 必须在哪里使用？**
- [ ] 事务之外
- [x] 已开始的事务之内
- [ ] CREATE TABLE 之内
- [ ] SELECT 之后自动

> 解析：SAVEPOINT 是事务内的检查点。

**6. `CHECK (balance >= 0)` 被违反时，数据库会？**
- [ ] 自动扣成 0
- [x] 拒绝该写入
- [ ] 忽略限制
- [ ] 删除 columns

> 解析：限制被违反时语句失败，事务可回滚。

**7. 下列何者最能对抗『已 COMMIT 却因断电遗失』？**
- [ ] 增加 LIMIT
- [x] 确认 fsync／synchronous_commit 等持久化设置
- [ ] 多加索引
- [ ] 关掉外键

> 解析：持久性仰赖成功的落盘策略，不只是 COMMIT 指令本身。

**8. _transfer 函式里先扣款再入帐，中间没有事务，最直接的风险是？**
- [x] 扣款成功但入帐失败，留下不一致
- [ ] 索引变慢
- [ ] 栏位型别改变
- [ ] 查询不能排序

> 解析：缺少原子性会产生半成品 写入。

**9. PostgreSQL 的 `FOR UPDATE` 必须搭配？**
- [x] 事务（BEGIN ... COMMIT）
- [ ] GROUP BY
- [ ] LIKE
- [ ] VIEW

> 解析：行锁在事务结束时释放，因此需在事务内使用。

**10. 为转帐两账号依 id 排序加锁，主要为了？**
- [ ] 让金额变大
- [x] 避免死锁
- [ ] 加速排序
- [ ] 关闭 CHECK

> 解析：固定加锁顺序消除循环等待。
:::
