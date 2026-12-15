---
title: 'Branching: if / elif / else'
order: 3
level: 2
minutes: 16
summary: Teach your program to choose — comparison operators, booleans and if / elif / else.
---

:::note[📌 Key points]
Until now your programs ran from top to bottom. This chapter makes them *decide*: if the condition holds do A, otherwise do B.
:::

## 3-1 Comparison operators and booleans

A **boolean (bool)** has only two values: `True` and `False`. Comparing two values gives you a boolean.

```python
print(5 > 3)      # True
print(5 == 5)     # True
print(5 != 5)     # False
```

| Operator | Meaning | Example |
| --- | --- | --- |
| `==` | equal | `3 == 3` → True |
| `!=` | not equal | `3 != 4` → True |
| `>`, `<` | greater, less | `5 > 2` → True |
| `>=`, `<=` | greater-or-equal, less-or-equal | `5 <= 5` → True |

**Remember: `=` assigns, `==` compares.** They look alike but do completely different jobs.

You can combine conditions with `and`, `or` and `not`:

```python
age = 20
print(age >= 18 and age < 65)   # True
print(age < 12 or age > 65)     # False
print(not (age == 20))          # False
```

:::tip[💡 Tip]
`and` binds tighter than `or`, but parentheses change the order and make the code easier to read. When unsure, add parentheses.
:::

:::warning[⚠️ Common mistake]
Writing a comparison as `if x = 5:` gives a `SyntaxError`. Use `==` to compare.
:::

:::example[📝 Example 1: Odd or even?]
**Question**: Read an integer and decide whether it is odd or even.

**Steps**:

1. Get the remainder with `%`: `n % 2`
2. Remainder 0 means even; otherwise odd.
3. Print the result with `if / else`.

**Answer**:

```python
n = 7
if n % 2 == 0:
    print("even")
else:
    print("odd")
```
:::

:::quiz[🧠 Quiz 3-1]
**1. What is `10 == 10`?**
- [x] `True`
- [ ] `False`
- [ ] It raises an error

**2. How do you check that `a` is less than or equal to 5?**
- [x] `a <= 5`
- [ ] `a =< 5`
- [ ] `a = 5`
:::

## 3-2 if / elif / else: let the program pick a road

Python's conditional syntax looks like this:

```python
score = 75

if score >= 90:
    print("A")
elif score >= 60:
    print("Pass")
else:
    print("Fail")
```

Three rules to remember:

1. The condition must end with a **colon `:`**.
2. The code to run must be **indented** (usually 4 spaces).
3. You may have many `elif`s, but at most one `else`.

Conditions are checked **from top to bottom**: the first one that is true runs, and the whole `if` is then skipped. So order conditions from most specific to most general.

### Nested conditionals

You can put an `if` inside another `if`:

```python
score = 75
attended = True

if score >= 60:
    if attended:
        print("Pass")
    else:
        print("Too many absences")
else:
    print("Score too low")
```

:::tip[💡 Tip]
With many conditions, put the most common case first. Prefer `elif` over writing a fresh `if` every time — the latter checks every condition.
:::

:::warning[⚠️ Common mistake]
Mixing indentation (4 spaces here, 2 spaces there) raises `IndentationError`.
:::

:::example[📝 Example 2: Grade bands]
**Question**: 90 or more → A, 60 or more → Pass, otherwise → Fail. Write the program.

**Steps**:

1. Check `score >= 90` first (strictest).
2. Then check `score >= 60`.
3. Everything else goes in `else`.

**Answer**:

```python
score = 75
if score >= 90:
    print("A")
elif score >= 60:
    print("Pass")
else:
    print("Fail")
```
:::

:::try[🧪 Try it]
Extend the example with one more band: 80–89 prints `B`.
:::

:::challenge[🔥 Challenge]
Write a tiny calculator: read two numbers and an operator (`+`, `-`, `*`, `/`) and print the answer. Warn the user when dividing by zero.
:::

:::key[🔑 Glossary]
**Boolean**: `True` or `False`. **Condition**: an expression such as `age >= 18`. **Indentation**: how Python knows which lines belong to the same block.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which line has a syntax error?**
- [ ] `if x > 0:`
- [x] `if x > 0`
- [ ] `else:`

**2. The code inside an `if` block must be…**
- [x] indented
- [ ] on the same line as `if`
- [ ] wrapped in `{}` braces
:::

:::exam[🏆 Chapter 3 test]
**1. What is `7 > 3 and 2 > 5`?**
- [x] `False`
- [ ] `True`
- [ ] An error

**2. What is `not True`?**
- [x] `False`
- [ ] `True`
- [ ] 0

**3. With `score = 55`, what does this print?**
```python
if score >= 60:
    print("Pass")
else:
    print("Fail")
```
- [x] Fail
- [ ] Pass
- [ ] Nothing

**4. Which condition means “pass (60 or more)”?**
- [x] `score >= 60`
- [ ] `score > 60`
- [ ] `score = 60`

**5. For several related conditions, which avoids repeated checks?**
- [x] `elif`
- [ ] a fresh `if` each time
- [ ] `for`

**6. What happens if you forget the colon after `if`?**
- [x] `SyntaxError`
- [ ] The program runs as usual
- [ ] Only a warning
:::
