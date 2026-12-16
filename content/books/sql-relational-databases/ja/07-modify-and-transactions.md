---
title: 追加・更新・削除とトランザクション
order: 7
level: 2
minutes: 22
summary: 'INSERT と UPDATE でデータを変更し、DELETE で安全に削除する方法を学びます。トランザクションの BEGIN／COMMIT／ROLLBACK と ACID、そして UNIQUE・CHECK・UPSERT・外部キーの動作でデータの品質を守ります。'
---

:::note[📌 この章のポイント]
これまでの章はほとんどがデータを「読む」ことでした。この章ではデータを「書く」ことを学びます：追加（`INSERT`）、変更（`UPDATE`）、削除（`DELETE`）、そしてデータが壊れないように守る仕組み——**トランザクション**と**制約**です。
:::

## 7-1 データの追加と変更

### INSERT のいろいろな書き方

最も一般的な `INSERT` は第 2 章で学びました：列と値を指定する書き方です。

```sql
INSERT INTO categories (id, name) VALUES (5, '旅遊');
```

**`id` は主キーで値を指定しなければ**、SQLite が自動的に次の番号を割り当てます。また、一度に複数行を追加したり、`INSERT` のあとに `SELECT` を続けて、問い合わせた結果をそのまま別のテーブルに入れたりもできます。たとえば「2023 年出版の書籍セレクト」というテーブルを作るには：

```sql
CREATE TABLE books_2023 (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  price INTEGER NOT NULL
);

INSERT INTO books_2023 (title, author, price)
SELECT title, author, price FROM books WHERE published_year = 2023;

SELECT * FROM books_2023 ORDER BY id;
```

```text
id | title                | author | price
1  | 城市漫遊記           | 李美玲 | 350
2  | Python 資料分析入門 | 陳育德 | 520
```

`INSERT INTO テーブル (列...) SELECT ...` は、データの移行・バックアップ・複製で非常によく使う構文です。

### UPDATE：既存のデータを変更する

`UPDATE` はデータの行を変更します。構文は `UPDATE テーブル SET 列 = 新しい値 WHERE 条件;` です。

```sql
UPDATE books SET stock = stock + 5 WHERE id = 3;
```

```sql
SELECT id, title, stock FROM books WHERE id = 3;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 5
```

`SET` は複数の列を同時に変更でき（カンマで区切る）、もとの値を使って計算することもできます（`stock = stock + 5`）。

### WHERE を忘れないこと

`UPDATE` に `WHERE` を書かないと、**テーブルのすべての行を更新**してしまいます。これはたいてい災難です。

```sql
UPDATE orders SET status = 'cancelled' WHERE id = 8 AND status = 'pending';
```

```sql
SELECT id, status FROM orders WHERE id = 8;
```

```text
id | status
8  | cancelled
```

上の条件は `id = 8` と `status = 'pending'` の両方を指定しています：この注文が本当にまだ「処理中」のときだけキャンセルに変える、という意味で、二重の変更や誤った変更を防ぎます。このような**「条件付きの更新」**は、チケット争奪や在庫の差し引きなどの場面で特に重要です。

:::tip[💡 ヒント]
`UPDATE` や `DELETE` を書く前に、まず `SELECT` に書き換えて一度実行し、選ばれた行がまさに変更したいものか確認してから、`SELECT` を `UPDATE`／`DELETE` に置き換えましょう。たとえば先に `SELECT * FROM books WHERE id = 3;` を実行して範囲を確認してから変更します。
:::

:::warning[⚠️ よくある間違い]
**`UPDATE` に `WHERE` を付け忘れる**：テーブル全体の列が書き換わり、たいてい「元に戻すボタン」はありません。本番の環境では、まずトランザクションの中で実行し（この章の第 3 節）、問題ないことを確認してから `COMMIT` します。また、`UPDATE books SET price = 500;` はすべての本を 500 円にしてしまいます。**まず WHERE を書く**習慣を必ず身に付けましょう。
:::

