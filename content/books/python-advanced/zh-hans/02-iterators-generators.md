---
title: 迭代器、生成器与装饰器
order: 2
level: 3
minutes: 26
summary: 拆开 for 循环的秘密：迭代器协议、yield 生成器、闭包与装饰器，还有 itertools、functools 等实用工具。
---

:::note[📌 本节重点]
这一章会把 Python 最优雅的三个机制拆开来看：① 迭代器协议——`for` 循环背后到底怎么运作 ② 生成器——用 `yield` 一次产生一点数据 ③ 装饰器——在不改源代码的情况下强化函数。
:::

## 2-1 迭代器协议：for 循环到底做了什么

你知道 `for x in [1, 2, 3]:` 会依次拿出每个元素。但 Python 是怎么做到的？

答案是**迭代器协议（iterator protocol）**，事实上只有两个方法：

- `__iter__()`：返回一个**迭代器（iterator）**。
- `__next__()`：返回下一个元素；没有了的时候要**举手喊停**——抛出 `StopIteration`。

### 实际动手操作

```python
nums = [1, 2, 3]
it = iter(nums)        # 调用 nums.__iter__()，拿到迭代器

print(next(it))        # 1
print(next(it))        # 2
print(next(it))        # 3
print(next(it))        # 抛出 StopIteration（这一行不会打印任何东西）
```

`for` 循环事实上就是这么写的：

```python
it = iter(nums)
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
```

所以 `for` 只需要对象有 `__iter__`（返回一个迭代器）；迭代器本身则要有 `__next__` 与 `__iter__`（返回自己）。例如 list 没有 `__next__`，但有 `__iter__`，所以照样可以用 `for` 遍历。

### 自己写一个迭代器

```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self          # 迭代器就是自己

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for n in Countdown(3):
    print(n)                 # 3 2 1
```

:::tip[💡 小技巧]
**可迭代对象（iterable）** 只需要 `__iter__` 返回一个迭代器，不一定要有 `__next__`（例如 list）；**迭代器（iterator）** 则同时有 `__iter__`（返回自己）与 `__next__`。迭代器走完一次就「用完」了。
:::

:::warning[⚠️ 常见错误]
迭代器是「一次性」的：走过一遍之后就空了。对已经耗尽的迭代器再调用 `iter(it)` 只会拿回同一个迭代器，不会复原；想再走一次，要对原本的可迭代对象重新调用 `iter()`（例如 `iter(nums)`），或重新建立一个新迭代器。
:::

:::example[📝 例题 1：用 while 模拟 for]
**题目**：不用 `for`，用 `while` 和 `iter()`／`next()` 遍历 `["a", "b", "c"]` 并打印每个元素。

**步骤**：

1. `it = iter(["a", "b", "c"])`。
2. 用 `while True` 搭配 `next(it)`。
3. 捕捉 `StopIteration` 就停止。

**解答**：

```python
it = iter(["a", "b", "c"])
while True:
    try:
        print(next(it))
    except StopIteration:
        break
```
:::

:::example[📝 例题 2：偶数迭代器]
**题目**：写一个迭代器类 `Evens`，从 0 开始产生小于 `limit` 的偶数。

**步骤**：

1. `__init__` 存 `current = 0` 与 `limit`。
2. `__next__` 检查 `current >= limit` 就 `raise StopIteration`。
3. 返回 `current`，然后 `current += 2`。

**解答**：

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

:::try[🧪 试一试]
用 `iter()` 与 `next()` 遍历字符串 `"abc"`，把每个字符打印出来；
再试着调用 `next(it)` 超过次数，查看 `StopIteration` 什么时候出现。
:::

:::quiz[🧠 小测 2-1]
**1. 一个迭代器必须实现哪两个方法？**
- [x] `__iter__` 与 `__next__`
- [ ] `__init__` 与 `__str__`
- [ ] `__len__` 与 `__getitem__`

**2. 迭代器没有下一个元素时，会抛出什么？**
- [x] `StopIteration`
- [ ] `IndexError`
- [ ] `ValueError`

**3. `it = iter([1, 2])`；`next(it)` 一次之后，再做一次 `next(it)` 得到？**
- [x] 2
- [ ] 1
- [ ] `StopIteration`
:::

## 2-2 生成器：用 yield 按需产生数据

如果在函数里把 `return` 换成 **`yield`**，这个函数就变成**生成器函数（generator function）**。

```python
def count_up(n):
    i = 0
    while i < n:
        yield i          # 在这里暂停，把 i 交出去
        i += 1

for x in count_up(3):
    print(x)             # 0 1 2
```

和 `return` 最大的差别：

