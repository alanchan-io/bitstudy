---
title: 性能工程：测量、缓存与优化
order: 8
level: 4
minutes: 22
summary: 不要凭感觉优化：用 timeit 与 cProfile 找出热点，用对的数据结构、缓存与惰性求值让程序真的变快，也学会什么时候「不要」优化。
---

:::note[📌 本节重点]
「这段程序略显缓慢」不是证据。这一章会教你像工程师一样处理性能：① 用 `timeit` 与 `cProfile` **测量** ② 用对的数据结构与写法 ③ 用**缓存**与**惰性求值**省掉重复工作 ④ 知道各种技巧的**取舍**。
:::

## 8-1 先量再改：timeit 与 cProfile

性能工程的第一条规则：**先测量，再优化**。没有测量的优化常常是在改「不慢的地方」。

### timeit：测量一小段程序

```python
import timeit

print(timeit.timeit("sum(range(100))", number=10_000))
# 执行 10000 次的总秒数
```

也可以测整个函数：

```python
import timeit

def f():
    return [x * x for x in range(1000)]

print(timeit.timeit(f, number=1000))
```

### cProfile：找出程序的热点

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

或是在终端运行整个程序：

```text
python -m cProfile -s cumtime app.py
```

输出范例：

```text
   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.000    0.000    0.052    0.052 <string>:1(<module>)
        1    0.052    0.052    0.052    0.052 app.py:3(slow)
```

重要的字段：

| 字段 | 意思 |
| --- | --- |
| `ncalls` | 被调用几次 |
| `tottime` | 函数「自己」花掉的时间（不含调用别人） |
| `cumtime` | 累计时间（含调用别人） |

### 80/20 法则

大部分的运行时间都花在少数几段代码上。用 profiler 找出那几段（**热点**），只优化它们。

:::tip[💡 小技巧]
比较两个写法快慢时，用 `timeit` 多跑几次、取平均值；测的时候先让电脑别做其他事，才不会被噪声干扰。
:::

:::warning[⚠️ 常见错误]
不要用 `time.time()` 量非常短的程序（毫秒以下），误差太大。请用 `time.perf_counter()` 或 `timeit`。
:::

:::example[📝 例题 1：用 timeit 比较两种写法]
**题目**：用 `timeit` 比较「用 `for` 循环加总 0 到 999」和「直接 `sum(range(1000))`」哪个快。

**步骤**：

1. 写 `timeit.timeit("total = 0\nfor i in range(1000): total += i", number=10000)`。
2. 写 `timeit.timeit("sum(range(1000))", number=10000)`。
3. 比较两个数字。

**解答**：

```python
import timeit

loop_code = "total = 0\nfor i in range(1000): total += i"
print(timeit.timeit(loop_code, number=10000))     # 较慢
print(timeit.timeit("sum(range(1000))", number=10000))  # 快很多
```
:::

:::example[📝 例题 2：找出最慢的函数]
**题目**：用 `cProfile` 分析下面两个函数，看哪一个花了比较多时间：

```python
def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000
```

**步骤**：

1. `cProfile.run("a()")` 与 `cProfile.run("b()")`。
2. 看 `cumtime`。
3. 两个调用者的结果互相比较。

**解答**：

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

:::try[🧪 试一试]
写一个会做很多重复计算的小程序，用 `cProfile` 找出最花时间的那一行。
:::

:::quiz[🧠 小测 8-1]
**1. 性能工程的第一条规则是？**
- [x] 先测量，再优化
- [ ] 先改写成 C
- [ ] 加入更多线程

**2. cProfile 里 `cumtime` 代表什么？**
- [x] 包含调用其他函数的累计时间
- [ ] 函数自己花的时间
- [ ] 调用次数

**3. 测量一小段代码的速度，最适合用？**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**4. 什么是「热点（hot spot）」？**
- [x] 花掉大部分运行时间的代码
- [ ] 很热的服务器
- [ ] 程序最长的一行
:::

## 8-2 数据结构与写法：常见的加速技巧

### 用对的数据结构

在 `list` 里找一个值要一格一格检查（O(n)）；在 `set` 或 `dict` 里找是 O(1)：

```python
data = list(range(100_000))
s = set(data)

# 100000 in data  → 要扫过整个 list
# 100000 in s     → 几乎瞬间
```

大量「检查有没有出现过」的场合，请用 `set`。

### 用 join 接字符串，不要在循环里 `+=`

```python
# ❌ 慢：反复拷贝字符串，总成本是 O(n²)
result = ""
for s in words:
    result += s

# ✅ 快：一次接起来
result = "".join(words)
```

### 列表推导式通常比 for 循环 append 快

