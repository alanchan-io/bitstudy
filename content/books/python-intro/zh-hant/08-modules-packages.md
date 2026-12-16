---
title: 模組、套件與虛擬環境
order: 8
level: 2
minutes: 22
summary: 用 import 使用標準庫與別人的程式、把自己的程式拆成模組與套件，並用 pip 與 venv 管理專案環境。
---

:::note[📌 本章重點]
寫程式不必什麼都自己來：Python 內建了豐富的**標準庫**，社群還有成千上萬的套件。這一章你會學會：用 `import` 使用模組、把自己的程式拆成模組與套件、用 `pip` 安裝套件、用 `venv` 隔離每個專案的環境。
:::

## 8-1 用 import 使用模組

**模組（module）** 就是一個 `.py` 檔。Python 內建很多模組，叫做**標準庫（standard library）**，安裝好 Python 就能直接用。

```python
import math

print(math.sqrt(16))    # 4.0
print(math.pi)         # 3.141592653589793
```

`import math` 把整個 `math` 模組載入，之後用「模組名.函式名」的方式呼叫。

### import 的四種寫法

```python
# 1) import 整個模組
import math
print(math.sqrt(16))

# 2) from 模組 import 名稱（直接取出模組中的名稱）
from math import sqrt, pi
print(sqrt(16), pi)

# 3) 取別名
import math as m
print(m.sqrt(16))

# 4) from 模組 import 名稱 as 別名
from math import sqrt as 開根號
print(開根號(16))
```

⚠️ 盡量不要寫 `from math import *`：它會把所有名字倒進你的命名空間，容易互相覆蓋，也看不出某個函式是從哪來的。

### 看模組裡有什麼

```python
import math
print(dir(math))      # 列出模組裡的所有名字
help(math.sqrt)       # 看函式的說明
```

### 幾個常用的標準庫

```python
import random
print(random.randint(1, 6))           # 擲一個骰子（1 到 6）
print(random.choice(["紅", "綠", "藍"]))   # 隨機選一個

from datetime import date
print(date.today())                    # 2026-12-15 這種格式

from statistics import mean
print(mean([80, 90, 100]))             # 90
```

:::tip[💡 小技巧]
想要某個功能，先想「標準庫有沒有」：數學用 `math`、隨機用 `random`、日期用 `datetime`、檔案路徑用 `pathlib`。少自己重造輪子。
:::

:::warning[⚠️ 常見錯誤]
模組名稱和變數名稱撞名：先 `import math` 後，如果又把 `math = 3` 當成一般變數使用，模組名稱就被數字 3 蓋掉了，這時呼叫 `math.sqrt(16)` 會出現 `AttributeError: 'int' object has no attribute 'sqrt'`。模組名請不要當成一般變數使用，也不要把函式的參數命名成 `math` 之類的模組名。
:::

:::example[📝 例題 1：用 math 算直角三角形斜邊]
**題目**：兩股長是 3 和 4，用 `math.hypot` 算出斜邊長。

**步驟**：

1. `import math`。
2. 呼叫 `math.hypot(3, 4)`。
3. 印出結果。

**解答**：

```python
import math
print(math.hypot(3, 4))   # 5.0
```
:::

:::example[📝 例題 2：抽籤程式]
**題目**：從 `["小明", "小美", "小華", "小強"]` 隨機抽出一位。

**步驟**：

1. `import random`。
2. 用 `random.choice()` 選一個。
3. 印出結果。

**解答**：

```python
import random
students = ["小明", "小美", "小華", "小強"]
print(random.choice(students))
```
:::

:::quiz[🧠 小測 8-1]
**1. 哪一行可以呼叫 `math` 模組裡的 `sqrt`？**
- [x] `import math` 之後寫 `math.sqrt(9)`
- [ ] `import math` 之後寫 `sqrt(9)`
- [ ] `import sqrt` 之後寫 `math.sqrt(9)`

