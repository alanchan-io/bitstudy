---
title: CSV and Excel Reports
order: 3
level: 2
minutes: 24
summary: 'Use csv and openpyxl to read spreadsheets, filter and merge them, handle dates and amounts properly, and write new reports.'
---

:::note[📌 Chapter overview]
The most common data in an office lives in tables: CSV and Excel. This chapter uses `csv` and `openpyxl` to read spreadsheets, pick out the rows that match a condition, merge several reports, handle dates and amounts correctly, and finally produce a new report automatically. `openpyxl` is an external package, so first install it with the method from the last chapter (Thonny → Tools → Manage packages).
:::

## 3-1 Reading and writing CSV files

**CSV (comma-separated values)** is the simplest way to store a table as plain text: each line is one record, with the fields separated by commas. Excel and Google Sheets can both open CSV, and reading and writing it with the `csv` module needs nothing installed.

Suppose `data/sales.csv` looks like this:

```text
date,product,amount
2026-01-05,Notebook,120
2026-01-06,Ballpoint pen,45
2026-01-07,Folder,60
```

Read it with `csv.DictReader`, and each row becomes a dictionary whose keys are the column names:

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"

with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["date"], row["product"], row["amount"])
```

To write a CSV, use `csv.DictWriter` and specify the field order:

```python
import csv
from pathlib import Path

rows = [
    {"date": "2026-01-05", "product": "Notebook", "amount": "120"},
    {"date": "2026-01-06", "product": "Ballpoint pen", "amount": "45"},
]

out = Path(__file__).parent / "output" / "summary.csv"
out.parent.mkdir(exist_ok=True)

with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "product", "amount"])
    writer.writeheader()
    writer.writerows(rows)
```

Two parameters matter when opening the file:

- **`newline=""`**: tells Python not to handle line breaks itself; otherwise a CSV written on Windows ends up with extra blank lines.
- **`encoding="utf-8-sig"`**: adds a BOM at the start of the file, so Excel on Windows does not show garbled characters when it opens the text.

:::tip[💡 Tip]
Before reading a CSV, open it once in Notepad or Excel and take a look: is the first row really the column names, and is the separator a comma (Excel in some regions uses a semicolon)?
:::

:::warning[⚠️ Common mistake]
Everything in a CSV is text. What `row["amount"]` gives you is the string `"120"`, so convert it with `int()` or `float()` before calculating — otherwise you end up concatenating strings.
:::

:::example[📝 Example 1: Count how many rows there are]
**Task**: Read `data/sales.csv` and print the total number of data rows (not counting the header row).

**Steps**:

1. Read the file with `csv.DictReader`.
2. Count the rows with `sum(1 for _ in reader)`.
3. Print the result.

**Answer**:

```python
import csv
from pathlib import Path

path = Path(__file__).parent / "data" / "sales.csv"
with path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    count = sum(1 for _ in reader)

print("Data rows:", count)
```
:::

:::example[📝 Example 2: Write only the rows with an amount over 100]
**Task**: Filter `sales.csv` for rows whose `amount` is greater than 100 and write them to `output/over100.csv`.

**Steps**:

1. Read all rows with `DictReader`.
2. Use a list comprehension to pick the rows where `int(row["amount"]) > 100`.
3. Write them to the new file with `DictWriter`.

**Answer**:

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

print("Wrote", len(big), "rows")
```
:::

:::quiz[🧠 Quiz 3-1]
**1. When you read with `csv.DictReader`, what does each row become?**
- [x] A dictionary whose keys are the column names
- [ ] An integer
- [ ] A piece of HTML

**2. Why open a CSV with `encoding="utf-8-sig"`?**
- [x] So Excel on Windows shows the text without garbled characters
- [ ] To make the file smaller
- [ ] To make reading faster

**3. What is `row["amount"]` when it comes from a CSV?**
- [x] A string; convert it to a number before calculating
- [ ] Always an integer
- [ ] A float
:::

## 3-2 Reading and writing Excel with openpyxl

CSV is convenient, but a real Excel file (`.xlsx`) can have several worksheets, formatting, formulas and even charts. To read and write `.xlsx`, use the `openpyxl` package:

```python
from pathlib import Path
from openpyxl import load_workbook

path = Path(__file__).parent / "data" / "sales.xlsx"
wb = load_workbook(path, data_only=True)
ws = wb.active

print("Sheets:", wb.sheetnames)
print("Size:", ws.max_row, "rows ×", ws.max_column, "columns")

for row in ws.iter_rows(min_row=2, values_only=True):
    date, product, amount = row
    print(date, product, amount)
```

Key points:

- `load_workbook(path, data_only=True)` reads the **results after formulas are calculated**, not the formulas themselves. If the file has not been saved by Excel, the result of a formula may be `None`.
- `wb.active` is the worksheet that opens by default; other worksheets are obtained with `wb["Sheet name"]`.
- `ws.iter_rows(min_row=2, values_only=True)` starts from row 2 (skipping the header) and returns the **value** of each cell.

Writing an Excel file:

```python
from pathlib import Path
from openpyxl import Workbook

wb = Workbook()
ws = wb.active
ws.title = "Summary"

ws.append(["Date", "Product", "Amount"])
ws.append(["2026-01-05", "Notebook", 120])
ws.append(["2026-01-06", "Ballpoint pen", 45])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb.save(out)
print("Saved:", out.name)
```

To read a single cell on its own, use `ws["C2"].value`, or `ws.cell(row=2, column=3).value`.

:::tip[💡 Tip]
`openpyxl` does not evaluate Excel formulas. If you need the result of a formula, open the file in Excel and save it once, then read it with `data_only=True`.
:::

:::warning[⚠️ Common mistake]
After opening a file with `load_workbook()`, do not leave the same file open in Excel while you run Python, or `wb.save()` may fail because the file is locked.
:::

:::example[📝 Example 1: Print every row of an Excel sheet]
**Task**: Read the first worksheet of `data/sales.xlsx` and, starting from row 2, print the date, product and amount of each row.

**Steps**:

1. Open the workbook with `load_workbook(path, data_only=True)`.
2. Get the first worksheet with `wb.active`.
3. Work through the rows with `iter_rows(min_row=2, values_only=True)` and print them.

**Answer**:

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

:::example[📝 Example 2: Write the total to a new worksheet]
**Task**: Add up the amounts in `sales.xlsx` and write the result to a worksheet called `Summary` in `report.xlsx`, with two entries: “Total amount” and the summed value.

**Steps**:

1. Read the source workbook and go through every row after row 2.
2. Convert `amount` with `float()` and add it to the total.
3. Create a new `Workbook`, set `ws.title = "Summary"`, append two rows and save.

**Answer**:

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
ws_out.append(["Item", "Value"])
ws_out.append(["Total amount", total])

out = Path(__file__).parent / "output" / "report.xlsx"
out.parent.mkdir(exist_ok=True)
wb_out.save(out)
print("Total amount:", total)
```
:::

:::quiz[🧠 Quiz 3-2]
**1. What does `data_only=True` in `load_workbook(path, data_only=True)` mean?**
- [x] Read the results after formulas are calculated
- [ ] Read only the first worksheet
- [ ] Open read-only; saving is not allowed

**2. Which line reads row by row starting from row 2 (skipping the header)?**
- [x] `ws.iter_rows(min_row=2, values_only=True)`
- [ ] `ws.iter_rows(max_row=2)`
- [ ] `ws.cell(2)`

**3. Which is the correct way to read the value of a single cell?**
- [x] `ws["C2"].value`
- [ ] `ws.C2.value`
- [ ] `ws.value("C2")`
:::

## 3-3 Filtering, merging and summing

In real work, reports are usually **one file per month**: `sales-2026-01.csv`, `sales-2026-02.csv`, and so on. To work out the figures for the whole year, you need to merge them.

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
    print(f"{product}: {total}")
```

The benefit of `defaultdict(int)` is that when a product is seen for the first time its default value is 0, so you can use `+=` straight away without first writing “if it is not there yet, set it to 0”.

Next, write the merged result out as a new CSV:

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