```python
# ✅ 快又简洁
squares = [x * x for x in range(1000)]

# 比较慢
squares = []
for x in range(1000):
    squares.append(x * x)
```

### 用内置函数（它们是 C 实现的）

```python
# ✅ 快
total = sum(numbers)

# ❌ 慢
total = 0
for n in numbers:
    total += n
```

### 把变量放在局部（local）

局部变量的查找比全局变量快。在热门的循环里，可以把常数先存进局部变量：

```python
def work(data):
    result_list = []                   # 局部变量
    append = result_list.append        # 先取好方法
    for x in data:
        append(x * 2)
    return result_list
```

### 用 enumerate／zip 取代索引访问

```python
# ❌ 要多做一次索引
for i in range(len(names)):
    print(i, names[i])

# ✅ 又快又好读
for i, name in enumerate(names):
    print(i, name)
```

:::tip[💡 小技巧]
当你发现自己写 `if x in some_list:` 而且 `some_list` 很大时，第一个念头应该是：「这个能不能换成 `set`？」
:::

:::warning[⚠️ 常见错误]
不要花时间在只占运行时间 1% 的代码上做微优化。先用 profiler 确认热点在哪里。
:::

:::example[📝 例题 1：list 与 set 的查找]
**题目**：用 `timeit` 比较在 10 万个元素的 list 与 set 中找 `99999`，哪一个快？

**步骤**：

1. `data = list(range(100_000))`；`s = set(data)`。
2. 分别 `timeit.timeit("99999 in data", globals=globals(), number=1000)`。
3. 对 `s` 做一样的事。

**解答**：

```python
import timeit

data = list(range(100_000))
s = set(data)

print(timeit.timeit("99999 in data", globals=globals(), number=1000))
print(timeit.timeit("99999 in s", globals=globals(), number=1000))
```
:::

:::example[📝 例题 2：join 与 += 的差别]
**题目**：把 5000 个字符串接起来，用 `+=` 与 `"".join()` 各做一次并比较时间。

**步骤**：

1. 准备 `words = ["a"] * 5000`。
2. 用 `timeit` 测 `+=` 的循环。
3. 用 `timeit` 测 `"".join(words)`。

**解答**：

```python
import timeit

words = ["a"] * 5000

print(timeit.timeit("r = ''\nfor w in words: r += w", globals=globals(), number=100))
print(timeit.timeit("''.join(words)", globals=globals(), number=100))
```
:::

:::try[🧪 试一试]
把「找重复元素」的程序从用 list 改成用 set，再用 `timeit` 验证真的变快了。
:::

:::quiz[🧠 小测 8-2]
**1. 想要 O(1) 的「这个值存在吗」查询，该用？**
- [x] `set` 或 `dict`
- [ ] `list`
- [ ] `str`

**2. 把很多字符串接起来，哪个写法比较快？**
- [x] `"".join(words)`
- [ ] 在循环里 `result += word`
- [ ] 用 `print` 接

**3. `sum(numbers)` 比 Python 循环加总快，因为？**
- [x] `sum` 是 C 实现的内置函数
- [ ] `sum` 会跳过一些数字
- [ ] 循环比较耗电

**4. `enumerate(names)` 的好处是？**
- [x] 同时拿到索引与元素，不用一直 `names[i]`
- [ ] 会排序
- [ ] 会去重复
:::

## 8-3 缓存与惰性求值

### lru_cache：记住已经算过的结果

很多函数会用相同的参数重复调用（例如递归的斐波那契数列）。用 `@lru_cache` 把结果记下来：

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))    # 几乎瞬间
```

没有缓存时，`fib(50)` 要递归调用约 407 亿次（2 × F(51) − 1 ≈ 4.07 × 10¹⁰）；有缓存时每个 n 只算一次，共 51 个不同的输入（0–50）。

Python 3.9 以后有 `@functools.cache`（等于 `lru_cache(maxsize=None)`）。

### 自己写缓存

```python
cache = {}

def square(n):
    if n not in cache:
        cache[n] = n * n
    return cache[n]

print(square(12))    # 144
print(square(12))    # 直接从 cache 拿，不重算
```

### 惰性求值：需要时才算

生成器不会一次把数据全部算完（第 2 章）：

```python
# 会一次建立很大的 list
big_list = [x * x for x in range(10_000_000)]

# 只需要时才算，不占内存
squares = (x * x for x in range(10_000_000))
print(sum(squares))
```

### 用 `__slots__` 省内存

```python
class Point:
    __slots__ = ("x", "y")      # 不准对象拥有其他属性
    def __init__(self, x, y):
        self.x = x
        self.y = y
