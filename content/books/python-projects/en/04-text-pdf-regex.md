---
title: Text, PDFs and Regular Expressions
order: 4
level: 2
minutes: 24
summary: 'Clean up text and extract data with re and collections, then pull key fields out of PDFs with pypdf.'
---

:::note[📌 Chapter overview]
A lot of data is not a table but a long stretch of text: logs, emails, PDF invoices. This chapter teaches you to clean up strings, find patterns with regular expressions, count with `collections`, and finally read the text inside a PDF with `pypdf`. `pypdf` is an external package, so first install it with Thonny → Tools → Manage packages.
:::

## 4-1 Cleaning strings and collections

Raw text is usually messy: leading and trailing whitespace, inconsistent capitalisation, extra blank lines. Before you clean it, get to know a few common string methods:

```python
text = "  Hello,   World!  "

print(repr(text.strip()))          # remove leading and trailing whitespace
print(text.strip().split())        # split on whitespace into a list
print("-".join(["a", "b", "c"]))   # join with a separator
print("Data Analysis".lower())     # all lowercase
print("data.csv".endswith(".csv")) # does it end with this string?
```

The most common way to turn a list of text into clean data is a list comprehension plus `strip()`:

```python
lines = ["  apple ", "Banana", "", "  ", "cherry "]
clean = [line.strip().lower() for line in lines if line.strip()]
print(clean)   # ['apple', 'banana', 'cherry']
```

Next, two handy helpers from the `collections` module:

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

- **`Counter`**: counts how many times each thing appears; `most_common(n)` gives you the top n straight away.
- **`defaultdict(list)`**: automatically creates an empty list for a missing key, which is especially convenient when grouping.

:::tip[💡 Tip]
Before comparing text, apply `strip().lower()` (or `casefold()`). `"Apple"` and `" apple "` are really the same thing.
:::

:::warning[⚠️ Common mistake]
`split()` with no argument splits on runs of whitespace and automatically strips the whitespace at both ends; `split(" ")` only recognises a single space, so consecutive spaces produce empty strings. In most cases, just use `split()`.
:::

:::example[📝 Example 1: Count how many times each word appears]
**Task**: Given a sentence, print the 3 most frequent words (ignoring case and punctuation).

**Steps**:

1. Lowercase the string and remove the punctuation at the end of the sentence.
2. Split it into a list of words with `split()`.
3. Hand it to `Counter` and print `most_common(3)`.

**Answer**:

```python
from collections import Counter

sentence = "The cat and the hat."
words = sentence.lower().replace(".", "").split()
counts = Counter(words)
print(counts.most_common(3))
```
:::

:::example[📝 Example 2: Clean phone numbers into one consistent format]
**Task**: Clean `" 0912-345-678 "` into the digits-only `0912345678`.

**Steps**:

1. Use `strip()` to remove the whitespace at both ends.
2. Go through each character and keep only the ones for which `isdigit()` is true.
3. Join them with `join`.

**Answer**:

```python
raw = " 0912-345-678 "
digits = "".join(ch for ch in raw.strip() if ch.isdigit())
print(digits)   # 0912345678
```
:::

:::quiz[🧠 Quiz 4-1]
**1. What does `text.strip()` do?**
- [x] Removes the whitespace at the start and end of the string
- [ ] Converts the whole string to uppercase
- [ ] Splits the string into a list

**2. What does `Counter(words).most_common(3)` return?**
- [x] The 3 most frequent items
- [ ] The first 3 letters
- [ ] All the words

**3. What does `defaultdict(list)` do when it meets a key that does not exist?**
- [x] Automatically creates an empty list
- [ ] Returns None
- [ ] Raises an error
:::

## 4-2 Getting started with regular expressions

When you want to find strings that match a pattern inside a long stretch of text, a regular expression (regex) is the most powerful tool. Python uses the built-in `re` module:

```python
import re

text = "Order A-102 amount 1200 yuan; order B-205 amount 300 yuan"

print(re.findall(r"[A-Z]-\d{3}", text))   # ['A-102', 'B-205']

m = re.search(r"amount (\d+) yuan", text)
print(m.group(1))                          # 1200
```

Common pattern syntax:

