---
title: 模块、包与虚拟环境
order: 8
level: 2
minutes: 22
summary: 用 import 使用标准库与别人的程序、把自己的程序拆成模块与包，并用 pip 与 venv 管理项目环境。
---

:::note[📌 本节重点]
写程序不必什么都自己来：Python 内置了丰富的**标准库**，社区还有成千上万的包。这一章你会学到：用 `import` 使用模块、把自己的程序拆成模块与包、用 `pip` 安装包、用 `venv` 隔离每个项目的环境。
:::

## 8-1 用 import 使用模块

**模块（module）** 就是一个 `.py` 文件。Python 内置了很多模块，叫做**标准库（standard library）**，装好 Python 就能直接用。

```python
import math

print(math.sqrt(16))    # 4.0
print(math.pi)         # 3.141592653589793
```

`import math` 会把整个 `math` 模块加载进来，之后用「模块名.函数名」的方式调用。

### import 的四种写法

```python
# 1) import 整个模块
import math
print(math.sqrt(16))

# 2) from 模块 import 名称（直接取出模块中的名称）
from math import sqrt, pi
print(sqrt(16), pi)

# 3) 取别名
import math as m
print(m.sqrt(16))

# 4) from 模块 import 名称 as 别名
from math import sqrt as 开根号
print(开根号(16))
```

⚠️ 尽量不要写 `from math import *`：它会把所有名字倒进你的命名空间，容易互相覆盖，也看不出某个函数是从哪里来的。

### 查看模块里有什么

```python
import math
print(dir(math))      # 列出模块里的所有名字
help(math.sqrt)       # 查看函数的说明
```

### 几个常用的标准库

```python
import random
print(random.randint(1, 6))           # 掷一个骰子（1 到 6）
print(random.choice(["红", "绿", "蓝"]))   # 随机选一个

from datetime import date
print(date.today())                    # 2026-12-15 这种格式

from statistics import mean
print(mean([80, 90, 100]))             # 90
```

:::tip[💡 小技巧]
想要某个功能，先想「标准库有没有」：数学用 `math`、随机用 `random`、日期用 `datetime`、文件路径用 `pathlib`。少自己重复造轮子。
:::

:::warning[⚠️ 常见错误]
模块名称和变量名称重名：先 `import math` 后，如果又把 `math = 3` 当作普通变量使用，模块名称就被数字 3 覆盖了，这时调用 `math.sqrt(16)` 会出现 `AttributeError: 'int' object has no attribute 'sqrt'`。请不要把模块名当作普通变量使用，也不要把函数的参数命名成 `math` 之类的模块名。
:::

:::example[📝 例题 1：用 math 算直角三角形斜边]
**题目**：两条直角边长是 3 和 4，用 `math.hypot` 算出斜边长。

**步骤**：

1. `import math`。
2. 调用 `math.hypot(3, 4)`。
3. 打印结果。

**解答**：

```python
import math
print(math.hypot(3, 4))   # 5.0
```
:::

:::example[📝 例题 2：抽签程序]
**题目**：从 `["小明", "小美", "小华", "小强"]` 中随机抽出一位。

**步骤**：

1. `import random`。
2. 用 `random.choice()` 选一个。
3. 打印结果。

**解答**：

```python
import random
students = ["小明", "小美", "小华", "小强"]
print(random.choice(students))
```
:::

:::quiz[🧠 小测 8-1]
**1. 哪一行可以调用 `math` 模块里的 `sqrt`？**
- [x] `import math` 之后写 `math.sqrt(9)`
- [ ] `import math` 之后写 `sqrt(9)`
- [ ] `import sqrt` 之后写 `math.sqrt(9)`

**2. `from math import pi` 之后，要怎么使用圆周率？**
- [x] `pi`
- [ ] `math.pi`
- [ ] `from.pi`

**3. 为什么不建议 `from math import *`？**
- [x] 会把很多名字倒进命名空间，容易冲突
- [ ] 语法错误
- [ ] 比较慢

**4. 想产生随机数，该用哪个标准库？**
- [x] `random`
- [ ] `os`
- [ ] `json`
:::

## 8-2 建立自己的模块与包

任何 `.py` 文件都可以被 `import`。假设你有这样一个项目文件夹：

```text
myproject/
├─ main.py
├─ utils.py
└─ tools/
   ├─ __init__.py
   └─ text.py
```

**`utils.py`**：

```python
PI = 3.14

def add(a, b):
    return a + b
```

**`main.py`**：

```python
import utils

print(utils.add(2, 3))     # 5
print(utils.PI)            # 3.14

from utils import add
print(add(10, 20))         # 30
```

### 包（package）

