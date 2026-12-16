---
title: 関数・集約・グループ化
order: 4
level: 2
minutes: 22
summary: 'SQL 内蔵の文字列・数値・日付関数でデータを整え、COUNT、SUM、AVG、MIN、MAX で統計値を計算し、GROUP BY と HAVING で「カテゴリごとに何件あるか」のレポートを作ります。'
---

:::note[📌 この章のポイント]
クエリはデータを取り出すだけでなく、「計算」もできなければなりません。この章では三つのことを学びます：文字列と数値を扱う関数、日付を扱う関数、そして SQL で最も強力な統計の道具である集約関数とグループ化（GROUP BY）です。
:::

## 4-1 文字列関数と数値関数

SQL には関数がたくさん内蔵されており、データを外に取り出さなくても `SELECT` の中で直接使えます。

### 文字列関数

| 関数 | 働き | 例 | 結果 |
| --- | --- | --- | --- |
| `UPPER(s)` | 大文字に変換 | `UPPER('sql')` | `SQL` |
| `LOWER(s)` | 小文字に変換 | `LOWER('SQL')` | `sql` |
| `LENGTH(s)` | 文字数 | `LENGTH('書店')` | `2` |
| `SUBSTR(s, 開始, 長さ)` | 文字列の一部を取り出す（1 から数える） | `SUBSTR('abcdef', 2, 3)` | `bcd` |
| `TRIM(s)` | 前後の空白を除く | `TRIM('  SQL  ')` | `SQL` |
| `REPLACE(s, 旧, 新)` | 文字を置き換える | `REPLACE('入門','入門','基礎')` | `基礎` |
| `INSTR(s, 部分文字列)` | 部分文字列の出現位置 | `INSTR('ming@example.com', '@')` | `5` |

```sql
SELECT email, UPPER(email) AS email_upper FROM customers ORDER BY id LIMIT 3;
```

```text
email              | email_upper
ming@example.com   | MING@EXAMPLE.COM
yating@example.com | YATING@EXAMPLE.COM
zhiming@example.com | ZHIMING@EXAMPLE.COM
```

`INSTR` と `SUBSTR` を組み合わせると、Email から「@ の前のアカウント名」を取り出せます：

```sql
SELECT name, SUBSTR(email, 1, INSTR(email, '@') - 1) AS username
FROM customers ORDER BY id LIMIT 5;
```

```text
name   | username
王小明 | ming
林雅婷 | yating
陳志明 | zhiming
黃美華 | meihua
張家豪 | jiahao
```

### 数値関数と型変換

| 関数 | 働き | 例 | 結果 |
| --- | --- | --- | --- |
| `ABS(x)` | 絶対値 | `ABS(-12.5)` | `12.5` |
| `ROUND(x, n)` | 小数第 n 位に四捨五入 | `ROUND(4.567, 2)` | `4.57` |
| `CAST(x AS 型)` | 型を変換 | `CAST('2024' AS INTEGER)` | `2024` |

```sql
SELECT title, price, ROUND(price * 0.85) AS sale_price
FROM books ORDER BY price DESC LIMIT 4;
```

```text
title                | price | sale_price
SQL 實戰手冊         | 560   | 476.0
Python 資料分析入門 | 520   | 442.0
資料庫原理入門       | 480   | 408.0
創意行銷密碼         | 450   | 383.0
```

:::tip[💡 ヒント]
文字列関数の名前はデータベースによって少しずつ違います：SQL Server は `LEN`、`SUBSTRING`；MySQL は `SUBSTRING` と `SUBSTR` のどちらも使えます；PostgreSQL は `LENGTH`、`SUBSTRING` です。この節は SQLite を中心に説明しますが、考え方は共通です。
:::

:::warning[⚠️ よくある間違い]
`SUBSTR` の開始位置は **1** からで、0 ではありません。2〜4 文字目を取るには `SUBSTR('abcdef', 2, 3)`（結果は `bcd`）です。また、SQLite の `LENGTH` は「文字数」を数えるので、中国語の文字も 1 文字です。
:::

