---
title: テストと品質：unittest、pytest、mock
order: 4
level: 3
minutes: 22
summary: テストを書くのは無駄な仕事ではなく、安心してプログラムを変更するための安全網です。unittest、pytest、fixture、パラメータ化テスト、mock を学びます。
---

:::note[📌 この節のポイント]
「1 か所直すと 3 か所壊れる」——テストのないプロジェクトではよくある日常です。この章では、テストで振る舞いを固定する方法を学びます：① `unittest` の基本構造 ② `pytest` の簡潔な書き方、fixture とパラメータ化 ③ `mock` で外部サービスを隔離する ④ カバレッジとテストの習慣。
:::

## 4-1 なぜテストを書くのか？unittest 入門

**テスト（test）** は自動で実行されるコードで、「この関数にこの入力を与えたら、この出力になるはず」ということを確認します。

メリット：

- プログラムを変更したあと、一度実行すればほかのものを壊していないかわかります（**回帰テスト**）。
- テストは実行できるドキュメントです。テストを見ればプログラムの使い方がわかります。
- テストしやすい小さな関数にプログラムを分割するようになります。

### unittest：Python 内蔵のテストフレームワーク

```python
# test_calc.py
import unittest

def add(a, b):
    return a + b

class TestAdd(unittest.TestCase):
    def test_add_positive(self):
        self.assertEqual(add(2, 3), 5)

    def test_add_negative(self):
        self.assertEqual(add(-1, -1), -2)

if __name__ == "__main__":
    unittest.main()
```

実行：

```text
python -m unittest
python -m unittest test_calc.py -v
```

よく使うアサーションメソッド：

| メソッド | チェック内容 |
| --- | --- |
| `assertEqual(a, b)` | `a == b` |
| `assertNotEqual(a, b)` | `a != b` |
| `assertTrue(x)` / `assertFalse(x)` | 真偽 |
| `assertIn(a, b)` | `a in b` |
| `assertRaises(エラー)` | 指定した例外が送出される |

```python
class TestDivide(unittest.TestCase):
    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            1 / 0
```

:::tip[💡 小ワザ]
テストのファイル名は `test*.py`（慣例では `test_` で始まる）、テストメソッドは `test` で始めると、テストツールが自動で見つけてくれます。
:::

:::warning[⚠️ よくある間違い]
テストの中で `print` で正誤を判断しないでください——使うのは `assert*` です。テストは自分で「合格」か「失敗」かを示せるようにしましょう。
:::

:::example[📝 例題 1：関数のテストを 2 つ書く]
**問題**：`def square(n): return n * n` に対する `unittest` のテストクラスを書き、少なくとも 2 つの例をテストしましょう。

**手順**：

1. `class TestSquare(unittest.TestCase):`。
2. `test_positive` を書く：`self.assertEqual(square(3), 9)`。
3. `test_zero` を書く：`self.assertEqual(square(0), 0)`。

**答え**：

```python
import unittest

def square(n):
    return n * n

class TestSquare(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(square(3), 9)

    def test_zero(self):
        self.assertEqual(square(0), 0)

if __name__ == "__main__":
    unittest.main()
```
:::

:::example[📝 例題 2：例外をテストする]
**問題**：`def safe_div(a, b): ...` は `b == 0` のとき `ZeroDivisionError` を送出します。`assertRaises` を使ってテストを書きましょう。

**手順**：

1. `with self.assertRaises(ZeroDivisionError):` を使う。
2. ブロックの中でエラーになるコードを呼び出す。

**答え**：

```python
class TestSafeDiv(unittest.TestCase):
    def test_zero_raises(self):
        with self.assertRaises(ZeroDivisionError):
            safe_div(10, 0)
```
:::

:::try[🧪 やってみよう]
上のテストを `test_calc.py` として保存し、ターミナルで `python -m unittest test_calc.py -v` を実行して、出力がどんな見た目になるか見てみましょう。
:::

:::quiz[🧠 小テスト 4-1]
**1. `unittest.TestCase` の中で、2 つの値が等しいか確認するメソッドは？**
- [x] `assertEqual`
- [ ] `assertTrue`
- [ ] `checkEqual`

