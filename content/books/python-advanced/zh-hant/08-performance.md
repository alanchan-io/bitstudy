---
title: 效能工程：量測、快取與最佳化
order: 8
level: 4
minutes: 22
summary: 不要憑感覺優化：用 timeit 與 cProfile 找出熱點，用對的資料結構、快取與惰性求值讓程式真的變快，也學會什麼時候「不要」優化。
---

:::note[📌 本章重點]
「這段程式略顯緩慢」不是證據。這一章會教你像工程師一樣處理效能：① 用 `timeit` 與 `cProfile` **量測** ② 用對的資料結構與寫法 ③ 用**快取**與**惰性求值**省掉重複工作 ④ 知道各種技巧的**取捨**。
:::

## 8-1 先量再改：timeit 與 cProfile

效能工程的第一條規則：**先量測，再優化**。沒有量測的優化常常是在改「不慢的地方」。

### timeit：測量一小段程式

```python
import timeit

print(timeit.timeit("sum(range(100))", number=10_000))
# 執行 10000 次的總秒數
```

也可以測整個函式：

```python
import timeit

def f():
    return [x * x for x in range(1000)]

print(timeit.timeit(f, number=1000))
```

### cProfile：找出程式的熱點

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

或是在終端機執行整個程式：

```text
python -m cProfile -s cumtime app.py
```

輸出範例：

```text
   ncalls  tottime  percall  cumtime  percall filename:lineno(function)
        1    0.000    0.000    0.052    0.052 <string>:1(<module>)
        1    0.052    0.052    0.052    0.052 app.py:3(slow)
```

重要的欄位：

| 欄位 | 意思 |
| --- | --- |
| `ncalls` | 被呼叫幾次 |
| `tottime` | 函式「自己」花掉的時間（不含呼叫別人） |
| `cumtime` | 累計時間（含呼叫別人） |

### 80/20 法則

大部分的執行時間都花在少數幾段程式碼上。用 profiler 找出那幾段（**熱點**），只優化它們。

:::tip[💡 小技巧]
比較兩個寫法快慢時，用 `timeit` 多跑幾次、取平均值；測的時候先讓電腦別做其他事，才不會被雜訊干擾。
:::

:::warning[⚠️ 常見錯誤]
不要用 `time.time()` 量非常短的程式（毫秒以下），誤差太大。請用 `time.perf_counter()` 或 `timeit`。
:::

:::example[📝 例題 1：用 timeit 比較兩種寫法]
**題目**：用 `timeit` 比較「用 `for` 迴圈加總 0 到 999」和「直接 `sum(range(1000))`」哪個快。

**步驟**：

1. 寫 `timeit.timeit("total = 0\nfor i in range(1000): total += i", number=10000)`。
2. 寫 `timeit.timeit("sum(range(1000))", number=10000)`。
3. 比較兩個數字。

**解答**：

```python
import timeit

loop_code = "total = 0\nfor i in range(1000): total += i"
print(timeit.timeit(loop_code, number=10000))     # 較慢
print(timeit.timeit("sum(range(1000))", number=10000))  # 快很多
```
:::

:::example[📝 例題 2：找出最慢的函式]
**題目**：用 `cProfile` 分析下面兩個函式，看哪一個花了比較多時間：

```python
def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000
```

**步驟**：

1. `cProfile.run("a()")` 與 `cProfile.run("b()")`。
2. 看 `cumtime`。
3. 兩個呼叫者的結果互相比較。

**解答**：

```python
import cProfile

def a():
    return sum(range(1_000_000))

def b():
    return "x" * 10_000_000

cProfile.run("a()")
cProfile.run("b()")
```
:::

:::try[🧪 試試看]
寫一個會做很多重複計算的小程式，用 `cProfile` 找出最花時間的那一行。
:::

:::quiz[🧠 小測 8-1]
**1. 效能工程的第一條規則是？**
- [x] 先量測，再優化
- [ ] 先改寫成 C
- [ ] 加入更多執行緒

