---
title: CSV 與 Excel 報表
order: 3
level: 2
minutes: 24
summary: '用 csv 與 openpyxl 讀取試算表、篩選合併、處理日期與金額，寫出新的報表。'
---

:::note[📌 本章重點]
辦公室裡最常見的資料就是表格：CSV 與 Excel。這一章用 `csv` 與 `openpyxl` 讀取試算表、挑出符合條件的列、合併多份報表、正確處理日期與金額，最後自動產生一份新的報表。`openpyxl` 是外部套件，請先用上一章的方法（Thonny「工具 → 管理套件」）安裝。
:::

## 3-1 CSV 檔案讀寫

**CSV（comma-separated values）** 是把表格存成純文字的最簡單格式：每一列是一筆資料，欄位之間用逗號分隔。Excel 與 Google 試算表都能開啟 CSV，用 `csv` 模組讀寫它也不需要安裝任何東西。

假設 `data/sales.csv` 長這樣：

```text
date,product,amount
2026-01-05,筆記本,120
2026-01-06,原子筆,45
2026-01-07,資料夾,60
```

用 `csv.DictReader` 讀取，每一列都變成一個字典，欄位名稱就是鍵：

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"

with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["date"], row["product"], row["amount"])
```

寫出 CSV 時，用 `csv.DictWriter` 指定欄位順序：

```python
import csv
from pathlib import Path

rows = [
    {"date": "2026-01-05", "product": "筆記本", "amount": "120"},
    {"date": "2026-01-06", "product": "原子筆", "amount": "45"},
]

out = Path(__file__).parent / "output" / "summary.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "product", "amount"])
    writer.writeheader()
    writer.writerows(rows)
```

開檔時的兩個參數很重要：

- **`newline=""`**：告訴 Python 不要自己處理換行符號，否則 Windows 上寫出的 CSV 會多出空白行。
- **`encoding="utf-8-sig"`**：檔頭加上 BOM，讓 Windows 的 Excel 開啟中文時不會變亂碼。

:::tip[💡 小技巧]
讀取 CSV 前，先用記事本或 Excel 打開看一眼：確認第一列是不是欄位名稱、分隔符號是不是逗號（有些地區的 Excel 用分號）。
:::

:::warning[⚠️ 常見錯誤]
CSV 的內容全都是文字。`row["amount"]` 拿到的是字串 `"120"`，要計算前記得用 `int()` 或 `float()` 轉換，不然會變成字串相加。
:::

:::example[📝 例題 1：統計共有幾筆資料]
**題目**：讀取 `data/sales.csv`，印出資料的總列數（不含標題列）。

**步驟**：

1. 用 `csv.DictReader` 讀取檔案。
2. 用 `sum(1 for _ in reader)` 計算列數。
3. 印出結果。

**解答**：

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"
with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    count = sum(1 for _ in reader)

print("資料列數：", count)
```
:::

:::example[📝 例題 2：只寫出金額大於 100 的列]
**題目**：從 `sales.csv` 篩選出 `amount` 大於 100 的資料，寫到 `output/over100.csv`。

**步驟**：

1. 用 `DictReader` 讀入所有列。
2. 用串列推導式挑出 `int(row["amount"]) > 100` 的列。
3. 用 `DictWriter` 寫到新檔案。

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

print("寫出", len(big), "列")
```
:::

:::quiz[🧠 小測 3-1]
**1. 用 `csv.DictReader` 讀取時，每一列會變成什麼？**
- [x] 一個以欄位名稱為鍵的字典
- [ ] 一個整數
- [ ] 一段 HTML

**2. 為什麼要用 `encoding="utf-8-sig"` 開啟 CSV？**
- [x] 讓 Windows 的 Excel 開啟中文時不會亂碼
- [ ] 讓檔案變小
- [ ] 加快讀取速度

**3. `row["amount"]` 從 CSV 讀到的是什麼？**
- [x] 字串，計算前要轉成數字
- [ ] 一定是整數
- [ ] 浮點數
:::

## 3-2 用 openpyxl 讀寫 Excel

CSV 很方便，但真正的 Excel 檔（`.xlsx`）可以有多個工作表、格式、公式，甚至圖表。要讀寫 `.xlsx`，用 `openpyxl` 這個套件：

```python
from pathlib import Path
from openpyxl import load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb = load_workbook(path, data_only=True)
ws = wb.active

