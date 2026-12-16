---
title: 迭代器、生成器與裝飾器
order: 2
level: 3
minutes: 26
summary: 拆開 for 迴圈的秘密：迭代器協定、yield 生成器、閉包與裝飾器，還有 itertools、functools 等實用工具。
---

:::note[📌 本章重點]
這一章會把 Python 最優雅的三個機制拆開來看：① 迭代器協定——`for` 迴圈背後到底怎麼運作 ② 生成器——用 `yield` 一次產生一點資料 ③ 裝飾器——在不改原始碼的情況下強化函式。
:::

## 2-1 迭代器協定：for 迴圈到底做了什麼

你知道 `for x in [1, 2, 3]:` 會依序拿出每個元素。但 Python 是怎麼做到的？

答案是**迭代器協定（iterator protocol）**，事實上只有兩個方法：

- `__iter__()`：回傳一個**迭代器（iterator）**。
- `__next__()`：回傳下一個元素；沒有了的時候要**舉手喊停**——拋出 `StopIteration`。

### 實際動手操作

```python
nums = [1, 2, 3]
it = iter(nums)        # 呼叫 nums.__iter__()，拿到迭代器

print(next(it))        # 1
print(next(it))        # 2
print(next(it))        # 3
print(next(it))        # 拋出 StopIteration（這一行不會印出東西）
```

`for` 迴圈事實上就是這樣寫的：

```python
it = iter(nums)
while True:
    try:
        x = next(it)
    except StopIteration:
        break
    print(x)
```

所以 `for` 只需要物件有 `__iter__`（回傳一個迭代器）；迭代器本身則要有 `__next__` 與 `__iter__`（回傳自己）。例如 list 沒有 `__next__`，但有 `__iter__`，所以照樣可以 `for` 走訪。

### 自己寫一個迭代器

```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self          # 迭代器就是自己

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for n in Countdown(3):
    print(n)                 # 3 2 1
```

:::tip[💡 小技巧]
**可迭代物件（iterable）** 只需要 `__iter__` 回傳一個迭代器，不一定要有 `__next__`（例如 list）；**迭代器（iterator）** 則同時有 `__iter__`（回傳自己）與 `__next__`。迭代器走完一次就「用完」了。
:::

:::warning[⚠️ 常見錯誤]
迭代器是「一次性的」：走過一遍之後就空了。對已經耗盡的迭代器再呼叫 `iter(it)` 只會拿回同一個迭代器，不會復原；想再走一次，要對原本的可迭代物件重新呼叫 `iter()`（例如 `iter(nums)`），或重新建立一個新的迭代器。
:::

:::example[📝 例題 1：用 while 模擬 for]
**題目**：不用 `for`，用 `while` 和 `iter()`／`next()` 走訪 `["a", "b", "c"]` 並印出每個元素。

**步驟**：

1. `it = iter(["a", "b", "c"])`。
2. 用 `while True` 搭配 `next(it)`。
3. 捕捉 `StopIteration` 就停止。

**解答**：

```python
it = iter(["a", "b", "c"])
while True:
    try:
        print(next(it))
    except StopIteration:
        break
```
:::

:::example[📝 例題 2：偶數迭代器]
**題目**：寫一個迭代器類別 `Evens`，從 0 開始產生小於 `limit` 的偶數。

**步驟**：

1. `__init__` 存 `current = 0` 與 `limit`。
2. `__next__` 檢查 `current >= limit` 就 `raise StopIteration`。
3. 回傳 `current`，然後 `current += 2`。

**解答**：

```python
class Evens:
    def __init__(self, limit):
        self.current = 0
        self.limit = limit

    def __iter__(self):
        return self

    def __next__(self):
        if self.current >= self.limit:
            raise StopIteration
        value = self.current
        self.current += 2
        return value

print(list(Evens(10)))    # [0, 2, 4, 6, 8]
```
:::