| Pattern | Meaning | Example |
| --- | --- | --- |
| `.` | Any single character | `a.c` matches `abc` |
| `\d` | One digit | `\d{3}` is three digits |
| `\w` | A letter, digit or underscore | `\w+` is a run of "word" characters |
| `\s` | Whitespace (including newlines) | `\s+` is one or more whitespace characters |
| `+` | The previous item appears 1 or more times | `\d+` a run of digits |
| `*` | The previous item appears 0 or more times | `a*` |
| `?` | The previous item is optional | `colou?r` |
| `[abc]` | Any one character inside the brackets | `[A-Z]` is an uppercase letter |
| `^`, `$` | Start of line, end of line | `^\d{3}` starts with a digit |
| `(...)` | A group, which you can get out with `group(1)` | `amount (\d+)` |
| `(?P<name>...)` | A named group, taken out with `group("name")` | `(?P<date>\d{4}-\d{2}-\d{2})` |

The four main functions of the `re` module:

```python
import re

text = "tom@example.com, not-an-email, amy@test.org"

print(re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text))
print(re.search(r"\d+", "abc123").group(0))
print(re.sub(r"\s+", " ", "a    b\t c"))     # collapse runs of whitespace into one

for m in re.finditer(r"(\w+)@(\w+)", text):
    print(m.group(1), m.group(2))
```

When you write a regular expression, use a **raw string** `r"..."`: `r"\d"` is a backslash followed by `d`. In an ordinary Python string `"\d"` also ends up as backslash + d, but `r"..."` keeps a backslash from being taken for an escape character by accident.

:::tip[💡 Tip]
If you are not sure a regular expression is right, paste your test string into an online tester (search for "regex tester"), check it piece by piece, then paste it back into your program.
:::

:::warning[⚠️ Common mistake]
`re.search()` stops at the first match; only `re.findall()` finds them all. `re.match()` only compares at the very start of the string, which is often not what you want.
:::

:::example[📝 Example 1: Find all email addresses]
**Task**: Find every email address in the text below (it does not have to be perfect, but it should catch the common formats).

**Steps**:

1. Use `re.findall` with the pattern `[\w.+-]+@[\w-]+(?:\.[\w-]+)+`.
2. Print the list you found.

**Answer**:

```python
import re

text = "Please email support@example.com or admin@example.org, thanks!"
emails = re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text)
print(emails)
```
:::

:::example[📝 Example 2: Pull out a date with named groups]
**Task**: From `"Report date: 2026-01-05"`, use `(?P<year>...)`, `(?P<month>...)` and `(?P<day>...)` to get the year, month and day.

**Steps**:

1. Use `re.search` with a pattern that has named groups.
2. Get each part with `group("year")`, `group("month")` and `group("day")`.

**Answer**:

```python
import re

text = "Report date: 2026-01-05"
m = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
print(m.group("year"), m.group("month"), m.group("day"))
```
:::

:::quiz[🧠 Quiz 4-2]
**1. What does `re.findall(r"\d+", "a1b22c333")` return?**
- [x] `['1', '22', '333']`
- [ ] `['a', 'b', 'c']`
- [ ] `'1'`

**2. Which expression gets the contents of the 1st parenthesised group?**
- [x] `m.group(1)`
- [ ] `m.group[1]`
- [ ] `m.groups(1)`

**3. Why use a raw string `r"..."` for regular expressions?**
- [x] To stop Python treating backslashes as escape characters
- [ ] It is faster
- [ ] Without `r` you cannot use `\d`
:::

## 4-3 In practice: extracting data from text

Combine string methods with regular expressions and a long stretch of text turns into usable data. The most typical example is a **log file**:

```python
import re
from collections import defaultdict

log = """2026-01-05 10:12:03 INFO user alice logged in
2026-01-05 10:15:44 WARNING user bob login failed
2026-01-05 10:20:01 INFO user alice logged out"""

pattern = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}) "
    r"(?P<level>\w+) user (?P<user>\w+) (?P<action>.+)$"
)

counts = defaultdict(int)
for line in log.splitlines():
    m = pattern.match(line)
    if m:
        counts[(m.group("level"), m.group("action"))] += 1

for key, n in counts.items():
    print(key, n)
```

`re.compile()` compiles the pattern once in advance, which is more efficient when you reuse it; `pattern.match(line)` only matches at the start of the line, which fits a "one record per line" format.

Next, write the extracted data out as a CSV:

```python
import csv
import re
from pathlib import Path

pattern = re.compile(r"(?P<code>[A-Z]-\d{3})\s+amount\s+(?P<amount>\d+)")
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

print("Total:", len(rows), "rows")
```

