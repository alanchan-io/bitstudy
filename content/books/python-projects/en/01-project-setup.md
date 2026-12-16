---
title: Project Thinking and Your Working Environment
order: 1
level: 2
minutes: 22
summary: 'From a snippet of code to a small tool: set up a project folder, write a requirements list, break the work into steps, and meet virtual environments and package installation.'
---

:::note[📌 Chapter overview]
Python from Scratch taught you the syntax. Starting with this chapter, you turn syntax into small tools that actually get things done: first decide what problem you are solving, then set up a project folder, break it into steps and prepare the environment.
:::

## 1-1 From a snippet to a small tool

In Python from Scratch we wrote plenty of snippets: type in a few numbers, compute the answer, print the result. They run, but usually only once — close the window and next time you have to think it all through again.

A **small tool** goes further: it takes a clear input, does one clear job, and can be used again and again.

| | Snippet | Small tool |
| --- | --- | --- |
| Purpose | Test an idea | Solve a recurring problem |
| Input | Hard-coded in the source | Files, folders or command-line arguments |
| Output | Printed on screen | Printed, or written to a file |
| Reuse | Edit the code to run it again | Just run it again |

A good small tool usually has three qualities:

1. **A clear input and output**: you know where the data comes from and where the result goes.
2. **It can be run repeatedly**: the same input gives the same result.
3. **It explains what went wrong**: instead of dumping a long error, it tells the user what the problem is.

The smallest skeleton for a tool looks like this:

```python
# hello_tool.py: the smallest skeleton of a small tool
def main():
    print("Hello, world!")

if __name__ == "__main__":
    main()
```

`def main():` gathers the main flow into one function, so anyone reading the program can see at a glance where to start.

`if __name__ == "__main__":` means: **only run `main()` when this file is executed directly**. If another program loads it with `import hello_tool`, it will not run automatically — which makes the functions inside easy to reuse.

Once the logic lives in a function, you get more flexibility:

```python
def greet(name):
    return f"Hello, {name}!"

def main():
    print(greet("world"))

if __name__ == "__main__":
    main()
```

:::tip[💡 Tip]
A small tool does not have to be complicated. A program that does one thing reliably is a great start.
:::

:::warning[⚠️ Common mistake]
Do not put the whole program at the top level of the file. Without the `main()` and `if __name__ == "__main__":` guard, importing the file would run it immediately, and splitting it up later becomes painful.
:::

:::example[📝 Example 1: Rewrite as a tool skeleton]
**Task**: Rewrite the program below as a small tool with `main()`.

```python
print("Starting tidy-up")
print("Done")
```

**Steps**:

1. Add `def main():` and indent the two `print` lines inside it.
2. Add `if __name__ == "__main__":` and call `main()` at the end of the file.

**Answer**:

```python
def main():
    print("Starting tidy-up")
    print("Done")

if __name__ == "__main__":
    main()
```
:::

:::example[📝 Example 2: A function inside the main skeleton]
**Task**: Write an `add(a, b)` function that returns the sum of two numbers, and print the result of `2 + 3` when the file is run directly.

**Steps**:

1. Define `add(a, b)` and use `return` to give back `a + b`.
2. In `main()`, call `add(2, 3)` and print the result.
3. Add the `if __name__ == "__main__":` guard.

**Answer**:

```python
def add(a, b):
    return a + b

def main():
    print(add(2, 3))

if __name__ == "__main__":
    main()
```
:::

:::quiz[🧠 Quiz 1-1]
**1. What is the biggest difference between a snippet and a small tool?**
- [x] A small tool has clear inputs and outputs and can be reused
- [ ] A small tool must have a graphical interface
- [ ] A small tool must be more than a hundred lines long

**2. What does `if __name__ == "__main__":` do?**
- [x] It runs `main()` only when this file is executed directly
- [ ] It runs `main()` every time the file is imported
- [ ] It defines a variable called `main`

**3. Which of the following is a quality of a good small tool?**
- [x] It tells the user why something went wrong
- [ ] Its input is hard-coded in the source
- [ ] You have to edit the code before every use
:::

