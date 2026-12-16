---
title: 性能エンジニアリング：計測、キャッシュ、最適化
order: 8
level: 4
minutes: 22
summary: 勘ではなく最適化する：timeit と cProfile でホットスポットを見つけ、正しいデータ構造、キャッシュ、遅延評価でプログラムを本当に速くし、いつ「最適化しない」べきかも学びます。
---

:::note[📌 この節のポイント]
「このプログラムはちょっと遅い」は証拠になりません。この章では、エンジニアのように性能に向き合う方法を学びます：① `timeit` と `cProfile` で**計測**する ② 正しいデータ構造と書き方を使う ③ **キャッシュ**と**遅延評価**で無駄な作業を省く ④ 各テクニックの**トレードオフ**を知る。
:::

## 8-1 まず計測してから直す：timeit と cProfile

性能エンジニアリングの第一条のルールは、**まず計測してから最適化する**ことです。計測せずに最適化すると、多くの場合「遅くない場所」をいじることになります。

### timeit：小さなコード片を測る

```python
import timeit

print(timeit.timeit("sum(range(100))", number=10_000))
# 10000 回実行した合計の秒数
```

関数全体を測ることもできます：

```python
import timeit

def f():
    return [x * x for x in range(1000)]

print(timeit.timeit(f, number=1000))
```

### cProfile：プログラムのホットスポットを見つける

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

または、ターミナルでプログラム全体を実行します：

```text
python -m cProfile -s cumtime app.py
```

出力例：

```text
   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.000    0.000    0.052    0.052 <string>:1(<module>)
        1    0.052    0.052    0.052    0.052 app.py:3(slow)
```

重要なフィールド：

| フィールド | 意味 |
| --- | --- |
| `ncalls` | 呼び出された回数 |
| `tottime` | 関数が「自分で」費やした時間（ほかの関数の呼び出しは含まない） |
| `cumtime` | 合計時間（ほかの関数の呼び出しを含む） |

### 80/20 の法則

実行時間の大部分は、ごく少数のコードに費やされています。profiler でその部分（**ホットスポット**）を見つけ、そこだけを最適化します。

:::tip[💡 小ワザ]
2 つの書き方の速さを比べるときは、`timeit` で何度も実行して平均を取ります。計測中はコンピューターにほかのことをさせないようにして、ノイズに邪魔されないようにしましょう。
:::

:::warning[⚠️ よくある間違い]
ごく短いプログラム（ミリ秒未満）を `time.time()` で測らないでください。誤差が大きすぎます。`time.perf_counter()` か `timeit` を使ってください。
:::

:::example[📝 例題 1：timeit で 2 つの書き方を比べる]
**問題**：`timeit` を使って「`for` ループで 0 から 999 までを合計する」のと「直接 `sum(range(1000))` する」のどちらが速いか比べましょう。

**手順**：

1. `timeit.timeit("total = 0\nfor i in range(1000): total += i", number=10000)` を書く。
2. `timeit.timeit("sum(range(1000))", number=10000)` を書く。
3. 2 つの数字を比べる。

**答え**：

```python
import timeit

loop_code = "total = 0\nfor i in range(1000): total += i"
print(timeit.timeit(loop_code, number=10000))     # 遅い
print(timeit.timeit("sum(range(1000))", number=10000))  # ずっと速い
```
:::

:::example[📝 例題 2：いちばん遅い関数を見つける]
**問題**：`cProfile` で次の 2 つの関数を分析し、どちらがより時間がかかるか見てみましょう：

```python
def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000
```

**手順**：

1. `cProfile.run("a()")` と `cProfile.run("b()")`。
2. `cumtime` を見る。
3. 2 つの呼び出し元の結果を比べる。

**答え**：

```python
import cProfile

def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000

cProfile.run("a()")
cProfile.run("b()")
```
:::

:::try[🧪 やってみよう]
同じ計算を何度も繰り返す小さなプログラムを書き、`cProfile` でいちばん時間がかかっている行を見つけましょう。
:::

:::quiz[🧠 小テスト 8-1]
**1. 性能エンジニアリングの第一条のルールは？**
- [x] まず計測してから最適化する
- [ ] まず C で書き直す
- [ ] スレッドをさらに増やす

**2. cProfile の `cumtime` は何を表す？**
- [x] ほかの関数の呼び出しを含む合計時間
- [ ] 関数自身が費やした時間
- [ ] 呼び出し回数

