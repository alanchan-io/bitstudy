---
title: 文字、PDF 與正規表達式
order: 4
level: 2
minutes: 24
summary: '用 re 與 collections 清理文字、抽取資料，並用 pypdf 從 PDF 抽出關鍵欄位。'
---

:::note[📌 本章重點]
很多資料不是表格，而是一大段文字：日誌、電子郵件、PDF 發票。這一章學會清理字串、用正規表達式找出模式、用 `collections` 統計，最後用 `pypdf` 把 PDF 裡的文字讀出來。`pypdf` 是外部套件，請先用 Thonny「工具 → 管理套件」安裝。
:::

## 4-1 字串清理與 collections

原始文字通常很髒：前後有空白、大小寫不一致、多餘的空行。清理之前，先認識幾個常用的字串方法：

```python
text = "  Hello,   World!  "

print(repr(text.strip()))          # 去掉前後空白
print(text.strip().split())        # 依空白切成清單
print("-".join(["a", "b", "c"]))   # 用連接符號合併
print("Data Analysis".lower())     # 全小寫
print("data.csv".endswith(".csv")) # 是否以指定字串結尾
```

把一串文字整理成乾淨的資料，最常用的是「串列推導式 + `strip()`」：

```python
lines = ["  apple ", "Banana", "", "  ", "cherry "]
clean = [line.strip().lower() for line in lines if line.strip()]
print(clean)   # ['apple', 'banana', 'cherry']
```

接著是 `collections` 模組裡的兩個好幫手：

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

- **`Counter`**：數每個東西出現幾次，`most_common(n)` 直接給你前 n 名。
- **`defaultdict(list)`**：不存在的鍵自動建立空清單，分組時特別方便。

:::tip[💡 小技巧]
比較文字之前，先 `strip().lower()`（或 `casefold()`）。`"Apple"` 和 `" apple "` 其實是同一樣東西。
:::

:::warning[⚠️ 常見錯誤]
`split()` 不加參數會依「連續空白」切割，並自動去掉前後的空白；`split(" ")` 則只認單一個空格，連續空白會產生空字串。多數情況用 `split()` 就好。
:::

:::example[📝 例題 1：統計每個字出現的次數]
**題目**：給定一句英文，印出出現次數最多的前 3 個字（忽略大小寫與標點）。

**步驟**：

1. 把字串轉成小寫，去掉句尾的標點。
2. 用 `split()` 切成單字清單。
3. 交給 `Counter`，印出 `most_common(3)`。

**解答**：

```python
from collections import Counter

sentence = "The cat and the hat."
words = sentence.lower().replace(".", "").split()
counts = Counter(words)
print(counts.most_common(3))
```
:::

:::example[📝 例題 2：把電話號碼清理成同一種格式]
**題目**：把 `" 0912-345-678 "` 清理成只有數字的 `0912345678`。

**步驟**：

1. 用 `strip()` 去掉前後空白。
2. 走過每個字元，只留下 `isdigit()` 為真的字元。
3. 用 `join` 合併起來。

**解答**：

```python
raw = " 0912-345-678 "
digits = "".join(ch for ch in raw.strip() if ch.isdigit())
print(digits)   # 0912345678
```
:::

:::quiz[🧠 小測 4-1]
**1. `text.strip()` 的作用是什麼？**
- [x] 去掉字串前後的空白
- [ ] 把字串全部變成大寫
- [ ] 把字串切成清單

**2. `Counter(words).most_common(3)` 會回傳什麼？**
- [x] 出現次數最多的前 3 個項目
- [ ] 前 3 個字母
- [ ] 全部的字

**3. `defaultdict(list)` 在遇到不存在的鍵時會做什麼？**
- [x] 自動建立一個空清單
- [ ] 回傳 None
- [ ] 報錯
:::

## 4-2 正規表達式入門

想在一大段文字裡「找出符合某個模式的字串」，正規表達式（regular expression，簡稱 regex）是最有力的工具。Python 用內建的 `re` 模組：

```python
import re

text = "訂單 A-102 金額 1200 元；訂單 B-205 金額 300 元"

print(re.findall(r"[A-Z]-\d{3}", text))   # ['A-102', 'B-205']

m = re.search(r"金額 (\d+) 元", text)
print(m.group(1))                          # 1200
```

常用的模式寫法：

