---
title: ファイル、パス、データ形式
order: 9
level: 2
minutes: 22
summary: with open でテキストファイルを読み書きし、pathlib でパスを扱い、json と csv でデータを交換する方法、さらにエンコーディングとバイナリファイルについて学びます。
---

:::note[📌 この節のポイント]
プログラムの実行が終わると、データは消えてしまうのでしょうか？ この章ではデータを**保存する**方法を学びます：① `with open()` でテキストファイルを読み書きする ② `pathlib` でパスを扱う ③ `json` と `csv` で構造化データを保存する ④ エンコーディングとバイナリファイルを知る。
:::

## 9-1 テキストファイルの読み書き

### ファイルに書き込む

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("1 行目\n")
    f.write("2 行目\n")
```

- `open(ファイルパス, モード, encoding=...)` はファイルを開きます。
- **`with` 文**：ブロックを抜けるときにファイルを自動で閉じます（途中でエラーが起きても）。
- `"w"` は書き込みモード：ファイルがなければ作成し、**あれば中身を空にして上書き**します。
- `encoding="utf-8"` を明示的に指定しましょう。日本語が文字化けしなくなります。

### ファイルを読む

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    text = f.read()       # 一度に全部読んで、文字列を返す
print(text)
```

1 行ずつ読む（大きなファイルに向いている）：

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())      # strip() で前後の空白（行末の改行を含む）を取り除く
```

### ファイルモード

| モード | 意味 |
| --- | --- |
| `"r"` | 読み取り（デフォルト）。ファイルがなければ `FileNotFoundError` |
| `"w"` | 書き込み。**既存の内容を空にする** |
| `"a"` | 追加（append）。ファイルの最後に付け足す |
| `"x"` | 新しいファイルを作成。ファイルがすでにあればエラー |
| `"r+"` | 読み書き |

```python
with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("3 行目\n")        # 後ろに追加され、元の内容は上書きされない
```

:::tip[💡 小ワザ]
ファイルの読み書きは**かならず `with` を使いましょう**。`with` を使わないと自分で `f.close()` しなければならず、閉じ忘れるとデータが書き込まれないままになったり、ファイルがロックされたりします。
:::

:::warning[⚠️ よくある間違い]
`"w"` モードはファイル全体を**そのまま空に**します。「内容を追加したい」ときは `"a"` を使います。また `f.write(123)` は `TypeError` になります：`write` は文字列しか書けないので、数値は先に `str()` する必要があります。
:::

:::example[📝 例題 1：書いてから読む]
**問題**：「Python 応用」を `hello.txt` に書き込み、それから読み出して出力しましょう。

**手順**：

1. `with open("hello.txt", "w", encoding="utf-8")` で書き込む。
2. `with open(..., "r")` で読み取る。
3. 内容を出力する。

**答え**：

```python
with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("Python 応用\n")

with open("hello.txt", "r", encoding="utf-8") as f:
    print(f.read())      # Python 応用
```
:::

:::example[📝 例題 2：ファイルの行数を数える]
**問題**：`notes.txt` を読み、全部で何行あるか、そして各行の行番号と内容を出力しましょう。

**手順**：

1. `with open` でファイルを開く。
2. `f.readlines()` で全行を一度に読み込み、`len(lines)` が総行数なので先に出力する。
3. `enumerate(lines, start=1)` で各行をたどり、行番号と `line.strip()` を出力する。

**答え**：

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()
print(f"全部で {len(lines)} 行")
for i, line in enumerate(lines, start=1):
    print(i, line.strip())
```
:::

:::try[🧪 やってみよう]
1×1 から 9×9 までの九九表を `table.txt` に書き込み、それから読み出して見てみるプログラムを書きましょう。
:::

:::quiz[🧠 小テスト 9-1]
**1. なぜ `with open(...) as f:` を使うの？**
- [x] ブロックを抜けるときにファイルを自動で閉じてくれるから
- [ ] ファイルが大きくなるから
- [ ] ファイル名を省略できるから

