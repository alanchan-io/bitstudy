---
title: 安装 Python 与第一行代码
order: 1
level: 1
minutes: 12
summary: 安装 Python，写下你人生的第一行代码：print("Hello, world!")。
---

:::note[📌 本节重点]
这一章你会学到：① 安装 Python ② 写下第一行代码 ③ 知道怎么运行它。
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

:::quiz[🧠 小测 1-1]
**1. 下面哪一个是「解释器」的工作？**
- [ ] 把代码印在纸上
- [x] 把代码翻译成电脑能执行的指令
- [ ] 帮你下载软件

**2. Windows 安装 Python 时，最容易漏掉的勾选是？**
- [x] Add python.exe to PATH
- [ ] Install for all users
- [ ] Create desktop shortcut
:::

## 1-2 你的第一行代码

打开编辑器（Windows 可以用自带的「记事本」，之后建议换成 VS Code），输入这一行：

```python
print("Hello, world!")
```

接着保存，文件名取作 `hello.py`。**记得存成 `.py`，不是 `.txt`。**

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
别急着复制粘贴——**自己亲手打一遍**。`print` 的括号和引号是新手最常打错的地方，打久了手指自然会记住。
:::

:::warning[⚠️ 常见错误]
如果你打到中文的 `（）` 或 `“”`，会出现 `SyntaxError: invalid character`。切回英文输入法再打一次。
:::

:::example[📝 例题 2：换句话说]
**题目**：把 `Hello, world!` 换成「你好」，让程序打印出来。

**步骤**：

1. 把引号里面的字改成 `你好`。
2. 保存，再运行一次 `python hello.py`。

**解答**：`print("你好")`
:::

:::try[🧪 试一试]
改成打印你的名字，再用第二个 `print` 打印你最喜欢的一句话（总共两行）。
:::

:::challenge[🔥 挑战题]
只用一个 `print`，打印一个用 `*` 排成的三行小三角形。
:::

:::key[🔑 名词卡]
`print`：把括号里的内容输出到屏幕。**代码**：写给电脑看的指令。**字符串**：用引号包起来的一段文字。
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
:::

:::info[🧰 工具推荐：写 Python 用什么？]
- **IDLE**（安装 Python 就自带）：最简单，第一天先用它。
- **Thonny**（免费）：专为初学者设计的编辑器，会一步一步显示程序怎么执行。
- **VS Code**（免费、跨平台）＋ Python 扩展：推荐长期使用，写小项目都靠它。
- **Google Colab**（免费、在线）：不想安装任何东西时，用浏览器就能跑 Python。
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
:::
