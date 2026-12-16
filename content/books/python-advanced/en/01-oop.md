---
title: 'Classes and Objects: Tying Data and Behaviour Together'
order: 1
level: 3
minutes: 28
summary: 'Build your own types with class: attributes, methods, encapsulation, inheritance, special methods, dataclass — and finally a library management system.'
---

:::note[📌 Key points]
As programs get bigger, tying “related data” and “the functions that operate on that data” together makes them easier to maintain. This is object-oriented programming (OOP). This chapter goes from the basic syntax of classes all the way to inheritance, special methods, dataclass and a small project.
:::

## 1-1 From class to object

A **class** is a blueprint; an **object** (also called an **instance**) is something built from that blueprint.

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

A few key words:

- `class Book:` defines a class named `Book`.
- `__init__` is the **constructor**: it runs automatically every time you create an object, to set up the initial **attributes**.
- `self` means “this object itself”. `self.title = title` means: set this object's `title` attribute to the `title` passed in.
- `def summary(self):` is a **method**: a function that belongs to the class.

You can create many objects, each with its own data:

```python
b1 = Book("Python from Scratch", 320)
b2 = Book("Algorithms 101", 280)
print(b1.title, b2.title)
```

:::tip[💡 Tip]
Name attributes the same as the `__init__` parameters where possible, e.g. `self.name = name`. Then readers understand at a glance.
:::

:::warning[⚠️ Common mistake]
Forgetting `self`: `def summary():` fails (`TypeError: summary() takes 0 positional arguments but 1 was given`; in Python 3.10+ the message includes the class name, e.g. `Book.summary() takes 0 positional arguments but 1 was given`). A method's first parameter is usually `self` (`@classmethod` receives the class as `cls`, and `@staticmethod` receives no automatically passed parameter).
:::

:::example[📝 Example 1: Create a point]
**Question**: Write a `Point` class with two attributes `x` and `y`, and a method that returns a `(x, y)` string.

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

:::example[📝 Example 2: Students and pass/fail]
**Question**: Write a `Student` class with two attributes `name` and `score`, and an `is_pass()` method (returns `True` when the score is 60 or more). Create two students and print the results.

**Steps**:

1. `__init__` stores `name` and `score`.
2. `is_pass(self)` returns `self.score >= 60`.
3. Create two objects and call the method.

**Answer**:

```python
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score

    def is_pass(self):
        return self.score >= 60

s1 = Student("Ming", 85)
s2 = Student("Mei", 45)
print(s1.name, s1.is_pass())   # Ming True
print(s2.name, s2.is_pass())   # Mei False
```
:::

:::quiz[🧠 Quiz 1-1]
**1. What does `self` represent?**
- [x] This object itself
- [ ] The name of the class
- [ ] The variable on the previous line

**2. When does `__init__` run?**
- [x] Every time a new object is created
- [ ] Only when `print` is called
- [ ] When the program ends

**3. How many objects can one class create?**
- [x] As many as you like
- [ ] Only one
- [ ] At most two

**4. In `b = Book("Python from Scratch", 320)`, what is `b`?**
- [x] An instance (object) of the `Book` class
- [ ] A method
- [ ] An attribute
:::

## 1-2 Encapsulation, inheritance and special methods

### Inheritance

Let a new class “reuse” another class's attributes and methods:

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb
```

- `EBook` is a **subclass** of `Book`; `Book` is the **superclass**.
- `super().__init__(...)` calls the superclass's constructor.

### Special methods (dunder methods)

Methods wrapped in double underscores are Python's “magic methods”; they let your objects use built-in syntax:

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

- `__repr__`: the string representation for developers, used by `repr()`, the interactive prompt and debugging; `print()` prefers `__str__` and only falls back to `__repr__` when `__str__` is not defined (which is why `print(Point(1, 2))` in the example above prints `Point(1, 2)`).
- `__eq__`: defines the behaviour of `==`.

### Encapsulation and `@property`

In Python, “private” attributes by convention start with one underscore (`self._balance`). To read and write them safely, you can use `@property`:

```python
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance
```

:::tip[💡 Tip]
If a class only exists to hold data (like `Point(x, y)`), start with `@dataclass`:

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int
```

It automatically generates `__init__`, `__repr__` and `__eq__` for you.
:::

:::warning[⚠️ Common mistake]
If you forget to call `super().__init__(...)` in a subclass's `__init__`, the superclass's attributes are never initialised, and using them later raises `AttributeError`.
:::

:::example[📝 Example 1: Bank account]
**Question**: Create an `Account` class with `deposit(amount)` and `withdraw(amount)` methods; do not deduct anything when the balance is insufficient.

**Steps**:

1. `__init__` sets `self._balance = 0`.
2. `deposit` adds the amount to the balance.
3. `withdraw` first checks whether the balance is enough.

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

:::example[📝 Example 2: E-book]
**Question**: `Book` has `title` and `pages`. Write a subclass `EBook(Book)` that adds a `size_mb` attribute and overrides `summary()` to include the file size.

**Steps**:

1. `EBook.__init__` first calls `super().__init__(title, pages)`.
2. Then sets `self.size_mb = size_mb`.
3. Override `summary()`: use `super().summary()` and add the file size.

**Answer**:

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb

    def summary(self):
        return f"{super().summary()} ({self.size_mb} MB)"

e = EBook("Python from Scratch", 320, 5.2)
print(e.summary())   # Python from Scratch — 320 pages (5.2 MB)
```
:::

:::try[🧪 Try it]
Add `__repr__` to `Book` so that `print(book)` outputs something like `Book('Python from Scratch', 320)`.
:::

:::quiz[🧠 Quiz 1-2]
**1. What does `class EBook(Book):` mean?**
- [x] EBook inherits from Book
- [ ] Book inherits from EBook
- [ ] EBook and Book are unrelated

**2. Which method defines the behaviour of `==`?**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`

**3. To call the superclass constructor from a subclass's `__init__`, what do you write?**
- [x] `super().__init__(...)`
- [ ] `self.__init__(...)`
- [ ] `parent().__init__(...)`

**4. What does an attribute starting with one underscore (like `self._balance`) mean?**
- [x] By convention it means “for internal use”; outsiders should not change it directly
- [ ] Python forbids outside access
- [ ] It is always a constant
:::

## 1-3 More special methods and operator overloading

The previous section looked at `__repr__` and `__eq__`. Many operators and built-in functions in Python correspond to special methods (dunder methods); the common ones are:

| What you write | What Python calls |
| --- | --- |
| `print(obj)` | `obj.__str__()` or `obj.__repr__()` |
| `len(obj)` | `obj.__len__()` |
| `a + b` | `a.__add__(b)` |
| `a == b` | `a.__eq__(b)` |
| `a < b` | `a.__lt__(b)` |
| `obj[i]` | `obj.__getitem__(i)` |
| `x in obj` | `obj.__contains__(x)` |
| `with obj:` | `obj.__enter__()`, `obj.__exit__()` |

### `__str__` and `__repr__`

- `__repr__`: for **developers**, usually shown in interactive mode and while debugging.
- `__str__`: for **users**; `print()` and `str()` prefer it.

```python
class Book:
    def __init__(self, title):
        self.title = title

    def __repr__(self):
        return f"Book({self.title!r})"

    def __str__(self):
        return f"“{self.title}”"

b = Book("Python from Scratch")
print(b)          # “Python from Scratch”  ← uses __str__
print(repr(b))    # Book('Python from Scratch') ← uses __repr__
```

### Operator overloading: make `+` meaningful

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

:::tip[💡 Tip]
Write the output of `repr()` so that it “looks like valid Python code” — for example `Vector(1, 2)`. That is especially handy when debugging.
:::

:::warning[⚠️ Common mistake]
Methods such as `__repr__` and `__add__` must `return` a value; they cannot only `print`. `__len__` must return a non-negative integer, otherwise it raises an error.
:::

:::example[📝 Example 1: Adding money]
**Question**: Write a `Money` class (with an `amount` attribute) that supports `+` (addition) and `==` (comparing amounts).

**Steps**:

1. Define `__init__` to store `amount`.
2. Define `__add__`: return a new `Money(self.amount + other.amount)`.
3. Define `__eq__` to compare the amounts.
4. Define `__repr__` so it prints nicely.

**Answer**:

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

:::example[📝 Example 2: An indexable bookshelf]
**Question**: Write a `Shelf` class that holds a list; support `len(shelf)` and `shelf[0]`.

**Steps**:

1. `__init__` stores `self.books`.
2. `__len__` returns `len(self.books)`.
3. `__getitem__` returns `self.books[index]`.

**Answer**:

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

:::try[🧪 Try it]
Add `__eq__` to `Vector` so that `Vector(1, 2) == Vector(1, 2)` gives `True`.
:::

:::quiz[🧠 Quiz 1-3]
**1. Which special method does `len(obj)` call?**
- [x] `__len__`
- [ ] `__size__`
- [ ] `__count__`