**2. ファイルの最後に内容を追加したいとき、どのモードを使う？**
- [x] `"a"`
- [ ] `"w"`
- [ ] `"r"`

**3. `f.write(123)` を実行すると何が起きる？**
- [x] `TypeError`。write は文字列しか書けないから
- [ ] 数値 123 が書き込まれる
- [ ] `"123"` が書き込まれる

**4. `for line in f:` で読んだ各行の終わりには、ふつう何が含まれる？**
- [x] 改行文字 `\n`
- [ ] 空白
- [ ] ちょうど 10 文字
:::

## 9-2 pathlib：オブジェクトでパスを扱う

以前はパスを扱うのに文字列を連結したり、スラッシュを処理したりしていました。今は Python が **`pathlib`** を使うことを勧めています：

```python
from pathlib import Path

p = Path("data") / "notes.txt"      # / でパスをつなぐ
print(p.name)      # notes.txt
print(p.stem)      # notes
print(p.suffix)    # .txt
print(p.parent)    # data
```

### 調べる・作る

```python
p = Path("data")

print(p.exists())        # 存在する？
print(p.is_dir())        # フォルダ？
p.mkdir(parents=True, exist_ok=True)   # フォルダを作る
```

- `parents=True`：上のフォルダが存在しなければ、一緒に作る。
- `exist_ok=True`：フォルダがすでにあってもエラーにしない。

### 手軽にテキストを読み書きする

```python
p = Path("notes.txt")
p.write_text("1 行目\n2 行目\n", encoding="utf-8")
text = p.read_text(encoding="utf-8")
print(text)
```

### ファイルを探す

```python
from pathlib import Path

for f in Path(".").glob("*.txt"):     # 現在のフォルダの .txt ファイル
    print(f)

for f in Path(".").rglob("*.py"):      # サブフォルダも含む
    print(f)
```

### 「このプログラムがあるフォルダ」を取得する

```python
from pathlib import Path

BASE = Path(__file__).parent
config = BASE / "config.json"
```

`Path(__file__).parent` は、ユーザーがどのフォルダからプログラムを実行しても、すぐ隣のファイルを正しく見つけられます。

:::tip[💡 小ワザ]
`"a" + "/" + "b"` ではなく `Path("a") / "b"` を使いましょう。`pathlib` が Windows のバックスラッシュと macOS のスラッシュを自動で処理してくれます。
:::

:::warning[⚠️ よくある間違い]
`Path("data")` はただの「パスオブジェクト」で、フォルダを本当に作ることは**ありません**。`p.mkdir()` を呼んで初めて作られます。
:::

:::example[📝 例題 1：出力フォルダを作ってからファイルを書く]
**問題**：`output/` フォルダがなければ作り、それから `output/result.txt` に書き込みましょう。

**手順**：

1. `out = Path("output")`。
2. `out.mkdir(exist_ok=True)`。
3. `(out / "result.txt").write_text("完了", encoding="utf-8")`。

**答え**：

```python
from pathlib import Path

out = Path("output")
out.mkdir(exist_ok=True)
(out / "result.txt").write_text("完了", encoding="utf-8")
```
:::

:::example[📝 例題 2：すべての .md ファイルを一覧表示してファイル名を出力する]
**問題**：現在のフォルダの下にあるすべての `.md` ファイルを検索し、ファイル名とサイズを出力しましょう。

**手順**：

1. `Path(".").rglob("*.md")`。
2. `f.name`、`f.stat().st_size` でファイル名とサイズを取得する。

**答え**：

```python
from pathlib import Path

for f in Path(".").rglob("*.md"):
    print(f.name, f.stat().st_size, "bytes")
```
:::

:::try[🧪 やってみよう]
`pathlib` で現在の作業フォルダ（`Path.cwd()`）を取得し、その中の `.py` ファイルをすべて一覧表示してみましょう。
:::

:::quiz[🧠 小テスト 9-2]
**1. `Path("a") / "b.txt"` で何が得られる？**
- [x] `a/b.txt` を指すパスオブジェクト
- [ ] 本当にファイルが作られる
- [ ] 文字列 "a/b.txt"

