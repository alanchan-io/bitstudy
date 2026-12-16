---
title: 実践プロジェクト：書店データベース
order: 10
level: 2
minutes: 22
summary: 'これまでの九章を一つにまとめます：要求とテーブルから始め、注文合計のビューを作り、分類別売上・会員の消費ランキング・月別売上・売れ残り・在庫警告・客単価の六つのレポートを書き、最後に結果を書き出して Python に接続します。'
---

:::note[📌 この章のポイント]
これは**プロジェクト実践**の章です。「書香書店」を小さな本物のプロジェクトと見立て、まず要求とデータを確認し、店主がほしいレポートのクエリを一歩ずつ書いていき、最後に結果を CSV に書き出して Python につなぎます。`bookstore.db` を開いて、一緒にやってみましょう。
:::

## 10-1 プロジェクトの目標：まず要求を読み解く

書店の店主から、こんなメッセージが届きました：

> 「知りたいのは、どの分類が一番売れるか、どの顧客が一番お金を使うか、毎月いくら稼げるか、売れない本があるか、在庫が少なくなっている本はどれか、顧客は 1 件の注文で平均いくら使うか。毎週、レポートを 1 部くれればいい。」

SQL を使える人なら、最初にやることはデータベースを開くことではなく、この言葉を**質問のリスト**に翻訳することです。一文ずつ分解してみます：

| 店主の言葉 | 答えるべき問い | 必要なテーブル |
| --- | --- | --- |
| どの分類が一番売れるか | 各分類の「完了した」注文の売上 | `categories`、`books`、`order_items`、`orders` |
| どの顧客が一番お金を使うか | 各会員の累計消費金額（上位 5 名） | `customers`、`orders`、`order_items` |
| 毎月いくら稼げるか | 月ごと（注文日ベース）の売上 | `orders`、`order_items` |
| 売れない本があるか | どの完了した注文にも現れない本 | `books`、`order_items`、`orders` |
| 在庫が少なくなっている本はどれか | 在庫が 5 以下の本 | `books` |
| 顧客は平均いくら使うか | 完了した注文の平均金額 | `orders`、`order_items` |

### プロジェクトのテーブルのおさらい

第 2 章で作った五つのテーブル：

```text
categories (id, name)
books (id, title, author, category_id, price, stock, published_year)
customers (id, name, email, city, joined_at)
orders (id, customer_id, ordered_at, status)
order_items (id, order_id, book_id, quantity, unit_price)
```

**重要な列の注意点**：

- `orders.status`：`'completed'` の注文だけが実際の売上として数えます。
- `order_items.unit_price`：注文の瞬間の価格です。金額を計算するときはこれを使い、`books.price` は使いません。
- 金額の式：`quantity * unit_price`。

:::tip[💡 ヒント]
レポートを作る前に「定義」（口径）を書き下ろしておきましょう：このレポートの「売上」は `pending` と `cancelled` の注文も含むのか？ 本書では一律に**`status = 'completed'` だけを数えます**。先に定義をはっきりさせれば、あとで話が食い違いません。
:::

:::warning[⚠️ よくある間違い]
注文の状態で絞り込むのを忘れて `SUM(quantity * unit_price)` をすると、キャンセルした注文や処理中の注文も売上に含まれてしまいます。本書のデータでは、すべての明細の合計は 12640 ですが、完了した注文の売上は実は 8240 で、1000 元以上違います。
:::

:::example[📝 例題 1：要求を質問に翻訳する]
**問題**：店主がさらに「どの顧客の最後の買い物がいつか知りたい」と言いました。どのテーブルを、どんな順序で調べますか？

**手順**：

1. 顧客の名前が必要 → `customers`。
2. 各顧客の注文日 → `orders`。
3. 各顧客ごとに「最大の `ordered_at`」、つまり `MAX(ordered_at)` を取る。グループ化は `GROUP BY 顧客`。
4. 注文がない顧客も結果に含めるなら `LEFT JOIN` を使う。

**解答**：`customers LEFT JOIN orders ON ...` とし、顧客ごとにグループ化して `MAX(ordered_at)` を取る。
:::

