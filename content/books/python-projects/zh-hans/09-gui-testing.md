---
title: 简单图形界面与测试
order: 9
level: 3
minutes: 24
summary: '用 Tkinter 做一个会选文件、按按钮、显示结果的小窗口，并用 pytest 为核心逻辑写测试。'
---

:::note[📌 本章重点]
不是每个人都愿意打命令行；一个小窗口能让工具更好分享。这一章用内置的 `tkinter` 做图形界面，并把“核心逻辑”抽出来，用 `pytest` 写自动测试，确保改程序之后不会弄坏原本的功能。`pytest` 是外部套件，请先用 Thonny「工具 → 管理套件」安装。
:::

## 9-1 Tkinter 第一个窗口

`tkinter` 是 Python 内置的图形界面（GUI）函数库，不用另外安装。最小的窗口长这样：

```python
import tkinter as tk

root = tk.Tk()
root.title("我的第一个窗口")
root.geometry("400x300")

label = tk.Label(root, text="Hello, Tkinter!")
label.pack(pady=20)

root.mainloop()
```

拆开来看：

1. `root = tk.Tk()`：建立主窗口。
2. `root.title(...)`、`root.geometry("400x300")`：设置标题与大小。
3. `tk.Label(...)`：建立文字标签（widget）。
4. `label.pack(...)`：把标签放进窗口，`pady=20` 是上下留白。
5. `root.mainloop()`：进入事件循环，等待使用者操作。

常见的 widget：

| Widget | 用途 |
| --- | --- |
| `Label` | 文字标签 |
| `Button` | 按钮（`command=` 指定按下去要调用的函数） |
| `Entry` | 单行输入框 |
| `Text` | 多行输入／显示区 |
| `Frame` | 容器，用来分组 |

排版可以用 `.pack()`（由上而下）、`.grid(row=, column=)`（表格状）。

:::tip[💡 小技巧]
`root.mainloop()` 一定要放在程序的最后；它会让窗口保持打开，直到你关掉窗口。
:::

:::warning[⚠️ 常见错误]
`Button` 的 `command=choose_file` 是“函数本身”，不要加括号写成 `command=choose_file()`——加了括号会在建立按钮时马上执行，而不是等到按下按钮。
:::

:::example[📝 例题 1：建立最基本的窗口]
**题目**：写一个程序，开一个 360×240 的窗口，标题“测试窗口”，中间放一个显示“你好”的标签。

**步骤**：

1. `root = tk.Tk()`。
2. `root.title("测试窗口")`、`root.geometry("360x240")`。
3. `tk.Label(root, text="你好").pack(pady=20)`，最后 `root.mainloop()`。

**解答**：

```python
import tkinter as tk

root = tk.Tk()
root.title("测试窗口")
root.geometry("360x240")
tk.Label(root, text="你好").pack(pady=20)
root.mainloop()
```
:::

:::example[📝 例题 2：按钮显示消息]
**题目**：加一个按钮，按下后把标签文字改成“已按下”。

**步骤**：

1. 建立标签和按钮。
2. 写一个函数 `on_click()`，用 `label.config(text="已按下")` 改文字。
3. 按钮设置 `command=on_click`。

**解答**：

```python
import tkinter as tk

root = tk.Tk()
root.title("按钮范例")

label = tk.Label(root, text="尚未按下")
label.pack(pady=10)


def on_click():
    label.config(text="已按下")


tk.Button(root, text="按我", command=on_click).pack()
root.mainloop()
```
:::

:::quiz[🧠 小测 9-1]
**1. 建立 Tkinter 的主窗口，应该用哪一句？**
- [x] `tk.Tk()`
- [ ] `tk.Window()`
- [ ] `tk.root()`

**2. 让窗口保持打开、等待操作的函数是？**
- [x] `root.mainloop()`
- [ ] `root.show()`
- [ ] `root.wait()`

**3. `Button` 的 `command=` 要放什么？**
- [x] 函数本身（不加括号）
- [ ] 函数的调用结果
- [ ] 一段文字
:::

