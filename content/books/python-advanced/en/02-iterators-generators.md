---
title: Iterators, Generators and Decorators
order: 2
level: 3
minutes: 26
summary: 'Unpack the secret of the for loop: the iterator protocol, yield generators, closures and decorators, plus handy tools such as itertools and functools.'
---

:::note[📌 Key points]
This chapter takes apart three of Python's most elegant mechanisms: ① the iterator protocol — how a `for` loop really works underneath; ② generators — using `yield` to produce data a little at a time; ③ decorators — strengthening a function without changing its source code.
:::

## 2-1 The iterator protocol: what the for loop is really doing

You know that `for x in [1, 2, 3]:` takes out each element in turn. But how does Python do it?

The answer is the **iterator protocol**, which really has only two methods:

- `__iter__()`: returns an **iterator**.
- `__next__()`: returns the next element; when there are none left it must **raise its hand and say stop** — raise `StopIteration`.

### Let's try it out

```python
nums = [1, 2, 3]
it = iter(nums)        # calls nums.__iter__(), getting the iterator

print(next(it))        # 1
print(next(it))        # 2
print(next(it))        # 3
print(next(it))        # raises StopIteration (this line prints nothing)
```

A `for` loop is actually written like this:

```python
it = iter(nums)
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
```

So `for` only needs the object to have `__iter__` (which returns an iterator); the iterator itself needs `__next__` and `__iter__` (which returns itself). A list, for example, has no `__next__`, but it has `__iter__`, so it can still be walked with `for`.

### Write an iterator yourself

```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self          # the iterator is itself

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for n in Countdown(3):
    print(n)                 # 3 2 1
```

:::tip[💡 Tip]
An **iterable** only needs `__iter__` to return an iterator; it does not have to define `__next__` (a list, for example). An **iterator** has both `__iter__` (returning itself) and `__next__`. An iterator is "used up" after one pass.
:::

:::warning[⚠️ Common mistake]
Iterators are one-shot: after one pass they are empty. Calling `iter(it)` again on an exhausted iterator just returns the same iterator and does not revive it; to walk it again, call `iter()` on the original iterable (for example `iter(nums)`) or create a new iterator.
:::

:::example[📝 Example 1: Simulating for with while]
**Question**: Without using `for`, use `while` and `iter()` / `next()` to walk `["a", "b", "c"]` and print each element.

**Steps**:

1. `it = iter(["a", "b", "c"])`.
2. Use `while True` together with `next(it)`.
3. Catch `StopIteration` and stop.

**Answer**:

```python
it = iter(["a", "b", "c"])
while True:
    try:
        print(next(it))
    except StopIteration:
        break
```
:::

:::example[📝 Example 2: An even-number iterator]
**Question**: Write an iterator class `Evens` that produces even numbers less than `limit`, starting from 0.

**Steps**:

1. `__init__` stores `current = 0` and `limit`.
2. `__next__` checks `current >= limit` and then does `raise StopIteration`.
3. Return `current`, then `current += 2`.

**Answer**:

```python
class Evens:
    def __init__(self, limit):
        self.current = 0
        self.limit = limit

    def __iter__(self):
        return self

    def __next__(self):
        if self.current >= self.limit:
            raise StopIteration
        value = self.current
        self.current += 2
        return value

print(list(Evens(10)))    # [0, 2, 4, 6, 8]
```
:::

:::try[🧪 Try it]
Use `iter()` and `next()` to walk the string `"abc"` and print each character; then try calling `next(it)` more times than there are characters and see when `StopIteration` appears.
:::

:::quiz[🧠 Quiz 2-1]
**1. Which two methods must an iterator implement?**
- [x] `__iter__` and `__next__`
- [ ] `__init__` and `__str__`
- [ ] `__len__` and `__getitem__`

**2. What is raised when an iterator has no next element?**
- [x] `StopIteration`
- [ ] `IndexError`
- [ ] `ValueError`

**3. `it = iter([1, 2])`; after calling `next(it)` once, what does another `next(it)` give?**
- [x] 2
- [ ] 1
- [ ] `StopIteration`
:::

## 2-2 Generators: produce data on demand with yield

If you replace `return` with **`yield`** in a function, the function becomes a **generator function**.

```python
def count_up(n):
    i = 0
    while i < n:
        yield i          # pause here and hand i out
        i += 1

for x in count_up(3):
    print(x)             # 0 1 2
```

The biggest difference from `return`:

- `return` hands back a value and then the function is finished.
- `yield` hands back a value and then **the function pauses, remembering the state of all its variables**; the next `next()` continues from the same place.

