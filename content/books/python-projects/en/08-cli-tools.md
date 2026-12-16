---
title: Turning Your Work into Small Tools
order: 8
level: 3
minutes: 24
summary: 'Add command-line arguments with argparse, read settings from TOML or JSON, and write clear error messages and log files.'
---

:::note[📌 Chapter overview]
The programs in the earlier chapters have their settings hard-coded. This chapter makes your tools behave more like real software: take arguments from the command line with `argparse`, keep settings in JSON or TOML files, give understandable messages and appropriate exit codes when something goes wrong, and finally add `logging` to write a log file so you can trace things later.
:::

## 8-1 Command-line arguments with argparse

Until now, changing a program's settings (for example the folder path, or whether to do a dry run) meant opening an editor and changing the code. A better way is to pass arguments from the **command line**:

```text
python organize.py downloads --dry-run --only pdf
```

`argparse` is the built-in argument-parsing module, and it can generate the `--help` text for you:

```python
import argparse


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Tidy a downloads folder")
    parser.add_argument("folder", help="Path of the folder to tidy")
    parser.add_argument("--dry-run", action="store_true", help="Preview only, do not actually move anything")
    parser.add_argument("--only", choices=["txt", "pdf", "image"], help="Process only one kind of file")
    return parser


def main() -> None:
    args = build_parser().parse_args()
    print("Folder:", args.folder)
    print("Dry run:", args.dry_run)
    print("Only:", args.only)


if __name__ == "__main__":
    main()
```

A few key points:

| Syntax | Meaning |
| --- | --- |
| `add_argument("folder")` | **Positional argument**: a value you must provide |
| `add_argument("--dry-run", action="store_true")` | `True` if `--dry-run` is given, `False` if not |
| `add_argument("--only", choices=[...])` | Accepts only values from the list, otherwise shows an error |
| `add_argument("--count", type=int, default=3)` | Converts with `int()` automatically; default value 3 |
| `parser.parse_args()` | Parses the command line and returns the `args` object |
| `args.dry_run` | Reads out the corresponding value |

`python organize.py --help` shows the help for every argument automatically. When an argument is wrong, `argparse` prints a message and ends the program itself.

:::tip[💡 Tip]
Option names use hyphens, for example `--dry-run`; in code you use an underscore, `args.dry_run`. `argparse` converts between them for you, so you do not have to write `getattr(args, "dry-run")`.
:::

:::warning[⚠️ Common mistake]
Options with `action="store_true"` do not take a value (it is not `--dry-run True`); if you add one, it is treated as a positional argument and causes an error.
:::

:::example[📝 Example 1: Add an integer argument]
**Task**: Add a `--limit` argument to `organize.py`, meaning "the maximum number of files to process", default 10, and it must be an integer.

**Steps**:

1. In `build_parser()`, use `add_argument("--limit", type=int, default=10)`.
2. After `parse_args()`, read it with `args.limit`.

**Answer**:

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--limit", type=int, default=10)
args = parser.parse_args()
print("Process at most", args.limit, "files")
```
:::

:::example[📝 Example 2: Connect it to a function]
**Task**: Pass `args.folder` and `args.dry_run` to an `organize(folder, dry_run)` function.

**Steps**:

1. In `main()`, use `Path(args.folder)` to turn it into a path.
2. Call `organize(Path(args.folder), dry_run=args.dry_run)`.

**Answer**:

```python
import argparse
from pathlib import Path


def organize(folder: Path, dry_run: bool) -> None:
    print("Tidying", folder, "dry run" if dry_run else "for real")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("folder")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    organize(Path(args.folder), dry_run=args.dry_run)


if __name__ == "__main__":
    main()
```
:::

:::quiz[🧠 Quiz 8-1]
**1. What does `parser.add_argument("--dry-run", action="store_true")` do?**
- [x] `args.dry_run` is `True` when `--dry-run` is given, otherwise `False`
- [ ] You must type `--dry-run True`
- [ ] It pauses the program

**2. Which argument do you use to allow only `pdf` or `txt` for `--only`?**
- [x] `choices=["pdf", "txt"]`
- [ ] `type=str`
- [ ] `default="pdf"`

**3. What does `parse_args()` return?**
- [x] An object holding the value of each argument (`args`)
- [ ] A string
- [ ] A file

:::

## 8-2 Configuration files: JSON and TOML

Command-line arguments are good for things that should change "just for this run"; settings that stay fixed for a long time (such as sorting rules or an email address) belong in a **configuration file**.

**JSON**: the most common format, the same as the API data in chapter 5:

```json
{
  "folder": "/Users/me/Downloads",
  "dry_run": true,
  "categories": {
    "images": [".jpg", ".png"],
    "docs": [".pdf"]
  }
}
```

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
config = json.loads(config_path.read_text(encoding="utf-8"))

print("Folder:", config["folder"])
print("Image extensions:", config["categories"]["images"])
```