## 1-2 Set up your project folder

The first step in writing a tool is giving it a fixed home. Keeping the **program**, the **data** and the **output** apart is not just tidy: the program will not mess up your files, and you can safely clean out one folder.

```text
my_tools/
└── downloads_organizer/
    ├── data/          ← put the files to process here
    ├── output/        ← put generated results here
    ├── organize.py    ← the main program
    └── README.md      ← what this tool does and how to run it
```

In Python, the best way to work with paths is the built-in `pathlib`. It handles path separators automatically for your operating system, so Windows and macOS look the same:

```python
from pathlib import Path

# The folder this program lives in (correct no matter where you run it from)
project_dir = Path(__file__).parent
data_dir = project_dir / "data"
output_dir = project_dir / "output"

data_dir.mkdir(exist_ok=True)
output_dir.mkdir(exist_ok=True)

print("Project folder:", project_dir)
print("Folder contents:", [p.name for p in project_dir.iterdir()])
```

`Path(__file__).parent` gives you **the folder that contains this program file**. It is more reliable than the “current working folder”, because no matter where the user starts the program, it points to the same place.

| Code | Meaning |
| --- | --- |
| `Path("data")` | Build a path from text |
| `project_dir / "data"` | Join a path with `/` |
| `data_dir.mkdir(exist_ok=True)` | Create the folder; no error if it already exists |
| `data_dir.exists()` | Does the path exist? |
| `data_dir.is_dir()` | Is it a folder? |
| `data_dir.glob("*.csv")` | Find matching files |
| `path.name` | The file name |
| `path.stem` | The file name without the extension |
| `path.suffix` | The extension, e.g. `.csv` |
| `path.parent` | The folder above |

:::tip[💡 Tip]
Build paths with `Path(__file__).parent`, not by adding strings (like `"data/" + name`) — string concatenation easily loses a slash, or uses a backslash that breaks on someone else's computer.
:::

:::warning[⚠️ Common mistake]
`Path.cwd()` is the “working folder at run time” and changes depending on where you start the program. If your data sits next to your program, use `Path(__file__).parent` instead.
:::

:::example[📝 Example 1: Create output and logs folders]
**Task**: In the project folder, create two folders called `output` and `logs` — without raising an error if they already exist.

**Steps**:

1. Take `Path(__file__).parent` as the project folder.
2. Loop over the two names.
3. Call `mkdir(exist_ok=True)` for each.

**Answer**:

```python
from pathlib import Path

project_dir = Path(__file__).parent
for name in ("output", "logs"):
    (project_dir / name).mkdir(exist_ok=True)
print("Done")
```
:::

:::example[📝 Example 2: List every CSV in data]
**Task**: List the file names of every `.csv` file in the `data` folder.

**Steps**:

1. Get the `data` folder with `Path(__file__).parent / "data"`.
2. Find the matching files with `glob("*.csv")`.
3. Print each file's `.name`.

**Answer**:

```python
from pathlib import Path

data_dir = Path(__file__).parent / "data"
for path in data_dir.glob("*.csv"):
    print(path.name)
```
:::

:::quiz[🧠 Quiz 1-2]
**1. What does `Path(__file__).parent` represent?**
- [x] The folder that contains the current program file
- [ ] The user's home folder
- [ ] The desktop

**2. What does `mkdir(exist_ok=True)` do?**
- [x] Creates the folder and does not raise an error if it already exists
- [ ] Deletes an existing folder
- [ ] Creates hidden folders only

**3. Which expression finds every `.csv` file in `data_dir`?**
- [x] `data_dir.glob("*.csv")`
- [ ] `data_dir.open("*.csv")`
- [ ] `data_dir.csv()`
:::

## 1-3 Requirements lists and breaking work into steps

Before writing code, spend three lines describing the task: **what goes in, what to do, and what comes out**.

| Item | Example: tidy the PDFs in the downloads folder |
| --- | --- |
| Input | The files in the downloads folder |
| Process | Find `.pdf` files and move them to `Documents/PDF` |
| Output | Print how many files were moved and which names collided |

