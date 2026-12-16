---
title: 文字・PDF・正規表現
order: 4
level: 2
minutes: 24
summary: 're と collections でテキストを整理してデータを抽出し、pypdf で PDF から重要な項目を取り出します。'
---

:::note[📌 この章のポイント]
データは表ばかりではありません。ログ、メール、PDF の請求書のように、長い文章の形をしていることもたくさんあります。この章では、文字列の整理、正規表現でパターンを見つける方法、`collections` での集計を学び、最後に `pypdf` で PDF のテキストを読み出します。`pypdf` は外部パッケージなので、先に Thonny の「ツール → パッケージを管理」でインストールしてください。
:::

## 4-1 文字列の整理と collections

元のテキストは、前後に空白があったり、大文字と小文字がそろっていなかったり、余分な空行が入っていたりして、なかなか汚れています。整理する前に、よく使う文字列のメソッドをいくつか覚えておきましょう。

```python
text = "  Hello,   World!  "

print(repr(text.strip()))          # 前後の空白を取り除く
print(text.strip().split())        # 空白で区切ってリストにする
print("-".join(["a", "b", "c"]))   # 区切り文字でつなぐ
print("Data Analysis".lower())     # すべて小文字にする
print("data.csv".endswith(".csv")) # 指定した文字列で終わるかどうか
```

複数の行をきれいなデータに整理するとき、いちばんよく使うのが「リスト内包表記 + `strip()`」です。

```python
lines = ["  apple ", "Banana", "", "  ", "cherry "]
clean = [line.strip().lower() for line in lines if line.strip()]
print(clean)   # ['apple', 'banana', 'cherry']
```

次に、`collections` モジュールの便利な 2 つを紹介します。

```python
from collections import Counter, defaultdict

words = "the cat and the hat and the bat".split()
counts = Counter(words)
print(counts.most_common(2))   # [('the', 3), ('and', 2)]
print(counts["cat"])           # 1

by_first: dict[str, list[str]] = defaultdict(list)
for word in ["apple", "avocado", "banana"]:
    by_first[word[0]].append(word)
print(dict(by_first))          # {'a': ['apple', 'avocado'], 'b': ['banana']}
```

- **`Counter`**：それぞれの要素が何回現れたかを数えます。`most_common(n)` で上位 n 件がすぐに得られます。
- **`defaultdict(list)`**：存在しないキーには自動的に空のリストが作られるので、グループ分けをするときに特に便利です。

:::tip[💡 ヒント]
文字を比べる前に、まず `strip().lower()`（または `casefold()`）をしましょう。`"Apple"` と `" apple "` は実は同じものです。
:::

:::warning[⚠️ よくある間違い]
`split()` を引数なしで呼ぶと「連続する空白」で区切り、前後の空白も自動で取り除きます。一方、`split(" ")` は 1 つのスペースだけを区切りとみなすので、空白が続くと空文字列が生まれます。ほとんどの場合は `split()` を使えば十分です。
:::

:::example[📝 例題 1：単語ごとの出現回数を数える]
**問題**：英文の文が 1 つ与えられたとき、出現回数の多い上位 3 語を表示しなさい（大文字・小文字と句読点は無視する）。

**手順**：

1. 文字列を小文字にし、文末の句読点を取り除く。
2. `split()` で単語のリストに分ける。
3. `Counter` に渡し、`most_common(3)` を表示する。

**解答**：

```python
from collections import Counter

sentence = "The cat and the hat."
words = sentence.lower().replace(".", "").split()
counts = Counter(words)
print(counts.most_common(3))
```
:::

:::example[📝 例題 2：電話番号を同じ形式に整える]
**問題**：`" 0912-345-678 "` を、数字だけの `0912345678` に整えなさい。

**手順**：

1. `strip()` で前後の空白を取り除く。
2. 1 文字ずつ見て、`isdigit()` が真になる文字だけを残す。
3. `join` でつなげる。

**解答**：

```python
raw = " 0912-345-678 "
digits = "".join(ch for ch in raw.strip() if ch.isdigit())
print(digits)   # 0912345678
```
:::

:::quiz[🧠 小テスト 4-1]
**1. `text.strip()` は何をしますか？**
- [x] 文字列の前後の空白を取り除く
- [ ] 文字列をすべて大文字にする
- [ ] 文字列をリストに分割する