**TOML**: Python 3.11 and later includes `tomllib` for reading it. The format is closer to the way configuration files are usually written (you can add comments and sections):

```toml
# config.toml
folder = "/Users/me/Downloads"
dry_run = true

[categories]
images = [".jpg", ".png"]
docs = [".pdf"]
```

```python
import tomllib
from pathlib import Path

config_path = Path(__file__).parent / "config.toml"
with config_path.open("rb") as f:
    config = tomllib.load(f)

print("Folder:", config["folder"])
print("Image extensions:", config["categories"]["images"])
```

Note that `tomllib.load()` wants the file opened in **binary mode** (`"rb"`).

When reading a configuration file, it is a good idea to prepare a set of **defaults** and then override them with the values you read:

```python
DEFAULTS = {"dry_run": True, "categories": {"other": []}}

config = {**DEFAULTS, **loaded}
```

:::tip[💡 Tip]
If a path in the configuration file is relative, it changes with the directory you run the program from. Use a path relative to the folder the configuration file lives in: `(config_path.parent / config["folder"]).resolve()`.
:::

:::warning[⚠️ Common mistake]
JSON does not allow comments or single quotes, and there must be no comma after the last item. If the JSON you wrote by hand goes wrong, paste it into an online JSON validator to check it.
:::

:::example[📝 Example 1: Read a JSON configuration file]
**Task**: Read `config.json` and print `dry_run` and `folder`; if the file does not exist, print a message.

**Steps**:

1. Use `Path(__file__).parent / "config.json"`.
2. Check `config_path.exists()`.
3. Read it and call `json.loads`.

**Answer**:

```python
import json
from pathlib import Path

config_path = Path(__file__).parent / "config.json"
if not config_path.exists():
    raise SystemExit("config.json not found")

config = json.loads(config_path.read_text(encoding="utf-8"))
print(config["folder"], config["dry_run"])
```
:::

:::example[📝 Example 2: Fill in missing settings with defaults]
**Task**: `loaded = {"dry_run": False}` and the defaults are `DEFAULTS = {"dry_run": True, "limit": 10}`. What is the merged configuration?

**Steps**:

1. Merge with `{**DEFAULTS, **loaded}`.
2. The `dry_run: False` in `loaded` overrides the default; `limit` keeps the default 10.

**Answer**:

```python
DEFAULTS = {"dry_run": True, "limit": 10}
loaded = {"dry_run": False}

config = {**DEFAULTS, **loaded}
print(config)   # {'dry_run': False, 'limit': 10}
```
:::

:::quiz[🧠 Quiz 8-2]
**1. Which function should you use to read the contents of a JSON file?**
- [x] `json.loads` (together with `read_text`)
- [ ] `json.dump`
- [ ] `json.open`

**2. Which mode do you use when opening a file with `tomllib.load()`?**
- [x] `"rb"` (binary)
- [ ] `"w"` (write)
- [ ] `"a"` (append)

**3. What is the simplest way to merge the defaults with the settings you read?**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.extend(loaded)`
:::

## 8-3 Clear error messages

When you hand a tool to someone else to use, **the error message is your front door**. A good error message tells the user: what happened, where it went wrong, and what to do about it.

```python
import sys
from pathlib import Path


def require_folder(path: Path) -> None:
    if not path.exists():
        raise SystemExit(f"Folder not found: {path}")
    if not path.is_dir():
        raise SystemExit(f"Not a folder: {path}")


def main(folder: Path) -> None:
    require_folder(folder)
    if not any(folder.iterdir()):
        print(f"Note: {folder} is empty, there are no files to tidy.")
        return
    print("Starting to tidy:", folder)


if __name__ == "__main__":
    try:
        main(Path("downloads"))
    except PermissionError as e:
        print("Error: no permission to read →", e, file=sys.stderr)
        sys.exit(1)
