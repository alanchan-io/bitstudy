---
title: テーブルの作成とデータの書き込み
order: 2
level: 2
minutes: 22
summary: 'CREATE TABLE でテーブルを作りデータ型を選び、INSERT でデータを書き込み、SELECT で列を取り出して整えます。最後に本書のサンプルデータベース「書香書店」を完成させます。'
---

:::note[📌 この章のポイント]
データベースで最初にやることは、データを入れることです。この章では最も基本的な三つの命令、`CREATE TABLE`（テーブルの作成）、`INSERT`（データの追加）、`SELECT`（データの問い合わせ）を学び、最後に本書を最後まで使う「書香書店」データベースを作ります。
:::

## 2-1 テーブルを作る：CREATE TABLE とデータ型

データを入れる前に、まず「このテーブルにはどんな列があり、各列にどんなデータが入るか」をデータベースに伝える必要があります。これが**テーブルの作成**で、命令は `CREATE TABLE` です：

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

この命令の意味は一行ずつ読めます：

| 書き方 | 意味 |
| --- | --- |
| `CREATE TABLE categories (` | `categories` というテーブルを作る |
| `id INTEGER PRIMARY KEY` | `id` 列は整数で、しかも主キー（自動採番） |
| `name TEXT NOT NULL` | `name` 列は文字で、空のままにはできない |
| `DEFAULT 0` | データを追加するときにこの列を省いたら、自動的に 0 を入れる |
| `);` | この命令を終える |

### データ型

SQLite でよく使うデータ型は五種類だけで、とても単純です：

| 型 | 入るもの | 例 |
| --- | --- | --- |
| `INTEGER` | 整数 | 価格、在庫、年、番号 |
| `TEXT` | 文字（文字列） | 書名、名前、日付の文字列 |
| `REAL` | 小数 | 平均点、重さ |
| `NUMERIC` | 正確な十進数 | 金額（浮動小数点の誤差を避ける） |
| `BLOB` | バイナリーデータ（画像、ファイル内容） | 使う頻度は低い |

ほかのデータベースでは型の名前が異なります（たとえば MySQL の `VARCHAR(100)`、`INT`、`DECIMAL(10,2)`、PostgreSQL の `text`、`integer`、`numeric`）が、考え方は共通です。**SQLite は型にかなり寛容**で、ある列を `INTEGER` と宣言しても文字をうっかり入れてしまえばすぐにはエラーになりません。これが SQLite の特徴なので、データの正しさを守るには制約と検査に頼る必要があります。

### 制約（constraint）

制約とは「この列のデータが守らなければならない規則」です。よくあるものは次のとおりです：

| 制約 | 働き | 例 |
| --- | --- | --- |
| `PRIMARY KEY` | 一意の識別。重複不可 | `id INTEGER PRIMARY KEY` |
| `NOT NULL` | NULL 値を禁止する | `title TEXT NOT NULL` |
| `UNIQUE` | 重複する値を許さない | `email TEXT NOT NULL UNIQUE` |
| `DEFAULT` | 省いたときの既定値 | `stock INTEGER NOT NULL DEFAULT 0` |
| `CHECK` | 条件を自分で定義する | `price INTEGER NOT NULL CHECK (price > 0)` |
| `REFERENCES` | 外部キー。別のテーブルを指す | `category_id INTEGER REFERENCES categories(id)` |

:::tip[💡 ヒント]
`CREATE TABLE IF NOT EXISTS books (...)` は「このテーブルがまだ存在しなければ作成する」という意味です。繰り返し実行するスクリプトにこれを書いておけば、「テーブルはすでにある」という理由で処理が止まりません。
:::

:::warning[⚠️ よくある間違い]
列名にスペースや中国語の文を使うのは避け、英小文字とアンダースコア（例：`published_year`）にするのがおすすめです。どうしても特別な意味の名前を使いたい場合は、標準 SQL では二重引用符で `"title"` のように囲む必要があります。面倒を避けるためにも、列名は単純な英単語にそろえましょう。
:::

