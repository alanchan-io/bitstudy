---
title: CPython の内部：バイトコード、GIL、メモリ
order: 5
level: 4
minutes: 34
summary: Python のボンネットを開ける：ソースから AST、バイトコード、参照カウント、メモリプール、GIL、そして性能観察ツールまで。
---

:::note[📌 この節のポイント]
「Python は遅い」という印象を持つ人は多いものです。この章では CPython（もっとも広く使われている Python 実装）のボンネットを開け、プログラムが実際にどう実行されるのかを見ていきます：コンパイル、バイトコード、メモリ管理、GIL、そして最後にツールで性能を観察する方法を学びます。
:::

## 5-1 ソースから実行まで：コンパイルとバイトコード

Python は「1 行ずつそのまま解釈される」と思っている人が多いですが、実は CPython はまずソースコードを**バイトコード（bytecode）**に**コンパイル**し、それを仮想マシン（実行ループ）が実行します。

流れ：

```text
hello.py ──解析──▶ AST ──コンパイル──▶ code object（バイトコード）──▶ CPython 仮想マシンが実行
```

組み込みの `dis` モジュールでバイトコードを見られます：

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

出力（Python 3.12+。左端の `2` はソースコードの行番号）：

```text
  2           0 RESUME                   0
              2 LOAD_FAST                0 (a)
              4 LOAD_FAST                1 (b)
              6 BINARY_OP                0 (+)
             10 RETURN_VALUE
```

1 行 1 行が CPython 仮想マシンの 1 命令です（Python 3.11 より前の出力は少し異なり、`RESUME` はなく命令のオフセットも違います）。これは**スタック型仮想マシン**で、`LOAD_FAST` はローカル変数をスタックに積み、`BINARY_OP` は 2 つの値を取り出して計算し結果を積み戻し、`RETURN_VALUE` が返します。

ソースコードは **code object** にコンパイルされ、`co_code`（バイトコード）、`co_consts`（定数）、`co_names`（グローバル名）、`co_varnames`（ローカル変数名）などを含みます。`.pyc` はキャッシュされたバイトコードですが、作られるのは **import されるモジュール**だけです。たとえば別のプログラムが `import hello` を実行すると、CPython はコンパイル結果を `__pycache__/hello.cpython-313.pyc` に書き出し、次の import では再コンパイルせずに読み込みます（ファイル名のバージョン番号は実際の Python のバージョンによって変わります）。`python hello.py` を直接実行する場合、`hello.py` はメインスクリプトなので `.pyc` は作られません。

### code object の中には何がある？

```python
def add(a, b):
    return a + b

code = add.__code__
print(code.co_varnames)   # ('a', 'b')
print(code.co_consts)     # (None,)
print(len(code.co_code))  # バイトコードの長さ
```

:::tip[💡 小ワザ]
小さな関数で `dis.dis(fn)` を実行すると、Python が何をしているかがすぐにわかります。たとえば `x += 1` は、CPython 3.11+ では `x` がリストでも整数でもバイトコードは `BINARY_OP 13 (+=)` です。違いは実行時に現れます：リストは `list.__iadd__` にディスパッチされてその場で変更され、整数は `int.__add__` を通して新しいオブジェクトを作り、変数に再び束縛されます。
:::

:::warning[⚠️ よくある間違い]
「Python はインタプリタ言語だ」という言葉は半分だけ本当です：ソースコードが AOT コンパイルされて機械語になるわけではありませんが、CPython は実行前にバイトコードへコンパイルし、`.pyc` もキャッシュします。
:::

:::example[📝 例題 1：`+` と `+=` を比べる]
**問題**：`dis` を使って `a + b` と `a += b` のバイトコードの違いを観察しましょう。

**手順**：

1. 小さな関数を 2 つ定義する。
2. それぞれ `dis.dis` する。
3. `BINARY_OP` の違いを探す。

**答え**：

```python
import dis

def f(a, b):
    return a + b       # BINARY_OP 0 (+)

def g(a, b):
    a += b             # BINARY_OP 13 (+=)
    return a

dis.dis(f)
dis.dis(g)
```
:::

:::example[📝 例題 2：code object を読む]
**問題**：関数 `square(n)` を書き、その `co_varnames`、`co_consts`、`co_names` を出力しましょう。

**手順**：

1. `def square(n): return n * n`。
2. `square.__code__` で code object を取得する。
3. 3 つの属性を出力する。

**答え**：

