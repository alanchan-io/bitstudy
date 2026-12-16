---
title: 專案實作：命令列工具與打包發佈
order: 10
level: 4
minutes: 26
summary: 把前面學到的全部串起來：用 argparse 做 CLI、用 JSON 存資料、把程式拆成模組、寫 pytest 測試，再用 pyproject.toml 打包安裝。
---

:::note[📌 本章重點]
這是一場總驗收：我們要做一個叫做 **TaskBox** 的命令列待辦清單工具。你會用到模組、`pathlib`、JSON、例外、型別註記、測試，最後把它打包成可以 `pip install` 的套件。
:::

## 10-1 專案規劃與 argparse

### 我們要做什麼？

```text
$ taskbox add "買牛奶"
已新增 #1：買牛奶

$ taskbox add "寫程式" --priority high
已新增 #2：寫程式

$ taskbox list
○ #1 [mid] 買牛奶
○ #2 [high] 寫程式

$ taskbox done 1
完成 #1

$ taskbox list
○ #2 [high] 寫程式
```

### 專案結構

```text
taskbox/
├─ pyproject.toml
├─ src/
│  └─ taskbox/
│     ├─ __init__.py
│     ├─ storage.py      # 讀寫 JSON
│     ├─ core.py         # 核心邏輯（新增、完成、查詢）
│     └─ cli.py          # 命令列介面
└─ tests/
   └─ test_core.py
```

把「邏輯」和「介面」分開：`core.py` 只處理資料，`cli.py` 只負責解析命令列參數。這樣 `core.py` 很好測試。

`pyproject.toml` 的內容在 10-4 會完整說明。想在 10-2、10-3 就先執行 `python -m taskbox.cli` 與 `pytest`，建議先建立 10-4 的 `pyproject.toml` 並執行一次 `python -m pip install -e .`，Python 才找得到 `src/taskbox/` 裡的套件。不想先安裝的話，也可以在每次執行時設定 `PYTHONPATH=src`（Windows PowerShell 為 `$env:PYTHONPATH="src"`），或在 `pyproject.toml` 的 `[tool.pytest.ini_options]` 加上 `pythonpath = ["src"]`。

### argparse：解析命令列參數

```python
import argparse

parser = argparse.ArgumentParser(description="TaskBox — 簡單的待辦清單")
sub = parser.add_subparsers(dest="command", required=True)

p_add = sub.add_parser("add", help="新增任務")
p_add.add_argument("title")
p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

p_list = sub.add_parser("list", help="列出未完成任務")

p_done = sub.add_parser("done", help="把任務標記為完成")
p_done.add_argument("id", type=int)

args = parser.parse_args()
print(args)
```

- `add_argument("title")`：位置參數。
- `--priority`：選填參數，`choices` 限定可選值、`default` 給預設值。
- `type=int`：自動轉成整數。
- `sub.add_parser(...)`：做出像是 `git add`、`git commit` 的子命令。
- 把上面的程式存成 `demo.py`，執行 `python demo.py add "買牛奶"` 會印出 `Namespace(command='add', title='買牛奶', priority='mid')`。正式版的 `cli.py` 用 `build_parser()` 建立同一個 parser，但不印出 `Namespace`，而是依 `args.command` 執行對應動作。

:::tip[💡 小技巧]
`argparse` 會自動產生 `--help`。`prog="taskbox"`、`help="..."`、`description="..."` 寫清楚，使用者就不用猜。
:::

:::warning[⚠️ 常見錯誤]
`add_subparsers(required=True)` 在 Python 3.7+ 才能用；如果忘了加 `required=True`，使用者不給子命令時 `args.command` 會是 `None`，後面 `if args.command == ...` 全部落空。
:::

:::example[📝 例題 1：解析兩個數字]
**題目**：寫一個 argparse 程式，接受兩個整數 `a`、`b` 並印出它們的和。

**步驟**：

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

