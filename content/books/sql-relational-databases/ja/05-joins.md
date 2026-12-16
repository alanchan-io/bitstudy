---
title: JOIN で複数のテーブルをつなぐ
order: 5
level: 2
minutes: 22
summary: 'テーブルの別名と JOIN で複数のテーブルをつなぎます：INNER JOIN の突き合わせのしくみ、複数テーブルの結合、LEFT JOIN で「データがない」行を探す方法、自己結合・CROSS JOIN・UNION の基本。'
---

:::note[📌 この章のポイント]
実際のデータベースはテーブル一つだけでできているわけではありません。この章では SQL で最も重要なテクニック、**JOIN** を学びます。主キーと外部キーでテーブルをつなぎ、「注文番号」から「どの本を買い、どのお客様が買ったか」までたどれるようにします。
:::

## 5-1 なぜテーブルを分けるのか：JOIN の考え方

第 1 章で触れたように、重複を避けるためにデータを別々のテーブルに分け、番号で相互に参照します。たとえば `order_items` は `book_id` だけを保存します：

| id | order_id | book_id | quantity | unit_price |
| --- | --- | --- | --- | --- |
| 1 | 1 | 1 | 1 | 420 |
| 2 | 1 | 4 | 2 | 360 |

この表だけ見ても分かるのは「番号 1 と番号 4 の本を買った」ということだけです。書名を知るには、**二つのテーブルをつなぐ**必要があります。`JOIN` はまさにそれをする操作です：**一つのクエリの中で、二つのテーブルをある条件で突き合わせ、一致した行を一つの行にまとめて出力します。**

```sql
SELECT oi.id, oi.book_id, b.title
FROM order_items oi
JOIN books b ON oi.book_id = b.id
ORDER BY oi.id
LIMIT 5;
```

```text
id | book_id | title
1  | 1       | 程式設計的第一步
2  | 4       | 深夜書店
3  | 7       | 小資理財術
4  | 2       | SQL 實戰手冊
5  | 9       | 簡單做菜 100 道
```

### この SQL を分解する

1. `FROM order_items oi`：`order_items` テーブルから始め、**別名** `oi`（Alias）を付けます。
2. `JOIN books b`：`books` テーブルを結合します。別名は `b`。
3. `ON oi.book_id = b.id`：結合条件——`order_items` の `book_id` が `books` の `id` と等しいこと。
4. `SELECT oi.id, oi.book_id, b.title`：二つのテーブルにはどちらにも `id` 列があるので、「別名.列名」でどちらのテーブルのものか示す必要があります。

**なぜ別名を付けるのか？** 二つのテーブルに同じ名前の列（たとえばどちらにも `id`）があるとき、データベースはどちらかはっきりさせてほしいからです。別名 `oi`、`b` を付ければ、`oi.id` と `b.id` は一目で分かり、入力もずっと楽になります。

:::tip[💡 ヒント]
別名はテーブルの英語の略称を使うのが習慣です（`orders` → `o`、`books` → `b`、`customers` → `c`、`order_items` → `oi`）。三つ四つのテーブルを結合するときは、規則を統一すると列名を書き間違える確率がぐっと下がります。
:::

:::warning[⚠️ よくある間違い]
**`ON` 条件を書き忘れる**：`SELECT * FROM order_items, books;` は条件がないので「すべての行とすべての行を突き合わせる」（直積・カルテシアン積）になり、26 行の `order_items` に 12 行の `books` を掛けて 312 行になります。まったく意味がなく、しかも遅いです。複数テーブルを結合するときは必ず `ON` を書きます。
:::

:::example[📝 例題 1：JOIN クエリを読む]
**問題**：この SQL が何をしているか説明してください：
`SELECT oi.id, b.title FROM order_items oi JOIN books b ON oi.book_id = b.id WHERE oi.order_id = 1;`

**手順**：

1. `FROM order_items oi JOIN books b ON oi.book_id = b.id`：注文明細と書籍テーブルを「明細の book_id = 本の id」で突き合わせる。
2. `WHERE oi.order_id = 1`：注文 1 の明細だけを見る。
3. `SELECT oi.id, b.title`：明細番号と書名を表示する。

