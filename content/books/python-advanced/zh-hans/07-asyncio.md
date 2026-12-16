---
title: 异步编程：asyncio 与事件循环
order: 7
level: 4
minutes: 32
summary: 单线程也能同时等很多事：async/await、事件循环、Task、TaskGroup、Queue 与常见陷阱。
---

:::note[📌 本节重点]
当程序要等网络、等文件、等数据库时，与其空等，不如在等待时去做别的事。这就是异步（async）编程。这一章从「为什么」开始，一路走到 `TaskGroup`、`Queue` 与实战陷阱。
:::

## 7-1 为什么需要异步？

想象你在一家餐厅点餐：**同步**的做法是站在柜台前等厨师做完，才换下一位；**异步**的做法是先拿号码牌，等叫号时再回来。

在电脑里，「等待」通常来自 I/O：网络请求、磁盘读写、数据库查询。这些等待期间，CPU 事实上是闲着的。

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
- `asyncio.gather(...)` 把多个协程一起排进队列，并发等待。

:::tip[💡 小技巧]
在协程里务必不要用 `time.sleep()`，它会**卡住整个事件循环**。要等待就用 `await asyncio.sleep()`。
:::

:::warning[⚠️ 常见错误]
在 `async def` 里面调用一个协程却忘记 `await`：`fetch("A")` 只会返回协程对象，根本不会执行。看到 `RuntimeWarning: coroutine 'fetch' was never awaited` 就是这个问题。
:::

:::example[📝 例题 1：两个请求并发]
**题目**：写两个协程 `get_user()`、`get_orders()`，各 `await asyncio.sleep(1)`，让它们并发执行并计算总时间。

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

:::example[📝 例题 2：依次 await 与 gather 的差别]
**题目**：三个各要 1 秒的协程，用「依次 await」和「`gather`」各跑一次，时间差多少？

**步骤**：

1. 写一个 `job(n)` 协程：`await asyncio.sleep(1)`。
2. 用 `for n in range(3): await job(n)` → 依次，约 3 秒。
3. 用 `await asyncio.gather(*(job(n) for n in range(3)))` → 并发，约 1 秒。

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
    print(f"依次：{time.perf_counter() - start:.1f}s")     # 约 3.0s

    start = time.perf_counter()
    await asyncio.gather(*(job(n) for n in range(3)))
    print(f"并发：{time.perf_counter() - start:.1f}s")     # 约 1.0s

