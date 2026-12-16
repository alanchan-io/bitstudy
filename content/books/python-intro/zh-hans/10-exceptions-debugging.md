---
title: 异常处理、调试与日志
order: 10
level: 2
minutes: 22
summary: 用 try / except 优雅地面对错误、用 raise 抛出与自定义异常，学会读 traceback、用 breakpoint 调试，以及用 logging 写正式的日志。
---

:::note[📌 本节重点]
程序总会出错：文件不存在、用户输入错误、网络断开。这一章教你三件事：① 用 `try / except` **接住**错误 ② 用 `raise` **主动抛出**错误 ③ 用调试工具与 `logging` **找出**错误。
:::

## 10-1 异常是什么？try / except

当 Python 遇到无法继续的情况（例如 `int("abc")`），它会**抛出异常（exception）**。如果没人接住，程序就会结束，并打印出 **traceback**。

```python
n = int("abc")
# ValueError: invalid literal for int() with base 10: 'abc'
```

我们可以用 `try / except` **接住**异常，让程序继续运行：

```python
try:
    n = int(input("请输入一个数字："))
    print(f"你输入的是 {n}")
except ValueError:
    print("这不是一个数字！")
```

- `try` 代码块：放「可能会出错」的代码。
- `except ValueError:`：如果发生 `ValueError`，就执行这里。

### 多个 except

```python
try:
    a = int(input("被除数："))
    b = int(input("除数："))
    print(a / b)
except ValueError:
    print("请输入数字")
except ZeroDivisionError:
    print("除数不能是 0")
```

也可以把错误对象接起来查看信息：

```python
try:
    int("abc")
except ValueError as e:
    print("错误信息：", e)       # invalid literal for int() ...
```

### else 与 finally

```python
try:
    n = int(input("数字："))
except ValueError:
    print("输入错误")
else:
    print("转换成功：", n)      # 没有出错时才执行
finally:
    print("这一行一定会执行")    # 不管有没有出错都会执行
```

`finally` 常用来关闭文件、释放资源。

### 常见的异常种类

| 异常 | 常见原因 |
| --- | --- |
| `ValueError` | 值不合法（`int("abc")`） |
| `TypeError` | 类型错误（`"a" + 1`） |
| `ZeroDivisionError` | 除以 0 |
| `IndexError` | 索引超出范围 |
| `KeyError` | 字典里没有这个键 |
| `FileNotFoundError` | 文件不存在 |
| `NameError` | 变量未定义 |

:::tip[💡 小技巧]
`except` 要尽量**具体**：写 `except ValueError:` 而不是 `except:`。这样真正的 bug 才不会被吞掉。
:::

:::warning[⚠️ 常见错误]
不要写裸的 `except:` 或 `except BaseException:`——它会连 `KeyboardInterrupt`（你按 Ctrl+C）都接住，让程序停不下来，也把真正的错误藏起来。
:::

:::example[📝 例题 1：安全的整数输入]
**题目**：一直请用户输入整数，直到输入正确为止。

**步骤**：

1. 用 `while True` 不断询问。
2. `try` 里做 `int(input(...))`。
3. 成功就 `break`；`except ValueError` 就打印「请重新输入」。

**解答**：

```python
while True:
    try:
        n = int(input("请输入整数："))
        break
    except ValueError:
        print("请重新输入")
print("你输入了", n)
```
:::

:::example[📝 例题 2：除法错误处理]
**题目**：读进两个数字并相除；遇到 `ValueError` 或 `ZeroDivisionError` 分别打印不同的信息。

**步骤**：

1. `try` 里读进两个数并相除。
2. 依次写两个 `except`。
3. 加一个 `finally` 打印「计算结束」。

**解答**：

```python
try:
    a = int(input("a: "))
    b = int(input("b: "))
    print(a / b)
except ValueError:
    print("请输入整数")
except ZeroDivisionError:
    print("除数不能是 0")
finally:
    print("计算结束")
```
:::