**解答**：注文 1 で購入された各書籍を探し、明細番号と書名を表示する。
:::

:::example[📝 例題 2：JOIN の結合条件を選ぶ]
**問題**：`orders`（注文）と `customers`（会員）をつなぐには、どの条件を使えばよいですか？

**手順**：

1. `orders` の `customer_id` は外部キーで、`customers` の `id` を指す。
2. だから結合条件は `orders.customer_id = customers.id`。
3. `JOIN customers c ON c.id = o.customer_id` と書く。

**解答**：`JOIN customers c ON c.id = o.customer_id`。
:::

:::try[🧪 やってみよう]
`books` と `categories` をつなぎ、書名と分類名を表示する SQL を書いてください（ヒント：`b.category_id = c.id`）。先頭 5 行だけ取ります。
:::

:::key[🔑 キーワード]
**JOIN**：複数のテーブルを結合する。**テーブル別名（table alias）**：`FROM books b` の `b`。**`ON`**：結合条件を指定する。**直積**：結合条件がないとき、二つのテーブルの行数が掛け合わされた結果。
:::

:::quiz[🧠 小テスト 5-1]
**1. `SELECT ... FROM order_items oi JOIN books b ON oi.book_id = b.id` で、`ON` のあとの条件は何をしていますか？**
- [x] 二つのテーブルをどう突き合わせるかを指定している
- [ ] 価格が 400 より高い本を絞り込んでいる
- [ ] 二つのテーブルを並べ替えている

> 解説：`ON` は結合条件で、どの行とどの行を対応させるかを決めます。

**2. なぜ `id` ではなく `oi.id` と書くのですか？**
- [x] 二つのテーブルにどちらも `id` 列があるので、どちらのテーブルかを示す必要があるから
- [ ] `id` が予約語だから
- [ ] 効果はなく、見た目だけ

> 解説：同名の列は JOIN であいまいになるので、テーブル別名で指定しなければなりません。

**3. `JOIN` に `ON` 条件を書かないとどうなりますか？**
- [x] 二つのテーブルのすべての行が互いに突き合わされる（直積）
- [ ] クエリは必ずエラーになる
- [ ] 自動的に `id` で結合される

> 解説：結合条件がなければクロス結合になり、結果の行数が爆発します。
:::

## 5-2 INNER JOIN と複数テーブルの結合

`JOIN` は既定で `INNER JOIN`（内部結合）です：**両側とも突き合わせに成功した行だけが結果に現れます**。ある注文の `customer_id` が `customers` テーブルに対応する顧客を見つけられなければ、その注文は一覧に出ません。

```sql
SELECT o.id AS order_id, c.name AS customer, o.ordered_at, o.status
FROM orders o
JOIN customers c ON o.customer_id = c.id
ORDER BY o.id
LIMIT 5;
```

```text
order_id | customer | ordered_at | status
1        | 王小明   | 2023-01-10 | completed
2        | 林雅婷   | 2023-02-05 | completed
3        | 王小明   | 2023-03-12 | completed
4        | 陳志明   | 2023-04-02 | completed
5        | 黃美華   | 2023-05-20 | cancelled
```

### 三つのテーブルを結合する

テーブルが一つ増えるたびに `JOIN ... ON ...` が一つ増えます。注文 1 でどの本を何冊買ったかを見るには、`orders`、`order_items`、`books` の三つが必要です：

```sql
SELECT o.id AS order_id, b.title, oi.quantity, oi.unit_price,
       oi.quantity * oi.unit_price AS subtotal
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN books b ON b.id = oi.book_id
WHERE o.id = 1
ORDER BY oi.id;
```

```text
order_id | title            | quantity | unit_price | subtotal
1        | 程式設計的第一步 | 1        | 420        | 420
1        | 深夜書店         | 2        | 360        | 720
```

### JOIN と集計・絞り込みの組み合わせ

JOIN のあとでも `WHERE`、`GROUP BY`、`ORDER BY` は同じように使えます。たとえば「**完了した注文の中で、書籍ごとの販売数の上位 5 件**」：

```sql
SELECT b.title, SUM(oi.quantity) AS sold
FROM books b
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY b.id
ORDER BY sold DESC, b.id
LIMIT 5;
```

