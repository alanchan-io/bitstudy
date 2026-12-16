---
title: 建立資料表與寫入資料
order: 2
level: 2
minutes: 22
summary: '學會用 CREATE TABLE 建立資料表與選擇資料型別，用 INSERT 寫入資料，用 SELECT 取出並整理欄位，並完成本書「書香書店」範例資料庫的建置。'
---

:::note[📌 本章重點]
資料庫的第一件事，就是把資料裝進去。本章會學會三種最基本的指令：`CREATE TABLE`（建立資料表）、`INSERT`（新增資料）、`SELECT`（查詢資料），並在最後建好本書從頭用到尾的「書香書店」資料庫。
:::

## 2-1 建立資料表：CREATE TABLE 與資料型別

在放資料之前，要先告訴資料庫「這張表有哪些欄位、每個欄位放什麼樣子的資料」。這就叫**建立資料表**，指令是 `CREATE TABLE`：

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  published_year INTEGER
);
```

這段指令的意思可以一行一行讀：

| 寫法 | 意思 |
| --- | --- |
| `CREATE TABLE categories (` | 建立一張叫做 `categories` 的資料表 |
| `id INTEGER PRIMARY KEY` | `id` 欄位放整數，而且是主鍵（自動編號） |
| `name TEXT NOT NULL` | `name` 欄位放文字，而且不能沒有填值 |
| `DEFAULT 0` | 若新增資料時沒有填這個欄位，就自動填 0 |
| `);` | 結束這句指令 |

### 資料型別

SQLite 常用的資料型別只有五種，非常簡單：

| 型別 | 放什麼 | 例子 |
| --- | --- | --- |
| `INTEGER` | 整數 | 價格、庫存、年份、編號 |
| `TEXT` | 文字（字串） | 書名、姓名、日期文字 |
| `REAL` | 小數 | 平均分數、重量 |
| `NUMERIC` | 精確的十進位數字 | 金額（避免浮點誤差） |
| `BLOB` | 二進位資料（圖片、檔案內容） | 較少使用 |

其他資料庫會用不同的型別名稱（例如 MySQL 的 `VARCHAR(100)`、`INT`、`DECIMAL(10,2)`，PostgreSQL 的 `text`、`integer`、`numeric`），但概念相通。**SQLite 對型別相當寬容**：即使某欄位宣告為 `INTEGER`，不小心塞進文字也不會馬上報錯，這是 SQLite 的特色，所以我們更要靠約束與檢查來確保資料正確。

### 約束（constraint）

約束是「這個欄位的資料必須遵守的規則」，常見的有：

| 約束 | 作用 | 例子 |
| --- | --- | --- |
| `PRIMARY KEY` | 唯一識別，不能重複 | `id INTEGER PRIMARY KEY` |
| `NOT NULL` | 禁止空值 | `title TEXT NOT NULL` |
| `UNIQUE` | 不允許重複值 | `email TEXT NOT NULL UNIQUE` |
| `DEFAULT` | 沒填時自動給預設值 | `stock INTEGER NOT NULL DEFAULT 0` |
| `CHECK` | 自行定義條件 | `price INTEGER NOT NULL CHECK (price > 0)` |
| `REFERENCES` | 外鍵，指向另一張表 | `category_id INTEGER REFERENCES categories(id)` |

:::tip[💡 小技巧]
`CREATE TABLE IF NOT EXISTS books (...)` 的意思是「如果這張表還不存在才建立」。在重複執行的腳本裡加上這一句，就不會因為「資料表已存在」而中斷。
:::

:::warning[⚠️ 常見錯誤]
欄位名稱不要用空格或中文句子，建議用英文小寫加上底線（例如 `published_year`）。如果一定要用語義特殊的名字，在標準 SQL 中需加雙引號 `"title"`；為了避免麻煩，請一律使用簡單的英文欄位名。
:::

:::example[📝 例題 1：選出適當的資料型別]
**題目**：請替下列欄位選出最適合的資料型別：① 書名 ② 庫存數量 ③ 平均分數（例如 4.5） ④ 出版年份。

**步驟**：

1. 書名是一串文字 → `TEXT`。
2. 庫存是整數，例如 12、0 → `INTEGER`。
3. 平均分數有小數點 → `REAL`。
4. 出版年份是整數（2023）→ `INTEGER`。

**解答**：① `TEXT` ② `INTEGER` ③ `REAL` ④ `INTEGER`。
:::

:::example[📝 例題 2：加上適當的約束]
**題目**：`members`（會員）資料表有 `id`、`name`、`email` 三個欄位。請寫出建立這張表的 SQL，並要求：`id` 自動編號且為主鍵、`name` 不能空白、`email` 不能重複。

**步驟**：

1. 主鍵與自動編號：`id INTEGER PRIMARY KEY`。
2. `name` 不能空白：`name TEXT NOT NULL`。
3. `email` 不能重複：`email TEXT NOT NULL UNIQUE`。

**解答**：

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
```
:::

