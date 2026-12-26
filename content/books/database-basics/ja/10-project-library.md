---
title: '実践的なプロジェクト: 図書貸出データベースの設計とクエリ'
order: 10
level: 2
minutes: 26
summary: '要件からテーブルの作成、データのインポート、および 10 個の実践的なクエリに至るまで、図書貸出システムの設計プロセスを完全に説明します。'
---

:::note[📌 この章の要点]
前の 9 章の構成要素は、この章で完全な作業にまとめられています。「Bit Library」図書貸出データベースを設計し、SQL を使用して図書館員が毎日遭遇する質問に答えます。
:::

## 10-1 要件のインベントリとデータシートの設計

**要件**: 読者は複数の本を借りることができますが、各本を一度に借りられるのは 1 人の読者のみです。図書館員は貸出日、返却日、返却日を記録する必要があり、返却期限を過ぎた本や人気の本を確認することができます。

名詞から 4 つのコア テーブルを検索します。

|データテーブル |主キー |重要なフィールド |協会 |
| --- | --- | --- | --- |
| `readers` | `id` | `name`、`email UNIQUE` | 1 対多 → `loans` |
| `books` | `id` | `title`、`author`、`isbn UNIQUE`、`copies` | 1 対多 → `loans` |
| `loans` | `id` | `reader_id`、`book_id`、`borrowed_at`、`due_at`、`returned_at` |多対 1 → 上の 2 つのテーブル |
| `book_copies` | `id` | `book_id`、`barcode UNIQUE`、`status` | 1 対多 → `loans` |

図書館に同じ名前の複数の本がある場合、より厳密なアプローチは、`book_copies` (物理的なコレクション) を削除し、`loans` が `book_id` ではなく `copy_id` を参照することです。これにより、「どの本が借りられたか」を正確に知ることができます。このプロジェクトでは、まず `books` を使用してコレクション内の巻数の合計を記録し、`loans` を使用して借用イベントを記録することで、エントリの負担を適度に保ち、課題を延長します。

:::example[📝 例題 1：外部キーと制限を決定する]
**問題：**`loans` 「存在しない読者が本を借りる」ことや「返却日が貸出日より早い」ことを避けるためには、どのような外部キーと制限を設ける必要がありますか?

**手順：**

1. `reader_id INTEGER NOT NULL` は `readers(id)` を指します。 `book_id`は`books(id)`を指します。
2. `borrowed_at TEXT NOT NULL`、`due_at TEXT NOT NULL`。
3. 不当な返品日を防ぐために、`CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` を追加します。

**解答：**2 つの外部キーとチェック制限を使用して、データベースが不当なデータを拒否できるようにします。
:::

:::example[📝 例題 2：中間テーブルが必要かどうかを判断する]
**問題：**読者と本は「多対多」ですか? `loans` 自体が中間テーブルとみなされるのはなぜですか?

**手順：**

1. 1 人の読者が複数の本を借りることができ、1 つの本を別の読者が連続して借りることができます → 多対多。
2. `loans` は、`reader_id` と `book_id` の両端の外部キーを保持します。これは、中間テーブルの役割と一致しています。
3. `borrowed_at` や `due_at` などのさらに多くの関係属性もあります。

**解答：**`loans` は時間属性を持つ中間テーブルであり、読者と書籍の間の多対多の関係を解消します。
:::

:::try[🧪 試してみよう]
`categories(id, name)` と ZZI47​​ZZ をこのプロジェクトに追加し、修正した `CREATE TABLE` を作成し、これが複数対複数の関係であることを説明します。
:::

:::key[🔑 用語カード]
**需要指向の設計**: まず、ビジネス用語とルールからエンティティ、フィールド、および関連付けを見つけます。**中間テーブルの役割**: 借用記録テーブルは外部キーと借用時間を同時に記録します。これは多対多の自然な実装です。
:::

:::quiz[🧠 小テスト 10-1]
**1. `loans.reader_id` はデータ モデルに含まれていますか?**
- [ ] 主キー
- [x] 外部キー
- [ ] 一意のインデックス
- [ ] エイリアス

> 解説：これは `readers.id` を指し、どの読者がその本を借りたかを示すために使用されます。

**2. 「本は一度に一人しか借りられない」最適なデザインサポートとは ？**
- [ ] 書籍テーブルを削除する
- [x] 所蔵コピーステータスまたは有効な借入限度額のみあり
- [ ] すべての本のタイトルを同じ列に入れる
- [ ] 外部キーのキャンセル

> 解説：物理的なコピーを区別できるか、同じコピーを同時に 1 つの未返却のローンのみに制限できる必要があります。

**3. `CHECK (returned_at IS NULL OR returned_at >= borrowed_at)` ではどのような状況が許可されますか?**
- [x] まだ返却されていない
- [ ] 返却日が貸出日より早い
- [ ] 返却日は必須です
- [ ] 貸出日がNULLです

