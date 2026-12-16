---
title: 文件与文件夹自动化
order: 2
level: 2
minutes: 24
summary: '用 pathlib 与 shutil 批量改名、按扩展名分类、找出重复文件与备份，并养成“先预演再运行”的安全习惯。'
---

:::note[📌 本章重点]
电脑上最常重复的工作，就是整理文件。这一章用内置的 `pathlib` 与 `shutil` 写出可以重复运行的小工具：先看清文件夹里有什么，再批量改名、分类、找重复文件、做备份，最后组合成一个“整理下载文件夹”的工具。
:::

## 2-1 用 pathlib 认识文件与文件夹

上一章用 `Path(__file__).parent` 找到程序所在的文件夹。这一节把 `Path` 常用的操作一次学会：

| 写法 | 意思 |
| --- | --- |
| `folder.iterdir()` | 列出文件夹内的项目（文件与子文件夹） |
| `folder.glob("*.pdf")` | 列出符合条件的项目 |
| `folder.rglob("*")` | 连子文件夹一起递归列出 |
| `path.is_file()` | 是否为文件 |
| `path.is_dir()` | 是否为文件夹 |
| `path.stat().st_size` | 文件大小（字节） |
| `path.suffix.lower()` | 小写的扩展名，例如 `.pdf` |
| `path.with_suffix(".bak")` | 换一个扩展名的新路径 |

```python
from pathlib import Path

folder = Path(__file__).parent / "data"

for item in sorted(folder.iterdir()):
    if item.is_dir():
        print(f"[文件夹] {item.name}")
    else:
        size_kb = item.stat().st_size / 1024
        print(f"[文件]   {item.name}（{size_kb:.1f} KB）")
```

`sorted(...)` 会把项目按名称排序，每次运行的输出顺序都一样，方便对照。

:::tip[💡 小技巧]
`iterdir()` 只列出“这一层”的项目。想连子文件夹里面一起找，改用 `rglob("*")`。
:::

:::warning[⚠️ 常见错误]
比较扩展名之前，先调用 `.lower()`。`photo.JPG` 的 `suffix` 是 `.JPG`，直接和 `.jpg` 比较会对不上。
:::

:::example[📝 例题 1：统计文件数与总大小]
**题目**：写一个程序，统计 `data` 文件夹里有几个文件，以及总共多少字节。

**步骤**：

1. 用 `Path(__file__).parent / "data"` 取得文件夹。
2. 走过 `iterdir()` 的每个项目，只计 `is_file()` 的。
3. 把 `stat().st_size` 加起来。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "data"
count = 0
total = 0
for item in folder.iterdir():
    if item.is_file():
        count += 1
        total += item.stat().st_size

print("文件数：", count)
print("总大小：", total, "字节")
```
:::

:::example[📝 例题 2：不分大小写列出图片]
**题目**：列出 `images` 文件夹里所有 `.jpg` 与 `.png` 文件，大小写都要算（`.JPG` 也要找得到）。

**步骤**：

1. 走过 `images` 里的每个文件。
2. 用 `item.suffix.lower()` 取得小写扩展名。
3. 判断是否为 `.jpg` 或 `.png`，是的话打印名称。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "images"
for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() in {".jpg", ".png"}:
        print(item.name)
```
:::

:::quiz[🧠 小测 2-1]
**1. 想连子文件夹一起列出所有文件，应该用哪一个？**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.ls()`

**2. `path.stat().st_size` 会得到什么？**
- [x] 文件大小（字节）
- [ ] 文件的修改时间
- [ ] 文件的扩展名

**3. 为什么比较扩展名之前要先 `.lower()`？**
- [x] 让 `.JPG` 和 `.jpg` 视为同一种
- [ ] 让程序运行得更快
- [ ] 把文件名变成小写并重新命名
:::

## 2-2 批量改名与按扩展名分类

**批量改名**是自动化的经典任务。例如把 `photo 1.JPG` 变成 `photo-1.jpg`，或者帮所有文件加上日期前缀。

```python
from pathlib import Path

folder = Path(__file__).parent / "photos"

for path in sorted(folder.iterdir()):
    if path.is_file() and path.suffix.lower() == ".jpeg":
        new_path = path.with_suffix(".jpg")
        if new_path.exists():
            print("跳过（目标已存在）：", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```

**按扩展名分类**则是先准备一张对照表，再逐个文件搬到对应的文件夹：

```python
from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "图片", ".jpeg": "图片", ".png": "图片", ".gif": "图片",
    ".pdf": "文档", ".docx": "文档", ".txt": "文档",
    ".csv": "电子表格", ".xlsx": "电子表格",
    ".zip": "压缩文件", ".rar": "压缩文件",
}

