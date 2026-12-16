---
title: 'Project: A Command-Line Tool, Packaging and Distribution'
order: 10
level: 4
minutes: 26
summary: 'Put everything you have learned together: build a CLI with argparse, store data in JSON, split the program into modules, write pytest tests, and then package and install it with pyproject.toml.'
---

:::note[📌 Key points]
This is the final check: we are going to build a command-line to-do list tool called **TaskBox**. You will use modules, `pathlib`, JSON, exceptions, type hints and tests, and finally package it as a package you can `pip install`.
:::

## 10-1 Project planning and argparse

### What are we building?

```text
$ taskbox add "Buy milk"
Added #1: Buy milk

$ taskbox add "Write code" --priority high
Added #2: Write code

$ taskbox list
○ #1 [mid] Buy milk
○ #2 [high] Write code

$ taskbox done 1
Completed #1

$ taskbox list
○ #2 [high] Write code
```

### Project structure

```text
taskbox/
├─ pyproject.toml
├─ src/
│  └─ taskbox/
│     ├─ __init__.py
│     ├─ storage.py      # read and write JSON
│     ├─ core.py         # core logic (add, complete, query)
│     └─ cli.py          # command-line interface
└─ tests/
   └─ test_core.py
```

Separate “logic” from “interface”: `core.py` only handles data, `cli.py` only parses command-line arguments. That way `core.py` is easy to test.

The `pyproject.toml` is explained in full in 10-4. If you want to run `python -m taskbox.cli` and `pytest` already in 10-2 and 10-3, create the `pyproject.toml` from 10-4 and run `python -m pip install -e .` once, so that Python can find the package under `src/taskbox/`. If you would rather not install it yet, set `PYTHONPATH=src` each time you run (on Windows PowerShell: `$env:PYTHONPATH="src"`), or add `pythonpath = ["src"]` under `[tool.pytest.ini_options]` in `pyproject.toml`.

### argparse: parsing command-line arguments

```python
import argparse

parser = argparse.ArgumentParser(description="TaskBox — a simple to-do list")
sub = parser.add_subparsers(dest="command", required=True)

p_add = sub.add_parser("add", help="Add a task")
p_add.add_argument("title")
p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

p_list = sub.add_parser("list", help="List unfinished tasks")

p_done = sub.add_parser("done", help="Mark a task as done")
p_done.add_argument("id", type=int)

args = parser.parse_args()
print(args)
```

- `add_argument("title")`: a positional argument.
- `--priority`: an optional argument; `choices` restricts the allowed values and `default` gives the default.
- `type=int`: converts to an integer automatically.
- `sub.add_parser(...)`: creates subcommands like `git add`, `git commit`.
- Save the program above as `demo.py`; running `python demo.py add "Buy milk"` prints `Namespace(command='add', title='Buy milk', priority='mid')`. The real `cli.py` builds the same parser with `build_parser()`, but instead of printing the `Namespace` it runs the action for `args.command`.

:::tip[💡 Tip]
`argparse` generates `--help` automatically. Write `prog="taskbox"`, `help="..."` and `description="..."` clearly, and users won't have to guess.
:::

:::warning[⚠️ Common mistake]
`add_subparsers(required=True)` only works in Python 3.7+; if you forget `required=True`, then when the user gives no subcommand `args.command` is `None`, and every `if args.command == ...` falls through.
:::

:::example[📝 Example 1: Parsing two numbers]
**Question**: Write an argparse program that accepts two integers `a` and `b` and prints their sum.

**Steps**:

1. `parser.add_argument("a", type=int)`, `parser.add_argument("b", type=int)`.
2. `args = parser.parse_args()`.
3. `print(args.a + args.b)`.

**Answer**:

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("a", type=int)
parser.add_argument("b", type=int)
args = parser.parse_args()
print(args.a + args.b)
```
:::

:::example[📝 Example 2: An optional argument]
**Question**: Add a `--upper` flag (`action="store_true"`): when it is given, print the string in uppercase.

**Steps**:

1. `parser.add_argument("text")`.
2. `parser.add_argument("--upper", action="store_true")`.
3. `if args.upper: print(args.text.upper())`.

**Answer**:

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("text")
parser.add_argument("--upper", action="store_true")
args = parser.parse_args()

print(args.text.upper() if args.upper else args.text)
```
:::

