---
title: 'CPython Internals: Bytecode, the GIL and Memory'
order: 5
level: 4
minutes: 34
summary: 'Lift the bonnet on Python: from source to AST, bytecode, reference counting, memory pools, the GIL and performance profiling tools.'
---

:::note[📌 Key points]
"Python is slow" is an impression many people have. In this chapter we open the bonnet of CPython (the most widely used Python implementation) and see how it really runs your program: compilation, bytecode, memory management, the GIL, and finally how to observe performance with tools.
:::

## 5-1 From source to execution: compilation and bytecode

Many people think Python is "interpreted directly line by line". In fact CPython first **compiles** your source code into **bytecode**, which a virtual machine (an execution loop) then runs.

The pipeline:

```text
hello.py ──parse──▶ AST ──compile──▶ code object (bytecode) ──▶ CPython VM executes it
```

You can see the bytecode with the built-in `dis` module:

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

Output (Python 3.12+; the `2` on the far left is the source line number):

```text
  2           0 RESUME                   0
              2 LOAD_FAST                0 (a)
              4 LOAD_FAST                1 (b)
              6 BINARY_OP                0 (+)
             10 RETURN_VALUE
```

Each line is one instruction of the CPython virtual machine (output before Python 3.11 looks slightly different: there is no `RESUME`, and the instruction offsets differ). This is a **stack-based virtual machine**: `LOAD_FAST` pushes a local variable onto the stack, `BINARY_OP` pops two values, computes and pushes the result back, and `RETURN_VALUE` returns.

The source code is compiled into a **code object**, which contains: `co_code` (bytecode), `co_consts` (constants), `co_names` (global names), `co_varnames` (local variable names) and so on. A `.pyc` file holds cached bytecode, but it is only written for **modules that are imported**: for example, when another program runs `import hello`, CPython writes the compiled result to `__pycache__/hello.cpython-313.pyc`, and the next import loads it directly without recompiling (the version number in the filename depends on your Python version). When you run `python hello.py` directly, `hello.py` is the main script and no `.pyc` is produced.

### What is inside a code object?

```python
def add(a, b):
    return a + b

code = add.__code__
print(code.co_varnames)   # ('a', 'b')
print(code.co_consts)     # (None,)
print(len(code.co_code))  # length of the bytecode
```

:::tip[💡 Tip]
Run `dis.dis(fn)` on a small function and you can immediately see what Python is doing. For example, in CPython 3.11+, `x += 1` compiles to `BINARY_OP 13 (+=)` whether `x` is a list or an integer; the difference is at runtime: a list dispatches to `list.__iadd__` and is modified in place, while an integer goes through `int.__add__`, creates a new object and rebinds the name.
:::

:::warning[⚠️ Common mistake]
"Python is an interpreted language" is only half true: the source is indeed not AOT-compiled to machine code, but CPython does compile it to bytecode before running, and `.pyc` files are cached.
:::

:::example[📝 Example 1: Comparing `+` and `+=`]
**Question**: Use `dis` to look at the bytecode difference between `a + b` and `a += b`.

**Steps**:

1. Define two small functions.
2. Run `dis.dis` on each.
3. Find the difference in `BINARY_OP`.

**Answer**:

```python
import dis

def f(a, b):
    return a + b       # BINARY_OP 0 (+)

def g(a, b):
    a += b             # BINARY_OP 13 (+=)
    return a

dis.dis(f)
dis.dis(g)
```
:::

:::example[📝 Example 2: Reading a code object]
**Question**: Write a function `square(n)` and print its `co_varnames`, `co_consts` and `co_names`.

**Steps**:

1. `def square(n): return n * n`.
2. Get the code object with `square.__code__`.
3. Print the three attributes.

**Answer**:

```python
def square(n):
    return n * n

code = square.__code__
print(code.co_varnames)   # ('n',)
print(code.co_consts)     # (None,)
print(code.co_names)      # ()
```
:::

:::quiz[🧠 Quiz 5-1]
**1. What is the first step CPython takes to run Python code?**
- [x] Compile the source into bytecode
- [ ] Convert it directly into CPU machine code
- [ ] Upload the program to the cloud

**2. What does the `dis` module do?**
- [x] Shows the bytecode of a function or module
- [ ] Interrupts program execution
- [ ] Measures the program's running time

**3. What is inside a `.pyc` file?**
- [x] Cached bytecode
- [ ] Source code
- [ ] Compiled C code

