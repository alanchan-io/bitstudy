---
title: 例外処理、デバッグ、ログ
order: 10
level: 2
minutes: 22
summary: try / except でエラーにスマートに対応し、raise で例外を送出して独自の例外を作り、トレースバックの読み方、breakpoint によるデバッグ、logging による本格的なログの書き方を学びます。
---

:::note[📌 この節のポイント]
プログラムはいつも間違えます。ファイルが見つからない、ユーザーの入力が間違っている、ネットワークが切れる。この章では 3 つのことを学びます：① `try / except` でエラーを**受け止める** ② `raise` でエラーを**自分から送出する** ③ デバッグツールと `logging` でエラーを**見つける**。
:::

## 10-1 例外とは？ try / except

Python がこれ以上処理を続けられない状況に遭遇すると（たとえば `int("abc")`）、**例外（exception）** を送出します。誰も受け止めなければ、プログラムは終了し、**トレースバック**を出力します。

```python
n = int("abc")
# ValueError: invalid literal for int() with base 10: 'abc'
```

`try / except` で例外を**受け止めて**、プログラムを続けさせることができます：

```python
try:
    n = int(input("数字を入力してください："))
    print(f"あなたが入力したのは {n}")
except ValueError:
    print("これは数字ではありません！")
```

- `try` ブロック：「エラーになるかもしれない」コードを置きます。
- `except ValueError:`：`ValueError` が起きたら、ここを実行します。

### 複数の except

```python
try:
    a = int(input("割られる数："))
    b = int(input("割る数："))
    print(a / b)
except ValueError:
    print("数字を入力してください")
except ZeroDivisionError:
    print("割る数は 0 にできません")
```

エラーオブジェクトを受け取ってメッセージを見ることもできます：

```python
try:
    int("abc")
except ValueError as e:
    print("エラーメッセージ：", e)       # invalid literal for int() ...
```

### else と finally

```python
try:
    n = int(input("数字："))
except ValueError:
    print("入力エラー")
else:
    print("変換成功：", n)      # エラーがなかったときだけ実行される
finally:
    print("この行は必ず実行される")    # エラーがあってもなくても実行される
```

`finally` はファイルを閉じたり、リソースを解放したりするのによく使われます。

### よくある例外の種類

| 例外 | よくある原因 |
| --- | --- |
| `ValueError` | 値が不正（`int("abc")`） |
| `TypeError` | 型のエラー（`"a" + 1`） |
| `ZeroDivisionError` | 0 で割る |
| `IndexError` | インデックスが範囲外 |
| `KeyError` | 辞書にそのキーがない |
| `FileNotFoundError` | ファイルが存在しない |
| `NameError` | 変数が未定義 |

:::tip[💡 小ワザ]
`except` はなるべく**具体的**にしましょう：`except:` ではなく `except ValueError:` と書きます。そうすれば本物のバグが飲み込まれずに済みます。
:::

:::warning[⚠️ よくある間違い]
裸の `except:` や `except BaseException:` は書かないでください——`KeyboardInterrupt`（Ctrl+C を押したとき）まで受け止めてしまい、プログラムが止まらなくなったり、本当のエラーが隠れたりします。
:::

:::example[📝 例題 1：安全な整数入力]
**問題**：正しい整数が入力されるまで、ユーザーに整数の入力を求め続けましょう。

**手順**：

1. `while True` で繰り返し尋ねる。
2. `try` の中で `int(input(...))` する。
3. 成功したら `break` する。`except ValueError` なら「もう一度入力してください」と出力する。

**答え**：

```python
while True:
    try:
        n = int(input("整数を入力してください："))
        break
    except ValueError:
        print("もう一度入力してください")
print("入力した数：", n)
```
:::

:::example[📝 例題 2：割り算のエラー処理]
**問題**：2 つの数字を読み込んで割り算をします。`ValueError` と `ZeroDivisionError` が起きたら、それぞれ別のメッセージを出力しましょう。

**手順**：

1. `try` の中で 2 つの数を読み込んで割り算する。
2. 順に 2 つの `except` を書く。
3. `finally` を足して「計算終了」と出力する。

**答え**：

```python
try:
    a = int(input("a: "))
    b = int(input("b: "))
    print(a / b)
except ValueError:
    print("整数を入力してください")
except ZeroDivisionError:
    print("割る数は 0 にできません")
finally:
    print("計算終了")
```
:::