**2. cProfile 裡 `cumtime` 代表什麼？**
- [x] 包含呼叫其他函式的累計時間
- [ ] 函式自己花的時間
- [ ] 呼叫次數

**3. 測量一小段程式碼的速度，最適合用？**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**4. 什麼是「熱點（hot spot）」？**
- [x] 花掉大部分執行時間的程式碼
- [ ] 很熱的伺服器
- [ ] 程式最長的一行
:::

## 8-2 資料結構與寫法：常見的加速技巧

### 用對的資料結構

在 `list` 裡找一個值要一格格檢查（O(n)）；在 `set` 或 `dict` 裡找是 O(1)：

```python
data = list(range(100_000))
s = set(data)

# 100000 in data  → 要掃過整個 list
# 100000 in s     → 幾乎瞬間
```

大量「檢查有沒有出現過」的場合，請用 `set`。

### 用 join 接字串，不要在迴圈裡 `+=`

```python
# ❌ 慢：反覆拷貝字串，總成本是 O(n²)
result = ""
for s in words:
    result += s

# ✅ 快：一次接起來
result = "".join(words)
```

### 清單推導式通常比 for 迴圈 append 快

```python
# ✅ 快又簡潔
squares = [x * x for x in range(1000)]

# 比較慢
squares = []
for x in range(1000):
    squares.append(x * x)
```

### 用內建函式（它們是 C 實作的）

```python
# ✅ 快
total = sum(numbers)

# ❌ 慢
total = 0
for n in numbers:
    total += n
```

### 把變數放在區域（local）

區域變數的查找比全域變數快。在熱門的迴圈裡，可以把常數先存進區域變數：

```python
def work(data):
    result_list = []                   # 區域變數
    append = result_list.append        # 先取好方法
    for x in data:
        append(x * 2)
    return result_list
```

### 用 enumerate／zip 取代索引存取

```python
# ❌ 要多做一次索引
for i in range(len(names)):
    print(i, names[i])

# ✅ 又快又好讀
for i, name in enumerate(names):
    print(i, name)
```

:::tip[💡 小技巧]
當你發現自己寫 `if x in some_list:` 而且 `some_list` 很大時，第一個念頭應該是：「這個能不能換成 `set`？」
:::

:::warning[⚠️ 常見錯誤]
不要花時間在只佔執行時間 1% 的程式碼上做微優化。先用 profiler 確認熱點在哪裡。
:::

:::example[📝 例題 1：list 與 set 的查找]
**題目**：用 `timeit` 比較在 10 萬個元素的 list 與 set 中找 `99999`，哪一個快？

**步驟**：

1. `data = list(range(100_000))`；`s = set(data)`。
2. 分別 `timeit.timeit("99999 in data", globals=globals(), number=1000)`。
3. 對 `s` 做一樣的事。

**解答**：

```python
import timeit

data = list(range(100_000))
s = set(data)

print(timeit.timeit("99999 in data", globals=globals(), number=1000))
print(timeit.timeit("99999 in s", globals=globals(), number=1000))
```
:::

:::example[📝 例題 2：join 與 += 的差別]
**題目**：把 5000 個字串接起來，用 `+=` 與 `"".join()` 各做一次並比較時間。

**步驟**：

1. 準備 `words = ["a"] * 5000`。
2. 用 `timeit` 測 `+=` 的迴圈。
3. 用 `timeit` 測 `"".join(words)`。

**解答**：

```python
import timeit

words = ["a"] * 5000

print(timeit.timeit("r = ''\nfor w in words: r += w", globals=globals(), number=100))
print(timeit.timeit("''.join(words)", globals=globals(), number=100))
```
:::

:::try[🧪 試試看]
把「找重複元素」的程式從用 list 改成用 set，再用 `timeit` 驗證真的變快了。
:::

:::quiz[🧠 小測 8-2]
**1. 想要 O(1) 的「這個值存在嗎」查詢，該用？**
- [x] `set` 或 `dict`
- [ ] `list`
- [ ] `str`

