---
title: イテレータ、ジェネレータ、デコレータ
order: 2
level: 3
minutes: 26
summary: for ループの秘密を解き明かす：イテレータプロトコル、yield ジェネレータ、クロージャとデコレータ、さらに itertools や functools などの便利なツール。
---

:::note[📌 この節のポイント]
この章では、Python の最もエレガントな 3 つのしくみを分解して見ていきます：① イテレータプロトコル——`for` ループの裏側はどう動いているのか ② ジェネレータ——`yield` で少しずつデータを生み出す ③ デコレータ——ソースコードを変えずに関数を強化する。
:::

## 2-1 イテレータプロトコル：for ループは何をしているのか

`for x in [1, 2, 3]:` が要素を順番に取り出すことは知っていますね。でも、Python はどうやってそれをしているのでしょうか？

答えは**イテレータプロトコル（iterator protocol）**です。実はメソッドは 2 つしかありません：

- `__iter__()`：**イテレータ（iterator）**を返す。
- `__next__()`：次の要素を返す。もう無いときは**手を挙げて止める**——`StopIteration` を送出する。

### 実際に動かして見てみましょう

```python
nums = [1, 2, 3]
it = iter(nums)        # nums.__iter__() を呼び、イテレータを取得

print(next(it))        # 1
print(next(it))        # 2
print(next(it))        # 3
print(next(it))        # StopIteration を送出（この行は何も出力しない）
```

`for` ループは実はこのように書けます：

```python
it = iter(nums)
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
```

つまり `for` が必要とするのは、オブジェクトに `__iter__` があること（イテレータを返す）だけです。イテレータ自体は `__next__` と `__iter__`（自分自身を返す）を持ちます。たとえば list には `__next__` はありませんが `__iter__` があるので、`for` で走査できます。

### 自分でイテレータを書いてみる

```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self          # イテレータは自分自身

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for n in Countdown(3):
    print(n)                 # 3 2 1
```

:::tip[💡 小ワザ]
**反復可能オブジェクト（iterable）** は `__iter__` がイテレータを返せばよく、`__next__` は必ずしも必要ありません（list など）。**イテレータ（iterator）** は `__iter__`（自分自身を返す）と `__next__` の両方を持ちます。イテレータは一度走らせると「使い切って」しまいます。
:::

:::warning[⚠️ よくある間違い]
イテレータは「使い捨て」です：一度走査すると空になります。使い切ったイテレータにもう一度 `iter(it)` しても同じイテレータが返るだけで、復活はしません。もう一度走査したいなら、元の反復可能オブジェクトに対して `iter()` を呼び直す（たとえば `iter(nums)`）か、新しいイテレータを作ります。
:::

:::example[📝 例題 1：while で for を模倣する]
**問題**：`for` を使わず、`while` と `iter()`／`next()` で `["a", "b", "c"]` を走査し、各要素を出力しましょう。

**手順**：

1. `it = iter(["a", "b", "c"])`。
2. `while True` と `next(it)` を組み合わせる。
3. `StopIteration` を捕まえたら止める。

**答え**：

```python
it = iter(["a", "b", "c"])
while True:
    try:
        print(next(it))
    except StopIteration:
        break
```
:::

:::example[📝 例題 2：偶数のイテレータ]
**問題**：`limit` 未満の偶数を 0 から生成するイテレータクラス `Evens` を書きましょう。

**手順**：

1. `__init__` で `current = 0` と `limit` を保存する。
2. `__next__` で `current >= limit` なら `raise StopIteration`。
3. `current` を返してから `current += 2`。

**答え**：

```python
class Evens:
    def __init__(self, limit):
        self.current = 0
        self.limit = limit

    def __iter__(self):
        return self

    def __next__(self):
        if self.current >= self.limit:
            raise StopIteration
        value = self.current
        self.current += 2
        return value

print(list(Evens(10)))    # [0, 2, 4, 6, 8]
```
:::

:::try[🧪 やってみよう]
`iter()` と `next()` で文字列 `"abc"` を走査し、各文字を出力してみましょう。
さらに `next(it)` を回数以上に呼び出して、`StopIteration` がいつ現れるか見てみましょう。
:::