| 寫法 | 意思 | 例子 |
| --- | --- | --- |
| `.` | 任何一個字元 | `a.c` 符合 `abc` |
| `\d` | 一個數字 | `\d{3}` 是三位數字 |
| `\w` | 英文字母、數字或底線 | `\w+` 是一串「字」 |
| `\s` | 空白（含換行） | `\s+` 一個以上的空白 |
| `+` | 前一個項目出現 1 次以上 | `\d+` 一串數字 |
| `*` | 前一個項目出現 0 次以上 | `a*` |
| `?` | 前一個項目可有可無 | `colou?r` |
| `[abc]` | 括號內任一個字元 | `[A-Z]` 是大寫字母 |
| `^`、`$` | 行首、行尾 | `^\d{3}` 以數字開頭 |
| `(...)` | 分組，可以用 `group(1)` 取出 | `金額 (\d+)` |
| `(?P<名稱>...)` | 具名分組，用 `group("名稱")` 取出 | `(?P<date>\d{4}-\d{2}-\d{2})` |

`re` 模組的四大函式：

```python
import re

text = "tom@example.com, not-an-email, amy@test.org"

print(re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text))
print(re.search(r"\d+", "abc123").group(0))
print(re.sub(r"\s+", " ", "a    b\t c"))     # 把連續空白縮成一個

for m in re.finditer(r"(\w+)@(\w+)", text):
    print(m.group(1), m.group(2))
```

書寫正規表達式時，請用**原始字串** `r"..."`：`r"\d"` 代表反斜線加 d，而 `"\d"` 在 Python 字串中同樣是反斜線加 d，但 `r""` 可以避免不小心把反斜線當成跳脫字元。

:::tip[💡 小技巧]
不確定正規表達式寫得對不對，可以把測試字串貼到線上測試網站（搜尋「regex tester」）一格一格驗證，再貼回程式。
:::

:::warning[⚠️ 常見錯誤]
`re.search()` 找到第一筆就停；`re.findall()` 才會找出全部。`re.match()` 只比對「字串開頭」，常常不是你要的。
:::

:::example[📝 例題 1：找出所有電子郵件]
**題目**：從下面文字中找出所有電子郵件地址（不必完美，但要抓到常見格式）。

**步驟**：

1. 用 `re.findall` 搭配 `[\w.+-]+@[\w-]+(?:\.[\w-]+)+` 這個模式。
2. 印出找到的清單。

**解答**：

```python
import re

text = "來信請寄 support@example.com 或 admin@example.org，謝謝！"
emails = re.findall(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", text)
print(emails)
```
:::

:::example[📝 例題 2：用具名分組拆出日期]
**題目**：從 `"報告日期：2026-01-05"` 中，用 `(?P<year>...)`、`(?P<month>...)`、`(?P<day>...)` 取出年月日。

**步驟**：

1. 用 `re.search` 搭配具名分組的模式。
2. 用 `group("year")`、`group("month")`、`group("day")` 分別取出。

**解答**：

```python
import re

text = "報告日期：2026-01-05"
m = re.search(r"(?P<year>\d{4})-(?P<month>\d{2})-(?P<day>\d{2})", text)
print(m.group("year"), m.group("month"), m.group("day"))
```
:::

:::quiz[🧠 小測 4-2]
**1. `re.findall(r"\d+", "a1b22c333")` 會回傳什麼？**
- [x] `['1', '22', '333']`
- [ ] `['a', 'b', 'c']`
- [ ] `'1'`

**2. 哪一個寫法可以取出「第 1 個括號分組」的內容？**
- [x] `m.group(1)`
- [ ] `m.group[1]`
- [ ] `m.groups(1)`

**3. 為什麼正規表達式要用 `r"..."` 原始字串？**
- [x] 避免反斜線被 Python 當成跳脫字元
- [ ] 比較快
- [ ] 不加 `r` 就不能用 `\d`
:::

## 4-3 實戰：從文字抽出資料

把字串方法與正規表達式合起來，就能把「一大段文字」變成「可以用的資料」。最典型的是**日誌檔**：

```python
import re
from collections import defaultdict

log = """2026-01-05 10:12:03 INFO 使用者 alice 登入
2026-01-05 10:15:44 WARNING 使用者 bob 登入失敗
2026-01-05 10:20:01 INFO 使用者 alice 登出"""

pattern = re.compile(
    r"^(?P<date>\d{4}-\d{2}-\d{2}) (?P<time>\d{2}:\d{2}:\d{2}) "
    r"(?P<level>\w+) 使用者 (?P<user>\w+) (?P<action>.+)$"
)

counts = defaultdict(int)
for line in log.splitlines():
    m = pattern.match(line)
    if m:
        counts[(m.group("level"), m.group("action"))] += 1

for key, n in counts.items():
    print(key, n)
```

`re.compile()` 先把模式編譯好，重複使用時更有效率；`pattern.match(line)` 只在行首比對，符合「每一行一筆記錄」的格式。

接下來把抽出來的資料寫成 CSV：

