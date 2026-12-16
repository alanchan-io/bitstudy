---
title: Simple GUIs and Testing
order: 9
level: 3
minutes: 24
summary: 'Build a small window with Tkinter that lets you choose a file, press buttons and see the result, and write tests for the core logic with pytest.'
---

:::note[📌 Chapter overview]
Not everyone wants to type commands; a small window makes a tool easier to share. This chapter uses the built-in `tkinter` to build a graphical interface, then pulls the "core logic" out into its own functions and uses `pytest` to write automated tests, so that changing the program later will not break what already works. `pytest` is an external package: install it first with Thonny's "Tools → Manage packages".
:::

## 9-1 Your first Tkinter window

`tkinter` is Python's built-in graphical user interface (GUI) library, and needs no separate installation. The smallest window looks like this:

```python
import tkinter as tk

root = tk.Tk()
root.title("My first window")
root.geometry("400x300")

label = tk.Label(root, text="Hello, Tkinter!")
label.pack(pady=20)

root.mainloop()
```

Let's take it apart:

1. `root = tk.Tk()`: creates the main window.
2. `root.title(...)`, `root.geometry("400x300")`: set the title and the size.
3. `tk.Label(...)`: creates a text label (a widget).
4. `label.pack(...)`: puts the label into the window; `pady=20` adds space above and below.
5. `root.mainloop()`: enters the event loop and waits for the user to do something.

Common widgets:

| Widget | Purpose |
| --- | --- |
| `Label` | Text label |
| `Button` | Button (`command=` names the function to call when it is pressed) |
| `Entry` | Single-line input box |
| `Text` | Multi-line input / display area |
| `Frame` | Container, used for grouping |

For layout you can use `.pack()` (top to bottom) or `.grid(row=, column=)` (table-like).

:::tip[💡 Tip]
`root.mainloop()` must go at the end of the program; it keeps the window open until you close it.
:::

:::warning[⚠️ Common mistake]
The `command=choose_file` of a `Button` is "the function itself" — do not add parentheses and write `command=choose_file()`: with parentheses it runs immediately when the button is created, instead of waiting until the button is pressed.
:::

:::example[📝 Example 1: Create the simplest window]
**Task**: Write a program that opens a 360×240 window titled "Test window", with a label in the middle showing "Hello".

**Steps**:

1. `root = tk.Tk()`.
2. `root.title("Test window")`, `root.geometry("360x240")`.
3. `tk.Label(root, text="Hello").pack(pady=20)`, and finally `root.mainloop()`.

**Answer**:

```python
import tkinter as tk

root = tk.Tk()
root.title("Test window")
root.geometry("360x240")
tk.Label(root, text="Hello").pack(pady=20)
root.mainloop()
```
:::

:::example[📝 Example 2: A button shows a message]
**Task**: Add a button that changes the label text to "Pressed" when it is clicked.

**Steps**:

1. Create the label and the button.
2. Write an `on_click()` function that uses `label.config(text="Pressed")` to change the text.
3. Set the button's `command=on_click`.

**Answer**:

```python
import tkinter as tk

root = tk.Tk()
root.title("Button example")

label = tk.Label(root, text="Not pressed yet")
label.pack(pady=10)


def on_click():
    label.config(text="Pressed")


tk.Button(root, text="Click me", command=on_click).pack()
root.mainloop()
```
:::

:::quiz[🧠 Quiz 9-1]
**1. Which line creates the main Tkinter window?**
- [x] `tk.Tk()`
- [ ] `tk.Window()`
- [ ] `tk.root()`

**2. Which function keeps the window open and waits for interaction?**
- [x] `root.mainloop()`
- [ ] `root.show()`
- [ ] `root.wait()`

**3. What should go in a `Button`'s `command=`?**
- [x] The function itself (without parentheses)
- [ ] The result of calling the function
- [ ] A piece of text
:::

## 9-2 Choosing a file, buttons and showing the result

The most useful kind of small-tool interface is: "choose a file → press a button → see the result". Use `filedialog` to choose a file and `messagebox` to show a message:

```python
import tkinter as tk
from tkinter import filedialog, messagebox
from pathlib import Path


def choose_file() -> None:
    filename = filedialog.askopenfilename(
        title="Choose a CSV file",
        filetypes=[("CSV files", "*.csv"), ("All files", "*.*")],
    )
    if not filename:
        return
    path = Path(filename)
    result_label.config(text=f"Selected: {path.name}")


root = tk.Tk()
root.title("Report tool")
root.geometry("420x200")

tk.Button(root, text="Choose file", command=choose_file).pack(pady=10)
result_label = tk.Label(root, text="No file selected yet")
result_label.pack()

root.mainloop()
```

- `filedialog.askopenfilename()` opens the system's file chooser and returns the **path string of the file**; when the user presses Cancel it returns the empty string `""`.
- `filetypes` limits the kinds of files you can see.
- `messagebox.showinfo("Title", "Message")` pops up a message box.

A good habit is to **pull the core logic out into its own function**, and let the interface only call it:

```python
def summarize(path: Path) -> str:
    """Read the CSV and return a summary like 'N rows in total'."""
    import csv

    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    return f"{len(rows)} rows in total"
```

That way `summarize()` can be tested without a window (we will use this in the next section).

:::tip[💡 Tip]
Put "read the file, do the numbers, produce the text" in ordinary functions, and "open the window, wire up the buttons" in another file. When the code is split up like this, tests are easy to write and problems are easy to find.
:::

:::warning[⚠️ Common mistake]
`askopenfilename()` can return an empty string (the user cancelled), so remember to check `if not filename: return` first; otherwise opening a file with an empty path later will fail.
:::

:::example[📝 Example 1: Show the file name and its folder]
**Task**: After a file is chosen, show the file name and the name of its folder in the label (get them with `Path`).

**Steps**:

1. Use `path = Path(filename)`.
2. `path.name` is the file name, and `path.parent.name` is the folder name.
3. Update with `result_label.config(text=...)`.

**Answer**:

```python
from pathlib import Path

filename = "/home/me/documents/report.csv"
path = Path(filename)
text = f"File: {path.name} (in {path.parent.name})"
print(text)
```
:::

:::example[📝 Example 2: No file chosen, no calculation]
**Task**: When the "Calculate" button is pressed, if no file has been chosen yet, show a notice with `messagebox`.

**Steps**:

1. Use a variable `selected_path: Path | None = None` to remember the chosen file.
2. When Calculate is pressed, check `if selected_path is None:` and call `messagebox.showwarning("Notice", "Please choose a file first")`.
3. Otherwise call `summarize(selected_path)` and update the label.

**Answer**:

```python
from pathlib import Path
from tkinter import messagebox

selected_path: Path | None = None
if selected_path is None:
    messagebox.showwarning("Notice", "Please choose a file first")
else:
    print("Starting calculation", selected_path.name)
```
:::

:::quiz[🧠 Quiz 9-2]
**1. What does `filedialog.askopenfilename()` return when the user clicks Cancel?**
- [x] The empty string `""`
- [ ] `None`
- [ ] The program raises an error

**2. Why put the core logic (such as reading a CSV or doing a calculation) in its own function?**
- [x] It can be tested without a window, and it is easier to reuse
- [ ] It makes the window bigger
- [ ] Tkinter requires it

**3. Which one shows a warning in a pop-up dialog?**
- [x] `messagebox.showwarning(...)`
- [ ] `print(...)`
- [ ] `Label(...)`
:::

## 9-3 Writing tests with pytest

When a program is changed again and again, the thing you worry about most is "something that used to work is now broken". **Automated tests** are pieces of checking code: when you run them, they automatically confirm whether each function's output is correct, so you do not have to click through everything by hand every time.

`pytest` is the most widely used testing tool (install `pytest` in Thonny first). The convention is to put tests in files whose names start with `test_`, in functions whose names start with `test_`, using `assert` inside:

```python
# report.py
def total_amounts(rows: list[dict]) -> int:
    return sum(int(row["amount"]) for row in rows)
```

