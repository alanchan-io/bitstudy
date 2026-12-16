---
title: ウェブスクレイピング入門
order: 6
level: 3
minutes: 24
summary: 'HTML の構造を読み解き、BeautifulSoup と CSS セレクタで公開データを抽出し、robots.txt と著作権を守ります。'
---

:::note[📌 この章のポイント]
多くのデータはウェブページにしかなく、API は用意されていません。この章では、HTML の読み方、ブラウザのデベロッパーツールで要素を探す方法、`BeautifulSoup` と CSS セレクタでデータを取得して CSV に保存する方法、そして `robots.txt`・レート制限・著作権など守るべきマナーを学びます。`beautifulsoup4` は外部パッケージなので、先に Thonny の「ツール → パッケージを管理」でインストールしてください。
:::

## 6-1 HTML の構造とデベロッパーツール

**HTML** は、タグ（tag）を何層にも重ねてウェブページの内容を記述する言語です。タグには**属性**（attribute）を付けられ、開始タグと終了タグがあります：

```html
<!DOCTYPE html>
<html lang="ja">
  <head>
    <title>書庫の例</title>
  </head>
  <body>
    <h1 class="page-title">私の書庫</h1>
    <ul class="books">
      <li class="book"><a href="/books/python-intro/">Python 入門</a></li>
      <li class="book"><a href="/books/python-advanced/">Python 応用</a></li>
    </ul>
  </body>
</html>
```

| タグ | 用途 |
| --- | --- |
| `<html>`、`<head>`、`<body>` | ウェブページの骨組み |
| `<h1>`〜`<h6>` | 見出し |
| `<p>` | 段落 |
| `<a href="...">` | ハイパーリンク |
| `<ul>`、`<li>` | 箇条書きリスト |
| `<table>`、`<tr>`、`<th>`、`<td>` | 表、行、見出しセル、データセル |
| `<div>`、`<span>` | グループ化のためのコンテナ |
| `class`、`id` | 要素に付ける目印。要素を指定するのに便利 |

**デベロッパーツール**は、データを探すための最も重要な道具です：

1. ブラウザでウェブページを開き、`F12` を押す（または右クリック →「検証」）。
2. 左上の「要素を選択」の矢印をクリックし、ページ上のデータをクリックする。
3. Elements パネルに、その要素の HTML（タグ、`class`、`id`、中身のテキスト）が表示される。

`class` と `id` を使うと要素を正確に指定できます。たとえば `.book` は `class="book"` を持つすべての要素、`#main` は `id="main"` の要素 1 つを表します。

:::tip[💡 ヒント]
Elements パネルで要素を右クリック → Copy → Copy selector を選ぶと、ブラウザが CSS セレクタを生成してくれます。使えるものはそのまま、使いにくいものは自分で簡単にしましょう。
:::

:::warning[⚠️ よくある間違い]
「ページのソースを表示」で見えるのは、サーバーが最初に送ってきた HTML です。Elements パネルで見えるのは JavaScript が実行された後の結果です。この 2 つは違うことがあります（次の節 6-4 で説明します）。
:::

:::example[📝 例題 1：HTML の断片を読む]
**問題**：次の HTML を見て答えなさい。この文書にはリンク（`<a>`）がいくつありますか。最初のリンクのテキストは何ですか。

```html
<ul class="books">
  <li class="book"><a href="/b/1">Python 入門</a></li>
  <li class="book"><a href="/b/2">Python 応用</a></li>
  <li class="book"><a href="/b/3">データベース入門</a></li>
</ul>
```

**手順**：

1. `<a` が現れる回数を数える：3 個。
2. 最初の `<a>` の中身は、開始タグと終了タグの間にある：`Python 入門`。

**解答**：リンクは 3 個。最初のリンクのテキストは「Python 入門」です。
:::

:::example[📝 例題 2：セレクタを書く]
**問題**：上の HTML の中で「リスト（`ul`）の中にある `class="book"` の項目」をすべて選ぶには、CSS セレクタをどう書けばよいですか。

**手順**：

1. 外側は `<ul class="books">` なので、`.books` を選ぶ。
2. その中にある項目は `li.book`。
3. 合わせると：`.books .book` または `ul.books > li.book`。