folder = Path(__file__).parent / "downloads"
for item in sorted(folder.iterdir()):
    if not item.is_file():
        continue
    category = EXTENSIONS.get(item.suffix.lower(), "其他")
    target_dir = folder / category
    target_dir.mkdir(exist_ok=True)
    target = target_dir / item.name
    if target.exists():
        print("跳过（已存在）：", item.name)
        continue
    shutil.move(str(item), str(target))
    print(f"{item.name} → {category}/")
```

`dict.get(键, 默认值)` 在找不到时返回“其他”，所以未知的扩展名不会让程序出错。

:::tip[💡 小技巧]
改名或搬移之前，先检查目标是否已经存在（`target.exists()`）。直接覆盖别人的文件，是自动化脚本最常见的意外。
:::

:::warning[⚠️ 常见错误]
跨磁盘搬文件时，`Path.rename()` 可能失败（例如从 C: 搬到 D:）。搬移文件请用 `shutil.move()`，它在不同的磁盘之间也能运作。
:::

:::example[📝 例题 1：把空格换成连字符]
**题目**：把 `docs` 文件夹里文件名带空格的，全部换成连字符 `-`。

**步骤**：

1. 走过文件夹里的文件。
2. 用 `" " in path.name` 判断，再用 `path.name.replace(" ", "-")` 产生新文件名。
3. 用 `path.with_name(新文件名)` 取得新路径，检查不存在后再 `rename`。

**解答**：

```python
from pathlib import Path

folder = Path(__file__).parent / "docs"
for path in sorted(folder.iterdir()):
    if path.is_file() and " " in path.name:
        new_path = path.with_name(path.name.replace(" ", "-"))
        if new_path.exists():
            print("跳过（已存在）：", new_path.name)
            continue
        path.rename(new_path)
        print(f"{path.name} → {new_path.name}")
```
:::

:::example[📝 例题 2：把 .txt 集中到“文字”文件夹]
**题目**：把 `downloads` 里所有 `.txt` 文件搬进 `downloads/文字/`。

**步骤**：

1. 建立目的文件夹 `downloads / "文字"`。
2. 走过 `downloads` 的文件，找 `suffix.lower() == ".txt"`。
3. 用 `shutil.move` 搬过去，目的地已存在就先跳过。

**解答**：

```python
from pathlib import Path
import shutil

folder = Path(__file__).parent / "downloads"
target_dir = folder / "文字"
target_dir.mkdir(exist_ok=True)

for item in sorted(folder.iterdir()):
    if item.is_file() and item.suffix.lower() == ".txt":
        target = target_dir / item.name
        if target.exists():
            print("跳过（已存在）：", item.name)
            continue
        shutil.move(str(item), str(target))
        print("已搬移：", item.name)
```
:::

:::quiz[🧠 小测 2-2]
**1. 想把 `photo.jpeg` 的扩展名改成 `.jpg`，最方便的是哪一句？**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.replace(".jpeg", ".jpg")`
- [ ] `path.name = ".jpg"`

**2. 搬移文件时为什么建议用 `shutil.move()` 而不是 `Path.rename()`？**
- [x] 跨磁盘搬移时 `shutil.move()` 仍然可行
- [ ] `Path.rename()` 不能改文件名
- [ ] `shutil.move()` 会自动备份

**3. `EXTENSIONS.get(item.suffix.lower(), "其他")` 的作用是什么？**
- [x] 查不到扩展名时返回“其他”
- [ ] 删除扩展名
- [ ] 把扩展名变成大写
:::

## 2-3 找重复文件与备份

**找出重复文件**是整理电脑的另一个常见需求。最省时间的方法是：先按“文件大小”分组，只有大小相同的文件才需要进一步比对内容；比对内容时用**哈希（hash）**，两份文件的 SHA-256 相同，就几乎肯定是同一个文件。

```python
import hashlib
from pathlib import Path


def file_hash(path: Path, chunk_size: int = 1024 * 1024) -> str:
    """返回文件的 SHA-256 哈希值。"""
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
        print("重复：", [p.name for p in group])
```

为什么不是直接把所有文件都算哈希？因为读整个文件很花时间；先按大小分组，可以省掉大部分的计算。

**备份**最简单的方式是用 `shutil.copytree` 复制整个文件夹，想压成一个文件就用 `shutil.make_archive`：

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
    print("今天已经备份过了：", destination)
else:
    shutil.copytree(source, destination)
    print("备份完成：", destination)