```

没有 `__slots__` 的对象有一个 `__dict__` 存储属性，比较占内存；`__slots__` 在创建很多小对象时可以省下不少内存。

:::tip[💡 小技巧]
缓存的前提是「函数对同样的输入永远返回同样的结果」（纯函数）。如果函数会读文件、时间或随机数，缓存可能给你过期的结果。
:::

:::warning[⚠️ 常见错误]
`@lru_cache` 的参数必须是**可哈希**的（数字、字符串、tuple）。传进去 list 或 dict 会出现 `TypeError: unhashable type`。
:::

:::example[📝 例题 1：用缓存加速递归]
**题目**：写一个 `@lru_cache` 装饰的 `fib(n)`，算出 `fib(50)` 并和没有缓存的版本感受一下差别。

**步骤**：

1. `from functools import lru_cache`。
2. 在 `fib` 上面加 `@lru_cache(maxsize=None)`。
3. 打印 `fib(50)`（结果是 12586269025）。

**解答**：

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

:::example[📝 例题 2：手动缓存]
**题目**：用一个字典当缓存，改写 `def slow_square(n): return n * n`，第二次调用同一个数字时不再计算。

**步骤**：

1. `cache = {}`。
2. 先查 `if n in cache: return cache[n]`。
3. 没有就计算、存进 `cache`、再返回。

**解答**：

```python
cache = {}

def slow_square(n):
    if n in cache:
        return cache[n]
    result = n * n
    cache[n] = result
    return result

print(slow_square(12))    # 144
print(slow_square(12))    # 从 cache 拿
```
:::

:::try[🧪 试一试]
用 `tracemalloc` 比较「建立 100 万个 `Point`（有 `__slots__`）」和「没有 `__slots__` 的 `Point`」的内存用量。
:::

:::quiz[🧠 小测 8-3]
**1. `@lru_cache` 的功能是？**
- [x] 记住函数对相同输入的结果，避免重复计算
- [ ] 加速网络
- [ ] 清理内存

**2. 生成器（惰性求值）的优点是？**
- [x] 需要时才计算，省内存
- [ ] 一定比较快
- [ ] 可以修改内容

**3. 哪种函数不适合加上缓存？**
- [x] 每次都返回不同随机数的函数
- [ ] 纯数学计算
- [ ] 斐波那契数列

**4. `__slots__` 的主要用途是？**
- [x] 减少对象占用的内存
- [ ] 让属性可以修改
- [ ] 增加继承
:::

## 8-4 进阶技巧与取舍

### 用 array 模块存大量数字

```python
import array

nums = array.array("d", [0.0]) * 1_000_000    # 一百万个 double
print(len(nums))     # 1000000
```

`list` 每个元素都是一个 Python 对象（指针 + 对象本身）；`array` 用紧凑的连续内存，适合大量数值数据。更进阶的数值运算可以考虑 **NumPy**。

### 用对工具：Cython、Numba、C 扩展

纯 Python 真的太慢时，可以：

- 用 **NumPy** 把循环交给 C 与 SIMD。
- 用 **Numba** 的 `@jit` 把热门函数编译成机器码。
- 用 **Cython** 写成 C 扩展。
- 或用 **PyPy**（另一种 Python 实现，有 JIT）直接跑你的程序。

通常这是在 `cProfile` 明确指出热点之后才做的事。

### 什么时候「不要」优化？

- 程序已经够快（用户感觉不出来）。
- 代码会变得很难读、很难改。
- 你还没有测量过。
- 正确性还没确认——先让程序对，再让它快。

> 「过早的优化是万恶的根源。」—— Donald Knuth

:::tip[💡 小技巧]
优化完一定要**再测量一次**：改完用 `timeit` 或 `cProfile` 确认真的变快了，而不是「感觉」变快了。
:::

:::warning[⚠️ 常见错误]
为了微小的速度提升把程序写得很晦涩，往往得不偿失。可读性也是性能的一部分——三个月后还改得动，才是真的快。
:::

:::example[📝 例题 1：`__slots__` 省多少内存？]
**题目**：用 `sys.getsizeof` 比较有 `__slots__` 与没有 `__slots__` 的 Point 对象大小（提示：查看 `__dict__` 的存在）。

**步骤**：

1. 写 `class A`（普通类）与 `class B`（`__slots__ = ("x",)`），两者都在 `__init__` 里设置 `self.x = x`。
2. 创建实例 `a = A(1)`、`b = B(1)`。
3. 打印 `hasattr(a, "__dict__")`、`hasattr(b, "__dict__")`，再用 `sys.getsizeof` 比较 `a`、`b` 与 `a.__dict__` 的大小。

**解答**：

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
print(sys.getsizeof(a), sys.getsizeof(b))  # 3.12：48、40
print(sys.getsizeof(a.__dict__))           # 296（a 另外还有一个字典）
```

