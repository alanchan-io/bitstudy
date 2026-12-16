---
title: 非同步程式設計：asyncio 與事件迴圈
order: 7
level: 4
minutes: 32
summary: 單執行緒也能同時等很多事：async/await、事件迴圈、Task、TaskGroup、Queue 與常見陷阱。
---

:::note[📌 本章重點]
當程式要等網路、等檔案、等資料庫時，與其空等，不如在等待時去做別的事。這就是非同步（async）程式設計。這一章從「為什麼」開始，一路走到 `TaskGroup`、`Queue` 與實戰陷阱。
:::

## 7-1 為什麼需要非同步？

想像你在一家餐廳點餐：**同步**的做法是站在櫃台前等廚師完成，才換下一位；**非同步**的做法是先拿號碼牌，等叫號時再回來。

在電腦裡，「等待」通常來自 I/O：網路請求、磁碟讀寫、資料庫查詢。這些等待期間，CPU 事實上是閒著的。

用 `time.sleep` 模擬三個各需要 1 秒的任務：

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

三個任務排隊等，總共 3 秒。改用 `asyncio`：

```python
import asyncio

async def fetch(name):
    await asyncio.sleep(1)
    print(f"{name} done")

async def main():
    await asyncio.gather(fetch("A"), fetch("B"), fetch("C"))

asyncio.run(main())
```

現在總共只要約 1 秒。

重點：

- `async def` 定義一個**協程函式（coroutine function）**；呼叫它不會馬上執行，而是回傳一個協程物件。
- `await` 是「讓出控制權」的地方：等這個非同步操作完成，同時讓事件迴圈去跑別的事。
- `asyncio.run(...)` 啟動**事件迴圈（event loop）**，開始跑你的協程。
- `asyncio.gather(...)` 把多個協程一起排進佇列，並行等待。

:::tip[💡 小技巧]
在協程裡務必不要用 `time.sleep()`，它會**卡住整個事件迴圈**。要睡就用 `await asyncio.sleep()`。
:::

:::warning[⚠️ 常見錯誤]
在 `async def` 裡面呼叫一個協程卻忘記 `await`：`fetch("A")` 只會回傳協程物件，根本不會執行。看到 `RuntimeWarning: coroutine 'fetch' was never awaited` 就是這個問題。
:::

:::example[📝 例題 1：兩個請求並行]
**題目**：寫兩個協程 `get_user()`、`get_orders()`，各 `await asyncio.sleep(1)`，讓它們並行執行並計算總時間。

**步驟**：

1. 用 `async def` 定義兩個協程。
2. 在 `main()` 裡用 `asyncio.gather(...)` 同時等待。
3. 用 `time.perf_counter()` 量時間。

**解答**：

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

:::example[📝 例題 2：依序 await 與 gather 的差別]
**題目**：三個各要 1 秒的協程，用「依序 await」和「`gather`」各跑一次，時間差多少？

**步驟**：

1. 寫一個 `job(n)` 協程：`await asyncio.sleep(1)`。
2. 用 `for n in range(3): await job(n)` → 依序，約 3 秒。
3. 用 `await asyncio.gather(*(job(n) for n in range(3)))` → 並行，約 1 秒。

**解答**：

```python
import asyncio, time

async def job(n):
    await asyncio.sleep(1)
    return n

async def main():
    start = time.perf_counter()
    for n in range(3):
        await job(n)
    print(f"依序：{time.perf_counter() - start:.1f}s")     # 約 3.0s

    start = time.perf_counter()
    await asyncio.gather(*(job(n) for n in range(3)))
    print(f"並行：{time.perf_counter() - start:.1f}s")     # 約 1.0s

asyncio.run(main())
```
:::

:::quiz[🧠 小測 7-1]
**1. 呼叫 `async def fetch():` 定義的函式會得到什麼？**
- [x] 一個協程物件，還不會執行
- [ ] 直接執行完的結果
- [ ] 一個新的執行緒

**2. 在協程中為何不能用 `time.sleep()`？**
- [x] 它會阻塞整個事件迴圈
- [ ] 它只能 sleep 1 秒
- [ ] 它不能在 async 裡 import