文件夹里放一个 `__init__.py`，这个文件夹就变成了一个**包**，可以用 `文件夹.模块` 的方式导入：

**`tools/text.py`**：

```python
def shout(text):
    return text.upper() + "!"
```

**`main.py`**：

```python
from tools.text import shout

print(shout("hello"))      # HELLO!
```

`__init__.py` 可以是空文件；也可以在里面写些内容，让包被导入时一并提供常用函数。

### 模块去哪里找？

当你写 `import utils`，Python 会依次检查 `sys.path` 列出的路径：

1. 可执行文件（你运行的程序）所在的文件夹。
2. `PYTHONPATH` 环境变量指定的文件夹（如果有设置）。
3. 标准库的位置。
4. `site-packages`（用 `pip` 安装的包）。

```python
import sys
print(sys.path)
```

:::tip[💡 小技巧]
模块文件名请用小写加下划线（例如 `data_utils.py`），和你之后 `import` 它时写的名字保持一致。
:::

:::warning[⚠️ 常见错误]
**不要把自己的文件取名叫 `random.py`、`math.py`、`json.py`** 等标准库的名字——Python 会先找到你的文件，结果 `import random` 变成导入你自己，让别人的程序全部出错。同样地，也不要取名叫 `test.py`──会和测试工具冲突。
:::

:::example[📝 例题 1：把函数搬到模块]
**题目**：把下面的函数存成 `calc.py`，再从 `main.py` 导入使用：

```python
def area(w, h):
    return w * h
```

**步骤**：

1. 新建文件 `calc.py`，写入 `area` 函数。
2. `main.py` 写 `from calc import area`。
3. 打印 `area(3, 4)`。

**解答**：

```python
# calc.py
def area(w, h):
    return w * h

# main.py
from calc import area
print(area(3, 4))     # 12
```
:::

:::example[📝 例题 2：建立包]
**题目**：建立 `shapes/` 包，里面有 `circle.py`（`area(r)`）与 `square.py`（`area(s)`）。从 `main.py` 导入并各调用一次。

**步骤**：

1. 建文件夹 `shapes/`，放一个空的 `__init__.py`。
2. 建立 `shapes/circle.py` 与 `shapes/square.py`。
3. `main.py` 用 `from shapes.circle import area as circle_area` 等。

**解答**：

```python
# shapes/circle.py
def area(r):
    return 3.14159 * r ** 2

# shapes/square.py
def area(s):
    return s * s

# main.py
from shapes.circle import area as circle_area
from shapes.square import area as square_area
print(circle_area(2), square_area(3))
```
:::

:::try[🧪 试一试]
在项目文件夹里建一个 `greet.py`，写 `def hello(name): return f"Hi, {name}"`，再从另一个文件导入并调用它。
:::

:::quiz[🧠 小测 8-2]
**1. 要让一个文件夹变成包，通常要放哪个文件？**
- [x] `__init__.py`
- [ ] `index.py`
- [ ] `package.json`

**2. 文件 `tools/text.py` 里的 `shout` 函数，正确的导入写法是？**
- [x] `from tools.text import shout`
- [ ] `from tools/text import shout`
- [ ] `import shout`

**3. 为什么不能把自己的文件命名成 `random.py`？**
- [x] Python 会先导入你的文件，覆盖标准库的 `random`
- [ ] 文件名不能有数字
- [ ] 这样比较慢
:::

## 8-3 pip 与虚拟环境 venv

:::tip[💡 小技巧：不想用终端机也可以]
以下命令是给需要时参考的对照。使用 Thonny 的人可从「工具 → 管理包」以图形界面安装包；初学阶段不必急着背终端机命令。
:::

