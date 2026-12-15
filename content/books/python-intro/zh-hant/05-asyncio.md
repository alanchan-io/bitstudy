---
title: 非同步程式設計：asyncio 與事件迴圈
order: 5
level: 4
minutes: 28
summary: 單執行緒也能同時等很多事：async/await、事件迴圈、Task 與常見陷阱。
---

:::note[📌 本節重點]
當程式要等網路、等檔案、等資料庫時，與其傻等，不如在等待時去做別的事。這就是非同步（async）程式設計。
:::

## 5-1 為什麼需要非同步？

想像你在一家餐廳點餐：**同步**的做法是站在櫃台前等廚師做完，才換下一位；**非同步**的做法是先拿號碼牌，等叫號時再回來。

在電腦裡，「等待」通常來自 I/O：網路請求、磁碟讀寫、資料庫查詢。這些等待期間，CPU 其實是閒著的。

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
在協程裡千萬不要用 `time.sleep()`，它會**卡住整個事件迴圈**。要睡就用 `await asyncio.sleep()`。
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

:::quiz[🧠 小測 5-1]
**1. 呼叫 `async def fetch():` 定義的函式會得到什麼？**
- [x] 一個協程物件，還不會執行
- [ ] 直接執行完的結果
- [ ] 一個新的執行緒

**2. 在協程中為何不能用 `time.sleep()`？**
- [x] 它會阻塞整個事件迴圈
- [ ] 它只能 sleep 1 秒
- [ ] 它不能在 async 裡 import
:::

## 5-2 事件迴圈、Task 與陷阱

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

1. **阻塞呼叫**：在事件迴圈裡做 CPU 密集的事（例如大迴圈計算），整條迴圈都會卡住。CPU 密集的工作應該丟給 `asyncio.to_thread()` 或 `multiprocessing`。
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
把「協程函式」和「協程物件」搞混：`asyncio.gather(fetch("A"), fetch("B"))` 是對的（呼叫後得到協程物件）；寫成 `asyncio.gather(fetch, fetch)` 就會出現 `TypeError`。
:::

:::example[📝 例題 2：同時下載三頁]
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

:::try[🧪 試試看]
寫一個協程 `tick(n)`，每 0.5 秒印一次數字，執行 3 次；同時用 `create_task` 啟動另一個 `tock(3)`，觀察它們交錯輸出。
:::

:::challenge[🔥 挑戰題]
不用任何 asyncio 套件，寫一個**迷你事件迴圈**：一個佇列加上簡單的 `loop.run_until_complete(coro)`，能輪流執行多個協程並在 `await` 時切換。
:::

:::key[🔑 名詞卡]
**協程（coroutine）**：`async def` 定義的函式。**事件迴圈**：在單執行緒上輪流執行協程的迴圈。**Task**：已排進事件迴圈的協程。**Semaphore**：限制同時執行的數量。
:::

:::quiz[🧠 小測 5-2]
**1. `asyncio.create_task(coro)` 做什麼？**
- [x] 把協程排進事件迴圈，開始在背景執行
- [ ] 立刻同步執行完畢
- [ ] 建立新的作業系統執行緒

**2. 哪一種工作最不適合放在事件迴圈裡？**
- [x] 長時間的 CPU 計算
- [ ] 等網路回應
- [ ] 等檔案讀取
:::

:::exam[🏆 大測：第 5 章]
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
- [x] 丟到 `asyncio.to_thread()` 或 `multiprocessing`
- [ ] 直接用 `while` 迴圈跑
- [ ] 用 `time.sleep(0)` 加速

**6. `await asyncio.sleep(1)` 和 `time.sleep(1)` 的差別？**
- [x] 前者會讓事件迴圈去執行別的協程，後者會阻塞它
- [ ] 完全一樣
- [ ] 前者慢 1 秒
:::