:::try[🧪 やってみよう]
上のプログラムを実行してみましょう。`abc`、`3` と `0`、`6` と `2` をそれぞれ入力して、3 つの結果を観察します。
:::

:::quiz[🧠 小テスト 10-1]
**1. `try / except` の用途は？**
- [x] 起こりうる例外を受け止めて、プログラムを続けさせる
- [ ] プログラムを速くする
- [ ] 新しい関数を定義する

**2. `int("abc")` はどの例外を送出する？**
- [x] `ValueError`
- [ ] `TypeError`
- [ ] `KeyError`

**3. `finally` ブロックはいつ実行される？**
- [x] 例外が起きても起きなくても実行される
- [ ] エラーがあったときだけ
- [ ] エラーがなかったときだけ

**4. `except:`（種類を指定しない）を書かないほうがよいのはなぜ？**
- [x] 本当のエラーまで一緒に飲み込んでしまうから
- [ ] 文法エラーになるから
- [ ] 遅すぎるから
:::

## 10-2 raise と独自の例外

### 自分から例外を送出する：raise

データがおかしいと分かったら、**自分から**例外を送出して、エラーメッセージをより分かりやすくできます：

```python
def set_age(age):
    if age < 0:
        raise ValueError("年齢は負の数にできません")
    return age

set_age(-5)     # ValueError: 年齢は負の数にできません
```

### 独自の例外クラス

もっと見分けやすいエラーが欲しいときは、独自の例外クラスを定義できます（`Exception` を継承します）：

```python
class BalanceError(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise BalanceError(f"残高不足：{balance} < {amount}")
    return balance - amount

try:
    withdraw(100, 150)
except BalanceError as e:
    print("エラー：", e)       # エラー： 残高不足：100 < 150
```

独自の例外は大きなプロジェクトで便利です：呼び出す側はあなたの例外だけを受け止めればよく、ほかのエラーと混ざりません。

### 再送出：raise

```python
try:
    do_something()
except ValueError:
    print("まず記録しておく")
    raise            # 元の例外をもう一度送出する
```

### 例外チェーン：raise ... from ...

```python
try:
    with open("config.json", encoding="utf-8") as f:
        data = f.read()
except FileNotFoundError as e:
    raise RuntimeError("設定の読み込みに失敗しました") from e
```

`from e` は元のエラーをトレースバックに残してくれるので、デバッグのときに「本当の原因」を見ることができます。

### raise を使う主な場面

- 引数が不正なとき（`ValueError`）。
- 型が違うとき（`TypeError`）。
- 何かが見つからないとき（`KeyError`、`LookupError`）。
- 状態が正しくないとき（独自の例外）。

:::tip[💡 小ワザ]
エラーメッセージには「何が起きたか ＋ どう直すか」を書きましょう：`"年齢は負の数にできません。0 以上の整数を入力してください"` は `"エラー"` より 100 倍役に立ちます。
:::

:::warning[⚠️ よくある間違い]
`raise ValueError` と `raise ValueError("メッセージ")` はどちらも書けますが、メッセージを付けないとトレースバックが読みにくくなります。なるべく説明を添えましょう。
:::

:::example[📝 例題 1：点数をチェックする]
**問題**：`check_score(score)` を書きましょう。点数が 0〜100 の範囲にないときは `ValueError` を送出します。

**手順**：

1. `if` で `score < 0 or score > 100` をチェックする。
2. 当てはまったら `raise ValueError(...)` する。
3. 正しければ `score` を返す。

**答え**：

```python
def check_score(score):
    if score < 0 or score > 100:
        raise ValueError(f"点数は 0 から 100 の間でなければなりません。受け取った値：{score}")
    return score

try:
    check_score(120)
except ValueError as e:
    print(e)     # 点数は 0 から 100 の間でなければなりません。受け取った値：120
```
:::

:::example[📝 例題 2：独自の例外]
**問題**：`EmptyCartError` を定義し、`checkout(cart)` を書きましょう。カートが空ならこの例外を送出します。

**手順**：

1. `class EmptyCartError(Exception): pass`。
2. `if not cart: raise EmptyCartError("カートは空です")`。
3. `try / except EmptyCartError` で受け止めてメッセージを出力する。

**答え**：

```python
class EmptyCartError(Exception):
    pass

def checkout(cart):
    if not cart:
        raise EmptyCartError("カートは空です")
    return f"{len(cart)} 点の商品を会計します"

try:
    checkout([])
except EmptyCartError as e:
    print("エラー：", e)     # エラー： カートは空です
```
:::