**2. `Counter(words).most_common(3)` は何を返しますか？**
- [x] 出現回数が最も多い上位 3 項目
- [ ] 最初の 3 文字
- [ ] すべての単語

**3. `defaultdict(list)` は存在しないキーに出会ったとき、何をしますか？**
- [x] 自動的に空のリストを作る
- [ ] None を返す
- [ ] エラーになる
:::

## 4-2 正規表現入門

長い文章の中から「あるパターンに合う文字列」を見つけたいとき、いちばん強力な道具が正規表現（regular expression、略して regex）です。Python では標準ライブラリの `re` モジュールを使います。

```python
import re

text = "注文 A-102 金額 1200 円；注文 B-205 金額 300 円"

print(re.findall(r"[A-Z]-\d{3}", text))   # ['A-102', 'B-205']

m = re.search(r"金額 (\d+) 円", text)
print(m.group(1))                          # 1200
```

よく使うパターンの書き方です。

| 書き方 | 意味 | 例 |
| --- | --- | --- |
| `.` | 任意の 1 文字 | `a.c` は `abc` に一致 |
| `\d` | 数字 1 文字 | `\d{3}` は 3 桁の数字 |
| `\w` | 英字、数字、アンダースコア | `\w+` は「単語」の並び |
| `\s` | 空白（改行を含む） | `\s+` は 1 つ以上の空白 |
| `+` | 直前の要素が 1 回以上 | `\d+` は数字の並び |
| `*` | 直前の要素が 0 回以上 | `a*` |
| `?` | 直前の要素があってもなくてもよい | `colou?r` |
| `[abc]` | 括弧内のどれか 1 文字 | `[A-Z]` は大文字アルファベット |
| `^`、`$` | 行の先頭、行の末尾 | `^\d{3}` は数字で始まる |
| `(...)` | グループ化。`group(1)` で取り出せる | `金額 (\d+)` |
| `(?P<名前>...)` | 名前付きグループ。`group("名前")` で取り出す | `(?P<date>\d{4}-\d{2}-\d{2})` |

`re` モジュールの 4 つの代表的な関数：

```python
import re

text = "tom@example.com, not-an-email, amy@test.org"

print(re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text))
print(re.search(r"\d+", "abc123").group(0))
print(re.sub(r"\s+", " ", "a    b\t c"))     # 連続する空白を 1 つにまとめる

for m in re.finditer(r"(\w+)@(\w+)", text):
    print(m.group(1), m.group(2))
```

正規表現を書くときは、**生文字列** `r"..."` を使いましょう。`r"\d"` はバックスラッシュと d を表し、`"\d"` も Python の文字列では同じくバックスラッシュと d になりますが、`r""` を使えばバックスラッシュがうっかりエスケープ文字として扱われるのを防げます。

:::tip[💡 ヒント]
正規表現が正しく書けているか不安なときは、テスト用の文字列をオンラインのテストサイト（「regex tester」で検索）に貼り付けて 1 つずつ確かめ、それからプログラムに貼り戻しましょう。
:::

:::warning[⚠️ よくある間違い]
`re.search()` は最初に見つかった 1 件で止まります。すべてを見つけるのは `re.findall()` です。`re.match()` は「文字列の先頭」としか比べないので、思ったとおりに動かないことがよくあります。
:::

:::example[📝 例題 1：すべてのメールアドレスを探す]
**問題**：次のテキストから、すべてのメールアドレスを探しなさい（完璧でなくてよいが、よくある形式は捉えること）。

**手順**：

1. `re.findall` と `[\w.+-]+@[\w-]+(?:\.[\w-]+)+` というパターンを使う。
2. 見つかったリストを表示する。

**解答**：

```python
import re

text = "お問い合わせは support@example.com か admin@example.org へ、よろしくお願いします！"
emails = re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text)
print(emails)
```
:::

:::example[📝 例題 2：名前付きグループで日付を分けて取り出す]
**問題**：`"報告日：2026-01-05"` から、`(?P<year>...)`、`(?P<month>...)`、`(?P<day>...)` を使って年・月・日を取り出しなさい。

**手順**：

1. 名前付きグループを使ったパターンで `re.search` を呼ぶ。
2. `group("year")`、`group("month")`、`group("day")` でそれぞれ取り出す。

**解答**：