:::example[📝 例題 1：適切なデータ型を選ぶ]
**問題**：次の列に最も向いているデータ型を選んでください：① 書名 ② 在庫数 ③ 平均点（例 4.5） ④ 出版年。

**手順**：

1. 書名は文字の並び → `TEXT`。
2. 在庫は整数。例：12、0 → `INTEGER`。
3. 平均点は小数点がある → `REAL`。
4. 出版年は整数（2023）→ `INTEGER`。

**解答**：① `TEXT` ② `INTEGER` ③ `REAL` ④ `INTEGER`。
:::

:::example[📝 例題 2：適切な制約を付ける]
**問題**：`members`（会員）テーブルには `id`、`name`、`email` の三つの列があります。このテーブルを作る SQL を、`id` は自動採番の主キー、`name` は空にできない、`email` は重複不可、という条件付きで書いてください。

**手順**：

1. 主キーと自動採番：`id INTEGER PRIMARY KEY`。
2. `name` は空にできない：`name TEXT NOT NULL`。
3. `email` は重複不可：`email TEXT NOT NULL UNIQUE`。

**解答**：

```sql
CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);
```
:::

:::try[🧪 やってみよう]
自分のデータベースに `students` テーブルを作り、`id`（主キー）、`name`（必須）、`score`（小数、既定値 0）を持たせましょう。作成後にデータベースの「データベース構造」タブで列が正しいか確認してください。
:::

:::key[🔑 キーワード]
**`CREATE TABLE`**：テーブルを作る。**データ型**：`INTEGER`（整数）、`TEXT`（文字）、`REAL`（小数）、`NUMERIC`（正確な数値）、`BLOB`（バイナリ）。**制約（constraint）**：データが守るべき規則。`NOT NULL`、`UNIQUE`、`CHECK`、`DEFAULT` など。
:::

:::quiz[🧠 小テスト 2-1]
**1. 「商品の価格（整数の台湾ドル）」を保存するとき、最も向いているデータ型は？**
- [x] INTEGER
- [ ] TEXT
- [ ] BLOB

> 解説：価格は整数なので `INTEGER` です。端数まで扱いたい場合は `REAL` や `NUMERIC` を使えます。

**2. 列を「NULL にしてはならない」とするには、どの制約を加えますか？**
- [x] NOT NULL
- [ ] UNIQUE
- [ ] DEFAULT

> 解説：`NOT NULL` は、追加や更新のときにその列が必ず値を持つよう定めます。

**3. 次のうち「各データを重複せずに識別できる」書き方はどれですか？**
- [x] `id INTEGER PRIMARY KEY`
- [ ] `name TEXT NOT NULL`
- [ ] `price INTEGER DEFAULT 0`

> 解説：主キーは各行の一意の識別子です。`NOT NULL` と `DEFAULT` は、空にできるか・省いたときの値だけを扱います。
:::

## 2-2 データの追加：INSERT

テーブルを作った直後は空です。データを入れるには `INSERT INTO` を使います：

```sql
INSERT INTO categories (id, name) VALUES (1, '文學小說');
```

読み方は「`id` が 1、`name` が `'文學小說'` の 1 行を `categories` テーブルに挿入する」です。一度に複数行を挿入することもでき、カンマで区切ります。残りの三つの分類をまとめて追加しましょう：

```sql
INSERT INTO categories (id, name) VALUES
  (2, '電腦科技'),
  (3, '商業理財'),
  (4, '生活風格');
```

次に書店の書籍データも入れます：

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

### 列名は必ず書くべき？

省略もできます。たとえば `INSERT INTO categories VALUES (5, '旅遊');` はテーブルの列の順番に沿って値が入ります。しかし**列名は必ず書くことを強くおすすめします**。あとでテーブルの途中に列を追加すると、列名を書かない書き方では位置がずれてしまい、見つけにくい誤りの原因になるからです。

