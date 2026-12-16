---
title: 'Performance Engineering: Measuring, Caching and Optimisation'
order: 8
level: 4
minutes: 22
summary: 'Do not optimise by feel: use timeit and cProfile to find hot spots, use the right data structures, caching and lazy evaluation to make the program really faster, and learn when not to optimise.'
---

:::note[📌 Key points]
“This program is a bit slow” is not evidence. This chapter teaches you to handle performance like an engineer: ① **measure** with `timeit` and `cProfile` ② use the right data structures and idioms ③ save repeated work with **caching** and **lazy evaluation** ④ know the **trade-offs** of each technique.
:::

## 8-1 Measure first, then change: timeit and cProfile

The first rule of performance engineering: **measure first, then optimise**. Optimisation without measurement is often just changing “the part that isn't slow”.

### timeit: measuring a small piece of code

```python
import timeit

print(timeit.timeit("sum(range(100))", number=10_000))
# total seconds for 10000 runs
```

You can also measure a whole function:

```python
import timeit

def f():
    return [x * x for x in range(1000)]

print(timeit.timeit(f, number=1000))
```

### cProfile: finding the hot spots

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

Or run the whole program in the terminal:

```text
python -m cProfile -s cumtime app.py
```

Sample output:

```text
   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.000    0.000    0.052    0.052 <string>:1(<module>)
        1    0.052    0.052    0.052    0.052 app.py:3(slow)
```

The important columns:

| Column | Meaning |
| --- | --- |
| `ncalls` | how many times it was called |
| `tottime` | time the function spent “on its own” (excluding calls to other functions) |
| `cumtime` | cumulative time (including calls to other functions) |

### The 80/20 rule

Most of the execution time is spent in a small number of places. Use a profiler to find those places (**hot spots**) and optimise only them.

:::tip[💡 Tip]
When comparing the speed of two versions, use `timeit` several times and take the average; while measuring, stop the computer from doing other things so noise doesn't get in the way.
:::

:::warning[⚠️ Common mistake]
Don't use `time.time()` to measure very short programs (below a millisecond) — the error is too large. Use `time.perf_counter()` or `timeit`.
:::

:::example[📝 Example 1: Comparing two styles with timeit]
**Question**: Use `timeit` to compare “adding 0 to 999 with a `for` loop” and “just `sum(range(1000))`” — which is faster?

**Steps**:

1. Write `timeit.timeit("total = 0\nfor i in range(1000): total += i", number=10000)`.
2. Write `timeit.timeit("sum(range(1000))", number=10000)`.
3. Compare the two numbers.

**Answer**:

```python
import timeit

loop_code = "total = 0\nfor i in range(1000): total += i"
print(timeit.timeit(loop_code, number=10000))     # slower
print(timeit.timeit("sum(range(1000))", number=10000))  # much faster
```
:::

:::example[📝 Example 2: Finding the slowest function]
**Question**: Use `cProfile` to analyse the two functions below and see which one takes more time:

```python
def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000
```

**Steps**:

1. `cProfile.run("a()")` and `cProfile.run("b()")`.
2. Look at `cumtime`.
3. Compare the results of the two runs.

**Answer**:

```python
import cProfile

def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000

cProfile.run("a()")
cProfile.run("b()")
```
:::

:::try[🧪 Try it]
Write a small program that does lots of repeated calculation, and use `cProfile` to find the line that takes the most time.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the first rule of performance engineering?**
- [x] Measure first, then optimise
- [ ] Rewrite it in C first
- [ ] Add more threads

**2. In cProfile, what does `cumtime` mean?**
- [x] The cumulative time including calls to other functions
- [ ] The time the function spent on its own
- [ ] The number of calls

**3. Which tool is most suitable for measuring the speed of a small piece of code?**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**4. What is a “hot spot”?**
- [x] Code that takes up most of the execution time
- [ ] A server that is very hot
- [ ] The longest line in the program
:::

## 8-2 Data structures and idioms: common speed-ups

### Use the right data structure

Finding a value in a `list` means checking one by one (O(n)); finding it in a `set` or `dict` is O(1):

```python
data = list(range(100_000))
s = set(data)

# 100000 in data  → has to scan the whole list
# 100000 in s     → almost instant
```

When you do a lot of “has this appeared before?” checks, use a `set`.

### Join strings with join, don't `+=` in a loop

```python
# ❌ slow: repeated copying makes the total cost O(n²)
result = ""
for s in words:
    result += s

# ✅ fast: join them in one go
result = "".join(words)
```

### List comprehensions are usually faster than append in a for loop

