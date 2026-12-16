---
title: インデックス・性能・SQL インジェクション
order: 9
level: 2
minutes: 22
summary: 'インデックスがクエリを速くする仕組み、EXPLAIN QUERY PLAN で実行計画を読む方法、インデックスが使えなくなる書き方、そしてパラメータ化クエリで SQL インジェクションを防ぐ方法と、性能・運用の実務的な習慣を学びます。'
---

:::note[📌 この章のポイント]
データベースは「取得できる」だけでなく、「速く取得できる」と「安全に取得できる」必要があります。この章では、インデックスとクエリプラン（性能のための二つの鍵）、そして SQL インジェクションの原理と対策（安全の基本）を学びます。
:::

## 9-1 インデックスとは

200 ページの本で「『インデックス』という言葉が書かれた場所」を探すとき、目次も索引もなければ 1 ページずつめくるしかありません。データベースも同じです：**インデックスがなければ、条件に合う行を探すには 1 行目から最後の行まで順にたどるしかありません**（これを**全表走査（フルテーブルスキャン、full table scan）**と呼びます）。データが数百万行あると、とても遅くなります。

**インデックス（index）**は本の巻末の「索引」のようなものです：ある列の値をあらかじめ並べて、その値がどの行にあるかを記録しておくので、問い合わせのときに直接その位置へ飛べます。SQL でインデックスを作る命令は `CREATE INDEX` です：

```sql
CREATE INDEX idx_orders_customer ON orders(customer_id);
```

- インデックスの名前：`idx_orders_customer`（慣習は `idx_テーブル_列`）。
- 対象の列：`orders` テーブルの `customer_id`。

インデックスは `CREATE INDEX` で作ったあと、データベースが自動的に管理します：データを追加・変更・削除すると、インデックスも同時に更新されます。**インデックスを作る代償**は、余分なディスク容量を使うこと、そして書き込み（`INSERT`/`UPDATE`/`DELETE`）が少し遅くなることです。インデックスも一緒に更新されるからです。

### SQLite が自動で作るインデックス

主キーと `UNIQUE` 制約のためのインデックスは、データベースが自動的に作ります。`sqlite_master` を調べると分かります：

```sql
SELECT name, sql FROM sqlite_master WHERE type = 'index' ORDER BY name;
```

```text
name                          | sql
idx_orders_customer           | CREATE INDEX idx_orders_customer ON orders(customer_id)
sqlite_autoindex_customers_1  | NULL
```

`sqlite_autoindex_customers_1` が、`customers.email UNIQUE` によって自動的に作られたインデックスです。

### どの列にインデックスを作るか？

| よくあるインデックス対象の列 | 理由 |
| --- | --- |
| 外部キーの列（たとえば `orders.customer_id`） | JOIN や、ある人の注文の検索でよく使う |
| `WHERE` によく出る列 | 絞り込み条件で使う回数が多い |
| `ORDER BY` によく出る列 | 余分な並べ替えを避けられる |
| ほとんど更新されない列 | 書き込みのコストが低い |

**インデックスをやたらに作りすぎないこと**：インデックスは一つ一つが書き込みを遅くし、容量も使います。まず**遅いクエリ**を見つけ、それに必要な列にインデックスを張ります。

### 複合インデックス

インデックスは複数の列を含むこともできます：

```sql
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);
```

このインデックスは「`customer_id` の条件」と「`customer_id` + `status` の条件」の両方に役立ちます。しかし「`status` だけの検索」にはあまり役に立ちません。インデックスの列の順序は「まず `customer_id`、次に `status`」なので、後ろの列だけを見ても直接位置を特定できないからです（これを**最左前置の原則**と呼びます）。

:::tip[💡 ヒント]
同じ名前の列のインデックスは、ふつう JOIN の外部キーで最も効果を発揮します。外部キーを設計するときは、ついでにインデックスも張っておきましょう。`order_items(order_id)` のような列にインデックスがないと、「ある注文の明細を調べる」たびに全表走査になります。
:::

:::warning[⚠️ よくある間違い]
**インデックスは多ければ良いわけではありません**。インデックスが一つ増えると、`INSERT` のたびに書き込む内容が一份増え、データ量が多いときは読み込みが大幅に遅くなります。そして容量も使います。また、小さなテーブル（数百行）では全表走査のほうがすでに速く、インデックスが必要とは限りません。
:::

