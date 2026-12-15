---
title: 非同期プログラミング：asyncio とイベントループ
order: 5
level: 4
minutes: 28
summary: 1 つのスレッドで同時にたくさんの「待ち」をさばく：async/await、イベントループ、Task、そして落とし穴。
---

:::note[📌 この節のポイント]
ネットワークやファイル、データベースを「待つ」とき、ぼーっと待つより、待っている間に別のことをしたほうが得です。それが非同期（async）プログラミングです。
:::

## 5-1 なぜ非同期が必要か？

レストランで注文する場面を想像してください。**同期**のやり方は、カウンターの前で料理ができるまで立って待ち、それから次の人へ。**非同期**のやり方は、まず番号札を受け取り、呼ばれたら戻る、というもの。

コンピューターでの「待ち」は、たいてい I/O から来ます。ネットワーク要求、ディスクの読み書き、データベースの問い合わせなどです。待っている間、CPU は実は暇をしています。

`time.sleep` で、それぞれ 1 秒かかる 3 つのタスクを模擬してみます。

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

3 つのタスクが順番に待つので、合計 3 秒。では `asyncio` に切り替えます。

```python
import asyncio

async def fetch(name):
    await asyncio.sleep(1)
    print(f"{name} done")

async def main():
    await asyncio.gather(fetch("A"), fetch("B"), fetch("C"))

asyncio.run(main())
```

今度は合計約 1 秒で終わります。

ポイント：

- `async def` は**コルーチン関数（coroutine function）**を定義します。呼び出してもすぐには実行されず、コルーチンオブジェクトが返ります。
- `await` は「制御を手放す」場所：この非同期操作を待ちつつ、イベントループに別のことをさせる。
- `asyncio.run(...)` は**イベントループ（event loop）**を起動し、あなたのコルーチンを走らせます。
- `asyncio.gather(...)` は複数のコルーチンをまとめて待ちます。

:::tip[💡 小ワザ]
コルーチンの中で `time.sleep()` は絶対に使いません。**イベントループ全体を止めてしまう**からです。寝るなら `await asyncio.sleep()`。
:::

:::warning[⚠️ よくある間違い]
`async def` の中でコルーチンを呼んだのに `await` を忘れると、`fetch("A")` はコルーチンオブジェクトを返すだけで実行されません。`RuntimeWarning: coroutine 'fetch' was never awaited` が出たらこれが原因です。
:::

:::example[📝 例題 1：2 つのリクエストを並行に]
**問題**：`get_user()` と `get_orders()` という 2 つのコルーチンを作り、それぞれ `await asyncio.sleep(1)` する。2 つを並行に実行して合計時間を測りましょう。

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

:::quiz[🧠 小テスト 5-1]
**1. `async def fetch():` で定義した関数を呼ぶと何が得られる？**
- [x] まだ実行されていないコルーチンオブジェクト
- [ ] 実行し終えた結果
- [ ] 新しいスレッド

**2. コルーチンの中で `time.sleep()` が使えないのはなぜ？**
- [x] イベントループ全体をブロックしてしまうから
- [ ] 1 秒しか sleep できないから
- [ ] async の中では import できないから
:::

## 5-2 イベントループ、Task、そして落とし穴

### イベントループとは？

イベントループは「回り続けるループ」です。手元にやることリスト（コルーチン）があり、実行できるものを 1 つ選んで走らせ、`await` に来たら一時停止して次へ移ります。**すべてが 1 つのスレッドで起きる**ので「協調的マルチタスク」と呼ばれます。いつ制御を譲るかは、プログラム自身が決めるのです。

### Task：コルーチンを本当に走らせる

`asyncio.create_task(coro)` はコルーチンをイベントループに登録し、**バックグラウンドで実行を始めさせます**。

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

### タイムアウト・キャンセル・例外

```python
async def slow():
    await asyncio.sleep(10)

async def main():
    try:
        await asyncio.wait_for(slow(), timeout=1)
    except asyncio.TimeoutError:
        print("too slow")
```

