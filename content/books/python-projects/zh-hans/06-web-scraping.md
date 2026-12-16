---
title: 网页数据抓取入门
order: 6
level: 3
minutes: 24
summary: '读懂 HTML 结构，用 BeautifulSoup 与 CSS 选择器抓取公开数据，并遵守 robots.txt 与著作权。'
---

:::note[📌 本章重点]
很多数据只出现在网页上，没有提供 API。这一章学会读懂 HTML、用浏览器的开发者工具找元素、用 `BeautifulSoup` 与 CSS 选择器把数据抓下来、存成 CSV，并了解 `robots.txt`、速率限制与著作权等该守的规矩。`beautifulsoup4` 是外部套件，请先用 Thonny“工具 → 管理套件”安装。
:::

## 6-1 HTML 结构与开发者工具

**HTML** 用一层一层的标签（tag）描述网页内容。标签可以带**属性**（attribute），也有开始与结束：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
  <head>
    <title>书库示例</title>
  </head>
  <body>
    <h1 class="page-title">我的书库</h1>
    <ul class="books">
      <li class="book"><a href="/books/python-intro/">Python 入门</a></li>
      <li class="book"><a href="/books/python-advanced/">Python 进阶</a></li>
    </ul>
  </body>
</html>
```

| 标签 | 用途 |
| --- | --- |
| `<html>`、`<head>`、`<body>` | 网页的骨架 |
| `<h1>`～`<h6>` | 标题 |
| `<p>` | 段落 |
| `<a href="...">` | 超链接 |
| `<ul>`、`<li>` | 项目列表 |
| `<table>`、`<tr>`、`<th>`、`<td>` | 表格、行、标题格、数据格 |
| `<div>`、`<span>` | 用来分组的容器 |
| `class`、`id` | 给元素的标记，方便选取 |

**开发者工具**是最重要的找数据工具：

1. 在浏览器打开网页，按 `F12`（或右键 →“检查”）。
2. 用左上角“选取元素”的箭头，点网页上的数据。
3. 在 Elements 面板看到那个元素的 HTML：标签、`class`、`id`、内容。

用 `class` 与 `id` 可以精准指定元素，例如 `.book` 表示所有 `class="book"` 的元素、`#main` 表示 `id="main"` 的那一个。

:::tip[💡 小技巧]
在 Elements 面板对着一个元素按右键 → Copy → Copy selector，浏览器会帮你产生 CSS 选择器。能用的就留，不好用的再自己简化。
:::

:::warning[⚠️ 常见错误]
“查看网页源代码”看到的是服务器一开始送来的 HTML；Elements 面板看到的是 JavaScript 运行后的结果。两者可能不同（后面的 6-4 会说明）。
:::

:::example[📝 例题 1：读懂 HTML 片段]
**题目**：看下面的 HTML，回答：这份文档有几个链接（`<a>`）？第一个链接的文字是什么？

```html
<ul class="books">
  <li class="book"><a href="/b/1">Python 入门</a></li>
  <li class="book"><a href="/b/2">Python 进阶</a></li>
  <li class="book"><a href="/b/3">数据库入门</a></li>
</ul>
```

**步骤**：

1. 数一数 `<a` 出现的次数：3 个。
2. 第一个 `<a>` 的内容在开始与结束标签之间：`Python 入门`。

**解答**：有 3 个链接；第一个链接的文字是“Python 入门”。
:::

:::example[📝 例题 2：写出选择器]
**题目**：要选取上面 HTML 里“`list` 中所有 `class="book"` 的项目”，CSS 选择器可以怎么写？

**步骤**：

1. 外层是 `<ul class="books">`，选 `.books`。
2. 里面的项目是 `li.book`。
3. 合起来：`.books .book` 或 `ul.books > li.book`。

**解答**：`.books .book`（或 `ul.books > li.book`）。
:::

:::quiz[🧠 小测 6-1]
**1. 在 HTML 里，`<a href="/b/1">Python 入门</a>` 的 `<a>` 是什么？**
- [x] 超链接标签
- [ ] 段落标签
- [ ] 表格标签

**2. 开发者工具（F12）的 Elements 面板可以看到什么？**
- [x] 目前网页的元素结构
- [ ] 只有 JavaScript 的源代码
- [ ] 服务器的账号密码

**3. `.books .book` 这个 CSS 选择器代表什么？**
- [x] class 为 books 的元素里面，所有 class 为 book 的元素
- [ ] 同时有两个 class 的元素
- [ ] id 为 books 的那一个元素
:::

## 6-2 BeautifulSoup 与 CSS 选择器

`BeautifulSoup` 把一段 HTML 解析成可以搜索的对象。用之前先在 Thonny 的“工具 → 管理套件”安装 `beautifulsoup4`，导入时写 `from bs4 import BeautifulSoup`：

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python 入门</a></li>
  <li class="book"><a href="/b/2">Python 进阶</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")