**2. `Path("notes.txt").suffix` は？**
- [x] `.txt`
- [ ] `notes`
- [ ] `txt`

**3. フォルダを作るにはどのメソッドを使う？**
- [x] `mkdir()`
- [ ] `create()`
- [ ] `touch()`

**4. `Path(__file__).parent` とは？**
- [x] このプログラムファイルがあるフォルダ
- [ ] ユーザーのホームディレクトリ
- [ ] システムの一時フォルダ
:::

## 9-3 JSON と CSV

プログラムが保存するデータは、ふつう他のプログラムからも見られます。だから共通の形式を使います。

### JSON：辞書のようなデータ形式

```python
import json

data = {"name": "太郎", "age": 15, "scores": [90, 85]}
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)
```

出力：

```text
{
  "name": "太郎",
  "age": 15,
  "scores": [
    90,
    85
  ]
}
```

- `json.dumps()`：Python オブジェクト → JSON 文字列（**d**ump **s**tring）。
- `json.loads()`：JSON 文字列 → Python オブジェクト。
- `ensure_ascii=False`：日本語をそのまま表示し、`\u5c0f` のような Unicode エスケープシーケンスにならない。
- `indent=2`：2 空白でインデントし、読みやすくする。

**ファイルに書く・ファイルから読む**：

```python
import json

data = {"name": "太郎", "age": 15}

with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)   # s なし：ファイルに書く

with open("data.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)                              # s なし：ファイルから読む
print(loaded["name"])     # 太郎
```

### CSV：表形式のデータ

```python
import csv

rows = [
    ["名前", "点数"],
    ["太郎", "90"],
    ["花子", "85"],
]

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)
```

読み取り：

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)       # ['名前', '点数'] ...
```

フィールド名で処理する（`DictReader`）：

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["名前"], row["点数"])     # 太郎 90 ...
```

:::tip[💡 小ワザ]
CSV ファイルを開くときは `newline=""` を付けましょう。Windows で余分な空行が出る問題を防げます。
:::

:::warning[⚠️ よくある間違い]
`json.dump` と `json.dumps`、`json.load` と `json.loads` は `s` が 1 つ違うだけです：**`s` があると文字列を扱い、`s` がないとファイルを扱う**。よく混同されます。
:::

:::example[📝 例題 1：辞書を JSON に保存して読み直す]
**問題**：`{"title": "Python 応用", "chapters": 8}` を `book.json` に書き、それから読み出して `chapters` を出力しましょう。

**手順**：

1. `json.dump(obj, f, ensure_ascii=False)` で書き込む。
2. `json.load(f)` で読み戻す。
3. `data["chapters"]` を出力する。

**答え**：

```python
import json

obj = {"title": "Python 応用", "chapters": 8}

with open("book.json", "w", encoding="utf-8") as f:
    json.dump(obj, f, ensure_ascii=False, indent=2)

with open("book.json", "r", encoding="utf-8") as f:
    data = json.load(f)

print(data["chapters"])     # 8
```
:::

:::example[📝 例題 2：CSV を読んで平均を計算する]
**問題**：`scores.csv` には `名前,点数` というフィールドがあります。`DictReader` で読み、すべての点数の平均を計算しましょう。

**手順**：

1. `csv.DictReader` で各行をたどる。
2. `int(row["点数"])` をリストに追加する。
3. `sum(scores) / len(scores)` で平均を計算する。

**答え**：

```python
import csv

scores = []
with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        scores.append(int(row["点数"]))

print(sum(scores) / len(scores))
```
:::

:::try[🧪 やってみよう]
次のデータを `csv.DictWriter` で `scores2.csv` に書き出しましょう。フィールドは `name`、`score` です：

```python
rows = [
    {"name": "ミン", "score": 90},
    {"name": "メイ", "score": 85},
]
```

（`rows` は辞書を入れたリストです。7-4 節のネストしたデータを参考にしてください。）
:::

