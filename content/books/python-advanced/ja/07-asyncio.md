---
title: 非同期プログラミング：asyncio とイベントループ
order: 7
level: 4
minutes: 32
summary: 1 つのスレッドでもたくさんの「待ち」を同時にさばける：async/await、イベントループ、Task、TaskGroup、Queue、そしてよくある落とし穴。
---

:::note[📌 この節のポイント]
プログラムがネットワークやファイル、データベースを待つとき、ただぼーっと待つより、待っている間に別のことをしたほうが得です。それが非同期（async）プログラミングです。この章は「なぜ」から始めて、`TaskGroup`、`Queue`、そして実戦の落とし穴まで一気に進みます。
:::

## 7-1 なぜ非同期が必要なのか？

レストランで注文する場面を想像してください：**同期**のやり方は、カウンターの前で料理人が作り終えるまで立って待ち、それから次の人に交代するやり方。**非同期**のやり方は、まず番号札を受け取り、呼ばれたら戻るやり方です。

コンピューターでいう「待ち」は、たいてい I/O から来ます：ネットワークリクエスト、ディスクの読み書き、データベースの問い合わせ。こうした待ちの間、CPU は実は暇をしています。

`time.sleep` で、それぞれ 1 秒かかる 3 つのタスクを模擬してみます：

```python
import time

def fetch(name):
    time.sleep(1)
    print(f"{name} done")

start = time.perf_counter()
fetch("A")
fetch("B")
fetch("C")
print(f"total: {time.perf_counter() - start:.1f}s")   # total: 3.0s
```

3 つのタスクが順番に待つので、合計 3 秒。`asyncio` に切り替えてみましょう：

```python
import asyncio

async def fetch(name):
    await asyncio.sleep(1)
    print(f"{name} done")

async def main():
    await asyncio.gather(fetch("A"), fetch("B"), fetch("C"))

asyncio.run(main())
```

今度は合計で約 1 秒しかかかりません。

ポイント：

- `async def` は**コルーチン関数（coroutine function）**を定義します。呼んでもすぐには実行されず、コルーチンオブジェクトを返します。
- `await` は「制御を手放す」場所です：この非同期操作の完了を待ちつつ、イベントループに別のことをさせます。
- `asyncio.run(...)` は**イベントループ（event loop）**を起動し、あなたのコルーチンを走らせます。
- `asyncio.gather(...)` は複数のコルーチンをまとめてキューに入れ、並行に待ちます。

:::tip[💡 小ワザ]
コルーチンの中で `time.sleep()` は絶対に使わないでください。**イベントループ全体を止めてしまいます**。眠るなら `await asyncio.sleep()` を使いましょう。
:::

:::warning[⚠️ よくある間違い]
`async def` の中でコルーチンを呼んだのに `await` を忘れると、`fetch("A")` はコルーチンオブジェクトを返すだけで、まったく実行されません。`RuntimeWarning: coroutine 'fetch' was never awaited` が出たら、これが原因です。
:::

:::example[📝 例題 1：2 つのリクエストを並行に]
**問題**：2 つのコルーチン `get_user()`、`get_orders()` を書き、それぞれ `await asyncio.sleep(1)` する。2 つを並行に実行して合計時間を計算しましょう。

**手順**：

1. `async def` で 2 つのコルーチンを定義する。
2. `main()` の中で `asyncio.gather(...)` を使って同時に待つ。
3. `time.perf_counter()` で時間を測る。

**答え**：

```python
import asyncio, time

async def get_user():
    await asyncio.sleep(1)
    return "user"

async def get_orders():
    await asyncio.sleep(1)
    return "orders"

async def main():
    start = time.perf_counter()
    user, orders = await asyncio.gather(get_user(), get_orders())
    print(user, orders, f"{time.perf_counter() - start:.1f}s")

asyncio.run(main())   # user orders 1.0s
```
:::

:::example[📝 例題 2：順番に await する場合と gather の違い]
**問題**：それぞれ 1 秒かかる 3 つのコルーチンを、「順番に await」と「`gather`」の両方で 1 回ずつ実行すると、時間はどれだけ違うでしょう？

**手順**：

1. `job(n)` コルーチンを書く：`await asyncio.sleep(1)`。
2. `for n in range(3): await job(n)` → 順番なので約 3 秒。
3. `await asyncio.gather(*(job(n) for n in range(3)))` → 並行なので約 1 秒。

