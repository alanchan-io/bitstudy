---
title: 项目实战：命令行工具与打包发布
order: 10
level: 4
minutes: 26
summary: 把前面学到的全部串起来：用 argparse 做 CLI、用 JSON 存数据、把程序拆成模块、写 pytest 测试，再用 pyproject.toml 打包安装。
---

:::note[📌 本节重点]
这是一场总验收：我们要做一个叫做 **TaskBox** 的命令行待办清单工具。你会用到模块、`pathlib`、JSON、异常、类型注解、测试，最后把它打包成可以 `pip install` 的包。
:::

## 10-1 项目规划与 argparse

### 我们要做什么？

```text
$ taskbox add "买牛奶"
已新增 #1：买牛奶

$ taskbox add "写程序" --priority high
已新增 #2：写程序

$ taskbox list
○ #1 [mid] 买牛奶
○ #2 [high] 写程序

$ taskbox done 1
完成 #1

$ taskbox list
○ #2 [high] 写程序
```

### 项目结构

```text
taskbox/
├─ pyproject.toml
├─ src/
│  └─ taskbox/
│     ├─ __init__.py
│     ├─ storage.py      # 读写 JSON
│     ├─ core.py         # 核心逻辑（新增、完成、查询）
│     └─ cli.py          # 命令行界面
└─ tests/
   └─ test_core.py
```

把「逻辑」和「界面」分开：`core.py` 只处理数据，`cli.py` 只负责解析命令行参数。这样 `core.py` 很好测试。

`pyproject.toml` 的内容在 10-4 会完整说明。想在 10-2、10-3 就先运行 `python -m taskbox.cli` 与 `pytest`，建议先创建 10-4 的 `pyproject.toml` 并运行一次 `python -m pip install -e .`，Python 才找得到 `src/taskbox/` 里的包。不想先安装的话，也可以在每次运行时设置 `PYTHONPATH=src`（Windows PowerShell 为 `$env:PYTHONPATH="src"`），或在 `pyproject.toml` 的 `[tool.pytest.ini_options]` 加上 `pythonpath = ["src"]`。

### argparse：解析命令行参数

```python
import argparse

parser = argparse.ArgumentParser(description="TaskBox — 简单的待办清单")
sub = parser.add_subparsers(dest="command", required=True)

p_add = sub.add_parser("add", help="新增任务")
p_add.add_argument("title")
p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

p_list = sub.add_parser("list", help="列出未完成任务")

p_done = sub.add_parser("done", help="把任务标记为完成")
p_done.add_argument("id", type=int)

args = parser.parse_args()
print(args)
```

- `add_argument("title")`：位置参数。
- `--priority`：可选参数，`choices` 限定可选值、`default` 给默认值。
- `type=int`：自动转成整数。
- `sub.add_parser(...)`：做出像是 `git add`、`git commit` 的子命令。
- 把上面的程序存成 `demo.py`，运行 `python demo.py add "买牛奶"` 会打印 `Namespace(command='add', title='买牛奶', priority='mid')`。正式版的 `cli.py` 用 `build_parser()` 建立同一个 parser，但不打印 `Namespace`，而是依 `args.command` 执行对应动作。

:::tip[💡 小技巧]
`argparse` 会自动生成 `--help`。`prog="taskbox"`、`help="..."`、`description="..."` 写清楚，用户就不用猜。
:::

:::warning[⚠️ 常见错误]
`add_subparsers(required=True)` 在 Python 3.7+ 才能用；如果忘了加 `required=True`，用户不给子命令时 `args.command` 会是 `None`，后面 `if args.command == ...` 全部落空。
:::

:::example[📝 例题 1：解析两个数字]
**题目**：写一个 argparse 程序，接受两个整数 `a`、`b` 并打印它们的和。

**步骤**：

1. `parser.add_argument("a", type=int)`、`parser.add_argument("b", type=int)`。
2. `args = parser.parse_args()`。
3. `print(args.a + args.b)`。