print("工作表：", wb.sheetnames)
print("大小：", ws.max_row, "列 ×", ws.max_column, "欄")

for row in ws.iter_rows(min_row=2, values_only=True):
    date, product, amount = row
    print(date, product, amount)
```

重點說明：

- `load_workbook(path, data_only=True)` 會讀取**公式計算後的結果**，而不是公式本身。如果檔案沒有被 Excel 儲存過，公式的結果可能是 `None`。
- `wb.active` 是預設開啟的那一張工作表；其他工作表用 `wb["工作表名稱"]` 取得。
- `ws.iter_rows(min_row=2, values_only=True)` 從第 2 列開始（跳過標題），回傳每一格的**值**。

寫出 Excel 檔：

```python
from pathlib import Path
from openpyxl import Workbook

wb = Workbook()
ws = wb.active
ws.title = "Summary"

ws.append(["日期", "產品", "金額"])
ws.append(["2026-01-05", "筆記本", 120])
ws.append(["2026-01-06", "原子筆", 45])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb.save(out)
print("已儲存：", out.name)
```

單獨讀取某一格可以用 `ws["C2"].value`，或 `ws.cell(row=2, column=3).value`。

:::tip[💡 小技巧]
`openpyxl` 不會執行 Excel 的公式。如果要用公式的結果，請先在 Excel 開啟並儲存一次，再用 `data_only=True` 讀取。
:::

:::warning[⚠️ 常見錯誤]
用 `load_workbook()` 開啟檔案之後，不要讓 Excel 同時開著同一個檔案再執行 Python，否則 `wb.save()` 可能失敗（檔案被鎖住）。
:::

:::example[📝 例題 1：讀出 Excel 的每一列]
**題目**：讀取 `data/sales.xlsx` 的第一張工作表，從第 2 列開始印出每一列的日期、產品與金額。

**步驟**：

1. 用 `load_workbook(path, data_only=True)` 開啟活頁簿。
2. 用 `wb.active` 取得第一張工作表。
3. 用 `iter_rows(min_row=2, values_only=True)` 逐列處理並印出。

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

:::example[📝 例題 2：把總計寫到新工作表]
**題目**：把 `sales.xlsx` 的金額加總，寫到 `report.xlsx` 一個名為 `Summary` 的工作表，內容為「總金額」與加總值。

**步驟**：

1. 讀取來源活頁簿，走過第 2 列之後的每一列。
2. 把 `amount` 用 `float()` 轉換後加總。
3. 建立新的 `Workbook`，`ws.title = "Summary"`，寫入兩列資料後儲存。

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
ws_out.append(["項目", "數值"])
ws_out.append(["總金額", total])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb_out.save(out)
print("總金額：", total)
```
:::

:::quiz[🧠 小測 3-2]
**1. `load_workbook(path, data_only=True)` 的 `data_only=True` 代表什麼？**
- [x] 讀取公式計算後的結果值
- [ ] 只讀取第一張工作表
- [ ] 唯讀開啟，不能儲存

**2. 要從第 2 列開始（跳過標題）逐列讀取，應該用哪一句？**
- [x] `ws.iter_rows(min_row=2, values_only=True)`
- [ ] `ws.iter_rows(max_row=2)`
- [ ] `ws.cell(2)`

**3. 讀取單一格的值，哪個寫法正確？**
- [x] `ws["C2"].value`
- [ ] `ws.C2.value`
- [ ] `ws.value("C2")`
:::

## 3-3 篩選、合併與加總

實際工作中，報表通常是**一個月一個檔案**：`sales-2026-01.csv`、`sales-2026-02.csv`……。要算出整年的數字，就要把它們合併起來。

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

`defaultdict(int)` 的好處是：第一次遇到某個產品時，它的預設值是 0，可以直接 `+=`，不必先寫「如果沒有就設成 0」。

接著把合併結果寫成一份新的 CSV：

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

print("已寫出：", out.name)
```

如果要合併的是 Excel 檔，把 `csv.DictReader` 換成 `load_workbook` 的 `iter_rows` 即可：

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
先把 `sorted(folder.glob(...))` 的檔名印出來看看，確認讀到的檔案正是你要的那幾個，再開始合併。
:::

:::warning[⚠️ 常見錯誤]
不要假設每個檔案的欄位順序都一樣。用 `csv.DictReader`（以欄位名稱取值）或 Excel 的 `row[1]` 之前，最好先打開檔案確認欄位位置。
:::

:::example[📝 例題 1：只加總指定月份]
**題目**：只讀 `sales-2026-01.csv` 與 `sales-2026-02.csv`，印出這兩個月的總金額。

**步驟**：

1. 建立兩個檔案名稱的清單。
2. 用 `DictReader` 逐列加總 `int(row["amount"])`。
3. 印出總和。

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

print("兩個月合計：", total)
```
:::