```python
import re

text = "報告日：2026-01-05"
m = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
print(m.group("year"), m.group("month"), m.group("day"))
```
:::

:::quiz[🧠 小テスト 4-2]
**1. `re.findall(r"\d+", "a1b22c333")` は何を返しますか？**
- [x] `['1', '22', '333']`
- [ ] `['a', 'b', 'c']`
- [ ] `'1'`

**2. 「1 番目の括弧のグループ」の内容を取り出せる書き方はどれですか？**
- [x] `m.group(1)`
- [ ] `m.group[1]`
- [ ] `m.groups(1)`

**3. 正規表現で `r"..."` の生文字列を使うのはなぜですか？**
- [x] バックスラッシュが Python にエスケープ文字として扱われないようにするため
- [ ] 処理が速くなるから
- [ ] `r` を付けないと `\d` が使えないから
:::

## 4-3 実践：テキストからデータを抽出する

文字列のメソッドと正規表現を組み合わせれば、「長い文章」を「使えるデータ」に変えられます。いちばん典型的なのが**ログファイル**です。

```python
import re
from collections import defaultdict

log = """2026-01-05 10:12:03 INFO ユーザー alice ログイン
2026-01-05 10:15:44 WARNING ユーザー bob ログイン失敗
2026-01-05 10:20:01 INFO ユーザー alice ログアウト"""

pattern = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}) "
    r"(?P<level>\w+) ユーザー (?P<user>\w+) (?P<action>.+)$"
)

counts = defaultdict(int)
for line in log.splitlines():
    m = pattern.match(line)
    if m:
        counts[(m.group("level"), m.group("action"))] += 1

for key, n in counts.items():
    print(key, n)
```

`re.compile()` で先にパターンをコンパイルしておくと、くり返し使うときに効率がよくなります。`pattern.match(line)` は行の先頭でだけ比べるので、「1 行に 1 件の記録」という形式に合っています。

次に、取り出したデータを CSV に書き出します。

```python
import csv
import re
from pathlib import Path

pattern = re.compile(r"(?P<code>[A-Z]-\d{3})\s+金額\s+(?P<amount>\d+)")
rows = []

for line in Path(__file__).parent.joinpath("data", "orders.txt").read_text(encoding="utf-8").splitlines():
    m = pattern.search(line)
    if m:
        rows.append(m.groupdict())

out = Path(__file__).parent / "output" / "orders.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["code", "amount"])
    writer.writeheader()
    writer.writerows(rows)

print("全部で", len(rows), "件")
```

`m.groupdict()` は名前付きグループをそのまま辞書にするので、そのまま `csv.DictWriter` に渡せます。

:::tip[💡 ヒント]
テキストの量が大きいときは、まず `read_text(encoding="utf-8")` で読み込み、`splitlines()` で 1 行ずつ処理しましょう。複雑な正規表現で文書全体を一度に処理するより、デバッグがずっと楽です。
:::

:::warning[⚠️ よくある間違い]
`re.match()` は文字列の先頭としか比べません。文章全体から探したいときは `re.search()` を、そして「各行の先頭」から探したいときは `pattern.match(line)` で 1 行ずつ処理しましょう。
:::

:::example[📝 例題 1：余分な空白を 1 つにまとめる]
**問題**：`"Hello    World\t\tfrom   Python"` の途中にある連続した空白を、すべて 1 つのスペースにまとめなさい。

**手順**：

1. `re.sub(r"\s+", " ", text)` で連続する空白（タブや改行も含む）を 1 つのスペースに置き換える。
2. `strip()` で前後の空白を取り除く。

**解答**：

```python
import re

text = "Hello    World\t\tfrom   Python"
clean = re.sub(r"\s+", " ", text).strip()
print(clean)
```
:::

:::example[📝 例題 2：すべての「日付 + 金額」を抽出する]
**問題**：次の 3 行のテキストから日付と金額を抽出し、`[{"date": ..., "amount": ...}, ...]` の形で保存しなさい。

```text
2026-01-05 金額 120
2026-01-06 金額 45
その他の文字
```

**手順**：

1. `(?P<date>...)` と `(?P<amount>...)` を含むパターンを `re.compile` で作る。
2. 1 行ずつ `search` し、見つかったら `m.groupdict()` をリストに追加する。

**解答**：

