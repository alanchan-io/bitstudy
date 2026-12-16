---
title: CSV 与 Excel 报表
order: 3
level: 2
minutes: 24
summary: '用 csv 与 openpyxl 读取电子表格、筛选合并、处理日期与金额，写出新的报表。'
---

:::note[📌 本章重点]
办公室里最常见的数据就是表格：CSV 与 Excel。这一章用 `csv` 与 `openpyxl` 读取电子表格、挑出符合条件的行、合并多份报表、正确处理日期与金额，最后自动生成一份新的报表。`openpyxl` 是外部套件，请先用上一章的方法（Thonny“工具 → 管理套件”）安装。
:::

## 3-1 CSV 文件读写

**CSV（comma-separated values）** 是把表格保存为纯文本的最简单格式：每一行是一条数据，字段之间用逗号分隔。Excel 与 Google 电子表格都能打开 CSV，用 `csv` 模块读写它也不需要安装任何东西。

假设 `data/sales.csv` 长这样：

```text
date,product,amount
2026-01-05,笔记本,120
2026-01-06,原子笔,45
2026-01-07,文件夹,60
```

用 `csv.DictReader` 读取，每一行都会变成一个字典，字段名称就是键：

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"

with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["date"], row["product"], row["amount"])
```

写出 CSV 时，用 `csv.DictWriter` 指定字段顺序：

```python
import csv
from pathlib import Path

rows = [
    {"date": "2026-01-05", "product": "笔记本", "amount": "120"},
    {"date": "2026-01-06", "product": "原子笔", "amount": "45"},
]

out = Path(__file__).parent / "output" / "summary.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "product", "amount"])
    writer.writeheader()
    writer.writerows(rows)
```

打开文件时的两个参数很重要：

- **`newline=""`**：告诉 Python 不要自己处理换行符，否则在 Windows 上写出的 CSV 会多出空行。
- **`encoding="utf-8-sig"`**：在文件头加上 BOM，让 Windows 的 Excel 打开中文时不会变成乱码。

:::tip[💡 小技巧]
读取 CSV 前，先用记事本或 Excel 打开看一眼：确认第一行是不是字段名称、分隔符是不是逗号（有些地区的 Excel 用分号）。
:::

:::warning[⚠️ 常见错误]
CSV 的内容全都是文字。`row["amount"]` 拿到的是字符串 `"120"`，计算前记得用 `int()` 或 `float()` 转换，否则会变成字符串相加。
:::

:::example[📝 例题 1：统计共有几条数据]
**题目**：读取 `data/sales.csv`，打印数据的总行数（不含标题行）。

**步骤**：

1. 用 `csv.DictReader` 读取文件。
2. 用 `sum(1 for _ in reader)` 计算行数。
3. 打印结果。

**解答**：

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"
with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    count = sum(1 for _ in reader)

print("数据行数：", count)
```
:::

:::example[📝 例题 2：只写出金额大于 100 的行]
**题目**：从 `sales.csv` 筛选出 `amount` 大于 100 的数据，写到 `output/over100.csv`。

**步骤**：

1. 用 `DictReader` 读入所有行。
2. 用列表推导式挑出 `int(row["amount"]) > 100` 的行。
3. 用 `DictWriter` 写到新文件。

**解答**：

```python
import csv
from pathlib import Path

folder = Path(__file__).parent
with (folder / "data" / "sales.csv").open(encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))

big = [row for row in rows if int(row["amount"]) > 100]

out = folder / "output" / "over100.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "product", "amount"])
    writer.writeheader()
    writer.writerows(big)

print("写出", len(big), "行")
```
:::

:::quiz[🧠 小测 3-1]
**1. 用 `csv.DictReader` 读取时，每一行会变成什么？**
- [x] 一个以字段名称为键的字典
- [ ] 一个整数
- [ ] 一段 HTML

**2. 为什么要用 `encoding="utf-8-sig"` 打开 CSV？**
- [x] 让 Windows 的 Excel 打开中文时不会乱码
- [ ] 让文件变小
- [ ] 加快读取速度