标准库之外，还有成千上万的**第三方包**可以用。[PyPI](https://pypi.org/) 是这些包的仓库，而 `pip` 是安装工具。

### 安装包

```text
python -m pip install requests
```

- `python -m pip` 和直接敲 `pip` 差不多，但前者能确保你用的是同一个 Python。
- 安装完后，就能在程序里 `import requests`。

```text
python -m pip list            # 列出已安装的包
python -m pip show requests   # 查看某个包的信息
python -m pip uninstall requests
```

### 为什么需要虚拟环境？

如果你在 A 项目装了 `requests 2.0`，在 B 项目需要 `requests 3.0`，全装在电脑同一个地方就会互相打架。**虚拟环境（virtual environment）** 就是每个项目自己的一个小抽屉：

```text
python -m venv .venv
```

这会在当前文件夹建立 `.venv/` 文件夹。接着**启用**它：

- **Windows**：`.venv\Scripts\activate`
- **macOS／Linux**：`source .venv/bin/activate`

启用后，终端前面会出现 `(.venv)`，表示你现在用的是这个环境。要离开时敲 `deactivate`。

### 记录这个项目用了什么

```text
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
```

- `requirements.txt` 记下所有包与版本。
- 别人拿到你的项目，只要 `pip install -r requirements.txt` 就能装好一模一样的环境。
- `.venv/` 文件夹**不要**上传到 GitHub（加进 `.gitignore`）：它是每个人电脑各自的内容。

:::tip[💡 小技巧]
每个新项目的第一件事：`python -m venv .venv` → 启用 → `pip install`。养成习惯，你就不会再被版本冲突折磨。
:::

:::warning[⚠️ 常见错误]
安装完包却 `import` 不到，通常是「你安装的 Python」和「你运行的 Python」不是同一个（例如一个是系统的、一个是虚拟环境的）。确认终端前面有没有 `(.venv)`。
:::

:::example[📝 例题 1：记录环境]
**题目**：你已经在项目里用 `pip install requests` 装好了 requests。要怎么把目前的包清单存成 `requirements.txt`？

**步骤**：

1. 确认虚拟环境已启用。
2. `pip freeze` 会打印所有包与版本。
3. 用 `>` 把输出存成文件。

**解答**：

```text
python -m pip freeze > requirements.txt
```
:::

:::example[📝 例题 2：在新电脑重建环境]
**题目**：同事给你一个文件夹，里面有 `requirements.txt`。你要怎么把环境建起来？

**步骤**：

1. 建立并启用虚拟环境。
2. 用 `pip install -r` 安装清单里的包。

**解答**：

```text
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

上面是 Windows 的启用指令；macOS／Linux 请把第二行改成 `source .venv/bin/activate`。
:::

:::try[🧪 试一试]
建立一个文件夹，执行 `python -m venv .venv` 并启用，接着 `python -m pip install requests`，再执行 `python -m pip freeze > requirements.txt`，然后打开 `requirements.txt` 查看内容。
:::

:::quiz[🧠 小测 8-3]
**1. 虚拟环境的用途是？**
- [x] 让每个项目有自己独立的包版本
- [ ] 让程序跑得比较快
- [ ] 在网络上运行 Python

**2. macOS／Linux 上启用 `.venv` 的命令是？**
- [x] `source .venv/bin/activate`
- [ ] `.venv\Scripts\activate`
- [ ] `python -m activate`

**3. `pip freeze > requirements.txt` 的作用是？**
- [x] 把目前安装的包与版本存成文件
- [ ] 下载包
- [ ] 删除所有包

**4. `.venv` 文件夹要不要上传到 GitHub？**
- [x] 不要，每个人在自己的电脑上重建就好
- [ ] 要，这样别人才能用
- [ ] 要，不然程序无法跑
:::

## 8-4 标准库导览与 `__main__`

### `if __name__ == "__main__":` 是什么？

每个模块都有一个内置变量 `__name__`：

- 当文件被**直接运行**（`python hello.py`）时，`__name__` 是 `"__main__"`。
- 当文件被**导入**（`import hello`）时，`__name__` 是模块的名字 `"hello"`。

所以这个常见写法的意思是「只有直接运行这个文件时，才做这件事」：

```python
def main():
    print("程序开始")

if __name__ == "__main__":
    main()
```

为什么要这样写？因为如果没有这行判断，别人 `import` 你的模块时，会不小心把「启动程序」的那段也执行一遍。

### 标准库的地图

| 想做的事 | 模块 |
| --- | --- |
| 数学运算 | `math`、`statistics` |
| 随机 | `random` |
| 日期时间 | `datetime`、`time` |
| 文件与路径 | `pathlib`、`os` |
| JSON／CSV | `json`、`csv` |
| 文本处理 | `re`（正则表达式）、`string` |
| 数据结构工具 | `collections`、`itertools`、`functools` |
| 测试 | `unittest` |
| 日志 | `logging` |
| 命令行参数 | `argparse`、`sys` |

这些模块在之后的章节都会陆续用到。想看完整清单可以看 [Python 官方文档：The Python Standard Library](https://docs.python.org/3/library/)。

### 导入时就会执行的代码

```python
# hello_lib.py
print("我被加载了！")      # 被 import 时就会执行

def greet():
    return "哈喽"
```

```python
import hello_lib        # 打印「我被加载了！」
print(hello_lib.greet())
```

所以模块里只放「定义」（函数、类、常量），不要放「会直接打印内容或执行」的代码——除非包在 `if __name__ == "__main__":` 里。

:::tip[💡 小技巧]
写任何稍微大一点的程序，都从 `def main(): ...` ＋ `if __name__ == "__main__": main()` 开始。这是最常见、最整齐的入口写法。
:::

:::warning[⚠️ 常见错误]
把测试或示例代码直接写在模块最上层，别人一 `import` 就会被执行。请记得放进 `if __name__ == "__main__":` 里。
:::

:::example[📝 例题 1：判断是直接运行还是被导入]
**题目**：写一个 `check.py`，直接运行时打印 `"direct"`，被导入时什么都不做。

**步骤**：

1. 写 `if __name__ == "__main__":`。
2. 在里面 `print("direct")`。

**解答**：

```python
# check.py
if __name__ == "__main__":
    print("direct")
```
:::

:::example[📝 例题 2：用标准库算统计]
**题目**：给定 `scores = [80, 95, 70, 88]`，用 `statistics` 模块打印平均值与中位数。

**步骤**：

1. `from statistics import mean, median`。
2. 调用 `mean(scores)` 与 `median(scores)`。
3. 打印结果。

**解答**：

```python
from statistics import mean, median

scores = [80, 95, 70, 88]
print(mean(scores))     # 83.25
print(median(scores))   # 84.0
```
:::

:::try[🧪 试一试]
在文件夹里运行 `python -m http.server 8000`（可选，需要终端机；按 Ctrl+C 结束），打开浏览器访问 `http://localhost:8000`，观察会发生什么（它会把当前文件夹变成一个小网站）。
:::

:::challenge[🔥 挑战题]
写一个小包 `greetings/`（包含 `__init__.py`、`formal.py`、`casual.py`），各提供一个打招呼的函数；再写 `main.py`，用 `if __name__ == "__main__":` 调用它们。
:::

:::key[🔑 名词卡]
**模块**：一个 `.py` 文件。**包**：含 `__init__.py` 的文件夹。**`import`**：加载模块。**`pip`**：安装第三方包的工具。**PyPI**：包的在线仓库。**`venv`**：虚拟环境。**`requirements.txt`**：包清单。**`__name__`**：模块名称；直接运行时是 `"__main__"`。
:::

:::quiz[🧠 小测 8-4]
**1. 文件被直接运行时，`__name__` 的值是？**
- [x] `"__main__"`
- [ ] `"__init__"`
- [ ] 文件名

**2. `if __name__ == "__main__":` 的用途是？**
- [x] 只有在直接运行这个文件时才执行程序
- [ ] 定义主函数
- [ ] 强制结束程序

**3. 想处理文件路径，标准库该用哪个模块？**
- [x] `pathlib`
- [ ] `random`
- [ ] `re`
:::

:::tip[💡 小技巧]
导入时可以取别名：`import math as m`，之后写 `m.sqrt(9)`；也可以只取出需要的函数：`from math import sqrt`。
:::

:::exam[🏆 大测：第 8 章]
**1. 哪个是「模块」？**
- [x] 一个 `.py` 文件
- [ ] 一个文件夹
- [ ] 一个 Excel 文件

**2. `import math as m` 之后，要调用 `sqrt` 该写？**
- [x] `m.sqrt(16)`
- [ ] `math.sqrt(16)`
- [ ] `sqrt(16)`

**3. 包文件夹里通常要有哪个文件？**
- [x] `__init__.py`
- [ ] `__main__.txt`
- [ ] `setup.py`

**4. 用 pip 安装包的命令是？**
- [x] `python -m pip install 包名`
- [ ] `python get 包名`
- [ ] `pip create 包名`

**5. 创建虚拟环境的命令是？**
- [x] `python -m venv .venv`
- [ ] `python venv new .venv`
- [ ] `venv create`

**6. 哪个文件记录了项目需要的包？**
- [x] `requirements.txt`
- [ ] `index.html`
- [ ] `__init__.py`

**7. `__name__` 在被导入时的值是？**
- [x] 模块的名字
- [ ] 永远是 `"__main__"`
- [ ] `None`

**8. 为什么不能把自己的文件命名为 `json.py`？**
- [x] 会覆盖标准库的 `json` 模块
- [ ] 文件名不能有数字
- [ ] 会让电脑变慢

**9. 哪一个模块适合处理日期？**
- [x] `datetime`
- [ ] `math`
- [ ] `csv`

**10. 要离开虚拟环境，该敲什么命令？**
- [x] `deactivate`
- [ ] `exit venv`
- [ ] `stop`

**11. `pip freeze` 的输出是什么？**
- [x] 当前已安装的包与版本清单
- [ ] 今天的天气
- [ ] 项目的代码

**12. 哪一句会让程序在被 `import` 时就被执行？**
- [x] 直接写在模块最上层的 `print("hi")`
- [ ] 写在 `def main()` 里的 `print("hi")`
- [ ] 写在 `if __name__ == "__main__":` 里的 `print("hi")`
:::