没有 `__slots__` 的实例除了对象本身，还多了一个 `__dict__` 字典（上例约 296 字节）；`__slots__` 把属性直接存在对象里，不需要字典，所以大量创建小对象时能省下可观的内存。
:::

:::example[📝 例题 2：找出瓶颈再修]
**题目**：下面的程序要找出 `data` 中有没有重复的值，很慢。用 `set` 改写，并用 `timeit` 验证。

```python
def has_duplicates(data):
    for i in range(len(data)):
        for j in range(i + 1, len(data)):
            if data[i] == data[j]:
                return True
    return False
```

**步骤**：

1. 旧版是 O(n²)。
2. 新版用 set：访问每个值，`if x in seen: return True`，否则 `seen.add(x)`。

**解答**：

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

:::try[🧪 试一试]
用 `cProfile` 分析一个你以前写的小程序，找出热点，试着改进它，再用 `timeit` 验证有没有变快。
:::

:::challenge[🔥 挑战题]
写一个「多个函数 + 缓存」的小项目：`count_primes(n)` 用布尔数组（筛法）数小于 n 的质数，加上 `@lru_cache`，比较有没有缓存时重复调用的速度差。
:::

:::key[🔑 名词卡]
**热点**：最花时间的代码。**`timeit`**：精确测量小段程序。**`cProfile`**：分析每个函数花多少时间。**`@lru_cache`**：缓存函数结果。**惰性求值**：需要时才计算。**`__slots__`**：减少对象内存。**`array`**：紧凑的数值数组。**过早优化**：还没测量就任意修改代码。
:::

:::quiz[🧠 小测 8-4]
**1. `array` 模块适合用来？**
- [x] 存大量数值数据，内存较省
- [ ] 建立图片
- [ ] 管理线程

**2. `__slots__` 能带来什么好处？**
- [x] 减少每个对象的内存
- [ ] 让方法变快十倍
- [ ] 可继承

**3. 下面哪个是「不该优化」的情况？**
- [x] 还没测量过、也不知道哪里慢
- [ ] profiler 指出 80% 时间花在这里
- [ ] 用户抱怨很慢

**4. 优化完程序后，应该做什么？**
- [x] 再测量一次确认真的变快
- [ ] 马上上线
- [ ] 删掉测试
:::

:::tip[💡 小技巧]
常要在序列开头插入或删除？用 `collections.deque`：`appendleft()`／`popleft()` 是 O(1)，而 list 的 `insert(0, x)` 是 O(n)。
:::

:::exam[🏆 大测：第 8 章]
**1. 性能优化的第一步是？**
- [x] 测量（timeit／cProfile）
- [ ] 改写成 Python 以外的语言
- [ ] 加更多线程

**2. `cProfile` 的 `tottime` 是？**
- [x] 函数本身花掉的时间
- [ ] 包含调用别人的时间
- [ ] 被调用次数

**3. 想在大型数据中做 O(1) 查找，该用？**
- [x] `set`
- [ ] `list`
- [ ] `tuple`

**4. 哪个写法接字符串最快？**
- [x] `"".join(parts)`
- [ ] `result += part`
- [ ] `result = result + part + " "`

**5. `@lru_cache` 不能用在哪种参数？**
- [x] `list`
- [ ] `int`
- [ ] `str`

**6. 生成器表达式 `(x for x in ...)` 的好处是？**
- [x] 惰性求值、省内存
- [ ] 执行两次
- [ ] 可以排序

**7. `__slots__` 的作用是？**
- [x] 节省内存
- [ ] 加密属性
- [ ] 建立线程

**8. `sum(range(1000))` 比手动循环快的原因？**
- [x] 内置函数是 C 实现的
- [ ] range 比较小
- [ ] 它跳过了一些数字

**9. 什么是「过早的优化」？**
- [x] 还没测量就猜哪里慢并任意修改代码
- [ ] 用 profiler 找热点
- [ ] 改对的数据结构

**10. 用 NumPy 能加速的原因？**
- [x] 底层是 C／SIMD 的向量化运算
- [ ] 因为它是 Python 的内置模块
- [ ] 因为它会跳过数据

**11. `array.array("d", ...)` 存储的是？**
- [x] 紧凑排列的 double 数值
- [ ] 字典
- [ ] 字符串

**12. 优化时哪一项「不应该」牺牲？**
- [x] 可读性与正确性
- [ ] 速度
- [ ] 内存
:::