```

A few key points:

- **`raise SystemExit("message")`**: prints the message and ends the program; the exit code defaults to 1 (meaning failure).
- **`sys.exit(1)`**: sets the exit code explicitly; 0 means success, non-zero means failure. Schedulers and other programs look at this number.
- **`file=sys.stderr`**: sends the error message to "standard error", so it can be captured separately.
- **Check before acting**: folder missing, not a folder, no permission — all are checked before you do anything.

Common exceptions:

| Exception | When it appears |
| --- | --- |
| `FileNotFoundError` | The file or folder does not exist |
| `PermissionError` | No permission to read or write |
| `IsADirectoryError` | Opening a folder as if it were a file |
| `json.JSONDecodeError` | A JSON format error |

:::tip[💡 Tip]
Include the value that shows "where it went wrong" in the error message, for example `f"Folder not found: {path}"`. The user immediately knows what to fix, instead of guessing.
:::

:::warning[⚠️ Common mistake]
Do not use `except Exception: pass` to swallow every error. The program looks fine, but the problem is still there — and you know nothing about it.
:::

:::example[📝 Example 1: A friendly folder check]
**Task**: Write a `check_folder(path)` function: if the folder does not exist, return a "folder not found" message; if it is not a folder, return "not a folder"; if everything is fine, return `None`.

**Steps**:

1. Use `if not path.exists(): return ...`.
2. Then `if not path.is_dir(): return ...`.
3. If both pass, `return None`.

**Answer**:

```python
from pathlib import Path


def check_folder(path: Path) -> str | None:
    if not path.exists():
        return f"Folder not found: {path}"
    if not path.is_dir():
        return f"Not a folder: {path}"
    return None


print(check_folder(Path("downloads")))
```
:::

:::example[📝 Example 2: The right exit code]
**Task**: If the program fails, which exit code should you use? And on success?

**Steps**:

1. Convention: 0 means success.
2. Non-zero (usually 1) means failure.
3. In Python, use `sys.exit(1)` or `raise SystemExit(1)`.

**Answer**: 1 for failure, 0 for success.
:::

:::quiz[🧠 Quiz 8-3]
**1. What does `raise SystemExit("File not found")` do?**
- [x] Prints the message and ends the program (exit code 1)
- [ ] Only prints the message; the program continues
- [ ] Waits forever

**2. When a program ends successfully, what is the exit code usually?**
- [x] 0
- [ ] 1
- [ ] 255

**3. What is the advantage of writing error messages with `file=sys.stderr`?**
- [x] The error messages can be redirected or logged separately
- [ ] The messages get louder
- [ ] There is no difference
:::

## 8-4 Log files with logging

Every time the tool runs it prints a pile of text on the screen, and once you close the window it is gone. If you want to keep a record of "what was done when, and whether it succeeded", use the `logging` module to write it to a file:

```python
import logging
from pathlib import Path

log_path = Path(__file__).parent / "organize.log"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    handlers=[logging.FileHandler(log_path, encoding="utf-8"), logging.StreamHandler()],
)

logger = logging.getLogger("organize")
logger.info("Starting to tidy: %s", "downloads")
logger.warning("Not found: %s", "missing.txt")
logger.error("Move failed: %s", "Permission denied")
```

`logging` **levels** (from lowest to highest):

| Level | Use |
| --- | --- |
| `DEBUG` | Details for development |
| `INFO` | Normal records of operation ("starting to tidy", "moved 12 files") |
| `WARNING` | Something is wrong but work can continue ("a file was not found, skipped") |
| `ERROR` | Something failed; the job was not done |
| `CRITICAL` | A serious error; the program has to stop |

`level=logging.INFO` means only messages at INFO and above are output. `%(asctime)s`, `%(levelname)s` and `%(message)s` are format placeholders.

`handlers` decides where messages go: `FileHandler` writes to a file, `StreamHandler` prints to the screen. Give it both, and you keep a file and see it at the same time.

:::tip[💡 Tip]
When comparing files or debugging, temporarily change the level to `logging.DEBUG` to see a more detailed trace, without changing any other code.
:::

:::warning[⚠️ Common mistake]
`logging.basicConfig()` only has an effect the first time it is called. If the program uses third-party packages (which may already have configured logging), `basicConfig` may not take effect — in that case you can use `force=True`.
:::

:::example[📝 Example 1: Write a log setup function]
**Task**: Write a `setup_logging(log_path)` function that writes INFO and above to both `log_path` and the screen.

**Steps**:

1. Call `logging.basicConfig` with `level=logging.INFO`, `format`, and `handlers`.
2. Put `FileHandler(log_path, encoding="utf-8")` and `StreamHandler()` in `handlers`.

**Answer**:

```python
import logging
from pathlib import Path


