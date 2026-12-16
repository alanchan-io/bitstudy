---
title: 測試與品質：unittest、pytest 與 mock
order: 4
level: 3
minutes: 22
summary: 寫測試不是多餘的工作，而是讓你能安心修改程式的安全網。學會 unittest、pytest、fixture、參數化測試與 mock。
---

:::note[📌 本章重點]
「改一個地方，壞三個地方」是沒有測試的專案日常。這一章教你用測試把行為固定下來：① `unittest` 的基本結構 ② `pytest` 的簡潔寫法、fixture 與參數化 ③ 用 `mock` 隔離外部服務 ④ 覆蓋率與測試習慣。
:::

## 4-1 為什麼要寫測試？unittest 入門

**測試（test）** 是一段自動執行的程式碼，用來確認「這個函式在什麼輸入下，應該得到什麼輸出」。

好處：

- 改程式之後，執行一次即可確認有沒有破壞其他功能（**回歸測試**）。
- 測試就是可以執行的文件，看測試就知道程式怎麼用。
- 逼你把程式拆成好測試的小函式。

### unittest：Python 內建的測試框架

```python
# test_calc.py
import unittest

def add(a, b):
    return a + b

class TestAdd(unittest.TestCase):
    def test_add_positive(self):
        self.assertEqual(add(2, 3), 5)

    def test_add_negative(self):
        self.assertEqual(add(-1, -1), -2)

if __name__ == "__main__":
    unittest.main()
```

執行：

```text
python -m unittest
python -m unittest test_calc.py -v
```

常用斷言方法：

| 方法 | 檢查 |
| --- | --- |
| `assertEqual(a, b)` | `a == b` |
| `assertNotEqual(a, b)` | `a != b` |
| `assertTrue(x)` / `assertFalse(x)` | 真假 |
| `assertIn(a, b)` | `a in b` |
| `assertRaises(錯誤)` | 會拋出指定例外 |

```python
class TestDivide(unittest.TestCase):
    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            1 / 0
```

:::tip[💡 小技巧]
測試檔名用 `test*.py`（慣例寫成 `test_` 開頭）、測試方法用 `test` 開頭，測試工具才會自動找到它們。
:::

:::warning[⚠️ 常見錯誤]
測試裡不要用 `print` 判斷對錯——要用 `assert*`。測試要能自己說「通過」或「失敗」。
:::

:::example[📝 例題 1：為函式寫兩個測試]
**題目**：替 `def square(n): return n * n` 寫一個 `unittest` 測試類別，至少測兩個例子。

**步驟**：

1. `class TestSquare(unittest.TestCase):`。
2. 寫 `test_positive`：`self.assertEqual(square(3), 9)`。
3. 寫 `test_zero`：`self.assertEqual(square(0), 0)`。

**解答**：

```python
import unittest

def square(n):
    return n * n

class TestSquare(unittest.TestCase):
    def test_positive(self):
        self.assertEqual(square(3), 9)

    def test_zero(self):
        self.assertEqual(square(0), 0)

if __name__ == "__main__":
    unittest.main()
```
:::

:::example[📝 例題 2：測試例外]
**題目**：`def safe_div(a, b): ...` 在 `b == 0` 時拋出 `ZeroDivisionError`。用 `assertRaises` 寫測試。

**步驟**：

1. 用 `with self.assertRaises(ZeroDivisionError):`。
2. 在區塊裡呼叫會出錯的程式碼。

**解答**：

```python
class TestSafeDiv(unittest.TestCase):
    def test_zero_raises(self):
        with self.assertRaises(ZeroDivisionError):
            safe_div(10, 0)
```
:::

:::try[🧪 試試看]
把上面的測試存成 `test_calc.py`，在終端機執行 `python -m unittest test_calc.py -v`，查看輸出的樣貌。
:::

:::quiz[🧠 小測 4-1]
**1. `unittest.TestCase` 裡，檢查兩個值相等的方法是？**
- [x] `assertEqual`
- [ ] `assertTrue`
- [ ] `checkEqual`