**4. What does the `LOAD_FAST` instruction do?**
- [x] Push a local variable onto the stack
- [ ] End the program
- [ ] Open a file
:::

## 5-2 Objects, reference counting and garbage collection

Inside CPython, "everything is an object". Underneath, every object is a `PyObject` struct:

```c
typedef struct _object {
    Py_ssize_t ob_refcnt;   /* reference count */
    PyTypeObject *ob_type;  /* type */
} PyObject;
```

CPython mainly manages memory with **reference counting**: each object remembers "how many things point at me"; when the number reaches 0 it is freed immediately.

```python
import sys

a = [1, 2, 3]
print(sys.getrefcount(a))   # 2 (a itself + the temporary reference passed to the function)
b = a
print(sys.getrefcount(a))   # 3
del b
print(sys.getrefcount(a))   # 2
```

- `sys.getrefcount(x)` usually returns 1 more than you expect, because calling the function adds one temporary reference.
- Small integers (-5 to 256) and some strings are **cached**, so with `a = 1; b = 1`, `a is b` is `True`.

**Reference cycles**: reference counting cannot handle a cycle like "A points to B and B points back to A". CPython has a second mechanism — the **cyclic garbage collector (cyclic GC)** — that periodically finds objects like this, which nobody uses but which point at each other.

:::tip[💡 Tip]
`sys.getrefcount` and `gc.collect()` are great tools for watching memory behaviour. To ask whether two things are the same object, use `is`; to ask whether their values are equal, use `==`.
:::

:::warning[⚠️ Common mistake]
Thinking `is` and `==` are the same. `is` compares object identity (whether they are the same object), while `==` compares values. Small integers (-5 to 256) are cached, so `1 is 1` is True; whether larger integers share an object depends on the situation. For example, with `a = 1000; b = int("1000")`, `a is b` is False: the 1000 in `a` comes from a constant placed in the code object at compile time, while `int("1000")` creates a new int object at runtime. Compare "values" with `==`.
:::

:::example[📝 Example 1: Watching reference counts]
**Question**: Create a list, print `sys.getrefcount`, then make another variable point at it and watch the number change.

**Steps**:

1. `import sys`
2. `a = []`; `print(sys.getrefcount(a))`
3. `b = a`; print again.

**Answer**: the count goes up by 1 (`b` is one more reference).

```python
import sys
a = []
print(sys.getrefcount(a))   # 2
b = a
print(sys.getrefcount(a))   # 3
```
:::

:::example[📝 Example 2: Reference cycles and gc]
**Question**: Create two objects that point at each other; after deleting the variables, use `gc.collect()` to observe how many objects are collected.

**Steps**:

1. Define a `Node` class.
2. `a = Node(); b = Node(); a.other = b; b.other = a`.
3. After `del a, b`, call `gc.collect()`.

**Answer**:

```python
import gc

class Node:
    pass

a = Node()
b = Node()
a.other = b
b.other = a
del a, b
print(gc.collect())    # number of objects collected (will be greater than 0)
```
:::

:::quiz[🧠 Quiz 5-2]
**1. What happens when an object's reference count becomes 0?**
- [x] The object is freed immediately
- [ ] The object moves to disk
- [ ] The program crashes

**2. To compare whether two objects have the same "value", you use?**
- [x] `==`
- [ ] `is`
- [ ] `type()`

**3. Why is the result of `sys.getrefcount(a)` usually 1 more than expected?**
- [x] Calling the function adds one temporary reference
- [ ] Because Python counts wrong
- [ ] Because `a` is cached

**4. Which mechanism collects reference cycles?**
- [x] The cyclic garbage collector (cyclic GC)
- [ ] Reference counting
- [ ] The `.pyc` cache
:::

## 5-3 GIL: Global Interpreter Lock

The **GIL (Global Interpreter Lock)** is one big lock inside CPython: at any one time, **only one thread** can execute Python bytecode.

Why is there a GIL? Because CPython's memory management (such as reference counting) is not thread-safe. Protecting the interpreter's internal state with one global lock is the simplest approach.

The effects of the GIL:

- **CPU-bound** multi-threaded programs cannot really run in parallel: `threading` does not speed up pure Python computation, and can even be slower.
- **I/O-bound** programs are fine: a thread releases the GIL while waiting on the network or disk.
- To truly parallelise CPU work, use `multiprocessing` (multiple processes) or write the hot spots as C extensions.

