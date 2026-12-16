---
title: モジュール、パッケージ、仮想環境
order: 8
level: 2
minutes: 22
summary: import で標準ライブラリや他の人のプログラムを使い、自分のプログラムをモジュールとパッケージに分け、pip と venv でプロジェクトの環境を管理します。
---

:::note[📌 この節のポイント]
プログラムを書くとき、すべてを自分で作る必要はありません。Python には豊富な**標準ライブラリ**が内蔵されていて、コミュニティには何千ものパッケージがあります。この章では、`import` でモジュールを使う方法、自分のプログラムをモジュールとパッケージに分ける方法、`pip` でパッケージをインストールする方法、`venv` でプロジェクトごとに環境を分離する方法を学びます。
:::

## 8-1 import でモジュールを使う

**モジュール（module）** とは、`.py` ファイルのことです。Python にはたくさんのモジュールが内蔵されていて、これらを**標準ライブラリ（standard library）** と呼びます。Python をインストールすればすぐに使えます。

```python
import math

print(math.sqrt(16))    # 4.0
print(math.pi)         # 3.141592653589793
```

`import math` は `math` モジュール全体を読み込みます。あとは「モジュール名.関数名」の形で呼び出します。

### import の 4 つの書き方

```python
# 1) モジュール全体を import する
import math
print(math.sqrt(16))

# 2) from モジュール import 名前（中のものを直接取り出す）
from math import sqrt, pi
print(sqrt(16), pi)

# 3) 別名をつける
import math as m
print(m.sqrt(16))

# 4) from モジュール import 名前 as 別名
from math import sqrt as 平方根
print(平方根(16))
```

⚠️ `from math import *` はなるべく書かないようにしましょう。すべての名前が自分の名前空間に流れ込み、互いに上書きしやすくなり、どの関数がどこから来たのかも分かりにくくなります。

### モジュールの中身を見る

```python
import math
print(dir(math))      # モジュール内のすべての名前を一覧表示する
help(math.sqrt)       # 関数の説明を見る
```

### よく使う標準ライブラリ

```python
import random
print(random.randint(1, 6))           # サイコロを 1 つ振る（1 から 6）
print(random.choice(["赤", "緑", "青"]))   # ランダムに 1 つ選ぶ

from datetime import date
print(date.today())                    # 2026-12-15 のような形式

from statistics import mean
print(mean([80, 90, 100]))             # 90
```

:::tip[💡 小ワザ]
何か機能が欲しいときは、まず「標準ライブラリにないか」を考えましょう。数学なら `math`、乱数なら `random`、日付なら `datetime`、ファイルパスなら `pathlib`。車輪の再発明はなるべく避けます。
:::

:::warning[⚠️ よくある間違い]
モジュール名と変数名がぶつかるケース：先に `import math` したあと、`math = 3` をふつうの変数として使うと、モジュール名が数値の 3 で上書きされてしまいます。その状態で `math.sqrt(16)` を呼ぶと `AttributeError: 'int' object has no attribute 'sqrt'` が出ます。モジュール名をふつうの変数として使わないでください。また、関数の引数に `math` のようなモジュール名を付けないようにしましょう。
:::

:::example[📝 例題 1：math で直角三角形の斜辺を計算する]
**問題**：2 辺の長さが 3 と 4 の直角三角形の斜辺を、`math.hypot` で計算しましょう。

**手順**：

1. `import math` する。
2. `math.hypot(3, 4)` を呼び出す。
3. 結果を出力する。

**答え**：

```python
import math
print(math.hypot(3, 4))   # 5.0
```
:::

:::example[📝 例題 2：くじ引きプログラム]
**問題**：`["太郎", "花子", "美咲", "健太"]` からランダムに 1 人を選びましょう。

**手順**：

1. `import random` する。
2. `random.choice()` で 1 つ選ぶ。
3. 結果を出力する。

**答え**：

```python
import random
students = ["太郎", "花子", "美咲", "健太"]
print(random.choice(students))
```
:::

:::quiz[🧠 小テスト 8-1]
**1. `math` モジュールの `sqrt` を呼び出せるのはどの行？**
- [x] `import math` と書いたあとに `math.sqrt(9)`
- [ ] `import math` と書いたあとに `sqrt(9)`
- [ ] `import sqrt` と書いたあとに `math.sqrt(9)`

