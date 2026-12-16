---
title: 'Functions: Breaking Your Program into Small Pieces'
order: 6
level: 2
minutes: 22
summary: 'Define functions with def, pass in arguments, return results, and get to know default arguments, *args, scope and recursion.'
---

:::note[📌 Key points]
As programs get longer, wrapping repeated code in a **function** makes the program easier to read, easier to change and easier to test. This chapter goes from the most basic definition and call all the way to default arguments, flexible arguments and recursion.
:::

## 6-1 Defining and calling functions

A **function** is a named piece of code: write it once, call it many times.

```python
def say_hello():
    print("Hello!")

say_hello()     # Hello!
say_hello()     # Hello!
```

- `def` is the keyword that “defines a function”.
- After the function name you need parentheses `()` and a colon `:`.
- The code inside the function must be indented.
- To use it, write the function name followed by parentheses: `say_hello()`.

### Parameters: sending data into a function

```python
def greet(name):
    print(f"Hello, {name}!")

greet("Ming")     # Hello, Ming!
greet("Mei")      # Hello, Mei!
```

The `name` inside the parentheses at definition time is called a **parameter**; the `"Ming"` passed in at call time is called an **argument**.

### return: sending the result back

`print` only shows something on the screen; **`return`** is what hands the result back to the caller:

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)        # 7
print(add(10, 20))   # 30
```

A function without `return` actually returns `None` (meaning “nothing”).

### The difference between print and return

```python
def add_print(a, b):
    print(a + b)     # only prints

def add_return(a, b):
    return a + b     # hands the value back

x = add_print(2, 3)    # the screen shows 5, but x is None
y = add_return(2, 3)   # y is 5
```

If you want to use the result in a calculation, use `return`.

### Returning multiple values

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([3, 7, 2, 9])
print(low, high)     # 2 9
```

Python actually returns a **tuple**, which is then “unpacked” into two variables.

:::tip[💡 Tip]
Name functions with “verb + noun” (e.g. `calculate_area`, `get_average`) so that readers know at a glance what they do.
:::

:::warning[⚠️ Common mistake]
There are two common slips when using a function's return value: first, not catching the return value — writing only `add(3, 4)` does call the function, but the result is neither stored nor printed; write `result = add(3, 4)` or `print(add(3, 4))`. Second, forgetting the parentheses when calling — writing `add` only gives you the function itself, and it does not run.
:::

:::example[📝 Example 1: Area of a circle]
**Question**: Write a `circle_area(r)` function that returns the area of a circle (π = 3.14159).

**Steps**:

1. Define the function with `def circle_area(r):`.
2. Compute `3.14159 * r ** 2`.
3. Return the result with `return`.

**Answer**:

```python
def circle_area(r):
    return 3.14159 * r ** 2

print(circle_area(3))     # 28.27431
```
:::

:::example[📝 Example 2: Maximum and minimum]
**Question**: Write a `min_max(numbers)` function that returns the smallest and largest values in a list.

**Steps**:

1. Use the built-in `min()` and `max()`.
2. Return two values at once with `return`.
3. Receive them with two variables when calling.

**Answer**:

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([5, 2, 9, 1])
print(low, high)     # 1 9
```
:::

:::try[🧪 Try it]
Write an `is_even(n)` function that returns `True` or `False`, then test it with `print(is_even(4))`.
:::

:::quiz[🧠 Quiz 6-1]
**1. What is `def` used for?**
- [x] Defining a function
- [ ] Calling a function
- [ ] Deleting a function

**2. What does a function without `return` return?**
- [x] `None`
- [ ] `0`
- [ ] An error

**3. With `def double(x): return x * 2`, calling `double(5)` gives?**
- [x] 10
- [ ] 5
- [ ] `x * 2`

**4. Which line calls a function?**
- [x] `greet("Ming")`
- [ ] `def greet(name):`
- [ ] `greet = "Ming"`
:::

## 6-2 Default arguments, keyword arguments and flexible arguments

### Default arguments: use the default when nothing is passed

```python
def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")