:::example[📝 例題 1：ある会員の都市を台中に変える]
**問題**：`id = 7` の会員（吳俊宏）の都市の列に `'台中'` を入れてください。

**手順**：

1. `UPDATE テーブル SET 列 = 新しい値` を使う。
2. `city = '台中'` を指定する。
3. `WHERE id = 7` でこの 1 件だけに限定する。

**解答**：

```sql
UPDATE customers SET city = '台中' WHERE id = 7;
```

実行後は `SELECT id, name, city FROM customers WHERE id = 7;` で確認できます。
:::

:::example[📝 例題 2：INSERT ... SELECT でデータを複製する]
**問題**：`books` の中で価格が 500 以上の本を、新しいテーブル `premium_books` に複製してください（列は `books` とまったく同じ）。

**手順**：

1. `CREATE TABLE premium_books AS SELECT ...` を使えば、作成とデータの投入を一度にできる。
2. 条件：`WHERE price >= 500`。
3. あとで `SELECT * FROM premium_books;` で確認する。

**解答**：

```sql
CREATE TABLE premium_books AS
SELECT * FROM books WHERE price >= 500;
```

これで `premium_books` がデータベースにできました（あとで不要になったら `DROP TABLE premium_books;` で削除できます）。
:::

:::try[🧪 やってみよう]
`id = 6` の本（城市漫遊記）の `price` を 370 に変え、`SELECT` で確認してください。次に、さきほどの `WHERE` を外して `UPDATE books SET price = 370;` とだけ書いてみましょう（**データベースをバックアップしてから試してください**）。何が起きるか観察してください。
:::

:::key[🔑 キーワード]
**`UPDATE`**：データの行を変更する。構文は `UPDATE テーブル SET 列 = 値 WHERE 条件`。**`INSERT INTO ... SELECT`**：問い合わせ結果を別のテーブルに挿入する。**条件付き更新**：`WHERE` の条件で現在の状態を確認し、誤った変更を防ぐ。
:::

:::quiz[🧠 小テスト 7-1]
**1. ある 1 件のデータの列の値を変更したいとき、正しい命令はどれですか？**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `MODIFY books SET price = 500;`
- [ ] `CHANGE books price = 500;`

> 解説：データの変更は `UPDATE ... SET ... WHERE ...` を使います。

**2. `UPDATE books SET price = 500;` のように `WHERE` を付けないと、どうなりますか？**
- [x] すべての本の価格が 500 になる
- [ ] 最初の 1 冊だけが 500 になる
- [ ] エラーになり、実行されない

> 解説：`WHERE` がないと条件は「すべての行」と同じ意味になり、テーブル全体が更新されます。

**3. 次のうち、問い合わせの結果を別のテーブルに直接追加できる書き方はどれですか？**
- [x] `INSERT INTO new_table (欄位...) SELECT ... FROM ...;`
- [ ] `INSERT INTO new_table VALUES (SELECT ...);`
- [ ] `UPDATE new_table FROM SELECT ...;`

> 解説：`INSERT INTO テーブル SELECT` で問い合わせ結果をテーブルに挿入できます。
:::

## 7-2 データの削除：DELETE と安全な操作

`DELETE FROM テーブル WHERE 条件;` は条件に合う行を削除します：

```sql
DELETE FROM categories WHERE id = 5;
```

**`WHERE` のない `DELETE` はテーブルのすべてのデータを削除します**（テーブルの構造は残ります）：

```text
-- ⛔ 危險示範：不要直接執行
DELETE FROM orders;
```

本当にテーブル全体を空にしたいなら、十分に確認してください。データを整理するときの正しい流れは：

1. **削除する行を先に確認する**：`SELECT * FROM categories WHERE id = 5;`
2. **範囲を確認する**：この条件は正しいか？ほかのデータまで消さないか？
3. **関連を確認する**：ほかのテーブルがこれらの行を参照していないか？直接削除すると外部キーに違反する可能性がある。
4. **実行する**（できればトランザクションの中で。次の節を参照）。
5. **結果を確認する**：`SELECT COUNT(*) FROM categories;`

