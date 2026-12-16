---
title: Type Hints, dataclass & Enum
order: 3
level: 3
minutes: 22
summary: Use type hints to let your code describe what the data looks like; use dataclass to write less boilerplate; use Enum and NamedTuple to express finite options and structured data.
---

:::note[📌 Key points]
Python is a dynamically typed language, but “not checking types” does not mean “you can't write types down clearly”. This chapter teaches you to use **type hints** as living documentation, use **`@dataclass`** to generate common methods automatically, use **`Enum`** to represent a fixed set of values, and get to know `Protocol` and generics.
:::

## 3-1 Getting started with type hints

**Type hints** mark, in the code, “what type this parameter / return value is”. Python **will not** complain at run time because you wrote the wrong type, but they let editors, `mypy`, and similar tools check for you.

```python
def greet(name: str) -> str:
    return f"Hello, {name}!"
```

- `name: str`: the parameter `name` is a string.
- `-> str`: this function returns a string.

### Annotating variables

```python
age: int = 15
price: float = 29.9
names: list[str] = ["Ming", "Mei"]
scores: dict[str, int] = {"Chinese": 85, "Math": 92}
point: tuple[int, int] = (3, 4)
```

| Notation | Meaning |
| --- | --- |
| `list[int]` | A list of integers |
| `dict[str, int]` | A dict whose keys are strings and values are integers |
| `tuple[int, str]` | A tuple whose first item is an int and second is a str |
| `set[str]` | A set of strings |

### It can be None: Optional and `| None`

```python
def find_user(user_id: int) -> str | None:
    if user_id == 1:
        return "Ming"
    return None
```

`str | None` means “a string or None”. This syntax requires Python 3.10+; the older spelling is `Optional[str]` (which needs `from typing import Optional`), and on Python 3.9 you can also use `from __future__ import annotations` to postpone evaluation of annotations.

### Functions can be types too: Callable

```python
from typing import Callable

def apply(func: Callable[[int], int], value: int) -> int:
    return func(value)

print(apply(lambda x: x * 2, 5))   # 10
```

`Callable[[int], int]` means “a function that takes one int and returns an int”.

### Checking with mypy

```text
python -m pip install mypy
mypy app.py
```

```python
def add(a: int, b: int) -> int:
    return a + b

add("3", 4)      # mypy will say: Argument 1 has incompatible type "str"
```

:::tip[💡 Tip]
You don't have to annotate all your code at once. Start with the “public functions”: marking the parameters and return value with types is the best documentation there is.
:::

:::warning[⚠️ Common mistake]
Type hints do **not** enforce anything at run time: `add("3", 4)` still runs, but it raises `TypeError` on the `a + b` line (you cannot add a string and an integer). Type hints are only hints for checkers; for a real check use mypy / pyright, or validate inside the function yourself.
:::

:::example[📝 Example 1: Adding type hints]
**Question**: Add type hints to the function below:

```python
def average(scores):
    return sum(scores) / len(scores)
```

**Steps**:

1. `scores` is a list of integers → `list[int]`.
2. The return value is the result of a division → `float`.

**Answer**:

```python
def average(scores: list[int]) -> float:
    return sum(scores) / len(scores)
```
:::

:::example[📝 Example 2: Possibly returning None]
**Question**: Write a `first_or_none(items: list[int]) -> int | None`: return the first item if the list is not empty, otherwise return `None`.

**Steps**:

1. `if items:` → `return items[0]`.
2. Otherwise `return None`.
3. Write the return type as `int | None`.

**Answer**:

```python
def first_or_none(items: list[int]) -> int | None:
    if items:
        return items[0]
    return None

print(first_or_none([3, 4]))   # 3
print(first_or_none([]))       # None
```
:::

:::try[🧪 Try it]
Add type hints to `def double(x): return x * 2`, then check it with mypy.
:::

:::quiz[🧠 Quiz 3-1]
**1. What does `def f(x: int) -> str:` mean?**
- [x] The parameter is an int and the return value is a str
- [ ] The parameter is a str and the return value is an int
- [ ] You must pass two arguments

**2. What does `list[int]` mean?**
- [x] A list holding integers
- [ ] An integer
- [ ] It must have 5 elements