**3. `row["amount"]` 从 CSV 读到的是什么？**
- [x] 字符串，计算前要转成数字
- [ ] 一定是整数
- [ ] 浮点数
:::

## 3-2 用 openpyxl 读写 Excel

CSV 很方便，但真正的 Excel 文件（`.xlsx`）可以有多个工作表、格式、公式，甚至图表。要读写 `.xlsx`，就用 `openpyxl` 这个套件：

```python
from pathlib import Path
from openpyxl import load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb = load_workbook(path, data_only=True)
ws = wb.active

print("工作表：", wb.sheetnames)
print("大小：", ws.max_row, "行 ×", ws.max_column, "列")

for row in ws.iter_rows(min_row=2, values_only=True):
    date, product, amount = row
    print(date, product, amount)
```

重点说明：

- `load_workbook(path, data_only=True)` 会读取**公式计算后的结果**，而不是公式本身。如果文件没有被 Excel 保存过，公式的结果可能是 `None`。
- `wb.active` 是默认打开的那一张工作表；其他工作表用 `wb["工作表名称"]` 取得。
- `ws.iter_rows(min_row=2, values_only=True)` 从第 2 行开始（跳过标题），返回每个单元格的**值**。

写出 Excel 文件：

```python
from pathlib import Path
from openpyxl import Workbook

wb = Workbook()
ws = wb.active
ws.title = "Summary"

ws.append(["日期", "产品", "金额"])
ws.append(["2026-01-05", "笔记本", 120])
ws.append(["2026-01-06", "原子笔", 45])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb.save(out)
print("已保存：", out.name)
```

单独读取某一个单元格可以用 `ws["C2"].value`，或 `ws.cell(row=2, column=3).value`。

:::tip[💡 小技巧]
`openpyxl` 不会计算公式。如果要使用公式的结果，请先在 Excel 中打开并保存一次，再用 `data_only=True` 读取。
:::

:::warning[⚠️ 常见错误]
用 `load_workbook()` 打开文件之后，不要让 Excel 同时开着同一个文件再运行 Python，否则 `wb.save()` 可能失败（文件被锁住）。
:::

:::example[📝 例题 1：读出 Excel 的每一行]
**题目**：读取 `data/sales.xlsx` 的第一张工作表，从第 2 行开始打印每一行的日期、产品与金额。

**步骤**：

1. 用 `load_workbook(path, data_only=True)` 打开工作簿。
2. 用 `wb.active` 取得第一张工作表。
3. 用 `iter_rows(min_row=2, values_only=True)` 逐行处理并打印。

**解答**：

```python
from pathlib import Path
from openpyxl import load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb = load_workbook(path, data_only=True)
ws = wb.active

for date, product, amount in ws.iter_rows(min_row=2, values_only=True):
    print(date, product, amount)
```
:::

:::example[📝 例题 2：把总计写到新工作表]
**题目**：把 `sales.xlsx` 的金额加总，写到 `report.xlsx` 一个名为 `Summary` 的工作表，内容为“总金额”与加总值。

**步骤**：

1. 读取源工作簿，遍历第 2 行之后的每一行。
2. 把 `amount` 用 `float()` 转换后加总。
3. 建立新的 `Workbook`，`ws.title = "Summary"`，写入两行数据后保存。

**解答**：

```python
from pathlib import Path
from openpyxl import Workbook, load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb_in = load_workbook(path, data_only=True)
ws_in = wb_in.active

total = 0
for row in ws_in.iter_rows(min_row=2, values_only=True):
    total += float(row[2] or 0)

wb_out = Workbook()
ws_out = wb_out.active
ws_out.title = "Summary"
ws_out.append(["项目", "数值"])
ws_out.append(["总金额", total])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb_out.save(out)
print("总金额：", total)
```
:::

:::quiz[🧠 小测 3-2]
**1. `load_workbook(path, data_only=True)` 的 `data_only=True` 代表什么？**
- [x] 读取公式计算后的结果值
- [ ] 只读取第一张工作表
- [ ] 以只读方式打开，不能保存