:::example[📝 例題 1：どの列にインデックスを作るか]
**問題**：書店のサイトでは `SELECT * FROM orders WHERE customer_id = 5;` がよく実行されます。このクエリは頻繁に繰り返されるので、どの列にインデックスを作るべきですか？

**手順**：

1. クエリの絞り込み条件は `customer_id`。
2. この列にインデックスを作る：`CREATE INDEX idx_orders_customer ON orders(customer_id);`。
3. 作ったあとは `EXPLAIN QUERY PLAN` で確認できる（次の節）。

**解答**：`orders(customer_id)` にインデックスを作る。
:::

:::example[📝 例題 2：UNIQUE インデックスで重複を防ぐ]
**問題**：`customers.email` で「重複を防ぎ」かつ「検索を速く」したいとき、どの SQL を使いますか？

**手順**：

1. 重複を防ぐのは一意性なので、`CREATE UNIQUE INDEX` を使う。
2. テーブルと列を指定：`ON customers(email)`。
3. ただし `email` 列にはすでに `UNIQUE` 制約（`customers.email NOT NULL UNIQUE`）があり、データベースが自動でインデックスを作っているので、実は**作る必要はない**。

**解答**：`CREATE UNIQUE INDEX idx_customers_email ON customers(email);` でも効果は得られるが、この列にはすでに `UNIQUE` があるので重複して作る必要はない。
:::

:::try[🧪 やってみよう]
`order_items(order_id)` にインデックス `idx_order_items_order` を作り、`SELECT name FROM sqlite_master WHERE type = 'index';` で存在を確認しましょう。そのまま残しておいてかまいません（このインデックスは後のクエリにも役立ちます）。
:::

:::key[🔑 キーワード]
**インデックス（index）**：列の値でデータの行を素早く見つけるための構造。**全表走査**：インデックスがないときに行を一つずつ調べること。**`CREATE INDEX`**：インデックスを作る。**複合インデックス**：複数の列からなるインデックス。**最左前置の原則**：複合インデックスは最も左の列から使わなければ有効に活用できない。
:::

:::quiz[🧠 小テスト 9-1]
**1. インデックスを作る一番の目的は何ですか？**
- [x] クエリを速くする
- [ ] ディスク容量を節約する
- [ ] 書き込みを速くする

> 解説：インデックスはデータベースが全表走査をせずに直接データを特定できるようにします。代償は容量と書き込みの遅さです。

**2. 次のうちインデックスを作るのに最も向いている列はどれですか？**
- [x] `WHERE` でよく使う `customer_id`
- [ ] 2 行しかない `gender`
- [ ] 一度も検索しない備考欄

> 解説：絞り込み条件でよく使い、値の重複が少ない列が最も役立ちます。

**3. `CREATE INDEX` の代償は何ですか？**
- [x] 容量を使い、追加・変更・削除のたびにインデックスの管理が増える
- [ ] クエリが遅くなるだけで、良い点はない
- [ ] テーブルが削除できなくなる

> 解説：インデックスにはコストがあるので、「遅いクエリ」に狙いを定めて作ります。
:::

## 9-2 実行計画を読む：EXPLAIN QUERY PLAN

クエリがインデックスを使っているかどうかは、どうやって分かるのでしょう？SQLite や PostgreSQL では、`EXPLAIN QUERY PLAN`（PostgreSQL では `EXPLAIN`）で、データベースが「どう実行するつもりか」を見られます：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3;
```

```text
SEARCH orders USING INDEX idx_orders_customer (customer_id=?)
```

最も大事な二つのキーワード：

| メッセージ | 意味 | 良し悪し |
| --- | --- | --- |
| `SCAN テーブル名` | **全表走査**、行を一つずつ調べる | データが多いと遅い |
| `SEARCH テーブル名 USING INDEX ...` | インデックスを使って直接特定 | 速い |

インデックスを作る前に実行すると `SCAN orders` が出て、`idx_orders_customer` を作ったあとは `SEARCH orders USING INDEX ...` に変わります。**これがインデックスが効いている証拠です。**

### どんな書き方だとインデックスが使えないか？

書き方によっては、データベースがインデックスを使えなくなります：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE status = 'completed';
```

`status` にインデックスがなければ、結果は `SCAN orders` です。