:::try[🧪 試試看]
用 `iter()` 與 `next()` 走訪字串 `"abc"`，把每個字元印出來；
再試著呼叫 `next(it)` 超過次數，查看 `StopIteration` 什麼時候出現。
:::

:::quiz[🧠 小測 2-1]
**1. 一個迭代器必須實作哪兩個方法？**
- [x] `__iter__` 與 `__next__`
- [ ] `__init__` 與 `__str__`
- [ ] `__len__` 與 `__getitem__`

**2. 迭代器沒有下一個元素時，會拋出什麼？**
- [x] `StopIteration`
- [ ] `IndexError`
- [ ] `ValueError`

**3. `it = iter([1, 2])`；`next(it)` 一次之後，再做一次 `next(it)` 得到？**
- [x] 2
- [ ] 1
- [ ] `StopIteration`
:::

## 2-2 生成器：用 yield 按需產生資料

如果在函式裡把 `return` 換成 **`yield`**，這個函式就變成**生成器函式（generator function）**。

```python
def count_up(n):
    i = 0
    while i < n:
        yield i          # 暫停在這裡，把 i 交出去
        i += 1

for x in count_up(3):
    print(x)             # 0 1 2
```

和 `return` 最大的差別：

- `return` 把值交出去後，函式就結束了。
- `yield` 把值交出去後，**函式會暫停，記住所有變數的狀態**；下次 `next()` 時從原地繼續。

```python
g = count_up(3)
print(next(g))    # 0
print(next(g))    # 1
print(next(g))    # 2
print(next(g))    # 拋出 StopIteration（這一行不會印出東西）
```

### 生成器的優點：省記憶體、可以無限

```python
# list：一次把一百萬個數字都放進記憶體
squares_list = [x * x for x in range(1_000_000)]

# 生成器：一次只算一個
squares_gen = (x * x for x in range(1_000_000))
print(sum(squares_gen))       # 一樣的答案，但幾乎不佔記憶體
```

`(x * x for x in ...)` 叫做**生成器表達式**，語法和清單推導式很像，只是把方括號換成圓括號。

無限序列亦不成問題——因為根本不會全部產生：

```python
def naturals():
    n = 0
    while True:
        yield n
        n += 1

g = naturals()
print(next(g), next(g), next(g))   # 0 1 2
```

### 用生成器讀大檔案

```python
def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield line.strip()
```

檔案的每一行都是「等到要被用到才讀」，不會一次塞滿記憶體。

:::tip[💡 小技巧]
`next(gen, 預設值)` 可以在用完時不拋錯，改回傳預設值：`next(g, None)`。
:::

:::warning[⚠️ 常見錯誤]
生成器和迭代器一樣是「一次性」的。走完一次之後就空了，要再用請重新呼叫生成器函式。
:::

:::example[📝 例題 1：費氏數列生成器]
**題目**：寫一個生成器 `fib()`，無窮產生費氏數列 0、1、1、2、3、5、……。

**步驟**：

1. 設 `a, b = 0, 1`。
2. 在 `while True` 裡 `yield a`。
3. 更新 `a, b = b, a + b`。

**解答**：

```python
def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

g = fib()
print([next(g) for _ in range(8)])   # [0, 1, 1, 2, 3, 5, 8, 13]
```
:::

:::example[📝 例題 2：分批產生資料]
**題目**：寫一個生成器 `chunks(data, size)`，把清單每 `size` 個切成一批產生。

**步驟**：

1. 用 `for i in range(0, len(data), size)`。
2. 每次 `yield data[i:i + size]`。

**解答**：

```python
def chunks(data, size):
    for i in range(0, len(data), size):
        yield data[i:i + size]

print(list(chunks([1, 2, 3, 4, 5], 2)))
# [[1, 2], [3, 4], [5]]
```
:::

:::try[🧪 試試看]
寫一個生成器 `evens(limit)`，產生 0 到 `limit` 之間的偶數，並用 `for` 印出來。
:::

