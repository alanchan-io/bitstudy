---
title: 並行程式設計：threading、multiprocessing 與 concurrent.futures
order: 6
level: 4
minutes: 26
summary: 讓程式「同時做很多事」：行程與執行緒的差別、GIL 的影響、Lock 防止競態條件、multiprocessing 真正並行 CPU 工作，以及 concurrent.futures 的優雅寫法。
---

:::note[📌 本章重點]
一台電腦有很多核心，但你的程式常常只用了一個。這一章教你如何安全地用上更多：① 行程與執行緒的差別 ② 用 `threading` 與 `Lock` 處理 I/O ③ 用 `multiprocessing` 真正並行 CPU 工作 ④ 用 `concurrent.futures` 寫出乾淨的並行程式。
:::

## 6-1 行程、執行緒與 GIL

### 行程 vs 執行緒

| | 行程（process） | 執行緒（thread） |
| --- | --- | --- |
| 記憶體 | 各自獨立 | 共享同一個行程的記憶體 |
| 建立成本 | 較高 | 較低 |
| 溝通方式 | Queue、Pipe、檔案 | 直接共用變數（須謹慎處理） |
| 適合 | CPU 密集 | I/O 密集 |

- **行程（process）**：一個正在執行的程式。每個行程有自己的記憶體空間。
- **執行緒（thread）**：行程裡的一條執行路線。同一個行程的多個執行緒**共用記憶體**。

### 複習 GIL

第 5 章說過：CPython 有 **GIL（全域解譯器鎖）**，同一時間只能有一個執行緒執行 Python 位元組碼。

所以：

- **CPU 密集**的工作（大量計算）→ 用 `multiprocessing`（多行程，各有各的 GIL）。
- **I/O 密集**的工作（等網路、等檔案）→ 用 `threading` 或 `asyncio`（等待時 GIL 會釋放）。

### 併發 vs 並行

- **併發（concurrency）**：同時處理很多件事（交錯進行）。
- **並行（parallelism）**：同一瞬間真的同時做很多件事（需要多核心）。

多執行緒在 Python 裡通常是「併發」；多行程才能做到「並行」。

:::tip[💡 小技巧]
選工具前先問：「我的程式都在等（I/O），還是在算（CPU）？」等 → 執行緒或 asyncio；算 → 行程。
:::

:::warning[⚠️ 常見錯誤]
以為「開了多執行緒就一定會變快」。如果工作在算數學，threading 反而可能因為切換與鎖競爭而變慢。
:::

:::example[📝 例題 1：判斷工作類型]
**題目**：下面三種工作，該用 threading 還是 multiprocessing？
1. 下載 20 張圖片
2. 計算 1000 萬個數字的質數
3. 讀取 10 個大檔案並統計字數

**步驟**：

1. 下載與讀檔大部分時間在「等」→ I/O 密集。
2. 質數計算大部分時間在「算」→ CPU 密集。

**解答**：1 與 3 用 `threading`（或 asyncio）；2 用 `multiprocessing`。
:::

:::example[📝 例題 2：數一數電腦有幾個核心]
**題目**：用 `os.cpu_count()` 印出這台電腦的 CPU 核心數，想想 `multiprocessing.Pool` 該開幾個行程。

**步驟**：

1. `import os`。
2. `print(os.cpu_count())`。
3. 通常開跟核心數一樣多（或略少）的行程。

**解答**：

```python
import os
print(os.cpu_count())     # 例如 8
```
:::

:::quiz[🧠 小測 6-1]
**1. 同一個行程裡的多個執行緒會共用什麼？**
- [x] 記憶體空間
- [ ] 各自獨立的記憶體
- [ ] 完全沒有關係

**2. CPU 密集的工作在 CPython 裡該用？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] 一個迴圈

**3. GIL 對哪一種工作的影響最大？**
- [x] 純 Python 的 CPU 計算
- [ ] 等待網路回應
- [ ] 讀取檔案

**4. 「並行（parallelism）」強調的是？**
- [x] 同一瞬間真正同時執行
- [ ] 交錯處理很多事
- [ ] 程式比較長
:::

## 6-2 threading 與 Lock

### 建立執行緒