**1. 列に関数や演算をかける**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';
```

結果はやはり `SCAN orders` です：`strftime` が各行を先に計算してしまうので、もとの `ordered_at` のインデックスは使えません。**日付の範囲**に書き換えればインデックスを使えます：

```sql
CREATE INDEX idx_orders_date ON orders(ordered_at);
```

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders
WHERE ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01';
```

```text
SEARCH orders USING INDEX idx_orders_date (ordered_at>? AND ordered_at<?)
```

**2. 先頭に `%` がある LIKE**

```sql
EXPLAIN QUERY PLAN
SELECT * FROM books WHERE title LIKE '%入門%';
```

```text
SCAN books
```

`%入門%` は先頭が決まらないのでインデックスは役に立ちません。`LIKE '入門%'` ならインデックスを使える可能性があります（データベースの設定による）。

**3. 複合インデックスの後ろの列だけを使う**

前の 9-1 で `idx_orders_customer_status`（列の順序は `customer_id, status`）を作りました。両方の列を指定するクエリではこれを使えます：

```sql
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE customer_id = 3 AND status = 'completed';
```

```text
SEARCH orders USING INDEX idx_orders_customer_status (customer_id=? AND status=?)
```

しかし条件が `WHERE status = 'completed'` だけなら、やはり全表走査になります——複合インデックスの**最も左の列 `customer_id` が条件で指定されていない**からです。

**4. `ORDER BY` でもインデックスを使える**

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books
USE TEMP B-TREE FOR ORDER BY
```

`USE TEMP B-TREE FOR ORDER BY` は、データベースが一旦データを保存してから並べ替えることを示します。`price` にインデックスを作ると：

```sql
CREATE INDEX idx_books_price ON books(price);
```

```sql
EXPLAIN QUERY PLAN
SELECT title, price FROM books ORDER BY price DESC LIMIT 3;
```

```text
SCAN books USING INDEX idx_books_price
```

余分な並べ替えが不要になります（データベースの実装によってはインデックスを使ってスキャンします）。確認したあと、このインデックスは削除してかまいません：`DROP INDEX idx_books_price;`

:::tip[💡 ヒント]
**条件を書き換えて、列を単独で現れさせる**のがインデックスを効かせる最も有効なコツです：`WHERE strftime('%Y', ordered_at) = '2024'` は範囲クエリに、`WHERE LOWER(email) = 'ming@example.com'` は保存時に小文字に統一して列をそのまま比較する形に変えます。
:::

:::warning[⚠️ よくある間違い]
`SCAN` を見て必ず悪いことだと思うのは誤解です。**小さなテーブルの全表走査は、たいていインデックスを使うより速い**です（たとえば 12 行しかない `books`）。データベースはクエリプランを自分で最も安上がりになるように選びます。**データ量が多く、しかも大事なクエリ**のときだけ、`SCAN` を気にすればよいのです。
:::

:::example[📝 例題 1：クエリプランを読む]
**問題**：`EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 3;` の結果が `SCAN orders` でした。これはどういう意味で、どう改善できますか？

**手順**：

1. `SCAN orders` は全表走査で、`customer_id` を 1 行ずつ調べている。
2. データ量が多いと遅い。
3. `customer_id` にインデックスを作る：`CREATE INDEX idx_orders_customer ON orders(customer_id);`。

**解答**：全表走査。`orders(customer_id)` にインデックスを作ってから再実行すると `SEARCH orders USING INDEX ...` になる。
:::

:::example[📝 例題 2：年で検索するとき関数を使うと遅くなる理由は？]
**問題**：`SELECT * FROM orders WHERE strftime('%Y', ordered_at) = '2024';` はなぜ `ordered_at` のインデックスを使えないのですか？どう書き換えますか？

**手順**：

1. `strftime` は各行ごとに計算してから比較する必要があり、インデックスは「元の日付」の並びなので、計算後の結果には役に立たない。
2. `ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'` に書き換える。
3. 条件が元の列への大小比較になるので、インデックスが使える。

**解答**：列に関数をかけたから。日付範囲のクエリに書き換える。
:::

:::try[🧪 やってみよう]
`EXPLAIN QUERY PLAN` で次の二つの文の違いを比べてください：① `SELECT * FROM orders WHERE customer_id = 1;` ② `SELECT * FROM orders WHERE customer_id + 0 = 1;`（先に `idx_orders_customer` を作るのを忘れないでください）。インデックスが効いているか観察しましょう。
:::