**2. 把很多字串接起來，哪個寫法比較快？**
- [x] `"".join(words)`
- [ ] 在迴圈裡 `result += word`
- [ ] 用 `print` 接

**3. `sum(numbers)` 比 Python 迴圈加總快，因為？**
- [x] `sum` 是 C 實作的內建函式
- [ ] `sum` 會跳過一些數字
- [ ] 迴圈比較耗電

**4. `enumerate(names)` 的好處是？**
- [x] 同時拿到索引與元素，不用一直 `names[i]`
- [ ] 會排序
- [ ] 會去重複
:::

## 8-3 快取與惰性求值

### lru_cache：記住已經算過的結果

很多函式會用相同的參數重複呼叫（例如遞迴的費氏數列）。用 `@lru_cache` 把結果記下來：

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))    # 幾乎瞬間
```

沒有快取時，`fib(50)` 要遞迴呼叫約 407 億次（2 × F(51) − 1 ≈ 4.07 × 10¹⁰）；有快取時每個 n 只算一次，共 51 個不同的輸入（0–50）。

Python 3.9 以後有 `@functools.cache`（等於 `lru_cache(maxsize=None)`）。

### 自己寫快取

```python
cache = {}

def square(n):
    if n not in cache:
        cache[n] = n * n
    return cache[n]

print(square(12))    # 144
print(square(12))    # 直接從 cache 拿，不重算
```

### 惰性求值：需要時才算

生成器不會一次把資料全部算完（第 2 章）：

```python
# 會一次建立很大的 list
big_list = [x * x for x in range(10_000_000)]

# 只需要時才算，不佔記憶體
squares = (x * x for x in range(10_000_000))
print(sum(squares))
```

### 用 `__slots__` 省記憶體

```python
class Point:
    __slots__ = ("x", "y")      # 不准物件擁有其他屬性
    def __init__(self, x, y):
        self.x = x
        self.y = y
```

沒有 `__slots__` 的物件有一個 `__dict__` 儲存屬性，比較佔記憶體；`__slots__` 在建立很多小物件時可以省下不少記憶體。

:::tip[💡 小技巧]
快取的前提是「函式對同樣的輸入永遠回傳同樣的結果」（純函式）。如果函式會讀檔案、時間或隨機數，快取可能給你過期的結果。
:::

:::warning[⚠️ 常見錯誤]
`@lru_cache` 的參數必須是**可雜湊**的（數字、字串、tuple）。傳進去 list 或 dict 會出現 `TypeError: unhashable type`。
:::

:::example[📝 例題 1：用快取加速遞迴]
**題目**：寫一個 `@lru_cache` 裝飾的 `fib(n)`，算出 `fib(50)` 並和沒有快取的版本感受一下差別。

**步驟**：

1. `from functools import lru_cache`。
2. 在 `fib` 上面加 `@lru_cache(maxsize=None)`。
3. 印出 `fib(50)`（結果是 12586269025）。

**解答**：

```python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(50))     # 12586269025
```
:::

:::example[📝 例題 2：手動快取]
**題目**：用一個字典當快取，改寫 `def slow_square(n): return n * n`，第二次呼叫同一個數字時不再計算。

**步驟**：

1. `cache = {}`。
2. 先查 `if n in cache: return cache[n]`。
3. 沒有就計算、存進 `cache`、再回傳。

**解答**：

```python
cache = {}

def slow_square(n):
    if n in cache:
        return cache[n]
    result = n * n
    cache[n] = result
    return result