## 9-2 选文件、按钮与结果显示

最实用的小工具界面就是：“选一个文件 → 按一个按钮 → 看结果”。用 `filedialog` 选文件、`messagebox` 显示消息：

```python
import tkinter as tk
from tkinter import filedialog, messagebox
from pathlib import Path


def choose_file() -> None:
    filename = filedialog.askopenfilename(
        title="选择 CSV 文件",
        filetypes=[("CSV 文件", "*.csv"), ("所有文件", "*.*")],
    )
    if not filename:
        return
    path = Path(filename)
    result_label.config(text=f"已选择：{path.name}")


root = tk.Tk()
root.title("报表小工具")
root.geometry("420x200")

tk.Button(root, text="选择文件", command=choose_file).pack(pady=10)
result_label = tk.Label(root, text="尚未选择文件")
result_label.pack()

root.mainloop()
```

- `filedialog.askopenfilename()` 会打开系统的选文件窗口，返回**文件的路径字符串**；使用者按取消时返回空字符串 `""`。
- `filetypes` 限制看到的文件类型。
- `messagebox.showinfo("标题", "消息")` 可以弹出提示框。

好的做法是**把核心逻辑独立成函数**，界面只负责调用它：

```python
def summarize(path: Path) -> str:
    """读取 CSV，返回“共 N 笔”这样的摘要文字。"""
    import csv

    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    return f"共 {len(rows)} 笔数据"
```

这样一来，`summarize()` 不需要窗口就能测试（下一节会用到）。

:::tip[💡 小技巧]
把“读文件、算数字、产文字”放在普通函数里，把“开窗口、接按钮”放在另一个文件。代码分得开，测试才好写、出错也容易找。
:::

:::warning[⚠️ 常见错误]
`askopenfilename()` 返回的可能是空字符串（使用者取消），记得先检查 `if not filename: return`，不然之后用空路径打开文件会出错。
:::

:::example[📝 例题 1：显示文件名与所在文件夹]
**题目**：选完文件后，在标签显示文件名和所在的文件夹名称（用 `Path` 取得）。

**步骤**：

1. 用 `path = Path(filename)`。
2. `path.name` 是文件名、`path.parent.name` 是文件夹名称。
3. 用 `result_label.config(text=...)` 更新。

**解答**：

```python
from pathlib import Path

filename = "/home/me/documents/report.csv"
path = Path(filename)
text = f"文件：{path.name}（在 {path.parent.name}）"
print(text)
```
:::

:::example[📝 例题 2：没有选文件就不计算]
**题目**：按下“计算”按钮时，如果还没选文件，用 `messagebox` 显示提示。

**步骤**：

1. 用变量 `selected_path: Path | None = None` 记住选到的文件。
2. 按下计算时检查 `if selected_path is None:`，调用 `messagebox.showwarning("提示", "请先选择文件")`。
3. 否则调用 `summarize(selected_path)` 并更新标签。

**解答**：

```python
from pathlib import Path
from tkinter import messagebox

selected_path: Path | None = None
if selected_path is None:
    messagebox.showwarning("提示", "请先选择文件")
else:
    print("开始计算", selected_path.name)
```
:::

:::quiz[🧠 小测 9-2]
**1. `filedialog.askopenfilename()` 在使用者按取消时返回什么？**
- [x] 空字符串 `""`
- [ ] `None`
- [ ] 程序抛出错误

**2. 为什么要把核心逻辑（例如读 CSV、计算）放在独立函数？**
- [x] 不需要窗口就能测试，也比较好重用
- [ ] 让窗口变大
- [ ] 这是 Tkinter 的规定

**3. 要用弹出对话框显示警告，应该用？**
- [x] `messagebox.showwarning(...)`
- [ ] `print(...)`
- [ ] `Label(...)`
:::

## 9-3 用 pytest 写测试

程序改来改去，最怕“本来好的功能被改坏”。**自动化测试**就是一些检查用的代码：运行后它会自动确认每个函数的输出正不正确，不用每次用人手点一遍。