**2. 測試檔案的名稱通常要怎麼開頭？**
- [x] `test_`
- [ ] `main_`
- [ ] `my_`

**3. `with self.assertRaises(ValueError):` 的用途是？**
- [x] 確認區塊內的程式碼會拋出 ValueError
- [ ] 接住錯誤然後忽略
- [ ] 印出錯誤訊息

**4. 為什麼要寫測試？**
- [x] 改程式時能快速確認是否破壞既有功能
- [ ] 讓程式變快
- [ ] 讓程式檔案變小
:::

## 4-2 pytest：更簡潔的測試

`pytest` 是社群最常用的第三方測試框架：不用寫類別、不用記 `assertEqual`，直接用 Python 的 `assert`。

```text
python -m pip install pytest
pytest
```

```python
# test_calc.py
def add(a, b):
    return a + b

def test_add_positive():
    assert add(2, 3) == 5

def test_add_negative():
    assert add(-1, -1) == -2
```

pytest 會自動找 `test_*.py` 檔案裡 `test_` 開頭的函式來執行。失敗時還會告訴你實際值和預期值。

### fixture：準備測試用的資料

```python
import pytest

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert sum(scores) / len(scores) == 90
```

fixture 的函式名稱就是參數名稱——pytest 會自動把它的回傳值傳進來。需要清單、資料庫連線、暫存檔時很好用。

### parametrize：一個測試跑多組資料

```python
import pytest

@pytest.mark.parametrize("a, b, expected", [
    (2, 3, 5),
    (0, 0, 0),
    (-1, 1, 0),
    (10, -3, 7),
])
def test_add(a, b, expected):
    assert add(a, b) == expected
```

### pytest.raises 與 tmp_path

```python
import pytest

def test_raises():
    with pytest.raises(ValueError):
        int("abc")

def test_write_file(tmp_path):
    p = tmp_path / "hello.txt"
    p.write_text("hi", encoding="utf-8")
    assert p.read_text(encoding="utf-8") == "hi"
```

`tmp_path` 是 pytest 內建的 fixture，會給每個測試一個獨立的暫存資料夾。

:::tip[💡 小技巧]
測試要想一個好名字，例如 `test_add_negative_numbers_returns_sum`。當它失敗時，名字本身就會告訴你壞在哪裡。
:::

:::warning[⚠️ 常見錯誤]
pytest 的測試檔名一定要符合 `test_*.py` 或 `*_test.py`，函式名要 `test_` 開頭，否則不會被執行到。
:::

:::example[📝 例題 1：用 pytest 測試平均函式]
**題目**：`def average(scores): return sum(scores) / len(scores)`。寫一個 fixture 提供 `[80, 90, 100]`，測試平均是 90。

**步驟**：

1. `@pytest.fixture def scores()`。
2. `def test_average(scores): assert average(scores) == 90`。

**解答**：

```python
import pytest

def average(scores):
    return sum(scores) / len(scores)

@pytest.fixture
def scores():
    return [80, 90, 100]

def test_average(scores):
    assert average(scores) == 90
```
:::

:::example[📝 例題 2：參數化測試]
**題目**：用 `@pytest.mark.parametrize` 測試 `is_even(n)`：0、2、4 應為 True；1、3 應為 False。

**步驟**：

1. 寫 `is_even(n)` 回傳 `n % 2 == 0`。
2. 用 parametrize 列出 `(n, expected)`。

**解答**：

```python
import pytest

def is_even(n):
    return n % 2 == 0

@pytest.mark.parametrize("n, expected", [(0, True), (2, True), (4, True), (1, False), (3, False)])
def test_is_even(n, expected):
    assert is_even(n) == expected
```
:::

:::try[🧪 試試看]
安裝 pytest 後，把範例存成 `test_calc.py`，執行 `pytest -v` 查看每一條測試的結果。
:::

