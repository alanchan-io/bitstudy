---
title: 網頁資料擷取入門
order: 6
level: 3
minutes: 24
summary: '讀懂 HTML 結構，用 BeautifulSoup 與 CSS 選擇器擷取公開資料，並遵守 robots.txt 與著作權。'
---

:::note[📌 本章重點]
很多資料只出現在網頁上，沒有提供 API。這一章學會讀懂 HTML、用瀏覽器的開發者工具找元素、用 `BeautifulSoup` 與 CSS 選擇器把資料抓下來、存成 CSV，並了解 `robots.txt`、速率限制與著作權等該守的規矩。`beautifulsoup4` 是外部套件，請先用 Thonny「工具 → 管理套件」安裝。
:::

## 6-1 HTML 結構與開發者工具

**HTML** 用一層一層的標籤（tag）描述網頁內容。標籤可以帶**屬性**（attribute），也有開始與結束：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
  <head>
    <title>書庫範例</title>
  </head>
  <body>
    <h1 class="page-title">我的書庫</h1>
    <ul class="books">
      <li class="book"><a href="/books/python-intro/">Python 入門</a></li>
      <li class="book"><a href="/books/python-advanced/">Python 進階</a></li>
    </ul>
  </body>
</html>
```

| 標籤 | 用途 |
| --- | --- |
| `<html>`、`<head>`、`<body>` | 網頁的骨架 |
| `<h1>`～`<h6>` | 標題 |
| `<p>` | 段落 |
| `<a href="...">` | 超連結 |
| `<ul>`、`<li>` | 項目清單 |
| `<table>`、`<tr>`、`<th>`、`<td>` | 表格、列、標題格、資料格 |
| `<div>`、`<span>` | 用來分組的容器 |
| `class`、`id` | 給元素的標記，方便選取 |

**開發者工具**是最重要的找資料工具：

1. 在瀏覽器打開網頁，按 `F12`（或右鍵 →「檢查」）。
2. 用左上角「選取元素」的箭頭，點網頁上的資料。
3. 在 Elements 面板看到那個元素的 HTML：標籤、`class`、`id`、內文。

用 `class` 與 `id` 可以精準指定元素，例如 `.book` 表示所有 `class="book"` 的元素、`#main` 表示 `id="main"` 的那一個。

:::tip[💡 小技巧]
在 Elements 面板對著一個元素按右鍵 → Copy → Copy selector，瀏覽器會幫你產生 CSS 選擇器。能用的就留，不好用的再自己簡化。
:::

:::warning[⚠️ 常見錯誤]
「檢視網頁原始碼」看到的是伺服器一開始送來的 HTML；Elements 面板看到的是 JavaScript 執行後的結果。兩者可能不同（下一節 6-4 會說明）。
:::

:::example[📝 例題 1：讀懂 HTML 片段]
**題目**：看下面的 HTML，回答：這份文件有幾個連結（`<a>`）？第一個連結的文字是什麼？

```html
<ul class="books">
  <li class="book"><a href="/b/1">Python 入門</a></li>
  <li class="book"><a href="/b/2">Python 進階</a></li>
  <li class="book"><a href="/b/3">資料庫入門</a></li>
</ul>
```

**步驟**：

1. 數一數 `<a` 出現的次數：3 個。
2. 第一個 `<a>` 的內容在開始與結束標籤之間：`Python 入門`。

**解答**：有 3 個連結；第一個連結的文字是「Python 入門」。
:::

:::example[📝 例題 2：寫出選擇器]
**題目**：要選取上面 HTML 裡「`list` 中所有 `class="book"` 的項目」，CSS 選擇器可以怎麼寫？

**步驟**：

1. 外層是 `<ul class="books">`，選 `.books`。
2. 裡面的項目是 `li.book`。
3. 合起來：`.books .book` 或 `ul.books > li.book`。

**解答**：`.books .book`（或 `ul.books > li.book`）。
:::

:::quiz[🧠 小測 6-1]
**1. 在 HTML 裡，`<a href="/b/1">Python 入門</a>` 的 `<a>` 是什麼？**
- [x] 超連結標籤
- [ ] 段落標籤
- [ ] 表格標籤

**2. 開發者工具（F12）的 Elements 面板可以看到什麼？**
- [x] 目前網頁的元素結構
- [ ] 只有 JavaScript 的原始碼
- [ ] 伺服器的帳號密碼

**3. `.books .book` 這個 CSS 選擇器代表什麼？**
- [x] class 為 books 的元素裡面，所有 class 為 book 的元素
- [ ] 同時有兩個 class 的元素
- [ ] id 為 books 的那一個元素
:::

## 6-2 BeautifulSoup 與 CSS 選擇器