:::try[🧪 试一试]
把上面的程序运行查看，分别输入 `abc`、`3` 和 `0`、`6` 和 `2`，观察三种结果。
:::

:::quiz[🧠 小测 10-1]
**1. `try / except` 的用途是？**
- [x] 接住可能发生的异常，让程序继续执行
- [ ] 让程序变快
- [ ] 定义新的函数

**2. `int("abc")` 会抛出哪一种异常？**
- [x] `ValueError`
- [ ] `TypeError`
- [ ] `KeyError`

**3. `finally` 代码块什么时候执行？**
- [x] 不管有没有发生异常都会执行
- [ ] 只有出错时
- [ ] 只有没出错时

**4. 为什么不建议写 `except:`（不指定种类）？**
- [x] 会把真正的错误也一起吞掉
- [ ] 语法错误
- [ ] 速度太慢
:::

## 10-2 raise 与自定义异常

### 主动抛出异常：raise

当你发现数据不合理，可以**主动**抛出异常，让错误信息更清楚：

```python
def set_age(age):
    if age < 0:
        raise ValueError("年龄不能是负数")
    return age

set_age(-5)     # ValueError: 年龄不能是负数
```

### 自定义异常类

想要更有辨识度的错误，可以自己定义异常类（继承 `Exception`）：

```python
class BalanceError(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise BalanceError(f"余额不足：{balance} < {amount}")
    return balance - amount

try:
    withdraw(100, 150)
except BalanceError as e:
    print("错误：", e)       # 错误： 余额不足：100 < 150
```

自定义异常在大型项目里很好用：调用的人可以只接住你的异常，不会跟别的错误混在一起。

### 重新抛出：raise

```python
try:
    do_something()
except ValueError:
    print("先记录一下")
    raise            # 把原本的异常再抛出去
```

### 异常链：raise ... from ...

```python
try:
    with open("config.json", encoding="utf-8") as f:
        data = f.read()
except FileNotFoundError as e:
    raise RuntimeError("加载配置失败") from e
```

`from e` 会把原始错误保留在 traceback 里，调试时能看到「真正的原因」。

### 常用的 raise 时机

- 参数不合法的时候（`ValueError`）。
- 类型不对的时候（`TypeError`）。
- 找不到内容的时候（`KeyError`、`LookupError`）。
- 状态不正确的时候（自定义异常）。

:::tip[💡 小技巧]
错误信息要写「发生了什么 ＋ 怎么修复」：`"年龄不能是负数，请输入 0 以上的整数"` 比 `"错误"` 有用一百倍。
:::

:::warning[⚠️ 常见错误]
`raise ValueError` 和 `raise ValueError("信息")` 都可以，但没给信息时 traceback 会很难读。请尽量附上说明。
:::

:::example[📝 例题 1：检查成绩]
**题目**：写一个 `check_score(score)`：分数不在 0–100 之间时抛出 `ValueError`。

**步骤**：

1. 用 `if` 检查 `score < 0 or score > 100`。
2. 成立就 `raise ValueError(...)`。
3. 合法就返回 `score`。

**解答**：

```python
def check_score(score):
    if score < 0 or score > 100:
        raise ValueError(f"分数必须在 0 到 100 之间，收到 {score}")
    return score

try:
    check_score(120)
except ValueError as e:
    print(e)     # 分数必须在 0 到 100 之间，收到 120
```
:::

:::example[📝 例题 2：自定义异常]
**题目**：定义 `EmptyCartError`，写一个 `checkout(cart)`：购物车是空的就抛出这个异常。

**步骤**：

1. `class EmptyCartError(Exception): pass`。
2. `if not cart: raise EmptyCartError("购物车是空的")`。
3. 用 `try / except EmptyCartError` 接住并打印信息。

**解答**：

```python
class EmptyCartError(Exception):
    pass

def checkout(cart):
    if not cart:
        raise EmptyCartError("购物车是空的")
    return f"结账 {len(cart)} 件商品"

try:
    checkout([])
except EmptyCartError as e:
    print("错误：", e)     # 错误： 购物车是空的
```
:::