- `return` 把值交出去后，函数就结束了。
- `yield` 把值交出去后，**函数会暂停，记住所有变量的状态**；下次 `next()` 时从原地继续。

```python
g = count_up(3)
print(next(g))    # 0
print(next(g))    # 1
print(next(g))    # 2
print(next(g))    # 抛出 StopIteration（这一行不会打印任何东西）
```

### 生成器的优点：省内存、可以无限

```python
# list：一次把一百万个数字都放进内存
squares_list = [x * x for x in range(1_000_000)]

# 生成器：一次只算一个
squares_gen = (x * x for x in range(1_000_000))
print(sum(squares_gen))       # 一样的答案，但几乎不占内存
```

`(x * x for x in ...)` 叫做**生成器表达式**，语法和列表推导式很像，只是把方括号换成圆括号。

无限序列亦不成问题——因为根本不会全部产生：

```python
def naturals():
    n = 0
    while True:
        yield n
        n += 1

g = naturals()
print(next(g), next(g), next(g))   # 0 1 2
```

### 用生成器读大文件

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()
```

文件的每一行都是「等到要被用到才读」，不会一次塞满内存。

:::tip[💡 小技巧]
`next(gen, 默认值)` 可以在用完时不抛错，改返回默认值：`next(g, None)`。
:::

:::warning[⚠️ 常见错误]
生成器和迭代器一样是「一次性」的。走完一次之后就空了，要再用请重新调用生成器函数。
:::

:::example[📝 例题 1：斐波那契数列生成器]
**题目**：写一个生成器 `fib()`，无限产生斐波那契数列 0、1、1、2、3、5、……。

**步骤**：

1. 设 `a, b = 0, 1`。
2. 在 `while True` 里 `yield a`。
3. 更新 `a, b = b, a + b`。

**解答**：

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

:::example[📝 例题 2：分批产生数据]
**题目**：写一个生成器 `chunks(data, size)`，把列表每 `size` 个切成一批产生。

**步骤**：

1. 用 `for i in range(0, len(data), size)`。
2. 每次 `yield data[i:i + size]`。

**解答**：

```python
def chunks(data, size):
    for i in range(0, len(data), size):
        yield data[i:i + size]

print(list(chunks([1, 2, 3, 4, 5], 2)))
# [[1, 2], [3, 4], [5]]
```
:::

:::try[🧪 试一试]
写一个生成器 `evens(limit)`，产生 0 到 `limit` 之间的偶数，并用 `for` 打印出来。
:::

:::quiz[🧠 小测 2-2]
**1. 函数里用了 `yield` 之后，调用它会得到什么？**
- [x] 一个生成器对象
- [ ] 函数的返回值
- [ ] 一个列表

**2. `yield` 和 `return` 最大的差别是？**
- [x] `yield` 会暂停并记住状态，下次可以继续
- [ ] `yield` 比较快
- [ ] `yield` 只能用在循环外

**3. 下面哪个是生成器表达式？**
- [x] `(x * x for x in range(5))`
- [ ] `[x * x for x in range(5)]`
- [ ] `{x * x for x in range(5)}`

**4. 生成器最大的优点是？**
- [x] 需要时才算，省内存
- [ ] 比列表快十倍
- [ ] 可以修改内容
:::

## 2-3 装饰器：在函数外包一层

在学装饰器之前，要先知道：**在 Python 里，函数也是对象**——可以存进变量、当成参数传、也可以被返回。

```python
def shout(text):
    return text.upper() + "!"

say = shout                # 把函数存进变量
print(say("hello"))        # HELLO!

def apply(func, value):    # 把函数当参数
    return func(value)

print(apply(shout, "hi"))  # HI!
```

### 闭包：记住外层变量的内层函数

```python
def make_multiplier(n):
    def multiply(x):
        return x * n       # 用到外层的 n
    return multiply

double = make_multiplier(2)
print(double(5))           # 10
```

### 第一个装饰器

**装饰器（decorator）** 就是「接受一个函数，返回一个加强版函数」的函数，用 `@` 语法放在函数定义上面：

```python
import functools
import time

def timer(func):
    @functools.wraps(func)          # 保留原函数的名称与说明
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} 花了 {elapsed:.4f} 秒")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

slow_sum(1_000_000)
# slow_sum 花了 0.0123 秒（数字依电脑而异）
```

`@timer` 的写法事实上等于：

```python
slow_sum = timer(slow_sum)
```

### 带参数的装饰器

需要在 `@` 后面传参数时，要多包一层函数：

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

hello()      # 打印三次 Hello!
```

:::tip[💡 小技巧]
写装饰器时请记得加上 `@functools.wraps(func)`，否则被装饰的函数会失去 `__name__` 与 docstring。
:::

