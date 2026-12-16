---
title: 并发编程：threading、multiprocessing 与 concurrent.futures
order: 6
level: 4
minutes: 26
summary: 让程序「同时做很多事」：进程与线程的差别、GIL 的影响、Lock 防止竞态条件、multiprocessing 真正并行 CPU 工作，以及 concurrent.futures 的优雅写法。
---

:::note[📌 本节重点]
一台电脑有很多核心，但你的程序常常只用了一个。这一章教你如何安全地用上更多：① 进程与线程的差别 ② 用 `threading` 与 `Lock` 处理 I/O ③ 用 `multiprocessing` 真正并行 CPU 工作 ④ 用 `concurrent.futures` 写出干净的并发程序。
:::

## 6-1 进程、线程与 GIL

### 进程 vs 线程

| | 进程（process） | 线程（thread） |
| --- | --- | --- |
| 内存 | 各自独立 | 共享同一个进程的内存 |
| 创建成本 | 较高 | 较低 |
| 通信方式 | Queue、Pipe、文件 | 直接共用变量（须谨慎处理） |
| 适合 | CPU 密集 | I/O 密集 |

- **进程（process）**：一个正在运行的程序。每个进程有自己的内存空间。
- **线程（thread）**：进程里的一条执行路线。同一个进程的多个线程**共享内存**。

### 复习 GIL

第 5 章说过：CPython 有 **GIL（全局解释器锁）**，同一时间只能有一个线程执行 Python 字节码。

所以：

- **CPU 密集**的工作（大量计算）→ 用 `multiprocessing`（多进程，各有各的 GIL）。
- **I/O 密集**的工作（等网络、等文件）→ 用 `threading` 或 `asyncio`（等待时 GIL 会释放）。

### 并发 vs 并行

- **并发（concurrency）**：同时处理很多件事（交错进行）。
- **并行（parallelism）**：同一瞬间真的同时做很多件事（需要多核心）。

多线程在 Python 里通常是「并发」；多进程才能做到「并行」。

:::tip[💡 小技巧]
选工具前先问：「我的程序都在等（I/O），还是在算（CPU）？」等 → 线程或 asyncio；算 → 进程。
:::

:::warning[⚠️ 常见错误]
以为「开了多线程就一定会变快」。如果工作在算数学，threading 反而可能因为切换与锁竞争而变慢。
:::

:::example[📝 例题 1：判断工作类型]
**题目**：下面三种工作，该用 threading 还是 multiprocessing？
1. 下载 20 张图片
2. 计算 1000 万个数字的质数
3. 读取 10 个大文件并统计字数

**步骤**：

1. 下载与读文件大部分时间在「等」→ I/O 密集。
2. 质数计算大部分时间在「算」→ CPU 密集。

**解答**：1 与 3 用 `threading`（或 asyncio）；2 用 `multiprocessing`。
:::

:::example[📝 例题 2：数一数电脑有几个核心]
**题目**：用 `os.cpu_count()` 打印出这台电脑的 CPU 核心数，想想 `multiprocessing.Pool` 该开几个进程。

**步骤**：

1. `import os`。
2. `print(os.cpu_count())`。
3. 通常开跟核心数一样多（或略少）的进程。

**解答**：

```python
import os
print(os.cpu_count())     # 例如 8
```
:::

:::quiz[🧠 小测 6-1]
**1. 同一个进程里的多个线程会共享什么？**
- [x] 内存空间
- [ ] 各自独立的内存
- [ ] 完全没有关系

**2. CPU 密集的工作在 CPython 里该用？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] 一个循环

**3. GIL 对哪一种工作的影响最大？**
- [x] 纯 Python 的 CPU 计算
- [ ] 等待网络响应
- [ ] 读取文件

**4. 「并行（parallelism）」强调的是？**
- [x] 同一瞬间真正同时执行
- [ ] 交错处理很多事
- [ ] 程序比较长
:::

