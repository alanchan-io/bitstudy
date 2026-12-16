---
title: 类与对象：把数据和行为绑在一起
order: 1
level: 3
minutes: 28
summary: 用 class 建立自己的类型：属性、方法、封装、继承、特殊方法、dataclass，最后做一个图书管理系统。
---

:::note[📌 本节重点]
当程序越来越大，把「相关的数据」和「操作这些数据的函数」绑在一起会更好维护。这就是面向对象（OOP）。这一章从类的基本语法，一路学到继承、特殊方法、dataclass 与小型项目。
:::

## 1-1 从类到对象

**类（class）** 是一张设计图；**对象（object，或称实例 instance）** 是照着设计图做出来的实体。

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
- `self` 代表「这个对象自己」。`self.title = title` 的意思是：把这个对象的 `title` 属性设成传进来的 `title`。
- `def summary(self):` 是**方法（method）**：属于类的函数。

你可以建立很多个对象，每个都有自己的数据：

```python
b1 = Book("Python 入门", 320)
b2 = Book("算法入门", 280)
print(b1.title, b2.title)
```

:::tip[💡 小技巧]
属性的名称尽量和 `__init__` 的参数一样，例如 `self.name = name`。这样读程序的人一眼就懂。
:::

:::warning[⚠️ 常见错误]
忘记写 `self`：`def summary():` 会出错（`TypeError: summary() takes 0 positional arguments but 1 was given`；Python 3.10+ 的讯息会带类名，例如 `Book.summary() takes 0 positional arguments but 1 was given`）。方法的第一个参数通常是 `self`（`@classmethod` 的第一个参数是类 `cls`，`@staticmethod` 则没有自动传入的参数）。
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

:::example[📝 例题 2：学生与及格判断]
**题目**：写一个 `Student` 类，有 `name`、`score` 两个属性，以及 `is_pass()` 方法（分数 60 以上返回 `True`）。建立两位学生并打印结果。

**步骤**：

1. `__init__` 保存 `name` 与 `score`。
2. `is_pass(self)` 返回 `self.score >= 60`。
3. 建立两个对象，调用方法。

**解答**：

```python
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score

    def is_pass(self):
        return self.score >= 60

s1 = Student("小明", 85)
s2 = Student("小美", 45)
print(s1.name, s1.is_pass())   # 小明 True
print(s2.name, s2.is_pass())   # 小美 False
```
:::

:::quiz[🧠 小测 1-1]
**1. `self` 代表什么？**
- [x] 当前这个对象自己
- [ ] 类的名称
- [ ] 上一行的变量

**2. `__init__` 什么时候执行？**
- [x] 每次建立新对象时
- [ ] 只有在调用 `print` 时
- [ ] 程序结束时

**3. 一个类可以建立几个对象？**
- [x] 想建几个就建几个
- [ ] 只能一个
- [ ] 最多两个

**4. `b = Book("Python 入门", 320)` 中的 `b` 是？**
- [x] `Book` 类的实例（对象）
- [ ] 一个方法
- [ ] 一个属性
:::

## 1-2 封装、继承与特殊方法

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

以双下划线包住的方法是 Python 的「魔法方法」，让你的对象能使用内置语法：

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

- `__repr__`：给开发者看的字符串表示，用于 `repr()`、交互模式与调试；`print()` 会优先使用 `__str__`，没有定义 `__str__` 时才退回使用 `__repr__`（所以上例 `print(Point(1, 2))` 打印出 `Point(1, 2)`）。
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

:::example[📝 例题 1：银行账户]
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

:::example[📝 例题 2：电子书]
**题目**：`Book` 有 `title`、`pages`。写一个子类 `EBook(Book)` 加上 `size_mb` 属性，并覆写 `summary()` 加上文件大小。

**步骤**：

1. `EBook.__init__` 先调用 `super().__init__(title, pages)`。
2. 再设置 `self.size_mb = size_mb`。
3. 覆写 `summary()`：用 `super().summary()` 加上文件大小。

**解答**：

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb

    def summary(self):
        return f"{super().summary()}（{self.size_mb} MB）"

e = EBook("Python 入门", 320, 5.2)
print(e.summary())   # 《Python 入门》共 320 页（5.2 MB）
```
:::

:::try[🧪 试一试]
替 `Book` 加上 `__repr__`，让 `print(book)` 输出像 `Book('Python 入门', 320)` 的内容。
:::

:::quiz[🧠 小测 1-2]
**1. `class EBook(Book):` 表示什么？**
- [x] EBook 继承 Book
- [ ] Book 继承 EBook
- [ ] EBook 和 Book 无关

**2. 哪个方法可以定义 `==` 的行为？**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`

**3. 子类的 `__init__` 要调用父类的构造函数，该写？**
- [x] `super().__init__(...)`
- [ ] `self.__init__(...)`
- [ ] `parent().__init__(...)`

