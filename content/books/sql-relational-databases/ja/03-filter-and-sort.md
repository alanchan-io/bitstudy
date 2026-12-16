---
title: 条件による絞り込みと並べ替え
order: 3
level: 2
minutes: 22
summary: 'WHERE で条件に合うデータを選び出します：比較演算子、AND／OR／NOT、BETWEEN、IN、LIKE、NULL の扱い、CASE による条件判定、そして ORDER BY と LIMIT で正しい順に並べる方法。'
---

:::note[📌 この章のポイント]
実際のデータベースは数十万行に及ぶこともあり、「全部」のデータが必要な場面はほとんどありません。この章では `WHERE` で条件に合う行を選び、`ORDER BY` で並べ替え、`LIMIT` で行数を制御します。あわせて、最も間違いやすい `NULL` の扱いも学びます。
:::

## 3-1 WHERE でデータを選ぶ

`WHERE` は `FROM` のあとに置き、「どんな条件のデータだけを欲しいか」を指定します：

```sql
SELECT title, price FROM books WHERE price >= 400;
```

意味は「`books` テーブルから書名と価格を取り出すが、**価格が 400 以上**の行だけ」です。よく使う比較演算子は次のとおりです：

| 演算子 | 意味 | 例 |
| --- | --- | --- |
| `=` | 等しい | `category_id = 2` |
| `<>` または `!=` | 等しくない | `status <> 'cancelled'` |
| `>`、`<` | より大きい、より小さい | `price > 300`、`price < 500` |
| `>=`、`<=` | 以上、以下 | `stock >= 10` |
| `BETWEEN ... AND ...` | 範囲内（両端を含む） | `price BETWEEN 300 AND 400` |
| `IN (...)` | リストのどれかに等しい | `category_id IN (1, 4)` |
| `LIKE '...'` | 文字列のパターン一致 | `title LIKE '%入門%'` |
| `IS NULL` | 空の値である | `city IS NULL` |

### 文字列と日付の比較

文字列は単一引用符で囲み、完全に一致したものだけが対象です：

```sql
SELECT title, author FROM books WHERE author = '陳育德';
```

```text
title                | author
程式設計的第一步     | 陳育德
Python 資料分析入門 | 陳育德
```

日付は SQLite では `YYYY-MM-DD` という文字列形式で保存するのが一般的です（例：`'2024-01-03'`）。この形式は、大小比較をそのまま使えるのが便利です。年・月・日の並び順が辞書順と同じだからです：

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

注意してください：**日付を `YYYY-MM-DD`（ゼロ埋め）の形で書かないとこの比較は正しくできません**。`2024-1-3` のように書くと、文字列の比較が狂います。

:::tip[💡 ヒント]
`WHERE` の条件の中で、列名は引用符で囲まない（囲むと文字列になります）、一方で文字列の値は必ず単一引用符で囲みます。見分け方は「これは列か、それとも中身か」です。`price` は列、`'價格'` は中身です。
:::

:::warning[⚠️ よくある間違い]
`SELECT * FROM books WHERE price = '420'` は取得できるでしょうか？SQLite では型に寛容なので成功しますが、MySQL のように型変換が必要なデータベースでは遅くなったり挙動が違ったりします。**数値は数値として書く**（引用符なし）、文字列だけ引用符で囲むのが最も安定した書き方です。
:::

:::example[📝 例題 1：2020 年より前に出版された本を探す]
**問題**：`published_year` が 2020 より小さい本の書名と出版年を挙げる SQL を書いてください。

**手順**：

1. 表示する列：`title`、`published_year`。
2. 条件：`published_year < 2020`。
3. テーブル：`books`。

**解答**：

```sql
SELECT title, published_year FROM books WHERE published_year < 2020;
```

結果は 4 冊です：《深夜書店》（2019）、《海邊的燈塔》（2018）、《居家收納指南》（2019）、《旅行英語速成》（2017）。
:::

:::example[📝 例題 2：キャンセルされた注文を探す]
**問題**：状態が `cancelled` の注文番号と注文日を挙げてください。

**手順**：

1. テーブルは `orders`。
2. 表示する列：`id`、`ordered_at`。
3. 条件：`status = 'cancelled'`（文字列の値は単一引用符で囲む）。

**解答**：

