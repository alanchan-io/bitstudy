---
title: 資料結構：list、tuple、dict、set
order: 7
level: 2
minutes: 26
summary: 用 list 存一串資料、tuple 保護資料、dict 用鍵查值、set 去重與集合運算，還有走訪與推導式。
---

:::note[📌 本章重點]
程式不只要算數字，還要處理「一整串」資料：清單、座標、字典式資料、不重複的集合。這一章學會 Python 最常用的四種資料結構：`list`、`tuple`、`dict`、`set`。
:::

## 7-1 list：有序、可變的清單

**list（清單）** 用方括號 `[]` 包住，裡面可以放很多值，而且**可以改變**。

```python
fruits = ["蘋果", "香蕉", "橘子"]
print(fruits[0])      # 蘋果   ← 從 0 開始數
print(fruits[-1])     # 橘子   ← 最後一個
print(len(fruits))    # 3
```

### 切片（slice）

```python
nums = [10, 20, 30, 40, 50]
print(nums[1:4])      # [20, 30, 40]      ← 索引 1 到 3（不包含 4）
print(nums[:3])       # [10, 20, 30]      ← 從頭取到 3
print(nums[2:])       # [30, 40, 50]      ← 從 2 取到最後
print(nums[::2])      # [10, 30, 50]      ← 每隔一個取
print(nums[::-1])     # [50, 40, 30, 20, 10]  ← 反轉
```

### 修改與常用方法

```python
nums = [1, 2, 3]
nums[0] = 100             # 取代索引 0 的值
nums.append(4)            # 加到最後 → [100, 2, 3, 4]
nums.extend([5, 6])       # 把另一個清單接在後面
nums.insert(1, 50)        # 在索引 1 插入 50
nums.remove(50)           # 移除「值」50
last = nums.pop()         # 取出並移除最後一個
nums.sort()               # 由小到大排序（會改變原本的 list）
nums.sort(reverse=True)   # 由大到小
```

- `in` 檢查有沒有這個值：`"香蕉" in fruits` → `True`
- `sorted(nums)` 回傳**新的**排好序清單，不會改原本的。
- `sum(nums)`、`max(nums)`、`min(nums)` 可以快速算總和與極值。

### 巢狀清單

清單裡面可以再放清單，例如表示一個表格：

```python
scores = [[80, 90], [70, 60], [95, 88]]
print(scores[1][0])    # 70  ← 第 2 列的第 1 個
```

:::tip[💡 小技巧]
`sort()` 會改變原本的清單，`sorted()` 則回傳新清單。需要保留原順序時用 `sorted()`。
:::

:::warning[⚠️ 常見錯誤]
`nums[len(nums)]` 會出現 `IndexError`，因為索引只到 `len(nums) - 1`。最後一個元素要用 `nums[-1]`。
:::

:::example[📝 例題 1：成績統計]
**題目**：`scores = [80, 95, 70, 60, 88]`，印出總分、平均、最高與最低。

**步驟**：

1. 用 `sum()`、`len()` 算平均。
2. 用 `max()`、`min()` 找極值。
3. 用 f-string 印到小數第二位。

**解答**：

```python
scores = [80, 95, 70, 60, 88]
print(f"總分：{sum(scores)}")
print(f"平均：{sum(scores) / len(scores):.2f}")
print(f"最高：{max(scores)}，最低：{min(scores)}")
```
:::

:::example[📝 例題 2：購物清單]
**題目**：建立空清單 `cart`，依序加入 `"蘋果"`、`"牛奶"`、`"麵包"`，再移除 `"牛奶"`，最後印出清單與長度。

**步驟**：

1. `cart = []`。
2. 用 `append()` 加入三樣。
3. 用 `remove("牛奶")` 移除。
4. 印出 `cart` 與 `len(cart)`。

**解答**：

```python
cart = []
cart.append("蘋果")
cart.append("牛奶")
cart.append("麵包")
cart.remove("牛奶")
print(cart)        # ['蘋果', '麵包']
print(len(cart))   # 2
```
:::

:::try[🧪 試試看]
建立 `nums = [5, 3, 8, 1, 9]`，把它排序、反轉、取出前三個元素，各印一次。
:::

:::quiz[🧠 小測 7-1]
**1. `a = [10, 20, 30]`，`a[1]` 是？**
- [x] 20
- [ ] 10
- [ ] 30

**2. `a[-1]` 是？**
- [x] 最後一個元素
- [ ] 第一個元素
- [ ] 會出錯

**3. `a = [1, 2, 3]`，執行 `a.append([4, 5])` 後 `len(a)` 是？**
- [x] 4
- [ ] 5
- [ ] 6