asyncio.run(main())
```
:::

:::quiz[🧠 小测 7-1]
**1. 调用 `async def fetch():` 定义的函数会得到什么？**
- [x] 一个协程对象，还不会执行
- [ ] 直接执行完的结果
- [ ] 一个新的线程

**2. 在协程中为什么不能用 `time.sleep()`？**
- [x] 它会阻塞整个事件循环
- [ ] 它只能 sleep 1 秒
- [ ] 它不能在 async 里 import

**3. 异步最适合处理哪一种工作？**
- [x] 等网络、等文件这种 I/O 等待
- [ ] 大量 CPU 计算
- [ ] 完全不需要等待的工作

**4. `asyncio.gather(a(), b())` 的返回值是什么？**
- [x] 两个协程结果的 list（按传入顺序）
- [ ] 第一个完成的结果
- [ ] `None`
:::

## 7-2 事件循环、Task 与陷阱

### 事件循环是什么？

事件循环是一个「一直转的循环」：它手上有一份待办清单（协程），每次挑一件可以执行的，跑到 `await` 就暂停、换下一件。**整件事都在同一个线程上发生**，所以叫「协作式多任务」——由程序自己决定什么时候让出。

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

1. **阻塞调用**：在事件循环里直接做 CPU 密集的事（例如大循环计算），整条循环都会卡住；丢给 `asyncio.to_thread()` 也帮不上忙，因为线程仍受 GIL 限制。CPU 密集的工作应该交给 `multiprocessing` 或 `ProcessPoolExecutor`。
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
把「协程函数」和「协程对象」混淆：`asyncio.gather(fetch("A"), fetch("B"))` 是对的（调用后得到协程对象）；写成 `asyncio.gather(fetch, fetch)` 就会出现 `TypeError`。
:::

:::example[📝 例题 1：同时下载三页]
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

:::example[📝 例题 2：Task 的 done() 与 result()]
**题目**：建立一个 `create_task`，在它完成前后各调用一次 `task.done()`，完成后用 `task.result()` 取值。

**步骤**：

1. `async def quick(): await asyncio.sleep(0.1); return 42`。
2. `t = asyncio.create_task(quick())`。
3. 立刻检查 `t.done()` → False；`await t` 之后 `t.result()` → 42。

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

:::try[🧪 试一试]
写一个协程 `tick(n)`，每 0.5 秒打印一次数字，执行 3 次；同时用 `create_task` 启动另一个 `tock(3)`，观察它们交错输出。
:::

:::quiz[🧠 小测 7-2]
**1. `asyncio.create_task(coro)` 做什么？**
- [x] 把协程排进事件循环，开始在后台执行
- [ ] 立刻同步执行完毕
- [ ] 建立新的操作系统线程

**2. 哪一种工作最不适合放在事件循环里？**
- [x] 长时间的 CPU 计算
- [ ] 等网络响应
- [ ] 等文件读取

**3. `asyncio.wait_for(coro, timeout=1)` 的作用是？**
- [x] 超过 1 秒就取消这个协程
- [ ] 强制让协程睡 1 秒
- [ ] 把协程重复执行 1 次

**4. `task.done()` 什么时候返回 True？**
- [x] Task 完成、被取消或发生异常时
- [ ] 只有在成功完成时
- [ ] 永远是 False
:::

## 7-3 异步的上下游：async with、async for 与 TaskGroup

### async with：异步的资源管理

像文件、网络连接这种「用完要关闭」的资源，在异步世界要用 `async with`：

```python
async def fetch_page(url):
    async with aiohttp.ClientSession() as session:      # 离开时自动关闭
        async with session.get(url) as resp:
            return await resp.text()
```

要自己写一个异步的 context manager，可以用 `@asynccontextmanager`：

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def timed():
    import time
    start = time.perf_counter()
    yield
    print(f"经过 {time.perf_counter() - start:.2f} 秒")
```

### async for 与异步生成器

一般的生成器用 `yield`；异步生成器用 `async def` ＋ `yield`，遍历时要加 `async`：

```python
async def ticker(n):
    for i in range(n):
        await asyncio.sleep(0.5)
        yield i

async def main():
    async for x in ticker(3):
        print(x)      # 每隔 0.5 秒打印出 0、1、2
```

### TaskGroup：结构化的并发（Python 3.11+）

`asyncio.gather` 很常用，但有一个缺点：其中一个任务失败时，其他任务不会自动停下来。`TaskGroup` 解决了这个问题：

```python
async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(worker("A", 2))
        t2 = tg.create_task(worker("B", 1))
    # 离开 with 区块时，所有 Task 都已完成
    print(t1.result(), t2.result())
```

- 离开 `async with` 时，TaskGroup 会**等待所有 Task 完成**。
- 只要有一个 Task 抛出异常，TaskGroup 会**取消其他 Task**，并把错误包成 `ExceptionGroup` 抛出。
- 比手动管理一堆 `create_task` 安全得多。

### asyncio.Queue：生产者与消费者

当很多协程要「互相传内容」时，用 `asyncio.Queue`：

