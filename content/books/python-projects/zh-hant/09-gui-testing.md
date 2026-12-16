---
title: 簡單圖形介面與測試
order: 9
level: 3
minutes: 24
summary: '用 Tkinter 做一個會選檔、按按鈕、顯示結果的小視窗，並用 pytest 為核心邏輯寫測試。'
---

:::note[📌 本章重點]
不是每個人都願意打命令列；一個小視窗能讓工具更好分享。這一章用內建的 `tkinter` 做圖形介面，並把「核心邏輯」抽出來，用 `pytest` 寫自動測試，確保改程式之後不會弄壞原本的功能。`pytest` 是外部套件，請先用 Thonny「工具 → 管理套件」安裝。
:::

## 9-1 Tkinter 第一個視窗

`tkinter` 是 Python 內建的圖形介面（GUI）函式庫，不用另外安裝。最小的視窗長這樣：

```python
import tkinter as tk

root = tk.Tk()
root.title("我的第一個視窗")
root.geometry("400x300")

label = tk.Label(root, text="Hello, Tkinter!")
label.pack(pady=20)

root.mainloop()
```

拆開來看：

1. `root = tk.Tk()`：建立主視窗。
2. `root.title(...)`、`root.geometry("400x300")`：設定標題與大小。
3. `tk.Label(...)`：建立文字標籤（widget）。
4. `label.pack(...)`：把標籤放進視窗，`pady=20` 是上下留白。
5. `root.mainloop()`：進入事件迴圈，等待使用者操作。

常見的 widget：

| Widget | 用途 |
| --- | --- |
| `Label` | 文字標籤 |
| `Button` | 按鈕（`command=` 指定按下去要呼叫的函式） |
| `Entry` | 單行輸入框 |
| `Text` | 多行輸入／顯示區 |
| `Frame` | 容器，用來分組 |

排版可以用 `.pack()`（由上而下）、`.grid(row=, column=)`（表格狀）。

:::tip[💡 小技巧]
`root.mainloop()` 一定要放在程式的最後；它會讓視窗保持開啟，直到你關掉視窗。
:::

:::warning[⚠️ 常見錯誤]
`Button` 的 `command=choose_file` 是「函式本身」，不要加括號寫成 `command=choose_file()`——加了括號會在建立按鈕時馬上執行，而不是等到按下按鈕。
:::

:::example[📝 例題 1：建立最基本的視窗]
**題目**：寫一個程式，開一個 360×240 的視窗，標題「測試視窗」，中間放一個顯示「你好」的標籤。

**步驟**：

1. `root = tk.Tk()`。
2. `root.title("測試視窗")`、`root.geometry("360x240")`。
3. `tk.Label(root, text="你好").pack(pady=20)`，最後 `root.mainloop()`。

**解答**：

```python
import tkinter as tk

root = tk.Tk()
root.title("測試視窗")
root.geometry("360x240")
tk.Label(root, text="你好").pack(pady=20)
root.mainloop()
```
:::

:::example[📝 例題 2：按鈕顯示訊息]
**題目**：加一個按鈕，按下後把標籤文字改成「已按下」。

**步驟**：

1. 建立標籤和按鈕。
2. 寫一個函式 `on_click()`，用 `label.config(text="已按下")` 改文字。
3. 按鈕設定 `command=on_click`。

**解答**：

```python
import tkinter as tk

root = tk.Tk()
root.title("按鈕範例")

label = tk.Label(root, text="尚未按下")
label.pack(pady=10)


def on_click():
    label.config(text="已按下")


tk.Button(root, text="按我", command=on_click).pack()
root.mainloop()
```
:::

:::quiz[🧠 小測 9-1]
**1. 建立 Tkinter 的主視窗，應該用哪一句？**
- [x] `tk.Tk()`
- [ ] `tk.Window()`
- [ ] `tk.root()`

**2. 讓視窗保持開啟、等待操作的函式是？**
- [x] `root.mainloop()`
- [ ] `root.show()`
- [ ] `root.wait()`

**3. `Button` 的 `command=` 要放什麼？**
- [x] 函式本身（不加括號）
- [ ] 函式的呼叫結果
- [ ] 一段文字
:::

## 9-2 選檔、按鈕與結果顯示

最實用的小工具介面就是：「選一個檔案 → 按一個按鈕 → 看結果」。用 `filedialog` 選檔、`messagebox` 顯示訊息：