## 6-2 threading 与 Lock

### 创建线程

```python
import threading, time

def worker(name):
    print(f"{name} 开始")
    time.sleep(1)
    print(f"{name} 结束")

t1 = threading.Thread(target=worker, args=("A",))
t2 = threading.Thread(target=worker, args=("B",))

t1.start()
t2.start()
t1.join()      # 等 t1 结束
t2.join()      # 等 t2 结束
print("全部完成")
```

- `Thread(target=函数, args=参数tuple)` 创建线程。
- `start()` 开始执行；`join()` 等它结束。
- 两个 `time.sleep(1)` 会同时进行，总共约 1 秒，不是 2 秒。

### 竞态条件（race condition）

多个线程同时修改同一个变量，可能会出错：

```python
import threading

counter = 0

def increment():
    global counter
    for _ in range(100_000):
        counter += 1        # 这一行不是原子操作！

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 可能小于 200000！
```

`counter += 1` 事实上是「读取 → 加 1 → 写回」三步。两个线程交错执行时，会互相盖掉结果。

### Lock：一次只让一个人进来

```python
import threading

counter = 0
lock = threading.Lock()

def increment():
    global counter
    for _ in range(100_000):
        with lock:          # 拿到锁才能执行，离开时自动释放
            counter += 1

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 一定是 200000
```

### queue.Queue：线程安全的数据通道

```python
import queue, threading

q = queue.Queue()

def producer():
    for i in range(3):
        q.put(i)
    q.put(None)          # 结束信号

def consumer():
    while True:
        item = q.get()
        if item is None:     # 收到结束信号就停
            break
        print("拿到", item)

t1 = threading.Thread(target=producer)
t2 = threading.Thread(target=consumer)
t1.start(); t2.start()
t1.join(); t2.join()
```

`queue.Queue` 本身就有锁，多个线程可以安全地放数据与拿数据。注意不要用 `while not q.empty()` 决定要不要继续：如果 consumer 比 producer 先跑，`q.empty()` 会是 `True`，consumer 马上就结束了。安全的做法是让 producer 最后放入一个结束信号（例如 `None`），consumer 收到就 `break`，并用 `join()` 等两个线程都结束。

:::tip[💡 小技巧]
写多线程程序时，尽量让线程**不要共用可变的变量**。一定要共用时，用 Lock 或 Queue。
:::

:::warning[⚠️ 常见错误]
`with lock:` 的缩进范围要正确。锁的范围太大会让程序变回「一次只跑一个」；范围太小又没有保护到完整的操作。
:::

:::example[📝 例题 1：两个线程各睡一秒]
**题目**：写一个程序：两个线程各 `time.sleep(1)`，量出总共花几秒（应该约 1 秒）。

**步骤**：

1. 创建 `t1`、`t2`，target 是 `time.sleep`，args 是 `(1,)`。
2. `start()` 两个。
3. `join()` 两个后量时间。

**解答**：

```python
import threading, time

start = time.perf_counter()
t1 = threading.Thread(target=time.sleep, args=(1,))
t2 = threading.Thread(target=time.sleep, args=(1,))
t1.start(); t2.start()
t1.join(); t2.join()
print(f"{time.perf_counter() - start:.1f} 秒")   # 约 1.0 秒
```
:::

:::example[📝 例题 2：用 Lock 保护共享变量]
**题目**：上面的 `counter` 例子结果不是 200000。请用 `threading.Lock` 修正它。

**步骤**：

1. 创建 `lock = threading.Lock()`。
2. 在 `increment` 里用 `with lock:` 包住 `counter += 1`。
3. 重跑，确认一定是 200000。

**解答**：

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

:::try[🧪 试一试]
把 `Lock` 拿掉、循环次数改成一百万，多跑几次观察 `counter` 的数字是不是每次都一样。
:::

