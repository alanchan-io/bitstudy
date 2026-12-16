---
title: Variables & Data Types
order: 2
level: 1
minutes: 20
summary: 'Put data into named boxes: int, float, str, bool — plus type conversion, string operations and number pitfalls.'
---

:::note[📌 Key points]
A variable is like a box with a name stuck on it. In this chapter you will learn to: create variables, meet the four basic types, turn one type into another, and use the most common operations on strings and numbers.
:::

## 2-1 Variables: giving data a name

When we program, we often need to “remember” something: a user's name, a score, a price… A **variable** is a named place where you put data, so you can take it out and use it later.

```python
name = "Mia"
print(name)
```

Output:

```text
Mia
```

Read the line `name = "Mia"` as: **“put `Mia` into the box called `name`.”**

Note: in Python, `=` is not mathematical “equals” but **assignment** — put the thing on the right into the name on the left.

The contents of a variable can change:

```python
score = 60
score = 90
print(score)      # 90
```

### Naming rules

- Use English letters, digits and the underscore `_` only.
- A name cannot start with a digit (`2nd = 1` is invalid).
- Case matters: `name` and `Name` are two different variables.
- You cannot use Python's reserved words (for example `if`, `for`, `class`).
- The convention is lowercase with underscores: `user_name`, `total_price`.

:::tip[💡 Tip]
A name you can understand is a hundred times better than `a`, `x` or `tmp`. Three months from now, you will thank yourself.
:::

:::warning[⚠️ Common mistake]
Using a variable that has not been created yet gives `NameError: name 'nmae' is not defined`. It is usually a typo.
:::

:::example[📝 Example 1: One year older]
**Question**: Create a variable `age` for 15 years old, add 1 to it, then print it.

**Steps**:

1. Create the variable: `age = 15`
2. Add 1 and store it back: `age = age + 1`
3. Print it: `print(age)`

**Answer**:

```python
age = 15
age = age + 1
print(age)   # 16
```
:::

:::example[📝 Example 2: Swap two lunch boxes]
**Question**: `a = "drumstick"`, `b = "ribs"`. Swap the values of the two variables so that `a` becomes ribs and `b` becomes drumstick.

**Steps**:

1. Prepare a temporary variable `temp` and save `a` in it first.
2. Put `b` into `a`.
3. Put `temp` into `b`.
4. Print them to check.

**Answer**:

```python
a = "drumstick"
b = "ribs"
temp = a
a = b
b = temp
print(a, b)   # ribs drumstick
```
:::

:::quiz[🧠 Quiz 2-1]
**1. What does `x = 3` mean?**
- [x] Put 3 into the variable called x
- [ ] Check whether x equals 3
- [ ] Make x a multiple of 3

**2. Which of the following is a valid variable name?**
- [x] `total_price`
- [ ] `2nd_price`
- [ ] `total price`

**3. After running `x = 5` and then `x = x + 2`, what is the value of `x`?**
- [x] 7
- [ ] 5
- [ ] `52`
:::

## 2-2 Data types: numbers, text, true/false

Every piece of data has its own **type**. The four most common in Python:

| Type | Name | Examples |
| --- | --- | --- |
| `int` | integer | `42`, `-7`, `0` |
| `float` | floating point (has decimals) | `3.14`, `0.5` |
| `str` | string (text) | `"Hello"`, `'Mia'` |
| `bool` | boolean (true/false) | `True`, `False` |

Use `type()` to see the type of a value:

```python
print(type(42))       # <class 'int'>
print(type(3.14))     # <class 'float'>
print(type("42"))     # <class 'str'>
print(type(True))     # <class 'bool'>
```

### Number arithmetic

```python
print(7 + 3)     # 10
print(7 - 3)     # 4
print(7 * 3)     # 21
print(7 / 3)     # 2.3333333333333335
print(7 // 3)    # 2   (floor division: whole part only)
print(7 % 3)     # 1   (remainder)
print(2 ** 10)   # 1024 (power)
```

### Adding strings and converting types

```python
print("3" + "4")         # 34  ← strings joined together
print(3 + 4)             # 7   ← numbers added
print(int("3") + int("4"))  # 7  ← convert to int first
print(str(7) + " yuan")    # 7 yuan
```

Common conversions: `int()`, `float()`, `str()`, `bool()`.

:::tip[💡 Tip]
If you are not sure what type a value is, run `print(type(x))`. This tiny move will save you a lot of time.
:::

:::warning[⚠️ Common mistake]
`print("3" + 4)` raises `TypeError: can only concatenate str (not "int") to str`. You cannot add a string and a number directly — convert the type first.
:::

:::example[📝 Example 1: Turn strings into numbers]
**Question**: `a = "3"`, `b = "4"`. Make the program print `7` (not `34`).

**Steps**:

1. Use `int()` to convert both strings into integers.
2. Add them.
3. Print the result.

**Answer**:

```python
a = "3"
b = "4"
print(int(a) + int(b))   # 7
```
:::

:::example[📝 Example 2: Compute the average]
**Question**: The three scores are 80, 95 and 70. Compute the average and print it.

