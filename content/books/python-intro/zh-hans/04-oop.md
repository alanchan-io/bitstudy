---
title: 类与对象：把数据和行为绑在一起
order: 4
level: 3
minutes: 24
summary: 用 class 建立自己的类型：属性、方法、封装、继承与特殊方法。
---

:::note[📌 本节重点]
当程序越来越大，把「相关的数据」和「操作这些数据的函数」绑在一起会更好维护。这就是面向对象（OOP）。
:::

## 4-1 从类到对象

**类（class）** 是一张设计图；**对象（object，或称实例 instance）** 是照着设计图做出来的东西。

```python
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def summary(self):
        return f"《{self.title}》共 {self.pages} 页"

book = Book("Python 入门", 320)
print(book.title)      # Python 入门
print(book.summary())  # 《Python 入门》共 320 页
```

几个关键字：

- `class Book:` 定义一个叫做 `Book` 的类。
- `__init__` 是**构造函数**：每次建立对象时自动执行，用来设置初始的**属性（attribute）**。
- `self` 代表「这个对象自己」。`self.title = title` 的意思是：把这个对象的 `title` 属性设为传进来的 `title`。
- `def summary(self):` 是**方法（method）**：属于类的函数。

你可以建立很多个对象，每个都有自己的数据：

```python
b1 = Book("Python 入门", 320)
b2 = Book("算法入门", 280)
print(b1.title, b2.title)
```

:::tip[💡 小技巧]
属性的名字尽量和 `__init__` 的参数一样，例如 `self.name = name`。这样读程序的人一眼就懂。
:::

:::warning[⚠️ 常见错误]
忘记写 `self`：`def summary():` 会出错（`TypeError: summary() takes 0 positional arguments but 1 was given`）。方法的第一个参数永远是 `self`。
:::

:::example[📝 例题 1：建立一个坐标点]
**题目**：写一个 `Point` 类，有 `x`、`y` 两个属性，以及一个返回 `(x, y)` 字符串的方法。

**步骤**：

1. 定义 `__init__(self, x, y)` 保存坐标。
2. 定义 `show(self)` 返回字符串。
3. 建立对象并调用。

**解答**：

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def show(self):
        return f"({self.x}, {self.y})"

p = Point(3, 4)
print(p.show())   # (3, 4)
```
:::

:::quiz[🧠 小测 4-1]
**1. `self` 代表什么？**
- [x] 当前这个对象自己
- [ ] 类的名称
- [ ] 上一行的变量

**2. `__init__` 什么时候执行？**
- [x] 每次建立新对象时
- [ ] 只有在调用 `print` 时
- [ ] 程序结束时
:::

## 4-2 封装、继承与特殊方法

### 继承（inheritance）

让一个新类「沿用」另一个类的属性与方法：

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb
```

- `EBook` 是 `Book` 的**子类**，`Book` 是**父类**。
- `super().__init__(...)` 调用父类的构造函数。

### 特殊方法（dunder methods）

用双下划线包住的方法是 Python 的「魔法方法」，让你的对象能使用内置语法：

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

print(Point(1, 2))                 # Point(1, 2)
print(Point(1, 2) == Point(1, 2))  # True
```

- `__repr__`：给开发者看的字符串表示，print 时就会用到。
- `__eq__`：定义 `==` 的行为。

### 封装与 `@property`

在 Python 中，「私有」属性惯例上以一个下划线开头（`self._balance`）。想安全地读写，可以用 `@property`：

```python
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance
```

:::tip[💡 小技巧]
如果一个类只是用来装数据（例如 `Point(x, y)`），可以先用 `@dataclass`：

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int
```

它会自动帮你生成 `__init__`、`__repr__` 和 `__eq__`。
:::

:::warning[⚠️ 常见错误]
在子类的 `__init__` 里忘记调用 `super().__init__(...)`，父类的属性就不会初始化，之后用到会出现 `AttributeError`。
:::

:::example[📝 例题 2：银行账户]
**题目**：建立 `Account` 类，有 `deposit(amount)` 和 `withdraw(amount)` 方法；余额不足时不要扣款。

**步骤**：

1. `__init__` 设置 `self._balance = 0`。
2. `deposit` 把金额加到余额。
3. `withdraw` 先检查余额够不够。

**解答**：

```python
class Account:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            print("余额不足")
            return
        self._balance -= amount

a = Account()
a.deposit(100)
a.withdraw(30)
print(a._balance)   # 70
```
:::

:::try[🧪 试一试]
替 `Book` 加上 `__repr__`，让 `print(book)` 输出像 `Book('Python 入门', 320)` 的内容。
:::

:::challenge[🔥 挑战题]
写一个 `Vector` 类，支持向量相加（`__add__`）、长度（`__len__`）与相等比较（`__eq__`）。
:::

:::key[🔑 名词卡]
**类**：设计图。**对象／实例**：照设计图做出来的东西。**属性**：对象里的数据。**方法**：对象里的操作。**继承**：沿用另一个类。**`__repr__`、`__eq__`**：让对象支持 `print` 与 `==`。
:::

:::quiz[🧠 小测 4-2]
**1. `class EBook(Book):` 表示什么？**
- [x] EBook 继承 Book
- [ ] Book 继承 EBook
- [ ] EBook 和 Book 无关

**2. 哪个方法可以定义 `==` 的行为？**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`
:::

:::exam[🏆 大测：第 4 章]
**1. 建立对象的正确写法是？（`Book` 需要一个 `title` 参数）**
- [x] `b = Book("Python 入门")`
- [ ] `b = Book.new("Python 入门")`
- [ ] `b = new Book("Python 入门")`

**2. `self.title = title` 的作用是？**
- [x] 设置这个对象的 title 属性
- [ ] 设置类的变量
- [ ] 打印 title

**3. 方法的第一个参数通常是？**
- [x] `self`
- [ ] `this`
- [ ] `object`

**4. `super().__init__(...)` 用来？**
- [x] 调用父类的构造函数
- [ ] 建立新对象
- [ ] 删除对象

**5. `__repr__` 返回的东西会被谁使用？**
- [x] `print()`、调试时显示对象
- [ ] 计算器
- [ ] 只有 `==` 会用

**6. 哪一个写法正确地让 `Point(1, 2) == Point(1, 2)` 得到 True？**
- [x] 定义 `__eq__` 比较坐标
- [ ] 定义 `__init__`
- [ ] 定义 `__repr__`
:::