:::quiz[🧠 小測 2-2]
**1. 函式裡用了 `yield` 之後，呼叫它會得到什麼？**
- [x] 一個生成器物件
- [ ] 函式的回傳值
- [ ] 一個清單

**2. `yield` 和 `return` 最大的差別是？**
- [x] `yield` 會暫停並記住狀態，下次可以繼續
- [ ] `yield` 比較快
- [ ] `yield` 只能用在迴圈外

**3. 下面哪個是生成器表達式？**
- [x] `(x * x for x in range(5))`
- [ ] `[x * x for x in range(5)]`
- [ ] `{x * x for x in range(5)}`

**4. 生成器最大的優點是？**
- [x] 需要時才算，省記憶體
- [ ] 比清單快十倍
- [ ] 可以修改內容
:::

## 2-3 裝飾器：在函式外包一層

在學裝飾器之前，要先知道：**在 Python 裡，函式也是物件**——可以存進變數、當成參數傳、也可以被回傳。

```python
def shout(text):
    return text.upper() + "!"

say = shout                # 把函式存進變數
print(say("hello"))        # HELLO!

def apply(func, value):    # 把函式當參數
    return func(value)

print(apply(shout, "hi"))  # HI!
```

### 閉包：記住外層變數的內層函式

```python
def make_multiplier(n):
    def multiply(x):
        return x * n       # 用到外層的 n
    return multiply

double = make_multiplier(2)
print(double(5))           # 10
```

### 第一個裝飾器

**裝飾器（decorator）** 就是「接受一個函式，回傳一個加強版函式」的函式，用 `@` 語法放在函式定義上面：

```python
import functools
import time

def timer(func):
    @functools.wraps(func)          # 保留原函式的名稱與說明
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} 花了 {elapsed:.4f} 秒")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

slow_sum(1_000_000)
# slow_sum 花了 0.0123 秒（數字依電腦而異）
```

`@timer` 的寫法事實上等於：

```python
slow_sum = timer(slow_sum)
```

### 帶參數的裝飾器

需要在 `@` 後面傳參數時，要多包一層函式：

```python
def repeat(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(n):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def hello():
    print("Hello!")

hello()      # 印出三次 Hello!
```

:::tip[💡 小技巧]
寫裝飾器時請記得加上 `@functools.wraps(func)`，否則被裝飾的函式會失去 `__name__` 與 docstring。
:::

:::warning[⚠️ 常見錯誤]
裝飾器裡的 `wrapper` 一定要把原函式的結果 `return` 出去，否則呼叫者會拿到 `None`。
:::

:::example[📝 例題 1：呼叫紀錄裝飾器]
**題目**：寫一個 `@log` 裝飾器，每次函式被呼叫時印出「呼叫 函式名稱(參數)」。

**步驟**：

1. 定義 `log(func)`。
2. 在 `wrapper(*args, **kwargs)` 裡先印出資訊。
3. 呼叫 `func(*args, **kwargs)` 並回傳結果。
4. 用 `@functools.wraps(func)` 保留名稱。

**解答**：

```python
import functools

def log(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"呼叫 {func.__name__}({args}, {kwargs})")
        return func(*args, **kwargs)
    return wrapper

@log
def add(a, b):
    return a + b

print(add(2, 3))
# 呼叫 add((2, 3), {})
# 5
```
:::

:::example[📝 例題 2：重試裝飾器]
**題目**：寫一個 `@retry(n)`：函式失敗（拋出例外）時，最多再重試 `n` 次（也就是總共最多嘗試 `n + 1` 次：首次 + `n` 次重試）。

**步驟**：

1. `retry(n)` 回傳 `decorator`。
2. `wrapper` 裡用 `for` 迴圈最多嘗試 `n + 1` 次；每次失敗時，若還有重試機會就印出訊息並繼續。
3. 成功就回傳；已經用完重試次數時，讓最後的例外拋出。

**解答**：