```python
# ✅ fast and concise
squares = [x * x for x in range(1000)]

# slower
squares = []
for x in range(1000):
    squares.append(x * x)
```

### Use built-in functions (they are implemented in C)

```python
# ✅ fast
total = sum(numbers)

# ❌ slow
total = 0
for n in numbers:
    total += n
```

### Keep variables local

Local variable lookups are faster than global ones. In a hot loop, you can store constants in local variables first:

```python
def work(data):
    result_list = []                   # a local variable
    append = result_list.append        # grab the method first
    for x in data:
        append(x * 2)
    return result_list
```

### Use enumerate/zip instead of index access

```python
# ❌ extra indexing
for i in range(len(names)):
    print(i, names[i])

# ✅ fast and readable
for i, name in enumerate(names):
    print(i, name)
```

:::tip[💡 Tip]
When you find yourself writing `if x in some_list:` and `some_list` is large, your first thought should be: “Can this be a `set` instead?”
:::

:::warning[⚠️ Common mistake]
Don't spend time micro-optimising code that accounts for only 1% of the execution time. Use a profiler first to confirm where the hot spots are.
:::

:::example[📝 Example 1: Looking up in a list vs a set]
**Question**: Use `timeit` to compare finding `99999` in a list and in a set of 100,000 elements — which is faster?

**Steps**:

1. `data = list(range(100_000))`; `s = set(data)`.
2. Run `timeit.timeit("99999 in data", globals=globals(), number=1000)` for each.
3. Do the same for `s`.

**Answer**:

```python
import timeit

data = list(range(100_000))
s = set(data)

print(timeit.timeit("99999 in data", globals=globals(), number=1000))
print(timeit.timeit("99999 in s", globals=globals(), number=1000))
```
:::

:::example[📝 Example 2: join vs +=]
**Question**: Concatenate 5000 strings once with `+=` and once with `"".join()`, and compare the times.

**Steps**:

1. Prepare `words = ["a"] * 5000`.
2. Use `timeit` to measure the `+=` loop.
3. Use `timeit` to measure `"".join(words)`.

**Answer**:

```python
import timeit

words = ["a"] * 5000

print(timeit.timeit("r = ''\nfor w in words: r += w", globals=globals(), number=100))
print(timeit.timeit("''.join(words)", globals=globals(), number=100))
```
:::

:::try[🧪 Try it]
Change a “find duplicate elements” program from using a list to using a set, then verify with `timeit` that it really got faster.
:::

:::quiz[🧠 Quiz 8-2]
**1. For an O(1) “does this value exist?” lookup, which should you use?**
- [x] `set` or `dict`
- [ ] `list`
- [ ] `str`

**2. When concatenating many strings, which way is faster?**
- [x] `"".join(words)`
- [ ] `result += word` in a loop
- [ ] Joining with `print`

**3. Why is `sum(numbers)` faster than adding up in a Python loop?**
- [x] `sum` is a built-in function implemented in C
- [ ] `sum` skips some numbers
- [ ] Loops use more electricity

**4. What is good about `enumerate(names)`?**
- [x] You get the index and the element together, without repeatedly writing `names[i]`
- [ ] It sorts
- [ ] It removes duplicates
:::

## 8-3 Caching and lazy evaluation

### lru_cache: remember results you have already computed

Many functions are called repeatedly with the same arguments (for example the recursive Fibonacci sequence). Use `@lru_cache` to remember the results:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))    # almost instant
```

Without a cache, `fib(50)` makes about 40.7 billion recursive calls (2 × F(51) − 1 ≈ 4.07 × 10¹⁰); with a cache, each n is computed once, for 51 distinct inputs in total (0–50).

Since Python 3.9 there is `@functools.cache` (the same as `lru_cache(maxsize=None)`).

### Writing your own cache

```python
cache = {}

def square(n):
    if n not in cache:
        cache[n] = n * n
    return cache[n]

print(square(12))    # 144
print(square(12))    # taken straight from the cache, no recomputation
```

### Lazy evaluation: compute only when needed

Generators don't compute all the data at once (Chapter 2):

```python
# builds a huge list all at once
big_list = [x * x for x in range(10_000_000)]

# computes only when needed, doesn't use memory
squares = (x * x for x in range(10_000_000))
print(sum(squares))
```

### Save memory with `__slots__`

```python
class Point:
    __slots__ = ("x", "y")      # the object is not allowed to have other attributes
    def __init__(self, x, y):
        self.x = x
        self.y = y