```python
import tkinter as tk
from tkinter import filedialog, messagebox
from pathlib import Path


def choose_file() -> None:
    filename = filedialog.askopenfilename(
        title="選擇 CSV 檔案",
        filetypes=[("CSV 檔案", "*.csv"), ("所有檔案", "*.*")],
    )
    if not filename:
        return
    path = Path(filename)
    result_label.config(text=f"已選擇：{path.name}")


root = tk.Tk()
root.title("報表小工具")
root.geometry("420x200")

tk.Button(root, text="選擇檔案", command=choose_file).pack(pady=10)
result_label = tk.Label(root, text="尚未選擇檔案")
result_label.pack()

root.mainloop()
```

- `filedialog.askopenfilename()` 會開啟系統的選檔視窗，回傳**檔案的路徑字串**；使用者按取消時回傳空字串 `""`。
- `filetypes` 限制看到的檔案類型。
- `messagebox.showinfo("標題", "訊息")` 可以跳出提示框。

好的做法是**把核心邏輯獨立成函式**，介面只負責呼叫它：

```python
def summarize(path: Path) -> str:
    """讀取 CSV，回傳『共 N 筆』這樣的摘要文字。"""
    import csv

    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    return f"共 {len(rows)} 筆資料"
```

這樣一來，`summarize()` 不需要視窗就能測試（下一節會用到）。

:::tip[💡 小技巧]
把「讀檔案、算數字、產文字」放在普通函式裡，把「開視窗、接按鈕」放在另一個檔案。程式碼分得開，測試才好寫、出錯也容易找。
:::

:::warning[⚠️ 常見錯誤]
`askopenfilename()` 回傳的可能是空字串（使用者取消），記得先檢查 `if not filename: return`，不然後面用空路徑開檔會出錯。
:::

:::example[📝 例題 1：顯示檔名與所在資料夾]
**題目**：選完檔案後，在標籤顯示檔名和所在的資料夾名稱（用 `Path` 取得）。

**步驟**：

1. 用 `path = Path(filename)`。
2. `path.name` 是檔名、`path.parent.name` 是資料夾名稱。
3. 用 `result_label.config(text=...)` 更新。

**解答**：

```python
from pathlib import Path

filename = "/home/me/documents/report.csv"
path = Path(filename)
text = f"檔案：{path.name}（在 {path.parent.name}）"
print(text)
```
:::

:::example[📝 例題 2：沒有選檔就不計算]
**題目**：按下「計算」按鈕時，如果還沒選檔案，用 `messagebox` 顯示提示。

**步驟**：

1. 用變數 `selected_path: Path | None = None` 記住選到的檔案。
2. 按下計算時檢查 `if selected_path is None:`，呼叫 `messagebox.showwarning("提示", "請先選擇檔案")`。
3. 否則呼叫 `summarize(selected_path)` 並更新標籤。

**解答**：

```python
from pathlib import Path
from tkinter import messagebox

selected_path: Path | None = None
if selected_path is None:
    messagebox.showwarning("提示", "請先選擇檔案")
else:
    print("開始計算", selected_path.name)
```
:::

:::quiz[🧠 小測 9-2]
**1. `filedialog.askopenfilename()` 在使用者按取消時回傳什麼？**
- [x] 空字串 `""`
- [ ] `None`
- [ ] 程式跳出錯誤

**2. 為什麼要把核心邏輯（例如讀 CSV、計算）放在獨立函式？**
- [x] 不需要視窗就能測試，也比較好重用
- [ ] 讓視窗變大
- [ ] 這是 Tkinter 的規定

**3. 要用跳出對話框顯示警告，應該用？**
- [x] `messagebox.showwarning(...)`
- [ ] `print(...)`
- [ ] `Label(...)`
:::

## 9-3 用 pytest 寫測試

程式改來改去，最怕「本來好的功能被改壞」。**自動化測試**就是一些檢查用的程式碼：執行後它會自動確認每個函式的輸出正不正確，不用每次用人手點一遍。

`pytest` 是最常用的測試工具（先在 Thonny 安裝 `pytest`）。慣例是把測試寫在 `test_` 開頭的檔案、`test_` 開頭的函式，內容用 `assert`：

```python
# report.py
def total_amounts(rows: list[dict]) -> int:
    return sum(int(row["amount"]) for row in rows)
```

```python
# test_report.py
from report import total_amounts


def test_total_amounts_basic():
    rows = [{"amount": "10"}, {"amount": "20"}]
    assert total_amounts(rows) == 30


def test_total_amounts_empty():
    assert total_amounts([]) == 0
```