```python
import asyncio

async def producer(q):
    for i in range(3):
        await asyncio.sleep(0.1)
        await q.put(i)
    await q.put(None)             # 结束信号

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
`async with` 和 `with`、`async for` 和 `for` 的差别，只在于里面有没有「异步的等待」。看到 `async` 就代表「这里可能会让出控制权」。
:::

:::warning[⚠️ 常见错误]
`asyncio.Queue.get()` 在队列是空的时候会一直等下去。请记得用 `asyncio.wait_for(q.get(), timeout=...)`，或像示例一样送一个「结束信号」。
:::

:::example[📝 例题 1：用异步生成器产生数据]
**题目**：写一个异步生成器 `arange(start, stop)`，每一笔之间 `await asyncio.sleep(0.01)`，再用 `async for` 加总 0 到 4。

**步骤**：

1. `async def arange(start, stop):` 用 `for i in range(start, stop): await asyncio.sleep(0.01); yield i`。
2. 在 `main()` 里 `async for x in arange(0, 5): total += x`。
3. 打印 `total`（应为 10）。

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

:::example[📝 例题 2：用 TaskGroup 同时跑三个任务]
**题目**：用 `asyncio.TaskGroup` 同时执行三个 `worker`，并收集它们的返回值。

**步骤**：

1. `async with asyncio.TaskGroup() as tg:`。
2. 用 `tg.create_task(worker(i))` 建立任务。
3. 离开 `with` 后，用 `.result()` 取出结果。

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

:::try[🧪 试一试]
用 `asyncio.Queue` 写一个生产者（每 0.1 秒放入一个数字 0–4）和一个消费者（把数字打印出来）。
:::

:::quiz[🧠 小测 7-3]
**1. 要遍历异步生成器，要使用？**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**2. 异步的 context manager 要用哪个关键字进入？**
- [x] `async with`
- [ ] `with`
- [ ] `await with`

**3. 当 `TaskGroup` 里有一个 Task 失败时，会怎样？**
- [x] 取消其他 Task 并抛出错误
- [ ] 忽略错误继续跑
- [ ] 把错误存到文件
:::

## 7-4 实战：界限、超时与异常处理

### I/O 密集 vs CPU 密集

| 类型 | 例子 | 适合的工具 |
| --- | --- | --- |
| **I/O 密集**（一直在等） | 网络请求、读文件、查数据库 | `asyncio` |
| **CPU 密集**（一直在算） | 图像处理、大量数学运算 | `multiprocessing`、`concurrent.futures.ProcessPoolExecutor` |

在事件循环里放 CPU 密集的工作，会让所有协程一起卡住；这时要改用 `ProcessPoolExecutor` 或 `multiprocessing` 把工作放到别的进程（线程受 GIL 限制，`asyncio.to_thread()` 帮不上忙）。相对地，若只是「不支持 async 的阻塞 I/O 函数」（例如下面这个 `time.sleep`），可以用 `asyncio.to_thread()` 丢到线程，等待期间事件循环仍可执行其他协程：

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

### 超时：asyncio.timeout（Python 3.11+）

```python
import asyncio

async def main():
    try:
        async with asyncio.timeout(1):
            await asyncio.sleep(10)
    except TimeoutError:
        print("超过 1 秒，放弃")

asyncio.run(main())
```

旧版 Python 可以用 `asyncio.wait_for(coro, timeout=1)`。

### 部分失败怎么办？

`asyncio.gather(..., return_exceptions=True)` 不会因为一个任务失败就整个爆掉，而是把异常对象放进结果列表：

```python
import asyncio

async def fail():
    raise ValueError("坏掉了")

async def main():
    results = await asyncio.gather(fail(), asyncio.sleep(0.1, result=1),
                                   return_exceptions=True)
    print(results)   # [ValueError('坏掉了'), 1]

asyncio.run(main())
```

### 重试：自己包一个小工具

```python
import asyncio

async def retry(coro_func, attempts=3, delay=0.5):
    for i in range(attempts):
        try:
            return await coro_func()
        except Exception as e:
            print(f"第 {i + 1} 次失败：{e}")
            if i < attempts - 1:
                await asyncio.sleep(delay)
    raise RuntimeError("重试次数用完了")
```

:::tip[💡 小技巧]
写异步程序时，问自己：「这条协程在等待的时候，事件循环有没有别的事可做？」如果没有，那用异步也不会变快。
:::

:::warning[⚠️ 常见错误]
`asyncio.CancelledError` 继承自 `BaseException` 而不是 `Exception`。写 `except Exception:` 不会误抓取消信号；但如果你写 `except BaseException:` 或单独的 `except:`，就会把「取消」也吞掉，让 Task 无法正常结束。
:::

:::example[📝 例题 1：用 to_thread 跑阻塞函数]
**题目**：有一个阻塞函数 `time.sleep(1)`。用 `asyncio.to_thread` 让它在等待时不卡住事件循环，同时跑三个并计算总时间。

**步骤**：

1. `def blocking(name): time.sleep(1); return name`。
2. 用 `asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))`。
3. 量时间（约 1 秒）。

**解答**：

```python
import asyncio, time