print("Written:", out.name)
```

If the files you want to merge are Excel files, just replace `csv.DictReader` with `iter_rows` from `load_workbook`:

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

:::tip[💡 Tip]
Print the file names from `sorted(folder.glob(...))` first, to confirm that the files you are reading are exactly the ones you want before you start merging.
:::

:::warning[⚠️ Common mistake]
Do not assume every file has its columns in the same order. Before using `csv.DictReader` (which looks values up by column name) or `row[1]` on an Excel row, it is best to open the file and confirm where the columns are.
:::

:::example[📝 Example 1: Sum only the given months]
**Task**: Read only `sales-2026-01.csv` and `sales-2026-02.csv`, and print the total amount for those two months.

**Steps**:

1. Make a list of the two file names.
2. Add up `int(row["amount"])` row by row with `DictReader`.
3. Print the sum.

**Answer**:

```python
import csv
from pathlib import Path

folder = Path(__file__).parent / "data"
total = 0

for name in ("sales-2026-01.csv", "sales-2026-02.csv"):
    with (folder / name).open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            total += int(row["amount"])

print("Two-month total:", total)
```
:::

:::example[📝 Example 2: Find the best-selling product]
**Task**: Use `defaultdict` to total the amount for each product, then print the one with the highest amount.

**Steps**:

1. Read every `sales-*.csv` and accumulate with `totals[name] += amount`.
2. Find the maximum with `max(totals.items(), key=lambda kv: kv[1])`.

**Answer**:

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
print("Best seller:", best[0], best[1])
```
:::

:::quiz[🧠 Quiz 3-3]
**1. What is the benefit of `defaultdict(int)`?**
- [x] A missing key automatically defaults to 0, so you can add straight away
- [ ] It sorts the data for you
- [ ] It converts strings to integers automatically

**2. Which line reads every `sales-*.csv` in a folder?**
- [x] `sorted(folder.glob("sales-*.csv"))`
- [ ] `folder.open("sales-*.csv")`
- [ ] `Path("sales-*.csv")`

**3. Which is the correct way to find the item with the largest value in a dictionary?**
- [x] `max(totals.items(), key=lambda kv: kv[1])`
- [ ] `totals.max()`
- [ ] `max(totals.keys())`
:::

## 3-4 Handling dates and amounts

If the dates and amounts in a report are handled only as strings, it is easy to go wrong: string comparison puts `"2026-10-01"` before `"2026-2-01"`, and adding up floats can leave a tail like `0.30000000000000004`.

For **dates**, use `date` objects from the `datetime` module:

```python
from datetime import date, datetime

d1 = date.fromisoformat("2026-01-05")          # ISO format: YYYY-MM-DD
d2 = datetime.strptime("2026/02/14", "%Y/%m/%d").date()  # custom format

print(d2 - d1)           # how many days apart
print((d2 - d1).days)
print(d1.strftime("%Y-%m-%d"))
```

| Code | Purpose |
| --- | --- |
| `date.fromisoformat("2026-01-05")` | Turn a `YYYY-MM-DD` string into a date |
| `datetime.strptime(text, format)` | Parse a date according to the given format |
| `d.strftime("%Y-%m-%d")` | Turn a date into a string |
| `d2 - d1` | The difference between two dates (a `timedelta`) |

For **amounts**, use `Decimal` from the `decimal` module to avoid floating-point errors:

```python
from decimal import Decimal, ROUND_HALF_UP

price = Decimal("1234.567")
print(price.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))  # 1234.57

total = Decimal("0.1") + Decimal("0.2")
print(total)   # 0.3

print(0.1 + 0.2)  # 0.30000000000000004 (floating-point error)
```

:::tip[💡 Tip]
An amount read from a CSV is a string, and you can pass it straight to `Decimal("123.45")`. Do not convert it with `float()` first, or the error is already there.
:::

:::warning[⚠️ Common mistake]
The format string of `datetime.strptime` is case-sensitive: `%Y` is a four-digit year, `%m` is the month and `%d` is the day. Lowercase `%y` reads only a two-digit year, and `%M` is minutes.
:::

:::example[📝 Example 1: Sort dates]
**Task**: Given the list of date strings `["2026-10-01", "2026-2-01", "2026-01-15"]`, convert them to `date` objects, sort them from earliest to latest and print them.

**Steps**:

1. Parse each string with `datetime.strptime(text, "%Y-%m-%d")` (`%m` and `%d` accept a single digit).
2. Sort with `sorted()`.
3. Print with `strftime("%Y-%m-%d")`.

**Answer**:

```python
from datetime import datetime

texts = ["2026-10-01", "2026-2-01", "2026-01-15"]
dates = [datetime.strptime(t, "%Y-%m-%d") for t in texts]

for d in sorted(dates):
    print(d.strftime("%Y-%m-%d"))
```
:::