**4. `[1, 2, 3, 4][1:3]` 的結果是？**
- [x] `[2, 3]`
- [ ] `[1, 2]`
- [ ] `[2, 3, 4]`
:::

## 7-2 走訪、推導式與複製陷阱

### 走訪清單

```python
scores = [80, 95, 70]
for s in scores:
    print(s)

for i, s in enumerate(scores):
    print(f"第 {i + 1} 個：{s}")
```

### 清單推導式（list comprehension）

用一行產生新清單：`[運算式 for 變數 in 資料]`

```python
squares = [x * x for x in range(1, 6)]
print(squares)                       # [1, 4, 9, 16, 25]

evens = [x for x in range(10) if x % 2 == 0]
print(evens)                         # [0, 2, 4, 6, 8]

names = ["amy", "bob"]
upper = [n.upper() for n in names]
print(upper)                         # ['AMY', 'BOB']
```

### 複製陷阱：`b = a` 不是複製

```python
a = [1, 2, 3]
b = a             # b 和 a 指向「同一個」清單！
b.append(4)
print(a)          # [1, 2, 3, 4]  ← a 也被改了
```

要真的複製一份（這裡重新從 `a = [1, 2, 3]` 開始）：

```python
a = [1, 2, 3]
b = a.copy()      # 或 b = a[:] 或 b = list(a)
b.append(4)
print(a)          # [1, 2, 3]
```

### 巢狀清單的複製陷阱

```python
grid = [[0] * 3] * 2       # ❌ 兩列其實是同一個 list
grid[0][0] = 1
print(grid)                # [[1, 0, 0], [1, 0, 0]]

grid = [[0] * 3 for _ in range(2)]   # ✅ 每一列都是新的
```

要注意 `.copy()`、`[:]`、`list(a)` 都是**淺複製**：外層清單是新的，但裡面的內層清單仍然共用。需要完全獨立的深層複製時，可以用 `copy.deepcopy()`：

```python
import copy
b = copy.deepcopy(a)
```

:::tip[💡 小技巧]
推導式就是用一行寫的 `for` 迴圈。太複雜（超過兩層）時，還是寫回一般的迴圈比較好讀。
:::

:::warning[⚠️ 常見錯誤]
`b = a` 只是讓 `b` 變成 `a` 的另一個名字，不是複製。想複製請用 `a.copy()` 或 `a[:]`。
:::

:::example[📝 例題 1：平方與篩選]
**題目**：用推導式產生 1 到 20 的平方，只留下偶數的平方。

**步驟**：

1. `[x * x for x in range(1, 21)]` 產生平方。
2. 加上條件：平方是偶數 → 代表 `x` 是偶數。
3. 或用 `if (x * x) % 2 == 0`。

**解答**：

```python
result = [x * x for x in range(1, 21) if (x * x) % 2 == 0]
print(result)
# [4, 16, 36, 64, 100, 144, 196, 256, 324, 400]
```
:::

:::example[📝 例題 2：安全的複製]
**題目**：有一份成績 `scores = [80, 90]`。複製一份 `backup`，對 `backup` 加上 100 分，確認 `scores` 沒有被改到。

**步驟**：

1. 用 `scores.copy()` 建立新清單。
2. 對 `backup.append(100)`。
3. 印出兩個清單確認。

**解答**：

```python
scores = [80, 90]
backup = scores.copy()
backup.append(100)
print(scores)    # [80, 90]
print(backup)    # [80, 90, 100]
```
:::

:::try[🧪 試試看]
用推導式把 `["apple", "banana", "cherry"]` 全部轉成大寫，再篩選出長度大於 5 的字。
:::

:::quiz[🧠 小測 7-2]
**1. `[x * 2 for x in [1, 2, 3]]` 的結果？**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**2. `a = [1, 2]`；`b = a`；`b.append(3)` 後 `a` 是？**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] `[3]`

**3. 哪個方法是「真的複製」清單？**
- [x] `a.copy()`
- [ ] `a = b`
- [ ] `a.append(b)`

**4. `[x for x in range(6) if x % 2 == 1]` 的結果？**
- [x] `[1, 3, 5]`
- [ ] `[0, 2, 4]`
- [ ] `[1, 3, 5, 7]`
:::

## 7-3 tuple 與 set

### tuple：不可變的序列

**tuple（元組）** 用圓括號 `()` 包住，建立之後**不能修改**。

```python
point = (3, 4)
print(point[0])       # 3
x, y = point          # 拆包（unpacking）
print(x, y)           # 3 4
```

只有一個元素的 tuple 要加逗號：`(5,)`。