**4. 以一个下划线开头的属性（如 `self._balance`）是什么意思？**
- [x] 按惯例表示「内部使用」，请外部不要直接改
- [ ] Python 会禁止外部访问
- [ ] 一定是常量
:::

## 1-3 更多特殊方法与运算符重载

上一节看过 `__repr__` 与 `__eq__`。Python 的许多运算符与内置函数都对应到特殊方法（dunder methods），常见的如下：

| 你写的 | Python 调用的 |
| --- | --- |
| `print(obj)` | `obj.__str__()` 或 `obj.__repr__()` |
| `len(obj)` | `obj.__len__()` |
| `a + b` | `a.__add__(b)` |
| `a == b` | `a.__eq__(b)` |
| `a < b` | `a.__lt__(b)` |
| `obj[i]` | `obj.__getitem__(i)` |
| `x in obj` | `obj.__contains__(x)` |
| `with obj:` | `obj.__enter__()`、`obj.__exit__()` |

### `__str__` 与 `__repr__`

- `__repr__`：给**开发者**看的，通常在交互模式、调试时显示。
- `__str__`：给**用户**看的，`print()`、`str()` 会优先使用它。

```python
class Book:
    def __init__(self, title):
        self.title = title

    def __repr__(self):
        return f"Book({self.title!r})"

    def __str__(self):
        return f"《{self.title}》"

b = Book("Python 入门")
print(b)          # 《Python 入门》  ← 用 __str__
print(repr(b))    # Book('Python 入门') ← 用 __repr__
```

### 运算符重载：让 `+` 有意义

```python
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __len__(self):
        return 2

    def __getitem__(self, index):
        return (self.x, self.y)[index]

v1 = Vector(1, 2)
v2 = Vector(3, 4)
print(v1 + v2)        # Vector(4, 6)
print(len(v1))        # 2
print(v1[0], v1[1])   # 1 2
```

:::tip[💡 小技巧]
`repr()` 的输出尽量写成「看起来就像合法的 Python 代码」——例如 `Vector(1, 2)`。这样调试时特别好用。
:::

:::warning[⚠️ 常见错误]
`__repr__`、`__add__` 等方法一定要 `return` 一个值，不能只 `print`。`__len__` 必须返回非负整数，否则会出错。
:::

:::example[📝 例题 1：金钱相加]
**题目**：写一个 `Money` 类（有 `amount` 属性），支持 `+`（相加）与 `==`（比较金额）。

**步骤**：

1. 定义 `__init__` 存 `amount`。
2. 定义 `__add__`：返回新的 `Money(self.amount + other.amount)`。
3. 定义 `__eq__` 比较金额。
4. 定义 `__repr__` 方便打印。

**解答**：

```python
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __add__(self, other):
        return Money(self.amount + other.amount)

    def __eq__(self, other):
        return self.amount == other.amount

    def __repr__(self):
        return f"Money({self.amount})"

print(Money(100) + Money(50))     # Money(150)
print(Money(100) == Money(100))   # True
```
:::

:::example[📝 例题 2：可索引的书柜]
**题目**：写一个 `Shelf` 类，里面放一个 list；支持 `len(shelf)` 和 `shelf[0]`。

**步骤**：

1. `__init__` 存 `self.books`。
2. `__len__` 返回 `len(self.books)`。
3. `__getitem__` 返回 `self.books[index]`。

**解答**：

```python
class Shelf:
    def __init__(self, books):
        self.books = books

    def __len__(self):
        return len(self.books)

    def __getitem__(self, index):
        return self.books[index]

s = Shelf(["A", "B", "C"])
print(len(s))     # 3
print(s[1])       # B
```
:::

:::try[🧪 试一试]
替 `Vector` 加上 `__eq__`，让 `Vector(1, 2) == Vector(1, 2)` 得到 `True`。
:::

:::quiz[🧠 小测 1-3]
**1. `len(obj)` 会调用哪个特殊方法？**
- [x] `__len__`
- [ ] `__size__`
- [ ] `__count__`

**2. `a + b` 会调用 `a` 的哪个方法？**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__sum__`

**3. `print(obj)` 优先使用哪个方法？**
- [x] `__str__`
- [ ] `__repr__`
- [ ] `__print__`

**4. `obj[i]` 会调用哪个方法？**
- [x] `__getitem__`
- [ ] `__index__`
- [ ] `__get__`
:::

## 1-4 类变量、staticmethod / classmethod 与 dataclass

### 类变量与实例变量

- **实例变量**：每个对象自己一份（在 `__init__` 里用 `self.xxx` 设置）。
- **类变量**：所有对象共用一份（直接写在类里）。

```python
class Dog:
    species = "Canis familiaris"     # 类变量

    def __init__(self, name):
        self.name = name             # 实例变量

    @classmethod
    def from_dict(cls, data):        # 用类当第一个参数
        return cls(data["name"])

    @staticmethod
    def bark():                      # 不需要 self，也不需要 cls
        return "Woof!"