:::example[📝 Example 2: Add amounts with decimals correctly]
**Task**: Add the three amounts `"19.99"`, `"0.01"` and `"5.50"`, and round the result to two decimal places.

**Steps**:

1. Convert each string to `Decimal`.
2. Add them with `sum()`.
3. Round with `quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)`.

**Answer**:

```python
from decimal import Decimal, ROUND_HALF_UP

amounts = [Decimal(x) for x in ("19.99", "0.01", "5.50")]
total = sum(amounts)
print(total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
```
:::

:::try[🧪 Try it]
Create three small CSV files in the `data` folder on your own computer — `sales-2026-01.csv`, `sales-2026-02.csv` and `sales-2026-03.csv` — put two or three rows of data in each, and run the merge program from section 3-3 to see whether the result is correct.
:::

:::challenge[🔥 Challenge]
Write a program that reads `data/sales.xlsx`, calculates the total amount for each product in each month, and writes the result to `output/monthly.xlsx` (columns: Month, Product, Amount). Hint: get the month with `date.fromisoformat`, or with the string slice `date_text[:7]`.
:::

:::key[🔑 Key terms]
**CSV**: a plain-text table format with fields separated by commas. **`csv.DictReader` / `DictWriter`**: classes that read and write CSV using column names. **`newline=""`**: add it when opening the file to avoid writing extra blank lines. **`utf-8-sig`**: UTF-8 with a BOM, so Excel displays text correctly. **`openpyxl`**: the package for reading and writing `.xlsx`. **`data_only=True`**: read the results after formulas are calculated. **`defaultdict`**: a dictionary whose missing keys automatically get a default value. **`Decimal`**: an exact decimal type. **`strptime` / `strftime`**: convert between text and dates.
:::

:::quiz[🧠 Quiz 3-4]
**1. Why use `Decimal` for amounts instead of `float`?**
- [x] Floating-point numbers can have small rounding errors
- [ ] `float` cannot do addition
- [ ] `Decimal` is easier to type

**2. Which is the simplest way to turn `"2026-01-05"` into a `date` object?**
- [x] `date.fromisoformat("2026-01-05")`
- [ ] `date("2026-01-05")`
- [ ] `"2026-01-05".date()`

**3. What does `%Y` mean in `datetime.strptime`?**
- [x] A four-digit year
- [ ] A two-digit year
- [ ] Minutes
:::

:::exam[🏆 Chapter 3 test]
**1. When you read a CSV with `csv.DictReader`, what does the first row (the header row) become?**
- [x] The keys (column names) for each row
- [ ] The first record
- [ ] A row that is ignored

**2. What is the purpose of adding `newline=""` when writing a CSV?**
- [x] To avoid extra blank lines on Windows
- [ ] To make the file bigger
- [ ] To replace commas with slashes automatically

**3. What should you do first before adding up `row["amount"]` read from a CSV?**
- [x] Convert it to a number with `int()` or `Decimal()`
- [ ] Add it directly; Python converts it for you
- [ ] Measure its length with `len()`

**4. What does `openpyxl.load_workbook(path, data_only=True)` read?**
- [x] The result values after formulas are calculated
- [ ] The formulas themselves
- [ ] Only the name of the first worksheet

**5. Which expression gets the first worksheet in a workbook?**
- [x] `wb.active`
- [ ] `wb.first`
- [ ] `wb[0]`

**6. Which statement about `dict.get(key, default)` is correct?**
- [x] It returns the default when the key is not found
- [ ] It always raises an error when the key is not found
- [ ] It deletes the key

**7. What is the default value for a missing key in `defaultdict(int)`?**
- [x] 0
- [ ] None
- [ ] An empty string

**8. Which of the following is a use for `Decimal`?**
- [x] Calculating amounts exactly
- [ ] Generating random numbers
- [ ] Reading and writing Excel

**9. What format of string does `date.fromisoformat("2026-01-05")` need?**
- [x] YYYY-MM-DD
- [ ] DD/MM/YYYY
- [ ] Any format works

**10. Why convert dates to `date` objects before sorting?**
- [x] String sorting puts `2026-10-01` before `2026-2-01`
- [ ] Sorting `date` objects is faster
- [ ] Strings cannot be sorted
:::