**2. `from math import pi` のあと、円周率はどう使う？**
- [x] `pi`
- [ ] `math.pi`
- [ ] `from.pi`

**3. `from math import *` が勧められないのはなぜ？**
- [x] たくさんの名前が名前空間に流れ込み、衝突しやすいから
- [ ] 文法エラーになるから
- [ ] 遅くなるから

**4. 乱数を生成したいとき、使うべき標準ライブラリは？**
- [x] `random`
- [ ] `os`
- [ ] `json`
:::

## 8-2 自分でモジュールとパッケージを作る

どんな `.py` ファイルでも `import` できます。次のようなプロジェクトフォルダがあるとします：

```text
myproject/
├─ main.py
├─ utils.py
└─ tools/
   ├─ __init__.py
   └─ text.py
```

**`utils.py`**：

```python
PI = 3.14

def add(a, b):
    return a + b
```

**`main.py`**：

```python
import utils

print(utils.add(2, 3))     # 5
print(utils.PI)            # 3.14

from utils import add
print(add(10, 20))         # 30
```

### パッケージ（package）

フォルダの中に `__init__.py` を置くと、そのフォルダは**パッケージ**になります。`フォルダ.モジュール` の形でインポートできます。

**`tools/text.py`**：

```python
def shout(text):
    return text.upper() + "!"
```

**`main.py`**：

```python
from tools.text import shout

print(shout("hello"))      # HELLO!
```

`__init__.py` は空のファイルでもかまいません。中に何か書いておくと、パッケージがインポートされたときに、よく使う関数をまとめて提供できます。

### モジュールはどこから探される？

`import utils` と書くと、Python は `sys.path` に並んでいるパスを順番に調べます：

1. 実行ファイル（実行しているプログラム）があるフォルダ。
2. `PYTHONPATH` 環境変数で指定されたフォルダ（設定されている場合）。
3. 標準ライブラリの場所。
4. `site-packages`（`pip` でインストールしたパッケージ）。

```python
import sys
print(sys.path)
```

:::tip[💡 小ワザ]
モジュールのファイル名は小文字とアンダースコアにしましょう（たとえば `data_utils.py`）。あとで `import` するときに書く名前と一致させます。
:::

:::warning[⚠️ よくある間違い]
**自分のファイルに `random.py`、`math.py`、`json.py` など標準ライブラリと同じ名前をつけないでください**——Python はあなたのファイルを先に見つけてしまうので、`import random` が自分自身をインポートすることになり、ほかのプログラムをすべて壊してしまいます。同じように `test.py` という名前もテストツールと衝突するので避けましょう。
:::

:::example[📝 例題 1：関数をモジュールに移す]
**問題**：次の関数を `calc.py` として保存し、`main.py` からインポートして使いましょう：

```python
def area(w, h):
    return w * h
```

**手順**：

1. 新しいファイル `calc.py` に `area` 関数を書く。
2. `main.py` に `from calc import area` と書く。
3. `area(3, 4)` を出力する。

**答え**：

```python
# calc.py
def area(w, h):
    return w * h

# main.py
from calc import area
print(area(3, 4))     # 12
```
:::

:::example[📝 例題 2：パッケージを作る]
**問題**：`shapes/` パッケージを作り、その中に `circle.py`（`area(r)`）と `square.py`（`area(s)`）を置きましょう。`main.py` からインポートして、それぞれ 1 回ずつ呼び出します。

**手順**：

1. フォルダ `shapes/` を作り、空の `__init__.py` を置く。
2. `shapes/circle.py` と `shapes/square.py` を作る。
3. `main.py` で `from shapes.circle import area as circle_area` などと書く。

**答え**：

```python
# shapes/circle.py
def area(r):
    return 3.14159 * r ** 2

# shapes/square.py
def area(s):
    return s * s

# main.py
from shapes.circle import area as circle_area
from shapes.square import area as square_area
print(circle_area(2), square_area(3))
```
:::

:::try[🧪 やってみよう]
プロジェクトフォルダに `greet.py` を作り、`def hello(name): return f"こんにちは、{name}"` と書いて、別のファイルからインポートして呼び出してみましょう。
:::

:::quiz[🧠 小テスト 8-2]
**1. フォルダをパッケージにするために、ふつう置くファイルは？**
- [x] `__init__.py`
- [ ] `index.py`
- [ ] `package.json`