:::key[🔑 キーワード]
**`EXPLAIN QUERY PLAN`**：クエリの実行計画を表示する。**`SCAN`**：全表走査。**`SEARCH ... USING INDEX`**：インデックスを使っている。**インデックスの失効**：列に関数や計算をかける、先頭に `%` がある LIKE、複合インデックスの最左列を使わない。**`USE TEMP B-TREE FOR ORDER BY`**：余分な並べ替え手順が必要という意味。
:::

:::quiz[🧠 小テスト 9-2]
**1. `EXPLAIN QUERY PLAN` の出力が `SCAN orders` と表示されるとき、何を意味しますか？**
- [x] 全表走査で、行を一つずつ調べる
- [ ] インデックスを使って直接特定している
- [ ] クエリに構文エラーがある

> 解説：`SCAN` は全表走査で、データ量が多いと遅くなる可能性があります。

**2. `WHERE strftime('%Y', ordered_at) = '2024'` が `ordered_at` のインデックスを使えないのはなぜですか？**
- [x] 列が関数に包まれていて、データベースが各行を先に計算する必要があるから
- [ ] `strftime` という関数が間違っているから
- [ ] 日付にはインデックスを張れないから

> 解説：インデックスは元の列の値で並んでいます。関数で変換された値にはそのまま使えません。

**3. `EXPLAIN QUERY PLAN` が `SEARCH ... USING INDEX` を返すためには、次のどの条件が最も効きそうですか（対応するインデックスがテーブルにあると仮定）？**
- [x] `WHERE customer_id = 3`
- [ ] `WHERE customer_id + 1 = 4`
- [ ] `WHERE UPPER(customer_name) = '王小明'`（インデックスが customer_name にあると仮定）

> 解説：列を比較の一方の側に単独で置くことが、インデックスを使うための鍵です。

**4. 複合インデックス `(customer_id, status)` は次のどのクエリに最も役立ちますか？**
- [x] `WHERE customer_id = 3 AND status = 'completed'`
- [ ] `WHERE status = 'completed'`（customer_id の条件がない）
- [ ] `WHERE status = 'pending'`

> 解説：最左前置の原則：まず最も左の列 `customer_id` が使われてから、`status` の番になります。
:::

## 9-3 SQL インジェクション：最もよくあるデータベース攻撃

**SQL インジェクション（SQL injection）**とは、利用者が入力した文字が**直接 SQL に埋め込まれ**、その結果、入力が SQL の構文として実行されてしまうことです。

危険な Python コードを見てみましょう：

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")
print(cur.fetchall())
```

一見ふつうに見えますが、利用者が名前ではなく次のような文字を入力したら：

```text
' OR '1'='1
```

SQL はこうなります：

```sql
SELECT * FROM customers WHERE name = '' OR '1'='1';
```

`'1'='1'` は常に成り立つので、**すべての会員データが取得されます**。もっと悪質な入力は次のようなものです：

```text
'; DROP TABLE orders; --
```

これは `... WHERE name = ''; DROP TABLE orders; --'` になり、データを取得するだけでなく orders テーブルまで削除します。実際のサイトで最もよくある結果は、**データベース全体のデータが流出すること**です（たとえば管理者のアカウントとパスワード、顧客名簿など）。

### 対策：パラメータ化クエリ（プリペアドステートメント）

最も根本的な解決策は、**利用者の入力 SQL の文字列の中に入れない**ことです。代わりに**パラメータ化クエリ（parameterized query）**を使います：SQL に `?` というプレースホルダーを書き、値を別に渡します。

```python
import sqlite3

con = sqlite3.connect("bookstore.db")
cur = con.cursor()

name = input("請輸入會員姓名：")
cur.execute("SELECT * FROM customers WHERE name = ?", (name,))
print(cur.fetchall())
```

これなら `name` の値は**純粋なデータとして**送られるので、`' OR '1'='1` と入力しても、データベースは「名前がちょうどこの文字列の人」を探すだけです。見つからなければ空の結果が返り、SQL の構文に変わることはあり得ません。

ほかの言語やライブラリでも考え方は同じです：

| ツール | プレースホルダーの書き方 |
| --- | --- |
| Python `sqlite3` | `cur.execute("... WHERE name = ?", (name,))` |
| Python `psycopg`（PostgreSQL） | `cur.execute("... WHERE name = %s", (name,))` |
| Node.js `pg` | `pool.query("... WHERE name = $1", [name])` |
| PHP PDO | `$stmt = $pdo->prepare("... WHERE name = ?"); $stmt->execute([$name]);` |