```python
import threading, time

def worker(name):
    print(f"{name} 開始")
    time.sleep(1)
    print(f"{name} 結束")

t1 = threading.Thread(target=worker, args=("A",))
t2 = threading.Thread(target=worker, args=("B",))

t1.start()
t2.start()
t1.join()      # 等 t1 結束
t2.join()      # 等 t2 結束
print("全部完成")
```

- `Thread(target=函式, args=參數tuple)` 建立執行緒。
- `start()` 開始執行；`join()` 等它結束。
- 兩個 `time.sleep(1)` 會同時進行，總共約 1 秒，不是 2 秒。

### 競態條件（race condition）

多個執行緒同時修改同一個變數，可能會出錯：

```python
import threading

counter = 0

def increment():
    global counter
    for _ in range(100_000):
        counter += 1        # 這一行不是原子操作！

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 可能小於 200000！
```

`counter += 1` 事實上是「讀取 → 加 1 → 寫回」三步。兩個執行緒交錯執行時，會互相蓋掉結果。

### Lock：一次只讓一個人進來

```python
import threading

counter = 0
lock = threading.Lock()

def increment():
    global counter
    for _ in range(100_000):
        with lock:          # 拿到鎖才能執行，離開時自動釋放
            counter += 1

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 一定是 200000
```

### queue.Queue：執行緒安全的資料通道

```python
import queue, threading

q = queue.Queue()

def producer():
    for i in range(3):
        q.put(i)
    q.put(None)          # 結束訊號

def consumer():
    while True:
        item = q.get()
        if item is None:     # 收到結束訊號就停
            break
        print("拿到", item)

t1 = threading.Thread(target=producer)
t2 = threading.Thread(target=consumer)
t1.start(); t2.start()
t1.join(); t2.join()
```

`queue.Queue` 本身就有鎖，多個執行緒可以安全地放資料與拿資料。注意不要用 `while not q.empty()` 決定要不要繼續：如果 consumer 比 producer 先跑，`q.empty()` 會是 `True`，consumer 馬上就結束了。安全的做法是讓 producer 最後放入一個結束訊號（例如 `None`），consumer 收到就 `break`，並用 `join()` 等兩個執行緒都結束。

:::tip[💡 小技巧]
寫多執行緒程式時，盡量讓執行緒**不要共用可變的資料**。一定要共用時，用 Lock 或 Queue。
:::

:::warning[⚠️ 常見錯誤]
`with lock:` 的縮排範圍要正確。鎖的範圍太大會讓程式變回「一次只跑一個」；範圍太小又沒有保護到完整的操作。
:::

:::example[📝 例題 1：兩個執行緒各睡一秒]
**題目**：寫一個程式：兩個執行緒各 `time.sleep(1)`，量出總共花幾秒（應該約 1 秒）。

**步驟**：

1. 建立 `t1`、`t2`，target 是 `time.sleep`，args 是 `(1,)`。
2. `start()` 兩個。
3. `join()` 兩個後量時間。

**解答**：

```python
import threading, time

start = time.perf_counter()
t1 = threading.Thread(target=time.sleep, args=(1,))
t2 = threading.Thread(target=time.sleep, args=(1,))
t1.start(); t2.start()
t1.join(); t2.join()
print(f"{time.perf_counter() - start:.1f} 秒")   # 約 1.0 秒
```
:::

:::example[📝 例題 2：用 Lock 保護共享變數]
**題目**：上面的 `counter` 例子結果不是 200000。請用 `threading.Lock` 修正它。

**步驟**：

1. 建立 `lock = threading.Lock()`。
2. 在 `increment` 裡用 `with lock:` 包住 `counter += 1`。
3. 重跑，確認一定是 200000。

**解答**：

```python
import threading

counter = 0
lock = threading.Lock()

def increment():
    global counter
    for _ in range(100_000):
        with lock:
            counter += 1

threads = [threading.Thread(target=increment) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(counter)      # 200000
```
:::

:::try[🧪 試試看]
把 `Lock` 拿掉、迴圈次數改成一百萬，多跑幾次觀察 `counter` 的數字是不是每次都一樣。
:::

:::quiz[🧠 小測 6-2]
**1. `threading.Thread(target=worker, args=("A",))` 會？**
- [x] 建立一個執行緒，呼叫時執行 `worker("A")`
- [ ] 立刻執行完 `worker("A")`
- [ ] 建立一個行程