:::try[🧪 试一试]
写一个 `sqrt_safe(x)`：`x < 0` 时 `raise ValueError("不能对负数开平方根")`，否则返回 `x ** 0.5`。
:::

:::quiz[🧠 小测 10-2]
**1. 主动抛出异常要用哪个关键字？**
- [x] `raise`
- [ ] `throw`
- [ ] `except`

**2. 自定义异常类通常继承谁？**
- [x] `Exception`
- [ ] `object`
- [ ] `Error`

**3. `raise RuntimeError("...") from e` 的用途是？**
- [x] 把原本的异常保留在异常链里
- [ ] 忽略异常
- [ ] 重新执行 `try` 代码块
:::

## 10-3 调试：traceback、assert 与 breakpoint

### 读 traceback

```text
Traceback (most recent call last):
  File "app.py", line 12, in <module>
    main()
  File "app.py", line 8, in main
    print(1 / 0)
ZeroDivisionError: division by zero
```

- **从最下面往上看**：最后一行是错误的种类与信息。
- 往上一行是出错的那行代码（例如 `print(1 / 0)`）。
- 再往上的 `File ...` 行（也就是最下面那个 `File` 行，例如 `File "app.py", line 8, in main`）才是代码实际出错的位置。
- 更上面的 `File` 行是调用栈（谁调用了谁）。

### print 调试与 f-string `=`

```python
x = 42
print(f"{x=}")      # x=42
print(f"{x * 2=}")  # x * 2=84
```

加个 `=` 就会同时打印出「表达式」和「结果」，比 `print("x:", x)` 快很多。

### assert：断言

```python
def average(scores):
    assert len(scores) > 0, "scores 不能是空的"
    return sum(scores) / len(scores)
```

- `assert 条件, "信息"`：条件不成立就抛出 `AssertionError`。
- 注意：用 `python -O` 运行时，assert 会被**跳过**，所以不要用它来检查用户输入。

### breakpoint()：进入交互式调试器

在程序里想停下来的地方写一行 `breakpoint()`，运行后会停在 **pdb**：

```python
def buggy(x):
    breakpoint()       # 程序会停在这里
    return x + 1

buggy(41)
```

常用命令：

| 命令 | 作用 |
| --- | --- |
| `n` | 下一行（next） |
| `s` | 进入函数（step） |
| `c` | 继续执行（continue） |
| `p 变量` | 打印变量的值 |
| `l` | 显示当前的代码 |
| `q` | 离开调试器 |

在 Thonny 请用图形调试按钮；上面的文字命令是命令行 pdb 的对照。

### 调试的心法

1. **重现问题**：找到一份一定会出错的输入。
2. **缩小范围**：用二分法——程序有 100 行，就先看第 50 行附近的值对不对。
3. **说给鸭子听**（橡皮鸭调试法）：把程序一行一行念给别人（或自己）听，常常念到一半就发现问题。
4. **一次只改一个地方**，改完就重新运行。

:::tip[💡 小技巧]
`print(f"{变量=}")` 和 `breakpoint()` 是两个超好用的调试武器。先从前者开始，复杂的再用后者。
:::

:::warning[⚠️ 常见错误]
`assert` 不是用来验证用户输入的——`python -O` 会把 assert 全部优化掉。要检查数据请用 `if ...: raise ValueError(...)`。
:::

:::example[📝 例题 1：找出 bug]
**题目**：下面的函数想算出平均值，但输入空列表时会出错。用 assert 加上说明。

```python
def average(scores):
    return sum(scores) / len(scores)
```

**步骤**：

1. 判断 `scores` 是不是空的。
2. 用 `assert len(scores) > 0, "scores 不能为空"`。
3. 再返回平均值。

**解答**：

```python
def average(scores):
    assert len(scores) > 0, "scores 不能为空"
    return sum(scores) / len(scores)

average([])      # AssertionError: scores 不能为空
```
:::

:::example[📝 例题 2：用 print 追踪循环]
**题目**：下面这个循环预期要加总 1 到 5，却不太对。用 `f"{total=}"` 打印出每一轮的值来找出问题。

