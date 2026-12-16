---
title: 文字、PDF 与正则表达式
order: 4
level: 2
minutes: 24
summary: '用 re 与 collections 清理文字、抽取数据，并用 pypdf 从 PDF 抽出关键字段。'
---

:::note[📌 本章重点]
很多数据不是表格，而是一大段文字：日志、电子邮件、PDF 发票。这一章学会清理字符串、用正则表达式找出模式、用 `collections` 统计，最后用 `pypdf` 把 PDF 里的文字读出来。`pypdf` 是外部套件，请先用 Thonny“工具 → 管理套件”安装。
:::

## 4-1 字符串清理与 collections

原始文字通常很脏：前后有空白、大小写不一致、多余的空行。清理之前，先认识几个常用的字符串方法：

```python
text = "  Hello,   World!  "

print(repr(text.strip()))          # 去掉前后空白
print(text.strip().split())        # 按空白切成列表
print("-".join(["a", "b", "c"]))   # 用连接符号合并
print("Data Analysis".lower())     # 全小写
print("data.csv".endswith(".csv")) # 是否以指定字符串结尾
```

把一串文字整理成干净的数据，最常用的是“列表推导式 + `strip()`”：

```python
lines = ["  apple ", "Banana", "", "  ", "cherry "]
clean = [line.strip().lower() for line in lines if line.strip()]
print(clean)   # ['apple', 'banana', 'cherry']
```

接着是 `collections` 模块里的两个好帮手：

```python
from collections import Counter, defaultdict

words = "the cat and the hat and the bat".split()
counts = Counter(words)
print(counts.most_common(2))   # [('the', 3), ('and', 2)]
print(counts["cat"])           # 1

by_first: dict[str, list[str]] = defaultdict(list)
for word in ["apple", "avocado", "banana"]:
    by_first[word[0]].append(word)
print(dict(by_first))          # {'a': ['apple', 'avocado'], 'b': ['banana']}
```

- **`Counter`**：数每个东西出现几次，`most_common(n)` 直接给你前 n 名。
- **`defaultdict(list)`**：不存在的键自动建立空列表，分组时特别方便。

:::tip[💡 小技巧]
比较文字之前，先 `strip().lower()`（或 `casefold()`）。`"Apple"` 和 `" apple "` 其实是同一样东西。
:::

:::warning[⚠️ 常见错误]
`split()` 不加参数会按“连续空白”切割，并自动去掉前后的空白；`split(" ")` 则只认单个空格，连续空白会产生空字符串。多数情况用 `split()` 就好。
:::

:::example[📝 例题 1：统计每个字出现的次数]
**题目**：给定一句英文，打印出现次数最多的前 3 个字（忽略大小写与标点）。

**步骤**：

1. 把字符串转成小写，去掉句尾的标点。
2. 用 `split()` 切成单词列表。
3. 交给 `Counter`，打印 `most_common(3)`。

**解答**：

```python
from collections import Counter

sentence = "The cat and the hat."
words = sentence.lower().replace(".", "").split()
counts = Counter(words)
print(counts.most_common(3))
```
:::

:::example[📝 例题 2：把电话号码清理成同一种格式]
**题目**：把 `" 0912-345-678 "` 清理成只有数字的 `0912345678`。

**步骤**：

1. 用 `strip()` 去掉前后空白。
2. 走过每个字符，只留下 `isdigit()` 为真的字符。
3. 用 `join` 合并起来。

**解答**：

```python
raw = " 0912-345-678 "
digits = "".join(ch for ch in raw.strip() if ch.isdigit())
print(digits)   # 0912345678
```
:::

:::quiz[🧠 小测 4-1]
**1. `text.strip()` 的作用是什么？**
- [x] 去掉字符串前后的空白
- [ ] 把字符串全部变成大写
- [ ] 把字符串切成列表

**2. `Counter(words).most_common(3)` 会返回什么？**
- [x] 出现次数最多的前 3 个项目
- [ ] 前 3 个字母
- [ ] 全部的字

**3. `defaultdict(list)` 在遇到不存在的键时会做什么？**
- [x] 自动建立一个空列表
- [ ] 返回 None
- [ ] 报错
:::

## 4-2 正则表达式入门

想在一大段文字里“找出符合某个模式的字符串”，正则表达式（regular expression，简称 regex）是最有力的工具。Python 用内置的 `re` 模块：

```python
import re

text = "订单 A-102 金额 1200 元；订单 B-205 金额 300 元"

print(re.findall(r"[A-Z]-\d{3}", text))   # ['A-102', 'B-205']

m = re.search(r"金额 (\d+) 元", text)
print(m.group(1))                          # 1200
```

常用的模式写法：