**Steps**:

1. Add the three numbers: `80 + 95 + 70` → `245`
2. Divide by 3: `245 / 3`
3. Print it

**Answer**:

```python
total = 80 + 95 + 70
print(total / 3)   # 81.66666666666667
```
:::

:::quiz[🧠 Quiz 2-2]
**1. What is the result of `type("42")`?**
- [ ] `<class 'int'>`
- [x] `<class 'str'>`
- [ ] `<class 'float'>`

**2. What is the result of `10 // 3`?**
- [x] 3
- [ ] 3.3333
- [ ] 1

**3. What is the result of `int("3.5")`?**
- [x] It raises `ValueError`
- [ ] 3
- [ ] 3.5

**4. What does `print(7 / 2)` output?**
- [x] 3.5
- [ ] 3
- [ ] 4
:::

## 2-3 Strings can be sliced: indexing, slicing and common methods

A string is a sequence of characters in order, so we can “pull out a few of its characters”.

### Indexing and slicing

```python
s = "Python"
print(len(s))       # 6      ← length
print(s[0])         # P      ← the first character (counting from 0)
print(s[-1])        # n      ← the last character
print(s[1:4])       # yth    ← index 1 to 3 (4 excluded)
print(s[:3])        # Pyt    ← the first 3 characters
print(s[3:])        # hon    ← from index 3 to the end
print(s[::-1])      # nohtyP ← reversed
```

| Syntax | Meaning |
| --- | --- |
| `s[i]` | the `i`-th character (starting from 0) |
| `s[-1]` | the last character |
| `s[a:b]` | from `a` to `b-1` |
| `s[a:b:2]` | from `a` to `b-1` with step 2: indices `a`, `a+2`, `a+4`, … |

### Strings are immutable

```python
s = "Python"
s[0] = "J"     # ❌ TypeError: 'str' object does not support item assignment
```

To change a string, create a new string:

```python
s = "Python"
s = "J" + s[1:]
print(s)        # Jython
```

### Common methods

```python
s = "  Hello, Python!  "
print(s.strip())            # Hello, Python!  ← remove leading and trailing spaces
print(s.strip().lower())    # hello, python!  ← to lowercase
print(s.strip().upper())    # HELLO, PYTHON!  ← to uppercase
print("a-b-c".split("-"))   # ['a', 'b', 'c']   ← split into a list
print("-".join(["a", "b"])) # a-b             ← join together
print("banana".replace("a", "o"))  # bonono    ← replace
print("banana".count("a"))  # 3                 ← number of occurrences
print("Python".startswith("Py"))   # True
print("Python".endswith("on"))     # True
print("thon" in "Python")   # True               ← is this text inside?
```

The quotes in the comments only mark where a string starts and ends; the printed output has no quotes. A series of values wrapped in square brackets like `['a', 'b', 'c']` is called a list (covered in Chapter 7) — for now, just know it is a sequence of values.

:::tip[💡 Tip]
Strings read by `input()` often carry extra spaces — remember to clean them with `.strip()` before using them.
:::

:::warning[⚠️ Common mistake]
You cannot change a string by index (`s[0] = "J"` raises `TypeError`). To change it, build a new string.
:::

:::example[📝 Example 1: Take the first and last characters]
**Question**: With `name = "Python"`, print the first character, the last character, and the string without its first and last characters.

**Steps**:

1. First character: `name[0]`.
2. Last character: `name[-1]`.
3. Without the ends: `name[1:-1]`.

**Answer**:

```python
name = "Python"
print(name[0], name[-1])   # P n
print(name[1:-1])          # ytho
```
:::

:::example[📝 Example 2: Split a sentence into words]
**Question**: With `sentence = "I love Python"`, split it into a list of words and print how many words there are.

**Steps**:

1. Use `.split()` (with no argument, it splits on whitespace).
2. Print the list and `len()`.

**Answer**:

```python
sentence = "I love Python"
words = sentence.split()
print(words)      # ['I', 'love', 'Python']
print(len(words)) # 3
```
:::

:::quiz[🧠 Quiz 2-3]
**1. What is `"Python"[0]`?**
- [x] `P`
- [ ] `y`
- [ ] `n`

**2. What is the result of `"Python"[1:3]`?**
- [x] `yt`
- [ ] `yth`
- [ ] `Py`

**3. What is `"Python"[-1]`?**
- [x] `n`
- [ ] `P`
- [ ] `o`

**4. What is the result of `"Hello".lower()`?**
- [x] `hello`
- [ ] `HELLO`
- [ ] `Hello`
:::

## 2-4 Small traps with numbers and floating point

Numbers look simple, but there are a few places where beginners (and even veterans) trip up.

### `/` and `//` are not the same

```python
print(8 / 2)     # 4.0  ← / always gives a float
print(8 // 2)    # 4    ← // gives an integer (rounds down)
print(-7 // 2)   # -4   ← be extra careful with negative numbers!
```

### Floating-point precision