:::example[📝 例題 2：選填參數]
**題目**：加一個 `--upper` 旗標（`action="store_true"`）：有加就印出大寫的字串。

**步驟**：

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

:::try[🧪 試試看]
把範例的 argparse 存成 `demo.py`，執行 `python demo.py add "買牛奶" --priority high` 與 `python demo.py --help` 查看輸出。
:::

:::quiz[🧠 小測 10-1]
**1. `add_argument("id", type=int)` 的效果是？**
- [x] 自動把輸入轉成整數
- [ ] 一定要是整數才能執行程式
- [ ] 把參數存成字串

**2. `choices=["low", "mid", "high"]` 表示？**
- [x] 這個參數只能是其中一個值
- [ ] 可以選很多個
- [ ] 會排出順序

**3. 要做出 `git add` 這種子命令，要用？**
- [x] `add_subparsers()`
- [ ] `add_command()`
- [ ] `subprocess`

**4. `action="store_true"` 的參數是？**
- [x] 出現時為 True，沒出現為 False 的旗標
- [ ] 一定要給值
- [ ] 儲存檔案路徑
:::

## 10-2 資料儲存與模組化

### storage.py：讀寫 JSON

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

- 檔案不存在時回傳空清單，不用讓呼叫者先檢查。
- `Path.home()` 是使用者的家目錄，資料存在這裡就不會跟專案檔案混在一起。
- 預設路徑寫成 `path=None`、函式內才取 `DEFAULT_PATH`，而不是直接把 `DEFAULT_PATH` 當成預設參數的值：預設參數在**函式定義時**就綁定，之後用 `monkeypatch.setattr(storage, "DEFAULT_PATH", ...)` 改模組變數不會生效；改成 `None` 就讀得到更新後的 `DEFAULT_PATH`。

### core.py：核心邏輯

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

### cli.py：把介面接上去

```python
import argparse

from . import core, storage


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="taskbox", description="簡單的待辦清單")
    sub = parser.add_subparsers(dest="command", required=True)

    p_add = sub.add_parser("add", help="新增任務")
    p_add.add_argument("title")
    p_add.add_argument("--priority", choices=["low", "mid", "high"], default="mid")

    sub.add_parser("list", help="列出未完成任務")

    p_done = sub.add_parser("done", help="把任務標記為完成")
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
`main(argv=None)` 讓 `argv` 可以被測試傳入（例如 `main(["add", "買牛奶"])`），不用真的去跑命令列。
:::

:::warning[⚠️ 常見錯誤]
`from . import core, storage` 的點代表「同一個套件」。如果直接執行 `python cli.py` 會出現 `ImportError: attempted relative import`——要改用 `python -m taskbox.cli`。
:::

:::example[📝 例題 1：補上「刪除」命令]
**題目**：在 core 加上 `delete_task(tasks, task_id) -> bool`，並在 cli 加上 `delete` 子命令。

**步驟**：

1. `delete_task`：找出索引，找到就 `pop`、回傳 `True`，找不到回傳 `False`。
2. `sub.add_parser("delete")` 加 `id`（`type=int`）。
3. `elif args.command == "delete":` 處理並存檔。

**解答**：

```python
# core.py
def delete_task(tasks: list[dict], task_id: int) -> bool:
    for i, t in enumerate(tasks):
        if t["id"] == task_id:
            tasks.pop(i)
            return True
    return False

# cli.py（build_parser 內）
p_del = sub.add_parser("delete", help="刪除任務")
p_del.add_argument("id", type=int)

# cli.py（main 內）
elif args.command == "delete":
    if core.delete_task(tasks, args.id):
        storage.save_tasks(tasks)
        print(f"已刪除 #{args.id}")
    else:
        print(f"找不到 #{args.id}")
