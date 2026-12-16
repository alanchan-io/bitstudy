---
title: 'Concurrency: threading, multiprocessing and concurrent.futures'
order: 6
level: 4
minutes: 26
summary: 'Making a program "do many things at once": the difference between processes and threads, the effect of the GIL, Lock to prevent race conditions, multiprocessing for real parallel CPU work, and the elegant concurrent.futures API.'
---

:::note[📌 Key points]
A computer has many cores, but your program often uses only one. This chapter shows you how to safely use more of them: ① the difference between processes and threads ② handling I/O with `threading` and a `Lock` ③ real parallel CPU work with `multiprocessing` ④ writing clean concurrent code with `concurrent.futures`.
:::

## 6-1 Processes, threads and the GIL

### Process vs thread

| | Process | Thread |
| --- | --- | --- |
| Memory | Separate for each | Shares the memory of the same process |
| Creation cost | Higher | Lower |
| Communication | Queue, Pipe, files | Share variables directly (careful!) |
| Good for | CPU-bound | I/O-bound |

- **Process**: a program that is running. Each process has its own memory space.
- **Thread**: a path of execution inside a process. Multiple threads in the same process **share memory**.

### Recapping the GIL

Chapter 5 said: CPython has a **GIL (Global Interpreter Lock)** — only one thread can execute Python bytecode at a time.

So:

- **CPU-bound** work (lots of computation) → use `multiprocessing` (multiple processes, each with its own GIL).
- **I/O-bound** work (waiting for the network, waiting for files) → use `threading` or `asyncio` (the GIL is released while waiting).

### Concurrency vs parallelism

- **Concurrency**: dealing with many things at the same time (interleaved).
- **Parallelism**: really doing many things at the same instant (needs multiple cores).

In Python, multithreading is usually “concurrency”; only multiprocessing can achieve “parallelism”.

:::tip[💡 Tip]
Before choosing a tool, ask: “Is my program waiting (I/O) or computing (CPU)?” Waiting → threads or asyncio; computing → processes.
:::

:::warning[⚠️ Common mistake]
Thinking “adding more threads always makes it faster”. If the work is doing maths, threading may actually make it slower because of context switching and lock contention.
:::

:::example[📝 Example 1: Classifying the work]
**Question**: For the following three jobs, should you use threading or multiprocessing?
1. Download 20 images
2. Compute the primes among 10 million numbers
3. Read 10 large files and count the words

**Steps**:

1. Downloading and reading files spend most of their time “waiting” → I/O-bound.
2. Prime computation spends most of its time “computing” → CPU-bound.

**Answer**: 1 and 3 use `threading` (or asyncio); 2 uses `multiprocessing`.
:::

:::example[📝 Example 2: Count how many cores your computer has]
**Question**: Use `os.cpu_count()` to print the number of CPU cores on this computer, and think about how many processes `multiprocessing.Pool` should start.

**Steps**:

1. `import os`.
2. `print(os.cpu_count())`.
3. Usually start as many processes as there are cores (or a little fewer).

**Answer**:

```python
import os
print(os.cpu_count())     # e.g. 8
```
:::

:::quiz[🧠 Quiz 6-1]
**1. What do multiple threads in the same process share?**
- [x] The memory space
- [ ] Separate memory of their own
- [ ] Nothing at all

**2. CPU-bound work in CPython should use?**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] A single loop

**3. Which kind of work is most affected by the GIL?**
- [x] Pure Python CPU computation
- [ ] Waiting for a network response
- [ ] Reading a file

**4. What does “parallelism” emphasise?**
- [x] Truly executing at the same instant
- [ ] Interleaving many things
- [ ] The program being longer
:::

## 6-2 threading and Lock

### Creating a thread

```python
import threading, time

def worker(name):
    print(f"{name} started")
    time.sleep(1)
    print(f"{name} finished")

t1 = threading.Thread(target=worker, args=("A",))
t2 = threading.Thread(target=worker, args=("B",))

t1.start()
t2.start()
t1.join()      # wait for t1 to finish
t2.join()      # wait for t2 to finish
print("All done")
```

- `Thread(target=function, args=tuple_of_arguments)` creates a thread.
- `start()` begins running; `join()` waits for it to finish.
- The two `time.sleep(1)` calls happen at the same time, so the total is about 1 second, not 2.

### Race condition

Multiple threads modifying the same variable at the same time can go wrong:

```python
import threading

counter = 0

def increment():
    global counter
    for _ in range(100_000):
        counter += 1        # this line is not atomic!

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # may be less than 200000!
```

`counter += 1` is really three steps: read → add 1 → write back. When two threads interleave, they overwrite each other's results.