```python
def square(n):
    return n * n

code = square.__code__
print(code.co_varnames)   # ('n',)
print(code.co_consts)     # (None,)
print(code.co_names)      # ()
```
:::

:::quiz[🧠 小テスト 5-1]
**1. CPython が Python コードに対して最初にするのは？**
- [x] ソースコードをバイトコードにコンパイルする
- [ ] そのまま CPU の機械語に変換する
- [ ] プログラムをクラウドにアップロードする

**2. `dis` モジュールの役割は？**
- [x] 関数やモジュールのバイトコードを表示する
- [ ] プログラムの実行を中断する
- [ ] プログラムの実行時間を計算する

**3. `.pyc` ファイルの中身は？**
- [x] キャッシュされたバイトコード
- [ ] ソースコード
- [ ] コンパイル後の C のコード

**4. `LOAD_FAST` 命令の役割は？**
- [x] ローカル変数をスタックに積む
- [ ] プログラムを終了する
- [ ] ファイルを開く
:::

## 5-2 オブジェクト、参照カウント、メモリ管理

CPython では「万物がオブジェクト」です。すべてのオブジェクトの土台は `PyObject` 構造体です：

```c
typedef struct _object {
    Py_ssize_t ob_refcnt;   /* 参照カウント */
    PyTypeObject *ob_type;  /* 型 */
} PyObject;
```

CPython は主に**参照カウント（reference counting）**でメモリを管理します：各オブジェクトは「自分を指している参照がいくつあるか」を数えていて、その数が 0 になるとすぐに解放されます。

```python
import sys

a = [1, 2, 3]
print(sys.getrefcount(a))   # 2（a 自身 + 関数に渡す一時参照）
b = a
print(sys.getrefcount(a))   # 3
del b
print(sys.getrefcount(a))   # 2
```

- `sys.getrefcount(x)` の結果は、期待より 1 多いことが多いです。関数を呼び出すときに一時参照が 1 つ増えるからです。
- 小さな整数（-5 から 256）や一部の文字列は**キャッシュ**されるので、`a = 1; b = 1` のとき `a is b` は `True` です。

**循環参照**：参照カウントは「A が B を指し、B も A を指す」という循環を扱えません。CPython には第 2 のしくみ——**循環ガベージコレクタ（cyclic GC）**があり、使われていないのに互いを指し合うオブジェクトを定期的に見つけて回収します。

:::tip[💡 小ワザ]
`sys.getrefcount` と `gc.collect()` はメモリの振る舞いを観察するのに便利です。オブジェクトが同じものかどうかは `is`、値が等しいかどうかは `==` で調べます。
:::

:::warning[⚠️ よくある間違い]
`is` と `==` が同じだと思ってしまうこと。`is` はオブジェクトの同一性（同じオブジェクトかどうか）を比べ、`==` は値を比べます。小整数（-5 から 256）はキャッシュされるので `1 is 1` は True ですが、大きな整数が同じオブジェクトを共有するかは場合によります。たとえば `a = 1000; b = int("1000")` では `a is b` は False です：`a` の 1000 はコンパイル時に code object の定数として入れられたもので、`int("1000")` は実行時に新しい int オブジェクトを作るからです。「値」を比べるときは `==` を使いましょう。
:::

:::example[📝 例題 1：参照カウントの観察]
**問題**：リストを作って `sys.getrefcount` を出力し、別の変数でそれを指したあとに数字がどう変わるか観察しましょう。

**手順**：

1. `import sys`
2. `a = []`；`print(sys.getrefcount(a))`
3. `b = a`；もう一度出力する。

**答え**：カウントが 1 増えます（`b` という参照が 1 つ増えたため）。

```python
import sys
a = []
print(sys.getrefcount(a))   # 2
b = a
print(sys.getrefcount(a))   # 3
```
:::

:::example[📝 例題 2：循環参照と gc]
**問題**：互いに相手を指す 2 つのオブジェクトを作り、変数を削除したあとに `gc.collect()` で回収数を観察しましょう。

**手順**：

1. `Node` クラスを定義する。
2. `a = Node(); b = Node(); a.other = b; b.other = a`。
3. `del a, b` の後で `gc.collect()` を呼ぶ。

**答え**：

```python
import gc

class Node:
    pass

a = Node()
b = Node()
a.other = b
b.other = a
del a, b
print(gc.collect())    # 回収されたオブジェクト数（0 より大きくなる）
```
:::

