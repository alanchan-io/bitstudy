---
title: 'Conditionals: if / elif / else'
order: 4
level: 2
minutes: 20
summary: 'Teach your program to make choices: comparison operators, booleans, if / elif / else, plus truthiness, in, ternary expressions and match / case.'
---

:::note[📌 Key points]
Until now, programs have run line by line from top to bottom. This chapter teaches your program to “look at the situation”: if the condition holds, do A; if it does not, do B.
:::

## 4-1 Comparison operators and booleans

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
| `>`, `<` | greater than, less than | `5 > 2` → True |
| `>=`, `<=` | greater than or equal, less than or equal | `5 <= 5` → True |

**Note: `=` is assignment; `==` is comparison.** The two symbols look very similar, but they do completely different jobs.

You can also combine conditions with `and`, `or` and `not`:

```python
age = 20
print(age >= 18 and age < 65)   # True
print(age < 12 or age > 65)     # False
print(not (age == 20))          # False
```

### Truth table

| A | B | `A and B` | `A or B` |
| --- | --- | --- | --- |
| True | True | True | True |
| True | False | False | True |
| False | True | False | True |
| False | False | False | False |

- `and`: the result is True only when both sides are True.
- `or`: the result is True as soon as one side is True.
- `not`: turns True into False and False into True.

:::tip[💡 Tip]
`and` is evaluated before `or`, but parentheses change the order and make the code easier to read. When in doubt, add parentheses.
:::

:::warning[⚠️ Common mistake]
Writing a comparison as `if x = 5:` gives `SyntaxError`. Use `==` to compare.
:::

The examples below use `if / else` syntax, which is explained in full in section 4-2. For now, just look at the examples to get a feel for conditional logic.

:::example[📝 Example 1: Odd or even?]
**Question**: Given `n = 7`, decide whether it is odd or even.

**Steps**:

1. Get the remainder with `%`: `n % 2`
2. A remainder of 0 means even; otherwise odd.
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

:::example[📝 Example 2: Can they buy the ticket?]
**Question**: People aged 12 or older and under 65 can buy an “adult ticket”; everyone else buys a “concession ticket”. Use one conditional to decide which one `age = 70` should buy.

**Steps**:

1. The condition is “`age >= 12` **and** `age < 65`”.
2. Combine the two comparisons with `and`.
3. Print the result with `if / else`.

**Answer**:

```python
age = 70
if age >= 12 and age < 65:
    print("Adult ticket")
else:
    print("Concession ticket")
```
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the result of `10 == 10`?**
- [x] `True`
- [ ] `False`
- [ ] It raises an error

**2. How do you check that `a` is less than or equal to 5?**
- [x] `a <= 5`
- [ ] `a =< 5`
- [ ] `a = 5`

**3. What is the result of `True and False`?**
- [x] `False`
- [ ] `True`
- [ ] `None`

**4. What is the result of `not (3 > 2)`?**
- [x] `False`
- [ ] `True`
- [ ] `3`
:::

## 4-2 if / elif / else: let the program pick a road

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

1. The condition must be followed by a **colon `:`**.
2. The code to run must be **indented** (usually 4 spaces).
3. You can have many `elif`s, but at most one `else`.

Conditions are checked **from top to bottom**: as soon as one condition holds, the code under it runs, and then the whole `if` is skipped. So order the conditions from “strictest” to “loosest”.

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
With many conditions, first think about where the “most common case” should go. Prefer `elif` over writing a new `if` every time — the latter checks every condition.
:::

:::warning[⚠️ Common mistake]
Inconsistent indentation (4 spaces here, 2 spaces there) gives `IndentationError`.
:::

:::example[📝 Example 3: Grade bands]
**Question**: 90 or more → A, 60 or more → Pass, everything else → Fail. Write the program.

**Steps**:

1. Check `score >= 90` first (strictest).
2. Then check `score >= 60`.
3. Put everything else in `else`.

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

:::example[📝 Example 4: Password check]
**Question**: If the password entered is `"1234"`, print “Welcome”; otherwise print “Wrong password”.

**Steps**:

1. Read the password with `input()`.
2. Use `==` to check whether it equals `"1234"`.
3. Print the result with `if / else`.

**Answer**:

```python
password = input("Please enter the password: ")
if password == "1234":
    print("Welcome")
else:
    print("Wrong password")
```
:::

:::try[🧪 Try it]
Extend the example with one more band: 80–89 prints “B”.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which line is missing a colon and causes a syntax error?**
- [ ] `if x > 0:`
- [x] `if x > 0`
- [ ] `else:`

**2. The code inside an `if` block must be…**
- [x] indented
- [ ] on the same line as `if`
- [ ] wrapped in `{}` braces

**3. With `score = 55`, what does the program below print?**

```python
if score >= 60:
    print("Pass")
else:
    print("Fail")
```

- [x] Fail
- [ ] Pass
- [ ] Nothing
:::

## 4-3 More complex conditions: truthiness, in and ternary expressions

### What is “true”? What is “false”?