執行方式：

- **有終端機**：在專案資料夾執行 `pytest`（或 `python -m pytest`）。
- **只用 Thonny**：在測試檔最後加上：

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```

然後在 Thonny 直接按「執行」這個測試檔，就會看到測試結果。

`tmp_path` 是 pytest 提供的暫存資料夾，用來在測試裡建立暫時的檔案（不會弄亂你的電腦）：

```python
import csv
from pathlib import Path


def read_rows(path: Path) -> list[dict]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def test_read_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n", encoding="utf-8")
    rows = read_rows(path)
    assert len(rows) == 1
    assert rows[0]["amount"] == "100"
```

:::tip[💡 小技巧]
一個測試只驗證一件事，名字寫清楚它在驗什麼（例如 `test_total_amounts_empty`）。測試失敗時，你馬上知道是哪個功能壞了。
:::

:::warning[⚠️ 常見錯誤]
測試函式名稱不是 `test_` 開頭，pytest 就不會執行它。檔名與函式名稱都要以 `test_` 開頭。
:::

:::example[📝 例題 1：為一個函式寫兩個測試]
**題目**：函式 `is_even(n)` 回傳 `n % 2 == 0`。請寫兩個測試：偶數回傳 True、奇數回傳 False。

**步驟**：

1. 建立 `test_even.py`，匯入 `is_even`。
2. 寫 `test_is_even_true()` 用 `assert is_even(4)`。
3. 寫 `test_is_even_false()` 用 `assert not is_even(3)`。

**解答**：

```python
from report import is_even


def test_is_even_true():
    assert is_even(4)


def test_is_even_false():
    assert not is_even(3)
```
:::

:::example[📝 例題 2：用 tmp_path 測試讀檔]
**題目**：寫一個測試，用 `tmp_path` 建立一份兩列資料的 CSV，檢查 `read_rows()` 讀到 2 筆。

**步驟**：

1. `path = tmp_path / "sample.csv"`。
2. `path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")`。
3. `assert len(read_rows(path)) == 2`。

**解答**：

```python
from report import read_rows


def test_read_rows_two_rows(tmp_path):
    path = tmp_path / "sample.csv"
    path.write_text("date,amount\n2026-01-01,100\n2026-01-02,200\n", encoding="utf-8")
    assert len(read_rows(path)) == 2
```
:::

:::quiz[🧠 小測 9-3]
**1. pytest 會自動執行哪些函式？**
- [x] 名稱以 `test_` 開頭的函式
- [ ] 所有函式
- [ ] 只有 `main()` 函式

**2. 測試裡用哪個語句檢查結果是否正確？**
- [x] `assert`
- [ ] `print`
- [ ] `check`

**3. `tmp_path` 是什麼？**
- [x] pytest 提供的暫存資料夾，用來建立測試檔案
- [ ] 一個函式
- [ ] 電腦的暫存資料夾，需要自己清
:::

## 9-4 把測試接進工作流程

寫了測試之後，什麼時候跑？答案是：**每次改程式之後、分享給別人之前**。把測試變成習慣：

1. 先寫一個小函式（核心邏輯）。
2. 為它寫 1–3 個測試（正常情況、邊界情況、錯誤情況）。
3. 改完程式再跑一次測試；全部綠色就放心。

**錯誤情況**也可以用測試檢查——用 `pytest.raises`：

```python
import pytest


def parse_amount(text: str) -> int:
    return int(text)


def test_parse_amount_ok():
    assert parse_amount("120") == 120


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```

專案可以長這樣：

```text
organizer/
├── report.py           ← 核心邏輯（可以被 import、可以測試）
├── test_report.py      ← 測試
├── gui.py              ← Tkinter 介面（只呼叫 report.py）
└── README.md
```

`gui.py` 只負責「收輸入、呼叫 `report.py`、顯示結果」；`test_report.py` 只測 `report.py`，不需要開視窗。

:::tip[💡 小技巧]
一個小小的工作流程：**改一行 → 跑測試 → 綠了就繼續**。不要等寫完一大堆才跑，那時候很難知道是哪一步出的錯。
:::

:::warning[⚠️ 常見錯誤]
不要為了讓測試通過而把測試改鬆（例如把 `assert` 刪掉）。測試失敗通常是程式有問題，先找出原因。
:::

:::example[📝 例題 1：測試會拋出例外的情況]
**題目**：寫一個測試，確認 `parse_amount("abc")` 會拋出 `ValueError`。