**2. `t.join()` 的作用是？**
- [x] 等待 t 執行結束
- [ ] 啟動 t
- [ ] 刪除 t

**3. 為什麼 `counter += 1` 在多執行緒下會出錯？**
- [x] 它由「讀取、加一、寫回」多個步驟組成，可能交錯
- [ ] Python 不支援加法
- [ ] 因為 GIL

**4. 哪個工具可以安全地在執行緒之間傳資料？**
- [x] `queue.Queue`
- [ ] 全域變數
- [ ] `print`
:::

## 6-3 multiprocessing

`multiprocessing` 會建立**新的行程**，每個行程有自己的 Python 解譯器和記憶體，所以可以繞過 GIL，真正並行 CPU 工作。

```python
import multiprocessing

def square(n):
    return n * n

if __name__ == "__main__":
    with multiprocessing.Pool(4) as pool:      # 4 個行程
        print(pool.map(square, range(10)))
        # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```

- `pool.map(函式, 資料)`：把資料分給行程，回傳結果清單。
- `with` 結束時會自動關閉 Pool。
- 在 **Windows 與 macOS** 上，子行程會重新 import 你的檔案，所以**一定要寫 `if __name__ == "__main__":`**。

### Process 與 Queue

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("來自子行程的問候")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # 來自子行程的問候
    p.join()
```

子行程不能直接修改父行程的普通變數——資料要透過 `Queue`、`Pipe` 或回傳值傳回來。

:::tip[💡 小技巧]
`pool.map` 的函式必須是**模組最上層的普通函式**（不能是 lambda 或 nested 函式），因為要能被其他行程匯入。
:::

:::warning[⚠️ 常見錯誤]
在 Windows／macOS 忘了寫 `if __name__ == "__main__":`，會出現一直重新啟動子行程、然後當掉的錯誤。
:::

:::example[📝 例題 1：用 Pool 平行算平方]
**題目**：用 `multiprocessing.Pool` 算 `range(10)` 每個數字的平方，印出結果。

**步驟**：

1. `import multiprocessing`。
2. 定義模組層級的 `square(n)`。
3. 用 `with multiprocessing.Pool(4) as pool: print(pool.map(square, range(10)))`。

**解答**：

```python
import multiprocessing

def square(n):
    return n * n

if __name__ == "__main__":
    with multiprocessing.Pool(4) as pool:
        print(pool.map(square, range(10)))
        # [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
```
:::

:::example[📝 例題 2：用 Queue 收集結果]
**題目**：建立一個子行程，把 `"完成"` 放進 Queue，父行程讀出來。

**步驟**：

1. `from multiprocessing import Process, Queue`。
2. 子行程 `worker(q)` 執行 `q.put("完成")`。
3. 父行程 `p.start(); print(q.get()); p.join()`。

**解答**：

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("完成")

if __name__ == "__main__":
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())     # 完成
    p.join()
```
:::

:::try[🧪 試試看]
用 `multiprocessing.cpu_count()` 查看電腦的核心數，再用 `Pool(cpu_count())` 計算 1 到 100000 的總和。
:::

:::quiz[🧠 小測 6-3]
**1. `multiprocessing.Pool(4)` 會建立什麼？**
- [x] 4 個可用的行程
- [ ] 4 個執行緒
- [ ] 4 個檔案

**2. 為什麼 Windows 上要寫 `if __name__ == "__main__":`？**
- [x] 子行程會重新匯入檔案，避免無限啟動
- [ ] 這樣比較好看
- [ ] 否則不能使用 Queue

**3. 子行程與父行程之間要怎麼傳資料？**
- [x] 用 Queue 或回傳值
- [ ] 直接改父行程的全域變數
- [ ] 只能用 print

**4. 多行程最大的好處是？**
- [x] 繞過 GIL，真正並行 CPU 工作
- [ ] 啟動比較快
- [ ] 不用寫程式
:::

## 6-4 concurrent.futures 與實務模式

Python 3.2 起提供了一個更高階的模組 **`concurrent.futures`**，把「執行緒池」與「行程池」用同一套介面包起來：

```python
from concurrent.futures import ThreadPoolExecutor

def download(url):
    ...  # 假的網路請求

urls = ["https://example.com/a", "https://example.com/b"]
with ThreadPoolExecutor(max_workers=4) as ex:
    results = list(ex.map(download, urls))
```