:::example[📝 例題 1：書名の中の言葉を置き換える]
**問題**：書名に「入門」を含む本を一覧し、書名の「入門」を「基礎」に置き換えて表示してください。

**手順**：

1. 絞り込み：`WHERE title LIKE '%入門%'`。
2. 置換：`REPLACE(title, '入門', '基礎')`。
3. 別名 `new_title` を付ける。

**解答**：

```sql
SELECT REPLACE(title, '入門', '基礎') AS new_title FROM books WHERE title LIKE '%入門%';
```

結果は《資料庫原理基礎》、《Python 資料分析基礎》です。
:::

:::example[📝 例題 2：書名の文字数を数える]
**問題**：書名の文字数が多い上位 3 冊を一覧してください（書名と文字数を表示）。

**手順**：

1. `LENGTH(title)` で文字数を計算する。
2. 文字数の多い順に並べる。
3. 上位 3 行を取る。

**解答**：

```sql
SELECT title, LENGTH(title) AS title_len FROM books ORDER BY title_len DESC LIMIT 3;
```

```text
title                | title_len
Python 資料分析入門 | 13
簡單做菜 100 道      | 10
程式設計的第一步     | 8
```
:::

:::try[🧪 やってみよう]
`UPPER` と `LOWER` を使って、`customers` テーブルの上位 3 人の会員の名前と Email を大文字または小文字に変換する SQL を書いてみましょう（中国語の名前はあまり変わりません。英語の Email の変化を観察してください）。
:::

:::key[🔑 キーワード]
**文字列関数**：`UPPER`、`LOWER`、`LENGTH`、`SUBSTR`、`TRIM`、`REPLACE`、`INSTR`。**数値関数**：`ABS`、`ROUND`。**`CAST`**：型変換。**文字列の位置**：SQL では文字列の位置は 1 から始まる。
:::

:::quiz[🧠 小テスト 4-1]
**1. `SUBSTR('abcdef', 2, 3)` の結果は何ですか？**
- [x] `bcd`
- [ ] `abc`
- [ ] `cde`

> 解説：2 文字目から 3 文字取るので `bcd` になります（位置は 1 から数えます）。

**2. 文字列の前後の空白を除くには、どの関数を使いますか？**
- [x] `TRIM`
- [ ] `CUT`
- [ ] `STRIP`

> 解説：`TRIM` は文字列の先頭と末尾の空白を除去します。

**3. `ROUND(4.567, 2)` の結果は何ですか？**
- [x] 4.57
- [ ] 4.56
- [ ] 4.6

> 解説：`ROUND(x, n)` は小数第 n 位に四捨五入します。4.567 を小数 2 桁なら 4.57 です。
:::

## 4-2 日付と時刻の関数

SQLite には専用の「日付」型はなく、日付は `YYYY-MM-DD` の文字列として保存します。SQLite には次のような日付関数があります：

| 関数 | 働き | 例 |
| --- | --- | --- |
| `date('now')` | 今日の日付 | `'2026-12-16'` |
| `date(列, '+30 days')` | 日付に 30 日を足す | `'2023-02-09'` |
| `strftime('%Y', 列)` | 年を取り出す | `'2023'` |
| `strftime('%m', 列)` | 月を取り出す | `'01'` |
| `strftime('%Y-%m', 列)` | 年月 | `'2023-01'` |
| `julianday(列1) - julianday(列2)` | 二つの日付が何日離れているか | `12.0` |

`strftime` の書式コードは一般的な書き方と同じです：`%Y` は 4 桁の年、`%m` は 2 桁の月、`%d` は 2 桁の日、`%H` は時、`%M` は分、`%S` は秒。

```sql
SELECT id, ordered_at, strftime('%Y', ordered_at) AS year, strftime('%m', ordered_at) AS month
FROM orders ORDER BY id LIMIT 5;
```

