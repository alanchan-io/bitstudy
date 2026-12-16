---
title: サブクエリ、CTE、ビュー
order: 6
level: 2
minutes: 22
summary: '一つのクエリをもう一つのクエリの中に入れる方法を学びます：単一値のサブクエリ、IN と EXISTS の相関サブクエリ、FROM の中の派生テーブル、WITH の CTE（再帰を含む）、そして VIEW でよく使うクエリを保存する方法。'
---

:::note[📌 この章のポイント]
「まず結果を計算して、それを条件に使う」という問題があります：たとえば「平均価格より高い本はどれ？」です。この章では**サブクエリ**（クエリの中に別のクエリを置く）、**CTE**（`WITH` でクエリに名前を付ける）、そして**ビュー**（`VIEW` でクエリをデータベースに保存する）を学びます。
:::

## 6-1 サブクエリ：クエリの結果を条件にする

**サブクエリ（subquery）**とは「クエリの中のクエリ」で、括弧で囲みます。最も簡単な使い方は `WHERE` の中に置き、比較できる一つの値を生み出すことです：

```sql
SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;
```

```text
title                | price
SQL 實戰手冊         | 560
Python 資料分析入門 | 520
資料庫原理入門       | 480
創意行銷密碼         | 450
程式設計的第一步     | 420
```

実行するとき、データベースはまず括弧の中の `(SELECT AVG(price) FROM books)` を実行して平均価格 390.0 を計算し、それから外側の `price` と比較します。このように**一つの値だけ**（1 行 1 列）を返すサブクエリを**単一値サブクエリ（scalar subquery）**と呼びます。

### IN とサブクエリの組み合わせ

サブクエリが一列のリストを返すときは、`IN` と組み合わせられます：

```sql
SELECT name, email
FROM customers
WHERE city IN (SELECT city FROM customers WHERE name = '王小明')
ORDER BY id;
```

```text
name   | email
王小明 | ming@example.com
黃美華 | meihua@example.com
郭佩君 | peijun@example.com
```

意味は「まず王小明が住んでいる都市（台北）を探し、それから台北に住むすべての会員を探す」です。何重にも入れ子にすることもできます：

```sql
SELECT name
FROM customers
WHERE id IN (
  SELECT customer_id
  FROM orders
  WHERE id IN (
    SELECT order_id
    FROM order_items
    WHERE book_id = 2
  )
)
ORDER BY id;
```

```text
name
王小明
陳志明
李心怡
```

この文が問い合わせているのは：「《SQL 實戰手冊》（`book_id = 2`）を買った会員は誰か」です（内側で注文を探し → 中層で顧客番号を探し → 外層で名前を探す）。

### 相関サブクエリ

サブクエリは**外側の列を参照する**こともできます。これを相関サブクエリ（correlated subquery）と呼びます。たとえば「**同じ分類の**平均価格より高い本」を探すには：

```sql
SELECT title, price
FROM books b
WHERE price > (SELECT AVG(price) FROM books WHERE category_id = b.category_id)
ORDER BY b.id;
```

```text
title                | price
SQL 實戰手冊         | 560
深夜書店             | 360
城市漫遊記           | 350
創意行銷密碼         | 450
簡單做菜 100 道      | 300
Python 資料分析入門 | 520
```

外側の各行ごとに、データベースは内側のサブクエリを一度実行します（`b.category_id` はそれに応じて変わります）。だから結果は「各分類の中で平均より高い本」になります。

:::tip[💡 ヒント]
サブクエリのもう一つの形は `SELECT` の中に置き、各行について数値を一つ計算する使い方です：
`SELECT title, (SELECT COUNT(*) FROM order_items oi WHERE oi.book_id = b.id) AS sold FROM books b;` これは各書籍が注文された「明細の件数」を一覧します。ただしデータ量が多いときは、たいてい `JOIN + GROUP BY` のほうが効率的です。
:::

:::warning[⚠️ よくある間違い]
単一値サブクエリは必ず**一つの値だけ**を返さなければなりません。`WHERE price > (SELECT price FROM books WHERE category_id = 2)` と書くと、その分類には本が 4 冊あるので `sub-select returns 4 columns - expected 1`（または `more than one row`）になります。このエラーメッセージは覚えておきましょう：括弧の中のクエリが複数の行を返す可能性がある、という意味です。リストと比較したいときは `IN`、`EXISTS`、または `MAX()` を加えます。
:::