```text
title            | sold
程式設計的第一步 | 3
SQL 實戰手冊     | 3
深夜書店         | 3
海邊的燈塔       | 2
城市漫遊記       | 2
```

### 売上を計算する

`order_items` と `orders` を結合し「完了」した注文だけを取れば、売上を計算できます：

```sql
SELECT SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed';
```

```text
revenue
8240
```

:::tip[💡 ヒント]
JOIN するテーブルがいくつあっても、「テーブル A がテーブル B にどう接続し、B が C にどう接続するか」を条件で明確に書きましょう。順番を適当に入れ替えると多対多の突き合わせになりやすく、結果が重複して集計される原因になります。複数テーブルの JOIN を書く前に、紙に `order_items → orders → customers` の接続経路を描いてみるのがおすすめです。
:::

:::warning[⚠️ よくある間違い]
条件の位置を間違えないでください：`WHERE o.status = 'completed'` は「結合したあとに行を絞り込む」という意味で、条件を `ON` の後ろに書くのとは意味が違います（違いが出るのは `LEFT JOIN` のときです。次の節で説明します）。また、JOIN のあとで `COUNT(*)` を使うときは注意が必要です：1 件の注文が複数の明細と結び付くと複数行として数えられるので、注文数を数えたい場合は `COUNT(DISTINCT o.id)` を使います。
:::

:::example[📝 例題 1：ある顧客の注文をすべて探す]
**問題**：「王小明」のすべての注文番号と注文日を、日付順に一覧する SQL を書いてください。

**手順**：

1. `orders o` と `customers c` を結合し、条件は `o.customer_id = c.id`。
2. `WHERE c.name = '王小明'` で絞り込む。
3. `o.id`、`o.ordered_at` を表示し、`ORDER BY o.id` で並べる。

**解答**：

```sql
SELECT o.id, o.ordered_at
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE c.name = '王小明'
ORDER BY o.id;
```

結果：注文 1（2023-01-10）、注文 3（2023-03-12）、注文 10（2024-01-03）。
:::

:::example[📝 例題 2：電腦科技の分類の本と分類名を挙げる]
**問題**：分類名が「電腦科技」のすべての書名を、書籍番号順に挙げてください。

**手順**：

1. `books b` と `categories c` を `ON b.category_id = c.id` で結合する。
2. 絞り込み：`WHERE c.name = '電腦科技'`。
3. `b.title` を表示する。

**解答**：

```sql
SELECT b.title
FROM books b
JOIN categories c ON b.category_id = c.id
WHERE c.name = '電腦科技'
ORDER BY b.id;
```

結果は《程式設計的第一步》、《SQL 實戰手冊》、《資料庫原理入門》、《Python 資料分析入門》の 4 冊です。
:::

:::try[🧪 やってみよう]
`orders` と `order_items` を結合し、「完了」した各注文の明細金額の合計を計算する SQL を書いてください（ヒント：`GROUP BY o.id`、`SUM(oi.quantity * oi.unit_price)`）。
:::

:::key[🔑 キーワード]
**INNER JOIN**：両側とも突き合わせに成功した行だけを残す。**複数テーブルの結合**：`FROM a JOIN b ON ... JOIN c ON ...`。**`COUNT(DISTINCT 列)`**：結合後に重複を避けて行数を数えるテクニック。
:::

:::quiz[🧠 小テスト 5-2]
**1. `JOIN` の既定はどの結合ですか？**
- [x] INNER JOIN（両側とも突き合わせに成功した行だけを残す）
- [ ] LEFT JOIN
- [ ] CROSS JOIN

> 解説：`JOIN` と書くのは `INNER JOIN` と書くのと同じです。

**2. `orders`、`order_items`、`books` の三つのテーブルを結合するには、`ON` がいくつ必要ですか？**
- [x] 2 個
- [ ] 1 個
- [ ] 3 個

> 解説：テーブルが一つ増えるごとに `ON` が一つ必要です。最初のテーブルに「一回接続」した分が一つ、三つのテーブルなら接続は二つです。

**3. JOIN のあとで `COUNT(*)` を使って注文数を数えると、どんな問題が起きる可能性がありますか？**
- [x] 1 件の注文が複数の明細に対応すると、何度も数えられてしまう
- [ ] まったく問題はない
- [ ] JOIN の中で `COUNT(*)` は使えない

