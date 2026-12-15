---
title: Variables & Data Types
order: 2
level: 1
minutes: 14
summary: 'Put data into named boxes: int, float, str, bool — and convert between types.'
---

:::note[📌 Key points]
A variable is a box with a name on it. In this chapter you will learn to create variables, meet the four basic types, and convert one type into another.
:::

## 2-1 Variables: give data a name

When we program, we often need to *remember* something: a user's name, a score, a price. A **variable** is a named place where you put data so you can use it later.

```python
name = "Mia"
print(name)
```

Output:

```text
Mia
```

Read the line `name = "Mia"` as: **“put `Mia` into the box called `name`.”**

Note: in Python, `=` is not “equals” like in maths — it is **assignment**: put the thing on the right into the name on the left.

The contents of a variable can change:

```python
score = 60
score = 90
print(score)      # 90
```

### Naming rules

- Use letters, digits and the underscore `_` only.
- A name cannot start with a digit (`2nd = 1` is an error).
- Case matters: `name` and `Name` are two different variables.
- You cannot use Python keywords (`if`, `for`, `class`, …).
- The convention is lowercase with underscores: `user_name`, `total_price`.

:::tip[💡 Tip]
A name that means something beats `a`, `x` or `tmp` a hundred times over. Future you will say thanks.
:::

:::warning[⚠️ Common mistake]
Using a variable before creating it gives `NameError: name 'nmae' is not defined`. Usually it is just a typo.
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

:::quiz[🧠 Quiz 2-1]
**1. What does `x = 3` mean?**
- [x] Put 3 into the variable called x
- [ ] Check whether x equals 3
- [ ] Make x a multiple of 3

**2. Which of these is a valid variable name?**
- [x] `total_price`
- [ ] `2nd_price`
- [ ] `total price`
:::

## 2-2 Data types: numbers, text, true/false

Every value has a **type**. These are the four most used in Python:

| Type | Name | Examples |
| --- | --- | --- |
| `int` | integer | `42`, `-7`, `0` |
| `float` | floating point (decimals) | `3.14`, `0.5` |
| `str` | string (text) | `"Hello"`, `'Mia'` |
| `bool` | boolean (true/false) | `True`, `False` |

Use `type()` to see the type of a value:

```python
print(type(42))       # <class 'int'>
print(type(3.14))     # <class 'float'>
print(type("42"))     # <class 'str'>
print(type(True))     # <class 'bool'>
```

### Arithmetic

```python
print(7 + 3)     # 10
print(7 - 3)     # 4
print(7 * 3)     # 21
print(7 / 3)     # 2.3333333333333335
print(7 // 3)    # 2   (floor division: whole part only)
print(7 % 3)     # 1   (remainder)
print(2 ** 10)   # 1024 (power)
```

### Joining strings and converting types

```python
print("3" + "4")            # 34  ← strings glued together
print(3 + 4)                # 7   ← numbers added
print(int("3") + int("4"))  # 7   ← convert to int first
print(str(7) + " yuan")     # 7 yuan
```

Common conversions: `int()`, `float()`, `str()`, `bool()`.

:::tip[💡 Tip]
Not sure what type a value has? Run `print(type(x))`. That tiny habit saves a lot of time.
:::

:::warning[⚠️ Common mistake]
`print("3" + 4)` raises `TypeError: can only concatenate str (not "int") to str`. You cannot add a string and a number directly — convert first.
:::

:::example[📝 Example 2: Average]
**Question**: Three scores are 80, 95 and 70. Compute the average and print it.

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

:::try[🧪 Try it]
Create `price = 120` and `count = 3`, compute the total and print it. Then change `count` to the string `"3"` and see what happens.
:::

:::challenge[🔥 Challenge]
Without running the code, guess the type and output of: `type(10 / 2)`, `type(10 // 2)`, `int(3.9)`.
:::

:::key[🔑 Glossary]
**int / float / str / bool**: integer, decimal, text, true-or-false. **Type conversion**: use `int()`, `str()`, … to turn one type into another. **`//`** floor division; **`%`** remainder.
:::

:::quiz[🧠 Quiz 2-2]
**1. What is `type("42")`?**
- [ ] `<class 'int'>`
- [x] `<class 'str'>`
- [ ] `<class 'float'>`

**2. What is `10 // 3`?**
- [x] 3
- [ ] 3.3333
- [ ] 1
:::

:::exam[🏆 Chapter 2 test]
**1. What does `x = x + 1` do?**
- [x] Adds 1 to x and stores it back in x
- [ ] Checks whether x equals 1
- [ ] Turns x into a string

**2. Which one is an integer?**
- [x] `17`
- [ ] `17.0`
- [ ] `"17"`

**3. What does `print("5" * 2)` output?**
- [x] `55`
- [ ] `10`
- [ ] An error

**4. What is `int(3.9)`?**
- [x] 3
- [ ] 4
- [ ] 3.9

**5. `True` has which type?**
- [x] `bool`
- [ ] a kind of `int` literal
- [ ] `str`

**6. Which variable name is NOT valid?**
- [x] `3cats`
- [ ] `cat_3`
- [ ] `_cats`
:::