**解答**：`.books .book`（または `ul.books > li.book`）。
:::

:::quiz[🧠 小テスト 6-1]
**1. HTML で `<a href="/b/1">Python 入門</a>` の `<a>` は何ですか？**
- [x] ハイパーリンクのタグ
- [ ] 段落のタグ
- [ ] 表のタグ

**2. デベロッパーツール（F12）の Elements パネルでは何が見られますか？**
- [x] 現在のページの要素の構造
- [ ] JavaScript のソースコードだけ
- [ ] サーバーのアカウントとパスワード

**3. `.books .book` という CSS セレクタは何を意味しますか？**
- [x] class が books の要素の中にある、すべての class が book の要素
- [ ] 2 つの class を同時に持つ要素
- [ ] id が books の要素
:::

## 6-2 BeautifulSoup と CSS セレクタ

`BeautifulSoup` は、HTML の断片を検索できるオブジェクトに解析してくれます。使う前に Thonny の「ツール → パッケージを管理」で `beautifulsoup4` をインストールし、インポートは `from bs4 import BeautifulSoup` と書きます：

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python 入門</a></li>
  <li class="book"><a href="/b/2">Python 応用</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")

for link in soup.select("ul.books li a"):
    print(link.get_text(strip=True), link.get("href"))
```

よく使うメソッドをいくつか紹介します：

| 書き方 | 意味 |
| --- | --- |
| `BeautifulSoup(html, "html.parser")` | HTML を解析する（組み込みのパーサーを使う） |
| `soup.select("CSS セレクタ")` | CSS セレクタに一致する要素をすべて探し、リストで返す |
| `soup.select_one("セレクタ")` | 最初に一致した要素を 1 つ返す |
| `soup.find_all("li")` | `<li>` タグをすべて探す |
| `tag.get_text(strip=True)` | 要素の中のテキストを取り出す（余分な空白を除く） |
| `tag.get("href")` | 属性の値を取り出す。その属性がなければ `None` を返す |

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python 入門</a></li>
  <li class="book"><a href="/b/2">Python 応用</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")
first = soup.select_one("li.book a")
print(first.get_text(strip=True))   # Python 入門
print(first["href"])                # /b/1（first.get("href") と同じ）
```

スクレイピングするプログラムの流れは、ふつう次のとおりです：**まずデベロッパーツールでデータのあるタグと class を見つける → `select` でセレクタを書く → `get_text` と `get` で各項目を取り出す → ページと見比べて結果を確認する**。

:::tip[💡 ヒント]
セレクタが正しいか不安なときは、ループの中でまず `print(len(soup.select("...")))` を実行してみましょう。数が合わなければ書き方を変えます。
:::

:::warning[⚠️ よくある間違い]
`soup.select()` が空のリストを返したときは、まず次を確認しましょう：ページの HTML が本当にダウンロードできたか（6-3 の例）、class 名の打ち間違いがないか、大文字・小文字が一致しているか。
:::

:::example[📝 例題 1：すべてのリンクのテキストと URL を取り出す]
**問題**：次の HTML から、`BeautifulSoup` を使ってすべての `<a>` のテキストと `href` を取り出しなさい。

```html
<nav>
  <a href="/">ホーム</a>
  <a href="/books/">書庫</a>
  <a href="/search/">検索</a>
</nav>
```

**手順**：

1. HTML を解析する。
2. `soup.select("nav a")` ですべてのリンクを取得する。
3. `link.get_text(strip=True)` と `link.get("href")` を表示する。

**解答**：

```python
from bs4 import BeautifulSoup

html = '<nav><a href="/">ホーム</a><a href="/books/">書庫</a><a href="/search/">検索</a></nav>'
soup = BeautifulSoup(html, "html.parser")

for link in soup.select("nav a"):
    print(link.get_text(strip=True), link.get("href"))
```
:::

:::example[📝 例題 2：class を持つ要素だけを取り出す]
**問題**：HTML の中からすべての `class="price"` の `<span>` にある数値を取り出し、合計しなさい。

**手順**：

1. `soup.select("span.price")` ですべての価格を探す。
2. `get_text(strip=True)` のテキストを `float()` で数値に変換し、合計する。
3. `try / except` で数値でない場合を受け止める。