:::quiz[🧠 小テスト 5-2]
**1. オブジェクトの参照カウントが 0 になるとどうなる？**
- [x] オブジェクトはすぐに解放される
- [ ] オブジェクトはハードディスクに移動する
- [ ] プログラムがエラーになる

**2. 2 つのオブジェクトの「値」が同じかどうかを比べるには？**
- [x] `==`
- [ ] `is`
- [ ] `type()`

**3. `sys.getrefcount(a)` の結果が期待より 1 多いことが多いのはなぜ？**
- [x] 関数を呼び出すときに一時参照が 1 つ増えるから
- [ ] Python が計算を間違えるから
- [ ] `a` がキャッシュされているから

**4. 循環参照の回収はどのしくみが担う？**
- [x] 循環ガベージコレクタ（cyclic GC）
- [ ] 参照カウント
- [ ] `.pyc` キャッシュ
:::

## 5-3 GIL：グローバルインタープリタロック

**GIL（Global Interpreter Lock）** は CPython の中にある大きなロックです：同時に**1 つのスレッド**だけが Python のバイトコードを実行できます。

なぜ GIL があるのでしょう？ CPython のメモリ管理（参照カウントなど）はスレッドセーフではないからです。インタープリタの内部状態を 1 つのグローバルロックで守るのが、いちばん単純な設計なのです。

GIL の影響：

- **CPU 集中**のマルチスレッドプログラムは本当の並列になりません：`threading` は純粋な Python の計算を速くせず、かえって遅くなることもあります。
- **I/O 集中**のプログラムは問題ありません：スレッドがネットワークやディスクを待つ間、GIL は解放されます。
- CPU を本当に並列に使うには、`multiprocessing`（マルチプロセス）を使うか、ホットスポットを C 拡張で書きましょう。

```python
import threading, time

def count(n):
    total = 0
    for i in range(n):
        total += i
    return total

def run():
    threads = [threading.Thread(target=count, args=(10_000_000,)) for _ in range(2)]
    start = time.perf_counter()
    for t in threads: t.start()
    for t in threads: t.join()
    print(f"threads: {time.perf_counter() - start:.2f}s")

run()   # GIL のせいで、ほぼ単一スレッドと同じ遅さ
```

> **最近の動き**：Python 3.13 から実験的な **free-threaded** ビルド（PEP 703、no-GIL とも）が提供され、GIL なしで複数スレッドを動かせます；Python 3.14 からは PEP 779 により公式にサポートされるビルドオプションになりました。ただし既定の CPython ビルドには GIL が残っており、free-threaded ビルドを使うには別途インストールまたは指定が必要です。

:::tip[💡 小ワザ]
CPU 集中か I/O 集中か分からない？ まず測りましょう。`time.perf_counter()` で時間を測り、`cProfile` でいちばん時間を使う関数を見つけます。
:::

:::warning[⚠️ よくある間違い]
「マルチスレッドなら必ず速い」と思い込むこと。純粋な Python の計算では、切り替えやロック競合のせいで遅くなることもあります。`multiprocessing` を使いましょう。
:::

:::example[📝 例題 1：GIL の小さな実験]
**問題**：CPU を集中的に使うカウント関数 2 つを `threading` で同時に走らせ、1 つずつ走らせた場合と時間を比べるプログラムを書きましょう。

**手順**：

1. `count(n)` を書く（ループで合計する）。
2. まず順番に 2 回実行して時間を測る。
3. 次に `threading.Thread` を 2 つ使って同時に走らせ、時間を測る。

**答え**：結果はほぼ同じ時間、もしくはスレッドのほうが遅いはずです——これが GIL の影響です。

```python
import threading, time

def count(n):
    total = 0
    for i in range(n):
        total += i
    return total

start = time.perf_counter()
count(20_000_000); count(20_000_000)
print("serial:", round(time.perf_counter() - start, 2))

start = time.perf_counter()
ts = [threading.Thread(target=count, args=(20_000_000,)) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 2))
```
:::

:::example[📝 例題 2：I/O 集中のときは GIL が邪魔をしない]
**問題**：`time.sleep(1)` で I/O を模擬し、順番に 3 回走らせた場合と 3 つのスレッドで同時に走らせた場合で、時間はどれだけ違うでしょう？

**手順**：

1. `io_task(): time.sleep(1)` を書く。
2. 順番に 3 回走らせる → 約 3 秒。
3. 3 つの `threading.Thread` で同時に走らせる → 約 1 秒（sleep の間は GIL が解放される）。

**答え**：

