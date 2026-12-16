---
title: 並行プログラミング：threading、multiprocessing、concurrent.futures
order: 6
level: 4
minutes: 26
summary: プログラムに「同時にたくさんのことをさせる」：プロセスとスレッドの違い、GIL の影響、競合状態を防ぐ Lock、CPU 処理を本当に並列に実行する multiprocessing、そして concurrent.futures のエレガントな書き方。
---

:::note[📌 この節のポイント]
1 台のコンピューターにはたくさんのコアがありますが、あなたのプログラムはよく 1 つしか使っていません。この章では、もっと多くのコアを安全に使う方法を学びます：① プロセスとスレッドの違い ② `threading` と `Lock` で I/O を扱う ③ `multiprocessing` で CPU 処理を本当に並列にする ④ `concurrent.futures` でクリーンな並行プログラムを書く。
:::

## 6-1 プロセス、スレッド、GIL

### プロセス vs スレッド

| | プロセス（process） | スレッド（thread） |
| --- | --- | --- |
| メモリ | それぞれ独立 | 同じプロセスのメモリを共有 |
| 作成コスト | 高い | 低い |
| 連携方法 | Queue、Pipe、ファイル | 変数を直接共有（要注意！） |
| 向いている処理 | CPU 集中 | I/O 集中 |

- **プロセス（process）**：実行中のプログラム。プロセスごとに自分のメモリ空間を持ちます。
- **スレッド（thread）**：プロセスの中の 1 本の実行経路。同じプロセスの複数のスレッドは**メモリを共有**します。

### GIL の復習

第 5 章で述べたように、CPython には **GIL（グローバルインタープリタロック）** があり、同時に 1 つのスレッドだけが Python のバイトコードを実行できます。

したがって：

- **CPU 集中**の処理（大量の計算）→ `multiprocessing` を使います（マルチプロセスなので、それぞれに GIL があります）。
- **I/O 集中**の処理（ネットワークやファイルの待ち）→ `threading` または `asyncio` を使います（待つ間は GIL が解放されます）。

### 並行 vs 並列

- **並行（concurrency）**：たくさんのことを同時に扱うこと（交互に進む）。
- **並列（parallelism）**：同じ瞬間に本当に同時にたくさんのことを行うこと（マルチコアが必要）。

Python では、マルチスレッドはふつう「並行」であり、「並列」を実現できるのはマルチプロセスです。

:::tip[💡 小ワザ]
ツールを選ぶ前にまず自問しましょう：「自分のプログラムは待っているのか（I/O）、それとも計算しているのか（CPU）？」待つなら → スレッドか asyncio、計算するなら → プロセスです。
:::

:::warning[⚠️ よくある間違い]
「マルチスレッドにすれば必ず速くなる」と思い込むこと。数学の計算のような処理では、threading は切り替えやロック競合のせいでかえって遅くなることもあります。
:::

:::example[📝 例題 1：処理の種類を見分ける]
**問題**：次の 3 つの処理には、threading と multiprocessing のどちらを使うべきでしょう？
1. 20 枚の画像をダウンロードする
2. 1000 万個の数の素数を計算する
3. 10 個の大きなファイルを読んで文字数を数える

**手順**：

1. ダウンロードとファイル読み込みはほとんどが「待ち」→ I/O 集中。
2. 素数の計算はほとんどが「計算」→ CPU 集中。

**答え**：1 と 3 は `threading`（または asyncio）、2 は `multiprocessing`。
:::

:::example[📝 例題 2：コンピューターのコア数を数える]
**問題**：`os.cpu_count()` でこのコンピューターの CPU コア数を出力し、`multiprocessing.Pool` をいくつのプロセスで開くべきか考えましょう。

**手順**：

1. `import os`。
2. `print(os.cpu_count())`。
3. ふつうはコア数と同じ（または少し少ない）数のプロセスを開きます。

**答え**：