:::example[📝 例題 1：全体の平均価格より高い本]
**問題**：すべての書籍の平均価格より高い本の書名と価格を、価格の高い順に挙げてください。

**手順**：

1. まず平均を計算：`SELECT AVG(price) FROM books`。
2. 条件にする：`WHERE price > (SELECT AVG(price) FROM books)`。
3. 並べ替え：`ORDER BY price DESC`。

**解答**：

```sql
SELECT title, price
FROM books
WHERE price > (SELECT AVG(price) FROM books)
ORDER BY price DESC;
```
:::

:::example[📝 例題 2：同じ都市に住む会員]
**問題**：「王小明」と同じ都市に住む会員の名前と Email を挙げてください。

**手順**：

1. サブクエリで王小明の都市を探す：`SELECT city FROM customers WHERE name = '王小明'`。
2. 外側で `WHERE city IN (...)` を使って同じ都市の会員を探す。
3. `ORDER BY id` で並べる。

**解答**：

```sql
SELECT name, email
FROM customers
WHERE city IN (SELECT city FROM customers WHERE name = '王小明')
ORDER BY id;
```

結果は王小明、黃美華、郭佩君の台北の会員 3 人です。
:::

:::try[🧪 やってみよう]
「電腦科技の分類の平均価格」より高い本の書名と価格を挙げる SQL を書いてみましょう（まず考えてみてください：電腦科技の平均価格はいくらでしょう？495.0 です）。
:::

:::key[🔑 キーワード]
**サブクエリ（subquery）**：括弧の中にある別のクエリ。**単一値サブクエリ**：一つの値だけを返す。**相関サブクエリ**：サブクエリが外側のクエリの列を参照する。
:::

:::quiz[🧠 小テスト 6-1]
**1. 次のうち、`WHERE price > (...)` の中に置けるサブクエリはどれですか？**
- [x] 単一の値（1 行 1 列）だけを返すクエリ
- [ ] 複数の列を返すクエリ
- [ ] どんなクエリでも置ける

> 解説：単一値サブクエリは一つの値しか返せません。複数行や複数列のクエリはエラーになります。

**2. `WHERE city IN (SELECT city FROM customers WHERE name = '王小明')` の意味は何ですか？**
- [x] 王小明と同じ都市に住む会員を探す
- [ ] 台北に住んでいない会員を探す
- [ ] 王小明のデータを削除する

> 解説：サブクエリがまず「王小明」の都市を探し、それを `IN` が同じ都市と比較します。

**3. 相関サブクエリ（correlated subquery）について正しい説明はどれですか？**
- [x] サブクエリが外側のクエリの列の値を参照する
- [ ] サブクエリは必ず `SELECT` のあとに置く
- [ ] 相関サブクエリは `WHERE` で使えない

> 解説：相関サブクエリは外側の列を使うので、外側の行ごとに内側が計算され直すことがあります。
:::

## 6-2 EXISTS と NOT EXISTS

`EXISTS` は「**条件に合うデータが存在するか**」を問うために使います。サブクエリが 1 行でも返せば真で、何を返したかは気にしません。相関サブクエリとの組み合わせがとてもよく合います：

```sql
SELECT c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'completed'
)
ORDER BY c.id;
```

```text
name
王小明
林雅婷
陳志明
黃美華
張家豪
郭佩君
```

この文は「**少なくとも 1 件の完了した注文がある**会員を一覧する」です。サブクエリの中の `SELECT 1` はただの場所埋めで（`SELECT *` でもかまいません）、`EXISTS` は「あるかないか」しか見ないからです。

### NOT EXISTS：「一度もなかった」を探す

`NOT` を付けると「存在しない」になります：

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

```text
title
資料庫原理入門
居家收納指南
```

この二冊は「キャンセルされた」注文（注文 5 と 14）にしか現れていないので、一度も実際には売れていません。同じテクニックで注文のない顧客も探せます：

```sql
SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)
ORDER BY c.id;
```

```text
name
曾建國
```

### EXISTS と IN の違い

