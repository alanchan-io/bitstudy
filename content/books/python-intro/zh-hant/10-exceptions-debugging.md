---
title: 例外處理、除錯與日誌
order: 10
level: 2
minutes: 22
summary: 用 try / except 優雅地面對錯誤、用 raise 拋出與自訂例外，學會讀 traceback、用 breakpoint 除錯，以及用 logging 寫正式的日誌。
---

:::note[📌 本章重點]
程式總會出錯：檔案不存在、使用者輸入錯、網路斷線。這一章教你三件事：① 用 `try / except` **接住**錯誤 ② 用 `raise` **主動拋出**錯誤 ③ 用除錯工具與 `logging` **找出**錯誤。
:::

## 10-1 例外是什麼？try / except

當 Python 遇到沒辦法繼續的情況（例如 `int("abc")`），它會**拋出例外（exception）**。如果沒人接住，程式就結束，並印出 **traceback**。

```python
n = int("abc")
# ValueError: invalid literal for int() with base 10: 'abc'
```

我們可以用 `try / except` **接住**例外，讓程式繼續跑：

```python
try:
    n = int(input("請輸入一個數字："))
    print(f"你輸入的是 {n}")
except ValueError:
    print("這不是一個數字！")
```

- `try` 區塊：放「可能會出錯」的程式碼。
- `except ValueError:`：如果發生 `ValueError`，就執行這裡。

### 多個 except

```python
try:
    a = int(input("被除數："))
    b = int(input("除數："))
    print(a / b)
except ValueError:
    print("請輸入數字")
except ZeroDivisionError:
    print("除數不能是 0")
```

也可以把錯誤物件接起來看訊息：

```python
try:
    int("abc")
except ValueError as e:
    print("錯誤訊息：", e)       # invalid literal for int() ...
```

### else 與 finally

```python
try:
    n = int(input("數字："))
except ValueError:
    print("輸入錯誤")
else:
    print("轉換成功：", n)      # 沒有出錯時才執行
finally:
    print("這一行一定會執行")    # 不管有沒有出錯都會執行
```

`finally` 常用來關閉檔案、釋放資源。

### 常見的例外種類

| 例外 | 常見原因 |
| --- | --- |
| `ValueError` | 值不合法（`int("abc")`） |
| `TypeError` | 型別錯誤（`"a" + 1`） |
| `ZeroDivisionError` | 除以 0 |
| `IndexError` | 索引超出範圍 |
| `KeyError` | 字典沒有這個鍵 |
| `FileNotFoundError` | 檔案不存在 |
| `NameError` | 變數未定義 |

:::tip[💡 小技巧]
`except` 要盡量**具體**：寫 `except ValueError:` 而不是 `except:`。這樣真正的 bug 才不會被吞掉。
:::

:::warning[⚠️ 常見錯誤]
不要寫裸的 `except:` 或 `except BaseException:`——它會連 `KeyboardInterrupt`（你按 Ctrl+C）都接住，讓程式停不下來，也把真正的錯誤藏起來。
:::

:::example[📝 例題 1：安全的整數輸入]
**題目**：一直請使用者輸入整數，直到輸入正確為止。

**步驟**：

1. 用 `while True` 不斷詢問。
2. `try` 裡做 `int(input(...))`。
3. 成功就 `break`；`except ValueError` 就印「請重新輸入」。

**解答**：

```python
while True:
    try:
        n = int(input("請輸入整數："))
        break
    except ValueError:
        print("請重新輸入")
print("你輸入了", n)
```
:::

:::example[📝 例題 2：除法錯誤處理]
**題目**：讀進兩個數字並相除；遇到 `ValueError` 或 `ZeroDivisionError` 分別印出不同的訊息。

**步驟**：

1. `try` 裡讀進兩個數並相除。
2. 依序寫兩個 `except`。
3. 加一個 `finally` 印出「計算結束」。

**解答**：

```python
try:
    a = int(input("a: "))
    b = int(input("b: "))
    print(a / b)
except ValueError:
    print("請輸入整數")
except ZeroDivisionError:
    print("除數不能是 0")
finally:
    print("計算結束")
```
:::

:::try[🧪 試試看]
把上面的程式執行並觀察，分別輸入 `abc`、`3` 和 `0`、`6` 和 `2`，觀察三種結果。
:::