**答え**：

```python
import asyncio, time

async def job(n):
    await asyncio.sleep(1)
    return n

async def main():
    start = time.perf_counter()
    for n in range(3):
        await job(n)
    print(f"順番：{time.perf_counter() - start:.1f}s")     # 約 3.0s

    start = time.perf_counter()
    await asyncio.gather(*(job(n) for n in range(3)))
    print(f"並行：{time.perf_counter() - start:.1f}s")     # 約 1.0s

asyncio.run(main())
```
:::

:::quiz[🧠 小テスト 7-1]
**1. `async def fetch():` で定義した関数を呼び出すと何が得られる？**
- [x] コルーチンオブジェクトで、まだ実行されない
- [ ] すぐに実行し終えた結果
- [ ] 新しいスレッド

**2. コルーチンの中で `time.sleep()` が使えないのはなぜ？**
- [x] イベントループ全体をブロックしてしまうから
- [ ] 1 秒しか sleep できないから
- [ ] async の中では import できないから

**3. 非同期が最も得意とする仕事はどれ？**
- [x] ネットワークやファイルを待つような I/O の待ち
- [ ] 大量の CPU 計算
- [ ] まったく待ちのない仕事

**4. `asyncio.gather(a(), b())` の戻り値は？**
- [x] 2 つのコルーチンの結果の list（渡した順）
- [ ] 最初に終わった結果
- [ ] `None`
:::

## 7-2 イベントループ、Task と落とし穴

### イベントループとは？

イベントループは「ずっと回り続けるループ」です：手元にやることリスト（コルーチン）があり、実行できるものを 1 つ選んでは動かし、`await` のところで一時停止して次へ移ります。**すべては 1 つのスレッドの上で起こる**ので、「協調的マルチタスク」と呼ばれます——いつ制御を譲るかは、プログラム自身が決めるのです。

### Task：コルーチンを本当に動かし始める

`asyncio.create_task(coro)` はコルーチンをイベントループに登録し、**バックグラウンドで実行を開始**させます：

```python
async def worker(name, seconds):
    print(f"{name} start")
    await asyncio.sleep(seconds)
    print(f"{name} done")

async def main():
    t1 = asyncio.create_task(worker("A", 2))
    t2 = asyncio.create_task(worker("B", 1))
    await asyncio.sleep(0.1)
    print("B done?", t2.done())
    await asyncio.gather(t1, t2)

asyncio.run(main())
```

### タイムアウト、キャンセル、例外

```python
async def slow():
    await asyncio.sleep(10)

async def main():
    try:
        await asyncio.wait_for(slow(), timeout=1)
    except asyncio.TimeoutError:
        print("too slow")
```

- `asyncio.wait_for(coro, timeout=...)`：時間を超えたらキャンセルします。
- `task.cancel()`：ある Task にキャンセルを要求します。キャンセルされたコルーチンは `asyncio.CancelledError` を受け取ります。
- コルーチンの中の例外は、あなたがそれを `await` したときに外へ出ます——だから処理を忘れないでください。

### よくある落とし穴

1. **ブロッキング呼び出し**：イベントループの中で CPU を集中的に使う処理（大きなループの計算など）を直接すると、ループ全体が止まってしまいます。`asyncio.to_thread()` に任せても効果はありません。スレッドは依然として GIL の制限を受けるからです。CPU を集中的に使う仕事は `multiprocessing` や `ProcessPoolExecutor` に任せましょう。
2. **await の忘れ**：前の節を参照。
3. **Task を同時に走らせすぎる**：`asyncio.Semaphore` で同時実行数を制限しましょう。

```python
sem = asyncio.Semaphore(10)

async def limited(i):
    async with sem:
        await asyncio.sleep(0.1)
```

:::tip[💡 小ワザ]
デバッグのときは `asyncio.run(main(), debug=True)` を有効にしましょう。どのコルーチンが長く走りすぎたか、await を忘れられたかを教えてくれます。
:::

:::warning[⚠️ よくある間違い]
「コルーチン関数」と「コルーチンオブジェクト」を混同すること：`asyncio.gather(fetch("A"), fetch("B"))` は正しい書き方です（呼び出すとコルーチンオブジェクトが得られる）。`asyncio.gather(fetch, fetch)` と書くと `TypeError` になります。
:::

