---
title: 条件筛选与排序
order: 3
level: 2
minutes: 22
summary: '学会用 WHERE 挑出符合条件的数据：比较运算符、AND／OR／NOT、BETWEEN、IN、LIKE、NULL 的处理、CASE 条件判断，以及用 ORDER BY 与 LIMIT 排出正确顺序。'
---

:::note[📌 本章重点]
真实的数据库动辄数十万行，我们很少需要「全部」的数据。本章学会用 `WHERE` 把符合条件的行挑出来，用 `ORDER BY` 排好顺序、`LIMIT` 控制行数，并处理 `NULL` 这个最容易让人出错的值。
:::

## 3-1 用 WHERE 挑选数据

`WHERE` 放在 `FROM` 后面，用来指定「什么条件下的数据才要」：

```sql
SELECT title, price FROM books WHERE price >= 400;
```

意思是：从 `books` 表取出书名与价格，但**只要价格大于或等于 400 的行**。常用的比较运算符有：

| 运算符 | 意思 | 例子 |
| --- | --- | --- |
| `=` | 等于 | `category_id = 2` |
| `<>` 或 `!=` | 不等于 | `status <> 'cancelled'` |
| `>`、`<` | 大于、小于 | `price > 300`、`price < 500` |
| `>=`、`<=` | 大于等于、小于等于 | `stock >= 10` |
| `BETWEEN ... AND ...` | 在某个范围内（含头尾） | `price BETWEEN 300 AND 400` |
| `IN (...)` | 等于清单中的任一个 | `category_id IN (1, 4)` |
| `LIKE '...'` | 文字样式匹配 | `title LIKE '%入門%'` |
| `IS NULL` | 是空值 | `city IS NULL` |

### 文字与日期怎么比较

文字要用单引号包住，完全相符才算：

```sql
SELECT title, author FROM books WHERE author = '陳育德';
```

```text
title                | author
程式設計的第一步     | 陳育德
Python 資料分析入門 | 陳育德
```

日期在 SQLite 中常以 `YYYY-MM-DD` 的文字格式存放（例如 `'2024-01-03'`）。这种格式刚好可以用大小比较，因为「年月日」的排列顺序和字典顺序一致：

```sql
SELECT id, ordered_at, status FROM orders WHERE ordered_at >= '2024-01-01' ORDER BY ordered_at;
```

```text
id | ordered_at | status
10 | 2024-01-03 | completed
11 | 2024-02-14 | pending
12 | 2024-03-09 | completed
13 | 2024-04-22 | completed
14 | 2024-05-05 | cancelled
15 | 2024-06-18 | pending
```

请注意：**日期写成 `YYYY-MM-DD`（补零）才能这样比较**。若写成 `2024-1-3`，字符串比较就会出错。

:::tip[💡 小技巧]
`WHERE` 条件中的字段名称不要加引号（加了会变字符串），但文字值一定要加单引号。判断方式是：这是「字段」还是「内容」？`price` 是字段，`'價格'` 是内容。
:::

:::warning[⚠️ 常见错误]
`SELECT * FROM books WHERE price = '420'` 能不能查到？在 SQLite 中，因为类型宽容，它会成功；但在 MySQL 这类需要转型的数据库可能变慢或行为不同。**数字就写数字**（不加引号），文字才加引号，才是最稳定的写法。
:::

:::example[📝 例题 1：找出 2020 年以前出版的书]
**题目**：请写一句 SQL，列出 `published_year` 小于 2020 的书名与出版年。

**步骤**：

1. 要显示的字段：`title`、`published_year`。
2. 条件：`published_year < 2020`。
3. 数据表：`books`。

**解答**：

```sql
SELECT title, published_year FROM books WHERE published_year < 2020;
```

结果有 4 本书：《深夜書店》（2019）、《海邊的燈塔》（2018）、《居家收納指南》（2019）、《旅行英語速成》（2017）。
:::

:::example[📝 例题 2：找出已取消的订单]
**题目**：列出状态为 `cancelled` 的订单编号与订购日期。

**步骤**：

1. 数据表是 `orders`。
2. 显示字段：`id`、`ordered_at`。
3. 条件：`status = 'cancelled'`（文字值要加单引号）。

**解答**：

```sql
SELECT id, ordered_at FROM orders WHERE status = 'cancelled';
```

