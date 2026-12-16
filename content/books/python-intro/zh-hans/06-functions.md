---
title: 函数：把程序切成小块
order: 6
level: 2
minutes: 22
summary: 用 def 定义函数、传入参数、返回结果，认识默认参数、*args、作用域与递归。
---

:::note[📌 本节重点]
当程序越来越长，把重复的代码包成**函数（function）**，会让程序更好读、更好改、也更好测试。这一章会从最基本的定义与调用，一路学到默认参数、可变参数与递归。
:::

## 6-1 定义与调用函数

**函数**是一段有名字的代码，写一次，可以调用很多次。

```python
def say_hello():
    print("Hello!")

say_hello()     # Hello!
say_hello()     # Hello!
```

- `def` 是「定义函数」的关键字。
- 函数名后面要有括号 `()` 和冒号 `:`。
- 函数里的代码要缩进。
- 要使用时，写函数名加括号：`say_hello()`。

### 参数：把数据送进函数

```python
def greet(name):
    print(f"你好，{name}！")

greet("小明")     # 你好，小明！
greet("小美")     # 你好，小美！
```

定义时括号里的 `name` 叫做**参数（parameter）**；调用时传进去的 `"小明"` 叫做**实参（argument）**。

### return：把结果送回去

`print` 只是把内容打印在屏幕上；**`return`** 才是把结果交回给调用的人：

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)        # 7
print(add(10, 20))   # 30
```

没有写 `return` 的函数，事实上会返回 `None`（代表「没有内容」）。

### print 和 return 的区别

```python
def add_print(a, b):
    print(a + b)     # 只是打印出来

def add_return(a, b):
    return a + b     # 把值返回去

x = add_print(2, 3)    # 屏幕打印 5，但 x 是 None
y = add_return(2, 3)   # y 是 5
```

想在计算中使用结果，就要用 `return`。

### 返回多个值

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([3, 7, 2, 9])
print(low, high)     # 2 9
```

Python 事实上是返回一个 **tuple（元组）**，再被「拆」成两个变量。

:::tip[💡 小技巧]
函数名用「动词 + 名词」取名（例如 `calculate_area`、`get_average`），读程序的人一看就知道它在做什么。
:::

:::warning[⚠️ 常见错误]
使用函数的返回值时有两个常见疏忽：一是没接住返回值，只写 `add(3, 4)` 虽然调用了函数，但结果没有存下来或打印出来，要写 `result = add(3, 4)` 或 `print(add(3, 4))`；二是调用时忘了加括号，写成 `add` 只会拿到函数本身，不会执行它。
:::

:::example[📝 例题 1：计算圆面积]
**题目**：写一个 `circle_area(r)` 函数，返回圆面积（π = 3.14159）。

**步骤**：

1. 用 `def circle_area(r):` 定义函数。
2. 计算 `3.14159 * r ** 2`。
3. 用 `return` 返回结果。

**解答**：

```python
def circle_area(r):
    return 3.14159 * r ** 2

print(circle_area(3))     # 28.27431
```
:::

:::example[📝 例题 2：最大值与最小值]
**题目**：写一个 `min_max(numbers)` 函数，返回列表中的最小值与最大值。

**步骤**：

1. 用内置的 `min()`、`max()`。
2. 用 `return` 一次返回两个值。
3. 调用时用两个变量接收。

**解答**：

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([5, 2, 9, 1])
print(low, high)     # 1 9
```
:::

:::try[🧪 试一试]
写一个 `is_even(n)` 函数，返回 `True` 或 `False`，再用 `print(is_even(4))` 测试。
:::

:::quiz[🧠 小测 6-1]
**1. `def` 的用途是？**
- [x] 定义函数
- [ ] 调用函数
- [ ] 删除函数

**2. 没有写 `return` 的函数，返回什么？**
- [x] `None`
- [ ] `0`
- [ ] 出错

**3. `def double(x): return x * 2`，调用 `double(5)` 得到？**
- [x] 10
- [ ] 5
- [ ] `x * 2`

**4. 哪一行是调用函数？**
- [x] `greet("小明")`
- [ ] `def greet(name):`
- [ ] `greet = "小明"`
:::

## 6-2 默认参数、关键字参数与可变参数

### 默认参数：没传就用默认值

```python
def greet(name, greeting="你好"):
    print(f"{greeting}，{name}！")