```python
import csv
import re
from pathlib import Path

pattern = re.compile(r"(?P<code>[A-Z]-\d{3})\s+金額\s+(?P<amount>\d+)")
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

print("共", len(rows), "筆")
```

`m.groupdict()` 會把具名分組直接變成字典，剛好可以交給 `csv.DictWriter`。

:::tip[💡 小技巧]
文字量大時，先用 `read_text(encoding="utf-8")` 讀進來，再用 `splitlines()` 一行一行處理；比一次用複雜的正規表達式處理整份文件容易除錯。
:::

:::warning[⚠️ 常見錯誤]
`re.match()` 只比對字串開頭。若要在整段文字中找，用 `re.search()`；如果要找「每一行的開頭」，就用 `pattern.match(line)` 逐行處理。
:::

:::example[📝 例題 1：把多餘空白縮成一個]
**題目**：把 `"Hello    World\t\tfrom   Python"` 中間的連續空白全部縮成一個空格。

**步驟**：

1. 用 `re.sub(r"\s+", " ", text)` 把連續空白（含 tab、換行）換成一個空格。
2. 用 `strip()` 去掉頭尾空白。

**解答**：

```python
import re

text = "Hello    World\t\tfrom   Python"
clean = re.sub(r"\s+", " ", text).strip()
print(clean)
```
:::

:::example[📝 例題 2：抽出所有「日期 + 金額」]
**題目**：從以下三行文字抽出日期與金額，存成 `[{"date": ..., "amount": ...}, ...]`。

```text
2026-01-05 金額 120
2026-01-06 金額 45
其他文字
```

**步驟**：

1. 用 `re.compile` 建立含 `(?P<date>...)` 與 `(?P<amount>...)` 的模式。
2. 逐行 `search`，找到就把 `m.groupdict()` 加到清單。

**解答**：

```python
import re

lines = ["2026-01-05 金額 120", "2026-01-06 金額 45", "其他文字"]
pattern = re.compile(r"(?P<date>\d{4}-\d{2}-\d{2})\s+金額\s+(?P<amount>\d+)")

rows = []
for line in lines:
    m = pattern.search(line)
    if m:
        rows.append(m.groupdict())

print(rows)
```
:::

:::quiz[🧠 小測 4-3]
**1. `m.groupdict()` 會回傳什麼？**
- [x] 以具名分組名稱為鍵的字典
- [ ] 所有分組的編號清單
- [ ] 原本那一整行文字

**2. 想讓正規表達式只在「每一行的開頭」比對，應該用？**
- [x] `pattern.match(line)` 逐行處理
- [ ] `re.findall` 對整份文字
- [ ] `re.sub` 對整份文字

**3. `re.sub(r"\s+", " ", text)` 的作用是什麼？**
- [x] 把連續空白換成一個空格
- [ ] 刪掉所有空白
- [ ] 把空白換成換行
:::

## 4-4 用 pypdf 讀取 PDF

PDF 是最常見的「看得到、但複製不了」的檔案格式。`pypdf` 可以讀取 PDF 的文字內容（**文字型 PDF** 才行；掃描成圖片的 PDF 要用 OCR，不在本章範圍）：

```python
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)

print("頁數：", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    text = page.extract_text() or ""
    print(f"--- 第 {i} 頁 ---")
    print(text[:200])
```

把整份 PDF 的文字接起來，再交給正規表達式抽欄位：

```python
import re
from pathlib import Path
from pypdf import PdfReader

path = Path(__file__).parent / "data" / "invoice.pdf"
reader = PdfReader(path)
text = "\n".join((page.extract_text() or "") for page in reader.pages)

m = re.search(r"發票號碼[：:]\s*([A-Z0-9-]+)", text)
if m:
    print("發票號碼：", m.group(1))
else:
    print("找不到發票號碼")

total = re.search(r"總計[：:]\s*([\d,]+)", text)
if total:
    print("總計：", total.group(1).replace(",", ""))
```

PDF 文字擷取常見的限制：

- **版面順序**：文字可能不是閱讀順序，表格欄位可能混在一起。
- **中文與字型**：有些 PDF 的字型沒有對應文字編碼，`extract_text()` 可能得到亂碼或空白。
- **掃描檔**：整頁是圖片，沒有文字層，需要 OCR 套件（例如 pytesseract）。

:::tip[💡 小技巧]
先 `print(text[:500])` 看一下擷取出來的文字長什麼樣子，再決定正規表達式怎麼寫；每一次都對照原 PDF 檢查結果。
:::

:::warning[⚠️ 常見錯誤]
`extract_text()` 可能回傳 `None`（例如完全空白的頁面）。用 `page.extract_text() or ""` 接住，才不會在後面 `.join()` 時報錯。
:::

