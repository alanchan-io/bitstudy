---
title: 'Testing & Quality: unittest, pytest and mock'
order: 4
level: 3
minutes: 22
summary: 'Writing tests is not extra work — it is the safety net that lets you change your code with confidence. Learn unittest, pytest, fixtures, parametrized tests and mocks.'
---

:::note[📌 Key points]
“Change one place, break three others” is everyday life on a project with no tests. This chapter shows you how to pin behaviour down with tests: ① the basic structure of `unittest` ② the concise style of `pytest`, fixtures and parametrizing ③ isolating external services with `mock` ④ coverage and testing habits.
:::

## 4-1 Why write tests? Getting started with unittest

A **test** is a piece of code that runs automatically and checks “for this input, this function should produce this output”.

Benefits:

- After changing the code, run the tests once and you know whether you broke something else (**regression testing**).
- Tests are executable documentation: reading the tests tells you how the program is used.
- They push you to break the program into small functions that are easy to test.

### unittest: Python's built-in testing framework

```python
# test_calc.py
import unittest

def add(a, b):
    return a + b

class TestAdd(unittest.TestCase):
    def test_add_positive(self):
        self.assertEqual(add(2, 3), 5)

    def test_add_negative(self):
        self.assertEqual(add(-1, -1), -2)

if __name__ == "__main__":
    unittest.main()
```

Run it:

```text
python -m unittest
python -m unittest test_calc.py -v
```

Common assertion methods:

| Method | Check |
| --- | --- |
| `assertEqual(a, b)` | `a == b` |
| `assertNotEqual(a, b)` | `a != b` |
| `assertTrue(x)` / `assertFalse(x)` | true / false |
| `assertIn(a, b)` | `a in b` |
| `assertRaises(error)` | raises the specified exception |

```python
class TestDivide(unittest.TestCase):
    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            1 / 0
```

:::tip[💡 Tip]
Name test files `test*.py` (by convention starting with `test_`) and test methods with `test`, so the test tools find them automatically.
:::

:::warning[⚠️ Common mistake]
Don't use `print` to judge pass or fail in a test — use `assert*`. A test must be able to say “pass” or “fail” by itself.
:::

:::example[📝 Example 1: Two tests for a function]
**Question**: Write a `unittest` test class for `def square(n): return n * n` that tests at least two cases.

**Steps**:

1. `class TestSquare(unittest.TestCase):`.
2. Write `test_positive`: `self.assertEqual(square(3), 9)`.
3. Write `test_zero`: `self.assertEqual(square(0), 0)`.

**Answer**:

```python
import unittest

def square(n):
    return n * n

class TestSquare(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(square(3), 9)

    def test_zero(self):
        self.assertEqual(square(0), 0)

if __name__ == "__main__":
    unittest.main()
```
:::

:::example[📝 Example 2: Testing an exception]
**Question**: `def safe_div(a, b): ...` raises `ZeroDivisionError` when `b == 0`. Write a test with `assertRaises`.

**Steps**:

1. Use `with self.assertRaises(ZeroDivisionError):`.
2. Inside the block, call the code that should fail.

**Answer**:

```python
class TestSafeDiv(unittest.TestCase):
    def test_zero_raises(self):
        with self.assertRaises(ZeroDivisionError):
            safe_div(10, 0)
```
:::

:::try[🧪 Try it]
Save the test above as `test_calc.py`, run `python -m unittest test_calc.py -v` in the terminal, and see what the output looks like.
:::

:::quiz[🧠 Quiz 4-1]
**1. In `unittest.TestCase`, which method checks that two values are equal?**
- [x] `assertEqual`
- [ ] `assertTrue`
- [ ] `checkEqual`

**2. How should test file names usually begin?**
- [x] `test_`
- [ ] `main_`
- [ ] `my_`

**3. What is `with self.assertRaises(ValueError):` for?**
- [x] Confirming that the code inside the block raises ValueError
- [ ] Catching an error and ignoring it
- [ ] Printing an error message

**4. Why write tests?**
- [x] So you quickly know whether you broke something when you change the code
- [ ] To make the program faster
- [ ] To make the program file smaller
:::

## 4-2 pytest: simpler tests

`pytest` is the most popular third-party testing framework in the community: no classes to write, no `assertEqual` to remember — just Python's `assert`.

```text
python -m pip install pytest
pytest
```

```python
# test_calc.py
def add(a, b):
    return a + b

def test_add_positive():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-1, -1) == -2
```

pytest automatically finds files named `test_*.py` and runs the functions in them whose names start with `test_`. When a test fails, it also tells you the actual and expected values.