```sql
SELECT id, ordered_at FROM orders WHERE status = 'cancelled';
```

結果は注文 5（2023-05-20）と注文 14（2024-05-05）です。
:::

:::try[🧪 やってみよう]
`stock`（在庫）が 0 の本の書名と価格を探す SQL を書いてください。次に、`category_id` が 2 ではない本を探す SQL も書いてみましょう。
:::

:::key[🔑 キーワード]
**`WHERE`**：条件で絞り込む節。**比較演算子**：`=`、`<>`、`>`、`<`、`>=`、`<=`。**ISO 日付形式**：`YYYY-MM-DD`。文字列の大小比較をそのまま使える。
:::

:::quiz[🧠 小テスト 3-1]
**1. 「価格が 400 より大きい」本を探すとき、条件はどう書きますか？**
- [x] `WHERE price > 400`
- [ ] `WHERE price => 400`
- [ ] `WHERE price > '400'` 最も標準的

> 解説：数値はそのまま書き、引用符は付けません。比較演算子は `>=` であって `=>` ではありません。

**2. SQL で「等しくない」を表す演算子はどれですか？**
- [x] `<>`
- [ ] `==`
- [ ] `=/=`

> 解説：SQL の不等号は `<>` と書きます（`!=` も使えます）。

**3. `YYYY-MM-DD` 形式の日付列で、2024 年以降の注文を探すにはどの条件が使えますか？**
- [x] `ordered_at >= '2024-01-01'`
- [ ] `ordered_at >= 2024`
- [ ] `ordered_at LIKE 2024`

> 解説：日付は文字列形式なので、同じ形式の文字列と比較します：`ordered_at >= '2024-01-01'`。
:::

## 3-2 複数の条件を組み合わせる：AND、OR、NOT

実際には条件が一つだけということはあまりありません。`AND`、`OR`、`NOT` で条件を組み合わせます：

- `AND`：両方の条件が成り立つときだけ成り立つ。
- `OR`：少なくとも一方が成り立てば成り立つ。
- `NOT`：結果を反転させる。

```sql
SELECT title, price FROM books WHERE category_id = 2 AND price < 500;
```

```text
title            | price
程式設計的第一步 | 420
資料庫原理入門   | 480
```

### 括弧と優先順位

`AND` は `OR` より優先されます。掛け算が足し算より先に計算されるのと同じです。次の書き方は**あなたが思うようには動きません**：

```text
category_id = 1 OR category_id = 4 AND price > 300
```

データベースはまず右半分の `category_id = 4 AND price > 300` を計算し、それを左側と `OR` で結びます。「まずこれらの分類を選び、それから価格を制限する」という意味にしたいなら、必ず括弧を付けます：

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

### BETWEEN、IN、LIKE

`BETWEEN a AND b` は「a と b の間（両端を含む）」という意味です：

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

`IN (リスト)` は一連の `OR` と同じことで、書き方が簡潔になります：

```sql
SELECT title FROM books WHERE category_id IN (1, 4) ORDER BY title;
```

`LIKE` は文字列のパターン一致に使います。よく使う記号は二つ：`%` は「0 文字以上の任意の文字」、`_` は「ちょうど 1 文字」を表します。

```sql
SELECT title FROM books WHERE title LIKE '%入門%';
```

```text
title
資料庫原理入門
Python 資料分析入門
```

| 書き方 | 意味 |
| --- | --- |
| `LIKE '王%'` | 「王」で始まる |
| `LIKE '%書店'` | 「書店」で終わる |
| `LIKE '%入門%'` | 「入門」を含む |
| `LIKE '__書店'` | 2 文字のあとに「書店」（例：「深夜書店」） |

:::tip[💡 ヒント]
複数の条件を `OR` で書くより、重複を漏らしたくないときは `IN` が使えます。一群の値を除外したいときは `NOT IN (1, 2)` が使えます。ただし `NOT IN` のリストに `NULL` が含まれると結果が一つも返らなくなるので注意してください（SQL の三値論理の落とし穴です。3-3 節で説明します）。
:::

:::warning[⚠️ よくある間違い]
`WHERE category_id = 1 OR category_id = 4 AND price > 300` のように括弧を付けない条件は、優先順位のせいで間違った結果になります。**迷ったら必ず括弧を付ける**と、読みやすさも良くなります。
:::

