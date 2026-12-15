---
title: CPython の内部：バイトコード、GIL、メモリ
order: 6
level: 4
minutes: 30
summary: Python のボンネットを開ける：ソースから AST、バイトコード、参照カウント、そして GIL。
---

:::note[📌 この節のポイント]
「Python は遅い」という印象をよく聞きます。この章では、CPython（もっとも広く使われている Python 実装）のボンネットを開け、実際にどう実行されているのかを見ていきます。
:::

## 6-1 ソースから実行まで：コンパイルとバイトコード

Python は「1 行ずつそのまま解釈している」と思われがちですが、実は CPython はまずソースを**バイトコード（bytecode）**に**コンパイル**し、それを仮想マシン（実行ループ）が実行します。

流れ：

```text
hello.py ──解析──▶ AST ──コンパイル──▶ code object（バイトコード）──▶ CPython 仮想マシンが実行
```

組み込みの `dis` モジュールでバイトコードを見られます。

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

出力（抜粋）：

```text
  2           0 LOAD_FAST                0 (a)
              2 LOAD_FAST                1 (b)
              4 BINARY_OP                0 (+)
              6 RETURN_VALUE
```

1 行が CPython 仮想マシンの 1 命令です。これは**スタック型仮想マシン**で、`LOAD_FAST` はローカル変数をスタックに積み、`BINARY_OP` は 2 つの値を取り出して計算し結果を積み、`RETURN_VALUE` が返します。

ソースは **code object** にコンパイルされ、`co_code`（バイトコード）、`co_consts`（定数）、`co_names`（グローバル名）、`co_varnames`（ローカル変数名）などを含みます。`hello.py` を実行すると `__pycache__/hello.cpython-313.pyc` が作られます。これがキャッシュされたバイトコードです。

:::tip[💡 小ワザ]
小さな関数で `dis.dis(fn)` を実行すると、Python が何をしているか一目でわかります。たとえば `x += 1` はリストと整数でバイトコードがまったく違います。
:::

:::warning[⚠️ よくある間違い]
「Python はインタプリタ型言語だ」は半分だけ本当です。ソースが AOT コンパイルされて機械語になるわけではありませんが、CPython は実行前にバイトコードにコンパイルし、`.pyc` もキャッシュします。
:::

:::example[📝 例題 1：`+` と `+=` を比べる]
**問題**：`dis` を使って `a + b` と `a += b` のバイトコードの違いを観察しましょう。

**手順**：

1. 小さな関数を 2 つ定義する。
2. それぞれに `dis.dis` を実行する。
3. `BINARY_OP` の違いを探す。

**答え**：

```python
import dis

def f(a, b):
    return a + b       # BINARY_OP 0 (+)

def g(a, b):
    a += b
    return a           # BINARY_OP 13 (+=)
```
:::

:::quiz[🧠 小テスト 6-1]
**1. CPython が Python コードに最初にするのは？**
- [x] ソースをバイトコードにコンパイルする
- [ ] 直接 CPU の機械語に変換する
- [ ] プログラムをクラウドにアップロードする

**2. `dis` モジュールの役割は？**
- [x] 関数やモジュールのバイトコードを表示する
- [ ] プログラムの実行を中断する
- [ ] 実行時間を計測する
:::

## 6-2 オブジェクト、参照カウント、メモリ管理

CPython では「すべてがオブジェクト」です。すべてのオブジェクトの土台は `PyObject` 構造体です。

```c
typedef struct _object {
    Py_ssize_t ob_refcnt;   /* 参照カウント */
    PyTypeObject *ob_type;  /* 型 */
} PyObject;
```

CPython は主に**参照カウント（reference counting）**でメモリを管理します。各オブジェクトは「自分を指している参照がいくつあるか」を数えていて、0 になったらすぐに解放されます。

```python
import sys

a = [1, 2, 3]
print(sys.getrefcount(a))   # 2（a 自身 + 引数として渡す一時参照）
b = a
print(sys.getrefcount(a))   # 3
del b
print(sys.getrefcount(a))   # 2
```

- `sys.getrefcount(x)` の結果は期待より 1 多いことが多いです。関数に渡すときに一時参照が増えるからです。
- 小さな整数（-5〜256）や一部の文字列は**キャッシュ**されるため、`a = 1; b = 1` のとき `a is b` は `True` です。

**循環参照**：参照カウントだけでは「A が B を指し、B も A を指す」循環を扱えません。CPython には第 2 の仕組み——**循環ガベージコレクタ（cyclic GC）**があり、使われていないのに互いを指し合うオブジェクトを定期的に見つけて回収します。

:::tip[💡 小ワザ]
`sys.getrefcount` と `gc.collect()` はメモリの振る舞いを観察するのに便利です。同じオブジェクトかどうかは `is`、値が等しいかは `==` で調べます。
:::

:::warning[⚠️ よくある間違い]
`is` と `==` は同じだと思ってしまう。`1 is 1` はふつう True ですが（小整数キャッシュ）、`1000 is 1000` は場所によって False になることがあります。値を比べるときは `==`。
:::

:::example[📝 例題 2：参照カウントを観察する]
**問題**：リストを作って `sys.getrefcount` を表示し、別の変数で指したあとに数字がどう変わるか見ましょう。

**手順**：