:::try[🧪 やってみよう]
`sqrt_safe(x)` を書きましょう：`x < 0` のときは `raise ValueError("負の数の平方根は取れません")`、そうでなければ `x ** 0.5` を返します。
:::

:::quiz[🧠 小テスト 10-2]
**1. 自分から例外を送出するにはどのキーワードを使う？**
- [x] `raise`
- [ ] `throw`
- [ ] `except`

**2. 独自の例外クラスはふつう何を継承する？**
- [x] `Exception`
- [ ] `object`
- [ ] `Error`

**3. `raise RuntimeError("...") from e` の用途は？**
- [x] 元の例外をエラーチェーンに残す
- [ ] 例外を無視する
- [ ] `try` ブロックを再実行する
:::

## 10-3 デバッグ：トレースバック、assert、breakpoint

### トレースバックを読む

```text
Traceback (most recent call last):
  File "app.py", line 12, in <module>
    main()
  File "app.py", line 8, in main
    print(1 / 0)
ZeroDivisionError: division by zero
```

- **下から上へ見る**：最後の行がエラーの種類とメッセージです。
- その 1 行上が、エラーになったコードの行です（たとえば `print(1 / 0)`）。
- さらにその上の `File ...` の行（いちばん下にある `File` の行、たとえば `File "app.py", line 8, in main`）が、あなたのコードで実際にエラーが起きた場所です。
- さらに上の `File` の行はコールスタック（誰が誰を呼んだか）です。

### print デバッグと f-string の `=`

```python
x = 42
print(f"{x=}")      # x=42
print(f"{x * 2=}")  # x * 2=84
```

`=` を付けると「式」と「結果」を同時に出力してくれるので、`print("x:", x)` よりずっと速く済みます。

### assert：アサーション

```python
def average(scores):
    assert len(scores) > 0, "scores は空にできません"
    return sum(scores) / len(scores)
```

- `assert 条件, "メッセージ"`：条件が成り立たなければ `AssertionError` を送出します。
- 注意：`python -O` で実行すると assert は**スキップ**されるので、ユーザー入力のチェックには使わないでください。

### breakpoint()：対話型デバッガーに入る

プログラムの中で止めたい場所に 1 行 `breakpoint()` と書くと、実行すると **pdb** で止まります：

```python
def buggy(x):
    breakpoint()       # プログラムはここで止まる
    return x + 1

buggy(41)
```

よく使うコマンド：

| コマンド | 動作 |
| --- | --- |
| `n` | 次の行へ（next） |
| `s` | 関数の中へ（step） |
| `c` | 実行を続ける（continue） |
| `p 変数` | 変数の値を出力する |
| `l` | 現在のコードを表示する |
| `q` | デバッガーを終了する |

Thonny ではグラフィカルなデバッグボタンを使ってください。上のテキストコマンドはコマンドラインの pdb の対照です。

### デバッグの心構え

1. **問題を再現する**：必ずエラーになる入力を 1 つ見つける。
2. **範囲を狭める**：二分法で——100 行のプログラムなら、まず 50 行目あたりの値が正しいかを見る。
3. **アヒルに話して聞かせる**（ラバーダック・デバッグ）：プログラムを 1 行ずつ他の人（または自分）に読み上げる。読み上げている途中で問題に気づくことがよくあります。
4. **一度に 1 か所だけ直す**。直したらすぐに再実行する。

:::tip[💡 小ワザ]
`print(f"{変数=}")` と `breakpoint()` は 2 つの超便利なデバッグ兵器です。まずは前者から、複雑なものは後者を使いましょう。
:::

:::warning[⚠️ よくある間違い]
`assert` はユーザー入力の検証には向きません——`python -O` は assert をすべて最適化で取り除いてしまいます。データをチェックするには `if ...: raise ValueError(...)` を使ってください。
:::

:::example[📝 例題 1：バグを見つける]
**問題**：次の関数は平均を計算しようとしていますが、空のリストを渡すとエラーになります。assert で説明を加えましょう。

```python
def average(scores):
    return sum(scores) / len(scores)
```

**手順**：

1. `scores` が空かどうか判定する。
2. `assert len(scores) > 0, "scores は空にできません"` を使う。
3. それから平均を返す。

**答え**：

```python
def average(scores):
    assert len(scores) > 0, "scores は空にできません"
    return sum(scores) / len(scores)

average([])      # AssertionError: scores は空にできません
```
:::