def blocking(name):
    time.sleep(1)
    return name

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))
    print(results, f"{time.perf_counter() - start:.1f}s")   # ['A', 'B', 'C'] 约 1.0s

asyncio.run(main())
```
:::

:::example[📝 例题 2：部分失败]
**题目**：两个协程，一个成功返回 1、一个抛出 `ValueError`。用 `gather(return_exceptions=True)` 收集结果。

**步骤**：

1. 写 `ok()` 返回 `1`。
2. 写 `bad()` 抛出 `ValueError("x")`。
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

:::try[🧪 试一试]
改写 `retry` 函数，让它在三次都失败时打印「放弃」而不是抛出错误。
:::

:::challenge[🔥 挑战题]
不用任何 asyncio 库，写一个**迷你事件循环**：一个队列加上简单的 `loop.run_until_complete(coro)`，能轮流执行多个协程并在 `await` 时切换。
:::

:::key[🔑 名词卡]
**协程（coroutine）**：`async def` 定义的函数。**事件循环**：在单线程上轮流执行协程的循环。**Task**：已排进事件循环的协程。**Semaphore**：限制同时执行的数量。**`TaskGroup`**：结构化的并发工具。**`asyncio.Queue`**：协程之间传数据。**`async with`／`async for`**：异步的 with／for。
:::

:::quiz[🧠 小测 7-4]
**1. CPU 密集的工作应该用什么？**
- [x] `multiprocessing` 或多个进程
- [ ] 在事件循环里直接算
- [ ] `asyncio.sleep`

**2. `asyncio.to_thread()` 的目的？**
- [x] 把阻塞的函数丢到线程，不卡住事件循环
- [ ] 开启新的 Python 解释器
- [ ] 加快 CPU 计算

**3. `gather(..., return_exceptions=True)` 遇到失败的任务会？**
- [x] 把异常对象放进结果列表，不中断其他任务
- [ ] 立刻取消所有任务
- [ ] 忽略错误返回 None
:::

:::tip[💡 小技巧]
同时跑多个协程，用 `asyncio.create_task()` 先建立任务（马上开始跑），再 `await asyncio.gather(...)` 等全部完成。
:::

:::exam[🏆 大测：第 7 章]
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
- [x] 交给 `ProcessPoolExecutor` 或 `multiprocessing`
- [ ] 直接用 `while` 循环跑
- [ ] 用 `time.sleep(0)` 加速

**6. `await asyncio.sleep(1)` 和 `time.sleep(1)` 的差别？**
- [x] 前者会让事件循环去执行别的协程，后者会阻塞它
- [ ] 完全一样
- [ ] 前者慢 1 秒

**7. `asyncio.create_task()` 建立的是？**
- [x] 一个排进事件循环的 Task
- [ ] 一个新的线程
- [ ] 一个新的进程

**8. 遍历异步生成器要用哪个语法？**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**9. Python 3.11+ 中，`TaskGroup` 的特色是？**
- [x] 其中一个 Task 失败会取消其他 Task
- [ ] 只能用来计时
- [ ] 不需要 `async with`

**10. `asyncio.timeout(1)` 是什么？**
- [x] 超过 1 秒就取消的异步 context manager
- [ ] 让程序睡 1 秒的函数
- [ ] 固定 1 秒执行一次的调度器

**11. `await asyncio.sleep(0.1, result=1)` 的结果是？**
- [x] 等 0.1 秒后返回 1
- [ ] 立刻返回 None
- [ ] 出现 TypeError

**12. 下列哪一个是「I/O 密集」的工作？**
- [x] 调用网络 API 并等待响应
- [ ] 计算圆周率到小数十万位
- [ ] 压缩一张大图片
:::
