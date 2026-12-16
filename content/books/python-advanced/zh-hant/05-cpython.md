---
title: CPython 內部：位元組碼、GIL 與記憶體
order: 5
level: 4
minutes: 34
summary: 拆開 Python 的引擎蓋：從原始碼到 AST、位元組碼、參考計數、記憶體池、GIL 與效能觀察工具。
---

:::note[📌 本章重點]
「Python 跑得慢」是很多人的印象。這一章我們把 CPython（最常用的 Python 實作）的引擎蓋打開，了解它究竟怎麼執行你的程式：編譯、位元組碼、記憶體管理、GIL，最後學會用工具觀察效能。
:::

## 5-1 從原始碼到執行：編譯與位元組碼

很多人以為 Python 是「直接一行一行解釋」。事實上 CPython 會先把原始碼**編譯**成**位元組碼（bytecode）**，再由虛擬機器（執行迴圈）執行。

流程：

```text
hello.py ──解析──▶ AST ──編譯──▶ code object（位元組碼）──▶ CPython 虛擬機器執行
```

用內建的 `dis` 模組可以看到位元組碼：

```python
import dis

def add(a, b):
    return a + b

dis.dis(add)
```

輸出（Python 3.12+，最左側的 `2` 是原始碼行號）：

```text
  2           0 RESUME                   0
              2 LOAD_FAST                0 (a)
              4 LOAD_FAST                1 (b)
              6 BINARY_OP                0 (+)
             10 RETURN_VALUE
```

每一行是 CPython 虛擬機器的一條指令（Python 3.11 以前的輸出略有不同：沒有 `RESUME`，指令位移量也不一樣）。這是一個**堆疊式虛擬機器**：`LOAD_FAST` 把區域變數推上堆疊，`BINARY_OP` 取兩個值運算後推回結果，`RETURN_VALUE` 回傳。

原始碼會被編譯成 **code object**，裡面包含：`co_code`（位元組碼）、`co_consts`（常數）、`co_names`（全域名稱）、`co_varnames`（區域變數名稱）等。`.pyc` 是快取的位元組碼，但只有**被 import 的模組**才會產生：例如其他程式執行 `import hello` 時，CPython 會把編譯結果寫成 `__pycache__/hello.cpython-313.pyc`，下次 import 直接載入，不必重新編譯（檔名中的版本號依實際 Python 版本而定）。直接執行 `python hello.py` 時，`hello.py` 是主腳本，不會產生 `.pyc`。

### code object 裡面有什麼？

```python
def add(a, b):
    return a + b

code = add.__code__
print(code.co_varnames)   # ('a', 'b')
print(code.co_consts)     # (None,)
print(len(code.co_code))  # 位元組碼的長度
```

:::tip[💡 小技巧]
對一個小函式執行 `dis.dis(fn)`，能立刻看懂 Python 在做什麼。例如 `x += 1` 在 CPython 3.11+ 不論 `x` 是清單還是整數，位元組碼都是 `BINARY_OP 13 (+=)`；差別在執行時：清單會分派到 `list.__iadd__` 原地修改，整數則走 `int.__add__` 建立新物件再重新綁定。
:::

:::warning[⚠️ 常見錯誤]
「Python 是直譯語言」這句話只對一半：原始碼確實不經 AOT 編譯成機器碼，但 CPython 在執行前會先編譯成位元組碼，而且 `.pyc` 會被快取。
:::

:::example[📝 例題 1：比較 `+` 與 `+=`]
**題目**：用 `dis` 觀察 `a + b` 和 `a += b` 的位元組碼差別。

**步驟**：

1. 定義兩個小函式。
2. 分別 `dis.dis`。
3. 找 `BINARY_OP` 的差別。

**解答**：

```python
import dis

def f(a, b):
    return a + b       # BINARY_OP 0 (+)

def g(a, b):
    a += b             # BINARY_OP 13 (+=)
    return a

dis.dis(f)
dis.dis(g)
```
:::

:::example[📝 例題 2：讀 code object]
**題目**：寫一個函式 `square(n)`，印出它的 `co_varnames`、`co_consts` 與 `co_names`。

**步驟**：