:::try[🧪 Try it]
Save the argparse example as `demo.py`, run `python demo.py add "Buy milk" --priority high` and `python demo.py --help`, and look at the output.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is the effect of `add_argument("id", type=int)`?**
- [x] It automatically converts the input to an integer
- [ ] The program only runs if the value is an integer
- [ ] It stores the argument as a string

**2. What does `choices=["low", "mid", "high"]` mean?**
- [x] This argument can only be one of these values
- [ ] You can choose many of them
- [ ] It sorts them

**3. To create subcommands like `git add`, which do you use?**
- [x] `add_subparsers()`
- [ ] `add_command()`
- [ ] `subprocess`

**4. What kind of argument is `action="store_true"`?**
- [x] A flag that is True when present and False when absent
- [ ] One that must be given a value
- [ ] One that stores a file path
:::

## 10-2 Data storage and modularisation

### storage.py: reading and writing JSON

```python
from __future__ import annotations

import json
from pathlib import Path

DEFAULT_PATH = Path.home() / ".taskbox.json"


def load_tasks(path: Path | None = None) -> list[dict]:
    if path is None:
        path = DEFAULT_PATH
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def save_tasks(tasks: list[dict], path: Path | None = None) -> None:
    if path is None:
        path = DEFAULT_PATH
    path.write_text(json.dumps(tasks, ensure_ascii=False, indent=2), encoding="utf-8")
```

- When the file does not exist, return an empty list, so callers don't have to check first.
- `Path.home()` is the user's home directory; storing data there keeps it from mixing with the project files.
- The default path is written as `path=None` and `DEFAULT_PATH` is looked up inside the function, instead of using `DEFAULT_PATH` directly as the default argument value: default arguments are bound **when the function is defined**, so changing the module variable later with `monkeypatch.setattr(storage, "DEFAULT_PATH", ...)` would have no effect; with `None` it sees the updated `DEFAULT_PATH`.

### core.py: core logic

```python
from __future__ import annotations


def next_id(tasks: list[dict]) -> int:
    return max((t["id"] for t in tasks), default=0) + 1


def add_task(tasks: list[dict], title: str, priority: str = "mid") -> dict:
    task = {
        "id": next_id(tasks),
        "title": title,
        "priority": priority,
        "done": False,
    }
    tasks.append(task)
    return task


def find_task(tasks: list[dict], task_id: int) -> dict | None:
    for t in tasks:
        if t["id"] == task_id:
            return t
    return None


def complete_task(tasks: list[dict], task_id: int) -> bool:
    task = find_task(tasks, task_id)
    if task is None:
        return False
    task["done"] = True
    return True


def pending(tasks: list[dict]) -> list[dict]:
    return [t for t in tasks if not t["done"]]
```

### cli.py: hooking up the interface

```python
import argparse

from . import core, storage


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="taskbox", description="A simple to-do list")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add", help="Add a task")
    p_add.add_argument("title")
    p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

    sub.add_parser("list", help="List unfinished tasks")

    p_done = sub.add_parser("done", help="Mark a task as done")
    p_done.add_argument("id", type=int)
    return parser


def main(argv: list[str] | None = None) -> None:
    args = build_parser().parse_args(argv)
    tasks = storage.load_tasks()

    if args.command == "add":
        task = core.add_task(tasks, args.title, args.priority)
        storage.save_tasks(tasks)
        print(f"Added #{task['id']}: {task['title']}")
    elif args.command == "list":
        for t in core.pending(tasks):
            print(f"○ #{t['id']} [{t['priority']}] {t['title']}")
    elif args.command == "done":
        if core.complete_task(tasks, args.id):
            storage.save_tasks(tasks)
            print(f"Completed #{args.id}")
        else:
            print(f"Task #{args.id} not found")
```

:::tip[💡 Tip]
`main(argv=None)` lets `argv` be passed in by tests (for example `main(["add", "Buy milk"])`), without actually running the command line.
:::

:::warning[⚠️ Common mistake]
The dot in `from . import core, storage` means “the same package”. If you run `python cli.py` directly you get `ImportError: attempted relative import` — use `python -m taskbox.cli` instead.
:::

:::example[📝 Example 1: Add a “delete” command]
**Question**: Add `delete_task(tasks, task_id) -> bool` to core, and add a `delete` subcommand to the CLI.

**Steps**:

1. `delete_task`: find the index; if found, `pop` it and return `True`; if not found, return `False`.
2. `sub.add_parser("delete")` plus `id` (`type=int`).
3. `elif args.command == "delete":` handle it and save.