```python
total = 0
for i in range(1, 5):
    total += i
print(total)
```

**步骤**：

1. 在循环里打印 `i` 与 `total`。
2. 发现只加到 4（`range(1, 5)` 不含 5）。
3. 改成 `range(1, 6)`。

**解答**：

```python
total = 0
for i in range(1, 6):
    total += i
    print(f"{i=}, {total=}")
print(total)     # 15
```
:::

:::try[🧪 试一试]
写一个函数，里面放 `breakpoint()`，运行后在 pdb 里输入 `n`、`p`、`c`、`q`，体验一下交互式调试。
:::

:::quiz[🧠 小测 10-3]
**1. 读 traceback 时，应该先看哪里？**
- [x] 最后一行（错误种类与信息）
- [ ] 第一行
- [ ] 中间的文件路径

**2. `breakpoint()` 会发生什么？**
- [x] 程序停在那一行，进入 pdb 调试器
- [ ] 程序结束
- [ ] 打印所有变量

**3. 为什么不要用 assert 检查用户输入？**
- [x] 用 `python -O` 运行时 assert 会被跳过
- [ ] assert 只能用在字符串
- [ ] assert 太慢

**4. 在 pdb 里，想「继续执行到下一个断点或结束」要按？**
- [x] `c`
- [ ] `n`
- [ ] `q`
:::

## 10-4 logging：正式的日志

`print` 适合学习与小项目；正式项目通常用 **`logging`** 模块：可以控制显示等级、加上时间、输出到文件。

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

logging.debug("调试细节")
logging.info("程序开始")
logging.warning("磁盘空间不足")
logging.error("发生错误")
```

输出（debug 不会显示，因为等级设在 INFO）：

```text
2026-12-15 10:00:00,123 [INFO] 程序开始
2026-12-15 10:00:00,124 [WARNING] 磁盘空间不足
2026-12-15 10:00:00,124 [ERROR] 发生错误
```

### 五个等级

| 等级 | 用途 |
| --- | --- |
| `DEBUG` | 开发时的细节 |
| `INFO` | 一般信息（开始、完成） |
| `WARNING` | 略有不妥，但还能运行 |
| `ERROR` | 有功能失败了 |
| `CRITICAL` | 整个系统要挂了 |

等级越高越严重。设置 `level=logging.WARNING` 时，`DEBUG` 和 `INFO` 都不会打印出来。

### 输出到文件

```python
logging.basicConfig(
    filename="app.log",
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)
```

（`encoding` 参数需要 Python 3.9 以上。）

### 用 logger 而不是 root logger

大型项目中，每个模块各自拿一个 logger：

```python
import logging

logger = logging.getLogger(__name__)

logger.info("模块开始加载")
```

好处是日志里会知道是哪个模块写的，也可以分别设置等级。

:::tip[💡 小技巧]
开发时用 `logging.debug()` 留下细节；上线时把等级调成 `INFO` 或 `WARNING`，就能关闭噪音而不必删除代码。
:::

:::warning[⚠️ 常见错误]
在循环里一直用 `logging.info` 打印大量重复信息会拖慢程序，也可能把日志文件塞爆。请只在有意义的地方记录。
:::

:::example[📝 例题 1：用 logging 记录除法]
**题目**：写一段程序：令 `a = 10`、`b = 0`，计算 `a / b` 并用 `try / except` 处理除以 0。成功时用 `logging.info` 记录结果，除以 0 时用 `logging.error` 记录错误。

**步骤**：

1. `logging.basicConfig(level=logging.INFO)`。
2. `try`：相除成功 → `logging.info("结果是 %s", a / b)`。
3. `except ZeroDivisionError`：用 `logging.error` 记录。

**解答**：

```python
import logging

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")

try:
    a, b = 10, 0
    logging.info("结果是 %s", a / b)
except ZeroDivisionError:
    logging.error("除数不能是 0")