结果是订单 5（2023-05-20）与订单 14（2024-05-05）。
:::

:::try[🧪 试试看]
写一句 SQL，找出 `stock`（库存）为 0 的书名与价格。再写一句，找出 `category_id` 不等于 2 的书。
:::

:::key[🔑 名词卡]
**`WHERE`**：条件筛选子句。**比较运算符**：`=`、`<>`、`>`、`<`、`>=`、`<=`。**ISO 日期格式**：`YYYY-MM-DD`，可直接用字符串大小比较。
:::

:::quiz[🧠 小测 3-1]
**1. 想查出「价格大于 400」的书，条件该怎么写？**
- [x] `WHERE price > 400`
- [ ] `WHERE price => 400`
- [ ] `WHERE price > '400'` 最为标准

> 解析：数字直接写，不需加引号；比较运算符是 `>=` 而不是 `=>`。

**2. 在 SQL 中「不等于」可以用哪个运算符？**
- [x] `<>`
- [ ] `==`
- [ ] `=/=`

> 解析：SQL 的不等于写作 `<>`（也可用 `!=`）。

**3. 要查询 `YYYY-MM-DD` 格式的日期字段，下列哪个条件可以找出 2024 年以后的订单？**
- [x] `ordered_at >= '2024-01-01'`
- [ ] `ordered_at >= 2024`
- [ ] `ordered_at LIKE 2024`

> 解析：日期是文字格式，要和相同格式的文字比较：`ordered_at >= '2024-01-01'`。
:::

## 3-2 组合多个条件：AND、OR、NOT

实务上很少只有一个条件。用 `AND`、`OR`、`NOT` 可以把条件组起来：

- `AND`：两个条件都成立才成立。
- `OR`：至少一个成立就成立。
- `NOT`：把结果反过来。

```sql
SELECT title, price FROM books WHERE category_id = 2 AND price < 500;
```

```text
title            | price
程式設計的第一步 | 420
資料庫原理入門   | 480
```

### 括号与优先级

`AND` 的优先级比 `OR` 高——就像乘法比加法先算。以下的写法**不是**你想的那样：

```text
category_id = 1 OR category_id = 4 AND price > 300
```

数据库会先算右半边的 `category_id = 4 AND price > 300`，再和左边用 `OR` 结合。想表达「先选这些分类，再限制价格」一定要加括号：

```sql
SELECT title, price FROM books
WHERE (category_id = 2 OR category_id = 3) AND price >= 450
ORDER BY price;
```

```text
title                | price
創意行銷密碼         | 450
資料庫原理入門       | 480
Python 資料分析入門 | 520
SQL 實戰手冊         | 560
```

### BETWEEN、IN 与 LIKE

`BETWEEN a AND b` 的意思是「介于 a 与 b 之间（含头尾）」：

```sql
SELECT title, price FROM books WHERE price BETWEEN 300 AND 400 ORDER BY price;
```

```text
title          | price
簡單做菜 100 道 | 300
海邊的燈塔     | 320
城市漫遊記     | 350
深夜書店       | 360
小資理財術     | 380
```

`IN (清单)` 等于一连串的 `OR`，写起来更简洁：

```sql
SELECT title FROM books WHERE category_id IN (1, 4) ORDER BY title;
```

`LIKE` 用于文字样式匹配。两个常用符号：`%` 代表「零个或多个字符」，`_` 代表「刚好一个字符」。

```sql
SELECT title FROM books WHERE title LIKE '%入門%';
```

```text
title
資料庫原理入門
Python 資料分析入門
```

| 写法 | 意思 |
| --- | --- |
| `LIKE '王%'` | 以「王」开头 |
| `LIKE '%書店'` | 以「書店」结尾 |
| `LIKE '%入門%'` | 包含「入門」 |
| `LIKE '__書店'` | 两个字加上「書店」（例如「深夜書店」） |

:::tip[💡 小技巧]
多个条件用 `OR`，又不想漏掉重复的数据时，可以用 `IN`；想排除一组值可以用 `NOT IN (1, 2)`。但要注意 `NOT IN` 的清单里如果有 `NULL`，结果会全部查不到（这是 SQL 三值逻辑的陷阱，第 3-3 节会说明）。
:::

:::warning[⚠️ 常见错误]
`WHERE category_id = 1 OR category_id = 4 AND price > 300` 这种没加括号的条件，会因为优先级而产生错误结果。**不确定时一律加括号**，可读性也更好。
:::