:::quiz[🧠 小測 10-1]
**1. `try / except` 的用途是？**
- [x] 接住可能發生的例外，讓程式繼續執行
- [ ] 讓程式變快
- [ ] 定義新的函式

**2. `int("abc")` 會拋出哪一種例外？**
- [x] `ValueError`
- [ ] `TypeError`
- [ ] `KeyError`

**3. `finally` 區塊什麼時候執行？**
- [x] 不管有沒有發生例外都會執行
- [ ] 只有出錯時
- [ ] 只有沒出錯時

**4. 為什麼不建議寫 `except:`（不指定種類）？**
- [x] 會把真正的錯誤也一起吞掉
- [ ] 語法錯誤
- [ ] 速度太慢
:::

## 10-2 raise 與自訂例外

### 主動拋出例外：raise

當你發現資料不合理，可以**主動**拋出例外，讓錯誤訊息更清楚：

```python
def set_age(age):
    if age < 0:
        raise ValueError("年齡不能是負數")
    return age

set_age(-5)     # ValueError: 年齡不能是負數
```

### 自訂例外類別

想要更有辨識度的錯誤，可以自己定義例外類別（繼承 `Exception`）：

```python
class BalanceError(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise BalanceError(f"餘額不足：{balance} < {amount}")
    return balance - amount

try:
    withdraw(100, 150)
except BalanceError as e:
    print("錯誤：", e)       # 錯誤： 餘額不足：100 < 150
```

自訂例外在大型專案很好用：呼叫的人可以只接住你的例外，不會跟別的錯誤混在一起。

### 重新拋出：raise

```python
try:
    do_something()
except ValueError:
    print("先記錄一下")
    raise            # 把原本的例外再拋出去
```

### 例外鏈：raise ... from ...

```python
try:
    with open("config.json", encoding="utf-8") as f:
        data = f.read()
except FileNotFoundError as e:
    raise RuntimeError("載入設定失敗") from e
```

`from e` 會把原始錯誤保留在 traceback 裡，除錯時看得到「真正的原因」。

### 常用的 raise 時機

- 參數不合法的時候（`ValueError`）。
- 型別不對的時候（`TypeError`）。
- 找不到項目時（`KeyError`、`LookupError`）。
- 狀態不正確的時候（自訂例外）。

:::tip[💡 小技巧]
錯誤訊息要寫「發生什麼事 ＋ 怎麼修」：`"年齡不能是負數，請輸入 0 以上的整數"` 比 `"錯誤"` 有用一百倍。
:::

:::warning[⚠️ 常見錯誤]
`raise ValueError` 和 `raise ValueError("訊息")` 都可以，但沒給訊息時 traceback 會很難讀。請盡量附上說明。
:::

:::example[📝 例題 1：檢查成績]
**題目**：寫一個 `check_score(score)`：分數不在 0–100 之間時拋出 `ValueError`。

**步驟**：

1. 用 `if` 檢查 `score < 0 or score > 100`。
2. 成立就 `raise ValueError(...)`。
3. 合法就回傳 `score`。

**解答**：

```python
def check_score(score):
    if score < 0 or score > 100:
        raise ValueError(f"分數必須在 0 到 100 之間，收到 {score}")
    return score

try:
    check_score(120)
except ValueError as e:
    print(e)     # 分數必須在 0 到 100 之間，收到 120
```
:::

:::example[📝 例題 2：自訂例外]
**題目**：定義 `EmptyCartError`，寫一個 `checkout(cart)`：購物車是空的就拋出這個例外。

**步驟**：

1. `class EmptyCartError(Exception): pass`。
2. `if not cart: raise EmptyCartError("購物車是空的")`。
3. 用 `try / except EmptyCartError` 接住並印出訊息。

**解答**：

```python
class EmptyCartError(Exception):
    pass

def checkout(cart):
    if not cart:
        raise EmptyCartError("購物車是空的")
    return f"結帳 {len(cart)} 件商品"

try:
    checkout([])
except EmptyCartError as e:
    print("錯誤：", e)     # 錯誤： 購物車是空的
```
:::