:::quiz[🧠 小測 4-2]
**1. pytest 的測試函式名稱要怎麼開頭？**
- [x] `test_`
- [ ] `check_`
- [ ] `assert_`

**2. `@pytest.fixture` 裝飾的函式會？**
- [x] 把回傳值傳給同名的測試參數
- [ ] 自動執行兩次
- [ ] 變成長度單位

**3. `@pytest.mark.parametrize` 的用途是？**
- [x] 讓同一個測試跑多組參數
- [ ] 標記測試為失敗
- [ ] 跳過測試

**4. `tmp_path` 是什麼？**
- [x] pytest 內建的暫存資料夾 fixture
- [ ] 作業系統的根目錄
- [ ] 一個函式
:::

## 4-3 mock 與 monkeypatch

有些函式會呼叫「外部資源」：網路、時間、隨機數、資料庫。測試時我們不想真的連網，也不想等 3 秒——這時用 **mock** 把那些呼叫換掉。

### unittest.mock.patch

```python
# app.py
import random

def roll():
    return random.randint(1, 6)
```

```python
# test_app.py
from unittest.mock import patch
import app

def test_roll():
    with patch("app.random.randint", return_value=4):
        assert app.roll() == 4
```

`patch` 會在 `with` 區塊裡把 `app.random.randint` 換成一個「永遠回傳 4」的假函式，離開區塊後自動恢復。

也可以當裝飾器：

```python
@patch("app.random.randint", return_value=4)
def test_roll(mock_randint):
    assert app.roll() == 4
    mock_randint.assert_called_once_with(1, 6)
```

### MagicMock

不指定回傳值時，`patch` 會用 `MagicMock`：它會接受任何呼叫、回傳另一個 Mock。你可以之後檢查它被怎麼呼叫：

```python
from unittest.mock import MagicMock

m = MagicMock(return_value=10)
print(m(2, 3))          # 10
m.assert_called_once_with(2, 3)
```

### monkeypatch：pytest 的版本

```python
def test_roll(monkeypatch):
    monkeypatch.setattr("app.random.randint", lambda a, b: 4)
    assert app.roll() == 4
```

`monkeypatch` 會在測試結束後自動還原，很適合替換模組裡的函式或環境變數。

:::tip[💡 小技巧]
mock 的目標是「**你使用它的地方**」：`app.py` 裡寫 `import random` 時，`app.random` 和 `random` 是同一個模組物件，所以 patch `"app.random.randint"` 或 `"random.randint"` 都有效；但如果寫的是 `from random import randint`，`randint` 已經被綁進 `app` 的名字空間，就必須 patch `"app.randint"`，patch `"random.randint"` 對 `app.roll()` 沒有影響。
:::

:::warning[⚠️ 常見錯誤]
不要在測試裡呼叫真的網路 API、真的寄信、真的寫入正式資料庫。用 mock 或測試專用的假資料，測試才會又快又穩定。
:::

:::example[📝 例題 1：mock 掉時間]
**題目**：`app.py` 裡有 `from datetime import date`，以及 `def is_weekend(): return date.today().weekday() >= 5`。寫一個測試，把 `today` mock 成星期六（weekday() == 5），確認回傳 `True`。

**步驟**：

1. 用 `patch` 替換 `app.date`。
2. 設定 `today.return_value.weekday.return_value = 5`。
3. `assert is_weekend() is True`。

**解答**：

```python
from unittest.mock import patch
import app

def test_is_weekend():
    with patch("app.date") as mock_date:
        mock_date.today.return_value.weekday.return_value = 5
        assert app.is_weekend() is True
```
:::

:::example[📝 例題 2：monkeypatch 取代函式]
**題目**：`greet_user()` 會呼叫 `get_name()`。用 `monkeypatch` 把 `get_name` 換成回傳 `"測試員"` 的函式，並檢查結果。

**步驟**：

1. `monkeypatch.setattr(app, "get_name", lambda: "測試員")`。
2. `assert app.greet_user() == "你好，測試員！"`。