1. `def square(n): return n * n`。
2. 用 `square.__code__` 取得 code object。
3. 印出三個屬性。

**解答**：

```python
def square(n):
    return n * n

code = square.__code__
print(code.co_varnames)   # ('n',)
print(code.co_consts)     # (None,)
print(code.co_names)      # ()
```
:::

:::quiz[🧠 小測 5-1]
**1. CPython 執行 Python 程式碼的第一步是？**
- [x] 把原始碼編譯成位元組碼
- [ ] 直接轉換成 CPU 機器碼
- [ ] 把程式上傳到雲端

**2. `dis` 模組的功能是？**
- [x] 顯示函式或模組的位元組碼
- [ ] 中斷程式執行
- [ ] 計算程式的執行時間

**3. `.pyc` 檔案裡面是什麼？**
- [x] 快取的位元組碼
- [ ] 原始碼
- [ ] 編譯後的 C 程式碼

**4. `LOAD_FAST` 指令的作用是？**
- [x] 把區域變數推上堆疊
- [ ] 結束程式
- [ ] 開啟檔案
:::

## 5-2 物件、參考計數與記憶體回收

CPython 裡面「萬物皆物件」。每個物件底層都是一個 `PyObject` 結構：

```c
typedef struct _object {
    Py_ssize_t ob_refcnt;   /* 參考計數 */
    PyTypeObject *ob_type;  /* 型別 */
} PyObject;
```

CPython 主要用**參考計數（reference counting）** 管理記憶體：每個物件記著「有幾個人指著我」，當數字變成 0，就立刻釋放。

```python
import sys

a = [1, 2, 3]
print(sys.getrefcount(a))   # 2（a 本身 + 傳給函式的暫時參考）
b = a
print(sys.getrefcount(a))   # 3
del b
print(sys.getrefcount(a))   # 2
```

- `sys.getrefcount(x)` 的結果通常比你預期的多 1，因為呼叫函式時會多一個暫時參考。
- 小整數（-5 到 256）和部分字串會被**快取**，所以 `a = 1; b = 1` 時 `a is b` 是 `True`。

**循環參考**：參考計數對付不了「A 指向 B、B 又指向 A」的循環。CPython 有第二層機制——**循環垃圾收集器（cyclic GC）**，會定期找出這種沒人用卻互相指著的物件。

:::tip[💡 小技巧]
`sys.getrefcount` 和 `gc.collect()` 是觀察記憶體行為的好工具。想知道物件是不是同一個，用 `is`；想知道值是否相等，用 `==`。
:::

:::warning[⚠️ 常見錯誤]
以為 `is` 和 `==` 一樣。`is` 比較的是物件身分（是不是同一個物件），`==` 比較的是值。小整數（-5 到 256）會被快取，所以 `1 is 1` 為 True；但較大的整數是否共用同一個物件依情況而定。例如 `a = 1000; b = int("1000")` 時 `a is b` 是 False：`a` 的 1000 來自編譯期放進 code object 的常數，而 `int("1000")` 在執行期建立新的 int 物件。比較「值」請用 `==`。
:::

:::example[📝 例題 1：參考計數觀察]
**題目**：建立一個列表，印出 `sys.getrefcount`，再讓另一個變數指向它，觀察數字變化。

**步驟**：

1. `import sys`
2. `a = []`；`print(sys.getrefcount(a))`
3. `b = a`；再印一次。

**解答**：計數會增加 1（`b` 多了一個參考）。

```python
import sys
a = []
print(sys.getrefcount(a))   # 2
b = a
print(sys.getrefcount(a))   # 3
```
:::

:::example[📝 例題 2：循環參考與 gc]
**題目**：建立兩個物件互相指向對方，刪掉變數後用 `gc.collect()` 觀察回收數量。

**步驟**：

1. 定義一個 `Node` 類別。
2. `a = Node(); b = Node(); a.other = b; b.other = a`。
3. `del a, b` 後呼叫 `gc.collect()`。

**解答**：

```python
import gc

class Node:
    pass

a = Node()
b = Node()
a.other = b
b.other = a
del a, b
print(gc.collect())    # 回收的物件數（會大於 0）
```
:::