**3. 小さなコード片の速度を測るのに最も適しているのは？**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**4. 「ホットスポット（hot spot）」とは？**
- [x] 実行時間の大部分を費やしているコード
- [ ] 熱いサーバー
- [ ] プログラムで最も長い行
:::

## 8-2 データ構造と書き方：よくある高速化のテクニック

### 正しいデータ構造を使う

`list` の中で値を探すには 1 つずつ確認する必要があります（O(n)）。`set` や `dict` での探索は O(1) です：

```python
data = list(range(100_000))
s = set(data)

# 100000 in data  → list 全体を走査する必要がある
# 100000 in s     → ほぼ一瞬
```

「出てきたことがあるか」を大量にチェックする場面では、`set` を使いましょう。

### 文字列は join でつなぐ。ループの中で `+=` しない

```python
# ❌ 遅い：文字列をくり返しコピーするので、全体のコストは O(n²)
result = ""
for s in words:
    result += s

# ✅ 速い：1 回でつなげる
result = "".join(words)
```

### リスト内包表記はふつう for ループの append より速い

```python
# ✅ 速くて簡潔
squares = [x * x for x in range(1000)]

# やや遅い
squares = []
for x in range(1000):
    squares.append(x * x)
```

### 組み込み関数を使う（C で実装されている）

```python
# ✅ 速い
total = sum(numbers)

# ❌ 遅い
total = 0
for n in numbers:
    total += n
```

### 変数をローカルに置く

ローカル変数の参照はグローバル変数より速いです。よく回るループでは、定数を先にローカル変数へ入れておけます：

```python
def work(data):
    result_list = []                   # ローカル変数
    append = result_list.append        # メソッドを先に取り出しておく
    for x in data:
        append(x * 2)
    return result_list
```

### インデックスによるアクセスの代わりに enumerate／zip を使う

```python
# ❌ インデックス参照が余分に必要
for i in range(len(names)):
    print(i, names[i])

# ✅ 速くて読みやすい
for i, name in enumerate(names):
    print(i, name)
```

:::tip[💡 小ワザ]
自分で `if x in some_list:` と書いていて、`some_list` が大きいと気づいたら、最初に思うべきことは「これを `set` に置き換えられないか？」です。
:::

:::warning[⚠️ よくある間違い]
実行時間の 1% しか占めていないコードのマイクロ最適化に時間を費やさないでください。まず profiler でホットスポットがどこにあるか確認しましょう。
:::

:::example[📝 例題 1：list と set の探索]
**問題**：`timeit` で、10 万個の要素を持つ list と set の中で `99999` を探すとき、どちらが速いか比べましょう。

**手順**：

1. `data = list(range(100_000))`；`s = set(data)`。
2. それぞれ `timeit.timeit("99999 in data", globals=globals(), number=1000)`。
3. `s` についても同じことをする。

**答え**：

```python
import timeit

data = list(range(100_000))
s = set(data)

print(timeit.timeit("99999 in data", globals=globals(), number=1000))
print(timeit.timeit("99999 in s", globals=globals(), number=1000))
```
:::

:::example[📝 例題 2：join と += の違い]
**問題**：5000 個の文字列をつなげるとき、`+=` と `"".join()` をそれぞれ 1 回ずつ行って時間を比べましょう。

**手順**：

1. `words = ["a"] * 5000` を用意する。
2. `timeit` で `+=` のループを測る。
3. `timeit` で `"".join(words)` を測る。

**答え**：

```python
import timeit

words = ["a"] * 5000

print(timeit.timeit("r = ''\nfor w in words: r += w", globals=globals(), number=100))
print(timeit.timeit("''.join(words)", globals=globals(), number=100))
```
:::

:::try[🧪 やってみよう]
「重複する要素を探す」プログラムを list を使う形から set を使う形に変えて、`timeit` で本当に速くなったか確かめましょう。
:::

:::quiz[🧠 小テスト 8-2]
**1. O(1) の「この値は存在するか」というクエリを使いたいとき、何を使う？**
- [x] `set` か `dict`
- [ ] `list`
- [ ] `str`

**2. たくさんの文字列をつなげるとき、どの書き方が速い？**
- [x] `"".join(words)`
- [ ] ループの中で `result += word`
- [ ] `print` でつなぐ