```text
id | ordered_at | year | month
1  | 2023-01-10 | 2023 | 01
2  | 2023-02-05 | 2023 | 02
3  | 2023-03-12 | 2023 | 03
4  | 2023-04-02 | 2023 | 04
5  | 2023-05-20 | 2023 | 05
```

日付の計算には `date()` の修飾語を使います：

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

```text
id | ordered_at | due_date
1  | 2023-01-10 | 2023-02-09
```

二つの日付が何日差か：

```sql
SELECT julianday('2024-06-30') - julianday('2024-06-18') AS days_between;
```

```text
days_between
12.0
```

### 年で絞り込む

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```

```text
name   | joined_at
吳俊宏 | 2024-01-20
郭佩君 | 2024-04-02
曾建國 | 2024-06-15
```

:::tip[💡 ヒント]
`strftime('%Y', 日付)` は `LIKE '2024%'` でクエリすることもできますが、`strftime` のほうが意味がはっきりしており、前後の空白の書式にも左右されません。日付の範囲でクエリする（`ordered_at >= '2024-01-01' AND ordered_at < '2025-01-01'`）と、インデックスも使えてさらに効率が良くなります（第 9 章）。
:::

:::warning[⚠️ よくある間違い]
ほかのデータベースの日付関数はまったく異なります：MySQL は `YEAR(date_col)`、`DATE_ADD(date_col, INTERVAL 30 DAY)`、`DATEDIFF(a, b)`、PostgreSQL は `EXTRACT(YEAR FROM col)`、`col + INTERVAL '30 days'` などです。SQL を学ぶときは「これは SQLite の書き方か、標準の書き方か」を意識してください。本書ではその点を示します。
:::

:::example[📝 例題 1：2024 年に加入した会員を探す]
**問題**：2024 年に加入した会員の名前と加入日を、日付順に一覧してください。

**手順**：

1. `strftime('%Y', joined_at)` で年を取り出し、文字列 `'2024'` と比較する。
2. `name`、`joined_at` を表示する。
3. `ORDER BY joined_at` で並べる。

**解答**：

```sql
SELECT name, joined_at FROM customers WHERE strftime('%Y', joined_at) = '2024' ORDER BY joined_at;
```
:::

:::example[📝 例題 2：到着日はいつ？]
**問題**：注文 1 の注文日は `2023-01-10` です。書籍の到着に 30 日かかると仮定し、到着日を SQL で計算してください。

**手順**：

1. `date(ordered_at, '+30 days')` で 30 日足す。
2. `id = 1` だけを問い合わせる。
3. 列名に別名 `due_date` を付ける。

**解答**：

```sql
SELECT id, ordered_at, date(ordered_at, '+30 days') AS due_date FROM orders WHERE id = 1;
```

到着日は `2023-02-09` です。
:::

:::try[🧪 やってみよう]
2023 年に成立した注文が何件か一覧する SQL を書いてみましょう（ヒント：まず `WHERE strftime('%Y', ordered_at) = '2023'` を使います。数える関数は次の節で学びます）。
:::

:::key[🔑 キーワード]
**`date()`**：日付を扱う（`'+30 days'` などの修飾語と併用）。**`strftime(書式, 日付)`**：日付を指定した書式に変換する。**`julianday()`**：日付を「ユリウス日数」に変換する。差し引くと日数の差が出る。
:::

:::quiz[🧠 小テスト 4-2]
**1. SQLite で `ordered_at` の年を取り出す正しい書き方は？**
- [x] `strftime('%Y', ordered_at)`
- [ ] `YEAR(ordered_at)`
- [ ] `ordered_at.year`

> 解説：SQLite は `strftime` を使います。`YEAR()` は MySQL／SQL Server の関数です。

**2. `date('2024-01-31', '+30 days')` の結果は何ですか？**
- [x] 2024-03-01（閏年の 2 月 29 日を含む）
- [ ] 2024-02-30
- [ ] 2024-01-61

> 解説：2024 年は閏年で、1 月 31 日に 30 日を足すと、2 月は 29 日あるので 3 月 1 日になります。

**3. 二つの日付が何日離れているか計算する正しい方法はどれですか？**
- [x] `julianday(日期1) - julianday(日期2)`
- [ ] `日期1 - 日期2`
- [ ] `days(日期1, 日期2)`

> 解説：両方をユリウス日数に変換して引き算すれば日数の差が出ます（SQLite では浮動小数点数）。
:::

## 4-3 集約関数：複数の行を一つの数値にする

**集約関数**は、たくさんの行を一つの結果にまとめます。最もよく使うのは次の五つです：

| 関数 | 意味 | 例 |
| --- | --- | --- |
| `COUNT(*)` | 行がいくつあるか | 書籍の総数 |
| `COUNT(列)` | その列に「値がある」行がいくつあるか | 都市が入力された会員の数 |
| `SUM(列)` | 合計 | 在庫の総数 |
| `AVG(列)` | 平均 | 平均の書価 |
| `MIN`／`MAX` | 最小／最大 | 最も安い／高い本 |

```sql
SELECT
  COUNT(*) AS total_books,
  MIN(price) AS min_price,
  MAX(price) AS max_price,
  ROUND(AVG(price), 1) AS avg_price,
  SUM(stock) AS total_stock
