---
title: 类型注解、dataclass 与 Enum
order: 3
level: 3
minutes: 22
summary: 用类型注解让程序自己说明数据的样貌；用 dataclass 少写样板代码；用 Enum 与 NamedTuple 表达有限选项与结构化数据。
---

:::note[📌 本节重点]
Python 是动态类型语言，但「不检查类型」不等于「不能写清楚类型」。这一章教你用**类型注解（type hints）**当作活文档、用 **`@dataclass`** 自动生成常见方法、用 **`Enum`** 表示一组固定的值，并认识 `Protocol` 与泛型。
:::

## 3-1 类型注解入门

**类型注解**是在代码里标明「这个参数／返回值是什么类型」。Python 运行时**不会**因为你写错类型而报错，但它能让编辑器、`mypy` 等工具帮你检查。

```python
def greet(name: str) -> str:
    return f"你好，{name}！"
```

- `name: str`：参数 `name` 是字符串。
- `-> str`：这个函数返回字符串。

### 变量的注解

```python
age: int = 15
price: float = 29.9
names: list[str] = ["小明", "小美"]
scores: dict[str, int] = {"语文": 85, "数学": 92}
point: tuple[int, int] = (3, 4)
```

| 写法 | 含义 |
| --- | --- |
| `list[int]` | 整数的 list |
| `dict[str, int]` | 键是字符串、值是整数的 dict |
| `tuple[int, str]` | 第一个是 int、第二个是 str 的 tuple |
| `set[str]` | 字符串的 set |

### 可以是 None：Optional 与 `| None`

```python
def find_user(user_id: int) -> str | None:
    if user_id == 1:
        return "小明"
    return None
```

`str | None` 表示「字符串或 None」。这种写法需要 Python 3.10+；旧写法是 `Optional[str]`（要 `from typing import Optional`），在 Python 3.9 也可用 `from __future__ import annotations` 让注解延迟求值。

### 函数也可以当类型：Callable

```python
from typing import Callable

def apply(func: Callable[[int], int], value: int) -> int:
    return func(value)

print(apply(lambda x: x * 2, 5))   # 10
```

`Callable[[int], int]` 表示「接收一个 int、返回 int 的函数」。

### 用 mypy 检查

```text
python -m pip install mypy
mypy app.py
```

```python
def add(a: int, b: int) -> int:
    return a + b

add("3", 4)      # mypy 会说：Argument 1 has incompatible type "str"
```

:::tip[💡 小技巧]
不用一次给所有程序加注解。先从「公开的函数」开始：给参数与返回值标上类型，就是最好的文档。
:::

:::warning[⚠️ 常见错误]
类型注解**不会**在运行时强制检查：`add("3", 4)` 照样能执行，但会在 `a + b` 那一行抛出 `TypeError`（字符串和整数不能相加）。类型注解只是给检查工具的提示，要真正检查请用 mypy／pyright，或在函数里自己验证。
:::

:::example[📝 例题 1：加上类型注解]
**题目**：给下面的函数加上类型注解：

```python
def average(scores):
    return sum(scores) / len(scores)
```

**步骤**：

1. `scores` 是整数的 list → `list[int]`。
2. 返回值是除法结果 → `float`。

**解答**：

```python
def average(scores: list[int]) -> float:
    return sum(scores) / len(scores)
```
:::

:::example[📝 例题 2：可能返回 None]
**题目**：写一个 `first_or_none(items: list[int]) -> int | None`：列表不是空的就返回第一个，否则返回 `None`。

**步骤**：

1. `if items:` → `return items[0]`。
2. 否则 `return None`。
3. 返回类型写 `int | None`。

**解答**：

```python
def first_or_none(items: list[int]) -> int | None:
    if items:
        return items[0]
    return None

print(first_or_none([3, 4]))   # 3
print(first_or_none([]))       # None
```
:::

:::try[🧪 试一试]
把 `def double(x): return x * 2` 加上类型注解，再用 mypy 检查。
:::

:::quiz[🧠 小测 3-1]
**1. `def f(x: int) -> str:` 表示？**
- [x] 参数是 int，返回值是 str
- [ ] 参数是 str，返回值是 int
- [ ] 一定要传两个参数

**2. `list[int]` 表示什么？**
- [x] 一个里面放整数的 list
- [ ] 一个整数
- [ ] 一定要有 5 个元素

**3. `str | None` 的意思是？**
- [x] 可能是字符串，也可能是 None
- [ ] 字符串加上 None
- [ ] 只能是 None

**4. 哪个工具可以静态检查类型注解？**
- [x] mypy
- [ ] pip
- [ ] venv
:::

## 3-2 dataclass 深入

`@dataclass` 会根据你写的字段，自动生成 `__init__`、`__repr__`、`__eq__`：

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