**3. `sum(numbers)` が Python のループで合計するより速いのは？**
- [x] `sum` は C で実装された組み込み関数だから
- [ ] `sum` は一部の数字をスキップするから
- [ ] ループは電気を多く使うから

**4. `enumerate(names)` のメリットは？**
- [x] インデックスと要素を同時に受け取れ、`names[i]` を何度も書かなくてよい
- [ ] 並べ替えてくれる
- [ ] 重複を除いてくれる
:::

## 8-3 キャッシュと遅延評価

### lru_cache：計算済みの結果を覚えておく

同じ引数で何度も呼ばれる関数があります（たとえば再帰的なフィボナッチ数列）。`@lru_cache` で結果を覚えておきます：

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))    # ほぼ一瞬
```

キャッシュがなければ、`fib(50)` は約 407 億回の再帰呼び出しを行います（2 × F(51) − 1 ≈ 4.07 × 10¹⁰）。キャッシュがあれば各 n は 1 回だけ計算され、異なる入力は全部で 51 個（0–50）です。

Python 3.9 以降には `@functools.cache` があります（`lru_cache(maxsize=None)` と同じです）。

### 自分でキャッシュを書く

```python
cache = {}

def square(n):
    if n not in cache:
        cache[n] = n * n
    return cache[n]

print(square(12))    # 144
print(square(12))    # cache からそのまま取り、再計算しない
```

### 遅延評価：必要になったときに計算する

ジェネレータはデータを一度に全部計算しません（第 2 章）：

```python
# 巨大な list を一度に作る
big_list = [x * x for x in range(10_000_000)]

# 必要なときだけ計算し、メモリを使わない
squares = (x * x for x in range(10_000_000))
print(sum(squares))
```

### `__slots__` でメモリを節約する

```python
class Point:
    __slots__ = ("x", "y")      # オブジェクトに他の属性を持たせない
    def __init__(self, x, y):
        self.x = x
        self.y = y
```

`__slots__` のないオブジェクトは属性を保存する `__dict__` を持ち、メモリを多く使います。`__slots__` は、小さなオブジェクトを大量に作るときにメモリをかなり節約できます。

:::tip[💡 小ワザ]
キャッシュの前提は「関数が同じ入力に対して常に同じ結果を返す」（純粋関数）ことです。関数がファイルや時刻、乱数を読む場合は、キャッシュが古い結果を返すことがあります。
:::

:::warning[⚠️ よくある間違い]
`@lru_cache` の引数は**ハッシュ可能**でなければなりません（数値、文字列、tuple）。list や dict を渡すと `TypeError: unhashable type` が発生します。
:::

:::example[📝 例題 1：キャッシュで再帰を速くする]
**問題**：`@lru_cache` で装飾した `fib(n)` を書き、`fib(50)` を計算して、キャッシュなしの版との違いを感じてみましょう。

**手順**：

1. `from functools import lru_cache`。
2. `fib` の上に `@lru_cache(maxsize=None)` を付ける。
3. `fib(50)` を出力する（結果は 12586269025）。

**答え**：

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))     # 12586269025
```
:::

:::example[📝 例題 2：手動キャッシュ]
**問題**：辞書をキャッシュとして使い、`def slow_square(n): return n * n` を書き換えて、同じ数で 2 回目に呼ばれたときはもう計算しないようにしましょう。

**手順**：

1. `cache = {}`。
2. 先に `if n in cache: return cache[n]` で確認する。
3. なければ計算し、`cache` に保存してから返す。

**答え**：

```python
cache = {}

def slow_square(n):
    if n in cache:
        return cache[n]
    result = n * n
    cache[n] = result
    return result

print(slow_square(12))    # 144
print(slow_square(12))    # cache から取る
```
:::

:::try[🧪 やってみよう]
`tracemalloc` で「100 万個の `Point`（`__slots__` あり）を作る」のと「`__slots__` のない `Point`」のメモリ使用量を比べましょう。
:::

:::quiz[🧠 小テスト 8-3]
**1. `@lru_cache` の機能は？**
- [x] 同じ入力に対する関数の結果を覚え、重複した計算を防ぐ
- [ ] ネットワークを速くする
- [ ] メモリを掃除する

**2. ジェネレータ（遅延評価）のメリットは？**
- [x] 必要なときだけ計算し、メモリを節約できる
- [ ] 必ず速い
- [ ] 内容を変更できる