:::quiz[🧠 小テスト 2-1]
**1. イテレータが実装しなければならない 2 つのメソッドは？**
- [x] `__iter__` と `__next__`
- [ ] `__init__` と `__str__`
- [ ] `__len__` と `__getitem__`

**2. イテレータに次の要素がないとき、何が送出される？**
- [x] `StopIteration`
- [ ] `IndexError`
- [ ] `ValueError`

**3. `it = iter([1, 2])`；`next(it)` を 1 回した後、もう一度 `next(it)` すると得られるのは？**
- [x] 2
- [ ] 1
- [ ] `StopIteration`
:::

## 2-2 ジェネレータ：yield で必要な分だけデータを生み出す

関数の中で `return` を **`yield`** に置き換えると、その関数は**ジェネレータ関数（generator function）**になります。

```python
def count_up(n):
    i = 0
    while i < n:
        yield i          # ここで一時停止し、i を渡す
        i += 1

for x in count_up(3):
    print(x)             # 0 1 2
```

`return` との最大の違い：

- `return` は値を渡すと関数が終わる。
- `yield` は値を渡した後、**関数は一時停止し、すべての変数の状態を覚える**。次に `next()` されたら、その場所から続きを実行する。

```python
g = count_up(3)
print(next(g))    # 0
print(next(g))    # 1
print(next(g))    # 2
print(next(g))    # StopIteration を送出（この行は何も出力しない）
```

### ジェネレータの利点：メモリを節約、無限も可能

```python
# list：100 万個の数字を一度に全部メモリに載せる
squares_list = [x * x for x in range(1_000_000)]

# ジェネレータ：1 つずつ計算する
squares_gen = (x * x for x in range(1_000_000))
print(sum(squares_gen))       # 同じ答え、でもほとんどメモリを使わない
```

`(x * x for x in ...)` は**ジェネレータ式**といい、文法はリスト内包表記とよく似ていますが、角かっこを丸かっこに変えただけです。

無限シーケンスも問題ありません——そもそも全部を生成しないからです：

```python
def naturals():
    n = 0
    while True:
        yield n
        n += 1

g = naturals()
print(next(g), next(g), next(g))   # 0 1 2
```

### ジェネレータで大きなファイルを読む

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()
```

ファイルの各行は「使われるときになって初めて読まれる」ので、一度にメモリをいっぱいにしません。

:::tip[💡 小ワザ]
`next(gen, デフォルト値)` を使うと、使い切ったときに例外を出さずデフォルト値を返せます：`next(g, None)`。
:::

:::warning[⚠️ よくある間違い]
ジェネレータもイテレータと同じく「使い捨て」です。一度走らせると空になるので、もう一度使うならジェネレータ関数を呼び直してください。
:::

:::example[📝 例題 1：フィボナッチ数ジェネレータ]
**問題**：フィボナッチ数 0、1、1、2、3、5、…… を無限に生成するジェネレータ `fib()` を書きましょう。

**手順**：

1. `a, b = 0, 1` とおく。
2. `while True` の中で `yield a`。
3. `a, b = b, a + b` と更新する。

**答え**：

```python
def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

g = fib()
print([next(g) for _ in range(8)])   # [0, 1, 1, 2, 3, 5, 8, 13]
```
:::

:::example[📝 例題 2：データを分割して生成する]
**問題**：リストを `size` 個ずつに分けて生成するジェネレータ `chunks(data, size)` を書きましょう。

**手順**：

1. `for i in range(0, len(data), size)` を使う。
2. 毎回 `yield data[i:i + size]` する。

**答え**：

```python
def chunks(data, size):
    for i in range(0, len(data), size):
        yield data[i:i + size]