**2. 要从第 2 行开始（跳过标题）逐行读取，应该用哪一句？**
- [x] `ws.iter_rows(min_row=2, values_only=True)`
- [ ] `ws.iter_rows(max_row=2)`
- [ ] `ws.cell(2)`

**3. 读取单个单元格的值，哪个写法正确？**
- [x] `ws["C2"].value`
- [ ] `ws.C2.value`
- [ ] `ws.value("C2")`
:::

## 3-3 筛选、合并与加总

实际工作中，报表通常是**一个月一个文件**：`sales-2026-01.csv`、`sales-2026-02.csv`……。要算出整年的数字，就要把它们合并起来。

```python
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).parent / "data"
totals: dict[str, int] = defaultdict(int)

for path in sorted(folder.glob("sales-*.csv")):
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            totals[row["product"]] += int(row["amount"])

for product, total in sorted(totals.items(), key=lambda kv: kv[1], reverse=True):
    print(f"{product}：{total}")
```

`defaultdict(int)` 的好处是：第一次遇到某个产品时，它的默认值是 0，可以直接 `+=`，不必先写“如果没有就设成 0”。

接着把合并结果写成一份新的 CSV：

```python
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).parent / "data"
totals: dict[str, int] = defaultdict(int)

for path in sorted(folder.glob("sales-*.csv")):
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            totals[row["product"]] += int(row["amount"])

out = folder.parent / "output" / "yearly-total.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["product", "total"])
    for product, total in sorted(totals.items()):
        writer.writerow([product, total])

print("已写出：", out.name)
```

如果要合并的是 Excel 文件，把 `csv.DictReader` 换成 `load_workbook` 的 `iter_rows` 即可：

```python
from collections import defaultdict
from pathlib import Path
from openpyxl import load_workbook

folder = Path(__file__).parent / "data"
totals: dict[str, float] = defaultdict(float)

for path in sorted(folder.glob("sales-*.xlsx")):
    wb = load_workbook(path, data_only=True)
    ws = wb.active
    for row in ws.iter_rows(min_row=2, values_only=True):
        product, amount = row[1], row[2]
        if product is not None:
            totals[product] += float(amount or 0)

for product, total in sorted(totals.items()):
    print(product, round(total, 2))
```

:::tip[💡 小技巧]
先把 `sorted(folder.glob(...))` 的文件名打印出来看看，确认读到的文件正是你要的那几个，再开始合并。
:::

:::warning[⚠️ 常见错误]
不要假设每个文件的字段顺序都一样。用 `csv.DictReader`（以字段名称取值）或 Excel 的 `row[1]` 之前，最好先打开文件确认字段位置。
:::

:::example[📝 例题 1：只加总指定月份]
**题目**：只读 `sales-2026-01.csv` 与 `sales-2026-02.csv`，打印这两个月的总金额。

**步骤**：

1. 建立两个文件名的列表。
2. 用 `DictReader` 逐行加总 `int(row["amount"])`。
3. 打印总和。

**解答**：

```python
import csv
from pathlib import Path

folder = Path(__file__).parent / "data"
total = 0

for name in ("sales-2026-01.csv", "sales-2026-02.csv"):
    with (folder / name).open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            total += int(row["amount"])

print("两个月合计：", total)
```
:::

:::example[📝 例题 2：标出最畅销的产品]
**题目**：用 `defaultdict` 统计每个产品的总金额，打印金额最高的那一个。

**步骤**：

1. 读入所有 `sales-*.csv`，用 `totals[名称] += 金额` 累加。
2. 用 `max(totals.items(), key=lambda kv: kv[1])` 找出最大值。

**解答**：

```python
import csv
from collections import defaultdict
from pathlib import Path

folder = Path(__file__).parent / "data"
totals: dict[str, int] = defaultdict(int)

for path in sorted(folder.glob("sales-*.csv")):
    with path.open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            totals[row["product"]] += int(row["amount"])

best = max(totals.items(), key=lambda kv: kv[1])
print("最畅销：", best[0], best[1])
```
:::

