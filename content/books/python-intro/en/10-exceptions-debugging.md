---
title: Exception Handling, Debugging & Logging
order: 10
level: 2
minutes: 22
summary: Handle errors gracefully with try / except, throw and define your own exceptions with raise, learn to read tracebacks, debug with breakpoint, and write proper logs with logging.
---

:::note[📌 Key points]
Programs always go wrong: a file doesn't exist, the user types something wrong, the network drops. This chapter teaches you three things: ① **catch** errors with `try / except` ② **raise** errors yourself with `raise` ③ **find** errors with debugging tools and `logging`.
:::

## 10-1 What is an exception? try / except

When Python runs into a situation it can't continue from (for example `int("abc")`), it **raises an exception**. If nobody catches it, the program stops and prints a **traceback**.

```python
n = int("abc")
# ValueError: invalid literal for int() with base 10: 'abc'
```

We can **catch** the exception with `try / except` and let the program keep running:

```python
try:
    n = int(input("Please enter a number: "))
    print(f"You entered {n}")
except ValueError:
    print("That's not a number!")
```

- The `try` block: put code that “might go wrong” here.
- `except ValueError:`: if a `ValueError` occurs, run this part.

### Multiple except clauses

```python
try:
    a = int(input("Dividend: "))
    b = int(input("Divisor: "))
    print(a / b)
except ValueError:
    print("Please enter numbers")
except ZeroDivisionError:
    print("The divisor cannot be 0")
```

You can also catch the exception object and look at its message:

```python
try:
    int("abc")
except ValueError as e:
    print("Error message:", e)       # invalid literal for int() ...
```

### else and finally

```python
try:
    n = int(input("Number: "))
except ValueError:
    print("Invalid input")
else:
    print("Converted successfully:", n)      # only runs if there was no error
finally:
    print("This line always runs")            # runs whether or not there was an error
```

`finally` is often used to close files and release resources.

### Common exception types

| Exception | Common cause |
| --- | --- |
| `ValueError` | Invalid value (`int("abc")`) |
| `TypeError` | Wrong type (`"a" + 1`) |
| `ZeroDivisionError` | Division by 0 |
| `IndexError` | Index out of range |
| `KeyError` | The dictionary has no such key |
| `FileNotFoundError` | The file does not exist |
| `NameError` | A variable is not defined |

:::tip[💡 Tip]
Make `except` as **specific** as possible: write `except ValueError:` rather than `except:`. That way real bugs don't get swallowed.
:::

:::warning[⚠️ Common mistake]
Don't write a bare `except:` or `except BaseException:` — it even catches `KeyboardInterrupt` (when you press Ctrl+C), so the program can't be stopped, and it hides real errors.
:::

:::example[📝 Example 1: Safe integer input]
**Question**: Keep asking the user for an integer until they enter a valid one.

**Steps**:

1. Ask again and again with `while True`.
2. Do `int(input(...))` in the `try`.
3. On success, `break`; on `except ValueError`, print “Please try again”.

**Answer**:

```python
while True:
    try:
        n = int(input("Please enter an integer: "))
        break
    except ValueError:
        print("Please try again")
print("You entered", n)
```
:::

:::example[📝 Example 2: Handling division errors]
**Question**: Read two numbers and divide them; print a different message for a `ValueError` and for a `ZeroDivisionError`.

**Steps**:

1. In the `try`, read two numbers and divide them.
2. Write two `except` clauses, in order.
3. Add a `finally` that prints “Calculation finished”.

**Answer**:

```python
try:
    a = int(input("a: "))
    b = int(input("b: "))
    print(a / b)
except ValueError:
    print("Please enter integers")
except ZeroDivisionError:
    print("The divisor cannot be 0")
finally:
    print("Calculation finished")
```
:::

:::try[🧪 Try it]
Run the program above and enter `abc`, then `3` and `0`, then `6` and `2`, and observe the three outcomes.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is `try / except` for?**
- [x] Catching exceptions that may happen so the program can keep running
- [ ] Making the program faster
- [ ] Defining a new function

**2. Which exception does `int("abc")` raise?**
- [x] `ValueError`
- [ ] `TypeError`
- [ ] `KeyError`

**3. When does the `finally` block run?**
- [x] It runs whether or not an exception occurred
- [ ] Only when there is an error
- [ ] Only when there is no error

**4. Why is writing `except:` (with no type specified) not recommended?**
- [x] It swallows real errors too
- [ ] It is a syntax error
- [ ] It is too slow
:::

## 10-2 raise and custom exceptions

### Raising an exception yourself: raise

When you find that data doesn't make sense, you can **raise** an exception yourself to make the error message clearer:

```python
def set_age(age):
    if age < 0:
        raise ValueError("Age cannot be negative")
    return age

set_age(-5)     # ValueError: Age cannot be negative
```