d = Dog("小黑")
print(d.name, d.species)          # 小黑 Canis familiaris
print(Dog.bark())                 # Woof!
d2 = Dog.from_dict({"name": "小白"})
print(d2.name)                    # 小白
```

### classmethod vs staticmethod

| 写法 | 第一个参数 | 用途 |
| --- | --- | --- |
| 一般方法 | `self` | 操作这个对象 |
| `@classmethod` | `cls`（类本身） | 创建对象的替代方式（factory） |
| `@staticmethod` | 没有 | 跟类有关、但不需要对象数据的工具函数 |

### dataclass：自动生成常见方法

```python
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    score: int = 0

s = Student("小明", 85)
print(s)          # Student(name='小明', score=85)
print(s == Student("小明", 85))   # True
```

- 自动生成 `__init__`、`__repr__`、`__eq__`。
- 字段后面可以给默认值。
- `@dataclass(frozen=True)` 可以让对象变成不可修改（像 tuple 一样）。

:::tip[💡 小技巧]
「只是要装数据」的类就用 `@dataclass`；「有行为、有逻辑」的类才自己写 class。这样代码少一半。
:::

:::warning[⚠️ 常见错误]
把可变的默认值放进 dataclass 字段（例如 `items: list = []`）会出错，要改用 `field(default_factory=list)`。
:::

:::example[📝 例题 1：用 dataclass 表示一本书]
**题目**：用 `@dataclass` 定义 `Book`，字段有 `title`（字符串）、`pages`（整数）、`author`（默认值 `"佚名"`）。建立一本书并打印出来。

**步骤**：

1. `from dataclasses import dataclass`。
2. 在类上写 `@dataclass`。
3. 写字段的名称与类型。
4. 建立对象并 `print`。

**解答**：

```python
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    pages: int
    author: str = "佚名"

b = Book("Python 入门", 320, "位元书房")
print(b)   # Book(title='Python 入门', pages=320, author='位元书房')
```
:::

:::example[📝 例题 2：用 classmethod 建立对象]
**题目**：`Person` 有 `name`、`age`。加一个 `from_birth_year(cls, name, birth_year)` 的 classmethod，用今年 2026 年算出年龄。

**步骤**：

1. 定义 `@classmethod`。
2. 第一个参数是 `cls`。
3. 算出 `2026 - birth_year` 并 `return cls(name, age)`。

**解答**：

```python
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    @classmethod
    def from_birth_year(cls, name, birth_year):
        return cls(name, 2026 - birth_year)

p = Person.from_birth_year("小明", 2010)
print(p.name, p.age)     # 小明 16
```
:::

:::try[🧪 试一试]
把 `Student` dataclass 改成 `@dataclass(frozen=True)`，试着修改 `s.score = 100`，观察会发生什么。
:::

:::quiz[🧠 小测 1-4]
**1. 类变量和实例变量的区别是？**
- [x] 类变量所有对象共用；实例变量每个对象各有一份
- [ ] 完全一样
- [ ] 类变量不能修改

**2. `@classmethod` 的第一个参数是？**
- [x] `cls`
- [ ] `self`
- [ ] `static`

**3. `@dataclass` 会自动生成哪些方法？**
- [x] `__init__`、`__repr__`、`__eq__`
- [ ] `__add__`、`__len__`
- [ ] 只有 `__init__`

**4. 哪一种方法不需要 `self` 也不需要 `cls`？**
- [x] `@staticmethod`
- [ ] `@classmethod`
- [ ] 一般方法
:::

## 1-5 综合演练：图书管理系统

把这一章学的内容全部用上，写一个小小的图书管理系统：

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author

    def __repr__(self):
        return f"Book({self.title!r}, {self.author!r})"


class Library:
    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

    def find(self, keyword):
        return [b for b in self.books if keyword in b.title]

    def __len__(self):
        return len(self.books)

    def __getitem__(self, index):
        return self.books[index]


lib = Library()
lib.add(Book("Python 入门", "位元书房"))
lib.add(Book("算法入门", "位元书房"))

print(len(lib))             # 2
print(lib[0].title)         # Python 入门
print(lib.find("Python"))   # [Book('Python 入门', '位元书房')]
```

这个小系统用了：`__init__`、方法、`__repr__`、`__len__`、`__getitem__`、以及「一个类里面放另一个类的对象」的组合。

:::tip[💡 小技巧]
设计类时，先问「这个对象有什么数据？会做什么事？」数据变成属性，动作变成方法。不要为了用 OOP 而用 OOP。
:::