| 写法 | 意思 | 例子 |
| --- | --- | --- |
| `.` | 任何一个字符 | `a.c` 匹配 `abc` |
| `\d` | 一个数字 | `\d{3}` 是三位数字 |
| `\w` | 英文字母、数字或下划线 | `\w+` 是一串“字” |
| `\s` | 空白（含换行） | `\s+` 一个以上的空白 |
| `+` | 前一个项目出现 1 次以上 | `\d+` 一串数字 |
| `*` | 前一个项目出现 0 次以上 | `a*` |
| `?` | 前一个项目可有可无 | `colou?r` |
| `[abc]` | 括号内任一个字符 | `[A-Z]` 是大写字母 |
| `^`、`$` | 行首、行尾 | `^\d{3}` 以数字开头 |
| `(...)` | 分组，可以用 `group(1)` 取出 | `金额 (\d+)` |
| `(?P<名称>...)` | 具名分组，用 `group("名称")` 取出 | `(?P<date>\d{4}-\d{2}-\d{2})` |

`re` 模块的四大函数：

```python
import re

text = "tom@example.com, not-an-email, amy@test.org"

print(re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text))
print(re.search(r"\d+", "abc123").group(0))
print(re.sub(r"\s+", " ", "a    b\t c"))     # 把连续空白缩成一个

for m in re.finditer(r"(\w+)@(\w+)", text):
    print(m.group(1), m.group(2))
```

书写正则表达式时，请用**原始字符串** `r"..."`：`r"\d"` 代表反斜线加 d，而 `"\d"` 在 Python 字符串中同样是反斜线加 d，但 `r""` 可以避免不小心把反斜线当成转义字符。

:::tip[💡 小技巧]
不确定正则表达式写得对不对，可以把测试字符串贴到在线测试网站（搜索“regex tester”）一格一格验证，再贴回程序。
:::

:::warning[⚠️ 常见错误]
`re.search()` 找到第一笔就停；`re.findall()` 才会找出全部。`re.match()` 只比较“字符串开头”，常常不是你要的。
:::

:::example[📝 例题 1：找出所有电子邮件]
**题目**：从下面文字中找出所有电子邮件地址（不必完美，但要抓到常见格式）。

**步骤**：

1. 用 `re.findall` 搭配 `[\w.+-]+@[\w-]+(?:\.[\w-]+)+` 这个模式。
2. 打印找到的列表。

**解答**：

```python
import re

text = "来信请寄 support@example.com 或 admin@example.org，谢谢！"
emails = re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text)
print(emails)
```
:::

:::example[📝 例题 2：用具名分组拆出日期]
**题目**：从 `"报告日期：2026-01-05"` 中，用 `(?P<year>...)`、`(?P<month>...)`、`(?P<day>...)` 取出年月日。

**步骤**：

1. 用 `re.search` 搭配具名分组的模式。
2. 用 `group("year")`、`group("month")`、`group("day")` 分别取出。

**解答**：

```python
import re

text = "报告日期：2026-01-05"
m = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
print(m.group("year"), m.group("month"), m.group("day"))
```
:::

:::quiz[🧠 小测 4-2]
**1. `re.findall(r"\d+", "a1b22c333")` 会返回什么？**
- [x] `['1', '22', '333']`
- [ ] `['a', 'b', 'c']`
- [ ] `'1'`

**2. 哪一个写法可以取出“第 1 个括号分组”的内容？**
- [x] `m.group(1)`
- [ ] `m.group[1]`
- [ ] `m.groups(1)`

**3. 为什么正则表达式要用 `r"..."` 原始字符串？**
- [x] 避免反斜线被 Python 当成转义字符
- [ ] 比较快
- [ ] 不加 `r` 就不能用 `\d`
:::

## 4-3 实战：从文字抽出数据

把字符串方法与正则表达式合起来，就能把“一大段文字”变成“可以用的数据”。最典型的是**日志文件**：

```python
import re
from collections import defaultdict

log = """2026-01-05 10:12:03 INFO 用户 alice 登录
2026-01-05 10:15:44 WARNING 用户 bob 登录失败
2026-01-05 10:20:01 INFO 用户 alice 登出"""

pattern = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}) "
    r"(?P<level>\w+) 用户 (?P<user>\w+) (?P<action>.+)$"
)

counts = defaultdict(int)
for line in log.splitlines():
    m = pattern.match(line)
    if m:
        counts[(m.group("level"), m.group("action"))] += 1

for key, n in counts.items():
    print(key, n)
```

`re.compile()` 先把模式编译好，重复使用时更有效率；`pattern.match(line)` 只在行首比较，符合“每一行一笔记录”的格式。

接下来把抽出来的数据写成 CSV：