:::example[📝 例題 2：「売上」の定義を確認する]
**問題**：次のうち「完了した注文の売上」を正しく計算しているのはどれですか？
① `SELECT SUM(quantity * unit_price) FROM order_items;`
② `order_items` と `orders` を結合したうえで `WHERE o.status = 'completed'` を付けた `SUM`。
③ `SELECT SUM(price) FROM books;`

**手順**：

1. ① は注文の状態で絞り込んでいないので、キャンセルや処理中も含む。
2. ② は `orders` を結合して `completed` で絞り込んでいるので正しい。
3. ③ は書籍の定価の合計で、売上とは関係ない。

**解答**：②。
:::

:::try[🧪 やってみよう]
店主の言葉をもう一度読み、自分が「これも知りたいと思うはず」という質問を一つ足してみましょう（たとえば「どの著者が一番売れているか」）。必要なテーブルも書いてください。
:::

:::key[🔑 キーワード]
**プロジェクトの要求**：利用者が知りたい問い。**口径（定義）**：レポートの数字の計算定義（たとえばキャンセル注文を含むか）。**売上**：本書では `completed` の注文の `SUM(quantity * unit_price)` と定義する。
:::

:::quiz[🧠 小テスト 10-1]
**1. 店主が「どの分類が一番売れるか」と言ったとき、最も適した答え方は？**
- [x] 分類ごとにグループ化し、完了した注文の売上（または販売数）を計算する
- [ ] `SELECT * FROM books;` をそのまま見せる
- [ ] `customers` の件数を調べる

> 解説：「分類ごとに一つの数字」がほしいので、分類を JOIN して `GROUP BY` 分類します。

**2. 本書で売上を計算するとき、どの状態の注文だけを数えますか？**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> 解説：完了した注文だけが実際の売上として数えられます。

**3. 注文明細の金額を計算するとき、どの価格の列を使いますか？**
- [x] `order_items.unit_price`
- [ ] `books.price`
- [ ] `books.published_year`

> 解説：`unit_price` は注文の瞬間の価格で、歴史的な金額の正しい根拠です。
:::

## 10-2 データの確認と注文合計ビューの作成

### ステップ 1：データがそろっているか確認する

```sql
SELECT COUNT(*) AS orders, (SELECT COUNT(*) FROM order_items) AS items,
       (SELECT COUNT(*) FROM customers) AS customers
FROM orders;
```

```text
orders | items | customers
15     | 26    | 9
```

結果は注文 15 件、明細 26 件、会員 9 人のはずです。数字が違う場合は、第 2 章に戻って完全な作成スクリプトをもう一度実行してください。

### ステップ 2：「注文合計」ビューを作る

多くのレポートが「1 件の注文がいくらか」を土台にするので、まずそれを VIEW `v_order_totals` にします：

```sql
CREATE VIEW v_order_totals AS
SELECT o.id AS order_id,
       o.customer_id,
       o.ordered_at,
       o.status,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id;
```

最初の 5 件の注文を問い合わせる：

```sql
SELECT * FROM v_order_totals ORDER BY order_id LIMIT 5;
```

```text
order_id | customer_id | ordered_at | status    | total
1        | 1           | 2023-01-10 | completed | 1140
2        | 2           | 2023-02-05 | completed | 380
3        | 1           | 2023-03-12 | completed | 860
4        | 3           | 2023-04-02 | completed | 1040
5        | 4           | 2023-05-20 | cancelled | 760
```

この VIEW があれば、あとで「注文合計」を使うのがとても楽になります。たとえば状態ごとの平均注文金額：

```sql
SELECT status, COUNT(*) AS orders, ROUND(AVG(total), 1) AS avg_total
FROM v_order_totals
GROUP BY status
ORDER BY orders DESC;
```

```text
status    | orders | avg_total
completed | 10     | 824.0
pending   | 3      | 1120.0
cancelled | 2      | 520.0
```

（`pending` の平均が高いのは、注文 15 と 11 の内容が多いからで、まだ支払われていないので売上には数えません。）

:::tip[💡 ヒント]
`COALESCE(SUM(...), 0)` に気づきましたか？ `LEFT JOIN` を使っているので、ある注文に明細がまったくないと `SUM` は `NULL` になります。`COALESCE` で 0 にしておけば、レポートに空欄の金額が出ません。
:::

