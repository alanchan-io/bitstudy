---
title: CPython 内部：字节码、GIL 与内存
order: 5
level: 4
minutes: 34
summary: 拆开 Python 的引擎盖：从源代码到 AST、字节码、引用计数、内存池、GIL 与性能观察工具。
---

:::note[📌 本节重点]
「Python 跑得慢」是很多人的印象。这一章我们把 CPython（最常用的 Python 实现）的引擎盖打开，查看它到底怎么执行你的程序：编译、字节码、内存管理、GIL，最后学会用工具观察性能。
:::

## 5-1 从源代码到执行：编译与字节码

很多人以为 Python 是「直接一行一行解释」。事实上 CPython 会先把源代码**编译**成**字节码（bytecode）**，再由虚拟机（执行循环）执行。

流程：

```text
hello.py ──解析──▶ AST ──编译──▶ code object（字节码）──▶ CPython 虚拟机执行
```

用内置的 `dis` 模块可以看到字节码：

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

输出（Python 3.12+，最左侧的 `2` 是源代码行号）：

```text
  2           0 RESUME                   0
              2 LOAD_FAST                0 (a)
              4 LOAD_FAST                1 (b)
              6 BINARY_OP                0 (+)
             10 RETURN_VALUE
```

每一行是 CPython 虚拟机的一条指令（Python 3.11 以前的输出略有不同：没有 `RESUME`，指令偏移量也不一样）。这是一个**栈式虚拟机**：`LOAD_FAST` 把局部变量推上栈，`BINARY_OP` 取两个值运算后推回结果，`RETURN_VALUE` 返回。

源代码会被编译成 **code object**，里面包含：`co_code`（字节码）、`co_consts`（常量）、`co_names`（全局名称）、`co_varnames`（局部变量名称）等。`.pyc` 是缓存的字节码，但只有**被 import 的模块**才会产生：例如其他程序执行 `import hello` 时，CPython 会把编译结果写成 `__pycache__/hello.cpython-313.pyc`，下次 import 直接加载，不必重新编译（文件名中的版本号依实际 Python 版本而定）。直接执行 `python hello.py` 时，`hello.py` 是主脚本，不会产生 `.pyc`。

### code object 里面有什么？

```python
def add(a, b):
    return a + b

code = add.__code__
print(code.co_varnames)   # ('a', 'b')
print(code.co_consts)     # (None,)
print(len(code.co_code))  # 字节码的长度
```

:::tip[💡 小技巧]
对一个小函数执行 `dis.dis(fn)`，能立刻看懂 Python 在做什么。例如 `x += 1` 在 CPython 3.11+ 不论 `x` 是列表还是整数，字节码都是 `BINARY_OP 13 (+=)`；差别在执行时：列表会分派到 `list.__iadd__` 原地修改，整数则走 `int.__add__` 建立新对象再重新绑定。
:::

:::warning[⚠️ 常见错误]
「Python 是解释型语言」这句话只对一半：源代码确实不经 AOT 编译成机器码，但 CPython 在执行前会先编译成字节码，而且 `.pyc` 会被缓存。
:::

:::example[📝 例题 1：比较 `+` 与 `+=`]
**题目**：用 `dis` 观察 `a + b` 和 `a += b` 的字节码差别。

**步骤**：

1. 定义两个小函数。
2. 分别 `dis.dis`。
3. 找 `BINARY_OP` 的差别。

**解答**：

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

:::example[📝 例题 2：读 code object]
**题目**：写一个函数 `square(n)`，打印它的 `co_varnames`、`co_consts` 与 `co_names`。

**步骤**：

1. `def square(n): return n * n`。
2. 用 `square.__code__` 取得 code object。
3. 打印三个属性。

**解答**：

```python
def square(n):
    return n * n

code = square.__code__
print(code.co_varnames)   # ('n',)
print(code.co_consts)     # (None,)
print(code.co_names)      # ()
```
:::

:::quiz[🧠 小测 5-1]
**1. CPython 执行 Python 代码的第一步是？**
- [x] 把源代码编译成字节码
- [ ] 直接转换成 CPU 机器码
- [ ] 把程序上传到云端

**2. `dis` 模块的功能是？**
- [x] 显示函数或模块的字节码
- [ ] 中断程序执行
- [ ] 计算程序的运行时间

**3. `.pyc` 文件里面是什么？**
- [x] 缓存的字节码
- [ ] 源代码
- [ ] 编译后的 C 代码

