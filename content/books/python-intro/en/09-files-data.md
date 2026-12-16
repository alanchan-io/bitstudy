---
title: Files, Paths & Data Formats
order: 9
level: 2
minutes: 22
summary: Read and write text files using `with open`, work with paths using `pathlib`, exchange data with `json` and `csv`, plus encodings and binary files.
---

:::note[📌 Key points]
Does data vanish as soon as the program ends? This chapter shows you how to **save it**: ① read and write text files with `with open()` ② handle paths with `pathlib` ③ store structured data with `json` and `csv` ④ get to know encodings and binary files.
:::

## 9-1 Reading and writing text files

### Writing to a file

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Line 1\n")
    f.write("Line 2\n")
```

- `open(file path, mode, encoding=...)` opens a file.
- **The `with` statement**: it closes the file automatically when you leave the block (even if an error happens in between).
- `"w"` is write mode: it creates the file if it doesn't exist, and **empties and overwrites it if it does**.
- Always specify `encoding="utf-8"` explicitly, so Chinese text doesn't get garbled.

### Reading a file

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    text = f.read()       # read it all at once, returning one string
print(text)
```

Read line by line (good for large files):

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())      # strip() removes leading/trailing whitespace (including the trailing newline)
```

### File modes

| Mode | Meaning |
| --- | --- |
| `"r"` | Read (default); a missing file raises `FileNotFoundError` |
| `"w"` | Write; **empties** the existing contents |
| `"a"` | Append; adds at the end of the file |
| `"x"` | Create a new file; an error if the file already exists |
| `"r+"` | Read and write |

```python
with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("Line 3\n")        # appended at the end; the original contents are not overwritten
```

:::tip[💡 Tip]
**Always use `with`** to read and write files. Without `with` you have to call `f.close()` yourself; forget to close and the data may not get written in time, or the file may stay locked.
:::

:::warning[⚠️ Common mistake]
`"w"` mode **wipes the whole file straight away**. To “append content” use `"a"`. Also, `f.write(123)` raises `TypeError`: `write` only accepts strings, so convert numbers with `str()` first.
:::

:::example[📝 Example 1: Write, then read back]
**Question**: Write “Python Advanced” into `hello.txt`, then read it back and print it.

**Steps**:

1. Write with `with open("hello.txt", "w", encoding="utf-8")`.
2. Then read with `with open(..., "r")`.
3. Print the contents.

**Answer**:

```python
with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("Python Advanced\n")

with open("hello.txt", "r", encoding="utf-8") as f:
    print(f.read())      # Python Advanced
```
:::

:::example[📝 Example 2: Counting the lines in a file]
**Question**: Read `notes.txt` and print how many lines it has in total, plus the line number and content of each line.

**Steps**:

1. Open the file with `with open`.
2. Read all lines with `f.readlines()`; `len(lines)` is the total line count, so print it first.
3. Walk each line with `enumerate(lines, start=1)` and print the `line number` and `line.strip()`.

**Answer**:

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()
print(f"Total lines: {len(lines)}")
for i, line in enumerate(lines, start=1):
    print(i, line.strip())
```
:::

:::try[🧪 Try it]
Write a program that writes the 1×1 to 9×9 multiplication table into `table.txt`, then read it back to look at it.
:::

:::quiz[🧠 Quiz 9-1]
**1. Why use `with open(...) as f:`?**
- [x] It closes the file automatically when you leave the block
- [ ] It makes the file bigger
- [ ] You can leave out the file name

**2. Which mode adds content to the end of a file?**
- [x] `"a"`
- [ ] `"w"`
- [ ] `"r"`

**3. What happens with `f.write(123)`?**
- [x] `TypeError`, because write only accepts strings
- [ ] It writes the number 123
- [ ] It writes `"123"`

**4. What does the end of each line read by `for line in f:` usually contain?**
- [x] The newline character `\n`
- [ ] A space
- [ ] Exactly 10 characters
:::

## 9-2 pathlib: handling paths with objects

In the past, handling paths meant joining strings and dealing with slashes; these days Python recommends **`pathlib`**:

```python
from pathlib import Path

p = Path("data") / "notes.txt"      # join paths with /
print(p.name)      # notes.txt
print(p.stem)      # notes
print(p.suffix)    # .txt
print(p.parent)    # data
```