```python
import functools

def retry(n):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(n + 1):          # 首次 + 最多 n 次重試
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    print(f"第 {attempt + 1} 次失敗：{e}")
                    if attempt == n:              # 已經用完重試次數
                        raise
        return wrapper
    return decorator

@retry(3)
def unstable():
    return "成功"
```
:::

:::try[🧪 試試看]
寫一個 `@hello` 裝飾器：呼叫被裝飾的函式之前，先印出 `"開始"`，函式結束後印出 `"結束"`。
:::

:::quiz[🧠 小測 2-3]
**1. `@decorator` 放在函式上面，等同於？**
- [x] `func = decorator(func)`
- [ ] `decorator(func)`
- [ ] `func(decorator)`

**2. 為什麼要用 `functools.wraps`？**
- [x] 保留原函式的名稱與 docstring
- [ ] 讓函式變快
- [ ] 自動快取結果

**3. 裝飾器裡的 `wrapper` 忘記 `return` 會怎樣？**
- [x] 呼叫者會拿到 `None`
- [ ] 程式會出錯
- [ ] 沒有影響

**4. 下面哪個是「帶參數的裝飾器」？**
- [x] `@repeat(3)`
- [ ] `@timer`
- [ ] `@staticmethod`
:::

## 2-4 常用工具：itertools、functools、contextlib

### itertools：處理迭代器的瑞士刀

```python
import itertools

# chain：把多個串列接起來
print(list(itertools.chain([1, 2], ["a", "b"])))     # [1, 2, 'a', 'b']

# product：笛卡兒積（所有配對）
print(list(itertools.product([1, 2], ["a", "b"])))
# [(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]

# combinations：從序列中選 k 個（不重複、不排順序）
print(list(itertools.combinations(["A", "B", "C"], 2)))
# [('A', 'B'), ('A', 'C'), ('B', 'C')]

# permutations：排列（順序不同算不同）
print(list(itertools.permutations([1, 2], 2)))        # [(1, 2), (2, 1)]

# islice：替迭代器做切片
print(list(itertools.islice(itertools.count(1, 2), 5)))  # [1, 3, 5, 7, 9]
```

### functools：函式工具

```python
from functools import lru_cache, partial, reduce

@lru_cache(maxsize=None)      # 記住算過的結果
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(50))                # 很快就算出來

# partial：先把部分參數固定住
def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(square(5))              # 25

# reduce：把串列縮成一個值
print(reduce(lambda a, b: a + b, [1, 2, 3, 4]))   # 10
```

### contextlib：自己寫 `with`

`with open(...) as f:` 會自動關閉檔案，因為檔案物件是**context manager**（有 `__enter__` 與 `__exit__`）。用 `@contextmanager` 可以很簡單地自己寫一個：

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield                      # 執行 with 區塊裡的程式碼
    print(f"經過 {time.perf_counter() - start:.4f} 秒")

with timer():
    total = sum(range(1_000_000))
```

:::tip[💡 小技巧]
`@lru_cache` 是加速遞迴最簡單的方法——只要在函式上面加一行，重複的計算就會被記住。
:::

:::warning[⚠️ 常見錯誤]
`lru_cache` 的參數必須是**可雜湊（hashable）**的，例如數字、字串、tuple。傳 list 會出現 `TypeError: unhashable type: 'list'`。
:::

:::example[📝 例題 1：抽籤組合]
**題目**：從 5 位同學中任選 2 位，印出所有可能組合與總數。

**步驟**：

1. 用 `itertools.combinations(students, 2)`。
2. 轉成 list 後印出，並印出 `len()`。

**解答**：

```python
import itertools

students = ["小明", "小美", "小華", "小強", "小芳"]
pairs = list(itertools.combinations(students, 2))
print(pairs)
print(len(pairs))              # 10
```
:::

:::example[📝 例題 2：用 @contextmanager 計時]
**題目**：寫一個 context manager `timer()`，在 `with` 區塊結束後印出經過秒數。

**步驟**：

1. 匯入 `contextmanager` 與 `time`。
2. 記錄開始時間。
3. `yield` 讓出控制權。
4. `yield` 之後印出經過時間。

**解答**：

```python
import time
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    yield
    print(f"經過 {time.perf_counter() - start:.4f} 秒")

