---
title: 'CPython Internals: Bytecode, the GIL and Memory'
order: 6
level: 4
minutes: 30
summary: 'Lift the bonnet on Python: from source to AST, bytecode, reference counting and the GIL.'
---

:::note[📌 Key points]
“Python is slow” is a common impression. In this chapter we lift the bonnet of CPython (the most widely used Python implementation) and see how it actually runs your program.
:::

## 6-1 From source to execution: compilation and bytecode

Many people think Python is “interpreted line by line directly”. In fact CPython first **compiles** your source into **bytecode**, which a virtual machine (an execution loop) then runs.

The pipeline:

```text
hello.py ──parse──▶ AST ──compile──▶ code object (bytecode) ──▶ CPython VM runs it
```

You can see the bytecode with the built-in `dis` module:

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

Output (excerpt):

```text
  2           0 LOAD_FAST                0 (a)
              2 LOAD_FAST                1 (b)
              4 BINARY_OP                0 (+)
              6 RETURN_VALUE
```

Each line is one instruction of the CPython virtual machine. It is a **stack-based VM**: `LOAD_FAST` pushes a local variable onto the stack, `BINARY_OP` pops two values, computes and pushes the result, and `RETURN_VALUE` returns.

The source is compiled into a **code object** holding `co_code` (the bytecode), `co_consts` (constants), `co_names` (global names), `co_varnames` (local names) and more. Running `hello.py` creates `__pycache__/hello.cpython-313.pyc` — the cached bytecode.

:::tip[💡 Tip]
Run `dis.dis(fn)` on a small function and you immediately see what Python is doing. For example, `x += 1` has completely different bytecode for a list and for an int.
:::

:::warning[⚠️ Common mistake]
“Python is an interpreted language” is only half true: source is not AOT-compiled to machine code, but CPython does compile it to bytecode before running, and `.pyc` files are cached.
:::

:::example[📝 Example 1: Compare `+` and `+=`]
**Question**: Use `dis` to inspect the bytecode difference between `a + b` and `a += b`.

**Steps**:

1. Define two small functions.
2. Run `dis.dis` on each.
3. Compare the `BINARY_OP` instructions.

**Answer**:

```python
import dis

def f(a, b):
    return a + b       # BINARY_OP 0 (+)

def g(a, b):
    a += b
    return a           # BINARY_OP 13 (+=)
```
:::

:::quiz[🧠 Quiz 6-1]
**1. What is the first thing CPython does to Python source code?**
- [x] Compile it to bytecode
- [ ] Convert it directly to CPU machine code
- [ ] Upload it to the cloud

**2. What does the `dis` module do?**
- [x] Shows the bytecode of a function or module
- [ ] Interrupts program execution
- [ ] Measures execution time
:::

## 6-2 Objects, reference counting and garbage collection

In CPython, “everything is an object”. Every object sits on top of a `PyObject` struct:

```c
typedef struct _object {
    Py_ssize_t ob_refcnt;   /* reference count */
    PyTypeObject *ob_type;  /* type */
} PyObject;
```

CPython manages memory mainly with **reference counting**: every object remembers how many references point at it; when the number hits 0 it is freed immediately.

```python
import sys

a = [1, 2, 3]
print(sys.getrefcount(a))   # 2 (a itself + the temporary argument reference)
b = a
print(sys.getrefcount(a))   # 3
del b
print(sys.getrefcount(a))   # 2
```

- `sys.getrefcount(x)` returns one more than you might expect, because passing it as an argument adds a temporary reference.
- Small integers (-5 to 256) and some strings are **cached**, so with `a = 1; b = 1` the test `a is b` is `True`.

**Reference cycles**: reference counting cannot handle “A points to B and B points back to A”. CPython has a second mechanism — the **cyclic garbage collector (GC)** — that periodically finds these unreachable cycles and frees them.

:::tip[💡 Tip]
`sys.getrefcount` and `gc.collect()` are great tools for watching memory behave. To ask “is it the same object?” use `is`; to ask “are the values equal?” use `==`.
:::

:::warning[⚠️ Common mistake]
Thinking `is` and `==` are the same. `1 is 1` is usually True (small-integer cache), but `1000 is 1000` may be False in different places. Compare values with `==`.
:::