```
:::

:::example[📝 例题 2：把日志写进文件]
**题目**：设置 logging 让信息写进 `app.log`（UTF-8），并打印三种不同等级的信息。

**步骤**：

1. `basicConfig(filename="app.log", level=logging.DEBUG, ...)`。
2. 分别 `logging.info`、`logging.warning`、`logging.error`。
3. 打开 `app.log` 确认内容。

**解答**：

```python
import logging

logging.basicConfig(
    filename="app.log",
    level=logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)

logging.info("程序启动")
logging.warning("这只是警告")
logging.error("发生错误")
```
:::

:::try[🧪 试一试]
把示例的 `level` 改成 `logging.WARNING`，再运行一次，查看哪些信息消失了。
:::

:::challenge[🔥 挑战题]
写一个 `safe_divide(a, b)` 函数：用 logging 记录每次调用的参数与结果；遇到除以 0 时用 `logging.exception(...)` 打印完整 traceback 并返回 `None`。
:::

:::key[🔑 名词卡]
**异常（exception）**：程序运行时的错误。**`try / except / else / finally`**：接住异常的结构。**`raise`**：主动抛出异常。**自定义异常**：继承 `Exception` 的类。**traceback**：错误发生时的调用栈。**`assert`**：断言。**`breakpoint()`**：进入 pdb 调试器。**`logging`**：可控制等级、时间、输出的日志工具。
:::

:::quiz[🧠 小测 10-4]
**1. logging 的等级由低到高是？**
- [x] DEBUG < INFO < WARNING < ERROR < CRITICAL
- [ ] INFO < DEBUG < ERROR < WARNING
- [ ] ERROR < WARNING < INFO < DEBUG

**2. 把日志写进文件要设置哪个参数？**
- [x] `filename=`
- [ ] `file=`
- [ ] `path=`

**3. 为什么要用 `logger = logging.getLogger(__name__)`？**
- [x] 日志会知道是从哪个模块来的
- [ ] 写得更短
- [ ] 没有特别原因
:::

:::tip[💡 小技巧]
多种异常可以合在同一个 `except`：`except (ValueError, TypeError) as e:`——处理方式相同时，不必分开写两段。
:::

:::exam[🏆 大测：第 10 章]
**1. 哪个关键字开头，写「可能会出错」的代码？**
- [x] `try`
- [ ] `except`
- [ ] `raise`

**2. `int("abc")` 会抛出什么？**
- [x] `ValueError`
- [ ] `IndexError`
- [ ] `NameError`

**3. `10 / 0` 会抛出什么？**
- [x] `ZeroDivisionError`
- [ ] `ValueError`
- [ ] `TypeError`

**4. `finally` 代码块会执行吗？**
- [x] 不管有没有异常都会
- [ ] 只有成功时
- [ ] 只有失败时

**5. 主动抛出异常的语法是？**
- [x] `raise ValueError("信息")`
- [ ] `throw ValueError("信息")`
- [ ] `raise(ValueError)`

**6. 自定义异常要继承哪个类？**
- [x] `Exception`
- [ ] `Error`
- [ ] `BaseError`

**7. traceback 的最后一行通常告诉你什么？**
- [x] 错误的种类与信息
- [ ] 程序的作者
- [ ] 执行时间

**8. `python -O` 运行时，哪个会被跳过？**
- [x] `assert`
- [ ] `try`
- [ ] `logging`

**9. 进入交互式调试器的内置函数是？**
- [x] `breakpoint()`
- [ ] `debug()`
- [ ] `pdb()`

**10. 哪一个 logging 等级最严重？**
- [x] `CRITICAL`
- [ ] `DEBUG`
- [ ] `INFO`

**11. 想关掉一堆 INFO 信息、只看警告以上，要设置？**
- [x] `level=logging.WARNING`
- [ ] `level=logging.DEBUG`
- [ ] `level=logging.INFO`

**12. 哪种写法会把原始异常保留在异常链里？**
- [x] `raise RuntimeError("失败") from e`
- [ ] `raise RuntimeError("失败")`
- [ ] `print(e)`
:::