:::quiz[🧠 小测 3-3]
**1. `defaultdict(int)` 的好处是什么？**
- [x] 不存在的键会自动以 0 作为默认值，可以直接累加
- [ ] 自动帮数据排序
- [ ] 自动把字符串转成整数

**2. 要读取文件夹里所有 `sales-*.csv`，应该用哪一句？**
- [x] `sorted(folder.glob("sales-*.csv"))`
- [ ] `folder.open("sales-*.csv")`
- [ ] `Path("sales-*.csv")`

**3. 找出字典中值最大的项目，哪个写法正确？**
- [x] `max(totals.items(), key=lambda kv: kv[1])`
- [ ] `totals.max()`
- [ ] `max(totals.keys())`
:::

## 3-4 日期与金额的处理

报表里的日期与金额，如果只用字符串处理，很容易出错：字符串比较会把 `"2026-10-01"` 排在 `"2026-2-01"` 前面；浮点数加总则可能出现 `0.30000000000000004` 这种尾巴。

**日期**请用 `datetime` 模块的 `date` 对象：

```python
from datetime import date, datetime

d1 = date.fromisoformat("2026-01-05")          # ISO 格式：YYYY-MM-DD
d2 = datetime.strptime("2026/02/14", "%Y/%m/%d").date()  # 自定义格式

print(d2 - d1)           # 相差几天
print((d2 - d1).days)
print(d1.strftime("%Y年%m月%d日"))
```

| 写法 | 用途 |
| --- | --- |
| `date.fromisoformat("2026-01-05")` | 把 `YYYY-MM-DD` 字符串转成日期 |
| `datetime.strptime(文本, 格式)` | 按指定格式解析日期 |
| `d.strftime("%Y-%m-%d")` | 把日期转成字符串 |
| `d2 - d1` | 两个日期的差距（`timedelta`） |

**金额**请用 `decimal` 模块的 `Decimal`，避免浮点数误差：

```python
from decimal import Decimal, ROUND_HALF_UP

price = Decimal("1234.567")
print(price.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))  # 1234.57

total = Decimal("0.1") + Decimal("0.2")
print(total)   # 0.3

print(0.1 + 0.2)  # 0.30000000000000004（浮点数的误差）
```

:::tip[💡 小技巧]
从 CSV 读到的金额是字符串，可以直接传给 `Decimal("123.45")`。不要先用 `float()` 转换，否则误差已经产生了。
:::

:::warning[⚠️ 常见错误]
`datetime.strptime` 的格式字符串大小写有区别：`%Y` 是四位数年份、`%m` 是月份、`%d` 是日。写成小写 `%y` 只会读两位数年份，`%M` 则是分钟。
:::

:::example[📝 例题 1：把日期排序]
**题目**：有一串日期字符串 `["2026-10-01", "2026-2-01", "2026-01-15"]`，请把它们转成 `date` 后从早到晚排序并打印出来。

**步骤**：

1. 用 `datetime.strptime(文本, "%Y-%m-%d")` 解析每个字符串（`%m`、`%d` 可以接受一位数）。
2. 用 `sorted()` 排序。
3. 用 `strftime("%Y-%m-%d")` 打印。

**解答**：

```python
from datetime import datetime

texts = ["2026-10-01", "2026-2-01", "2026-01-15"]
dates = [datetime.strptime(t, "%Y-%m-%d") for t in texts]

for d in sorted(dates):
    print(d.strftime("%Y-%m-%d"))
```
:::

:::example[📝 例题 2：正确计算含小数的金额]
**题目**：把三笔金额 `"19.99"`、`"0.01"`、`"5.50"` 加总，结果四舍五入到小数点后第二位。

**步骤**：

1. 把每个字符串转成 `Decimal`。
2. 用 `sum()` 加总。
3. 用 `quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)` 四舍五入。

**解答**：