print(list(chunks([1, 2, 3, 4, 5], 2)))
# [[1, 2], [3, 4], [5]]
```
:::

:::try[🧪 やってみよう]
0 から `limit` までの偶数を生成するジェネレータ `evens(limit)` を書き、`for` で出力してみましょう。
:::

:::quiz[🧠 小テスト 2-2]
**1. 関数の中で `yield` を使った後、その関数を呼ぶと何が得られる？**
- [x] ジェネレータオブジェクト
- [ ] 関数の戻り値
- [ ] リスト

**2. `yield` と `return` の最大の違いは？**
- [x] `yield` は一時停止して状態を覚え、次に続けられる
- [ ] `yield` のほうが速い
- [ ] `yield` はループの外でしか使えない

**3. 次のうちジェネレータ式はどれ？**
- [x] `(x * x for x in range(5))`
- [ ] `[x * x for x in range(5)]`
- [ ] `{x * x for x in range(5)}`

**4. ジェネレータの最大の利点は？**
- [x] 必要なときに計算するのでメモリを節約できる
- [ ] リストより 10 倍速い
- [ ] 中身を変更できる
:::

## 2-3 デコレータ：関数の外側にもう 1 枚かぶせる

デコレータを学ぶ前に知っておきましょう：**Python では、関数もオブジェクト**——変数に保存でき、引数として渡せ、戻り値として返すこともできます。

```python
def shout(text):
    return text.upper() + "!"

say = shout                # 関数を変数に保存
print(say("hello"))        # HELLO!

def apply(func, value):    # 関数を引数として渡す
    return func(value)

print(apply(shout, "hi"))  # HI!
```

### クロージャ：外側の変数を覚えている内側の関数

```python
def make_multiplier(n):
    def multiply(x):
        return x * n       # 外側の n を使う
    return multiply

double = make_multiplier(2)
print(double(5))           # 10
```

### 最初のデコレータ

**デコレータ（decorator）** は「関数を受け取り、強化版の関数を返す」関数で、`@` 構文を関数定義の上に置いて使います：

```python
import functools
import time

def timer(func):
    @functools.wraps(func)          # 元の関数の名前と説明を保つ
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} に {elapsed:.4f} 秒かかりました")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