greet("Ming")                    # Hello, Ming!
greet("Ming", "Good morning")    # Good morning, Ming!
```

A parameter with a default value must come **last**:

```python
# ❌ Syntax error: a parameter without a default cannot come after one with a default
def bad(a=1, b):
    ...
```

### Keyword arguments: specify values by name

When calling, use the form “name=value”; then the order does not matter and the code is easier to read:

```python
def create_user(name, age, city="Taipei"):
    print(f"{name}, age {age}, lives in {city}")

create_user("Ming", 15)
create_user(name="Mei", age=16, city="Kaohsiung")
```

### *args: accept any number of positional arguments

```python
def total(*numbers):
    print(numbers)        # (1, 2, 3)  ← it is a tuple
    return sum(numbers)

print(total(1, 2, 3))     # 6
print(total(10, 20))      # 30
```

### **kwargs: accept any number of keyword arguments

```python
def show_info(**info):
    for key, value in info.items():
        print(f"{key}: {value}")

show_info(name="Ming", age=15)
# name: Ming
# age: 15
```

`info.items()` gives you both the keys and the values (`info` is a dict, covered in detail in Chapter 7); just follow along for now.

### Unpacking: split a list or dict into arguments

```python
def add(a, b):
    return a + b

nums = [3, 4]
print(add(*nums))         # 7 (same as add(3, 4))
```

:::tip[💡 Tip]
When a function has many parameters, calling it with keyword arguments (`create_user(name="Ming", age=15)`) helps you avoid mixing up the order, and the code is easier to read too.
:::

:::warning[⚠️ Common mistake]
`*args` receives a **tuple**, and `**kwargs` receives a **dict**. Inside the function you can work with them like ordinary tuples / dicts.
:::

:::example[📝 Example 1: Computing an average]
**Question**: Write an `average(*scores)` function that can accept any number of scores and return their average.

**Steps**:

1. Use `*scores` to collect all the scores (a tuple).
2. `sum(scores) / len(scores)`.
3. Return the result.

**Answer**:

```python
def average(*scores):
    if len(scores) == 0:
        return 0
    return sum(scores) / len(scores)

print(average(80, 90, 100))     # 90.0
print(average(60, 70))          # 65.0
```
:::

:::example[📝 Example 2: Personal profile card]
**Question**: Write a `card(**info)` function that prints any number of “field → value” pairs as a card.

**Steps**:

1. Use `**info` to collect all the keyword arguments (a dict).
2. Walk them with `for key, value in info.items()`.
3. Print each line.

**Answer**:

```python
def card(**info):
    print("=== Profile card ===")
    for key, value in info.items():
        print(f"{key}: {value}")

card(name="Ming", age=15, city="Taipei")
```
:::

:::try[🧪 Try it]
Modify the `greet` function to add a third parameter with a default value, `times=1`, so that it can print the greeting several times.
:::

:::quiz[🧠 Quiz 6-2]
**1. In `def f(a, b=2):`, what is `b`?**
- [x] A parameter with a default value
- [ ] A required parameter
- [ ] A keyword

**2. In `def f(*args):`, what type is `args`?**
- [x] tuple
- [ ] list
- [ ] dict

**3. In `def f(**kwargs):`, what type is `kwargs`?**
- [x] dict
- [ ] tuple
- [ ] list

**4. Calling `greet(greeting="Good morning", name="Ming")` — what is this style called?**
- [x] Keyword arguments
- [ ] Positional arguments
- [ ] Default arguments
:::

## 6-3 Scope and the mutable-object trap

### Local variables and global variables

A variable newly created inside a function lives only inside the function; it is called a **local variable**. A variable outside a function is a **global variable**.

```python
x = 10            # global

def show():
    x = 5         # this is a new local variable; it does not affect the x outside
    print(x)      # 5

show()
print(x)          # 10
```

If you want to modify a global variable inside a function, you must declare it with `global` — but this is usually not recommended, because it makes the program harder to follow:

```python
count = 0

def increase():
    global count
    count += 1