Inside an `if` you do not have to put only the result of a comparison. Almost every value in Python can be treated as True or False:

| Values treated as False | Description |
| --- | --- |
| `False` | boolean false |
| `0`, `0.0` | numeric zero |
| `""` | empty string |
| `[]`, `{}`, `()` | empty containers |
| `None` | “nothing” |

Almost every other value is True (for example `1`, `"a"`, `[0]`).

```python
name = input("Name: ")
if name:               # name is not an empty string → True
    print(f"Hello, {name}")
else:
    print("You did not enter a name")
```

### in: check whether something is inside

```python
word = "Python"
print("Py" in word)        # True
print("py" in word)        # False ← case matters
print("x" not in word)     # True

if "a" in ["a", "b", "c"]:
    print("Found it")
```

### Chained comparisons

Python lets you write `0 <= x < 100` directly (and `x` is evaluated only once):

```python
x = 50
if 0 <= x < 100:
    print("x is between 0 and 100")
```

### Ternary expression: if / else on one line

```python
score = 75
result = "Pass" if score >= 60 else "Fail"
print(result)      # Pass
```

### Short-circuit behaviour of and / or

In `A and B`, if `A` is already False, `B` is never evaluated; in `A or B`, if `A` is True, `B` is not evaluated either. You can use this to avoid errors:

```python
age = 0
# age is 0 (falsy), so we never divide by 0
if age != 0 and 100 / age > 10:
    ...
```

### any / all

First, two quick notes on notation: `scores = [80, 55, 90]` uses square brackets to group a series of values — this is called a list (covered in Chapter 7); `for s in scores` is the syntax for “going through each item in the list” (you will learn `for` in Chapter 5). For now, just understand what `any` (at least one is true) and `all` (all are true) mean.

```python
scores = [80, 55, 90]
print(any(s < 60 for s in scores))   # True  ← at least one has failed
print(all(s >= 60 for s in scores))  # False ← did all of them pass?
```

:::tip[💡 Tip]
`if name:` is cleaner than `if name != "":`; `if not items:` reads better than `if len(items) == 0:`.
:::

:::warning[⚠️ Common mistake]
`is` tests whether two names refer to the same object, not whether their values are equal. To compare values use `==`; use `is None` only for checking whether something is `None`.
:::

:::example[📝 Example 1: Ternary expression]
**Question**: Using one line of code, decide whether `n = 7` is odd or even and store the result in `label`.

**Steps**:

1. The condition: `n % 2 == 0`.
2. The value when true: `"even"`; the value when false: `"odd"`.
3. Write it as `label = "even" if condition else "odd"`.

**Answer**:

```python
n = 7
label = "even" if n % 2 == 0 else "odd"
print(label)      # odd
```
:::

:::example[📝 Example 2: Check a username]
**Question**: A username must be “3 to 12 characters long” and “lowercase English letters only”. Given `username = "amy"`, decide whether it is valid.

**Steps**:

1. Length condition: `3 <= len(username) <= 12`.
2. Character conditions: `username.isascii()` checks that every character is ASCII (such as English letters), `username.isalpha()` checks that every character is a letter (no digits), and `username.islower()` checks that they are all lowercase. Using `islower()` alone would let `"amy123"` pass, so all three are needed.
3. Combine all the conditions with `and`.

**Answer**:

```python
username = "amy"
if 3 <= len(username) <= 12 and username.isascii() and username.isalpha() and username.islower():
    print("valid")
else:
    print("invalid")
```
:::

:::quiz[🧠 Quiz 4-3]
**1. What does `if []:` treat an empty list as?**
- [x] False
- [ ] True
- [ ] It raises an error

**2. What is the result of `"a" in "cat"`?**
- [x] True
- [ ] False
- [ ] `"a"`

**3. With `x = 5`, what is the result of `"big" if x > 3 else "small"`?**
- [x] `"big"`
- [ ] `"small"`
- [ ] `True`

**4. What does `0 <= x < 10` mean?**
- [x] `x >= 0` and `x < 10`
- [ ] `x >= 0` or `x < 10`
- [ ] `x` is an integer from 0 to 10
:::

## 4-4 match / case and putting it together

When you have a long chain of “if this variable equals this value, do this” checks, since Python 3.10 you can use **`match` / `case`**:

```python
command = "start"

match command:
    case "start":
        print("Starting!")
    case "stop":
        print("Stopped.")
    case "help" | "?":
        print("Commands: start, stop, help")
    case _:                   # _ means “anything else”
        print("Unknown command")
```

- `case "help" | "?"` means either one matches (`|` is “or”).
- `case _` is the final “default” branch; by convention it goes last. If you put it earlier, no later `case` will ever match.

You can also match data with a fixed structure. For example, `point = (0, 3)` uses parentheses to group two values into an ordered pair (a tuple, taught in Chapter 7); `case (0, y):` checks that the first value is 0 and binds the second value to the variable `y` (the example below prints “On the y-axis, y = 3”). This part is optional advanced reading — just get the idea for now.