換成多行程只要改一個字（注意要有 `if __name__ == "__main__":` 保護，Windows／macOS 的 spawn 才不會出錯）：

```python
from concurrent.futures import ProcessPoolExecutor

def heavy_cpu_task(x):
    ...  # 回傳結果的模組頂層函式

if __name__ == "__main__":
    data = [...]
    with ProcessPoolExecutor(max_workers=4) as ex:
        results = list(ex.map(heavy_cpu_task, data))
```

`ex.map` 的函式必須是**模組頂層可 pickle 的函式**（不能是 lambda 或定義在另一個函式裡的巢狀函式），因為子行程需要靠 pickle 找到它。

### submit 與 as_completed

```python
from concurrent.futures import ThreadPoolExecutor, as_completed

def task(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(task, i) for i in range(5)]
    for f in as_completed(futures):    # 誰先完成就先拿到誰
        print(f.result())
```

- `submit(函式, 參數)` 回傳一個 **Future**：代表「未來會有結果」的物件。
- `f.result()` 會等到有結果（或拋出錯誤）。
- `as_completed(futures)` 依完成順序走訪——適合「先完成的先處理」。

### 錯誤處理與逾時

```python
with ThreadPoolExecutor() as ex:
    f = ex.submit(task, 1)
    try:
        print(f.result(timeout=2))     # 超過 2 秒拋出 TimeoutError
    except Exception as e:
        print("失敗：", e)
```

### 實務：用執行緒池下載網頁

```python
import urllib.request
from concurrent.futures import ThreadPoolExecutor

urls = ["https://example.com", "https://python.org"]

def fetch(url):
    with urllib.request.urlopen(url, timeout=5) as r:
        return len(r.read())

with ThreadPoolExecutor(max_workers=2) as ex:
    for url, size in zip(urls, ex.map(fetch, urls)):
        print(url, size, "bytes")
```

### 怎麼選？

| 情況 | 用什麼 |
| --- | --- |
| I/O 密集、程式碼是阻塞式的 | `ThreadPoolExecutor` |
| CPU 密集 | `ProcessPoolExecutor` |
| 大量連線（成千上萬） | `asyncio`（第 7 章） |
| 要跨機器分散 | 多程序、任務佇列（Celery 等） |

:::tip[💡 小技巧]
`ThreadPoolExecutor.map()` 會保留輸入順序，`as_completed()` 則是完成順序。要對應原本順序用 `map`，要即時處理結果用 `as_completed`。
:::

:::warning[⚠️ 常見錯誤]
`f.result()` 若不放在 `try` 裡，任務內的例外會在呼叫 `result()` 時才被拋出。請記得處理。
:::

:::example[📝 例題 1：用 submit 並收集結果]
**題目**：用 `ThreadPoolExecutor` 提交三個 `square(i)` 任務（i = 1, 2, 3），收集結果。

**步驟**：

1. `with ThreadPoolExecutor(max_workers=3) as ex:`。
2. `futures = [ex.submit(square, i) for i in (1, 2, 3)]`。
3. `print([f.result() for f in futures])`。

**解答**：

```python
from concurrent.futures import ThreadPoolExecutor

def square(n):
    return n * n

with ThreadPoolExecutor(max_workers=3) as ex:
    futures = [ex.submit(square, i) for i in (1, 2, 3)]
    print([f.result() for f in futures])   # [1, 4, 9]
```
:::

:::example[📝 例題 2：誰先完成？]
**題目**：用 `as_completed` 走訪兩個不同大小的任務：`sleep_and_return(0.3, "slow")` 與 `sleep_and_return(0.1, "fast")`，印出完成的順序。

**步驟**：

1. 寫 `sleep_and_return(delay, value)`：`time.sleep(delay); return value`。
2. `futures = [ex.submit(sleep_and_return, 0.3, "slow"), ex.submit(sleep_and_return, 0.1, "fast")]`。
3. 用 `for f in as_completed(futures): print(f.result())`。

**解答**：

```python
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def sleep_and_return(delay, value):
    time.sleep(delay)
    return value

with ThreadPoolExecutor(max_workers=2) as ex:
    futures = [ex.submit(sleep_and_return, 0.3, "slow"),
               ex.submit(sleep_and_return, 0.1, "fast")]
    for f in as_completed(futures):
        print(f.result())      # 先印 fast，再印 slow
```
:::