:::quiz[🧠 小测 6-2]
**1. `threading.Thread(target=worker, args=("A",))` 会？**
- [x] 创建一个线程，调用时执行 `worker("A")`
- [ ] 立刻执行完 `worker("A")`
- [ ] 创建一个进程

**2. `t.join()` 的作用是？**
- [x] 等待 t 执行结束
- [ ] 启动 t
- [ ] 删除 t

**3. 为什么 `counter += 1` 在多线程下会出错？**
- [x] 它由「读取、加一、写回」多个步骤组成，可能交错
- [ ] Python 不支持加法
- [ ] 因为 GIL

**4. 哪个工具可以安全地在线程之间传数据？**
- [x] `queue.Queue`
- [ ] 全局变量
- [ ] `print`
:::

## 6-3 multiprocessing

`multiprocessing` 会创建**新的进程**，每个进程有自己的 Python 解释器和内存，所以可以绕过 GIL，真正并行 CPU 工作。

```python
import multiprocessing

def square(n):
    return n * n

if __name__ == "__main__":
    with multiprocessing.Pool(4) as pool:      # 4 个进程
        print(pool.map(square, range(10)))
        # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```

- `pool.map(函数, 数据)`：把数据分给进程，返回结果列表。
- `with` 结束时会自动关闭 Pool。
- 在 **Windows 与 macOS** 上，子进程会重新 import 你的文件，所以**一定要写 `if __name__ == "__main__":`**。

### Process 与 Queue

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("来自子进程的问候")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # 来自子进程的问候
    p.join()
```

子进程不能直接修改父进程的普通变量——数据要通过 `Queue`、`Pipe` 或返回值传回来。

:::tip[💡 小技巧]
`pool.map` 的函数必须是**模块最上层的普通函数**（不能是 lambda 或 nested 函数），因为要能被其他进程导入。
:::

:::warning[⚠️ 常见错误]
在 Windows／macOS 忘了写 `if __name__ == "__main__":`，会出现一直重新启动子进程、然后崩溃的错误。
:::

:::example[📝 例题 1：用 Pool 并行算平方]
**题目**：用 `multiprocessing.Pool` 算 `range(10)` 每个数字的平方，打印结果。

**步骤**：

1. `import multiprocessing`。
2. 定义模块层级的 `square(n)`。
3. 用 `with multiprocessing.Pool(4) as pool: print(pool.map(square, range(10)))`。

**解答**：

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

:::example[📝 例题 2：用 Queue 收集结果]
**题目**：创建一个子进程，把 `"完成"` 放进 Queue，父进程读出来。

**步骤**：

1. `from multiprocessing import Process, Queue`。
2. 子进程 `worker(q)` 执行 `q.put("完成")`。
3. 父进程 `p.start(); print(q.get()); p.join()`。

**解答**：

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("完成")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # 完成
    p.join()
```
:::

:::try[🧪 试一试]
用 `multiprocessing.cpu_count()` 查看你的电脑有几个核心，再用 `Pool(cpu_count())` 计算 1 到 100000 的总和。
:::

:::quiz[🧠 小测 6-3]
**1. `multiprocessing.Pool(4)` 会创建什么？**
- [x] 4 个可用的进程
- [ ] 4 个线程
- [ ] 4 个文件

**2. 为什么 Windows 上要写 `if __name__ == "__main__":`？**
- [x] 子进程会重新导入文件，避免无限启动
- [ ] 这样比较好看
- [ ] 否则不能使用 Queue

**3. 子进程与父进程之间要怎么传数据？**
- [x] 用 Queue 或返回值
- [ ] 直接改父进程的全局变量
- [ ] 只能用 print

**4. 多进程最大的好处是？**
- [x] 绕过 GIL，真正并行 CPU 工作
- [ ] 启动比较快
- [ ] 不用写程序
:::

## 6-4 concurrent.futures 与实战模式

Python 3.2 起提供了一个更高阶的模块 **`concurrent.futures`**，把「线程池」与「进程池」用同一套接口包起来：