```sql
SELECT * FROM categories ORDER BY id;
```

```text
id | name
1  | 文學小說
2  | 電腦科技
3  | 商業理財
4  | 生活風格
```

### 削除と外部キーの順序

`order_items` は `orders` を参照し、`orders` は `customers` を参照します。ある顧客とその注文をまとめて削除したいときは、**まず `order_items` を削除し、次に `orders`、最後に `customers`** という順序でなければなりません。そうしないと `FOREIGN KEY constraint failed` が出ます。

自動的な連鎖削除（`ON DELETE CASCADE`）を設計することもできます。7-4 節で示します。

### DELETE と DROP と TRUNCATE

| 命令 | 働き | テーブル構造 | データ | ロールバック（トランザクション中） |
| --- | --- | --- | --- | --- |
| `DELETE FROM テーブル WHERE ...` | 一部またはすべての行を削除 | 残る | 条件に合う行が削除される | できる |
| `DROP TABLE テーブル` | テーブルごと削除 | 削除 | すべて削除 | できる（SQLite では） |
| `TRUNCATE TABLE テーブル`（MySQL、PostgreSQL） | テーブルを一度に空にする | 残る | すべて空になる | データベースによる |

:::tip[💡 ヒント]
削除する前に「削除したあと何行残るか」を計算しておきましょう：`SELECT COUNT(*) FROM テーブル WHERE NOT (条件);` またはトランザクションの中で先に削除して `ROLLBACK` します。もし誤って削除してしまったら、**すぐに操作を止め、ほかのプログラムに書き込ませない**ようにしてください。早く対処するほど、バックアップやトランザクション記録から復旧できる可能性が高くなります。
:::

:::warning[⚠️ よくある間違い]
`DELETE FROM books WHERE category_id = 1;` は、`order_items` にこれらの本を指す外部キーがあれば外部キーに止められます（`FOREIGN KEY constraint failed`）。これはありがたい仕組みで、データが守られている証拠です。子データ（対応する `order_items` の行）を先に処理するか、`ON DELETE CASCADE` に変えてください。また、**`WHERE` のない `DELETE` は「実行失敗」ではなく「全部削除」**で、構文自体はまったく正しいです。
:::

:::example[📝 例題 1：テストデータを安全に削除する]
**問題**：`categories` テーブルにうっかり `id = 5, name = '旅遊'` が 1 行増えてしまいました。「まず確認、次に削除、最後にもう一度確認」の三句の SQL を書いてください。

**手順**：

1. 確認：`SELECT * FROM categories WHERE id = 5;`
2. 削除：`DELETE FROM categories WHERE id = 5;`
3. 確認：`SELECT id, name FROM categories ORDER BY id;`

**解答**：

```sql
SELECT * FROM categories WHERE id = 5;
DELETE FROM categories WHERE id = 5;
SELECT id, name FROM categories ORDER BY id;
```
:::

:::example[📝 例題 2：ある顧客の注文明細をすべて削除する]
**問題**：注文 15 の明細をすべて削除し、そのあと注文 15 自体を削除する二句の SQL を書いてください。

**手順**：

1. まず子データを削除：`DELETE FROM order_items WHERE order_id = 15;`
2. 次に親データを削除：`DELETE FROM orders WHERE id = 15;`
3. 順序を逆にすると外部キーに止められます。

**解答**：

```sql
BEGIN;
DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;
ROLLBACK;
```

（ここではわざとトランザクションで囲み、最後に `ROLLBACK` で戻しているので、データは本当には消えません。`ROLLBACK` を外して `COMMIT` に変えて試してみてから、あとでデータベースを作り直してもかまいません。）
:::

:::try[🧪 やってみよう]
データベースのコピーで `DELETE FROM books WHERE id = 1;` を実行し、どんなエラーメッセージが出るか見てください。次に `DELETE FROM order_items WHERE book_id = 1;` を実行してからもう一度試し、違いを観察しましょう。
:::