```python
import threading, time

def count(n):
    total = 0
    for i in range(n):
        total += i
    return total

def run():
    threads = [threading.Thread(target=count, args=(10_000_000,)) for _ in range(2)]
    start = time.perf_counter()
    for t in threads: t.start()
    for t in threads: t.join()
    print(f"threads: {time.perf_counter() - start:.2f}s")

run()   # almost as slow as a single thread, because of the GIL
```

> **Recent development**: Starting with Python 3.13 there is an experimental **free-threaded** build (PEP 703, also called no-GIL) that can run multiple threads at the same time without the GIL; starting with Python 3.14, PEP 779 makes it an officially supported build option. However, the default CPython build still keeps the GIL, and using the free-threaded build requires installing or selecting it separately.

:::tip[💡 Tip]
Not sure whether your program is CPU-bound or I/O-bound? Measure first! Time it with `time.perf_counter()`, then use `cProfile` to find the function that takes the most time.
:::

:::warning[⚠️ Common mistake]
Assuming "more threads are always faster". For pure computation in Python, more threads can actually be slower because of switching and lock contention; use `multiprocessing` instead.
:::

:::example[📝 Example 1: A small GIL experiment]
**Question**: Write a program that runs two CPU-heavy counting functions at once with `threading`, and compare with running them one after another.

**Steps**:

1. Write `count(n)` that sums in a loop.
2. Run it twice in sequence and time it.
3. Then run it with two `threading.Thread`s at once and time it.

**Answer**: your results will show that the two times are about the same, or that threads are even slower — that is the effect of the GIL.

```python
import threading, time

def count(n):
    total = 0
    for i in range(n):
        total += i
    return total

start = time.perf_counter()
count(20_000_000); count(20_000_000)
print("serial:", round(time.perf_counter() - start, 2))

start = time.perf_counter()
ts = [threading.Thread(target=count, args=(20_000_000,)) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 2))
```
:::

:::example[📝 Example 2: The GIL does not get in the way of I/O-bound work]
**Question**: Use `time.sleep(1)` to simulate I/O. How much time differs between running three in sequence and running three at once with three threads?

**Steps**:

1. Write `io_task(): time.sleep(1)`.
2. Run three in sequence → about 3 seconds.
3. Run with three `threading.Thread`s at once → about 1 second (the GIL is released while sleeping).

**Answer**:

```python
import threading, time

def io_task():
    time.sleep(1)

start = time.perf_counter()
io_task(); io_task(); io_task()
print("serial:", round(time.perf_counter() - start, 1))   # about 3.0

start = time.perf_counter()
ts = [threading.Thread(target=io_task) for _ in range(3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 1))  # about 1.0
```
:::

:::quiz[🧠 Quiz 5-3]
**1. What is the main purpose of the GIL?**
- [x] Protecting CPython's internal state (such as reference counts)
- [ ] Encrypting network connections
- [ ] Speeding up CPU arithmetic

**2. Which kind of work is most affected by the GIL?**
- [x] Pure-Python CPU-bound computation
- [ ] Waiting for a network response
- [ ] Reading a large file

**3. Why does `threading` not help much with pure-Python CPU computation?**
- [x] Only one thread at a time can execute bytecode
- [ ] Python does not support threads
- [ ] Threads are slower than processes
:::

## 5-4 Memory management: object size, memory pools and gc

### How big is an object?

`sys.getsizeof()` shows how many bytes an object occupies (the numbers vary slightly by version and platform):

```python
import sys

print(sys.getsizeof(1))        # 28
print(sys.getsizeof([]))       # 56 (empty list)
print(sys.getsizeof("a"))      # about 42 on 3.12+; about 50 before 3.11
print(sys.getsizeof([1, 2, 3]))  # 88
```

Note: `getsizeof` only counts "the object itself", not the other objects it points to (for example the elements inside a list).

### Memory pools: small objects do not have to ask the operating system

CPython uses **pymalloc** to manage small objects: objects smaller than 512 bytes are taken from pre-allocated memory pools (arenas / pools), rather than asking the operating system for memory each time. That is why creating and destroying lots of small objects is so fast.

### Small integer cache and string interning

```python
a = 100
b = 100
print(a is b)          # True ← small integer cache (-5 ~ 256)

a = "hello"
b = "hello"
print(a is b)          # usually True ← string interning

a = [1, 2]
b = [1, 2]
print(a is b)          # False ← two different list objects
print(a == b)          # True  ← equal values
```

### The gc module

```python
import gc

print(gc.isenabled())     # True
print(gc.get_threshold()) # (700, 10, 10)  ← threshold for automatic collection
print(gc.collect())       # manually trigger collection; returns the number of objects collected
```