```python
from concurrent.futures import ThreadPoolExecutor

def download(url):
    ...  # 假的网络请求

urls = ["https://example.com/a", "https://example.com/b"]
with ThreadPoolExecutor(max_workers=4) as ex:
    results = list(ex.map(download, urls))
```

换成多进程只要改一个字（注意要有 `if __name__ == "__main__":` 保护，Windows／macOS 的 spawn 才不出错）：

```python
from concurrent.futures import ProcessPoolExecutor

def heavy_cpu_task(x):
    ...  # 返回结果的模块顶层函数

if __name__ == "__main__":
    data = [...]
    with ProcessPoolExecutor(max_workers=4) as ex:
        results = list(ex.map(heavy_cpu_task, data))
```

`ex.map` 的函数必须是**模块顶层可 pickle 的函数**（不能是 lambda 或定义在另一个函数里的嵌套函数），因为子进程需要靠 pickle 找到它。

### submit 与 as_completed

```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def task(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(task, i) for i in range(5)]
    for f in as_completed(futures):    # 谁先完成就先拿到谁
        print(f.result())
```

- `submit(函数, 参数)` 返回一个 **Future**：代表「未来会有结果」的对象。
- `f.result()` 会等到有结果（或抛出错误）。
- `as_completed(futures)` 依完成顺序访问——适合「先做完的先处理」。

### 错误处理与超时

```python
with ThreadPoolExecutor() as ex:
    f = ex.submit(task, 1)
    try:
        print(f.result(timeout=2))     # 超过 2 秒抛出 TimeoutError
    except Exception as e:
        print("失败：", e)
```

### 实战：用线程池下载网页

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

### 怎么选？

| 情况 | 用什么 |
| --- | --- |
| I/O 密集、代码是阻塞式的 | `ThreadPoolExecutor` |
| CPU 密集 | `ProcessPoolExecutor` |
| 大量连接（成千上万） | `asyncio`（第 7 章） |
| 要跨机器分散 | 多程序、任务队列（Celery 等） |

:::tip[💡 小技巧]
`ThreadPoolExecutor.map()` 会保留输入顺序，`as_completed()` 则是完成顺序。要对应原本顺序用 `map`，要即时处理结果用 `as_completed`。
:::

:::warning[⚠️ 常见错误]
`f.result()` 若不放在 `try` 里，任务内的异常会在调用 `result()` 时才被抛出。请记得处理。
:::

:::example[📝 例题 1：用 submit 并收集结果]
**题目**：用 `ThreadPoolExecutor` 提交三个 `square(i)` 任务（i = 1, 2, 3），收集结果。

**步骤**：

1. `with ThreadPoolExecutor(max_workers=3) as ex:`。
2. `futures = [ex.submit(square, i) for i in (1, 2, 3)]`。
3. `print([f.result() for f in futures])`。

**解答**：

```python
from concurrent.futures import ThreadPoolExecutor

def square(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(square, i) for i in (1, 2, 3)]
    print([f.result() for f in futures])   # [1, 4, 9]
```
:::

:::example[📝 例题 2：谁先完成？]
**题目**：用 `as_completed` 访问两个不同大小的任务：`sleep_and_return(0.3, "slow")` 与 `sleep_and_return(0.1, "fast")`，打印完成的顺序。

**步骤**：

1. 写 `sleep_and_return(delay, value)`：`time.sleep(delay); return value`。
2. `futures = [ex.submit(sleep_and_return, 0.3, "slow"), ex.submit(sleep_and_return, 0.1, "fast")]`。
3. 用 `for f in as_completed(futures): print(f.result())`。

**解答**：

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
        print(f.result())      # 先打印 fast，再打印 slow