**3. What does `str | None` mean?**
- [x] It may be a string, or it may be None
- [ ] A string plus None
- [ ] It can only be None

**4. Which tool can statically check type hints?**
- [x] mypy
- [ ] pip
- [ ] venv
:::

## 3-2 dataclass in depth

Based on the fields you write, `@dataclass` automatically generates `__init__`, `__repr__`, and `__eq__`:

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

### Default values and field

```python
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    score: int = 0
    tags: list[str] = field(default_factory=list)   # mutable default value
```

⚠️ For a mutable default (list, dict) you cannot write `tags: list[str] = []`; use `field(default_factory=list)` so that “each object gets its own copy”.

### frozen: unchangeable

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
p.x = 5         # ❌ FrozenInstanceError
```

### order: comparable

```python
@dataclass(order=True)
class Score:
    name: str
    value: int

print(sorted([Score("Zoe", 80), Score("Amy", 95)]))
# Compares name first (declared first): 'Amy' < 'Zoe'
# [Score(name='Amy', value=95), Score(name='Zoe', value=80)]
```

### `__post_init__`: do a little more after initialization

```python
@dataclass
class Circle:
    radius: float
    area: float = 0.0

    def __post_init__(self):
        self.area = 3.14159 * self.radius ** 2
```

### asdict and replace

```python
from dataclasses import asdict, replace

p = Point(1, 2)
print(asdict(p))                # {'x': 1, 'y': 2}
p2 = replace(p, x=10)
print(p2)                       # Point(x=10, y=2)
```

:::tip[💡 Tip]
Use `@dataclass` for “data classes”; only write a class by hand for “classes with a lot of behaviour”. `frozen=True` is great for things used as dictionary keys or as constants.
:::

:::warning[⚠️ Common mistake]
The field order in a `@dataclass` affects `__init__`: fields with defaults must come **after** fields without defaults.
:::

:::example[📝 Example 1: Representing a book with a dataclass]
**Question**: Use `@dataclass` to define `Book` with `title: str`, `pages: int`, and `tags: list[str]` (defaulting to an empty list). Create two books, print them, and compare them.

**Steps**:

1. `from dataclasses import dataclass, field`.
2. Give the fields their types; use `field(default_factory=list)` for `tags`.
3. Create two objects, print them, and compare them.

**Answer**:

```python
from dataclasses import dataclass, field

@dataclass
class Book:
    title: str
    pages: int
    tags: list[str] = field(default_factory=list)

b1 = Book("Python Advanced", 300)
b2 = Book("Python Advanced", 300)
print(b1)            # Book(title='Python Advanced', pages=300, tags=[])
print(b1 == b2)      # True
```
:::

:::example[📝 Example 2: An immutable point]
**Question**: Define `Point(x, y)` with `frozen=True`. What happens if you try to change `p.x`?

**Steps**:

1. Add the argument to `@dataclass(frozen=True)`.
2. Create `p = Point(1, 2)`.
3. Run `p.x = 5` → raises `FrozenInstanceError`.

**Answer**:

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
# p.x = 5    # dataclasses.FrozenInstanceError
```
:::

:::try[🧪 Try it]
Change `tags` in `Student` from `field(default_factory=list)` to `= []`, run it, and see what error appears.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which three methods does `@dataclass` generate automatically?**
- [x] `__init__`, `__repr__`, `__eq__`
- [ ] `__add__`, `__len__`, `__iter__`
- [ ] Only `__init__`

**2. How do you write a mutable default (a list)?**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= list`

**3. Can you change the attributes of a `@dataclass(frozen=True)` object?**
- [x] No — it raises an exception
- [ ] Yes
- [ ] Only once

**4. What does `asdict(p)` return?**
- [x] The dataclass converted to a dict
- [ ] A copy of the object
- [ ] All the fields sorted
:::

## 3-3 Enum, NamedTuple and Literal

### Enum: a fixed set of options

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

- Use `Color.RED` rather than writing `"red"` loosely; misspell it and your editor tells you right away.
- `for c in Color:` walks over all the options.
- `auto()` lets Python assign the value automatically: `RED = auto()`.

### NamedTuple: a tuple with names

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

p = Point(3, 4)
print(p.x, p.y)       # 3 4
print(p[0])           # 3 ← you can still index it like a tuple
```

NamedTuple is immutable and makes a good lightweight little data structure.