```
:::

:::example[📝 例題 2：下一號不重複]
**題目**：如果刪除了 #2，下次新增的任務會拿到幾號？`next_id` 的寫法合理嗎？

**步驟**：

1. `next_id` 回傳 `max(…, default=0) + 1`，所以會是現有最大號 + 1。
2. 刪除 #2 之後，最大是 #1，下一個會是 #2（重用編號）。
3. 若希望編號永遠不重複，可以另存一個 `next_id` 計數器。

**解答**：目前的寫法會**重用**刪除的編號。小工具來說可以接受；要保證不重複，就得把「下一個編號」也存進檔案。
:::

:::try[🧪 試試看]
把 `core.py`、`storage.py`、`cli.py` 放進 `src/taskbox/`，加上空的 `__init__.py`，先依 10-1 的說明執行 `python -m pip install -e .`（或在指令前加上 `PYTHONPATH=src`），再執行 `python -m taskbox.cli add "第一個任務"`。
:::

:::quiz[🧠 小測 10-2]
**1. `load_tasks` 在檔案不存在時回傳什麼？**
- [x] 空清單 `[]`
- [ ] 拋出錯誤
- [ ] `None`

**2. `from . import core, storage` 的 `.` 代表？**
- [x] 同一個套件
- [ ] 母資料夾
- [ ] 系統資料夾

**3. 為什麼把邏輯和 CLI 分開放？**
- [x] 邏輯可以單獨測試，也比較好重用
- [ ] 這樣比較快
- [ ] 否則不能 import

**4. `main(argv: list[str] | None = None)` 這樣設計的好處？**
- [x] 測試時可以傳入假參數清單
- [ ] 一定要傳參數
- [ ] 會自動讀檔
:::

## 10-3 寫測試

### 測試 core.py

```python
# tests/test_core.py
from taskbox import core


def test_add_task():
    tasks = []
    task = core.add_task(tasks, "買牛奶")
    assert task["id"] == 1
    assert task["done"] is False
    assert tasks == [{"id": 1, "title": "買牛奶", "priority": "mid", "done": False}]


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

### 測試 storage.py 用 tmp_path

```python
# tests/test_storage.py
from taskbox import storage


def test_save_and_load(tmp_path):
    path = tmp_path / "tasks.json"
    tasks = [{"id": 1, "title": "測試", "priority": "mid", "done": False}]

    storage.save_tasks(tasks, path)
    assert storage.load_tasks(path) == tasks


def test_load_missing_file(tmp_path):
    assert storage.load_tasks(tmp_path / "nope.json") == []
```

執行：

```text
python -m pip install pytest
python -m pip install -e .      # 若尚未安裝（讓 pytest 找得到 src/taskbox）
pytest -q
```

→ `7 passed in 0.05s`

:::tip[💡 小技巧]
用 `tmp_path` 測試檔案相關的程式碼，每次測試都有乾淨的資料夾，不會互相影響，也不會動到真正的 `~/.taskbox.json`。
:::

:::warning[⚠️ 常見錯誤]
測試 `storage` 時若直接呼叫 `save_tasks(tasks)`（用預設路徑），會寫進你真正的家目錄。**一定要傳 `tmp_path`**。
:::

:::example[📝 例題 1：為 delete_task 寫測試]
**題目**：為 10-2 的 `delete_task` 寫兩個測試：刪除存在的任務、刪除不存在的任務。

**步驟**：

1. 準備 `tasks` 清單。
2. `assert core.delete_task(tasks, 1) is True` 並檢查清單長度。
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

:::example[📝 例題 2：測試 CLI 的 main]
**題目**：用 `tmp_path` 與 `monkeypatch` 把 `storage.DEFAULT_PATH` 換成暫存檔，呼叫 `cli.main(["add", "買牛奶"])`，確認檔案被建立。

**步驟**：

1. `monkeypatch.setattr(storage, "DEFAULT_PATH", tmp_path / "tasks.json")`。
2. `cli.main(["add", "買牛奶"])`。
3. 確認檔案存在、`load_tasks` 有一筆資料。