:::try[🧪 試試看]
在自己的資料庫建立一張 `students` 表，包含 `id`（主鍵）、`name`（必填）、`score`（小數，預設 0）。建立後到資料庫的「資料庫結構」分頁確認欄位是否正確。
:::

:::key[🔑 名詞卡]
**`CREATE TABLE`**：建立資料表。**資料型別**：`INTEGER`（整數）、`TEXT`（文字）、`REAL`（小數）、`NUMERIC`（精確數值）、`BLOB`（二進位）。**約束（constraint）**：資料必須遵守的規則，如 `NOT NULL`、`UNIQUE`、`CHECK`、`DEFAULT`。
:::

:::quiz[🧠 小測 2-1]
**1. 想存放「商品價格（整數新臺幣）」，哪個資料型別最適合？**
- [x] INTEGER
- [ ] TEXT
- [ ] BLOB

> 解析：價格是整數，用 `INTEGER`；若要存有分毫的角度則可改用 `REAL` 或 `NUMERIC`。

**2. 想要讓欄位「不能是空值」，要加哪一個約束？**
- [x] NOT NULL
- [ ] UNIQUE
- [ ] DEFAULT

> 解析：`NOT NULL` 規定新增或修改資料時，該欄位一定要有值。

**3. 下列哪一個寫法可以「不重複地辨識每一筆資料」？**
- [x] `id INTEGER PRIMARY KEY`
- [ ] `name TEXT NOT NULL`
- [ ] `price INTEGER DEFAULT 0`

> 解析：主鍵是每列的唯一識別；`NOT NULL` 與 `DEFAULT` 只管值能不能空、沒填時給什麼。
:::

## 2-2 新增資料：INSERT

資料表建好後是空的。要放資料進來，用 `INSERT INTO`：

```sql
INSERT INTO categories (id, name) VALUES (1, '文學小說');
```

讀法是：「把 `id` 為 1、`name` 為 `'文學小說'` 的一列，插入 `categories` 表。」也可以一次插入多列，用逗號分隔。把剩下的三個分類一次補齊：

```sql
INSERT INTO categories (id, name) VALUES
  (2, '電腦科技'),
  (3, '商業理財'),
  (4, '生活風格');
```

接著把書店的書籍資料也放進來：

```sql
INSERT INTO books (id, title, author, price, stock, published_year) VALUES
  (1, '程式設計的第一步', '陳育德', 420, 12, 2021),
  (2, 'SQL 實戰手冊', '林佳蓉', 560, 8, 2022),
  (3, '資料庫原理入門', '黃建宏', 480, 0, 2020),
  (4, '深夜書店', '吳佩珊', 360, 25, 2019),
  (5, '海邊的燈塔', '張志豪', 320, 15, 2018),
  (6, '城市漫遊記', '李美玲', 350, 6, 2023),
  (7, '小資理財術', '王俊傑', 380, 18, 2022),
  (8, '創意行銷密碼', '蔡欣怡', 450, 5, 2021),
  (9, '簡單做菜 100 道', '許淑芬', 300, 30, 2020),
  (10, '居家收納指南', '鄭文華', 280, 0, 2019),
  (11, 'Python 資料分析入門', '陳育德', 520, 9, 2023),
  (12, '旅行英語速成', '劉雅婷', 260, 40, 2017);
```