greet("小明")                    # 你好，小明！
greet("小明", "早安")            # 早安，小明！
```

有默认值的参数一定要放在**后面**：

```python
# ❌ 语法错误：没有默认值的参数不能放在有默认值的后面
def bad(a=1, b):
    ...
```

### 关键字参数：用名字指定值

调用时用「名字=值」的形式，顺序就不重要，也更好读：

```python
def create_user(name, age, city="台北"):
    print(f"{name}，{age} 岁，住在 {city}")

create_user("小明", 15)
create_user(name="小美", age=16, city="高雄")
```

### *args：接受任意多个位置参数

```python
def total(*numbers):
    print(numbers)        # (1, 2, 3)  ← 是一个 tuple
    return sum(numbers)

print(total(1, 2, 3))     # 6
print(total(10, 20))      # 30
```

### **kwargs：接受任意多个关键字参数

```python
def show_info(**info):
    for key, value in info.items():
        print(f"{key}：{value}")

show_info(name="小明", age=15)
# name：小明
# age：15
```

`info.items()` 会同时取出键与值（`info` 是一个字典，第 7 章会详谈），这里先照着用即可。

### 解包：把列表或字典拆成参数

```python
def add(a, b):
    return a + b

nums = [3, 4]
print(add(*nums))         # 7（等同 add(3, 4)）
```

:::tip[💡 小技巧]
参数很多时，用关键字参数调用（`create_user(name="小明", age=15)`）可以避免把顺序记错，程序也更容易看懂。
:::

:::warning[⚠️ 常见错误]
`*args` 收到的是 **tuple**、`**kwargs` 收到的是 **dict**。在函数里可以像普通 tuple／dict 一样操作它们。
:::

:::example[📝 例题 1：计算平均]
**题目**：写一个 `average(*scores)` 函数，可以接受任意多个分数并返回平均值。

**步骤**：

1. 用 `*scores` 收集所有分数（tuple）。
2. `sum(scores) / len(scores)`。
3. 返回结果。

**解答**：

```python
def average(*scores):
    if len(scores) == 0:
        return 0
    return sum(scores) / len(scores)

print(average(80, 90, 100))     # 90.0
print(average(60, 70))          # 65.0
```
:::

:::example[📝 例题 2：个人资料卡]
**题目**：写一个 `card(**info)` 函数，把任意多的「字段 → 值」打印成一张卡片。

**步骤**：

1. 用 `**info` 收集所有关键字参数（dict）。
2. 用 `for key, value in info.items()` 遍历。
3. 打印每一行。

**解答**：

```python
def card(**info):
    print("=== 资料卡 ===")
    for key, value in info.items():
        print(f"{key}：{value}")

card(name="小明", age=15, city="台北")
```
:::

:::try[🧪 试一试]
改写 `greet` 函数，加入第三个有默认值的参数 `times=1`，让它能重复打印好几次问候语。
:::

:::quiz[🧠 小测 6-2]
**1. `def f(a, b=2):` 的 `b` 是什么？**
- [x] 有默认值的参数
- [ ] 必填参数
- [ ] 关键字

**2. `def f(*args):` 里的 `args` 是什么类型？**
- [x] tuple
- [ ] list
- [ ] dict

**3. `def f(**kwargs):` 里的 `kwargs` 是什么类型？**
- [x] dict
- [ ] tuple
- [ ] list

**4. 调用 `greet(greeting="早安", name="小明")`，这样写叫什么？**
- [x] 关键字参数
- [ ] 位置参数
- [ ] 默认参数
:::

## 6-3 作用域与可变对象陷阱

### 局部变量与全局变量

函数里面新建的变量只活在函数里，叫做**局部变量（local variable）**；函数外面的是**全局变量（global variable）**。

```python
x = 10            # 全局

def show():
    x = 5         # 这是新的局部变量，不会影响外面的 x
    print(x)      # 5

show()
print(x)          # 10
```

如果要在函数里修改全局变量，必须用 `global` 声明——但通常不建议，因为会让程序变难追踪：

```python
count = 0

def increase():
    global count
    count += 1