:::example[📝 例題 1：括弧を付けた条件]
**問題**：「文學小說または生活風格」の分類で、しかも価格が 300 より高い本を探したいとします。SQL の条件を書いてください。

**手順**：

1. 「文學小說」は `category_id = 1`、「生活風格」は `category_id = 4` → `OR` で結び、括弧で囲む。
2. 価格が 300 より高い → `price > 300`。
3. 二つの部分を `AND` で結ぶ。

**解答**：`WHERE (category_id = 1 OR category_id = 4) AND price > 300`。
:::

:::example[📝 例題 2：LIKE で書名を探す]
**問題**：書名に「書店」の二文字を含む本をすべて挙げてください。

**手順**：

1. 文字列の比較には `LIKE` を使う。
2. キーワードが文字列のどこにあるか分からない → 前後を `%` にする。
3. `WHERE title LIKE '%書店%'` と書く。

**解答**：結果は《深夜書店》。
:::

:::try[🧪 やってみよう]
「電腦科技の分類で在庫が 0 より多い」本を探す SQL を書き、さらに「2023 年または 2024 年に加入した」会員を探す SQL も書いてみましょう（ヒント：`joined_at >= '2023-01-01'`）。
:::

:::key[🔑 キーワード]
**`AND`／`OR`／`NOT`**：論理演算子。**優先順位**：`AND` が `OR` より先。括弧で順序を変えられる。**`BETWEEN a AND b`**：両端を含む範囲。**`IN`**：リストのどれかに一致。**`LIKE`**：ワイルドカード一致。`%` は任意の文字、`_` は 1 文字。
:::

:::quiz[🧠 小テスト 3-2]
**1. 「価格が 300 より安く、**かつ**生活風格の分類」の本を探す条件はどれですか？**
- [x] `WHERE category_id = 4 AND price < 300`
- [ ] `WHERE category_id = 4 OR price < 300`
- [ ] `WHERE category_id = 4 NOT price < 300`

> 解説：二つの条件が両方成り立つ必要があるので `AND` を使います。

**2. `price BETWEEN 300 AND 400` は 300 と 400 を含みますか？**
- [x] 両端を含む
- [ ] 両端を含まない
- [ ] 300 だけを含む

> 解説：`BETWEEN` は閉区間で、`price >= 300 AND price <= 400` と同じです。

**3. `title LIKE '%入門%'` はどの本を見つけますか？**
- [x] 書名のどこかに「入門」を含む本
- [ ] 書名が「入門」で始まる本
- [ ] 書名が「入門」で終わる本

> 解説：`%` は任意の長さの文字を表し、前にも後ろにも置けます。
:::

## 3-3 空の値と条件判定

**`NULL` は「値がない」という意味です**。たとえば新しい会員の `city` 列がまだ埋まっていない場合などです。空文字列 `''` でも数値の 0 でもありません。`NULL` と何かを比較した結果は、**真でも偽でもなく「不明」**になります。

```sql
SELECT name, city FROM customers WHERE city IS NULL;
```

```text
name   | city
吳俊宏 | NULL
```

「空ではない」データを探すには `IS NOT NULL` を使います：

```sql
SELECT name, city FROM customers WHERE city IS NOT NULL;
```

次の二つの書き方は**誤り**で、データを取得できません：

```text
WHERE city = NULL      -- 永遠是「未知」，不會成立
WHERE city <> NULL     -- 同樣不會成立
```

### COALESCE：NULL を分かりやすい内容に置き換える

`COALESCE(列, 代替値)` は、最初の `NULL` ではない値を返します。表示のときに便利です：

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

`IFNULL(列, 代替値)` は SQLite と MySQL でも使え、効果は同じです（SQL Server では `ISNULL`、PostgreSQL では `COALESCE` です）。

### CASE：クエリの中で if...else を使う

`CASE WHEN ... THEN ... ELSE ... END` は条件に応じて違う結果を生み出せます。たとえば価格を三つの等級に分けます：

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

`CASE` は**上から下へ** `WHEN` を検査し、条件が成り立ったらその `THEN` を返し、それ以降は検査しません。だから `WHEN` の順番が大切です：もし先に `price >= 350` を書くと、560 円の本も「中」と判定されてしまいます。