**2. テストファイルの名前はふつう何で始まりますか？**
- [x] `test_`
- [ ] `main_`
- [ ] `my_`

**3. `with self.assertRaises(ValueError):` の用途は？**
- [x] ブロック内のコードが ValueError を送出することを確認する
- [ ] エラーを受け取って無視する
- [ ] エラーメッセージを出力する

**4. なぜテストを書くのでしょうか？**
- [x] プログラムを変更したとき、壊した箇所がないかすぐわかる
- [ ] プログラムが速くなる
- [ ] プログラムのファイルサイズが小さくなる
:::

## 4-2 pytest：もっと簡潔なテスト

`pytest` はコミュニティで最もよく使われるサードパーティのテストフレームワークです。クラスを書かなくてもよく、`assertEqual` を覚えなくてもよく、Python の `assert` をそのまま使えます。

```text
python -m pip install pytest
pytest
```

```python
# test_calc.py
def add(a, b):
    return a + b

def test_add_positive():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-1, -1) == -2
```

pytest は `test_*.py` ファイルの中で `test_` で始まる関数を自動で見つけて実行します。失敗したときは実際の値と期待値も教えてくれます。

### fixture：テスト用のデータを用意する

```python
import pytest

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert sum(scores) / len(scores) == 90
```

fixture の関数名がそのまま引数名になります——pytest が自動でその戻り値を渡してくれます。リスト、データベース接続、一時ファイルが必要なときに便利です。

### parametrize：1 つのテストを複数のデータで実行する

```python
import pytest

@pytest.mark.parametrize("a, b, expected", [
    (2, 3, 5),
    (0, 0, 0),
    (-1, 1, 0),
    (10, -3, 7),
])
def test_add(a, b, expected):
    assert add(a, b) == expected
```

### pytest.raises と tmp_path

```python
import pytest

def test_raises():
    with pytest.raises(ValueError):
        int("abc")

def test_write_file(tmp_path):
    p = tmp_path / "hello.txt"
    p.write_text("hi", encoding="utf-8")
    assert p.read_text(encoding="utf-8") == "hi"
```

`tmp_path` は pytest 内蔵の fixture で、テストごとに独立した一時フォルダを用意してくれます。

:::tip[💡 小ワザ]
テストにはよい名前を付けましょう。たとえば `test_add_negative_numbers_returns_sum` です。失敗したときは、名前そのものがどこが壊れているかを教えてくれます。
:::

:::warning[⚠️ よくある間違い]
pytest のテストファイル名は `test_*.py` または `*_test.py` に一致させ、関数名は `test_` で始めないと実行されません。
:::

:::example[📝 例題 1：pytest で平均の関数をテストする]
**問題**：`def average(scores): return sum(scores) / len(scores)`。`[80, 90, 100]` を提供する fixture を書き、平均が 90 であることをテストしましょう。

**手順**：

1. `@pytest.fixture def scores()`。
2. `def test_average(scores): assert average(scores) == 90`。

**答え**：

```python
import pytest

def average(scores):
    return sum(scores) / len(scores)

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert average(scores) == 90
```
:::

:::example[📝 例題 2：パラメータ化テスト]
**問題**：`@pytest.mark.parametrize` を使って `is_even(n)` をテストしましょう：0、2、4 は True、1、3 は False になるはずです。

**手順**：

1. `n % 2 == 0` を返す `is_even(n)` を書く。
2. parametrize で `(n, expected)` を列挙する。

**答え**：

```python
import pytest

def is_even(n):
    return n % 2 == 0

@pytest.mark.parametrize("n, expected", [(0, True), (2, True), (4, True), (1, False), (3, False)])
def test_is_even(n, expected):
    assert is_even(n) == expected
```
:::

:::try[🧪 やってみよう]
pytest をインストールしたあと、例を `test_calc.py` として保存し、`pytest -v` を実行して、各テストの結果を見てみましょう。
:::

:::quiz[🧠 小テスト 4-2]
**1. pytest のテスト関数の名前は何で始めますか？**
- [x] `test_`
- [ ] `check_`
- [ ] `assert_`

**2. `@pytest.fixture` で装飾された関数はどうなりますか？**
- [x] 戻り値を同じ名前のテスト引数に渡す
- [ ] 自動で 2 回実行される
- [ ] 長さの単位になる