```
:::

:::try[🧪 试一试]
把 6-4 例题 2 的 `ThreadPoolExecutor` 改成 `ProcessPoolExecutor`，并把主程序放在 `if __name__ == "__main__":` 之下，跑跑看结果是否一样。
:::

:::challenge[🔥 挑战题]
写一个程序：有一个 `[1, 2, ..., 20]` 的列表，用 `ProcessPoolExecutor` 并行计算每个数的平方、再用 `ThreadPoolExecutor` 计算 `time.sleep(0.1)` 的 20 个任务，分别量出两种所需的时间。（记得加上 `if __name__ == "__main__":` 保护，且传给 `ProcessPoolExecutor` 的函数要定义在模块顶层。）
:::

:::key[🔑 名词卡]
**进程（process）**：独立的执行环境，有自己的内存。**线程（thread）**：进程内的执行路线，共享内存。**GIL**：同一时间只能有一个线程执行字节码。**竞态条件**：多线程交错造成错误结果。**Lock**：一次只允许一个线程进入的锁。**Queue**：线程／进程间安全传数据。**Pool**：一群工作进程。**`concurrent.futures`**：Executor、Future、`submit`、`map`、`as_completed`。
:::

:::quiz[🧠 小测 6-4]
**1. `concurrent.futures` 里，哪个执行器适合 CPU 密集工作？**
- [x] `ProcessPoolExecutor`
- [ ] `ThreadPoolExecutor`
- [ ] `AsyncExecutor`

**2. `ex.submit(fn, x)` 返回什么？**
- [x] Future 对象
- [ ] fn 的结果
- [ ] 一个新的线程

**3. `as_completed(futures)` 的顺序是？**
- [x] 完成的先后顺序
- [ ] 提交的顺序
- [ ] 字母顺序

**4. `ThreadPoolExecutor` 与手动 `Thread` 比，好在？**
- [x] 自动管理工作线程，代码更简单
- [ ] 速度一定比较快
- [ ] 不受 GIL 限制
:::

:::tip[💡 小技巧]
只要少量任务时，可以直接用 `executor.submit(fn, arg)` 拿到 Future，再用 `future.result()` 取结果——比 `map` 更有弹性。
:::

:::exam[🏆 大测：第 6 章]
**1. 线程和进程最大的差别是？**
- [x] 线程共享内存，进程各自独立
- [ ] 线程不能同时执行
- [ ] 进程不能创建太多个

**2. CPU 密集的工作应该用？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `print`

**3. `t.join()` 的用途是？**
- [x] 等待线程结束
- [ ] 开始线程
- [ ] 停止线程

**4. 竞态条件会发生在？**
- [x] 多个线程同时读写同一个变量时
- [ ] 只有一个线程时
- [ ] 只使用 Queue 时

**5. 哪个工具可以解决竞态条件？**
- [x] `threading.Lock`
- [ ] `time.sleep`
- [ ] `print`

**6. `multiprocessing.Pool.map` 的函数必须是？**
- [x] 模块最上层的普通函数
- [ ] lambda
- [ ] 类的方法（一定可以）

**7. Windows 上使用 `multiprocessing` 一定要写？**
- [x] `if __name__ == "__main__":`
- [ ] `input()`
- [ ] `print("start")`

**8. 子进程要传结果回父进程，可以用？**
- [x] `Queue`
- [ ] 全局变量
- [ ] `print`

**9. `ThreadPoolExecutor.map` 返回的结果顺序是？**
- [x] 依照输入顺序
- [ ] 依照完成顺序
- [ ] 随机

**10. `Future.result(timeout=2)` 超过时间会？**
- [x] 抛出 `TimeoutError`
- [ ] 返回 0
- [ ] 自动取消所有任务

**11. 哪个情况最适合用 `asyncio` 而不是线程？**
- [x] 成千上万个同时的网络连接
- [ ] 大量 CPU 计算
- [ ] 读一个小文件

**12. GIL 是指？**
- [x] 全局解释器锁
- [ ] 全局接口层
- [ ] 群组网络锁
:::