### Checking and creating

```python
p = Path("data")

print(p.exists())        # does it exist?
print(p.is_dir())        # is it a directory?
p.mkdir(parents=True, exist_ok=True)   # create the directory
```

- `parents=True`: create parent folders too if they don't exist.
- `exist_ok=True`: don't raise an error if the folder already exists.

### Quick text read and write

```python
p = Path("notes.txt")
p.write_text("Line 1\nLine 2\n", encoding="utf-8")
text = p.read_text(encoding="utf-8")
print(text)
```

### Finding files

```python
from pathlib import Path

for f in Path(".").glob("*.txt"):     # .txt files in the current folder
    print(f)

for f in Path(".").rglob("*.py"):      # including subfolders
    print(f)
```

### Getting the folder “this program lives in”

```python
from pathlib import Path

BASE = Path(__file__).parent
config = BASE / "config.json"
```

`Path(__file__).parent` finds files next to the program correctly no matter which folder the user runs it from.

:::tip[💡 Tip]
Use `Path("a") / "b"` instead of `"a" + "/" + "b"`. `pathlib` handles Windows backslashes and macOS slashes automatically.
:::

:::warning[⚠️ Common mistake]
`Path("data")` is only a “path object” — it does **not** actually create a folder; you have to call `p.mkdir()` to create it.
:::

:::example[📝 Example 1: Create an output folder, then write a file]
**Question**: If the `output/` folder does not exist, create it, then write `output/result.txt`.

**Steps**:

1. `out = Path("output")`.
2. `out.mkdir(exist_ok=True)`.
3. `(out / "result.txt").write_text("Done", encoding="utf-8")`.

**Answer**:

```python
from pathlib import Path

out = Path("output")
out.mkdir(exist_ok=True)
(out / "result.txt").write_text("Done", encoding="utf-8")
```
:::

:::example[📝 Example 2: List all .md files and print their names]
**Question**: Find every `.md` file under the current folder and print their file names and sizes.

**Steps**:

1. `Path(".").rglob("*.md")`.
2. Use `f.name` and `f.stat().st_size` to get the name and size.

**Answer**:

```python
from pathlib import Path

for f in Path(".").rglob("*.md"):
    print(f.name, f.stat().st_size, "bytes")
```
:::

:::try[🧪 Try it]
Use `pathlib` to get the current working folder (`Path.cwd()`) and list every `.py` file in it.
:::

:::quiz[🧠 Quiz 9-2]
**1. What does `Path("a") / "b.txt"` give you?**
- [x] A path object pointing to `a/b.txt`
- [ ] It actually creates the file
- [ ] The string `"a/b.txt"`

**2. What is `Path("notes.txt").suffix`?**
- [x] `.txt`
- [ ] `notes`
- [ ] `txt`

**3. Which method creates a folder?**
- [x] `mkdir()`
- [ ] `create()`
- [ ] `touch()`

**4. What is `Path(__file__).parent`?**
- [x] The folder that this program file is in
- [ ] The user's home directory
- [ ] The system temporary folder
:::

## 9-3 JSON and CSV

Data saved by a program often has to be read by other programs, so common formats are used.

### JSON: a data format that looks like a dict

```python
import json

data = {"name": "Ming", "age": 15, "scores": [90, 85]}
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)
```

Output:

```text
{
  "name": "Ming",
  "age": 15,
  "scores": [
    90,
    85
  ]
}
```

- `json.dumps()`: Python object → JSON string (**d**ump **s**tring).
- `json.loads()`: JSON string → Python object.
- `ensure_ascii=False`: non-ASCII text is shown directly instead of turning into an escape sequence like `\u5c0f`.
- `indent=2`: indent by 2 spaces for easier reading.

**Writing to a file, reading from a file**:

```python
import json

data = {"name": "Ming", "age": 15}

with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)   # no s: write to a file

with open("data.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)                              # no s: read from a file
print(loaded["name"])     # Ming
```

### CSV: tabular data

```python
import csv

rows = [
    ["Name", "Score"],
    ["Ming", "90"],
    ["Mei", "85"],
]

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)
```

Reading:

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)       # ['Name', 'Score'] ...
```

Working with column names (`DictReader`):

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["Name"], row["Score"])     # Ming 90 ...
```