### パラメータにできない場所：テーブル名と列名

SQL のパラメータは**値**にしか使えず、**テーブル名、列名、`ORDER BY` の列には使えません**。利用者が「価格順に並べる」か「書名順に並べる」を選ぶとき、直接つなげてはいけません：

```python
# ❌ 危險：使用者輸入「price」以外的東西就出事
sort = input("排序欄位：")
cur.execute(f"SELECT * FROM books ORDER BY {sort}")
```

正しいやり方は**ホワイトリスト**（あらかじめ書いておいた選択肢だけを許す）を使うことです：

```python
allowed = {"price": "price DESC", "title": "title ASC"}
sort_key = input("排序鍵（price 或 title）：")
if sort_key not in allowed:
    raise ValueError("不合法的排序欄位")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[sort_key]}")
```

こうすれば、利用者がでたらめを入力しても拒否されるだけで、おかしな SQL を挿し込まれることはありません。

### そのほかの防御策

- **最小権限**：サイトがデータベースに接続するアカウントには、必要な最小限の権限だけを与えます。たとえば読み取り専用のレポート画面は `SELECT` しかできないアカウントを使い、注入されてもデータを削除できません。
- **元のエラーメッセージを利用者に見せない**：エラーメッセージからテーブル名が漏れることがあります。
- **入力の長さと形式を制限する**：Email なら形式を確認し、数値の欄なら数字かどうかを確認します。
- **データベース層の追加の保護**：たとえば SQLite の `PRAGMA query_only = ON;` で接続を読み取り専用にできます（レポートツールに向いています）。本物のデータベースシステムには防御層（WAF）があることも多いです。

:::tip[💡 ヒント]
この言葉を覚えてください：**「値はパラメータ、構造はホワイトリスト。」** 変わりうる「値」はすべて `?` のパラメータにし、SQL の構造に影響するもの（テーブル名、列名、並べ替えの向き）は固定のホワイトリストから選ぶだけにします。
:::

:::warning[⚠️ よくある間違い]
「単一引用符を全角にすれば」とか「`replace("'", "''")` でエスケープすれば」安全だと思うのは危険です。ほかの特殊な記号やエンコーディングの問題を見落としやすいからです。**おすすめできる方法はパラメータ化クエリだけです**。また、ORM の一部の API（文字列を連結して生の SQL を作るメソッドなど）にも注入のリスクがあります。ドキュメントをよく確認してください。
:::

:::example[📝 例題 1：危険な箇所を見つけて直す]
**問題**：次のコードにはどんな問題がありますか？どう書き換えますか？
`cur.execute(f"SELECT * FROM orders WHERE id = {order_id}")`

**手順**：

1. `order_id` が f-string でそのまま SQL に埋め込まれている。
2. もし `order_id` が利用者の入力（URL のパラメーターなど）から来るなら、`1 OR 1=1` のような内容を入力できる。
3. パラメータ化に変える：`cur.execute("SELECT * FROM orders WHERE id = ?", (order_id,))`。

**解答**：SQL インジェクションの危険がある。`?` プレースホルダーを使い、値を二番目の引数の tuple に入れる。
:::

:::example[📝 例題 2：利用者に並べ替え方を安全に選ばせる]
**問題**：利用者が「価格の高い順」または「書名の A から Z 順」を選べるようにします。安全な書き方をしてください。

**手順**：

1. 利用者の入力をそのまま `ORDER BY` の後ろにつなげてはいけない。
2. ホワイトリストの辞書を用意する：`{"price": "price DESC", "title": "title ASC"}`。
3. 入力がホワイトリストにあるか確認し、なければ拒否する。

**解答**：

```python
allowed = {"price": "price DESC", "title": "title ASC"}
key = input("排序依據（price 或 title）：")
if key not in allowed:
    raise ValueError("不合法的排序依據")
cur.execute(f"SELECT * FROM books ORDER BY {allowed[key]}")
```
:::

:::try[🧪 やってみよう]
Python でテスト用のデータベースを作り（データは 1〜2 行だけ）、まず文字列の連結で `SELECT * FROM customers WHERE name = '...'` を実行し、`' OR '1'='1` と入力して結果を観察します。次に `?` のパラメータ化クエリに変え、同じ文字列を入力して結果の違いを見てみましょう。
:::

