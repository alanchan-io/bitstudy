---
title: 檔案、路徑與資料格式
order: 9
level: 2
minutes: 22
summary: 用 with open 讀寫文字檔、用 pathlib 處理路徑、用 json 與 csv 交換資料，還有編碼與二進位檔。
---

:::note[📌 本章重點]
程式執行完，資料就消失了嗎？這一章讓你把資料**存下來**：① 用 `with open()` 讀寫文字檔 ② 用 `pathlib` 處理路徑 ③ 用 `json` 與 `csv` 儲存結構化資料 ④ 認識編碼與二進位檔。
:::

## 9-1 讀寫文字檔

### 寫入檔案

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")
```

- `open(檔案路徑, 模式, encoding=...)` 會開啟檔案。
- **`with` 語句**：離開區塊時會自動關閉檔案（即使中間出錯）。
- `"w"` 是寫入模式：檔案不存在就建立，**存在就清空重寫**。
- `encoding="utf-8"` 請明確指定，中文字才不會亂碼。

### 讀取檔案

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    text = f.read()       # 一次讀完，回傳一個字串
print(text)
```

一行一行讀（適合大檔案）：

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())      # strip() 去掉前後空白（包含行尾的換行）
```

### 檔案模式

| 模式 | 意思 |
| --- | --- |
| `"r"` | 讀取（預設）；檔案不存在會 `FileNotFoundError` |
| `"w"` | 寫入；**清空**原有內容 |
| `"a"` | 附加（append）；加在檔案最後面 |
| `"x"` | 建立新檔；檔案已存在就出錯 |
| `"r+"` | 讀寫 |

```python
with open("notes.txt", "a", encoding="utf-8") as f:
    f.write("第三行\n")        # 接在後面，不會蓋掉原來的內容
```

:::tip[💡 小技巧]
讀寫檔案**一律用 `with`**。沒有 `with` 就要自己手動 `f.close()`，忘記關會讓資料來不及寫入，或讓檔案被鎖住。
:::

:::warning[⚠️ 常見錯誤]
`"w"` 模式會**直接清空**整個檔案。想「追加內容」要用 `"a"`。另外 `f.write(123)` 會 `TypeError`：`write` 只能寫字串，數字要先 `str()`。
:::

:::example[📝 例題 1：寫入再讀取]
**題目**：把「Python 進階」寫進 `hello.txt`，再讀出來印出。

**步驟**：

1. `with open("hello.txt", "w", encoding="utf-8")` 寫入。
2. 再用 `with open(..., "r")` 讀取。
3. 印出內容。

**解答**：

```python
with open("hello.txt", "w", encoding="utf-8") as f:
    f.write("Python 進階\n")

with open("hello.txt", "r", encoding="utf-8") as f:
    print(f.read())      # Python 進階