**2. `from math import pi` 之後，要怎麼使用圓周率？**
- [x] `pi`
- [ ] `math.pi`
- [ ] `from.pi`

**3. 為什麼不建議 `from math import *`？**
- [x] 會把很多名字倒進命名空間，容易衝突
- [ ] 語法錯誤
- [ ] 比較慢

**4. 想產生隨機亂數，該用哪個標準庫？**
- [x] `random`
- [ ] `os`
- [ ] `json`
:::

## 8-2 建立自己的模組與套件

任何 `.py` 檔都可以被 `import`。假設你有這樣一個專案資料夾：

```text
myproject/
├─ main.py
├─ utils.py
└─ tools/
   ├─ __init__.py
   └─ text.py
```

**`utils.py`**：

```python
PI = 3.14

def add(a, b):
    return a + b
```

**`main.py`**：

```python
import utils

print(utils.add(2, 3))     # 5
print(utils.PI)            # 3.14

from utils import add
print(add(10, 20))         # 30
```

### 套件（package）

資料夾裡放一個 `__init__.py`，這個資料夾就變成一個**套件**，可以用 `資料夾.模組` 的方式匯入：

**`tools/text.py`**：

```python
def shout(text):
    return text.upper() + "!"
```

**`main.py`**：

```python
from tools.text import shout

print(shout("hello"))      # HELLO!
```

`__init__.py` 可以是空檔案；也可以在裡面寫一些程式，讓套件被匯入時一併提供常用函式。

### 模組去哪裡找？

當你寫 `import utils`，Python 會依序檢查 `sys.path` 列出的路徑：

1. 執行檔（你執行的程式）所在的資料夾。
2. `PYTHONPATH` 環境變數指定的資料夾（如果有設定）。
3. 標準庫的位置。
4. `site-packages`（用 `pip` 安裝的套件）。

```python
import sys
print(sys.path)
```

:::tip[💡 小技巧]
模組檔名請用小寫加底線（例如 `data_utils.py`），和你之後會 `import` 它時寫的名字一致。
:::

:::warning[⚠️ 常見錯誤]
**不要把自己的檔案取名叫 `random.py`、`math.py`、`json.py`** 等標準庫的名字——Python 會先找到你的檔案，結果 `import random` 變成匯入你自己，讓別人的程式全部壞掉。同樣地，也不要取名叫 `test.py`──會和測試工具衝突。
:::

:::example[📝 例題 1：把函式搬到模組]
**題目**：把下面的函式存成 `calc.py`，再從 `main.py` 匯入使用：

```python
def area(w, h):
    return w * h
```

**步驟**：

1. 新檔案 `calc.py`，寫入 `area` 函式。
2. `main.py` 寫 `from calc import area`。
3. 印出 `area(3, 4)`。

**解答**：

```python
# calc.py
def area(w, h):
    return w * h

# main.py
from calc import area
print(area(3, 4))     # 12
```
:::

:::example[📝 例題 2：建立套件]
**題目**：建立 `shapes/` 套件，裡面有 `circle.py`（`area(r)`）與 `square.py`（`area(s)`）。從 `main.py` 匯入並各呼叫一次。

**步驟**：

1. 建資料夾 `shapes/`，放一個空的 `__init__.py`。
2. 建立 `shapes/circle.py` 與 `shapes/square.py`。
3. `main.py` 用 `from shapes.circle import area as circle_area` 等。

**解答**：

```python
# shapes/circle.py
def area(r):
    return 3.14159 * r ** 2

# shapes/square.py
def area(s):
    return s * s

# main.py
from shapes.circle import area as circle_area
from shapes.square import area as square_area
print(circle_area(2), square_area(3))
```
:::

:::try[🧪 試試看]
在專案資料夾建一個 `greet.py`，寫 `def hello(name): return f"Hi, {name}"`，再從另一個檔案匯入並呼叫它。
:::