### 欄位名稱一定要寫嗎？

可以省略。例如 `INSERT INTO categories VALUES (5, '旅遊');` 會依資料表的欄位順序填入。但**強烈建議寫出欄位名稱**：如果日後在資料表中間新增了欄位，沒寫欄位名稱的寫法就會錯位，造成難以發現的錯誤。

如果某一欄有預設值或允許空值（沒有加 `NOT NULL`），可以略過不填，資料庫會自動填預設值或 `NULL`：

```sql
INSERT INTO books (id, title, author, price) VALUES (13, '時間管理入門', '廖美琪', 330);
```

這一列沒有填 `stock` 與 `published_year`：`stock` 得到預設值 `0`，`published_year` 得到 `NULL`（代表「不知道」）。

:::tip[💡 小技巧]
`INSERT` 之後馬上用 `SELECT * FROM 表名;` 確認結果，是很好的習慣。若寫錯，可以用 `DELETE` 刪掉那一列重來（第 7 章會教），不必把整個資料庫砍掉重建。
:::

:::warning[⚠️ 常見錯誤]
常見的插入錯誤：

1. **欄位數與值數不一致**：寫了 6 個欄位名稱卻只給 5 個值，會出現 `table books has 6 columns but 5 values were supplied`。
2. **忘了主鍵造成重複**：再執行一次相同的 `INSERT`，若 `id` 已存在會出錯 `UNIQUE constraint failed: categories.id`。
3. **文字忘了加單引號**：`VALUES (1, 文學小說)` 會被當成欄位名稱而報錯。
4. **以為 `NULL` 和 `0` 一樣**：`NULL` 是「沒有值」，`0` 是數字零，兩者不同（第 3 章會細談）。
:::

:::example[📝 例題 1：寫出一句 INSERT]
**題目**：請寫出把一本書插入 `books` 表的 SQL：`id = 14`、書名 `資料結構入門`、作者 `林志偉`、價格 `450`、庫存 `7`、出版年 `2022`。

**步驟**：

1. 先寫指令：`INSERT INTO books (`。
2. 列出六個欄位：`id, title, author, price, stock, published_year`。
3. 依序填入值：數字直接寫，文字用單引號包住。

**解答**：

```sql
INSERT INTO books (id, title, author, price, stock, published_year)
VALUES (14, '資料結構入門', '林志偉', 450, 7, 2022);
```
:::

:::example[📝 例題 2：找出 INSERT 的錯誤]
**題目**：阿華寫了這句：
`INSERT INTO categories (id, name) VALUES (4, 生活風格);`
執行後出現 `no column named 生活風格`。錯在哪裡？

**步驟**：

1. 錯誤訊息說找不到叫做「生活風格」的欄位。
2. 原因是文字沒有加單引號，資料庫把 `生活風格` 當成欄位名稱。
3. 加上單引號：`'生活風格'`。

**解答**：文字值要用單引號包住，應寫成 `VALUES (4, '生活風格')`。
:::

:::try[🧪 試試看]
新增一本自己的書進 `books` 表（`id` 用 14），`stock` 與 `published_year` 先不填，再查表看看這兩欄變成什麼值。
:::

:::key[🔑 名詞卡]
**`INSERT INTO ... VALUES`**：新增資料列。**略過欄位**：有預設值或允許空值的欄位可以不填。**`NULL`**：沒有值，和數字 0、空字串 `''` 不同。
:::

:::quiz[🧠 小測 2-2]
**1. 想新增一筆客戶資料，下列哪一句正確？**
- [x] `INSERT INTO customers (name, email) VALUES ('王小明', 'ming@example.com');`
- [ ] `INSERT customers VALUES '王小明'`
- [ ] `ADD INTO customers (name) VALUES (王小明);`