> 解説：結果の行数は突き合わせ後の行数なので、本当の注文数は `COUNT(DISTINCT o.id)` で数えます。
:::

## 5-3 LEFT JOIN：「ない」データも見つけ出す

`INNER JOIN` は突き合わせに成功した行だけを残します。しかし「**各顧客に何件の注文があるか**」を、注文が一件もない顧客も含めて見たいときはどうすればよいでしょう？ここで `LEFT JOIN`（左外部結合）を使います：

**左のテーブル（`customers`）のすべての行が保たれ**、右のテーブル（`orders`）に対応するデータがなければ `NULL` で埋めます。

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

```text
name   | order_count
王小明 | 3
林雅婷 | 3
陳志明 | 2
黃美華 | 2
李心怡 | 2
張家豪 | 1
吳俊宏 | 1
郭佩君 | 1
曾建國 | 0
```

「曾建國」に注目してください：彼には注文がありません。もし `INNER JOIN` なら結果に出てきませんが、`LEFT JOIN` は彼を残し、`COUNT(o.id)` は 0 になります（`COUNT` は NULL を飛ばします）。

### 「注文のない顧客」を探す

逆に `NULL` を利用すれば、対応するデータがない行を探せます：

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

```text
name
曾建國
```

`LEFT JOIN` は「注文が見つからない」行を `o.id = NULL` に埋めるので、`WHERE o.id IS NULL` でそれを取り出せます。これは「**これまで一度も起こらなかった関係**」を見つける標準的な書き方です（たとえば、一度も買われたことのない商品、一度も注文したことのない会員など）。

### LEFT JOIN で都市別の統計を取る

```sql
SELECT c.city, COUNT(DISTINCT c.id) AS customers, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.city
ORDER BY orders DESC, c.city;
```

```text
city   | customers | orders
台北   | 3         | 6
台中   | 3         | 4
台南   | 1         | 2
高雄   | 1         | 2
NULL   | 1         | 1
```

:::tip[💡 ヒント]
`LEFT JOIN` で覚えておきたい二つの言い回し：**「条件を `WHERE` に置く」のと「`ON` に置く」のは違う**。`WHERE` に置くと、`NULL` で埋められた行（突き合わせに失敗した行）も一緒に消えてしまい、よく `INNER JOIN` と同じ結果になってしまいます。左のテーブルを全部残したいなら、右のテーブルを絞り込む条件は `ON` の後ろに書きます。
:::

:::warning[⚠️ よくある間違い]
`LEFT JOIN` の `WHERE` に `WHERE o.status = 'completed'` と書くと、「注文のない顧客」が消えてしまいます。彼らの `o.status` は `NULL` だからです。「注文がない顧客も 0 として数えたい」なら、条件を `WHERE o.status = 'completed' OR o.status IS NULL` と書くか、より正しくは `ON` に置きます：`LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'`。
:::

:::example[📝 例題 1：注文のない顧客を探す]
**問題**：一度も注文していない顧客の名前を一覧する SQL を書いてください。

**手順**：

1. `customers c LEFT JOIN orders o ON o.customer_id = c.id`。
2. 突き合わせに失敗した行は `o.id` が `NULL` になる。
3. `WHERE o.id IS NULL` を加える。

**解答**：

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;
```

結果：曾建國。
:::

:::example[📝 例題 2：顧客ごとの注文件数]
**問題**：顧客ごとの名前と注文件数（0 件も含む）を、注文の多い順に一覧してください。

**手順**：

1. 0 件の顧客も残すには `LEFT JOIN` を使う。
2. `c.id` でグループ化し、`COUNT(o.id)` で注文件数を数える。
3. `ORDER BY order_count DESC` で並べる。

**解答**：

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```
:::

:::try[🧪 やってみよう]
「どの注文明細にも一度も現れない」本を探す SQL を書いてください（ヒント：`books` から `LEFT JOIN order_items` し、`WHERE oi.id IS NULL`）。
:::