:::key[🔑 キーワード]
**SQL インジェクション**：利用者の入力を SQL の文字列に埋め込むことで、予期しない構文が実行されること。**パラメータ化クエリ**：`?` などのプレースホルダーで値と SQL を分けて送ること。**ホワイトリスト**：あらかじめ挙げた正当な選択肢だけを許すこと。**最小権限**：データベースのアカウントに必要な権限だけを与えること。
:::

:::quiz[🧠 小テスト 9-3]
**1. 次のうち SQL インジェクションを最も起こしやすい書き方はどれですか？**
- [x] f-string で利用者の入力を SQL に埋め込む
- [ ] `?` プレースホルダーと値の tuple を使う
- [ ] `sqlite3.connect()` で接続する

> 解説：入力をそのまま文字列に埋め込むと、入力が SQL の構文として解釈される可能性があります。

**2. `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))` の `?` の役割は？**
- [x] プレースホルダー。実際の値は二番目の引数で渡され、構文としては扱われない
- [ ] ワイルドカードで、どんな名前にも当てはまる
- [ ] コメントの記号

> 解説：パラメータ化クエリは値と SQL の構文を分けて処理します。

**3. 利用者に並べ替えの列（`ORDER BY`）を選ばせるとき、どう処理しますか？**
- [x] ホワイトリストで選べる列と並べ替えの向きを限定する
- [ ] 入力をそのまま `ORDER BY` の後ろにつなげる
- [ ] `?` プレースホルダーで足りる（`ORDER BY ?`）

> 解説：列名にはパラメータのプレースホルダーを使えず、ホワイトリストが必要です。`ORDER BY ?` はリテラル値として扱われ、列にはなりません。
:::

## 9-4 性能と運用の実務

インデックスとクエリプランを学んだところで、実際によくある性能の落とし穴と運用の習慣を見てみましょう。

### 1. ループの中でクエリしない（N+1 問題）

すべての会員とその注文数を一覧したいとします。プログラムを書くときによくある間違いは：

```python
# ❌ 每個人再查一次：1 + N 次查詢
for row in cur.execute("SELECT id, name FROM customers"):
    count = cur.execute("SELECT COUNT(*) FROM orders WHERE customer_id = ?", (row[0],)).fetchone()[0]
    print(row[1], count)
```

データ量が増えると、この「まず一覧を一回調べ、そのあと各行ごとに一つずつ調べる」やり方（N+1 問題）はとても遅くなります。正しいやり方は、一句の SQL（`GROUP BY` や `LEFT JOIN`）で一度に計算することです：

```sql
SELECT c.name, COUNT(o.id) AS order_count
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY order_count DESC, c.id;
```

### 2. 必要な列だけを選ぶ

`SELECT *` はすべての列を読み出します。特に大きな文字列の列（たとえば商品の説明）があると、帯域とメモリを多く無駄にします。**必要な列だけを書く**のは、簡単で効果的な習慣です。

### 3. ページ分け：OFFSET が大きいほど遅くなる

`LIMIT 3 OFFSET 9000` は先に 9000 行を走査して捨てるので、ページ数が大きくなるほど遅くなります。より良いやり方は**キーセットページネーション（keyset pagination）**です：前のページの最後の行の `id` を覚えておき、次のページでは `WHERE id > 前のページの最後の id` を使います：

```sql
SELECT id, title, price FROM books WHERE id > 5 ORDER BY id LIMIT 3;
```

```text
id | title       | price
6  | 城市漫遊記   | 350
7  | 小資理財術   | 380
8  | 創意行銷密碼 | 450
```

`id` は主キー（インデックスがある）なので、この文は素早く位置を特定でき、ページ数に影響されません。

### 4. 定期的なメンテナンス

- **`ANALYZE;`**：SQLite が統計情報を集め、クエリプランがより良い選択をできるようになります（オプティマイザが各インデックスのおおよその行数を知れる）。
- **`VACUUM;`**：データベースファイルを整理し、データを削除したあとに残る空きを減らします（時間とディスク容量が必要です）。
- **バックアップ**：データベースファイルを定期的にバックアップします（SQLite は `sqlite3 bookstore.db ".backup backup.db"` というコマンドラインツールが使えます。プログラムには `.backup()` API もあります）。バックアップしたら、**実際に一度は復元を試してみる**ことを忘れずに。