:::key[🔑 キーワード]
**`DELETE`**：データの行を削除する。**`WHERE` が不可欠**：`WHERE` がなければテーブルのデータをすべて削除する。**削除の順序**：まず子テーブル（外部キーを持つテーブル）、次に親テーブル。**`FOREIGN KEY constraint failed`**：外部キーが、関係を壊す削除を止めたという意味。
:::

:::quiz[🧠 小テスト 7-2]
**1. `DELETE FROM orders;` は何をしますか？**
- [x] `orders` テーブルのすべてのデータの行を削除する
- [ ] `orders` テーブル自体を削除する
- [ ] 最初の 1 行だけを削除する

> 解説：`WHERE` のない `DELETE` はテーブル全体を空にしますが、テーブルの構造は残ります。

**2. ある注文とその明細を同時に削除したいとき、正しい順序は？**
- [x] 先に `order_items` を削除し、次に `orders` を削除する
- [ ] 先に `orders` を削除し、次に `order_items` を削除する
- [ ] 順序は関係ない

> 解説：`order_items` は `orders` を指す外部キーを持つので、子データを先に削除してから親データを削除します（連鎖削除を設定していない場合）。

**3. `DELETE` と `DROP TABLE` について正しい説明はどれですか？**
- [x] `DELETE` はテーブル構造を残し、`DROP TABLE` はテーブル構造ごと削除する
- [ ] 両者はまったく同じ
- [ ] `DROP TABLE` はデータだけを削除する

> 解説：`DELETE` はデータの行を削除するだけです。`DROP TABLE` はテーブル全体を削除します（DDL）。
:::

## 7-3 トランザクション：全部成功か、全部失敗か

送金を想像してください：A が 100 元引かれ、B に 100 元加わる。もし 1 歩目が成功して 2 歩目が失敗したら、お金は消えてしまいます。**トランザクション（transaction）**は一連の操作を「ひとまとめ」にして、すべて有効になるか、すべて無効になるかを保証する仕組みです。

```sql
BEGIN;

UPDATE books SET stock = stock - 1 WHERE id = 1;

INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (16, 1, '2024-07-01', 'completed');

COMMIT;
```

- `BEGIN;`：トランザクションを開始します。
- 間の SQL はすべて同じトランザクションに属します。
- `COMMIT;`：確定して有効にします。変更をすべてデータベースに書き込みます。
- `ROLLBACK;`：取り消します。`BEGIN` の前に戻します。

### ROLLBACK でトランザクション全体を取り消す

```sql
BEGIN;

DELETE FROM order_items WHERE order_id = 15;
DELETE FROM orders WHERE id = 15;

SELECT COUNT(*) AS orders_after_delete FROM orders;

ROLLBACK;

SELECT COUNT(*) AS orders_after_rollback FROM orders;
```

```text
orders_after_delete
15
```

```text
orders_after_rollback
16
```

（上のトランザクションの例で注文を 1 件追加したので、この時点でデータベースには 16 件の注文があります。）削除後の問い合わせでは 15 件が見え、`ROLLBACK` のあとは 16 件に戻ります。**トランザクション内の変更はコミットするまで本当には有効になりません。**

### トランザクションのもう一つの利点：「途中の状態」を見せない

トランザクションをコミットする前は、ほかの接続からあなたの未コミットの変更は見えず、コミットしたあとにまとめて見えるようになります。だから「ポイントは引かれたのに注文がまだ作られていない」という中途半端な状態が起きません。

### ACID：トランザクションの四つの性質

| 性質 | 意味 |
| --- | --- |
| **A（Atomicity 原子性）** | トランザクション内の操作はすべて成功か、すべて失敗か |
| **C（Consistency 一貫性）** | トランザクションの前後でデータが制約（外部キー、CHECK など）を満たす |
| **I（Isolation 隔離性）** | 同時に進むトランザクション同士は互いに干渉せず、一つずつ実行されたように見える |
| **D（Durability 永続性）** | コミットしたら、停電してもデータが消えない |