**2. Which method of `a` does `a + b` call?**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__sum__`

**3. Which method does `print(obj)` prefer?**
- [x] `__str__`
- [ ] `__repr__`
- [ ] `__print__`

**4. Which method does `obj[i]` call?**
- [x] `__getitem__`
- [ ] `__index__`
- [ ] `__get__`
:::

## 1-4 Class variables, staticmethod / classmethod and dataclass

### Class variables and instance variables

- **Instance variable**: one copy per object (set with `self.xxx` in `__init__`).
- **Class variable**: one shared copy for all objects (written directly in the class).

```python
class Dog:
    species = "Canis familiaris"     # class variable

    def __init__(self, name):
        self.name = name             # instance variable

    @classmethod
    def from_dict(cls, data):        # takes the class as its first parameter
        return cls(data["name"])

    @staticmethod
    def bark():                      # needs neither self nor cls
        return "Woof!"

d = Dog("Rex")
print(d.name, d.species)          # Rex Canis familiaris
print(Dog.bark())                 # Woof!
d2 = Dog.from_dict({"name": "Snowy"})
print(d2.name)                    # Snowy
```

### classmethod vs staticmethod

| Form | First parameter | Purpose |
| --- | --- | --- |
| Ordinary method | `self` | Operate on this object |
| `@classmethod` | `cls` (the class itself) | An alternative way to create objects (factory) |
| `@staticmethod` | none | A utility function related to the class that does not need object data |

### dataclass: generate the common methods automatically

```python
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    score: int = 0

s = Student("Ming", 85)
print(s)          # Student(name='Ming', score=85)
print(s == Student("Ming", 85))   # True
```

- Automatically generates `__init__`, `__repr__` and `__eq__`.
- Fields can be given default values.
- `@dataclass(frozen=True)` can make objects unchangeable (like a tuple).

:::tip[💡 Tip]
Use `@dataclass` for classes that “just hold data”; only write a class by hand when it “has behaviour and logic”. That cuts the code in half.
:::

:::warning[⚠️ Common mistake]
Putting a mutable default value in a dataclass field (e.g. `items: list = []`) raises an error; use `field(default_factory=list)` instead.
:::

:::example[📝 Example 1: A book as a dataclass]
**Question**: Define `Book` with `@dataclass`, with the fields `title` (string), `pages` (integer) and `author` (default `"Anonymous"`). Create a book and print it.

**Steps**:

1. `from dataclasses import dataclass`.
2. Write `@dataclass` on the class.
3. Write the field names and types.
4. Create the object and `print` it.

**Answer**:

```python
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    pages: int
    author: str = "Anonymous"

b = Book("Python from Scratch", 320, "BitStudy")
print(b)   # Book(title='Python from Scratch', pages=320, author='BitStudy')
```
:::

:::example[📝 Example 2: Create an object with classmethod]
**Question**: `Person` has `name` and `age`. Add a classmethod `from_birth_year(cls, name, birth_year)` that works out the age using this year, 2026.

**Steps**:

1. Define `@classmethod`.
2. The first parameter is `cls`.
3. Compute `2026 - birth_year` and `return cls(name, age)`.

**Answer**:

```python
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    @classmethod
    def from_birth_year(cls, name, birth_year):
        return cls(name, 2026 - birth_year)

p = Person.from_birth_year("Ming", 2010)
print(p.name, p.age)     # Ming 16
```
:::

:::try[🧪 Try it]
Change the `Student` dataclass to `@dataclass(frozen=True)`, try to change `s.score = 100`, and see what happens.
:::

:::quiz[🧠 Quiz 1-4]
**1. What is the difference between a class variable and an instance variable?**
- [x] A class variable is shared by all objects; an instance variable has one copy per object
- [ ] They are completely the same
- [ ] A class variable cannot be changed

**2. What is the first parameter of `@classmethod`?**
- [x] `cls`
- [ ] `self`
- [ ] `static`

**3. Which methods does `@dataclass` generate automatically?**
- [x] `__init__`, `__repr__`, `__eq__`
- [ ] `__add__`, `__len__`
- [ ] Only `__init__`

**4. Which kind of method needs neither `self` nor `cls`?**
- [x] `@staticmethod`
- [ ] `@classmethod`
- [ ] an ordinary method
:::

## 1-5 Putting it all together: a library management system

Use everything you learned in this chapter to write a small library management system:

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
lib.add(Book("Python from Scratch", "BitStudy"))
lib.add(Book("Algorithms 101", "BitStudy"))

print(len(lib))             # 2
print(lib[0].title)         # Python from Scratch
print(lib.find("Python"))   # [Book('Python from Scratch', 'BitStudy')]
```

This small system uses: `__init__`, methods, `__repr__`, `__len__`, `__getitem__`, and the combination of “an object of one class holding objects of another class”.

:::tip[💡 Tip]
When designing a class, first ask “What data does this thing have? What does it do?” Data becomes attributes, actions become methods. Do not use OOP just for the sake of using OOP.
:::