:::key[🔑 キーワード]
**LEFT JOIN**：左のテーブルのすべての行を残し、右に対応がなければ `NULL` を埋める。**「ない」データを探す**：`LEFT JOIN ... WHERE 右テーブル.id IS NULL`。**`ON` と `WHERE` の違い**：条件の位置によって、左テーブルの未突合の行を残すかどうかが変わる。
:::

:::quiz[🧠 小テスト 5-3]
**1. すべての顧客（注文のない顧客も含む）を一覧するには、どの JOIN を使いますか？**
- [x] `customers LEFT JOIN orders`
- [ ] `customers INNER JOIN orders`
- [ ] `orders INNER JOIN customers`

> 解説：左テーブルのすべての行を残す必要があり、対応する注文がなくても表示するので `LEFT JOIN` を使います。

**2. 「注文のない顧客」だけを探すとき、最もよく使う書き方は？**
- [x] `LEFT JOIN ... WHERE o.id IS NULL`
- [ ] `INNER JOIN ... WHERE o.id = 0`
- [ ] `JOIN ... ON o.customer_id = NULL`

> 解説：`LEFT JOIN` のあと、右テーブルで突き合わせに失敗した列は NULL になるので、`IS NULL` で絞り込みます。

**3. `customers LEFT JOIN orders ... WHERE o.status = 'completed'` を実行すると、注文のない顧客はどうなりますか？**
- [x] 結果に現れない。`o.status` が NULL で条件に合わないから
- [ ] 必ず結果に現れる
- [ ] 結果に現れるが `o.status` が 0 になる

> 解説：`WHERE` の条件は NULL に対して成り立たないので除外されます。残したいなら条件を `ON` に置きます。
:::

## 5-4 そのほかの結合：自己結合、CROSS JOIN、UNION

### 自己結合（Self Join）：同じテーブルを二つのテーブルとして扱う