```python
import re

lines = ["2026-01-05 金額 120", "2026-01-06 金額 45", "その他の文字"]
pattern = re.compile(r"(?P<date>\d{4}-\d{2}-\d{2})\s+金額\s+(?P<amount>\d+)")

rows = []
for line in lines:
    m = pattern.search(line)
    if m:
        rows.append(m.groupdict())

print(rows)
```
:::

:::quiz[🧠 小テスト 4-3]
**1. `m.groupdict()` は何を返しますか？**
- [x] 名前付きグループの名前をキーとする辞書
- [ ] すべてのグループの番号のリスト
- [ ] 元の行の文字列

**2. 正規表現を「各行の先頭」だけで比べたいときは、どれを使いますか？**
- [x] `pattern.match(line)` で 1 行ずつ処理する
- [ ] 文書全体に `re.findall`
- [ ] 文書全体に `re.sub`

**3. `re.sub(r"\s+", " ", text)` は何をしますか？**
- [x] 連続する空白を 1 つのスペースに置き換える
- [ ] すべての空白を削除する
- [ ] 空白を改行に置き換える
:::

## 4-4 pypdf で PDF を読み取る

PDF は「見えるのにコピーできない」ファイル形式として最もよく知られています。`pypdf` を使うと PDF のテキスト内容を読み取れます（**テキスト型の PDF** に限ります。画像にスキャンした PDF には OCR が必要で、この章の範囲外です）。

```python
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)

print("ページ数：", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    text = page.extract_text() or ""
    print(f"--- {i} ページ目 ---")
    print(text[:200])
```

PDF 全体のテキストをつなげてから、正規表現で項目を抽出します。

```python
import re
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)
text = "\n".join((page.extract_text() or "") for page in reader.pages)

m = re.search(r"請求書番号[：:]\s*([A-Z0-9-]+)", text)
if m:
    print("請求書番号：", m.group(1))
else:
    print("請求書番号が見つかりません")

total = re.search(r"合計[：:]\s*([\d,]+)", text)
if total:
    print("合計：", total.group(1).replace(",", ""))
```

PDF のテキスト抽出には、よくある制限があります。

- **レイアウトの順序**：文字が読む順番どおりではないことがあり、表の列が混ざってしまうこともあります。
- **日本語や中国語とフォント**：PDF のフォントによっては文字コードが対応しておらず、`extract_text()` が文字化けや空白を返すことがあります。
- **スキャンしたファイル**：ページ全体が画像で文字の層がないため、OCR パッケージ（pytesseract など）が必要です。

:::tip[💡 ヒント]
まず `print(text[:500])` で抽出されたテキストがどんな見た目かを確かめてから、正規表現の書き方を決めましょう。結果は毎回、元の PDF と照らし合わせて確認します。
:::

:::warning[⚠️ よくある間違い]
`extract_text()` は `None` を返すことがあります（たとえば完全に空白のページ）。`page.extract_text() or ""` で受け止めておかないと、あとで `.join()` するときにエラーになります。
:::

:::example[📝 例題 1：各ページの文字数を表示する]
**問題**：1 つの PDF を読み込み、各ページの文字数と全体のページ数を表示しなさい。

**手順**：

1. `PdfReader(path)` でファイルを開く。
2. `reader.pages` をたどり、`len(page.extract_text() or "")` で文字数を取得する。
3. ページ数と各ページの文字数を表示する。

**解答**：

```python
from pathlib import Path
from pypdf import PdfReader

reader = PdfReader(Path(__file__).parent / "data" / "invoice.pdf")
print("総ページ数：", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    print("第", i, "ページ：", len(page.extract_text() or ""), "文字")
```
:::

:::example[📝 例題 2：PDF のテキストからすべての日付を取り出す]
**問題**：PDF から抽出したテキストの中から、`YYYY-MM-DD` 形式の日付をすべて探し、重複を除いて並べ替えなさい。

**手順**：

1. `re.findall(r"\d{4}-\d{2}-\d{2}", text)` で日付をすべて探す。
2. `set()` で重複を除き、`sorted()` で並べ替える。

**解答**：

```python
import re
from pathlib import Path
from pypdf import PdfReader

reader = PdfReader(Path(__file__).parent / "data" / "invoice.pdf")
text = "\n".join((page.extract_text() or "") for page in reader.pages)

dates = sorted(set(re.findall(r"\d{4}-\d{2}-\d{2}", text)))
print(dates)
```
:::