:::tip[💡 Tip]
Add `newline=""` when opening CSV files to avoid the extra blank line problems you get on Windows.
:::

:::warning[⚠️ Common mistake]
`json.dump` and `json.dumps`, `json.load` and `json.loads` differ by just one `s`: **with `s` it works on strings, without `s` it works on files**. People often mix the two up.
:::

:::example[📝 Example 1: Save a dict as JSON and read it back]
**Question**: Write `{"title": "Python Advanced", "chapters": 8}` into `book.json`, then read it back and print `chapters`.

**Steps**:

1. Write with `json.dump(obj, f, ensure_ascii=False)`.
2. Read it back with `json.load(f)`.
3. Print `data["chapters"]`.

**Answer**:

```python
import json

obj = {"title": "Python Advanced", "chapters": 8}

with open("book.json", "w", encoding="utf-8") as f:
    json.dump(obj, f, ensure_ascii=False, indent=2)

with open("book.json", "r", encoding="utf-8") as f:
    data = json.load(f)

print(data["chapters"])     # 8
```
:::

:::example[📝 Example 2: Read a CSV and compute the average]
**Question**: `scores.csv` has the columns `Name,Score`. Read it with `DictReader` and compute the average of all the scores.

**Steps**:

1. Walk each row with `csv.DictReader`.
2. Append `int(row["Score"])` to a list.
3. Compute the average with `sum(scores) / len(scores)`.

**Answer**:

```python
import csv

scores = []
with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        scores.append(int(row["Score"]))

print(sum(scores) / len(scores))
```
:::

:::try[🧪 Try it]
Write the following data into `scores2.csv` using `csv.DictWriter`, with the fields `name` and `score`:

```python
rows = [
    {"name": "Ming", "score": 90},
    {"name": "Mei", "score": 85},
]
```

(`rows` is a list of dicts; see the nested data in section 7-4.)
:::

:::quiz[🧠 Quiz 9-3]
**1. To turn a Python object into a JSON “string”, which do you use?**
- [x] `json.dumps()`
- [ ] `json.dump()`
- [ ] `json.loads()`

**2. What is `f` in `json.load(f)`?**
- [x] An already-open file object
- [ ] A string
- [ ] A path

**3. When reading CSV, which one lets you get values by column name?**
- [x] `csv.DictReader`
- [ ] `csv.reader`
- [ ] `csv.writer`

**4. Why add `newline=""` when opening a CSV file?**
- [x] To avoid extra blank lines on Windows
- [ ] To make the file smaller
- [ ] To read faster
:::

## 9-4 Encodings, binary files and other formats

### Text encoding

A text file is really a sequence of bytes; the **encoding** specifies “which number stands for which character”. The most universal encoding is **UTF-8**.

```python
with open("old.txt", "r", encoding="big5") as f:    # an old encoding common in Taiwan
    text = f.read()
```

If a file is not UTF-8 but you read it as UTF-8, you get `UnicodeDecodeError`. In that case check the file's actual encoding (for example, old Windows Chinese files may be `cp950`/`big5`). Using `encoding="utf-8"` consistently when writing is the safest approach.

### Binary files

Images, audio files and archives are not text; use `"rb"` / `"wb"` (r/w + b = binary):

```python
with open("photo.jpg", "rb") as f:
    data = f.read()
print(len(data), "bytes")      # data is of type bytes

with open("copy.jpg", "wb") as f:
    f.write(data)
```

An even simpler way to copy a file:

```python
import shutil
shutil.copy("photo.jpg", "copy.jpg")
```

### pickle: Python's own format

```python
import pickle

data = {"name": "Ming", "scores": [90, 85]}
with open("data.pkl", "wb") as f:
    pickle.dump(data, f)
with open("data.pkl", "rb") as f:
    loaded = pickle.load(f)
```

⚠️ Security warning: `pickle.load` can execute arbitrary code. **Only load pickle files you trust**. To exchange data with other people, use JSON.

### TOML (Python 3.11+)

```python
import tomllib   # read-only

with open("config.toml", "rb") as f:
    config = tomllib.load(f)
```

:::tip[💡 Tip]
“Text uses UTF-8, exchanging data with others uses JSON/CSV, and pickle is for your own use but only with files you trust” — remember these three sentences and you won't get in a muddle.
:::