**解答**：

```python
import app

def test_greet_user(monkeypatch):
    monkeypatch.setattr(app, "get_name", lambda: "測試員")
    assert app.greet_user() == "你好，測試員！"
```
:::

:::try[🧪 試試看]
用 `unittest.mock.patch` 把 `random.choice` 換成固定回傳 `"小明"`，測試「抽籤」程式永遠會抽到小明。
:::

:::quiz[🧠 小測 4-3]
**1. mock 的主要用途是？**
- [x] 替換外部依賴，讓測試穩定又快
- [ ] 讓程式變快
- [ ] 加密資料

**2. `with patch("app.random.randint", return_value=4):` 離開區塊後會？**
- [x] 自動恢復成原本的函式
- [ ] 永久改成回傳 4
- [ ] 把 app 模組刪掉

**3. `monkeypatch.setattr` 的效果在測試結束後會？**
- [x] 自動還原
- [ ] 一直保留
- [ ] 讓程式變慢
:::

## 4-4 覆蓋率與測試習慣

### 覆蓋率（coverage）

**覆蓋率**表示「測試執行的時候，實際跑過你程式的幾 % 程式碼」。

```text
python -m pip install coverage
coverage run -m pytest
coverage report
```

或安裝 `pytest-cov`：

```text
pytest --cov=app
```

覆蓋率是「有沒有漏測」的參考，不是目標——100% 覆蓋率不代表沒有 bug。

### 該測什麼？

| 類型 | 例子 |
| --- | --- |
| 正常情況 | `add(2, 3) == 5` |
| 邊界情況 | 空清單、0、負數、最大值 |
| 錯誤情況 | 除以 0、檔案不存在、輸入錯型別 |

### AAA 模式

一個好的測試通常有三段：

```python
def test_discount():
    # Arrange：準備資料
    price = 100
    # Act：執行要測試的動作
    result = apply_discount(price, 20)
    # Assert：確認結果
    assert result == 80
```

### TDD：先寫測試再寫程式

**測試驅動開發（Test-Driven Development）** 的循環：

1. **Red**：先寫一個會失敗的測試。
2. **Green**：寫最少的程式讓測試通過。
3. **Refactor**：在測試保護下整理程式碼。

### 迷思

- 「程式很小不用測」→ 小函式最容易測，也最划算。
- 「沒時間寫測試」→ 沒測試的專案會越改越慢。
- 「要測到 100%」→ 追求覆蓋率數字反而會寫出一堆沒用的測試。

:::tip[💡 小技巧]
每次修 bug，就先寫一個「會重現這個 bug 的測試」，再修程式。這樣 bug 就永遠不會回來了。
:::

:::warning[⚠️ 常見錯誤]
測試之間要**互相獨立**：不要依賴上一個測試留下的檔案或全域變數，否則執行順序一變就整批壞掉。
:::

:::example[📝 例題 1：三個角度寫測試]
**題目**：`def discount(price): if price < 0: raise ValueError; return price * 0.9`。針對正常、邊界、錯誤各寫一個測試。

**步驟**：

1. 正常：`discount(100) == 90.0`。
2. 邊界：`discount(0) == 0`。
3. 錯誤：`discount(-5)` 會 `raise ValueError`。

**解答**：

```python
import pytest

def test_discount_normal():
    assert discount(100) == 90.0

def test_discount_zero():
    assert discount(0) == 0

def test_discount_negative():
    with pytest.raises(ValueError):
        discount(-5)
```
:::

:::example[📝 例題 2：修 bug 先寫測試]
**題目**：`is_palindrome(s)` 判斷字串是不是迴文。有人回報「大小寫不同就判斷錯」。先寫一個會失敗的測試，再修正。

**步驟**：

1. 寫 `assert is_palindrome("Abba") is True`。
2. 原本的版本可能直接比較沒轉小寫 → 測試失敗。
3. 改寫成 `s = s.lower()` 再比較。

**解答**：

