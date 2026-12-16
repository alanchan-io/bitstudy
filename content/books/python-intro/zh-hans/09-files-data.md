---
title: 文件、路径与数据格式
order: 9
level: 2
minutes: 22
summary: 用 with open 读写文本文件、用 pathlib 处理路径、用 json 与 csv 交换数据，还有编码与二进制文件。
---

:::note[📌 本节重点]
程序运行完，数据就消失了吗？这一章让你把数据**存下来**：① 用 `with open()` 读写文本文件 ② 用 `pathlib` 处理路径 ③ 用 `json` 与 `csv` 存储结构化数据 ④ 认识编码与二进制文件。
:::

## 9-1 读写文本文件

### 写入文件

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")
```

- `open(文件路径, 模式, encoding=...)` 会打开文件。
- **`with` 语句**：离开代码块时会自动关闭文件（即使中途出错）。
- `"w"` 是写入模式：文件不存在就创建，**存在就清空重写**。
- 请明确指定 `encoding="utf-8"`，中文字才不会乱码。

### 读取文件

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    text = f.read()       # 一次读完，返回一个字符串
print(text)
```

一行一行读（适合大文件）：

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())      # strip() 去掉前后空白（包含行尾的换行）
```

### 文件模式

| 模式 | 含义 |
| --- | --- |
| `"r"` | 读取（默认）；文件不存在会 `FileNotFoundError` |
| `"w"` | 写入；**清空**原有内容 |
| `"a"` | 追加（append）；加在文件最后面 |
| `"x"` | 创建新文件；文件已存在就出错 |
| `"r+"` | 读写 |

```python
with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("第三行\n")        # 接在后面，不会覆盖原来的内容
```

:::tip[💡 小技巧]
读写文件**一律用 `with`**。没有 `with` 就要自己手动 `f.close()`，忘记关闭会让数据来不及写入，或让文件被锁住。
:::

:::warning[⚠️ 常见错误]
`"w"` 模式会**直接清空**整个文件。想「追加内容」要用 `"a"`。另外 `f.write(123)` 会抛出 `TypeError`：`write` 只能写字符串，数字要先 `str()`。
:::

:::example[📝 例题 1：写入再读取]
**题目**：把「Python 进阶」写进 `hello.txt`，再读出来打印。

**步骤**：

1. `with open("hello.txt", "w", encoding="utf-8")` 写入。
2. 再用 `with open(..., "r")` 读取。
3. 打印内容。

**解答**：

```python
with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("Python 进阶\n")

with open("hello.txt", "r", encoding="utf-8") as f:
    print(f.read())      # Python 进阶
```
:::

:::example[📝 例题 2：计算文件有几行]
**题目**：读取 `notes.txt`，打印总共有几行、以及每一行的行号与内容。

**步骤**：

1. 用 `with open` 打开文件。
2. 用 `f.readlines()` 一次读入所有行，`len(lines)` 就是总行数，先打印出来。
3. 用 `enumerate(lines, start=1)` 遍历每一行，打印 `行号` 与 `line.strip()`。

**解答**：

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()
print(f"总共有 {len(lines)} 行")
for i, line in enumerate(lines, start=1):
    print(i, line.strip())
```
:::

:::try[🧪 试一试]
写一个程序，把 1×1 到 9×9 的乘法表写进 `table.txt`，再读出来看。
:::

:::quiz[🧠 小测 9-1]
**1. 为什么要用 `with open(...) as f:`？**
- [x] 离开代码块时会自动关闭文件
- [ ] 文件会变大
- [ ] 可以省略文件名

**2. 想在文件最后面追加内容，要用哪个模式？**
- [x] `"a"`
- [ ] `"w"`
- [ ] `"r"`

**3. `f.write(123)` 会发生什么？**
- [x] 抛出 `TypeError`，因为 write 只能写字符串
- [ ] 写入数字 123
- [ ] 写入 `"123"`

**4. `for line in f:` 读到的每一行结尾通常包含什么？**
- [x] 换行字符 `\n`
- [ ] 空白
- [ ] 正好 10 个字符
:::

## 9-2 pathlib：用对象处理路径

以前处理路径要拼接字符串、处理斜线；现在 Python 推荐用 **`pathlib`**：

```python
from pathlib import Path

p = Path("data") / "notes.txt"      # 用 / 拼接路径
print(p.name)      # notes.txt
print(p.stem)      # notes
print(p.suffix)    # .txt
print(p.parent)    # data
```

### 检查与创建