:::example[📝 例题 1：加上括号的条件]
**题目**：想找出「文学小说或生活风格」类，而且价格高于 300 的书。请写出 SQL 条件。

**步骤**：

1. 「文学小说」是 `category_id = 1`，「生活风格」是 `category_id = 4` → 用 `OR` 连起来并加括号。
2. 价格高于 300 → `price > 300`。
3. 两个部分用 `AND` 结合。

**解答**：`WHERE (category_id = 1 OR category_id = 4) AND price > 300`。
:::

:::example[📝 例题 2：用 LIKE 找书名]
**题目**：列出所有书名含有「書店」两个字的书。

**步骤**：

1. 文字比对用 `LIKE`。
2. 关键字在字符串中，前后不确定 → 前后都用 `%`。
3. 写成 `WHERE title LIKE '%書店%'`。

**解答**：结果是《深夜書店》。
:::

:::try[🧪 试试看]
写一句 SQL，找出「电脑科技类、库存超过 0」的书；再写一句，找出「2023 年或 2024 年加入」的会员（提示：`joined_at >= '2023-01-01'`）。
:::

:::key[🔑 名词卡]
**`AND`／`OR`／`NOT`**：逻辑运算符。**优先级**：`AND` 先于 `OR`，加括号可改变顺序。**`BETWEEN a AND b`**：含头尾的范围。**`IN`**：符合清单之一。**`LIKE`**：通配符匹配，`%` 任意字符、`_` 单一字符。
:::

:::quiz[🧠 小测 3-2]
**1. 想找出「价格低于 300 **且** 是生活风格类」的书，条件怎么写？**
- [x] `WHERE category_id = 4 AND price < 300`
- [ ] `WHERE category_id = 4 OR price < 300`
- [ ] `WHERE category_id = 4 NOT price < 300`

> 解析：两个条件都必须成立，使用 `AND`。

**2. `price BETWEEN 300 AND 400` 是否包含 300 与 400？**
- [x] 包含头尾
- [ ] 不含头尾
- [ ] 只含 300

> 解析：`BETWEEN` 是闭区间，等于 `price >= 300 AND price <= 400`。

**3. `title LIKE '%入門%'` 会找到什么？**
- [x] 书名中任何位置含有「入門」的书
- [ ] 书名开头是「入門」的书
- [ ] 书名结尾是「入門」的书

> 解析：`%` 代表任意长度的字符，放前面与后面都可以。
:::

## 3-3 处理空值与条件判断

**`NULL` 的意思是「没有值」**，例如新会员的 `city` 字段还没填。它不是空字符串 `''`，也不是数字 0。`NULL` 和任何值比较的结果都**不是真也不是假，而是「未知」**。

```sql
SELECT name, city FROM customers WHERE city IS NULL;
```

```text
name   | city
吳俊宏 | NULL
```

想找「不是空值」的数据，要用 `IS NOT NULL`：

```sql
SELECT name, city FROM customers WHERE city IS NOT NULL;
```

以下两种写法是**错的**，查不到数据：

```text
WHERE city = NULL      -- 永遠是「未知」，不會成立
WHERE city <> NULL     -- 同樣不會成立
```

### COALESCE：把 NULL 换成看得懂的内容

`COALESCE(字段, 替代值)` 会返回第一个不是 `NULL` 的值。很适合用在显示时：

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers ORDER BY id;
```

```text
name   | city
王小明 | 台北
林雅婷 | 台中
陳志明 | 高雄
黃美華 | 台北
張家豪 | 台中
李心怡 | 台南
吳俊宏 | 未填
郭佩君 | 台北
曾建國 | 台中
```

`IFNULL(字段, 替代值)` 在 SQLite 与 MySQL 也能用，效果相同（SQL Server 叫 `ISNULL`，PostgreSQL 是 `COALESCE`）。

### CASE：在查询里套用 if...else

`CASE WHEN ... THEN ... ELSE ... END` 可以根据条件产生不同结果。例如把价格分成三级：

```sql
SELECT title, price,
  CASE
    WHEN price >= 500 THEN '高'
    WHEN price >= 350 THEN '中'
    ELSE '低'
  END AS level