| 比較 | `IN` | `EXISTS` |
| --- | --- | --- |
| 意味 | 値がリストの中にある | サブクエリにデータの行がある |
| サブクエリに NULL がある | `NOT IN` は 1 行も取得できないことがある（注意が必要） | NULL の影響を受けない |
| 向いている場面 | サブクエリの結果が小さい | サブクエリが「あるかどうか」を素早く判断できる |

:::tip[💡 ヒント]
`NOT EXISTS` は `NOT IN` より安全なことがよくあります：`WHERE id NOT IN (SELECT customer_id FROM orders)` で `customer_id` 列に `NULL` があると、条件全体が「不明」になり、結果が 1 行も返らなくなります。`NOT EXISTS` に変えればこの落とし穴を避けられます。
:::

:::warning[⚠️ よくある間違い]
`EXISTS` のサブクエリには、必ず外側との関連条件（たとえば `o.customer_id = c.id`）を書いてください。そうしないとサブクエリが外側と無関係になり、「orders テーブルにデータさえあれば、すべての会員が条件に合う」という結果になってしまいます。
:::

:::example[📝 例題 1：完了した注文がある会員を一覧する]
**問題**：少なくとも 1 件の完了した注文がある会員の名前を一覧してください。

**手順**：

1. 外側で `customers c` を問い合わせる。
2. `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed')` を使う。
3. `c.id` で並べる。

**解答**：この節の最初のクエリのとおりで、結果は王小明、林雅婷、陳志明、黃美華、張家豪、郭佩君です。
:::

:::example[📝 例題 2：完了した注文で一度も買われていない本]
**問題**：どの「完了した」注文明細にも現れていない本を探してください。

**手順**：

1. 外側で `books b` を問い合わせる。
2. 内側で `NOT EXISTS` を使い、`order_items` と `orders` を結合したうえで `status = 'completed'` を判断する。
3. 条件に `oi.book_id = b.id` で結び付ける。

**解答**：

```sql
SELECT b.title
FROM books b
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi
  JOIN orders o ON o.id = oi.order_id
  WHERE oi.book_id = b.id AND o.status = 'completed'
)
ORDER BY b.id;
```

結果は《資料庫原理入門》と《居家收納指南》です。
:::

:::try[🧪 やってみよう]
`EXISTS` を使って「価格が 500 より高い本がある」分類の番号と分類名を一覧する SQL を書いてください（ヒント：サブクエリは `SELECT 1 FROM books b WHERE b.category_id = c.id AND b.price > 500` とできます）。
:::

:::key[🔑 キーワード]
**`EXISTS`**：サブクエリにデータの行があるか。**`NOT EXISTS`**：サブクエリにデータの行がない。**相関サブクエリ**：サブクエリが外側の列を使って何を問い合わせるか決める。
:::

:::quiz[🧠 小テスト 6-2]
**1. `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` の意味は？**
- [x] 外側の顧客に少なくとも 1 件の注文がある
- [ ] すべての顧客に注文がある
- [ ] 注文の数が 1 に等しい

> 解説：`EXISTS` はサブクエリが行を返すかどうかだけを見ます。「少なくとも 1 件ある」と同じ意味です。

**2. 「注文が一件もない顧客」を探すとき、最も安全な書き方はどれですか？**
- [x] `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`
- [ ] `WHERE NOT ID IN (SELECT customer_id FROM orders)`
- [ ] `WHERE orders = 0`

> 解説：`NOT EXISTS` は NULL の影響を受けません。`NOT IN` のリストに NULL があると、結果が全く返らない可能性があります。

**3. なぜ `EXISTS` のサブクエリはよく `SELECT 1` と書くのですか？**
- [x] 「データの行があるか」しか関心がなく、返す列は重要でないから
- [ ] `SELECT *` がエラーになるから
- [ ] SQL の規格で 1 と書くこと決められているから

> 解説：`EXISTS` はサブクエリに結果があるかだけを見るので、`SELECT 1` が簡潔で分かりやすいです。
:::

## 6-3 派生テーブルと CTE

### FROM の中のサブクエリ：派生テーブル

サブクエリは `WHERE` だけでなく `FROM` の中にも置け、「一時的なテーブル」として扱えます。これを**派生テーブル（derived table）**と呼びます。**必ず別名を付ける必要があります**：