**4. `LOAD_FAST` 指令的作用是？**
- [x] 把局部变量推上栈
- [ ] 结束程序
- [ ] 打开文件
:::

## 5-2 对象、引用计数与内存回收

CPython 里面「万物皆对象」。每个对象底层都是一个 `PyObject` 结构：

```c
typedef struct _object {
    Py_ssize_t ob_refcnt;   /* 引用计数 */
    PyTypeObject *ob_type;  /* 类型 */
} PyObject;
```

CPython 主要用**引用计数（reference counting）** 管理内存：每个对象记着「有多少人指向我」，当数字变成 0，就立刻释放。

```python
import sys

a = [1, 2, 3]
print(sys.getrefcount(a))   # 2（a 本身 + 传给函数的临时引用）
b = a
print(sys.getrefcount(a))   # 3
del b
print(sys.getrefcount(a))   # 2
```

- `sys.getrefcount(x)` 的结果通常比你预期的多 1，因为调用函数时会多一个临时引用。
- 小整数（-5 到 256）和部分字符串会被**缓存**，所以 `a = 1; b = 1` 时 `a is b` 是 `True`。

**循环引用**：引用计数对付不了「A 指向 B、B 又指向 A」的循环。CPython 有第二层机制——**循环垃圾回收器（cyclic GC）**，会定期找出这种没人用却互相指着的对象。

:::tip[💡 小技巧]
`sys.getrefcount` 和 `gc.collect()` 是观察内存行为的好工具。想知道对象是不是同一个，用 `is`；想知道值是否相等，用 `==`。
:::

:::warning[⚠️ 常见错误]
以为 `is` 和 `==` 一样。`is` 比较的是对象身份（是不是同一个对象），`==` 比较的是值。小整数（-5 到 256）会被缓存，所以 `1 is 1` 为 True；但较大的整数是否共用同一个对象依情况而定。例如 `a = 1000; b = int("1000")` 时 `a is b` 是 False：`a` 的 1000 来自编译期放进 code object 的常量，而 `int("1000")` 在运行期建立新的 int 对象。比较「值」请用 `==`。
:::

:::example[📝 例题 1：引用计数观察]
**题目**：建立一个列表，打印 `sys.getrefcount`，再让另一个变量指向它，观察数字变化。

**步骤**：

1. `import sys`
2. `a = []`；`print(sys.getrefcount(a))`
3. `b = a`；再打印一次。

**解答**：计数会增加 1（`b` 多了一个引用）。

```python
import sys
a = []
print(sys.getrefcount(a))   # 2
b = a
print(sys.getrefcount(a))   # 3
```
:::

:::example[📝 例题 2：循环引用与 gc]
**题目**：建立两个对象互相指向对方，删掉变量后用 `gc.collect()` 观察回收数量。

**步骤**：

1. 定义一个 `Node` 类。
2. `a = Node(); b = Node(); a.other = b; b.other = a`。
3. `del a, b` 后调用 `gc.collect()`。

**解答**：

```python
import gc

class Node:
    pass

a = Node()
b = Node()
a.other = b
b.other = a
del a, b
print(gc.collect())    # 回收的对象数（会大于 0）
```
:::

:::quiz[🧠 小测 5-2]
**1. 当一个对象的引用计数变成 0 会怎样？**
- [x] 对象立刻被释放
- [ ] 对象被移到硬盘
- [ ] 程序会出错

**2. 比较两个对象的「值」是否相同，该用？**
- [x] `==`
- [ ] `is`
- [ ] `type()`

**3. `sys.getrefcount(a)` 的结果为什么通常比预期多 1？**
- [x] 调用函数时多了一个临时的引用
- [ ] 因为 Python 算错了
- [ ] 因为 `a` 被缓存

**4. 循环引用要靠哪个机制回收？**
- [x] 循环垃圾回收器（cyclic GC）
- [ ] 引用计数
- [ ] `.pyc` 缓存
:::

## 5-3 GIL：全局解释器锁

**GIL（Global Interpreter Lock）** 是 CPython 里的一把大锁：同一时间，**只有一个线程**能执行 Python 字节码。

为什么要有 GIL？因为 CPython 的内存管理（像引用计数）不是线程安全的。用一把全局锁保护解释器的内部状态，是最简单的做法。

GIL 的影响：

- **CPU 密集**的多线程程序无法真正并行：`threading` 在纯 Python 计算上不会变快，反而可能更慢。
- **I/O 密集**的程序没问题：线程等待网络或磁盘时会释放 GIL。
- 要真正并行 CPU 工作，用 `multiprocessing`（多进程）或把热点写成 C 扩展。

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

