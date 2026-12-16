---
title: Automating Files and Folders
order: 2
level: 2
minutes: 24
summary: 'Use pathlib and shutil to batch-rename files, sort them by extension, find duplicate files and make backups — and get into the safe habit of a dry run before you act.'
---

:::note[📌 Chapter overview]
Tidying up files is the most repetitive job on a computer. This chapter uses the built-in `pathlib` and `shutil` modules to write small tools you can run over and over: first see what is in a folder, then batch-rename, sort, find duplicate files and make backups — and finally combine it all into one tool that tidies your Downloads folder.
:::

## 2-1 Meet files and folders with pathlib

The last chapter used `Path(__file__).parent` to find the folder a program lives in. This section covers the `Path` operations you will use most:

| Code | Meaning |
| --- | --- |
| `folder.iterdir()` | List the items in a folder (files and subfolders) |
| `folder.glob("*.pdf")` | List items that match a pattern |
| `folder.rglob("*")` | List items recursively, subfolders included |
| `path.is_file()` | Is it a file? |
| `path.is_dir()` | Is it a folder? |
| `path.stat().st_size` | File size (in bytes) |
| `path.suffix.lower()` | The extension in lowercase, e.g. `.pdf` |
| `path.with_suffix(".bak")` | A new path with the extension replaced |

```python
from pathlib import Path

folder = Path(__file__).parent / "data"

for item in sorted(folder.iterdir()):
    if item.is_dir():
        print(f"[folder] {item.name}")
    else:
        size_kb = item.stat().st_size / 1024
        print(f"[file]   {item.name} ({size_kb:.1f} KB)")
```

`sorted(...)` puts the items in name order, so the output is in the same order every time you run it — easy to compare.

:::tip[💡 Tip]
`iterdir()` lists only the items at “this level”. To search inside subfolders as well, use `rglob("*")`.
:::

:::warning[⚠️ Common mistake]
Call `.lower()` before comparing extensions. The `suffix` of `photo.JPG` is `.JPG`, so comparing it directly with `.jpg` will not match.
:::

:::example[📝 Example 1: Count the files and their total size]
**Task**: Write a program that counts how many files are in the `data` folder and how many bytes they take up in total.

**Steps**:

1. Get the folder with `Path(__file__).parent / "data"`.
2. Go through every item from `iterdir()` and count only the ones where `is_file()` is true.
3. Add up `stat().st_size`.

**Answer**:

```python
from pathlib import Path

folder = Path(__file__).parent / "data"
count = 0
total = 0
for item in folder.iterdir():
    if item.is_file():
        count += 1
        total += item.stat().st_size

print("Files:", count)
print("Total size:", total, "bytes")
```
:::

:::example[📝 Example 2: List images regardless of case]
**Task**: List every `.jpg` and `.png` file in the `images` folder, in any case (`.JPG` should be found too).

**Steps**:

1. Go through every file in `images`.
2. Get the lowercase extension with `item.suffix.lower()`.
3. Check whether it is `.jpg` or `.png`, and print the name if so.

**Answer**:

```python
from pathlib import Path

folder = Path(__file__).parent / "images"
for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() in {".jpg", ".png"}:
        print(item.name)
```
:::

:::quiz[🧠 Quiz 2-1]
**1. Which one lists all files, including those in subfolders?**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.ls()`

**2. What does `path.stat().st_size` give you?**
- [x] The file size in bytes
- [ ] The time the file was modified
- [ ] The file extension

**3. Why call `.lower()` before comparing extensions?**
- [x] So `.JPG` and `.jpg` are treated as the same
- [ ] To make the program run faster
- [ ] To make the file name lowercase and rename the file
:::

## 2-2 Batch renaming and sorting by extension

**Batch renaming** is a classic automation task. For example, turning `photo 1.JPG` into `photo-1.jpg`, or adding a date prefix to every file.

```python
from pathlib import Path

folder = Path(__file__).parent / "photos"

for path in sorted(folder.iterdir()):
    if path.is_file() and path.suffix.lower() == ".jpeg":
        new_path = path.with_suffix(".jpg")
        if new_path.exists():
            print("Skipped (target already exists):", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```

**Sorting by extension** works from a lookup table: prepare a mapping first, then move each file into the matching folder:

```python
from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "Images", ".jpeg": "Images", ".png": "Images", ".gif": "Images",
    ".pdf": "Documents", ".docx": "Documents", ".txt": "Documents",
    ".csv": "Spreadsheets", ".xlsx": "Spreadsheets",
    ".zip": "Archives", ".rar": "Archives",
}