**解答**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("a", type=int)
parser.add_argument("b", type=int)
args = parser.parse_args()
print(args.a + args.b)
```
:::

:::example[📝 例题 2：可选参数]
**题目**：加一个 `--upper` 标志（`action="store_true"`）：有加就打印大写的字符串。

**步骤**：

1. `parser.add_argument("text")`。
2. `parser.add_argument("--upper", action="store_true")`。
3. `if args.upper: print(args.text.upper())`。

**解答**：

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("text")
parser.add_argument("--upper", action="store_true")
args = parser.parse_args()

print(args.text.upper() if args.upper else args.text)
```
:::

:::try[🧪 试一试]
把范例的 argparse 存成 `demo.py`，运行 `python demo.py add "买牛奶" --priority high` 与 `python demo.py --help` 查看输出。
:::

:::quiz[🧠 小测 10-1]
**1. `add_argument("id", type=int)` 的效果是？**
- [x] 自动把输入转成整数
- [ ] 一定要是整数才能运行程序
- [ ] 把参数存成字符串

**2. `choices=["low", "mid", "high"]` 表示？**
- [x] 这个参数只能是其中一个值
- [ ] 可以选很多个
- [ ] 会排出顺序

**3. 要做出 `git add` 这种子命令，要用？**
- [x] `add_subparsers()`
- [ ] `add_command()`
- [ ] `subprocess`

**4. `action="store_true"` 的参数是？**
- [x] 出现时为 True，没出现为 False 的标志
- [ ] 一定要给值
- [ ] 存储文件路径
:::

## 10-2 数据存储与模块化

### storage.py：读写 JSON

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

- 文件不存在时返回空列表，不用让调用者先检查。
- `Path.home()` 是用户的家目录，数据存在这里就不会跟项目文件混在一起。
- 默认路径写成 `path=None`、函数内才取 `DEFAULT_PATH`，而不是直接把 `DEFAULT_PATH` 当成默认参数的值：默认参数在**函数定义时**就绑定，之后用 `monkeypatch.setattr(storage, "DEFAULT_PATH", ...)` 改模块变量不会生效；改成 `None` 就读得到更新后的 `DEFAULT_PATH`。

### core.py：核心逻辑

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

### cli.py：把界面接上去

```python
import argparse

from . import core, storage


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="taskbox", description="简单的待办清单")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add", help="新增任务")
    p_add.add_argument("title")
    p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

    sub.add_parser("list", help="列出未完成任务")

    p_done = sub.add_parser("done", help="把任务标记为完成")
    p_done.add_argument("id", type=int)
    return parser


def main(argv: list[str] | None = None) -> None:
    args = build_parser().parse_args(argv)
    tasks = storage.load_tasks()

    if args.command == "add":
        task = core.add_task(tasks, args.title, args.priority)
        storage.save_tasks(tasks)
        print(f"已新增 #{task['id']}：{task['title']}")
    elif args.command == "list":
        for t in core.pending(tasks):
            print(f"○ #{t['id']} [{t['priority']}] {t['title']}")
    elif args.command == "done":
        if core.complete_task(tasks, args.id):
            storage.save_tasks(tasks)
            print(f"完成 #{args.id}")
        else:
            print(f"找不到 #{args.id}")
```

:::tip[💡 小技巧]
`main(argv=None)` 让 `argv` 可以被测试传入（例如 `main(["add", "买牛奶"])`），不用真的去跑命令行。
:::

:::warning[⚠️ 常见错误]
`from . import core, storage` 的点代表「同一个包」。如果直接运行 `python cli.py` 会出现 `ImportError: attempted relative import`——要改用 `python -m taskbox.cli`。
:::

:::example[📝 例题 1：补上「删除」命令]
**题目**：在 core 加上 `delete_task(tasks, task_id) -> bool`，并在 cli 加上 `delete` 子命令。

**步骤**：

1. `delete_task`：找出索引，找到就 `pop`、返回 `True`，找不到返回 `False`。
2. `sub.add_parser("delete")` 加 `id`（`type=int`）。
3. `elif args.command == "delete":` 处理并存档。

**解答**：