### 5. 計測する、推測しない

インデックスや SQL を変えたあとは、実際のデータで時間を測り（たとえば Python の `time.perf_counter()`）、変更前と比べます。計測しない「速くなった気がする」はたいてい錯覚です。

:::tip[💡 ヒント]
SQLite には `PRAGMA optimize;` があり、プログラムが終わる前に実行すると必要な統計情報を集めてくれます。`PRAGMA journal_mode = WAL;` を設定すると複数の読み取りと書き込みがよりうまく共存できますが、これは上級の設定なので、まずは既定のままでよいでしょう。
:::

:::warning[⚠️ よくある間違い]
**早すぎる最適化**：データがまだ 100 行しかないうちからインデックスをたくさん足し、SQL を何度も細かく直すこと。まずはプログラムが正しく動き、機能が完成してから、本当に遅いクエリ（ふつうデータが数万行以上になった頃）が出てきたら、`EXPLAIN QUERY PLAN` と計測ツールでボトルネックを探します。
:::

:::example[📝 例題 1：N+1 問題を解決する]
**問題**：プログラムがまずすべての書籍を調べ、次に一冊ごとに「注文された総数量」を調べています。一句の SQL に書き換えてください。

**手順**：

1. 各書籍の `title` と `SUM(quantity)` が必要。
2. `LEFT JOIN` で注文されていない本も残す（0 を表示）。
3. `book_id` でグループ化：`GROUP BY b.id`。

**解答**：

```sql
SELECT b.title, COALESCE(SUM(oi.quantity), 0) AS sold
FROM books b
LEFT JOIN order_items oi ON oi.book_id = b.id
GROUP BY b.id
ORDER BY sold DESC, b.id;
```
:::

:::example[📝 例題 2：キーセットページネーション]
**問題**：1 ページ 3 件、`id` 順に並べます。1 ページ目は `id` 1〜3、次のページ（id 4〜6）はどう書きますか？

**手順**：

1. 前のページの最後の行の `id`（3）を覚えておく。
2. 条件を `WHERE id > 3` と書く。
3. `ORDER BY id` で並べ、`LIMIT 3` で制限する。

**解答**：

```sql
SELECT id, title FROM books WHERE id > 3 ORDER BY id LIMIT 3;
```

結果は `id` が 4、5、6 の三冊です。
:::

:::try[🧪 やってみよう]
自分のデータベースで `ANALYZE;` と `EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_id = 1;` を実行し、クエリプランの違いを見てみましょう。さらに `SELECT id, title FROM books ORDER BY id LIMIT 3 OFFSET 9;` を実行すると、`id` 10、11、12 の三冊になるはずです。
:::

:::key[🔑 キーワード]
**N+1 問題**：まず N 件を調べ、次に各件ごとに一つずつ調べること。JOIN かサブクエリで一度に済ませるべき。**キーセットページネーション**：前のページの最後の id を条件にして、大きな `OFFSET` の代わりにする。**`ANALYZE`**：統計情報を集める。**`VACUUM`**：データベースファイルの空き領域を整理する。**バックアップと復元テスト**：定期的にバックアップし、実際に復元を試す。
:::

:::quiz[🧠 小テスト 9-4]
**1. N+1 問題とは何ですか？**
- [x] まず一覧を 1 回調べ、そのあと各行ごとに一つずつ調べる（合計 1 + N 回のクエリ）
- [ ] クエリの結果が N+1 行になる
- [ ] データベースのインデックスが多すぎる

> 解説：この書き方ではクエリの回数が急増します。JOIN か GROUP BY で一度に済ませましょう。

**2. ページ分けについて、ページ数が大きいときに一般に速いのは次のどれですか？**
- [x] `WHERE id > 前のページの最後の id ORDER BY id LIMIT 10`
- [ ] `LIMIT 10 OFFSET 9000`
- [ ] `WHERE id > 0 ORDER BY RANDOM() LIMIT 10`

> 解説：キーセットページネーションはインデックスのある id で直接位置を特定するので、前のページのすべてのデータを走査する必要がありません。

**3. SQLite の `ANALYZE` 命令は何をしますか？**
- [x] 統計情報を集め、クエリプランがより良い選択をできるようにする
- [ ] 重複するデータをすべて削除する
- [ ] 新しいテーブルを作る