:::quiz[🧠 小測 5-2]
**1. 當一個物件的參考計數變成 0 會怎樣？**
- [x] 物件立刻被釋放
- [ ] 物件被移到硬碟
- [ ] 程式會出錯

**2. 比較兩個物件的「值」是否相同，該用？**
- [x] `==`
- [ ] `is`
- [ ] `type()`

**3. `sys.getrefcount(a)` 的結果為什麼通常比預期多 1？**
- [x] 呼叫函式時多了一個暫時的參考
- [ ] 因為 Python 算錯
- [ ] 因為 `a` 被快取

**4. 循環參考要靠哪個機制回收？**
- [x] 循環垃圾收集器（cyclic GC）
- [ ] 參考計數
- [ ] `.pyc` 快取
:::

## 5-3 GIL：全域解譯器鎖

**GIL（Global Interpreter Lock）** 是 CPython 裡的一把大鎖：同一時間，**只有一個執行緒**能執行 Python 位元組碼。

為什麼要有 GIL？因為 CPython 的記憶體管理（像是參考計數）不是執行緒安全的。用一把全域鎖保護直譯器的內部狀態，是最簡單的做法。

GIL 的影響：

- **CPU 密集**的多執行緒程式無法真正並行：`threading` 在純 Python 計算上不會變快，反而可能更慢。
- **I/O 密集**的程式不受影響：執行緒等待網路或磁碟時會釋放 GIL。
- 要真正並行 CPU 工作，用 `multiprocessing`（多行程）或把熱點寫成 C 擴充。

```python
import threading, time

def count(n):
    total = 0
    for i in range(n):
        total += i
    return total

def run():
    threads = [threading.Thread(target=count, args=(10_000_000,)) for _ in range(2)]
    start = time.perf_counter()
    for t in threads: t.start()
    for t in threads: t.join()
    print(f"threads: {time.perf_counter() - start:.2f}s")

run()   # 幾乎和單執行緒一樣慢，因為 GIL
```

> **新進展**：Python 3.13 起提供實驗性的 **free-threaded** 版本（PEP 703，又稱 no-GIL），可以同時跑多個執行緒而不需要 GIL；Python 3.14 起依 PEP 779 成為官方正式支援的建置選項。不過預設的 CPython 建置仍保留 GIL，要用 free-threaded 版本需要另外安裝或指定。

:::tip[💡 小技巧]
不確定程式是 CPU 密集還是 I/O 密集？先量！用 `time.perf_counter()` 計時，再用 `cProfile` 找出最花時間的函式。
:::

:::warning[⚠️ 常見錯誤]
以為「多執行緒一定比較快」。對 Python 的純計算程式，多執行緒反而會因為切換與鎖競爭變慢；該用 `multiprocessing`。
:::

:::example[📝 例題 1：GIL 小實驗]
**題目**：寫一個程式，用 `threading` 同時跑兩個 CPU 密集的計數函式，和一個一個跑比較時間。

**步驟**：

1. 寫 `count(n)` 做迴圈累加。
2. 先順序跑兩次，量時間。
3. 再用兩個 `threading.Thread` 同時跑，量時間。

**解答**：你的結果會顯示兩者時間差不多，甚至多執行緒更慢——這就是 GIL 的影響。

```python
import threading, time

def count(n):
    total = 0
    for i in range(n):
        total += i
    return total

start = time.perf_counter()
count(20_000_000); count(20_000_000)
print("serial:", round(time.perf_counter() - start, 2))

start = time.perf_counter()
ts = [threading.Thread(target=count, args=(20_000_000,)) for _ in range(2)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 2))
```
:::

:::example[📝 例題 2：I/O 密集時 GIL 不擋路]
**題目**：用 `time.sleep(1)` 模擬 I/O，順序跑三次和用三個執行緒同時跑，時間差多少？

**步驟**：

1. 寫 `io_task(): time.sleep(1)`。
2. 順序跑三次 → 約 3 秒。
3. 用三個 `threading.Thread` 同時跑 → 約 1 秒（sleep 時會釋放 GIL）。

**解答**：