```python
# core.py
def delete_task(tasks: list[dict], task_id: int) -> bool:
    for i, t in enumerate(tasks):
        if t["id"] == task_id:
            tasks.pop(i)
            return True
    return False

# cli.py（build_parser 内）
p_del = sub.add_parser("delete", help="删除任务")
p_del.add_argument("id", type=int)

# cli.py（main 内）
elif args.command == "delete":
    if core.delete_task(tasks, args.id):
        storage.save_tasks(tasks)
        print(f"已删除 #{args.id}")
    else:
        print(f"找不到 #{args.id}")
```
:::

:::example[📝 例题 2：下一号不重复]
**题目**：如果删除了 #2，下次新增的任务会拿到几号？`next_id` 的写法合理吗？

**步骤**：

1. `next_id` 返回 `max(…, default=0) + 1`，所以会是现有最大号 + 1。
2. 删除 #2 之后，最大是 #1，下一个会是 #2（重用编号）。
3. 若希望编号永远不重复，可以另存一个 `next_id` 计数器。

**解答**：目前的写法会**重用**删除的编号。小工具来说可以接受；要保证不重复，就得把「下一个编号」也存进文件。
:::

:::try[🧪 试一试]
把 `core.py`、`storage.py`、`cli.py` 放进 `src/taskbox/`，加上空的 `__init__.py`，先依 10-1 的说明运行 `python -m pip install -e .`（或在命令前加上 `PYTHONPATH=src`），再运行 `python -m taskbox.cli add "第一个任务"`。
:::

:::quiz[🧠 小测 10-2]
**1. `load_tasks` 在文件不存在时返回什么？**
- [x] 空列表 `[]`
- [ ] 抛出错误
- [ ] `None`

**2. `from . import core, storage` 的 `.` 代表？**
- [x] 同一个包
- [ ] 父文件夹
- [ ] 系统文件夹

**3. 为什么把逻辑和 CLI 分开放？**
- [x] 逻辑可以单独测试，也比较好重用
- [ ] 这样比较快
- [ ] 否则不能 import

**4. `main(argv: list[str] | None = None)` 这样设计的好处？**
- [x] 测试时可以传入假参数列表
- [ ] 一定要传参数
- [ ] 会自动读文件
:::

## 10-3 写测试

### 测试 core.py

```python
# tests/test_core.py
from taskbox import core


def test_add_task():
    tasks = []
    task = core.add_task(tasks, "买牛奶")
    assert task["id"] == 1
    assert task["done"] is False
    assert tasks == [{"id": 1, "title": "买牛奶", "priority": "mid", "done": False}]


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

### 测试 storage.py 用 tmp_path

```python
# tests/test_storage.py
from taskbox import storage


def test_save_and_load(tmp_path):
    path = tmp_path / "tasks.json"
    tasks = [{"id": 1, "title": "测试", "priority": "mid", "done": False}]

    storage.save_tasks(tasks, path)
    assert storage.load_tasks(path) == tasks


def test_load_missing_file(tmp_path):
    assert storage.load_tasks(tmp_path / "nope.json") == []
```

执行：

```text
python -m pip install pytest
python -m pip install -e .      # 若尚未安装（让 pytest 找得到 src/taskbox）
pytest -q
```

→ `7 passed in 0.05s`

:::tip[💡 小技巧]
用 `tmp_path` 测试文件相关的代码，每次测试都有干净的文件夹，不会互相影响，也不会动到真正的 `~/.taskbox.json`。
:::

:::warning[⚠️ 常见错误]
测试 `storage` 时若直接调用 `save_tasks(tasks)`（用默认路径），会写进你真正的家目录。**一定要传 `tmp_path`**。
:::

:::example[📝 例题 1：为 delete_task 写测试]
**题目**：为 10-2 的 `delete_task` 写两个测试：删除存在的任务、删除不存在的任务。

**步骤**：

1. 准备 `tasks` 列表。
2. `assert core.delete_task(tasks, 1) is True` 并检查列表长度。
3. `assert core.delete_task(tasks, 99) is False`。

**解答**：

```python
def test_delete_task():
    tasks = [{"id": 1, "title": "a", "priority": "mid", "done": False}]
    assert core.delete_task(tasks, 1) is True
    assert tasks == []


def test_delete_missing():
    assert core.delete_task([], 99) is False