- `asyncio.wait_for(coro, timeout=...)`：時間を超えたらキャンセル。
- `task.cancel()`：Task にキャンセルを要求。キャンセルされたコルーチンは `asyncio.CancelledError` を受け取ります。
- コルーチン内の例外は、それを `await` したときに外へ出ます。だから処理を忘れないこと。

### よくある落とし穴

1. **ブロッキング呼び出し**：イベントループの中で CPU を使い切る処理（大きなループ計算など）をすると、ループ全体が止まります。CPU 中心の仕事は `asyncio.to_thread()` や `multiprocessing` に任せましょう。
2. **await の忘れ**：前の節を参照。
3. **Task を同時に走らせすぎる**：`asyncio.Semaphore` で同時数を制限します。

```python
sem = asyncio.Semaphore(10)

async def limited(i):
    async with sem:
        await asyncio.sleep(0.1)
```

:::tip[💡 小ワザ]
デバッグ中は `asyncio.run(main(), debug=True)` を。長く走りすぎたコルーチンや await されなかったコルーチンを教えてくれます。
:::

:::warning[⚠️ よくある間違い]
「コルーチン関数」と「コルーチンオブジェクト」を混同する：`asyncio.gather(fetch("A"), fetch("B"))` は正しい（呼び出してコルーチンオブジェクトを得る）。`asyncio.gather(fetch, fetch)` と書くと `TypeError` になります。
:::

:::example[📝 例題 2：3 ページを同時にダウンロード]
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

:::try[🧪 やってみよう]
0.5 秒ごとに数字を表示するコルーチン `tick(n)` を 3 回分書きます。同時に `create_task` で `tock(3)` を起動し、交互に出力される様子を観察しましょう。
:::

:::challenge[🔥 チャレンジ]
asyncio のライブラリを一切使わず、**ミニイベントループ**を書いてみましょう。キューと簡単な `loop.run_until_complete(coro)` を作り、複数のコルーチンを `await` で切り替えながら実行します。
:::

:::key[🔑 用語カード]
**コルーチン**：`async def` で定義した関数。**イベントループ**：1 つのスレッド上でコルーチンを順に実行するループ。**Task**：イベントループに登録されたコルーチン。**Semaphore**：同時実行数を制限する仕組み。
:::

:::quiz[🧠 小テスト 5-2]
**1. `asyncio.create_task(coro)` は何をする？**
- [x] コルーチンをイベントループに登録し、バックグラウンドで実行を始める
- [ ] すぐに同期実行して終わる
- [ ] 新しい OS スレッドを作る

**2. イベントループに向かない仕事は？**
- [x] 長時間の CPU 計算
- [ ] ネットワークの応答待ち
- [ ] ファイルの読み込み待ち
:::

:::exam[🏆 章末テスト：第 5 章]
**1. `await` の役割は？**
- [x] 非同期操作を待ちつつ、イベントループに制御を譲る
- [ ] パソコン全体を一時停止させる
- [ ] 新しいスレッドを開く

**2. `asyncio.run(main())` で起こることは？**
- [x] イベントループを作り、`main()` コルーチンを実行する
- [ ] `main` の文法だけチェックする
- [ ] `main` をスレッドにする

**3. それぞれ 1 秒待つ 3 つのコルーチンを `asyncio.gather` で実行すると、だいたい何秒？**
- [x] 1 秒
- [ ] 3 秒
- [ ] 0 秒

**4. 同時に走るタスク数を制限するには？**
- [x] `asyncio.Semaphore`
- [ ] `asyncio.sleep`
- [ ] `time.sleep`

**5. コルーチンの中で CPU 中心の計算をする正しい方法は？**
- [x] `asyncio.to_thread()` や `multiprocessing` に任せる
- [ ] `while` ループでそのまま回す
- [ ] `time.sleep(0)` で速くする

**6. `await asyncio.sleep(1)` と `time.sleep(1)` の違いは？**
- [x] 前者はイベントループに他のコルーチンを動かさせる、後者はブロックする
- [ ] まったく同じ
- [ ] 前者のほうが 1 秒遅い
:::