increase()
print(count)      # 1
```

**A better way**: pass the value in as an argument and `return` the result out.

If you define an inner function inside another function and the inner function needs to modify a local variable of the outer function, declare it with `nonlocal`: `global` refers to the outermost global variable, while `nonlocal` refers to a local variable of the enclosing function. Example 1 below uses this.

### The trap of a mutable object as a default argument

```python
# ❌ Dangerous! This list is created only once and shared by all calls
def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))     # ['a']
print(add_item("b"))     # ['a', 'b']  ← not ['b']!
```

The correct way: use `None` as the default, then create a new list inside the function.

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

### Functions modify the mutable objects passed in

When a `list` or `dict` is passed into a function, modifying it inside the function **also changes the same object outside**:

```python
def add_score(scores, score):
    scores.append(score)

my_scores = [80, 90]
add_score(my_scores, 100)
print(my_scores)     # [80, 90, 100]
```

If you do not want to change the original, copy it first: `scores = scores.copy()`.

:::tip[💡 Tip]
Try not to let a function quietly modify data passed in from outside. When you need to change it, copy it first — or `return` the new result.
:::

:::warning[⚠️ Common mistake]
Writing `[]` or `{}` directly as a default argument is one of Python's most famous traps. Use `None` as the default instead.
:::

:::example[📝 Example 1: Counter]
**Question**: Write a `make_counter()` that returns a function which “adds 1 every time it is called”. Do not use `global`.

**Steps**:

1. Inside `make_counter`, create `count = 0`.
2. Define an inner function `increase()`, add `nonlocal count` (declaring that you are modifying the outer function's local variable), then `count += 1`.
3. Return `increase`.

**Answer**:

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

:::example[📝 Example 2: A safe default]
**Question**: Rewrite the function below so that each call does not share the same list:

```python
def add_item(item, items=[]):
    items.append(item)
    return items
```

**Steps**:

1. Change the default to `None`.
2. Inside the function, `if items is None: items = []`.
3. Then `append` and return.

**Answer**:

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

:::try[🧪 Try it]
Write a `double_all(numbers)` function that multiplies every number in the list by 2, and compare the two versions: “change the original list directly” and “return a new list”.
:::

:::quiz[🧠 Quiz 6-3]
**1. Inside a function, an `x` created with `x = 5` is?**
- [x] A local variable
- [ ] A global variable
- [ ] A constant

**2. Which version has the “shared default list” trap?**
- [x] `def f(x, items=[]):`
- [ ] `def f(x, items=None):`
- [ ] `def f(x, items=()):`

**3. If you pass a list into a function and `append` to it inside, the original list will?**
- [x] Also be changed
- [ ] Not be changed
- [ ] Be copied automatically
:::

## 6-4 Recursion and docstrings

### Recursion: a function calling itself

**Recursion** is when a function calls itself inside its own body. A recursive function must have two things:

1. **Base case**: when to stop.
2. **Recursive step**: moving closer to the base case.

```python
def factorial(n):
    if n == 0 or n == 1:      # base case
        return 1
    return n * factorial(n - 1)   # recursive step

print(factorial(5))    # 120
```

Tracing `factorial(3)`:

```text
factorial(3) = 3 * factorial(2)
             = 3 * 2 * factorial(1)
             = 3 * 2 * 1
             = 6
```

### Fibonacci numbers

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))     # 55
```

This version is very straightforward, but `fib(30)` is very slow (it computes the same things again and again). Once you learn about “caching” and a “loop version”, you can improve it.

### Recursion vs loops