### Custom exception classes

If you want a more distinctive error, you can define your own exception class (inheriting from `Exception`):

```python
class BalanceError(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise BalanceError(f"Insufficient balance: {balance} < {amount}")
    return balance - amount

try:
    withdraw(100, 150)
except BalanceError as e:
    print("Error:", e)       # Error: Insufficient balance: 100 < 150
```

Custom exceptions are very handy in large projects: callers can catch just your exception without it getting mixed up with other errors.

### Re-raising: raise

```python
try:
    do_something()
except ValueError:
    print("Log it first")
    raise            # throw the original exception out again
```

### Exception chaining: raise ... from ...

```python
try:
    with open("config.json", encoding="utf-8") as f:
        data = f.read()
except FileNotFoundError as e:
    raise RuntimeError("Failed to load configuration") from e
```

`from e` keeps the original error in the traceback, so when debugging you can see the “real cause”.

### When to use raise

- When an argument is invalid (`ValueError`).
- When the type is wrong (`TypeError`).
- When something can't be found (`KeyError`, `LookupError`).
- When the state is wrong (a custom exception).

:::tip[💡 Tip]
Error messages should say “what happened + how to fix it”: `"Age cannot be negative; please enter an integer of 0 or more"` is a hundred times more useful than `"Error"`.
:::

:::warning[⚠️ Common mistake]
Both `raise ValueError` and `raise ValueError("message")` are allowed, but without a message the traceback is hard to read. Please include an explanation whenever you can.
:::

:::example[📝 Example 1: Checking a score]
**Question**: Write a `check_score(score)`: raise `ValueError` when the score is not between 0 and 100.

**Steps**:

1. Use `if` to check `score < 0 or score > 100`.
2. If it holds, `raise ValueError(...)`.
3. If it is valid, return `score`.

**Answer**:

```python
def check_score(score):
    if score < 0 or score > 100:
        raise ValueError(f"Score must be between 0 and 100, got {score}")
    return score

try:
    check_score(120)
except ValueError as e:
    print(e)     # Score must be between 0 and 100, got 120
```
:::

:::example[📝 Example 2: A custom exception]
**Question**: Define `EmptyCartError`, and write a `checkout(cart)`: if the cart is empty, raise this exception.

**Steps**:

1. `class EmptyCartError(Exception): pass`.
2. `if not cart: raise EmptyCartError("The cart is empty")`.
3. Catch it with `try / except EmptyCartError` and print the message.

**Answer**:

```python
class EmptyCartError(Exception):
    pass

def checkout(cart):
    if not cart:
        raise EmptyCartError("The cart is empty")
    return f"Checking out {len(cart)} items"

try:
    checkout([])
except EmptyCartError as e:
    print("Error:", e)     # Error: The cart is empty
```
:::

:::try[🧪 Try it]
Write a `sqrt_safe(x)`: when `x < 0`, `raise ValueError("Cannot take the square root of a negative number")`; otherwise return `x ** 0.5`.
:::

:::quiz[🧠 Quiz 10-2]
**1. Which keyword do you use to raise an exception yourself?**
- [x] `raise`
- [ ] `throw`
- [ ] `except`

**2. What do custom exception classes usually inherit from?**
- [x] `Exception`
- [ ] `object`
- [ ] `Error`

**3. What is `raise RuntimeError("...") from e` for?**
- [x] Keeping the original exception in the exception chain
- [ ] Ignoring the exception
- [ ] Running the `try` block again
:::

## 10-3 Debugging: traceback, assert and breakpoint

### Reading a traceback

```text
Traceback (most recent call last):
  File "app.py", line 12, in <module>
    main()
  File "app.py", line 8, in main
    print(1 / 0)
ZeroDivisionError: division by zero
```

- **Read from the bottom up**: the last line is the exception type and message.
- One line above that is the line of code that went wrong (for example `print(1 / 0)`).
- The `File ...` line above that (the lowest `File` line, for example `File "app.py", line 8, in main`) is where your code actually went wrong.
- The `File` lines further up are the call stack (who called whom).

### print debugging and the f-string `=`

```python
x = 42
print(f"{x=}")      # x=42
print(f"{x * 2=}")  # x * 2=84
```

Add an `=` and it prints both the “expression” and the “result” — much faster than `print("x:", x)`.

### assert: assertions

```python
def average(scores):
    assert len(scores) > 0, "scores cannot be empty"
    return sum(scores) / len(scores)
```

- `assert condition, "message"`: if the condition is false, raise `AssertionError`.
- Note: when you run with `python -O`, asserts are **skipped**, so don't use them to check user input.

### breakpoint(): enter the interactive debugger

Write a line `breakpoint()` wherever you want the program to stop; when it runs, it stops in **pdb**:

```python
def buggy(x):
    breakpoint()       # the program stops here
    return x + 1

buggy(41)
```

Common commands:

| Command | What it does |
| --- | --- |
| `n` | Next line (next) |
| `s` | Step into a function (step) |
| `c` | Continue running (continue) |
| `p variable` | Print the value of a variable |
| `l` | Show the current code |
| `q` | Quit the debugger |

In Thonny, use the graphical debug buttons; the text commands above are a reference for command-line pdb.

### A debugging mindset

1. **Reproduce the problem**: find an input that is guaranteed to make it fail.
2. **Narrow the scope**: use bisection — if the program has 100 lines, first check whether the values around line 50 are right.
3. **Explain it to a duck** (rubber duck debugging): read the program out loud line by line to someone else (or to yourself); you often spot the problem halfway through.
4. **Change only one thing at a time**, then run it again.

:::tip[💡 Tip]
`print(f"{variable=}")` and `breakpoint()` are two super-handy debugging weapons. Start with the first; use the second for the complicated cases.
:::

:::warning[⚠️ Common mistake]
`assert` is not for validating user input — `python -O` optimizes all asserts away. To check data, use `if ...: raise ValueError(...)`.
:::

:::example[📝 Example 1: Finding the bug]
**Question**: The function below is meant to compute an average, but it fails when given an empty list. Add an assertion with a message.

```python
def average(scores):
    return sum(scores) / len(scores)
```

**Steps**:

1. Check whether `scores` is empty.
2. Use `assert len(scores) > 0, "scores cannot be empty"`.
3. Then return the average.

**Answer**:

```python
def average(scores):
    assert len(scores) > 0, "scores cannot be empty"
    return sum(scores) / len(scores)

average([])      # AssertionError: scores cannot be empty
```
:::

:::example[📝 Example 2: Tracing a loop with print]
**Question**: The loop below is supposed to add up 1 to 5, but something is off. Use `f"{total=}"` to print the value on each round and find the problem.

```python
total = 0
for i in range(1, 5):
    total += i
print(total)
```

**Steps**:

1. Print `i` and `total` inside the loop.
2. You find it only adds up to 4 (`range(1, 5)` does not include 5).
3. Change it to `range(1, 6)`.

**Answer**:

```python
total = 0
for i in range(1, 6):
    total += i
    print(f"{i=}, {total=}")
print(total)     # 15
```
:::

:::try[🧪 Try it]
Write a function containing `breakpoint()`. Run it, then type `n`, `p`, `c`, and `q` in pdb to try interactive debugging.
:::

:::quiz[🧠 Quiz 10-3]
**1. When reading a traceback, where should you look first?**
- [x] The last line (exception type and message)
- [ ] The first line
- [ ] The file paths in the middle

**2. What happens when `breakpoint()` runs?**
- [x] The program stops at that line and enters the pdb debugger
- [ ] The program exits
- [ ] Every variable is printed

**3. Why shouldn't you use assert to check user input?**
- [x] With `python -O`, asserts are skipped
- [ ] assert only works on strings
- [ ] assert is too slow

**4. In pdb, which key continues to the next breakpoint or the end?**
- [x] `c`
- [ ] `n`
- [ ] `q`
:::

## 10-4 logging: proper logs

`print` is fine for learning and small programs; real projects usually use the **`logging`** module: it lets you control the level shown, add timestamps, and write to a file.

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

logging.debug("Debug details")
logging.info("Program started")
logging.warning("Low disk space")
logging.error("An error occurred")
```

Output (debug is not shown because the level is set to INFO):

```text
2026-12-15 10:00:00,123 [INFO] Program started
2026-12-15 10:00:00,124 [WARNING] Low disk space
2026-12-15 10:00:00,124 [ERROR] An error occurred
```

### The five levels

| Level | Use |
| --- | --- |
| `DEBUG` | Details while developing |
| `INFO` | General information (start, done) |
| `WARNING` | Something looks off, but it still runs |
| `ERROR` | Something failed |
| `CRITICAL` | The whole system is about to go down |

The higher the level, the more serious. When you set `level=logging.WARNING`, neither `DEBUG` nor `INFO` is printed.

### Writing to a file

```python
logging.basicConfig(
    filename="app.log",
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)
```

(The `encoding` parameter requires Python 3.9 or later.)

### Use a logger, not the root logger

In large projects, each module takes its own logger:

```python
import logging

logger = logging.getLogger(__name__)