**3. 非同步最適合處理哪一種工作？**
- [x] 等網路、等檔案這種 I/O 等待
- [ ] 大量 CPU 計算
- [ ] 完全不需要等待的工作

**4. `asyncio.gather(a(), b())` 的回傳值是什麼？**
- [x] 兩個協程結果的 list（依傳入順序）
- [ ] 第一個完成的結果
- [ ] `None`
:::

## 7-2 事件迴圈、Task 與陷阱

### 事件迴圈是什麼？

事件迴圈是一個「一直轉的迴圈」：它手上有一份待辦清單（協程），每次挑一件可以執行的，跑到 `await` 就暫停、換下一件。**整件事都在同一個執行緒上發生**，所以叫「協作式多工」——由程式自己決定什麼時候讓出。

### Task：讓協程真的開始跑

`asyncio.create_task(coro)` 會把協程排進事件迴圈，讓它**在背景開始執行**：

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

### 逾時、取消與例外

```python
async def slow():
    await asyncio.sleep(10)

async def main():
    try:
        await asyncio.wait_for(slow(), timeout=1)
    except asyncio.TimeoutError:
        print("too slow")
```

- `asyncio.wait_for(coro, timeout=...)`：超過時間就取消。
- `task.cancel()`：要求取消某個 Task；被取消的協程會收到 `asyncio.CancelledError`。
- 協程裡的例外會在你 `await` 它時傳出來——所以不要忘記處理。

### 常見陷阱

1. **阻塞呼叫**：在事件迴圈裡直接做 CPU 密集的事（例如大迴圈計算），整條迴圈都會卡住；丟給 `asyncio.to_thread()` 也幫不上忙，因為執行緒仍受 GIL 限制。CPU 密集的工作應該交給 `multiprocessing` 或 `ProcessPoolExecutor`。
2. **忘記 await**：見上節。
3. **太多 Task 同時跑**：用 `asyncio.Semaphore` 限制同時數量。

```python
sem = asyncio.Semaphore(10)

async def limited(i):
    async with sem:
        await asyncio.sleep(0.1)
```

:::tip[💡 小技巧]
除錯時打開 `asyncio.run(main(), debug=True)`，它會告訴你有哪些協程跑得太久、被忘記 await。
:::

:::warning[⚠️ 常見錯誤]
把「協程函式」和「協程物件」混淆：`asyncio.gather(fetch("A"), fetch("B"))` 是對的（呼叫後得到協程物件）；寫成 `asyncio.gather(fetch, fetch)` 就會出現 `TypeError`。
:::

:::example[📝 例題 1：同時下載三頁]
**題目**：用 `aiohttp`（示意）同時抓三個網址，並限制最多 2 個同時進行。

**步驟**：

1. 建立 `Semaphore(2)`。
2. 每個請求都在 `async with sem:` 裡 `await session.get(url)`。
3. 用 `asyncio.gather` 收集結果。

**解答**：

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

:::example[📝 例題 2：Task 的 done() 與 result()]
**題目**：建立一個 `create_task`，在它完成前後各呼叫一次 `task.done()`，完成後用 `task.result()` 取值。

**步驟**：

1. `async def quick(): await asyncio.sleep(0.1); return 42`。
2. `t = asyncio.create_task(quick())`。
3. 立刻檢查 `t.done()` → False；`await t` 之後 `t.result()` → 42。

**解答**：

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

:::try[🧪 試試看]
寫一個協程 `tick(n)`，每 0.5 秒印一次數字，執行 3 次；同時用 `create_task` 啟動另一個 `tock(3)`，觀察它們交錯輸出。
:::

:::quiz[🧠 小測 7-2]
**1. `asyncio.create_task(coro)` 做什麼？**
- [x] 把協程排進事件迴圈，開始在背景執行
- [ ] 立刻同步執行完畢
- [ ] 建立新的作業系統執行緒

**2. 哪一種工作最不適合放在事件迴圈裡？**
- [x] 長時間的 CPU 計算
- [ ] 等網路回應
- [ ] 等檔案讀取