with timer():
    sum(range(1_000_000))
```
:::

:::try[🧪 試試看]
用 `itertools.product` 印出骰子兩顆的所有 36 種結果，並數數看總和為 7 的有幾種。
:::

:::challenge[🔥 挑戰題]
用 `@lru_cache` 改寫《Python 入門》第 6 章的 `fib(n)`，比較 `fib(30)` 在加上裝飾器前後的執行時間。
:::

:::key[🔑 名詞卡]
**迭代器協定**：`__iter__` 與 `__next__`。**生成器**：使用 `yield` 的函式，會暫停並記住狀態。**生成器表達式**：`(運算式 for ...)`。**閉包**：記住外層變數的內層函式。**裝飾器**：`@decorator`，用函式包裝函式。**`lru_cache`**：快取函式結果。**context manager**：支援 `with` 的物件。
:::

:::quiz[🧠 小測 2-4]
**1. `itertools.chain([1], [2, 3])` 會產生？**
- [x] 1, 2, 3
- [ ] [1], [2, 3]
- [ ] (1, 2, 3)

**2. `itertools.combinations("ABC", 2)` 有幾組？**
- [x] 3
- [ ] 6
- [ ] 2

**3. `@lru_cache` 的主要作用是？**
- [x] 快取函式結果，避免重複計算
- [ ] 自動重試
- [ ] 改成非同步

**4. `@contextmanager` 的函式裡，讓出控制權的關鍵字是？**
- [x] `yield`
- [ ] `return`
- [ ] `await`
:::

:::tip[💡 小技巧]
把生成器寫在函式呼叫的括號裡，可以省掉一層括號：`sum(x * x for x in numbers)`——這就是生成器表達式，比先建清單更省記憶體。
:::

:::exam[🏆 大測：第 2 章]
**1. 迭代器協定的兩個方法是？**
- [x] `__iter__`、`__next__`
- [ ] `__init__`、`__str__`
- [ ] `__getitem__`、`__len__`

**2. `next(iter([]))` 會發生什麼？**
- [x] 拋出 `StopIteration`
- [ ] 回傳 `None`
- [ ] 回傳 `[]`

**3. 函式裡有 `yield` 時，呼叫它會回傳？**
- [x] 生成器物件
- [ ] 最終的結果
- [ ] 一個 tuple

**4. 生成器表達式是？**
- [x] `(x for x in range(3))`
- [ ] `[x for x in range(3)]`
- [ ] `{x: x for x in range(3)}`

**5. `sum(x for x in range(5))` 的結果？**
- [x] 10
- [ ] 15
- [ ] 5

**6. 哪一個是閉包？**
- [x] 內層函式使用外層函式的變數
- [ ] 兩個函式互相呼叫
- [ ] 函式回傳自己

**7. `@timer` 放在 `def f(): ...` 上面，等於？**
- [x] `f = timer(f)`
- [ ] `timer(f)`
- [ ] `f(timer)`

**8. 裝飾器裡忘了 `return result` 會怎樣？**
- [x] 原函式的結果不見，回傳 None
- [ ] 原函式會執行兩次
- [ ] 語法錯誤

**9. `list(itertools.permutations([1, 2], 2))` 的長度是？**
- [x] 2
- [ ] 1
- [ ] 4

**10. `@lru_cache` 不能接受哪一種參數？**
- [x] list
- [ ] int
- [ ] str

**11. 想讓自己寫的類別支援 `with`，需要實作？**
- [x] `__enter__` 與 `__exit__`
- [ ] `__iter__` 與 `__next__`
- [ ] `__init__` 與 `__del__`

**12. `functools.partial(power, exp=2)(5)`（power = base ** exp）的結果是？**
- [x] 25
- [ ] 10
- [ ] 7
:::