> 解説：`ANALYZE` は統計情報を更新し、クエリ最適化プログラムがデータの分布をよりよく理解できるようにします。
:::

:::challenge[🔥 チャレンジ]
`orders` テーブルを用意し（テストデータをコピーするか、自分で数百件生成してもよい）、三つのクエリを書いてください：① ある顧客の注文を調べる；② 2024 年 1 月の注文を調べる；③ 日付の新しい順に上位 10 件を一覧する。それぞれのクエリで `EXPLAIN QUERY PLAN` を実行し、`SCAN orders` が出たら、どの列にインデックスを作るべきか考え、改善を確認してください。
:::

:::exam[🏆 章末テスト：第 9 章]
**1. インデックスの主な役割は何ですか？**
- [x] 条件に合うデータの問い合わせを速くする
- [ ] ハードディスクの使用量を減らす
- [ ] データを暗号化する

> 解説：インデックスにより、データベースは行を一つずつ走査しなくてもデータを特定できます。

**2. `EXPLAIN QUERY PLAN` の出力に `SCAN` が現れたら何を意味しますか？**
- [x] 全表走査
- [ ] インデックスを使っている
- [ ] 構文エラー

> 解説：`SCAN` は行を一つずつ走査することです。インデックスを使っているのは `SEARCH ... USING INDEX` です。

**3. 次のうちインデックスを使える可能性が最も高い条件はどれですか（その列にインデックスがあると仮定）？**
- [x] `WHERE price > 400`
- [ ] `WHERE price * 2 > 800`
- [ ] `WHERE UPPER(author) = '陳育德'`

> 解説：列が比較の一方の側に単独で現れるときにインデックスを使えます。

**4. インデックスを作る代償に含まれないものはどれですか？**
- [x] クエリの結果が正しくなくなる
- [ ] 余分なディスク容量を使う
- [ ] 書き込み（INSERT／UPDATE／DELETE）が遅くなる

> 解説：インデックスは性能にだけ影響し、クエリの結果を間違えることはありません。

**5. SQL インジェクションとは何ですか？**
- [x] 利用者の入力が SQL の構文として実行される攻撃
- [ ] クエリを速くする技術
- [ ] テーブルを正規化する方法

> 解説：SQL インジェクションは文字列結合の抜け穴を利用し、入力の一部を SQL の一部にしてしまう攻撃です。

**6. 次のうち Python で SQL インジェクションを最も防げるコードはどれですか？**
- [x] `cur.execute("SELECT * FROM customers WHERE name = ?", (name,))`
- [ ] `cur.execute(f"SELECT * FROM customers WHERE name = '{name}'")`
- [ ] `cur.execute("SELECT * FROM customers WHERE name = '" + name + "'")`

> 解説：パラメータ化クエリは値と SQL の構文を分けて送ります。

**7. 利用者が `ORDER BY` の列を選ぶとき、パラメータ化クエリでそのまま扱えますか？**
- [x] いいえ、列名はホワイトリストを使います
- [ ] はい、`ORDER BY ?` と書けばよい
- [ ] `UNION` で解決できる

> 解説：パラメータは「値」にしか使えません。テーブル名と列名はかならずホワイトリストを通します。

**8. N+1 クエリ問題を避けるにはどうすればよいですか？**
- [x] JOIN か GROUP BY で必要なデータを一度に計算する
- [ ] 各行ごとに一つずつ調べる。ループを速くすればよい
- [ ] `SELECT *` を増やす

> 解説：往復の回数を減らし、データベースに一度に計算させます。

**9. 大量のデータのページ分けで、ページ数が大きくなっても効率がよいのはどれですか？**
- [x] 前のページの最後の id を使って `WHERE id > ?`
- [ ] とても大きな `OFFSET` を使う
- [ ] 問い合わせのたびに全データを並べ替え直す

> 解説：キーセットページネーションはインデックスで位置を特定するので、前のデータをすべて走査する必要がありません。

**10. 次のうち最も正しい運用の習慣はどれですか？**
- [x] 定期的にバックアップし、実際に復元もテストする
- [ ] データベースが壊れていなければバックアップしなくてよい
- [ ] バックアップは同じハードディスクに置けば十分安全

> 解説：復元を検証していないバックアップは、バックアップがないのと同じです。
:::