:::example[📝 例題 2：print でループを追跡する]
**問題**：次のループは 1 から 5 までを合計するつもりですが、少しおかしいようです。`f"{total=}"` で毎回の値を出力して、問題を見つけましょう。

```python
total = 0
for i in range(1, 5):
    total += i
print(total)
```

**手順**：

1. ループの中で `i` と `total` を出力する。
2. 4 までしか足されていないことに気づく（`range(1, 5)` は 5 を含まない）。
3. `range(1, 6)` に直す。

**答え**：

```python
total = 0
for i in range(1, 6):
    total += i
    print(f"{i=}, {total=}")
print(total)     # 15
```
:::

:::try[🧪 やってみよう]
関数を 1 つ書き、その中に `breakpoint()` を置きます。実行したら pdb で `n`、`p`、`c`、`q` と打って、対話デバッグを体験してみましょう。
:::

:::quiz[🧠 小テスト 10-3]
**1. トレースバックを読むとき、まずどこを見る？**
- [x] 最後の行（エラーの種類とメッセージ）
- [ ] 最初の行
- [ ] 途中のファイルパス

**2. `breakpoint()` を実行すると何が起きる？**
- [x] プログラムがその行で止まり、pdb デバッガーに入る
- [ ] プログラムが終了する
- [ ] すべての変数が出力される

**3. assert をユーザー入力のチェックに使わないのはなぜ？**
- [x] `python -O` で実行すると assert がスキップされるから
- [ ] assert は文字列にしか使えないから
- [ ] assert は遅すぎるから

**4. pdb の中で「次のブレークポイントまたは終了まで続けて実行する」には？**
- [x] `c`
- [ ] `n`
- [ ] `q`
:::

## 10-4 logging：本格的なログ

`print` は学習や小さなプログラムに向いています。本格的なプロジェクトではたいてい **`logging`** モジュールを使います：表示レベルを制御でき、時刻を付けられ、ファイルに出力できます。

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

logging.debug("デバッグの詳細")
logging.info("プログラム開始")
logging.warning("ディスクの空き容量が不足")
logging.error("エラーが発生")
```

出力（debug は表示されません。レベルが INFO に設定されているため）：

```text
2026-12-15 10:00:00,123 [INFO] プログラム開始
2026-12-15 10:00:00,124 [WARNING] ディスクの空き容量が不足
2026-12-15 10:00:00,124 [ERROR] エラーが発生
```

### 5 つのレベル

| レベル | 用途 |
| --- | --- |
| `DEBUG` | 開発時の詳細 |
| `INFO` | 一般的な情報（開始、完了） |
| `WARNING` | 少しおかしいが、まだ動く |
| `ERROR` | 機能が失敗した |
| `CRITICAL` | システム全体が落ちそう |

レベルが高いほど重大です。`level=logging.WARNING` に設定すると、`DEBUG` と `INFO` は表示されません。

### ファイルに出力する

```python
logging.basicConfig(
    filename="app.log",
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)
```

（`encoding` 引数には Python 3.9 以上が必要です。）

### root logger ではなく logger を使う

大きなプロジェクトでは、モジュールごとにそれぞれ logger を取得します：

```python
import logging

logger = logging.getLogger(__name__)

logger.info("モジュールの読み込みを開始")
```

利点は、ログを見ればどのモジュールが書いたかが分かり、レベルも個別に設定できることです。

:::tip[💡 小ワザ]
開発中は `logging.debug()` で詳細を残しておき、公開時はレベルを `INFO` か `WARNING` に上げれば、コードを消さずにノイズを止められます。
:::

:::warning[⚠️ よくある間違い]
ループの中で `logging.info` を何度も呼んで同じメッセージを大量に出力すると、プログラムが遅くなり、ログファイルがいっぱいになることもあります。意味のある場所でだけ記録しましょう。
:::

:::example[📝 例題 1：logging で割り算を記録する]
**問題**：`a = 10`、`b = 0` として `a / b` を計算し、`try / except` で 0 による割り算を処理するコードを書きましょう。成功したら `logging.info` で結果を記録し、0 で割ったときは `logging.error` でエラーを記録します。

**手順**：

1. `logging.basicConfig(level=logging.INFO)`。
2. `try`: 割り算に成功 → `logging.info("結果は %s", a / b)`。
3. `except ZeroDivisionError`: `logging.error` で記録する。

**答え**：

```python
import logging

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")

try:
    a, b = 10, 0
    logging.info("結果は %s", a / b)
except ZeroDivisionError:
    logging.error("割る数は 0 にできません")