def setup_logging(log_path: Path) -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=[logging.FileHandler(log_path, encoding="utf-8"), logging.StreamHandler()],
    )


setup_logging(Path(__file__).parent / "app.log")
```
:::

:::example[📝 Example 2: Choose the level to fit the situation]
**Task**: The program moved 12 files and skipped 1 that already existed. Which level should each be recorded at?

**Steps**:

1. Moving files successfully is a normal record of operation → `logger.info`.
2. Skipping one is "a problem that does not stop things" → `logger.warning`.

**Answer**:

```python
import logging

logger = logging.getLogger("organize")
logger.info("Moved %d files", 12)
logger.warning("Skipped a file that already exists: %s", "a.txt")
```
:::

:::quiz[🧠 Quiz 8-4]
**1. To write messages to a file and print them on screen at the same time, what should go in `handlers`?**
- [x] `FileHandler` and `StreamHandler`
- [ ] Only `FileHandler`
- [ ] `print` and `input`

**2. Which level means "something went wrong"?**
- [x] `ERROR`
- [ ] `DEBUG`
- [ ] `INFO`

**3. What does `level=logging.INFO` mean?**
- [x] Only messages at INFO and above are output
- [ ] Only INFO is output
- [ ] All messages are turned off
:::

:::try[🧪 Try it]
Rewrite `organize_downloads.py` from chapter 2: use `argparse` to accept a folder path and `--dry-run`, and use `logging` to write every action to `organize.log`. Run `python organize_downloads.py . --dry-run` and look at what is in the log file.
:::

:::challenge[🔥 Challenge]
Add a `--config` argument to your tool: it names a JSON configuration file (containing `dry_run` and `categories`), then see whether the `argparse` `--dry-run` option can override the value from the configuration file. When no configuration file is given, use the defaults.
:::

:::key[🔑 Key terms]
**`argparse`**: the standard module for parsing command-line arguments. **Positional argument**: an argument you must provide. **`action="store_true"`**: a switch-style option. **`choices`**: restricts the allowed values. **JSON**: a common format for configuration files and data exchange. **`tomllib`**: the TOML-reading module built into Python 3.11+. **Exit code**: 0 for success, non-zero for failure. **`sys.exit()`**: leaves the program with a given exit code. **`logging`**: the standard module for writing log files. **Levels**: DEBUG / INFO / WARNING / ERROR / CRITICAL. **`FileHandler` / `StreamHandler`**: output to a file / to the screen.
:::

:::exam[🏆 Chapter 8 test]
**1. Which library is most commonly used to let a program receive arguments from the command line?**
- [x] `argparse`
- [ ] `os`
- [ ] `input()`

**2. What type is `args.verbose`, produced by `add_argument("--verbose", action="store_true")`?**
- [x] A boolean
- [ ] A string
- [ ] An integer

**3. What does `type=int` do in `add_argument("--count", type=int, default=3)`?**
- [x] Automatically converts the argument value to an integer
- [ ] Restricts the input to 3 only
- [ ] Converts an integer to a string

**4. Which pair do you use to read a JSON configuration file?**
- [x] `read_text` + `json.loads`
- [ ] `read_bytes` + `pickle.load`
- [ ] `json.open`

**5. Which module is built into Python 3.11 for reading TOML?**
- [x] `tomllib`
- [ ] `toml`
- [ ] `configparser`

**6. Which line merges the defaults with the settings you read?**
- [x] `{**DEFAULTS, **loaded}`
- [ ] `DEFAULTS + loaded`
- [ ] `DEFAULTS.append(loaded)`

**7. What is the exit code when a program ends successfully?**
- [x] 0
- [ ] 1
- [ ] 2

**8. Which line is the simplest way to print a clear error message and end the program?**
- [x] `raise SystemExit("Folder not found: downloads")`
- [ ] `print("wrong")`
- [ ] `return`

**9. To write the log to both a file and the screen, you should set?**
- [x] `handlers=[FileHandler(...), StreamHandler()]`
- [ ] `print(...)`
- [ ] `logger.level = "file"`

**10. Which of these levels is the most serious?**
- [x] `ERROR`
- [ ] `INFO`
- [ ] `DEBUG`
:::