```sql
SELECT *
FROM (
  SELECT category_id, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
) t
WHERE avg_price > 400
ORDER BY category_id;
```

```text
category_id | avg_price
2           | 495.0
3           | 415.0
```

データベースはまず括弧内のグループ化クエリを実行し（結果を `t` と呼ぶ）、それから `t` に対して絞り込みを行います。この書き方なら「まず集計して、それから絞り込む」という手順を二層に分けられ、分かりやすくなります。

### WITH 子句：CTE（共通テーブル式）

`WITH` を使うとクエリに名前を付け、あとで参照できます。この名前付きのクエリを **CTE（Common Table Expression）** と呼びます。入れ子のサブクエリよりずっと読みやすいです：

```sql
WITH category_stats AS (
  SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
)
SELECT cs.category_id, c.name, cs.books, cs.avg_price
FROM category_stats cs
JOIN categories c ON c.id = cs.category_id
ORDER BY cs.avg_price DESC;
```

```text
category_id | name     | books | avg_price
2           | 電腦科技 | 4     | 495.0
3           | 商業理財 | 2     | 415.0
1           | 文學小說 | 4     | 322.5
4           | 生活風格 | 2     | 290.0
```

`WITH category_stats AS (...)` は、このクエリの中にだけ存在する一時的なテーブルを定義します。続く主クエリでは、普通のテーブルと同じように使えます（ほかのテーブルとの JOIN もできます）。

### 複数の CTE と「小さなステップに分ける」

複数の CTE を定義でき、後ろの CTE が前の CTE を参照できます。たとえば、まず顧客ごとの完了注文の合計金額を計算し、それを顧客名簿と `LEFT JOIN` します：

```sql
WITH totals AS (
  SELECT o.customer_id, SUM(oi.quantity * oi.unit_price) AS amount
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  WHERE o.status = 'completed'
  GROUP BY o.customer_id
)
SELECT c.name, COALESCE(t.amount, 0) AS amount
FROM customers c
LEFT JOIN totals t ON t.customer_id = c.id
ORDER BY amount DESC, c.id;
```

```text
name   | amount
王小明 | 2420
陳志明 | 2160
林雅婷 | 1470
張家豪 | 900
郭佩君 | 670
黃美華 | 620
李心怡 | 0
吳俊宏 | 0
曾建國 | 0
```

### 再帰 CTE：数字の連続を自分で生み出す

CTE の前に `RECURSIVE` を付けると、クエリが「自分自身を呼び出す」ことができ、数列の生成や木構造の展開によく使います：

```sql
WITH RECURSIVE nums(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM nums WHERE n < 10
)
SELECT n FROM nums;
```

```text
n
1
2
3
4
5
6
7
8
9
10
```

この SQL の意味は：まず `1` を入れ、それから「1 を足して戻す」ことを `n` が 10 になるまで繰り返す、というものです。実際には「社員 → 部下 → 部下の部下」のような階層データを展開するのにも使います。

:::tip[💡 ヒント]
ある SQL に三層以上のサブクエリが出てきたら、`WITH` で名前付きの CTE に分ける頃合いです。読みやすいだけでなく、デバッグのときに特定の CTE だけを実行して結果が正しいか確かめられます。
:::

:::warning[⚠️ よくある間違い]
`FROM (SELECT ...)` の中には必ず別名が必要です。`SELECT * FROM (SELECT ...)` は `subquery in FROM must have an alias` になります。また、SQLite と PostgreSQL の CTE は既定で「実体化」（先に計算して保存）されることが多く、非常に複雑なクエリでは直接 JOIN するより遅くなる場合があります。性能問題に気付いたら、クエリプランを確認してください（第 9 章）。
:::

:::example[📝 例題 1：CTE で分類ごとの統計を書く]
**問題**：`WITH` を使って、各分類の名前、冊数、平均価格を平均価格の高い順に書いてください。

**手順**：

1. CTE `category_stats`：`category_id` でグループ化し、`COUNT(*)` と `ROUND(AVG(price), 1)` を計算する。
2. 主クエリ：`category_stats` と `categories` を JOIN して分類名を取得する。
3. `avg_price DESC` で並べる。

**解答**：