```python
g = count_up(3)
print(next(g))    # 0
print(next(g))    # 1
print(next(g))    # 2
print(next(g))    # raises StopIteration (this line prints nothing)
```

### The benefits of generators: less memory, and they can be infinite

```python
# list: puts a million numbers into memory all at once
squares_list = [x * x for x in range(1_000_000)]

# generator: computes one at a time
squares_gen = (x * x for x in range(1_000_000))
print(sum(squares_gen))       # the same answer, but uses almost no memory
```

`(x * x for x in ...)` is called a **generator expression**. Its syntax is a lot like a list comprehension, except the square brackets become parentheses.

Infinite sequences are no problem either — because they are never produced in full:

```python
def naturals():
    n = 0
    while True:
        yield n
        n += 1

g = naturals()
print(next(g), next(g), next(g))   # 0 1 2
```

### Reading a big file with a generator

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()
```

Each line of the file is read only when it is needed, so memory is never filled all at once.

:::tip[💡 Tip]
`next(gen, default)` can return a default instead of raising an error when the generator is exhausted: `next(g, None)`.
:::

:::warning[⚠️ Common mistake]
Generators, like iterators, are one-shot. After one pass they are empty; to use one again, call the generator function again.
:::

:::example[📝 Example 1: A Fibonacci sequence generator]
**Question**: Write a generator `fib()` that produces the Fibonacci sequence 0, 1, 1, 2, 3, 5, ... forever.

**Steps**:

1. Set `a, b = 0, 1`.
2. `yield a` inside `while True`.
3. Update `a, b = b, a + b`.

**Answer**:

```python
def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

g = fib()
print([next(g) for _ in range(8)])   # [0, 1, 1, 2, 3, 5, 8, 13]
```
:::

:::example[📝 Example 2: Producing data in batches]
**Question**: Write a generator `chunks(data, size)` that produces a list in batches of `size` items.

**Steps**:

1. Use `for i in range(0, len(data), size)`.
2. Each time, `yield data[i:i + size]`.

**Answer**:

```python
def chunks(data, size):
    for i in range(0, len(data), size):
        yield data[i:i + size]

print(list(chunks([1, 2, 3, 4, 5], 2)))
# [[1, 2], [3, 4], [5]]
```
:::

:::try[🧪 Try it]
Write a generator `evens(limit)` that produces the even numbers between 0 and `limit`, and print them with a `for` loop.
:::

:::quiz[🧠 Quiz 2-2]
**1. After a function uses `yield`, what do you get when you call it?**
- [x] A generator object
- [ ] The function's return value
- [ ] A list

**2. What is the biggest difference between `yield` and `return`?**
- [x] `yield` pauses and remembers its state, so it can continue next time
- [ ] `yield` is faster
- [ ] `yield` can only be used outside a loop

**3. Which of the following is a generator expression?**
- [x] `(x * x for x in range(5))`
- [ ] `[x * x for x in range(5)]`
- [ ] `{x * x for x in range(5)}`

**4. What is the biggest advantage of a generator?**
- [x] It computes only when needed, saving memory
- [ ] It is ten times faster than a list
- [ ] You can change its contents
:::

## 2-3 Decorators: wrapping a layer around a function

Before learning about decorators, you need to know this: **in Python, functions are objects too** — you can store them in variables, pass them as arguments, and return them.

```python
def shout(text):
    return text.upper() + "!"

say = shout                # store the function in a variable
print(say("hello"))        # HELLO!

def apply(func, value):    # pass a function as an argument
    return func(value)

print(apply(shout, "hi"))  # HI!
```

### Closures: an inner function that remembers an outer variable

```python
def make_multiplier(n):
    def multiply(x):
        return x * n       # uses the outer n
    return multiply

double = make_multiplier(2)
print(double(5))           # 10
```

### Your first decorator

A **decorator** is a function that takes a function and returns an enhanced function; it is placed above a function definition with the `@` syntax:

```python
import functools
import time

def timer(func):
    @functools.wraps(func)          # keep the original function's name and docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} took {elapsed:.4f} seconds")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