`m.groupdict()` turns the named groups straight into a dictionary, which is exactly what `csv.DictWriter` wants.

:::tip[💡 Tip]
When the text is large, first read it in with `read_text(encoding="utf-8")` and then handle it line by line with `splitlines()`; that is easier to debug than running one complicated regular expression over the whole document.
:::

:::warning[⚠️ Common mistake]
`re.match()` only matches at the start of a string. To search inside a whole piece of text, use `re.search()`; to match "the start of each line", use `pattern.match(line)` line by line.
:::

:::example[📝 Example 1: Collapse extra whitespace into a single space]
**Task**: Collapse all the runs of whitespace in `"Hello    World\t\tfrom   Python"` into a single space.

**Steps**:

1. Use `re.sub(r"\s+", " ", text)` to replace runs of whitespace (including tabs and newlines) with one space.
2. Use `strip()` to remove the whitespace at both ends.

**Answer**:

```python
import re

text = "Hello    World\t\tfrom   Python"
clean = re.sub(r"\s+", " ", text).strip()
print(clean)
```
:::

:::example[📝 Example 2: Extract every "date + amount"]
**Task**: From the three lines below, extract the date and the amount and store them as `[{"date": ..., "amount": ...}, ...]`.

```text
2026-01-05 amount 120
2026-01-06 amount 45
some other text
```

**Steps**:

1. Use `re.compile` to build a pattern with `(?P<date>...)` and `(?P<amount>...)`.
2. `search` line by line, and when it matches add `m.groupdict()` to the list.

**Answer**:

```python
import re

lines = ["2026-01-05 amount 120", "2026-01-06 amount 45", "other text"]
pattern = re.compile(r"(?P<date>\d{4}-\d{2}-\d{2})\s+amount\s+(?P<amount>\d+)")

rows = []
for line in lines:
    m = pattern.search(line)
    if m:
        rows.append(m.groupdict())

print(rows)
```
:::

:::quiz[🧠 Quiz 4-3]
**1. What does `m.groupdict()` return?**
- [x] A dictionary whose keys are the names of the named groups
- [ ] A numbered list of all the groups
- [ ] The whole original line of text

**2. To make a regular expression match only at "the start of each line", which should you use?**
- [x] `pattern.match(line)`, working line by line
- [ ] `re.findall` on the whole text
- [ ] `re.sub` on the whole text

**3. What does `re.sub(r"\s+", " ", text)` do?**
- [x] Replaces runs of whitespace with a single space
- [ ] Deletes all whitespace
- [ ] Replaces whitespace with newlines
:::

## 4-4 Reading PDFs with pypdf

PDF is the most common file format that you can see but cannot copy from. `pypdf` can read the text content of a PDF (only **text-based PDFs**; a PDF scanned as images needs OCR, which is outside the scope of this chapter):

```python
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)

print("Pages:", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    text = page.extract_text() or ""
    print(f"--- Page {i} ---")
    print(text[:200])
```

Join the text of the whole PDF together, then hand it to a regular expression to pull out fields:

```python
import re
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)
text = "\n".join((page.extract_text() or "") for page in reader.pages)

m = re.search(r"Invoice number[：:]\s*([A-Z0-9-]+)", text)
if m:
    print("Invoice number:", m.group(1))
else:
    print("Invoice number not found")

total = re.search(r"Total[：:]\s*([\d,]+)", text)
if total:
    print("Total:", total.group(1).replace(",", ""))
```

Common limitations of PDF text extraction:

- **Layout order**: the text may not be in reading order, and the columns of a table may get mixed together.
- **Chinese text and fonts**: some PDF fonts have no corresponding text encoding, so `extract_text()` may produce garbled characters or blanks.
- **Scanned files**: the whole page is an image with no text layer, so you need an OCR package (for example pytesseract).

:::tip[💡 Tip]
First `print(text[:500])` to see what the extracted text looks like, and only then decide how to write the regular expression; check the result against the original PDF every time.
:::

:::warning[⚠️ Common mistake]
`extract_text()` may return `None` (for example on a completely blank page). Catch it with `page.extract_text() or ""` so that a later `.join()` does not fail.
:::

:::example[📝 Example 1: Print the character count of each page]
**Task**: Read a PDF and print how many characters each page has, along with the total number of pages.