folder = Path(__file__).parent / "downloads"
for item in sorted(folder.iterdir()):
    if not item.is_file():
        continue
    category = EXTENSIONS.get(item.suffix.lower(), "Other")
    target_dir = folder / category
    target_dir.mkdir(exist_ok=True)
    target = target_dir / item.name
    if target.exists():
        print("Skipped (already exists):", item.name)
        continue
    shutil.move(str(item), str(target))
    print(f"{item.name} → {category}/")
```

`dict.get(key, default)` returns “Other” when the key is not found, so an unknown extension will not make the program fail.

:::tip[💡 Tip]
Before renaming or moving anything, check that the target does not already exist (`target.exists()`). Overwriting someone else's file by accident is the most common mishap in automation scripts.
:::

:::warning[⚠️ Common mistake]
When moving a file to another drive, `Path.rename()` may fail (for example, from C: to D:). Use `shutil.move()` to move files — it works across drives too.
:::

:::example[📝 Example 1: Replace spaces with hyphens]
**Task**: In the `docs` folder, replace every space in a file name with a hyphen `-`.

**Steps**:

1. Go through the files in the folder.
2. Test with `" " in path.name`, then build the new name with `path.name.replace(" ", "-")`.
3. Get the new path with `path.with_name(new_name)`, check that it does not exist, then `rename`.

**Answer**:

```python
from pathlib import Path

