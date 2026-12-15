---
title: 异步编程：asyncio 与事件循环
order: 5
level: 4
minutes: 28
summary: 单线程也能同时等很多事：async/await、事件循环、Task 与常见陷阱。
---

:::note[📌 本节重点]
当程序要等网络、等文件、等数据库时，与其干等，不如在等待时去做别的事。这就是异步（async）编程。
:::

## 5-1 为什么需要异步？

想象你在一家餐厅点餐：**同步**的做法是站在柜台前等厨师做完，才换下一位；**异步**的做法是先拿号码牌，等叫号时再回来。

在电脑里，「等待」通常来自 I/O：网络请求、磁盘读写、数据库查询。这些等待期间，CPU 其实是闲着的。

用 `time.sleep` 模拟三个各需要 1 秒的任务：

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

三个任务排队等，总共 3 秒。改用 `asyncio`：

```python
import asyncio

async def fetch(name):
    await asyncio.sleep(1)
    print(f"{name} done")

async def main():
    await asyncio.gather(fetch("A"), fetch("B"), fetch("C"))

asyncio.run(main())
```

现在总共只要约 1 秒。

重点：

- `async def` 定义一个**协程函数（coroutine function）**；调用它不会马上执行，而是返回一个协程对象。
- `await` 是「让出控制权」的地方：等这个异步操作完成，同时让事件循环去跑别的事。
- `asyncio.run(...)` 启动**事件循环（event loop）**，开始跑你的协程。
- `asyncio.gather(...)` 把多个协程一起排进队列，并行等待。

:::tip[💡 小技巧]
在协程里千万不要用 `time.sleep()`，它会**卡住整个事件循环**。要睡就用 `await asyncio.sleep()`。
:::

:::warning[⚠️ 常见错误]
在 `async def` 里面调用一个协程却忘记 `await`：`fetch("A")` 只会返回协程对象，根本不会执行。看到 `RuntimeWarning: coroutine 'fetch' was never awaited` 就是这个问题。
:::

:::example[📝 例题 1：两个请求并行]
**题目**：写两个协程 `get_user()`、`get_orders()`，各 `await asyncio.sleep(1)`，让它们并行执行并计算总时间。

**步骤**：

1. 用 `async def` 定义两个协程。
2. 在 `main()` 里用 `asyncio.gather(...)` 同时等待。
3. 用 `time.perf_counter()` 量时间。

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

:::quiz[🧠 小测 5-1]
**1. 调用 `async def fetch():` 定义的函数会得到什么？**
- [x] 一个协程对象，还不会执行
- [ ] 直接执行完的结果
- [ ] 一个新的线程

**2. 在协程中为何不能用 `time.sleep()`？**
- [x] 它会阻塞整个事件循环
- [ ] 它只能 sleep 1 秒
- [ ] 它不能在 async 里 import
:::

## 5-2 事件循环、Task 与陷阱

### 事件循环是什么？

事件循环是一个「一直转的循环」：它手上有一份待办清单（协程），每次挑一件可执行的，跑到 `await` 就暂停、换下一件。**整件事都在同一个线程上发生**，所以叫「协作式多任务」——由程序自己决定什么时候让出。

### Task：让协程真的开始跑

`asyncio.create_task(coro)` 会把协程排进事件循环，让它**在后台开始执行**：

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

### 超时、取消与异常

```python
async def slow():
    await asyncio.sleep(10)

async def main():
    try:
        await asyncio.wait_for(slow(), timeout=1)
    except asyncio.TimeoutError:
        print("too slow")
```

- `asyncio.wait_for(coro, timeout=...)`：超过时间就取消。
- `task.cancel()`：要求取消某个 Task；被取消的协程会收到 `asyncio.CancelledError`。
- 协程里的异常会在你 `await` 它时传出来——所以不要忘记处理。

### 常见陷阱

1. **阻塞调用**：在事件循环里做 CPU 密集的事（例如大循环计算），整条循环都会卡住。CPU 密集的工作应该丢给 `asyncio.to_thread()` 或 `multiprocessing`。
2. **忘记 await**：见上节。
3. **太多 Task 同时跑**：用 `asyncio.Semaphore` 限制同时数量。

```python
sem = asyncio.Semaphore(10)

async def limited(i):
    async with sem:
        await asyncio.sleep(0.1)
```

:::tip[💡 小技巧]
调试时打开 `asyncio.run(main(), debug=True)`，它会告诉你有哪些协程跑得太久、被忘记 await。
:::

:::warning[⚠️ 常见错误]
把「协程函数」和「协程对象」搞混：`asyncio.gather(fetch("A"), fetch("B"))` 是对的（调用后得到协程对象）；写成 `asyncio.gather(fetch, fetch)` 就会出现 `TypeError`。
:::

:::example[📝 例题 2：同时下载三页]
**题目**：用 `aiohttp`（示意）同时抓三个网址，并限制最多 2 个同时进行。

**步骤**：

1. 建立 `Semaphore(2)`。
2. 每个请求都在 `async with sem:` 里 `await session.get(url)`。
3. 用 `asyncio.gather` 收集结果。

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

:::try[🧪 试一试]
写一个协程 `tick(n)`，每 0.5 秒打印一次数字，执行 3 次；同时用 `create_task` 启动另一个 `tock(3)`，观察它们交错输出。
:::

:::challenge[🔥 挑战题]
不用任何 asyncio 套件，写一个**迷你事件循环**：一个队列加上简单的 `loop.run_until_complete(coro)`，能轮流执行多个协程并在 `await` 时切换。
:::

:::key[🔑 名词卡]
**协程（coroutine）**：`async def` 定义的函数。**事件循环**：在单线程上轮流执行协程的循环。**Task**：已排进事件循环的协程。**Semaphore**：限制同时执行的数量。
:::

:::quiz[🧠 小测 5-2]
**1. `asyncio.create_task(coro)` 做什么？**
- [x] 把协程排进事件循环，开始在后台执行
- [ ] 立刻同步执行完毕
- [ ] 建立新的操作系统线程

**2. 哪一种工作最不适合放在事件循环里？**
- [x] 长时间的 CPU 计算
- [ ] 等网络响应
- [ ] 等文件读取
:::

:::exam[🏆 大测：第 5 章]
**1. `await` 的作用是？**
- [x] 等待异步操作完成，同时让出控制权给事件循环
- [ ] 让程序暂停整台电脑
- [ ] 开启新的线程

**2. `asyncio.run(main())` 会发生什么？**
- [x] 建立事件循环并执行 `main()` 协程
- [ ] 只检查 `main` 的语法
- [ ] 把 `main` 变成线程

**3. 三个各要等 1 秒的协程用 `asyncio.gather` 执行，大约需要多久？**
- [x] 1 秒
- [ ] 3 秒
- [ ] 0 秒

**4. 想限制同时执行的任务数量，该用？**
- [x] `asyncio.Semaphore`
- [ ] `asyncio.sleep`
- [ ] `time.sleep`

**5. 在协程里做 CPU 密集运算，正确做法是？**
- [x] 丢到 `asyncio.to_thread()` 或 `multiprocessing`
- [ ] 直接用 `while` 循环跑
- [ ] 用 `time.sleep(0)` 加速

**6. `await asyncio.sleep(1)` 和 `time.sleep(1)` 的差别？**
- [x] 前者会让事件循环去执行别的协程，后者会阻塞它
- [ ] 完全一样
- [ ] 前者慢 1 秒
:::