```python
import threading, time

def io_task():
    time.sleep(1)

start = time.perf_counter()
io_task(); io_task(); io_task()
print("serial:", round(time.perf_counter() - start, 1))   # 約 3.0

start = time.perf_counter()
ts = [threading.Thread(target=io_task) for _ in range(3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 1))  # 約 1.0
```
:::

:::quiz[🧠 小テスト 5-3]
**1. GIL の主な目的は？**
- [x] CPython の内部状態（参照カウントなど）を守ること
- [ ] ネットワーク接続を暗号化すること
- [ ] CPU 演算を速くすること

**2. 次のうち GIL の影響を最も受けるのは？**
- [x] 純粋な Python の CPU 集中計算
- [ ] ネットワークの応答を待つこと
- [ ] 大きなファイルを読み込むこと

**3. `threading` が純粋な Python の CPU 計算の助けにならないのはなぜ？**
- [x] 同時に 1 つのスレッドしかバイトコードを実行できないから
- [ ] Python はスレッドをサポートしていないから
- [ ] スレッドはプロセスより遅いから
:::

## 5-4 メモリ管理：オブジェクトのサイズ、メモリプール、gc

### オブジェクトはどれくらいの大きさ？

`sys.getsizeof()` で、オブジェクトが何バイトを占めているかを見られます（数字はバージョンやプラットフォームによって多少異なります）：

```python
import sys

print(sys.getsizeof(1))        # 28
print(sys.getsizeof([]))       # 56（空の list）
print(sys.getsizeof("a"))      # 3.12+ は約 42；3.11 以前は約 50
print(sys.getsizeof([1, 2, 3]))  # 88
```

注意：`getsizeof` が数えるのは「オブジェクト自身」だけで、それが指す他のオブジェクト（たとえば list の中の要素）は含みません。

### メモリプール：小さなオブジェクトは OS にいちいち頼まない

CPython は **pymalloc** で小さなオブジェクトを管理します：512 bytes 未満のオブジェクトは、あらかじめ用意したメモリプール（arenas／pools）から取り出し、毎回 OS にメモリを要求したりしません。だから、たくさんの小さなオブジェクトを作って壊すのがあんなに速いのです。

### 小整数キャッシュと文字列 interning

```python
a = 100
b = 100
print(a is b)          # True ← 小整数キャッシュ（-5 ~ 256）

a = "hello"
b = "hello"
print(a is b)          # 通常 True ← 文字列 interning

a = [1, 2]
b = [1, 2]
print(a is b)          # False ← 2 つの別の list オブジェクト
print(a == b)          # True  ← 値が等しい
```

### gc モジュール

```python
import gc

print(gc.isenabled())     # True
print(gc.get_threshold()) # (700, 10, 10)  ← 自動回収のしきい値
print(gc.collect())       # 手動で回収を起動し、回収したオブジェクト数を返す
```

- 参照カウントが「ほとんどの」回収を担います（即時、高速）。
- 循環 GC が「互いに指し合う」ゴミを担います（遅延、定期実行）。
- `gc.disable()` で循環 GC を止められますが、ふつうは必要ありません。

### `__del__` とリソースの掃除

オブジェクトが回収される前に、`__del__` が定義されていれば呼ばれます。しかし**大事なリソース（ファイル、ネットワーク接続など）の解放を `__del__` に頼ってはいけません**——`with` や `try/finally` を使うほうが確実です。

:::tip[💡 小ワザ]
`id(obj)` でオブジェクトの「身元」（CPython ではふつうメモリのアドレス）を見られます。2 つの変数の `id` が同じなら、同じオブジェクトを指しているということです。
:::

:::warning[⚠️ よくある間違い]
`del x` がオブジェクトをすぐに消すと思ってしまうこと。`del` は「名前」（参照）を 1 つ削除するだけです。参照カウントが 0 になったときに初めて、オブジェクトは解放されます。
:::

:::example[📝 例題 1：小整数キャッシュ]
**問題**：`a = 200`、`b = 200` のとき、`a is b` は真か偽か？ さらに `a = 100000`、`b = 100000` を試すと、結果は同じですか？

**手順**：

1. 小さな整数（-5 から 256）はキャッシュされるので、`200 is 200` → True。
2. 大きな整数はキャッシュの範囲外なので、2 つのリテラルがそれぞれオブジェクトを作ることがある → 決まらない。
3. 値を比べるときは、いつでも `==` を使う。

**答え**：