```python
print(0.1 + 0.2)              # 0.30000000000000004
print(0.1 + 0.2 == 0.3)       # False
```

Why? Because computers represent decimals in binary, and `0.1` cannot actually be represented exactly. When comparing floats, test for “approximately equal”:

```python
import math
print(math.isclose(0.1 + 0.2, 0.3))   # True
```

`import math` loads Python's built-in math module so you can use `math.isclose()` (modules are introduced in Chapter 8).

### int() truncates; it does not round

```python
print(int(3.9))      # 3  ← not 4!
print(round(3.9))    # 4
print(round(3.14159, 2))   # 3.14
```

`round()` is not exactly “round half up” either: `round(2.5)` gives `2` (banker's rounding), so be extra careful with real money calculations.

### Other odds and ends

```python
print(1_000_000)        # 1000000  ← underscores are just visual separators
print(True + True)      # 2        ← bool is actually a kind of int
print(10 ** 3)          # 1000     ← power
```

:::tip[💡 Tip]
When handling money, calculate in integer “cents” to avoid floating-point errors, and use `round(amount, 2)` for display; when you need exact arithmetic, use the `decimal` module.
:::

:::warning[⚠️ Common mistake]
Do not compare two floating-point results with `==` directly (for example `0.1 + 0.2 == 0.3`). Use `math.isclose()`; `round()` only reduces the number of decimal places and does not guarantee exact equality.
:::

:::example[📝 Example 1: The results of division]
**Question**: `a = 7`, `b = 2`. Print the results of `a / b`, `a // b` and `a % b`.

**Steps**:

1. `7 / 2` → 3.5.
2. `7 // 2` → 3.
3. `7 % 2` → 1.

**Answer**:

```python
a = 7
b = 2
print(a / b, a // b, a % b)   # 3.5 3 1
```
:::

:::example[📝 Example 2: Round to two decimal places]
**Question**: `pi = 3.14159`. Round it to two decimal places and print it.

**Steps**:

1. Use `round(pi, 2)`.
2. Print the result.

**Answer**:

```python
pi = 3.14159
print(round(pi, 2))   # 3.14
```
:::

:::try[🧪 Try it]
First `import math`, then type `0.1 + 0.2` and `0.1 + 0.2 == 0.3` in Python and look at the results; finally compare again with `math.isclose()`.
:::

:::challenge[🔥 Challenge]
Without running the program, guess the type and output of these lines: `type(10 / 2)`, `type(10 // 2)`, `int(3.9)`, `round(2.5)`.
:::

:::key[🔑 Glossary]
**int / float / str / bool**: integer, decimal, text, true/false. **Type conversion**: using `int()`, `str()` and so on to turn one type into another. **`//`**: floor division; **`%`**: remainder. **Index**: `s[0]`. **Slice**: `s[1:4]`. **Immutable**: once a string is created, it cannot be modified.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is the result of `7 // 2`?**
- [x] 3
- [ ] 3.5
- [ ] 4

**2. What is the result of `0.1 + 0.2 == 0.3`?**
- [x] False
- [ ] True
- [ ] It raises an error

**3. What is the result of `int(3.9)`?**
- [x] 3
- [ ] 4
- [ ] 3.9

**4. What is the result of `round(3.14159, 2)`?**
- [x] 3.14
- [ ] 3.1
- [ ] 3.142
:::

:::tip[💡 Tip]
Assignment has a shorthand too: `x += 1` is the same as `x = x + 1`, and there are also `-=`, `*=`, `//=`, and so on; `a = b = 0` sets two variables to 0 at once.
:::

:::exam[🏆 Chapter 2 test]
**1. What does `x = x + 1` do?**
- [x] Adds 1 to the value of x and stores it back in x
- [ ] Checks whether x equals 1
- [ ] Turns x into a string

**2. Which one is of the integer type?**
- [x] `17`
- [ ] `17.0`
- [ ] `"17"`

**3. What does `print("5" * 2)` output?**
- [x] `55`
- [ ] `10`
- [ ] An error

**4. What is the result of `int(3.9)`?**
- [x] 3
- [ ] 4
- [ ] 3.9

**5. Which type does `True` belong to?**
- [x] `bool`
- [ ] A kind of `int`
- [ ] `str`

**6. Which of the following variable names is invalid?**
- [x] `3cats`
- [ ] `cat_3`
- [ ] `_cats`

**7. What is the result of `print(10 % 3)`?**
- [x] 1
- [ ] 3
- [ ] 0

**8. What is the result of `"Python"[1:4]`?**
- [x] `yth`
- [ ] `Pyt`
- [ ] `ytho`

**9. Which expression reverses a string?**
- [x] `s[::-1]`
- [ ] `s[1:-1]`
- [ ] `s[-1]`

**10. What is the result of `round(2.5)`?**
- [x] 2
- [ ] 3
- [ ] 2.5

**11. What is the result of `len("Hello, world")`?**
- [x] 12
- [ ] 11
- [ ] 13

**12. Which operation gives a float?**
- [x] `10 / 2`
- [ ] `10 // 2`
- [ ] `10 + 2`
:::