:::try[🧪 試試看]
寫一個 `sqrt_safe(x)`：`x < 0` 時 `raise ValueError("不能對負數開根號")`，否則回傳 `x ** 0.5`。
:::

:::quiz[🧠 小測 10-2]
**1. 主動拋出例外要用哪個關鍵字？**
- [x] `raise`
- [ ] `throw`
- [ ] `except`

**2. 自訂例外類別通常繼承誰？**
- [x] `Exception`
- [ ] `object`
- [ ] `Error`

**3. `raise RuntimeError("...") from e` 的用途是？**
- [x] 把原本的例外保留在錯誤鏈裡
- [ ] 忽略例外
- [ ] 重新執行 `try` 區塊
:::

## 10-3 除錯：traceback、assert 與 breakpoint

### 讀 traceback

```text
Traceback (most recent call last):
  File "app.py", line 12, in <module>
    main()
  File "app.py", line 8, in main
    print(1 / 0)
ZeroDivisionError: division by zero
```

- **從最下面往上看**：最後一行是錯誤的種類與訊息。
- 往上一行是出錯的那行程式碼（例如 `print(1 / 0)`）。
- 再往上的 `File ...` 行（也就是最下面那個 `File` 行，例如 `File "app.py", line 8, in main`）才是程式碼實際出錯的位置。
- 更上面的 `File` 行是呼叫堆疊（誰呼叫了誰）。

### print 除錯與 f-string `=`

```python
x = 42
print(f"{x=}")      # x=42
print(f"{x * 2=}")  # x * 2=84
```

加個 `=` 就會同時印出「式子」和「結果」，比 `print("x:", x)` 快很多。

### assert：斷言

```python
def average(scores):
    assert len(scores) > 0, "scores 不能是空的"
    return sum(scores) / len(scores)
```

- `assert 條件, "訊息"`：條件不成立就拋出 `AssertionError`。
- 注意：用 `python -O` 執行時，assert 會被**跳過**，所以不要用它檢查使用者輸入。

### breakpoint()：進入互動式除錯器

在程式裡想停下來的地方寫一行 `breakpoint()`，執行後會停在 **pdb**：

```python
def buggy(x):
    breakpoint()       # 程式會停在這裡
    return x + 1

buggy(41)
```

常用指令：

| 指令 | 作用 |
| --- | --- |
| `n` | 下一行（next） |
| `s` | 進入函式（step） |
| `c` | 繼續執行（continue） |
| `p 變數` | 印出變數的值 |
| `l` | 顯示目前的程式碼 |
| `q` | 離開除錯器 |

在 Thonny 請用圖形除錯按鈕；上面的文字指令是命令列 pdb 的對照。

### 除錯的心法

1. **重現問題**：找到一份一定會出錯的輸入。
2. **縮小範圍**：用二分法——程式有 100 行，就先看第 50 行附近的值對不對。
3. **說給鴨子聽**（橡皮鴨除錯法）：把程式一行一行唸給別人（或自己）聽，常常唸到一半就發現問題。
4. **一次只改一個地方**，改完就重跑。

:::tip[💡 小技巧]
`print(f"{變數=}")` 和 `breakpoint()` 是兩個超好用的除錯武器。先從前者開始，複雜的再用後者。
:::

:::warning[⚠️ 常見錯誤]
`assert` 不是用來驗證使用者輸入的——`python -O` 會把 assert 全部優化掉。要檢查資料請用 `if ...: raise ValueError(...)`。
:::

:::example[📝 例題 1：找出 bug]
**題目**：下面的函式想算出平均，但輸入空清單時會出錯。用 assert 加上說明。

```python
def average(scores):
    return sum(scores) / len(scores)
```

**步驟**：

1. 判斷 `scores` 是不是空的。
2. 用 `assert len(scores) > 0, "scores 不能是空的"`。
3. 再回傳平均。

**解答**：

```python
def average(scores):
    assert len(scores) > 0, "scores 不能是空的"
    return sum(scores) / len(scores)

average([])      # AssertionError: scores 不能是空的
```
:::

:::example[📝 例題 2：用 print 追蹤迴圈]
**題目**：下面這個迴圈預期要加總 1 到 5，卻不太對。用 `f"{total=}"` 印出每一輪的值來找問題。