> 解説：`returned_at IS NULL` は、まだ返却されておらず、制限に従っていることを意味します。記入する場合、貸出日より前に記入することはできません。
:::

## 10-2 データテーブルを作成し、サンプルデータを入力します

設計を実行可能な SQL に変換します (最初に外部キーのチェックをオンにします)。

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE readers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn TEXT NOT NULL UNIQUE,
  copies INTEGER NOT NULL DEFAULT 1 CHECK (copies >= 0)
);

CREATE TABLE loans (
  id INTEGER PRIMARY KEY,
  reader_id INTEGER NOT NULL,
  book_id INTEGER NOT NULL,
  borrowed_at TEXT NOT NULL,
  due_at TEXT NOT NULL,
  returned_at TEXT,
  FOREIGN KEY (reader_id) REFERENCES readers(id),
  FOREIGN KEY (book_id) REFERENCES books(id),
  CHECK (returned_at IS NULL OR returned_at >= borrowed_at)
);
```

次に、バッチ `INSERT` を使用して 3 つのリーダー、4 つの書籍、5 つの貸出記録を作成すると、クエリの練習を開始できます。日付は常に ISO 形式 `YYYY-MM-DD` であり、文字列の比較順序は時間順序と一致します。

:::example[📝 例題 1：シード情報を入力します]
**問題：**リーダー A Ming (ming@example.com) と Xiao Mei (mei@example.com) を挿入する SQL を作成し、「SQL 入門」の本を挿入します。

**手順：**

1. `INSERT INTO readers (name, email) VALUES ('阿明', 'ming@example.com'), ('小美', 'mei@example.com');`
2. `INSERT INTO books (title, author, isbn, copies) VALUES ('SQL 入門', '陳老師', '978-000-000-001', 3);`
3. 主キーを省略すると、SQLite が自動的に番号を付け、後で `id` または `email` で参照できるようになります。

**解答：**たとえば、上記の 2 つのバッチ INSERT は、`SELECT * FROM readers;` および `SELECT * FROM books;` で検証できます。
:::

:::example[📝 例題 2：ローンを入力して限度額を確認する]
**問題：**ミン (`id=1`) は、今日 `2026-12-01` に「SQL 入門」(`id=1`) を借り、`2026-12-15` に返却する必要がありますが、まだ返却していません。

**手順：**

1. `INSERT INTO loans (reader_id, book_id, borrowed_at, due_at) VALUES (1, 1, '2026-12-01', '2026-12-15');`。
2. `returned_at` は省略され、自動的に NULL になります。
3. 存在しない `reader_id = 99` が代わりに使用されると、外部キー チェックで書き込みが拒否されます。

**解答：**`returned_at IS NULL` の借用記録が正常に追加されました。
:::

:::try[🧪 試してみよう]
このセクションのテーブル作成ステートメントを `library.sql` として保存し、`sqlite3 library.db < library.sql` を使用してデータベースを作成し、少なくとも 3 つのリーダー、5 つの書籍、および 8 つの借用レコードを自分で挿入します。
:::

:::key[🔑 用語カード]
**シード データ**: 開発とテストのために事前に配置された少量のデモンストレーション データ。** ISO 日付形式**: `YYYY-MM-DD`、辞書の順序は時間順であり、比較や並べ替えに便利です。
:::

:::quiz[🧠 小テスト 10-2]
**1. 日付を `YYYY-MM-DD` 文字列として保存することが推奨されるのはなぜですか?**
- [ ] 比較的短い
- [x] アルファベット順は時系列と一致しているので、比較や並べ替えが簡単です。
- [ ] インデックスを設定できません
- [ ] 自動暗号化

> 解説：固定幅 ISO 日付では、日付比較と同等の文字列比較が行われます。

**2. `copies INTEGER CHECK (copies >= 0)`はそれをブロックしますか？**
- [ ] 部数 = 0
- [ ] 部数 = 3
- [x] コピー数 = -1
- [ ] コピー数 = NULL

> 解説：-1 `>= 0` を満たさない場合、`CHECK` によって拒否されます。

**3. `loans`を挿入するときに`returned_at`を省略すると、その値は?**
- [ ] 今日の日付
- [ ] 0
- [x] NULL
- [ ] 空の文字列

> 解説：DEFAULT 値のない未指定のフィールドは NULL となり、返されていないことを示します。
:::

## 10-3 10 件の実際的な問い合わせと承諾を完了する

以下は、図書館員から最もよく寄せられる 10 の質問とそれに対応するアイデアであり、この本で学んだすべての構成要素を網羅しています。

| # |質問 |重要なヒント |
| --- | --- | --- |
| 1 |すべての本のタイトルと著者をリストする | `SELECT` |
| 2 |借りたまま返されていないものを探す | `WHERE returned_at IS NULL` |
| 3 |現在の期限切れレコードを検索する | `WHERE returned_at IS NULL AND due_at < '2026-12-26'` |
| 4 |各読者がこれまでに借りた本の数 | `LEFT JOIN` + `GROUP BY` + `COUNT(l.id)` |
| 5 |各読者から本を借りたことがない人 | `LEFT JOIN` + `WHERE l.id IS NULL` |
| 6 |各書籍の合計貸出回数 | `GROUP BY book_id` + `COUNT(*)` |
| 7 |人気の本トップ 3 | `JOIN` + `GROUP BY` + `ORDER BY COUNT(*) DESC LIMIT 3` |
| 8 |各著者の蔵書数 | `SUM(copies)` + `GROUP BY author` |
| 9 |貸してもらったことのない本 | `NOT EXISTS` |
| 10 |平均借入日数 | `AVG(julianday(returned_at) - julianday(borrowed_at))` |

```sql
-- 第 3 題：目前逾期（以今天 2026-12-26 為例）
SELECT r.name, b.title, l.due_at
FROM loans AS l
JOIN readers AS r ON r.id = l.reader_id
JOIN books AS b ON b.id = l.book_id
WHERE l.returned_at IS NULL AND l.due_at < '2026-12-26';
```

:::example[📝 例題 1：「一度も貸されたことのない本」を書く]
**問題：**貸出記録のない書籍タイトルを検索するには、`NOT EXISTS` を使用します。

**手順：**

1. アウターレイヤー`SELECT title FROM books AS b`。
2. `WHERE NOT EXISTS (SELECT 1 FROM loans AS l WHERE l.book_id = b.id)`。
3. `NOT IN`と比べてNULLの影響を受けない書き込み方法です。

**解答：**

```sql
SELECT title FROM books AS b
WHERE NOT EXISTS (
  SELECT 1 FROM loans AS l WHERE l.book_id = b.id
);
```
:::

:::example[📝 例題 2：平均借入日数を計算する]
**問題：**SQLite 返却された本の平均貸出日数を計算するにはどうすればよいですか?

**手順：**

1. `julianday(returned_at) - julianday(borrowed_at)` は日数 (小数を含む) を返します。
2. 最初の`WHERE returned_at IS NOT NULL`は対象外となり返却されません。
3. 次に平均的な`ROUND(AVG(...), 1)`。

**解答：**

```sql
SELECT ROUND(AVG(julianday(returned_at) - julianday(borrowed_at)), 1) AS avg_days
FROM loans WHERE returned_at IS NOT NULL;
```
:::

:::try[🧪 試してみよう]
`library.db` で上の表の 10 個のクエリをすべて実行し、結果が妥当かどうかを 1 つずつ確認します。 `due_at` を意図的に過去の日付に変更して、期限を過ぎたクエリでもこの日付を見つけられることを確認します。
:::

:::key[🔑 用語カード]
**承認**: 実際のデータを使用してクエリを 1 つずつ実行し、結果がビジネス上の直感と一致していることを確認します。** julianday **: 日付をユリウス日に変換して日数の差を計算する SQLite 関数。
:::

:::quiz[🧠 小テスト 10-3]
**1. 「現在延滞中」が見つかる条件は何ですか？**
- [ ] due_at < 今日
- [x] returns_at が NULL かつ due_at < 今日
- [ ] 戻り値は NULL ではありません
- [ ] due_at > 今日

> 解説：返却期限を過ぎたものは「未返却」かつ「返却期限を過ぎている」ことの両方が条件となります。

**2. 「各読者は 0 冊を含めて何冊借りましたか」を使用する必要がありますか?**
- [ ] 内部結合
- [x] LEFT JOIN + COUNT(l.id)
- [ ] 右結合 + カウント(*)
- [ ] 明確な

> 解説：`LEFT JOIN` はすべてのリーダーを保持し、`COUNT(l.id)` はペアになっていない NULL を無視し、0 を取得します。

**3. SQLite は 2 つの ISO 日付間の差日数を計算しますが、利用できますか?**
- [ ] 日付の差分
- [x] ジュリアン日(a) - ジュリアン日(b)
- [ ] サブストラ
- [ ] 長さ

> 解説：`julianday()` 日付を減算できる数値に変換し、その差を日数とします。
:::

:::challenge[🔥 チャレンジ]
図書貸出プロジェクトをさらに一歩進めます。 ① `book_copies` テーブルを追加して、各物理的なコレクションに独立したバーコードが付けられるようにします。 ② `loans` を修正して `copy_id` を参照します。 ③ 「現在借りている蔵書のバーコードと借り手を列挙する」と「現在借りられる本の冊数を数える」という 2 つのクエリを作成します。
:::

:::info[🧰 おすすめツール]
|ツール |使い方 |無料/有料 |選び方 |
| --- | --- | --- | --- |
| SQLite 用 DB ブラウザ |テーブルの作成、データの入力、クエリの実行 |無料 |ビジュアルデバッグ |
| `sqlite3`CL | `.read library.sql` を使用してテーブルをバッチで作成する |無料 |再現可能なスクリプト フロー |
|ドロー.io / マーメイド | ER図を描く |無料 |設計段階でチームとコミュニケーションをとる |
| VS コード SQLite 拡張機能 |エディターで結果を表示する |無料 | VS Codeを使ったことがある方へ |
:::

:::exam[🏆 章末テスト：第 10 章]
**1. この本の `loans` の表で、`returned_at IS NULL` は何の略ですか?**
- [ ] まだ貸していない
- [x] まだ返されていない
- [ ] すでに期限を過ぎています
- [ ] 読者がログアウトしました

> 解説：NULL は返却時間がないこと、つまり本がまだ読者の手にあることを意味します。

**2. `SELECT r.name, COUNT(l.id) FROM readers r LEFT JOIN loans l ON ... GROUP BY r.id`はありますか？**
- [x] 読者ごとの累計借入数
- [ ] 各読者の名前の長さ
- [ ] 総冊数
- [ ] 期限を過ぎた日数

> 解説：`COUNT(l.id)` を使用して、一致する借用列をカウントします。一致しないものは 0 になります。

**3. 「一度も借りたことのない本」を探すには、次のうちどれが最も堅牢な書き方でしょうか？**
- [ ] 入っていません (ローンから book_id を選択)
- [x] 存在しません (book_id = b.id のローンから 1 つを選択)
- [ ] WHERE book_id = NULL
- [ ] カウント(*) = 0を持っています

> 解説：`NOT EXISTS` は、`loans.book_id` が NULL である可能性の影響を受けません。

**4. 「各本が借りられた回数」をカウントするには、どのグループ化フィールドを使用すればよいですか?**
- [ ] 読者ID
- [x] Books.id (またはローン.book_id)
- [ ] ローン.id
- [ ] 本.タイトルは必須です

> 解説：最も正確なグループ化は、ブックの主キーに基づいています。書籍名は重複する場合があります。

**5. `AVG(julianday(returned_at) - julianday(borrowed_at))` は何を計算しますか?**
- [ ] コレクション内の平均ボリューム数
- [x] 平均借入日数
- [ ] 本の平均価格
- [ ] 延滞率

> 解説：2 つの日付間のユリウス日の差が借用日数となり、平均がとられます。

**6. 「同じコレクションを二人同時に借りてしまうこと」を避けるための最も根本的な設計とは ？**
- [ ] ifをプログラムに追加する
- [x] 各コレクションに固有のコピー記録を持たせ、同時に未返却のローンを 1 件に制限できるようにする
- [ ] コピーを非常に大きく設定します
- [ ] 毎日手動でチェックする

> 解説：個々のコピーは識別される必要があり、未返却の借用には限定的または独自の条件が適用されます。

**7. 日付を `YYYY-MM-DD` として保存する利点は何ですか?**
- [x] `>`、`<`を直接比較するために使用できます。
- [ ] 自動圧縮
- [ ] NOT NULLは設定できません
- [ ] 整数よりもスペースを節約する必要があります

> 解説：固定形式により、文字列の順序が時間の順序と一致するため、比較や並べ替えが容易になります。

**8. `GROUP BY author`は`SUM(copies)`と一緒に使用できますか?**
- [ ] 著者あたりの一時貸出数
- [x] 著者ごとの所蔵巻数の合計
- [ ] 1冊あたりの価格
- [ ] 読者数

> 解説：著者ごとにグループ化し、`copies`を合計したものが、その著者の蔵書数となります。

**9. 「人気の本トップ 3」をリストする場合の並べ替え基準と制限は何ですか?**
- [ ] 本のタイトルで注文 3冊まで
- [x] ORDER BY 貸出時間 DESC LIMIT 3
- [ ] ID ASC LIMIT による注文 3
- [ ] WHERE ID <= 3

> 解説：まず回数を数えて降順に並べ替え、LIMIT 3 を使用して上位 3 つを取得します。

**10. データ モデルの検証が完了した後、最も適切な次のステップは何でしょうか?**
- [ ] すべての外部キーを削除します
- [x] 実際に10個のクエリを実行し、結果を検証
- [ ] すべてのフィールドを TEXT に変更します
- [ ] もうバックアップは必要ありません

> 解説：実際のデータを使用して一般的なクエリを実行することによってのみ、設計がニーズを満たしていることを確認できます。
:::