```python
def is_palindrome(s: str) -> bool:
    s = s.lower()
    return s == s[::-1]

def test_palindrome_mixed_case():
    assert is_palindrome("Abba") is True
```
:::

:::try[🧪 試試看]
對自己寫過的一個小函式，隨手寫 2–3 個測試，再用 `pytest -v` 跑跑看。
:::

:::challenge[🔥 挑戰題]
寫一個 `WordCounter` 類別：`add(word)` 累加次數、`top(n)` 回傳前 n 名。為它寫至少 4 個 pytest 測試（包含邊界：沒有加過任何字）。
:::

:::key[🔑 名詞卡]
**測試**：自動確認程式行為的程式碼。**`unittest`**：內建測試框架。**`pytest`**：第三方測試框架，用 `assert`。**fixture**：測試用的資料／環境。**`parametrize`**：參數化測試。**mock**：替換外部依賴。**`monkeypatch`**：pytest 的替換工具。**覆蓋率**：測試跑過程式碼的比例。**TDD**：先寫測試再寫程式。
:::

:::quiz[🧠 小測 4-4]
**1. coverage 工具測量什麼？**
- [x] 測試執行時跑過程式碼的比例
- [ ] 程式的執行速度
- [ ] 程式有幾行

**2. 「邊界情況」的例子是？**
- [x] 空清單、0、負數
- [ ] 最常見的輸入
- [ ] 程式註解

**3. AAA 模式的三個字是？**
- [x] Arrange、Act、Assert
- [ ] Add、Apply、Answer
- [ ] Ask、Answer、Agree

**4. TDD 的第一步是？**
- [x] 先寫一個會失敗的測試
- [ ] 先寫完整的程式
- [ ] 先寫文件
:::

:::tip[💡 小技巧]
浮點數比較不要直接用 `==`，用 `pytest.approx`：`assert result == pytest.approx(0.3)`，可以容忍細微的浮點誤差。
:::

:::exam[🏆 大測：第 4 章]
**1. unittest 中用來檢查相等的方法是？**
- [x] `assertEqual`
- [ ] `assertIs`
- [ ] `same`

**2. 測試檔名通常以什麼開頭？**
- [x] `test_`
- [ ] `demo_`
- [ ] `unit_`

**3. pytest 的測試直接用哪個關鍵字檢查？**
- [x] `assert`
- [ ] `check`
- [ ] `expect`

**4. `@pytest.fixture` 的函式要怎麼被使用？**
- [x] 把 fixture 名稱當成測試函式的參數
- [ ] 手動呼叫兩次
- [ ] 放在 `__init__`

**5. `@pytest.mark.parametrize` 是做什麼的？**
- [x] 一組參數一個測試案例
- [ ] 跳過測試
- [ ] 標記測試失敗

**6. `pytest.raises(ValueError)` 的用途？**
- [x] 確認程式會拋出 ValueError
- [ ] 接住錯誤不處理
- [ ] 改變錯誤型別

**7. mock 最主要解決什麼問題？**
- [x] 隔離外部依賴（網路、時間、隨機）
- [ ] 讓程式變快
- [ ] 產生文件

**8. 在 pytest 中，測試完自動還原替換的 fixture 是？**
- [x] `monkeypatch`
- [ ] `tmp_path`
- [ ] `capsys`

**9. 哪個不是好的測試應該具備的性質？**
- [x] 依賴前一個測試的結果
- [ ] 獨立
- [ ] 可重複執行

**10. AAA 模式中，`Act` 是什麼？**
- [x] 執行要測試的動作
- [ ] 準備資料
- [ ] 確認結果

**11. TDD 的循環是？**
- [x] Red → Green → Refactor
- [ ] Write → Run → Done
- [ ] Plan → Do → Check

**12. 為什麼說「100% 覆蓋率不代表沒有 bug」？**
- [x] 程式碼被執行過，不代表輸出都正確
- [ ] 因為覆蓋率是假的
- [ ] 因為測試太慢
:::