:::example[📝 例題 1：3 ページを同時にダウンロードする]
**問題**：`aiohttp`（イメージ）で 3 つの URL を同時に取得し、同時実行は最大 2 つに制限しましょう。

**手順**：

1. `Semaphore(2)` を作る。
2. 各リクエストを `async with sem:` の中で `await session.get(url)` する。
3. `asyncio.gather` で結果を集める。

**答え**：

```python
import asyncio, aiohttp

async def fetch(session, sem, url):
    async with sem:
        async with session.get(url) as resp:
            return await resp.text()

async def main(urls):
    sem = asyncio.Semaphore(2)
    async with aiohttp.ClientSession() as session:
        pages = await asyncio.gather(*(fetch(session, sem, u) for u in urls))
    return pages

# asyncio.run(main(["https://example.com", "..."]))
```
:::

:::example[📝 例題 2：Task の done() と result()]
**問題**：`create_task` を作り、完了する前と後に 1 回ずつ `task.done()` を呼び、完了後は `task.result()` で値を取り出しましょう。

**手順**：

1. `async def quick(): await asyncio.sleep(0.1); return 42`。
2. `t = asyncio.create_task(quick())`。
3. すぐに `t.done()` を確認 → False；`await t` の後で `t.result()` → 42。

**答え**：

```python
import asyncio

async def quick():
    await asyncio.sleep(0.1)
    return 42

async def main():
    t = asyncio.create_task(quick())
    print(t.done())       # False
    await t
    print(t.done())       # True
    print(t.result())     # 42

asyncio.run(main())
```
:::

:::try[🧪 やってみよう]
0.5 秒ごとに数字を出力するコルーチン `tick(n)` を書き、3 回実行しましょう。同時に `create_task` で別の `tock(3)` を起動し、交互に出力される様子を観察しましょう。
:::

:::quiz[🧠 小テスト 7-2]
**1. `asyncio.create_task(coro)` は何をする？**
- [x] コルーチンをイベントループに登録し、バックグラウンドで実行を始めさせる
- [ ] すぐに同期的に実行し終える
- [ ] 新しい OS のスレッドを作る

**2. イベントループの中に置くのに最も向かない仕事は？**
- [x] 長時間の CPU 計算
- [ ] ネットワークの応答を待つ
- [ ] ファイルの読み込みを待つ

**3. `asyncio.wait_for(coro, timeout=1)` の役割は？**
- [x] 1 秒を超えたらこのコルーチンをキャンセルする
- [ ] コルーチンを強制的に 1 秒眠らせる
- [ ] コルーチンを 1 回繰り返し実行する

**4. `task.done()` が True を返すのはいつ？**
- [x] Task が完了した、キャンセルされた、または例外が起きたとき
- [ ] 成功して完了したときだけ
- [ ] 常に False
:::

## 7-3 非同期の上流と下流：async with、async for、TaskGroup

### async with：非同期のリソース管理

ファイルやネットワーク接続のように「使い終わったら閉じる」リソースは、非同期の世界では `async with` を使います：

```python
async def fetch_page(url):
    async with aiohttp.ClientSession() as session:      # 抜けるとき自動で閉じる
        async with session.get(url) as resp:
            return await resp.text()
```

自分で非同期のコンテキストマネージャを書くには、`@asynccontextmanager` を使えます：

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def timed():
    import time
    start = time.perf_counter()
    yield
    print(f"{time.perf_counter() - start:.2f} 秒経過")
```

### async for と非同期ジェネレータ

普通のジェネレータは `yield` を使います。非同期ジェネレータは `async def` ＋ `yield` で書き、走査するときは `async` を付けます：

```python
async def ticker(n):
    for i in range(n):
        await asyncio.sleep(0.5)
        yield i

async def main():
    async for x in ticker(3):
        print(x)      # 0.5 秒ごとに 0、1、2 を出力
```

### TaskGroup：構造化された並行（Python 3.11+）

`asyncio.gather` はよく使われますが、1 つの欠点があります：タスクの 1 つが失敗しても、他のタスクが自動で止まらないことです。`TaskGroup` はこの問題を解決します：

```python
async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(worker("A", 2))
        t2 = tg.create_task(worker("B", 1))
    # with ブロックを抜けるとき、すべての Task が完了している
    print(t1.result(), t2.result())