**步驟**：

1. 用 `with pytest.raises(ValueError):` 包住呼叫。
2. 在裡面呼叫 `parse_amount("abc")`。

**解答**：

```python
import pytest


def test_parse_amount_invalid():
    with pytest.raises(ValueError):
        parse_amount("abc")
```
:::

:::example[📝 例題 2：用 Thonny 執行測試檔]
**題目**：不想開終端機，怎麼在 Thonny 裡執行 `test_report.py`？

**步驟**：

1. 在測試檔結尾加上 `if __name__ == "__main__": import pytest; raise SystemExit(pytest.main([__file__]))`。
2. 在 Thonny 開啟那個測試檔，按「執行」。
3. 下方 Shell 會顯示測試結果（有幾個 passed）。

**解答**：

```python
if __name__ == "__main__":
    import pytest
    raise SystemExit(pytest.main([__file__]))
```
:::

:::try[🧪 試試看]
為第 3 章寫過的 `total_amounts()` 寫三個測試：正常加總、空清單回傳 0、含有非數字時會拋出 `ValueError`。在 Thonny 執行測試檔，確認三個都通過。
:::

:::challenge[🔥 挑戰題]
替第 2 章的 `plan_moves()` 寫測試：用 `tmp_path` 建立幾個檔案，檢查回傳的清單數量和目的地路徑是否正確。
:::

:::key[🔑 名詞卡]
**Tkinter**：Python 內建的圖形介面函式庫。**widget**：視窗上的元件（Label、Button、Entry…）。**`mainloop()`**：讓視窗保持開啟的事件迴圈。**`filedialog.askopenfilename`**：開選檔視窗。**`messagebox`**：顯示提示框。**pytest**：常用的測試框架。**`assert`**：測試裡的斷言。**`tmp_path`**：pytest 給的暫存資料夾 fixture。**`pytest.raises`**：確認某段程式會拋出指定例外。
:::

:::quiz[🧠 小測 9-4]
**1. 測試 `parse_amount("abc")` 會拋出 `ValueError`，應該用哪個寫法？**
- [x] `with pytest.raises(ValueError): parse_amount("abc")`
- [ ] `assert parse_amount("abc") == ValueError`
- [ ] `try: parse_amount("abc")`

**2. 一個好專案的檔案結構中，核心邏輯放在哪裡？**
- [x] 獨立成一個模組（例如 `report.py`），可以被 import 與測試
- [ ] 寫在 `gui.py` 的最裡面
- [ ] 寫在 README

**3. 測試失敗時，正確的做法是？**
- [x] 找出程式哪裡出錯，修好它
- [ ] 把 `assert` 刪掉
- [ ] 不用理它
:::

:::exam[🏆 大測：第 9 章]
**1. Python 內建的圖形介面函式庫是哪一個？**
- [x] `tkinter`
- [ ] `pyside`
- [ ] `electron`

**2. 哪一句會建立主視窗？**
- [x] `root = tk.Tk()`
- [ ] `root = tk.Window()`
- [ ] `tk.create_window()`

**3. 讓視窗保持開啟、等待使用者操作的是？**
- [x] `root.mainloop()`
- [ ] `root.close()`
- [ ] `root.update`

**4. `Button(root, text="OK", command=on_click)` 的 `command` 應該放什麼？**
- [x] 函式本身，不加括號
- [ ] `on_click()`
- [ ] 字串 `"on_click"`

**5. 使用者取消選檔時，`filedialog.askopenfilename()` 回傳？**
- [x] 空字串
- [ ] None
- [ ] 會報錯

**6. 測試檔與測試函式的命名慣例是？**
- [x] `test_` 開頭
- [ ] `check_` 開頭
- [ ] `main_`

**7. 在測試中確認函式回傳正確的語句是？**
- [x] `assert`
- [ ] `print`
- [ ] `return`

**8. `tmp_path` fixture 的用途是？**
- [x] 提供暫存資料夾，在測試中建立檔案
- [ ] 儲存測試結果
- [ ] 關閉視窗

**9. 想測試「某個呼叫會拋出 ValueError」，應該用？**
- [x] `pytest.raises(ValueError)`
- [ ] `assert ValueError`
- [ ] `except ValueError`

**10. 為什麼要把核心邏輯和 GUI 介面分開？**
- [x] 核心邏輯可以獨立測試，程式也比較好維護
- [ ] 因為 Tkinter 不支援函式
- [ ] 讓視窗變好看
:::