:::warning[⚠️ よくある間違い]
「VIEW を作る」のは一度だけです。`CREATE VIEW v_order_totals AS ...` を重ねて実行すると `table v_order_totals already exists` になります。作り直したいときは先に `DROP VIEW v_order_totals;` を実行してから作ります。
:::

:::example[📝 例題 1：注文合計ビューの目的]
**問題**：なぜ「注文合計」を VIEW にするのでしょう？毎回の問い合わせで書き直さないのはなぜですか？

**手順**：

1. 注文合計には `order_items` との JOIN と `SUM(quantity * unit_price)` が必要で、毎回書くと長い。
2. いくつものレポートが同じ計算を使う。
3. VIEW にすれば `SELECT * FROM v_order_totals` の一句で済み、みんなの計算方法が一致する。

**解答**：重複を減らし、計算方法の一致と再利用を確保するため。
:::

:::example[📝 例題 2：合計金額が最も高い注文を見つける]
**問題**：`v_order_totals` を使って、合計金額が高い上位 3 件の注文（番号、日付、状態、合計）を探してください。

**手順**：

1. `v_order_totals` を問い合わせる。
2. `ORDER BY total DESC`。
3. `LIMIT 3`。

**解答**：

```sql
SELECT order_id, ordered_at, status, total
FROM v_order_totals
ORDER BY total DESC
LIMIT 3;
```
:::

:::try[🧪 やってみよう]
`v_order_totals` を使って、状態が `completed` で合計金額が 1000 より大きい注文の番号と合計を一覧する SQL を書いてみましょう。
:::

:::key[🔑 キーワード]
**`v_order_totals`**：各注文の合計金額のビュー。**`COALESCE` と集計の組み合わせ**：明細のない `NULL` を 0 に変える。**`DROP VIEW ...`**：ビューを削除して、定義を変更したあとに作り直せる。
:::

:::quiz[🧠 小テスト 10-2]
**1. `v_order_totals` を作るとき、なぜ `INNER JOIN` ではなく `LEFT JOIN order_items` を使うのですか？**
- [x] 明細がまったくない注文も残し、合計を 0 と表示するため
- [ ] `INNER JOIN` の構文のほうが長いから
- [ ] 違いはなく、結果はまったく同じ

> 解説：`LEFT JOIN` でないと明細のない注文を落としてしまいます。`COALESCE` で NULL を 0 にします。

**2. 同じ `CREATE VIEW` 命令を繰り返し実行すると、どうなりますか？**
- [x] `table v_order_totals already exists` というエラーになる
- [ ] 自動的に再定義されて、エラーにならない
- [ ] もとのデータが削除される

> 解説：作る前に `DROP VIEW` するか、`CREATE VIEW IF NOT EXISTS` に変えます（後者は古い定義を更新しません）。

**3. `v_order_totals` を作るとき、なぜ `COALESCE(SUM(...), 0)` を使いますか？**
- [x] 明細のない注文の合計を NULL ではなく 0 と表示するため
- [ ] 合計を文字列にするため
- [ ] SQL インジェクションを防ぐため

> 解説：LEFT JOIN で一致しないとき `SUM` は NULL を返すので、`COALESCE` で 0 に変え、レポートに空欄が出ないようにします。
:::

## 10-3 核心レポートのクエリを完成させる

次の六つのクエリが、店主が求める核心のレポートです。どれも `v_order_totals` とは別に、元のテーブルから直接 JOIN して取得します。

### レポート 1：分類ごとの売上

```sql
SELECT c.name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
FROM categories c
JOIN books b ON b.category_id = c.id
JOIN order_items oi ON oi.book_id = b.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY revenue DESC;
```

```text
category | revenue
電腦科技 | 3980
文學小說 | 2680
商業理財 | 1280
生活風格 | 300
```

### レポート 2：会員の消費ランキング（上位 5 名）

```sql
SELECT c.name AS customer, COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS spent
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY c.id
ORDER BY spent DESC
LIMIT 5;
```

```text
customer | orders | spent
王小明   | 3      | 2420
陳志明   | 2      | 2160
林雅婷   | 2      | 1470
張家豪   | 1      | 900
郭佩君   | 1      | 670
```

`COUNT(DISTINCT o.id)` に注目してください：`order_items` を結合したので 1 件の注文が複数行に現れます。`DISTINCT` を使わないと注文件数が多く数えられてしまいます。

### レポート 3：月別売上