`BeautifulSoup` 把一段 HTML 解析成可以搜尋的物件。用之前先在 Thonny 的「工具 → 管理套件」安裝 `beautifulsoup4`，匯入時寫 `from bs4 import BeautifulSoup`：

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python 入門</a></li>
  <li class="book"><a href="/b/2">Python 進階</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")

for link in soup.select("ul.books li a"):
    print(link.get_text(strip=True), link.get("href"))
```

幾個常用的方法：

| 寫法 | 意思 |
| --- | --- |
| `BeautifulSoup(html, "html.parser")` | 解析 HTML（用內建的 parser） |
| `soup.select("CSS 選擇器")` | 用 CSS 選擇器找出所有符合的元素，回傳清單 |
| `soup.select_one("選擇器")` | 找出第一個符合的元素 |
| `soup.find_all("li")` | 找出所有 `<li>` 標籤 |
| `tag.get_text(strip=True)` | 取出元素內的文字（去掉多餘空白） |
| `tag.get("href")` | 取出屬性值；沒有這個屬性會回傳 `None` |

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python 入門</a></li>
  <li class="book"><a href="/b/2">Python 進階</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")
first = soup.select_one("li.book a")
print(first.get_text(strip=True))   # Python 入門
print(first["href"])                # /b/1（等於 first.get("href")）
```

寫爬蟲程式的流程通常是：**先用 devtools 找到資料所在的標籤與 class → 用 `select` 寫出選擇器 → 用 `get_text` 與 `get` 把欄位抓出來 → 對照網頁檢查結果**。

:::tip[💡 小技巧]
不確定選擇器有沒有選對，就在迴圈裡先 `print(len(soup.select("...")))`，數字不對就換個寫法。
:::

:::warning[⚠️ 常見錯誤]
如果 `soup.select()` 得到空清單，先檢查：網頁有沒有真的下載到 HTML（6-3 範例）、class 名稱有沒有打錯、大小寫是否一致。
:::

:::example[📝 例題 1：抓出所有連結的文字與網址]
**題目**：用 `BeautifulSoup` 從下面的 HTML 取出所有 `<a>` 的文字與 `href`。

```html
<nav>
  <a href="/">首頁</a>
  <a href="/books/">書庫</a>
  <a href="/search/">搜尋</a>
</nav>
```

**步驟**：

1. 解析 HTML。
2. 用 `soup.select("nav a")` 取得所有連結。
3. 印出 `link.get_text(strip=True)` 與 `link.get("href")`。

**解答**：

```python
from bs4 import BeautifulSoup

html = '<nav><a href="/">首頁</a><a href="/books/">書庫</a><a href="/search/">搜尋</a></nav>'
soup = BeautifulSoup(html, "html.parser")

for link in soup.select("nav a"):
    print(link.get_text(strip=True), link.get("href"))
```
:::

:::example[📝 例題 2：只取有 class 的元素]
**題目**：從 HTML 中取出所有 `class="price"` 的 `<span>` 裡的數字，並加總。

**步驟**：

1. 用 `soup.select("span.price")` 找到所有價格。
2. 把 `get_text(strip=True)` 的文字用 `float()` 轉換並加總。
3. 用 `try / except` 接住非數字的情況。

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
        print("不是數字：", text)

print("總計：", total)
```
:::

:::quiz[🧠 小測 6-2]
**1. `soup.select("li.book a")` 會回傳什麼？**
- [x] 所有符合這個 CSS 選擇器的元素清單
- [ ] 只有第一個符合的元素
- [ ] 一張圖片

**2. `tag.get("href")` 在元素沒有 `href` 屬性時會回傳什麼？**
- [x] `None`
- [ ] 空字串
- [ ] 程式會出錯

**3. 想取得元素裡的文字並去掉前後空白，應該用哪一句？**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text.strip`
- [ ] `tag.get_text(True)`
:::

## 6-3 擷取表格並存成 CSV

網頁上的資料表通常是 `<table>` 包著 `<tr>`（列）與 `<td>`（格）。用 `BeautifulSoup` 走過每一列，把文字抽出來，再交給前一章的 `csv` 模組存檔：

```python
import csv
from pathlib import Path
from bs4 import BeautifulSoup

html = """
<table id="scores">
  <tr><th>姓名</th><th>分數</th></tr>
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

實際抓網頁時，先用 `urllib` 下載 HTML，再交給 BeautifulSoup：

```python
import urllib.request
from bs4 import BeautifulSoup