交換兩個變數的值，事實上就是靠 tuple：

```python
a, b = 1, 2
a, b = b, a
print(a, b)           # 2 1
```

函式回傳多個值時，事實上也是回傳 tuple：

```python
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([3, 9, 1])
```

**什麼時候用 tuple？** 資料不會變的時候（座標、日期、字典的鍵）。

### set：不重複的集合

**set（集合）** 用大括號 `{}` 或 `set()` 建立，裡面的元素**不重複**，而且**沒有固定順序**。

```python
s = {1, 2, 2, 3}
print(s)              # {1, 2, 3}  ← 自動去重複

s.add(4)              # 加入
s.remove(1)           # 移除
print(2 in s)         # True
```

集合運算：

```python
a = {1, 2, 3}
b = {2, 3, 4}
print(a | b)      # 聯集 {1, 2, 3, 4}
print(a & b)      # 交集 {2, 3}
print(a - b)      # 差集 {1}
print(a ^ b)      # 對稱差集 {1, 4}
```

`in` 檢查在 set 裡非常快（比 list 快很多），適合「某個值是否出現過」的判斷。

```python
names = ["小明", "小美", "小明", "小華"]
print(set(names))          # {'小明', '小美', '小華'}（順序不固定）
print(list(set(names)))    # 轉回清單
```

:::tip[💡 小技巧]
想去重複又需要保留原本順序時，可以用 `list(dict.fromkeys(names))`（第 7-4 節會看到 dict）。
:::

:::warning[⚠️ 常見錯誤]
`{}` 是**空的 dict**，不是空的 set。要建立空集合要寫 `set()`。
:::

:::example[📝 例題 1：找出重複的名字]
**題目**：`names = ["小明", "小美", "小明", "小華", "小美"]`，找出那些出現超過一次的名字。

**步驟**：

1. 準備空集合 `seen` 與 `dups`。
2. 走訪每個名字：如果在 `seen` 裡就加進 `dups`。
3. 否則加進 `seen`。
4. 印出 `dups`。

**解答**：

```python
names = ["小明", "小美", "小明", "小華", "小美"]
seen = set()
dups = set()
for n in names:
    if n in seen:
        dups.add(n)
    else:
        seen.add(n)
print(dups)      # {'小明', '小美'}（順序可能不同）
```
:::

:::example[📝 例題 2：共同好友]
**題目**：小明的朋友 `{"小美", "小華", "阿強"}`、小美的朋友 `{"小明", "小華", "阿珍"}`。印出他們的共同好友。

**步驟**：

1. 用兩個 set 表示兩位朋友。
2. 用 `&` 取交集。
3. 印出結果。

**解答**：

```python
ming = {"小美", "小華", "阿強"}
mei = {"小明", "小華", "阿珍"}
print(ming & mei)     # {'小華'}
```
:::

:::try[🧪 試試看]
給定兩個清單 `[1, 2, 3, 4]` 與 `[3, 4, 5]`，用集合運算印出聯集、交集、差集。
:::

:::quiz[🧠 小測 7-3]
**1. `x = (1, 2, 3)`，可以做 `x[0] = 9` 嗎？**
- [x] 不行，tuple 不可變
- [ ] 可以
- [ ] 要先用 `list()`

**2. `{1, 2, 2, 3}` 的長度是？**
- [x] 3
- [ ] 4
- [ ] 2

**3. `set()` 建立的物件是？**
- [x] 空集合
- [ ] 空字典
- [ ] 空清單

**4. `{1, 2} & {2, 3}` 的結果是？**
- [x] `{2}`
- [ ] `{1, 2, 3}`
- [ ] `{1, 3}`
:::

## 7-4 dict：用鍵查值的字典

**dict（字典）** 用 `{鍵: 值}` 儲存資料，透過**鍵（key）** 快速找到對應的**值（value）**。

```python
student = {"name": "小明", "age": 15, "score": 90}
print(student["name"])        # 小明
student["score"] = 95         # 修改
student["city"] = "台北"       # 新增
print(student)
# {'name': '小明', 'age': 15, 'score': 95, 'city': '台北'}
```

### 取值：`[]` 與 `.get()`

```python
print(student["email"])               # ❌ KeyError：沒有這個鍵
print(student.get("email"))           # None
print(student.get("email", "沒有"))    # '沒有'（自訂預設值）
```

用 `.get()` 查資料比較安全，不會因為找不到鍵而讓程式掛掉。

### 走訪 dict

```python
for key in student:
    print(key, student[key])

for key, value in student.items():
    print(f"{key}：{value}")

print(student.keys())      # 所有鍵
print(student.values())    # 所有值
```