```python
from decimal import Decimal, ROUND_HALF_UP

amounts = [Decimal(x) for x in ("19.99", "0.01", "5.50")]
total = sum(amounts)
print(total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
```
:::

:::try[🧪 试试看]
在自己电脑的 `data` 文件夹建立三个 CSV 小文件：`sales-2026-01.csv`、`sales-2026-02.csv`、`sales-2026-03.csv`，各放两三行数据，运行 3-3 节的合并程序，看看结果是否正确。
:::

:::challenge[🔥 挑战题]
写一个程序读取 `data/sales.xlsx`，计算每个产品每个月的总金额，并把结果写到 `output/monthly.xlsx`（字段：月份、产品、金额）。提示：用 `date.fromisoformat` 取出月份，或用字符串切片 `date_text[:7]`。
:::

:::key[🔑 名词卡]
**CSV**：以逗号分隔字段的纯文本表格格式。**`csv.DictReader` / `DictWriter`**：用字段名称读写 CSV 的类。**`newline=""`**：打开文件时要加，避免写出多余的空行。**`utf-8-sig`**：加上 BOM 的 UTF-8，让 Excel 正确显示中文。**`openpyxl`**：读写 `.xlsx` 的套件。**`data_only=True`**：读取公式计算后的结果。**`defaultdict`**：不存在的键自动有默认值的字典。**`Decimal`**：精确的小数类型。**`strptime` / `strftime`**：文本与日期的互相转换。
:::

:::quiz[🧠 小测 3-4]
**1. 为什么金额要用 `Decimal` 而不用 `float`？**
- [x] 浮点数可能出现小数误差
- [ ] `float` 不能做加法
- [ ] `Decimal` 比较好输入

**2. 要把 `"2026-01-05"` 转成 `date` 对象，哪一句最简单？**
- [x] `date.fromisoformat("2026-01-05")`
- [ ] `date("2026-01-05")`
- [ ] `"2026-01-05".date()`

**3. `datetime.strptime` 的 `%Y` 代表什么？**
- [x] 四位数年份
- [ ] 两位数年份
- [ ] 分钟
:::

:::exam[🏆 大测：第 3 章]
**1. 用 `csv.DictReader` 读 CSV，第一行（标题行）会变成什么？**
- [x] 每一行的键（字段名称）
- [ ] 第一条数据
- [ ] 被忽略的行

**2. 写出 CSV 时加上 `newline=""` 的目的是什么？**
- [x] 避免在 Windows 上多出空行
- [ ] 让文件变大
- [ ] 自动把逗号换成斜线

**3. 从 CSV 读到的 `row["amount"]` 要做加总，应该先做什么？**
- [x] 用 `int()` 或 `Decimal()` 转成数字
- [ ] 直接加，Python 会自动转换
- [ ] 用 `len()` 量长度

**4. `openpyxl.load_workbook(path, data_only=True)` 读到的是什么？**
- [x] 公式计算后的结果值
- [ ] 公式本身
- [ ] 只有第一张工作表的名称

**5. 哪个写法可以取得工作簿里的第一张工作表？**
- [x] `wb.active`
- [ ] `wb.first`
- [ ] `wb[0]`

**6. 关于 `dict.get(键, 默认值)` 的叙述，哪一项正确？**
- [x] 找不到键时返回默认值
- [ ] 找不到键时一定报错
- [ ] 会删除该键

**7. `defaultdict(int)` 中不存在的键，默认值是什么？**
- [x] 0
- [ ] None
- [ ] 空字符串

**8. 下列哪一个是 `Decimal` 的用途？**
- [x] 精确计算金额
- [ ] 生成随机数
- [ ] 读写 Excel

**9. `date.fromisoformat("2026-01-05")` 需要什么格式的字符串？**
- [x] YYYY-MM-DD
- [ ] DD/MM/YYYY
- [ ] 任何格式都可以

**10. 为什么日期要先转成 `date` 对象再排序？**
- [x] 字符串排序会把 `2026-10-01` 排在 `2026-2-01` 前面
- [ ] `date` 排序比较快
- [ ] 字符串不能排序
:::
