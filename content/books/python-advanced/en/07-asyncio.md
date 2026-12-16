---
title: 'Async Programming: asyncio and the Event Loop'
order: 7
level: 4
minutes: 32
summary: 'Waiting for many things at once on a single thread: async/await, the event loop, Task, TaskGroup, Queue and common traps.'
---

:::note[📌 Key points]
When a program has to wait for the network, a file or a database, instead of waiting idly you can do other things while you wait. That is asynchronous (async) programming. This chapter starts with "why" and goes all the way to `TaskGroup`, `Queue` and real-world traps.
:::

## 7-1 Why do we need async?

Picture ordering at a restaurant: the **synchronous** way is to stand at the counter until the cook is done before the next person is served; the **asynchronous** way is to take a numbered ticket first and come back when your number is called.

In a computer, "waiting" usually comes from I/O: network requests, disk reads and writes, database queries. While it waits, the CPU is actually idle.

Use `time.sleep` to simulate three tasks that each take 1 second:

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

The three tasks wait in line — 3 seconds in total. Now switch to `asyncio`:

```python
import asyncio

async def fetch(name):
    await asyncio.sleep(1)
    print(f"{name} done")

async def main():
    await asyncio.gather(fetch("A"), fetch("B"), fetch("C"))

asyncio.run(main())
```

Now it takes only about 1 second in total.

The key points:

- `async def` defines a **coroutine function**; calling it does not run it immediately but returns a coroutine object.
- `await` is where you "yield control": wait for this asynchronous operation to finish while letting the event loop run other things.
- `asyncio.run(...)` starts the **event loop** and begins running your coroutine.
- `asyncio.gather(...)` puts several coroutines into the queue together and waits for them concurrently.

:::tip[💡 Tip]
Never use `time.sleep()` inside a coroutine — it **blocks the whole event loop**. To sleep, use `await asyncio.sleep()`.
:::

:::warning[⚠️ Common mistake]
Calling a coroutine inside `async def` without `await`: `fetch("A")` only returns a coroutine object and never runs at all. If you see `RuntimeWarning: coroutine 'fetch' was never awaited`, this is the problem.
:::

:::example[📝 Example 1: Two requests in parallel]
**Question**: Write two coroutines `get_user()` and `get_orders()` that each `await asyncio.sleep(1)`. Run them concurrently and measure the total time.

**Steps**:

1. Define both coroutines with `async def`.
2. In `main()`, wait for both at the same time with `asyncio.gather(...)`.
3. Time it with `time.perf_counter()`.

**Answer**:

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

:::example[📝 Example 2: Sequential await vs gather]
**Question**: With three coroutines that each take 1 second, run them once with "sequential await" and once with `gather`: how much do the times differ?

**Steps**:

1. Write a `job(n)` coroutine: `await asyncio.sleep(1)`.
2. `for n in range(3): await job(n)` → sequential, about 3 seconds.
3. `await asyncio.gather(*(job(n) for n in range(3)))` → concurrent, about 1 second.

**Answer**:

```python
import asyncio, time

async def job(n):
    await asyncio.sleep(1)
    return n

async def main():
    start = time.perf_counter()
    for n in range(3):
        await job(n)
    print(f"sequential: {time.perf_counter() - start:.1f}s")     # about 3.0s

    start = time.perf_counter()
    await asyncio.gather(*(job(n) for n in range(3)))
    print(f"concurrent: {time.perf_counter() - start:.1f}s")     # about 1.0s

asyncio.run(main())
```
:::

:::quiz[🧠 Quiz 7-1]
**1. What do you get when you call a function defined with `async def fetch():`?**
- [x] A coroutine object; it has not run yet
- [ ] The finished result of the call
- [ ] A new thread

**2. Why can't you use `time.sleep()` inside a coroutine?**
- [x] It blocks the entire event loop
- [ ] It can only sleep for 1 second
- [ ] It cannot be imported inside async code