```
:::

:::example[📝 例題 2：計算檔案有幾行]
**題目**：讀取 `notes.txt`，印出總共有幾行、以及每一行的行號與內容。

**步驟**：

1. 用 `with open` 開啟檔案。
2. 用 `f.readlines()` 一次讀入所有行，`len(lines)` 就是總行數，先印出來。
3. 用 `enumerate(lines, start=1)` 走訪每一行，印出 `行號` 與 `line.strip()`。

**解答**：

```python
with open("notes.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()
print(f"總共有 {len(lines)} 行")
for i, line in enumerate(lines, start=1):
    print(i, line.strip())
```
:::

:::try[🧪 試試看]
寫一個程式，把 1×1 到 9×9 的乘法表寫進 `table.txt`，再讀出來看。
:::

:::quiz[🧠 小測 9-1]
**1. 為什麼要用 `with open(...) as f:`？**
- [x] 離開區塊時會自動關閉檔案
- [ ] 檔案會變大
- [ ] 可以省略檔名

**2. 想在檔案最後面追加內容，要用哪個模式？**
- [x] `"a"`
- [ ] `"w"`
- [ ] `"r"`

**3. `f.write(123)` 會發生什麼事？**
- [x] `TypeError`，因為 write 只能寫字串
- [ ] 寫入數字 123
- [ ] 寫入 `"123"`

**4. `for line in f:` 讀到的每一行結尾通常包含什麼？**
- [x] 換行字元 `\n`
- [ ] 空白
- [ ] 正好 10 個字元
:::

## 9-2 pathlib：用物件處理路徑

以前處理路徑要拼接字串、處理斜線；現在 Python 推薦用 **`pathlib`**：

```python
from pathlib import Path

p = Path("data") / "notes.txt"      # 用 / 拼接路徑
print(p.name)      # notes.txt
print(p.stem)      # notes
print(p.suffix)    # .txt
print(p.parent)    # data
```

### 檢查與建立

```python
p = Path("data")

print(p.exists())        # 存在嗎？
print(p.is_dir())        # 是資料夾嗎？
p.mkdir(parents=True, exist_ok=True)   # 建立資料夾
```

- `parents=True`：上層資料夾不存在就一起建。
- `exist_ok=True`：資料夾已存在也不報錯。

### 快速讀寫文字

```python
p = Path("notes.txt")
p.write_text("第一行\n第二行\n", encoding="utf-8")
text = p.read_text(encoding="utf-8")
print(text)
```

### 找檔案

```python
from pathlib import Path

for f in Path(".").glob("*.txt"):     # 目前資料夾的 .txt 檔
    print(f)

for f in Path(".").rglob("*.py"):      # 包含子資料夾
    print(f)
```

### 取得「這個程式所在資料夾」

```python
from pathlib import Path

BASE = Path(__file__).parent
config = BASE / "config.json"
```

`Path(__file__).parent` 不管使用者從哪個資料夾執行程式，都能正確找到旁邊的檔案。

:::tip[💡 小技巧]
用 `Path("a") / "b"` 而不是 `"a" + "/" + "b"`。`pathlib` 會自動處理 Windows 的反斜線與 macOS 的斜線。
:::

:::warning[⚠️ 常見錯誤]
`Path("data")` 只是一個「路徑物件」，**不會**真的建立資料夾；要加 `p.mkdir()` 才會建立。
:::

:::example[📝 例題 1：建立輸出資料夾再寫檔]
**題目**：如果 `output/` 資料夾不存在就建立它，然後寫入 `output/result.txt`。

**步驟**：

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

:::example[📝 例題 2：列出所有 .md 檔並印出檔名]
**題目**：搜尋目前資料夾底下所有 `.md` 檔案，印出它們的檔名與大小。

**步驟**：

1. `Path(".").rglob("*.md")`。
2. 用 `f.name`、`f.stat().st_size` 取得檔名與大小。

**解答**：

```python
from pathlib import Path

for f in Path(".").rglob("*.md"):
    print(f.name, f.stat().st_size, "bytes")
```
:::

:::try[🧪 試試看]
用 `pathlib` 取得目前的工作資料夾（`Path.cwd()`），列出裡面所有的 `.py` 檔。
:::

:::quiz[🧠 小測 9-2]
**1. `Path("a") / "b.txt"` 會得到什麼？**
- [x] 一個指向 `a/b.txt` 的路徑物件
- [ ] 真的建立檔案
- [ ] 字串 "a/b.txt"

**2. `Path("notes.txt").suffix` 是？**
- [x] `.txt`
- [ ] `notes`
- [ ] `txt`

**3. 建立資料夾要用哪個方法？**
- [x] `mkdir()`
- [ ] `create()`
- [ ] `touch()`

**4. `Path(__file__).parent` 是什麼？**
- [x] 這個程式檔所在的資料夾
- [ ] 使用者家目錄
- [ ] 系統暫存資料夾
:::

## 9-3 JSON 與 CSV

程式存的資料常常要給別的程式看，所以會用通用的格式。

### JSON：像字典一樣的資料格式

```python
import json

data = {"name": "小明", "age": 15, "scores": [90, 85]}
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)
```

輸出：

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

- `json.dumps()`：Python 物件 → JSON 字串（**d**ump **s**tring）。
- `json.loads()`：JSON 字串 → Python 物件。
- `ensure_ascii=False`：中文直接顯示，不變成 `\u5c0f` 這種 Unicode 跳脫序列。
- `indent=2`：縮排 2 個空格，方便閱讀。

**寫進檔案、從檔案讀**：

```python
import json

data = {"name": "小明", "age": 15}

with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)   # 沒有 s：寫進檔案