```sql
WITH category_stats AS (
  SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
  FROM books
  GROUP BY category_id
)
SELECT cs.category_id, c.name, cs.books, cs.avg_price
FROM category_stats cs
JOIN categories c ON c.id = cs.category_id
ORDER BY cs.avg_price DESC;
```
:::

:::example[📝 例題 2：平均価格が最も高い分類を探す]
**問題**：平均価格が最も高い分類の番号を探す SQL を書いてください（ヒント：まずグループ化し、次に `ORDER BY ... LIMIT 1`）。

**手順**：

1. グループ化して平均を計算：`SELECT category_id, AVG(price) AS avg_price FROM books GROUP BY category_id`。
2. 平均価格の高い順に並べる。
3. 1 行目のだけを取る：`LIMIT 1`。

**解答**：

```sql
SELECT category_id, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY avg_price DESC
LIMIT 1;
```

平均価格が最も高いのは分類 2「電腦科技」（495.0）です。
:::

:::try[🧪 やってみよう]
`WITH RECURSIVE` で 1 から 5 までの数字を生成し、`n * n`（二乗）の列も加えてみましょう。
:::

:::key[🔑 キーワード]
**派生テーブル**：`FROM` の中のサブクエリ。別名が必須。**CTE（Common Table Expression）**：`WITH 名前 AS (...)` で定義する名前付きの一時クエリ。**再帰 CTE**：`WITH RECURSIVE`。自分自身を参照して数列や階層を生み出せる。
:::

:::quiz[🧠 小テスト 6-3]
**1. `FROM (SELECT ...) t` の `t` は何ですか？**
- [x] 派生テーブルの別名（必須）
- [ ] テーブル名は必ず `t` でなければならない
- [ ] 列名

> 解説：FROM の中のサブクエリには必ず別名が必要です。ないと `subquery in FROM must have an alias` になります。

**2. `WITH stats AS (...)` の目的は何ですか？**
- [x] クエリに名前を付け、主クエリから参照できるようにする
- [ ] 永久に存在するテーブルを作る
- [ ] テーブルを削除する

> 解説：`WITH` は CTE を定義し、そのクエリの中でだけ有効です。読みやすく、繰り返し参照もできます。

**3. `WITH RECURSIVE` は最もよく何に使われますか？**
- [x] 数列を生成したり、階層構造を展開したりする
- [ ] テーブルを削除する
- [ ] データ型を変更する

> 解説：再帰 CTE は停止条件が成り立つまで自分自身を参照し続けます。最もよくある例は 1 から N までの生成です。
:::

## 6-4 ビュー：よく使うクエリをデータベースに保存する

あるクエリがよく使われる（たとえば分類ごとの統計）なら、毎回書き直すのは面倒です。**ビュー（VIEW）**はクエリを「保存して名前を付け」、あとでテーブルのように問い合わせられるようにするものです：

```sql
CREATE VIEW v_category_stats AS
SELECT c.id AS category_id,
       c.name AS category_name,
       COUNT(b.id) AS book_count,
       ROUND(AVG(b.price), 1) AS avg_price
FROM categories c
LEFT JOIN books b ON b.category_id = c.id
GROUP BY c.id;
```

作成したあとは、テーブルを使うのと同じように使えます：

```sql
SELECT * FROM v_category_stats ORDER BY category_id;
```

```text
category_id | category_name | book_count | avg_price
1           | 文學小說      | 4          | 322.5
2           | 電腦科技      | 4          | 495.0
3           | 商業理財      | 2          | 415.0
4           | 生活風格      | 2          | 290.0
```

条件を付けることもできます：

```sql
SELECT * FROM v_category_stats WHERE book_count >= 3 ORDER BY category_id;
```

データベースにあるビューを一覧する：

```sql
SELECT name FROM sqlite_master WHERE type = 'view';
```

不要になったら `DROP VIEW` を使います：

```sql
DROP VIEW v_category_stats;
```

### ビューの利点

- **クエリの簡略化**：複雑な JOIN や集計を VIEW の中に隠し、画面側のプログラムは簡単な `SELECT` を一句書くだけで済みます。
- **一貫性**：みんなが同じ VIEW を使うので、集計の定義がばらばらになりません。
- **安全性**：基底のテーブルを直接公開せず VIEW だけを公開することで、不要な列（たとえばパスワード）を隠せます。
- **容量を取らない**：VIEW は「クエリの定義」だけを保存し、データ自体はもとのテーブルから来ます（問い合わせのたびに再計算されます）。