zip_path = shutil.make_archive(str(destination), "zip", root_dir=destination)
print("压缩文件：", zip_path)
```

:::tip[💡 小技巧]
备份文件夹的名称加上日期（例如 `data-20261216`），就不会覆盖到之前的备份，也能一眼看出是哪一天的版本。
:::

:::warning[⚠️ 常见错误]
`shutil.copytree` 的目标文件夹不存在时会直接建立；如果已经存在则会报错（`FileExistsError`）。所以要先检查 `destination.exists()`。
:::

:::example[📝 例题 1：两个文件内容是否相同？]
**题目**：用 SHA-256 哈希写一个 `same_content(a, b)` 函数，判断两个文件内容是否完全相同。

**步骤**：

1. 用 `file_hash(a)` 与 `file_hash(b)` 分别算出哈希。
2. 比较两个字符串是否相等，返回 `True` 或 `False`。

**解答**：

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

:::example[📝 例题 2：把 data 备份成 zip]
**题目**：把 `data` 文件夹压缩成 `backups/data-YYYYMMDD.zip`。

**步骤**：

1. 建立 `backups` 文件夹。
2. 用 `date.today().strftime("%Y%m%d")` 取得今天的日期字符串。
3. 用 `shutil.make_archive(基本文件名, "zip", root_dir=...)` 产生 zip。

**解答**：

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
print("压缩文件：", zip_path)
```
:::

:::quiz[🧠 小测 2-3]
**1. 找重复文件时，为什么先按文件大小分组？**
- [x] 大小不同的文件不可能是重复，可以先跳过
- [ ] 因为这样比较好看
- [ ] 因为按大小分组才可以用 SHA-256

**2. 两个文件的 SHA-256 哈希相同，代表什么？**
- [x] 内容几乎可以肯定是相同的
- [ ] 文件名一定相同
- [ ] 两个文件大小一定不同

**3. `shutil.copytree` 的目标文件夹已存在时会怎样？**
- [x] 会报 `FileExistsError`
- [ ] 直接覆盖
- [ ] 自动改名
:::

## 2-4 先预演再运行：整理“下载”文件夹

把前三节的东西组合起来，就是一个实际可用的小工具。但自动化工具一按错，就可能把珍贵的文件搬走或覆盖，所以要有**预演模式（dry run）**：先把打算做的事列出来，不实际移动。

```python
"""organize_downloads.py：把下载文件夹里的文件按类型分类。"""

from pathlib import Path
import shutil

EXTENSIONS = {
    ".jpg": "图片", ".jpeg": "图片", ".png": "图片", ".gif": "图片",
    ".pdf": "文档", ".docx": "文档", ".txt": "文档",
    ".csv": "电子表格", ".xlsx": "电子表格",
    ".zip": "压缩文件", ".rar": "压缩文件",
}


def plan_moves(folder: Path) -> list[tuple[Path, Path]]:
    """返回（来源, 目的地）列表，不会移动任何文件。"""
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "其他")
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
            print(f"[预演] {src.name} → {dst.parent.name}/{dst.name}")
        else:
            dst.parent.mkdir(exist_ok=True)
            shutil.move(str(src), str(dst))
            print(f"已移动 {src.name} → {dst.parent.name}/{dst.name}")
    note = "（预演，没有实际移动）" if dry_run else ""
    print(f"共 {len(moves)} 个文件{note}")


if __name__ == "__main__":
    downloads = Path.home() / "Downloads"
    organize(downloads, dry_run=True)   # 确认预演结果无误后，再改成 False
```

`Path.home()` 会取得使用者的家目录，所以 `Path.home() / "Downloads"` 就是 Windows 与 macOS 的下载文件夹。

这个工具的流程可以拆成两步：**`plan_moves()` 负责计算“打算做什么”**、**`organize()` 负责执行**。把规划与执行分开，你就能先看报告、再决定要不要真的动手，也让后面的测试变得容易。

:::tip[💡 小技巧]
自己写的自动化工具，`dry_run` 默认值一律设成 `True`。要真正运行时，才明确传入 `dry_run=False`。
:::

:::warning[⚠️ 常见错误]
在 `plan_moves()` 里不要调用 `mkdir()` 或 `shutil.move()`——规划阶段只做计算，不能产生副作用。预演时如果真的建立了文件夹，就失去预演的意义了。
:::

:::example[📝 例题 1：读懂预演模式]
**题目**：`organize(downloads, dry_run=True)` 运行后，`a.txt` 会被移到哪里？电脑上的文件会改变吗？

**步骤**：

1. 看 `plan_moves()`：`.txt` 对应的分类是“文档”。
2. 目标路径是 `downloads / "文档" / "a.txt"`。
3. `dry_run=True` 时只打印 `[预演] ...`，不调用 `shutil.move`。

**解答**：路径是 `downloads/文档/a.txt`；电脑上的文件不会改变。
:::

:::example[📝 例题 2：加上“只处理 txt”的选项]
**题目**：帮 `plan_moves()` 加一个参数 `only_suffix`，可以只规划某一种扩展名。

**步骤**：