```python
point = (0, 3)
match point:
    case (0, 0):
        print("Origin")
    case (0, y):
        print(f"On the y-axis, y = {y}")
    case _:
        print("Somewhere else")
```

### Putting it together

**Leap year check**: a year in the Gregorian calendar is a leap year if it “is divisible by 4 but not by 100”, or “is divisible by 400”.

```python
year = 2024
if year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):
    print("Leap year")
else:
    print("Common year")
```

:::tip[💡 Tip]
`match / case` fits “one value against many fixed options” (such as commands or states); if the condition is a range or a complex comparison, `if / elif` is more natural.
:::

:::warning[⚠️ Common mistake]
The colon `:` at the end of the `match` statement, and the indentation and colon of every `case`, are all required. Also, `match` compares a value; it does not redefine a variable.
:::

:::example[📝 Example 1: Score bands with match]
**Question**: With `grade = "A"`, use `match / case` to print the matching score band: A → 90 or more, B → 80–89, C → 70–79, anything else → below 70.

**Steps**:

1. `match grade:`.
2. Write `case "A":`, `case "B":` and `case "C":` in order.
3. Finally, `case _:` handles everything else.

**Answer**:

```python
grade = "A"
match grade:
    case "A":
        print("90 or more")
    case "B":
        print("80–89 points")
    case "C":
        print("70–79 points")
    case _:
        print("Below 70")
```
:::

:::example[📝 Example 2: Can a triangle be formed?]
**Question**: Three side lengths: `a = 3`, `b = 4`, `c = 5`. If the sum of any two sides is greater than the third side, they can form a triangle — check it.

**Steps**:

1. Condition 1: `a + b > c`.
2. Condition 2: `a + c > b`.
3. Condition 3: `b + c > a`.
4. Join them with `and`.

**Answer**:

```python
a, b, c = 3, 4, 5
if a + b > c and a + c > b and b + c > a:
    print("Can form a triangle")
else:
    print("Cannot form a triangle")
```
:::

:::try[🧪 Try it]
Write a translator with `match / case`: when the input is `"apple"`, `"banana"` or `"cat"`, print the Chinese word for it; otherwise print “I don't know”.
:::

:::challenge[🔥 Challenge]
Write a simple calculator: read two numbers and an operator (`+`, `-`, `*`, `/`), and print the answer; when the divisor is 0, warn the user.
:::

:::key[🔑 Glossary]
**Boolean**: `True` or `False`. **Condition expression**: for example `age >= 18`. **Indentation**: Python uses indentation to show which lines of code belong to the same block. **Truthy / falsy**: a value that is treated as True/False inside an `if`. **`in`**: membership test — checks whether a value is inside a string, list, or other data. **Ternary expression**: `A if condition else B`. **`match / case`**: matching against multiple options.
:::

:::quiz[🧠 Quiz 4-4]
**1. What does `case _:` in a `match` mean?**
- [x] All other cases
- [ ] Do nothing
- [ ] Match the underscore

**2. Which of the following is NOT falsy?**
- [x] `"0"`
- [ ] `0`
- [ ] `""`

**3. What does `case "a" | "b":` mean?**
- [x] Matches when it equals `"a"` or equals `"b"`
- [ ] Matches the string `"a|b"`
- [ ] Equals both `"a"` and `"b"` at once
:::

:::tip[💡 Tip]
You can chain comparisons for a range: `if 60 <= score < 70:`, with no need to write `score >= 60 and score < 70`.
:::

:::exam[🏆 Chapter 4 test]
**1. What is the result of `7 > 3 and 2 > 5`?**
- [x] `False`
- [ ] `True`
- [ ] An error

**2. What is the result of `not True`?**
- [x] `False`
- [ ] `True`
- [ ] `0`

**3. With `score = 55`, what does the program below print?**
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

**5. In general, which construct avoids repeated checks when there are several conditions?**
- [x] `elif`
- [ ] Writing a new `if` each time
- [ ] `for`

**6. What happens if you forget the colon after `if`?**
- [x] `SyntaxError`
- [ ] The program runs as usual
- [ ] Only a warning

**7. What is the condition in `if "a" in ["a", "b"]:`?**
- [x] True
- [ ] False
- [ ] An error

**8. With `x = 10`, what is the result of `"ok" if x > 5 else "no"`?**
- [x] `"ok"`
- [ ] `"no"`
- [ ] `True`

**9. Which value is falsy?**
- [x] `[]`
- [ ] `[0]`
- [ ] `" "`

**10. What is the result of `if 3 < 5 < 7:`?**
- [x] True
- [ ] False
- [ ] A syntax error

**11. Which of the following is the correct way to check “x is not None”?**
- [x] `if x is not None:`
- [ ] `if x not None:`
- [ ] `if x is None:`

**12. What is the condition for a leap year?**
- [x] Divisible by 4 and not by 100, or divisible by 400
- [ ] Divisible by 4 is enough
- [ ] Divisible by 100 is enough
:::