```python
import os
print(os.cpu_count())     # 例えば 8
```
:::

:::quiz[🧠 小テスト 6-1]
**1. 同じプロセスの中の複数のスレッドは何を共有しますか？**
- [x] メモリ空間
- [ ] それぞれ独立したメモリ
- [ ] まったく関係がない

**2. CPU 集中の処理を CPython で行うなら？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] 1 つのループ

**3. GIL の影響を最も受けるのはどのような処理？**
- [x] 純粋な Python の CPU 計算
- [ ] ネットワークの応答待ち
- [ ] ファイルの読み込み

**4. 「並列（parallelism）」が強調しているのは？**
- [x] 同じ瞬間に本当に同時に実行すること
- [ ] たくさんのことを交互に処理すること
- [ ] プログラムが長いこと
:::

## 6-2 threading と Lock

### スレッドを作る

```python
import threading, time

def worker(name):
    print(f"{name} 開始")
    time.sleep(1)
    print(f"{name} 終了")

t1 = threading.Thread(target=worker, args=("A",))
t2 = threading.Thread(target=worker, args=("B",))

t1.start()
t2.start()
t1.join()      # t1 の終了を待つ
t2.join()      # t2 の終了を待つ
print("すべて完了")
```

- `Thread(target=関数, args=引数のタプル)` でスレッドを作ります。
- `start()` で実行を開始し、`join()` で終了を待ちます。
- 2 つの `time.sleep(1)` は同時に進むので、合計は約 1 秒で、2 秒ではありません。

### 競合状態（race condition）

複数のスレッドが同時に同じ変数を変更すると、間違いが起きることがあります：

```python
import threading

counter = 0

def increment():
    global counter
    for _ in range(100_000):
        counter += 1        # この 1 行はアトミックな操作ではない！

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 200000 より小さくなるかもしれない！
```

`counter += 1` は実は「読み込み → 1 を足す → 書き戻す」の 3 ステップです。2 つのスレッドが交互に実行すると、結果を上書きし合ってしまいます。

### Lock：一度に 1 人だけ入れる

```python
import threading

counter = 0
lock = threading.Lock()

def increment():
    global counter
    for _ in range(100_000):
        with lock:          # ロックを取得したものだけが実行でき、離れると自動で解放される
            counter += 1

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 必ず 200000
```

### queue.Queue：スレッドセーフなデータの通り道

```python
import queue, threading

q = queue.Queue()

def producer():
    for i in range(3):
        q.put(i)
    q.put(None)          # 終了シグナル

def consumer():
    while True:
        item = q.get()
        if item is None:     # 終了シグナルを受け取ったら止まる
            break
        print("取得", item)

t1 = threading.Thread(target=producer)
t2 = threading.Thread(target=consumer)
t1.start(); t2.start()
t1.join(); t2.join()
```

`queue.Queue` 自体にロックがあるので、複数のスレッドが安全にデータを入れたり取り出したりできます。`while not q.empty()` で続けるかどうかを判断してはいけません：consumer が producer より先に動くと `q.empty()` が `True` になり、consumer はすぐ終了してしまいます。安全な方法は、producer が最後に終了シグナル（たとえば `None`）を入れ、consumer はそれを受け取ったら `break` し、`join()` で 2 つのスレッドが終わるのを待つことです。

:::tip[💡 小ワザ]
マルチスレッドのプログラムを書くときは、スレッドに**変更可能なデータを共有させない**ようにしましょう。どうしても共有が必要なときは、Lock か Queue を使います。
:::

:::warning[⚠️ よくある間違い]
`with lock:` のインデントの範囲を正しくしましょう。ロックの範囲が大きすぎると、プログラムが「一度に 1 つしか動かない」状態に戻ってしまいます。小さすぎると、操作全体を守れません。
:::