:::tip[💡 ヒント]
判定は「最初に成り立ったもの」を見つけるだけなので、`CASE` の条件は**厳しいものから緩いものへ**並べ（先に `>= 500`、次に `>= 350`、最後に `ELSE`）、前の条件に取り込まれないようにします。
:::

:::warning[⚠️ よくある間違い]
`WHERE city = NULL` と `WHERE city <> NULL` はどちらも何も返しません。`IS NULL`／`IS NOT NULL` に直してください。また、`''`（空文字列）は `NULL` ではありません。`WHERE city = ''` で取得できるのは「値はあるが空文字列」のデータであり、両者は混同できません。
:::

:::example[📝 例題 1：COALESCE で既定の文字を補う]
**問題**：すべての会員の名前と都市を一覧し、都市が未入力なら「未填」と表示してください。

**手順**：

1. 列は `name` と `city`。
2. 都市は `NULL` の可能性があるので `COALESCE(city, '未填')` で置き換える。
3. 読みやすいように別名 `city` を付ける。

**解答**：

```sql
SELECT name, COALESCE(city, '未填') AS city FROM customers;
```
:::

:::example[📝 例題 2：CASE で在庫を等級分けする]
**問題**：書名と在庫の状態を表示する SQL を書いてください：在庫 0 は「缺貨」、1〜10 は「偏低」、それ以外は「充足」と表示します。

**手順**：

1. まず最も厳しい場合を判定：`WHEN stock = 0 THEN '缺貨'`。
2. 次に `WHEN stock <= 10 THEN '偏低'`。
3. 残りは `ELSE '充足'`。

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

:::try[🧪 やってみよう]
`CASE` を使って、注文状態 `completed` を「完了」、`pending` を「処理中」、その他を「その他」と表示する SQL を書いてください。さらに、もし `ELSE` がなかったら条件に合わない行はどうなるか（ヒント：`NULL` です）も確かめてみましょう。
:::

:::key[🔑 キーワード]
**`NULL`**：値がないこと。0 や空文字列とは違う。**`IS NULL`／`IS NOT NULL`**：空の値を判定する正しい書き方。**`COALESCE`**：最初の非 NULL 値を取る。**`CASE`**：条件判定の式。
:::