### fixture: preparing data for tests

```python
import pytest

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert sum(scores) / len(scores) == 90
```

The fixture's function name is the parameter name — pytest passes in its return value automatically. Handy when you need a list, a database connection or a temporary file.

### parametrize: one test, many data sets

```python
import pytest

@pytest.mark.parametrize("a, b, expected", [
    (2, 3, 5),
    (0, 0, 0),
    (-1, 1, 0),
    (10, -3, 7),
])
def test_add(a, b, expected):
    assert add(a, b) == expected
```

### pytest.raises and tmp_path

```python
import pytest

def test_raises():
    with pytest.raises(ValueError):
        int("abc")

def test_write_file(tmp_path):
    p = tmp_path / "hello.txt"
    p.write_text("hi", encoding="utf-8")
    assert p.read_text(encoding="utf-8") == "hi"
```

`tmp_path` is a built-in pytest fixture that gives each test its own temporary folder.

:::tip[💡 Tip]
Give tests a good name, for example `test_add_negative_numbers_returns_sum`. When it fails, the name itself tells you what broke.
:::

:::warning[⚠️ Common mistake]
pytest test file names must match `test_*.py` or `*_test.py`, and function names must start with `test_`; otherwise they will not be run.
:::

:::example[📝 Example 1: Testing an average function with pytest]
**Question**: `def average(scores): return sum(scores) / len(scores)`. Write a fixture that provides `[80, 90, 100]` and test that the average is 90.

**Steps**:

1. `@pytest.fixture def scores()`.
2. `def test_average(scores): assert average(scores) == 90`.

**Answer**:

```python
import pytest

def average(scores):
    return sum(scores) / len(scores)

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert average(scores) == 90
```
:::

:::example[📝 Example 2: Parametrized tests]
**Question**: Use `@pytest.mark.parametrize` to test `is_even(n)`: 0, 2 and 4 should be True; 1 and 3 should be False.

**Steps**:

1. Write `is_even(n)` that returns `n % 2 == 0`.
2. Use parametrize to list `(n, expected)`.

**Answer**:

```python
import pytest

def is_even(n):
    return n % 2 == 0

@pytest.mark.parametrize("n, expected", [(0, True), (2, True), (4, True), (1, False), (3, False)])
def test_is_even(n, expected):
    assert is_even(n) == expected
```
:::

:::try[🧪 Try it]
After installing pytest, save the example as `test_calc.py` and run `pytest -v` to see the result of each test.
:::

:::quiz[🧠 Quiz 4-2]
**1. How should a pytest test function's name begin?**
- [x] `test_`
- [ ] `check_`
- [ ] `assert_`

**2. What does a function decorated with `@pytest.fixture` do?**
- [x] Passes its return value to a test parameter of the same name
- [ ] Runs automatically twice
- [ ] Turns into a unit of length

**3. What is `@pytest.mark.parametrize` for?**
- [x] Running the same test with several sets of parameters
- [ ] Marking a test as failed
- [ ] Skipping a test

**4. What is `tmp_path`?**
- [x] A built-in pytest fixture for a temporary folder
- [ ] The root directory of the operating system
- [ ] A function
:::

## 4-3 mock and monkeypatch

Some functions call “things outside”: the network, the clock, random numbers, a database. In tests we don't want to actually hit the network, and we don't want to wait 3 seconds — that is when we use a **mock** to replace those calls.

### unittest.mock.patch

```python
# app.py
import random

def roll():
    return random.randint(1, 6)
```

```python
# test_app.py
from unittest.mock import patch
import app

def test_roll():
    with patch("app.random.randint", return_value=4):
        assert app.roll() == 4
```

`patch` replaces `app.random.randint` inside the `with` block with a fake function that “always returns 4”, and restores it automatically when you leave the block.

It can also be used as a decorator:

```python
@patch("app.random.randint", return_value=4)
def test_roll(mock_randint):
    assert app.roll() == 4
    mock_randint.assert_called_once_with(1, 6)
```

### MagicMock

When you don't specify a return value, `patch` uses a `MagicMock`: it accepts any call and returns another Mock. You can check afterwards how it was called:

```python
from unittest.mock import MagicMock

m = MagicMock(return_value=10)
print(m(2, 3))          # 10
m.assert_called_once_with(2, 3)
```

### monkeypatch: the pytest version

```python
def test_roll(monkeypatch):
    monkeypatch.setattr("app.random.randint", lambda a, b: 4)
    assert app.roll() == 4
```