**3. What kind of work is async best suited to?**
- [x] I/O waits such as waiting for the network or a file
- [ ] Lots of CPU computation
- [ ] Work that needs no waiting at all

**4. What does `asyncio.gather(a(), b())` return?**
- [x] A list of the two coroutines' results (in the order passed)
- [ ] The result of whichever finishes first
- [ ] `None`
:::

## 7-2 The event loop, Tasks and traps

### What is the event loop?

An event loop is "a loop that keeps turning": it holds a to-do list (coroutines), picks one that can run, pauses it at `await`, and switches to the next. **Everything happens on the same thread**, which is why it is called "cooperative multitasking" — the program itself decides when to yield.

### Tasks: make coroutines really start running

`asyncio.create_task(coro)` puts the coroutine into the event loop and lets it **start running in the background**:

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

### Timeouts, cancellation and exceptions

```python
async def slow():
    await asyncio.sleep(10)

async def main():
    try:
        await asyncio.wait_for(slow(), timeout=1)
    except asyncio.TimeoutError:
        print("too slow")
```

- `asyncio.wait_for(coro, timeout=...)`: cancels the coroutine when time runs out.
- `task.cancel()`: asks to cancel a Task; the cancelled coroutine receives `asyncio.CancelledError`.
- An exception inside a coroutine surfaces when you `await` it — so don't forget to handle it.

### Common traps

1. **Blocking calls**: doing CPU-heavy work (for example a big loop) directly inside the event loop freezes the whole loop; handing it to `asyncio.to_thread()` does not help either, because threads are still limited by the GIL. CPU-heavy work should be given to `multiprocessing` or `ProcessPoolExecutor`.
2. **Forgetting await**: see the previous section.
3. **Too many Tasks at once**: use `asyncio.Semaphore` to limit how many run at the same time.

```python
sem = asyncio.Semaphore(10)

async def limited(i):
    async with sem:
        await asyncio.sleep(0.1)
```

:::tip[💡 Tip]
Turn on `asyncio.run(main(), debug=True)` while debugging — it tells you about coroutines that run too long or were never awaited.
:::

:::warning[⚠️ Common mistake]
Mixing up a *coroutine function* with a *coroutine object*: `asyncio.gather(fetch("A"), fetch("B"))` is right (calling them gives coroutine objects); `asyncio.gather(fetch, fetch)` raises `TypeError`.
:::

:::example[📝 Example 1: Download three pages at once]
**Question**: Using `aiohttp` (illustrative), fetch three URLs at once, limiting to at most 2 at a time.

**Steps**:

1. Create a `Semaphore(2)`.
2. Inside `async with sem:`, do `await session.get(url)` for each request.
3. Collect the results with `asyncio.gather`.

**Answer**:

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