FROM books;
```

```text
total_books | min_price | max_price | avg_price | total_stock
12          | 260       | 560       | 390.0     | 168
```

### COUNT(*) と COUNT(列) の違い

`COUNT(*)` は「行数」を数えます。`COUNT(列)` はその列が**NULL ではない**行数だけを数えます：

```sql
SELECT COUNT(*) AS total, COUNT(city) AS with_city FROM customers;
```

```text
total | with_city
9     | 8
```

9 人の会員のうち 1 人は都市が未入力（`NULL`）なので、`COUNT(city)` は 8 になります。

### DISTINCT との組み合わせ

集約関数は `DISTINCT` と一緒に使え、「重複しない」件数を計算できます：

```sql
SELECT COUNT(*) AS n, COUNT(DISTINCT category_id) AS cats FROM books;
```

```text
n  | cats
12 | 4
```

12 冊の本がありますが、異なる分類は 4 つだけです。

### 金額の計算：SUM と式の組み合わせ

`order_items` は各明細の数量と単価を記録しています。両者を掛け合わせてすべて足せば合計金額になります：

```sql
SELECT SUM(quantity * unit_price) AS total_amount FROM order_items;
```

```text
total_amount
12640
```

:::tip[💡 ヒント]
`AVG` は **NULL を飛ばして**、値がある行数だけで割ります。たとえば 9 人の会員のうち 8 人が都市を持っていれば `COUNT(city)` は 8 です。`AVG` をすべて NULL の列に使うと結果も NULL になります。NULL を 0 として計算したい場合は、先に `COALESCE(列, 0)` を使います。
:::

:::warning[⚠️ よくある間違い]
`SELECT title, COUNT(*) FROM books;` はエラーになるか、意味不明な結果になります。`title` は「各行の値」、`COUNT(*)` は「全行の総数」で、両者を同じクエリに混ぜることはできないからです。明細の列を表示したいときはグループ化が必要です（次の節の `GROUP BY`）。
:::

:::example[📝 例題 1：平均書価と在庫総数を計算する]
**問題**：`books` テーブルの書籍の総数、平均価格（小数第 1 位に四捨五入）、在庫の総数を計算してください。

**手順**：

1. 書籍の総数：`COUNT(*)`。
2. 平均価格：`ROUND(AVG(price), 1)`。
3. 在庫の総数：`SUM(stock)`。

**解答**：

```sql
SELECT COUNT(*) AS total_books, ROUND(AVG(price), 1) AS avg_price, SUM(stock) AS total_stock FROM books;
```

結果：総数 12、平均価格 390.0、在庫総数 168。
:::

:::example[📝 例題 2：キャンセルされた注文は何件？]
**問題**：状態が `cancelled` の注文の数を計算する SQL を書いてください。

**手順**：

1. まず `WHERE status = 'cancelled'` でキャンセルされた注文を絞り込む。
2. `COUNT(*)` で数える。
3. 別名 `cancelled_orders` を付ける。

**解答**：

```sql
SELECT COUNT(*) AS cancelled_orders FROM orders WHERE status = 'cancelled';
```

答えは 2 件です。
:::

:::try[🧪 やってみよう]
`order_items` テーブルで最も高い単価（`MAX(unit_price)`）と最も安い単価（`MIN(unit_price)`）を計算する SQL を書いてください。
:::

:::key[🔑 キーワード]
**集約関数**：複数の行を一つの数値にまとめる。`COUNT`、`SUM`、`AVG`、`MIN`、`MAX` など。**`COUNT(*)`**：行数を数える。**`COUNT(列)`**：NULL でない行数だけを数える。**`DISTINCT` と集約**：重複しない件数を計算する。
:::

:::quiz[🧠 小テスト 4-3]
**1. `COUNT(*)` と `COUNT(city)` の違いは何ですか？**
- [x] `COUNT(*)` は全行数、`COUNT(city)` は `city` が NULL でない行数だけを数える
- [ ] まったく同じ
- [ ] `COUNT(*)` は先頭の行だけを数える

> 解説：集約関数は NULL を無視するので、`COUNT(列)` と `COUNT(*)` の結果が異なることがあります。

**2. `order_items` の合計金額を計算するのに最も適した書き方は？**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`
- [ ] `SELECT ADD(quantity, unit_price) FROM order_items;`