**2. ファイル `tools/text.py` の中の `shout` 関数を正しくインポートする書き方は？**
- [x] `from tools.text import shout`
- [ ] `from tools/text import shout`
- [ ] `import shout`

**3. 自分のファイルを `random.py` と名付けてはいけないのはなぜ？**
- [x] Python があなたのファイルを先にインポートし、標準ライブラリの `random` を上書きしてしまうから
- [ ] ファイル名に数字は使えないから
- [ ] そのほうが遅くなるから
:::

## 8-3 pip と仮想環境 venv

:::tip[💡 ヒント：端末を使わなくても大丈夫]
以下のコマンドは必要なときの参考用です。Thonny では「ツール → パッケージを管理」からグラフィカルにパッケージをインストールできます。初級段階でコマンドを暗記する必要はありません。
:::

標準ライブラリのほかにも、何千もの**サードパーティパッケージ**が使えます。[PyPI](https://pypi.org/) はそれらのパッケージの倉庫で、`pip` はインストールツールです。

### パッケージをインストールする

```text
python -m pip install requests
```

- `python -m pip` は直接 `pip` と打つのとほぼ同じですが、同じ Python を使っていることを確実にできます。
- インストールすると、プログラムの中で `import requests` できます。

```text
python -m pip list            # インストール済みのパッケージを一覧表示する
python -m pip show requests   # あるパッケージの情報を見る
python -m pip uninstall requests
```

### 仮想環境はなぜ必要なの？

A プロジェクトに `requests 2.0` を入れ、B プロジェクトで `requests 3.0` が必要だとすると、コンピューターの同じ場所に全部入れるとお互いにぶつかってしまいます。**仮想環境（virtual environment）** は、プロジェクトごとに 1 つずつ用意する小さな引き出しです：

```text
python -m venv .venv
```

これで現在のフォルダに `.venv/` フォルダが作られます。続けて**有効化**します：

- **Windows**：`.venv\Scripts\activate`
- **macOS／Linux**：`source .venv/bin/activate`

有効化すると、ターミナルのプロンプトの前に `(.venv)` が表示され、今この環境を使っていることが分かります。抜けるときは `deactivate` と打ちます。

### このプロジェクトが何を使ったか記録する

```text
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
```

- `requirements.txt` にはすべてのパッケージとバージョンが記録されます。
- 他の人があなたのプロジェクトを受け取ったら、`pip install -r requirements.txt` だけでまったく同じ環境を作れます。
- `.venv/` フォルダは GitHub に**アップロードしないでください**（`.gitignore` に追加します）。各自のコンピューターにあるものだからです。

:::tip[💡 小ワザ]
新しいプロジェクトで最初にやること：`python -m venv .venv` → 有効化 → `pip install`。これを習慣にすれば、バージョンの衝突に悩まされることはもうありません。
:::

:::warning[⚠️ よくある間違い]
パッケージをインストールしたのに `import` できないときは、たいてい「インストールした Python」と「実行している Python」が別物です（たとえば片方がシステムの Python で、もう片方が仮想環境の Python）。ターミナルのプロンプトの前に `(.venv)` があるか確認しましょう。
:::

:::example[📝 例題 1：環境を記録する]
**問題**：プロジェクトで `pip install requests` を使って requests をインストール済みです。今のパッケージ一覧を `requirements.txt` に保存するにはどうすればよいでしょう？

**手順**：

1. 仮想環境が有効になっていることを確認する。
2. `pip freeze` がすべてのパッケージとバージョンを出力する。
3. `>` で出力をファイルに保存する。

**答え**：

```text
python -m pip freeze > requirements.txt
```
:::

:::example[📝 例題 2：新しいコンピューターで環境を再構築する]
**問題**：同僚からフォルダをもらいました。中には `requirements.txt` があります。環境をどう作ればよいでしょう？

**手順**：

1. 仮想環境を作って有効化する。
2. `pip install -r` で一覧にあるパッケージをインストールする。

**答え**：

```text
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

上の有効化コマンドは Windows 用です。macOS／Linux では 2 行目を `source .venv/bin/activate` に置き換えてください。
:::

:::try[🧪 やってみよう]
フォルダを作り、`python -m venv .venv` を実行して有効化し、続けて `python -m pip install requests`、それから `python -m pip freeze > requirements.txt` を実行し、`requirements.txt` を開いて中身を見てみましょう。
:::

:::quiz[🧠 小テスト 8-3]
**1. 仮想環境の用途は？**
- [x] プロジェクトごとに独立したパッケージのバージョンを持たせるため
- [ ] プログラムを速く動かすため
- [ ] ネット上で Python を実行するため

**2. macOS／Linux で `.venv` を有効化するコマンドは？**
- [x] `source .venv/bin/activate`
- [ ] `.venv\Scripts\activate`
- [ ] `python -m activate`

**3. `pip freeze > requirements.txt` の役割は？**
- [x] 今インストールされているパッケージとバージョンをファイルに保存する
- [ ] パッケージをダウンロードする
- [ ] すべてのパッケージを削除する

**4. `.venv` フォルダは GitHub にアップロードすべき？**
- [x] いいえ、それぞれのコンピューターで作り直せばよい
- [ ] はい、そうすれば他の人が使える
- [ ] はい、そうしないとプログラムが動かない
:::

## 8-4 標準ライブラリの地図と `__main__`

### `if __name__ == "__main__":` とは？

どのモジュールにも組み込み変数 `__name__` があります：

- ファイルが**直接実行**されたとき（`python hello.py`）、`__name__` は `"__main__"` です。
- ファイルが**インポート**されたとき（`import hello`）、`__name__` はモジュール名の `"hello"` です。

だからこのよく見る書き方は「このファイルを直接実行したときだけ、これをやる」という意味になります：

```python
def main():
    print("プログラム開始")

if __name__ == "__main__":
    main()
```

なぜこう書くのでしょう？ この判定がないと、他の人があなたのモジュールを `import` したときに、「プログラムを起動する」部分まで一緒に実行されてしまうからです。

### 標準ライブラリの地図

| やりたいこと | モジュール |
| --- | --- |
| 数学の計算 | `math`、`statistics` |
| 乱数 | `random` |
| 日付・時刻 | `datetime`、`time` |
| ファイルとパス | `pathlib`、`os` |
| JSON／CSV | `json`、`csv` |
| テキスト処理 | `re`（正規表現）、`string` |
| データ構造のツール | `collections`、`itertools`、`functools` |
| テスト | `unittest` |
| ログ | `logging` |
| コマンドライン引数 | `argparse`、`sys` |

これらのモジュールは、このあとの章でも順番に使っていきます。完全な一覧は [Python 公式ドキュメント：The Python Standard Library](https://docs.python.org/3/library/) を見てください。

### インポート時に実行されるコード

```python
# hello_lib.py
print("読み込まれました！")      # import されると実行される

def greet():
    return "こんにちは"
```

```python
import hello_lib        # 「読み込まれました！」と出力される
print(hello_lib.greet())
```

というわけで、モジュールには「定義」（関数、クラス、定数）だけを置き、「直接出力したり実行したりする」コードは置かないようにしましょう——`if __name__ == "__main__":` の中に包む場合を除きます。

:::tip[💡 小ワザ]
少し大きめのプログラムを書くときは、いつも `def main(): ...` ＋ `if __name__ == "__main__": main()` から始めましょう。これがいちばんよくある、いちばんすっきりしたエントリーポイントの書き方です。
:::

:::warning[⚠️ よくある間違い]
テストやデモ用のコードをモジュールの一番上に直接書くと、誰かが `import` しただけで実行されてしまいます。`if __name__ == "__main__":` の中に入れるのを忘れないでください。
:::

:::example[📝 例題 1：直接実行かインポートかを見分ける]
**問題**：`check.py` を書き、直接実行したときは `"direct"` と出力し、インポートされたときは何もしないようにしましょう。

**手順**：

1. `if __name__ == "__main__":` と書く。
2. その中で `print("direct")` する。

**答え**：

```python
# check.py
if __name__ == "__main__":
    print("direct")
```
:::

:::example[📝 例題 2：標準ライブラリで統計を計算する]
**問題**：`scores = [80, 95, 70, 88]` が与えられたとき、`statistics` モジュールで平均と中央値を出力しましょう。

**手順**：

1. `from statistics import mean, median` する。
2. `mean(scores)` と `median(scores)` を呼び出す。
3. 結果を出力する。

**答え**：

```python
from statistics import mean, median

scores = [80, 95, 70, 88]
print(mean(scores))     # 83.25
print(median(scores))   # 84.0
```
:::

:::try[🧪 やってみよう]
フォルダの中で `python -m http.server 8000` を実行し（任意、ターミナルが必要、Ctrl+C で終了）、ブラウザで `http://localhost:8000` を開いてみましょう。何が起きるでしょう（現在のフォルダが小さなウェブサイトになります）。
:::

:::challenge[🔥 チャレンジ]
小さなパッケージ `greetings/`（`__init__.py`、`formal.py`、`casual.py` を含む）を書き、それぞれにあいさつの関数を 1 つずつ用意しましょう。さらに `main.py` を書き、`if __name__ == "__main__":` でそれらを呼び出します。
:::

:::key[🔑 用語カード]
**モジュール**：`.py` ファイル。**パッケージ**：`__init__.py` を含むフォルダ。**`import`**：モジュールを読み込む。**`pip`**：サードパーティパッケージをインストールするツール。**PyPI**：パッケージのオンライン倉庫。**`venv`**：仮想環境。**`requirements.txt`**：パッケージ一覧。**`__name__`**：モジュール名。直接実行時は `"__main__"`。
:::

:::quiz[🧠 小テスト 8-4]
**1. ファイルが直接実行されたとき、`__name__` の値は？**
- [x] `"__main__"`
- [ ] `"__init__"`
- [ ] ファイル名

**2. `if __name__ == "__main__":` の用途は？**
- [x] このファイルを直接実行したときだけプログラムを実行する
- [ ] メイン関数を定義する
- [ ] プログラムを強制終了する

**3. ファイルパスを扱いたいとき、標準ライブラリのどのモジュールを使う？**
- [x] `pathlib`
- [ ] `random`
- [ ] `re`
:::

:::tip[💡 ヒント]
インポート時に別名を付けられます：`import math as m` と書けば、後で `m.sqrt(9)` と書けます。必要な関数だけを取り出す `from math import sqrt` という書き方もあります。
:::

:::exam[🏆 章末テスト：第 8 章]
**1. 「モジュール」とは？**
- [x] `.py` ファイル 1 つ
- [ ] フォルダ 1 つ
- [ ] Excel ファイル 1 つ

**2. `import math as m` のあと、`sqrt` を呼ぶにはどう書く？**
- [x] `m.sqrt(16)`
- [ ] `math.sqrt(16)`
- [ ] `sqrt(16)`

**3. パッケージのフォルダにふつう必要なファイルは？**
- [x] `__init__.py`
- [ ] `__main__.txt`
- [ ] `setup.py`

**4. pip でパッケージをインストールするコマンドは？**
- [x] `python -m pip install パッケージ名`
- [ ] `python get パッケージ名`
- [ ] `pip create パッケージ名`

**5. 仮想環境を作るコマンドは？**
- [x] `python -m venv .venv`
- [ ] `python venv new .venv`
- [ ] `venv create`

**6. プロジェクトに必要なパッケージを記録するファイルは？**
- [x] `requirements.txt`
- [ ] `index.html`
- [ ] `__init__.py`

**7. `__name__` はインポートされたときの値は？**
- [x] モジュールの名前
- [ ] いつも `"__main__"`
- [ ] `None`

**8. 自分のファイルを `json.py` と名付けてはいけないのはなぜ？**
- [x] 標準ライブラリの `json` モジュールを上書きしてしまうから
- [ ] ファイル名に数字は使えないから
- [ ] コンピューターが遅くなるから

**9. 日付を扱うのに適したモジュールは？**
- [x] `datetime`
- [ ] `math`
- [ ] `csv`

**10. 仮想環境から抜けるには、どのコマンドを打つ？**
- [x] `deactivate`
- [ ] `exit venv`
- [ ] `stop`

**11. `pip freeze` の出力は？**
- [x] 現在インストールされているパッケージとバージョンの一覧
- [ ] 今日の天気
- [ ] プロジェクトのコード

**12. どの文を書くと、`import` されたときにプログラムが実行されてしまう？**
- [x] モジュールの一番上に直接書いた `print("hi")`
- [ ] `def main()` の中に書いた `print("hi")`
- [ ] `if __name__ == "__main__":` の中に書いた `print("hi")`
:::