:::warning[⚠️ 常见错误]
装饰器里的 `wrapper` 一定要把原函数的结果 `return` 出去，否则调用者会拿到 `None`。
:::

:::example[📝 例题 1：调用记录装饰器]
**题目**：写一个 `@log` 装饰器，每次函数被调用时打印「调用 函数名称(参数)」。

**步骤**：

1. 定义 `log(func)`。
2. 在 `wrapper(*args, **kwargs)` 里先打印信息。
3. 调用 `func(*args, **kwargs)` 并返回结果。
4. 用 `@functools.wraps(func)` 保留名称。

**解答**：

```python
import functools

def log(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"调用 {func.__name__}({args}, {kwargs})")
        return func(*args, **kwargs)
    return wrapper

@log
def add(a, b):
    return a + b

print(add(2, 3))
# 调用 add((2, 3), {})
# 5
```
:::

:::example[📝 例题 2：重试装饰器]
**题目**：写一个 `@retry(n)`：函数失败（抛出异常）时，最多再重试 `n` 次（也就是总共最多尝试 `n + 1` 次：首次 + `n` 次重试）。

**步骤**：

1. `retry(n)` 返回 `decorator`。
2. `wrapper` 里用 `for` 循环最多尝试 `n + 1` 次；每次失败时，若还有重试机会就打印信息并继续。
3. 成功就返回；已经用完重试次数时，让最后的异常抛出。

**解答**：

```python
import functools

def retry(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(n + 1):          # 首次 + 最多 n 次重试
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    print(f"第 {attempt + 1} 次失败：{e}")
                    if attempt == n:              # 已经用完重试次数
                        raise
        return wrapper
    return decorator

@retry(3)
def unstable():
    return "成功"
```
:::

:::try[🧪 试一试]
写一个 `@hello` 装饰器：调用被装饰的函数之前，先打印 `"开始"`，函数结束后打印 `"结束"`。
:::

:::quiz[🧠 小测 2-3]
**1. `@decorator` 放在函数上面，等同于？**
- [x] `func = decorator(func)`
- [ ] `decorator(func)`
- [ ] `func(decorator)`

**2. 为什么要用 `functools.wraps`？**
- [x] 保留原函数的名称与 docstring
- [ ] 让函数变快
- [ ] 自动缓存结果

**3. 装饰器里的 `wrapper` 忘记 `return` 会怎样？**
- [x] 调用者会拿到 `None`
- [ ] 程序会出错
- [ ] 没有影响

**4. 下面哪个是「带参数的装饰器」？**
- [x] `@repeat(3)`
- [ ] `@timer`
- [ ] `@staticmethod`
:::

## 2-4 常用工具：itertools、functools、contextlib

### itertools：处理迭代器的瑞士军刀

```python
import itertools

# chain：把多个列表接起来
print(list(itertools.chain([1, 2], ["a", "b"])))     # [1, 2, 'a', 'b']

# product：笛卡尔积（所有配对）
print(list(itertools.product([1, 2], ["a", "b"])))
# [(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]

# combinations：从序列中选 k 个（不重复、不排顺序）
print(list(itertools.combinations(["A", "B", "C"], 2)))
# [('A', 'B'), ('A', 'C'), ('B', 'C')]

# permutations：排列（顺序不同算不同）
print(list(itertools.permutations([1, 2], 2)))        # [(1, 2), (2, 1)]

# islice：给迭代器做切片
print(list(itertools.islice(itertools.count(1, 2), 5)))  # [1, 3, 5, 7, 9]
```

### functools：函数工具

```python
from functools import lru_cache, partial, reduce

@lru_cache(maxsize=None)      # 记住算过的结果
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(50))                # 很快就算出来

# partial：先把部分参数固定住
def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(square(5))              # 25

# reduce：把列表缩成一个值
print(reduce(lambda a, b: a + b, [1, 2, 3, 4]))   # 10
```

### contextlib：自己写 `with`

`with open(...) as f:` 会自动关闭文件，因为文件对象是**context manager**（有 `__enter__` 与 `__exit__`）。用 `@contextmanager` 可以很简单地自己写一个：

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield                      # 执行 with 区块里的代码
    print(f"经过 {time.perf_counter() - start:.4f} 秒")

with timer():
    total = sum(range(1_000_000))