run()   # 几乎和单线程一样慢，因为 GIL
```

> **新进展**：Python 3.13 起提供实验性的 **free-threaded** 版本（PEP 703，又称 no-GIL），可以同时跑多个线程而不需要 GIL；Python 3.14 起依 PEP 779 成为官方正式支持的构建选项。不过默认的 CPython 构建仍保留 GIL，要用 free-threaded 版本需要另外安装或指定。

:::tip[💡 小技巧]
不确定程序是 CPU 密集还是 I/O 密集？先量！用 `time.perf_counter()` 计时，再用 `cProfile` 找出最花时间的函数。
:::

:::warning[⚠️ 常见错误]
以为「多线程一定比较快」。对 Python 的纯计算程序，多线程反而会因为切换与锁竞争变慢；该用 `multiprocessing`。
:::

:::example[📝 例题 1：GIL 小实验]
**题目**：写一个程序，用 `threading` 同时跑两个 CPU 密集的计数函数，和一个一个跑比较时间。

**步骤**：

1. 写 `count(n)` 做循环累加。
2. 先顺序跑两次，量时间。
3. 再用两个 `threading.Thread` 同时跑，量时间。

**解答**：你的结果会显示两者时间差不多，甚至多线程更慢——这就是 GIL 的影响。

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

:::example[📝 例题 2：I/O 密集时 GIL 不挡路]
**题目**：用 `time.sleep(1)` 模拟 I/O，顺序跑三次和用三个线程同时跑，时间差多少？

**步骤**：

1. 写 `io_task(): time.sleep(1)`。
2. 顺序跑三次 → 约 3 秒。
3. 用三个 `threading.Thread` 同时跑 → 约 1 秒（sleep 时会释放 GIL）。

**解答**：

```python
import threading, time

def io_task():
    time.sleep(1)

start = time.perf_counter()
io_task(); io_task(); io_task()
print("serial:", round(time.perf_counter() - start, 1))   # 约 3.0

start = time.perf_counter()
ts = [threading.Thread(target=io_task) for _ in range(3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 1))  # 约 1.0
```
:::

:::quiz[🧠 小测 5-3]
**1. GIL 的主要用途是？**
- [x] 保护 CPython 的内部状态（如引用计数）
- [ ] 加密网络连接
- [ ] 加速 CPU 运算

**2. 下列哪种工作会受 GIL 影响最大？**
- [x] 纯 Python 的 CPU 密集计算
- [ ] 等待网络响应
- [ ] 读取大文件

**3. 为什么 `threading` 对纯 Python 的 CPU 计算帮助不大？**
- [x] 同一时间只有一个线程能执行字节码
- [ ] Python 不支持线程
- [ ] 线程比进程慢
:::

## 5-4 内存管理：对象大小、内存池与 gc

### 一个对象有多大？

`sys.getsizeof()` 可以看对象占了多少字节（数字会随版本和平台略有不同）：

```python
import sys

print(sys.getsizeof(1))        # 28
print(sys.getsizeof([]))       # 56（空 list）
print(sys.getsizeof("a"))      # 3.12+ 约 42；3.11 以前约 50
print(sys.getsizeof([1, 2, 3]))  # 88
```

注意：`getsizeof` 只算「对象本身」，不算它指向的其他对象（例如 list 里面的元素）。

### 内存池：小对象不必向操作系统要

CPython 用 **pymalloc** 管理小对象：小于 512 bytes 的对象会从预先配置好的内存池（arenas／pools）里拿，而不是每次都向操作系统要内存。所以建立、销毁很多小对象才会这么快。

### 小整数缓存与字符串 interning

```python
a = 100
b = 100
print(a is b)          # True ← 小整数缓存（-5 ~ 256）

a = "hello"
b = "hello"
print(a is b)          # 通常 True ← 字符串 interning

a = [1, 2]
b = [1, 2]
print(a is b)          # False ← 两个不同的 list 对象
print(a == b)          # True  ← 值相等
```

### gc 模块

```python
import gc