1. 在函数签名加上 `only_suffix: str | None = None`。
2. 循环里加判断：若 `only_suffix` 有值，而扩展名不是它，就 `continue`。
3. 调用时传入 `only_suffix=".txt"` 就会只处理 txt。

**解答**：

```python
def plan_moves(folder: Path, only_suffix: str | None = None) -> list[tuple[Path, Path]]:
    moves: list[tuple[Path, Path]] = []
    for item in sorted(folder.iterdir()):
        if not item.is_file():
            continue
        if only_suffix and item.suffix.lower() != only_suffix:
            continue
        category = EXTENSIONS.get(item.suffix.lower(), "其他")
        target_dir = folder / category
        target = target_dir / item.name
        if target.exists():
            target = target_dir / f"{item.stem}-1{item.suffix}"
        moves.append((item, target))
    return moves
```
:::

:::try[🧪 试试看]
在自己的电脑上建立一个 `test_downloads` 文件夹，放进几个 `.txt`、`.jpg`、`.zip` 的空白文件，把示例程序改成指向那个文件夹，先用 `dry_run=True` 看预演结果，再改成 `False` 真正运行。
:::

:::challenge[🔥 挑战题]
修改 `plan_moves()`：如果 `-1`、`-2` 这些后备文件名也已经存在，就一路找到第一个不存在的名称（提示：用 `while target.exists():` 循环加上计数器）。
:::

:::key[🔑 名词卡]
**`pathlib`**：处理文件与文件夹路径的内置模块。**`iterdir()`**：列出文件夹内的项目。**`rglob()`**：递归列出所有子文件夹的项目。**`shutil.move()`**：搬移文件或文件夹。**`shutil.copytree()`**：复制整个文件夹。**`shutil.make_archive()`**：把文件夹压缩成 zip。**哈希（hash）**：把文件内容算成一段固定长度的指纹。**预演模式（dry run）**：只列出将要执行的动作，不实际改动文件。
:::

:::quiz[🧠 小测 2-4]
**1. 为什么自动化工具要把 `dry_run` 默认设成 `True`？**
- [x] 先让使用者确认结果，避免误搬或覆盖文件
- [ ] 因为这样运行比较快
- [ ] 因为 `shutil.move` 不能直接运行

**2. `plan_moves()` 里面为什么不应该调用 `shutil.move()`？**
- [x] 规划阶段只做计算，不能产生副作用
- [ ] 因为 `shutil.move()` 太慢
- [ ] 因为 `plan_moves()` 不能返回列表

**3. `Path.home() / "Downloads"` 代表什么？**
- [x] 使用者家目录下的 Downloads 文件夹
- [ ] 目前工作文件夹
- [ ] 网页下载的文件列表
:::

:::exam[🏆 大测：第 2 章]
**1. 下列哪个写法可以列出文件夹里（包含子文件夹）的所有文件？**
- [x] `folder.rglob("*")`
- [ ] `folder.iterdir()`
- [ ] `folder.glob(".")`

**2. `item.suffix` 遇到 `report.PDF` 时会得到什么？**
- [x] `.PDF`
- [ ] `.pdf`
- [ ] `report`

**3. 想换掉扩展名，应该用哪一句？**
- [x] `path.with_suffix(".jpg")`
- [ ] `path.suffix(".jpg")`
- [ ] `path.rename(".jpg")`

**4. 为什么要用 `shutil.move()` 而不用 `Path.rename()` 搬移文件？**
- [x] `shutil.move()` 可以跨磁盘搬移
- [ ] `Path.rename()` 只能用于文件夹
- [ ] `shutil.move()` 会自动备份

**5. 找重复文件时，先按什么分组最省时间？**
- [x] 文件大小
- [ ] 文件名长度
- [ ] 修改日期

**6. 两个文件 SHA-256 相同时，代表什么？**
- [x] 内容几乎可以肯定是相同的
- [ ] 文件名相同
- [ ] 大小不同

**7. 哪一个函数可以备份整个文件夹？**
- [x] `shutil.copytree()`
- [ ] `shutil.make_archive()`
- [ ] `pathlib.Path.copy()`

**8. 下列哪一句可以产生 `data-20261216.zip`？**
- [x] `shutil.make_archive(str(base), "zip", root_dir=source)`
- [ ] `shutil.zip(source)`
- [ ] `Path(source).zip("data")`

**9. 运行 `organize(downloads, dry_run=False)` 时，哪一句会真的搬动文件？**
- [x] `shutil.move(str(src), str(dst))`
- [ ] `print(f"[预演] ...")`
- [ ] `target.exists()`

**10. 预演模式最重要的价值是什么？**
- [x] 让使用者先检查将要执行的动作，再决定要不要真的执行
- [ ] 让程序跑得比较快
- [ ] 让代码比较短
:::