```sql
SELECT strftime('%Y-%m', o.ordered_at) AS month,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY month
ORDER BY month;
```

```text
month   | orders | revenue
2023-01 | 1      | 1140
2023-02 | 1      | 380
2023-03 | 1      | 860
2023-04 | 1      | 1040
2023-07 | 1      | 1090
2023-08 | 1      | 900
2023-11 | 1      | 620
2024-01 | 1      | 420
2024-03 | 1      | 1120
2024-04 | 1      | 670
```

### レポート 4：これまで売れていない本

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

この二冊はキャンセルされた注文にしか現れていないので、一度も実際には売れていません。

### レポート 5：在庫警告

```sql
SELECT id, title, stock
FROM books
WHERE stock <= 5
ORDER BY stock, id;
```

```text
id | title            | stock
3  | 資料庫原理入門   | 0
10 | 居家收納指南     | 0
8  | 創意行銷密碼     | 5
```

### レポート 6：平均注文金額（客単価）

```sql
SELECT ROUND(SUM(oi.quantity * oi.unit_price) / 10.0, 1) AS avg_order_value
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed';
```

```text
avg_order_value
824.0
```

`10.0` は完了した注文の件数です。実際には、件数は `COUNT(DISTINCT o.id)` で動的に計算すべきで、決め打ちは避けます——`/ 10.0` を `/ (SELECT COUNT(*) FROM orders WHERE status = 'completed')` に変えてみてください。

:::tip[💡 ヒント]
各レポートを一つの `.sql` ファイル（たとえば `report_category_revenue.sql`）に保存し、ファイルの先頭に `--` コメントで用途・定義（完了だけを数えるか）・変更履歴をはっきり書いておきましょう。来週店主が同じレポートを頼んだら、そのファイルを実行するだけです。
:::

:::warning[⚠️ よくある間違い]
レポート 2 は「JOIN してからグループ化」しています：`WHERE o.status = 'completed'` を付け忘れると、すべての注文（キャンセルも含む）が `spent` に入ります。もう一つのよくある間違いは、複数テーブルの JOIN で `COUNT(*)` を使って注文件数を数めること——結果は「明細の件数」になります。`COUNT(DISTINCT o.id)` に変えてください。
:::

:::example[📝 例題 1：年ごとの注文金額]
**問題**：2023 年と 2024 年の「それぞれ」の年の売上と注文件数を計算する SQL を書いてください。

**手順**：

1. `strftime('%Y', o.ordered_at)` で年を取り出し、グループ化する。
2. `o.status = 'completed'` で絞る。
3. `COUNT(DISTINCT o.id)` と `SUM(oi.quantity * oi.unit_price)` を計算する。

**解答**：

```sql
SELECT strftime('%Y', o.ordered_at) AS year,
       COUNT(DISTINCT o.id) AS orders,
       SUM(oi.quantity * oi.unit_price) AS revenue
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE o.status = 'completed'
GROUP BY year
ORDER BY year;
```

結果：2023 年は 7 件の注文で売上 6030、2024 年は 3 件の注文で売上 2210。
:::

:::example[📝 例題 2：「一番売れている本」を見つける]
**問題**：完了した注文の中で、販売数（数量の合計）の上位 5 名の書名と販売数を一覧する SQL を書いてください。

**手順**：

1. `books`、`order_items`、`orders` を JOIN する。
2. 条件は `o.status = 'completed'`。
3. 本ごとにグループ化：`GROUP BY b.id`、`SUM(oi.quantity)` を計算し、並べ替えて `LIMIT 5`。

**解答**：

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
:::

:::try[🧪 やってみよう]
「これまで完了した注文が一度もない」会員を探す SQL を書いてください（該当するのは曾建國一人のはずです）。さらに、各会員の「最後の完了注文日」も計算してみましょう。
:::

:::key[🔑 キーワード]
**`COUNT(DISTINCT o.id)`**：複数テーブルを結合したあとに注文件数を正しく数える方法。**`strftime('%Y-%m', ...)`**：月ごとにグループ化するときのよく使う書き方。**定義の統一**：すべての売上レポートは `completed` だけを数える。**`NOT EXISTS`**：一度も起きなかった関連を見つける。
:::