`pytest` 是最常用的测试工具（先在 Thonny 安装 `pytest`）。惯例是把测试写在 `test_` 开头的文件、`test_` 开头的函数，内容用 `assert`：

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

执行方式：

- **有终端**：在项目文件夹运行 `pytest`（或 `python -m pytest`）。
- **只用 Thonny**：在测试文件最后加上：

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```

然后在 Thonny 直接按“运行”这个测试文件，就会看到测试结果。

`tmp_path` 是 pytest 提供的临时文件夹，用来在测试里建立临时的文件（不会弄乱你的电脑）：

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

:::tip[💡 小技巧]
一个测试只验证一件事，名字写清楚它在验什么（例如 `test_total_amounts_empty`）。测试失败时，你马上知道是哪个功能坏了。
:::

:::warning[⚠️ 常见错误]
测试函数名称不是 `test_` 开头，pytest 就不会执行它。文件名与函数名称都要以 `test_` 开头。
:::

:::example[📝 例题 1：为一个函数写两个测试]
**题目**：函数 `is_even(n)` 返回 `n % 2 == 0`。请写两个测试：偶数返回 True、奇数返回 False。

**步骤**：

1. 建立 `test_even.py`，导入 `is_even`。
2. 写 `test_is_even_true()` 用 `assert is_even(4)`。
3. 写 `test_is_even_false()` 用 `assert not is_even(3)`。

**解答**：

```python
from report import is_even


def test_is_even_true():
    assert is_even(4)


def test_is_even_false():
    assert not is_even(3)
```
:::

:::example[📝 例题 2：用 tmp_path 测试读文件]
**题目**：写一个测试，用 `tmp_path` 建立一份两行数据的 CSV，检查 `read_rows()` 读到 2 笔。

**步骤**：

1. `path = tmp_path / "sample.csv"`。
2. `path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")`。
3. `assert len(read_rows(path)) == 2`。

**解答**：

```python
from report import read_rows


def test_read_rows_two_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")
    assert len(read_rows(path)) == 2
```
:::

:::quiz[🧠 小测 9-3]
**1. pytest 会自动执行哪些函数？**
- [x] 名称以 `test_` 开头的函数
- [ ] 所有函数
- [ ] 只有 `main()` 函数

**2. 测试里用哪个语句检查结果是否正确？**
- [x] `assert`
- [ ] `print`
- [ ] `check`

**3. `tmp_path` 是什么？**
- [x] pytest 提供的临时文件夹，用来建立测试文件
- [ ] 一个函数
- [ ] 电脑的临时文件夹，需要自己清
:::

## 9-4 把测试接进工作流程

写了测试之后，什么时候跑？答案是：**每次改程序之后、分享给别人之前**。把测试变成习惯：

1. 先写一个小函数（核心逻辑）。
2. 为它写 1–3 个测试（正常情况、边界情况、错误情况）。
3. 改完程序再跑一次测试；全部绿色就放心。

**错误情况**也可以用测试检查——用 `pytest.raises`：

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

项目可以长这样：

```text
organizer/
├── report.py           ← 核心逻辑（可以被 import、可以测试）
├── test_report.py      ← 测试
├── gui.py              ← Tkinter 界面（只调用 report.py）
└── README.md
```

`gui.py` 只负责“收输入、调用 `report.py`、显示结果”；`test_report.py` 只测 `report.py`，不需要开窗口。

:::tip[💡 小技巧]
一个小小的工作流程：**改一行 → 跑测试 → 绿了就继续**。不要等写完一大堆才跑，那时候很难知道是哪一步出的错。
:::

:::warning[⚠️ 常见错误]
不要为了让测试通过而把测试改松（例如把 `assert` 删掉）。测试失败通常是程序有问题，先找出原因。
:::

:::example[📝 例题 1：测试会抛出异常的情况]
**题目**：写一个测试，确认 `parse_amount("abc")` 会抛出 `ValueError`。

**步骤**：

1. 用 `with pytest.raises(ValueError):` 包住调用。
2. 在里面调用 `parse_amount("abc")`。