slow_sum(1_000_000)
# slow_sum に 0.0123 秒かかりました（数字は環境によって異なります）
```

`@timer` の書き方は、実は次と等価です：

```python
slow_sum = timer(slow_sum)
```

### 引数付きのデコレータ

`@` の後ろに引数を渡したいときは、関数をもう 1 層包みます：

```python
def repeat(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(n):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def hello():
    print("Hello!")

hello()      # Hello! を 3 回出力
```

:::tip[💡 小ワザ]
デコレータを書くときは `@functools.wraps(func)` を付けるのを忘れずに。そうしないと、デコレートされた関数は `__name__` と docstring を失います。
:::

:::warning[⚠️ よくある間違い]
デコレータの中の `wrapper` は、元の関数の結果を必ず `return` しなければなりません。そうしないと、呼び出し側は `None` を受け取ってしまいます。
:::

:::example[📝 例題 1：呼び出しログのデコレータ]
**問題**：関数が呼ばれるたびに「呼び出し 関数名(引数)」と出力する `@log` デコレータを書きましょう。

**手順**：

1. `log(func)` を定義する。
2. `wrapper(*args, **kwargs)` の中で、まず情報を出力する。
3. `func(*args, **kwargs)` を呼び出して結果を返す。
4. `@functools.wraps(func)` で名前を保つ。

**答え**：

```python
import functools

def log(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"呼び出し {func.__name__}({args}, {kwargs})")
        return func(*args, **kwargs)
    return wrapper

@log
def add(a, b):
    return a + b

print(add(2, 3))
# 呼び出し add((2, 3), {})
# 5
```
:::

:::example[📝 例題 2：リトライのデコレータ]
**問題**：関数が失敗（例外を送出）したとき、最大であと `n` 回リトライする `@retry(n)` を書きましょう（つまり最大 `n + 1` 回の試行：最初の 1 回 + 最大 `n` 回のリトライ）。

**手順**：

1. `retry(n)` が `decorator` を返す。
2. `wrapper` の中で `for` ループを使って最大 `n + 1` 回試みる。失敗したときは、まだリトライの余地があればメッセージを出力して続ける。
3. 成功したら返す。リトライ回数を使い切ったら、最後の例外を送出する。

**答え**：

```python
import functools

def retry(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(n + 1):          # 最初の 1 回 + 最大 n 回のリトライ
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    print(f"{attempt + 1} 回目に失敗：{e}")
                    if attempt == n:              # リトライ回数を使い切った
                        raise
        return wrapper
    return decorator

@retry(3)
def unstable():
    return "成功"
```
:::

:::try[🧪 やってみよう]
`@hello` デコレータを書きましょう：デコレートされた関数を呼ぶ前に `"開始"` を出力し、関数が終わったら `"終了"` を出力します。
:::

:::quiz[🧠 小テスト 2-3]
**1. 関数の上に `@decorator` を置くのは、次と同等？**
- [x] `func = decorator(func)`
- [ ] `decorator(func)`
- [ ] `func(decorator)`

**2. なぜ `functools.wraps` を使う？**
- [x] 元の関数の名前と docstring を保つため
- [ ] 関数を速くするため
- [ ] 結果を自動でキャッシュするため

**3. デコレータの中の `wrapper` で `return` を忘れるとどうなる？**
- [x] 呼び出し側が `None` を受け取る
- [ ] プログラムがエラーになる
- [ ] 影響なし

**4. 次のうち「引数付きのデコレータ」はどれ？**
- [x] `@repeat(3)`
- [ ] `@timer`
- [ ] `@staticmethod`
:::

## 2-4 便利なツール：itertools、functools、contextlib

### itertools：イテレータを扱う万能ナイフ

```python
import itertools

# chain：複数の列をつなげる
print(list(itertools.chain([1, 2], ["a", "b"])))     # [1, 2, 'a', 'b']

# product：直積（すべての組み合わせ）
print(list(itertools.product([1, 2], ["a", "b"])))
# [(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]

# combinations：シーケンスから k 個を選ぶ（重複なし、順序は区別しない）
print(list(itertools.combinations(["A", "B", "C"], 2)))
# [('A', 'B'), ('A', 'C'), ('B', 'C')]

# permutations：順列（順序が違えば別物）
print(list(itertools.permutations([1, 2], 2)))        # [(1, 2), (2, 1)]

# islice：イテレータにスライスを適用する
print(list(itertools.islice(itertools.count(1, 2), 5)))  # [1, 3, 5, 7, 9]
```

### functools：関数のためのツール

```python
from functools import lru_cache, partial, reduce

@lru_cache(maxsize=None)      # 計算済みの結果を覚える
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(50))                # あっという間に計算できる

# partial：一部の引数を先に固定する
def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(square(5))              # 25

# reduce：リストを 1 つの値に畳み込む
print(reduce(lambda a, b: a + b, [1, 2, 3, 4]))   # 10
```

### contextlib：自分で `with` を書く

`with open(...) as f:` がファイルを自動で閉じるのは、ファイルオブジェクトが**コンテキストマネージャ（context manager）**（`__enter__` と `__exit__` を持つ）だからです。`@contextmanager` を使えば、簡単に自分で書けます：

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield                      # with ブロックの中のコードを実行する
    print(f"{time.perf_counter() - start:.4f} 秒経過")

with timer():
    total = sum(range(1_000_000))
```

:::tip[💡 小ワザ]
`@lru_cache` は再帰を速くするいちばん簡単な方法です——関数の上に 1 行足すだけで、重複した計算が覚えられます。
:::

:::warning[⚠️ よくある間違い]
`lru_cache` の引数は**ハッシュ可能（hashable）**でなければなりません。数字、文字列、tuple などです。list を渡すと `TypeError: unhashable type: 'list'` が出ます。
:::

:::example[📝 例題 1：くじ引きの組み合わせ]
**問題**：5 人の生徒から 2 人を選ぶとき、すべての組み合わせと総数を出力しましょう。

**手順**：

1. `itertools.combinations(students, 2)` を使う。
2. list に変換して出力し、`len()` も出力する。

**答え**：

```python
import itertools

students = ["太郎", "花子", "次郎", "美咲", "健太"]
pairs = list(itertools.combinations(students, 2))
print(pairs)
print(len(pairs))              # 10
```
:::

:::example[📝 例題 2：@contextmanager で計測する]
**問題**：`with` ブロックが終わった後に経過秒数を出力するコンテキストマネージャ `timer()` を書きましょう。

**手順**：

1. `contextmanager` と `time` をインポートする。
2. 開始時刻を記録する。
3. `yield` で制御を手放す。
4. `yield` の後に経過時間を出力する。

**答え**：

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield
    print(f"{time.perf_counter() - start:.4f} 秒経過")

with timer():
    sum(range(1_000_000))
```
:::

:::try[🧪 やってみよう]
`itertools.product` でサイコロ 2 個の 36 通りの結果をすべて出力し、合計が 7 になるものが何通りあるか数えてみましょう。
:::

:::challenge[🔥 チャレンジ]
『Python 入門』第 6 章の `fib(n)` を `@lru_cache` で書き換え、`fib(30)` の実行時間をデコレータを付ける前と後で比べましょう。
:::

:::key[🔑 用語カード]
**イテレータプロトコル**：`__iter__` と `__next__`。**ジェネレータ**：`yield` を使う関数で、一時停止して状態を覚える。**ジェネレータ式**：`(式 for ...)`。**クロージャ**：外側の変数を覚えている内側の関数。**デコレータ**：`@decorator`、関数で関数を包む。**`lru_cache`**：関数の結果をキャッシュする。**コンテキストマネージャ**：`with` をサポートするオブジェクト。
:::

:::quiz[🧠 小テスト 2-4]
**1. `itertools.chain([1], [2, 3])` が生成するのは？**
- [x] 1, 2, 3
- [ ] [1], [2, 3]
- [ ] (1, 2, 3)

**2. `itertools.combinations("ABC", 2)` は何組ある？**
- [x] 3
- [ ] 6
- [ ] 2

**3. `@lru_cache` の主な役割は？**
- [x] 関数の結果をキャッシュし、重複した計算を避ける
- [ ] 自動リトライ
- [ ] 非同期に変える

**4. `@contextmanager` の関数の中で、制御を手放すキーワードは？**
- [x] `yield`
- [ ] `return`
- [ ] `await`
:::

:::tip[💡 ヒント]
ジェネレータを関数呼び出しの括弧の中に書くと、括弧を 1 つ省けます：`sum(x * x for x in numbers)`。これがジェネレータ式で、先にリストを作るよりメモリを節約できます。
:::

:::exam[🏆 章末テスト：第 2 章]
**1. イテレータプロトコルの 2 つのメソッドは？**
- [x] `__iter__`、`__next__`
- [ ] `__init__`、`__str__`
- [ ] `__getitem__`、`__len__`

**2. `next(iter([]))` で何が起こる？**
- [x] `StopIteration` が送出される
- [ ] `None` が返る
- [ ] `[]` が返る

**3. 関数の中に `yield` があるとき、呼び出すと何が返る？**
- [x] ジェネレータオブジェクト
- [ ] 最終的な結果
- [ ] tuple

**4. ジェネレータ式はどれ？**
- [x] `(x for x in range(3))`
- [ ] `[x for x in range(3)]`
- [ ] `{x: x for x in range(3)}`

**5. `sum(x for x in range(5))` の結果は？**
- [x] 10
- [ ] 15
- [ ] 5

**6. クロージャはどれ？**
- [x] 内側の関数が外側の関数の変数を使う
- [ ] 2 つの関数が互いに呼び合う
- [ ] 関数が自分自身を返す

**7. `@timer` を `def f(): ...` の上に置くのは、次と等しい？**
- [x] `f = timer(f)`
- [ ] `timer(f)`
- [ ] `f(timer)`

**8. デコレータの中で `return result` を忘れるとどうなる？**
- [x] 元の関数の結果が消え、None が返る
- [ ] 元の関数が 2 回実行される
- [ ] 構文エラーになる

**9. `list(itertools.permutations([1, 2], 2))` の長さは？**
- [x] 2
- [ ] 1
- [ ] 4

**10. `@lru_cache` が受け付けられない引数はどれ？**
- [x] list
- [ ] int
- [ ] str

**11. 自作のクラスを `with` に対応させるには、何を実装する？**
- [x] `__enter__` と `__exit__`
- [ ] `__iter__` と `__next__`
- [ ] `__init__` と `__del__`

**12. `functools.partial(power, exp=2)(5)`（power = base ** exp）の結果は？**
- [x] 25
- [ ] 10
- [ ] 7
:::