```

- `async with` を抜けるとき、TaskGroup は**すべての Task の完了を待ちます**。
- 1 つの Task が例外を投げただけで、TaskGroup は**他の Task をキャンセル**し、エラーを `ExceptionGroup` に包んで送出します。
- たくさんの `create_task` を手で管理するより、ずっと安全です。

### asyncio.Queue：生産者と消費者

たくさんのコルーチンが「互いにものを渡す」ときは、`asyncio.Queue` を使います：

```python
import asyncio

async def producer(q):
    for i in range(3):
        await asyncio.sleep(0.1)
        await q.put(i)
    await q.put(None)             # 終了シグナル

async def consumer(q):
    while True:
        item = await q.get()
        if item is None:
            break
        print("受け取った", item)

async def main():
    q = asyncio.Queue()
    await asyncio.gather(producer(q), consumer(q))

asyncio.run(main())
```

:::tip[💡 小ワザ]
`async with` と `with`、`async for` と `for` の違いは、「非同期の待ち」があるかどうかだけです。`async` を見かけたら、「ここで制御を手放すかもしれない」という意味です。
:::

:::warning[⚠️ よくある間違い]
`asyncio.Queue.get()` は、キューが空のときずっと待ち続けます。`asyncio.wait_for(q.get(), timeout=...)` を使うか、例のように「終了シグナル」を送ることを忘れないでください。
:::

:::example[📝 例題 1：非同期ジェネレータでデータを生成する]
**問題**：非同期ジェネレータ `arange(start, stop)` を書き、各要素の間で `await asyncio.sleep(0.01)` し、`async for` で 0 から 4 までを合計しましょう。

**手順**：

1. `async def arange(start, stop):` で `for i in range(start, stop): await asyncio.sleep(0.01); yield i`。
2. `main()` の中で `async for x in arange(0, 5): total += x`。
3. `total` を出力する（10 になるはず）。

**答え**：

```python
import asyncio

async def arange(start, stop):
    for i in range(start, stop):
        await asyncio.sleep(0.01)
        yield i

async def main():
    total = 0
    async for x in arange(0, 5):
        total += x
    print(total)      # 10

asyncio.run(main())
```
:::

:::example[📝 例題 2：TaskGroup で 3 つのタスクを同時に走らせる]
**問題**：`asyncio.TaskGroup` で 3 つの `worker` を同時に実行し、それらの戻り値を集めましょう。

**手順**：

1. `async with asyncio.TaskGroup() as tg:`。
2. `tg.create_task(worker(i))` でタスクを作る。
3. `with` を抜けた後、`.result()` で結果を取り出す。

**答え**：

```python
import asyncio

async def worker(n):
    await asyncio.sleep(0.5)
    return n * 10

async def main():
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(worker(i)) for i in range(3)]
    print([t.result() for t in tasks])     # [0, 10, 20]

asyncio.run(main())
```
:::

:::try[🧪 やってみよう]
`asyncio.Queue` で生産者（0.1 秒ごとに数字 0–4 を 1 つずつ入れる）と消費者（数字を出力する）を書きましょう。
:::

:::quiz[🧠 小テスト 7-3]
**1. 非同期ジェネレータを走査するには何を使う？**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**2. 非同期のコンテキストマネージャに入るにはどのキーワードを使う？**
- [x] `async with`
- [ ] `with`
- [ ] `await with`

**3. `TaskGroup` の中で 1 つの Task が失敗するとどうなる？**
- [x] 他の Task をキャンセルし、エラーを送出する
- [ ] エラーを無視して実行を続ける
- [ ] エラーをファイルに保存する
:::

## 7-4 実戦：限界、タイムアウト、例外処理

### I/O 集中 vs CPU 集中

| 種類 | 例 | 向いているツール |
| --- | --- | --- |
| **I/O 集中**（ずっと待っている） | ネットワークリクエスト、ファイル読み込み、データベース照会 | `asyncio` |
| **CPU 集中**（ずっと計算している） | 画像処理、大量の数学計算 | `multiprocessing`、`concurrent.futures.ProcessPoolExecutor` |

イベントループの中に CPU 集中的な仕事を置くと、すべてのコルーチンが一緒に止まってしまいます。その場合は `ProcessPoolExecutor` や `multiprocessing` を使って別のプロセスに仕事を任せましょう（スレッドは GIL の制限を受けるので、`asyncio.to_thread()` では解決しません）。逆に、「async に対応していないブロッキング I/O 関数」（下の `time.sleep` など）であれば、`asyncio.to_thread()` でスレッドに投げてよく、待っている間もイベントループは他のコルーチンを実行できます：

```python
import asyncio, time