:::example[📝 例題 2：標出最暢銷的產品]
**題目**：用 `defaultdict` 統計每個產品的總金額，印出金額最高的那一個。

**步驟**：

1. 讀入所有 `sales-*.csv`，用 `totals[名稱] += 金額` 累加。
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
print("最暢銷：", best[0], best[1])
```
:::

:::quiz[🧠 小測 3-3]
**1. `defaultdict(int)` 的好處是什麼？**
- [x] 不存在的鍵會自動以 0 作為預設值，可以直接累加
- [ ] 自動幫資料排序
- [ ] 自動把字串轉成整數

**2. 要讀取資料夾裡所有 `sales-*.csv`，應該用哪一句？**
- [x] `sorted(folder.glob("sales-*.csv"))`
- [ ] `folder.open("sales-*.csv")`
- [ ] `Path("sales-*.csv")`

**3. 找出字典中值最大的項目，哪個寫法正確？**
- [x] `max(totals.items(), key=lambda kv: kv[1])`
- [ ] `totals.max()`
- [ ] `max(totals.keys())`
:::

## 3-4 日期與金額的處理

報表裡的日期與金額，如果只用字串處理，很容易出錯：字串比較會把 `"2026-10-01"` 排在 `"2026-2-01"` 前面；浮點數加總則可能出現 `0.30000000000000004` 這種尾巴。

**日期**請用 `datetime` 模組的 `date` 物件：

```python
from datetime import date, datetime

d1 = date.fromisoformat("2026-01-05")          # ISO 格式：YYYY-MM-DD
d2 = datetime.strptime("2026/02/14", "%Y/%m/%d").date()  # 自訂格式

print(d2 - d1)           # 相差幾天
print((d2 - d1).days)
print(d1.strftime("%Y年%m月%d日"))
```

| 寫法 | 用途 |
| --- | --- |
| `date.fromisoformat("2026-01-05")` | 把 `YYYY-MM-DD` 字串轉成日期 |
| `datetime.strptime(文字, 格式)` | 依指定格式解析日期 |
| `d.strftime("%Y-%m-%d")` | 把日期轉成字串 |
| `d2 - d1` | 兩個日期的差距（`timedelta`） |

**金額**請用 `decimal` 模組的 `Decimal`，避免浮點數誤差：

```python
from decimal import Decimal, ROUND_HALF_UP

price = Decimal("1234.567")
print(price.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))  # 1234.57

total = Decimal("0.1") + Decimal("0.2")
print(total)   # 0.3

print(0.1 + 0.2)  # 0.30000000000000004（浮點數的誤差）
```

:::tip[💡 小技巧]
從 CSV 讀到的金額是字串，可以直接傳給 `Decimal("123.45")`。不要先用 `float()` 轉換，否則誤差已經產生了。
:::

:::warning[⚠️ 常見錯誤]
`datetime.strptime` 的格式字串大小寫有差別：`%Y` 是四位數年份、`%m` 是月份、`%d` 是日。寫成小寫 `%y` 只會讀兩位數年份，`%M` 則是分鐘。
:::

:::example[📝 例題 1：把日期排序]
**題目**：有一串日期字串 `["2026-10-01", "2026-2-01", "2026-01-15"]`，請把它們轉成 `date` 後由早到晚排序並印出。

**步驟**：

1. 用 `datetime.strptime(文字, "%Y-%m-%d")` 解析每個字串（`%m`、`%d` 可以接受一位數）。
2. 用 `sorted()` 排序。
3. 用 `strftime("%Y-%m-%d")` 印出。

**解答**：

```python
from datetime import datetime

texts = ["2026-10-01", "2026-2-01", "2026-01-15"]
dates = [datetime.strptime(t, "%Y-%m-%d") for t in texts]

for d in sorted(dates):
    print(d.strftime("%Y-%m-%d"))