```python
total = 0
for i in range(1, 5):
    total += i
print(total)
```

**步驟**：

1. 在迴圈裡印出 `i` 與 `total`。
2. 發現只加到 4（`range(1, 5)` 不含 5）。
3. 改成 `range(1, 6)`。

**解答**：

```python
total = 0
for i in range(1, 6):
    total += i
    print(f"{i=}, {total=}")
print(total)     # 15
```
:::

:::try[🧪 試試看]
寫一個函式，裡面放 `breakpoint()`，執行後在 pdb 打 `n`、`p`、`c`、`q`，體驗一下互動除錯。
:::

:::quiz[🧠 小測 10-3]
**1. 讀 traceback 時，應該先看哪裡？**
- [x] 最後一行（錯誤種類與訊息）
- [ ] 第一行
- [ ] 中間的檔案路徑

**2. `breakpoint()` 會發生什麼事？**
- [x] 程式停在那一行，進入 pdb 除錯器
- [ ] 程式結束
- [ ] 印出所有變數

**3. 為什麼不要用 assert 檢查使用者輸入？**
- [x] 用 `python -O` 執行時 assert 會被跳過
- [ ] assert 只能用在字串
- [ ] assert 太慢

**4. 在 pdb 裡，想「繼續執行到下一個中斷點或結束」要按？**
- [x] `c`
- [ ] `n`
- [ ] `q`
:::

## 10-4 logging：正式的日誌

`print` 適合學習與小程式；正式專案通常用 **`logging`** 模組：可以控制顯示等級、加上時間、輸出到檔案。

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)

logging.debug("除錯細節")
logging.info("程式開始")
logging.warning("磁碟空間不足")
logging.error("發生錯誤")
```

輸出（debug 不會顯示，因為等級設在 INFO）：

```text
2026-12-15 10:00:00,123 [INFO] 程式開始
2026-12-15 10:00:00,124 [WARNING] 磁碟空間不足
2026-12-15 10:00:00,124 [ERROR] 發生錯誤
```

### 五個等級

| 等級 | 用途 |
| --- | --- |
| `DEBUG` | 開發時的細節 |
| `INFO` | 一般資訊（開始、完成） |
| `WARNING` | 略有不妥，但還能跑 |
| `ERROR` | 有功能失敗了 |
| `CRITICAL` | 整個系統要掛了 |

等級越高越嚴重。設定 `level=logging.WARNING` 時，`DEBUG` 和 `INFO` 都不會印出來。

### 輸出到檔案

```python
logging.basicConfig(
    filename="app.log",
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)
```

（`encoding` 參數需要 Python 3.9 以上。）

### 用 logger 而不是 root logger

大型專案中，每個模組各自拿一個 logger：

```python
import logging

logger = logging.getLogger(__name__)

logger.info("模組開始載入")
```

好處是日誌裡會知道是哪個模組寫的，也可以分別設定等級。

:::tip[💡 小技巧]
開發時用 `logging.debug()` 留下細節；上線時把等級調成 `INFO` 或 `WARNING`，就能關閉雜訊而不必刪程式碼。
:::

:::warning[⚠️ 常見錯誤]
在迴圈裡一直 `logging.info` 印大量重複訊息會拖慢程式，也可能把日誌檔塞爆。請只在有意義的地方記錄。
:::

:::example[📝 例題 1：用 logging 記錄除法]
**題目**：寫一段程式：令 `a = 10`、`b = 0`，計算 `a / b` 並用 `try / except` 處理除以 0。成功時用 `logging.info` 記錄結果，除以 0 時用 `logging.error` 記錄錯誤。

**步驟**：

1. `logging.basicConfig(level=logging.INFO)`。
2. `try`: 相除成功 → `logging.info("結果是 %s", a / b)`。
3. `except ZeroDivisionError`: 用 `logging.error` 記錄。

**解答**：

```python
import logging

logging.basicConfig(level=logging.INFO, format="[%(levelname)s] %(message)s")

try:
    a, b = 10, 0
    logging.info("結果是 %s", a / b)
except ZeroDivisionError:
    logging.error("除數不能是 0")