**Steps**:

1. Open the file with `PdfReader(path)`.
2. Go through `reader.pages` and get the character count with `len(page.extract_text() or "")`.
3. Print the page count and the character count of each page.

**Answer**:

```python
from pathlib import Path
from pypdf import PdfReader

reader = PdfReader(Path(__file__).parent / "data" / "invoice.pdf")
print("Total pages:", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    print("Page", i, ":", len(page.extract_text() or ""), "characters")
```
:::

:::example[📝 Example 2: Pull every date out of the PDF text]
**Task**: From text extracted from a PDF, find every date in `YYYY-MM-DD` format, remove duplicates and sort them.

**Steps**:

1. Use `re.findall(r"\d{4}-\d{2}-\d{2}", text)` to find all the dates.
2. Remove duplicates with `set()` and sort with `sorted()`.

**Answer**:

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

:::try[🧪 Try it]
Find a downloadable text-based PDF on the web (for example a public government statistics report), print the first 300 characters of the first page with `pypdf`, and see whether the text comes out cleanly.
:::

:::challenge[🔥 Challenge]
Write a program that reads text-based PDF invoices, pulls out the "invoice number" and the "total" with regular expressions, and writes the result for every PDF into one CSV (columns: file name, invoice number, total). If the folder contains no PDFs, show a friendly message.
:::

:::key[🔑 Key terms]
**`strip()` / `split()` / `join()`**: common methods for cleaning, splitting and joining strings. **`Counter`**: a dictionary that counts occurrences. **`defaultdict`**: a dictionary whose missing keys automatically get a default value. **Regular expression**: a syntax for describing text patterns. **`re.findall` / `re.search` / `re.sub` / `re.finditer`**: the four common functions of the `re` module. **Named group `(?P<name>...)`**: a group you can retrieve by name. **`groupdict()`**: turns named groups into a dictionary. **`pypdf`**: the package for reading the text content of a PDF. **OCR**: the technology that recognises text inside images.
:::

:::quiz[🧠 Quiz 4-4]
**1. What kind of PDF text can `pypdf` read?**
- [x] Text-based PDFs with a text layer
- [ ] Scanned PDFs whose pages are images
- [ ] Only Word files

**2. Why add `or ""` in `page.extract_text() or ""`?**
- [x] Because `extract_text()` may return `None`
- [ ] To make the text bigger
- [ ] It is a language requirement

**3. Which statement gets the number of pages from `reader`?**
- [x] `len(reader.pages)`
- [ ] `reader.page_count()`
- [ ] `reader.size`
:::

:::exam[🏆 Chapter 4 test]
**1. Which method removes the whitespace at the start and end of a string?**
- [x] `strip()`
- [ ] `split()`
- [ ] `replace()`

**2. What does `most_common(3)` on a `Counter` return?**
- [x] The 3 most frequent items
- [ ] The first 3 characters
- [ ] The 3rd item

**3. What is the result of `re.findall(r"\d+", "x12y345")`?**
- [x] `['12', '345']`
- [ ] `['x', 'y']`
- [ ] `'12345'`

**4. Which of the following patterns matches three digits?**
- [x] `\d{3}`
- [ ] `\d+3`
- [ ] `\w{3}`

**5. Which statement gets the contents of the 2nd group of a regular expression match?**
- [x] `m.group(2)`
- [ ] `m.group(1)`
- [ ] `m.groups(2)`

**6. What is the difference between `re.search()` and `re.findall()`?**
- [x] `search` finds only the first match, `findall` finds them all
- [ ] `search` finds them all, `findall` finds only the first
- [ ] They are exactly the same

**7. When writing regular expressions in Python, why use `r"..."`?**
- [x] To keep backslashes from being treated as string escape characters
- [ ] To make the program faster
- [ ] Without `r` you cannot use `\w`

**8. What is `m.groupdict()` used for?**
- [x] Turning the names and contents of named groups into a dictionary
- [ ] Turning a dictionary into a string
- [ ] Returning only the first group

**9. Which statement reads a PDF file with `pypdf`?**
- [x] `PdfReader(path)`
- [ ] `open_pdf(path)`
- [ ] `PdfFile(path)`

**10. Why may `extract_text()` return no text for a PDF scanned as images?**
- [x] Because it has no text layer and needs OCR
- [ ] Because the file is too large
- [ ] Because pypdf can only read English
:::