### ビューの制限

ビューは**通常は読み取り専用**です：SQLite では、「単純な SELECT」で集計や演算を含まない簡単な VIEW だけが `INSERT` や `UPDATE` の対象になり得ます（条件が多く、実際には VIEW に直接書き込むことはおすすめしません）。データを変更するときは基底のテーブルを変更してください。どうしても VIEW 経由で書き込みたい場合は、SQLite に `INSTEAD OF` トリガーがありますが、これは上級の話題です。

:::tip[💡 ヒント]
ビューに名前を付けるときは `v_` という接頭語（たとえば `v_category_stats`）を付けると、実在のテーブルではなく VIEW だと一目で分かります。SQLite では VIEW とテーブルが同じ名前空間を共有するので、同じ名前は使えません。
:::

:::warning[⚠️ よくある間違い]
VIEW を作ったあと、基底のテーブルの列名が変更されたり削除されたりすると、VIEW を問い合わせたときにエラーになります（VIEW は古い列名を覚えているからです）。テーブル構造を変える前に、依存している VIEW がないか確認しましょう。
:::

:::example[📝 例題 1：「各書籍の販売概要」ビューを作る]
**問題**：ビュー `v_book_sales` を作り、各書籍の `book_id`、`title`、完了した注文での販売数量（売れていないものは 0）を表示してください。

**手順**：

1. `books` を主テーブルにし、`order_items` と `orders` を `LEFT JOIN` する（条件に `status = 'completed'` を含める）。
2. 書籍ごとにグループ化し、`COALESCE(SUM(oi.quantity), 0)` で数量を計算する。
3. `CREATE VIEW v_book_sales AS ...`。

**解答**：

```sql
CREATE VIEW v_book_sales AS
SELECT b.id AS book_id, b.title,
       COALESCE(SUM(CASE WHEN o.status = 'completed' THEN oi.quantity END), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
LEFT JOIN orders o ON o.id = oi.order_id
GROUP BY b.id;
```

あとから `SELECT * FROM v_book_sales ORDER BY sold DESC;` で確認できます。
:::

:::example[📝 例題 2：VIEW と CTE の違い]
**問題**：どんなときに VIEW を使い、どんなときに CTE を使うべきか説明してください。

**手順**：

1. VIEW はデータベースに保存され、問い合わせのたびに使われ、「多くの人・多くの場所で使う」定番のクエリに向く。
2. CTE はクエリ一回の中にだけ存在し、「そのクエリの中で一度だけ使う」一時的な手順に向く。
3. だから、長期的に共有するレポートは VIEW、一回だけの分析は CTE です。

**解答**：長期に再利用し、共有したいものや安全のために使うクエリは VIEW、一回の問い合わせのための一時的な整理は CTE。
:::

:::try[🧪 やってみよう]
ビュー `v_expensive_books` を作り、価格が 400 より高い本の書名・著者・価格だけを含めてください。続けてそれを問い合わせ、最後に `DROP VIEW v_expensive_books;` で削除しましょう。
:::

:::key[🔑 キーワード]
**ビュー（VIEW）**：保存されたクエリ。テーブルのように問い合わせられる。**`CREATE VIEW`／`DROP VIEW`**：ビューの作成と削除。**読み取り専用**：VIEW は通常、データを直接追加・変更できない。**`sqlite_master`**：`type = 'view'` ですべての VIEW を探せる。
:::

:::quiz[🧠 小テスト 6-4]
**1. ビューを作る正しい構文は？**
- [x] `CREATE VIEW v_stats AS SELECT ...;`
- [ ] `CREATE TABLE VIEW v_stats (...);`
- [ ] `SAVE VIEW v_stats AS ...;`

> 解説：`CREATE VIEW 名前 AS クエリ;` です。

**2. VIEW について正しい説明はどれですか？**
- [x] VIEW はクエリの定義だけを保存し、データはもとのテーブルから来る
- [ ] VIEW はデータをもう一つコピーし、容量を使う
- [ ] VIEW を作るともとのテーブルは使えなくなる