:::example[📝 例題 1：2 つのスレッドがそれぞれ 1 秒眠る]
**問題**：2 つのスレッドがそれぞれ `time.sleep(1)` するプログラムを書き、合計で何秒かかるか測りましょう（約 1 秒になるはずです）。

**手順**：

1. `t1`、`t2` を作り、target は `time.sleep`、args は `(1,)` にします。
2. 2 つとも `start()` します。
3. 2 つとも `join()` してから時間を測ります。

**答え**：

```python
import threading, time

start = time.perf_counter()
t1 = threading.Thread(target=time.sleep, args=(1,))
t2 = threading.Thread(target=time.sleep, args=(1,))
t1.start(); t2.start()
t1.join(); t2.join()
print(f"{time.perf_counter() - start:.1f} 秒")   # 約 1.0 秒
```
:::

:::example[📝 例題 2：Lock で共有変数を守る]
**問題**：上の `counter` の例では結果が 200000 になりません。`threading.Lock` で修正しましょう。

**手順**：

1. `lock = threading.Lock()` を作る。
2. `increment` の中で `with lock:` で `counter += 1` を包む。
3. もう一度実行し、必ず 200000 になることを確認する。

**答え**：

```python
import threading

counter = 0
lock = threading.Lock()

def increment():
    global counter
    for _ in range(100_000):
        with lock:
            counter += 1

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 200000
```
:::

:::try[🧪 やってみよう]
`Lock` を外し、ループの回数を 100 万回に変えて、何度か実行し、`counter` の数字が毎回同じかどうか観察してみましょう。
:::

:::quiz[🧠 小テスト 6-2]
**1. `threading.Thread(target=worker, args=("A",))` はどうなる？**
- [x] スレッドを作り、呼び出すと `worker("A")` を実行する
- [ ] すぐに `worker("A")` の実行が終わる
- [ ] プロセスを作る

**2. `t.join()` の役割は？**
- [x] t の実行が終わるのを待つ
- [ ] t を開始する
- [ ] t を削除する

**3. なぜ `counter += 1` はマルチスレッドで間違えるのでしょうか？**
- [x] 「読み込み、1 を足す、書き戻す」という複数のステップからなり、交互に実行される可能性がある
- [ ] Python は加算をサポートしていない
- [ ] GIL のせい

**4. スレッド間で安全にデータを渡せるツールは？**
- [x] `queue.Queue`
- [ ] グローバル変数
- [ ] `print`
:::

## 6-3 multiprocessing

`multiprocessing` は**新しいプロセス**を作ります。プロセスごとに自分の Python インタープリタとメモリを持つので、GIL を回避し、CPU 処理を本当に並列に実行できます。

```python
import multiprocessing

def square(n):
    return n * n

if __name__ == "__main__":
    with multiprocessing.Pool(4) as pool:      # 4 つのプロセス
        print(pool.map(square, range(10)))
        # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```

- `pool.map(関数, データ)`：データをプロセスに分けて渡し、結果のリストを返します。
- `with` が終わると Pool は自動で閉じられます。
- **Windows と macOS** では、子プロセスがあなたのファイルを再 import するので、**必ず `if __name__ == "__main__":` を書かなければなりません**。

### Process と Queue

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("子プロセスからのあいさつ")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # 子プロセスからのあいさつ
    p.join()
```

子プロセスは親プロセスの普通の変数を直接変更できません——データは `Queue`、`Pipe`、または戻り値を通じて返す必要があります。

:::tip[💡 小ワザ]
`pool.map` に渡す関数は**モジュールの最上位にある普通の関数**でなければなりません（lambda やネストした関数は不可）。ほかのプロセスから import できる必要があるからです。
:::

:::warning[⚠️ よくある間違い]
Windows／macOS で `if __name__ == "__main__":` を書き忘れると、子プロセスが何度も再起動してやがてクラッシュするというエラーが起きます。
:::

:::example[📝 例題 1：Pool で並列に平方を計算する]
**問題**：`multiprocessing.Pool` で `range(10)` の各数の平方を計算し、結果を出力しましょう。

**手順**：

1. `import multiprocessing`。
2. モジュールレベルの `square(n)` を定義する。
3. `with multiprocessing.Pool(4) as pool: print(pool.map(square, range(10)))` を使う。

**答え**：

```python
import multiprocessing