```

An object without `__slots__` has a `__dict__` to store attributes, which uses more memory; `__slots__` can save a lot of memory when you create many small objects.

:::tip[💡 Tip]
Caching assumes that “the function always returns the same result for the same input” (a pure function). If the function reads files, the clock or random numbers, the cache may give you stale results.
:::

:::warning[⚠️ Common mistake]
The arguments to `@lru_cache` must be **hashable** (numbers, strings, tuples). Passing in a list or a dict gives `TypeError: unhashable type`.
:::

:::example[📝 Example 1: Speeding up recursion with a cache]
**Question**: Write an `@lru_cache`-decorated `fib(n)`, compute `fib(50)`, and get a feel for the difference from the version without a cache.

**Steps**:

1. `from functools import lru_cache`.
2. Add `@lru_cache(maxsize=None)` above `fib`.
3. Print `fib(50)` (the result is 12586269025).

**Answer**:

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))     # 12586269025
```
:::

:::example[📝 Example 2: A manual cache]
**Question**: Use a dictionary as a cache to rewrite `def slow_square(n): return n * n`, so that calling the same number a second time doesn't compute it again.

**Steps**:

1. `cache = {}`.
2. First check `if n in cache: return cache[n]`.
3. Otherwise compute, store it in `cache`, and return it.

**Answer**:

```python
cache = {}

def slow_square(n):
    if n in cache:
        return cache[n]
    result = n * n
    cache[n] = result
    return result

print(slow_square(12))    # 144
print(slow_square(12))    # taken from the cache
```
:::

:::try[🧪 Try it]
Use `tracemalloc` to compare the memory used by “creating 1 million `Point`s (with `__slots__`)” and “`Point` without `__slots__`”.
:::

:::quiz[🧠 Quiz 8-3]
**1. What does `@lru_cache` do?**
- [x] Remembers a function's results for the same input, avoiding repeated computation
- [ ] Speeds up the network
- [ ] Cleans up memory

**2. What is the advantage of a generator (lazy evaluation)?**
- [x] It computes only when needed and saves memory
- [ ] It is always faster
- [ ] You can modify its contents

**3. Which kind of function is not suitable for caching?**
- [x] A function that returns a different random number every time
- [ ] Pure mathematical computation
- [ ] The Fibonacci sequence

**4. What is the main purpose of `__slots__`?**
- [x] Reducing the memory an object takes up
- [ ] Making attributes modifiable
- [ ] Increasing inheritance
:::

## 8-4 Advanced techniques and trade-offs

### Store lots of numbers with the array module

```python
import array

nums = array.array("d", [0.0]) * 1_000_000    # one million doubles
print(len(nums))     # 1000000
```

Every element of a `list` is a Python object (a pointer + the object itself); `array` uses compact contiguous memory and is good for large amounts of numerical data. For more advanced numerical computation, consider **NumPy**.

### Use the right tool: Cython, Numba, C extensions

When pure Python really is too slow, you can:

- Use **NumPy** to hand loops over to C and SIMD.
- Use **Numba**'s `@jit` to compile hot functions to machine code.
- Use **Cython** to write a C extension.
- Or use **PyPy** (another Python implementation with a JIT) to run your program directly.

Usually this is something you do only after `cProfile` has clearly pointed out the hot spot.

### When should you “not” optimise?