`monkeypatch` restores everything automatically after the test ends; it is great for replacing functions in a module or environment variables.

:::tip[💡 Tip]
The target of a mock is “**where you use it**”: when `app.py` has `import random`, `app.random` and `random` are the same module object, so patching either `"app.random.randint"` or `"random.randint"` works. But if the code says `from random import randint`, then `randint` is already bound into the `app` namespace, so you must patch `"app.randint"`; patching `"random.randint"` has no effect on `app.roll()`.
:::

:::warning[⚠️ Common mistake]
Don't call a real network API, really send email, or really write to the production database in tests. Use a mock or fake data made for tests, and your tests will be fast and stable.
:::

:::example[📝 Example 1: Mocking the clock]
**Question**: `app.py` contains `from datetime import date` and `def is_weekend(): return date.today().weekday() >= 5`. Write a test that mocks `today` to a Saturday (weekday() == 5) and confirms it returns `True`.

**Steps**:

1. Use `patch` to replace `app.date`.
2. Set `today.return_value.weekday.return_value = 5`.
3. `assert is_weekend() is True`.

**Answer**:

```python
from unittest.mock import patch
import app

def test_is_weekend():
    with patch("app.date") as mock_date:
        mock_date.today.return_value.weekday.return_value = 5
        assert app.is_weekend() is True
```
:::

:::example[📝 Example 2: Replacing a function with monkeypatch]
**Question**: `greet_user()` calls `get_name()`. Use `monkeypatch` to replace `get_name` with a function that returns `"Tester"`, and check the result.

**Steps**:

1. `monkeypatch.setattr(app, "get_name", lambda: "Tester")`.
2. `assert app.greet_user() == "Hello, Tester!"`.

**Answer**:

```python
import app

def test_greet_user(monkeypatch):
    monkeypatch.setattr(app, "get_name", lambda: "Tester")
    assert app.greet_user() == "Hello, Tester!"
```
:::

:::try[🧪 Try it]
Use `unittest.mock.patch` to make `random.choice` always return `"Xiao Ming"`, and test that the “draw lots” program always picks Xiao Ming.
:::

:::quiz[🧠 Quiz 4-3]
**1. What is the main purpose of a mock?**
- [x] Replacing external dependencies so tests are stable and fast
- [ ] Making the program faster
- [ ] Encrypting data

**2. After you leave the `with patch("app.random.randint", return_value=4):` block, what happens?**
- [x] The original function is restored automatically
- [ ] It is permanently changed to return 4
- [ ] The app module is deleted

**3. After the test ends, the effect of `monkeypatch.setattr` is?**
- [x] Restored automatically
- [ ] Kept forever
- [ ] Makes the program slower
:::

## 4-4 Coverage and testing habits

### Coverage

**Coverage** means “what percentage of your program's code the tests actually execute when they run”.

```text
python -m pip install coverage
coverage run -m pytest
coverage report
```

Or install `pytest-cov`:

```text
pytest --cov=app
```

Coverage is a reference for “have I missed anything?”, not a goal — 100% coverage does not mean there are no bugs.

### What should you test?

| Type | Example |
| --- | --- |
| Normal case | `add(2, 3) == 5` |
| Edge case | empty list, 0, negative numbers, the maximum value |
| Error case | division by zero, file not found, wrong input type |

### The AAA pattern

A good test usually has three parts:

```python
def test_discount():
    # Arrange: prepare the data
    price = 100
    # Act: perform the action under test
    result = apply_discount(price, 20)
    # Assert: check the result
    assert result == 80
```

### TDD: write the test before the code

The **Test-Driven Development** cycle:

1. **Red**: write a test that fails first.
2. **Green**: write the least code to make the test pass.
3. **Refactor**: tidy the code under the protection of the tests.

### Myths

- “The program is small, no need to test” → small functions are the easiest, and the most worthwhile, to test.
- “No time to write tests” → a project without tests gets slower and slower to change.
- “You have to reach 100%” → chasing the coverage number just makes you write a pile of useless tests.

:::tip[💡 Tip]
Whenever you fix a bug, first write a test that reproduces the bug, then fix the code. That way the bug never comes back.
:::

:::warning[⚠️ Common mistake]
Tests must be **independent of each other**: don't rely on files or global variables left behind by the previous test, or the whole batch falls apart when the running order changes.
:::

:::example[📝 Example 1: Testing from three angles]
**Question**: `def discount(price): if price < 0: raise ValueError; return price * 0.9`. Write one test each for the normal case, the edge case and the error case.

**Steps**:

1. Normal: `discount(100) == 90.0`.
2. Edge: `discount(0) == 0`.
3. Error: `discount(-5)` raises `ValueError`.

**Answer**:

```python
import pytest

def test_discount_normal():
    assert discount(100) == 90.0

def test_discount_zero():
    assert discount(0) == 0

def test_discount_negative():
    with pytest.raises(ValueError):
        discount(-5)
```
:::

:::example[📝 Example 2: Write a test first when fixing a bug]
**Question**: `is_palindrome(s)` checks whether a string is a palindrome. Someone reported “it gives the wrong answer when the letter case differs”. Write a failing test first, then fix it.

**Steps**:

1. Write `assert is_palindrome("Abba") is True`.
2. The original version probably compares without lowercasing → the test fails.
3. Change it to `s = s.lower()` before comparing.

**Answer**:

```python
def is_palindrome(s: str) -> bool:
    s = s.lower()
    return s == s[::-1]

def test_palindrome_mixed_case():
    assert is_palindrome("Abba") is True
```
:::

:::try[🧪 Try it]
For a small function you have written before, quickly write 2–3 tests and run them with `pytest -v`.
:::

:::challenge[🔥 Challenge]
Write a `WordCounter` class: `add(word)` adds to a count, `top(n)` returns the top n. Write at least 4 pytest tests for it (including the edge case: no words added yet).
:::

:::key[🔑 Glossary]
**Test**: code that automatically checks a program's behaviour. **`unittest`**: the built-in testing framework. **`pytest`**: a third-party testing framework that uses `assert`. **fixture**: data / environment prepared for a test. **`parametrize`**: parametrized testing. **mock**: replacing external dependencies. **`monkeypatch`**: pytest's replacement tool. **Coverage**: the proportion of code the tests execute. **TDD**: write the test before the code.
:::

:::quiz[🧠 Quiz 4-4]
**1. What does the coverage tool measure?**
- [x] The proportion of code executed while the tests run
- [ ] The execution speed of the program
- [ ] How many lines the program has

**2. Which is an example of an “edge case”?**
- [x] An empty list, 0, negative numbers
- [ ] The most common input
- [ ] A comment in the code

**3. What are the three words of the AAA pattern?**
- [x] Arrange, Act, Assert
- [ ] Add, Apply, Answer
- [ ] Ask, Answer, Agree

**4. What is the first step of TDD?**
- [x] Write a test that fails first
- [ ] Write the complete program first
- [ ] Write the documentation first
:::

:::tip[💡 Tip]
Don't compare floats directly with `==`; use `pytest.approx`: `assert result == pytest.approx(0.3)` tolerates tiny floating-point errors.
:::

:::exam[🏆 Chapter 4 test]
**1. Which method is used in unittest to check equality?**
- [x] `assertEqual`
- [ ] `assertIs`
- [ ] `same`

**2. Test file names usually begin with what?**
- [x] `test_`
- [ ] `demo_`
- [ ] `unit_`

**3. Which keyword do pytest tests use directly to check?**
- [x] `assert`
- [ ] `check`
- [ ] `expect`

**4. How is a function decorated with `@pytest.fixture` used?**
- [x] Use the fixture name as a parameter of the test function
- [ ] Call it manually twice
- [ ] Put it in `__init__`

**5. What does `@pytest.mark.parametrize` do?**
- [x] One test case per set of parameters
- [ ] Skips the test
- [ ] Marks the test as failed

**6. What is `pytest.raises(ValueError)` for?**
- [x] Confirm that the program raises ValueError
- [ ] Catch the error and ignore it
- [ ] Change the error type

**7. What problem does a mock mainly solve?**
- [x] Isolating external dependencies (network, clock, randomness)
- [ ] Making the program faster
- [ ] Generating documentation

**8. In pytest, which fixture automatically restores replacements after a test?**
- [x] `monkeypatch`
- [ ] `tmp_path`
- [ ] `capsys`

**9. Which is NOT a property a good test should have?**
- [x] Depending on the result of the previous test
- [ ] Independent
- [ ] Repeatable

**10. In the AAA pattern, what is `Act`?**
- [x] Perform the action under test
- [ ] Prepare the data
- [ ] Check the result

**11. What is the TDD cycle?**
- [x] Red → Green → Refactor
- [ ] Write → Run → Done
- [ ] Plan → Do → Check

**12. Why do we say “100% coverage does not mean there are no bugs”?**
- [x] Code having been executed does not mean every output is correct
- [ ] Because coverage is fake
- [ ] Because the tests are too slow
:::