ある列に既定値がある、または NULL を許す（`NOT NULL` を付けていない）なら、その列は省けます。データベースが自動的に既定値か `NULL` を入れます：

```sql
INSERT INTO books (id, title, author, price) VALUES (13, '時間管理入門', '廖美琪', 330);
```

この行では `stock` と `published_year` を省いています。`stock` は既定値の `0`、`published_year` は `NULL`（「分からない」）になります。

:::tip[💡 ヒント]
`INSERT` のあとすぐに `SELECT * FROM テーブル名;` で結果を確認するのは良い習慣です。書き間違えたら `DELETE` でその行を消してやり直せます（第 7 章で学びます）。データベース全体を削除して作り直す必要はありません。
:::

:::warning[⚠️ よくある間違い]
よくある挿入の間違い：

1. **列の数と値の数が合わない**：列名を 6 個書いたのに値が 5 個しかなければ、`table books has 6 columns but 5 values were supplied` が出ます。
2. **主キーの重複**：同じ `INSERT` をもう一度実行すると、`id` がすでに存在するため `UNIQUE constraint failed: categories.id` になったりします。
3. **文字に単一引用符を付け忘れる**：`VALUES (1, 文學小說)` は列名とみなされてエラーになります。
4. **`NULL` と `0` を同じだと思う**：`NULL` は「値がない」こと、`0` は数値のゼロで、両者は違います（第 3 章で詳しく説明します）。
:::

:::example[📝 例題 1：INSERT の一句を書く]
**問題**：`books` テーブルに一冊の本を挿入する SQL を書いてください：`id = 14`、書名 `資料結構入門`、著者 `林志偉`、価格 `450`、在庫 `7`、出版年 `2022`。

**手順**：

1. まず命令を書く：`INSERT INTO books (`。
2. 六つの列を並べる：`id, title, author, price, stock, published_year`。
3. 順番に値を入れる：数値はそのまま、文字は単一引用符で囲む。

**解答**：

```sql
INSERT INTO books (id, title, author, price, stock, published_year)
VALUES (14, '資料結構入門', '林志偉', 450, 7, 2022);
```
:::

:::example[📝 例題 2：INSERT の間違いを見つける]
**問題**：華さんは次のように書きました：
`INSERT INTO categories (id, name) VALUES (4, 生活風格);`
実行すると `no column named 生活風格` が出ました。どこが間違いですか？

**手順**：

1. エラーメッセージは「生活風格」という列が見つからないと言っている。
2. 原因は文字に単一引用符を付けていないことで、データベースが `生活風格` を列名とみなしている。
3. 単一引用符を付ける：`'生活風格'`。

**解答**：文字の値は単一引用符で囲む。`VALUES (4, '生活風格')` と書く。
:::

:::try[🧪 やってみよう]
自分の本を一冊 `books` テーブルに追加してみましょう（`id` は 14）。`stock` と `published_year` は先に入力せず、あとでテーブルを調べてこの二つの列がどんな値になったか見てみてください。
:::

:::key[🔑 キーワード]
**`INSERT INTO ... VALUES`**：データの行を追加する。**列の省略**：既定値がある、または NULL を許す列は省ける。**`NULL`**：値がないこと。数値の 0 や空文字列 `''` とは異なる。
:::

:::quiz[🧠 小テスト 2-2]
**1. 顧客データを 1 件追加したいとき、次のうち正しいのはどれですか？**
- [x] `INSERT INTO customers (name, email) VALUES ('王小明', 'ming@example.com');`
- [ ] `INSERT customers VALUES '王小明'`
- [ ] `ADD INTO customers (name) VALUES (王小明);`

> 解説：命令は `INSERT INTO テーブル名 (列...) VALUES (値...)` で、文字の値は単一引用符で囲みます。

**2. `INSERT` のとき、既定値（`DEFAULT 0`）がある列を省くと、その列はどうなりますか？**
- [x] 0
- [ ] 必ずエラーになる
- [ ] 文字の '0'

> 解説：`DEFAULT` がある列は、省いたときに自動的に既定値が入ります。