### Lock: let one at a time in

```python
import threading

counter = 0
lock = threading.Lock()

def increment():
    global counter
    for _ in range(100_000):
        with lock:          # only the holder of the lock can run this; released automatically on exit
            counter += 1

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # always 200000
```

### queue.Queue: a thread-safe data channel

```python
import queue, threading

q = queue.Queue()

def producer():
    for i in range(3):
        q.put(i)
    q.put(None)          # sentinel: tells the consumer to stop

def consumer():
    while True:
        item = q.get()
        if item is None:     # stop when the sentinel arrives
            break
        print("got", item)

t1 = threading.Thread(target=producer)
t2 = threading.Thread(target=consumer)
t1.start(); t2.start()
t1.join(); t2.join()
```

`queue.Queue` has a lock built in, so multiple threads can safely put and get data. Do not use `while not q.empty()` to decide whether to keep going: if the consumer starts before the producer, `q.empty()` is `True` and the consumer exits immediately. The safe pattern is for the producer to put a sentinel (such as `None`) at the end, for the consumer to `break` when it sees it, and to call `join()` so the program waits for both threads to finish.

:::tip[💡 Tip]
When writing multithreaded code, try to keep threads from **sharing mutable data**. When you must share, use a Lock or a Queue.
:::

:::warning[⚠️ Common mistake]
The indentation of `with lock:` must be right. If the lock's scope is too large, the program goes back to “one at a time”; if it is too small, it doesn't protect the whole operation.
:::

:::example[📝 Example 1: Two threads each sleep one second]
**Question**: Write a program: two threads each call `time.sleep(1)`; measure the total time taken (it should be about 1 second).

**Steps**:

1. Create `t1` and `t2` with target `time.sleep` and args `(1,)`.
2. `start()` both.
3. After `join()`ing both, measure the time.

**Answer**:

```python
import threading, time

start = time.perf_counter()
t1 = threading.Thread(target=time.sleep, args=(1,))
t2 = threading.Thread(target=time.sleep, args=(1,))
t1.start(); t2.start()
t1.join(); t2.join()
print(f"{time.perf_counter() - start:.1f} seconds")   # about 1.0 seconds
```
:::

:::example[📝 Example 2: Protect a shared variable with a Lock]
**Question**: The `counter` example above does not give 200000. Fix it with `threading.Lock`.

**Steps**:

1. Create `lock = threading.Lock()`.
2. In `increment`, wrap `counter += 1` in `with lock:`.
3. Run it again and confirm it is always 200000.

**Answer**:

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

:::try[🧪 Try it]
Remove the `Lock`, change the loop count to one million, run it several times and observe whether `counter` is the same every time.
:::

:::quiz[🧠 Quiz 6-2]
**1. What does `threading.Thread(target=worker, args=("A",))` do?**
- [x] Creates a thread that calls `worker("A")` when it runs
- [ ] Immediately finishes running `worker("A")`
- [ ] Creates a process

**2. What does `t.join()` do?**
- [x] Waits for t to finish running
- [ ] Starts t
- [ ] Deletes t

**3. Why does `counter += 1` go wrong with multiple threads?**
- [x] It consists of several steps (“read, add one, write back”) that can interleave
- [ ] Python does not support addition
- [ ] Because of the GIL

**4. Which tool can safely pass data between threads?**
- [x] `queue.Queue`
- [ ] A global variable
- [ ] `print`
:::

## 6-3 multiprocessing

`multiprocessing` creates **new processes**; each process has its own Python interpreter and memory, so it can get around the GIL and truly run CPU work in parallel.

```python
import multiprocessing

def square(n):
    return n * n

if __name__ == "__main__":
    with multiprocessing.Pool(4) as pool:      # 4 processes
        print(pool.map(square, range(10)))
        # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```

- `pool.map(function, data)`: splits the data among the processes and returns a list of results.
- The Pool is closed automatically when the `with` block ends.
- On **Windows and macOS**, child processes re-import your file, so you **must write `if __name__ == "__main__":`**.

### Process and Queue

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("A greeting from the child process")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # A greeting from the child process
    p.join()