:::example[📝 例题 1：加上借书功能]
**题目**：替 `Book` 加上 `borrowed` 属性（默认 `False`）；替 `Library` 加上 `borrow(title)` 方法，找到书就借出（`borrowed = True`）并返回 `True`，找不到返回 `False`。

**步骤**：

1. `Book.__init__` 加 `self.borrowed = False`。
2. `Library.borrow` 遍历 `self.books`。
3. 找到标题相同的书 → 设 `b.borrowed = True`，返回 `True`。
4. 都没有找到 → 返回 `False`。

**解答**：

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.borrowed = False

class Library:
    # ...省略（同上面的 __init__、add）...

    def borrow(self, title):
        for b in self.books:
            if b.title == title:
                b.borrowed = True
                return True
        return False
```
:::

:::example[📝 例题 2：统计作者的书]
**题目**：替 `Library` 加一个 `count_by_author()` 方法，返回「作者 → 书的数量」的字典。

**步骤**：

1. 准备空字典 `counts = {}`。
2. 遍历 `self.books`，用 `counts.get(b.author, 0) + 1` 计数。
3. 返回字典。

**解答**：

```python
def count_by_author(self):
    counts = {}
    for b in self.books:
        counts[b.author] = counts.get(b.author, 0) + 1
    return counts

# lib.count_by_author() → {'位元书房': 2}
```
:::

:::try[🧪 试一试]
替 `Library` 写一个 `__contains__` 方法，让 `"Python" in lib` 可以检查书名是否包含这段文字。
:::

:::challenge[🔥 挑战题]
写一个 `Vector` 类，支持向量相加（`__add__`）、长度（`__len__`）与相等比较（`__eq__`），再加一个 `__mul__` 支持「向量 × 数字」的标量乘法。
:::

:::key[🔑 名词卡]
**类**：设计图。**对象／实例**：照设计图做出来的实体。**属性**：对象里的数据。**方法**：对象里的操作。**继承**：沿用另一个类。**`__repr__`、`__eq__`、`__len__`**：让对象支持 `print`、`==`、`len()`。**类变量**：所有对象共用。**`@classmethod` / `@staticmethod`**：类层级的方法。**dataclass**：自动生成 `__init__`、`__repr__`、`__eq__` 的类。
:::

:::quiz[🧠 小测 1-5]
**1. `Library` 里面放 `self.books = []`，这是什么关系？**
- [x] Library 对象「包含」Book 对象（组合）
- [ ] 继承
- [ ] 多态

**2. `__getitem__` 让对象可以做什么？**
- [x] 用 `obj[i]` 取值
- [ ] 用 `len(obj)` 取长度
- [ ] 用 `print(obj)` 打印

**3. `Library.add()` 里面 `self.books.append(book)` 是在做什么？**
- [x] 把一本书加进这个图书馆的列表
- [ ] 建立新的 Library
- [ ] 删除一本书
:::

:::tip[💡 小技巧]
两个对象要能比大小，不必自己写 `__lt__`、`__le__` 等一整套——在类前加 `@functools.total_ordering`，再实现 `__eq__` 和 `__lt__` 就好。
:::

:::exam[🏆 大测：第 1 章]
**1. 建立对象的正确写法是？（`Book` 的构造函数需要 `title` 与 `pages` 两个参数）**
- [x] `b = Book("Python 入门", 320)`
- [ ] `b = Book.new("Python 入门", 320)`
- [ ] `b = new Book("Python 入门", 320)`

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

**5. `__repr__` 返回的内容主要会被谁使用？**
- [x] `repr()`、交互模式与调试时显示对象（`print()` 优先使用 `__str__`）
- [ ] 计算器
- [ ] 只有 `==` 会用

**6. 哪一个写法正确地让 `Point(1, 2) == Point(1, 2)` 得到 True？**
- [x] 定义 `__eq__` 比较坐标
- [ ] 定义 `__init__`
- [ ] 定义 `__repr__`

**7. `len(obj)` 会调用哪个方法？**
- [x] `__len__`
- [ ] `__getitem__`
- [ ] `__str__`

**8. `obj + other` 会调用 `obj` 的哪个方法？**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__concat__`

**9. `@staticmethod` 定义的方法？**
- [x] 不需要 `self` 也不需要 `cls`
- [ ] 一定要有 `self`
- [ ] 一定要有 `cls`

**10. `@dataclass` 不会自动生成哪个方法？**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**11. 子类想调用父类的方法，要用？**
- [x] `super()`
- [ ] `parent()`
- [ ] `base()`

**12. 以下哪一个是「类变量」？**
- [x] 写在类里、所有对象共用
- [ ] 写在 `__init__` 里、用 `self` 设置
- [ ] 写在函数里的局部变量
:::