def blocking_io():
    time.sleep(1)
    return "done"

async def main():
    result = await asyncio.to_thread(blocking_io)
    print(result)

asyncio.run(main())
```

### タイムアウト：asyncio.timeout（Python 3.11+）

```python
import asyncio

async def main():
    try:
        async with asyncio.timeout(1):
            await asyncio.sleep(10)
    except TimeoutError:
        print("1 秒を超えたので、あきらめます")

asyncio.run(main())
```

古い Python では `asyncio.wait_for(coro, timeout=1)` を使えます。

### 一部が失敗したらどうする？

`asyncio.gather(..., return_exceptions=True)` は、1 つのタスクが失敗したからといって全体が吹き飛ぶことはなく、例外オブジェクトを結果のリストに入れてくれます：

```python
import asyncio

async def fail():
    raise ValueError("壊れました")

async def main():
    results = await asyncio.gather(fail(), asyncio.sleep(0.1, result=1),
                                   return_exceptions=True)
    print(results)   # [ValueError('壊れました'), 1]

asyncio.run(main())
```

### リトライ：自分で小さなツールを包む

```python
import asyncio

async def retry(coro_func, attempts=3, delay=0.5):
    for i in range(attempts):
        try:
            return await coro_func()
        except Exception as e:
            print(f"{i + 1} 回目の失敗：{e}")
            if i < attempts - 1:
                await asyncio.sleep(delay)
    raise RuntimeError("リトライ回数を使い切りました")
```

:::tip[💡 小ワザ]
非同期プログラムを書くときは、自分に問いかけてください：「このコルーチンが待っている間、イベントループに別のやることはある？」 もし無いなら、非同期にしても速くなりません。
:::

:::warning[⚠️ よくある間違い]
`asyncio.CancelledError` は `Exception` ではなく `BaseException` を継承しています。`except Exception:` と書けばキャンセルのシグナルを誤って捕まえることはありません。しかし `except BaseException:` や単独の `except:` と書くと、「キャンセル」まで飲み込んでしまい、Task が正常に終われなくなります。
:::

:::example[📝 例題 1：to_thread でブロッキング関数を走らせる]
**問題**：`time.sleep(1)` というブロッキング関数があります。`asyncio.to_thread` を使って、待っている間にイベントループを止めないようにし、3 つ同時に走らせて合計時間を計算しましょう。

**手順**：

1. `def blocking(name): time.sleep(1); return name`。
2. `asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))`。
3. 時間を測る（約 1 秒）。

**答え**：

```python
import asyncio, time

def blocking(name):
    time.sleep(1)
    return name

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))
    print(results, f"{time.perf_counter() - start:.1f}s")   # ['A', 'B', 'C'] 約 1.0s

asyncio.run(main())
```
:::

:::example[📝 例題 2：一部の失敗]
**問題**：2 つのコルーチンがあり、1 つは成功して 1 を返し、もう 1 つは `ValueError` を送出します。`gather(return_exceptions=True)` で結果を集めましょう。

**手順**：

1. `1` を返す `ok()` を書く。
2. `ValueError("x")` を送出する `bad()` を書く。
3. `await asyncio.gather(ok(), bad(), return_exceptions=True)`。

**答え**：

```python
import asyncio

async def ok():
    return 1

async def bad():
    raise ValueError("x")

async def main():
    results = await asyncio.gather(ok(), bad(), return_exceptions=True)
    print(results)    # [1, ValueError('x')]