:::quiz[🧠 小テスト 3-3]
**1. `city` 列が空の値の会員を探すとき、正しい条件は？**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = ''`

> 解説：`NULL` は `IS NULL` でしか判定できません。`= NULL` の結果は常に「不明」です。

**2. `COALESCE(city, '未填')` の目的は何ですか？**
- [x] `city` が NULL のときは「未填」を表示し、そうでなければ元の値を表示する
- [ ] すべての都市を「未填」に置き換える
- [ ] `city` が NULL の行を削除する

> 解説：`COALESCE` は最初の NULL でない値を返し、既定の表示文字を補うのに便利です。

**3. `CASE` 式でどの `WHEN` も成り立たず、`ELSE` もない場合、結果は何ですか？**
- [x] NULL
- [ ] 0
- [ ] エラーになりクエリは失敗する

> 解説：`ELSE` がないとき、すべての条件に合わない行は `NULL` になります。
:::

## 3-4 並べ替えと制限：ORDER BY と LIMIT

データベースが返す行には順序の保証がありません。結果をある列で並べたいときは `ORDER BY` を使います：

```sql
SELECT title, price FROM books ORDER BY price DESC;
```

- `ASC`：小さい順（既定値なので省略できます）。
- `DESC`：大きい順。

複数の列を同時に指定でき、まず一つ目の列で並べ、同じ値のときに二つ目の列を見ます：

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

### NULL はどこに並ぶ？

`ORDER BY city` のとき、`NULL` は先頭に並びます（SQLite の挙動）：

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

データベースによって挙動は完全には同じではありません（MySQL は ASC／DESC に応じて NULL を最小値または最大値として扱い、PostgreSQL は既定で NULL を最大値として扱います）。そのため、大切なクエリでは `ORDER BY city IS NULL, city` のような書き方で明示的に制御するのがおすすめです（SQLite と MySQL はこの真偽値の並べ替えに対応しています）。

### ページ分け：LIMIT と OFFSET

`LIMIT 3` は先頭 3 行を取り、`OFFSET 3` は先頭 3 行を飛ばします。二つを合わせると「ページ分け」になります：

```sql
SELECT title, price FROM books ORDER BY price DESC LIMIT 3 OFFSET 3;
```

```text
title          | price
創意行銷密碼   | 450
程式設計的第一步 | 420
小資理財術     | 380
```

1 ページ目（`LIMIT 3 OFFSET 0`）は上位 3 件、2 ページ目（`OFFSET 3`）は 4〜6 位です。`OFFSET` の数値は「前のページまでの行数の合計」です。

:::tip[💡 ヒント]
並べ替えで同じ値が現れうるときは、二つ目の並べ替え列（たとえば `ORDER BY price DESC, id`）を加えるのが良い習慣です。結果が安定して予測しやすくなります。ページ分けのときは特に重要で、そうしないと次のページに重複したり漏れたりする行が出ることがあります。
:::

:::warning[⚠️ よくある間違い]
`SELECT * FROM books LIMIT 10;` は「最も高い 10 冊」ではなく、単に先頭 10 行を取るだけです。並べ替えたいときは必ず `ORDER BY` を書き、`ORDER BY` は必ず `LIMIT` より前に置きます。もう一つのよくある間違いは `LIMIT` を `OFFSET` と混同することです：`LIMIT 10, 3`（MySQL の書き方）は意味が異なります。標準 SQL では `LIMIT ... OFFSET ...` を使ってください。
:::

:::example[📝 例題 1：在庫が最も多い上位 3 冊を探す]
**問題**：在庫の多い順に並べ、上位 3 冊の書名と在庫を一覧してください。

**手順**：

1. `title`、`stock` を表示する。
2. `stock` の大きい順 → `ORDER BY stock DESC`。
3. 先頭 3 行だけ → `LIMIT 3`。

**解答**：

```sql
SELECT title, stock FROM books ORDER BY stock DESC LIMIT 3;
```

結果は順に《旅行英語速成》（40）、《簡單做菜 100 道》（30）、《深夜書店》（25）です。
:::

:::example[📝 例題 2：2 ページ目のデータ]
**問題**：書店のページは 1 ページに 5 冊表示し、書名順に並べます。2 ページ目にはどの 5 冊が表示されますか？

**手順**：

1. 2 ページ目は 1 ページ目の 5 行を飛ばす → `OFFSET 5`。
2. 1 ページに 5 行取る → `LIMIT 5`。
3. 書名順に並べる → `ORDER BY title`。

**解答**：

```sql
SELECT title FROM books ORDER BY title LIMIT 5 OFFSET 5;
```
:::

:::try[🧪 やってみよう]
加入日の新しい順に、上位 4 人の会員の名前と `joined_at` を一覧する SQL を書いてください。さらに、並べ替えを逆にしたいときはどの一語を変えればよいか考えてみましょう。
:::

:::key[🔑 キーワード]
**`ORDER BY`**：並べ替えの節。`ASC` は昇順、`DESC` は降順。**複数列の並べ替え**：まず一つ目の列、同じ値なら二つ目の列。**`LIMIT`**：何行取るか。**`OFFSET`**：何行飛ばすか。**ページ分け**：`LIMIT ... OFFSET ...` の組み合わせ。
:::

:::quiz[🧠 小テスト 3-4]
**1. 書籍を価格の高い順に並べたいとき、正しい書き方は？**
- [x] `ORDER BY price DESC`
- [ ] `ORDER BY price ASC`
- [ ] `SORT BY price HIGH`

> 解説：大きい順は `DESC`（降順）、`ASC` は小さい順（昇順）です。

**2. 次のうち「価格が 4 番目から 6 番目に高い」本を取り出すのはどれですか？**
- [x] `ORDER BY price DESC LIMIT 3 OFFSET 3`
- [ ] `ORDER BY price DESC LIMIT 6`
- [ ] `ORDER BY price ASC LIMIT 3 OFFSET 6`

> 解説：並べ替えてから先頭 3 行を飛ばし、3 行取れば 4〜6 位になります。

**3. `ORDER BY` について正しいものはどれですか？**
- [x] 複数の列を同時に指定できる。例：`ORDER BY price DESC, title`
- [ ] 必ず `WHERE` の前に置かなければならない
- [ ] 一度に一つの列しか並べ替えられない

> 解説：複数列の並べ替えはカンマで区切ります。`ORDER BY` は `WHERE` のあと、`LIMIT` の前に置きます。
:::

:::challenge[🔥 チャレンジ]
書店が「しばらく来ていない会員」へのリマインドメールを送るとします：2024 年より前に加入し、都市が「台北」ではない会員を、加入日の早い順に並べ、`CASE` を使って都市を「市外（都市名）」と表示してください。完全な SQL を書いてみましょう（ヒント：`city IS NULL` の人は台北ではないので、その扱いに注意）。
:::

:::exam[🏆 章末テスト：第 3 章]
**1. `price` が 400 より大きい本を探すにはどの条件を使いますか？**
- [x] `WHERE price > 400`
- [ ] `WHERE price >= 400`（これは 400 を含みます）
- [ ] `WHERE price GT 400`

> 解説：より大きいを表すのは `>` です。`>=` は 400 も含みます。

**2. `AND` と `OR` を混ぜて使うとき、どちらの演算子が優先されますか？**
- [x] `AND`
- [ ] `OR`
- [ ] 書いた前後の順番による

> 解説：掛け算が足し算より先なのと同じで、`AND` が `OR` より先です。順序を変えるには括弧を付けます。

**3. `city` 列が NULL の会員を探す条件はどれですか？**
- [x] `WHERE city IS NULL`
- [ ] `WHERE city = NULL`
- [ ] `WHERE city = 'NULL'`

> 解説：空の値の判定には `IS NULL` を使います。`= NULL` は永遠に成り立ちません。

**4. 「書名が『深夜』で始まる」本を探せるのはどれですか？**
- [x] `WHERE title LIKE '深夜%'`
- [ ] `WHERE title LIKE '%深夜'`
- [ ] `WHERE title = '深夜'`

> 解説：`%` を後ろに置くと「後ろに任意の文字が続く」という意味になり、先頭が一致します。

**5. `price BETWEEN 300 AND 400` はどの条件と同じですか？**
- [x] `price >= 300 AND price <= 400`
- [ ] `price > 300 AND price < 400`
- [ ] `price >= 300 OR price <= 400`

> 解説：`BETWEEN` は両端を含み、`>=` と `<=` の組み合わせ（両方成り立つ AND）と同じです。

**6. `COALESCE(city, '未填')` で `city` が `'台北'` のとき、結果は？**
- [x] 台北
- [ ] 未填
- [ ] NULL

> 解説：`COALESCE` は最初の NULL でない値を返します。ここでは `city` に値があるので、そのまま返します。

**7. 在庫の多い順に並べ、先頭 3 行だけ取る正しい文はどれですか？**
- [x] `SELECT title FROM books ORDER BY stock DESC LIMIT 3;`
- [ ] `SELECT title FROM books LIMIT 3 ORDER BY stock DESC;`
- [ ] `SELECT title FROM books ORDER BY stock ASC LIMIT 3;`

> 解説：`ORDER BY` は `LIMIT` より前。多い順は `DESC` です。

**8. `LIMIT 5 OFFSET 10` の意味は何ですか？**
- [x] 先頭 10 行を飛ばし、そのあとの 5 行を取る
- [ ] 5〜10 行目を取る
- [ ] 先頭 10 行のうち 5 行を取る

> 解説：`OFFSET` は「先に何行飛ばすか」、`LIMIT` は「そのあと何行取るか」です。

**9. SQLite で `ORDER BY city` したとき、`NULL` はどこに並びますか？**
- [x] 先頭
- [ ] 最後
- [ ] 自動的に削除される

> 解説：SQLite は NULL を最小値として扱い、ASC のとき先頭に並びます。ほかのデータベースでは異なることがあります。

**10. 問い合わせ結果の列名を `price_level` にし、価格で等級を分けたいとき、どの式を使いますか？**
- [x] `CASE WHEN price >= 500 THEN '高' ELSE '低' END AS price_level`
- [ ] `COALESCE(price, 'price_level')`
- [ ] `price AS price_level = CASE END`

> 解説：等級分けには条件判定が必要で、`CASE ... WHEN ... THEN ... ELSE ... END` を使い、`AS` で別名を付けます。
:::
