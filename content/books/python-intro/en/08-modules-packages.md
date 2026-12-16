---
title: Modules, Packages & Virtual Environments
order: 8
level: 2
minutes: 22
summary: Use import to work with the standard library and other people's code, split your own code into modules and packages, and manage project environments with pip and venv.
---

:::note[📌 Key points]
You don't have to build everything yourself: Python comes with a rich **standard library**, and the community offers thousands of packages. In this chapter you will learn: use `import` to use modules, split your own code into modules and packages, install packages with `pip`, and use `venv` to isolate each project's environment.
:::

## 8-1 Using modules with import

A **module** is simply a `.py` file. Python ships with many built-in modules, called the **standard library** — they are ready to use as soon as Python is installed.

```python
import math

print(math.sqrt(16))    # 4.0
print(math.pi)         # 3.141592653589793
```

`import math` loads the whole `math` module; after that you call things with “module name.function name”.

### Four ways to write an import

```python
# 1) import the whole module
import math
print(math.sqrt(16))

# 2) from module import name (take what's inside directly)
from math import sqrt, pi
print(sqrt(16), pi)

# 3) give it an alias
import math as m
print(m.sqrt(16))

# 4) from module import name as alias
from math import sqrt as square_root
print(square_root(16))
```

⚠️ Try to avoid writing `from math import *`: it dumps every name into your namespace, so names can easily overwrite one another, and you can't tell where a function came from.

### See what's inside a module

```python
import math
print(dir(math))      # list every name in the module
help(math.sqrt)       # show the function's documentation
```

### A few common standard library modules

```python
import random
print(random.randint(1, 6))           # roll a die (1 to 6)
print(random.choice(["red", "green", "blue"]))   # pick one at random

from datetime import date
print(date.today())                    # a format like 2026-12-15

from statistics import mean
print(mean([80, 90, 100]))             # 90
```

:::tip[💡 Tip]
Before you need a feature, first ask “does the standard library have it?”: for math use `math`, for randomness use `random`, for dates use `datetime`, for file paths use `pathlib`. Reinvent the wheel as little as possible.
:::

:::warning[⚠️ Common mistake]
A module name colliding with a variable name: after `import math`, if you then use `math = 3` as an ordinary variable, the module name is overwritten by the number 3, and calling `math.sqrt(16)` gives `AttributeError: 'int' object has no attribute 'sqrt'`. Don't use module names as ordinary variables, and don't name function parameters `math` or other module names.
:::

