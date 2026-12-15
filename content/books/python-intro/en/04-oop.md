---
title: 'Classes & Objects: Bundling Data with Behaviour'
order: 4
level: 3
minutes: 24
summary: 'Build your own types with class: attributes, methods, encapsulation, inheritance and dunder methods.'
---

:::note[📌 Key points]
As programs grow, keeping related data and the functions that work on it together makes code easier to maintain. That is object-oriented programming (OOP).
:::

## 4-1 From class to object

A **class** is a blueprint; an **object** (or **instance**) is something built from that blueprint.

```python
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def summary(self):
        return f"{self.title} — {self.pages} pages"

book = Book("Python from Scratch", 320)
print(book.title)      # Python from Scratch
print(book.summary())  # Python from Scratch — 320 pages
```

Key pieces:

- `class Book:` defines a class named `Book`.
- `__init__` is the **constructor**: it runs automatically whenever you create an object and sets up its initial **attributes**.
- `self` means “this object itself”. `self.title = title` sets this object's `title` attribute to the argument you passed in.
- `def summary(self):` is a **method**: a function that belongs to the class.

You can create as many objects as you like, each with its own data:

```python
b1 = Book("Python from Scratch", 320)
b2 = Book("Algorithms 101", 280)
print(b1.title, b2.title)
```

:::tip[💡 Tip]
Name attributes the same as the `__init__` parameters, e.g. `self.name = name`. Readers will understand it instantly.
:::

:::warning[⚠️ Common mistake]
Forgetting `self`: `def summary():` fails with `TypeError: summary() takes 0 positional arguments but 1 was given`. The first parameter of a method is always `self`.
:::

:::example[📝 Example 1: A Point class]
**Question**: Write a `Point` class with `x` and `y` attributes and a method that returns a `(x, y)` string.

**Steps**:

1. Define `__init__(self, x, y)` to store the coordinates.
2. Define `show(self)` that returns a string.
3. Create an object and call the method.

**Answer**:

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

:::quiz[🧠 Quiz 4-1]
**1. What does `self` refer to?**
- [x] This object itself
- [ ] The name of the class
- [ ] The variable on the previous line

**2. When does `__init__` run?**
- [x] Every time a new object is created
- [ ] Only when `print` is called
- [ ] When the program ends
:::

## 4-2 Encapsulation, inheritance and dunder methods

### Inheritance

A new class can “take over” the attributes and methods of another:

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb
```

- `EBook` is a **subclass** of `Book`; `Book` is its **superclass**.
- `super().__init__(...)` calls the parent constructor.

### Dunder methods

Methods wrapped in double underscores are Python's “magic methods”. They let your objects work with built-in syntax:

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

- `__repr__`: the string representation for developers, used by `print`.
- `__eq__`: defines what `==` does.

### Encapsulation and `@property`

By convention, “private” attributes start with one underscore (`self._balance`). To control access, use `@property`:

```python
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance
```

:::tip[💡 Tip]
If a class only holds data (like `Point(x, y)`), start with `@dataclass`:

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int
```

It writes `__init__`, `__repr__` and `__eq__` for you.
:::

:::warning[⚠️ Common mistake]
If a subclass's `__init__` forgets to call `super().__init__(...)`, the parent's attributes are never initialised and you get `AttributeError` later.
:::

:::example[📝 Example 2: Bank account]
**Question**: Write an `Account` class with `deposit(amount)` and `withdraw(amount)`. Do not allow withdrawing more than the balance.

**Steps**:

1. `__init__` sets `self._balance = 0`.
2. `deposit` adds to the balance.
3. `withdraw` checks the balance first.

**Answer**:

```python
class Account:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            print("Insufficient funds")
            return
        self._balance -= amount

a = Account()
a.deposit(100)
a.withdraw(30)
print(a._balance)   # 70
```
:::

:::try[🧪 Try it]
Add `__repr__` to `Book` so that `print(book)` shows something like `Book('Python from Scratch', 320)`.
:::

:::challenge[🔥 Challenge]
Write a `Vector` class supporting addition (`__add__`), length (`__len__`) and equality (`__eq__`).
:::

:::key[🔑 Glossary]
**Class**: the blueprint. **Object / instance**: built from the blueprint. **Attribute**: data on the object. **Method**: an operation on the object. **Inheritance**: reusing another class. **`__repr__`, `__eq__`**: make objects work with `print` and `==`.
:::

:::quiz[🧠 Quiz 4-2]
**1. What does `class EBook(Book):` mean?**
- [x] EBook inherits from Book
- [ ] Book inherits from EBook
- [ ] EBook and Book are unrelated

**2. Which method defines the behaviour of `==`?**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`
:::

:::exam[🏆 Chapter 4 test]
**1. Which is the correct way to create an object? (`Book` takes one `title` argument.)**
- [x] `b = Book("Python from Scratch")`
- [ ] `b = Book.new("Python from Scratch")`
- [ ] `b = new Book("Python from Scratch")`

**2. What does `self.title = title` do?**
- [x] Sets this object's title attribute
- [ ] Sets a class-level variable
- [ ] Prints the title

**3. A method's first parameter is usually…**
- [x] `self`
- [ ] `this`
- [ ] `object`

**4. `super().__init__(...)` is used to…**
- [x] call the parent constructor
- [ ] create a new object
- [ ] delete an object

**5. Who uses what `__repr__` returns?**
- [x] `print` and debuggers when showing the object
- [ ] A calculator
- [ ] Only `==`

**6. Which makes `Point(1, 2) == Point(1, 2)` return True?**
- [x] Defining `__eq__` to compare coordinates
- [ ] Defining `__init__`
- [ ] Defining `__repr__`
:::