> 解析：指令是 `INSERT INTO 表名 (欄位...) VALUES (值...)`，文字値要用單引號包住。

**2. `INSERT` 時欄位有預設值（`DEFAULT 0`），而且沒填，那一欄會得到什麼？**
- [x] 0
- [ ] 一定會出錯
- [ ] 文字 '0'

> 解析：有 `DEFAULT` 的欄位，沒填時自動帶入預設值。

**3. 某欄位沒有 `NOT NULL` 也沒有 `DEFAULT`，新增資料時不填，會得到什麼？**
- [x] NULL
- [ ] 0
- [ ] 空字串

> 解析：未填且沒有預設值時，資料庫填入 `NULL`，表示「沒有值」。
:::

## 2-3 查詢資料：SELECT 的基本用法

`SELECT` 是最常用的 SQL 指令。最基本的寫法是 `SELECT 欄位 FROM 資料表;`。

```sql
SELECT id, title, price FROM books;
```

結果會是一張如表：

```text
id | title            | price
1  | 程式設計的第一步 | 420
2  | SQL 實戰手冊     | 560
3  | 資料庫原理入門   | 480
...（共 13 列，依資料表內的順序顯示）
```

如果只想看前幾列，可以用 `LIMIT`：

```sql
SELECT id, title, price FROM books LIMIT 5;
```

```text
id | title            | price
1  | 程式設計的第一步 | 420
2  | SQL 實戰手冊     | 560
3  | 資料庫原理入門   | 480
4  | 深夜書店         | 360
5  | 海邊的燈塔       | 320
```

### 欄位別名：AS

查詢結果的欄位名稱可以自己取，方便閱讀，這叫**別名**：

```sql
SELECT title AS book_title, author AS writer FROM books LIMIT 3;
```

```text
book_title       | writer
程式設計的第一步 | 陳育德
SQL 實戰手冊     | 林佳蓉
資料庫原理入門   | 黃建宏
```

### 計算欄位

`SELECT` 的欄位不只能列出原本的欄位，也可以直接做計算：

```sql
SELECT title, price, price * 0.9 AS sale_price
FROM books
WHERE price >= 400
ORDER BY price DESC;
```