:::tip[💡 ヒント]
大切な一括処理（会計、在庫の差し引き、ユーザーの削除など）は、すべてトランザクションで囲むべきです。SQLite では既定で各 SQL が自動的に自分のトランザクションになります。`BEGIN` を開始すると、`COMMIT` か `ROLLBACK` までがそのトランザクションです。**接続が途中で切れると、未コミットのトランザクションはたいてい自動的に取り消されます**。これは保護の仕組みです。
:::

:::warning[⚠️ よくある間違い]
トランザクションの中でエラー（制約違反など）が起きたとき、**その後の操作はトランザクションに残ったままになることがあります**。状況に応じて `ROLLBACK` が必要です。アプリケーション（たとえば Python）では、ふつう「try ... 成功したら commit、エラーなら rollback」という形で書きます。また、データベースによっては DDL（CREATE TABLE など）を暗黙的にコミットしますが、SQLite は DDL もトランザクションの中に入り、ロールバックできます。
:::

:::example[📝 例題 1：トランザクションの例——在庫を減らし注文を作る]
**問題**：本 1 の在庫を 1 減らし、注文を 1 件追加（id 17、顧客 1、日付 2024-07-01、状態 completed）して、成功したらコミットするトランザクションを書いてください。

**手順**：

1. `BEGIN;` でトランザクションを開始する。
2. `UPDATE books SET stock = stock - 1 WHERE id = 1;`。
3. `INSERT INTO orders (...) VALUES (...);`。
4. `COMMIT;`。

**解答**：

```sql
BEGIN;
UPDATE books SET stock = stock - 1 WHERE id = 1;
INSERT INTO orders (id, customer_id, ordered_at, status)
VALUES (17, 1, '2024-07-01', 'completed');
COMMIT;
```
:::

:::example[📝 例題 2：トランザクションで取り返しのつかない操作を練習する]
**問題**：明さんは `DELETE FROM orders;` の効果を試したいけれど、データを壊すのは怖いそうです。どうすればよいですか？

**手順**：

1. まず `BEGIN;` でトランザクションを開始する。
2. `DELETE FROM orders;` を実行する（`order_items` が参照しているので外部キーで失敗します。先に明細を削除すれば通ります）。
3. 結果を見てから `ROLLBACK;` で変更をすべて取り消す。

**解答**：トランザクションの中で実行し、終わったらすぐ `ROLLBACK;` します。データはトランザクションの前に戻ります。問題ないと確認できてから `COMMIT;` します。
:::

:::try[🧪 やってみよう]
データベースのコピーで `BEGIN;` を実行し、分類 `(6, '音樂')` を 1 件追加して、`SELECT` で見えることを確認します。それから `ROLLBACK;` を実行してもう一度問い合わせ、消えていることを確認しましょう。
:::

:::key[🔑 キーワード]
**トランザクション（transaction）**：「すべて成功か、すべて失敗か」で実行される一組の SQL。**`BEGIN`／`COMMIT`／`ROLLBACK`**：開始・コミット・ロールバック。**ACID**：原子性・一貫性・隔離性・永続性。
:::

:::quiz[🧠 小テスト 7-3]
**1. トランザクションのうち「変更を確定して永久に書き込む」命令はどれですか？**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> 解説：`COMMIT` はトランザクションをコミットして変更を有効にします。`ROLLBACK` は取り消しです。

**2. ACID の「A」は何を表しますか？**
- [x] 原子性：すべて成功か、すべて失敗か
- [ ] 可用性
- [ ] 自動性

> 解説：Atomicity（原子性）は、トランザクションが分割できない単位であり、途中までしか実行されないことがないという性質です。