**解答**：

```python
from bs4 import BeautifulSoup

html = '<div><span class="price">120</span><span class="price">45.5</span></div>'
soup = BeautifulSoup(html, "html.parser")

total = 0.0
for span in soup.select("span.price"):
    text = span.get_text(strip=True)
    try:
        total += float(text)
    except ValueError:
        print("数値ではありません：", text)

print("合計：", total)
```
:::

:::quiz[🧠 小テスト 6-2]
**1. `soup.select("li.book a")` は何を返しますか？**
- [x] この CSS セレクタに一致するすべての要素のリスト
- [ ] 最初に一致した要素だけ
- [ ] 1 枚の画像

**2. `tag.get("href")` は、要素に `href` 属性がないとき何を返しますか？**
- [x] `None`
- [ ] 空の文字列
- [ ] プログラムがエラーになる

**3. 要素の中のテキストを前後の空白を除いて取得したいとき、使うのはどの式ですか？**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text.strip`
- [ ] `tag.get_text(True)`
:::

## 6-3 表を抽出して CSV に保存する

ウェブページのデータ表は、ふつう `<table>` の中に `<tr>`（行）と `<td>`（セル）が入っています。`BeautifulSoup` で 1 行ずつたどってテキストを取り出し、前の章の `csv` モジュールに渡して保存します：

```python
import csv
from pathlib import Path
from bs4 import BeautifulSoup

html = """
<table id="scores">
  <tr><th>名前</th><th>点数</th></tr>
  <tr><td>花子</td><td>88</td></tr>
  <tr><td>太郎</td><td>92</td></tr>
</table>
"""

soup = BeautifulSoup(html, "html.parser")
table = soup.select_one("table#scores")

rows = []
for tr in table.select("tr"):
    cells = [td.get_text(strip=True) for td in tr.find_all(["th", "td"])]
    rows.append(cells)

header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```

実際にウェブページを取得するときは、まず `urllib` で HTML をダウンロードし、それを BeautifulSoup に渡します：

```python
import urllib.request
from bs4 import BeautifulSoup