slow_sum(1_000_000)
# slow_sum took 0.0123 seconds (numbers vary by computer)
```

Writing `@timer` is actually equivalent to:

```python
slow_sum = timer(slow_sum)
```

### Decorators that take arguments

When you need to pass arguments after `@`, you need one more layer of function:

```python
def repeat(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(n):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def hello():
    print("Hello!")

hello()      # prints Hello! three times
```

:::tip[💡 Tip]
When writing a decorator, remember to add `@functools.wraps(func)`; otherwise the decorated function loses its `__name__` and docstring.
:::

:::warning[⚠️ Common mistake]
The `wrapper` in a decorator must `return` the result of the original function; otherwise the caller gets `None`.
:::

:::example[📝 Example 1: A call-logging decorator]
**Question**: Write a `@log` decorator that prints "called function_name(arguments)" every time the function is called.

**Steps**:

1. Define `log(func)`.
2. In `wrapper(*args, **kwargs)`, print the information first.
3. Call `func(*args, **kwargs)` and return the result.
4. Use `@functools.wraps(func)` to keep the name.

**Answer**:

```python
import functools

def log(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"called {func.__name__}({args}, {kwargs})")
        return func(*args, **kwargs)
    return wrapper

@log
def add(a, b):
    return a + b

print(add(2, 3))
# called add((2, 3), {})
# 5
```
:::

:::example[📝 Example 2: A retry decorator]
**Question**: Write a `@retry(n)`: when the function fails (raises an exception), retry at most `n` more times (that is, at most `n + 1` attempts in total: the first try plus up to `n` retries).

**Steps**:

1. `retry(n)` returns `decorator`.
2. Inside `wrapper`, use a `for` loop to try at most `n + 1` times; on each failure, if retries remain, print a message and continue.
3. If it succeeds, return; once the retries are used up, let the last exception be raised.

**Answer**:

```python
import functools

def retry(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(n + 1):          # first try + at most n retries
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    print(f"attempt {attempt + 1} failed: {e}")
                    if attempt == n:              # retries are used up
                        raise
        return wrapper
    return decorator

@retry(3)
def unstable():
    return "success"
```
:::

:::try[🧪 Try it]
Write a `@hello` decorator: before calling the decorated function, print `"start"`, and after the function ends, print `"end"`.
:::

:::quiz[🧠 Quiz 2-3]
**1. Putting `@decorator` above a function is equivalent to?**
- [x] `func = decorator(func)`
- [ ] `decorator(func)`
- [ ] `func(decorator)`

**2. Why use `functools.wraps`?**
- [x] To keep the original function's name and docstring
- [ ] To make the function faster
- [ ] To cache results automatically

**3. What happens if the `wrapper` in a decorator forgets to `return`?**
- [x] The caller gets `None`
- [ ] The program crashes
- [ ] Nothing changes

**4. Which of the following is a "decorator that takes arguments"?**
- [x] `@repeat(3)`
- [ ] `@timer`
- [ ] `@staticmethod`
:::

## 2-4 Useful tools: itertools, functools, contextlib

### itertools: the Swiss Army knife for iterators

```python
import itertools

# chain: join several sequences together
print(list(itertools.chain([1, 2], ["a", "b"])))     # [1, 2, 'a', 'b']

# product: Cartesian product (all pairs)
print(list(itertools.product([1, 2], ["a", "b"])))
# [(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]

# combinations: choose k from a sequence (no repeats, order doesn't matter)
print(list(itertools.combinations(["A", "B", "C"], 2)))
# [('A', 'B'), ('A', 'C'), ('B', 'C')]

# permutations: arrangements (a different order counts as different)
print(list(itertools.permutations([1, 2], 2)))        # [(1, 2), (2, 1)]

# islice: slice an iterator
print(list(itertools.islice(itertools.count(1, 2), 5)))  # [1, 3, 5, 7, 9]
```

### functools: tools for functions

```python
from functools import lru_cache, partial, reduce

@lru_cache(maxsize=None)      # remember results already computed
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(50))                # computed very quickly

# partial: fix some of the arguments in advance
def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(square(5))              # 25

# reduce: collapse a list into a single value
print(reduce(lambda a, b: a + b, [1, 2, 3, 4]))   # 10
```

### contextlib: write your own `with`

`with open(...) as f:` closes the file automatically because a file object is a **context manager** (it has `__enter__` and `__exit__`). With `@contextmanager` you can easily write one yourself:

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield                      # runs the code inside the with block
    print(f"elapsed {time.perf_counter() - start:.4f} seconds")

with timer():
    total = sum(range(1_000_000))
```

:::tip[💡 Tip]
`@lru_cache` is the simplest way to speed up recursion — add one line above the function and repeated computations are remembered.
:::

:::warning[⚠️ Common mistake]
`lru_cache` arguments must be **hashable**, for example numbers, strings or tuples. Passing a list gives `TypeError: unhashable type: 'list'`.
:::

:::example[📝 Example 1: Drawing lots]
**Question**: Choose 2 out of 5 students and print all possible combinations and the total count.

**Steps**:

1. Use `itertools.combinations(students, 2)`.
2. Convert to a list and print it, then print `len()`.

**Answer**:

```python
import itertools

students = ["Alice", "Bob", "Carol", "Dave", "Eve"]
pairs = list(itertools.combinations(students, 2))
print(pairs)
print(len(pairs))              # 10
```
:::

:::example[📝 Example 2: Timing with @contextmanager]
**Question**: Write a context manager `timer()` that prints the elapsed seconds after the `with` block ends.

**Steps**:

1. Import `contextmanager` and `time`.
2. Record the start time.
3. `yield` to hand over control.
4. After `yield`, print the elapsed time.

**Answer**:

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield
    print(f"elapsed {time.perf_counter() - start:.4f} seconds")

with timer():
    sum(range(1_000_000))
```
:::

:::try[🧪 Try it]
Use `itertools.product` to print all 36 outcomes of two dice, and count how many of them have a total of 7.
:::

:::challenge[🔥 Challenge]
Rewrite `fib(n)` from Chapter 6 of “Python from Scratch” with `@lru_cache` and compare how long `fib(30)` takes before and after adding the decorator.
:::

:::key[🔑 Glossary]
**Iterator protocol**: `__iter__` and `__next__`. **Generator**: a function that uses `yield`; it pauses and remembers its state. **Generator expression**: `(expression for ...)`. **Closure**: an inner function that remembers an outer variable. **Decorator**: `@decorator`, a function that wraps a function. **`lru_cache`**: caches function results. **context manager**: an object that supports `with`.
:::

:::quiz[🧠 Quiz 2-4]
**1. What does `itertools.chain([1], [2, 3])` produce?**
- [x] 1, 2, 3
- [ ] [1], [2, 3]
- [ ] (1, 2, 3)

**2. How many groups does `itertools.combinations("ABC", 2)` have?**
- [x] 3
- [ ] 6
- [ ] 2

**3. What is the main job of `@lru_cache`?**
- [x] Cache function results to avoid recomputing
- [ ] Retry automatically
- [ ] Make it asynchronous

**4. In a `@contextmanager` function, which keyword hands over control?**
- [x] `yield`
- [ ] `return`
- [ ] `await`
:::

:::tip[💡 Tip]
Writing a generator inside a function call's parentheses saves a pair of parentheses: `sum(x * x for x in numbers)` — that is a generator expression, and it uses less memory than building a list first.
:::

:::exam[🏆 Chapter 2 test]
**1. What are the two methods of the iterator protocol?**
- [x] `__iter__`, `__next__`
- [ ] `__init__`, `__str__`
- [ ] `__getitem__`, `__len__`

**2. What happens with `next(iter([]))`?**
- [x] It raises `StopIteration`
- [ ] It returns `None`
- [ ] It returns `[]`

**3. A function contains `yield`. What does calling it return?**
- [x] A generator object
- [ ] The final result
- [ ] A tuple

**4. What is a generator expression?**
- [x] `(x for x in range(3))`
- [ ] `[x for x in range(3)]`
- [ ] `{x: x for x in range(3)}`

**5. What is the result of `sum(x for x in range(5))`?**
- [x] 10
- [ ] 15
- [ ] 5

**6. Which one is a closure?**
- [x] An inner function that uses a variable from the outer function
- [ ] Two functions that call each other
- [ ] A function that returns itself

**7. Putting `@timer` above `def f(): ...` is equivalent to?**
- [x] `f = timer(f)`
- [ ] `timer(f)`
- [ ] `f(timer)`

**8. What happens if a decorator forgets `return result`?**
- [x] The original function's result is lost and None is returned
- [ ] The original function runs twice
- [ ] A syntax error

**9. What is the length of `list(itertools.permutations([1, 2], 2))`?**
- [x] 2
- [ ] 1
- [ ] 4

**10. Which kind of argument can `@lru_cache` not accept?**
- [x] list
- [ ] int
- [ ] str

**11. To make a class you write support `with`, you need to implement?**
- [x] `__enter__` and `__exit__`
- [ ] `__iter__` and `__next__`
- [ ] `__init__` and `__del__`

**12. What is the result of `functools.partial(power, exp=2)(5)` (where power = base ** exp)?**
- [x] 25
- [ ] 10
- [ ] 7
:::