Many problems can be solved with either a loop or recursion. Recursion reads more like a mathematical definition; loops are usually faster and less likely to blow up (Python's recursion depth is about 1000 levels by default).

### docstring: a function's manual

A string written on the first line of a function is a **docstring**, and you can view it with `help()`:

```python
def add(a, b):
    """Return the sum of a + b."""
    return a + b

help(add)
```

:::tip[💡 Tip]
When writing recursion, first check two things in your head: **When will it stop? Does every call get smaller?** Miss one and you may end up in infinite recursion (`RecursionError`).
:::

:::warning[⚠️ Common mistake]
Forgetting to write a base case, or a recursive call whose argument does not move toward the base case, produces `RecursionError: maximum recursion depth exceeded`.
:::

:::example[📝 Example 1: Recursive sum]
**Question**: Write a recursive function `total(n)` that returns 1 + 2 + … + n.

**Steps**:

1. Base case: return 0 when `n == 0`.
2. Recursive step: return `n + total(n - 1)`.
3. Test that `total(5)` should be 15.

**Answer**:

```python
def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(5))    # 15
```
:::

:::example[📝 Example 2: Greatest common divisor]
**Question**: Write a recursive `gcd(a, b)` using Euclid's algorithm.

**Steps**:

1. Base case: return `a` when `b == 0`.
2. Recursive step: return `gcd(b, a % b)`.

**Answer**:

```python
def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

print(gcd(12, 18))    # 6
```
:::

:::try[🧪 Try it]
Rewrite `factorial(n)` with a loop, then compare the two versions.
:::

:::challenge[🔥 Challenge]
Write a recursive function `count_down(n)` that counts down from n to 1 and finally prints `"Go!"`.
:::

:::key[🔑 Glossary]
**Function**: a named piece of code. **Parameter / argument**: the name at definition time / the value passed at call time. **`return`**: hands the result back to the caller. **Default argument**: the value used when nothing is passed. **`*args` / `**kwargs`**: collect multiple positional / keyword arguments. **Scope**: the region where a variable is valid. **Recursion**: a function calling itself. **docstring**: a function's explanation string.
:::

:::quiz[🧠 Quiz 6-4]
**1. What must a recursive function have so it does not call itself forever?**
- [x] A base case
- [ ] A global variable
- [ ] A loop

**2. With `def f(n): return 1 if n == 0 else n * f(n - 1)`, what is `f(4)`?**
- [x] 24
- [ ] 10
- [ ] 4

**3. Where is a docstring written in a function?**
- [x] On the first line of the function
- [ ] On the last line of the file
- [ ] After `return`
:::

:::tip[💡 Tip]
To get both the quotient and the remainder, use the built-in `divmod`: `q, r = divmod(17, 5)` → `q=3, r=2`; a function can also `return q, r` to return two values at once.
:::

:::exam[🏆 Chapter 6 test]
**1. Which keyword is used to define a function?**
- [x] `def`
- [ ] `func`
- [ ] `function`

**2. With `def add(a, b): return a + b`, what is the result of `add(2, 3)`?**
- [x] 5
- [ ] `a + b`
- [ ] None

**3. What does a function without `return` return?**
- [x] None
- [ ] 0
- [ ] An empty string

**4. Calling `f(x=1, y=2)` uses?**
- [x] Keyword arguments
- [ ] Positional arguments
- [ ] Default arguments

**5. With `def f(a, b=10):`, what is `b` when you call `f(5)`?**
- [x] 10
- [ ] 5
- [ ] An error

**6. When you define `def f(*args):`, what is `args`?**
- [x] tuple
- [ ] dict
- [ ] list

**7. When you define `def f(**kw):`, what is `kw`?**
- [x] dict
- [ ] tuple
- [ ] str

**8. What is the trap of `def f(x, items=[]):`?**
- [x] The default list is shared by all calls
- [ ] A parameter cannot be a list
- [ ] It must be called with keyword arguments

**9. After `x = 10`, inside a function `x = 5; print(x)` prints?**
- [x] 5
- [ ] 10
- [ ] None

**10. What is the value of `factorial(4)`?**
- [x] 24
- [ ] 12
- [ ] 4

**11. With `def total(n): return 0 if n == 0 else n + total(n - 1)`, what is `total(3)`?**
- [x] 6
- [ ] 3
- [ ] 0

**12. Which built-in function shows a function's docstring?**
- [x] `help()`
- [ ] `print()`
- [ ] `doc()`
:::