```
:::

:::example[📝 例題 2：把日誌寫進檔案]
**題目**：設定 logging 讓訊息寫進 `app.log`（UTF-8），並印出三種不同等級的訊息。

**步驟**：

1. `basicConfig(filename="app.log", level=logging.DEBUG, ...)`。
2. 分別 `logging.info`、`logging.warning`、`logging.error`。
3. 打開 `app.log` 確認內容。

**解答**：

```python
import logging

logging.basicConfig(
    filename="app.log",
    level=logging.DEBUG,
    format="%(asctime)s [%(levelname)s] %(message)s",
    encoding="utf-8",
)

logging.info("程式啟動")
logging.warning("這只是警告")
logging.error("發生錯誤")
```
:::

:::try[🧪 試試看]
把範例的 `level` 改成 `logging.WARNING`，再執行一次，查看哪些訊息消失了。
:::

:::challenge[🔥 挑戰題]
寫一個 `safe_divide(a, b)` 函式：用 logging 記錄每次呼叫的參數與結果；遇到除以 0 時用 `logging.exception(...)` 印出完整 traceback 並回傳 `None`。
:::

:::key[🔑 名詞卡]
**例外（exception）**：程式執行時的錯誤。**`try / except / else / finally`**：接住例外的結構。**`raise`**：主動拋出例外。**自訂例外**：繼承 `Exception` 的類別。**traceback**：錯誤發生時的呼叫堆疊。**`assert`**：斷言。**`breakpoint()`**：進入 pdb 除錯器。**`logging`**：可控制等級、時間、輸出的日誌工具。
:::

:::quiz[🧠 小測 10-4]
**1. logging 的等級由低到高是？**
- [x] DEBUG < INFO < WARNING < ERROR < CRITICAL
- [ ] INFO < DEBUG < ERROR < WARNING
- [ ] ERROR < WARNING < INFO < DEBUG

**2. 把日誌寫進檔案要設定哪個參數？**
- [x] `filename=`
- [ ] `file=`
- [ ] `path=`

**3. 為什麼要用 `logger = logging.getLogger(__name__)`？**
- [x] 日誌會知道是從哪個模組來的
- [ ] 寫得比較短
- [ ] 沒有特別原因
:::

:::tip[💡 小技巧]
多種例外可以合在同一個 `except`：`except (ValueError, TypeError) as e:`——處理方式相同時，不必分開寫兩段。
:::

:::exam[🏆 大測：第 10 章]
**1. 哪個關鍵字開頭，寫「可能會出錯」的程式碼？**
- [x] `try`
- [ ] `except`
- [ ] `raise`

**2. `int("abc")` 會拋出什麼？**
- [x] `ValueError`
- [ ] `IndexError`
- [ ] `NameError`

**3. `10 / 0` 會拋出什麼？**
- [x] `ZeroDivisionError`
- [ ] `ValueError`
- [ ] `TypeError`

**4. `finally` 區塊會執行嗎？**
- [x] 不管有沒有例外都會
- [ ] 只有成功時
- [ ] 只有失敗時

**5. 主動拋出例外的語法是？**
- [x] `raise ValueError("訊息")`
- [ ] `throw ValueError("訊息")`
- [ ] `raise(ValueError)`

**6. 自訂例外要繼承哪個類別？**
- [x] `Exception`
- [ ] `Error`
- [ ] `BaseError`

**7. traceback 的最後一行通常告訴你什麼？**
- [x] 錯誤的種類與訊息
- [ ] 程式的作者
- [ ] 執行時間

**8. `python -O` 執行時，哪個會被跳過？**
- [x] `assert`
- [ ] `try`
- [ ] `logging`

**9. 進入互動式除錯器的內建函式是？**
- [x] `breakpoint()`
- [ ] `debug()`
- [ ] `pdb()`

**10. 哪一個 logging 等級最嚴重？**
- [x] `CRITICAL`
- [ ] `DEBUG`
- [ ] `INFO`

**11. 想關掉一堆 INFO 訊息、只看警告以上，要設？**
- [x] `level=logging.WARNING`
- [ ] `level=logging.DEBUG`
- [ ] `level=logging.INFO`

**12. 哪個寫法會把原始例外保留在錯誤鏈裡？**
- [x] `raise RuntimeError("失敗") from e`
- [ ] `raise RuntimeError("失敗")`
- [ ] `print(e)`
:::