```python
# test_report.py
from report import total_amounts


def test_total_amounts_basic():
    rows = [{"amount": "10"}, {"amount": "20"}]
    assert total_amounts(rows) == 30


def test_total_amounts_empty():
    assert total_amounts([]) == 0
```

How to run it:

- **With a terminal**: run `pytest` (or `python -m pytest`) in the project folder.
- **With Thonny only**: add this at the end of the test file:

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```

Then press "Run" on the test file in Thonny and you will see the test results.

`tmp_path` is a temporary folder provided by pytest, used to create temporary files inside a test (without cluttering your computer):

```python
import csv
from pathlib import Path


def read_rows(path: Path) -> list[dict]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def test_read_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n", encoding="utf-8")
    rows = read_rows(path)
    assert len(rows) == 1
    assert rows[0]["amount"] == "100"
```

:::tip[💡 Tip]
Have each test check one thing, and give it a name that says clearly what it checks (for example `test_total_amounts_empty`). When a test fails, you know straight away which piece of functionality broke.
:::

:::warning[⚠️ Common mistake]
If a test function's name does not start with `test_`, pytest will not run it. Both the file name and the function names must start with `test_`.
:::

:::example[📝 Example 1: Two tests for one function]
**Task**: The function `is_even(n)` returns `n % 2 == 0`. Write two tests: even numbers return True, odd numbers return False.

**Steps**:

1. Create `test_even.py` and import `is_even`.
2. Write `test_is_even_true()` using `assert is_even(4)`.
3. Write `test_is_even_false()` using `assert not is_even(3)`.

**Answer**:

```python
from report import is_even


def test_is_even_true():
    assert is_even(4)


def test_is_even_false():
    assert not is_even(3)
```
:::

:::example[📝 Example 2: Testing file reading with tmp_path]
**Task**: Write a test that uses `tmp_path` to create a CSV with two rows of data, and checks that `read_rows()` reads 2 rows.

**Steps**:

1. `path = tmp_path / "sample.csv"`.
2. `path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")`.
3. `assert len(read_rows(path)) == 2`.

**Answer**:

```python
from report import read_rows


def test_read_rows_two_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")
    assert len(read_rows(path)) == 2
```
:::

:::quiz[🧠 Quiz 9-3]
**1. Which functions does pytest run automatically?**
- [x] Functions whose names start with `test_`
- [ ] All functions
- [ ] Only the `main()` function

**2. Which statement do you use in a test to check whether the result is correct?**
- [x] `assert`
- [ ] `print`
- [ ] `check`

**3. What is `tmp_path`?**
- [x] A temporary folder provided by pytest, used to create test files
- [ ] A function
- [ ] The computer's temporary folder, which you have to clean up yourself
:::

## 9-4 Working tests into your workflow

Once you have written tests, when do you run them? The answer is: **after every change to the program, and before you share it with anyone**. Make testing a habit:

1. First write a small function (the core logic).
2. Write 1–3 tests for it (the normal case, the edge case, the error case).
3. After changing the program, run the tests again; if everything is green, you can relax.

**Error cases** can be checked with tests too — with `pytest.raises`:

```python
import pytest


def parse_amount(text: str) -> int:
    return int(text)


def test_parse_amount_ok():
    assert parse_amount("120") == 120


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```

A project could look like this:

```text
organizer/
├── report.py           ← core logic (can be imported and tested)
├── test_report.py      ← tests
├── gui.py              ← Tkinter interface (only calls report.py)
└── README.md
```

`gui.py` is only responsible for "taking input, calling `report.py`, and showing the result"; `test_report.py` only tests `report.py` and does not need to open a window.

:::tip[💡 Tip]
A small workflow: **change one line → run the tests → if they are green, carry on**. Do not wait until you have written a whole pile of code before running them; by then it is hard to know which step introduced the error.
:::

:::warning[⚠️ Common mistake]
Do not loosen the tests just to make them pass (for example, deleting an `assert`). A failing test usually means there is a problem in the program; find the cause first.
:::