increase()
print(count)      # 1
```

**更好的做法**：把值当作参数传进去，把结果 `return` 出来。

如果是在函数里面再定义内层函数，而内层函数要修改外层函数的局部变量，则要用 `nonlocal` 声明：`global` 针对的是最外层的全局变量，`nonlocal` 针对的是外层函数的局部变量。下面的例题 1 就会用到。

### 可变对象作默认参数的陷阱

```python
# ❌ 危险！这个 list 只建立一次，会在所有调用之间共用
def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))     # ['a']
print(add_item("b"))     # ['a', 'b']  ← 不是 ['b']！
```

正确写法：默认值用 `None`，进函数再建立新的 list。

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

### 函数会改到传进去的可变对象

`list`、`dict` 传进函数后，在函数里面修改它，**外面的同一个对象也会被改到**：

```python
def add_score(scores, score):
    scores.append(score)

my_scores = [80, 90]
add_score(my_scores, 100)
print(my_scores)     # [80, 90, 100]
```

如果不想改到原来的，可以先复制一份：`scores = scores.copy()`。

:::tip[💡 小技巧]
函数尽量不要擅自修改外面传进来的数据。需要改时，复制一份再改，或把新结果 `return` 回去。
:::

:::warning[⚠️ 常见错误]
把 `[]`、`{}` 直接写成默认参数，是 Python 最有名的陷阱之一。请改用 `None` 当默认值。
:::

:::example[📝 例题 1：计数器]
**题目**：写一个 `make_counter()`，返回一个可以「每调用一次就加 1」的函数。不要用 `global`。

**步骤**：

1. 在 `make_counter` 里建立 `count = 0`。
2. 定义内层函数 `increase()`，加上 `nonlocal count`（声明要修改外层函数的局部变量）再 `count += 1`。
3. 返回 `increase`。

**解答**：

```python
def make_counter():
    count = 0
    def increase():
        nonlocal count
        count += 1
        return count
    return increase

counter = make_counter()
print(counter())   # 1
print(counter())   # 2
```
:::

:::example[📝 例题 2：安全的默认值]
**题目**：改写下面的函数，让每次调用都不会共用同一个 list：

```python
def add_item(item, items=[]):
    items.append(item)
    return items
```

**步骤**：

1. 把默认值改成 `None`。
2. 在函数里 `if items is None: items = []`。
3. 再 `append` 并返回。

**解答**：

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("a"))   # ['a']
print(add_item("b"))   # ['b']
```
:::

:::try[🧪 试一试]
写一个 `double_all(numbers)` 函数，把列表里的每个数字都乘以 2，并比较「直接改原列表」与「返回新列表」两种写法。
:::

:::quiz[🧠 小测 6-3]
**1. 函数里用 `x = 5` 建立的 x 是？**
- [x] 局部变量
- [ ] 全局变量
- [ ] 常量

**2. 哪一个写法会有「共用默认 list」的陷阱？**
- [x] `def f(x, items=[]):`
- [ ] `def f(x, items=None):`
- [ ] `def f(x, items=()):`

**3. 把 list 传进函数并在里面 `append`，原来的 list 会？**
- [x] 也会被改变
- [ ] 不会被改变
- [ ] 自动复制一份
:::

## 6-4 递归与 docstring

### 递归：函数调用自己

**递归（recursion）** 是函数在里面调用自己。写递归一定要有两件事：

1. **基本情况（base case）**：什么时候停止。
2. **递归步（recursive step）**：往基本情况靠近。

```python
def factorial(n):
    if n == 0 or n == 1:      # base case
        return 1
    return n * factorial(n - 1)   # recursive step

print(factorial(5))    # 120
```

追踪 `factorial(3)`：

```text
factorial(3) = 3 * factorial(2)
             = 3 * 2 * factorial(1)
             = 3 * 2 * 1
             = 6
```

### 斐波那契数列

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))     # 55
```

这个写法很直白，但 `fib(30)` 会很慢（重复计算很多次）。之后学到「缓存」与「循环版」就能改善。

### 递归 vs 循环

很多问题用循环或递归都能解。递归写起来比较像数学定义；循环通常比较快、也比较不容易爆掉（Python 的递归深度默认约 1000 层）。

### docstring：函数的说明书

在函数第一行写一个字符串，就是 **docstring**，可以用 `help()` 查看：

```python
def add(a, b):
    """返回 a + b 的和。"""
    return a + b