**3. `BEGIN;` → `DELETE FROM orders;` → `ROLLBACK;` を実行したあと、データの状態はどうなりますか？**
- [x] 実行前と同じで、削除は取り消される
- [ ] 注文がすべて削除される
- [ ] テーブルが削除される

> 解説：`ROLLBACK` はトランザクション内のすべての変更を取り消します。
:::

## 7-4 制約、UPSERT、外部キーの動作

`WHERE` だけでは十分ではありません。データベースは**制約**で、誤ったデータが書き込まれるのを積極的に止められます。

### UNIQUE：重複を許さない

`customers.email` には `UNIQUE` 制約があります。ほかの人と同じ Email の会員を追加してみましょう：

```text
-- ⛔ 會失敗：email 重複
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');
```

データベースは `UNIQUE constraint failed: customers.email` と返します。「重複したら無視したい」ときは `INSERT OR IGNORE` を使います：

```sql
INSERT OR IGNORE INTO customers (id, name, email, city, joined_at)
VALUES (10, '測試會員', 'ming@example.com', '台北', '2024-07-01');

SELECT changes() AS inserted_rows;
```

```text
inserted_rows
0
```

`changes()` は直前の SQL が影響した行数を返します。`0` は無視されたという意味です。

### UPSERT：あれば更新、なければ追加

`ON CONFLICT ... DO UPDATE`（UPSERT と呼ばれます）は、まず追加を試み、衝突（たとえば主キーの重複）が起きたら更新に切り替えます：

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '桃園', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET
  name = excluded.name,
  email = excluded.email,
  city = excluded.city;
```

`excluded` は「今回もともと挿入しようとしたが、衝突のため入らなかった値」を指します。最初に実行すると id = 10 が追加されます。もう一度実行して都市を `'新竹'` に変えてみましょう：

```sql
INSERT INTO customers (id, name, email, city, joined_at)
VALUES (10, '張小華', 'xiaohua@example.com', '新竹', '2024-07-01')
ON CONFLICT (id) DO UPDATE SET city = excluded.city;

SELECT id, name, city FROM customers WHERE id = 10;
```

```text
id | name   | city
10 | 張小華 | 新竹
```

### CHECK：条件を自分で定義する

`order_items.quantity` には `CHECK (quantity > 0)` があります。数量 0 を書き込んでみましょう：

```text
-- ⛔ 會失敗：CHECK 約束
INSERT INTO order_items (id, order_id, book_id, quantity, unit_price)
VALUES (27, 1, 1, 0, 420);
```

`CHECK constraint failed: quantity > 0` になります。制約は入口の警備員のようなもので、誤ったデータはそもそもテーブルに入れません。

### 外部キーの動作：ON DELETE CASCADE

外部キーには「親データが削除されたとき、子データをどうするか」も設定できます：

| 動作 | 意味 |
| --- | --- |
| `ON DELETE CASCADE` | 一緒に削除する |
| `ON DELETE SET NULL` | 外部キーの列を NULL にする |
| `ON DELETE RESTRICT`／既定 | 削除を許さない（子データがあると止める） |

デモ：

```sql
CREATE TABLE demo_parent (id INTEGER PRIMARY KEY);

CREATE TABLE demo_child (
  id INTEGER PRIMARY KEY,
  parent_id INTEGER REFERENCES demo_parent(id) ON DELETE CASCADE
);

INSERT INTO demo_parent VALUES (1);
INSERT INTO demo_child VALUES (1, 1);

DELETE FROM demo_parent WHERE id = 1;

SELECT COUNT(*) AS remaining_children FROM demo_child;