**解答**：

```python
from taskbox import cli, storage

def test_cli_add(tmp_path, monkeypatch):
    path = tmp_path / "tasks.json"
    monkeypatch.setattr(storage, "DEFAULT_PATH", path)
    cli.main(["add", "買牛奶"])
    assert path.exists()
    assert len(storage.load_tasks(path)) == 1
```
:::

:::try[🧪 試試看]
把以上測試放進 `tests/` 資料夾，在專案根目錄執行 `pytest -q`（需要先 `python -m pip install -e .`，或設定 `PYTHONPATH=src`），查看全部通過的畫面。
:::

:::quiz[🧠 小測 10-3]
**1. 測試 storage 時應該用哪個路徑？**
- [x] pytest 的 `tmp_path`
- [ ] 真正的 `~/.taskbox.json`
- [ ] `C:\Windows`
- [ ] 隨機寫在桌面

**2. 為什麼 `main(argv)` 要接受 `argv` 參數？**
- [x] 讓測試可以傳入假的命令列參數
- [ ] 一定要這樣寫
- [ ] 加速程式

**3. `tmp_path` 是？**
- [x] 一個每個測試獨立的暫存資料夾
- [ ] 系統的暫存目錄
- [ ] 一個檔案
:::

## 10-4 打包、安裝與發佈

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

- `[project]`：套件名稱、版本、說明。
- `[project.scripts]`：建立命令 `taskbox`，執行時呼叫 `taskbox.cli:main`。
- `[tool.setuptools.packages.find]`：告訴 setuptools 套件在 `src/` 下。
- `readme = "README.md"`：打包時會讀取專案根目錄的 `README.md`，所以 10-4 一開始請先建立這個檔案（哪怕只有一行 `# TaskBox`），否則安裝或打包會失敗。

### 安裝與執行

```text
python -m pip install -e .
taskbox add "買牛奶"
taskbox list
```

- `-e` 是 **editable install**：改原始碼後不用重新安裝，馬上生效。
- 安裝後，`taskbox` 就變成一個可以隨時輸入的命令。

### 打包成檔案

```text
python -m pip install build
python -m build
```

會產生 `dist/taskbox_demo-0.1.0-py3-none-any.whl` 與 `.tar.gz`。可以再安裝驗證：

```text
python -m pip install dist/taskbox_demo-0.1.0-py3-none-any.whl
```

### 發佈到 PyPI（概念）

```text
python -m pip install twine
twine upload dist/*
```

上傳前可以先傳到 TestPyPI 試試看。發佈前別忘了：

- `README.md` 寫清楚安裝與用法。
- `LICENSE` 選一個授權（例如 MIT）。
- 版本號用 **語意化版本**：`主版本.次版本.修訂號`。

:::tip[💡 小技巧]
`python -m pip install -e .` 會把「命令」和「原始碼」連起來：你改了程式碼，`taskbox` 指令立刻反映最新版本，不用重新安裝。
:::

:::warning[⚠️ 常見錯誤]
`[project.scripts]` 寫錯會出現「找不到 command」。格式是 `命令名 = "模組.模組:函式"`，例如 `taskbox = "taskbox.cli:main"`。
:::

:::example[📝 例題 1：加一個版本資訊命令]
**題目**：在 `pyproject.toml` 的 `[project.scripts]` 加入第二個命令 `taskbox-version = "taskbox.cli:version"`，並在 `cli.py` 寫 `version()` 印出 `"taskbox 0.1.0"`。

**步驟**：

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

:::example[📝 例題 2：檢查 pyproject.toml]
**題目**：`[project.scripts]` 寫成 `taskbox = "taskbox.cli"` 會出什麼問題？

**步驟**：

1. 格式要寫 `"模組:函式"`。
2. `taskbox.cli` 是模組，不是函式。
3. 應該是 `taskbox.cli:main`。