url = "https://example.com/page"
req = urllib.request.Request(url, headers={"User-Agent": "bitstudy-demo/1.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode("utf-8")

soup = BeautifulSoup(html, "html.parser")
print(len(soup.select("table tr")), "行")
```

結果を CSV に保存します：

```python
import csv
from pathlib import Path

records = [
    {"名前": "花子", "点数": "88"},
    {"名前": "太郎", "点数": "92"},
]

out = Path(__file__).parent / "output" / "scores.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["名前", "点数"])
    writer.writeheader()
    writer.writerows(records)

print("書き出しました：", out.name)
```

:::tip[💡 ヒント]
`<tr>` の最初のセルがいつも見出し（`<th>`）とは限りません。`<td>` を見出しにしている表もあるので、まず最初の 2 行を `print` して構造を見てから、どう分けるか決めましょう。
:::

:::warning[⚠️ よくある間違い]
`zip(header, row)` は、列の数が合わないと気づかないうちに切り詰めてしまいます。取得したあとに各行の長さが同じか確認するか、そのまま表示して照合しましょう。
:::

:::example[📝 例題 1：HTML の表を辞書のリストに変換する]
**問題**：次の表を `[{"名称": ..., "数量": ...}, ...]` の形に変換しなさい。

```html
<table><tr><th>名称</th><th>数量</th></tr>
<tr><td>ペン</td><td>3</td></tr><tr><td>本</td><td>5</td></tr></table>
```

**手順**：

1. `soup.select("tr")` で 1 行ずつたどる。
2. 各行のテキストをリストにする：`[td.get_text(strip=True) for td in tr.find_all(["th", "td"])]`。
3. 1 行目を header とし、残りを `dict(zip(header, row))` で辞書に変換する。

**解答**：

```python
from bs4 import BeautifulSoup

html = "<table><tr><th>名称</th><th>数量</th></tr><tr><td>ペン</td><td>3</td></tr><tr><td>本</td><td>5</td></tr></table>"
soup = BeautifulSoup(html, "html.parser")

rows = [[c.get_text(strip=True) for c in tr.find_all(["th", "td"])] for tr in soup.select("tr")]
header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```
:::

:::example[📝 例題 2：表の中の数値の合計を求める]
**問題**：前の例題の「数量」列を合計しなさい。

**手順**：

1. `sum(int(r["数量"]) for r in records)` を使う。
2. 結果を表示する。

**解答**：

```python
records = [{"名称": "ペン", "数量": "3"}, {"名称": "本", "数量": "5"}]
total = sum(int(r["数量"]) for r in records)
print("合計数量：", total)
```
:::

:::quiz[🧠 小テスト 6-3]
**1. 表の中で「行」を表す HTML タグはどれですか？**
- [x] `<tr>`
- [ ] `<td>`
- [ ] `<table>`

**2. HTML の表の 1 行を「列名 → 値」の辞書にしたいとき、いちばん便利な書き方はどれですか？**
- [x] `dict(zip(header, row))`
- [ ] `list(header + row)`
- [ ] `header.get(row)`

**3. `urllib` で取得した HTML に `.decode("utf-8")` をするのはなぜですか？**
- [x] レスポンスの bytes を文字列に変換するため
- [ ] テキストをファイルに保存するため
- [ ] 暗号化するため
:::

## 6-4 静的・動的ページ、robots.txt とマナー

**静的ページ**：サーバーから送られてくる HTML にすべての内容が含まれていて、`urllib` + `BeautifulSoup` で読み取れます。
**動的ページ**（JavaScript で読み込まれる内容など）：`urllib` が受け取る HTML は空の殻で、本当のデータはブラウザが JavaScript を実行したあとに現れます。この場合は、そのサイトの API を探すか、ブラウザ自動化ツール（Playwright、Selenium）を使います。これはより上級のテーマです。

**取得する前に、まず robots.txt を確認しましょう**。ウェブサイトは `/robots.txt` で、どのパスをボットが取得してよいかを示しています：

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/page"))
```

ほかにも守るべきルールがあります：

- **レート制限**：ページを取得する間に `time.sleep(1)` を入れ、相手のサイトをダウンさせないようにする。
- **身元を明かす**：`User-Agent` に自分が何者かをはっきり書く（例：`bitstudy-demo/1.0`）。
- **著作権を尊重する**：公開されていて利用が認められたデータだけを取得する。取得した内容をそのまま公開しない。
- **サイトの規約を守る**：利用規約を先に読み、自動取得を明確に禁止しているサイトもある。

:::tip[💡 ヒント]
ウェブページに API があれば（「サイト名 + API」で検索）、API を優先しましょう。データがきれいで速く、多くの場合公式に認められた方法です。
:::

:::warning[⚠️ よくある間違い]
`urllib` でダウンロードした HTML に欲しいデータが見つからないとき、プログラムが間違っているとは限りません。動的ページかもしれないし、サイトにブロックされたのかもしれません。まずブラウザの「ページのソースを表示」で、データが元の HTML にあるか確かめましょう。
:::

:::example[📝 例題 1：静的ページか動的ページかを判定する]
**問題**：`urllib` でダウンロードした HTML に `<div id="app"></div>` があり、ほかにほとんど内容がないのに、ブラウザでは表が見える。これはどちらのページですか？

**手順**：

1. 元の HTML には空のコンテナだけで、データがない。
2. データはブラウザが JavaScript を実行したあとに作られる。
3. つまり動的ページ。

**解答**：動的ページ。その API を探すか、ブラウザ自動化ツールを使います。
:::

:::example[📝 例題 2：robotparser でページを取得できるか調べる]
**問題**：`robots.txt` に `User-agent: *`、`Disallow: /private/` と書かれているとします。`RobotFileParser` で `/private/report` を取得できるか調べなさい。

**手順**：

1. `RobotFileParser` に robots.txt の URL を設定して `read()` する。
2. `rp.can_fetch("bitstudy-demo", "https://example.com/private/report")` を呼び出す。

**解答**：

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/private/report"))  # False
```
:::

:::try[🧪 やってみよう]
自分のパソコンで、BeautifulSoup を使ってウェブページのソース（たとえばブラウザの「ページのソースを表示」からコピーした HTML の一部）を解析し、`select` ですべての見出しとリンクを探して、タグのテキストを表示してみましょう。
:::

:::challenge[🔥 チャレンジ]
`scrape_table.py` を書きなさい：`urllib` で公開されている静的 HTML ページ（たとえば Wikipedia の表）を取得し、BeautifulSoup でその中の 1 つの表を取り出して、辞書のリストに変換し `output/table.csv` に書き出す。Python の User-Agent を設定し、ループの間に `time.sleep(1)` を入れるのを忘れないこと。
:::

:::key[🔑 キーワード]
**HTML**：タグでウェブページの内容を記述する言語。**タグ（tag）、属性（attribute）**：たとえば `<a href="...">`。**デベロッパーツール（DevTools）**：ブラウザで F12 を押すと開く検査ツール。**CSS セレクタ**：`class`、`id`、タグの階層で要素を指定する書式。**`BeautifulSoup`**：HTML を解析するパッケージ。**`select` / `select_one`**：CSS セレクタで要素を探す。**`get_text`**：要素の中のテキストを取り出す。**静的／動的ページ**：内容が元の HTML にあるか、JavaScript を実行しないと現れないか。**`robots.txt`**：サイトがボットに取得を許す範囲を宣言するファイル。**`RobotFileParser`**：robots.txt を読んで取得可否を判断する標準ライブラリ。
:::

:::quiz[🧠 小テスト 6-4]
**1. `urllib` でダウンロードした HTML に欲しいデータがないのに、ブラウザでは見える。いちばん考えられる原因は何ですか？**
- [x] 動的ページで、データが JavaScript によって作られている
- [ ] ネットワークが壊れている
- [ ] Python は HTML に対応していない

**2. `robots.txt` の用途は何ですか？**
- [x] ボットが取得してよいパスを伝える
- [ ] サイトのパスワードを保存する
- [ ] サイトの RSS を表示する

**3. ウェブスクレイピングのプログラムを書くとき、マナーのよいやり方はどれですか？**
- [x] ページを取得する間に `time.sleep(1)` を入れ、User-Agent で身元を明かす
- [ ] 1 秒に 1000 ページ取得する
- [ ] 自分の身元を隠す
:::

:::exam[🏆 章末テスト：第 6 章]
**1. HTML の `<a>` タグは何に使いますか？**
- [x] ハイパーリンク
- [ ] 段落
- [ ] 画像

**2. ブラウザで `F12` を押すと何が開きますか？**
- [x] デベロッパーツール
- [ ] ダウンロードマネージャー
- [ ] ブックマークバー

**3. `soup.select("p.note")` は何を選びますか？**
- [x] `class="note"` の `<p>` 要素すべて
- [ ] 最初の `<p>` 要素
- [ ] `<note>` タグすべて

**4. 要素のテキストを前後の空白を除いて取り出すには、どれを使いますか？**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text()`
- [ ] `tag.value()`

**5. HTML の表で、1 つのデータセルのタグはどれですか？**
- [x] `<td>`
- [ ] `<tr>`
- [ ] `<table>`

**6. `dict(zip(header, row))` の用途は何ですか？**
- [x] 見出しの行とデータの行を組み合わせて 1 つの辞書を作る
- [ ] 2 つのリストを足し合わせる
- [ ] 辞書を JSON に変換する

**7. BeautifulSoup はどのパッケージをインストールしますか？**
- [x] `beautifulsoup4`
- [ ] `bs4-parser`
- [ ] `html-selector`

**8. `urllib` で取得できるのは何ですか？**
- [x] bytes なので、文字列に decode してから解析する必要がある
- [ ] そのまま BeautifulSoup オブジェクト
- [ ] Excel ファイル

**9. ウェブスクレイピングで守るべきマナーではないものはどれですか？**
- [x] どうせ自分のサイトではないので、サーバーの応答が遅くなるまでアクセスする
- [ ] User-Agent で身元を明かす
- [ ] robots.txt を尊重する

**10. 次のうち、「あるページをボットが取得してよいか」を判断できる方法はどれですか？**
- [x] `RobotFileParser` の `can_fetch` を使う
- [ ] ページを PDF に保存する
- [ ] サイトの閲覧数を調べる
:::