url = "https://example.com/page"
req = urllib.request.Request(url, headers={"User-Agent": "bitstudy-demo/1.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode("utf-8")

soup = BeautifulSoup(html, "html.parser")
print(len(soup.select("table tr")), "列")
```

把結果存成 CSV：

```python
import csv
from pathlib import Path

records = [
    {"姓名": "小美", "分數": "88"},
    {"姓名": "阿明", "分數": "92"},
]

out = Path(__file__).parent / "output" / "scores.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["姓名", "分數"])
    writer.writeheader()
    writer.writerows(records)

print("已寫出：", out.name)
```

:::tip[💡 小技巧]
不是每個 `<tr>` 的第一格都是標題（`<th>`）。有些表格用 `<td>` 當標題，所以先 `print` 前兩列看看結構，再決定怎麼切。
:::

:::warning[⚠️ 常見錯誤]
`zip(header, row)` 在欄數不一致時會默默截斷。抓完之後檢查每列長度是否相同，或直接印出來核對。
:::

:::example[📝 例題 1：把 HTML 表格轉成字典清單]
**題目**：把下面的表格轉成 `[{"名稱": ..., "數量": ...}, ...]` 的格式。

```html
<table><tr><th>名稱</th><th>數量</th></tr>
<tr><td>筆</td><td>3</td></tr><tr><td>書</td><td>5</td></tr></table>
```

**步驟**：

1. 用 `soup.select("tr")` 走過每一列。
2. 把每列的文字抓成清單：`[td.get_text(strip=True) for td in tr.find_all(["th", "td"])]`。
3. 第一列當 header，其餘用 `dict(zip(header, row))` 轉成字典。

**解答**：

```python
from bs4 import BeautifulSoup

html = "<table><tr><th>名稱</th><th>數量</th></tr><tr><td>筆</td><td>3</td></tr><tr><td>書</td><td>5</td></tr></table>"
soup = BeautifulSoup(html, "html.parser")

rows = [[c.get_text(strip=True) for c in tr.find_all(["th", "td"])] for tr in soup.select("tr")]
header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```
:::

:::example[📝 例題 2：計算表格裡數字的總和]
**題目**：把上題的「數量」欄加總。

**步驟**：

1. 用 `sum(int(r["數量"]) for r in records)`。
2. 印出結果。

**解答**：

```python
records = [{"名稱": "筆", "數量": "3"}, {"名稱": "書", "數量": "5"}]
total = sum(int(r["數量"]) for r in records)
print("總數量：", total)
```
:::

:::quiz[🧠 小測 6-3]
**1. 表格中「列」的 HTML 標籤是什麼？**
- [x] `<tr>`
- [ ] `<td>`
- [ ] `<table>`

**2. 想把 HTML 表格的某一列變成「欄名 → 值」的字典，最方便的寫法是？**
- [x] `dict(zip(header, row))`
- [ ] `list(header + row)`
- [ ] `header.get(row)`

**3. 用 `urllib` 抓到 HTML 之後，為什麼要 `.decode("utf-8")`？**
- [x] 把回應的 bytes 轉成文字
- [ ] 把文字存成檔案
- [ ] 用來加密
:::

## 6-4 靜態與動態網頁、robots.txt 與禮貌

**靜態網頁**：伺服器送來的 HTML 就包含所有內容，`urllib` + `BeautifulSoup` 就能讀到。
**動態網頁**（例如需要 JavaScript 才載入的內容）：`urllib` 收到的 HTML 是空殼，真正的資料要瀏覽器執行 JavaScript 之後才會出現。這時要嘛找該網站的 API，要嘛用瀏覽器自動化工具（Playwright、Selenium）——那是更進階的主題。

**擷取之前，先看 robots.txt**。網站用 `/robots.txt` 說明哪些路徑可以讓機器人抓：

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/page"))
```

另外要守的規矩：

- **速率限制**：每抓一頁之間加 `time.sleep(1)`，不要把別人的網站打到當機。
- **標明身分**：在 `User-Agent` 寫清楚自己是誰（例如 `bitstudy-demo/1.0`）。
- **尊重著作權**：只抓公開、允許使用的資料；不要把抓到的內容直接公開發布。
- **遵守網站條款**：先看使用條款，有些網站明文禁止自動化擷取。

:::tip[💡 小技巧]
如果網頁有提供 API（搜尋「網站名 + API」），優先使用 API：資料乾淨、速度更快，而且通常是官方允許的做法。
:::

:::warning[⚠️ 常見錯誤]
`urllib` 下載到的 HTML 裡找不到你要的資料，不一定是程式寫錯——可能是動態網頁，或網站擋住了。先用瀏覽器的「檢視網頁原始碼」確認資料在不在原始 HTML 裡。
:::

:::example[📝 例題 1：判斷網頁是靜態還是動態]
**題目**：`urllib` 下載到的 HTML 裡有 `<div id="app"></div>`，幾乎沒有其他內容，但瀏覽器裡卻看得到表格。這是哪一種網頁？

**步驟**：

1. 原始 HTML 只有空容器，沒有資料。
2. 資料是在瀏覽器執行 JavaScript 後才產生。
3. 所以是動態網頁。

**解答**：動態網頁。可以找它的 API，或用瀏覽器自動化工具。
:::

:::example[📝 例題 2：用 robotparser 檢查某頁能否抓取]
**題目**：假設 `robots.txt` 寫著 `User-agent: *`、`Disallow: /private/`，用 `RobotFileParser` 檢查 `/private/report` 能不能抓取。

**步驟**：

1. 用 `RobotFileParser` 設定 robots.txt 的網址並 `read()`。
2. 呼叫 `rp.can_fetch("bitstudy-demo", "https://example.com/private/report")`。

**解答**：

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/private/report"))  # False
```
:::

:::try[🧪 試試看]
在自己的電腦用 BeautifulSoup 解析一段網頁原始碼（例如瀏覽器「檢視網頁原始碼」複製一段 HTML），用 `select` 找出其中所有的標題與連結，印出標籤文字。
:::

:::challenge[🔥 挑戰題]
寫一個 `scrape_table.py`：用 `urllib` 抓取一個公開的靜態 HTML 頁面（例如維基百科上的表格），用 BeautifulSoup 取出其中一張表格，轉成字典清單並寫成 `output/table.csv`。記得設定 Python 的 User-Agent，並在迴圈之間加 `time.sleep(1)`。
:::

:::key[🔑 名詞卡]
**HTML**：用標籤描述網頁內容的語言。**標籤（tag）、屬性（attribute）**：例如 `<a href="...">`。**開發者工具（DevTools）**：瀏覽器按 F12 開啟的檢查工具。**CSS 選擇器**：用 `class`、`id`、標籤階層指定元素的語法。**`BeautifulSoup`**：解析 HTML 的套件。**`select` / `select_one`**：用 CSS 選擇器找元素。**`get_text`**：取出元素內文字。**靜態／動態網頁**：內容在原始 HTML，或要執行 JavaScript 才有。**`robots.txt`**：網站宣告機器人可抓取範圍的檔案。**`RobotFileParser`**：讀 robots.txt 並判斷能否抓取的標準函式庫。
:::

:::quiz[🧠 小測 6-4]
**1. 用 `urllib` 下載到的 HTML 裡沒有想要的資料，但瀏覽器裡看得到，最可能的原因是什麼？**
- [x] 那是動態網頁，資料由 JavaScript 產生
- [ ] 網路壞了
- [ ] Python 不支援 HTML

**2. `robots.txt` 的用途是什麼？**
- [x] 告訴機器人可以抓取哪些路徑
- [ ] 儲存網站密碼
- [ ] 顯示網站的 RSS

**3. 寫網頁擷取程式時，哪一種做法比較有禮貌？**
- [x] 每抓一頁之間 `time.sleep(1)`，並在 User-Agent 標明自己是誰
- [ ] 一秒抓一千頁
- [ ] 隱藏自己的身分
:::

:::exam[🏆 大測：第 6 章]
**1. HTML 的 `<a>` 標籤是用來做什麼的？**
- [x] 超連結
- [ ] 段落
- [ ] 圖片

**2. 瀏覽器按 `F12` 開啟的是什麼？**
- [x] 開發者工具
- [ ] 下載管理員
- [ ] 書籤列

**3. `soup.select("p.note")` 會選到什麼？**
- [x] 所有 `class="note"` 的 `<p>` 元素
- [ ] 第一個 `<p>` 元素
- [ ] 所有 `<note>` 標籤

**4. 想取出元素的文字，並去掉前後空白，用哪一句？**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text()`
- [ ] `tag.value()`

**5. HTML 表格中，一格資料的標籤是？**
- [x] `<td>`
- [ ] `<tr>`
- [ ] `<table>`

**6. `dict(zip(header, row))` 的用途是什麼？**
- [x] 把標題列與資料列合成一個字典
- [ ] 把兩個清單相加
- [ ] 把字典轉成 JSON

**7. BeautifulSoup 要安裝哪一個套件？**
- [x] `beautifulsoup4`
- [ ] `bs4-parser`
- [ ] `html-selector`

**8. 用 `urllib` 抓到的是什麼？**
- [x] bytes，要 decode 成文字才能解析
- [ ] 直接是 BeautifulSoup 物件
- [ ] 一個 Excel 檔

**9. 哪一項不是網頁擷取應遵守的禮貌？**
- [x] 把伺服器打到回應變慢，反正不是自己的
- [ ] 在 User-Agent 標明身分
- [ ] 尊重 robots.txt

**10. 下列哪一個做法可以判斷「某頁面是否允許機器人抓取」？**
- [x] 用 `RobotFileParser` 的 `can_fetch`
- [ ] 把網頁存成 PDF
- [ ] 看網站的瀏覽次數
:::