:::example[📝 Example 2: A Task's done() and result()]
**Question**: Create a task with `create_task`, call `task.done()` once before and once after it finishes, and use `task.result()` to get the value after it completes.

**Steps**:

1. `async def quick(): await asyncio.sleep(0.1); return 42`.
2. `t = asyncio.create_task(quick())`.
3. Check `t.done()` right away → False; after `await t`, `t.result()` → 42.

**Answer**:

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

:::try[🧪 Try it]
Write a coroutine `tick(n)` that prints a number every 0.5 seconds, three times. At the same time, start another `tock(3)` with `create_task` and watch their outputs interleave.
:::

:::quiz[🧠 Quiz 7-2]
**1. What does `asyncio.create_task(coro)` do?**
- [x] Schedules the coroutine on the event loop so it starts running in the background
- [ ] Runs it to completion synchronously
- [ ] Creates a new OS thread

**2. Which kind of work is least suitable inside the event loop?**
- [x] A long CPU-bound computation
- [ ] Waiting for a network response
- [ ] Waiting for a file read

**3. What does `asyncio.wait_for(coro, timeout=1)` do?**
- [x] Cancels the coroutine if it takes more than 1 second
- [ ] Forces the coroutine to sleep for 1 second
- [ ] Runs the coroutine one more time

**4. When does `task.done()` return True?**
- [x] When the Task has completed, been cancelled or raised an exception
- [ ] Only when it completed successfully
- [ ] Always False
:::

## 7-3 Around async: async with, async for and TaskGroup

### async with: asynchronous resource management

Things like files and network connections that must be closed when done need `async with` in the async world:

```python
async def fetch_page(url):
    async with aiohttp.ClientSession() as session:      # closed automatically on exit
        async with session.get(url) as resp:
            return await resp.text()
```

To write your own async context manager, you can use `@asynccontextmanager`:

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def timed():
    import time
    start = time.perf_counter()
    yield
    print(f"elapsed {time.perf_counter() - start:.2f} seconds")
```

### async for and async generators

Normal generators use `yield`; async generators use `async def` plus `yield`, and you add `async` when walking them:

```python
async def ticker(n):
    for i in range(n):
        await asyncio.sleep(0.5)
        yield i

async def main():
    async for x in ticker(3):
        print(x)      # prints 0, 1, 2 every 0.5 seconds
```

### TaskGroup: structured concurrency (Python 3.11+)

`asyncio.gather` is very common, but it has one drawback: when one task fails, the other tasks do not stop automatically. `TaskGroup` solves this problem:

```python
async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(worker("A", 2))
        t2 = tg.create_task(worker("B", 1))
    # when leaving the with block, all Tasks are done
    print(t1.result(), t2.result())
```

- When leaving `async with`, the TaskGroup **waits for all Tasks to finish**.
- If any one Task raises an exception, the TaskGroup **cancels the other Tasks** and raises the errors wrapped in an `ExceptionGroup`.
- Much safer than managing a pile of `create_task` calls by hand.

### asyncio.Queue: producers and consumers

When many coroutines need to "pass things to each other", use `asyncio.Queue`:

```python
import asyncio

async def producer(q):
    for i in range(3):
        await asyncio.sleep(0.1)
        await q.put(i)
    await q.put(None)             # end signal

async def consumer(q):
    while True:
        item = await q.get()
        if item is None:
            break
        print("got", item)

async def main():
    q = asyncio.Queue()
    await asyncio.gather(producer(q), consumer(q))

asyncio.run(main())
```

:::tip[💡 Tip]
The only difference between `async with` and `with`, and between `async for` and `for`, is whether there is an "asynchronous wait" inside. When you see `async`, it means "control may be yielded here".
:::

:::warning[⚠️ Common mistake]
`asyncio.Queue.get()` waits forever when the queue is empty. Remember to use `asyncio.wait_for(q.get(), timeout=...)`, or send an "end signal" like in the example.
:::

:::example[📝 Example 1: Producing data with an async generator]
**Question**: Write an async generator `arange(start, stop)` that does `await asyncio.sleep(0.01)` between items, then use `async for` to add up 0 to 4.

**Steps**:

1. `async def arange(start, stop):` with `for i in range(start, stop): await asyncio.sleep(0.01); yield i`.
2. In `main()`, `async for x in arange(0, 5): total += x`.
3. Print `total` (it should be 10).

**Answer**:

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

:::example[📝 Example 2: Running three tasks at once with TaskGroup]
**Question**: Use `asyncio.TaskGroup` to run three `worker`s at the same time and collect their return values.

**Steps**:

1. `async with asyncio.TaskGroup() as tg:`.
2. Create tasks with `tg.create_task(worker(i))`.
3. After leaving the `with` block, get the results with `.result()`.

**Answer**:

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

:::try[🧪 Try it]
Use `asyncio.Queue` to write a producer (puts a number 0–4 every 0.1 seconds) and a consumer (prints the numbers).
:::

:::quiz[🧠 Quiz 7-3]
**1. To walk an async generator, you use?**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**2. Which keyword enters an async context manager?**
- [x] `async with`
- [ ] `with`
- [ ] `await with`

**3. When one Task inside a `TaskGroup` fails, what happens?**
- [x] The other Tasks are cancelled and an error is raised
- [ ] The error is ignored and it keeps running
- [ ] The error is saved to a file
:::

## 7-4 In practice: limits, timeouts and exception handling

### I/O-bound vs CPU-bound

| Type | Examples | Suitable tools |
| --- | --- | --- |
| **I/O-bound** (always waiting) | Network requests, reading files, querying databases | `asyncio` |
| **CPU-bound** (always computing) | Image processing, heavy math | `multiprocessing`, `concurrent.futures.ProcessPoolExecutor` |

Putting CPU-heavy work in the event loop blocks all the coroutines together; in that case use `ProcessPoolExecutor` or `multiprocessing` to move the work to other processes (threads are limited by the GIL, so `asyncio.to_thread()` does not help). By contrast, for a "blocking I/O function that does not support async" (such as `time.sleep` below), you can use `asyncio.to_thread()` to hand it to a thread, and the event loop can still run other coroutines while it waits:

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

### Timeouts: asyncio.timeout (Python 3.11+)

```python
import asyncio

async def main():
    try:
        async with asyncio.timeout(1):
            await asyncio.sleep(10)
    except TimeoutError:
        print("over 1 second, giving up")

asyncio.run(main())
```

On older Python versions you can use `asyncio.wait_for(coro, timeout=1)`.

### What about partial failure?

`asyncio.gather(..., return_exceptions=True)` does not blow up the whole thing when one task fails; instead it puts the exception object into the results list:

```python
import asyncio

async def fail():
    raise ValueError("broken")

async def main():
    results = await asyncio.gather(fail(), asyncio.sleep(0.1, result=1),
                                   return_exceptions=True)
    print(results)   # [ValueError('broken'), 1]

asyncio.run(main())
```

### Retry: wrap a little helper yourself

```python
import asyncio

async def retry(coro_func, attempts=3, delay=0.5):
    for i in range(attempts):
        try:
            return await coro_func()
        except Exception as e:
            print(f"attempt {i + 1} failed: {e}")
            if i < attempts - 1:
                await asyncio.sleep(delay)
    raise RuntimeError("ran out of retries")
```

:::tip[💡 Tip]
When writing async code, ask yourself: "While this coroutine is waiting, does the event loop have anything else to do?" If not, using async will not make it faster.
:::

:::warning[⚠️ Common mistake]
`asyncio.CancelledError` inherits from `BaseException`, not `Exception`. Writing `except Exception:` will not accidentally catch the cancellation signal; but if you write `except BaseException:` or a bare `except:`, you will swallow "cancellation" too, and the Task cannot end properly.
:::

:::example[📝 Example 1: Running a blocking function with to_thread]
**Question**: There is a blocking function that does `time.sleep(1)`. Use `asyncio.to_thread` so waiting does not block the event loop; run three at once and measure the total time.

**Steps**:

1. `def blocking(name): time.sleep(1); return name`.
2. Use `asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))`.
3. Measure the time (about 1 second).

**Answer**:

```python
import asyncio, time