def square(n):
    return n * n

if __name__ == "__main__":
    with multiprocessing.Pool(4) as pool:
        print(pool.map(square, range(10)))
        # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```
:::

:::example[📝 例題 2：Queue で結果を集める]
**問題**：子プロセスを作り、`"完了"` を Queue に入れ、親プロセスで読み出しましょう。

**手順**：

1. `from multiprocessing import Process, Queue`。
2. 子プロセス `worker(q)` が `q.put("完了")` を実行する。
3. 親プロセスは `p.start(); print(q.get()); p.join()`。

**答え**：

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("完了")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # 完了
    p.join()
```
:::

:::try[🧪 やってみよう]
`multiprocessing.cpu_count()` で自分のコンピューターのコア数を調べ、`Pool(cpu_count())` で 1 から 100000 までの合計を計算してみましょう。
:::

:::quiz[🧠 小テスト 6-3]
**1. `multiprocessing.Pool(4)` は何を作りますか？**
- [x] 4 つの使えるプロセス
- [ ] 4 つのスレッド
- [ ] 4 つのファイル

**2. なぜ Windows では `if __name__ == "__main__":` を書く必要がある？**
- [x] 子プロセスがファイルを再 import するため、無限に起動するのを防ぐ
- [ ] 見た目がきれいだから
- [ ] そうしないと Queue が使えないから

**3. 子プロセスと親プロセスの間でデータを渡すには？**
- [x] Queue か戻り値を使う
- [ ] 親プロセスのグローバル変数を直接変更する
- [ ] print しか使えない

**4. マルチプロセスの最大のメリットは？**
- [x] GIL を回避し、CPU 処理を本当に並列に実行できる
- [ ] 起動が速い
- [ ] プログラムを書かなくてよい
:::

## 6-4 concurrent.futures と実務パターン

Python 3.2 から、より高水準なモジュール **`concurrent.futures`** が提供されています。「スレッドプール」と「プロセスプール」を同じインターフェースでまとめてくれます：

```python
from concurrent.futures import ThreadPoolExecutor

def download(url):
    ...  # ダミーのネットワークリクエスト

urls = ["https://example.com/a", "https://example.com/b"]
with ThreadPoolExecutor(max_workers=4) as ex:
    results = list(ex.map(download, urls))
```

マルチプロセスに変えるには、1 か所変えるだけです（Windows／macOS の spawn が正しく動くよう、`if __name__ == "__main__":` のガードが必要です）：

```python
from concurrent.futures import ProcessPoolExecutor

def heavy_cpu_task(x):
    ...  # 結果を返すモジュールトップレベルの関数

if __name__ == "__main__":
    data = [...]
    with ProcessPoolExecutor(max_workers=4) as ex:
        results = list(ex.map(heavy_cpu_task, data))
```

`ex.map` に渡す関数は**モジュールトップレベルにある pickle 可能な関数**でなければなりません（lambda や別の関数の中に定義した入れ子の関数は不可）。子プロセスは pickle を頼りにその関数を見つけるからです。

### submit と as_completed

```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def task(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(task, i) for i in range(5)]
    for f in as_completed(futures):    # 先に終わったものから受け取る
        print(f.result())
```

- `submit(関数, 引数)` は **Future** を返します。「将来結果が出る」ことを表すオブジェクトです。
- `f.result()` は結果が出るまで待ちます（またはエラーを送出します）。
- `as_completed(futures)` は完了した順にたどります——「先に終わったものから処理する」のに向いています。

### エラー処理とタイムアウト

```python
with ThreadPoolExecutor() as ex:
    f = ex.submit(task, 1)
    try:
        print(f.result(timeout=2))     # 2 秒を超えると TimeoutError を送出
    except Exception as e:
        print("失敗：", e)