- Reference counting handles "most" collection (immediate and fast).
- The cyclic GC handles "mutually pointing" garbage (delayed and run periodically).
- You can turn off the cyclic GC with `gc.disable()`, but usually there is no need.

### `__del__` and resource cleanup

Before an object is collected, if it defines `__del__`, that method is called. But **do not rely on `__del__` to release important resources** (such as files or network connections) — only `with` or `try/finally` is reliable.

:::tip[💡 Tip]
`id(obj)` shows an object's "identity" (in CPython, usually its memory address). If two variables have the same `id`, they point to the same object.
:::

:::warning[⚠️ Common mistake]
Thinking `del x` clears the object immediately. `del` only deletes one "name" (reference); the object is freed only when the reference count reaches zero.
:::

:::example[📝 Example 1: The small integer cache]
**Question**: With `a = 200` and `b = 200`, is `a is b` true or false? Then try `a = 100000` and `b = 100000`: is the result the same?

**Steps**:

1. Small integers (-5 to 256) are cached, so `200 is 200` → True.
2. Large integers are not in the cache range, so two literals may each create an object → not necessarily.
3. Always use `==` to compare values.

**Answer**:

```python
a = 200
b = 200
print(a is b)        # True (small integer cache)
print(a == b)        # True

a = 100000
b = 100000
print(a == b)        # True (equal values)
# the result of a is b depends on the implementation; do not rely on it
```
:::

:::example[📝 Example 2: Looking at object size]
**Question**: Use `sys.getsizeof()` to compare the size of an empty list, a list with one element and a list with ten elements.

**Steps**:

1. Import `sys`.
2. Create `[]`, `[1]` and `list(range(10))`.
3. Print `getsizeof` for each.

**Answer**:

```python
import sys
print(sys.getsizeof([]))              # 56
print(sys.getsizeof([1]))             # 64
print(sys.getsizeof(list(range(10)))) # 136
```
:::

:::quiz[🧠 Quiz 5-4]
**1. What does CPython use to manage memory for "small objects"?**
- [x] Memory pools (pymalloc)
- [ ] Asking the operating system every time
- [ ] A hard disk cache

**2. What is the approximate range of the small integer cache?**
- [x] -5 to 256
- [ ] 0 to 100
- [ ] All integers

**3. What does `del x` do?**
- [x] Deletes the "reference" named x
- [ ] Clears memory immediately
- [ ] Sets x to 0

**4. What is the return value of `gc.collect()`?**
- [x] The number of objects collected this time
- [ ] True
- [ ] The remaining memory
:::

## 5-5 Observing performance and tools: timeit, cProfile, tracemalloc

"I feel this code is slow" is not evidence. Measure with tools.

### timeit: precisely measure a small piece of code

```python
import timeit

timeit.timeit("sum(range(100))", number=10000)
# returns the total number of seconds for 10000 executions
```

In Jupyter or IPython you can use `%timeit sum(range(100))`.

### cProfile: find the function that takes the most time

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

Or in a terminal:

```text
python -m cProfile -s cumtime my_script.py
```

`-s cumtime` sorts by "cumulative time", so the slowest function is at the top.

### tracemalloc: track memory allocations

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"current: {current / 1024:.1f} KB, peak: {peak / 1024:.1f} KB")
tracemalloc.stop()
```

### Common performance ideas

- Use tools to find the **hot spots** first, then optimise; don't go by feel.
- Big-O complexity matters more than "writing it concisely": `in list` is O(n), `in set` is O(1).
- Make good use of built-in functions (`sum`, `sorted` and `max` are implemented in C, and are usually faster than Python loops).
- Caching can save repeated computations (Chapter 2's `@lru_cache`).

:::tip[💡 Tip]
Before optimising, ask: "After this change, can I prove with `timeit` that it got faster?" Without measurement there is no argument.
:::

:::warning[⚠️ Common mistake]
Using `time.time()` to measure very short intervals (millisecond level) has a large error. Use `time.perf_counter()` (high resolution) or `timeit`.
:::

:::example[📝 Example 1: Comparing list and set lookup with timeit]
**Question**: Use `timeit` to compare looking up a value in a list of 10000 elements and in a set: which is faster?

**Steps**:

1. Create `data = list(range(10000))` and `s = set(data)`.
2. `timeit.timeit("9999 in data", globals=globals(), number=1000)`.
3. Do the same for the set and compare the results.

**Answer**:

```python
import timeit

