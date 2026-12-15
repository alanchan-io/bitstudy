---
title: CPython 内部：字节码、GIL 与内存
order: 6
level: 4
minutes: 30
summary: 打开 Python 的引擎盖：从源码到 AST、字节码、引用计数与 GIL。
---

:::note[📌 本节重点]
「Python 跑得慢」是很多人的印象。这一章我们打开 CPython（最常用的 Python 实现）的引擎盖，看看它到底怎么执行你的程序。
:::

## 6-1 从源码到执行：编译与字节码

很多人以为 Python 是「直接一行一行解释」。其实 CPython 会先把源码**编译**成**字节码（bytecode）**，再由虚拟机（执行循环）执行。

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

输出（节录）：

```text
  2           0 LOAD_FAST                0 (a)
              2 LOAD_FAST                1 (b)
              4 BINARY_OP                0 (+)
              6 RETURN_VALUE
```

每一行是 CPython 虚拟机的一条指令。这是一个**栈式虚拟机**：`LOAD_FAST` 把局部变量推上栈，`BINARY_OP` 取两个值运算后推回结果，`RETURN_VALUE` 返回。

源码会被编译成 **code object**，里面包含：`co_code`（字节码）、`co_consts`（常量）、`co_names`（全局名称）、`co_varnames`（局部变量名称）等。`hello.py` 运行后会产生 `__pycache__/hello.cpython-313.pyc`，就是缓存的字节码。

:::tip[💡 小技巧]
对一个小函数运行 `dis.dis(fn)`，能马上看懂 Python 在做什么。例如 `x += 1` 对列表和整数的字节码完全不同。
:::

:::warning[⚠️ 常见错误]
「Python 是解释型语言」这句话只对一半：源码确实不经 AOT 编译成机器码，但 CPython 在执行前会先编译成字节码，而且 `.pyc` 会被缓存。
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
    a += b
    return a           # BINARY_OP 13 (+=)
```
:::

:::quiz[🧠 小测 6-1]
**1. CPython 执行 Python 代码的第一步是？**
- [x] 把源码编译成字节码
- [ ] 直接转换成 CPU 机器码
- [ ] 把程序上传到云端

**2. `dis` 模块的功能是？**
- [x] 显示函数或模块的字节码
- [ ] 中断程序执行
- [ ] 计算程序的运行时间
:::

## 6-2 对象、引用计数与内存回收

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

- `sys.getrefcount(x)` 的结果通常比你预想的多 1，因为调用函数时会多一个临时引用。
- 小整数（-5 到 256）和部分字符串会被**缓存**，所以 `a = 1; b = 1` 时 `a is b` 是 `True`。

**循环引用**：引用计数对付不了「A 指向 B、B 又指向 A」的循环。CPython 有第二层机制——**循环垃圾收集器（cyclic GC）**，会定期找出这种没人用却互相指着的对象。

:::tip[💡 小技巧]
`sys.getrefcount` 和 `gc.collect()` 是观察内存行为的好工具。想知道对象是不是同一个，用 `is`；想知道值是否相等，用 `==`。
:::

:::warning[⚠️ 常见错误]
以为 `is` 和 `==` 一样。`1 is 1` 通常为 True（小整数缓存），但 `1000 is 1000` 在不同地方可能是 False。比较「值」请用 `==`。
:::

:::example[📝 例题 2：观察引用计数]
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

:::quiz[🧠 小测 6-2]
**1. 当一个对象的引用计数变成 0 会怎样？**
- [x] 对象立刻被释放
- [ ] 对象被移到硬盘
- [ ] 程序会出错

**2. 比较两个对象的「值」是否相同，该用？**
- [x] `==`
- [ ] `is`
- [ ] `type()`
:::

## 6-3 GIL：全局解释器锁

**GIL（Global Interpreter Lock）** 是 CPython 里的一把大锁：同一时间，**只有一个线程**能执行 Python 字节码。

为什么要有 GIL？因为 CPython 的内存管理（例如引用计数）不是线程安全的。用一把全局锁保护解释器的内部状态，是最简单的做法。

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

> **新进展**：Python 3.13 起提供实验性的 **free-threaded** 版本（PEP 703，又称 no-GIL），可以同时运行多个线程而不需要 GIL。它仍在发展中；一般情况下，CPython 默认版本仍有 GIL。

:::tip[💡 小技巧]
不确定程序是 CPU 密集还是 I/O 密集？先量！用 `time.perf_counter()` 计时，再用 `cProfile` 找出最花时间的函数。
:::

:::warning[⚠️ 常见错误]
以为「多线程一定比较快」。对 Python 的纯计算程序，多线程反而会因为切换与锁竞争变慢；该用 `multiprocessing`。
:::

:::example[📝 例题 3：GIL 小实验]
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

:::try[🧪 试一试]
用 `multiprocessing` 改写上面的例子，观察两者的时间差异。
:::

:::challenge[🔥 挑战题]
用 `dis` 观察 `a += b` 对可变对象（list）与不可变对象（int）的字节码异同，并解释为什么 `a += b` 对列表会「原地修改」。
:::

:::key[🔑 名词卡]
**字节码**：CPython 虚拟机执行的指令。**`PyObject`**：CPython 所有对象的基础结构。**引用计数**：追踪有多少引用指向对象。**循环 GC**：回收互相指向的垃圾。**GIL**：让同一时间只有一个线程执行字节码的锁。
:::

:::quiz[🧠 小测 6-3]
**1. GIL 的主要用途是？**
- [x] 保护 CPython 的内部状态（如引用计数）
- [ ] 加密网络连接
- [ ] 加速 CPU 运算

**2. 下列哪种工作会受 GIL 影响最大？**
- [x] 纯 Python 的 CPU 密集计算
- [ ] 等待网络响应
- [ ] 读取大文件
:::

:::exam[🏆 大测：第 6 章]
**1. CPython 执行前会先把源码变成什么？**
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
- [x] 循环垃圾收集器（cyclic GC）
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

**7. `1000 is 1000` 可能为 False，为什么？**
- [x] 大整数不一定被缓存，`is` 比较的是对象身份
- [ ] 因为 1000 不是整数
- [ ] 因为 `is` 比较字符串
:::