```

### 実務：スレッドプールで Web ページをダウンロードする

```python
import urllib.request
from concurrent.futures import ThreadPoolExecutor

urls = ["https://example.com", "https://python.org"]

def fetch(url):
    with urllib.request.urlopen(url, timeout=5) as r:
        return len(r.read())

with ThreadPoolExecutor(max_workers=2) as ex:
    for url, size in zip(urls, ex.map(fetch, urls)):
        print(url, size, "bytes")
```

### どう選ぶ？

| 状況 | 使うもの |
| --- | --- |
| I/O 集中で、コードがブロッキング式 | `ThreadPoolExecutor` |
| CPU 集中 | `ProcessPoolExecutor` |
| 大量の接続（何千何万も） | `asyncio`（第 7 章） |
| 複数マシンに分散したい | マルチプロセス、タスクキュー（Celery など） |

:::tip[💡 小ワザ]
`ThreadPoolExecutor.map()` は入力の順序を保ち、`as_completed()` は完了順です。元の順序と対応させたいときは `map`、結果をすぐに処理したいときは `as_completed` を使います。
:::

:::warning[⚠️ よくある間違い]
`f.result()` を `try` の中に置かないと、タスク内の例外は `result()` を呼んだときに初めて送出されます。忘れずに処理しましょう。
:::

:::example[📝 例題 1：submit で結果を集める]
**問題**：`ThreadPoolExecutor` で 3 つの `square(i)` タスク（i = 1, 2, 3）を投入し、結果を集めましょう。

**手順**：

1. `with ThreadPoolExecutor(max_workers=3) as ex:`。
2. `futures = [ex.submit(square, i) for i in (1, 2, 3)]`。
3. `print([f.result() for f in futures])`。

**答え**：

```python
from concurrent.futures import ThreadPoolExecutor

def square(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(square, i) for i in (1, 2, 3)]
    print([f.result() for f in futures])   # [1, 4, 9]
```
:::

:::example[📝 例題 2：先に終わるのはどちら？]
**問題**：`as_completed` で大きさの違う 2 つのタスク `sleep_and_return(0.3, "slow")` と `sleep_and_return(0.1, "fast")` をたどり、完了した順に出力しましょう。

**手順**：

1. `sleep_and_return(delay, value)` を書く：`time.sleep(delay); return value`。
2. `futures = [ex.submit(sleep_and_return, 0.3, "slow"), ex.submit(sleep_and_return, 0.1, "fast")]`。
3. `for f in as_completed(futures): print(f.result())` を使う。

**答え**：

```python
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def sleep_and_return(delay, value):
    time.sleep(delay)
    return value

with ThreadPoolExecutor(max_workers=2) as ex:
    futures = [ex.submit(sleep_and_return, 0.3, "slow"),
               ex.submit(sleep_and_return, 0.1, "fast")]
    for f in as_completed(futures):
        print(f.result())      # 先に fast、次に slow を出力