**3. ある列に `NOT NULL` も `DEFAULT` も付けず、追加時に省くと、その列はどうなりますか？**
- [x] NULL
- [ ] 0
- [ ] 空文字列

> 解説：入力せず既定値もなければ、データベースは `NULL` を入れます。これは「値がない」という意味です。
:::

## 2-3 データの問い合わせ：SELECT の基本

`SELECT` は最もよく使う SQL 命令です。最も基本的な書き方は `SELECT 列 FROM テーブル;` です。

```sql
SELECT id, title, price FROM books;
```

結果は次のような表になります：

```text
id | title            | price
1  | 程式設計的第一步 | 420
2  | SQL 實戰手冊     | 560
3  | 資料庫原理入門   | 480
...（共 13 列，依資料表內的順序顯示）
```

先頭の数行だけ見たいときは `LIMIT` を使います：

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

### 列の別名：AS

問い合わせ結果の列名は自分で付けることができ、読みやすくなります。これを**別名**と呼びます：

```sql
SELECT title AS book_title, author AS writer FROM books LIMIT 3;
```

```text
book_title       | writer
程式設計的第一步 | 陳育德
SQL 實戰手冊     | 林佳蓉
資料庫原理入門   | 黃建宏
```

### 計算した列

`SELECT` の列には、もともとの列だけでなく計算式も直接書けます：

```sql
SELECT title, price, price * 0.9 AS sale_price
FROM books
WHERE price >= 400
ORDER BY price DESC;
```