print(gc.isenabled())     # True
print(gc.get_threshold()) # (700, 10, 10)  ← 自动回收的阈值
print(gc.collect())       # 手动触发回收，返回回收的对象数
```

- 引用计数负责「大多数」的回收（即时、快速）。
- 循环 GC 负责「互相指向」的垃圾（延迟、定期执行）。
- 你可以用 `gc.disable()` 关掉循环 GC，但通常没必要。

### `__del__` 与资源清理

对象被回收前，如果定义了 `__del__`，会被调用。但**不要依赖 `__del__` 释放重要资源**（例如文件、网络连接）——用 `with` 或 `try/finally` 才可靠。

:::tip[💡 小技巧]
用 `id(obj)` 可以看到对象的「身份」（在 CPython 中通常是内存地址）。两个变量的 `id` 一样，代表它们指向同一个对象。
:::

:::warning[⚠️ 常见错误]
以为 `del x` 会立刻清掉对象。`del` 只是删掉一个「名字」（引用）；只有当引用计数归零时，对象才会被释放。
:::

:::example[📝 例题 1：小整数缓存]
**题目**：`a = 200`、`b = 200`，`a is b` 是真是假？再试 `a = 100000`、`b = 100000`，结果一样吗？

**步骤**：

1. 小整数（-5 到 256）会被缓存，`200 is 200` → True。
2. 大整数不在缓存范围，两个字面值可能各自建立对象 → 不一定。
3. 比较值请永远用 `==`。

**解答**：

```python
a = 200
b = 200
print(a is b)        # True（小整数缓存）
print(a == b)        # True

a = 100000
b = 100000
print(a == b)        # True（值相等）
# a is b 的结果依实现而定，不要依赖它
```
:::

:::example[📝 例题 2：看对象大小]
**题目**：用 `sys.getsizeof()` 比较空 list、有一个元素的 list、有十个元素的 list 大小。

**步骤**：

1. 导入 `sys`。
2. 分别建立 `[]`、`[1]`、`list(range(10))`。
3. 打印 `getsizeof`。

**解答**：

```python
import sys
print(sys.getsizeof([]))              # 56
print(sys.getsizeof([1]))             # 64
print(sys.getsizeof(list(range(10)))) # 136
```
:::

:::quiz[🧠 小测 5-4]
**1. CPython 用什么管理「小对象」的内存？**
- [x] 内存池（pymalloc）
- [ ] 每次向操作系统申请
- [ ] 硬盘缓存

**2. 小整数缓存的范围大约是？**
- [x] -5 到 256
- [ ] 0 到 100
- [ ] 全部整数

**3. `del x` 做了什么？**
- [x] 删除变量 x 这个「引用」
- [ ] 立刻清空内存
- [ ] 把 x 设成 0

**4. `gc.collect()` 的返回值是？**
- [x] 这次回收的对象数量
- [ ] True
- [ ] 剩余内存
:::

## 5-5 性能观察与工具：timeit、cProfile、tracemalloc

「我觉得这段程序很慢」不是证据。要用工具量。

### timeit：精准测量一小段程序

```python
import timeit

timeit.timeit("sum(range(100))", number=10000)
# 返回执行 10000 次的总秒数
```

在 Jupyter 或 IPython 里可以用 `%timeit sum(range(100))`。

### cProfile：找出最花时间的函数

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

或是在终端：

```text
python -m cProfile -s cumtime my_script.py
```

`-s cumtime` 会按「累计时间」排序，最慢的函数排最前面。

### tracemalloc：追踪内存分配

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"当前：{current / 1024:.1f} KB，峰值：{peak / 1024:.1f} KB")
tracemalloc.stop()
```

### 常见的性能观念

- 先用工具找**热点**，再优化；不要凭感觉。
- 大 O 复杂度比「写得精简」重要：`in list` 是 O(n)、`in set` 是 O(1)。
- 善用内置函数（`sum`、`sorted`、`max` 是 C 实现，通常比 Python 循环快）。
- 缓存可以省掉重复计算（第 2 章的 `@lru_cache`）。

:::tip[💡 小技巧]
优化之前先问：「这样改完，能不能用 `timeit` 证明变快了？」没有测量就没有说服力。
:::

:::warning[⚠️ 常见错误]
用 `time.time()` 测很短的时间（毫秒等级）误差很大。请用 `time.perf_counter()`（高分辨率）或 `timeit`。
:::

:::example[📝 例题 1：用 timeit 比较 list 与 set 的查找]
**题目**：用 `timeit` 比较在 10000 个元素的 list 和 set 中查找某个值，哪个快？

**步骤**：

1. 建立 `data = list(range(10000))` 与 `s = set(data)`。
2. `timeit.timeit("9999 in data", globals=globals(), number=1000)`。
3. 对 set 做一样的事，比较结果。

**解答**：

```python
import timeit

data = list(range(10000))
s = set(data)

print(timeit.timeit("9999 in data", globals=globals(), number=1000))
print(timeit.timeit("9999 in s", globals=globals(), number=1000))
# set 的版本会快非常多（O(1) vs O(n)）
```
:::

