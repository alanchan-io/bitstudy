---
title: 安装 Python 与第一行代码
order: 1
level: 1
minutes: 18
summary: 安装 Python，写下你人生的第一行代码 print("Hello, world!")，再学会用终端运行它、读懂错误信息。
---

:::note[📌 本节重点]
这一章你会学到：① 安装 Python ② 写下第一行代码 ③ 用终端运行它 ④ 看懂错误信息。
:::

## 1-1 安装 Python

**Python** 是一种编程语言——也就是你和电脑说话用的语言。

电脑本身看不懂英文，也看不懂中文；它只听得懂「指令」。Python 帮我们把想法翻成电脑能执行的指令，而负责翻译与执行的那个程序，叫做 **Python 解释器（interpreter）**。

> **解释器**：把代码一行一行翻译成电脑能执行的指令，并马上执行。

### 安装步骤

1. 打开浏览器，到 [python.org/downloads](https://www.python.org/downloads/) 下载最新版。
2. **Windows**：运行安装程序，第一个画面**一定要勾选**「Add python.exe to PATH」，再按「Install Now」。
3. **macOS**：下载 `.pkg` 文件，一直按「继续」。
4. 安装完后，打开「终端」（Windows 是「命令提示符」），输入下面的命令：

```text
python --version
```

看到类似 `Python 3.13.0` 的文字就成功了。

:::tip[💡 小技巧]
Windows 上如果输入 `python` 没反应，试试 `py --version`。`py` 是 Windows 的 Python 启动器；macOS／Linux 通常要输入 `python3`。
:::

:::warning[⚠️ 常见错误]
安装时忘了勾「Add python.exe to PATH」，之后输入 `python` 会说「找不到命令」。不用重装，重新运行安装程序、选 Modify 补勾就好。
:::

:::example[📝 例题 1：确认版本]
**题目**：要怎么在终端里看到你安装的 Python 是第几版？

**步骤**：

1. 打开终端（Windows：命令提示符；macOS：Terminal）。
2. 输入 `python --version`。
3. 按 Enter。

**解答**：`python --version`（macOS／Linux 可能是 `python3 --version`）。
:::

:::example[📝 例题 2：Windows 的启动器]
**题目**：Windows 用户输入 `python --version` 却跳出 Microsoft Store。可以改打哪个命令确认版本？

**步骤**：

1. 这是 Windows 的快捷方式（应用程序执行别名）干扰了 `python`。
2. 改用 Windows 内置的 Python 启动器 `py`。
3. 输入 `py --version` 并按 Enter。

**解答**：`py --version`。
:::

:::quiz[🧠 小测 1-1]
**1. 下面哪一个是「解释器」的工作？**
- [ ] 把代码打印在纸上
- [x] 把代码翻译成电脑能执行的指令
- [ ] 帮你下载软件

**2. Windows 安装 Python 时，最容易漏掉的勾选是？**
- [x] Add python.exe to PATH
- [ ] Install for all users
- [ ] Create desktop shortcut

**3. macOS／Linux 上，确认 Python 版本通常要输入？**
- [x] `python3 --version`
- [ ] `python install`
- [ ] `version python`
:::

## 1-2 你的第一行代码

打开编辑器（Windows 可以用内置的「记事本」，之后建议换成 VS Code），输入这一行：

```python
print("Hello, world!")
```

接着保存，文件名取作 `hello.py`。**请记得存成 `.py`，不是 `.txt`。**

然后在终端进入文件所在的文件夹，运行：

```text
python hello.py
```

屏幕上就会出现：

```text
Hello, world!
```

恭喜！你写下了人生的第一行代码。

### 这一行在做什么？

- `print` 是一个**函数**：它的工作是把括号里的内容打印到屏幕上。
- `"Hello, world!"` 是一个**字符串**（string）：用引号包起来的文字。
- 括号和引号都要用**英文半角**符号。

:::tip[💡 小技巧]
请勿急于复制粘贴——**亲自输入一遍**。`print` 的括号和引号是新手最常打错的地方，打久了手指自然会记住。
:::

:::warning[⚠️ 常见错误]
如果你打到中文的 `（）` 或 `“”`，会出现 `SyntaxError: invalid character`。切回英文输入法再打一次。
:::

:::example[📝 例题 1：换句话说]
**题目**：把 `Hello, world!` 换成「你好」，让程序打印出来。

**步骤**：

1. 把引号里面的字改成 `你好`。
2. 保存，再运行一次 `python hello.py`。

**解答**：`print("你好")`
:::

:::example[📝 例题 2：打印两行]
**题目**：写一个程序，依次打印「正在学习 Python」和「今天也要努力」两行。

**步骤**：

1. 一个 `print` 只会打印一行，所以要写两个 `print`。
2. 存成 `hello.py` 并运行。

**解答**：

```python
print("正在学习 Python")
print("今天也要努力")
```
:::

:::quiz[🧠 小测 1-2]
**1. 要打印「Hi」，哪一行才对？**
- [ ] `print(Hi)`
- [x] `print("Hi")`
- [ ] `Print("Hi")`

**2. 保存时，文件名的扩展名应该是什么？**
- [x] `.py`
- [ ] `.txt`
- [ ] `.python`

**3. 下面哪一行是合法的 Python 代码？**
- [x] `print("Hi")`
- [ ] `print "Hi"`
- [ ] `print(Hi!)`
:::

## 1-3 终端、文件夹与运行流程

除了写程序，还要会「叫电脑运行它」。最直接的方法是用**终端**：

- **Windows**：按开始 → 输入 `cmd` → 打开「命令提示符」。
- **macOS**：打开「终端」（Terminal）应用程序。

### 你在哪个文件夹？

终端永远有一个「当前所在的文件夹」。输入下面的命令可以显示位置或文件：

| 系统 | 显示当前位置 | 列出文件 |
| --- | --- | --- |
| Windows | `cd` | `dir` |
| macOS／Linux | `pwd` | `ls` |

### cd：切换文件夹

```text
cd Desktop
cd python-practice
```

`cd ..` 会回到上一层文件夹。Windows 也可以先打 `D:` 切换磁盘，再 `cd D:\code`。

### 运行 hello.py

先切到文件所在的文件夹，再运行：

```text
python hello.py
```

如果不在那个文件夹，也可以给完整路径：

```text
python C:\Users\小明\Desktop\hello.py
```

（Windows 路径用反斜线 `\`；macOS 路径用斜线 `/`。）

:::tip[💡 小技巧]
在文件资源管理器找到 `hello.py` 后，按住 Shift 再按右键，选「在这里打开终端」（或用 VS Code 打开文件夹后按 `` Ctrl+` ``），就会直接开在该文件夹，不用自己 `cd`。
:::

:::warning[⚠️ 常见错误]
出现 `python: can't open file 'hello.py': [Errno 2] No such file or directory`，表示**终端当前不在文件所在的文件夹**，或文件名打错。先用 `dir`（Windows）或 `ls`（macOS）确认文件在不在，再 `cd` 过去。
:::

:::example[📝 例题 1：到桌面运行程序]
**题目**：`hello.py` 放在桌面。小美的终端当前在 `C:\Users\mei`。她要打什么命令才能运行？

**步骤**：

1. 先进入桌面：`cd Desktop`。
2. 运行文件：`python hello.py`。

**解答**：

```text
cd Desktop
python hello.py
```
:::

:::example[📝 例题 2：找不到文件]
**题目**：输入 `python hello.py` 之后出现 `can't open file 'hello.py'`。可能的原因有哪些？

**步骤**：

1. 检查当前文件夹：Windows 打 `dir`、macOS 打 `ls`。
2. 查看 `hello.py` 是否在列表中。
3. 不在 → 用 `cd` 切到正确的文件夹；在 → 检查文件名是否拼错。

**解答**：最常见是没有 `cd` 到文件所在的文件夹，其次是文件名打错（例如打成 `helo.py`）。
:::

:::quiz[🧠 小测 1-3]
**1. 在 Windows 命令提示符中，哪个命令会列出当前文件夹的文件？**
- [x] `dir`
- [ ] `ls`
- [ ] `list`

**2. 想回到上一层文件夹，要打什么？**
- [x] `cd ..`
- [ ] `cd .`
- [ ] `up`

**3. 运行 `python hello.py` 时出现 `can't open file`，最可能的原因是？**
- [x] 当前不在文件所在的文件夹
- [ ] Python 没有安装
- [ ] 电脑太慢
:::

## 1-4 读懂错误信息

程序写错是正常的。Python 的错误信息看起来很吓人，但事实上只要看**最后一行**：

```text
Traceback (most recent call last):
  File "hello.py", line 1, in <module>
    print("Hello"
          ^
SyntaxError: '(' was never closed
```

- `File "hello.py", line 1` → 错误在 `hello.py` 第 1 行。
- `SyntaxError: ...` → 错误的种类与说明。

### 新手最常见的三种错误

| 错误 | 常见原因 | 例子 |
| --- | --- | --- |
| `SyntaxError` | 语法打错：少了括号、引号、冒号；用到中文符号 | `print("Hello"` |
| `NameError` | 用到没定义过的变量（多半是拼错） | `print(hello)` |
| `IndentationError` | 缩进不对 | 多打了空格 |

```python
print("Hello")        # ✅
print(Hello)          # ❌ NameError: name 'Hello' is not defined
print(“Hello”)        # ❌ 中文引号 → SyntaxError
```

:::tip[💡 小技巧]
读错误信息的三步骤：**① 看最后一行的错误种类 ② 看它说第几行 ③ 回去对照那一行**。改完再跑一次，不要一次改十个地方。
:::

:::warning[⚠️ 常见错误]
看到错误信息不要慌，也不要任意修改。把最后一行贴到搜索引擎也可以——几乎所有新手错误都有人问过。
:::

:::example[📝 例题 1：找出错误]
**题目**：下面的程序错在哪？

```python
print("Hello"
```

**步骤**：

1. 错误信息说 `SyntaxError`。
2. 检查括号：`print(` 只有左括号，没有右括号。
3. 补上 `)` → `print("Hello")`。

**解答**：少了一个右括号 `)`。
:::

:::example[📝 例题 2：NameError 与 SyntaxError]
**题目**：下面两行各会发生什么？
1. `print(name)`
2. `print(“name”)`

**步骤**：

1. 第 1 行：`name` 没有用引号，Python 会把它当成变量；没定义过 → `NameError`。
2. 第 2 行：引号是中文的 `“ ”`，不是合法的 Python 符号 → `SyntaxError`。

**解答**：第 1 行 `NameError`；第 2 行 `SyntaxError`。
:::

:::quiz[🧠 小测 1-4]
**1. 错误信息中的 `line 3` 代表什么？**
- [x] 错误在第 3 行
- [ ] 错误码是 3
- [ ] 第 3 个文件

**2. `print(hello)` 会出现哪一种错误？**
- [x] NameError
- [ ] SyntaxError
- [ ] IndentationError

**3. 打程序时使用中文引号「“ ”」会造成？**
- [x] SyntaxError
- [ ] 程序照常运行
- [ ] 变成字符串
:::

:::try[🧪 试一试]
故意把 `print("Hello")` 的右括号删掉，运行并观察错误信息的表现，再将其修正。
:::

:::challenge[🔥 挑战题]
只用一个 `print`，打印一个用 `*` 排成的三行小三角形。
:::

:::key[🔑 名词卡]
`print`：把括号里的内容输出到屏幕。**代码**：写给电脑看的指令。**字符串**：用引号包起来的一段文字。**终端**：用文字命令操作电脑的窗口。**`SyntaxError`**：语法错误。**`NameError`**：用了不存在的变量。
:::

:::info[🧰 工具推荐：写 Python 用什么？]
- **IDLE**（安装 Python 就附带）：最简单，第一天先用它。
- **Thonny**（免费）：专为初学者设计的编辑器，会一步一步显示程序怎么执行。
- **VS Code**（免费、跨平台）＋ Python 扩展：推荐长期使用，写小项目都靠它。
- **Google Colab**（免费、在线）：不想安装任何内容时，用浏览器就能跑 Python。
- **PyCharm Community**（免费）：功能完整的 IDE，写大一点的项目时可选用。

**怎么选**：第一天先用 IDLE 或 Thonny；熟悉之后换 VS Code。
:::

:::exam[🏆 大测：第 1 章]
**1. Python 文件的扩展名通常是？**
- [x] `.py`
- [ ] `.pyx`
- [ ] `.python`

**2. `print("Hello")` 会输出什么？**
- [x] `Hello`
- [ ] `"Hello"`
- [ ] `print("Hello")`

**3. 下面哪一行会出错？**
- [ ] `print("Hello")`
- [x] `print(Hello)`
- [ ] `print("1")`

**4. 安装完 Python，要怎么确认版本？**
- [x] `python --version`
- [ ] `python install`
- [ ] `version python`

**5. 想打印两行文字，最直接的做法是？**
- [x] 写两个 `print`
- [ ] 在一个 `print` 里按两次 Enter
- [ ] 不可能打印两行

**6. Windows 上 `python` 没反应，可以改试哪个命令？**
- [x] `py`
- [ ] `py3-run`
- [ ] `run python`

**7. 在终端中，哪个命令可以回到上一层文件夹？**
- [x] `cd ..`
- [ ] `cd -`
- [ ] `cd up`

**8. 错误信息 `File "hello.py", line 2` 表示？**
- [x] 错误在 `hello.py` 的第 2 行
- [ ] 文件有 2 行
- [ ] 运行 2 次

**9. `print(hello)` 出现的错误是？**
- [x] NameError
- [ ] SyntaxError
- [ ] IndentationError

**10. 在 Windows 命令提示符中，想列出当前文件夹的文件要打？**
- [x] `dir`
- [ ] `ls`
- [ ] `show`

**11. 下面哪一个是合法的 Python 文件名？**
- [x] `hello.py`
- [ ] `hello.txt`
- [ ] `hello`

**12. 哪一行会出现 `SyntaxError`？**
- [ ] `print("Hi")`
- [x] `print("Hi"`
- [ ] `print(1 + 2)`
:::