```python
p = Path("data")

print(p.exists())        # 存在吗？
print(p.is_dir())        # 是文件夹吗？
p.mkdir(parents=True, exist_ok=True)   # 创建文件夹
```

- `parents=True`：上层文件夹不存在就一起创建。
- `exist_ok=True`：文件夹已存在也不报错。

### 快速读写文本

```python
p = Path("notes.txt")
p.write_text("第一行\n第二行\n", encoding="utf-8")
text = p.read_text(encoding="utf-8")
print(text)
```

### 查找文件

```python
from pathlib import Path

for f in Path(".").glob("*.txt"):     # 当前文件夹的 .txt 文件
    print(f)

for f in Path(".").rglob("*.py"):      # 包含子文件夹
    print(f)
```

### 取得「这个程序所在的文件夹」

```python
from pathlib import Path

BASE = Path(__file__).parent
config = BASE / "config.json"
```

`Path(__file__).parent` 不管用户从哪个文件夹运行程序，都能正确找到旁边的文件。

:::tip[💡 小技巧]
用 `Path("a") / "b"` 而不是 `"a" + "/" + "b"`。`pathlib` 会自动处理 Windows 的反斜线与 macOS 的斜线。
:::

:::warning[⚠️ 常见错误]
`Path("data")` 只是一个「路径对象」，**不会**真的创建文件夹；要加 `p.mkdir()` 才会创建。
:::

:::example[📝 例题 1：创建输出文件夹再写文件]
**题目**：如果 `output/` 文件夹不存在就创建它，然后写入 `output/result.txt`。

**步骤**：

1. `out = Path("output")`。
2. `out.mkdir(exist_ok=True)`。
3. `(out / "result.txt").write_text("完成", encoding="utf-8")`。

**解答**：

```python
from pathlib import Path

out = Path("output")
out.mkdir(exist_ok=True)
(out / "result.txt").write_text("完成", encoding="utf-8")
```
:::

:::example[📝 例题 2：列出所有 .md 文件并打印文件名]
**题目**：搜索当前文件夹下所有 `.md` 文件，打印它们的文件名与大小。

**步骤**：

1. `Path(".").rglob("*.md")`。
2. 用 `f.name`、`f.stat().st_size` 取得文件名与大小。

**解答**：

```python
from pathlib import Path

for f in Path(".").rglob("*.md"):
    print(f.name, f.stat().st_size, "bytes")
```
:::

:::try[🧪 试一试]
用 `pathlib` 取得当前的工作文件夹（`Path.cwd()`），列出里面所有的 `.py` 文件。
:::

:::quiz[🧠 小测 9-2]
**1. `Path("a") / "b.txt"` 会得到什么？**
- [x] 一个指向 `a/b.txt` 的路径对象
- [ ] 真的创建文件
- [ ] 字符串 "a/b.txt"

**2. `Path("notes.txt").suffix` 是？**
- [x] `.txt`
- [ ] `notes`
- [ ] `txt`

**3. 创建文件夹要用哪个方法？**
- [x] `mkdir()`
- [ ] `create()`
- [ ] `touch()`

**4. `Path(__file__).parent` 是什么？**
- [x] 这个程序文件所在的文件夹
- [ ] 用户主目录
- [ ] 系统临时文件夹
:::

## 9-3 JSON 与 CSV

程序存的数据常常要给别的程序看，所以会用通用的格式。

### JSON：像字典一样的数据格式

```python
import json

data = {"name": "小明", "age": 15, "scores": [90, 85]}
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)
```

输出：

```text
{
  "name": "小明",
  "age": 15,
  "scores": [
    90,
    85
  ]
}
```

- `json.dumps()`：Python 对象 → JSON 字符串（**d**ump **s**tring）。
- `json.loads()`：JSON 字符串 → Python 对象。
- `ensure_ascii=False`：中文直接显示，不会变成 `\u5c0f` 这种 Unicode 转义序列。
- `indent=2`：缩进 2 个空格，方便阅读。

**写进文件、从文件读**：

```python
import json

data = {"name": "小明", "age": 15}

with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)   # 没有 s：写进文件

with open("data.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)                              # 没有 s：从文件读
print(loaded["name"])     # 小明
```

### CSV：表格数据

```python
import csv

rows = [
    ["姓名", "分数"],
    ["小明", "90"],
    ["小美", "85"],
]

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)
```

读取：

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)       # ['姓名', '分数'] ...
```

用字段名称来处理（`DictReader`）：

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["姓名"], row["分数"])     # 小明 90 ...
```