**3. `asyncio.wait_for(coro, timeout=1)` 的作用是？**
- [x] 超過 1 秒就取消這個協程
- [ ] 強制讓協程睡 1 秒
- [ ] 把協程重複執行 1 次

**4. `task.done()` 什麼時候回傳 True？**
- [x] Task 完成、被取消或發生例外時
- [ ] 只有在成功完成時
- [ ] 永遠是 False
:::

## 7-3 非同步的上下游：async with、async for 與 TaskGroup

### async with：非同步的資源管理

像檔案、網路連線這種「用完要關閉」的資源，在非同步世界要用 `async with`：

```python
async def fetch_page(url):
    async with aiohttp.ClientSession() as session:      # 離開時自動關閉
        async with session.get(url) as resp:
            return await resp.text()
```

要自己寫一個非同步的 context manager，可以用 `@asynccontextmanager`：

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def timed():
    import time
    start = time.perf_counter()
    yield
    print(f"經過 {time.perf_counter() - start:.2f} 秒")
```

### async for 與非同步生成器

一般的生成器用 `yield`；非同步生成器用 `async def` ＋ `yield`，走訪時要加 `async`：

```python
async def ticker(n):
    for i in range(n):
        await asyncio.sleep(0.5)
        yield i

async def main():
    async for x in ticker(3):
        print(x)      # 每隔 0.5 秒印出 0、1、2
```

### TaskGroup：結構化的並行（Python 3.11+）

`asyncio.gather` 很常用，但有一個缺點：其中一個任務失敗時，其他任務不會自動停下來。`TaskGroup` 解決了這個問題：

```python
async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(worker("A", 2))
        t2 = tg.create_task(worker("B", 1))
    # 離開 with 區塊時，所有 Task 都已完成
    print(t1.result(), t2.result())
```

- 離開 `async with` 時，TaskGroup 會**等待所有 Task 完成**。
- 只要有一個 Task 丟出例外，TaskGroup 會**取消其他 Task**，並把錯誤包成 `ExceptionGroup` 拋出。
- 比手動管理一堆 `create_task` 安全得多。

### asyncio.Queue：生產者與消費者

當很多協程要「互相傳遞資料」時，用 `asyncio.Queue`：

```python
import asyncio

async def producer(q):
    for i in range(3):
        await asyncio.sleep(0.1)
        await q.put(i)
    await q.put(None)             # 結束訊號

async def consumer(q):
    while True:
        item = await q.get()
        if item is None:
            break
        print("拿到", item)

async def main():
    q = asyncio.Queue()
    await asyncio.gather(producer(q), consumer(q))