p = Point(3, 4)
print(p)               # Point(x=3, y=4)
print(p == Point(3, 4))   # True
```

### 默认值与 field

```python
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    score: int = 0
    tags: list[str] = field(default_factory=list)   # 可变的默认值
```

⚠️ 可变的默认值（list、dict）不能用 `tags: list[str] = []`，要用 `field(default_factory=list)` 才会「每个对象各自一份」。

### frozen：不可修改

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
p.x = 5         # ❌ FrozenInstanceError
```

### order：可以比大小

```python
@dataclass(order=True)
class Score:
    name: str
    value: int

print(sorted([Score("小美", 80), Score("小明", 95)]))
# 先比 name（声明在前）：'小明' < '小美'
# [Score(name='小明', value=95), Score(name='小美', value=80)]
```

### `__post_init__`：初始化后再做点事

```python
@dataclass
class Circle:
    radius: float
    area: float = 0.0

    def __post_init__(self):
        self.area = 3.14159 * self.radius ** 2
```

### asdict 与 replace

```python
from dataclasses import asdict, replace

p = Point(1, 2)
print(asdict(p))                # {'x': 1, 'y': 2}
p2 = replace(p, x=10)
print(p2)                       # Point(x=10, y=2)
```

:::tip[💡 小技巧]
「数据类」用 `@dataclass`；「行为很多的类」才自己写 class。`frozen=True` 很适合当作字典的键或常量。
:::

:::warning[⚠️ 常见错误]
`@dataclass` 的字段顺序会影响 `__init__`：有默认值的字段一定要放在没有默认值的字段**后面**。
:::

:::example[📝 例题 1：用 dataclass 表示一本书]
**题目**：用 `@dataclass` 定义 `Book`：`title: str`、`pages: int`、`tags: list[str]`（默认空列表）。创建两本书，打印出来并比较。

**步骤**：

1. `from dataclasses import dataclass, field`。
2. 字段写上类型；`tags` 用 `field(default_factory=list)`。
3. 创建两个对象并打印、比较。

**解答**：

```python
from dataclasses import dataclass, field

@dataclass
class Book:
    title: str
    pages: int
    tags: list[str] = field(default_factory=list)

b1 = Book("Python 进阶", 300)
b2 = Book("Python 进阶", 300)
print(b1)            # Book(title='Python 进阶', pages=300, tags=[])
print(b1 == b2)      # True
```
:::

:::example[📝 例题 2：不可变的坐标]
**题目**：定义 `frozen=True` 的 `Point(x, y)`，试着修改 `p.x` 会发生什么？

**步骤**：

1. 在 `@dataclass(frozen=True)` 上加参数。
2. 创建 `p = Point(1, 2)`。
3. 执行 `p.x = 5` → 抛出 `FrozenInstanceError`。

**解答**：

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
# p.x = 5    # dataclasses.FrozenInstanceError
```
:::

:::try[🧪 试一试]
把 `Student` 的 `tags` 从 `field(default_factory=list)` 改成 `= []`，运行观察会出现什么错误。
:::

:::quiz[🧠 小测 3-2]
**1. `@dataclass` 会自动生成哪三个方法？**
- [x] `__init__`、`__repr__`、`__eq__`
- [ ] `__add__`、`__len__`、`__iter__`
- [ ] 只有 `__init__`

**2. 可变的默认值（list）要怎么写？**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= list`

**3. `@dataclass(frozen=True)` 的对象可以修改属性吗？**
- [x] 不行，会抛出异常
- [ ] 可以
- [ ] 只能改一次

**4. `asdict(p)` 返回什么？**
- [x] 把 dataclass 转成 dict
- [ ] 复制对象
- [ ] 排序所有字段
:::

## 3-3 Enum、NamedTuple 与 Literal

### Enum：固定的选项

```python
from enum import Enum, auto

class Color(Enum):
    RED = "red"
    GREEN = "green"
    BLUE = "blue"

print(Color.RED)           # Color.RED
print(Color.RED.value)     # red
print(Color.RED.name)      # RED
print(Color("red"))        # Color.RED
```

- 用 `Color.RED` 而不是随便写 `"red"`，拼错编辑器会马上提醒。
- `for c in Color:` 可以遍历所有选项。
- `auto()` 让 Python 自动给值：`RED = auto()`。

### NamedTuple：有名字的 tuple

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

p = Point(3, 4)
print(p.x, p.y)       # 3 4
print(p[0])           # 3 ← 仍然可以像 tuple 一样用索引
```

NamedTuple 不可变，适合当作轻量的小数据结构。

### Literal：限定几个值

```python
from typing import Literal

def move(direction: Literal["up", "down", "left", "right"]) -> None:
    print("往", direction, "走")