> 解説：まず行ごとに掛け合わせ、次に `SUM` で合計します。

**3. `SELECT COUNT(DISTINCT city) FROM customers;` の働きは何ですか？**
- [x] 異なる都市がいくつあるかを数える（NULL は除く）
- [ ] 会員の総数を数える
- [ ] 都市を並べ替える

> 解説：`DISTINCT` がまず重複を取り除き、それを `COUNT` が数えるので、重複しない都市の数になります。
:::

## 4-4 グループ化：GROUP BY と HAVING

「各分類には本が何冊、平均価格はいくらか」という**グループごとの集計**は、データベースで最もよく使う機能の一つです。`GROUP BY` は同じ値の行を同じグループにまとめ、そのグループごとに集計を計算します：

```sql
SELECT category_id, COUNT(*) AS books, ROUND(AVG(price), 1) AS avg_price
FROM books
GROUP BY category_id
ORDER BY category_id;
```

```text
category_id | books | avg_price
1           | 4     | 322.5
2           | 4     | 495.0
3           | 2     | 415.0
4           | 2     | 290.0
```

意味は「`books` を `category_id` によって四つのグループに分け、各グループの冊数と平均価格を計算する」です。

### 注文の状態ごとに集計する

```sql
SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n DESC;
```

```text
status    | n
completed | 10
pending   | 3
cancelled | 2
```

### 年ごとに注文数を集計する

`GROUP BY` はもとの列だけでなく、式にも使えます：

```sql
SELECT strftime('%Y', ordered_at) AS year, COUNT(*) AS orders
FROM orders GROUP BY year ORDER BY year;
```

```text
year | orders
2023 | 9
2024 | 6
```

### 売れ筋ランキング

```sql
SELECT book_id, SUM(quantity) AS sold
FROM order_items
GROUP BY book_id
ORDER BY sold DESC, book_id
LIMIT 5;
```

```text
book_id | sold
1       | 4
2       | 4
4       | 4
11      | 4
9       | 3
```

### HAVING：「グループ化したあとの結果」を絞り込む

`WHERE` は「グループ化の前」に行を絞り込み、`HAVING` は「グループ化のあと」にグループを絞り込みます。たとえば本の数が 3 を超える分類だけを見るには：

```sql
SELECT category_id, COUNT(*) AS n FROM books GROUP BY category_id HAVING COUNT(*) >= 3;
```

```text
category_id | n
1           | 4
2           | 4
```

### 一つのコツ：SQL の実行順序

データベースが SQL を実行する順序を想像してください：