這段查詢用到還沒正式教的 `WHERE` 與 `ORDER BY`（第 3 章會詳細說明），意思只是「只挑出價格 400 以上的書，並由貴到便宜排序」。結果如下：

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 504.0
Python 資料分析入門 | 520   | 468.0
資料庫原理入門       | 480   | 432.0
創意行銷密碼         | 450   | 405.0
程式設計的第一步     | 420   | 378.0
```

### DISTINCT：去掉重複的值

想知道資料庫裡有「哪些出版年份」時，用 `DISTINCT` 去掉重複：

```sql
SELECT DISTINCT published_year FROM books ORDER BY published_year;
```

```text
published_year
2017
2018
2019
2020
2021
2022
2023
```

`books` 裡有 12 本書，但出版年份只有 7 種，所以結果只有七列。

:::tip[💡 小技巧]
`SELECT *` 很方便，但在正式的工作環境最好**只列出需要的欄位**：除了省讀取量，也能避免資料表增減欄位時程式突然壞掉。
:::

:::warning[⚠️ 常見錯誤]
`LIMIT` 只是限制「顯示幾列」，**不會自動排序**。沒有指定順序時，資料庫回傳的順序不保證固定；想要「前 3 名」一定要搭配 `ORDER BY`（第 3 章會教）。
:::

:::example[📝 例題 1：用 DISTINCT 找出所有出版年份]
**題目**：`books` 表有 `published_year` 欄位。寫一句 SQL，列出書店裡有哪些出版年份（不要重複），由早到晚排序。

**步驟**：

1. 只要看出版年份 → `SELECT published_year FROM books`。
2. 出版年份會重複出現很多次 → 加 `DISTINCT`。
3. 排序：`ORDER BY published_year`。

**解答**：

```sql
SELECT DISTINCT published_year FROM books ORDER BY published_year;
```

結果為 2017 到 2023 共七個年份。
:::

:::example[📝 例題 2：算出打折後的價格]
**題目**：書店要把所有書籍打八折。請寫一句 SQL，顯示書名、原價與打折後的價格（欄位名稱取為 `sale_price`），只顯示前 3 列。

**步驟**：

1. 欄位是 `title`、`price`，加上計算欄位 `price * 0.8 AS sale_price`。
2. 從 `books` 取得資料。
3. 限制前 3 列：`LIMIT 3`。

**解答**：

```sql
SELECT title, price, price * 0.8 AS sale_price FROM books LIMIT 3;
```
:::

:::try[🧪 試試看]
寫一句 SQL，顯示 `books` 表中所有的 `title` 與 `published_year`，只取前 4 列，並把欄位名取成中文友好的英文別名（例如 `year`）。
:::

:::key[🔑 名詞卡]
**`SELECT`**：查詢資料。**`AS`**：欄位別名。**`DISTINCT`**：去除重複。**`LIMIT`**：限制回傳的列數。**計算欄位**：把運算式放在 `SELECT` 中，直接算出新欄位。
:::

:::quiz[🧠 小測 2-3]
**1. 想在結果中只顯示「書名」與「價格」兩個欄位，要怎麼寫？**
- [x] `SELECT title, price FROM books;`
- [ ] `SELECT * FROM books;`
- [ ] `SELECT books FROM title, price;`

> 解析：`SELECT` 後面列出欄位名稱即可；`SELECT *` 會顯示全部欄位。

**2. `SELECT DISTINCT published_year FROM books;` 的用途是什麼？**
- [x] 列出不重複的出版年份
- [ ] 顯示出版年份的總數
- [ ] 依出版年份排序

> 解析：`DISTINCT` 去掉重複值；要知道總數要用 `COUNT(DISTINCT ...)`（第 4 章）。

**3. 關於 `LIMIT 5`，下列敘述何者正確？**
- [x] 只會回傳最多 5 列，但不保證是哪 5 列
- [ ] 一定會回傳價格最高的 5 本書
- [ ] 只能用在 `WHERE` 後面

> 解析：`LIMIT` 只限制列數；內容與順序要用 `WHERE` 與 `ORDER BY` 控制。
:::

## 2-4 修改表結構、刪除與建好完整範例資料庫

資料表建好之後，還是可能需要調整：加一個欄位、改個名字，甚至整張表刪掉。這些屬於 DDL。

### 新增欄位：ALTER TABLE ... ADD COLUMN

```sql
ALTER TABLE books ADD COLUMN isbn TEXT;
```

這句會在所有既有的書籍資料中新增一個 `isbn` 欄位，既有的列會自動填入 `NULL`。想移除欄位則用 `DROP COLUMN`（SQLite 3.35 以上支援）：

```sql
ALTER TABLE books DROP COLUMN isbn;
```

### 刪除資料表：DROP TABLE

```sql
CREATE TABLE temp_demo (id INTEGER PRIMARY KEY, note TEXT);
DROP TABLE temp_demo;
```

`DROP TABLE` 會把**整張表的結構與資料一起**刪除，且通常無法復原，執行前一定要確認。若只想清空資料而保留結構，用 `DELETE FROM 表名;`（第 7 章）。

### 查看資料庫裡有哪些表

在 SQLite 中，所有資料表的名稱都記在 `sqlite_master`：

```sql
SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;
```

```text
name
books
categories
```

（本章只建了兩張表，所以只列出兩個。）

### 建立完整的「書香書店」資料庫

最後，把本書從第 3 章開始要用的五張表與資料一次建好。請在 DB Browser for SQLite 開一個新的資料庫檔案（例如 `bookstore.db`），把下面整段複製進去執行：

```sql
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id),
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  published_year INTEGER
);

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  city TEXT,
  joined_at TEXT NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  ordered_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  book_id INTEGER NOT NULL REFERENCES books(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price INTEGER NOT NULL
);

INSERT INTO categories (id, name) VALUES
  (1, '文學小說'),
  (2, '電腦科技'),
  (3, '商業理財'),
  (4, '生活風格');