folder = Path(__file__).parent / "docs"
for path in sorted(folder.iterdir()):
    if path.is_file() and " " in path.name:
        new_path = path.with_name(path.name.replace(" ", "-"))
        if new_path.exists():
            print("Skipped (already exists):", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```
:::

:::example[📝 Example 2: Gather the .txt files into a Text folder]
**Task**: Move every `.txt` file in `downloads` into `downloads/Text/`.

**Steps**:

1. Create the destination folder `downloads / "Text"`.
2. Go through the files in `downloads` and look for `suffix.lower() == ".txt"`.
3. Move them with `shutil.move`; if the destination already exists, skip it.

**Answer**:

```python
from pathlib import Path
import shutil

folder = Path(__file__).parent / "downloads"
target_dir = folder / "Text"
target_dir.mkdir(exist_ok=True)

for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() == ".txt":
        target = target_dir / item.name
        if target.exists():
            print("Skipped (already exists):", item.name)
            continue
        shutil.move(str(item), str(target))
        print("Moved:", item.name)
```
:::

:::quiz[🧠 Quiz 2-2]
**1. Which line is the easiest way to change the extension of `photo.jpeg` to `.jpg`?**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.replace(".jpeg", ".jpg")`
- [ ] `path.name = ".jpg"`

**2. Why is `shutil.move()` recommended over `Path.rename()` for moving files?**
- [x] `shutil.move()` still works when moving across drives
- [ ] `Path.rename()` cannot change a file name
- [ ] `shutil.move()` makes a backup automatically

**3. What does `EXTENSIONS.get(item.suffix.lower(), "Other")` do?**
- [x] Returns “Other” when the extension is not in the table
- [ ] Deletes the extension
- [ ] Makes the extension uppercase
:::

## 2-3 Finding duplicate files and making backups

**Finding duplicate files** is another common reason to tidy up a computer. The quickest approach is to group files by **size** first: only files of the same size need their contents compared, and for that comparison you use a **hash**. If two files have the same SHA-256 hash, they are almost certainly the same file.

```python
import hashlib
from pathlib import Path


def file_hash(path: Path, chunk_size: int = 1024 * 1024) -> str:
    """Return the SHA-256 hash of a file."""
    digest = hashlib.sha256()
    with path.open("rb") as f:
        while chunk := f.read(chunk_size):
            digest.update(chunk)
    return digest.hexdigest()


def find_duplicates(folder: Path) -> list[list[Path]]:
    by_size: dict[int, list[Path]] = {}
    for path in folder.rglob("*"):
        if path.is_file():
            by_size.setdefault(path.stat().st_size, []).append(path)

    groups: list[list[Path]] = []
    for files in by_size.values():
        if len(files) < 2:
            continue
        by_hash: dict[str, list[Path]] = {}
        for path in files:
            by_hash.setdefault(file_hash(path), []).append(path)
        for same in by_hash.values():
            if len(same) > 1:
                groups.append(same)
    return groups


if __name__ == "__main__":
    folder = Path(__file__).parent / "data"
    for group in find_duplicates(folder):
        print("Duplicates:", [p.name for p in group])
```

Why not just hash every file? Because reading a whole file takes time; grouping by size first saves most of that work.

For **backups**, the simplest way is to copy the whole folder with `shutil.copytree`. To pack it into a single file, use `shutil.make_archive`:

```python
from datetime import date
from pathlib import Path
import shutil

project = Path(__file__).parent
source = project / "data"
backups = project / "backups"
backups.mkdir(exist_ok=True)

stamp = date.today().strftime("%Y%m%d")
destination = backups / f"data-{stamp}"

if destination.exists():
    print("Already backed up today:", destination)
else:
    shutil.copytree(source, destination)
    print("Backup complete:", destination)

zip_path = shutil.make_archive(str(destination), "zip", root_dir=destination)
print("Zip file:", zip_path)
```

:::tip[💡 Tip]
Adding the date to the backup folder name (for example `data-20261216`) keeps it from overwriting an earlier backup, and you can tell at a glance which day's version it is.
:::

:::warning[⚠️ Common mistake]
`shutil.copytree` creates the destination folder if it does not exist; if it already exists, it raises an error (`FileExistsError`). So check `destination.exists()` first.
:::

:::example[📝 Example 1: Do two files have the same content?]
**Task**: Write a `same_content(a, b)` function using SHA-256 hashes that tells whether two files have exactly the same content.

**Steps**:

1. Compute the hashes with `file_hash(a)` and `file_hash(b)`.
2. Compare the two strings for equality and return `True` or `False`.

**Answer**:

```python
import hashlib
from pathlib import Path


def file_hash(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as f:
        digest.update(f.read())
    return digest.hexdigest()


def same_content(a: Path, b: Path) -> bool:
    return file_hash(a) == file_hash(b)
```
:::

:::example[📝 Example 2: Back up data as a zip]
**Task**: Compress the `data` folder into `backups/data-YYYYMMDD.zip`.

**Steps**:

1. Create the `backups` folder.
2. Get today's date string with `date.today().strftime("%Y%m%d")`.
3. Create the zip with `shutil.make_archive(base_name, "zip", root_dir=...)`.

**Answer**:

```python
from datetime import date
from pathlib import Path
import shutil

project = Path(__file__).parent
source = project / "data"
backups = project / "backups"
backups.mkdir(exist_ok=True)

stamp = date.today().strftime("%Y%m%d")
base_name = backups / f"data-{stamp}"
zip_path = shutil.make_archive(str(base_name), "zip", root_dir=source)
print("Zip file:", zip_path)
```
:::

:::quiz[🧠 Quiz 2-3]
**1. When looking for duplicate files, why group by file size first?**
- [x] Files of different sizes cannot be duplicates, so they can be skipped
- [ ] Because it looks tidier that way
- [ ] Because SHA-256 only works on files grouped by size

**2. What does it mean when two files have the same SHA-256 hash?**
- [x] Their contents are almost certainly the same
- [ ] Their file names must be the same
- [ ] Their sizes must be different

**3. What happens when the destination folder of `shutil.copytree` already exists?**
- [x] It raises `FileExistsError`
- [ ] It overwrites it
- [ ] It renames it automatically
:::

## 2-4 Plan first, then run: tidying the Downloads folder

Put the first three sections together and you have a tool you can really use. But one wrong click in an automation tool can move or overwrite precious files, so it needs a **dry run mode**: list what it plans to do without actually moving anything.

```python
"""organize_downloads.py: sort the files in the downloads folder by type."""

from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "Images", ".jpeg": "Images", ".png": "Images", ".gif": "Images",
    ".pdf": "Documents", ".docx": "Documents", ".txt": "Documents",
    ".csv": "Spreadsheets", ".xlsx": "Spreadsheets",
    ".zip": "Archives", ".rar": "Archives",
}


def plan_moves(folder: Path) -> list[tuple[Path, Path]]:
    """Return a list of (source, destination) pairs without moving anything."""
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "Other")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves


def organize(folder: Path, dry_run: bool = True) -> None:
    moves = plan_moves(folder)
    for src, dst in moves:
        if dry_run:
            print(f"[dry run] {src.name} → {dst.parent.name}/{dst.name}")
        else:
            dst.parent.mkdir(exist_ok=True)
            shutil.move(str(src), str(dst))
            print(f"Moved {src.name} → {dst.parent.name}/{dst.name}")
    note = " (dry run, nothing was moved)" if dry_run else ""
    print(f"Total: {len(moves)} files{note}")


if __name__ == "__main__":
    downloads = Path.home() / "Downloads"
    organize(downloads, dry_run=True)   # once the dry run looks right, change this to False
```

`Path.home()` gives the user's home folder, so `Path.home() / "Downloads"` is the downloads folder on both Windows and macOS.

The flow of this tool splits into two steps: **`plan_moves()` works out what it intends to do**, and **`organize()` carries it out**. Keeping planning separate from execution lets you read the report first and then decide whether to act — and it makes the code easier to test later.

:::tip[💡 Tip]
For any automation tool you write yourself, always make `dry_run` default to `True`. Only pass `dry_run=False` explicitly when you really mean to act.
:::

:::warning[⚠️ Common mistake]
Do not call `mkdir()` or `shutil.move()` inside `plan_moves()` — the planning stage only calculates and must have no side effects. If a dry run really creates folders, it is no longer a dry run.
:::

:::example[📝 Example 1: Reading the dry run]
**Task**: After `organize(downloads, dry_run=True)` runs, where would `a.txt` be moved? Will the files on your computer change?

**Steps**:

1. Look at `plan_moves()`: `.txt` maps to the category “Documents”.
2. The target path is `downloads / "Documents" / "a.txt"`.
3. With `dry_run=True` it only prints `[dry run] ...` and does not call `shutil.move`.

**Answer**: The path is `downloads/Documents/a.txt`; nothing on your computer changes.
:::

:::example[📝 Example 2: Add a “txt only” option]
**Task**: Add an `only_suffix` parameter to `plan_moves()` so it can plan for just one extension.

**Steps**:

1. Add `only_suffix: str | None = None` to the function signature.
2. In the loop, add a check: if `only_suffix` has a value and the extension is not it, `continue`.
3. Calling it with `only_suffix=".txt"` then handles only txt files.

**Answer**:

```python
def plan_moves(folder: Path, only_suffix: str | None = None) -> list[tuple[Path, Path]]:
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        if only_suffix and item.suffix.lower() != only_suffix:
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "Other")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves
```
:::

:::try[🧪 Try it]
Create a `test_downloads` folder on your own computer and put in a few empty `.txt`, `.jpg` and `.zip` files. Point the example program at that folder, run it once with `dry_run=True` to see the plan, then change it to `False` and let it run for real.
:::

:::challenge[🔥 Challenge]
Modify `plan_moves()`: if the fallback names `-1`, `-2` and so on are taken too, keep looking until you reach the first name that does not exist (hint: use a `while target.exists():` loop with a counter).
:::

:::key[🔑 Key terms]
**`pathlib`**: the built-in module for working with file and folder paths. **`iterdir()`**: list the items in a folder. **`rglob()`**: list items recursively through all subfolders. **`shutil.move()`**: move a file or folder. **`shutil.copytree()`**: copy a whole folder. **`shutil.make_archive()`**: compress a folder into a zip file. **Hash**: a fixed-length fingerprint computed from the contents of a file. **Dry run**: list the actions that would be taken without actually changing any files.
:::

:::quiz[🧠 Quiz 2-4]
**1. Why should an automation tool default to `dry_run=True`?**
- [x] So the user can check the result first and avoid moving or overwriting files by mistake
- [ ] Because it runs faster that way
- [ ] Because `shutil.move` cannot be called directly

**2. Why should `plan_moves()` not call `shutil.move()`?**
- [x] The planning stage only calculates and must not have side effects
- [ ] Because `shutil.move()` is too slow
- [ ] Because `plan_moves()` cannot return a list

**3. What does `Path.home() / "Downloads"` represent?**
- [x] The Downloads folder inside the user's home folder
- [ ] The current working folder
- [ ] A list of files downloaded from the web
:::

:::exam[🏆 Chapter 2 test]
**1. Which expression lists every file in a folder, including those in subfolders?**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.glob(".")`

**2. What does `item.suffix` give for `report.PDF`?**
- [x] `.PDF`
- [ ] `.pdf`
- [ ] `report`

**3. Which line replaces the extension?**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.suffix(".jpg")`
- [ ] `path.rename(".jpg")`

**4. Why use `shutil.move()` rather than `Path.rename()` to move files?**
- [x] `shutil.move()` can move files across drives
- [ ] `Path.rename()` only works on folders
- [ ] `shutil.move()` makes a backup automatically

**5. When looking for duplicate files, grouping by what saves the most time?**
- [x] File size
- [ ] Length of the file name
- [ ] Date modified

**6. What does it mean when two files have the same SHA-256 hash?**
- [x] Their contents are almost certainly the same
- [ ] Their file names are the same
- [ ] Their sizes are different

**7. Which function can back up a whole folder?**
- [x] `shutil.copytree()`
- [ ] `shutil.make_archive()`
- [ ] `pathlib.Path.copy()`

**8. Which line produces `data-20261216.zip`?**
- [x] `shutil.make_archive(str(base), "zip", root_dir=source)`
- [ ] `shutil.zip(source)`
- [ ] `Path(source).zip("data")`

**9. When `organize(downloads, dry_run=False)` runs, which line actually moves a file?**
- [x] `shutil.move(str(src), str(dst))`
- [ ] `print(f"[dry run] ...")`
- [ ] `target.exists()`

**10. What is the most important value of a dry run?**
- [x] It lets the user check the actions that would be taken before deciding whether to go ahead
- [ ] It makes the program run faster
- [ ] It makes the code shorter
:::