:::example[📝 Example 1: Computing a right triangle's hypotenuse with math]
**Question**: The two legs have lengths 3 and 4. Use `math.hypot` to compute the length of the hypotenuse.

**Steps**:

1. `import math`.
2. Call `math.hypot(3, 4)`.
3. Print the result.

**Answer**:

```python
import math
print(math.hypot(3, 4))   # 5.0
```
:::

:::example[📝 Example 2: A lottery draw program]
**Question**: Pick one person at random from `["Ming", "Mei", "Hua", "Qiang"]`.

**Steps**:

1. `import random`.
2. Use `random.choice()` to pick one.
3. Print the result.

**Answer**:

```python
import random
students = ["Ming", "Mei", "Hua", "Qiang"]
print(random.choice(students))
```
:::

:::quiz[🧠 Quiz 8-1]
**1. Which line lets you call `sqrt` from the `math` module?**
- [x] `math.sqrt(9)` after `import math`
- [ ] `sqrt(9)` after `import math`
- [ ] `math.sqrt(9)` after `import sqrt`

**2. After `from math import pi`, how do you use the value of pi?**
- [x] `pi`
- [ ] `math.pi`
- [ ] `from.pi`

**3. Why is `from math import *` not recommended?**
- [x] It dumps many names into your namespace, so they easily collide
- [ ] It is a syntax error
- [ ] It is slower

**4. Which standard library module should you use to generate random numbers?**
- [x] `random`
- [ ] `os`
- [ ] `json`
:::

## 8-2 Building your own modules and packages

Any `.py` file can be `import`ed. Suppose you have a project folder like this:

```text
myproject/
├─ main.py
├─ utils.py
└─ tools/
   ├─ __init__.py
   └─ text.py
```

**`utils.py`**:

```python
PI = 3.14

def add(a, b):
    return a + b
```

**`main.py`**:

```python
import utils

print(utils.add(2, 3))     # 5
print(utils.PI)            # 3.14

from utils import add
print(add(10, 20))         # 30
```

### Packages

Put an `__init__.py` file inside a folder, and the folder becomes a **package**, which you can import with `folder.module`:

**`tools/text.py`**:

```python
def shout(text):
    return text.upper() + "!"
```

**`main.py`**:

```python
from tools.text import shout

print(shout("hello"))      # HELLO!
```

`__init__.py` can be an empty file; you can also put code in it so that the package provides handy functions as soon as it is imported.

### Where does Python look for modules?

When you write `import utils`, Python checks the paths listed in `sys.path` in this order:

1. The folder containing the executable (the program you are running).
2. The folders named by the `PYTHONPATH` environment variable (if set).
3. The standard library's location.
4. `site-packages` (packages installed with `pip`).

```python
import sys
print(sys.path)
```

:::tip[💡 Tip]
Use lowercase with underscores for module file names (for example `data_utils.py`), matching the name you will write when you `import` it later.
:::

:::warning[⚠️ Common mistake]
**Don't name your own files `random.py`, `math.py`, `json.py`** or after other standard library modules — Python finds your file first, so `import random` ends up importing your own file and breaks everyone else's code. Likewise, don't name a file `test.py` — it clashes with testing tools.
:::

:::example[📝 Example 1: Moving a function into a module]
**Question**: Save the function below as `calc.py`, then import and use it from `main.py`:

```python
def area(w, h):
    return w * h
```

**Steps**:

1. Create a new file `calc.py` and write the `area` function in it.
2. In `main.py`, write `from calc import area`.
3. Print `area(3, 4)`.

**Answer**:

```python
# calc.py
def area(w, h):
    return w * h

# main.py
from calc import area
print(area(3, 4))     # 12
```
:::

:::example[📝 Example 2: Creating a package]
**Question**: Create a `shapes/` package containing `circle.py` (`area(r)`) and `square.py` (`area(s)`). Import them from `main.py` and call each once.

**Steps**:

1. Make the folder `shapes/` and put an empty `__init__.py` inside.
2. Create `shapes/circle.py` and `shapes/square.py`.
3. In `main.py`, use `from shapes.circle import area as circle_area` and so on.

**Answer**:

```python
# shapes/circle.py
def area(r):
    return 3.14159 * r ** 2

# shapes/square.py
def area(s):
    return s * s

# main.py
from shapes.circle import area as circle_area
from shapes.square import area as square_area
print(circle_area(2), square_area(3))
```
:::

:::try[🧪 Try it]
In your project folder, create a `greet.py` with `def hello(name): return f"Hi, {name}"`, then import it from another file and call it.
:::

:::quiz[🧠 Quiz 8-2]
**1. Which file do you normally put in a folder to make it a package?**
- [x] `__init__.py`
- [ ] `index.py`
- [ ] `package.json`

**2. What is the correct import for the `shout` function in the file `tools/text.py`?**
- [x] `from tools.text import shout`
- [ ] `from tools/text import shout`
- [ ] `import shout`

**3. Why shouldn't you name your own file `random.py`?**
- [x] Python imports your file first, shadowing the standard library's `random`
- [ ] File names can't contain numbers
- [ ] It is slower
:::

## 8-3 pip and the venv virtual environment

:::tip[💡 Tip: You can skip the terminal]
The commands below are only for reference. In Thonny you can install packages through “Tools → Manage packages” in the graphical interface; beginners do not need to memorise terminal commands yet.
:::

Beyond the standard library, there are thousands of **third-party packages** you can use. [PyPI](https://pypi.org/) is the repository for these packages, and `pip` is the installation tool.

### Installing packages

```text
python -m pip install requests
```

- `python -m pip` is much the same as typing `pip` directly, but the former guarantees you are using the same Python.
- Once installed, you can `import requests` in your program.

```text
python -m pip list            # list the installed packages
python -m pip show requests   # show information about a package
python -m pip uninstall requests
```

### Why do you need a virtual environment?

If project A has `requests 2.0` installed and project B needs `requests 3.0`, installing everything in one place on your computer makes them fight each other. A **virtual environment** is a little drawer of its own for each project:

```text
python -m venv .venv
```

This creates a `.venv/` folder in the current folder. Then **activate** it:

- **Windows**: `.venv\Scripts\activate`
- **macOS/Linux**: `source .venv/bin/activate`

After activation, `(.venv)` appears at the front of the terminal prompt, showing that you are now using this environment. To leave it, type `deactivate`.

### Recording what this project uses

```text
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
```

- `requirements.txt` records all packages and their versions.
- When someone else gets your project, `pip install -r requirements.txt` gives them exactly the same environment.
- Do **not** upload the `.venv/` folder to GitHub (add it to `.gitignore`): it belongs to each person's own computer.

:::tip[💡 Tip]
The first thing to do for every new project: `python -m venv .venv` → activate → `pip install`. Make it a habit and version conflicts will stop tormenting you.
:::

:::warning[⚠️ Common mistake]
If you installed a package but can't `import` it, usually “the Python you installed into” and “the Python you are running” are not the same one (for example, one is the system Python and the other is the virtual environment). Check whether `(.venv)` appears at the front of the terminal prompt.
:::

:::example[📝 Example 1: Recording the environment]
**Question**: You have already installed requests in your project with `pip install requests`. How do you save the current list of packages to `requirements.txt`?

**Steps**:

1. Make sure the virtual environment is activated.
2. `pip freeze` prints all packages and versions.
3. Use `>` to save the output to a file.

**Answer**:

```text
python -m pip freeze > requirements.txt
```
:::

:::example[📝 Example 2: Rebuilding the environment on a new computer]
**Question**: A colleague gives you a folder containing `requirements.txt`. How do you set up the environment?

**Steps**:

1. Create and activate a virtual environment.
2. Use `pip install -r` to install the packages in the list.

**Answer**:

```text
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

The activation line above is for Windows; on macOS/Linux, replace the second line with `source .venv/bin/activate`.
:::

:::try[🧪 Try it]
Create a folder, run `python -m venv .venv` and activate it, then `python -m pip install requests`, then run `python -m pip freeze > requirements.txt`, and open `requirements.txt` to see what is inside.
:::

:::quiz[🧠 Quiz 8-3]
**1. What is a virtual environment for?**
- [x] Giving each project its own independent package versions
- [ ] Making programs run faster
- [ ] Running Python on the web

**2. Which command activates `.venv` on macOS/Linux?**
- [x] `source .venv/bin/activate`
- [ ] `.venv\Scripts\activate`
- [ ] `python -m activate`

**3. What does `pip freeze > requirements.txt` do?**
- [x] Saves the currently installed packages and versions to a file
- [ ] Downloads packages
- [ ] Deletes all packages

**4. Should the `.venv` folder be uploaded to GitHub?**
- [x] No — each person just rebuilds it on their own computer
- [ ] Yes, so others can use it
- [ ] Yes, otherwise the program can't run
:::

## 8-4 A tour of the standard library and `__main__`

### What is `if __name__ == "__main__":`?

Every module has a built-in variable `__name__`:

- When the file is **run directly** (`python hello.py`), `__name__` is `"__main__"`.
- When the file is **imported** (`import hello`), `__name__` is the module's name, `"hello"`.

So this common pattern means “do this only when this file is run directly”:

```python
def main():
    print("Program starting")

if __name__ == "__main__":
    main()
```

Why write it this way? Because without this check, when someone else `import`s your module, the “start the program” part would run too, by accident.

### A map of the standard library

| What you want to do | Modules |
| --- | --- |
| Math operations | `math`, `statistics` |
| Random numbers | `random` |
| Dates and times | `datetime`, `time` |
| Files and paths | `pathlib`, `os` |
| JSON / CSV | `json`, `csv` |
| Text processing | `re` (regular expressions), `string` |
| Data structure tools | `collections`, `itertools`, `functools` |
| Testing | `unittest` |
| Logging | `logging` |
| Command-line arguments | `argparse`, `sys` |

These modules will come up in later chapters. For the full list, see the [official Python documentation: The Python Standard Library](https://docs.python.org/3/library/).

### Code that runs on import

```python
# hello_lib.py
print("I've been loaded!")      # runs as soon as it is imported

def greet():
    return "Hello"
```

```python
import hello_lib        # prints “I've been loaded!”
print(hello_lib.greet())
```

So put only “definitions” (functions, classes, constants) in a module, not code that “prints something or executes straight away” — unless it is wrapped in `if __name__ == "__main__":`.

:::tip[💡 Tip]
For any program of even modest size, start with `def main(): ...` plus `if __name__ == "__main__": main()`. That is the most common and cleanest way to write an entry point.
:::

:::warning[⚠️ Common mistake]
If you put test or demo code at a module's top level, it runs as soon as someone `import`s the module. Remember to put it inside `if __name__ == "__main__":`.
:::

:::example[📝 Example 1: Telling a direct run from an import]
**Question**: Write a `check.py` that prints `"direct"` when run directly, and does nothing when imported.

**Steps**:

1. Write `if __name__ == "__main__":`.
2. Inside it, `print("direct")`.

**Answer**:

```python
# check.py
if __name__ == "__main__":
    print("direct")
```
:::

:::example[📝 Example 2: Statistics with the standard library]
**Question**: Given `scores = [80, 95, 70, 88]`, use the `statistics` module to print the mean and the median.

**Steps**:

1. `from statistics import mean, median`.
2. Call `mean(scores)` and `median(scores)`.
3. Print the result.

**Answer**:

```python
from statistics import mean, median

scores = [80, 95, 70, 88]
print(mean(scores))     # 83.25
print(median(scores))   # 84.0
```
:::

:::try[🧪 Try it]
In a folder, run `python -m http.server 8000` (optional, requires a terminal; press Ctrl+C to stop), then open `http://localhost:8000` in your browser to see what happens (it turns the current folder into a little website).
:::

:::challenge[🔥 Challenge]
Write a small package `greetings/` (with `__init__.py`, `formal.py`, and `casual.py`), each providing a greeting function; then write `main.py` that calls them under `if __name__ == "__main__":`.
:::

:::key[🔑 Glossary]
**Module**: a `.py` file. **Package**: a folder containing `__init__.py`. **`import`**: load a module. **`pip`**: the tool for installing third-party packages. **PyPI**: the online repository of packages. **`venv`**: virtual environment. **`requirements.txt`**: the list of packages. **`__name__`**: the module name; `"__main__"` when run directly.
:::

:::quiz[🧠 Quiz 8-4]
**1. When a file is run directly, what is the value of `__name__`?**
- [x] `"__main__"`
- [ ] `"__init__"`
- [ ] The file name

**2. What is the purpose of `if __name__ == "__main__":`?**
- [x] It runs the code only when this file is executed directly
- [ ] It defines the main function
- [ ] It forces the program to exit

**3. Which standard library module should you use to handle file paths?**
- [x] `pathlib`
- [ ] `random`
- [ ] `re`
:::

:::tip[💡 Tip]
You can give an import an alias: `import math as m`, then write `m.sqrt(9)`; you can also import only the function you need: `from math import sqrt`.
:::

:::exam[🏆 Chapter 8 test]
**1. Which of the following is a “module”?**
- [x] A `.py` file
- [ ] A folder
- [ ] An Excel file

**2. After `import math as m`, how do you call `sqrt`?**
- [x] `m.sqrt(16)`
- [ ] `math.sqrt(16)`
- [ ] `sqrt(16)`

**3. Which file does a package folder usually need?**
- [x] `__init__.py`
- [ ] `__main__.txt`
- [ ] `setup.py`

**4. What is the command to install a package with pip?**
- [x] `python -m pip install package-name`
- [ ] `python get package-name`
- [ ] `pip create package-name`

**5. What is the command to create a virtual environment?**
- [x] `python -m venv .venv`
- [ ] `python venv new .venv`
- [ ] `venv create`

**6. Which file records the packages a project needs?**
- [x] `requirements.txt`
- [ ] `index.html`
- [ ] `__init__.py`

**7. What is the value of `__name__` when a module is imported?**
- [x] The module's name
- [ ] Always `"__main__"`
- [ ] `None`

**8. Why shouldn't you name your own file `json.py`?**
- [x] It shadows the standard library's `json` module
- [ ] File names can't contain numbers
- [ ] It makes the computer slower

**9. Which module is good for working with dates?**
- [x] `datetime`
- [ ] `math`
- [ ] `csv`

**10. What command do you type to leave a virtual environment?**
- [x] `deactivate`
- [ ] `exit venv`
- [ ] `stop`

**11. What is the output of `pip freeze`?**
- [x] A list of the currently installed packages and versions
- [ ] Today's weather
- [ ] The project's source code

**12. Which line of code runs when the module is `import`ed?**
- [x] `print("hi")` written directly at the module's top level
- [ ] `print("hi")` inside `def main()`
- [ ] `print("hi")` inside `if __name__ == "__main__":`
:::