for link in soup.select("ul.books li a"):
    print(link.get_text(strip=True), link.get("href"))
```

几个常用的方法：

| 写法 | 意思 |
| --- | --- |
| `BeautifulSoup(html, "html.parser")` | 解析 HTML（用内置的 parser） |
| `soup.select("CSS 选择器")` | 用 CSS 选择器找出所有符合的元素，返回列表 |
| `soup.select_one("选择器")` | 找出第一个符合的元素 |
| `soup.find_all("li")` | 找出所有 `<li>` 标签 |
| `tag.get_text(strip=True)` | 取出元素内的文字（去掉多余的空白） |
| `tag.get("href")` | 取出属性值；没有这个属性会返回 `None` |

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python 入门</a></li>
  <li class="book"><a href="/b/2">Python 进阶</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")
first = soup.select_one("li.book a")
print(first.get_text(strip=True))   # Python 入门
print(first["href"])                # /b/1（等于 first.get("href")）
```

写爬取程序的流程通常是：**先用 devtools 找到数据所在的标签与 class → 用 `select` 写出选择器 → 用 `get_text` 与 `get` 把字段抓出来 → 对照网页检查结果**。

:::tip[💡 小技巧]
不确定选择器有没有选对，就在循环里先 `print(len(soup.select("...")))`，数字不对就换个写法。
:::

:::warning[⚠️ 常见错误]
如果 `soup.select()` 得到空列表，先检查：网页有没有真的下载到 HTML（6-3 示例）、class 名称有没有打错、大小写是否一致。
:::

:::example[📝 例题 1：抓出所有链接的文字与网址]
**题目**：用 `BeautifulSoup` 从下面的 HTML 取出所有 `<a>` 的文字与 `href`。

```html
<nav>
  <a href="/">首页</a>
  <a href="/books/">书库</a>
  <a href="/search/">搜索</a>
</nav>
```

**步骤**：

1. 解析 HTML。
2. 用 `soup.select("nav a")` 取得所有链接。
3. 打印 `link.get_text(strip=True)` 与 `link.get("href")`。

**解答**：

```python
from bs4 import BeautifulSoup

html = '<nav><a href="/">首页</a><a href="/books/">书库</a><a href="/search/">搜索</a></nav>'
soup = BeautifulSoup(html, "html.parser")

for link in soup.select("nav a"):
    print(link.get_text(strip=True), link.get("href"))
```
:::

:::example[📝 例题 2：只取有 class 的元素]
**题目**：从 HTML 中取出所有 `class="price"` 的 `<span>` 里的数字，并加总。

**步骤**：

1. 用 `soup.select("span.price")` 找到所有价格。
2. 把 `get_text(strip=True)` 的文字用 `float()` 转换并加总。
3. 用 `try / except` 接住非数字的情况。

**解答**：

```python
from bs4 import BeautifulSoup

html = '<div><span class="price">120</span><span class="price">45.5</span></div>'
soup = BeautifulSoup(html, "html.parser")

total = 0.0
for span in soup.select("span.price"):
    text = span.get_text(strip=True)
    try:
        total += float(text)
    except ValueError:
        print("不是数字：", text)

print("总计：", total)
```
:::

:::quiz[🧠 小测 6-2]
**1. `soup.select("li.book a")` 会返回什么？**
- [x] 所有符合这个 CSS 选择器的元素列表
- [ ] 只有第一个符合的元素
- [ ] 一张图片

**2. `tag.get("href")` 在元素没有 `href` 属性时会返回什么？**
- [x] `None`
- [ ] 空字符串
- [ ] 程序会出错

**3. 想取得元素里的文字并去掉前后空白，应该用哪一句？**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text.strip`
- [ ] `tag.get_text(True)`
:::

## 6-3 抓取表格并存成 CSV

网页上的数据表通常是 `<table>` 包着 `<tr>`（行）与 `<td>`（格）。用 `BeautifulSoup` 走过每一行，把文字抽出来，再交给前一章的 `csv` 模块保存：

```python
import csv
from pathlib import Path
from bs4 import BeautifulSoup

html = """
<table id="scores">
  <tr><th>姓名</th><th>分数</th></tr>
  <tr><td>小美</td><td>88</td></tr>
  <tr><td>阿明</td><td>92</td></tr>
</table>
"""

soup = BeautifulSoup(html, "html.parser")
table = soup.select_one("table#scores")

rows = []
for tr in table.select("tr"):
    cells = [td.get_text(strip=True) for td in tr.find_all(["th", "td"])]
    rows.append(cells)

header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```

实际抓网页时，先用 `urllib` 下载 HTML，再交给 BeautifulSoup：

```python
import urllib.request
from bs4 import BeautifulSoup