:::example[📝 例題 1：印出每一頁的字數]
**題目**：讀取一份 PDF，印出每一頁有幾個字元，以及總頁數。

**步驟**：

1. 用 `PdfReader(path)` 開檔。
2. 走過 `reader.pages`，用 `len(page.extract_text() or "")` 取得字數。
3. 印出頁數與每頁字數。

**解答**：

```python
from pathlib import Path
from pypdf import PdfReader

reader = PdfReader(Path(__file__).parent / "data" / "invoice.pdf")
print("總頁數：", len(reader.pages))
for i, page in enumerate(reader.pages, start=1):
    print("第", i, "頁：", len(page.extract_text() or ""), "字元")
```
:::

:::example[📝 例題 2：從 PDF 文字抓出所有日期]
**題目**：從 PDF 擷取出來的文字中，找出所有 `YYYY-MM-DD` 格式的日期，去重後排序。

**步驟**：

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

:::try[🧪 試試看]
上網找一份可以下載的文字型 PDF（例如政府公開的統計報告），用 `pypdf` 印出第一頁前 300 個字元，看看能不能成功擷取文字。
:::

:::challenge[🔥 挑戰題]
寫一個程式讀取文字型 PDF 發票，用正規表達式抽出「發票號碼」與「總計」，再把每一份 PDF 的結果寫成一份 CSV（欄位：檔名、發票號碼、總計）。資料夾沒有 PDF 時要顯示友善的提示。
:::

:::key[🔑 名詞卡]
**`strip()` / `split()` / `join()`**：清理與切併字串的常用方法。**`Counter`**：計算出現次數的字典。**`defaultdict`**：不存在的鍵自動有預設值的字典。**正規表達式**：描述文字模式的語法。**`re.findall` / `re.search` / `re.sub` / `re.finditer`**：`re` 模組的四個常用函式。**具名分組 `(?P<名稱>...)`**：可依名稱取出的分組。**`groupdict()`**：把具名分組變成字典。**`pypdf`**：讀取 PDF 文字內容的套件。**OCR**：把圖片中的文字辨識出來的技術。
:::

:::quiz[🧠 小測 4-4]
**1. `pypdf` 能讀取哪一種 PDF 的文字？**
- [x] 有文字層的文字型 PDF
- [ ] 整頁是圖片的掃描 PDF
- [ ] 只有 Word 檔案

**2. `page.extract_text() or ""` 為什麼要加 `or ""`？**
- [x] 因為 `extract_text()` 可能回傳 `None`
- [ ] 為了讓字變大
- [ ] 這是語法規定

**3. 要從 `reader` 取得頁數，應該用哪一句？**
- [x] `len(reader.pages)`
- [ ] `reader.page_count()`
- [ ] `reader.size`
:::

:::exam[🏆 大測：第 4 章]
**1. 哪一個方法會去掉字串前後的空白？**
- [x] `strip()`
- [ ] `split()`
- [ ] `replace()`

**2. `Counter` 的 `most_common(3)` 回傳什麼？**
- [x] 出現次數最多的前 3 個項目
- [ ] 前 3 個字元
- [ ] 第 3 個項目

**3. `re.findall(r"\d+", "x12y345")` 的結果是？**
- [x] `['12', '345']`
- [ ] `['x', 'y']`
- [ ] `'12345'`

**4. 下列哪個模式可以抓三位數字？**
- [x] `\d{3}`
- [ ] `\d+3`
- [ ] `\w{3}`

**5. 想取出正規表達式第 2 個分組的內容，用哪一句？**
- [x] `m.group(2)`
- [ ] `m.group(1)`
- [ ] `m.groups(2)`

**6. `re.search()` 和 `re.findall()` 的差別是什麼？**
- [x] `search` 只找第一筆，`findall` 找全部
- [ ] `search` 找全部，`findall` 只找第一筆
- [ ] 兩者完全相同

**7. 在 Python 裡寫正規表達式時，為什麼要用 `r"..."`？**
- [x] 避免反斜線被當成字串跳脫字元
- [ ] 讓程式變快
- [ ] 不加 `r` 就不能用 `\w`

**8. `m.groupdict()` 的用途是什麼？**
- [x] 把具名分組的名稱與內容變成字典
- [ ] 把字典變成字串
- [ ] 只回傳第一個分組

**9. `pypdf` 用哪一句讀取一個 PDF 檔？**
- [x] `PdfReader(path)`
- [ ] `open_pdf(path)`
- [ ] `PdfFile(path)`

**10. 掃描成圖片的 PDF 為什麼 `extract_text()` 可能沒有文字？**
- [x] 因為它沒有文字層，需要 OCR
- [ ] 因為檔案太大
- [ ] 因為 pypdf 只能讀英文
:::