### 常用操作

```python
student.pop("city")         # 刪除並回傳值
del student["age"]          # 刪除
print("name" in student)    # 檢查鍵是否存在 → True
print(len(student))         # 有幾組鍵值
```

### 計數：`.get()` 的經典用法

```python
text = "hello world"
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
# {'h': 1, 'e': 1, 'l': 3, 'o': 2, ' ': 1, 'w': 1, 'r': 1, 'd': 1}
```

也可以直接用 `collections.Counter`：

```python
from collections import Counter
print(Counter("hello"))    # Counter({'l': 2, 'h': 1, 'e': 1, 'o': 1})
```

### 巢狀資料（像 JSON 一樣）

```python
book = {
    "title": "Python 入門",
    "tags": ["Python", "程式設計"],
    "author": {"name": "位元書房", "year": 2026},
}
print(book["author"]["name"])     # 位元書房
print(book["tags"][0])            # Python
```

:::tip[💡 小技巧]
用 `.get(key, 預設值)` 取代 `if key in dict:`，程式更精簡也比較不容易出錯。
:::

:::warning[⚠️ 常見錯誤]
用 `dict[key]` 讀不存在的鍵會出現 `KeyError`。不確定鍵存不存在時，請用 `.get()`。
:::

:::example[📝 例題 1：字元計數]
**題目**：給定 `word = "banana"`，用字典算出每個字母出現幾次。

**步驟**：

1. `counts = {}`。
2. 走訪每個字母，用 `counts.get(ch, 0) + 1` 更新。
3. 印出字典。

**解答**：

```python
word = "banana"
counts = {}
for ch in word:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)     # {'b': 1, 'a': 3, 'n': 2}
```
:::

:::example[📝 例題 2：依城市分組]
**題目**：`people = [("小明", "台北"), ("小美", "高雄"), ("小華", "台北")]`，依城市分組。

**步驟**：

1. 準備 `groups = {}`。
2. 走訪 `(name, city)`。
3. 如果 `city` 還不在 `groups` 裡，就先放進一個空清單：`if city not in groups: groups[city] = []`。
4. 把 `name` 加到 `groups[city]`：`groups[city].append(name)`。
5. 印出結果。

**解答**：

```python
people = [("小明", "台北"), ("小美", "高雄"), ("小華", "台北")]
groups = {}
for name, city in people:
    if city not in groups:
        groups[city] = []
    groups[city].append(name)
print(groups)
# {'台北': ['小明', '小華'], '高雄': ['小美']}
```
:::

:::try[🧪 試試看]
建立 `stock = {"蘋果": 3, "香蕉": 0}`，用 `.get()` 查 `"橘子"` 的庫存並印出「沒有這個商品」。
:::

:::quiz[🧠 小測 7-4]
**1. `d = {"a": 1}`，`d["b"]` 會？**
- [x] KeyError
- [ ] 回傳 None
- [ ] 回傳 0

**2. `d.get("b", 0)` 找不到時回傳？**
- [x] 0
- [ ] None
- [ ] KeyError

**3. 走訪 dict 的「鍵與值」用哪個方法？**
- [x] `.items()`
- [ ] `.keys()`
- [ ] `.values()`

**4. `counts[ch] = counts.get(ch, 0) + 1` 的用途是？**
- [x] 計數：沒出現過從 1 開始，出現過就加 1
- [ ] 刪除 ch
- [ ] 把 ch 變成字串
:::

## 7-5 怎麼選資料結構？

| 資料結構 | 有序？ | 可修改？ | 可以重複？ | 特色 | 適合 |
| --- | --- | --- | --- | --- | --- |
| `list` | ✔ | ✔ | ✔ | 依照索引存取 | 一串有順序的資料 |
| `tuple` | ✔ | ✘ | ✔ | 不可變 | 不會變的組合（座標、回傳值） |
| `dict` | ✔（有插入順序） | ✔ | 鍵不可重複、值可重複 | 用鍵快速查值 | 有名字的欄位、計數、查表 |
| `set` | ✘ | ✔ | ✘ | 去重、集合運算 | 不重複的集合、快速檢查 |

### 綜合：學生成績管理

把「學生」用 dict 表示，所有學生放進 list——這是最常見的資料組合：

```python
students = [
    {"name": "小明", "score": 85},
    {"name": "小美", "score": 92},
    {"name": "小華", "score": 78},
]
for s in students:
    print(f"{s['name']}：{s['score']}")
```

:::tip[💡 小技巧]
「需要順序」→ list；「需要不可變」→ tuple；「用名字查值」→ dict；「要去重複或做集合運算」→ set。
:::