:::example[📝 Example 2: Watch reference counts]
**Question**: Create a list, print `sys.getrefcount`, then point another variable at it and watch the number change.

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

:::quiz[🧠 Quiz 6-2]
**1. What happens when an object's reference count reaches 0?**
- [x] The object is freed immediately
- [ ] The object moves to disk
- [ ] The program crashes

**2. To compare the *values* of two objects, use…**
- [x] `==`
- [ ] `is`
- [ ] `type()`
:::

## 6-3 The GIL: Global Interpreter Lock

The **GIL (Global Interpreter Lock)** is one big lock inside CPython: **only one thread at a time** may execute Python bytecode.

Why does the GIL exist? CPython's memory management (reference counting, for instance) is not thread-safe. Protecting the interpreter's internals with one global lock is the simplest design.

What the GIL means:

- **CPU-bound** multi-threaded programs cannot truly run in parallel: `threading` does not speed up pure-Python computation, and can even be slower.
- **I/O-bound** programs are fine: a thread releases the GIL while waiting on the network or disk.
- For real CPU parallelism use `multiprocessing` (multiple processes), or move hot spots into C extensions.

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

> **Recent development**: Python 3.13 introduced an experimental **free-threaded** build (PEP 703, also called no-GIL) that can run multiple threads without the GIL. It is still evolving; ordinary CPython builds still have the GIL.

:::tip[💡 Tip]
Not sure whether your program is CPU-bound or I/O-bound? Measure first: time it with `time.perf_counter()`, then profile with `cProfile` to find the slowest functions.
:::

:::warning[⚠️ Common mistake]
Assuming “threads are always faster”. For pure-Python compute, threads get slower due to switching and lock contention — use `multiprocessing`.
:::

:::example[📝 Example 3: A small GIL experiment]
**Question**: Write a program that runs two CPU-heavy counting functions with `threading`, and compare with running them one after another.

**Steps**:

1. Write `count(n)` that sums a loop.
2. Run it twice sequentially and time it.
3. Run it in two `threading.Thread`s and time it again.

**Answer**: the timings are about the same — or threads are slower. That is the GIL at work.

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

:::try[🧪 Try it]
Rewrite the example using `multiprocessing` and compare the times.
:::

:::challenge[🔥 Challenge]
Use `dis` to compare the bytecode of `a += b` for a mutable object (list) and an immutable one (int), and explain why `a += b` modifies a list in place.
:::

:::key[🔑 Glossary]
**Bytecode**: the instructions run by the CPython VM. **`PyObject`**: the base struct of every CPython object. **Reference counting**: tracking how many references point to an object. **Cyclic GC**: collects objects that point at each other. **GIL**: the lock that lets only one thread execute bytecode at a time.
:::

:::quiz[🧠 Quiz 6-3]
**1. What is the GIL's main purpose?**
- [x] Protecting CPython's internal state (such as reference counts)
- [ ] Encrypting network connections
- [ ] Speeding up CPU arithmetic

**2. Which kind of work is hurt most by the GIL?**
- [x] Pure-Python CPU-bound computation
- [ ] Waiting for a network response
- [ ] Reading a large file
:::

:::exam[🏆 Chapter 6 test]
**1. Before running, CPython turns source code into…**
- [x] bytecode
- [ ] assembly
- [ ] JSON

**2. Which tool lets you see bytecode?**
- [x] `dis`
- [ ] `os`
- [ ] `json`

**3. When is an object's memory freed (by reference counting)?**
- [x] When its reference count reaches 0
- [ ] Once every second
- [ ] When the program ends

**4. Reference cycles are handled by…**
- [x] the cyclic garbage collector (GC)
- [ ] reference counting alone
- [ ] calling `del` manually

**5. The GIL stops which kind of multi-threaded program from running in parallel?**
- [x] CPU-bound Python code
- [ ] I/O-bound programs
- [ ] Every program

**6. For true CPU parallelism, use…**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `asyncio`

**7. `1000 is 1000` may be False. Why?**
- [x] Large ints are not always cached, and `is` compares object identity
- [ ] Because 1000 is not an integer
- [ ] Because `is` compares strings
:::