INSERT INTO books (id, title, author, category_id, price, stock, published_year) VALUES
  (1, '程式設計的第一步', '陳育德', 2, 420, 12, 2021),
  (2, 'SQL 實戰手冊', '林佳蓉', 2, 560, 8, 2022),
  (3, '資料庫原理入門', '黃建宏', 2, 480, 0, 2020),
  (4, '深夜書店', '吳佩珊', 1, 360, 25, 2019),
  (5, '海邊的燈塔', '張志豪', 1, 320, 15, 2018),
  (6, '城市漫遊記', '李美玲', 1, 350, 6, 2023),
  (7, '小資理財術', '王俊傑', 3, 380, 18, 2022),
  (8, '創意行銷密碼', '蔡欣怡', 3, 450, 5, 2021),
  (9, '簡單做菜 100 道', '許淑芬', 4, 300, 30, 2020),
  (10, '居家收納指南', '鄭文華', 4, 280, 0, 2019),
  (11, 'Python 資料分析入門', '陳育德', 2, 520, 9, 2023),
  (12, '旅行英語速成', '劉雅婷', 1, 260, 40, 2017);

INSERT INTO customers (id, name, email, city, joined_at) VALUES
  (1, '王小明', 'ming@example.com', '台北', '2022-01-15'),
  (2, '林雅婷', 'yating@example.com', '台中', '2022-03-22'),
  (3, '陳志明', 'zhiming@example.com', '高雄', '2022-07-01'),
  (4, '黃美華', 'meihua@example.com', '台北', '2023-02-11'),
  (5, '張家豪', 'jiahao@example.com', '台中', '2023-05-30'),
  (6, '李心怡', 'xinyi@example.com', '台南', '2023-09-08'),
  (7, '吳俊宏', 'junhong@example.com', NULL, '2024-01-20'),
  (8, '郭佩君', 'peijun@example.com', '台北', '2024-04-02'),
  (9, '曾建國', 'jianguo@example.com', '台中', '2024-06-15');

INSERT INTO orders (id, customer_id, ordered_at, status) VALUES
  (1, 1, '2023-01-10', 'completed'),
  (2, 2, '2023-02-05', 'completed'),
  (3, 1, '2023-03-12', 'completed'),
  (4, 3, '2023-04-02', 'completed'),
  (5, 4, '2023-05-20', 'cancelled'),
  (6, 2, '2023-07-08', 'completed'),
  (7, 5, '2023-08-19', 'completed'),
  (8, 6, '2023-10-01', 'pending'),
  (9, 4, '2023-11-11', 'completed'),
  (10, 1, '2024-01-03', 'completed'),
  (11, 7, '2024-02-14', 'pending'),
  (12, 3, '2024-03-09', 'completed'),
  (13, 8, '2024-04-22', 'completed'),
  (14, 6, '2024-05-05', 'cancelled'),
  (15, 2, '2024-06-18', 'pending');

INSERT INTO order_items (id, order_id, book_id, quantity, unit_price) VALUES
  (1, 1, 1, 1, 420),
  (2, 1, 4, 2, 360),
  (3, 2, 7, 1, 380),
  (4, 3, 2, 1, 560),
  (5, 3, 9, 1, 300),
  (6, 4, 11, 2, 520),
  (7, 5, 3, 1, 480),
  (8, 5, 10, 1, 280),
  (9, 6, 5, 1, 320),
  (10, 6, 6, 1, 350),
  (11, 6, 1, 1, 420),
  (12, 7, 8, 2, 450),
  (13, 8, 2, 1, 560),
  (14, 8, 11, 1, 520),
  (15, 9, 4, 1, 360),
  (16, 9, 12, 1, 260),
  (17, 10, 1, 1, 420),
  (18, 11, 9, 2, 300),
  (19, 11, 7, 1, 380),
  (20, 12, 2, 2, 560),
  (21, 13, 5, 1, 320),
  (22, 13, 6, 1, 350),
  (23, 14, 10, 1, 280),
  (24, 15, 11, 1, 520),
  (25, 15, 1, 1, 420),
  (26, 15, 4, 1, 360);