**解答**：

```python
import pytest


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```
:::

:::example[📝 例题 2：用 Thonny 运行测试文件]
**题目**：不想开终端，怎么在 Thonny 里运行 `test_report.py`？

**步骤**：

1. 在测试文件结尾加上 `if __name__ == "__main__": import pytest; raise SystemExit(pytest.main([__file__]))`。
2. 在 Thonny 打开那个测试文件，按“运行”。
3. 下方 Shell 会显示测试结果（有几个 passed）。

**解答**：

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```
:::

:::try[🧪 试试看]
为第 3 章写过的 `total_amounts()` 写三个测试：正常加总、空列表返回 0、含有非数字时会抛出 `ValueError`。在 Thonny 运行测试文件，确认三个都通过。
:::

:::challenge[🔥 挑战题]
替第 2 章的 `plan_moves()` 写测试：用 `tmp_path` 建立几个文件，检查返回的列表数量和目的地路径是否正确。
:::

:::key[🔑 名词卡]
**Tkinter**：Python 内置的图形界面函数库。**widget**：窗口上的组件（Label、Button、Entry…）。**`mainloop()`**：让窗口保持打开的事件循环。**`filedialog.askopenfilename`**：打开选文件窗口。**`messagebox`**：显示提示框。**pytest**：常用的测试框架。**`assert`**：测试里的断言。**`tmp_path`**：pytest 给的临时文件夹 fixture。**`pytest.raises`**：确认某段程序会抛出指定异常。
:::

:::quiz[🧠 小测 9-4]
**1. 测试 `parse_amount("abc")` 会抛出 `ValueError`，应该用哪个写法？**
- [x] `with pytest.raises(ValueError): parse_amount("abc")`
- [ ] `assert parse_amount("abc") == ValueError`
- [ ] `try: parse_amount("abc")`

**2. 一个好项目的文件结构中，核心逻辑放在哪里？**
- [x] 独立成一个模块（例如 `report.py`），可以被 import 与测试
- [ ] 写在 `gui.py` 的最里面
- [ ] 写在 README

**3. 测试失败时，正确的做法是？**
- [x] 找出程序哪里出错，修好它
- [ ] 把 `assert` 删掉
- [ ] 不用理它
:::

:::exam[🏆 大测：第 9 章]
**1. Python 内置的图形界面函数库是哪一个？**
- [x] `tkinter`
- [ ] `pyside`
- [ ] `electron`

**2. 哪一句会建立主窗口？**
- [x] `root = tk.Tk()`
- [ ] `root = tk.Window()`
- [ ] `tk.create_window()`

**3. 让窗口保持打开、等待使用者操作的是？**
- [x] `root.mainloop()`
- [ ] `root.close()`
- [ ] `root.update`

**4. `Button(root, text="OK", command=on_click)` 的 `command` 应该放什么？**
- [x] 函数本身，不加括号
- [ ] `on_click()`
- [ ] 字符串 `"on_click"`

**5. 使用者取消选文件时，`filedialog.askopenfilename()` 返回？**
- [x] 空字符串
- [ ] None
- [ ] 会报错

**6. 测试文件与测试函数的命名惯例是？**
- [x] `test_` 开头
- [ ] `check_` 开头
- [ ] `main_`

**7. 在测试中确认函数返回正确的语句是？**
- [x] `assert`
- [ ] `print`
- [ ] `return`

**8. `tmp_path` fixture 的用途是？**
- [x] 提供临时文件夹，在测试中建立文件
- [ ] 保存测试结果
- [ ] 关闭窗口

**9. 想测试“某个调用会抛出 ValueError”，应该用？**
- [x] `pytest.raises(ValueError)`
- [ ] `assert ValueError`
- [ ] `except ValueError`

**10. 为什么要把核心逻辑和 GUI 界面分开？**
- [x] 核心逻辑可以独立测试，程序也比较好维护
- [ ] 因为 Tkinter 不支持函数
- [ ] 让窗口变好看
:::