:::quiz[🧠 小テスト 10-3]
**1. 「分類ごとの売上」を計算するのに最も正しい文はどれですか？**
- [x] `SELECT c.name, SUM(oi.quantity * oi.unit_price) FROM categories c JOIN books b ON b.category_id = c.id JOIN order_items oi ON oi.book_id = b.id JOIN orders o ON o.id = oi.order_id WHERE o.status = 'completed' GROUP BY c.id;`
- [ ] `SELECT c.name, SUM(b.price) FROM categories c JOIN books b ON b.category_id = c.id GROUP BY c.id;`
- [ ] `SELECT name, COUNT(*) FROM categories GROUP BY id;`

> 解説：分類・本・明細・注文をつなぎ、状態で絞ったうえで分類ごとに明細金額を合計します。

**2. レポート「会員の消費ランキング」で、なぜ `COUNT(DISTINCT o.id)` を使って注文件数を数えるのですか？**
- [x] 明細を JOIN すると 1 件の注文が複数行に現れるので、重複を除く必要があるから
- [ ] `COUNT(*)` は JOIN で使えないから
- [ ] `DISTINCT` を使うとクエリが速くなるから

> 解説：1 件の注文が複数の明細に対応すると複数行に現れます。`DISTINCT` を使わないと多く数えてしまいます。

**3. 「完了した注文で一度も買われていない」本を見つける、最も直接的な方法はどれですか？**
- [x] `NOT EXISTS` で、その本が完了した注文の明細にあるかを確かめる
- [ ] `SELECT * FROM books;` を使う
- [ ] `LEFT JOIN` して条件を何も付けない

> 解説：`NOT EXISTS` は「存在しない」関連を正確に見つけられます。
:::

## 10-4 レポートの書き出し、Python との接続、発展練習

### CSV に書き出す

**DB Browser for SQLite**：Execute SQL タブでクエリを実行したあと、結果の表の上にある「エクスポート」→ CSV を選びます。

**コマンドラインツール（任意）**：`sqlite3` には CSV 書き出しが内蔵されています：

```text
sqlite3 -header -csv bookstore.db "SELECT * FROM v_order_totals ORDER BY order_id;" > orders.csv
```

`-header` は列名を 1 行目に置き、`-csv` は CSV 形式で出力します。

### Python でクエリを実行する

Python には `sqlite3` モジュールが内蔵されており、何もインストールする必要はありません：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
con.row_factory = sqlite3.Row