Next, break the “process” into one action at a time:

1. Check that the source folder exists.
2. List all `.pdf` files.
3. Create the destination folder.
4. Move each file; if a file with the same name is already there, rename first and then move.
5. Print a report: how many were moved, which were renamed.

Finally, add an **acceptance condition**: what counts as done? For example, “after running, the destination has 12 new PDFs and the screen reports 12 successes; running again moves nothing else”.

:::tip[💡 Tip]
Write each step as one “verb + noun” sentence (for example, “list all PDF files”). If you cannot write that sentence, the step probably is not clear yet.
:::

:::warning[⚠️ Common mistake]
Trying to build too many features at once is where beginners usually get stuck. Build the simplest working version first, confirm each step is correct, and add more slowly.
:::

:::example[📝 Example 1: Break a requirement into four steps]
**Task**: Break “email me a weather summary every day” into four steps.

**Steps**:

1. Decide where the data comes from (which weather API).
2. Reshape the returned data into the fields you need (such as high, low and chance of rain).
3. Arrange the fields into a paragraph or a table.
4. Send that paragraph by email.

**Answer**: get the weather → reshape the fields → compose the summary → send the email. Later chapters take care of one piece at a time.
:::

:::example[📝 Example 2: Make a vague requirement testable]
**Task**: “Tidy up my computer” is too vague. Rewrite it as two specific requirements you can verify.

**Steps**:

1. Ask what “tidy” means: delete? move? sort?
2. Turn each into “source → process → result”.

**Answer**:

1. “Move every `.pdf` in the downloads folder to `Documents/PDF`; if a name already exists, add `-1`.”
2. “On screen, list how many files were moved and which names collided.”
:::

:::quiz[🧠 Quiz 1-3]
**1. Before writing code, what should a requirements list make clear first?**
- [x] The input, the process and the output
- [ ] Which colour to use
- [ ] Whether to add comments to the code

**2. What is an acceptance condition for?**
- [x] Knowing when the job is done
- [ ] Making the program run faster
- [ ] Replacing tests

**3. Which is the best first step?**
- [x] Writing a small goal that takes one or two steps
- [ ] Building every feature at once
- [ ] Learning every package before starting
:::

## 1-4 Virtual environments and installing packages

Python's standard library (for example `pathlib`, `csv`, `urllib`) can already do a lot, but some jobs need a **package** — a library written by someone else. This book uses the following packages, all free:

| Package | What it is for | Chapter |
| --- | --- | --- |
| `openpyxl` | Read and write Excel (`.xlsx`) files | 3 |
| `pypdf` | Extract text from PDFs | 4 |
| `requests` | Call web APIs | 5 |
| `beautifulsoup4` | Collect data from web pages | 6 |
| `pytest` | Automated testing | 9 |

**Installing without a terminal (Thonny)**:

1. Open Thonny and choose **Tools → Manage packages**.
2. Type the package name, for example `openpyxl`, into the search box and press Search.
3. Select the package, press Install, and wait until the message below says it is finished.

**Optional: create a virtual environment in the terminal.** A virtual environment is a separate folder that gives each project its own package versions, so they do not interfere:

```bash
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate
pip install openpyxl requests
pip freeze > requirements.txt
```

After installing, confirm with one line of code:

```python
import openpyxl

print("openpyxl version:", openpyxl.__version__)
```

`requirements.txt` records which packages this project uses; on another computer, `pip install -r requirements.txt` recreates the environment.

:::tip[💡 Tip]
Use one virtual environment per project. That way, even if two projects need different versions of a package, they will not overwrite each other.
:::

:::warning[⚠️ Common mistake]
When somebody online tells you to copy and paste a `pip install` command, first check that the package name is correct and that it comes from the official PyPI. Do not install packages from unknown sources on your computer.
:::

:::example[📝 Example 1: Install requests with Thonny]
**Task**: Without using a terminal, install `requests` in Thonny and confirm it works.