FROM books;
```

```text
title                | price | level
程式設計的第一步     | 420   | 中
SQL 實戰手冊         | 560   | 高
資料庫原理入門       | 480   | 中
深夜書店             | 360   | 中
海邊的燈塔           | 320   | 低
城市漫遊記           | 350   | 中
小資理財術           | 380   | 中
創意行銷密碼         | 450   | 中
簡單做菜 100 道      | 300   | 低
居家收納指南         | 280   | 低
Python 資料分析入門 | 520   | 高
旅行英語速成         | 260   | 低
```

`CASE` 会**从上往下**检查 `WHEN`，条件成立就返回那一个 `THEN`，后面的就不再检查。所以 `WHEN` 的顺序很重要：如果先写 `price >= 350`，那 560 元的书也会被判成「中」。

:::tip[💡 小技巧]
判断式只要找出「成立的第一个」，因此 `CASE` 的条件由**严格到宽松**排列（先 `>= 500`、再 `>= 350`、最后 `ELSE`）才不会被前面的条件拦截。
:::

:::warning[⚠️ 常见错误]
`WHERE city = NULL` 与 `WHERE city <> NULL` 都查不到任何数据；请改成 `IS NULL`／`IS NOT NULL`。另外，`''`（空字符串）不是 `NULL`，用 `WHERE city = ''` 会查到的是「有值但是空字符串」的数据，两者不可混用。
:::

:::example[📝 例题 1：用 COALESCE 补上默认文字]
**题目**：列出所有会员姓名与城市，城市没填的显示为「未填」。

**步骤**：

1. 字段是 `name` 与 `city`。
2. 城市可能是 `NULL`，用 `COALESCE(city, '未填')` 取代。
3. 取别名 `city` 方便阅读。

**解答**：

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers;
```
:::

:::example[📝 例题 2：用 CASE 替库存分级]
**题目**：请写出 SQL，显示书名与库存状态：库存 0 显示「缺貨」、1 到 10 显示「偏低」、其他显示「充足」。

**步骤**：

1. 先判断最严格的情况：`WHEN stock = 0 THEN '缺貨'`。
2. 再判断 `WHEN stock <= 10 THEN '偏低'`。
3. 剩下的用 `ELSE '充足'`。

**解答**：

```sql
SELECT title, stock,
  CASE
    WHEN stock = 0 THEN '缺貨'
    WHEN stock <= 10 THEN '偏低'
    ELSE '充足'
  END AS stock_status
FROM books;
```
:::

:::try[🧪 试试看]
用 `CASE` 写一句 SQL，把订单状态 `completed` 显示为「完成」、`pending` 显示为「处理中」、其他显示「其他」。再体会看看：如果没有 `ELSE`，不符合的行会得到什么（提示：是 `NULL`）。
:::

:::key[🔑 名词卡]
**`NULL`**：没有值，与 0、空字符串不同。**`IS NULL`／`IS NOT NULL`**：判断空值的正确写法。**`COALESCE`**：取第一个非空值。**`CASE`**：条件判断运算式。
:::