:::quiz[🧠 小テスト 9-3]
**1. Python オブジェクトを JSON の「文字列」に変換するには？**
- [x] `json.dumps()`
- [ ] `json.dump()`
- [ ] `json.loads()`

**2. `json.load(f)` の `f` は何？**
- [x] 開いているファイルオブジェクト
- [ ] 文字列
- [ ] パス

**3. CSV を読むとき、フィールド名で値を取りたい。使うのは？**
- [x] `csv.DictReader`
- [ ] `csv.reader`
- [ ] `csv.writer`

**4. CSV ファイルを開くときに `newline=""` を付けるのはなぜ？**
- [x] Windows で余分な空行が出るのを防ぐため
- [ ] ファイルを小さくするため
- [ ] 読み込みを速くするため
:::

## 9-4 エンコーディング、バイナリファイル、その他の形式

### 文字エンコーディング

テキストファイルは実際にはバイトの列で、**エンコーディング（encoding）** が「どの数字がどの文字を表すか」を決めます。最も一般的なエンコーディングは **UTF-8** です。

```python
with open("old.txt", "r", encoding="big5") as f:    # 台湾でよく使われる古いエンコーディング
    text = f.read()
```

ファイルが UTF-8 でないのに UTF-8 で読むと、`UnicodeDecodeError` が起きます。そのときはファイルのエンコーディングを確認しましょう（たとえば古い Windows の中国語ファイルは `cp950`／`big5` かもしれません）。書き込むときは `encoding="utf-8"` に統一するのが一番安全です。

### バイナリファイル

画像、音声ファイル、圧縮ファイルはテキストではないので、`"rb"`／`"wb"`（r/w + b = binary）を使います：

```python
with open("photo.jpg", "rb") as f:
    data = f.read()
print(len(data), "bytes")      # data は bytes 型

with open("copy.jpg", "wb") as f:
    f.write(data)
```

ファイルをコピーするもっと簡単な方法：

```python
import shutil
shutil.copy("photo.jpg", "copy.jpg")
```

### pickle：Python 独自の形式

```python
import pickle

data = {"name": "太郎", "scores": [90, 85]}
with open("data.pkl", "wb") as f:
    pickle.dump(data, f)
with open("data.pkl", "rb") as f:
    loaded = pickle.load(f)
```

⚠️ 安全上の注意：`pickle.load` は任意のコードを実行できます。**信頼できる pickle ファイルだけを読み込んでください**。他の人とデータを交換するなら JSON を使いましょう。

### TOML（Python 3.11+）

```python
import tomllib   # 読み取り専用

with open("config.toml", "rb") as f:
    config = tomllib.load(f)
```

:::tip[💡 小ワザ]
「テキストは UTF-8、他の人とデータを交換するなら JSON／CSV、自分の中で使うなら pickle だが信頼できるファイルだけ」——この 3 つを覚えておけば混乱しません。
:::

:::warning[⚠️ よくある間違い]
`UnicodeDecodeError` が出たときは、慌ててエラーを ignore しないでください。まずファイルの本当のエンコーディングを確認しましょう。バイナリファイルを読むとき `b` を付け忘れる（たとえば `"r"` を使う）と decode エラーが出ます。
:::

:::example[📝 例題 1：ファイルをコピーする]
**問題**：`source.txt` の内容を `backup.txt` にコピーしましょう（バイナリモードを使います）。

**手順**：

1. `with open("source.txt", "rb") as src: data = src.read()`。
2. `with open("backup.txt", "wb") as dst: dst.write(data)`。

**答え**：

```python
with open("source.txt", "rb") as src:
    data = src.read()

with open("backup.txt", "wb") as dst:
    dst.write(data)
```
:::

:::example[📝 例題 2：ファイルサイズを確認する]
**問題**：`pathlib` で `photo.jpg` のサイズ（KB）を出力しましょう。

**手順**：

1. `Path("photo.jpg").stat().st_size` がバイト数。
2. 1024 で割って KB に換算する。