asyncio.run(main())
```

:::tip[💡 小技巧]
`async with` 和 `with`、`async for` 和 `for` 的差別，只在於裡面有沒有「非同步的等待」。看到 `async` 就代表「這裡可能會讓出控制權」。
:::

:::warning[⚠️ 常見錯誤]
`asyncio.Queue.get()` 在佇列是空的時候會一直等下去。請記得用 `asyncio.wait_for(q.get(), timeout=...)`，或像範例一樣送一個「結束訊號」。
:::

:::example[📝 例題 1：用非同步生成器產生資料]
**題目**：寫一個非同步生成器 `arange(start, stop)`，每一筆之間 `await asyncio.sleep(0.01)`，再用 `async for` 加總 0 到 4。

**步驟**：

1. `async def arange(start, stop):` 用 `for i in range(start, stop): await asyncio.sleep(0.01); yield i`。
2. 在 `main()` 裡 `async for x in arange(0, 5): total += x`。
3. 印出 `total`（應為 10）。

**解答**：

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

:::example[📝 例題 2：用 TaskGroup 同時跑三個任務]
**題目**：用 `asyncio.TaskGroup` 同時執行三個 `worker`，並收集它們的回傳值。

**步驟**：

1. `async with asyncio.TaskGroup() as tg:`。
2. 用 `tg.create_task(worker(i))` 建立任務。
3. 離開 `with` 後，用 `.result()` 取出結果。

**解答**：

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

:::try[🧪 試試看]
用 `asyncio.Queue` 寫一個生產者（每 0.1 秒放入一個數字 0–4）和一個消費者（把數字印出來）。
:::

:::quiz[🧠 小測 7-3]
**1. 要走訪非同步生成器，要使用？**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**2. 非同步的 context manager 要用哪個關鍵字進入？**
- [x] `async with`
- [ ] `with`
- [ ] `await with`

**3. 當 `TaskGroup` 裡有一個 Task 失敗時，會怎樣？**
- [x] 取消其他 Task 並拋出錯誤
- [ ] 忽略錯誤繼續跑
- [ ] 把錯誤存到檔案
:::

## 7-4 實戰：界限、逾時與例外處理

### I/O 密集 vs CPU 密集

| 類型 | 例子 | 適合的工具 |
| --- | --- | --- |
| **I/O 密集**（一直在等） | 網路請求、讀檔、查資料庫 | `asyncio` |
| **CPU 密集**（一直在算） | 影像處理、大量數學運算 | `multiprocessing`、`concurrent.futures.ProcessPoolExecutor` |

在事件迴圈裡放 CPU 密集的工作，會讓所有協程一起卡住；這時要改用 `ProcessPoolExecutor` 或 `multiprocessing` 把工作放到別的行程（執行緒受 GIL 限制，`asyncio.to_thread()` 幫不上忙）。相對地，若只是「不支援 async 的阻塞 I/O 函式」（例如下面這個 `time.sleep`），可以用 `asyncio.to_thread()` 丟到執行緒，等待期間事件迴圈仍可執行其他協程：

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

### 逾時：asyncio.timeout（Python 3.11+）

```python
import asyncio

async def main():
    try:
        async with asyncio.timeout(1):
            await asyncio.sleep(10)
    except TimeoutError:
        print("超過 1 秒，放棄")

asyncio.run(main())
```

舊版 Python 可以用 `asyncio.wait_for(coro, timeout=1)`。

### 部分失敗怎麼辦？

`asyncio.gather(..., return_exceptions=True)` 不會因為一個任務失敗就整個爆掉，而是把例外物件放進結果清單：

```python
import asyncio

async def fail():
    raise ValueError("壞掉了")

async def main():
    results = await asyncio.gather(fail(), asyncio.sleep(0.1, result=1),
                                   return_exceptions=True)
    print(results)   # [ValueError('壞掉了'), 1]

asyncio.run(main())
```

### 重試：自己包一個小工具

```python
import asyncio

async def retry(coro_func, attempts=3, delay=0.5):
    for i in range(attempts):
        try:
            return await coro_func()
        except Exception as e:
            print(f"第 {i + 1} 次失敗：{e}")
            if i < attempts - 1:
                await asyncio.sleep(delay)
    raise RuntimeError("重試次數用完了")