```
:::

:::example[📝 例题 2：测试 CLI 的 main]
**题目**：用 `tmp_path` 与 `monkeypatch` 把 `storage.DEFAULT_PATH` 换成临时文件，调用 `cli.main(["add", "买牛奶"])`，确认文件被创建。

**步骤**：

1. `monkeypatch.setattr(storage, "DEFAULT_PATH", tmp_path / "tasks.json")`。
2. `cli.main(["add", "买牛奶"])`。
3. 确认文件存在、`load_tasks` 有一条数据。

**解答**：

```python
from taskbox import cli, storage

def test_cli_add(tmp_path, monkeypatch):
    path = tmp_path / "tasks.json"
    monkeypatch.setattr(storage, "DEFAULT_PATH", path)
    cli.main(["add", "买牛奶"])
    assert path.exists()
    assert len(storage.load_tasks(path)) == 1
```
:::

:::try[🧪 试一试]
把以上测试放进 `tests/` 文件夹，在项目根目录运行 `pytest -q`（需要先 `python -m pip install -e .`，或设置 `PYTHONPATH=src`），查看全部通过的画面。
:::

:::quiz[🧠 小测 10-3]
**1. 测试 storage 时应该用哪个路径？**
- [x] pytest 的 `tmp_path`
- [ ] 真正的 `~/.taskbox.json`
- [ ] `C:\Windows`
- [ ] 随机写在桌面

**2. 为什么 `main(argv)` 要接受 `argv` 参数？**
- [x] 让测试可以传入假的命令行参数
- [ ] 一定要这样写
- [ ] 加速程序

**3. `tmp_path` 是？**
- [x] 一个每个测试独立的临时文件夹
- [ ] 系统的临时目录
- [ ] 一个文件
:::

## 10-4 打包、安装与发布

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

- `[project]`：包名称、版本、说明。
- `[project.scripts]`：创建命令 `taskbox`，运行时会调用 `taskbox.cli:main`。
- `[tool.setuptools.packages.find]`：告诉 setuptools 包在 `src/` 下。
- `readme = "README.md"`：打包时会读取项目根目录的 `README.md`，所以 10-4 一开始请先创建这个文件（哪怕只有一行 `# TaskBox`），否则安装或打包会失败。

### 安装与运行

```text
python -m pip install -e .
taskbox add "买牛奶"
taskbox list
```

- `-e` 是 **editable install**：改源代码后不用重新安装，马上生效。
- 安装后，`taskbox` 就变成一个可以随时输入的命令。

### 打包成文件

```text
python -m pip install build
python -m build
```

会生成 `dist/taskbox_demo-0.1.0-py3-none-any.whl` 与 `.tar.gz`。可以再安装验证：

```text
python -m pip install dist/taskbox_demo-0.1.0-py3-none-any.whl
```

### 发布到 PyPI（概念）

```text
python -m pip install twine
twine upload dist/*
```

上传前可以先传到 TestPyPI 试试看。发布前别忘了：

- `README.md` 写清楚安装与用法。
- `LICENSE` 选一个许可（例如 MIT）。
- 版本号用 **语义化版本**：`主版本.次版本.修订号`。

:::tip[💡 小技巧]
`python -m pip install -e .` 会把「命令」和「源代码」连起来：你改了代码，`taskbox` 命令立刻反映最新版本，不用重新安装。
:::

:::warning[⚠️ 常见错误]
`[project.scripts]` 写错会出现「找不到 command」。格式是 `命令名 = "模块.模块:函数"`，例如 `taskbox = "taskbox.cli:main"`。
:::

:::example[📝 例题 1：加一个版本信息命令]
**题目**：在 `pyproject.toml` 的 `[project.scripts]` 加入第二个命令 `taskbox-version = "taskbox.cli:version"`，并在 `cli.py` 写 `version()` 打印 `"taskbox 0.1.0"`。

**步骤**：

1. `pyproject.toml` 的 `[project.scripts]` 加一行。
2. `cli.py`：`def version() -> None: print("taskbox 0.1.0")`。
3. 重新 `pip install -e .`。

**解答**：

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