data = list(range(10000))
s = set(data)

print(timeit.timeit("9999 in data", globals=globals(), number=1000))
print(timeit.timeit("9999 in s", globals=globals(), number=1000))
# the set version is much faster (O(1) vs O(n))
```
:::

:::example[📝 Example 2: Watching allocations with tracemalloc]
**Question**: Use `tracemalloc` to observe the memory difference before and after creating 1000 `bytes(1000)` objects.

**Steps**:

1. `tracemalloc.start()`.
2. Create `data = [bytes(1000) for _ in range(1000)]`.
3. Get the current and peak values with `tracemalloc.get_traced_memory()`.
4. `tracemalloc.stop()`.

**Answer**:

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"current: {current / 1024:.1f} KB, peak: {peak / 1024:.1f} KB")
tracemalloc.stop()
```
:::

:::try[🧪 Try it]
Use `timeit` to compare the time for "summing 0 to 999999 with a `for` loop" and "just `sum(range(1000000))`".
:::

:::challenge[🔥 Challenge]
Use `dis` to compare the bytecode of `x += 1` and `x = x + 1`, then use `__iadd__` and `__add__` to explain why `x += 1` modifies a list in place but creates a new object for an integer.
:::

:::key[🔑 Glossary]
**Bytecode**: the instructions executed by the CPython virtual machine. **`PyObject`**: the base struct of every CPython object. **Reference counting**: tracking how many references point to an object. **Cyclic GC**: collects garbage that points at itself. **GIL**: the lock that lets only one thread execute bytecode at a time. **pymalloc**: the memory pool for small objects. **`cProfile`**: finds the slowest functions. **`tracemalloc`**: tracks memory allocations.
:::

:::quiz[🧠 Quiz 5-5]
**1. Which is most suitable for precisely measuring "how long a small piece of code runs"?**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**2. What is `cProfile` mainly used to look at?**
- [x] The time spent in each function
- [ ] Total memory
- [ ] Network speed

**3. What is `tracemalloc` used for?**
- [x] Tracking Python's memory allocations
- [ ] Computing execution time
- [ ] Showing bytecode

**4. Why does switching to a set make lookup in a large list faster?**
- [x] A set uses a hash table, so lookup is O(1); a list is O(n)
- [ ] Sets are smaller
- [ ] Lists cannot be searched
:::

:::tip[💡 Tip]
To find out how much memory a type uses in CPython, compare versions with and without `__slots__` using `sys.getsizeof(obj)`; `__slots__` saves the per-instance `__dict__`.
:::

:::exam[🏆 Chapter 5 test]
**1. What does CPython turn the source code into before executing it?**
- [x] Bytecode
- [ ] Assembly language
- [ ] JSON

**2. Which tool lets you see bytecode?**
- [x] `dis`
- [ ] `os`
- [ ] `json`

**3. When does an object's reference count free its memory?**
- [x] When the reference count becomes 0
- [ ] Once every second
- [ ] When the program ends

**4. What handles reference cycles?**
- [x] The cyclic garbage collector (cyclic GC)
- [ ] Reference counting alone
- [ ] Manual `del`

**5. Which kind of multi-threaded program does the GIL stop from running truly in parallel?**
- [x] CPU-bound Python programs
- [ ] I/O-bound programs
- [ ] All programs

**6. To truly parallelise CPU work, you should use?**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `asyncio`

**7. After `a = 1000; b = int("1000")`, `a is b` is usually False. Why?**
- [x] `int("1000")` creates a new object at runtime, and `is` compares object identity (not value)
- [ ] Because 1000 is not an integer
- [ ] Because `is` compares strings

**8. What does `sys.getsizeof([1, 2, 3])` measure?**
- [x] The size of the list object itself (not counting the element objects)
- [ ] The memory used by the whole program
- [ ] Disk space used

**9. What is CPython's memory pool for small objects called?**
- [x] pymalloc
- [ ] jemalloc
- [ ] swap

**10. To find the function that takes the most time in your program, use?**
- [x] `cProfile`
- [ ] `sys.getrefcount`
- [ ] `dis`

**11. `time.time()` is not suitable for measuring very short times. What is the alternative?**
- [x] `time.perf_counter()`
- [ ] `time.sleep()`
- [ ] `len()`

**12. What is Python 3.13's free-threaded build?**
- [x] An experimental build with the GIL removed, allowing true multi-threaded parallelism
- [ ] A build that needs no memory
- [ ] A build that can only run in a browser
:::