```
:::

:::example[📝 例題 2：正確計算含小數的金額]
**題目**：把三筆金額 `"19.99"`、`"0.01"`、`"5.50"` 加總，結果四捨五入到小數第二位。

**步驟**：

1. 把每個字串轉成 `Decimal`。
2. 用 `sum()` 加總。
3. 用 `quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)` 四捨五入。

**解答**：

```python
from decimal import Decimal, ROUND_HALF_UP

amounts = [Decimal(x) for x in ("19.99", "0.01", "5.50")]
total = sum(amounts)
print(total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
```
:::

:::try[🧪 試試看]
在自己電腦的 `data` 資料夾建立三個小 CSV：`sales-2026-01.csv`、`sales-2026-02.csv`、`sales-2026-03.csv`，各放兩三列資料，執行 3-3 節的合併程式，看看結果是否正確。
:::

:::challenge[🔥 挑戰題]
寫一個程式讀取 `data/sales.xlsx`，計算每個產品每個月的總金額，並把結果寫到 `output/monthly.xlsx`（欄位：月份、產品、金額）。提示：用 `date.fromisoformat` 取出月份，或用字串切片 `date_text[:7]`。
:::

:::key[🔑 名詞卡]
**CSV**：以逗號分隔欄位的純文字表格格式。**`csv.DictReader` / `DictWriter`**：用欄位名稱讀寫 CSV 的類別。**`newline=""`**：開檔時要加，避免寫出多餘的空白行。**`utf-8-sig`**：加上 BOM 的 UTF-8，讓 Excel 正確顯示中文。**`openpyxl`**：讀寫 `.xlsx` 的套件。**`data_only=True`**：讀公式計算後的結果。**`defaultdict`**：不存在的鍵自動有預設值的字典。**`Decimal`**：精確的小數型別。**`strptime` / `strftime`**：文字與日期的互轉。
:::

:::quiz[🧠 小測 3-4]
**1. 為什麼金額要用 `Decimal` 而不用 `float`？**
- [x] 浮點數可能出現小數誤差
- [ ] `float` 不能做加法
- [ ] `Decimal` 比較好打

**2. 要把 `"2026-01-05"` 轉成 `date` 物件，哪一句最簡單？**
- [x] `date.fromisoformat("2026-01-05")`
- [ ] `date("2026-01-05")`
- [ ] `"2026-01-05".date()`

**3. `datetime.strptime` 的 `%Y` 代表什麼？**
- [x] 四位數的年份
- [ ] 兩位數的年份
- [ ] 分鐘
:::

:::exam[🏆 大測：第 3 章]
**1. 用 `csv.DictReader` 讀 CSV，第一列（標題列）會變成什麼？**
- [x] 每一列的鍵（欄位名稱）
- [ ] 第一筆資料
- [ ] 被忽略的列

**2. 寫出 CSV 時加上 `newline=""` 的目的是什麼？**
- [x] 避免 Windows 上多出空白行
- [ ] 讓檔案變大
- [ ] 自動把逗號換成斜線

**3. 從 CSV 讀到的 `row["amount"]` 要做加總，應該先做什麼？**
- [x] 用 `int()` 或 `Decimal()` 轉成數字
- [ ] 直接加，Python 會自動轉
- [ ] 用 `len()` 量長度

**4. `openpyxl.load_workbook(path, data_only=True)` 讀到的是什麼？**
- [x] 公式計算後的結果值
- [ ] 公式本身
- [ ] 只有第一張工作表的名稱

**5. 哪個寫法可以取得活頁簿裡的第一張工作表？**
- [x] `wb.active`
- [ ] `wb.first`
- [ ] `wb[0]`

**6. 關於 `dict.get(鍵, 預設值)` 的敘述，哪一項正確？**
- [x] 找不到鍵時回傳預設值
- [ ] 找不到鍵時一定報錯
- [ ] 會刪除該鍵

**7. `defaultdict(int)` 中不存在的鍵，預設值是什麼？**
- [x] 0
- [ ] None
- [ ] 空字串

**8. 下列哪一個是 `Decimal` 的用途？**
- [x] 精確計算金額
- [ ] 產生亂數
- [ ] 讀寫 Excel

**9. `date.fromisoformat("2026-01-05")` 需要什麼格式的字串？**
- [x] YYYY-MM-DD
- [ ] DD/MM/YYYY
- [ ] 任何格式都可以

**10. 為什麼日期要先轉成 `date` 物件再排序？**
- [x] 字串排序會把 `2026-10-01` 排在 `2026-2-01` 前面
- [ ] `date` 排序比較快
- [ ] 字串不能排序
:::