:::tip[💡 小技巧]
打开 CSV 文件时加上 `newline=""`，可以避免 Windows 上多出来的空行问题。
:::

:::warning[⚠️ 常见错误]
`json.dump` 和 `json.dumps`、`json.load` 和 `json.loads` 只差一个 `s`：**有 `s` 是处理字符串，没有 `s` 是处理文件**。两者经常混淆。
:::

:::example[📝 例题 1：把字典存成 JSON 再读回来]
**题目**：把 `{"title": "Python 进阶", "chapters": 8}` 写进 `book.json`，再读出来打印 `chapters`。

**步骤**：

1. `json.dump(obj, f, ensure_ascii=False)` 写入。
2. `json.load(f)` 读回。
3. 打印 `data["chapters"]`。

**解答**：

```python
import json

obj = {"title": "Python 进阶", "chapters": 8}

with open("book.json", "w", encoding="utf-8") as f:
    json.dump(obj, f, ensure_ascii=False, indent=2)

with open("book.json", "r", encoding="utf-8") as f:
    data = json.load(f)

print(data["chapters"])     # 8
```
:::

:::example[📝 例题 2：读 CSV 算平均值]
**题目**：`scores.csv` 有字段 `姓名,分数`。用 `DictReader` 读取，算出所有分数的平均值。

**步骤**：

1. 用 `csv.DictReader` 遍历每一行。
2. 把 `int(row["分数"])` 加进列表。
3. 用 `sum(scores) / len(scores)` 算平均值。

**解答**：

```python
import csv

scores = []
with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        scores.append(int(row["分数"]))

print(sum(scores) / len(scores))
```
:::

:::try[🧪 试一试]
把下面这组数据用 `csv.DictWriter` 写成 `scores2.csv`，字段为 `name`、`score`：

```python
rows = [
    {"name": "小明", "score": 90},
    {"name": "小美", "score": 85},
]
```

（`rows` 是装字典的列表，可参考 7-4 节的嵌套数据。）
:::

:::quiz[🧠 小测 9-3]
**1. 把 Python 对象转成 JSON「字符串」要用？**
- [x] `json.dumps()`
- [ ] `json.dump()`
- [ ] `json.loads()`

**2. `json.load(f)` 的 `f` 是什么？**
- [x] 一个已打开的文件对象
- [ ] 一个字符串
- [ ] 一个路径

**3. 读 CSV 时，想用字段名称取值该用？**
- [x] `csv.DictReader`
- [ ] `csv.reader`
- [ ] `csv.writer`

**4. 打开 CSV 文件时加 `newline=""` 是为了？**
- [x] 避免 Windows 上多出空行
- [ ] 让文件变小
- [ ] 加速读取
:::

## 9-4 编码、二进制文件与其他格式

### 文本编码

文本文件事实上是一串字节，**编码（encoding）** 规定了「哪个数字代表哪个字」。最通用的编码是 **UTF-8**。

```python
with open("old.txt", "r", encoding="big5") as f:    # 台湾常见的旧编码
    text = f.read()
```

如果文件不是 UTF-8 却用 UTF-8 读取，会出现 `UnicodeDecodeError`。这时要确认文件的编码（例如旧的 Windows 中文文件可能是 `cp950`／`big5`）。写入时统一用 `encoding="utf-8"` 是最安全的做法。

### 二进制文件

图片、音频、压缩包不是文本，要用 `"rb"`／`"wb"`（r/w + b = binary）：

```python
with open("photo.jpg", "rb") as f:
    data = f.read()
print(len(data), "bytes")      # data 是 bytes 类型

with open("copy.jpg", "wb") as f:
    f.write(data)
```

复制文件更简单的方法：

```python
import shutil
shutil.copy("photo.jpg", "copy.jpg")
```

### pickle：Python 自己的格式

```python
import pickle

data = {"name": "小明", "scores": [90, 85]}
with open("data.pkl", "wb") as f:
    pickle.dump(data, f)
with open("data.pkl", "rb") as f:
    loaded = pickle.load(f)
```

⚠️ 安全提醒：`pickle.load` 可以执行任意代码。**只读取你信任的 pickle 文件**。要和别人交换数据请用 JSON。

### TOML（Python 3.11+）

```python
import tomllib   # 只能读

with open("config.toml", "rb") as f:
    config = tomllib.load(f)
```

:::tip[💡 小技巧]
「文本就用 UTF-8，和别人交换数据就用 JSON／CSV，自己内部用 pickle 但只读信任的文件」——记住这三句话就不会乱。
:::