:::warning[⚠️ Common mistake]
When you hit `UnicodeDecodeError`, don't rush to ignore the error; first confirm the file's real encoding. Forgetting the `b` when reading a binary file (for example, using `"r"`) gives a decode error.
:::

:::example[📝 Example 1: Copying a file]
**Question**: Copy the contents of `source.txt` to `backup.txt` (using binary mode).

**Steps**:

1. `with open("source.txt", "rb") as src: data = src.read()`.
2. `with open("backup.txt", "wb") as dst: dst.write(data)`.

**Answer**:

```python
with open("source.txt", "rb") as src:
    data = src.read()

with open("backup.txt", "wb") as dst:
    dst.write(data)
```
:::

:::example[📝 Example 2: Checking a file's size]
**Question**: Use `pathlib` to print the size of `photo.jpg` (in KB).

**Steps**:

1. `Path("photo.jpg").stat().st_size` is the number of bytes.
2. Divide by 1024 to get KB.

**Answer**:

```python
from pathlib import Path

size = Path("photo.jpg").stat().st_size
print(f"{size / 1024:.1f} KB")
```
:::

:::try[🧪 Try it]
Try reading a file that doesn't exist with `open("test.txt", "r", encoding="utf-8")` and see what the `FileNotFoundError` message looks like.
:::

:::challenge[🔥 Challenge]
Write a program: read `scores.csv` (columns `Name,Score`), print those who failed (< 60), and save the whole dataset as `scores.json`.
:::

:::key[🔑 Glossary]
**`with open()`**: closes the file automatically. **File modes**: `r` read, `w` write (empties), `a` append, `b` binary. **`pathlib.Path`**: a path object. **JSON**: a common text data format. **CSV**: comma-separated table. **Encoding**: UTF-8, big5. **`pickle`**: Python's own serialization format (handle with care).
:::

:::quiz[🧠 Quiz 9-4]
**1. Which mode do you use to read an image file?**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"w"`

**2. What happens when you read a big5-encoded file as UTF-8?**
- [x] `UnicodeDecodeError`
- [ ] It reads normally
- [ ] The file is emptied

**3. Why shouldn't you use pickle to load a file from someone you don't know?**
- [x] pickle can execute arbitrary code — a security risk
- [ ] pickle is slow
- [ ] pickle can't read dicts

**4. Which standard library module do you use to read TOML files?**
- [x] `tomllib`
- [ ] `tomlfile`
- [ ] `config`
:::

:::tip[💡 Tip]
`json.load(f)` reads JSON straight from an open file (no need to call `f.read()` and then `json.loads`); `Path.glob("*.csv")` quickly lists the matching files in a folder.
:::

:::exam[🏆 Chapter 9 test]
**1. What is the standard way to open a file?**
- [x] `with open("a.txt", "w", encoding="utf-8") as f:`
- [ ] `f = open("a.txt")`
- [ ] `with open("a.txt") f:`

**2. Which mode “empties” the existing contents of the file?**
- [x] `"w"`
- [ ] `"a"`
- [ ] `"r"`

**3. What is the result of `f.write(123)`?**
- [x] TypeError
- [ ] It writes 123
- [ ] It writes "123"

**4. What is `Path("a/b.txt").name`?**
- [x] `b.txt`
- [ ] `a`
- [ ] `b`

**5. To write data to a JSON file, use?**
- [x] `json.dump(data, f)`
- [ ] `json.dumps(data)` can write the file directly
- [ ] `json.write(f, data)`

**6. What does `json.loads(text)` return?**
- [x] A Python object (dict / list …)
- [ ] A string
- [ ] A file

**7. What does `csv.DictReader` return for each row?**
- [x] A dict (whose keys are the column names)
- [ ] A list
- [ ] A string

**8. Which argument is recommended when opening a CSV file?**
- [x] `newline=""`
- [ ] `encoding="ascii"`
- [ ] `mode="csv"`

**9. Which mode reads a binary file?**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"rt"`

**10. Which encoding is the most universal and best for storing Chinese?**
- [x] UTF-8
- [ ] ASCII
- [ ] Latin-1

**11. What does `Path.cwd()` return?**
- [x] The current working folder
- [ ] The file size
- [ ] The user name

**12. Which is the “unsafe” data interchange format?**
- [x] pickle
- [ ] JSON
- [ ] CSV
:::