asyncio.run(main())
```
:::

:::try[🧪 やってみよう]
`retry` 関数を書き換えて、3 回とも失敗したときに例外を送出するのではなく「あきらめます」と出力するようにしましょう。
:::

:::challenge[🔥 チャレンジ]
asyncio のパッケージを一切使わず、**ミニイベントループ**を書きましょう：キューと簡単な `loop.run_until_complete(coro)` を用意し、複数のコルーチンを順番に実行し、`await` のところで切り替えられるようにします。
:::

:::key[🔑 用語カード]
**コルーチン（coroutine）**：`async def` で定義した関数。**イベントループ**：1 つのスレッドの上でコルーチンを順番に実行するループ。**Task**：イベントループに登録されたコルーチン。**Semaphore**：同時に実行できる数を制限する。**`TaskGroup`**：構造化された並行のためのツール。**`asyncio.Queue`**：コルーチン同士でデータを渡す。**`async with`／`async for`**：非同期の with／for。
:::

:::quiz[🧠 小テスト 7-4]
**1. CPU 集中的な仕事には何を使うべき？**
- [x] `multiprocessing` や複数のプロセス
- [ ] イベントループの中で直接計算する
- [ ] `asyncio.sleep`

**2. `asyncio.to_thread()` の目的は？**
- [x] ブロッキングな関数をスレッドに投げ、イベントループを止めない
- [ ] 新しい Python インタプリタを開く
- [ ] CPU 計算を速くする

**3. `gather(..., return_exceptions=True)` は失敗したタスクに出会うと？**
- [x] 例外オブジェクトを結果のリストに入れ、他のタスクを中断しない
- [ ] すぐにすべてのタスクをキャンセルする
- [ ] エラーを無視して None を返す
:::

:::tip[💡 ヒント]
複数のコルーチンを同時に実行するには、`asyncio.create_task()` でタスクを作成して（すぐに実行が始まります）、`await asyncio.gather(...)` ですべてが完了するのを待ちます。
:::

:::exam[🏆 章末テスト：第 7 章]
**1. `await` の役割は？**
- [x] 非同期操作の完了を待ちつつ、イベントループに制御を譲る
- [ ] パソコン全体を一時停止させる
- [ ] 新しいスレッドを開く

**2. `asyncio.run(main())` で何が起こる？**
- [x] イベントループを作り、`main()` コルーチンを実行する
- [ ] `main` の文法だけチェックする
- [ ] `main` をスレッドにする

**3. それぞれ 1 秒待つ 3 つのコルーチンを `asyncio.gather` で実行すると、およそどれくらいかかる？**
- [x] 1 秒
- [ ] 3 秒
- [ ] 0 秒

**4. 同時に実行するタスクの数を制限したいときは？**
- [x] `asyncio.Semaphore`
- [ ] `asyncio.sleep`
- [ ] `time.sleep`

**5. コルーチンの中で CPU 集中的な計算をする正しい方法は？**
- [x] `ProcessPoolExecutor` か `multiprocessing` に任せる
- [ ] `while` ループでそのまま回す
- [ ] `time.sleep(0)` で速くする

**6. `await asyncio.sleep(1)` と `time.sleep(1)` の違いは？**
- [x] 前者はイベントループに他のコルーチンを動かさせ、後者はブロックする
- [ ] まったく同じ
- [ ] 前者のほうが 1 秒遅い

**7. `asyncio.create_task()` が作るのは？**
- [x] イベントループに登録された Task
- [ ] 新しいスレッド
- [ ] 新しいプロセス

**8. 非同期ジェネレータを走査するにはどの構文を使う？**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**9. Python 3.11+ の `TaskGroup` の特徴は？**
- [x] 1 つの Task が失敗すると他の Task をキャンセルする
- [ ] 時間を計るときにしか使えない
- [ ] `async with` は必要ない

**10. `asyncio.timeout(1)` とは？**
- [x] 1 秒を超えたらキャンセルする非同期コンテキストマネージャ
- [ ] プログラムを 1 秒眠らせる関数
- [ ] 1 秒ごとに実行するスケジューラ

**11. `await asyncio.sleep(0.1, result=1)` の結果は？**
- [x] 0.1 秒待ってから 1 を返す
- [ ] すぐに None を返す
- [ ] TypeError になる

**12. 次のうち「I/O 集中」の仕事は？**
- [x] ネットワーク API を呼び出して応答を待つ
- [ ] 円周率を小数点以下 10 万桁まで計算する
- [ ] 大きな画像を圧縮する
:::