**Steps**:

1. Open Thonny's Tools → Manage packages.
2. Search for `requests`, press Install, and close the dialog when it finishes.
3. Type the code below in the editor and run it.

**Answer**:

```python
import requests

print("requests version:", requests.__version__)
```
:::

:::example[📝 Example 2: Check whether a package is installed]
**Task**: Write a program that checks whether `openpyxl` is installed and prints a hint if it is not.

**Steps**:

1. Use `try` to attempt `import openpyxl`.
2. If `ImportError` occurs, print the hint about Tools → Manage packages.
3. On success, print the version number in `else`.

**Answer**:

```python
try:
    import openpyxl
except ImportError:
    print("openpyxl is not installed yet — use Tools → Manage packages.")
else:
    print("openpyxl version:", openpyxl.__version__)
```
:::

:::try[🧪 Try it]
Create a `my_tools` folder on your computer, set up the `downloads_organizer` project with the structure from section 1-2, and write a three-line `README.md`: what the tool does, how to run it, and where the output goes.
:::

:::challenge[🔥 Challenge]
Using `pathlib`, write a `check_project.py` that checks whether the `data` and `output` folders exist, creates them automatically if not, and prints how many files each folder holds.
:::

:::key[🔑 Key terms]
**Small tool**: a small program with clear inputs and outputs that can be run repeatedly. **`main()`**: a function that holds the main flow. **`if __name__ == "__main__":`**: a guard so the code below runs only when the file is executed directly. **`pathlib.Path`**: the built-in class for file paths. **Virtual environment**: an independent folder of Python packages for one project. **Package**: a reusable Python library you can install. **`requirements.txt`**: a file that records the packages a project needs.
:::

:::quiz[🧠 Quiz 1-4]
**1. Why is it recommended to give every project its own virtual environment?**
- [x] So package versions from different projects do not interfere
- [ ] So the program runs faster
- [ ] Because you cannot write Python without one

**2. Where do you install packages through a graphical interface in Thonny?**
- [x] Tools → Manage packages
- [ ] File → New file
- [ ] View → Indent

**3. What is `requirements.txt` for?**
- [x] Recording the packages a project needs, so you can recreate the environment on another computer
- [ ] Storing the program's output
- [ ] Storing the user's password
:::

:::exam[🏆 Chapter 1 test]
**1. Which is the best description of a “small tool”?**
- [x] A program with clear inputs and outputs that can be run again and again
- [ ] A program that must have a graphical interface
- [ ] A program only an expert could write

**2. When does the code inside `if __name__ == "__main__":` run?**
- [x] When this file is executed directly
- [ ] When the file is imported
- [ ] Every time the computer starts

**3. Which expression most reliably gives “the folder this program is in”?**
- [x] `Path(__file__).parent`
- [ ] `Path("data")`
- [ ] `print("folder")`

**4. What is `project_dir / "data"`?**
- [x] A new path built with the `/` operator
- [ ] A division calculation
- [ ] A string replacement

**5. Which argument to `mkdir` avoids an error when the folder already exists?**
- [x] `exist_ok=True`
- [ ] `force=True`
- [ ] `overwrite=True`

**6. What does `path.suffix` give for `report.csv`?**
- [x] `.csv`
- [ ] `report`
- [ ] `report.csv`

**7. Which of these is NOT a quality of a good requirement?**
- [x] Leaving the word “tidy” for the program to guess
- [ ] A clear input
- [ ] An acceptance condition you can check

**8. Which package will this book use to read and write Excel files?**
- [x] `openpyxl`
- [ ] `pytest`
- [ ] `pypdf`

**9. What is the benefit of `try / except ImportError` when importing a package?**
- [x] If it is not installed, you can show a friendly message instead of crashing
- [ ] It makes the package install faster
- [ ] It installs the package for you

**10. Why should you not copy and paste `pip install` commands blindly?**
- [x] Check that the package name is right and the source is trustworthy
- [ ] Because pip cannot install packages
- [ ] Because only administrators can install anything
:::
