---
title: CPython 內部：位元組碼、GIL 與記憶體
order: 6
level: 4
minutes: 30
summary: 拆開 Python 的引擎蓋：從原始碼到 AST、位元組碼、參考計數與 GIL。
---

:::note[📌 本節重點]
「Python 跑得慢」是很多人的印象。這一章我們把 CPython（最常用的 Python 實作）的引擎蓋打開，看看它到底怎麼執行你的程式。
:::

## 6-1 從原始碼到執行：編譯與位元組碼

很多人以為 Python 是「直接一行一行解釋」。其實 CPython 會先把原始碼**編譯**成**位元組碼（bytecode）**，再由虛擬機器（執行迴圈）執行。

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

輸出（節錄）：

```text
  2           0 LOAD_FAST                0 (a)
              2 LOAD_FAST                1 (b)
              4 BINARY_OP                0 (+)
              6 RETURN_VALUE
```

每一行是 CPython 虛擬機器的一條指令。這是一個**堆疊式虛擬機器**：`LOAD_FAST` 把區域變數推上堆疊，`BINARY_OP` 取兩個值運算後推回結果，`RETURN_VALUE` 回傳。

原始碼會被編譯成 **code object**，裡面包含：`co_code`（位元組碼）、`co_consts`（常數）、`co_names`（全域名稱）、`co_varnames`（區域變數名稱）等。`hello.py` 執行後會產生 `__pycache__/hello.cpython-313.pyc`，就是快取的位元組碼。

:::tip[💡 小技巧]
對一個小函式執行 `dis.dis(fn)`，能立刻看懂 Python 在做什麼。例如 `x += 1` 對清單和整數的位元組碼完全不同。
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
    a += b
    return a           # BINARY_OP 13 (+=)
```
:::

:::quiz[🧠 小測 6-1]
**1. CPython 執行 Python 程式碼的第一步是？**
- [x] 把原始碼編譯成位元組碼
- [ ] 直接轉換成 CPU 機器碼
- [ ] 把程式上傳到雲端

**2. `dis` 模組的功能是？**
- [x] 顯示函式或模組的位元組碼
- [ ] 中斷程式執行
- [ ] 計算程式的執行時間
:::

## 6-2 物件、參考計數與記憶體回收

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
以為 `is` 和 `==` 一樣。`1 is 1` 通常為 True（小整數快取），但 `1000 is 1000` 在不同地方可能是 False。比較「值」請用 `==`。
:::

:::example[📝 例題 2：參考計數觀察]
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

:::quiz[🧠 小測 6-2]
**1. 當一個物件的參考計數變成 0 會怎樣？**
- [x] 物件立刻被釋放
- [ ] 物件被移到硬碟
- [ ] 程式會出錯

**2. 比較兩個物件的「值」是否相同，該用？**
- [x] `==`
- [ ] `is`
- [ ] `type()`
:::

## 6-3 GIL：全域解譯器鎖

**GIL（Global Interpreter Lock）** 是 CPython 裡的一把大鎖：同一時間，**只有一個執行緒**能執行 Python 位元組碼。

為什麼要有 GIL？因為 CPython 的記憶體管理（像是參考計數）不是執行緒安全的。用一把全域鎖保護直譯器的內部狀態，是最簡單的做法。

GIL 的影響：

- **CPU 密集**的多執行緒程式無法真正並行：`threading` 在純 Python 計算上不會變快，反而可能更慢。
- **I/O 密集**的程式沒問題：執行緒等待網路或磁碟時會釋放 GIL。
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

> **新進展**：Python 3.13 起提供實驗性的 **free-threaded** 版本（PEP 703，又稱 no-GIL），可以同時跑多個執行緒而不需要 GIL。它仍在發展中；一般情況下，CPython 預設版本仍有 GIL。

:::tip[💡 小技巧]
不確定程式是 CPU 密集還是 I/O 密集？先量！用 `time.perf_counter()` 計時，再用 `cProfile` 找出最花時間的函式。
:::

:::warning[⚠️ 常見錯誤]
以為「多執行緒一定比較快」。對 Python 的純計算程式，多執行緒反而會因為切換與鎖競爭變慢；該用 `multiprocessing`。
:::

:::example[📝 例題 3：GIL 小實驗]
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

:::try[🧪 試試看]
用 `multiprocessing` 改寫上面的例子，觀察兩者的時間差異。
:::

:::challenge[🔥 挑戰題]
用 `dis` 觀察 `a += b` 對可變物件（list）與不可變物件（int）的位元組碼異同，並解釋為什麼 `a += b` 對列表會「原地修改」。
:::

:::key[🔑 名詞卡]
**位元組碼**：CPython 虛擬機器執行的指令。**`PyObject`**：CPython 所有物件的基礎結構。**參考計數**：追蹤有多少參考指向物件。**循環 GC**：回收互相指向的垃圾。**GIL**：讓同一時間只有一個執行緒執行位元組碼的鎖。
:::

:::quiz[🧠 小測 6-3]
**1. GIL 的主要用途是？**
- [x] 保護 CPython 的內部狀態（如參考計數）
- [ ] 加密網路連線
- [ ] 加速 CPU 運算

**2. 下列哪種工作會受 GIL 影響最大？**
- [x] 純 Python 的 CPU 密集計算
- [ ] 等待網路回應
- [ ] 讀取大檔案
:::

:::exam[🏆 大測：第 6 章]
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

**7. `1000 is 1000` 可能為 False，為什麼？**
- [x] 大整數不一定被快取，`is` 比較的是物件身分
- [ ] 因為 1000 不是整數
- [ ] 因為 `is` 比較字串
:::