```text
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

この順序の表は、多くのよくある疑問を説明してくれます：なぜ `HAVING` では集約関数が使えて `WHERE` では使えないのか（`GROUP BY` がまだ起きていないから）、なぜ `WHERE` で `SELECT` の別名を直接使えないのか（別名がまだ計算されていないから）。

:::tip[💡 ヒント]
SQLite と MySQL は既定では `SELECT` に `GROUP BY` に入れていない列を書くことを許します（結果はその中の 1 行の値を選びます）が、**標準 SQL は許しません**。PostgreSQL や `ONLY_FULL_GROUP_BY` を有効にした MySQL はエラーになります。良い習慣は、`SELECT` に「グループ化の列」と「集約関数」だけを書くことです。
:::

:::warning[⚠️ よくある間違い]
「グループ化後の条件」を `WHERE` に誤って書く：たとえば `SELECT category_id, COUNT(*) FROM books WHERE COUNT(*) > 3 GROUP BY category_id;` は `misuse of aggregate function` になります。`HAVING` に変えてください。また、`GROUP BY` のあとに現れていない列（書名など）も直接選べません。
:::

:::example[📝 例題 1：都市ごとの会員数]
**問題**：都市でグループ化し、各都市の会員数を多い順に挙げてください。

**手順**：

1. `city` でグループ化：`GROUP BY city`。
2. 人数を計算：`COUNT(*) AS members`。
3. 並べ替え：`ORDER BY members DESC`。

**解答**：

```sql
SELECT city, COUNT(*) AS members FROM customers GROUP BY city ORDER BY members DESC, city;
```

```text
city   | members
台中   | 3
台北   | 3
NULL   | 1
台南   | 1
高雄   | 1
```
:::

:::example[📝 例題 2：平均価格が 400 を超える分類]
**問題**：平均書価が 400 を超える分類の番号とその平均価格を探してください。

**手順**：

1. `category_id` でグループ化し `AVG(price)` を計算する。
2. グループ化後の条件は `HAVING AVG(price) > 400` を使う。
3. 平均価格の高い順に並べる。

**解答**：

```sql
SELECT category_id, AVG(price) AS avg_price
FROM books
GROUP BY category_id
HAVING AVG(price) > 400
ORDER BY avg_price DESC;
```

結果は分類 2（495.0）と分類 3（415.0）です。
:::

:::try[🧪 やってみよう]
「各書籍が注文された総数量」を計算する SQL を書いてください（`book_id` でグループ化し、`SUM(quantity)`）。さらに、総数量が 3 以上の書籍だけを残してみましょう。
:::

:::key[🔑 キーワード]
**`GROUP BY`**：グループごとの集計。**`HAVING`**：グループ化後の条件で絞り込む。**実行順序**：`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`。**売れ筋ランキング**：まずグループ化して合計し、並べ替えて上位を取る。
:::

:::quiz[🧠 小テスト 4-4]
**1. 「注文状態ごとに何件あるか」を集計するには、どの文を使いますか？**
- [x] `SELECT status, COUNT(*) FROM orders GROUP BY status;`
- [ ] `SELECT COUNT(*) FROM orders WHERE status = status;`
- [ ] `SELECT status FROM orders ORDER BY status;`

> 解説：グループごとの集計には `GROUP BY` と集約関数が必要です。

**2. 次のうち `HAVING` に書かなければならず、`WHERE` に書けない条件はどれですか？**
- [x] `COUNT(*) > 3`
- [ ] `price > 400`
- [ ] `status = 'completed'`

> 解説：集約関数（`COUNT`、`SUM` など）の条件は `HAVING` に置きます。グループ化したあとに結果が出るからです。

**3. SQL の実行順序で、`WHERE` と `GROUP BY` はどちらが先ですか？**
- [x] `WHERE` が先
- [ ] `GROUP BY` が先
- [ ] 両方同時

> 解説：まず `WHERE` で行を絞り込み、その絞り込んだ行に対して `GROUP BY` でグループ化します。

**4. `SELECT category_id, COUNT(*) FROM books GROUP BY category_id;` の結果は何行ですか？**
- [x] 4 行（分類ごとに 1 行）
- [ ] 1 行（総数）
- [ ] 12 行（本ごとに 1 行）

> 解説：`GROUP BY category_id` はデータを 4 グループに分けるので、結果は 4 行になります。
:::

:::challenge[🔥 チャレンジ]
書店の店主は「毎月完成（`completed`）した注文は何件で、合計金額はいくらか」を知りたいそうです。一句の SQL を書いてください：`status = 'completed'` の注文だけを考え、年-月でグループ化し、月・注文件数・その月の注文明細の合計金額を表示します（`orders` と `order_items` を `order_id` で結び付ける必要があります。これは次の章の JOIN の内容ですが、先に挑戦してみてもよいでしょう）。
:::

:::exam[🏆 章末テスト：第 4 章]
**1. `UPPER('sql')` の結果は何ですか？**
- [x] `SQL`
- [ ] `sql`
- [ ] `Sql`

> 解説：`UPPER` は文字列を大文字に変換します。

**2. `LENGTH('書店')` の結果は何ですか？**
- [x] 2
- [ ] 4
- [ ] 1

> 解説：SQLite の `LENGTH` は文字数を数えるので、中国語 2 文字なら 2 です。

**3. `SUBSTR('abcdef', 2, 3)` の結果は何ですか？**
- [x] `bcd`
- [ ] `abc`
- [ ] `def`

> 解説：2 文字目から 3 文字取るので `bcd` です。

**4. SQLite で日付から年を取り出すには、どの関数を使いますか？**
- [x] `strftime('%Y', 日期)`
- [ ] `YEAR(日期)`
- [ ] `DATEYEAR(日期)`

> 解説：SQLite は `strftime` の `%Y` コードを使います。

**5. `SELECT COUNT(*), COUNT(city) FROM customers;` の結果は？**
- [x] 9 と 8
- [ ] 9 と 9
- [ ] 8 と 8

> 解説：9 人の会員のうち 1 人は都市が NULL なので、`COUNT(city)` は 8 です。

**6. `order_items` の合計金額（quantity × unit_price）を計算する正しい書き方は？**
- [x] `SELECT SUM(quantity * unit_price) FROM order_items;`
- [ ] `SELECT SUM(quantity) * SUM(unit_price) FROM order_items;`
- [ ] `SELECT quantity * unit_price FROM order_items;`

> 解説：各行で先に掛け算をして全部足します。二つ目は二つの合計を掛けてしまうので、大きく間違った結果になります。

**7. 各分類に本が何冊あるかを集計するとき、`GROUP BY` のあとに置くのは？**
- [x] `category_id`
- [ ] `price`
- [ ] `title`

> 解説：「分類ごとに 1 行」にするには `category_id` でグループ化します。

**8. 「平均価格が 400 より大きい」グループを絞り込めるのはどの節ですか？**
- [x] `HAVING AVG(price) > 400`
- [ ] `WHERE AVG(price) > 400`
- [ ] `ORDER BY AVG(price) > 400`

> 解説：グループ化後の条件は `HAVING` です。`WHERE` では集約関数を直接使えません。

**9. `SELECT status, COUNT(*) AS n FROM orders GROUP BY status ORDER BY n;` で先頭の行はどの状態ですか？**
- [x] `cancelled`（2 件）
- [ ] `completed`（10 件）
- [ ] `pending`（3 件）

> 解説：`ORDER BY n` は昇順なので、最も少ない 2 件（cancelled）が先頭です。

**10. SQL の実行順序として正しいのはどれですか？**
- [x] `FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY`
- [ ] `SELECT → FROM → WHERE → GROUP BY → HAVING`
- [ ] `GROUP BY → FROM → WHERE → HAVING → SELECT`

> 解説：まずデータの出どころを決め（FROM）、行を絞り込み（WHERE）、グループ化し（GROUP BY）、グループを絞り込み（HAVING）、最後に列を選んで出力します（SELECT）。
:::