:::quiz[🧠 小测 3-3]
**1. 要查出 `city` 字段为空值的会员，正确条件是？**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = ''`

> 解析：`NULL` 只能用 `IS NULL` 判断；`= NULL` 的结果永远是「未知」。

**2. `COALESCE(city, '未填')` 的用途是什么？**
- [x] `city` 是 NULL 时显示「未填」，否则显示原本的值
- [ ] 把所有的城市改成「未填」
- [ ] 删除 `city` 为 NULL 的行

> 解析：`COALESCE` 返回第一个不是 NULL 的值，适合补默认显示文字。

**3. `CASE` 运算式中，如果没有任何 `WHEN` 成立且没有 `ELSE`，结果是什么？**
- [x] NULL
- [ ] 0
- [ ] 会出错，查询失败

> 解析：没有 `ELSE` 时，全部条件都不符合的行会得到 `NULL`。
:::

## 3-4 排序与限制：ORDER BY 与 LIMIT

数据库返回的行没有保证顺序。要让结果依某字段排列，就用 `ORDER BY`：

```sql
SELECT title, price FROM books ORDER BY price DESC;
```

- `ASC`：由小到大（默认，可以省略）。
- `DESC`：由大到小。

可以同时指定多个字段，会先依第一个字段排，遇到相同值时才看第二个：

```sql
SELECT title, price FROM books ORDER BY price DESC, title LIMIT 5;
```

```text
title                | price
SQL 實戰手冊         | 560
Python 資料分析入門 | 520
資料庫原理入門       | 480
創意行銷密碼         | 450
程式設計的第一步     | 420
```

### NULL 排在哪里？

`ORDER BY city` 时，`NULL` 排最前面（SQLite 的行为）：

```sql
SELECT name, city FROM customers ORDER BY city, name;
```

```text
name   | city
吳俊宏 | NULL
張家豪 | 台中
曾建國 | 台中
林雅婷 | 台中
王小明 | 台北
郭佩君 | 台北
黃美華 | 台北
李心怡 | 台南
陳志明 | 高雄
```

不同数据库的行为不完全相同（MySQL 依 ASC／DESC 把 NULL 当最小值或最大值，PostgreSQL 默认把 NULL 当最大值），所以重要查询最好用 `ORDER BY city IS NULL, city` 之类的写法明确控制（SQLite 与 MySQL 支持这种布尔排序）。

### 分页：LIMIT 与 OFFSET

`LIMIT 3` 取前 3 行，`OFFSET 3` 跳过前 3 行。两个合起来就是「分页」：

```sql
SELECT title, price FROM books ORDER BY price DESC LIMIT 3 OFFSET 3;
```

```text
title          | price
創意行銷密碼   | 450
程式設計的第一步 | 420
小資理財術     | 380
```

第 1 页（`LIMIT 3 OFFSET 0`）是前三名，第 2 页（`OFFSET 3`）就是第 4 到第 6 名。`OFFSET` 的数字等于「前面几页的行数相加」。

:::tip[💡 小技巧]
排序时如果可能遇到相同值，最好加第二个排序字段（例如 `ORDER BY price DESC, id`），结果才会稳定、可预期；分页时尤其重要，否则下一页可能出现重复或漏掉的行。
:::

:::warning[⚠️ 常见错误]
`SELECT * FROM books LIMIT 10;` 不是「最贵的 10 本」，只是随机取前 10 行。要排序一定要写 `ORDER BY`，而且 `ORDER BY` 一定放在 `LIMIT` 之前。另一个常见错误是把 `LIMIT` 误当成 `OFFSET` 用：`LIMIT 10, 3`（MySQL 的写法）意思不同，标准 SQL 请用 `LIMIT ... OFFSET ...`。
:::

:::example[📝 例题 1：找出库存最多的前三本书]
**题目**：依库存由高到低排列，列出前三本书的书名与库存。

**步骤**：

1. 显示 `title`、`stock`。
2. 依 `stock` 由大到小 → `ORDER BY stock DESC`。
3. 只取前三行 → `LIMIT 3`。

**解答**：

```sql
SELECT title, stock FROM books ORDER BY stock DESC LIMIT 3;
```

结果依序是《旅行英語速成》（40）、《簡單做菜 100 道》（30）、《深夜書店》（25）。
:::

:::example[📝 例题 2：第二页的数据]
**题目**：书店网页每页显示 5 本书，依书名排序。请问第二页显示哪 5 本书？

**步骤**：

1. 第二页要跳过第一页的 5 行 → `OFFSET 5`。
2. 每页取 5 行 → `LIMIT 5`。
3. 依书名排序 → `ORDER BY title`。

**解答**：

```sql
SELECT title FROM books ORDER BY title LIMIT 5 OFFSET 5;
```
:::

:::try[🧪 试试看]
写一句 SQL，依加入日期由新到旧列出前 4 位会员的姓名与 `joined_at`。再想一想：如果想把排序反过来，要改哪一个字？
:::

:::key[🔑 名词卡]
**`ORDER BY`**：排序子句，`ASC` 递增、`DESC` 递减。**多列排序**：先依第一列，相同值再依第二列。**`LIMIT`**：取几行。**`OFFSET`**：跳过几行。**分页**：`LIMIT ... OFFSET ...` 的组合。
:::

:::quiz[🧠 小测 3-4]
**1. 想把书籍依价格由高到低排序，正确写法是？**
- [x] `ORDER BY price DESC`
- [ ] `ORDER BY price ASC`
- [ ] `SORT BY price HIGH`

> 解析：由大到小是 `DESC`（递减）；`ASC` 是由小到大。

**2. 下列哪一句会取出「价格第 4 到第 6 贵」的书？**
- [x] `ORDER BY price DESC LIMIT 3 OFFSET 3`
- [ ] `ORDER BY price DESC LIMIT 6`
- [ ] `ORDER BY price ASC LIMIT 3 OFFSET 6`

> 解析：先排序，再跳过前 3 行、取 3 行，就是第 4～6 名。

**3. 关于 `ORDER BY`，下列何者正确？**
- [x] 可以同时指定多个字段，例如 `ORDER BY price DESC, title`
- [ ] 一定要放在 `WHERE` 前面
- [ ] 一次只能排序一个字段

> 解析：多列排序用逗号分隔；`ORDER BY` 放在 `WHERE` 之后、`LIMIT` 之前。
:::

:::challenge[🔥 挑战题]
书店要发送「久未回头」的提醒信：找出 2024 年以前加入、而且城市不是「台北」的会员，依加入日期由早到晚排列，并用 `CASE` 把城市显示为「外县市（城市）」。请写出完整的 SQL（提示：`city IS NULL` 的人不算台北，记得处理）。
:::

:::exam[🏆 大测：第 3 章]
**1. 要找出 `price` 大于 400 的书，用哪个条件？**
- [x] `WHERE price > 400`
- [ ] `WHERE price >= 400`（这会包含 400）
- [ ] `WHERE price GT 400`

> 解析：大于用 `>`；`>=` 会包含等于 400 的行。

**2. `AND` 与 `OR` 混用时，哪一个运算符优先？**
- [x] `AND`
- [ ] `OR`
- [ ] 依写的前后顺序

> 解析：和乘法先于加法一样，`AND` 先于 `OR`；要改变顺序需加括号。

**3. 想找出 `city` 字段为 NULL 的会员，条件是？**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = 'NULL'`