url = "https://example.com/page"
req = urllib.request.Request(url, headers={"User-Agent": "bitstudy-demo/1.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode("utf-8")

soup = BeautifulSoup(html, "html.parser")
print(len(soup.select("table tr")), "行")
```

把结果存成 CSV：

```python
import csv
from pathlib import Path

records = [
    {"姓名": "小美", "分数": "88"},
    {"姓名": "阿明", "分数": "92"},
]

out = Path(__file__).parent / "output" / "scores.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["姓名", "分数"])
    writer.writeheader()
    writer.writerows(records)

print("已写出：", out.name)
```

:::tip[💡 小技巧]
不是每个 `<tr>` 的第一格都是标题（`<th>`）。有些表格用 `<td>` 当标题，所以先 `print` 前两行看看结构，再决定怎么切。
:::

:::warning[⚠️ 常见错误]
`zip(header, row)` 在列数不一致时会默默截断。抓完之后检查每行长度是否相同，或直接打印出来核对。
:::

:::example[📝 例题 1：把 HTML 表格转成字典列表]
**题目**：把下面的表格转成 `[{"名称": ..., "数量": ...}, ...]` 的格式。

```html
<table><tr><th>名称</th><th>数量</th></tr>
<tr><td>笔</td><td>3</td></tr><tr><td>书</td><td>5</td></tr></table>
```

**步骤**：

1. 用 `soup.select("tr")` 走过每一行。
2. 把每行的文字抓成列表：`[td.get_text(strip=True) for td in tr.find_all(["th", "td"])]`。
3. 第一行当 header，其余用 `dict(zip(header, row))` 转成字典。

**解答**：

```python
from bs4 import BeautifulSoup

html = "<table><tr><th>名称</th><th>数量</th></tr><tr><td>笔</td><td>3</td></tr><tr><td>书</td><td>5</td></tr></table>"
soup = BeautifulSoup(html, "html.parser")

rows = [[c.get_text(strip=True) for c in tr.find_all(["th", "td"])] for tr in soup.select("tr")]
header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```
:::

:::example[📝 例题 2：计算表格里数字的总和]
**题目**：把上题的“数量”栏加总。

**步骤**：

1. 用 `sum(int(r["数量"]) for r in records)`。
2. 打印结果。

**解答**：

```python
records = [{"名称": "笔", "数量": "3"}, {"名称": "书", "数量": "5"}]
total = sum(int(r["数量"]) for r in records)
print("总数量：", total)
```
:::

:::quiz[🧠 小测 6-3]
**1. 表格中“行”的 HTML 标签是什么？**
- [x] `<tr>`
- [ ] `<td>`
- [ ] `<table>`

**2. 想把 HTML 表格的某一行变成“字段名 → 值”的字典，最方便的写法是？**
- [x] `dict(zip(header, row))`
- [ ] `list(header + row)`
- [ ] `header.get(row)`

**3. 用 `urllib` 抓到 HTML 之后，为什么要 `.decode("utf-8")`？**
- [x] 把响应的 bytes 转成文字
- [ ] 把文字存成文件
- [ ] 用来加密
:::

## 6-4 静态与动态网页、robots.txt 与礼貌

**静态网页**：服务器送来的 HTML 就包含所有内容，`urllib` + `BeautifulSoup` 就能读到。
**动态网页**（例如需要 JavaScript 才加载的内容）：`urllib` 收到的 HTML 是空壳，真正的数据要浏览器运行 JavaScript 之后才会出现。这时要么找该网站的 API，要么用浏览器自动化工具（Playwright、Selenium）——那是更进阶的主题。

**抓取之前，先看 robots.txt**。网站用 `/robots.txt` 说明哪些路径可以让机器人抓：

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/page"))
```

另外要守的规矩：

- **速率限制**：每抓一页之间加 `time.sleep(1)`，不要把别人的网站打到宕机。
- **标明身份**：在 `User-Agent` 写清楚自己是谁（例如 `bitstudy-demo/1.0`）。
- **尊重著作权**：只抓公开、允许使用的数据；不要把抓到的内容直接公开发布。
- **遵守网站条款**：先看使用条款，有些网站明文禁止自动化抓取。

:::tip[💡 小技巧]
如果网页有提供 API（搜索“网站名 + API”），优先使用 API：数据干净、速度更快，而且通常是官方允许的做法。
:::

:::warning[⚠️ 常见错误]
`urllib` 下载到的 HTML 里找不到你要的数据，不一定是程序写错——可能是动态网页，或网站挡住了。先用浏览器的“查看网页源代码”确认数据在不在原始 HTML 里。
:::

:::example[📝 例题 1：判断网页是静态还是动态]
**题目**：`urllib` 下载到的 HTML 里有 `<div id="app"></div>`，几乎没有其他内容，但浏览器里却看得到表格。这是哪一种网页？

**步骤**：

1. 原始 HTML 只有空容器，没有数据。
2. 数据是在浏览器运行 JavaScript 后才产生。
3. 所以是动态网页。

**解答**：动态网页。可以找它的 API，或用浏览器自动化工具。
:::

:::example[📝 例题 2：用 robotparser 检查某页能否抓取]
**题目**：假设 `robots.txt` 写着 `User-agent: *`、`Disallow: /private/`，用 `RobotFileParser` 检查 `/private/report` 能不能抓取。

**步骤**：

1. 用 `RobotFileParser` 设置 robots.txt 的网址并 `read()`。
2. 调用 `rp.can_fetch("bitstudy-demo", "https://example.com/private/report")`。

**解答**：

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/private/report"))  # False
```
:::

:::try[🧪 试试看]
在自己的电脑用 BeautifulSoup 解析一段网页源代码（例如浏览器“查看网页源代码”复制一段 HTML），用 `select` 找出其中所有的标题与链接，打印标签文字。
:::

:::challenge[🔥 挑战题]
写一个 `scrape_table.py`：用 `urllib` 抓取一个公开的静态 HTML 页面（例如维基百科上的表格），用 BeautifulSoup 取出其中一张表格，转成字典列表并写成 `output/table.csv`。记得设置 Python 的 User-Agent，并在循环之间加 `time.sleep(1)`。
:::

:::key[🔑 名词卡]
**HTML**：用标签描述网页内容的语言。**标签（tag）、属性（attribute）**：例如 `<a href="...">`。**开发者工具（DevTools）**：浏览器按 F12 打开的检查工具。**CSS 选择器**：用 `class`、`id`、标签层级指定元素的语法。**`BeautifulSoup`**：解析 HTML 的套件。**`select` / `select_one`**：用 CSS 选择器找元素。**`get_text`**：取出元素内文字。**静态／动态网页**：内容在原始 HTML，或要运行 JavaScript 才有。**`robots.txt`**：网站声明机器人可抓取范围的文件。**`RobotFileParser`**：读 robots.txt 并判断能否抓取的标准库。
:::

:::quiz[🧠 小测 6-4]
**1. 用 `urllib` 下载到的 HTML 里没有想要的数据，但浏览器里看得到，最可能的原因是什么？**
- [x] 那是动态网页，数据由 JavaScript 产生
- [ ] 网络坏了
- [ ] Python 不支持 HTML

**2. `robots.txt` 的用途是什么？**
- [x] 告诉机器人可以抓取哪些路径
- [ ] 保存网站密码
- [ ] 显示网站的 RSS

**3. 写网页抓取程序时，哪一种做法比较有礼貌？**
- [x] 每抓一页之间 `time.sleep(1)`，并在 User-Agent 标明自己是谁
- [ ] 一秒抓一千页
- [ ] 隐藏自己的身份
:::

:::exam[🏆 大测：第 6 章]
**1. HTML 的 `<a>` 标签是用来做什么的？**
- [x] 超链接
- [ ] 段落
- [ ] 图片

**2. 浏览器按 `F12` 打开的是什么？**
- [x] 开发者工具
- [ ] 下载管理器
- [ ] 书签栏

**3. `soup.select("p.note")` 会选到什么？**
- [x] 所有 `class="note"` 的 `<p>` 元素
- [ ] 第一个 `<p>` 元素
- [ ] 所有 `<note>` 标签

**4. 想取出元素的文字，并去掉前后空白，用哪一句？**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text()`
- [ ] `tag.value()`

**5. HTML 表格中，一格数据的标签是？**
- [x] `<td>`
- [ ] `<tr>`
- [ ] `<table>`

**6. `dict(zip(header, row))` 的用途是什么？**
- [x] 把标题行与数据行合成一个字典
- [ ] 把两个列表相加
- [ ] 把字典转成 JSON

**7. BeautifulSoup 要安装哪一个套件？**
- [x] `beautifulsoup4`
- [ ] `bs4-parser`
- [ ] `html-selector`

**8. 用 `urllib` 抓到的是什么？**
- [x] bytes，要 decode 成文字才能解析
- [ ] 直接是 BeautifulSoup 对象
- [ ] 一个 Excel 文件

**9. 哪一项不是网页抓取应遵守的礼貌？**
- [x] 把服务器打到响应变慢，反正不是自己的
- [ ] 在 User-Agent 标明身份
- [ ] 尊重 robots.txt

**10. 下列哪一个做法可以判断“某页面是否允许机器人抓取”？**
- [x] 用 `RobotFileParser` 的 `can_fetch`
- [ ] 把网页存成 PDF
- [ ] 看网站的浏览次数
:::
