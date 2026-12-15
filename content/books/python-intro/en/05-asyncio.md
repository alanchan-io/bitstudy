---
title: 'Async Python: asyncio and the Event Loop'
order: 5
level: 4
minutes: 28
summary: 'Wait for many things at once on a single thread: async/await, the event loop, Tasks and common traps.'
---

:::note[📌 Key points]
When a program has to wait for the network, a file or a database, waiting idly is a waste — do something else while you wait. That is asynchronous (async) programming.
:::

## 5-1 Why async?

Picture ordering at a restaurant: the **synchronous** way is to stand at the counter until the cook is done before the next person is served. The **asynchronous** way is to take a numbered ticket and come back when your number is called.

In a computer, “waiting” usually comes from I/O: network requests, disk reads and writes, database queries. While waiting, the CPU is actually idle.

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

Now it takes about 1 second.

The essentials:

- `async def` defines a **coroutine function**. Calling it does not run the body — it returns a coroutine object.
- `await` is where you *yield control*: wait for this async operation, and let the event loop run something else meanwhile.
- `asyncio.run(...)` starts the **event loop** and runs your coroutine.
- `asyncio.gather(...)` queues several coroutines and waits for all of them concurrently.

:::tip[💡 Tip]
Never call `time.sleep()` inside a coroutine — it **blocks the whole event loop**. To sleep, use `await asyncio.sleep()`.
:::

:::warning[⚠️ Common mistake]
Calling a coroutine inside `async def` without `await`: `fetch("A")` only returns a coroutine object and never runs. If you see `RuntimeWarning: coroutine 'fetch' was never awaited`, this is why.
:::

:::example[📝 Example 1: Two requests in parallel]
**Question**: Write two coroutines `get_user()` and `get_orders()` that each `await asyncio.sleep(1)`. Run them concurrently and measure the total time.

**Steps**:

1. Define both coroutines with `async def`.
2. In `main()`, wait for both with `asyncio.gather(...)`.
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

:::quiz[🧠 Quiz 5-1]
**1. What do you get when you call a function defined with `async def fetch():`?**
- [x] A coroutine object; it has not run yet
- [ ] The finished result of the call
- [ ] A new thread

**2. Why must you not use `time.sleep()` inside a coroutine?**
- [x] It blocks the entire event loop
- [ ] It can only sleep for 1 second
- [ ] It cannot be imported inside async code
:::

## 5-2 The event loop, Tasks and traps

### What is the event loop?

The event loop is “a loop that keeps turning”: it holds a to-do list of coroutines, picks one that can run, pauses it at `await`, and switches to another. **Everything happens on one thread**, which is why this is called cooperative multitasking — the program itself decides when to yield.

### Tasks: actually start a coroutine

`asyncio.create_task(coro)` schedules the coroutine on the event loop so it **starts running in the background**:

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

- `asyncio.wait_for(coro, timeout=...)` cancels the coroutine when time runs out.
- `task.cancel()` asks a Task to stop; the cancelled coroutine receives `asyncio.CancelledError`.
- Exceptions inside a coroutine surface when you `await` it — so don't forget to handle them.

### Common traps

1. **Blocking calls**: doing CPU-heavy work (a big loop, for example) inside the event loop freezes the whole loop. CPU-bound work belongs in `asyncio.to_thread()` or `multiprocessing`.
2. **Forgetting await**: see the previous section.
3. **Too many Tasks at once**: use `asyncio.Semaphore` to cap concurrency.

```python
sem = asyncio.Semaphore(10)

async def limited(i):
    async with sem:
        await asyncio.sleep(0.1)
```

:::tip[💡 Tip]
Turn on `asyncio.run(main(), debug=True)` while debugging — it reports coroutines that run too long or were never awaited.
:::

:::warning[⚠️ Common mistake]
Mixing up a *coroutine function* with a *coroutine object*: `asyncio.gather(fetch("A"), fetch("B"))` is right (calling them gives coroutine objects); `asyncio.gather(fetch, fetch)` raises `TypeError`.
:::

:::example[📝 Example 2: Download three pages at once]
**Question**: Using `aiohttp` (illustrative), fetch three URLs concurrently but allow at most 2 at a time.

**Steps**:

1. Create a `Semaphore(2)`.
2. Inside `async with sem:` do `await session.get(url)`.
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

:::try[🧪 Try it]
Write a coroutine `tick(n)` that prints a number every 0.5 s, three times. Start another `tock(3)` with `create_task` and watch the outputs interleave.
:::

:::challenge[🔥 Challenge]
With no asyncio library at all, build a **mini event loop**: a queue plus a simple `loop.run_until_complete(coro)` that runs several coroutines and switches at `await`.
:::

:::key[🔑 Glossary]
**Coroutine**: a function defined with `async def`. **Event loop**: the loop that runs coroutines one after another on a single thread. **Task**: a coroutine already scheduled on the loop. **Semaphore**: limits how many run at once.
:::

:::quiz[🧠 Quiz 5-2]
**1. What does `asyncio.create_task(coro)` do?**
- [x] Schedules the coroutine on the event loop so it starts in the background
- [ ] Runs it to completion synchronously
- [ ] Creates a new OS thread

**2. Which kind of work fits worst inside the event loop?**
- [x] Long CPU-bound computation
- [ ] Waiting for a network response
- [ ] Waiting for a file read
:::

:::exam[🏆 Chapter 5 test]
**1. What does `await` do?**
- [x] Waits for the async operation and yields control to the event loop
- [ ] Pauses the whole computer
- [ ] Starts a new thread

**2. What happens at `asyncio.run(main())`?**
- [x] Creates the event loop and runs the `main()` coroutine
- [ ] Only syntax-checks `main`
- [ ] Turns `main` into a thread

**3. Three coroutines that each wait 1 second run under `asyncio.gather`. About how long do they take?**
- [x] 1 second
- [ ] 3 seconds
- [ ] 0 seconds

**4. To limit how many tasks run at once, use…**
- [x] `asyncio.Semaphore`
- [ ] `asyncio.sleep`
- [ ] `time.sleep`

**5. For CPU-heavy work inside a coroutine, the right move is…**
- [x] hand it to `asyncio.to_thread()` or `multiprocessing`
- [ ] run it in a plain `while` loop
- [ ] speed it up with `time.sleep(0)`

**6. What is the difference between `await asyncio.sleep(1)` and `time.sleep(1)`?**
- [x] The first lets the event loop run other coroutines; the second blocks it
- [ ] They are identical
- [ ] The first is 1 second slower
:::