> 解説：VIEW は「保存されたクエリ」で、問い合わせのたびに動的に実行されます。データのコピーは保存しません。

**3. SQLite データベースにどんなビューがあるかを見るには、どう問い合わせますか？**
- [x] `SELECT name FROM sqlite_master WHERE type = 'view';`
- [ ] `SHOW VIEWS;`
- [ ] `SELECT * FROM views;`

> 解説：SQLite の `sqlite_master` はすべての table、index、view、trigger を記録しています。
:::

:::challenge[🔥 チャレンジ]
書店は「会員の消費ランキング」を作りたいと考えています：CTE を使って各会員の「完了した」注文の合計金額を計算し、上位 3 名の名前と金額を、その会員の注文件数も添えて一覧してください（ヒント：二つの CTE が必要です。一つは金額、もう一つは件数を計算し、それを `customers` と LEFT JOIN します）。
:::

:::exam[🏆 章末テスト：第 6 章]
**1. `WHERE price > (SELECT AVG(price) FROM books)` の中で、括弧内のクエリを何と呼びますか？**
- [x] サブクエリ（subquery）
- [ ] ビュー（VIEW）
- [ ] トリガー（trigger）

> 解説：別のクエリの中に埋め込まれたクエリをサブクエリと呼びます。

**2. 次のうち `price > (...)` の中に置けるサブクエリはどれですか？**
- [x] 一つの値だけを返す単一値サブクエリ
- [ ] 複数行を返すクエリ
- [ ] テーブル全体を返すクエリ

> 解説：比較演算子の右辺は一つの値でなければなりません。

**3. 「少なくとも 1 件の完了した注文がある」会員を探すのに最も適した書き方は？**
- [x] `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'completed')`
- [ ] `WHERE COUNT(orders) > 0`
- [ ] `WHERE orders.status = 'completed'`（JOIN なし）

> 解説：`EXISTS` と相関サブクエリを使えば、条件に合う注文の行が存在するかを直接判断できます。

**4. 「一度も注文がない会員」を探すとき、最も安全な書き方はどれですか？**
- [x] `NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`
- [ ] `NOT IN`（サブクエリに NULL がある可能性）
- [ ] `orders = NULL`

> 解説：`NOT EXISTS` は NULL の影響を受けないので、`NOT IN` より安全です。

**5. `FROM (SELECT ... GROUP BY ...) t` という書き方を何と呼びますか？**
- [x] 派生テーブル（derived table）
- [ ] 単一値サブクエリ
- [ ] ビュー

> 解説：FROM の中に置くサブクエリを派生テーブルと呼び、別名 `t` が必須です。

**6. CTE の構文キーワードは何ですか？**
- [x] `WITH`
- [ ] `VIEW`
- [ ] `TEMP`

> 解説：`WITH 名前 AS (...)` で CTE を定義します。

**7. 1 から 100 までの数字の連続を生み出すのに最も適した道具はどれですか？**
- [x] `WITH RECURSIVE` の再帰 CTE
- [ ] 普通の `SELECT *`
- [ ] `CREATE VIEW`

> 解説：再帰 CTE は自分自身を参照するので、連続した数列の生成や木構造の展開に向きます。

**8. ビュー（VIEW）の主な利点に含まれないものはどれですか？**
- [x] データを自動でコピーし、書き込みを速くする
- [ ] 複雑なクエリを簡略化できる
- [ ] 機密の列を保護する読み取り専用の視点を提供できる

> 解説：VIEW はデータをコピーせず、書き込みを速くもしません。

**9. `DROP VIEW v_category_stats;` について正しい説明はどれですか？**
- [x] ビューの定義だけを削除し、もとのテーブルとデータには影響しない
- [ ] `categories` と `books` も一緒に削除される
- [ ] `categories` のデータが空になる

> 解説：VIEW はクエリの定義にすぎず、削除しても基底のテーブルには影響しません。

**10. 次のうち「各書籍の販売数量」を返し、あとから他の人が直接問い合わせられるようにできるのはどれですか？**
- [x] `CREATE VIEW v_book_sales AS SELECT ...;`
- [ ] `SELECT ...` の一回限りのクエリ
- [ ] `DELETE FROM books;`

> 解説：繰り返し使う必要があるときは、`CREATE VIEW` でクエリを保存します。
:::