**Answer**:

```python
# core.py
def delete_task(tasks: list[dict], task_id: int) -> bool:
    for i, t in enumerate(tasks):
        if t["id"] == task_id:
            tasks.pop(i)
            return True
    return False

# cli.py (inside build_parser)
p_del = sub.add_parser("delete", help="Delete a task")
p_del.add_argument("id", type=int)

# cli.py (inside main)
elif args.command == "delete":
    if core.delete_task(tasks, args.id):
        storage.save_tasks(tasks)
        print(f"Deleted #{args.id}")
    else:
        print(f"Task #{args.id} not found")
```
:::

:::example[📝 Example 2: The next number does not repeat]
**Question**: If #2 is deleted, what number will the next new task get? Is the `next_id` implementation reasonable?

**Steps**:

1. `next_id` returns `max(…, default=0) + 1`, so it is the current maximum + 1.
2. After deleting #2, the maximum is #1, so the next one is #2 (the number is reused).
3. If you want numbers never to repeat, you can store a separate `next_id` counter.

**Answer**: The current approach **reuses** the number of a deleted task. That is acceptable for a small tool; to guarantee uniqueness you would have to store the “next number” in the file too.
:::

:::try[🧪 Try it]
Put `core.py`, `storage.py` and `cli.py` into `src/taskbox/`, add an empty `__init__.py`, run `python -m pip install -e .` first as described in 10-1 (or prefix the command with `PYTHONPATH=src`), and then run `python -m taskbox.cli add "First task"`.
:::

:::quiz[🧠 Quiz 10-2]
**1. What does `load_tasks` return when the file does not exist?**
- [x] An empty list `[]`
- [ ] It raises an error
- [ ] `None`

**2. What does the `.` in `from . import core, storage` mean?**
- [x] The same package
- [ ] The parent folder
- [ ] The system folder

**3. Why keep the logic and the CLI in separate files?**
- [x] The logic can be tested on its own and is easier to reuse
- [ ] It is faster this way
- [ ] Otherwise you cannot import it

**4. What is good about designing `main(argv: list[str] | None = None)` this way?**
- [x] Tests can pass in a fake argument list
- [ ] You must always pass an argument
- [ ] It reads the file automatically
:::

## 10-3 Writing tests

### Testing core.py

```python
# tests/test_core.py
from taskbox import core


def test_add_task():
    tasks = []
    task = core.add_task(tasks, "Buy milk")
    assert task["id"] == 1
    assert task["done"] is False
    assert tasks == [{"id": 1, "title": "Buy milk", "priority": "mid", "done": False}]


def test_next_id():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.next_id(tasks) == 2


def test_complete_task():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.complete_task(tasks, 1) is True
    assert tasks[0]["done"] is True


def test_complete_missing():
    assert core.complete_task([], 99) is False


def test_pending():
    tasks = [
        {"id": 1, "title": "a", "priority": "mid", "done": True},
        {"id": 2, "title": "b", "priority": "mid", "done": False},
    ]
    assert [t["id"] for t in core.pending(tasks)] == [2]
```

### Testing storage.py with tmp_path

```python
# tests/test_storage.py
from taskbox import storage


def test_save_and_load(tmp_path):
    path = tmp_path / "tasks.json"
    tasks = [{"id": 1, "title": "test", "priority": "mid", "done": False}]

    storage.save_tasks(tasks, path)
    assert storage.load_tasks(path) == tasks


def test_load_missing_file(tmp_path):
    assert storage.load_tasks(tmp_path / "nope.json") == []
```

Run:

```text
python -m pip install pytest
python -m pip install -e .      # if not installed yet (so pytest can find src/taskbox)
pytest -q
```

→ `7 passed in 0.05s`

:::tip[💡 Tip]
Use `tmp_path` for testing file-related code: every test gets a clean folder, tests don't affect each other, and the real `~/.taskbox.json` isn't touched.
:::

:::warning[⚠️ Common mistake]
If a `storage` test calls `save_tasks(tasks)` directly (with the default path), it writes into your real home directory. **Always pass `tmp_path`**.
:::

:::example[📝 Example 1: Write tests for delete_task]
**Question**: Write two tests for the `delete_task` from 10-2: deleting an existing task, and deleting a task that doesn't exist.

**Steps**:

1. Prepare a `tasks` list.
2. `assert core.delete_task(tasks, 1) is True` and check the length of the list.
3. `assert core.delete_task(tasks, 99) is False`.

**Answer**:

```python
def test_delete_task():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.delete_task(tasks, 1) is True
    assert tasks == []


def test_delete_missing():
    assert core.delete_task([], 99) is False
```
:::

:::example[📝 Example 2: Testing the CLI's main]
**Question**: Use `tmp_path` and `monkeypatch` to replace `storage.DEFAULT_PATH` with a temporary file, call `cli.main(["add", "Buy milk"])`, and confirm the file is created.

**Steps**:

1. `monkeypatch.setattr(storage, "DEFAULT_PATH", tmp_path / "tasks.json")`.
2. `cli.main(["add", "Buy milk"])`.
3. Confirm the file exists and that `load_tasks` has one record.

**Answer**:

```python
from taskbox import cli, storage

def test_cli_add(tmp_path, monkeypatch):
    path = tmp_path / "tasks.json"
    monkeypatch.setattr(storage, "DEFAULT_PATH", path)
    cli.main(["add", "Buy milk"])
    assert path.exists()
    assert len(storage.load_tasks(path)) == 1
```
:::

:::try[🧪 Try it]
Put the tests above in the `tests/` folder and run `pytest -q` from the project root (after `python -m pip install -e .`, or with `PYTHONPATH=src` set) to see all of them pass.
:::

:::quiz[🧠 Quiz 10-3]
**1. Which path should you use when testing storage?**
- [x] pytest's `tmp_path`
- [ ] The real `~/.taskbox.json`
- [ ] `C:\Windows`
- [ ] Randomly writing to the Desktop

**2. Why does `main(argv)` take an `argv` parameter?**
- [x] So that tests can pass in fake command-line arguments
- [ ] It has to be written this way
- [ ] It makes the program faster

**3. What is `tmp_path`?**
- [x] A temporary folder that is separate for each test
- [ ] The system's temporary directory
- [ ] A file
:::

## 10-4 Packaging, installing and publishing

### pyproject.toml

```toml
[build-system]
requires = ["setuptools>=68"]
build-backend = "setuptools.build_meta"

[project]
name = "taskbox-demo"
version = "0.1.0"
description = "A tiny todo-list command line tool"
readme = "README.md"
requires-python = ">=3.10"

[project.scripts]
taskbox = "taskbox.cli:main"

[tool.setuptools.packages.find]
where = ["src"]
```

- `[project]`: the package name, version and description.
- `[project.scripts]`: creates the `taskbox` command, which calls `taskbox.cli:main` when it runs.
- `[tool.setuptools.packages.find]`: tells setuptools that the packages are under `src/`.
- `readme = "README.md"`: packaging reads `README.md` from the project root, so create that file at the start of 10-4 (even just one line, `# TaskBox`); otherwise installing or building will fail.

### Installing and running

```text
python -m pip install -e .
taskbox add "Buy milk"
taskbox list
```

- `-e` is an **editable install**: after you change the source you don't need to reinstall; the change takes effect immediately.
- Once installed, `taskbox` becomes a command you can type at any time.

### Building distribution files

```text
python -m pip install build
python -m build
```

This produces `dist/taskbox_demo-0.1.0-py3-none-any.whl` and `.tar.gz`. You can then install them to verify:

```text
python -m pip install dist/taskbox_demo-0.1.0-py3-none-any.whl
```

### Publishing to PyPI (concept)

```text
python -m pip install twine
twine upload dist/*
```

Before uploading you can first try uploading to TestPyPI. Before publishing, don't forget:

- Write the installation and usage clearly in `README.md`.
- Choose a licence in `LICENSE` (for example MIT).
- Use **semantic versioning** for the version number: `major.minor.patch`.

:::tip[💡 Tip]
`python -m pip install -e .` links the “command” and the “source code”: when you change the code, the `taskbox` command immediately reflects the latest version, without reinstalling.
:::

:::warning[⚠️ Common mistake]
If `[project.scripts]` is written wrongly you get “command not found”. The format is `command-name = "module.module:function"`, for example `taskbox = "taskbox.cli:main"`.
:::

:::example[📝 Example 1: Add a version command]
**Question**: In `pyproject.toml`'s `[project.scripts]`, add a second command `taskbox-version = "taskbox.cli:version"`, and in `cli.py` write `version()` that prints `"taskbox 0.1.0"`.

**Steps**:

1. Add a line in `[project.scripts]` of `pyproject.toml`.
2. `cli.py`: `def version() -> None: print("taskbox 0.1.0")`.
3. Run `pip install -e .` again.

**Answer**:

```toml
[project.scripts]
taskbox = "taskbox.cli:main"
taskbox-version = "taskbox.cli:version"
```

```python
# cli.py
def version() -> None:
    print("taskbox 0.1.0")
```
:::

:::example[📝 Example 2: Checking pyproject.toml]
**Question**: What goes wrong if `[project.scripts]` is written as `taskbox = "taskbox.cli"`?

**Steps**:

1. The format must be `"module:function"`.
2. `taskbox.cli` is a module, not a function.
3. It should be `taskbox.cli:main`.

**Answer**: The function cannot be found; the correct form is `taskbox = "taskbox.cli:main"`.
:::

:::try[🧪 Try it]
Use `python -m build` to package the TaskBox you wrote, install the generated `.whl` file into another virtual environment with `pip install`, and try running it.
:::

:::challenge[🔥 Challenge]
Add a `taskbox search keyword` subcommand to TaskBox: use `core.search(tasks, keyword)` to find tasks whose title contains the keyword, and write pytest tests for it.
:::

:::key[🔑 Glossary]
**`argparse`**: parses command-line arguments. **Subcommand**: `add_subparsers`. **`pyproject.toml`**: the configuration file for modern Python packages. **`[project.scripts]`**: creates command-line commands. **editable install**: `pip install -e .`. **wheel**: the `.whl` distribution file. **Semantic versioning**: major.minor.patch. **PyPI**: the package publishing platform.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the effect of `pip install -e .`?**
- [x] It installs in “editable” mode, so changes to the code take effect immediately
- [ ] It uploads to PyPI
- [ ] It deletes the package

**2. What is `[project.scripts]` for?**
- [x] Defining commands you can type after installation
- [ ] Listing the tests
- [ ] Setting the version

**3. In which folder are the built files placed?**
- [x] `dist/`
- [ ] `src/`
- [ ] `tests/`

**4. In the version number `2.3.1`, what is `3`?**
- [x] The minor version number (minor)
- [ ] The major version number
- [ ] The patch number
:::

:::tip[💡 Tip]
To make a package runnable with `python -m mypkg`, put a `__main__.py` in the package folder: running it calls the code inside.
:::

:::exam[🏆 Chapter 10 test]
**1. In `argparse`, what does `add_argument("id", type=int)` do?**
- [x] Converts the command-line input to an integer
- [ ] It must be an integer, otherwise a syntax error
- [ ] Saves the id to a file

**2. To make subcommands (like `git add`), use?**
- [x] `add_subparsers()`
- [ ] `add_subcommand()`
- [ ] `sys.argv`

**3. `--priority`'s `default="mid"` means?**
- [x] If the user doesn't give it, use `"mid"`
- [ ] It must be entered
- [ ] It cannot be changed

**4. What does `load_tasks()` return when the file does not exist?**
- [x] `[]`
- [ ] `None`
- [ ] It raises `FileNotFoundError`

**5. Why separate core and cli?**
- [x] The logic can be tested and reused independently
- [ ] You can write a bit less code
- [ ] It's a rule

**6. What is the `.` in `from . import core`?**
- [x] The current package
- [ ] The home directory
- [ ] The parent process

**7. What should you use when testing file reading and writing?**
- [x] `tmp_path`
- [ ] `~/.taskbox.json`
- [ ] `Path.home()`

**8. What is the `argv` parameter of `main(argv=None)` for?**
- [x] You can pass in a fake argument list to make testing easy
- [ ] It is generated automatically by the system
- [ ] It must be a string

**9. What is the format of `[project.scripts]`?**
- [x] `command = "module:function"`
- [ ] `command = "file.py"`
- [ ] `command: module`

**10. In `pip install -e .`, what does `-e` stand for?**
- [x] editable
- [ ] export
- [ ] error

**11. What does `python -m build` produce?**
- [x] A wheel and a source package in `dist/`
- [ ] A new virtual environment
- [ ] An automatic upload to PyPI

**12. In semantic versioning `1.4.2`, which part represents a major API change?**
- [x] The major version number `1`
- [ ] The minor version number `4`
- [ ] The patch number `2`
:::