このクエリはまだ正式に学んでいない `WHERE` と `ORDER BY` を使っています（第 3 章で詳しく説明します）。意味は「価格が 400 以上の本だけを取り出し、高い順に並べる」です。結果は次のとおりです：

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 504.0
Python 資料分析入門 | 520   | 468.0
資料庫原理入門       | 480   | 432.0
創意行銷密碼         | 450   | 405.0
程式設計的第一步     | 420   | 378.0
```

### DISTINCT：重複する値を除く

データベースに「どんな出版年があるか」を知りたいときは、`DISTINCT` で重複を取り除きます：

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

`books` には 12 冊の本がありますが、出版年は 7 種類だけなので、結果は 7 行になります。

:::tip[💡 ヒント]
`SELECT *` は便利ですが、実際の仕事では**必要な列だけを書く**のがおすすめです。読み込む量を減らせるうえ、テーブルの列が増減したときにプログラムが突然壊れるのも防げます。
:::

:::warning[⚠️ よくある間違い]
`LIMIT` は「何行表示するか」を制限するだけで、**自動的に並べ替えはしません**。順序を指定しなければ、データベースが返す順序は保証されません。「上位 3 名」がほしいなら、必ず `ORDER BY` を組み合わせます（第 3 章で学びます）。
:::

:::example[📝 例題 1：DISTINCT で出版年をすべて挙げる]
**問題**：`books` テーブルには `published_year` 列があります。書店にどんな出版年があるか（重複なし）、古い順に並べて挙げる SQL を書いてください。

**手順**：

1. 出版年だけ見る → `SELECT published_year FROM books`。
2. 出版年は何度も重複して現れる → `DISTINCT` を付ける。
3. 並べ替え：`ORDER BY published_year`。

**解答**：

```sql
SELECT DISTINCT published_year FROM books ORDER BY published_year;
```

結果は 2017 年から 2023 年まで、7 つの年になります。
:::

:::example[📝 例題 2：割引後の価格を計算する]
**問題**：書店はすべての書籍を二割引にします。書名、元の価格、割引後の価格（列名は `sale_price`）を表示し、先頭 3 行だけ表示する SQL を書いてください。

**手順**：

1. 列は `title`、`price`、計算列 `price * 0.8 AS sale_price`。
2. `books` から取得する。
3. 先頭 3 行に制限：`LIMIT 3`。

**解答**：

```sql
SELECT title, price, price * 0.8 AS sale_price FROM books LIMIT 3;
```
:::

:::try[🧪 やってみよう]
`books` テーブルのすべての `title` と `published_year` を表示し、先頭 4 行だけ取り、列名を英字の使いやすい別名（たとえば `year`）にする SQL を書いてみましょう。
:::

:::key[🔑 キーワード]
**`SELECT`**：データを問い合わせる。**`AS`**：列の別名。**`DISTINCT`**：重複を取り除く。**`LIMIT`**：返す行数を制限する。**計算列**：`SELECT` に式を書いて新しい列を直接算出する。
:::

:::quiz[🧠 小テスト 2-3]
**1. 結果に「書名」と「価格」の二つの列だけを表示したいとき、どう書きますか？**
- [x] `SELECT title, price FROM books;`
- [ ] `SELECT * FROM books;`
- [ ] `SELECT books FROM title, price;`

> 解説：`SELECT` のあとに列名を並べます。`SELECT *` はすべての列を表示します。

**2. `SELECT DISTINCT published_year FROM books;` の目的は何ですか？**
- [x] 重複しない出版年を挙げる
- [ ] 出版年の件数を表示する
- [ ] 出版年で並べ替える

> 解説：`DISTINCT` は重複を取り除きます。件数を知りたいときは `COUNT(DISTINCT ...)` を使います（第 4 章）。

**3. `LIMIT 5` について正しい説明はどれですか？**
- [x] 最大 5 行を返すが、どの 5 行かは保証されない
- [ ] 必ず価格の高い 5 冊を返す
- [ ] `WHERE` のあとにしか使えない

> 解説：`LIMIT` は行数を制限するだけです。内容と順序は `WHERE` と `ORDER BY` で制御します。
:::

## 2-4 テーブル構造の変更・削除と、完全なサンプルデータベースの構築

テーブルを作ったあとも、列を追加したり名前を変えたり、テーブルごと削除したりと、調整が必要なことがあります。これらは DDL に属します。

### 列の追加：ALTER TABLE ... ADD COLUMN

```sql
ALTER TABLE books ADD COLUMN isbn TEXT;
```

この命令は既存の書籍データすべてに `isbn` 列を追加し、既存の行には自動的に `NULL` が入ります。列を削除したいときは `DROP COLUMN` を使います（SQLite 3.35 以降）：

```sql
ALTER TABLE books DROP COLUMN isbn;
```

### テーブルの削除：DROP TABLE

```sql
CREATE TABLE temp_demo (id INTEGER PRIMARY KEY, note TEXT);
DROP TABLE temp_demo;
```

`DROP TABLE` は**テーブルの構造とデータをまとめて**削除し、たいてい元に戻せません。実行前には必ず確認してください。構造は残したままデータだけ空にしたい場合は、`DELETE FROM テーブル名;` を使います（第 7 章）。

### データベースにあるテーブルを一覧する

SQLite では、すべてのテーブルの名前が `sqlite_master` に記録されています：

```sql
SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;
```

```text
name
books
categories
```

（この章ではまだ二つのテーブルしか作っていないので、二つだけ表示されています。）

### 完全な「書香書店」データベースを作る

最後に、本書が第 3 章から使う五つのテーブルとデータを一度に作ります。DB Browser for SQLite で新しいデータベースファイル（例：`bookstore.db`）を開き、次のひとかたまりまるごとをコピーして実行してください：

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

実行したら、次のクエリで確認します：

```sql
SELECT COUNT(*) AS total_books FROM books;
```

```text
total_books
12
```

#### この命令のポイント

- `PRAGMA foreign_keys = ON;`：**SQLite で外部キーの検査をオンにする**（接続ごとに実行する必要があるので、先頭に置きます）。オンにすると、存在しない `customer_id` を入れたとき拒否されます。
- `DROP TABLE IF EXISTS ...`：古いテーブルを先に削除し、全体を何度でも実行できるようにします。
- `CHECK (quantity > 0)`：数量は 0 より大きくなければならない。制約の実際の使い方です。
- `REFERENCES categories(id)`：外部キーの宣言です。構文については設計の章で改めて扱います。

:::tip[💡 ヒント]
「データベース全体を最初から作り直せる SQL ファイル」はとても価値があります。最も確かなバックアップであり、チームで作業するときに同僚が同じデータを持つのに最も早い方法でもあります。この命令を `bookstore.sql` として保存しておくのがおすすめです。
:::

:::warning[⚠️ よくある間違い]
`ALTER TABLE` と `DROP TABLE` は元に戻せない DDL 操作です。データベースによっては実行した瞬間に有効になり、「確認のウィンドウ」は出ません。テーブルや列を削除する前にバックアップするか、トランザクションの中で実行してください（トランザクションは第 7 章で説明します）。
:::

:::example[📝 例題 1：列を追加する]
**問題**：書店は `books` テーブルに「出版社」の列 `publisher`（文字）を加えたいそうです。どう書きますか？

**手順**：

1. `ALTER TABLE テーブル名 ADD COLUMN 列 型;` を使う。
2. 型は `TEXT` を選ぶ。
3. 既存のデータには出版社がないので、`NOT NULL` は付けない。

**解答**：`ALTER TABLE books ADD COLUMN publisher TEXT;`（値はあとで `UPDATE` を使って入れられます。第 7 章で学びます。）
:::

:::example[📝 例題 2：削除する前に確認する]
**問題**：明さんは `temp_demo` テーブルを削除しようと `DROP TABLE temp_demo;` と書いて実行しました。実行前にしておける確認の動作を二つ挙げてください。

**手順**：

1. `SELECT name FROM sqlite_master WHERE type = 'table';` で、このテーブルが本当に存在し、名前が正確か確認する。
2. データベースファイルをバックアップする（またはこのテーブルを作る SQL をスクリプトに残しておく）ことで、誤削除を防ぐ。
3. このテーブルがほかのテーブルの外部キーから参照されていないか確認する（たとえば `books` が `order_items` から参照されていると簡単には削除できない）。

**解答**：テーブル名の存在を確認し、データベース（またはスクリプト）をバックアップし、ほかのテーブルが依存していないことを確認する。
:::

:::try[🧪 やってみよう]
自分のデータベースで上の完全なスクリプトを実行し、`SELECT COUNT(*) FROM orders;` と `SELECT COUNT(*) FROM order_items;` で注文と注文明細がそれぞれ何行か確認してください（答えは 15 と 26 のはずです）。続けて、`quantity` が 0 の `order_items` を追加しようとしてみて、どんなエラーメッセージが出るか見てみましょう。
:::

:::key[🔑 キーワード]
**`ALTER TABLE`**：テーブル構造の変更（列の追加・削除）。**`DROP TABLE`**：テーブルごと削除する。**`PRAGMA foreign_keys`**：SQLite の外部キーのスイッチ。**`sqlite_master`**：SQLite がデータベース構造の情報を保存するシステムテーブル。**再実行できるスクリプト**：`IF EXISTS`／`IF NOT EXISTS` を付けて、何度実行してもエラーにならないようにしたもの。
:::

:::quiz[🧠 小テスト 2-4]
**1. 既存の `books` テーブルに `publisher TEXT` 列を加えるとき、正しい命令は？**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `UPDATE books ADD publisher TEXT;`
- [ ] `INSERT INTO books (publisher) TYPE TEXT;`

> 解説：テーブル構造の変更は `ALTER TABLE ... ADD COLUMN` を使います。

**2. 次のうち「テーブルの構造とデータの両方を削除する」操作はどれですか？**
- [x] `DROP TABLE books;`
- [ ] `DELETE FROM books;`
- [ ] `SELECT * FROM books;`

> 解説：`DROP TABLE` はテーブルごと削除します。`DELETE FROM` はデータだけを削除し、構造は残ります。

**3. SQLite で外部キー制約を本当に有効にするには、何が必要ですか？**
- [x] `PRAGMA foreign_keys = ON;` を実行する
- [ ] 何もしなくてよい。SQLite は既定で外部キーを検査する
- [ ] テーブルの名前を変える

> 解説：SQLite は既定では外部キーを強制しません。接続の中で `PRAGMA foreign_keys = ON;` を実行して有効にします。
:::

:::challenge[🔥 チャレンジ]
「オンライン講座プラットフォーム」用に、三つのテーブルを作る命令を設計してください（列は自由。主キーと外部キーを含めること）。少なくとも次の制約を書いてください：`NOT NULL` の列を一つ、`UNIQUE` の列を一つ、`DEFAULT` を使う列を一つ。書き終えたら実際に実行し、`SELECT name FROM sqlite_master WHERE type = 'table';` で三つのテーブルができたことを確認しましょう。
:::

:::exam[🏆 章末テスト：第 2 章]
**1. 書名を保存するのに最も向いているデータ型は？**
- [x] TEXT
- [ ] INTEGER
- [ ] REAL

> 解説：書名は文字なので `TEXT` を使います。

**2. テーブルを作れる命令はどれですか？**
- [x] `CREATE TABLE books (...);`
- [ ] `MAKE TABLE books;`
- [ ] `NEW TABLE books (...);`

> 解説：テーブルの作成には `CREATE TABLE` を使います。

**3. `id INTEGER PRIMARY KEY` の働きは何ですか？**
- [x] `id` を各行の一意の識別子にし、重複を許さない
- [ ] `id` を 0 だけにする
- [ ] 重複する行を自動で削除する

> 解説：主キーは一意性を保証し、通常は各データを識別するために使います。

**4. 次のうち `INSERT` の書き方として正しいのはどれですか？**
- [x] `INSERT INTO books (title, author) VALUES ('新書', '作者');`
- [ ] `INSERT books SET title = '新書';`
- [ ] `INSERT INTO books VALUES ('新書');`

> 解説：INSERT では列と対応する値を書き、その数が一致している必要があります（三つ目は列の数が合わず、全部の列を指定していないのでエラーになります）。

**5. 問い合わせ結果の列名を `book_title` に変えたいとき、何を使いますか？**
- [x] `title AS book_title`
- [ ] `title RENAME book_title`
- [ ] `title = book_title`

> 解説：SQL では `AS` で別名を付けます。

**6. `SELECT DISTINCT category_id FROM books;` は何を返しますか？**
- [x] 重複しない分類番号
- [ ] すべての書籍の分類番号（重複を含む）
- [ ] 分類番号の総数

> 解説：`DISTINCT` は重複する値を取り除きます。

**7. 既存のテーブルに列を追加するとき、どの命令を使いますか？**
- [x] `ALTER TABLE books ADD COLUMN publisher TEXT;`
- [ ] `ALTER TABLE books COLUMN publisher TEXT;`
- [ ] `CREATE TABLE books ADD COLUMN publisher TEXT;`

> 解説：`ALTER TABLE ... ADD COLUMN` が列を追加する正しい構文です。

**8. `DELETE FROM books;` と `DROP TABLE books;` の違いは？**
- [x] 前者はすべてのデータを削除して構造を残し、後者は構造ごと削除する
- [ ] 両者はまったく同じ
- [ ] 前者は構造を削除し、後者はデータだけを削除する

> 解説：`DELETE` はデータだけを空にします。`DROP TABLE` はテーブル全体を削除します。

**9. `email` 列に重複を許さない制約はどれですか？**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> 解説：`UNIQUE` は重複を禁じます。`NOT NULL` は空にできないことだけを求めます。

**10. SQLite で現在のデータベースのすべてのテーブルを一覧する命令はどれですか？**
- [x] `SELECT name FROM sqlite_master WHERE type = 'table';`
- [ ] `SHOW TABLES;`
- [ ] `SELECT TABLES FROM database;`

> 解説：MySQL には `SHOW TABLES;` がありますが、SQLite にはこの命令がなく、`sqlite_master` を調べます。
:::