```python
import threading, time

def io_task():
    time.sleep(1)

start = time.perf_counter()
io_task(); io_task(); io_task()
print("serial:", round(time.perf_counter() - start, 1))   # 約 3.0

start = time.perf_counter()
ts = [threading.Thread(target=io_task) for _ in range(3)]
[t.start() for t in ts]; [t.join() for t in ts]
print("threads:", round(time.perf_counter() - start, 1))  # 約 1.0
```
:::

:::quiz[🧠 小測 5-3]
**1. GIL 的主要用途是？**
- [x] 保護 CPython 的內部狀態（如參考計數）
- [ ] 加密網路連線
- [ ] 加速 CPU 運算

**2. 下列哪種工作會受 GIL 影響最大？**
- [x] 純 Python 的 CPU 密集計算
- [ ] 等待網路回應
- [ ] 讀取大檔案

**3. 為什麼 `threading` 對純 Python 的 CPU 計算幫助不大？**
- [x] 同一時間只有一個執行緒能執行位元組碼
- [ ] Python 不支援執行緒
- [ ] 執行緒比行程慢
:::

## 5-4 記憶體管理：物件大小、記憶體池與 gc

### 一個物件有多大？

`sys.getsizeof()` 可以看物件佔了多少位元組（數字會隨版本和平臺略有不同）：

```python
import sys

print(sys.getsizeof(1))        # 28
print(sys.getsizeof([]))       # 56（空 list）
print(sys.getsizeof("a"))      # 3.12+ 約 42；3.11 以前約 50
print(sys.getsizeof([1, 2, 3]))  # 88
```

注意：`getsizeof` 只算「物件本身」，不算它指向的其他物件（例如 list 裡面的元素）。

### 記憶體池：小物件不必跟作業系統要

CPython 用 **pymalloc** 管理小物件：小於 512 bytes 的物件會從預先配置好的記憶體池（arenas／pools）裡拿，而不是每次都跟作業系統要記憶體。所以建立、銷毀很多小物件才會這麼快。

### 小整數快取與字串 interning

```python
a = 100
b = 100
print(a is b)          # True ← 小整數快取（-5 ~ 256）

a = "hello"
b = "hello"
print(a is b)          # 通常 True ← 字串 interning

a = [1, 2]
b = [1, 2]
print(a is b)          # False ← 兩個不同的 list 物件
print(a == b)          # True  ← 值相等
```

### gc 模組

```python
import gc

print(gc.isenabled())     # True
print(gc.get_threshold()) # (700, 10, 10)  ← 自動回收的門檻
print(gc.collect())       # 手動觸發回收，回傳回收的物件數
```

- 參考計數負責「大多數」的回收（即時、快速）。
- 循環 GC 負責「互相指向」的垃圾（延遲、定期執行）。
- 你可以用 `gc.disable()` 關掉循環 GC，但通常沒必要。

### `__del__` 與資源清理

物件被回收前，如果定義了 `__del__`，會被呼叫。但**不要依賴 `__del__` 釋放重要資源**（例如檔案、網路連線）——用 `with` 或 `try/finally` 才可靠。

:::tip[💡 小技巧]
用 `id(obj)` 可以看到物件的「身分」（在 CPython 中通常是記憶體位址）。兩個變數的 `id` 一樣，代表它們指向同一個物件。
:::

:::warning[⚠️ 常見錯誤]
以為 `del x` 會立刻清掉物件。`del` 只是刪掉一個「名字」（參考）；只有當參考計數歸零時，物件才會被釋放。
:::

:::example[📝 例題 1：小整數快取]
**題目**：`a = 200`、`b = 200`，`a is b` 是真是假？再試 `a = 100000`、`b = 100000`，結果一樣嗎？

**步驟**：

1. 小整數（-5 到 256）會被快取，`200 is 200` → True。
2. 大整數不在快取範圍，兩個字面值可能各自建立物件 → 不一定。
3. 比較值請永遠用 `==`。

**解答**：

```python
a = 200
b = 200
print(a is b)        # True（小整數快取）
print(a == b)        # True

a = 100000
b = 100000
print(a == b)        # True（值相等）
# a is b 的結果依實作而定，不要依賴它
```
:::