:::example[📝 Example 1: Add a borrow feature]
**Question**: Add a `borrowed` attribute to `Book` (default `False`); add a `borrow(title)` method to `Library` that finds the book and lends it out (`borrowed = True`) and returns `True`, or returns `False` if it is not found.

**Steps**:

1. Add `self.borrowed = False` to `Book.__init__`.
2. `Library.borrow` walks `self.books`.
3. Found a book with the same title → set `b.borrowed = True`, return `True`.
4. Nothing found → return `False`.

**Answer**:

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.borrowed = False

class Library:
    # ...omitted (same __init__ and add as above)...

    def borrow(self, title):
        for b in self.books:
            if b.title == title:
                b.borrowed = True
                return True
        return False
```
:::

:::example[📝 Example 2: Count books by author]
**Question**: Add a `count_by_author()` method to `Library` that returns a dict of “author → number of books”.

**Steps**:

1. Prepare an empty dict `counts = {}`.
2. Walk `self.books` and count with `counts.get(b.author, 0) + 1`.
3. Return the dict.

**Answer**:

```python
def count_by_author(self):
    counts = {}
    for b in self.books:
        counts[b.author] = counts.get(b.author, 0) + 1
    return counts

# lib.count_by_author() → {'BitStudy': 2}
```
:::

:::try[🧪 Try it]
Write a `__contains__` method for `Library` so that `"Python" in lib` checks whether a book title contains that text.
:::

:::challenge[🔥 Challenge]
Write a `Vector` class that supports vector addition (`__add__`), length (`__len__`) and equality comparison (`__eq__`), plus a `__mul__` for “vector × number” scalar multiplication.
:::

:::key[🔑 Glossary]
**Class**: the blueprint. **Object / instance**: something built from the blueprint. **Attribute**: data inside the object. **Method**: an operation inside the object. **Inheritance**: reusing another class. **`__repr__`, `__eq__`, `__len__`**: let objects support `print`, `==` and `len()`. **Class variable**: shared by all objects. **`@classmethod` / `@staticmethod`**: class-level methods. **dataclass**: a class that generates `__init__`, `__repr__` and `__eq__` automatically.
:::

:::quiz[🧠 Quiz 1-5]
**1. `Library` holds `self.books = []`. What kind of relationship is this?**
- [x] A Library object “contains” Book objects (composition)
- [ ] Inheritance
- [ ] Polymorphism

**2. What does `__getitem__` let an object do?**
- [x] Get a value with `obj[i]`
- [ ] Get the length with `len(obj)`
- [ ] Print with `print(obj)`

**3. What is `self.books.append(book)` inside `Library.add()` doing?**
- [x] Adding a book to this library's list
- [ ] Creating a new Library
- [ ] Deleting a book
:::

:::tip[💡 Tip]
To make two objects comparable, you don't have to write the whole set of `__lt__`, `__le__`, and so on — add `@functools.total_ordering` to the class and implement only `__eq__` and `__lt__`.
:::

:::exam[🏆 Chapter 1 test]
**1. What is the correct way to create an object? (`Book`'s constructor takes two arguments, `title` and `pages`)**
- [x] `b = Book("Python from Scratch", 320)`
- [ ] `b = Book.new("Python from Scratch", 320)`
- [ ] `b = new Book("Python from Scratch", 320)`

**2. What does `self.title = title` do?**
- [x] Sets this object's title attribute
- [ ] Sets a class variable
- [ ] Prints the title

**3. A method's first parameter is usually?**
- [x] `self`
- [ ] `this`
- [ ] `object`

**4. What is `super().__init__(...)` used for?**
- [x] Calling the superclass's constructor
- [ ] Creating a new object
- [ ] Deleting an object

**5. What mainly uses the thing `__repr__` returns?**
- [x] `repr()`, the interactive prompt and debugging (`print()` prefers `__str__`)
- [ ] A calculator
- [ ] Only `==`

**6. Which approach correctly makes `Point(1, 2) == Point(1, 2)` return True?**
- [x] Defining `__eq__` to compare the coordinates
- [ ] Defining `__init__`
- [ ] Defining `__repr__`

**7. Which method does `len(obj)` call?**
- [x] `__len__`
- [ ] `__getitem__`
- [ ] `__str__`

**8. Which method of `obj` does `obj + other` call?**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__concat__`

**9. A method defined with `@staticmethod`?**
- [x] Needs neither `self` nor `cls`
- [ ] Must have `self`
- [ ] Must have `cls`

**10. Which method does `@dataclass` NOT generate automatically?**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**11. A subclass wants to call a superclass method — what should it use?**
- [x] `super()`
- [ ] `parent()`
- [ ] `base()`

**12. Which of the following is a “class variable”?**
- [x] Written in the class, shared by all objects
- [ ] Written in `__init__`, set with `self`
- [ ] A local variable inside a function
:::