```python
import csv
import re
from pathlib import Path

pattern = re.compile(r"(?P<code>[A-Z]-\d{3})\s+金额\s+(?P<amount>\d+)")
rows = []

for line in Path(__file__).parent.joinpath("data", "orders.txt").read_text(encoding="utf-8").splitlines():
    m = pattern.search(line)
    if m:
        rows.append(m.groupdict())

out = Path(__file__).parent / "output" / "orders.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["code", "amount"])
    writer.writeheader()
    writer.writerows(rows)

print("共", len(rows), "笔")
```

`m.groupdict()` 会把具名分组直接变成字典，刚好可以交给 `csv.DictWriter`。

:::tip[💡 小技巧]
文字量大时，先用 `read_text(encoding="utf-8")` 读进来，再用 `splitlines()` 一行一行处理；比一次用复杂的正则表达式处理整份文件容易调试。
:::

:::warning[⚠️ 常见错误]
`re.match()` 只比较字符串开头。若要在整段文字中找，用 `re.search()`；如果要找“每一行的开头”，就用 `pattern.match(line)` 逐行处理。
:::

:::example[📝 例题 1：把多余空白缩成一个]
**题目**：把 `"Hello    World\t\tfrom   Python"` 中间的连续空白全部缩成一个空格。

**步骤**：

1. 用 `re.sub(r"\s+", " ", text)` 把连续空白（含 tab、换行）换成一个空格。
2. 用 `strip()` 去掉头尾空白。

**解答**：

```python
import re

text = "Hello    World\t\tfrom   Python"
clean = re.sub(r"\s+", " ", text).strip()
print(clean)
```
:::

:::example[📝 例题 2：抽出所有“日期 + 金额”]
**题目**：从以下三行文字抽出日期与金额，存成 `[{"date": ..., "amount": ...}, ...]`。

```text
2026-01-05 金额 120
2026-01-06 金额 45
其他文字
```

**步骤**：

1. 用 `re.compile` 建立含 `(?P<date>...)` 与 `(?P<amount>...)` 的模式。
2. 逐行 `search`，找到就把 `m.groupdict()` 加到列表。

**解答**：

```python
import re

lines = ["2026-01-05 金额 120", "2026-01-06 金额 45", "其他文字"]
pattern = re.compile(r"(?P<date>\d{4}-\d{2}-\d{2})\s+金额\s+(?P<amount>\d+)")

rows = []
for line in lines:
    m = pattern.search(line)
    if m:
        rows.append(m.groupdict())

print(rows)
```
:::

:::quiz[🧠 小测 4-3]
**1. `m.groupdict()` 会返回什么？**
- [x] 以具名分组名称为键的字典
- [ ] 所有分组的编号列表
- [ ] 原本那一整行文字

**2. 想让正则表达式只在“每一行的开头”比较，应该用？**
- [x] `pattern.match(line)` 逐行处理
- [ ] `re.findall` 对整份文字
- [ ] `re.sub` 对整份文字

**3. `re.sub(r"\s+", " ", text)` 的作用是什么？**
- [x] 把连续空白换成一个空格
- [ ] 删掉所有空白
- [ ] 把空白换成换行
:::

## 4-4 用 pypdf 读取 PDF

PDF 是最常见的“看得到、但复制不了”的文件格式。`pypdf` 可以读取 PDF 的文字内容（**文字型 PDF** 才行；扫描成图片的 PDF 要用 OCR，不在本章范围）：

```python
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)

print("页数：", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    text = page.extract_text() or ""
    print(f"--- 第 {i} 页 ---")
    print(text[:200])
```

把整份 PDF 的文字接起来，再交给正则表达式抽字段：

```python
import re
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)
text = "\n".join((page.extract_text() or "") for page in reader.pages)

m = re.search(r"发票号码[：:]\s*([A-Z0-9-]+)", text)
if m:
    print("发票号码：", m.group(1))
else:
    print("找不到发票号码")

total = re.search(r"总计[：:]\s*([\d,]+)", text)
if total:
    print("总计：", total.group(1).replace(",", ""))
```

PDF 文字提取常见的限制：

- **版面顺序**：文字可能不是阅读顺序，表格字段可能混在一起。
- **中文与字体**：有些 PDF 的字体没有对应文字编码，`extract_text()` 可能得到乱码或空白。
- **扫描文件**：整页是图片，没有文字层，需要 OCR 套件（例如 pytesseract）。

:::tip[💡 小技巧]
先 `print(text[:500])` 看一下提取出来的文字长什么样子，再决定正则表达式怎么写；每次都对照原 PDF 检查结果。
:::

:::warning[⚠️ 常见错误]
`extract_text()` 可能返回 `None`（例如完全空白的页面）。用 `page.extract_text() or ""` 接住，才不会在后面 `.join()` 时报错。
:::

:::example[📝 例题 1：打印每一页的字数]
**题目**：读取一份 PDF，打印每一页有几个字符，以及总页数。

**步骤**：

1. 用 `PdfReader(path)` 打开文件。
2. 走过 `reader.pages`，用 `len(page.extract_text() or "")` 取得字数。
3. 打印页数与每页字数。