**解答**：會找不到函式；正確寫法是 `taskbox = "taskbox.cli:main"`。
:::

:::try[🧪 試試看]
用 `python -m build` 打包自己寫的 TaskBox，把產生的 `.whl` 檔用 `pip install` 安裝到另一個虛擬環境，執行並觀察。
:::

:::challenge[🔥 挑戰題]
替 TaskBox 加一個 `taskbox search 關鍵字` 子命令：用 `core.search(tasks, keyword)` 找出標題包含關鍵字的任務，並為它寫 pytest 測試。
:::

:::key[🔑 名詞卡]
**`argparse`**：解析命令列參數。**子命令**：`add_subparsers`。**`pyproject.toml`**：現代 Python 套件的設定檔。**`[project.scripts]`**：建立命令列指令。**editable install**：`pip install -e .`。**wheel**：`.whl` 打包檔。**語意化版本**：主版本.次版本.修訂號。**PyPI**：套件發佈平台。
:::

:::quiz[🧠 小測 10-4]
**1. `pip install -e .` 的效果是？**
- [x] 以「可編輯」模式安裝，改程式碼立即生效
- [ ] 上傳到 PyPI
- [ ] 刪除套件

**2. `[project.scripts]` 的用途是？**
- [x] 定義安裝後可以輸入的命令
- [ ] 列出測試
- [ ] 設定版本

**3. 打包完成的檔案放在哪個資料夾？**
- [x] `dist/`
- [ ] `src/`
- [ ] `tests/`

**4. 版本號 `2.3.1` 中的 `3` 是？**
- [x] 次版本號（minor）
- [ ] 主版本號
- [ ] 修訂號
:::

:::tip[💡 小技巧]
想讓套件可以用 `python -m mypkg` 執行，在套件資料夾放一個 `__main__.py`：執行它就會呼叫裡面的程式。
:::

:::exam[🏆 大測：第 10 章]
**1. `argparse` 中 `add_argument("id", type=int)` 會？**
- [x] 把命令列輸入轉成整數
- [ ] 一定要給整數否則語法錯誤
- [ ] 把 id 存成檔案

**2. 做子命令（像 `git add`）用？**
- [x] `add_subparsers()`
- [ ] `add_subcommand()`
- [ ] `sys.argv`

**3. `--priority` 的 `default="mid"` 表示？**
- [x] 使用者沒給就用 `"mid"`
- [ ] 一定要輸入
- [ ] 不能改變

**4. `load_tasks()` 在檔案不存在時回傳？**
- [x] `[]`
- [ ] `None`
- [ ] 拋出 `FileNotFoundError`

**5. 為什麼把 core 和 cli 分開？**
- [x] 邏輯可以獨立測試與重用
- [ ] 可以少寫一點程式
- [ ] 這是規定

**6. `from . import core` 的 `.` 是？**
- [x] 目前所在的套件
- [ ] 家目錄
- [ ] 父程序

**7. 測試檔案讀寫時應使用？**
- [x] `tmp_path`
- [ ] `~/.taskbox.json`
- [ ] `Path.home()`

**8. `main(argv=None)` 的 `argv` 參數？**
- [x] 可以傳入假的參數清單方便測試
- [ ] 是系統自動產生
- [ ] 一定要是字串

**9. `[project.scripts]` 的格式是？**
- [x] `命令 = "模組:函式"`
- [ ] `命令 = "檔案.py"`
- [ ] `命令: 模組`

**10. `pip install -e .` 的 `-e` 是？**
- [x] editable
- [ ] export
- [ ] error

**11. `python -m build` 會產生什麼？**
- [x] `dist/` 裡的 wheel 與原始碼包
- [ ] 一個新的虛擬環境
- [ ] 自動上傳 PyPI

**12. 語意化版本 `1.4.2` 中哪個代表 API 的重大變更？**
- [x] 主版本號 `1`
- [ ] 次版本號 `4`
- [ ] 修訂號 `2`
:::