DROP TABLE demo_child;
DROP TABLE demo_parent;
```

```text
remaining_children
0
```

親データを削除すると、子データも自動的に削除され、0 行になります。**注意：SQLite は先に `PRAGMA foreign_keys = ON;` を実行しないと、外部キーの動作は有効になりません**（接続ごとに一度実行が必要です）。

:::tip[💡 ヒント]
「あれば更新、なければ追加」という場面はよくあります（外部データの同期など）。SQLite、PostgreSQL、MySQL 8 はどれも `ON CONFLICT ... DO UPDATE` に対応しています（PostgreSQL も `ON CONFLICT`、MySQL は `ON DUPLICATE KEY UPDATE` と書きます）。書き方は違いますが、考え方は同じです。
:::

:::warning[⚠️ よくある間違い]
`INSERT OR REPLACE`（SQLite の書き方）は「重複したら置き換える」という効果もありますが、実際の動きは「**まず古い行を削除してから、新しい行を挿入する**」です。古い行がほかのテーブルから参照されていて `ON DELETE CASCADE` が設定されていると、関連するデータまで削除されることがあり、自動採番の番号も変わる可能性があります。既存のデータを更新したいときは、`ON CONFLICT ... DO UPDATE` を優先してください。
:::

:::example[📝 例題 1：UPSERT で会員の都市を更新する]
**問題**：すでに `id = 10` の会員があり、「桃園」から「新竹」に変えたいとします。UPSERT の書き方で完成させてください。

**手順**：

1. `INSERT INTO customers (...) VALUES (...)` に id 10 と新しい都市を入れる。
2. 末尾に `ON CONFLICT (id) DO UPDATE SET city = excluded.city;` を付ける。
3. `SELECT` で `city` が `'新竹'` になっていることを確認する。

**解答**：この節の UPSERT の例の SQL を参照してください。
:::

:::example[📝 例題 2：重複する Email を追加するとどうなる？]
**問題**：`INSERT INTO customers (id, name, email, city, joined_at) VALUES (11, '小李', 'ming@example.com', '台北', '2024-08-01');` を実行すると何が起きますか？「重複してもエラーにしない」にはどう書けばよいですか？

**手順**：

1. `ming@example.com` はすでに `id = 1` が使っており、`email` には `UNIQUE` 制約がある。
2. 実行すると `UNIQUE constraint failed: customers.email` になる。
3. 無視したいなら `INSERT OR IGNORE INTO customers ...` に変える。

**解答**：`UNIQUE` 制約で失敗します。重複を無視したいなら `INSERT OR IGNORE INTO customers ...` に変えてください。
:::

:::try[🧪 やってみよう]
自分のデータベースでこの節の「⛔ 失敗する」デモを実行し、実際のエラーメッセージを書き留めてください。さらに `quantity` を 1 に変えて、追加できることを確認しましょう。
:::

:::key[🔑 キーワード]
**制約（constraint）**：`NOT NULL`、`UNIQUE`、`CHECK`、`PRIMARY KEY`、外部キー。**UPSERT**：`INSERT ... ON CONFLICT ... DO UPDATE`。**`excluded`**：衝突のときに挿入しようとした値。**`ON DELETE CASCADE`**：親データの削除に合わせて子データを自動で削除する。**`changes()`**：直前の SQL が影響した行数。
:::

:::quiz[🧠 小テスト 7-4]
**1. 同じ Email が二度登録されるのを防げる制約はどれですか？**
- [x] `UNIQUE`
- [ ] `NOT NULL`
- [ ] `DEFAULT`

> 解説：`UNIQUE` は重複する値を許しません。

**2. `ON CONFLICT (id) DO UPDATE SET city = excluded.city` の意味は何ですか？**
- [x] 主キーが衝突したとき、今回挿入しようとした `city` の値で既存のデータを更新する
- [ ] 挿入のたびに新しい行を追加する。重複しても同じ
- [ ] 衝突したレコードを削除する

> 解説：これが UPSERT の書き方で、衝突したときに更新に切り替えます。

**3. `ON DELETE CASCADE` の働きは何ですか？**
- [x] 親データが削除されると、子データも自動的に一緒に削除される
- [ ] 削除のときに確認のウィンドウが出る
- [ ] データを別のテーブルに移す

> 解説：連鎖削除です。「注文を削除したら明細も一緒に削除する」関係に向いています。
:::

:::challenge[🔥 チャレンジ]
トランザクションを書いてください：注文 8 の状態を `completed` に変え、注文 8 の二つの明細（`id = 13`、`14`）に対応する書籍の在庫を、それぞれその数量（`quantity` は 1）だけ減らします。全部成功したら `COMMIT`、途中でどれか 1 歩でも失敗したら `ROLLBACK` します。ヒント：まず `SELECT` で二つの `book_id` と数量を調べましょう。
:::

:::exam[🏆 章末テスト：第 7 章]
**1. データベースのある 1 件のデータを変更したいとき、どの文を使いますか？**
- [x] `UPDATE books SET price = 500 WHERE id = 2;`
- [ ] `INSERT INTO books SET price = 500;`
- [ ] `DELETE FROM books WHERE id = 2;`

> 解説：データの変更は `UPDATE ... SET ... WHERE` を使います。

**2. `UPDATE` に `WHERE` を付け忘れるとどうなりますか？**
- [x] テーブルのすべての行が変更される
- [ ] 1 行だけが変更される
- [ ] 自動的に `SELECT` になる

> 解説：制限条件がないと、すべての行に適用されます。

**3. 次のうち「すべてのデータを削除し、テーブル構造は残す」のはどれですか？**
- [x] `DELETE FROM orders;`
- [ ] `DROP TABLE orders;`
- [ ] `SELECT * FROM orders;`

> 解説：`DELETE FROM テーブル;` はデータを空にし、テーブルは残ります。

**4. トランザクションで「コミットを確認する」命令はどれですか？**
- [x] `COMMIT`
- [ ] `ROLLBACK`
- [ ] `BEGIN`

> 解説：`COMMIT` でトランザクション内の変更を有効にします。

**5. トランザクションの中で `DELETE` を実行し、そのあと `ROLLBACK` を実行すると、結果はどうなりますか？**
- [x] データがトランザクションの前に戻る
- [ ] データがすべて消える
- [ ] システムの再起動が必要になる

> 解説：`ROLLBACK` はトランザクション全体の変更を取り消します。

**6. 外部キーで関連する二つのテーブルのデータを削除するとき、どちらを先に削除しますか？**
- [x] 子テーブル（ほかのテーブルを指す外部キーを持つテーブル）を先に
- [ ] 親テーブルを先に
- [ ] 順序は関係なく、必ず成功する

> 解説：先に子データを削除すれば、外部キー制約に違反しません。

**7. 「なければ追加し、すでにあれば更新する」文を書くには、何を使いますか？**
- [x] `INSERT ... ON CONFLICT (...) DO UPDATE ...`
- [ ] `UPDATE ... INSERT ...`
- [ ] `SELECT ... IF NOT EXISTS ...`

> 解説：SQLite と PostgreSQL の UPSERT は `ON CONFLICT ... DO UPDATE` です。

**8. `CHECK (quantity > 0)` 制約があるとき、`quantity = 0` のデータを追加するとどうなりますか？**
- [x] 追加は失敗し、`CHECK constraint failed` が返る
- [ ] 自動的に 1 に変わる
- [ ] 追加は成功するが異常として記録される

> 解説：`CHECK` 制約に合わないときは、書き込みを直接拒否します。

**9. 次のうち、トランザクションの ACID の「D」はどれですか？**
- [x] 永続性（Durability）：コミットしたデータは停電しても消えない
- [ ] デバッグ性
- [ ] 依存性

> 解説：Durability は、一度 `COMMIT` した変更が永続的に保存されることを意味します。

**10. 一つのトランザクションで「先に引き落とし、次に注文を作成」して、注文の作成が失敗したとき、正しい対応は？**
- [x] `ROLLBACK` を実行し、引き落としも取り消す
- [ ] そのまま `COMMIT` を実行する
- [ ] 何もしない。データベースが自動的に半分だけ残す

> 解説：トランザクションの考え方は全部成功か全部失敗かです。どこか 1 歩でも失敗したらロールバックします。
:::