```

A child process cannot directly modify ordinary variables of the parent — data has to come back through a `Queue`, a `Pipe` or a return value.

:::tip[💡 Tip]
The function passed to `pool.map` must be a **plain function at the top level of a module** (not a lambda or a nested function), because another process has to be able to import it.
:::

:::warning[⚠️ Common mistake]
Forgetting `if __name__ == "__main__":` on Windows/macOS leads to child processes being restarted over and over and then crashing.
:::

:::example[📝 Example 1: Square numbers in parallel with a Pool]
**Question**: Use `multiprocessing.Pool` to compute the square of each number in `range(10)` and print the results.

**Steps**:

1. `import multiprocessing`.
2. Define `square(n)` at module level.
3. Use `with multiprocessing.Pool(4) as pool: print(pool.map(square, range(10)))`.

**Answer**:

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

:::example[📝 Example 2: Collect results with a Queue]
**Question**: Create a child process that puts `"Done"` into a Queue, and have the parent process read it out.

**Steps**:

1. `from multiprocessing import Process, Queue`.
2. The child process `worker(q)` runs `q.put("Done")`.
3. The parent process runs `p.start(); print(q.get()); p.join()`.

**Answer**:

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("Done")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # Done
    p.join()
```
:::

:::try[🧪 Try it]
Use `multiprocessing.cpu_count()` to see how many cores your computer has, then use `Pool(cpu_count())` to compute the sum of 1 to 100000.
:::

:::quiz[🧠 Quiz 6-3]
**1. What does `multiprocessing.Pool(4)` create?**
- [x] 4 worker processes
- [ ] 4 threads
- [ ] 4 files

**2. Why do you need `if __name__ == "__main__":` on Windows?**
- [x] Child processes re-import the file, so this avoids endless restarts
- [ ] It looks nicer
- [ ] Otherwise you cannot use a Queue

**3. How do you pass data between a child process and the parent process?**
- [x] With a Queue or a return value
- [ ] Directly change the parent process's global variables
- [ ] Only with print

**4. What is the biggest advantage of multiprocessing?**
- [x] It gets around the GIL and runs CPU work truly in parallel
- [ ] It starts faster
- [ ] You don't have to write code
:::

## 6-4 concurrent.futures and practical patterns

Since Python 3.2 there has been a higher-level module, **`concurrent.futures`**, that wraps “thread pools” and “process pools” behind the same interface:

```python
from concurrent.futures import ThreadPoolExecutor

def download(url):
    ...  # fake network request

urls = ["https://example.com/a", "https://example.com/b"]
with ThreadPoolExecutor(max_workers=4) as ex:
    results = list(ex.map(download, urls))
```

Switching to multiprocessing takes just one word (note the `if __name__ == "__main__":` guard, which is required so that spawn on Windows/macOS works correctly):

```python
from concurrent.futures import ProcessPoolExecutor

def heavy_cpu_task(x):
    ...  # a top-level function that returns the result

if __name__ == "__main__":
    data = [...]
    with ProcessPoolExecutor(max_workers=4) as ex:
        results = list(ex.map(heavy_cpu_task, data))
```

The function passed to `ex.map` must be a **picklable module-level function** (not a lambda or a nested function defined inside another function), because the child processes locate it through pickle.

### submit and as_completed

```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def task(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(task, i) for i in range(5)]
    for f in as_completed(futures):    # whoever finishes first is delivered first
        print(f.result())
```

- `submit(function, args)` returns a **Future**: an object that represents “there will be a result in the future”.
- `f.result()` waits until there is a result (or raises the error).
- `as_completed(futures)` iterates in completion order — good for “handle each one as soon as it finishes”.

### Error handling and timeouts

```python
with ThreadPoolExecutor() as ex:
    f = ex.submit(task, 1)
    try:
        print(f.result(timeout=2))     # raises TimeoutError after 2 seconds
    except Exception as e:
        print("Failed:", e)
```

### In practice: downloading pages with a thread pool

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

### How to choose?

| Situation | Use |
| --- | --- |
| I/O-bound, blocking code | `ThreadPoolExecutor` |
| CPU-bound | `ProcessPoolExecutor` |
| Huge numbers of connections (thousands) | `asyncio` (Chapter 7) |
| Spread across machines | multiple processes, task queues (Celery etc.) |

:::tip[💡 Tip]
`ThreadPoolExecutor.map()` keeps the input order, while `as_completed()` gives completion order. Use `map` when you need to match the original order, and `as_completed` when you want to handle results as they arrive.
:::

:::warning[⚠️ Common mistake]
If `f.result()` is not inside a `try`, an exception from the task is only raised when you call `result()`. Remember to handle it.
:::

:::example[📝 Example 1: Submit with submit and collect the results]
**Question**: Use `ThreadPoolExecutor` to submit three `square(i)` tasks (i = 1, 2, 3) and collect the results.

**Steps**:

1. `with ThreadPoolExecutor(max_workers=3) as ex:`.
2. `futures = [ex.submit(square, i) for i in (1, 2, 3)]`.
3. `print([f.result() for f in futures])`.

**Answer**:

```python
from concurrent.futures import ThreadPoolExecutor

def square(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(square, i) for i in (1, 2, 3)]
    print([f.result() for f in futures])   # [1, 4, 9]
```
:::

:::example[📝 Example 2: Who finishes first?]
**Question**: Use `as_completed` to iterate over two tasks of different sizes: `sleep_and_return(0.3, "slow")` and `sleep_and_return(0.1, "fast")`, and print the order they finish in.

**Steps**:

1. Write `sleep_and_return(delay, value)`: `time.sleep(delay); return value`.
2. `futures = [ex.submit(sleep_and_return, 0.3, "slow"), ex.submit(sleep_and_return, 0.1, "fast")]`.
3. Use `for f in as_completed(futures): print(f.result())`.

**Answer**:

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
        print(f.result())      # prints fast first, then slow
```
:::

:::try[🧪 Try it]
Change the `ThreadPoolExecutor` in Example 2 of 6-4 to `ProcessPoolExecutor`, put the main program under `if __name__ == "__main__":`, and see whether the results are the same.
:::

:::challenge[🔥 Challenge]
Write a program: given a list `[1, 2, ..., 20]`, use `ProcessPoolExecutor` to compute the square of each number in parallel, then use `ThreadPoolExecutor` to run 20 tasks of `time.sleep(0.1)`; measure the time each of the two takes. (Remember the `if __name__ == "__main__":` guard, and define the function passed to `ProcessPoolExecutor` at module top level.)
:::

:::key[🔑 Glossary]
**Process**: an independent execution environment with its own memory. **Thread**: a path of execution inside a process, sharing memory. **GIL**: only one thread can execute bytecode at a time. **Race condition**: wrong results caused by threads interleaving. **Lock**: a lock that lets only one thread in at a time. **Queue**: a safe way to pass data between threads/processes. **Pool**: a group of worker processes. **`concurrent.futures`**: Executor, Future, `submit`, `map`, `as_completed`.
:::

:::quiz[🧠 Quiz 6-4]
**1. In `concurrent.futures`, which executor is suitable for CPU-bound work?**
- [x] `ProcessPoolExecutor`
- [ ] `ThreadPoolExecutor`
- [ ] `AsyncExecutor`

**2. What does `ex.submit(fn, x)` return?**
- [x] A Future object
- [ ] The result of fn
- [ ] A new thread

**3. What order does `as_completed(futures)` follow?**
- [x] The order in which they finish
- [ ] The order in which they were submitted
- [ ] Alphabetical order

**4. Compared with manual `Thread`, what is good about `ThreadPoolExecutor`?**
- [x] It manages worker threads automatically and the code is simpler
- [ ] It is always faster
- [ ] It is not limited by the GIL
:::

:::tip[💡 Tip]
When there are only a few tasks, you can call `executor.submit(fn, arg)` to get a Future, then use `future.result()` to get the result — more flexible than `map`.
:::

:::exam[🏆 Chapter 6 test]
**1. What is the biggest difference between a thread and a process?**
- [x] Threads share memory; processes are independent
- [ ] Threads cannot run at the same time
- [ ] You cannot create too many processes

**2. CPU-bound work should use?**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `print`

**3. What is `t.join()` for?**
- [x] Waiting for the thread to finish
- [ ] Starting the thread
- [ ] Stopping the thread

**4. A race condition happens when?**
- [x] Multiple threads read and write the same variable at the same time
- [ ] There is only one thread
- [ ] You only use a Queue

**5. Which tool can solve a race condition?**
- [x] `threading.Lock`
- [ ] `time.sleep`
- [ ] `print`

**6. The function passed to `multiprocessing.Pool.map` must be?**
- [x] A plain function at the top level of a module
- [ ] A lambda
- [ ] A method of a class (always works)

**7. On Windows, when using `multiprocessing` you must write?**
- [x] `if __name__ == "__main__":`
- [ ] `input()`
- [ ] `print("start")`

**8. To pass a result from a child process back to the parent process, you can use?**
- [x] `Queue`
- [ ] A global variable
- [ ] `print`

**9. In what order does `ThreadPoolExecutor.map` return results?**
- [x] In input order
- [ ] In completion order
- [ ] Randomly

**10. If `Future.result(timeout=2)` exceeds the time, what happens?**
- [x] It raises `TimeoutError`
- [ ] It returns 0
- [ ] It cancels all tasks automatically

**11. Which situation is most suitable for `asyncio` rather than threads?**
- [x] Thousands of simultaneous network connections
- [ ] Heavy CPU computation
- [ ] Reading one small file

**12. What does GIL stand for?**
- [x] Global Interpreter Lock
- [ ] Global Interface Layer
- [ ] Group Network Lock
:::