```python
a = 200
b = 200
print(a is b)        # True（小整数キャッシュ）
print(a == b)        # True

a = 100000
b = 100000
print(a == b)        # True（値が等しい）
# a is b の結果は実装次第なので、頼ってはいけない
```
:::

:::example[📝 例題 2：オブジェクトのサイズを見る]
**問題**：`sys.getsizeof()` で、空の list、1 要素の list、10 要素の list の大きさを比べましょう。

**手順**：

1. `sys` をインポートする。
2. `[]`、`[1]`、`list(range(10))` をそれぞれ作る。
3. `getsizeof` を出力する。

**答え**：

```python
import sys
print(sys.getsizeof([]))              # 56
print(sys.getsizeof([1]))             # 64
print(sys.getsizeof(list(range(10)))) # 136
```
:::

:::quiz[🧠 小テスト 5-4]
**1. CPython は「小さなオブジェクト」のメモリを何で管理する？**
- [x] メモリプール（pymalloc）
- [ ] 毎回 OS に申請する
- [ ] ハードディスクのキャッシュ

**2. 小整数キャッシュの範囲はおよそ？**
- [x] -5 から 256
- [ ] 0 から 100
- [ ] すべての整数

**3. `del x` は何をした？**
- [x] 変数 x という「参照」を削除する
- [ ] メモリをすぐに空にする
- [ ] x を 0 にする

**4. `gc.collect()` の戻り値は？**
- [x] 今回回収されたオブジェクトの数
- [ ] True
- [ ] 残りのメモリ
:::

## 5-5 性能の観察とツール：timeit、cProfile、tracemalloc

「このコードは遅い気がする」は証拠になりません。ツールで測りましょう。

### timeit：小さなプログラムを精密に測る

```python
import timeit

timeit.timeit("sum(range(100))", number=10000)
# 10000 回実行した合計秒数を返す
```

Jupyter や IPython では `%timeit sum(range(100))` が使えます。

### cProfile：いちばん時間を使う関数を見つける

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

またはターミナルで：

```text
python -m cProfile -s cumtime my_script.py
```

`-s cumtime` は「累計時間」で並べ替え、いちばん遅い関数が先頭に来ます。

### tracemalloc：メモリの割り当てを追跡する

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"現在：{current / 1024:.1f} KB、ピーク：{peak / 1024:.1f} KB")
tracemalloc.stop()
```

### よくある性能の考え方

- まずツールで**ホットスポット**を見つけてから最適化する。感覚で決めない。
- 大きな O の複雑さは「コードが簡潔かどうか」より大事：`in list` は O(n)、`in set` は O(1)。
- 組み込み関数を活用する（`sum`、`sorted`、`max` は C で実装されていて、ふつう Python のループより速い）。
- キャッシュで重複計算を省ける（第 2 章の `@lru_cache`）。

:::tip[💡 小ワザ]
最適化の前に問いかけましょう：「この変更で速くなったことを、`timeit` で証明できるか？」 測っていなければ説得力はありません。
:::

:::warning[⚠️ よくある間違い]
`time.time()` でごく短い時間（ミリ秒レベル）を測ると誤差が大きくなります。`time.perf_counter()`（高解像度）か `timeit` を使ってください。
:::

:::example[📝 例題 1：timeit で list と set の検索を比べる]
**問題**：`timeit` で、10000 要素の list と set からある値を探すのを比べると、どちらが速いでしょう？

**手順**：

1. `data = list(range(10000))` と `s = set(data)` を作る。
2. `timeit.timeit("9999 in data", globals=globals(), number=1000)`。
3. set でも同じことをして、結果を比べる。

**答え**：

```python
import timeit

data = list(range(10000))
s = set(data)

print(timeit.timeit("9999 in data", globals=globals(), number=1000))
print(timeit.timeit("9999 in s", globals=globals(), number=1000))
# set のバージョンがずっと速い（O(1) vs O(n)）
```
:::

:::example[📝 例題 2：tracemalloc で割り当てを観察する]
**問題**：`tracemalloc` で、1000 個の bytes(1000) を作る前後のメモリの差を観察しましょう。

**手順**：

1. `tracemalloc.start()`。
2. `data = [bytes(1000) for _ in range(1000)]` を作る。
3. `tracemalloc.get_traced_memory()` で現在とピークを取得する。
4. `tracemalloc.stop()`。

**答え**：

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"現在：{current / 1024:.1f} KB、ピーク：{peak / 1024:.1f} KB")
tracemalloc.stop()
```
:::