1. `import sys`
2. `a = []`、`print(sys.getrefcount(a))`
3. `b = a`、もう一度表示する。

**答え**：カウントが 1 増えます（`b` という参照が増えたため）。

```python
import sys
a = []
print(sys.getrefcount(a))   # 2
b = a
print(sys.getrefcount(a))   # 3
```
:::

:::quiz[🧠 小テスト 6-2]
**1. オブジェクトの参照カウントが 0 になると？**
- [x] すぐに解放される
- [ ] ハードディスクへ移動する
- [ ] プログラムがエラーになる

**2. 2 つのオブジェクトの「値」が等しいか調べるには？**
- [x] `==`
- [ ] `is`
- [ ] `type()`
:::

## 6-3 GIL：グローバルインタープリタロック

**GIL（Global Interpreter Lock）** は CPython の中にある大きなロックです。同時に**1 つのスレッド**だけが Python のバイトコードを実行できます。

なぜ GIL があるのでしょう？ CPython のメモリ管理（参照カウントなど）はスレッドセーフではないからです。インタープリタの内部状態を 1 つのグローバルロックで守るのが、いちばん単純な設計なのです。

GIL の影響：

- **CPU バウンド**のマルチスレッドプログラムは本当の並列になりません。`threading` は純粋な Python 計算を速くせず、かえって遅くすることもあります。
- **I/O バウンド**のプログラムは問題ありません。ネットワークやディスクを待つ間、スレッドは GIL を解放します。
- CPU を本当に並列に使うには `multiprocessing`（マルチプロセス）を使うか、ホットスポットを C 拡張にしましょう。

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

run()   # GIL のせいで、単一スレッドとほぼ同じ遅さ
```

> **最近の動き**：Python 3.13 から実験的な **free-threaded** ビルド（PEP 703、no-GIL とも）が提供され、GIL なしで複数スレッドを動かせます。まだ発展中で、通常の CPython ビルドには GIL があります。

:::tip[💡 小ワザ]
CPU バウンドか I/O バウンドか分からない？ まず測りましょう。`time.perf_counter()` で時間を計り、`cProfile` でいちばん時間を使う関数を見つけます。
:::

:::warning[⚠️ よくある間違い]
「マルチスレッドなら必ず速い」と思いこむこと。純粋な Python 計算では、切り替えやロック競合で遅くなることもあります。`multiprocessing` を使いましょう。
:::

:::example[📝 例題 3：GIL の小さな実験]
**問題**：CPU を使うカウント関数 2 つを `threading` で同時に走らせ、順番に走らせた場合と時間を比べるプログラムを書きましょう。

**手順**：

1. `count(n)` を書く（ループで合計する）。
2. まず順番に 2 回実行して時間を測る。
3. 次に `threading.Thread` を 2 つ使って同時に走らせ、時間を測る。

**答え**：結果はほぼ同じ時間、もしくはスレッドのほうが遅いはず。これが GIL の影響です。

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

:::try[🧪 やってみよう]
上の例を `multiprocessing` で書き換えて、時間の差を観察しましょう。
:::

:::challenge[🔥 チャレンジ]
`dis` で `a += b` が可変オブジェクト（list）と不変オブジェクト（int）でどう違うか観察し、なぜリストの `a += b` が「その場で変更」になるのか説明しましょう。
:::

:::key[🔑 用語カード]
**バイトコード**：CPython 仮想マシンが実行する命令。**`PyObject`**：CPython のすべてのオブジェクトの土台。**参照カウント**：オブジェクトを指す参照の数。**循環 GC**：互いを指すゴミを回収する仕組み。**GIL**：同時に 1 つのスレッドだけがバイトコードを実行するためのロック。
:::

:::quiz[🧠 小テスト 6-3]
**1. GIL の主な目的は？**
- [x] CPython の内部状態（参照カウントなど）を守ること
- [ ] 通信を暗号化すること
- [ ] CPU 演算を速くすること

**2. GIL の影響を最も受けるのは？**
- [x] 純粋な Python の CPU バウンド計算
- [ ] ネットワークの応答待ち
- [ ] 大きなファイルの読み込み
:::

:::exam[🏆 章末テスト：第 6 章]
**1. CPython は実行前にソースを何に変える？**
- [x] バイトコード
- [ ] アセンブリ言語
- [ ] JSON

**2. バイトコードを見られるツールは？**
- [x] `dis`
- [ ] `os`
- [ ] `json`

**3. 参照カウントがメモリを解放するのはいつ？**
- [x] 参照カウントが 0 になったとき
- [ ] 1 秒ごと
- [ ] プログラムが終わるとき

**4. 循環参照を処理するのは？**
- [x] 循環ガベージコレクタ（cyclic GC）
- [ ] 参照カウントだけで十分
- [ ] 手動の `del`

**5. GIL はどんなマルチスレッドプログラムを並列にできない？**
- [x] CPU バウンドの Python プログラム
- [ ] I/O バウンドのプログラム
- [ ] すべてのプログラム

**6. CPU を本当に並列に使うには？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `asyncio`

**7. `1000 is 1000` が False になることがあるのはなぜ？**
- [x] 大きな整数はキャッシュされないことがあり、`is` はオブジェクトの同一性を比べるから
- [ ] 1000 は整数ではないから
- [ ] `is` は文字列を比べるから
:::