:::quiz[🧠 小測 8-2]
**1. 要讓一個資料夾變成套件，通常要放哪個檔案？**
- [x] `__init__.py`
- [ ] `index.py`
- [ ] `package.json`

**2. 檔案 `tools/text.py` 裡的 `shout` 函式，正確的匯入寫法是？**
- [x] `from tools.text import shout`
- [ ] `from tools/text import shout`
- [ ] `import shout`

**3. 為什麼不能把自己的檔案命名成 `random.py`？**
- [x] Python 會先匯入你的檔案，蓋掉標準庫的 `random`
- [ ] 檔名不能有數字
- [ ] 這樣比較慢
:::

## 8-3 pip 與虛擬環境 venv

:::tip[💡 小技巧：不想用終端機也可以]
以下指令是給需要時參考的對照。使用 Thonny 的人可從「工具 → 管理套件」以圖形介面安裝套件；初學階段不必急著背誦終端機指令。
:::

標準庫之外，還有成千上萬的**第三方套件**可以用。[PyPI](https://pypi.org/) 是這些套件的倉庫，而 `pip` 是安裝工具。

### 安裝套件

```text
python -m pip install requests
```

- `python -m pip` 和直接打 `pip` 差不多，但前者能確保你用的是同一個 Python。
- 安裝完後，就能在程式裡 `import requests`。

```text
python -m pip list            # 列出已安裝的套件
python -m pip show requests   # 看某個套件的資訊
python -m pip uninstall requests
```

### 為什麼需要虛擬環境？

如果你在 A 專案裝了 `requests 2.0`，在 B 專案需要 `requests 3.0`，全裝在電腦同一個地方就會互相打架。**虛擬環境（virtual environment）** 就是每個專案自己的一個小抽屜：

```text
python -m venv .venv
```

這會在目前資料夾建立 `.venv/` 資料夾。接著**啟用**它：

- **Windows**：`.venv\Scripts\activate`
- **macOS／Linux**：`source .venv/bin/activate`

啟用後，終端機前面會出現 `(.venv)`，表示你現在用的是這個環境。要離開時打 `deactivate`。

### 記錄這個專案用了什麼

```text
python -m pip freeze > requirements.txt
python -m pip install -r requirements.txt
```

- `requirements.txt` 記下所有套件與版本。
- 別人拿到你的專案，只要 `pip install -r requirements.txt` 就裝好一模一樣的環境。
- `.venv/` 資料夾**不要**上傳到 GitHub（加進 `.gitignore`）：它是每個人的電腦各自的檔案。

:::tip[💡 小技巧]
每個新專案的第一件事：`python -m venv .venv` → 啟用 → `pip install`。養成習慣，你就不會再被版本衝突折磨。
:::

:::warning[⚠️ 常見錯誤]
安裝完套件卻 `import` 不到，通常是「你安裝的 Python」和「你執行的 Python」不是同一個（例如一個是系統的、一個是虛擬環境的）。確認終端機前面有沒有 `(.venv)`。
:::

:::example[📝 例題 1：記錄環境]
**題目**：你已經在專案裡用 `pip install requests` 裝好了 requests。要怎麼把目前的套件清單存成 `requirements.txt`？

**步驟**：

1. 確認虛擬環境已啟用。
2. `pip freeze` 會印出所有套件與版本。
3. 用 `>` 把輸出存成檔案。

**解答**：

```text
python -m pip freeze > requirements.txt
```
:::

:::example[📝 例題 2：在新電腦重建環境]
**題目**：同事給你一個資料夾，裡面有 `requirements.txt`。你要怎麼把環境建起來？

**步驟**：

1. 建立並啟用虛擬環境。
2. 用 `pip install -r` 安裝清單裡的套件。

**解答**：

```text
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

上面是 Windows 的啟用指令；macOS／Linux 請把第二行改成 `source .venv/bin/activate`。
:::

:::try[🧪 試試看]
建立一個資料夾，做 `python -m venv .venv` 並啟用，接著 `python -m pip install requests`，再執行 `python -m pip freeze > requirements.txt`，然後打開 `requirements.txt` 查看內容。
:::

:::quiz[🧠 小測 8-3]
**1. 虛擬環境的用途是？**
- [x] 讓每個專案有自己獨立的套件版本
- [ ] 讓程式跑得比較快
- [ ] 在網路上執行 Python

**2. macOS／Linux 上啟用 `.venv` 的指令是？**
- [x] `source .venv/bin/activate`
- [ ] `.venv\Scripts\activate`
- [ ] `python -m activate`

**3. `pip freeze > requirements.txt` 的作用是？**
- [x] 把目前安裝的套件與版本存成檔案
- [ ] 下載套件
- [ ] 刪除所有套件

**4. `.venv` 資料夾要不要上傳到 GitHub？**
- [x] 不要，每個人自己的電腦重建就好
- [ ] 要，這樣別人才能用
- [ ] 要，不然程式無法跑
:::

## 8-4 標準庫導覽與 `__main__`

### `if __name__ == "__main__":` 是什麼？

每個模組都有一個內建變數 `__name__`：

- 當檔案被**直接執行**（`python hello.py`）時，`__name__` 是 `"__main__"`。
- 當檔案被**匯入**（`import hello`）時，`__name__` 是模組的名字 `"hello"`。

所以這個常見的寫法意思是「只有直接執行這個檔案時，才做這件事」：

```python
def main():
    print("程式開始")

if __name__ == "__main__":
    main()
```

為什麼要這樣寫？因為如果沒有這行判斷，別人 `import` 你的模組時，會不小心把「啟動程式」的那段也執行一遍。

### 標準庫的地圖

| 想做的事 | 模組 |
| --- | --- |
| 數學運算 | `math`、`statistics` |
| 隨機 | `random` |
| 日期時間 | `datetime`、`time` |
| 檔案與路徑 | `pathlib`、`os` |
| JSON／CSV | `json`、`csv` |
| 文字處理 | `re`（正規表達式）、`string` |
| 資料結構工具 | `collections`、`itertools`、`functools` |
| 測試 | `unittest` |
| 日誌 | `logging` |
| 命令列參數 | `argparse`、`sys` |

這些模組之後的章節都會陸續用到。想完整清單可以看 [Python 官方文件：The Python Standard Library](https://docs.python.org/3/library/)。

### 匯入時就會執行的程式碼

```python
# hello_lib.py
print("我被載入了！")      # 被 import 時就會執行

def greet():
    return "哈囉"
```

```python
import hello_lib        # 印出「我被載入了！」
print(hello_lib.greet())
```

所以模組裡只放「定義」（函式、類別、常數），不要放「會直接輸出或執行」的程式碼——除非包在 `if __name__ == "__main__":` 裡。

:::tip[💡 小技巧]
寫任何稍微大一點的程式，都從 `def main(): ...` ＋ `if __name__ == "__main__": main()` 開始。這是最常見、最整齊的進入點寫法。
:::

:::warning[⚠️ 常見錯誤]
把測試或示範程式碼直接寫在模組最上層，別人一 `import` 就會被執行。請記得放進 `if __name__ == "__main__":` 裡。
:::

:::example[📝 例題 1：判斷直接執行還是被匯入]
**題目**：寫一個 `check.py`，直接執行時印出 `"direct"`，被匯入時什麼都不做。

**步驟**：

1. 寫 `if __name__ == "__main__":`。
2. 在裡面 `print("direct")`。

**解答**：

```python
# check.py
if __name__ == "__main__":
    print("direct")
```
:::

:::example[📝 例題 2：用標準庫算統計]
**題目**：給定 `scores = [80, 95, 70, 88]`，用 `statistics` 模組印出平均與中位數。

**步驟**：

1. `from statistics import mean, median`。
2. 呼叫 `mean(scores)` 與 `median(scores)`。
3. 印出結果。

**解答**：

```python
from statistics import mean, median

scores = [80, 95, 70, 88]
print(mean(scores))     # 83.25
print(median(scores))   # 84.0
```
:::

:::try[🧪 試試看]
在資料夾裡執行 `python -m http.server 8000`（可選，需要終端機；按 Ctrl+C 結束），打開瀏覽器到 `http://localhost:8000`，觀察會發生什麼事（會把目前資料夾變成一個小網站）。
:::

:::challenge[🔥 挑戰題]
寫一個小套件 `greetings/`（含 `__init__.py`、`formal.py`、`casual.py`），各提供一個打招呼的函式；再寫 `main.py` 用 `if __name__ == "__main__":` 呼叫它們。
:::

:::key[🔑 名詞卡]
**模組**：一個 `.py` 檔。**套件**：含 `__init__.py` 的資料夾。**`import`**：載入模組。**`pip`**：安裝第三方套件的工具。**PyPI**：套件的線上倉庫。**`venv`**：虛擬環境。**`requirements.txt`**：套件清單。**`__name__`**：模組名稱；直接執行時是 `"__main__"`。
:::

:::quiz[🧠 小測 8-4]
**1. 檔案被直接執行時，`__name__` 的值是？**
- [x] `"__main__"`
- [ ] `"__init__"`
- [ ] 檔名

**2. `if __name__ == "__main__":` 的用途是？**
- [x] 只有在直接執行這個檔案時才執行程式
- [ ] 定義主函式
- [ ] 強制結束程式

**3. 想處理檔案路徑，標準庫該用哪個模組？**
- [x] `pathlib`
- [ ] `random`
- [ ] `re`
:::

:::tip[💡 小技巧]
匯入時可以取別名：`import math as m`，之後寫 `m.sqrt(9)`；也可以只取出需要的函式：`from math import sqrt`。
:::

:::exam[🏆 大測：第 8 章]
**1. 哪個是「模組」？**
- [x] 一個 `.py` 檔
- [ ] 一個資料夾
- [ ] 一個 Excel 檔

**2. `import math as m` 之後，要呼叫 `sqrt` 該寫？**
- [x] `m.sqrt(16)`
- [ ] `math.sqrt(16)`
- [ ] `sqrt(16)`

**3. 套件資料夾裡通常要有哪個檔案？**
- [x] `__init__.py`
- [ ] `__main__.txt`
- [ ] `setup.py`

**4. 用 pip 安裝套件的指令是？**
- [x] `python -m pip install 套件名`
- [ ] `python get 套件名`
- [ ] `pip create 套件名`

**5. 建立虛擬環境的指令是？**
- [x] `python -m venv .venv`
- [ ] `python venv new .venv`
- [ ] `venv create`

**6. 哪個檔案記錄了專案需要的套件？**
- [x] `requirements.txt`
- [ ] `index.html`
- [ ] `__init__.py`

**7. `__name__` 在被匯入時的值是？**
- [x] 模組的名字
- [ ] 永遠是 `"__main__"`
- [ ] `None`

**8. 為什麼不能把自己的檔案取名為 `json.py`？**
- [x] 會蓋掉標準庫的 `json` 模組
- [ ] 檔案不能有數字
- [ ] 會讓電腦變慢

**9. 哪一個模組適合處理日期？**
- [x] `datetime`
- [ ] `math`
- [ ] `csv`

**10. 要離開虛擬環境，該打什麼指令？**
- [x] `deactivate`
- [ ] `exit venv`
- [ ] `stop`

**11. `pip freeze` 的輸出是什麼？**
- [x] 目前已安裝套件與版本清單
- [ ] 今天的天氣
- [ ] 專案的程式碼

**12. 哪一句會讓程式在被 `import` 時就被執行？**
- [x] 直接寫在模組最上層的 `print("hi")`
- [ ] 寫在 `def main()` 裡的 `print("hi")`
- [ ] 寫在 `if __name__ == "__main__":` 裡的 `print("hi")`
:::