**答え**：

```python
from pathlib import Path

size = Path("photo.jpg").stat().st_size
print(f"{size / 1024:.1f} KB")
```
:::

:::try[🧪 やってみよう]
`open("test.txt", "r", encoding="utf-8")` で存在しないファイルを読んでみて、`FileNotFoundError` のメッセージがどんな見た目か見てみましょう。
:::

:::challenge[🔥 チャレンジ]
`scores.csv`（フィールド `名前,点数`）を読み、不合格（< 60）のものを出力し、データ全体を `scores.json` に変換して保存するプログラムを書きましょう。
:::

:::key[🔑 用語カード]
**`with open()`**：ファイルを自動で閉じる。**ファイルモード**：`r` 読む、`w` 書く（空にする）、`a` 追加、`b` バイナリ。**`pathlib.Path`**：パスオブジェクト。**JSON**：汎用的なテキストデータ形式。**CSV**：カンマ区切りの表。**エンコーディング**：UTF-8、big5。**`pickle`**：Python 専用のシリアライズ形式（安全性に注意）。
:::

:::quiz[🧠 小テスト 9-4]
**1. 画像ファイルを読むときはどのモードを使う？**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"w"`

**2. big5 でエンコードされたファイルを UTF-8 で読むと？**
- [x] `UnicodeDecodeError`
- [ ] 普通に読める
- [ ] ファイルが空になる

**3. 知らない人からもらったファイルを pickle で読まないのはなぜ？**
- [x] pickle は任意のコードを実行できるので、安全上のリスクがあるから
- [ ] pickle は遅いから
- [ ] pickle は辞書を読めないから

**4. TOML ファイルを読むにはどの標準ライブラリモジュールを使う？**
- [x] `tomllib`
- [ ] `tomlfile`
- [ ] `config`
:::

:::tip[💡 ヒント]
`json.load(f)` は開いているファイルから直接 JSON を読み込めます（先に `f.read()` してから `json.loads` する必要はありません）。`Path.glob("*.csv")` を使えば、フォルダ内の一致するファイルを手早く一覧できます。
:::

:::exam[🏆 章末テスト：第 9 章]
**1. ファイルを開く標準的な書き方は？**
- [x] `with open("a.txt", "w", encoding="utf-8") as f:`
- [ ] `f = open("a.txt")`
- [ ] `with open("a.txt") f:`

**2. どのモードが元のファイル内容を「空に」する？**
- [x] `"w"`
- [ ] `"a"`
- [ ] `"r"`

**3. `f.write(123)` の結果は？**
- [x] TypeError
- [ ] 123 が書き込まれる
- [ ] "123" が書き込まれる

**4. `Path("a/b.txt").name` は？**
- [x] `b.txt`
- [ ] `a`
- [ ] `b`

**5. データを JSON ファイルとして書くには？**
- [x] `json.dump(data, f)`
- [ ] `json.dumps(data)` でファイルに書ける
- [ ] `json.write(f, data)`

**6. `json.loads(text)` の戻り値は？**
- [x] Python オブジェクト（dict／list…）
- [ ] 文字列
- [ ] ファイル

**7. `csv.DictReader` は各行で何を返す？**
- [x] 辞書 1 つ（キーはフィールド名）
- [ ] リスト 1 つ
- [ ] 文字列 1 つ

**8. CSV ファイルを開くときに付けるとよい引数は？**
- [x] `newline=""`
- [ ] `encoding="ascii"`
- [ ] `mode="csv"`

**9. バイナリファイルを読むモードは？**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"rt"`

**10. 最も汎用的で、日本語を保存するのに最も適したエンコーディングは？**
- [x] UTF-8
- [ ] ASCII
- [ ] Latin-1

**11. `Path.cwd()` は何を返す？**
- [x] 現在の作業フォルダ
- [ ] ファイルサイズ
- [ ] ユーザー名

**12. 「安全でない」データ交換形式はどれ？**
- [x] pickle
- [ ] JSON
- [ ] CSV
:::