:::try[🧪 やってみよう]
`timeit` で「`for` ループで 0 から 999999 までを合計する」のと「`sum(range(1000000))` を直接呼ぶ」の時間差を比べましょう。
:::

:::challenge[🔥 チャレンジ]
`dis` で `x += 1` と `x = x + 1` のバイトコードの異同を観察し、次に `__iadd__` と `__add__` を使って、なぜ `x += 1` がリストでは「その場で変更」になり、整数では新しいオブジェクトを作るのかを説明しましょう。
:::

:::key[🔑 用語カード]
**バイトコード**：CPython 仮想マシンが実行する命令。**`PyObject`**：CPython のすべてのオブジェクトの土台となる構造。**参照カウント**：オブジェクトを指す参照がいくつあるかを数える仕組み。**循環 GC**：互いに指し合うゴミを回収する。**GIL**：同時に 1 つのスレッドだけがバイトコードを実行できるようにするロック。**pymalloc**：小さなオブジェクトのメモリプール。**`cProfile`**：いちばん遅い関数を見つける。**`tracemalloc`**：メモリの割り当てを追跡する。
:::

:::quiz[🧠 小テスト 5-5]
**1. 「小さなプログラムがどれくらいかかるか」を正確に測りたいとき、最も適しているのは？**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**2. `cProfile` は主に何を見るためのもの？**
- [x] 各関数が使った時間
- [ ] メモリの総量
- [ ] ネットワークの速度

**3. `tracemalloc` の用途は？**
- [x] Python のメモリの割り当てを追跡する
- [ ] 実行時間を計算する
- [ ] バイトコードを表示する

**4. 大きな list の中から要素を探すとき、set に変えると速くなるのはなぜ？**
- [x] set はハッシュテーブルを使い、検索が O(1)。list は O(n)
- [ ] set のほうが小さいから
- [ ] list は検索できないから
:::

:::tip[💡 ヒント]
ある型が CPython でどれだけのメモリを占めるか知りたいときは、`__slots__` があるものとないものを `sys.getsizeof(obj)` で比べてみましょう。`__slots__` は各インスタンスの `__dict__` を省けます。
:::

:::exam[🏆 章末テスト：第 5 章]
**1. CPython は実行前にソースコードを何に変える？**
- [x] バイトコード
- [ ] アセンブリ言語
- [ ] JSON

**2. バイトコードを見られるツールは？**
- [x] `dis`
- [ ] `os`
- [ ] `json`

**3. オブジェクトの参照カウントはいつメモリを解放する？**
- [x] 参照カウントが 0 になったとき
- [ ] 1 秒ごと
- [ ] プログラムが終わるとき

**4. 循環参照は何で処理する？**
- [x] 循環ガベージコレクタ（cyclic GC）
- [ ] 参照カウントだけで十分
- [ ] 手動の `del`

**5. GIL はどんなマルチスレッドプログラムを本当に並行にできない？**
- [x] CPU 集中の Python プログラム
- [ ] I/O 集中のプログラム
- [ ] すべてのプログラム

**6. CPU を本当に並列に使うには？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `asyncio`

**7. `a = 1000; b = int("1000")` のあと、`a is b` がふつう False になるのはなぜ？**
- [x] `int("1000")` は実行時に新しいオブジェクトを作り、`is` はオブジェクトの同一性（値ではない）を比べるから
- [ ] 1000 は整数ではないから
- [ ] `is` は文字列を比べるから

**8. `sys.getsizeof([1, 2, 3])` が測るのは？**
- [x] list オブジェクト自体の大きさ（要素のオブジェクトは含まない）
- [ ] プログラム全体が使うメモリ
- [ ] ハードディスクの使用量

**9. CPython の小さなオブジェクト用のメモリプールは？**
- [x] pymalloc
- [ ] jemalloc
- [ ] swap

**10. プログラムの中でいちばん時間を使う関数を見つけるには？**
- [x] `cProfile`
- [ ] `sys.getrefcount`
- [ ] `dis`

**11. `time.time()` はごく短い時間の計測に向かない。代わりの方法は？**
- [x] `time.perf_counter()`
- [ ] `time.sleep()`
- [ ] `len()`

**12. Python 3.13 の free-threaded 版とは？**
- [x] 実験的に GIL を取り除き、本当のマルチスレッド並行ができる版
- [ ] メモリが要らない版
- [ ] ブラウザでしか動かない版
:::