:::example[📝 Example 1: Testing a case that raises an exception]
**Task**: Write a test that confirms `parse_amount("abc")` raises `ValueError`.

**Steps**:

1. Wrap the call in `with pytest.raises(ValueError):`.
2. Call `parse_amount("abc")` inside it.

**Answer**:

```python
import pytest


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```
:::

:::example[📝 Example 2: Running a test file with Thonny]
**Task**: You do not want to open a terminal. How do you run `test_report.py` in Thonny?

**Steps**:

1. Add `if __name__ == "__main__": import pytest; raise SystemExit(pytest.main([__file__]))` at the end of the test file.
2. Open that test file in Thonny and press "Run".
3. The Shell below shows the test results (how many passed).

**Answer**:

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```
:::

:::try[🧪 Try it]
Write three tests for `total_amounts()` from chapter 3: a normal total, an empty list returning 0, and a non-number raising `ValueError`. Run the test file in Thonny and confirm all three pass.
:::

:::challenge[🔥 Challenge]
Write tests for `plan_moves()` from chapter 2: use `tmp_path` to create a few files and check that the returned list has the right number of items and that the destination paths are correct.
:::

:::key[🔑 Key terms]
**Tkinter**: Python's built-in GUI library. **widget**: a component on a window (Label, Button, Entry…). **`mainloop()`**: the event loop that keeps the window open. **`filedialog.askopenfilename`**: opens the file chooser. **`messagebox`**: shows a pop-up message box. **pytest**: a commonly used testing framework. **`assert`**: the assertion used in tests. **`tmp_path`**: the temporary-folder fixture that pytest provides. **`pytest.raises`**: confirms that a piece of code raises the specified exception.
:::

:::quiz[🧠 Quiz 9-4]
**1. To test that `parse_amount("abc")` raises `ValueError`, which form should you use?**
- [x] `with pytest.raises(ValueError): parse_amount("abc")`
- [ ] `assert parse_amount("abc") == ValueError`
- [ ] `try: parse_amount("abc")`

**2. In a well-organised project, where does the core logic live?**
- [x] In its own module (for example `report.py`), which can be imported and tested
- [ ] Deep inside `gui.py`
- [ ] In the README

**3. When a test fails, what is the right thing to do?**
- [x] Find where the program is wrong and fix it
- [ ] Delete the `assert`
- [ ] Ignore it
:::

:::exam[🏆 Chapter 9 test]
**1. Which library is Python's built-in graphical user interface library?**
- [x] `tkinter`
- [ ] `pyside`
- [ ] `electron`

**2. Which line creates the main window?**
- [x] `root = tk.Tk()`
- [ ] `root = tk.Window()`
- [ ] `tk.create_window()`

**3. What keeps the window open and waits for the user to act?**
- [x] `root.mainloop()`
- [ ] `root.close()`
- [ ] `root.update`

**4. In `Button(root, text="OK", command=on_click)`, what should `command` hold?**
- [x] The function itself, without parentheses
- [ ] `on_click()`
- [ ] The string `"on_click"`

**5. When the user cancels the file chooser, what does `filedialog.askopenfilename()` return?**
- [x] An empty string
- [ ] None
- [ ] An error is raised

**6. What is the naming convention for test files and test functions?**
- [x] Start with `test_`
- [ ] Start with `check_`
- [ ] `main_`

**7. Which statement checks in a test that a function returned the right value?**
- [x] `assert`
- [ ] `print`
- [ ] `return`

**8. What is the `tmp_path` fixture used for?**
- [x] Providing a temporary folder for creating files in tests
- [ ] Storing test results
- [ ] Closing the window

**9. To test that "a call raises ValueError", you should use?**
- [x] `pytest.raises(ValueError)`
- [ ] `assert ValueError`
- [ ] `except ValueError`

**10. Why keep the core logic and the GUI separate?**
- [x] The core logic can be tested on its own, and the program is easier to maintain
- [ ] Because Tkinter does not support functions
- [ ] To make the window look nicer
:::