print(slow_square(12))    # 144
print(slow_square(12))    # 從 cache 拿
```
:::

:::try[🧪 試試看]
用 `tracemalloc` 比較「建立 100 萬個 `Point`（有 `__slots__`）」和「沒有 `__slots__` 的 `Point`」的記憶體用量。
:::

:::quiz[🧠 小測 8-3]
**1. `@lru_cache` 的功能是？**
- [x] 記住函式對相同輸入的結果，避免重複計算
- [ ] 加速網路
- [ ] 清理記憶體

**2. 生成器（惰性求值）的優點是？**
- [x] 需要時才計算，省記憶體
- [ ] 一定比較快
- [ ] 可以修改內容

**3. 哪種函式不適合加上快取？**
- [x] 每次都回傳不同隨機數的函式
- [ ] 純數學計算
- [ ] 費氏數列

**4. `__slots__` 的主要用途是？**
- [x] 減少物件佔用的記憶體
- [ ] 讓屬性可以修改
- [ ] 增加繼承
:::

## 8-4 進階技巧與取捨

### 用 array 模組存大量數字

```python
import array

nums = array.array("d", [0.0]) * 1_000_000    # 一百萬個 double
print(len(nums))     # 1000000
```

`list` 每個元素都是一個 Python 物件（指標 + 物件本身）；`array` 用緊湊的連續記憶體，適合大量數值資料。更進階的數值運算可以考慮 **NumPy**。

### 用對工具：Cython、Numba、C 擴充

純 Python 真的太慢時，可以：

- 用 **NumPy** 把迴圈交給 C 與 SIMD。
- 用 **Numba** 的 `@jit` 把熱門函式編譯成機器碼。
- 用 **Cython** 寫成 C 擴充。
- 或用 **PyPy**（另一種 Python 實作，有 JIT）直接跑你的程式。

通常這是在 `cProfile` 明確指出熱點之後才做的事。

### 什麼時候「不要」優化？

- 程式已經夠快（使用者感覺不出來）。
- 程式碼會變得很難讀、很難改。
- 你還沒有量測過。
- 正確性還沒確認——先讓程式對，再讓它快。

> 「過早的優化是萬惡的根源。」—— Donald Knuth

:::tip[💡 小技巧]
優化完一定要**再量一次**：改完用 `timeit` 或 `cProfile` 確認真的變快了，而不是「感覺」變快了。
:::

:::warning[⚠️ 常見錯誤]
為了微小的速度提升把程式寫得很難懂，往往得不償失。可讀性也是效能的一部分——三個月後還改得動，才是真的快。
:::

:::example[📝 例題 1：`__slots__` 省多少記憶體？]
**題目**：用 `sys.getsizeof` 比較有 `__slots__` 與沒有 `__slots__` 的 Point 物件大小（提示：查看 `__dict__` 的存在）。

**步驟**：

1. 寫 `class A`（一般類別）與 `class B`（`__slots__ = ("x",)`），兩者都在 `__init__` 設定 `self.x = x`。
2. 建立實例 `a = A(1)`、`b = B(1)`。
3. 印出 `hasattr(a, "__dict__")`、`hasattr(b, "__dict__")`，再用 `sys.getsizeof` 比較 `a`、`b` 與 `a.__dict__` 的大小。

**解答**：

```python
import sys

class A:
    def __init__(self, x):
        self.x = x

class B:
    __slots__ = ("x",)
    def __init__(self, x):
        self.x = x

a, b = A(1), B(1)
print(hasattr(a, "__dict__"))              # True
print(hasattr(b, "__dict__"))              # False
print(sys.getsizeof(a), sys.getsizeof(b))  # 3.12：48、40
print(sys.getsizeof(a.__dict__))           # 296（a 另外還有一個字典）
```

沒有 `__slots__` 的實例除了物件本身，還多了一個 `__dict__` 字典（上例約 296 位元組）；`__slots__` 把屬性直接存在物件裡，不需要字典，所以大量建立小物件時能省下可觀的記憶體。
:::

:::example[📝 例題 2：找出瓶頸再修]
**題目**：下面的程式要找出 `data` 中有沒有重複的值，很慢。用 `set` 改寫，並用 `timeit` 驗證。

```python
def has_duplicates(data):
    for i in range(len(data)):
        for j in range(i + 1, len(data)):
            if data[i] == data[j]:
                return True
    return False