with open("data.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)                              # 沒有 s：從檔案讀
print(loaded["name"])     # 小明
```

### CSV：表格資料

```python
import csv

rows = [
    ["姓名", "分數"],
    ["小明", "90"],
    ["小美", "85"],
]

with open("scores.csv", "w", encoding="utf-8", newline="") as f:
    writer = csv.writer(f)
    writer.writerows(rows)
```

讀取：

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    reader = csv.reader(f)
    for row in reader:
        print(row)       # ['姓名', '分數'] ...
```

用欄位名稱來處理（`DictReader`）：

```python
import csv

with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["姓名"], row["分數"])     # 小明 90 ...
```

:::tip[💡 小技巧]
開 CSV 檔時加 `newline=""`，可以避免 Windows 上多出來的空行問題。
:::

:::warning[⚠️ 常見錯誤]
`json.dump` 和 `json.dumps`、`json.load` 和 `json.loads` 只差一個 `s`：**有 `s` 是處理字串，沒有 `s` 是處理檔案**。兩者常常混淆。
:::

:::example[📝 例題 1：把字典存成 JSON 再讀回來]
**題目**：把 `{"title": "Python 進階", "chapters": 8}` 寫進 `book.json`，再讀出來印出 `chapters`。

**步驟**：

1. `json.dump(obj, f, ensure_ascii=False)` 寫入。
2. `json.load(f)` 讀回。
3. 印出 `data["chapters"]`。

**解答**：

```python
import json

obj = {"title": "Python 進階", "chapters": 8}

with open("book.json", "w", encoding="utf-8") as f:
    json.dump(obj, f, ensure_ascii=False, indent=2)

with open("book.json", "r", encoding="utf-8") as f:
    data = json.load(f)

print(data["chapters"])     # 8
```
:::

:::example[📝 例題 2：讀 CSV 算平均]
**題目**：`scores.csv` 有欄位 `姓名,分數`。用 `DictReader` 讀取，算出所有分數的平均。

**步驟**：

1. 用 `csv.DictReader` 走訪每一列。
2. 把 `int(row["分數"])` 加進清單。
3. 用 `sum(scores) / len(scores)` 算平均。

**解答**：

```python
import csv

scores = []
with open("scores.csv", "r", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        scores.append(int(row["分數"]))

print(sum(scores) / len(scores))
```
:::

:::try[🧪 試試看]
把下面這組資料用 `csv.DictWriter` 寫成 `scores2.csv`，欄位為 `name`、`score`：

```python
rows = [
    {"name": "小明", "score": 90},
    {"name": "小美", "score": 85},
]
```

（`rows` 是放字典的清單，可參考 7-4 節的巢狀資料。）
:::

:::quiz[🧠 小測 9-3]
**1. 把 Python 物件轉成 JSON「字串」要用？**
- [x] `json.dumps()`
- [ ] `json.dump()`
- [ ] `json.loads()`

**2. `json.load(f)` 的 `f` 是什麼？**
- [x] 一個已開啟的檔案物件
- [ ] 一個字串
- [ ] 一個路徑

**3. 讀 CSV 時，想用欄位名稱取值該用？**
- [x] `csv.DictReader`
- [ ] `csv.reader`
- [ ] `csv.writer`

**4. 開 CSV 檔時加 `newline=""` 是為了？**
- [x] 避免 Windows 上多出空行
- [ ] 讓檔案變小
- [ ] 加速讀取
:::

## 9-4 編碼、二進位檔與其他格式

### 文字編碼

文字檔事實上是一串位元組，**編碼（encoding）** 規定了「哪個數字代表哪個字」。最通用的編碼是 **UTF-8**。

```python
with open("old.txt", "r", encoding="big5") as f:    # 台灣常見的舊編碼
    text = f.read()
```

如果檔案不是 UTF-8 卻用 UTF-8 讀，會出現 `UnicodeDecodeError`。這時要確認檔案的編碼（例如舊的 Windows 中文檔案可能是 `cp950`／`big5`）。寫入時統一用 `encoding="utf-8"` 是最安全的做法。

### 二進位檔

圖片、音檔、壓縮檔不是文字，要用 `"rb"`／`"wb"`（r/w + b = binary）：

```python
with open("photo.jpg", "rb") as f:
    data = f.read()
print(len(data), "bytes")      # data 是 bytes 型別

with open("copy.jpg", "wb") as f:
    f.write(data)
```

複製檔案更簡單的方法：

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

⚠️ 安全提醒：`pickle.load` 可以執行任意程式碼。**只讀取你信任的 pickle 檔**。要和別人交換資料請用 JSON。

### TOML（Python 3.11+）

```python
import tomllib   # 只能讀

with open("config.toml", "rb") as f:
    config = tomllib.load(f)
```

:::tip[💡 小技巧]
「文字就用 UTF-8，和別人交換資料就用 JSON／CSV，自己內部用 pickle 但只讀信任的檔案」——記住這三句就不會亂。
:::

:::warning[⚠️ 常見錯誤]
讀到 `UnicodeDecodeError` 時，不要急著 ignore 錯誤；先確認檔案真正的編碼。讀二進位檔忘了加 `b`（例如用了 `"r"`）會出現 decode 錯誤。
:::

:::example[📝 例題 1：複製檔案]
**題目**：把 `source.txt` 的內容複製到 `backup.txt`（用二進位模式）。

**步驟**：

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

:::example[📝 例題 2：檢查檔案大小]
**題目**：用 `pathlib` 印出 `photo.jpg` 的大小（KB）。

**步驟**：

1. `Path("photo.jpg").stat().st_size` 是位元組數。
2. 除以 1024 換成 KB。

**解答**：

```python
from pathlib import Path

size = Path("photo.jpg").stat().st_size
print(f"{size / 1024:.1f} KB")
```
:::

:::try[🧪 試試看]
試著用 `open("test.txt", "r", encoding="utf-8")` 讀一個不存在的檔案，查看 `FileNotFoundError` 的訊息的樣貌。
:::

:::challenge[🔥 挑戰題]
寫一個程式：讀取 `scores.csv`（欄位 `姓名,分數`），把不及格的（< 60）印出來，並將整份資料轉存成 `scores.json`。
:::

:::key[🔑 名詞卡]
**`with open()`**：自動關閉檔案。**檔案模式**：`r` 讀、`w` 寫（清空）、`a` 附加、`b` 二進位。**`pathlib.Path`**：路徑物件。**JSON**：通用的文字資料格式。**CSV**：逗號分隔表格。**編碼**：UTF-8、big5。**`pickle`**：Python 專用序列化格式（注意安全）。
:::

:::quiz[🧠 小測 9-4]
**1. 讀取圖片檔要用哪個模式？**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"w"`

**2. 用 UTF-8 讀 big5 編碼的檔案會發生？**
- [x] `UnicodeDecodeError`
- [ ] 正常讀取
- [ ] 檔案被清空

**3. 為什麼不要用 pickle 讀取不認識的人給的檔案？**
- [x] pickle 可以執行任意程式碼，有安全風險
- [ ] pickle 很慢
- [ ] pickle 不能讀字典

**4. 讀 TOML 檔要用哪個標準庫模組？**
- [x] `tomllib`
- [ ] `tomlfile`
- [ ] `config`
:::

:::tip[💡 小技巧]
`json.load(f)` 可以直接從打開的檔案讀 JSON（不必先 `f.read()` 再 `json.loads`）；`Path.glob("*.csv")` 則能快速列出資料夾裡符合的檔案。
:::

:::exam[🏆 大測：第 9 章]
**1. 開啟檔案的標準寫法是？**
- [x] `with open("a.txt", "w", encoding="utf-8") as f:`
- [ ] `f = open("a.txt")`
- [ ] `with open("a.txt") f:`

**2. 哪個模式會「清空」原本的檔案內容？**
- [x] `"w"`
- [ ] `"a"`
- [ ] `"r"`

**3. `f.write(123)` 的結果是？**
- [x] TypeError
- [ ] 寫入 123
- [ ] 寫入 "123"

**4. `Path("a/b.txt").name` 是？**
- [x] `b.txt`
- [ ] `a`
- [ ] `b`

**5. 把資料寫成 JSON 檔要用？**
- [x] `json.dump(data, f)`
- [ ] `json.dumps(data)` 就能寫檔
- [ ] `json.write(f, data)`

**6. `json.loads(text)` 的回傳值是？**
- [x] Python 物件（dict／list…）
- [ ] 字串
- [ ] 檔案

**7. `csv.DictReader` 每一列回傳什麼？**
- [x] 一個字典（鍵是欄位名）
- [ ] 一個 list
- [ ] 一個字串

**8. 開 CSV 檔時建議加哪個參數？**
- [x] `newline=""`
- [ ] `encoding="ascii"`
- [ ] `mode="csv"`

**9. 讀二進位檔的模式是？**
- [x] `"rb"`
- [ ] `"r"`
- [ ] `"rt"`

**10. 哪個編碼最通用、最適合存中文？**
- [x] UTF-8
- [ ] ASCII
- [ ] Latin-1

**11. `Path.cwd()` 回傳什麼？**
- [x] 目前的工作資料夾
- [ ] 檔案大小
- [ ] 使用者名稱

**12. 哪一個是「不安全的」資料交換格式？**
- [x] pickle
- [ ] JSON
- [ ] CSV
:::