**3. キャッシュを付けるのに向かない関数は？**
- [x] 呼ぶたびに違う乱数を返す関数
- [ ] 純粋な数学の計算
- [ ] フィボナッチ数列

**4. `__slots__` の主な用途は？**
- [x] オブジェクトが使うメモリを減らす
- [ ] 属性を変更できるようにする
- [ ] 継承を増やす
:::

## 8-4 発展テクニックとトレードオフ

### array モジュールで大量の数値を保存する

```python
import array

nums = array.array("d", [0.0]) * 1_000_000    # 100 万個の double
print(len(nums))     # 1000000
```

`list` の各要素は Python オブジェクト（ポインタ + オブジェクト本体）です。`array` はコンパクトで連続したメモリを使うので、大量の数値データに向いています。より発展的な数値計算には **NumPy** を検討するとよいでしょう。

### 適切なツールを使う：Cython、Numba、C 拡張

純粋な Python で本当に遅すぎるときは、次のことができます：

- **NumPy** でループを C と SIMD に任せる。
- **Numba** の `@jit` でホットな関数を機械語にコンパイルする。
- **Cython** で C 拡張として書く。
- または **PyPy**（JIT を持つ別の Python 実装）でプログラムをそのまま実行する。

ふつうは、`cProfile` がホットスポットをはっきり示してから初めて行うことです。

### いつ「最適化しない」べき？

- プログラムがすでに十分速い（ユーザーが違いを感じない）。
- コードがとても読みにくく、変更しにくくなる。
- まだ計測していない。
- 正しさがまだ確認できていない——まずプログラムを正しくしてから、速くしましょう。

> 「早すぎる最適化は諸悪の根源である。」—— Donald Knuth

:::tip[💡 小ワザ]
最適化したあとは必ず**もう一度計測**しましょう。変更後に `timeit` や `cProfile` で、本当に速くなったのかを確認します。「速くなった気がする」ではいけません。
:::

:::warning[⚠️ よくある間違い]
わずかな速度向上のためにプログラムを読みにくくしても、たいていは割に合いません。読みやすさも性能の一部です——3 か月後にも変更できることが、本当の速さなのです。
:::

:::example[📝 例題 1：`__slots__` でどれだけメモリを節約できる？]
**問題**：`sys.getsizeof` で、`__slots__` があるものとないものの Point オブジェクトのサイズを比べましょう（ヒント：`__dict__` の有無を見る）。

**手順**：

1. `class A`（通常のクラス）と `class B`（`__slots__ = ("x",)`）を書き、どちらも `__init__` で `self.x = x` を設定する。
2. インスタンス `a = A(1)`、`b = B(1)` を作る。
3. `hasattr(a, "__dict__")`、`hasattr(b, "__dict__")` を出力し、さらに `sys.getsizeof` で `a`、`b`、`a.__dict__` の大きさを比べる。

**答え**：

```python
import sys

class A:
    def __init__(self, x):
        self.x = x

class B:
    __slots__ = ("x",)
    def __init__(self, x):
        self.x = x

a, b = A(1), B(1)
print(hasattr(a, "__dict__"))              # True
print(hasattr(b, "__dict__"))              # False
print(sys.getsizeof(a), sys.getsizeof(b))  # 3.12：48、40
print(sys.getsizeof(a.__dict__))           # 296（a には別に辞書もある）
```

`__slots__` のないインスタンスは、オブジェクト本体に加えて `__dict__` という辞書を別に持ちます（上の例では約 296 バイト）。`__slots__` は属性をオブジェクトの中に直接格納し、辞書を必要としないので、小さなオブジェクトを大量に作るときにかなりのメモリを節約できます。
:::

:::example[📝 例題 2：ボトルネックを見つけてから直す]
**問題**：次のプログラムは `data` の中に重複した値があるかを調べるものですが、とても遅いです。`set` を使って書き換え、`timeit` で確認しましょう。

```python
def has_duplicates(data):
    for i in range(len(data)):
        for j in range(i + 1, len(data)):
            if data[i] == data[j]:
                return True
    return False
```

**手順**：

1. 古い版は O(n²)。
2. 新しい版は set を使う：各値をたどり、`if x in seen: return True`、そうでなければ `seen.add(x)`。

**答え**：

```python
def has_duplicates(data):
    seen = set()
    for x in data:
        if x in seen:
            return True
        seen.add(x)
    return False
```
:::