move("up")        # ✅
move("north")     # mypy 会说类型不符
```

:::tip[💡 小技巧]
`Enum` 适合「一组固定选项」；`Literal` 适合「只想在类型注解里限定几个字符串」；`NamedTuple` 适合「不想写 class 又想有字段名称」。
:::

:::warning[⚠️ 常见错误]
`Color.RED == "red"` 的结果是 `False`！要比较请用 `Color.RED.value == "red"` 或 `Color("red")`。
:::

:::example[📝 例题 1：用 Enum 表示状态]
**题目**：定义 `Status` 枚举：`TODO`、`DOING`、`DONE`。写一个 `describe(status)` 打印中文说明。

**步骤**：

1. `class Status(Enum)` 定义三个值。
2. `if status == Status.TODO: ...`。
3. 调用三个不同的状态测试。

**解答**：

```python
from enum import Enum

class Status(Enum):
    TODO = "todo"
    DOING = "doing"
    DONE = "done"

def describe(status: Status) -> str:
    if status == Status.TODO:
        return "待办"
    if status == Status.DOING:
        return "进行中"
    return "完成"

print(describe(Status.DOING))    # 进行中
```
:::

:::example[📝 例题 2：NamedTuple 计算距离]
**题目**：用 `NamedTuple` 定义 `Point(x: int, y: int)`，写一个 `distance(a, b)` 返回两点的距离（不需要开平方，返回平方距离）。

**步骤**：

1. 定义 `class Point(NamedTuple): x: int; y: int`。
2. `(a.x - b.x) ** 2 + (a.y - b.y) ** 2`。

**解答**：

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

def squared_distance(a: Point, b: Point) -> int:
    return (a.x - b.x) ** 2 + (a.y - b.y) ** 2

print(squared_distance(Point(0, 0), Point(3, 4)))   # 25
```
:::

:::try[🧪 试一试]
定义 `Color` Enum 并用 `for c in Color: print(c.name, c.value)` 遍历所有选项。
:::

:::quiz[🧠 小测 3-3]
**1. `Color.RED.value` 返回什么？**
- [x] `RED` 对应的值（例如 `"red"`）
- [ ] 名称 `"RED"`
- [ ] 0

**2. `NamedTuple` 和一般 `tuple` 的关系是？**
- [x] 可以用字段名称，也可以用索引
- [ ] 完全无关
- [ ] NamedTuple 可以修改

**3. `Literal["up", "down"]` 的用途？**
- [x] 在类型注解里限定只能是这两个字符串
- [ ] 创建字符串列表
- [ ] 定义枚举类
:::

## 3-4 Protocol 与泛型简介

### Protocol：鸭子类型的类型检查

Python 有句名言：「如果它走起来像鸭子、叫起来像鸭子，那它就是鸭子。」`Protocol` 让类型检查器也懂这件事：

```python
from typing import Protocol

class HasArea(Protocol):
    def area(self) -> float: ...

def print_area(shape: HasArea) -> None:
    print(f"面积：{shape.area()}")

class Circle:
    def __init__(self, r: float):
        self.r = r
    def area(self) -> float:
        return 3.14159 * self.r ** 2

class Square:
    def __init__(self, side: float):
        self.side = side
    def area(self) -> float:
        return self.side ** 2

print_area(Circle(2))     # 面积：12.56636
print_area(Square(3))     # 面积：9
```

`Circle` 与 `Square` 都没有继承 `HasArea`，但只要它们有 `area()` 方法，类型检查器就认为它们「符合」这个 Protocol。

### TypeVar：泛型函数

```python
from typing import TypeVar

T = TypeVar("T")

def first(items: list[T]) -> T:
    return items[0]

print(first([1, 2, 3]))       # 1
print(first(["a", "b"]))      # a
```

`T` 代表「某种类型」——调用时传 `list[int]` 就返回 `int`，传 `list[str]` 就返回 `str`。程序实际打印的是 `1` 和 `a`；类型检查器则会由传入的参数推得 `T` 分别是 `int` 和 `str`（静态类型，不会打印出来）。

### 一些实践建议

- Python 3.9+ 可以直接用小写 `list[int]`、`dict[str, int]`，不必再从 `typing` 导入 `List`、`Dict`。`X | None` 这种联合写法则需要 Python 3.10+（3.9 可搭配 `from __future__ import annotations` 或改用 `Optional`）。
- `from __future__ import annotations` 可以让注解变成字符串，避免循环导入的问题。
- 大型项目可以用 `mypy --strict` 或 `pyright` 作为 CI 的一部分。

:::tip[💡 小技巧]
不确定该用抽象基类（ABC）还是 Protocol 时：**Protocol 不需要修改被检查的类**，对既有代码最友好。
:::

:::warning[⚠️ 常见错误]
`Protocol` 只影响「静态类型检查」，Python 在运行时**不会**验证一个对象有没有符合 Protocol。
:::