:::example[📝 例题 2：检查 pyproject.toml]
**题目**：`[project.scripts]` 写成 `taskbox = "taskbox.cli"` 会出什么问题？

**步骤**：

1. 格式要写 `"模块:函数"`。
2. `taskbox.cli` 是模块，不是函数。
3. 应该是 `taskbox.cli:main`。

**解答**：会找不到函数；正确写法是 `taskbox = "taskbox.cli:main"`。
:::

:::try[🧪 试一试]
用 `python -m build` 打包自己写的 TaskBox，把生成的 `.whl` 文件用 `pip install` 安装到另一个虚拟环境，运行查看。
:::

:::challenge[🔥 挑战题]
替 TaskBox 加一个 `taskbox search 关键词` 子命令：用 `core.search(tasks, keyword)` 找出标题包含关键词的任务，并为它写 pytest 测试。
:::

:::key[🔑 名词卡]
**`argparse`**：解析命令行参数。**子命令**：`add_subparsers`。**`pyproject.toml`**：现代 Python 包的配置文件。**`[project.scripts]`**：创建命令行指令。**editable install**：`pip install -e .`。**wheel**：`.whl` 打包文件。**语义化版本**：主版本.次版本.修订号。**PyPI**：包发布平台。
:::

:::quiz[🧠 小测 10-4]
**1. `pip install -e .` 的效果是？**
- [x] 以「可编辑」模式安装，改代码立即生效
- [ ] 上传到 PyPI
- [ ] 删除包

**2. `[project.scripts]` 的用途是？**
- [x] 定义安装后可以输入的命令
- [ ] 列出测试
- [ ] 设置版本

**3. 打包完成的文件放在哪个文件夹？**
- [x] `dist/`
- [ ] `src/`
- [ ] `tests/`

**4. 版本号 `2.3.1` 中的 `3` 是？**
- [x] 次版本号（minor）
- [ ] 主版本号
- [ ] 修订号
:::

:::tip[💡 小技巧]
想让包可以用 `python -m mypkg` 执行，在包文件夹放一个 `__main__.py`：执行它就会调用里面的程序。
:::

:::exam[🏆 大测：第 10 章]
**1. `argparse` 中 `add_argument("id", type=int)` 会？**
- [x] 把命令行输入转成整数
- [ ] 一定要给整数否则语法错误
- [ ] 把 id 存成文件

**2. 做子命令（像 `git add`）用？**
- [x] `add_subparsers()`
- [ ] `add_subcommand()`
- [ ] `sys.argv`

**3. `--priority` 的 `default="mid"` 表示？**
- [x] 用户没给就用 `"mid"`
- [ ] 一定要输入
- [ ] 不能改变

**4. `load_tasks()` 在文件不存在时返回？**
- [x] `[]`
- [ ] `None`
- [ ] 抛出 `FileNotFoundError`

**5. 为什么把 core 和 cli 分开？**
- [x] 逻辑可以独立测试与重用
- [ ] 可以少写一点程序
- [ ] 这是规定

**6. `from . import core` 的 `.` 是？**
- [x] 目前所在的包
- [ ] 家目录
- [ ] 父进程

**7. 测试文件读写时应使用？**
- [x] `tmp_path`
- [ ] `~/.taskbox.json`
- [ ] `Path.home()`

**8. `main(argv=None)` 的 `argv` 参数？**
- [x] 可以传入假的参数列表方便测试
- [ ] 是系统自动生成
- [ ] 一定要是字符串

**9. `[project.scripts]` 的格式是？**
- [x] `命令 = "模块:函数"`
- [ ] `命令 = "文件.py"`
- [ ] `命令: 模块`

**10. `pip install -e .` 的 `-e` 是？**
- [x] editable
- [ ] export
- [ ] error

**11. `python -m build` 会产生什么？**
- [x] `dist/` 里的 wheel 与源代码包
- [ ] 一个新的虚拟环境
- [ ] 自动上传 PyPI

**12. 语义化版本 `1.4.2` 中哪个代表 API 的重大变更？**
- [x] 主版本号 `1`
- [ ] 次版本号 `4`
- [ ] 修订号 `2`
:::