### Literal: restricting to a few values

```python
from typing import Literal

def move(direction: Literal["up", "down", "left", "right"]) -> None:
    print("go", direction)

move("up")        # ✅
move("north")     # mypy will say the type doesn't match
```

:::tip[💡 Tip]
`Enum` suits “a fixed set of options”; `Literal` suits “I just want to limit a few strings in a type hint”; `NamedTuple` suits “I don't want to write a class but I do want field names”.
:::

:::warning[⚠️ Common mistake]
`Color.RED == "red"` is `False`! To compare, use `Color.RED.value == "red"` or `Color("red")`.
:::

:::example[📝 Example 1: Representing status with Enum]
**Question**: Define a `Status` enum: `TODO`, `DOING`, `DONE`. Write a `describe(status)` that prints a human-readable description.

**Steps**:

1. Define the three values in `class Status(Enum)`.
2. `if status == Status.TODO: ...`.
3. Call it with each of the three statuses to test.

**Answer**:

```python
from enum import Enum

class Status(Enum):
    TODO = "todo"
    DOING = "doing"
    DONE = "done"

def describe(status: Status) -> str:
    if status == Status.TODO:
        return "To do"
    if status == Status.DOING:
        return "In progress"
    return "Done"

print(describe(Status.DOING))    # In progress
```
:::

:::example[📝 Example 2: Computing distance with NamedTuple]
**Question**: Define `Point(x: int, y: int)` with `NamedTuple`, and write a `distance(a, b)` that returns the distance between two points (no square root needed — return the squared distance).

**Steps**:

1. Define `class Point(NamedTuple)` with `x: int` and `y: int`.
2. `(a.x - b.x) ** 2 + (a.y - b.y) ** 2`.

**Answer**:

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

:::try[🧪 Try it]
Define a `Color` Enum and walk through all its options with `for c in Color: print(c.name, c.value)`.
:::

:::quiz[🧠 Quiz 3-3]
**1. What does `Color.RED.value` return?**
- [x] The value corresponding to `RED` (for example `"red"`)
- [ ] The name `"RED"`
- [ ] 0

**2. How does `NamedTuple` relate to a plain `tuple`?**
- [x] You can use field names and you can also use indexes
- [ ] They are completely unrelated
- [ ] A NamedTuple can be modified

**3. What is `Literal["up", "down"]` for?**
- [x] Restricting a type hint to just these two strings
- [ ] Creating a list of strings
- [ ] Defining an enum class
:::

## 3-4 A short introduction to Protocol and generics

### Protocol: type checking for duck typing

Python has a famous saying: “If it walks like a duck and quacks like a duck, it is a duck.” `Protocol` lets the type checker understand this too:

```python
from typing import Protocol

class HasArea(Protocol):
    def area(self) -> float: ...

def print_area(shape: HasArea) -> None:
    print(f"Area: {shape.area()}")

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

print_area(Circle(2))     # Area: 12.56636
print_area(Square(3))     # Area: 9
```

Neither `Circle` nor `Square` inherits from `HasArea`, but as long as they have an `area()` method, the type checker considers them to “satisfy” the Protocol.

### TypeVar: generic functions

```python
from typing import TypeVar

T = TypeVar("T")

def first(items: list[T]) -> T:
    return items[0]

print(first([1, 2, 3]))       # 1
print(first(["a", "b"]))      # a
```

`T` stands for “some type” — pass `list[int]` and you get `int` back; pass `list[str]` and you get `str`. The program actually prints `1` and `a`; a type checker infers `T` as `int` and `str` respectively from the arguments (these are static types, not printed output).

### A few practical suggestions

- Python 3.9+ lets you use lowercase `list[int]` and `dict[str, int]` directly; you no longer need to import `List` and `Dict` from `typing`. Union syntax such as `X | None` requires Python 3.10+ (on 3.9, use `from __future__ import annotations` or `Optional`).
- `from __future__ import annotations` turns annotations into strings, avoiding circular-import problems.
- Large projects can use `mypy --strict` or `pyright` as part of CI.

:::tip[💡 Tip]
When you're not sure whether to use an abstract base class (ABC) or a Protocol: **a Protocol does not require changing the class being checked**, which is the friendliest option for existing code.
:::