:::example[📝 例题 2：用 tracemalloc 观察分配]
**题目**：用 `tracemalloc` 观察建立 1000 个 bytes(1000) 前后的内存差异。

**步骤**：

1. `tracemalloc.start()`。
2. 建立 `data = [bytes(1000) for _ in range(1000)]`。
3. `tracemalloc.get_traced_memory()` 取得当前与峰值。
4. `tracemalloc.stop()`。

**解答**：

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"当前：{current / 1024:.1f} KB，峰值：{peak / 1024:.1f} KB")
tracemalloc.stop()
```
:::

:::try[🧪 试一试]
用 `timeit` 比较「用 `for` 循环加总 0 到 999999」和「直接 `sum(range(1000000))`」的时间差。
:::

:::challenge[🔥 挑战题]
用 `dis` 观察 `x += 1` 与 `x = x + 1` 的字节码异同，再用 `__iadd__` 与 `__add__` 解释：为什么 `x += 1` 对列表会「原地修改」，对整数却会建立新对象。
:::

:::key[🔑 名词卡]
**字节码**：CPython 虚拟机执行的指令。**`PyObject`**：CPython 所有对象的基础结构。**引用计数**：追踪有多少引用指向对象。**循环 GC**：回收互相指向的垃圾。**GIL**：让同一时间只有一个线程执行字节码的锁。**pymalloc**：小对象的内存池。**`cProfile`**：找出最慢的函数。**`tracemalloc`**：追踪内存分配。
:::

:::quiz[🧠 小测 5-5]
**1. 想精准测量「一小段程序跑多久」，最适合用？**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**2. `cProfile` 主要用来看什么？**
- [x] 每个函数花掉的时间
- [ ] 内存总量
- [ ] 网络速度

**3. `tracemalloc` 的用途是？**
- [x] 追踪 Python 的内存分配
- [ ] 计算运行时间
- [ ] 显示字节码

**4. 在大型 list 中查找元素，换成 set 会变快的原因？**
- [x] set 用哈希表，查找是 O(1)；list 是 O(n)
- [ ] set 比较小
- [ ] list 不能查找
:::

:::tip[💡 小技巧]
想知道某个类型在 CPython 占多少内存，可以比较有 `__slots__` 和没有的版本：`sys.getsizeof(obj)`；`__slots__` 能省下每个实例的 `__dict__`。
:::

:::exam[🏆 大测：第 5 章]
**1. CPython 执行前会先把源代码变成什么？**
- [x] 字节码
- [ ] 汇编语言
- [ ] JSON

**2. 哪个工具可以看字节码？**
- [x] `dis`
- [ ] `os`
- [ ] `json`

**3. 对象的引用计数何时释放内存？**
- [x] 引用计数变成 0 时
- [ ] 每秒一次
- [ ] 程序结束时

**4. 循环引用要靠什么处理？**
- [x] 循环垃圾回收器（cyclic GC）
- [ ] 只用引用计数
- [ ] 手动 `del`

**5. GIL 让哪种多线程程序无法真正并行？**
- [x] CPU 密集的 Python 程序
- [ ] I/O 密集的程序
- [ ] 所有程序

**6. 想真正并行 CPU 工作，应该用？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `asyncio`

**7. `a = 1000; b = int("1000")` 之后，`a is b` 通常为 False，为什么？**
- [x] `int("1000")` 在运行期建立新对象，`is` 比较的是对象身份（不是值）
- [ ] 因为 1000 不是整数
- [ ] 因为 `is` 比较字符串

**8. `sys.getsizeof([1, 2, 3])` 量到的是？**
- [x] list 对象本身的大小（不含元素对象）
- [ ] 整个程序用的内存
- [ ] 硬盘占用空间

**9. CPython 的小对象内存池叫做？**
- [x] pymalloc
- [ ] jemalloc
- [ ] swap

**10. 想找出程序里最花时间的函数，用？**
- [x] `cProfile`
- [ ] `sys.getrefcount`
- [ ] `dis`

**11. `time.time()` 不适合量很短的时间，替代方案是？**
- [x] `time.perf_counter()`
- [ ] `time.sleep()`
- [ ] `len()`

**12. Python 3.13 的 free-threaded 版本是什么？**
- [x] 实验性移除 GIL、可真正多线程并行的版本
- [ ] 不需要内存的版本
- [ ] 只能在浏览器跑的版本
:::