**3. `@pytest.mark.parametrize` の用途は？**
- [x] 同じテストを複数のパラメータの組で実行する
- [ ] テストを失敗としてマークする
- [ ] テストをスキップする

**4. `tmp_path` とは何ですか？**
- [x] pytest 内蔵の一時フォルダ fixture
- [ ] OS のルートディレクトリ
- [ ] 関数
:::

## 4-3 mock と monkeypatch

外部のもの——ネットワーク、時刻、乱数、データベース——を呼び出す関数があります。テストのときは本当にネット接続したくないし、3 秒も待ちたくありません——そんなときは **mock** でそれらの呼び出しを置き換えます。

### unittest.mock.patch

```python
# app.py
import random

def roll():
    return random.randint(1, 6)
```

```python
# test_app.py
from unittest.mock import patch
import app

def test_roll():
    with patch("app.random.randint", return_value=4):
        assert app.roll() == 4
```

`patch` は `with` ブロックの中で `app.random.randint` を「常に 4 を返す」偽の関数に置き換え、ブロックを抜けると自動で元に戻します。

デコレータとしても使えます：

```python
@patch("app.random.randint", return_value=4)
def test_roll(mock_randint):
    assert app.roll() == 4
    mock_randint.assert_called_once_with(1, 6)
```

### MagicMock

戻り値を指定しないとき、`patch` は `MagicMock` を使います。どんな呼び出しも受け付け、別の Mock を返します。あとから、どう呼ばれたかを確認できます：

```python
from unittest.mock import MagicMock

m = MagicMock(return_value=10)
print(m(2, 3))          # 10
m.assert_called_once_with(2, 3)
```

### monkeypatch：pytest 版の置き換え

```python
def test_roll(monkeypatch):
    monkeypatch.setattr("app.random.randint", lambda a, b: 4)
    assert app.roll() == 4
```

`monkeypatch` はテスト終了後に自動で元に戻すので、モジュール内の関数や環境変数の置き換えに向いています。

:::tip[💡 小ワザ]
mock の対象は「**それを使っている場所**」です。`app.py` に `import random` と書いてある場合、`app.random` と `random` は同じモジュールオブジェクトなので、`"app.random.randint"` と `"random.randint"` のどちらを patch しても有効です。ただし `from random import randint` と書いてある場合は、`randint` がすでに `app` の名前空間に束縛されているため、`"app.randint"` を patch する必要があります。`"random.randint"` を patch しても `app.roll()` には影響しません。
:::

:::warning[⚠️ よくある間違い]
テストの中で本物のネットワーク API を呼んだり、本当にメールを送ったり、本番のデータベースに書き込んだりしないでください。mock やテスト専用のダミーデータを使えば、テストは速くて安定します。
:::

:::example[📝 例題 1：時刻を mock する]
**問題**：`app.py` には `from datetime import date` と `def is_weekend(): return date.today().weekday() >= 5` があります。`today` を土曜日（weekday() == 5）になるように mock し、`True` が返ることを確認するテストを書きましょう。

**手順**：

1. `patch` で `app.date` を置き換える。
2. `today.return_value.weekday.return_value = 5` を設定する。
3. `assert is_weekend() is True`。

**答え**：

```python
from unittest.mock import patch
import app

def test_is_weekend():
    with patch("app.date") as mock_date:
        mock_date.today.return_value.weekday.return_value = 5
        assert app.is_weekend() is True
```
:::

:::example[📝 例題 2：monkeypatch で関数を置き換える]
**問題**：`greet_user()` は `get_name()` を呼び出します。`monkeypatch` で `get_name` を `"テスター"` を返す関数に置き換え、結果を確認しましょう。

**手順**：

1. `monkeypatch.setattr(app, "get_name", lambda: "テスター")`。
2. `assert app.greet_user() == "こんにちは、テスター！"`。

**答え**：

```python
import app

def test_greet_user(monkeypatch):
    monkeypatch.setattr(app, "get_name", lambda: "テスター")
    assert app.greet_user() == "こんにちは、テスター！"
```
:::

:::try[🧪 やってみよう]
`unittest.mock.patch` で `random.choice` を常に `"小明"` を返すように置き換え、「くじ引き」プログラムが必ず小明を引くことをテストしましょう。
:::