```

**步驟**：

1. 舊版是 O(n²)。
2. 新版用 set：走訪每個值，`if x in seen: return True`，否則 `seen.add(x)`。

**解答**：

```python
def has_duplicates(data):
    seen = set()
    for x in data:
        if x in seen:
            return True
        seen.add(x)
    return False
```
:::

:::try[🧪 試試看]
用 `cProfile` 分析一個你以前寫的小程式，找出熱點，試著改進它，再用 `timeit` 驗證有沒有變快。
:::

:::challenge[🔥 挑戰題]
寫一個「多個函式 + 快取」的小專案：`count_primes(n)` 用布林陣列（篩法）數小於 n 的質數，加上 `@lru_cache`，比較有沒有快取時重複呼叫的速度差。
:::

:::key[🔑 名詞卡]
**熱點**：最花時間的程式碼。**`timeit`**：精準測量小段程式。**`cProfile`**：分析每個函式花多少時間。**`@lru_cache`**：快取函式結果。**惰性求值**：需要時才計算。**`__slots__`**：減少物件記憶體。**`array`**：緊湊的數值陣列。**過早優化**：還沒量測就任意修改程式碼。
:::

:::quiz[🧠 小測 8-4]
**1. `array` 模組適合用來？**
- [x] 存大量數值資料，記憶體較省
- [ ] 建立圖片
- [ ] 管理執行緒

**2. `__slots__` 能帶來什麼好處？**
- [x] 減少每個物件的記憶體
- [ ] 讓方法變快十倍
- [ ] 可繼承

**3. 下面哪個是「不該優化」的情況？**
- [x] 還沒量測過、也不知道哪裡慢
- [ ] profiler 指出 80% 時間花在這裡
- [ ] 使用者抱怨很慢

**4. 優化完程式後，應該做什麼？**
- [x] 再量一次確認真的變快
- [ ] 馬上上線
- [ ] 刪掉測試
:::

:::tip[💡 小技巧]
常要在序列開頭插入或刪除？用 `collections.deque`：`appendleft()`／`popleft()` 是 O(1)，而 list 的 `insert(0, x)` 是 O(n)。
:::

:::exam[🏆 大測：第 8 章]
**1. 效能優化的第一步是？**
- [x] 量測（timeit／cProfile）
- [ ] 改寫成 Python 以外的語言
- [ ] 加更多執行緒

**2. `cProfile` 的 `tottime` 是？**
- [x] 函式本身花掉的時間
- [ ] 包含呼叫別人的時間
- [ ] 被呼叫次數

**3. 想在大型資料中做 O(1) 查找，該用？**
- [x] `set`
- [ ] `list`
- [ ] `tuple`

**4. 哪個寫法接字串最快？**
- [x] `"".join(parts)`
- [ ] `result += part`
- [ ] `result = result + part + " "`

**5. `@lru_cache` 不能用在哪種參數？**
- [x] `list`
- [ ] `int`
- [ ] `str`

**6. 生成器表達式 `(x for x in ...)` 的好處是？**
- [x] 惰性求值、省記憶體
- [ ] 執行兩次
- [ ] 可以排序

**7. `__slots__` 的作用是？**
- [x] 節省記憶體
- [ ] 加密屬性
- [ ] 建立執行緒

**8. `sum(range(1000))` 比手動迴圈快的原因？**
- [x] 內建函式是 C 實作的
- [ ] range 比較小
- [ ] 它跳過了一些數字

**9. 什麼是「過早的優化」？**
- [x] 還沒量測就猜哪裡慢並任意修改程式碼
- [ ] 用 profiler 找熱點
- [ ] 改對的資料結構

**10. 用 NumPy 能加速的原因？**
- [x] 底層是 C／SIMD 的向量化運算
- [ ] 因為它是 Python 的內建模組
- [ ] 因為它會跳過資料

**11. `array.array("d", ...)` 儲存的是？**
- [x] 緊湊排列的 double 數值
- [ ] 字典
- [ ] 字串

**12. 優化時哪一項「不應該」犧牲？**
- [x] 可讀性與正確性
- [ ] 速度
- [ ] 記憶體
:::