def blocking(name):
    time.sleep(1)
    return name

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(*(asyncio.to_thread(blocking, n) for n in "ABC"))
    print(results, f"{time.perf_counter() - start:.1f}s")   # ['A', 'B', 'C'] about 1.0s

asyncio.run(main())
```
:::

:::example[📝 Example 2: Partial failure]
**Question**: Two coroutines: one succeeds and returns 1, the other raises `ValueError`. Collect the results with `gather(return_exceptions=True)`.

**Steps**:

1. Write `ok()` that returns `1`.
2. Write `bad()` that raises `ValueError("x")`.
3. `await asyncio.gather(ok(), bad(), return_exceptions=True)`.

**Answer**:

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

:::try[🧪 Try it]
Rewrite the `retry` function so that when all three attempts fail, it prints "giving up" instead of raising an error.
:::

:::challenge[🔥 Challenge]
Without using any asyncio library, write a **mini event loop**: a queue plus a simple `loop.run_until_complete(coro)` that can run several coroutines in turn and switch at `await`.
:::

:::key[🔑 Glossary]
**Coroutine**: a function defined with `async def`. **Event loop**: the loop that runs coroutines in turn on a single thread. **Task**: a coroutine already scheduled on the event loop. **Semaphore**: limits how many run at once. **`TaskGroup`**: a structured concurrency tool. **`asyncio.Queue`**: passes data between coroutines. **`async with` / `async for`**: the async versions of with / for.
:::

:::quiz[🧠 Quiz 7-4]
**1. What should CPU-bound work use?**
- [x] `multiprocessing` or multiple processes
- [ ] Computing directly inside the event loop
- [ ] `asyncio.sleep`

**2. What is the purpose of `asyncio.to_thread()`?**
- [x] Hand a blocking function to a thread so it does not block the event loop
- [ ] Start a new Python interpreter
- [ ] Speed up CPU computation

**3. What does `gather(..., return_exceptions=True)` do with a failed task?**
- [x] Puts the exception object into the results list without stopping the other tasks
- [ ] Cancels all tasks immediately
- [ ] Ignores the error and returns None
:::

:::tip[💡 Tip]
To run several coroutines at the same time, create tasks with `asyncio.create_task()` (they start running right away), then `await asyncio.gather(...)` to wait for them all to finish.
:::

:::exam[🏆 Chapter 7 test]
**1. What does `await` do?**
- [x] Waits for the async operation to finish while yielding control to the event loop
- [ ] Pauses the whole computer
- [ ] Starts a new thread

**2. What happens at `asyncio.run(main())`?**
- [x] It creates the event loop and runs the `main()` coroutine
- [ ] It only syntax-checks `main`
- [ ] It turns `main` into a thread

**3. Three coroutines that each wait 1 second run under `asyncio.gather`. About how long does it take?**
- [x] 1 second
- [ ] 3 seconds
- [ ] 0 seconds

**4. To limit how many tasks run at once, use?**
- [x] `asyncio.Semaphore`
- [ ] `asyncio.sleep`
- [ ] `time.sleep`

**5. For CPU-heavy work inside a coroutine, the right approach is?**
- [x] Hand it to `ProcessPoolExecutor` or `multiprocessing`
- [ ] Run it with a plain `while` loop
- [ ] Speed it up with `time.sleep(0)`

**6. What is the difference between `await asyncio.sleep(1)` and `time.sleep(1)`?**
- [x] The first lets the event loop run other coroutines; the second blocks it
- [ ] They are identical
- [ ] The first is 1 second slower

**7. What does `asyncio.create_task()` create?**
- [x] A Task scheduled on the event loop
- [ ] A new thread
- [ ] A new process

**8. Which syntax do you use to walk an async generator?**
- [x] `async for`
- [ ] `for`
- [ ] `await for`

**9. In Python 3.11+, what is special about `TaskGroup`?**
- [x] If one Task fails it cancels the others
- [ ] It can only be used for timing
- [ ] It does not need `async with`

**10. What is `asyncio.timeout(1)`?**
- [x] An async context manager that cancels after 1 second
- [ ] A function that makes the program sleep 1 second
- [ ] A scheduler that runs once every 1 second

**11. What is the result of `await asyncio.sleep(0.1, result=1)`?**
- [x] It returns 1 after waiting 0.1 seconds
- [ ] It returns None immediately
- [ ] A TypeError appears

**12. Which of the following is an "I/O-bound" task?**
- [x] Calling a network API and waiting for the response
- [ ] Computing pi to 100,000 decimal places
- [ ] Compressing a large image
:::