:::try[🧪 やってみよう]
以前書いた小さなプログラムを `cProfile` で分析してホットスポットを見つけ、改善してみて、さらに `timeit` で速くなったか確かめましょう。
:::

:::challenge[🔥 チャレンジ]
「複数の関数 + キャッシュ」の小さなプロジェクトを作りましょう：`count_primes(n)` はブール配列（エラトステネスの篩）で n 未満の素数の個数を数えます。`@lru_cache` を付け、キャッシュがある場合とない場合で同じ呼び出しを繰り返したときの速度差を比べましょう。
:::

:::key[🔑 用語カード]
**ホットスポット**：いちばん時間がかかっているコード。**`timeit`**：小さなコード片を正確に測る。**`cProfile`**：各関数がどれだけ時間を使ったか分析する。**`@lru_cache`**：関数の結果をキャッシュする。**遅延評価**：必要になったときに計算する。**`__slots__`**：オブジェクトのメモリを減らす。**`array`**：コンパクトな数値配列。**早すぎる最適化**：計測もせずにコードをむやみに変えること。
:::

:::quiz[🧠 小テスト 8-4]
**1. `array` モジュールが向いているのは？**
- [x] 大量の数値データを保存でき、メモリを節約できる
- [ ] 画像を作る
- [ ] スレッドを管理する

**2. `__slots__` はどんなメリットをもたらす？**
- [x] オブジェクトごとのメモリを減らす
- [ ] メソッドが 10 倍速くなる
- [ ] 継承できる

**3. 次のうち「最適化すべきでない」場合は？**
- [x] まだ計測しておらず、どこが遅いかもわからない
- [ ] profiler がここに 80% の時間がかかっていると指摘した
- [ ] ユーザーが遅いと不満を言っている

**4. プログラムを最適化したあと、何をすべき？**
- [x] もう一度計測し、本当に速くなったか確認する
- [ ] すぐに本番に公開する
- [ ] テストを削除する
:::

:::tip[💡 ヒント]
シーケンスの先頭に挿入したり削除したりすることが多いなら、`collections.deque` を使いましょう：`appendleft()`／`popleft()` は O(1) ですが、list の `insert(0, x)` は O(n) です。
:::

:::exam[🏆 章末テスト：第 8 章]
**1. 性能最適化の最初のステップは？**
- [x] 計測（timeit／cProfile）
- [ ] Python 以外の言語で書き直す
- [ ] スレッドをさらに増やす

**2. `cProfile` の `tottime` は？**
- [x] 関数そのものが費やした時間
- [ ] ほかの関数の呼び出しを含む時間
- [ ] 呼び出された回数

**3. 大きなデータの中から O(1) で探したいとき、何を使う？**
- [x] `set`
- [ ] `list`
- [ ] `tuple`

**4. 文字列をつなぐのに最も速い書き方は？**
- [x] `"".join(parts)`
- [ ] `result += part`
- [ ] `result = result + part + " "`

**5. `@lru_cache` が使えない引数はどれ？**
- [x] `list`
- [ ] `int`
- [ ] `str`

**6. ジェネレータ式 `(x for x in ...)` のメリットは？**
- [x] 遅延評価でメモリを節約できる
- [ ] 2 回実行される
- [ ] 並べ替えができる

**7. `__slots__` の働きは？**
- [x] メモリを節約する
- [ ] 属性を暗号化する
- [ ] スレッドを作る

**8. `sum(range(1000))` が手動のループより速い理由は？**
- [x] 組み込み関数が C で実装されているから
- [ ] range が小さいから
- [ ] 一部の数字をスキップしているから

**9. 「早すぎる最適化」とは？**
- [x] 計測もせずにどこが遅いか推測し、コードをむやみに変えること
- [ ] profiler でホットスポットを探すこと
- [ ] 正しいデータ構造に変えること

**10. NumPy で速くなる理由は？**
- [x] 内部が C／SIMD のベクトル化演算だから
- [ ] Python の内蔵モジュールだから
- [ ] データをスキップするから

**11. `array.array("d", ...)` が保存するのは？**
- [x] コンパクトに並んだ double の数値
- [ ] 辞書
- [ ] 文字列

**12. 最適化するとき、犠牲に「すべきでない」ものは？**
- [x] 可読性と正しさ
- [ ] 速度
- [ ] メモリ
:::