```

:::tip[💡 小技巧]
寫非同步程式時，問自己：「這條協程在等待的時候，事件迴圈有沒有別的事可做？」如果沒有，那用非同步也不會變快。
:::

:::warning[⚠️ 常見錯誤]
`asyncio.CancelledError` 繼承自 `BaseException` 而不是 `Exception`。寫 `except Exception:` 不會誤抓取消訊號；但如果你寫 `except BaseException:` 或單獨的 `except:`，就會把「取消」也吞掉，讓 Task 無法正常結束。
:::

:::example[📝 例題 1：用 to_thread 跑阻塞函式]
**題目**：有一個阻塞函式 `time.sleep(1)`。用 `asyncio.to_thread` 讓它在等待時不卡住事件迴圈，同時跑三個並計算總時間。

**步驟**：

1. `def blocking(name): time.sleep(1); return name`。
2. 用 `asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))`。
3. 量時間（約 1 秒）。

**解答**：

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

:::example[📝 例題 2：部分失敗]
**題目**：兩個協程，一個成功回傳 1、一個拋出 `ValueError`。用 `gather(return_exceptions=True)` 收集結果。

**步驟**：

1. 寫 `ok()` 回傳 `1`。
2. 寫 `bad()` 拋出 `ValueError("x")`。
3. `await asyncio.gather(ok(), bad(), return_exceptions=True)`。

**解答**：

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

:::try[🧪 試試看]
改寫 `retry` 函式，讓它在三次都失敗時印出「放棄」而不是拋出錯誤。
:::

:::challenge[🔥 挑戰題]
不用任何 asyncio 套件，寫一個**迷你事件迴圈**：一個佇列加上簡單的 `loop.run_until_complete(coro)`，能輪流執行多個協程並在 `await` 時切換。
:::

:::key[🔑 名詞卡]
**協程（coroutine）**：`async def` 定義的函式。**事件迴圈**：在單執行緒上輪流執行協程的迴圈。**Task**：已排進事件迴圈的協程。**Semaphore**：限制同時執行的數量。**`TaskGroup`**：結構化的並行工具。**`asyncio.Queue`**：協程之間傳資料。**`async with`／`async for`**：非同步的 with／for。
:::

:::quiz[🧠 小測 7-4]
**1. CPU 密集的工作應該用什麼？**
- [x] `multiprocessing` 或多個行程
- [ ] 在事件迴圈裡直接算
- [ ] `asyncio.sleep`

**2. `asyncio.to_thread()` 的目的？**
- [x] 把阻塞的函式丟到執行緒，不卡住事件迴圈
- [ ] 開啟新的 Python 解譯器
- [ ] 加快 CPU 計算

**3. `gather(..., return_exceptions=True)` 遇到失敗的任務會？**
- [x] 把例外物件放進結果清單，不中斷其他任務
- [ ] 立刻取消所有任務
- [ ] 忽略錯誤回傳 None
:::

:::tip[💡 小技巧]
同時跑多個協程，用 `asyncio.create_task()` 先建立任務（馬上開始跑），再 `await asyncio.gather(...)` 等全部完成。
:::

:::exam[🏆 大測：第 7 章]
**1. `await` 的作用是？**
- [x] 等待非同步操作完成，同時讓出控制權給事件迴圈
- [ ] 讓程式暫停整台電腦
- [ ] 開啟新的執行緒

**2. `asyncio.run(main())` 會發生什麼？**
- [x] 建立事件迴圈並執行 `main()` 協程
- [ ] 只檢查 `main` 的語法
- [ ] 把 `main` 變成執行緒

**3. 三個各要等 1 秒的協程用 `asyncio.gather` 執行，大約需要多久？**
- [x] 1 秒
- [ ] 3 秒
- [ ] 0 秒

**4. 想限制同時執行的任務數量，該用？**
- [x] `asyncio.Semaphore`
- [ ] `asyncio.sleep`
- [ ] `time.sleep`

**5. 在協程裡做 CPU 密集運算，正確做法是？**
- [x] 交給 `ProcessPoolExecutor` 或 `multiprocessing`
- [ ] 直接用 `while` 迴圈跑
- [ ] 用 `time.sleep(0)` 加速

**6. `await asyncio.sleep(1)` 和 `time.sleep(1)` 的差別？**
- [x] 前者會讓事件迴圈去執行別的協程，後者會阻塞它
- [ ] 完全一樣
- [ ] 前者慢 1 秒

**7. `asyncio.create_task()` 建立的是？**
- [x] 一個排進事件迴圈的 Task
- [ ] 一個新的執行緒
- [ ] 一個新的行程

**8. 走訪非同步生成器要用哪個語法？**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**9. Python 3.11+ 中，`TaskGroup` 的特色是？**
- [x] 其中一個 Task 失敗會取消其他 Task
- [ ] 只能用來計時
- [ ] 不需要 `async with`

**10. `asyncio.timeout(1)` 是什麼？**
- [x] 超過 1 秒就取消的非同步 context manager
- [ ] 讓程式睡 1 秒的函式
- [ ] 固定 1 秒執行一次的排程器

**11. `await asyncio.sleep(0.1, result=1)` 的結果是？**
- [x] 等 0.1 秒後回傳 1
- [ ] 立刻回傳 None
- [ ] 出現 TypeError

**12. 下列哪一個是「I/O 密集」的工作？**
- [x] 呼叫網路 API 並等待回應
- [ ] 計算圓周率到小數十萬位
- [ ] 壓縮一張大圖片
:::