```
:::

:::try[🧪 やってみよう]
6-4 の例題 2 の `ThreadPoolExecutor` を `ProcessPoolExecutor` に変え、メインの処理を `if __name__ == "__main__":` の下に置いて、結果が同じかどうか実行して確かめましょう。
:::

:::challenge[🔥 チャレンジ]
プログラムを書きましょう：`[1, 2, ..., 20]` のリストを用意し、`ProcessPoolExecutor` で各数の平方を並列に計算し、次に `ThreadPoolExecutor` で `time.sleep(0.1)` する 20 個のタスクを実行して、それぞれにかかる時間を測ります。（`if __name__ == "__main__":` のガードを忘れずに。また、`ProcessPoolExecutor` に渡す関数はモジュールトップレベルに定義します。）
:::

:::key[🔑 用語カード]
**プロセス（process）**：独立した実行環境で、自分のメモリを持つ。**スレッド（thread）**：プロセス内の実行経路で、メモリを共有する。**GIL**：同時に 1 つのスレッドだけがバイトコードを実行できる。**競合状態**：複数のスレッドが交互に動くことで起こる誤った結果。**Lock**：一度に 1 つのスレッドだけを入れるロック。**Queue**：スレッド／プロセス間で安全にデータを渡す。**Pool**：ワーカープロセスの集まり。**`concurrent.futures`**：Executor、Future、`submit`、`map`、`as_completed`。
:::

:::quiz[🧠 小テスト 6-4]
**1. `concurrent.futures` の中で、CPU 集中の処理に向いている Executor は？**
- [x] `ProcessPoolExecutor`
- [ ] `ThreadPoolExecutor`
- [ ] `AsyncExecutor`

**2. `ex.submit(fn, x)` は何を返しますか？**
- [x] Future オブジェクト
- [ ] fn の結果
- [ ] 新しいスレッド

**3. `as_completed(futures)` の順序は？**
- [x] 完了した順序
- [ ] 投入した順序
- [ ] アルファベット順

**4. `ThreadPoolExecutor` は手動の `Thread` と比べて何がよい？**
- [x] ワーカースレッドを自動で管理し、コードがより簡単になる
- [ ] 必ず速度が速い
- [ ] GIL の制限を受けない
:::

:::tip[💡 ヒント]
タスクが少ないときは、`executor.submit(fn, arg)` で直接 Future を受け取り、`future.result()` で結果を取り出せます。`map` より柔軟です。
:::

:::exam[🏆 章末テスト：第 6 章]
**1. スレッドとプロセスの最も大きな違いは？**
- [x] スレッドはメモリを共有し、プロセスはそれぞれ独立している
- [ ] スレッドは同時に実行できない
- [ ] プロセスはあまりたくさん作れない

**2. CPU 集中の処理に使うべきものは？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `print`

**3. `t.join()` の用途は？**
- [x] スレッドの終了を待つ
- [ ] スレッドを開始する
- [ ] スレッドを停止する

**4. 競合状態はいつ起こりますか？**
- [x] 複数のスレッドが同時に同じ変数を読み書きするとき
- [ ] スレッドが 1 つだけのとき
- [ ] Queue だけを使うとき

**5. 競合状態を解決できるツールは？**
- [x] `threading.Lock`
- [ ] `time.sleep`
- [ ] `print`

**6. `multiprocessing.Pool.map` に渡す関数はどのようなものでなければなりませんか？**
- [x] モジュールの最上位にある普通の関数
- [ ] lambda
- [ ] クラスのメソッド（必ず使える）

**7. Windows で `multiprocessing` を使うとき必ず書くものは？**
- [x] `if __name__ == "__main__":`
- [ ] `input()`
- [ ] `print("start")`

**8. 子プロセスが結果を親プロセスに返すには、何が使える？**
- [x] `Queue`
- [ ] グローバル変数
- [ ] `print`

**9. `ThreadPoolExecutor.map` が返す結果の順序は？**
- [x] 入力の順序どおり
- [ ] 完了した順序どおり
- [ ] ランダム

**10. `Future.result(timeout=2)` が時間を超えるとどうなる？**
- [x] `TimeoutError` を送出する
- [ ] 0 を返す
- [ ] すべてのタスクを自動でキャンセルする

**11. スレッドではなく `asyncio` が最も向いているのはどの場合？**
- [x] 何千何万もの同時ネットワーク接続
- [ ] 大量の CPU 計算
- [ ] 小さなファイルを 1 つ読む

**12. GIL とは何の略？**
- [x] グローバルインタープリタロック
- [ ] グローバルインターフェース層
- [ ] グループネットワークロック
:::