```

:::tip[💡 小技巧]
`@lru_cache` 是加速递归最简单的方法——只要在函数上面加一行，重复的计算就会被记住。
:::

:::warning[⚠️ 常见错误]
`lru_cache` 的参数必须是**可哈希（hashable）**的，例如数字、字符串、tuple。传 list 会出现 `TypeError: unhashable type: 'list'`。
:::

:::example[📝 例题 1：抽签组合]
**题目**：从 5 位同学中任选 2 位，打印所有可能组合与总数。

**步骤**：

1. 用 `itertools.combinations(students, 2)`。
2. 转成 list 后打印，并打印 `len()`。

**解答**：

```python
import itertools

students = ["小明", "小美", "小华", "小强", "小芳"]
pairs = list(itertools.combinations(students, 2))
print(pairs)
print(len(pairs))              # 10
```
:::

:::example[📝 例题 2：用 @contextmanager 计时]
**题目**：写一个 context manager `timer()`，在 `with` 区块结束后打印经过秒数。

**步骤**：

1. 导入 `contextmanager` 与 `time`。
2. 记录开始时间。
3. `yield` 让出控制权。
4. `yield` 之后打印经过时间。

**解答**：

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield
    print(f"经过 {time.perf_counter() - start:.4f} 秒")

with timer():
    sum(range(1_000_000))
```
:::

:::try[🧪 试一试]
用 `itertools.product` 打印骰子两颗的所有 36 种结果，并数数看总和为 7 的有几种。
:::

:::challenge[🔥 挑战题]
用 `@lru_cache` 改写《Python 入门》第 6 章的 `fib(n)`，比较 `fib(30)` 在加上装饰器前后的运行时间。
:::

:::key[🔑 名词卡]
**迭代器协议**：`__iter__` 与 `__next__`。**生成器**：使用 `yield` 的函数，会暂停并记住状态。**生成器表达式**：`(表达式 for ...)`。**闭包**：记住外层变量的内层函数。**装饰器**：`@decorator`，用函数包装函数。**`lru_cache`**：缓存函数结果。**context manager**：支持 `with` 的对象。
:::

:::quiz[🧠 小测 2-4]
**1. `itertools.chain([1], [2, 3])` 会产生？**
- [x] 1, 2, 3
- [ ] [1], [2, 3]
- [ ] (1, 2, 3)

**2. `itertools.combinations("ABC", 2)` 有几组？**
- [x] 3
- [ ] 6
- [ ] 2

**3. `@lru_cache` 的主要作用是？**
- [x] 缓存函数结果，避免重复计算
- [ ] 自动重试
- [ ] 改成异步

**4. `@contextmanager` 的函数里，让出控制权的关键字是？**
- [x] `yield`
- [ ] `return`
- [ ] `await`
:::

:::tip[💡 小技巧]
把生成器写在函数调用的括号里，可以省掉一层括号：`sum(x * x for x in numbers)`——这就是生成器表达式，比先建列表更省内存。
:::

:::exam[🏆 大测：第 2 章]
**1. 迭代器协议的两个方法是？**
- [x] `__iter__`、`__next__`
- [ ] `__init__`、`__str__`
- [ ] `__getitem__`、`__len__`

**2. `next(iter([]))` 会发生什么？**
- [x] 抛出 `StopIteration`
- [ ] 返回 `None`
- [ ] 返回 `[]`

**3. 函数里有 `yield` 时，调用它会返回？**
- [x] 生成器对象
- [ ] 最终的结果
- [ ] 一个 tuple

**4. 生成器表达式是？**
- [x] `(x for x in range(3))`
- [ ] `[x for x in range(3)]`
- [ ] `{x: x for x in range(3)}`

**5. `sum(x for x in range(5))` 的结果？**
- [x] 10
- [ ] 15
- [ ] 5

**6. 哪一个是闭包？**
- [x] 内层函数使用外层函数的变量
- [ ] 两个函数互相调用
- [ ] 函数返回自己

**7. `@timer` 放在 `def f(): ...` 上面，等于？**
- [x] `f = timer(f)`
- [ ] `timer(f)`
- [ ] `f(timer)`

**8. 装饰器里忘了 `return result` 会怎样？**
- [x] 原函数的结果不见了，返回 None
- [ ] 原函数会执行两次
- [ ] 语法错误

**9. `list(itertools.permutations([1, 2], 2))` 的长度是？**
- [x] 2
- [ ] 1
- [ ] 4

**10. `@lru_cache` 不能接受哪一种参数？**
- [x] list
- [ ] int
- [ ] str

**11. 想让自己写的类支持 `with`，需要实现？**
- [x] `__enter__` 与 `__exit__`
- [ ] `__iter__` 与 `__next__`
- [ ] `__init__` 与 `__del__`

**12. `functools.partial(power, exp=2)(5)`（power = base ** exp）的结果是？**
- [x] 25
- [ ] 10
- [ ] 7
:::