:::example[📝 例題 1：最高分的學生]
**題目**：從上面的 `students` 找出分數最高的學生。

**步驟**：

1. 先假設第一名是 `students[0]`。
2. 走訪每個學生，分數更高就更新。
3. 印出名字與分數。

**解答**：

```python
best = students[0]
for s in students:
    if s["score"] > best["score"]:
        best = s
print(f"最高分：{best['name']}（{best['score']}）")
```
:::

:::example[📝 例題 2：各科總分表]
**題目**：`records = [("國文", 85), ("數學", 90), ("國文", 78)]`，用字典統計每科的總分。

**步驟**：

1. 走訪每個 `(科目, 分數)`。
2. 用 `totals[subject] = totals.get(subject, 0) + score`。
3. 印出字典。

**解答**：

```python
records = [("國文", 85), ("數學", 90), ("國文", 78)]
totals = {}
for subject, score in records:
    totals[subject] = totals.get(subject, 0) + score
print(totals)      # {'國文': 163, '數學': 90}
```
:::

:::try[🧪 試試看]
把 `students` 依分數由高到低排序（提示：`sorted(students, key=lambda s: s["score"], reverse=True)`；`lambda s: s["score"]` 是沒有名字的小函式，等價於 `def score_of(s): return s["score"]`，用來告訴 `sorted` 要依哪個值排序）。
:::

:::challenge[🔥 挑戰題]
寫一個程式，輸入一段英文句子，用 dict 算出每個「單字」出現的次數，並由多到少印出來。
:::

:::key[🔑 名詞卡]
**list**：有序、可變的清單，用索引存取。**tuple**：不可變的序列。**dict**：鍵值對，用鍵查值。**set**：不重複的集合。**切片**：`a[start:stop:step]`。**推導式**：`[運算式 for 變數 in 資料 if 條件]`。
:::

:::quiz[🧠 小測 7-5]
**1. 想儲存「不會改變的座標 (x, y)」，用哪一種最合適？**
- [x] tuple
- [ ] list
- [ ] dict

**2. 想把重複的資料去掉，用哪一種？**
- [x] set
- [ ] list
- [ ] tuple

**3. 想用「學號」快速查到「姓名」，用哪一種？**
- [x] dict
- [ ] list
- [ ] tuple
:::

:::tip[💡 小技巧]
`a + b` 會產生新清單，`a.extend(b)` 則直接把 `b` 接到 `a` 後面（原地修改），兩者效果相似但記憶體用法不同。
:::

:::exam[🏆 大測：第 7 章]
**1. `a = [3, 1, 2]`，`sorted(a)` 的結果是？**
- [x] `[1, 2, 3]`
- [ ] `[3, 2, 1]`
- [ ] 無回傳值

**2. `[1, 2, 3] + [4]` 的結果是？**
- [x] `[1, 2, 3, 4]`
- [ ] `[5]`
- [ ] `[1, 2, 3, [4]]`

**3. `len("hello")` 與 `len(["hello"])` 分別是？**
- [x] 5 和 1
- [ ] 1 和 5
- [ ] 5 和 5

**4. `d = {"a": 1, "b": 2}`，`list(d.keys())` 的結果是？**
- [x] `['a', 'b']`
- [ ] `[1, 2]`
- [ ] `['a', 1, 'b', 2]`

**5. 哪一行會出錯？**
- [x] `{1, 2}[0]`
- [ ] `[1, 2][0]`
- [ ] `(1, 2)[0]`

**6. `t = (1, 2, 3)`，`t + (4,)` 的結果是？**
- [x] `(1, 2, 3, 4)`
- [ ] 出錯，tuple 不可加
- [ ] `(1, 2, 3, (4,))`

**7. `s = {1, 2, 3}`，`s.add(2)` 之後 `len(s)` 是？**
- [x] 3
- [ ] 4
- [ ] 2

**8. `[x for x in range(4) if x % 2 == 0]` 的結果是？**
- [x] `[0, 2]`
- [ ] `[2]`
- [ ] `[0, 2, 4]`

**9. `a = [1, 2]`；`b = a`；`b += [3]` 後 `a` 是？**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] 錯誤

**10. `d = {}`，`d.get("x")` 的結果是？**
- [x] None
- [ ] 0
- [ ] KeyError

**11. 哪一種資料結構「不能」用索引取值？**
- [x] set
- [ ] list
- [ ] tuple

**12. `len(set([1, 1, 2, 3, 3]))` 的結果是？**
- [x] 3
- [ ] 5
- [ ] 2
:::