:::try[🧪 やってみよう]
インターネットでダウンロードできるテキスト型の PDF（政府が公開している統計レポートなど）を探し、`pypdf` で 1 ページ目の最初の 300 文字を表示して、テキストを正しく抽出できるか試してみましょう。
:::

:::challenge[🔥 チャレンジ]
テキスト型の PDF 請求書を読み込み、正規表現で「請求書番号」と「合計」を抽出し、それぞれの PDF の結果を 1 つの CSV に書き出すプログラムを書きなさい（列：ファイル名、請求書番号、合計）。フォルダに PDF がないときは、やさしいメッセージを表示すること。
:::

:::key[🔑 キーワード]
**`strip()` / `split()` / `join()`**：文字列を整理・分割・結合するときによく使うメソッド。**`Counter`**：出現回数を数える辞書。**`defaultdict`**：存在しないキーに自動で既定値を持つ辞書。**正規表現**：テキストのパターンを表す書き方。**`re.findall` / `re.search` / `re.sub` / `re.finditer`**：`re` モジュールの 4 つのよく使う関数。**名前付きグループ `(?P<名前>...)`**：名前で取り出せるグループ。**`groupdict()`**：名前付きグループを辞書にする。**`pypdf`**：PDF のテキスト内容を読み取るパッケージ。**OCR**：画像の中の文字を読み取る技術。
:::

:::quiz[🧠 小テスト 4-4]
**1. `pypdf` で文字を読み取れるのはどの PDF ですか？**
- [x] 文字の層があるテキスト型 PDF
- [ ] ページ全体が画像のスキャン PDF
- [ ] Word ファイルだけ

**2. `page.extract_text() or ""` で `or ""` を付けるのはなぜですか？**
- [x] `extract_text()` が `None` を返すことがあるから
- [ ] 文字を大きくするため
- [ ] 文法上の決まりだから

**3. `reader` からページ数を取得するには、どの文を使いますか？**
- [x] `len(reader.pages)`
- [ ] `reader.page_count()`
- [ ] `reader.size`
:::

:::exam[🏆 章末テスト：第 4 章]
**1. 文字列の前後の空白を取り除くメソッドはどれですか？**
- [x] `strip()`
- [ ] `split()`
- [ ] `replace()`

**2. `Counter` の `most_common(3)` は何を返しますか？**
- [x] 出現回数が最も多い上位 3 項目
- [ ] 最初の 3 文字
- [ ] 3 番目の項目

**3. `re.findall(r"\d+", "x12y345")` の結果はどれですか？**
- [x] `['12', '345']`
- [ ] `['x', 'y']`
- [ ] `'12345'`

**4. 3 桁の数字を捉えられるパターンはどれですか？**
- [x] `\d{3}`
- [ ] `\d+3`
- [ ] `\w{3}`

**5. 正規表現の 2 番目のグループの内容を取り出すには、どの文を使いますか？**
- [x] `m.group(2)`
- [ ] `m.group(1)`
- [ ] `m.groups(2)`

**6. `re.search()` と `re.findall()` の違いは何ですか？**
- [x] `search` は最初の 1 件だけ、`findall` はすべて探す
- [ ] `search` はすべて探し、`findall` は最初の 1 件だけ探す
- [ ] 2 つはまったく同じ

**7. Python で正規表現を書くとき、なぜ `r"..."` を使うのですか？**
- [x] バックスラッシュが文字列のエスケープ文字として扱われないようにするため
- [ ] プログラムが速くなるから
- [ ] `r` を付けないと `\w` が使えないから

**8. `m.groupdict()` の用途は何ですか？**
- [x] 名前付きグループの名前と内容を辞書にする
- [ ] 辞書を文字列にする
- [ ] 最初のグループだけを返す

**9. `pypdf` で PDF ファイルを読み込むには、どの文を使いますか？**
- [x] `PdfReader(path)`
- [ ] `open_pdf(path)`
- [ ] `PdfFile(path)`

**10. 画像にスキャンした PDF で `extract_text()` が文字を返せないことがあるのはなぜですか？**
- [x] 文字の層がなく、OCR が必要だから
- [ ] ファイルが大きすぎるから
- [ ] pypdf は英語しか読めないから
:::