:::example[📝 例題 2：看物件大小]
**題目**：用 `sys.getsizeof()` 比較空 list、有一個元素的 list、有十個元素的 list 大小。

**步驟**：

1. 匯入 `sys`。
2. 分別建立 `[]`、`[1]`、`list(range(10))`。
3. 印出 `getsizeof`。

**解答**：

```python
import sys
print(sys.getsizeof([]))              # 56
print(sys.getsizeof([1]))             # 64
print(sys.getsizeof(list(range(10)))) # 136
```
:::

:::quiz[🧠 小測 5-4]
**1. CPython 用什麼管理「小物件」的記憶體？**
- [x] 記憶體池（pymalloc）
- [ ] 每次向作業系統申請
- [ ] 硬碟快取

**2. 小整數快取的範圍大約是？**
- [x] -5 到 256
- [ ] 0 到 100
- [ ] 全部整數

**3. `del x` 做了什麼？**
- [x] 刪除變數 x 這個「參考」
- [ ] 立刻清空記憶體
- [ ] 把 x 設成 0

**4. `gc.collect()` 的回傳值是？**
- [x] 這次回收的物件數量
- [ ] True
- [ ] 剩餘記憶體
:::

## 5-5 效能觀察與工具：timeit、cProfile、tracemalloc

「我覺得這段程式很慢」不是證據。要用工具量。

### timeit：精準測量一小段程式

```python
import timeit

timeit.timeit("sum(range(100))", number=10000)
# 回傳執行 10000 次的總秒數
```

在 Jupyter 或 IPython 裡可以用 `%timeit sum(range(100))`。

### cProfile：找出最花時間的函式

```python
import cProfile

def slow():
    return sum(i * i for i in range(1_000_000))

cProfile.run("slow()")
```

或是在終端機：

```text
python -m cProfile -s cumtime my_script.py
```

`-s cumtime` 會依「累計時間」排序，最慢的函式排最前面。

### tracemalloc：追蹤記憶體配置

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"目前：{current / 1024:.1f} KB，峰值：{peak / 1024:.1f} KB")
tracemalloc.stop()
```

### 常見的效能觀念

- 先用工具找**熱點**，再優化；不要憑感覺。
- 大 O 複雜度比「寫得精簡」重要：`in list` 是 O(n)、`in set` 是 O(1)。
- 善用內建函式（`sum`、`sorted`、`max` 是 C 實作，通常比 Python 迴圈快）。
- 快取可以省掉重複計算（第 2 章的 `@lru_cache`）。

:::tip[💡 小技巧]
優化之前先問：「這樣改完，能不能用 `timeit` 證明變快了？」沒有量測就沒有說服力。
:::

:::warning[⚠️ 常見錯誤]
用 `time.time()` 測很短的時間（毫秒等級）誤差很大。請用 `time.perf_counter()`（高解析度）或 `timeit`。
:::

:::example[📝 例題 1：用 timeit 比較 list 與 set 的查找]
**題目**：用 `timeit` 比較在 10000 個元素的 list 和 set 中查找某個值，哪個快？

**步驟**：

1. 建立 `data = list(range(10000))` 與 `s = set(data)`。
2. `timeit.timeit("9999 in data", globals=globals(), number=1000)`。
3. 對 set 做一樣的事，比較結果。

**解答**：

```python
import timeit

data = list(range(10000))
s = set(data)

print(timeit.timeit("9999 in data", globals=globals(), number=1000))
print(timeit.timeit("9999 in s", globals=globals(), number=1000))
# set 的版本會快非常多（O(1) vs O(n)）
```
:::

:::example[📝 例題 2：用 tracemalloc 觀察配置]
**題目**：用 `tracemalloc` 觀察建立 1000 個 bytes(1000) 前後的記憶體差異。

**步驟**：

1. `tracemalloc.start()`。
2. 建立 `data = [bytes(1000) for _ in range(1000)]`。
3. `tracemalloc.get_traced_memory()` 取得目前與峰值。
4. `tracemalloc.stop()`。

**解答**：

```python
import tracemalloc

tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
current, peak = tracemalloc.get_traced_memory()
print(f"目前：{current / 1024:.1f} KB，峰值：{peak / 1024:.1f} KB")
tracemalloc.stop()
```
:::

:::try[🧪 試試看]
用 `timeit` 比較「用 `for` 迴圈加總 0 到 999999」和「直接 `sum(range(1000000))`」的時間差。
:::

:::challenge[🔥 挑戰題]
用 `dis` 觀察 `x += 1` 與 `x = x + 1` 的位元組碼異同，再用 `__iadd__` 與 `__add__` 解釋：為什麼 `x += 1` 對清單會「原地修改」，對整數卻會建立新物件。
:::

:::key[🔑 名詞卡]
**位元組碼**：CPython 虛擬機器執行的指令。**`PyObject`**：CPython 所有物件的基礎結構。**參考計數**：追蹤有多少參考指向物件。**循環 GC**：回收互相指向的垃圾。**GIL**：讓同一時間只有一個執行緒執行位元組碼的鎖。**pymalloc**：小物件的記憶體池。**`cProfile`**：找出最慢的函式。**`tracemalloc`**：追蹤記憶體配置。
:::

:::quiz[🧠 小測 5-5]
**1. 想精準測量「一小段程式跑多久」，最適合用？**
- [x] `timeit`
- [ ] `print`
- [ ] `len`

**2. `cProfile` 主要用來看什麼？**
- [x] 每個函式花掉的時間
- [ ] 記憶體總量
- [ ] 網路速度

**3. `tracemalloc` 的用途是？**
- [x] 追蹤 Python 的記憶體配置
- [ ] 計算執行時間
- [ ] 顯示位元組碼

**4. 在大型 list 中查找元素，換成 set 會變快的原因？**
- [x] set 用雜湊表，查找是 O(1)；list 是 O(n)
- [ ] set 比較小
- [ ] list 不能查找
:::

:::tip[💡 小技巧]
想知道某個型別在 CPython 佔多少記憶體，可以比較有 `__slots__` 和沒有的版本：`sys.getsizeof(obj)`；`__slots__` 能省下每個實例的 `__dict__`。
:::

:::exam[🏆 大測：第 5 章]
**1. CPython 執行前會先把原始碼變成什麼？**
- [x] 位元組碼
- [ ] 組合語言
- [ ] JSON

**2. 哪個工具可以看位元組碼？**
- [x] `dis`
- [ ] `os`
- [ ] `json`

**3. 物件的參考計數何時釋放記憶體？**
- [x] 參考計數變成 0 時
- [ ] 每秒一次
- [ ] 程式結束時

**4. 循環參考要靠什麼處理？**
- [x] 循環垃圾收集器（cyclic GC）
- [ ] 只用參考計數
- [ ] 手動 `del`

**5. GIL 讓哪種多執行緒程式無法真正並行？**
- [x] CPU 密集的 Python 程式
- [ ] I/O 密集的程式
- [ ] 所有程式

**6. 想真正並行 CPU 工作，應該用？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `asyncio`

**7. `a = 1000; b = int("1000")` 之後，`a is b` 通常為 False，為什麼？**
- [x] `int("1000")` 在執行期建立新物件，`is` 比較的是物件身分（不是值）
- [ ] 因為 1000 不是整數
- [ ] 因為 `is` 比較字串

**8. `sys.getsizeof([1, 2, 3])` 量到的是？**
- [x] list 物件本身的大小（不含元素物件）
- [ ] 整個程式用的記憶體
- [ ] 硬碟佔用空間

**9. CPython 的小物件記憶體池叫做？**
- [x] pymalloc
- [ ] jemalloc
- [ ] swap

**10. 想找出程式裡最花時間的函式，用？**
- [x] `cProfile`
- [ ] `sys.getrefcount`
- [ ] `dis`

**11. `time.time()` 不適合量很短的時間，替代方案是？**
- [x] `time.perf_counter()`
- [ ] `time.sleep()`
- [ ] `len()`

**12. Python 3.13 的 free-threaded 版本是什麼？**
- [x] 實驗性移除 GIL、可真正多執行緒並行的版本
- [ ] 不需要記憶體的版本
- [ ] 只能在瀏覽器跑的版本
:::