:::quiz[🧠 小テスト 4-3]
**1. mock の主な用途は？**
- [x] 外部依存を置き換え、テストを安定して速くする
- [ ] プログラムを速くする
- [ ] データを暗号化する

**2. `with patch("app.random.randint", return_value=4):` のブロックを抜けるとどうなる？**
- [x] 元の関数に自動で戻る
- [ ] 永久に 4 を返すようになる
- [ ] app モジュールが削除される

**3. `monkeypatch.setattr` の効果はテスト終了後にどうなる？**
- [x] 自動で元に戻る
- [ ] そのまま残る
- [ ] プログラムが遅くなる
:::

## 4-4 カバレッジとテストの習慣

### カバレッジ（coverage）

**カバレッジ**とは「テストを実行したとき、自分のプログラムのコードの何 % が実際に通過したか」を表します。

```text
python -m pip install coverage
coverage run -m pytest
coverage report
```

または `pytest-cov` をインストールします：

```text
pytest --cov=app
```

カバレッジは「テストし忘れがないか」の参考であり、目標ではありません——カバレッジ 100% でもバグがないとは限りません。

### 何をテストすべき？

| 種類 | 例 |
| --- | --- |
| 正常な場合 | `add(2, 3) == 5` |
| 境界の場合 | 空のリスト、0、負の数、最大値 |
| エラーの場合 | 0 で割る、ファイルが存在しない、型の誤った入力 |

### AAA パターン

よいテストにはふつう 3 つの段階があります：

```python
def test_discount():
    # Arrange：データを準備する
    price = 100
    # Act：テストする動作を実行する
    result = apply_discount(price, 20)
    # Assert：結果を確認する
    assert result == 80
```

### TDD：テストを先に書いてからプログラムを書く

**テスト駆動開発（Test-Driven Development）** のサイクル：

1. **Red**：まず失敗するテストを書く。
2. **Green**：テストが通る最小限のプログラムを書く。
3. **Refactor**：テストに守られながらコードを整理する。

### よくある誤解

- 「小さなプログラムならテストしなくていい」→ 小さな関数こそ最もテストしやすく、最も効果的です。
- 「テストを書く時間がない」→ テストのないプロジェクトは、変更するたびに遅くなっていきます。
- 「100% までテストするべき」→ カバレッジの数字を追いかけると、かえって役に立たないテストを大量に書いてしまいます。

:::tip[💡 小ワザ]
バグを直すたびに、まず「そのバグを再現するテスト」を書いてからプログラムを直しましょう。そうすれば、そのバグは二度と戻ってきません。
:::

:::warning[⚠️ よくある間違い]
テスト同士は**互いに独立**させましょう。前のテストが残したファイルやグローバル変数に依存すると、実行順序が変わるだけでまとめて壊れてしまいます。
:::

:::example[📝 例題 1：3 つの観点でテストを書く]
**問題**：`def discount(price): if price < 0: raise ValueError; return price * 0.9`。正常、境界、エラーのそれぞれについてテストを 1 つずつ書きましょう。

**手順**：

1. 正常：`discount(100) == 90.0`。
2. 境界：`discount(0) == 0`。
3. エラー：`discount(-5)` は `ValueError` を送出する。

**答え**：

```python
import pytest

def test_discount_normal():
    assert discount(100) == 90.0

def test_discount_zero():
    assert discount(0) == 0

def test_discount_negative():
    with pytest.raises(ValueError):
        discount(-5)
```
:::

:::example[📝 例題 2：バグを直す前にテストを書く]
**問題**：`is_palindrome(s)` は文字列が回文かどうかを判定します。ある人から「大文字と小文字が違うと判定を間違える」と報告がありました。まず失敗するテストを書いてから修正しましょう。

**手順**：

1. `assert is_palindrome("Abba") is True` を書く。
2. 元のバージョンは小文字に変換せずそのまま比較していたかもしれない → テストは失敗する。
3. `s = s.lower()` に書き換えてから比較する。

**答え**：

```python
def is_palindrome(s: str) -> bool:
    s = s.lower()
    return s == s[::-1]

def test_palindrome_mixed_case():
    assert is_palindrome("Abba") is True
```
:::