:::try[🧪 試試看]
把 6-4 例題 2 的 `ThreadPoolExecutor` 改成 `ProcessPoolExecutor`，並把主程式放在 `if __name__ == "__main__":` 之下，跑跑看結果是否一樣。
:::

:::challenge[🔥 挑戰題]
寫一個程式：有一個 `[1, 2, ..., 20]` 的清單，用 `ProcessPoolExecutor` 平行計算每個數的平方、再用 `ThreadPoolExecutor` 計算 `time.sleep(0.1)` 的 20 個任務，分別量出兩種所需的時間。（記得加上 `if __name__ == "__main__":` 保護，且傳給 `ProcessPoolExecutor` 的函式要定義在模組頂層。）
:::

:::key[🔑 名詞卡]
**行程（process）**：獨立的執行環境，有自己的記憶體。**執行緒（thread）**：行程內的執行路線，共享記憶體。**GIL**：同一時間只能有一個執行緒執行位元組碼。**競態條件**：多執行緒交錯造成錯誤結果。**Lock**：一次只允許一個執行緒進入的鎖。**Queue**：執行緒／行程間安全傳資料。**Pool**：一群工作行程。**`concurrent.futures`**：Executor、Future、`submit`、`map`、`as_completed`。
:::

:::quiz[🧠 小測 6-4]
**1. `concurrent.futures` 裡，哪個執行器適合 CPU 密集工作？**
- [x] `ProcessPoolExecutor`
- [ ] `ThreadPoolExecutor`
- [ ] `AsyncExecutor`

**2. `ex.submit(fn, x)` 回傳什麼？**
- [x] Future 物件
- [ ] fn 的結果
- [ ] 一個新的執行緒

**3. `as_completed(futures)` 的順序是？**
- [x] 完成的先後順序
- [ ] 提交的順序
- [ ] 字母順序

**4. `ThreadPoolExecutor` 與手動 `Thread` 比，好在？**
- [x] 自動管理工作執行緒，程式碼更簡單
- [ ] 速度一定比較快
- [ ] 不受 GIL 限制
:::

:::tip[💡 小技巧]
只要少量任務時，可以直接用 `executor.submit(fn, arg)` 拿到 Future，再用 `future.result()` 取結果——比 `map` 更有彈性。
:::

:::exam[🏆 大測：第 6 章]
**1. 執行緒和行程最大的差別是？**
- [x] 執行緒共享記憶體，行程各自獨立
- [ ] 執行緒不能同時執行
- [ ] 行程不能建立太多個

**2. CPU 密集的工作應該用？**
- [x] `multiprocessing`
- [ ] `threading`
- [ ] `print`

**3. `t.join()` 的用途是？**
- [x] 等待執行緒結束
- [ ] 開始執行緒
- [ ] 停止執行緒

**4. 競態條件會發生在？**
- [x] 多個執行緒同時讀寫同一個變數時
- [ ] 只有一個執行緒時
- [ ] 只使用 Queue 時

**5. 哪個工具可以解決競態條件？**
- [x] `threading.Lock`
- [ ] `time.sleep`
- [ ] `print`

**6. `multiprocessing.Pool.map` 的函式必須是？**
- [x] 模組最上層的普通函式
- [ ] lambda
- [ ] 類別的方法（一定可以）

**7. Windows 上使用 `multiprocessing` 一定要寫？**
- [x] `if __name__ == "__main__":`
- [ ] `input()`
- [ ] `print("start")`

**8. 子行程要傳結果回父行程，可以用？**
- [x] `Queue`
- [ ] 全域變數
- [ ] `print`

**9. `ThreadPoolExecutor.map` 回傳的結果順序是？**
- [x] 依照輸入順序
- [ ] 依照完成順序
- [ ] 隨機

**10. `Future.result(timeout=2)` 超過時間會？**
- [x] 拋出 `TimeoutError`
- [ ] 回傳 0
- [ ] 自動取消所有任務

**11. 哪個情況最適合用 `asyncio` 而不是執行緒？**
- [x] 成千上萬個同時的網路連線
- [ ] 大量 CPU 計算
- [ ] 讀一個小檔案

**12. GIL 是指？**
- [x] 全域解譯器鎖
- [ ] 全域介面層
- [ ] 群組網路鎖
:::