ときには一つのテーブルを「自分自身と」比べることがあります。たとえば「同じ著者が二冊以上の本を書いている」ことを探すとき、`books` テーブルを別名 `a`、`b` の二つのテーブルとして扱います：

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id;
```

```text
book1            | book2
程式設計的第一步 | Python 資料分析入門
```

- `a.author = b.author`：同じ著者であること。
- `a.id < b.id`：自分自身との突き合わせを避け、同じ組が二回現れるのも防ぎます（A→B と B→A のうち一つだけ残す）。
- これにより「陳育德の二冊」は 1 行だけ現れます。

自己結合は「社員とその上司が同じテーブルにある」「同じ点数の人を見つける」といった場面でよく使われます。

### CROSS JOIN：二つのテーブルの「すべての組み合わせ」

`CROSS JOIN` は `ON` 条件を持たず、二つのテーブルのすべての行を、もう一方のすべての行と突き合わせます：

```sql
SELECT COUNT(*) AS combinations FROM categories CROSS JOIN categories;
```

```text
combinations
16
```

4 個の分類 × 4 個の分類 = 16 通りの組み合わせです。「すべての組み合わせを作る」のに向いています：たとえば `<支店 × 分類>` の組み合わせごとに 1 行を出し、`LEFT JOIN` で実際の販売数を補う（売れなかったものは NULL になる）といった使い方です。うっかり `FROM A, B` と条件なしで書いた場合も CROSS JOIN になります。

### UNION：二つのクエリ結果をつなぐ

`UNION` は「上下につなぐ」もので、`JOIN` の「左右に広げる」とは違います。たとえば古い本と新しい本を並べて一覧にします：

```sql
SELECT title, '舊書' AS tag FROM books WHERE published_year <= 2020
UNION ALL
SELECT title, '新書' AS tag FROM books WHERE published_year >= 2023
ORDER BY tag, title;
```

```text
title                | tag
Python 資料分析入門 | 新書
城市漫遊記           | 新書
居家收納指南         | 舊書
旅行英語速成         | 舊書
海邊的燈塔           | 舊書
深夜書店             | 舊書
簡單做菜 100 道      | 舊書
資料庫原理入門       | 舊書
```

`UNION ALL` は重複を残します。`UNION`（ALL なし）は**完全に同じ行を自動的に取り除きます**。二つのクエリをまとめるには、**列の数が同じで、型が互換**である必要があります。`ORDER BY` は最後のクエリの後ろにしか書けません。

### USING：二つのテーブルの列名が同じときの短縮形

二つのテーブルを結合する列の名前が同じなら、`USING (列)` で `ON a.列 = b.列` を置き換えられます。たとえば自己結合で同じ著者を探すときは `JOIN books b USING (author)` とも書けます。ただし SQLite では二つのテーブルに同じ `id` 列があると、`SELECT a.title` 以外の列があいまいになることがあるので、本書では主に `ON` を使います。

:::tip[💡 ヒント]
`UNION` は自動で重複を取り除くので、`UNION ALL` より少し遅いです。両側のデータがもともと重複しない場合（たとえば別々の年の期間）は、`UNION ALL` のほうが効率が良いです。
:::

:::warning[⚠️ よくある間違い]
`UNION` の二つのクエリは、列の**数と順序**をそろえる必要があります。`SELECT title FROM ... UNION SELECT id, name FROM ...` は列の数が違うのでエラーになります。また `UNION SELECT author FROM ...` は数が同じでも「書名」と「著者」を混ぜてしまう——列の**意味**もそろえなければなりません。
:::

:::example[📝 例題 1：同じ著者が書いた本を見つける]
**問題**：自己結合を使って、「陳育德」の二冊の書名の組み合わせを探してください。

**手順**：

1. `books` を `a` と `b` の二つのテーブルとして扱う。
2. 結合条件：`a.author = b.author AND a.id < b.id`。
3. さらに `WHERE a.author = '陳育德'` で絞り込む。

**解答**：

```sql
SELECT a.title AS book1, b.title AS book2
FROM books a
JOIN books b ON a.author = b.author AND a.id < b.id
WHERE a.author = '陳育德';
```

結果：《程式設計的第一步》と《Python 資料分析入門》。
:::

:::example[📝 例題 2：UNION ALL と UNION の違い]
**問題**：二つのクエリがどちらも《深夜書店》を返すとき、`UNION` でつなぐのと `UNION ALL` でつなぐので、結果の行数はどう違いますか？

**手順**：

1. 一つ目のクエリが 2 行、二つ目も 2 行を返し、そのうち 1 行が両方で同じと仮定する。
2. `UNION ALL`：そのままつなぐ → 4 行。
3. `UNION`：つないだあと完全に重複する行を除く → 3 行。

**解答**：`UNION` は重複を取り除くので行数が少なく、`UNION ALL` は全部残すので行数は両者の合計になります。
:::

:::try[🧪 やってみよう]
`UNION ALL` を使って、「完了した注文番号」と「キャンセルされた注文番号」を一覧し、どちらの状態かを示す列を加えてみましょう（ヒント：`SELECT id, 'completed' AS kind FROM orders WHERE status = 'completed' UNION ALL ...`）。
:::

:::key[🔑 キーワード]
**自己結合**：同じテーブルを別名で複数のテーブルとして結合する。**`CROSS JOIN`**：二つのテーブルのすべての行を互いに突き合わせる（直積）。**`UNION`**：クエリ結果を上下にまとめ重複を取り除く。**`UNION ALL`**：まとめるが重複は残す。**`USING`**：同名の列の結合の短縮形。
:::

:::quiz[🧠 小テスト 5-4]
**1. 自己結合のとき、なぜ `ON` に `a.id < b.id` を加えるのですか？**
- [x] 自分自身との突き合わせと、同じ組が二回現れるのを防ぐため
- [ ] クエリが速くなるから
- [ ] SQL の文法で必須だから

> 解説：`a.id < b.id` は「小さいほうが大きいほうと組む」1 通りだけを残し、各組が 1 行だけ現れるようにします。

**2. `UNION` と `UNION ALL` の違いは何ですか？**
- [x] `UNION` は重複する行を取り除き、`UNION ALL` はすべて残す
- [ ] まったく同じ
- [ ] `UNION ALL` は並べ替え、`UNION` はしない

> 解説：`UNION` は重複を除いてまとめ、`UNION ALL` はそのままつなぎます。

**3. 次のうち「`ON` 条件がなく」、二つのテーブルのすべての行を互いに突き合わせる結合はどれですか？**
- [x] CROSS JOIN
- [ ] INNER JOIN
- [ ] LEFT JOIN

> 解説：CROSS JOIN は直積で、意図が明確なときに使います。そうでなければ大量の結果が出ます。
:::

:::challenge[🔥 チャレンジ]
「会員の買い物レポート」を書いてください：各会員の名前、完了した注文の数、完了した注文の合計金額（ない場合は 0 を表示）を一覧します。ヒント：`LEFT JOIN orders` を使い、さらに `LEFT JOIN order_items` を重ね、「注文の状態」の条件を慎重に扱う必要があります（`ON` に置くか `WHERE` に置くか、よく考えてください）。
:::

:::exam[🏆 章末テスト：第 5 章]
**1. `JOIN ... ON a.id = b.a_id` で、`ON` の役割は何ですか？**
- [x] 結合条件を指定する
- [ ] 並べ替える
- [ ] 表示する列を制限する

> 解説：`ON` は二つのテーブルの行がどう対応するかを決めます。

**2. `JOIN` の既定はどれですか？**
- [x] INNER JOIN
- [ ] LEFT JOIN
- [ ] FULL JOIN

> 解説：`JOIN` と書くのは `INNER JOIN` と同じで、両側とも突き合わせに成功した行だけを返します。

**3. 「すべての会員を、注文がまったくない場合も含めて一覧する」にはどうすればよいですか？**
- [x] `customers c LEFT JOIN orders o ON o.customer_id = c.id`
- [ ] `orders LEFT JOIN customers`
- [ ] `customers INNER JOIN orders`

> 解説：左のテーブルが `customers` なので、`LEFT JOIN` を使うことで注文のない会員も残せます。

**4. `LEFT JOIN` のあとに `WHERE o.id IS NULL` を付けると、何が見つかりますか？**
- [x] 右のテーブルに対応するデータがない行（たとえば注文のない顧客）
- [ ] すべての注文
- [ ] すべての顧客

> 解説：突き合わせに失敗した行では、右のテーブルの列が NULL になります。`IS NULL` で「データがない」行を見つけられます。

**5. `orders`、`order_items`、`books` の三つのテーブルを結合するには、`ON` は最低いくつ必要ですか？**
- [x] 2
- [ ] 1
- [ ] 3

> 解説：三つのテーブルには二つの「橋」が必要です：orders ↔ order_items、order_items ↔ books。

**6. 自己結合で `a.id < b.id` を加える主な目的は？**
- [x] 自分自身との突き合わせと、重複する組み合わせを避けるため
- [ ] 結果を id 順に並べるため
- [ ] クエリが二倍のデータを返すようにするため

> 解説：`a.id < b.id` は、各組の一つの向きだけを残します。

**7. 二つのクエリ結果を上下にまとめ、重複する行を二度出したくないとき、何を使いますか？**
- [x] `UNION`
- [ ] `UNION ALL`
- [ ] `JOIN`

> 解説：`UNION` は重複を取り除き、`UNION ALL` は取り除きません。

**8. `CROSS JOIN` の結果の行数はどう計算しますか？**
- [x] 二つのテーブルの行数を掛ける
- [ ] 二つのテーブルの行数を足す
- [ ] 大きいほうのテーブルの行数

> 解説：すべての行がもう一方のすべての行と突き合わされるので、掛け算（直積）になります。

**9. `LEFT JOIN` のとき、「右のテーブルの条件」を `ON` ではなく `WHERE` に書くと、どんなことが起きますか？**
- [x] 突き合わせに失敗した行（右が NULL）が取り除かれ、INNER JOIN のようになる
- [ ] クエリは必ずエラーになる
- [ ] 自動的に CROSS JOIN に変わる

> 解説：NULL は `WHERE` の条件を満たさず取り除かれるため、左のテーブルで残したかったデータが消えます。

**10. 「完了した注文の合計金額」を計算する正しいクエリはどれですか？**
- [x] `SELECT SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed';`
- [ ] `SELECT SUM(quantity) FROM order_items WHERE status = 'completed';`
- [ ] `SELECT SUM(oi.unit_price) FROM orders o WHERE o.status = 'completed';`

> 解説：`orders` を JOIN して状態で絞り込み、数量を掛けて金額を計算する必要があります。`order_items` 自体には `status` 列がありません。
:::