:::try[🧪 やってみよう]
自分で書いた小さな関数に、気軽にテストを 2〜3 個書いて、`pytest -v` で実行してみましょう。
:::

:::challenge[🔥 チャレンジ]
`WordCounter` クラスを書きましょう：`add(word)` で回数を加算し、`top(n)` で上位 n 件を返します。それに対して pytest のテストを 4 つ以上書きましょう（何も追加していない状態という境界も含めること）。
:::

:::key[🔑 用語カード]
**テスト**：プログラムの振る舞いを自動で確認するコード。**`unittest`**：内蔵のテストフレームワーク。**`pytest`**：サードパーティのテストフレームワーク。`assert` を使う。**fixture**：テスト用のデータ／環境。**`parametrize`**：パラメータ化テスト。**mock**：外部依存を置き換える。**`monkeypatch`**：pytest の置き換えツール。**カバレッジ**：テストがコードを通過した割合。**TDD**：テストを先に書いてからプログラムを書く。
:::

:::quiz[🧠 小テスト 4-4]
**1. coverage ツールは何を測定しますか？**
- [x] テスト実行時にコードを通過した割合
- [ ] プログラムの実行速度
- [ ] プログラムの行数

**2. 「境界の場合」の例は？**
- [x] 空のリスト、0、負の数
- [ ] 最もよくある入力
- [ ] プログラムのコメント

**3. AAA パターンの 3 つの言葉は？**
- [x] Arrange、Act、Assert
- [ ] Add、Apply、Answer
- [ ] Ask、Answer、Agree

**4. TDD の最初のステップは？**
- [x] まず失敗するテストを書く
- [ ] 先に完全なプログラムを書く
- [ ] 先にドキュメントを書く
:::

:::tip[💡 ヒント]
浮動小数点数の比較に `==` を直接使うのは避け、`pytest.approx` を使いましょう：`assert result == pytest.approx(0.3)` とすれば、わずかな浮動小数点誤差を許容できます。
:::

:::exam[🏆 章末テスト：第 4 章]
**1. unittest で 2 つの値が等しいか確認するメソッドは？**
- [x] `assertEqual`
- [ ] `assertIs`
- [ ] `same`

**2. テストファイル名はふつう何で始まりますか？**
- [x] `test_`
- [ ] `demo_`
- [ ] `unit_`

**3. pytest のテストでは、どのキーワードで直接チェックしますか？**
- [x] `assert`
- [ ] `check`
- [ ] `expect`

**4. `@pytest.fixture` の関数はどうやって使いますか？**
- [x] fixture の名前をテスト関数の引数にする
- [ ] 手動で 2 回呼び出す
- [ ] `__init__` に置く

**5. `@pytest.mark.parametrize` は何をするもの？**
- [x] 1 組の引数ごとに 1 つのテストケースを作る
- [ ] テストをスキップする
- [ ] テストを失敗としてマークする

**6. `pytest.raises(ValueError)` の用途は？**
- [x] プログラムが ValueError を送出することを確認する
- [ ] エラーを受け取って処理しない
- [ ] エラーの型を変える

**7. mock が主に解決する問題は？**
- [x] 外部依存（ネットワーク、時刻、乱数）を隔離する
- [ ] プログラムを速くする
- [ ] ドキュメントを生成する

**8. pytest で、テスト後に置き換えを自動で元に戻す fixture は？**
- [x] `monkeypatch`
- [ ] `tmp_path`
- [ ] `capsys`

**9. よいテストが備えるべき性質ではないものはどれ？**
- [x] 前のテストの結果に依存する
- [ ] 独立している
- [ ] 何度でも実行できる

**10. AAA パターンの中で、`Act` とは？**
- [x] テストする動作を実行する
- [ ] データを準備する
- [ ] 結果を確認する

**11. TDD のサイクルは？**
- [x] Red → Green → Refactor
- [ ] Write → Run → Done
- [ ] Plan → Do → Check

**12. なぜ「カバレッジ 100% でもバグがないとは限らない」と言えるのでしょうか？**
- [x] コードが実行されたことがあっても、出力がすべて正しいとは限らない
- [ ] カバレッジは嘘だから
- [ ] テストが遅すぎるから
:::