> 解析：判断空值必须用 `IS NULL`，`= NULL` 永远不成立。

**4. 下列哪一句能找出「书名以『深夜』开头」的书？**
- [x] `WHERE title LIKE '深夜%'`
- [ ] `WHERE title LIKE '%深夜'`
- [ ] `WHERE title = '深夜'`

> 解析：`%` 放在后面表示「后面接任意字符」，即开头符合。

**5. `price BETWEEN 300 AND 400` 等于下列哪一个条件？**
- [x] `price >= 300 AND price <= 400`
- [ ] `price > 300 AND price < 400`
- [ ] `price >= 300 OR price <= 400`

> 解析：`BETWEEN` 包含头尾，等于 `>=` 与 `<=` 的组合，前提是两个条件都要成立（AND）。

**6. `COALESCE(city, '未填')` 当 `city` 是 `'台北'` 时，结果是？**
- [x] 台北
- [ ] 未填
- [ ] NULL

> 解析：`COALESCE` 返回第一个非 NULL 的值，这里 `city` 有值，直接返回。

**7. 哪一句能正确地依库存由多到少排列，只取前 3 行？**
- [x] `SELECT title FROM books ORDER BY stock DESC LIMIT 3;`
- [ ] `SELECT title FROM books LIMIT 3 ORDER BY stock DESC;`
- [ ] `SELECT title FROM books ORDER BY stock ASC LIMIT 3;`

> 解析：`ORDER BY` 必须在 `LIMIT` 之前；由多到少用 `DESC`。

**8. `LIMIT 5 OFFSET 10` 的意思是什么？**
- [x] 跳过前 10 行，取之后的 5 行
- [ ] 取第 5 到第 10 行
- [ ] 取前 10 行中的 5 行

> 解析：`OFFSET` 是「先跳过几行」，`LIMIT` 是「再取几行」。

**9. 在 SQLite 中 `ORDER BY city` 时，`NULL` 会排在哪里？**
- [x] 最前面
- [ ] 最后面
- [ ] 会被自动删除

> 解析：SQLite 将 NULL 视为最小值，ASC 排序时排在最前面；其他数据库可能不同。

**10. 想把查询结果的字段改名为 `price_level`，且依价格分级，应该用哪一个运算式？**
- [x] `CASE WHEN price >= 500 THEN '高' ELSE '低' END AS price_level`
- [ ] `COALESCE(price, 'price_level')`
- [ ] `price AS price_level = CASE END`

> 解析：分级需要条件判断，用 `CASE ... WHEN ... THEN ... ELSE ... END`，再用 `AS` 取别名。
:::