```
:::

:::example[📝 例題 2：ログをファイルに書く]
**問題**：logging を設定してメッセージを `app.log`（UTF-8）に書き込み、3 つの異なるレベルのメッセージを出力しましょう。

**手順**：

1. `basicConfig(filename="app.log", level=logging.DEBUG, ...)`。
2. それぞれ `logging.info`、`logging.warning`、`logging.error` を呼ぶ。
3. `app.log` を開いて中身を確認する。

**答え**：

```python
import logging

logging.basicConfig(
    filename="app.log",
    level=logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)

logging.info("プログラム起動")
logging.warning("これは警告です")
logging.error("エラーが発生")
```
:::

:::try[🧪 やってみよう]
例の `level` を `logging.WARNING` に変えて、もう一度実行してみましょう。どのメッセージが消えるか見てみましょう。
:::

:::challenge[🔥 チャレンジ]
`safe_divide(a, b)` 関数を書きましょう：logging で毎回の呼び出しの引数と結果を記録し、0 で割ったときは `logging.exception(...)` で完全なトレースバックを出力して `None` を返します。
:::

:::key[🔑 用語カード]
**例外（exception）**：プログラム実行時のエラー。**`try / except / else / finally`**：例外を受け止める構造。**`raise`**：自分から例外を送出する。**独自の例外**：`Exception` を継承したクラス。**トレースバック**：エラーが起きたときのコールスタック。**`assert`**：アサーション。**`breakpoint()`**：pdb デバッガーに入る。**`logging`**：レベル・時刻・出力先を制御できるログツール。
:::

:::quiz[🧠 小テスト 10-4]
**1. logging のレベルを低い順に並べると？**
- [x] DEBUG < INFO < WARNING < ERROR < CRITICAL
- [ ] INFO < DEBUG < ERROR < WARNING
- [ ] ERROR < WARNING < INFO < DEBUG

**2. ログをファイルに書き込むには、どの引数を設定する？**
- [x] `filename=`
- [ ] `file=`
- [ ] `path=`

**3. `logger = logging.getLogger(__name__)` を使うのはなぜ？**
- [x] ログがどのモジュールから来たか分かるから
- [ ] 書くのが短くなるから
- [ ] 特に理由はない
:::

:::tip[💡 ヒント]
複数の例外を 1 つの `except` にまとめられます：`except (ValueError, TypeError) as e:`。処理の仕方が同じなら、2 つに分けて書く必要はありません。
:::

:::exam[🏆 章末テスト：第 10 章]
**1. どのキーワードで始めて「エラーになるかもしれない」コードを書く？**
- [x] `try`
- [ ] `except`
- [ ] `raise`

**2. `int("abc")` は何を送出する？**
- [x] `ValueError`
- [ ] `IndexError`
- [ ] `NameError`

**3. `10 / 0` は何を送出する？**
- [x] `ZeroDivisionError`
- [ ] `ValueError`
- [ ] `TypeError`

**4. `finally` ブロックは実行される？**
- [x] 例外があってもなくても
- [ ] 成功したときだけ
- [ ] 失敗したときだけ

**5. 自分から例外を送出する構文は？**
- [x] `raise ValueError("メッセージ")`
- [ ] `throw ValueError("メッセージ")`
- [ ] `raise(ValueError)`

**6. 独自の例外はどのクラスを継承する？**
- [x] `Exception`
- [ ] `Error`
- [ ] `BaseError`

**7. トレースバックの最後の行はふつう何を教えてくれる？**
- [x] エラーの種類とメッセージ
- [ ] プログラムの作者
- [ ] 実行時間

**8. `python -O` で実行すると、どれがスキップされる？**
- [x] `assert`
- [ ] `try`
- [ ] `logging`

**9. 対話型デバッガーに入る組み込み関数は？**
- [x] `breakpoint()`
- [ ] `debug()`
- [ ] `pdb()`

**10. どの logging レベルが最も重大？**
- [x] `CRITICAL`
- [ ] `DEBUG`
- [ ] `INFO`

**11. INFO メッセージを止めて警告以上だけ見たいとき、設定するのは？**
- [x] `level=logging.WARNING`
- [ ] `level=logging.DEBUG`
- [ ] `level=logging.INFO`

**12. どの書き方だと元の例外がエラーチェーンに残る？**
- [x] `raise RuntimeError("失敗") from e`
- [ ] `raise RuntimeError("失敗")`
- [ ] `print(e)`
:::