logger.info("Module starts loading")
```

The advantage is that the log tells you which module wrote it, and you can set levels separately.

:::tip[💡 Tip]
During development, leave the details in with `logging.debug()`; in production, set the level to `INFO` or `WARNING` to turn off the noise without deleting code.
:::

:::warning[⚠️ Common mistake]
Calling `logging.info` over and over inside a loop prints huge amounts of repeated messages, slows the program down, and can fill up the log file. Log only where it is meaningful.
:::

:::example[📝 Example 1: Logging a division with logging]
**Question**: Write a program that sets `a = 10` and `b = 0`, computes `a / b`, and handles division by 0 with `try / except`. On success, log the result with `logging.info`; when dividing by 0, log the error with `logging.error`.

**Steps**:

1. `logging.basicConfig(level=logging.INFO)`.
2. `try`: on a successful division → `logging.info("The result is %s", a / b)`.
3. `except ZeroDivisionError`: log with `logging.error`.

**Answer**:

```python
import logging

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")

try:
    a, b = 10, 0
    logging.info("The result is %s", a / b)
except ZeroDivisionError:
    logging.error("The divisor cannot be 0")
```
:::

:::example[📝 Example 2: Writing logs to a file]
**Question**: Configure logging so messages are written to `app.log` (UTF-8), and emit three messages at different levels.

**Steps**:

1. `basicConfig(filename="app.log", level=logging.DEBUG, ...)`.
2. Call `logging.info`, `logging.warning`, and `logging.error` in turn.
3. Open `app.log` and check its contents.

**Answer**:

```python
import logging

logging.basicConfig(
    filename="app.log",
    level=logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)

logging.info("Program started")
logging.warning("This is just a warning")
logging.error("An error occurred")
```
:::

:::try[🧪 Try it]
Change `level` in the example to `logging.WARNING`, run it again, and see which messages disappear.
:::

:::challenge[🔥 Challenge]
Write a `safe_divide(a, b)` function: use logging to record the arguments and result of each call; on division by 0, use `logging.exception(...)` to print the full traceback and return `None`.
:::

:::key[🔑 Glossary]
**Exception**: an error that happens while the program runs. **`try / except / else / finally`**: the structure for catching exceptions. **`raise`**: raise an exception yourself. **Custom exception**: a class that inherits from `Exception`. **traceback**: the call stack at the moment an error occurs. **`assert`**: an assertion. **`breakpoint()`**: enter the pdb debugger. **`logging`**: a logging tool with controllable levels, timestamps, and output.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the order of logging levels from lowest to highest?**
- [x] DEBUG < INFO < WARNING < ERROR < CRITICAL
- [ ] INFO < DEBUG < ERROR < WARNING
- [ ] ERROR < WARNING < INFO < DEBUG

**2. Which argument do you set to write logs to a file?**
- [x] `filename=`
- [ ] `file=`
- [ ] `path=`

**3. Why use `logger = logging.getLogger(__name__)`?**
- [x] The log knows which module it came from
- [ ] It is shorter to write
- [ ] There is no particular reason
:::

:::tip[💡 Tip]
Several exceptions can share one `except`: `except (ValueError, TypeError) as e:` — when the handling is the same, there is no need to write two separate blocks.
:::

:::exam[🏆 Chapter 10 test]
**1. Which keyword begins the block of code that “might go wrong”?**
- [x] `try`
- [ ] `except`
- [ ] `raise`

**2. What does `int("abc")` raise?**
- [x] `ValueError`
- [ ] `IndexError`
- [ ] `NameError`

**3. What does `10 / 0` raise?**
- [x] `ZeroDivisionError`
- [ ] `ValueError`
- [ ] `TypeError`

**4. Does the `finally` block run?**
- [x] Yes, whether or not there is an exception
- [ ] Only on success
- [ ] Only on failure

**5. What is the syntax for raising an exception yourself?**
- [x] `raise ValueError("message")`
- [ ] `throw ValueError("message")`
- [ ] `raise(ValueError)`

**6. Which class does a custom exception inherit from?**
- [x] `Exception`
- [ ] `Error`
- [ ] `BaseError`

**7. What does the last line of a traceback usually tell you?**
- [x] The type and message of the error
- [ ] The program's author
- [ ] The run time

**8. When running with `python -O`, what is skipped?**
- [x] `assert`
- [ ] `try`
- [ ] `logging`

**9. What is the built-in function that enters the interactive debugger?**
- [x] `breakpoint()`
- [ ] `debug()`
- [ ] `pdb()`

**10. Which logging level is the most serious?**
- [x] `CRITICAL`
- [ ] `DEBUG`
- [ ] `INFO`

**11. To turn off a pile of INFO messages and see only warnings and above, what do you set?**
- [x] `level=logging.WARNING`
- [ ] `level=logging.DEBUG`
- [ ] `level=logging.INFO`

**12. Which line keeps the original exception in the exception chain?**
- [x] `raise RuntimeError("failed") from e`
- [ ] `raise RuntimeError("failed")`
- [ ] `print(e)`
:::