rows = con.execute("""
    SELECT c.name AS customer,
           SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

for row in rows:
    print(f"{row['customer']}: {row['spent']}")
```

出力：

```text
王小明: 2420
陳志明: 2160
林雅婷: 1470
張家豪: 900
郭佩君: 670
```

いくつかのポイント：

- **`con.row_factory = sqlite3.Row`** を使うと、問い合わせ結果を列名で取り出せます（`row['spent']`）。位置で取るより（`row[1]`）読みやすいです。
- 変数を渡すときは**パラメータ化クエリ**を使うことを忘れずに（第 9 章）：`con.execute("SELECT * FROM books WHERE id = ?", (book_id,))`。
- 使い終わったら `con.close()` を呼びます。書き込み操作では `con.commit()` も忘れずに。
- レポートに中国語を表示するなら、出力の文字コードが UTF-8 であることを確認してください（Windows のコマンドプロンプトでは `chcp 65001` の設定が必要なことがあります）。

### 発展練習

1. **著者ランキング**：どの著者の本が一番売れているか（販売数で）。
2. **リピート率**：完了した注文を 2 回以上した会員は何人か？
3. **分類ごとの平均割引**：「電腦科技」分類のセールで 1 割引をするとします。割引後の合計金額を計算してください（`CAST` か `ROUND`）。
4. **ウィンドウ関数**：CTE と `ROW_NUMBER()`（SQLite 3.25+）で「各分類で価格が高い上位 3 冊」を作ります。（`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`）
5. **新しいテーブルの設計**：「書評」（会員、本、星の数、内容、日付）を追加し、作成 SQL と「平均の星が高い上位 5 冊」を問い合わせる SQL を書いてください。
6. **PostgreSQL や MySQL に変える**：この章のデータベースの作成構文を書き換え、データベースごとの違いを体験します（MySQL の `AUTO_INCREMENT`、PostgreSQL の `SERIAL` などを使います）。

### 学び終えたら

あなたは「テーブルの読み方も分からない」状態から、本物のレポートを書けるまでになりました。次はこんな本をおすすめします：

- 『用試算表做資料分析』（スプレッドシートでデータ分析）：問い合わせ結果をスプレッドシートに持ち込み、ピボット分析やグラフを作ります。
- 『資料視覺化』（データの可視化）：SQL で引き出した数字をグラフにします。
- 『後端入門：HTTP、API 與資料庫』（バックエンド入門：HTTP・API・データベース）：データベースをサイトのバックエンドにつなぎます。
- 『資料工程入門：ETL、資料倉儲與管線』（データエンジニアリング入門：ETL・データウェアハウス・パイプライン）：データが大きくなったあとの世界。

:::tip[💡 ヒント]
この章の六つのレポートクエリと `create view` を一つの `report.sql` にまとめておけば、次回は一度実行するだけで全部の結果が出ます。このファイルを維持し続けること自体が、データエンジニアリングの第一歩です。
:::

:::warning[⚠️ よくある間違い]
書き出した CSV を Excel で直接開くと、中国語が文字化けすることがあります。これはたいてい文字コードの問題で、「データ → テキストファイルから読み込む」から UTF-8 を選べば解決します。また、CSV の中でカンマや改行を含む値は正しく引用符で囲む必要があります（ほとんどのツールは自動で処理します）。
:::

:::example[📝 例題 1：Python で書名と在庫を取得する]
**問題**：`stock <= 5` の書名と在庫を一覧する Python プログラムを書いてください。

**手順**：

1. `sqlite3.connect` で接続する。
2. `SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock` を実行する。
3. 1 行ずつ表示する。

**解答**：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
for title, stock in con.execute("SELECT title, stock FROM books WHERE stock <= 5 ORDER BY stock"):
    print(title, stock)
con.close()
```
:::

:::example[📝 例題 2：結果を CSV ファイルに保存する]
**問題**：Python で「会員の消費ランキング」の結果を `member_ranking.csv` に書き込んでください。

**手順**：

1. ランキングのクエリを実行する。
2. `csv.writer` でファイルに書き込み、1 行目に列名を書く。
3. `newline=""` を使って、Windows で余分な空行が出ないようにする。

**解答**：

```python
import csv
import sqlite3

con = sqlite3.connect("bookstore.db")
rows = con.execute("""
    SELECT c.name, SUM(oi.quantity * oi.unit_price) AS spent
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN customers c ON c.id = o.customer_id
    WHERE o.status = 'completed'
    GROUP BY c.id
    ORDER BY spent DESC
""").fetchall()

with open("member_ranking.csv", "w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["customer", "spent"])
    writer.writerows(rows)

con.close()
```
:::

:::try[🧪 やってみよう]
一番面白そうな発展練習を一つ実行し（たとえばグループごとの `ROW_NUMBER()`）、SQL と結果を `report.sql` に保存しましょう。
:::

:::key[🔑 キーワード]
**CSV の書き出し**：DB Browser の書き出しボタン、または `sqlite3 -header -csv` コマンド。**`sqlite3.Row`**：Python が列名で値を取り出せる行オブジェクト。**`ROW_NUMBER()`**：ウィンドウ関数。グループ内の順位付けに使う。**`utf-8-sig`**：CSV を書くときに BOM を付け、Excel が中国語を正しく認識しやすくする。
:::

:::quiz[🧠 小テスト 10-4]
**1. Python の `sqlite3` で列名を使って値を取りたい（`row['spent']`）。先に何を設定しますか？**
- [x] `con.row_factory = sqlite3.Row`
- [ ] `con.execute("PRAGMA header")`
- [ ] 何も設定しなくてよい。既定のままで使える

> 解説：既定では tuple が返るので、列名で値を取り出すには `sqlite3.Row` が必要です。

**2. コマンドラインツール `sqlite3 -header -csv bookstore.db "SELECT ..."` の出力は？**
- [x] 見出しの列を含む CSV 形式のテキスト
- [ ] 画像ファイル
- [ ] HTML のウェブページ

> 解説：`-header` は見出し行を付け、`-csv` は CSV 形式での出力を指定します。

**3. Python で CSV を書くとき、なぜ `encoding="utf-8-sig"` を使うのですか？**
- [x] Excel が UTF-8 の中国語を正しく認識するため
- [ ] パスワードでファイルを保護できるから
- [ ] ファイルの容量が大きくなるから

> 解説：`utf-8-sig` は BOM を付けます。Excel はこれを使ってエンコーディングを判断し、文字化けを防ぎます。
:::

:::challenge[🔥 チャレンジ]
「週次営業サマリー」のクエリを設計してください（一句の SQL でも、複数の CTE に分けてもかまいません）。店主が求める六つのことのうち三つに一度に答えます：今月の売上（最新の月で）、現在の在庫警告の件数、消費ランキングの 1 位。さらに Python で結果を JSON ファイルに書き出してください（ヒント：`json.dump`）。
:::

:::exam[🏆 章末テスト：第 10 章]
**1. レポートの「売上」の定義で、既定で数える注文状態はどれですか？**
- [x] `completed`
- [ ] `pending`
- [ ] `cancelled`

> 解説：完了した注文だけが実際の売上として数えられます。

**2. `v_order_totals` ビューはどんなクエリで作られていますか？**
- [x] `orders LEFT JOIN order_items` のあと `GROUP BY o.id` で合計する
- [ ] `customers` テーブルのコピー
- [ ] `books` テーブルの要約

> 解説：各注文の合計はその明細の合計から来ます。

**3. レポート「分類ごとの売上」はどのテーブルを結合する必要がありますか？**
- [x] `categories`、`books`、`order_items`、`orders`
- [ ] `books` だけでよい
- [ ] `customers` と `orders` だけでよい

> 解説：分類名は `categories`、分類の帰属は `books`、金額は `order_items`、状態は `orders` にあります。

**4. 複数テーブルの JOIN で「注文件数」を数えるには何を使いますか？**
- [x] `COUNT(DISTINCT o.id)`
- [ ] `COUNT(*)`
- [ ] `COUNT(oi.id)`

> 解説：明細を JOIN すると注文が重複するので、`DISTINCT` が必要です。

**5. 「どの完了した注文にも一度も現れていない本」を見つけるのに最も適しているのは？**
- [x] `NOT EXISTS` とサブクエリの組み合わせ
- [ ] `ORDER BY title`
- [ ] 条件なしの `LEFT JOIN`

> 解説：サブクエリでその本に完了した注文の明細があるか確かめ、ないものが答えです。

**6. レポート 6 の「客単価」は何に等しいですか？**
- [x] 完了した注文の総売上を完了した注文の件数で割ったもの
- [ ] すべての本の定価の合計
- [ ] 会員数を注文件数で割ったもの

> 解説：客単価は、完了した注文 1 件あたりの平均金額です。

**7. Python の `sqlite3` が返す行は、既定では何で値を取り出せますか？**
- [x] 位置のインデックス（例：`row[1]`）
- [ ] 何も設定しなくても列名（例：`row['name']`）
- [ ] `row.get()` しか使えない

> 解説：既定は tuple なので位置で取ります。列名を使うには `row_factory = sqlite3.Row` を設定します。

**8. 問い合わせ結果を Excel で見たいとき、何の形式で書き出すのが最も適していますか？**
- [x] CSV
- [ ] ZIP
- [ ] PDF フォーム

> 解説：CSV は汎用的な表の交換形式で、Excel でそのまま開けます。

**9. 次のうち「年-月」でグループ化して売上を集計できる書き方はどれですか？**
- [x] `GROUP BY strftime('%Y-%m', ordered_at)`
- [ ] `GROUP BY ordered_at`
- [ ] `GROUP BY month(ordered_at)`

> 解説：SQLite は `strftime('%Y-%m', ...)` で年-月の文字列を取り出してからグループ化します。

**10. 本書を終えたあと、SQL クエリをサイトのユーザーインターフェースにつなぎたいなら、次に読むべき本として最も合理的なのはどれですか？**
- [x] 『後端入門：HTTP、API 與資料庫』（バックエンド入門）
- [ ] 『量子運算入門』（量子コンピューティング入門）
- [ ] 『電腦包膜 DIY』（パソコンの保護フィルム DIY）

> 解説：データベースをサイトのバックエンドにつなぐのは「バックエンド入門」の内容です。SQL はその土台です。
:::