:::example[📝 例题 1：可打印的 Protocol]
**题目**：定义 `Printable` Protocol（有 `to_text(self) -> str`）；写一个 `show(obj: Printable)` 打印 `obj.to_text()`。

**步骤**：

1. `class Printable(Protocol): def to_text(self) -> str: ...`。
2. `show(obj)` 里 `print(obj.to_text())`。
3. 定义一个带 `to_text` 的 `Book` 类来测试。

**解答**：

```python
from typing import Protocol

class Printable(Protocol):
    def to_text(self) -> str: ...

def show(obj: Printable) -> None:
    print(obj.to_text())

class Book:
    def __init__(self, title: str):
        self.title = title
    def to_text(self) -> str:
        return f"《{self.title}》"

show(Book("Python 进阶"))     # 《Python 进阶》
```
:::

:::example[📝 例题 2：泛型的 last 函数]
**题目**：写一个泛型函数 `last(items: list[T]) -> T | None`，返回列表最后一个元素，空列表返回 `None`。

**步骤**：

1. `T = TypeVar("T")`。
2. `if not items: return None`。
3. `return items[-1]`。

**解答**：

```python
from typing import TypeVar

T = TypeVar("T")

def last(items: list[T]) -> T | None:
    if not items:
        return None
    return items[-1]

print(last([1, 2, 3]))    # 3
print(last([]))           # None
```
:::

:::try[🧪 试一试]
用 `python -m mypy --strict` 检查你的程序，观察会出现哪些类型警告。
:::

:::challenge[🔥 挑战题]
结合这一章的所有内容：用 `Enum` 定义 `Priority`（LOW／MEDIUM／HIGH）、用 `@dataclass` 定义 `Task`（title、priority、done 默认 False），写一个 `TaskList` 类加上 `add()` 与 `pending()` 方法，全部加上类型注解。
:::

:::key[🔑 名词卡]
**类型注解**：`x: int`、`-> str`。**「或 None」**：`str | None`。**`Callable`**：函数的类型。**`dataclass`**：自动生成 `__init__` 等方法的类。**`field(default_factory=...)`**：可变默认值。**`frozen=True`**：不可变的 dataclass。**`Enum`**：枚举。**`NamedTuple`**：有名字的 tuple。**`Protocol`**：结构化类型（鸭子类型）。**`TypeVar`**：泛型。
:::

:::quiz[🧠 小测 3-4]
**1. `Protocol` 的用途是？**
- [x] 定义「只要有这些方法就符合」的类型
- [ ] 加密数据
- [ ] 加速程序

**2. `T = TypeVar("T")` 用在哪里？**
- [x] 泛型函数或类的类型参数
- [ ] 全局变量
- [ ] 循环计数器

**3. Protocol 在运行时会检查对象吗？**
- [x] 不会，只给类型检查器用
- [ ] 会，违反就抛错
- [ ] 只有 `isinstance` 会用到
:::

:::tip[💡 小技巧]
想把 dataclass 转成字典，用 `dataclasses.asdict(obj)`；要复制一份稍作修改，用 `dataclasses.replace(obj, age=18)`。
:::

:::exam[🏆 大测：第 3 章]
**1. `def f(x: int) -> str:` 的功能是？**
- [x] 标注参数与返回值的类型
- [ ] 强制 x 只能是 int
- [ ] 把 x 转成 str

**2. `dict[str, int]` 的意思是？**
- [x] 键是 str、值是 int 的字典
- [ ] 两个 str 的字典
- [ ] 长度为 2 的字典

**3. `int | None` 表示？**
- [x] 可能是 int 或 None
- [ ] 整数乘以 None
- [ ] 一定要是 int

**4. 哪个工具会根据类型注解给出警告？**
- [x] mypy
- [ ] pip
- [ ] logging

**5. `@dataclass` 不会自动生成哪个方法？**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**6. 可变的默认值要写成？**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= None`

**7. `@dataclass(frozen=True)` 的效果是？**
- [x] 创建后不能修改属性
- [ ] 不能比较
- [ ] 自动排序

**8. 想表示「一组固定选项（红、绿、蓝）」，最适合用？**
- [x] `Enum`
- [ ] `int`
- [ ] `list`

**9. `Color.RED == "red"` 的结果是？**
- [x] False
- [ ] True
- [ ] 错误

**10. 哪一个「不可变」又可以用字段名称访问？**
- [x] `NamedTuple`
- [ ] `list`
- [ ] `dict`

**11. `Literal["up", "down"]` 用在？**
- [x] 类型注解
- [ ] 运行时检查
- [ ] 创建列表

**12. `Protocol` 对应哪个软件设计概念？**
- [x] 鸭子类型
- [ ] 继承
- [ ] 封装
:::