- The program is already fast enough (users can't tell the difference).
- The code would become very hard to read and change.
- You haven't measured yet.
- Correctness isn't confirmed yet — make the program right first, then make it fast.

> “Premature optimization is the root of all evil.” — Donald Knuth

:::tip[💡 Tip]
After optimising, always **measure again**: use `timeit` or `cProfile` to confirm it really got faster, not just that it “feels” faster.
:::

:::warning[⚠️ Common mistake]
Making the code hard to understand for a tiny speed gain is usually not worth it. Readability is part of performance too — code you can still change three months later is what is really fast.
:::

:::example[📝 Example 1: How much memory does `__slots__` save?]
**Question**: Use `sys.getsizeof` to compare the size of a Point object with and without `__slots__` (hint: look at whether `__dict__` exists).

**Steps**:

1. Write `class A` (an ordinary class) and `class B` (`__slots__ = ("x",)`), both setting `self.x = x` in `__init__`.
2. Create instances `a = A(1)` and `b = B(1)`.
3. Print `hasattr(a, "__dict__")` and `hasattr(b, "__dict__")`, then use `sys.getsizeof` to compare the sizes of `a`, `b` and `a.__dict__`.

**Answer**:

```python
import sys

class A:
    def __init__(self, x):
        self.x = x

class B:
    __slots__ = ("x",)
    def __init__(self, x):
        self.x = x

a, b = A(1), B(1)
print(hasattr(a, "__dict__"))              # True
print(hasattr(b, "__dict__"))              # False
print(sys.getsizeof(a), sys.getsizeof(b))  # 3.12: 48, 40
print(sys.getsizeof(a.__dict__))           # 296 (a also has a separate dict)
```

An instance without `__slots__` has a separate `__dict__` dictionary in addition to the object itself (about 296 bytes in the example above); `__slots__` stores attributes directly in the object with no dictionary, so creating many small objects saves a considerable amount of memory.
:::

:::example[📝 Example 2: Find the bottleneck, then fix it]
**Question**: The program below checks whether `data` contains duplicate values, and it is slow. Rewrite it with a `set` and verify with `timeit`.

```python
def has_duplicates(data):
    for i in range(len(data)):
        for j in range(i + 1, len(data)):
            if data[i] == data[j]:
                return True
    return False
```

**Steps**:

1. The old version is O(n²).
2. The new version uses a set: walk each value, `if x in seen: return True`, otherwise `seen.add(x)`.

**Answer**:

```python
def has_duplicates(data):
    seen = set()
    for x in data:
        if x in seen:
            return True
        seen.add(x)
    return False
```
:::

:::try[🧪 Try it]
Use `cProfile` to analyse a small program you wrote before, find the hot spot, try to improve it, then use `timeit` to verify whether it got faster.
:::

:::challenge[🔥 Challenge]
Write a small project of “several functions + a cache”: `count_primes(n)` uses a boolean array (a sieve) to count the primes below n, add `@lru_cache`, and compare the speed of repeated calls with and without the cache.
:::

:::key[🔑 Glossary]
**Hot spot**: the code that takes the most time. **`timeit`**: precisely measures small pieces of code. **`cProfile`**: analyses how much time each function takes. **`@lru_cache`**: caches function results. **Lazy evaluation**: compute only when needed. **`__slots__`**: reduces an object's memory. **`array`**: a compact numeric array. **Premature optimisation**: changing code at random before measuring.
:::

:::quiz[🧠 Quiz 8-4]
**1. What is the `array` module good for?**
- [x] Storing large amounts of numerical data with less memory
- [ ] Creating images
- [ ] Managing threads

**2. What benefit does `__slots__` bring?**
- [x] Less memory per object
- [ ] Methods become ten times faster
- [ ] It can be inherited

**3. Which of the following is a case of “should not optimise”?**
- [x] You haven't measured yet and don't know where it is slow
- [ ] The profiler says 80% of the time is spent here
- [ ] Users complain that it is slow

**4. After optimising the program, what should you do?**
- [x] Measure again to confirm it really got faster
- [ ] Ship it straight away
- [ ] Delete the tests
:::

:::tip[💡 Tip]
Need to insert or remove at the front of a sequence often? Use `collections.deque`: `appendleft()`/`popleft()` are O(1), while a list's `insert(0, x)` is O(n).
:::

:::exam[🏆 Chapter 8 test]
**1. What is the first step of performance optimisation?**
- [x] Measuring (`timeit` / `cProfile`)
- [ ] Rewriting it in a language other than Python
- [ ] Adding more threads

**2. What is `tottime` in `cProfile`?**
- [x] The time the function itself spent
- [ ] The time including calls to other functions
- [ ] The number of times it was called

**3. To do an O(1) lookup in a large data set, which should you use?**
- [x] `set`
- [ ] `list`
- [ ] `tuple`

**4. Which way of concatenating strings is fastest?**
- [x] `"".join(parts)`
- [ ] `result += part`
- [ ] `result = result + part + " "`

**5. Which kind of argument can `@lru_cache` not be used with?**
- [x] `list`
- [ ] `int`
- [ ] `str`

**6. What is good about the generator expression `(x for x in ...)`?**
- [x] Lazy evaluation, saves memory
- [ ] It runs twice
- [ ] It can sort

**7. What does `__slots__` do?**
- [x] Saves memory
- [ ] Encrypts attributes
- [ ] Creates threads

**8. Why is `sum(range(1000))` faster than a manual loop?**
- [x] Built-in functions are implemented in C
- [ ] range is smaller
- [ ] It skips some numbers

**9. What is “premature optimisation”?**
- [x] Guessing where it is slow and changing code at random before measuring
- [ ] Using a profiler to find hot spots
- [ ] Changing to the right data structure

**10. Why does NumPy make things faster?**
- [x] The underlying operations are C/SIMD vectorised computations
- [ ] Because it is a Python built-in module
- [ ] Because it skips data

**11. What does `array.array("d", ...)` store?**
- [x] Compactly packed double values
- [ ] A dictionary
- [ ] Strings

**12. What should you “not” sacrifice when optimising?**
- [x] Readability and correctness
- [ ] Speed
- [ ] Memory
:::