```

執行完後，查詢確認一下：

```sql
SELECT COUNT(*) AS total_books FROM books;
```

```text
total_books
12
```

#### 這段指令的重點

- `PRAGMA foreign_keys = ON;`：**在 SQLite 中打開外鍵檢查**（每個連線都要執行，所以放在最前面）。打開後，若跑出一個不存在的 `customer_id`，就會被拒絕。
- `DROP TABLE IF EXISTS ...`：先刪掉舊表，讓整段可以重複執行。
- `CHECK (quantity > 0)`：數量必須大於 0，這是約束的實際應用。
- `REFERENCES categories(id)`：外鍵宣告，語法之後會在設計章節再討論。

:::tip[💡 小技巧]
一份「可以從頭重建整個資料庫的 SQL 檔」很有價值：它同時是最確實的備份，也是團隊合作時最快讓同事擁有相同資料的方法。建議把這段指令存成 `bookstore.sql`。
:::

:::warning[⚠️ 常見錯誤]
`ALTER TABLE` 與 `DROP TABLE` 是不可逆的 DDL 操作：某些資料庫會在執行後立即生效，沒有「確認視窗」。刪表、刪欄位前請先備份，或在交易中執行（第 7 章會說明交易）。
:::

:::example[📝 例題 1：新增欄位]
**題目**：書店想在 `books` 表加一個欄位「出版商」`publisher`（文字）。該怎麼寫？

**步驟**：

1. 使用 `ALTER TABLE 表名 ADD COLUMN 欄位 型別;`。
2. 型別選擇 `TEXT`。
3. 因為既有資料沒有出版商，所以不用 `NOT NULL`。

**解答**：`ALTER TABLE books ADD COLUMN publisher TEXT;`（之後可以再用 `UPDATE` 填值，第 7 章會教。）
:::

:::example[📝 例題 2：刪除前先確認]
**題目**：阿明想刪掉 `temp_demo` 資料表，寫了 `DROP TABLE temp_demo;` 並執行。請列出執行前他可以先做的兩個確認動作。

**步驟**：

1. 用 `SELECT name FROM sqlite_master WHERE type = 'table';` 確認這張表真的存在，確認名稱無誤。
2. 把資料庫檔案備份一份（或把建立這張表的 SQL 保存在腳本裡），以免誤刪。
3. 確認這張表不是其他表格外鍵指向的目標（例如 `books` 被 `order_items` 參照時不能隨意刪除）。

**解答**：先確認表名存在、再備份資料庫（或腳本），並確認沒有其他資料表依賴它。
:::

:::try[🧪 試試看]
在自己的資料庫執行上面的完整指令碼，然後用 `SELECT COUNT(*) FROM orders;` 和 `SELECT COUNT(*) FROM order_items;` 確認訂單與訂單明細各有幾列（答案應是 15 與 26）。接著試著新增一筆 `quantity` 為 0 的 `order_items`，看看會得到什麼錯誤訊息。
:::

:::key[🔑 名詞卡]
**`ALTER TABLE`**：修改資料表結構（新增／移除欄位）。**`DROP TABLE`**：刪除整張表。**`PRAGMA foreign_keys`**：SQLite 的外鍵開關。**`sqlite_master`**：SQLite 儲存資料庫結構資訊的系統表。**可重複執行的指令碼**：加上 `IF EXISTS`／`IF NOT EXISTS` 讓腳本執行多次不會出錯。
:::

:::quiz[🧠 小測 2-4]
**1. 想在既有的 `books` 表加一個 `publisher TEXT` 欄位，正確的指令是？**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `UPDATE books ADD publisher TEXT;`
- [ ] `INSERT INTO books (publisher) TYPE TEXT;`

> 解析：修改表結構用 `ALTER TABLE ... ADD COLUMN`。

**2. 下列哪一個操作「會把資料表結構與資料都刪除」？**
- [x] `DROP TABLE books;`
- [ ] `DELETE FROM books;`
- [ ] `SELECT * FROM books;`

> 解析：`DROP TABLE` 刪整張表；`DELETE FROM` 只刪資料，表結構還在。

**3. 在 SQLite 中，要讓外鍵約束真正生效，必須做什麼？**
- [x] 執行 `PRAGMA foreign_keys = ON;`
- [ ] 什麼都不用做，SQLite 預設就會檢查外鍵
- [ ] 把資料表改名

> 解析：SQLite 預設不強制外鍵，需要在連線中執行 `PRAGMA foreign_keys = ON;` 開啟。
:::

:::challenge[🔥 挑戰題]
請為「線上課程平台」設計三張表的建立指令（欄位自訂，需包含主鍵與外鍵），至少寫出以下的約束：一個欄位 `NOT NULL`、一個欄位 `UNIQUE`、一個欄位使用 `DEFAULT`。寫完後實際執行，並用 `SELECT name FROM sqlite_master WHERE type = 'table';` 確認三張表都建立了。
:::

:::exam[🏆 大測：第 2 章]
**1. 存放書名，最適合的資料型別是？**
- [x] TEXT
- [ ] INTEGER
- [ ] REAL

> 解析：書名是文字，用 `TEXT`。

**2. 哪一句指令可以建立資料表？**
- [x] `CREATE TABLE books (...);`
- [ ] `MAKE TABLE books;`
- [ ] `NEW TABLE books (...);`

> 解析：建立資料表使用 `CREATE TABLE`。

**3. `id INTEGER PRIMARY KEY` 的作用是什麼？**
- [x] 讓 `id` 成為每列唯一的識別，不能重複
- [ ] 讓 `id` 只能是 0
- [ ] 自動刪除重複的列

> 解析：主鍵保證唯一性，通常用來識別每一筆資料。

**4. 下列哪一句的 `INSERT` 寫法正確？**
- [x] `INSERT INTO books (title, author) VALUES ('新書', '作者');`
- [ ] `INSERT books SET title = '新書';`
- [ ] `INSERT INTO books VALUES ('新書');`

> 解析：INSERT 要寫欄位與對應的值，數目必須一致（第三個選項欄位數不符合，若未給定所有欄位會出錯）。

**5. 查詢結果中欄位名稱想改成 `book_title`，應該用什麼？**
- [x] `title AS book_title`
- [ ] `title RENAME book_title`
- [ ] `title = book_title`

> 解析：SQL 用 `AS` 取別名。

**6. `SELECT DISTINCT category_id FROM books;` 會回傳什麼？**
- [x] 不重複的分類編號
- [ ] 所有書籍的分類編號（含重複）
- [ ] 分類編號的總數

> 解析：`DISTINCT` 去除重複值。

**7. 想要新增一個欄位到現有的資料表，應該用哪一句？**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `ALTER TABLE books COLUMN publisher TEXT;`
- [ ] `CREATE TABLE books ADD COLUMN publisher TEXT;`

> 解析：`ALTER TABLE ... ADD COLUMN` 是新增欄位的正確語法。

**8. `DELETE FROM books;` 與 `DROP TABLE books;` 的差別是？**
- [x] 前者刪除全部資料但保留表結構，後者連表結構一起刪除
- [ ] 兩者完全一樣
- [ ] 前者刪表結構，後者只刪資料

> 解析：`DELETE` 只清資料；`DROP TABLE` 會刪掉整張表。

**9. 下列哪個約束可以確保 `email` 欄位不會重複？**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> 解析：`UNIQUE` 禁止重複值；`NOT NULL` 只要求不能空白。

**10. 在 SQLite 中，哪一句可以列出目前資料庫的所有資料表？**
- [x] `SELECT name FROM sqlite_master WHERE type = 'table';`
- [ ] `SHOW TABLES;`
- [ ] `SELECT TABLES FROM database;`

> 解析：MySQL 有 `SHOW TABLES;`，但 SQLite 沒有這個指令，要查 `sqlite_master`。
:::