:::warning[⚠️ 常见错误]
读到 `UnicodeDecodeError` 时，不要急着 ignore 错误；先确认文件真正的编码。读二进制文件忘了加 `b`（例如用了 `"r"`）会出现 decode 错误。
:::

:::example[📝 例题 1：复制文件]
**题目**：把 `source.txt` 的内容复制到 `backup.txt`（用二进制模式）。

**步骤**：

1. `with open("source.txt", "rb") as src: data = src.read()`。
2. `with open("backup.txt", "wb") as dst: dst.write(data)`。

**解答**：

```python
with open("source.txt", "rb") as src:
    data = src.read()

with open("backup.txt", "wb") as dst:
    dst.write(data)
```
:::

:::example[📝 例题 2：检查文件大小]
**题目**：用 `pathlib` 打印 `photo.jpg` 的大小（KB）。

**步骤**：

1. `Path("photo.jpg").stat().st_size` 是字节数。
2. 除以 1024 换成 KB。

**解答**：

```python
from pathlib import Path

size = Path("photo.jpg").stat().st_size
print(f"{size / 1024:.1f} KB")
```
:::

:::try[🧪 试一试]
试着用 `open("test.txt", "r", encoding="utf-8")` 读一个不存在的文件，查看 `FileNotFoundError` 的信息的样貌。
:::

:::challenge[🔥 挑战题]
写一个程序：读取 `scores.csv`（字段 `姓名,分数`），把不及格的（< 60）打印出来，并将整份数据转存成 `scores.json`。
:::

:::key[🔑 名词卡]
**`with open()`**：自动关闭文件。**文件模式**：`r` 读、`w` 写（清空）、`a` 追加、`b` 二进制。**`pathlib.Path`**：路径对象。**JSON**：通用的文本数据格式。**CSV**：逗号分隔表格。**编码**：UTF-8、big5。**`pickle`**：Python 专用序列化格式（注意安全）。
:::

:::quiz[🧠 小测 9-4]
**1. 读取图片文件要用哪个模式？**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"w"`

**2. 用 UTF-8 读 big5 编码的文件会发生？**
- [x] `UnicodeDecodeError`
- [ ] 正常读取
- [ ] 文件被清空

**3. 为什么不要用 pickle 读取不认识的人给的文件？**
- [x] pickle 可以执行任意代码，有安全风险
- [ ] pickle 很慢
- [ ] pickle 不能读字典

**4. 读 TOML 文件要用哪个标准库模块？**
- [x] `tomllib`
- [ ] `tomlfile`
- [ ] `config`
:::

:::tip[💡 小技巧]
`json.load(f)` 可以直接从打开的文件读 JSON（不必先 `f.read()` 再 `json.loads`）；`Path.glob("*.csv")` 则能快速列出文件夹里符合的文件。
:::

:::exam[🏆 大测：第 9 章]
**1. 打开文件的标准写法是？**
- [x] `with open("a.txt", "w", encoding="utf-8") as f:`
- [ ] `f = open("a.txt")`
- [ ] `with open("a.txt") f:`

**2. 哪个模式会「清空」原本的文件内容？**
- [x] `"w"`
- [ ] `"a"`
- [ ] `"r"`

**3. `f.write(123)` 的结果是？**
- [x] TypeError
- [ ] 写入 123
- [ ] 写入 "123"

**4. `Path("a/b.txt").name` 是？**
- [x] `b.txt`
- [ ] `a`
- [ ] `b`

**5. 把数据写成 JSON 文件要用？**
- [x] `json.dump(data, f)`
- [ ] `json.dumps(data)` 就能写文件
- [ ] `json.write(f, data)`

**6. `json.loads(text)` 的返回值是？**
- [x] Python 对象（dict／list…）
- [ ] 字符串
- [ ] 文件

**7. `csv.DictReader` 每一行返回什么？**
- [x] 一个字典（键是字段名）
- [ ] 一个 list
- [ ] 一个字符串

**8. 打开 CSV 文件时建议加哪个参数？**
- [x] `newline=""`
- [ ] `encoding="ascii"`
- [ ] `mode="csv"`

**9. 读二进制文件的模式是？**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"rt"`

**10. 哪个编码最通用、最适合存中文？**
- [x] UTF-8
- [ ] ASCII
- [ ] Latin-1

**11. `Path.cwd()` 返回什么？**
- [x] 当前的工作文件夹
- [ ] 文件大小
- [ ] 用户名

**12. 哪一个是「不安全的」数据交换格式？**
- [x] pickle
- [ ] JSON
- [ ] CSV
:::