:::warning[⚠️ Common mistake]
`Protocol` only affects “static type checking”; at run time Python does **not** verify whether an object satisfies a Protocol.
:::

:::example[📝 Example 1: A printable Protocol]
**Question**: Define a `Printable` Protocol (with `to_text(self) -> str`); write a `show(obj: Printable)` that prints `obj.to_text()`.

**Steps**:

1. `class Printable(Protocol): def to_text(self) -> str: ...`.
2. Inside `show(obj)`, `print(obj.to_text())`.
3. Define a `Book` class with `to_text` and test it.

**Answer**:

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
        return f"“{self.title}”"

show(Book("Python Advanced"))     # “Python Advanced”
```
:::

:::example[📝 Example 2: A generic last function]
**Question**: Write a generic function `last(items: list[T]) -> T | None` that returns the last element of a list, or `None` for an empty list.

**Steps**:

1. `T = TypeVar("T")`.
2. `if not items: return None`.
3. `return items[-1]`.

**Answer**:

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

:::try[🧪 Try it]
Check your code with `python -m mypy --strict` and see which type warnings appear.
:::

:::challenge[🔥 Challenge]
Combine everything in this chapter: define a `Priority` `Enum` (LOW / MEDIUM / HIGH), define a `Task` `@dataclass` (title, priority, done defaulting to False), write a `TaskList` class with `add()` and `pending()` methods, and add type hints everywhere.
:::

:::key[🔑 Glossary]
**Type hint**: `x: int`, `-> str`. **“or None”**: `str | None`. **`Callable`**: the type of a function. **`dataclass`**: a class whose methods such as `__init__` are generated automatically. **`field(default_factory=...)`**: a mutable default value. **`frozen=True`**: an immutable dataclass. **`Enum`**: enumeration. **`NamedTuple`**: a tuple with names. **`Protocol`**: structural typing (duck typing). **`TypeVar`**: generics.
:::

:::quiz[🧠 Quiz 3-4]
**1. What is `Protocol` for?**
- [x] Defining a type where “anything with these methods qualifies”
- [ ] Encrypting data
- [ ] Making the program faster

**2. Where do you use `T = TypeVar("T")`?**
- [x] As the type parameter of a generic function or class
- [ ] A global variable
- [ ] A loop counter

**3. Does a Protocol check objects at run time?**
- [x] No — it is only for type checkers
- [ ] Yes — it raises an error on violation
- [ ] Only `isinstance` uses it
:::

:::tip[💡 Tip]
To turn a dataclass into a dictionary, use `dataclasses.asdict(obj)`; to make a copy with a small change, use `dataclasses.replace(obj, age=18)`.
:::

:::exam[🏆 Chapter 3 test]
**1. What does `def f(x: int) -> str:` do?**
- [x] It annotates the types of the parameter and the return value
- [ ] It forces x to be an int
- [ ] It converts x to a str

**2. What does `dict[str, int]` mean?**
- [x] A dictionary whose keys are str and values are int
- [ ] A dictionary of two strs
- [ ] A dictionary of length 2

**3. What does `int | None` mean?**
- [x] It may be an int or None
- [ ] An integer multiplied by None
- [ ] It must be an int

**4. Which tool gives warnings based on type hints?**
- [x] mypy
- [ ] pip
- [ ] logging

**5. Which method does `@dataclass` NOT generate automatically?**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**6. How should a mutable default value be written?**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= None`

**7. What is the effect of `@dataclass(frozen=True)`?**
- [x] Attributes cannot be changed after creation
- [ ] Objects cannot be compared
- [ ] It sorts automatically

**8. To represent “a fixed set of options (red, green, blue)”, which is most suitable?**
- [x] `Enum`
- [ ] `int`
- [ ] `list`

**9. What is the result of `Color.RED == "red"`?**
- [x] False
- [ ] True
- [ ] An error

**10. Which one is “immutable” and can be accessed by field name?**
- [x] `NamedTuple`
- [ ] `list`
- [ ] `dict`

**11. What is `Literal["up", "down"]` used for?**
- [x] Type hints
- [ ] Run-time checking
- [ ] Creating a list

**12. Which software design concept does `Protocol` correspond to?**
- [x] Duck typing
- [ ] Inheritance
- [ ] Encapsulation
:::