help(add)
```

:::tip[💡 小技巧]
写递归时，先在脑中确认两件事：**什么时候会停？每次调用有没有变小？** 少一个都可能变成无限递归（`RecursionError`）。
:::

:::warning[⚠️ 常见错误]
忘记写 base case，或递归时参数没有往 base case 靠近，会出现 `RecursionError: maximum recursion depth exceeded`。
:::

:::example[📝 例题 1：递归加总]
**题目**：写一个递归函数 `total(n)`，返回 1 + 2 + …… + n。

**步骤**：

1. base case：`n == 0` 时返回 0。
2. 递归步：返回 `n + total(n - 1)`。
3. 测试 `total(5)` 应该是 15。

**解答**：

```python
def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(5))    # 15
```
:::

:::example[📝 例题 2：最大公因数]
**题目**：用辗转相除法写一个递归的 `gcd(a, b)`。

**步骤**：

1. base case：`b == 0` 时返回 `a`。
2. 递归步：返回 `gcd(b, a % b)`。

**解答**：

```python
def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

print(gcd(12, 18))    # 6
```
:::

:::try[🧪 试一试]
用循环改写 `factorial(n)`，再比较两个版本的写法。
:::

:::challenge[🔥 挑战题]
写一个递归函数 `count_down(n)`，从 n 倒数打印到 1，最后打印 `"Go!"`。
:::

:::key[🔑 名词卡]
**函数**：有名字的一段代码。**参数／实参**：定义时的名字／调用时传的值。**`return`**：把结果交回调用者。**默认参数**：没传时使用的值。**`*args`／`**kwargs`**：收集多个位置参数／关键字参数。**作用域**：变量有效的范围。**递归**：函数调用自己。**docstring**：函数的说明字符串。
:::

:::quiz[🧠 小测 6-4]
**1. 递归一定要有什么才不会无限调用？**
- [x] 基本情况（base case）
- [ ] 全局变量
- [ ] 循环

**2. `def f(n): return 1 if n == 0 else n * f(n - 1)`，`f(4)` 是？**
- [x] 24
- [ ] 10
- [ ] 4

**3. docstring 写在函数的哪里？**
- [x] 函数第一行
- [ ] 文件最后一行
- [ ] `return` 后面
:::

:::tip[💡 小技巧]
要同时得到商和余数，用内置的 `divmod`：`q, r = divmod(17, 5)` → `q=3, r=2`；函数也可以用 `return q, r` 一次返回两个值。
:::

:::exam[🏆 大测：第 6 章]
**1. 哪个关键字用来定义函数？**
- [x] `def`
- [ ] `func`
- [ ] `function`

**2. `def add(a, b): return a + b`，`add(2, 3)` 的结果是？**
- [x] 5
- [ ] `a + b`
- [ ] None

**3. 没有 `return` 的函数返回什么？**
- [x] None
- [ ] 0
- [ ] 空字符串

**4. 调用 `f(x=1, y=2)` 使用的是？**
- [x] 关键字参数
- [ ] 位置参数
- [ ] 默认参数

**5. `def f(a, b=10):` 调用 `f(5)` 时 `b` 是？**
- [x] 10
- [ ] 5
- [ ] 错误

**6. 定义 `def f(*args):` 时，`args` 是什么？**
- [x] tuple
- [ ] dict
- [ ] list

**7. 定义 `def f(**kw):` 时，`kw` 是什么？**
- [x] dict
- [ ] tuple
- [ ] str

**8. `def f(x, items=[]):` 的陷阱是什么？**
- [x] 默认 list 被所有调用共用
- [ ] 参数不能是 list
- [ ] 一定要用关键字调用

**9. `x = 10` 后，函数内 `x = 5; print(x)` 会打印？**
- [x] 5
- [ ] 10
- [ ] None

**10. `factorial(4)` 的值是？**
- [x] 24
- [ ] 12
- [ ] 4

**11. `def total(n): return 0 if n == 0 else n + total(n - 1)`，`total(3)` 是？**
- [x] 6
- [ ] 3
- [ ] 0

**12. 查看函数 docstring 可用哪个内置函数？**
- [x] `help()`
- [ ] `print()`
- [ ] `doc()`
:::