**解答**：

```python
from pathlib import Path
from pypdf import PdfReader

reader = PdfReader(Path(__file__).parent / "data" / "invoice.pdf")
print("总页数：", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    print("第", i, "页：", len(page.extract_text() or ""), "字符")
```
:::

:::example[📝 例题 2：从 PDF 文字抓出所有日期]
**题目**：从 PDF 提取出来的文字中，找出所有 `YYYY-MM-DD` 格式的日期，去重后排序。

**步骤**：

1. 用 `re.findall(r"\d{4}-\d{2}-\d{2}", text)` 找出全部日期。
2. 用 `set()` 去重，再用 `sorted()` 排序。

**解答**：

```python
import re
from pathlib import Path
from pypdf import PdfReader

reader = PdfReader(Path(__file__).parent / "data" / "invoice.pdf")
text = "\n".join((page.extract_text() or "") for page in reader.pages)

dates = sorted(set(re.findall(r"\d{4}-\d{2}-\d{2}", text)))
print(dates)
```
:::

:::try[🧪 试试看]
上网找一份可以下载的文字型 PDF（例如政府公开的统计报告），用 `pypdf` 打印第一页前 300 个字符，看看能不能成功提取文字。
:::

:::challenge[🔥 挑战题]
写一个程序读取文字型 PDF 发票，用正则表达式抽出“发票号码”与“总计”，再把每一份 PDF 的结果写成一份 CSV（字段：文件名、发票号码、总计）。文件夹没有 PDF 时要显示友好的提示。
:::

:::key[🔑 名词卡]
**`strip()` / `split()` / `join()`**：清理、切分与合并字符串的常用方法。**`Counter`**：计算出现次数的字典。**`defaultdict`**：不存在的键自动有默认值的字典。**正则表达式**：描述文字模式的语法。**`re.findall` / `re.search` / `re.sub` / `re.finditer`**：`re` 模块的四个常用函数。**具名分组 `(?P<名称>...)`**：可按名称取出的分组。**`groupdict()`**：把具名分组变成字典。**`pypdf`**：读取 PDF 文字内容的套件。**OCR**：把图片中的文字识别出来的技术。
:::

:::quiz[🧠 小测 4-4]
**1. `pypdf` 能读取哪一种 PDF 的文字？**
- [x] 有文字层的文字型 PDF
- [ ] 整页是图片的扫描 PDF
- [ ] 只有 Word 文件

**2. `page.extract_text() or ""` 为什么要加 `or ""`？**
- [x] 因为 `extract_text()` 可能返回 `None`
- [ ] 为了让字变大
- [ ] 这是语法规定

**3. 要从 `reader` 取得页数，应该用哪一句？**
- [x] `len(reader.pages)`
- [ ] `reader.page_count()`
- [ ] `reader.size`
:::

:::exam[🏆 大测：第 4 章]
**1. 哪一个方法会去掉字符串前后的空白？**
- [x] `strip()`
- [ ] `split()`
- [ ] `replace()`

**2. `Counter` 的 `most_common(3)` 返回什么？**
- [x] 出现次数最多的前 3 个项目
- [ ] 前 3 个字符
- [ ] 第 3 个项目

**3. `re.findall(r"\d+", "x12y345")` 的结果是？**
- [x] `['12', '345']`
- [ ] `['x', 'y']`
- [ ] `'12345'`

**4. 下列哪个模式可以抓三位数字？**
- [x] `\d{3}`
- [ ] `\d+3`
- [ ] `\w{3}`

**5. 想取出正则表达式第 2 个分组的内容，用哪一句？**
- [x] `m.group(2)`
- [ ] `m.group(1)`
- [ ] `m.groups(2)`

**6. `re.search()` 和 `re.findall()` 的差别是什么？**
- [x] `search` 只找第一笔，`findall` 找全部
- [ ] `search` 找全部，`findall` 只找第一笔
- [ ] 两者完全相同

**7. 在 Python 里写正则表达式时，为什么要用 `r"..."`？**
- [x] 避免反斜线被当成字符串转义字符
- [ ] 让程序变快
- [ ] 不加 `r` 就不能用 `\w`

**8. `m.groupdict()` 的用途是什么？**
- [x] 把具名分组的名称与内容变成字典
- [ ] 把字典变成字符串
- [ ] 只返回第一个分组

**9. `pypdf` 用哪一句读取一个 PDF 文件？**
- [x] `PdfReader(path)`
- [ ] `open_pdf(path)`
- [ ] `PdfFile(path)`

**10. 扫描成图片的 PDF 为什么 `extract_text()` 可能没有文字？**
- [x] 因为它没有文字层，需要 OCR
- [ ] 因为文件太大
- [ ] 因为 pypdf 只能读英文
:::
