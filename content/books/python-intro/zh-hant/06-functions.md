---
title: 函式：把程式切成小塊
order: 6
level: 2
minutes: 22
summary: 用 def 定義函式、傳進參數、回傳結果，認識預設參數、*args、作用域與遞迴。
---

:::note[📌 本章重點]
當程式越來越長，把重複的程式碼包成**函式（function）**，會讓程式更好讀、更好改、也更好測試。這一章會從最基本的定義與呼叫，一路學到預設參數、彈性參數與遞迴。
:::

## 6-1 定義與呼叫函式

**函式**是一段有名字的程式碼，寫一次，可以呼叫很多次。

```python
def say_hello():
    print("Hello!")

say_hello()     # Hello!
say_hello()     # Hello!
```

- `def` 是「定義函式」的關鍵字。
- 函式名稱後面要有括號 `()` 和冒號 `:`。
- 函式裡的程式碼要縮排。
- 要使用時，寫函式名稱加括號：`say_hello()`。

### 參數：把資料送進函式

```python
def greet(name):
    print(f"你好，{name}！")

greet("小明")     # 你好，小明！
greet("小美")     # 你好，小美！
```

定義時括號裡的 `name` 叫做**參數（parameter）**；呼叫時傳進去的 `"小明"` 叫做**引數（argument）**。

### return：把結果送回去

`print` 只是把內容輸出至螢幕；**`return`** 才是把結果交回給呼叫的人：

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)        # 7
print(add(10, 20))   # 30
```

沒有寫 `return` 的函式，事實上會回傳 `None`（代表「空值」）。

### print 和 return 的差別

```python
def add_print(a, b):
    print(a + b)     # 只是印出來

def add_return(a, b):
    return a + b     # 把值交回去

x = add_print(2, 3)    # 螢幕印 5，但 x 是 None
y = add_return(2, 3)   # y 是 5
```

想在計算中使用結果，就要用 `return`。

### 回傳多個值

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([3, 7, 2, 9])
print(low, high)     # 2 9
```

Python 事實上是回傳一個 **tuple（元組）**，再被「拆」成兩個變數。

:::tip[💡 小技巧]
函式名稱用「動詞 + 名詞」取名（例如 `calculate_area`、`get_average`），讀程式的人一看就知道它在做什麼。
:::

:::warning[⚠️ 常見錯誤]
使用函式的回傳值時有兩個常見疏忽：一是沒接住回傳值，只寫 `add(3, 4)` 雖然有呼叫函式，但結果沒有存下來或印出來，要寫 `result = add(3, 4)` 或 `print(add(3, 4))`；二是呼叫時忘了加括號，寫成 `add` 只會拿到函式本身，不會執行它。
:::

:::example[📝 例題 1：計算圓面積]
**題目**：寫一個 `circle_area(r)` 函式，回傳圓面積（π = 3.14159）。

**步驟**：

1. 用 `def circle_area(r):` 定義函式。
2. 計算 `3.14159 * r ** 2`。
3. 用 `return` 傳回結果。

**解答**：

```python
def circle_area(r):
    return 3.14159 * r ** 2

print(circle_area(3))     # 28.27431
```
:::

:::example[📝 例題 2：最大值與最小值]
**題目**：寫一個 `min_max(numbers)` 函式，回傳清單中的最小值與最大值。

**步驟**：

1. 用內建的 `min()`、`max()`。
2. 用 `return` 一次回傳兩個值。
3. 呼叫時用兩個變數接收。

**解答**：

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([5, 2, 9, 1])
print(low, high)     # 1 9
```
:::

:::try[🧪 試試看]
寫一個 `is_even(n)` 函式，回傳 `True` 或 `False`，再用 `print(is_even(4))` 測試。
:::

:::quiz[🧠 小測 6-1]
**1. `def` 的用途是？**
- [x] 定義函式
- [ ] 呼叫函式
- [ ] 刪除函式

**2. 沒有寫 `return` 的函式，回傳什麼？**
- [x] `None`
- [ ] `0`
- [ ] 出錯

**3. `def double(x): return x * 2`，呼叫 `double(5)` 得到？**
- [x] 10
- [ ] 5
- [ ] `x * 2`

**4. 哪一行是呼叫函式？**
- [x] `greet("小明")`
- [ ] `def greet(name):`
- [ ] `greet = "小明"`
:::

## 6-2 預設參數、關鍵字參數與彈性參數

### 預設參數：沒傳就用預設值

```python
def greet(name, greeting="你好"):
    print(f"{greeting}，{name}！")

greet("小明")                    # 你好，小明！
greet("小明", "早安")            # 早安，小明！
```

有預設值的參數一定要放在**後面**：

```python
# ❌ 語法錯誤：沒有預設值的參數不能放在有預設值的後面
def bad(a=1, b):
    ...
```

### 關鍵字參數：用名字指定值

呼叫時用「名字=值」的形式，順序就不重要，也更好讀：

```python
def create_user(name, age, city="台北"):
    print(f"{name}，{age} 歲，住在 {city}")

create_user("小明", 15)
create_user(name="小美", age=16, city="高雄")
```

### *args：接受任意多個位置參數

```python
def total(*numbers):
    print(numbers)        # (1, 2, 3)  ← 是一個 tuple
    return sum(numbers)

print(total(1, 2, 3))     # 6
print(total(10, 20))      # 30
```

### **kwargs：接受任意多個關鍵字參數

```python
def show_info(**info):
    for key, value in info.items():
        print(f"{key}：{value}")

show_info(name="小明", age=15)
# name：小明
# age：15
```

`info.items()` 會同時取出鍵與值（`info` 是一個字典，第 7 章會詳談），這裡先照著用即可。

### 解包：把清單或字典拆成參數

```python
def add(a, b):
    return a + b

nums = [3, 4]
print(add(*nums))         # 7（等同 add(3, 4)）
```

:::tip[💡 小技巧]
參數很多時，用關鍵字參數呼叫（`create_user(name="小明", age=15)`）可以避免把順序記錯，程式也更容易看懂。
:::

:::warning[⚠️ 常見錯誤]
`*args` 收到的是 **tuple**、`**kwargs` 收到的是 **dict**。在函式裡可以像一般 tuple／dict 一樣操作它們。
:::

:::example[📝 例題 1：計算平均]
**題目**：寫一個 `average(*scores)` 函式，可以接受任意多個分數並回傳平均。

**步驟**：

1. 用 `*scores` 收集所有分數（tuple）。
2. `sum(scores) / len(scores)`。
3. 回傳結果。

**解答**：

```python
def average(*scores):
    if len(scores) == 0:
        return 0
    return sum(scores) / len(scores)

print(average(80, 90, 100))     # 90.0
print(average(60, 70))          # 65.0
```
:::

:::example[📝 例題 2：個人資料卡]
**題目**：寫一個 `card(**info)` 函式，把任意多的「欄位 → 值」印成一張卡片。

**步驟**：

1. 用 `**info` 收集所有關鍵字參數（dict）。
2. 用 `for key, value in info.items()` 走訪。
3. 印出每一行。

**解答**：

```python
def card(**info):
    print("=== 資料卡 ===")
    for key, value in info.items():
        print(f"{key}：{value}")

card(name="小明", age=15, city="台北")
```
:::

:::try[🧪 試試看]
改寫 `greet` 函式，加入第三個有預設值的參數 `times=1`，讓它可以重複印好幾次問候語。
:::

:::quiz[🧠 小測 6-2]
**1. `def f(a, b=2):` 的 `b` 是什麼？**
- [x] 有預設值的參數
- [ ] 必填參數
- [ ] 關鍵字

**2. `def f(*args):` 裡的 `args` 是什麼型別？**
- [x] tuple
- [ ] list
- [ ] dict

**3. `def f(**kwargs):` 裡的 `kwargs` 是什麼型別？**
- [x] dict
- [ ] tuple
- [ ] list

**4. 呼叫 `greet(greeting="早安", name="小明")`，這樣寫叫什麼？**
- [x] 關鍵字參數
- [ ] 位置參數
- [ ] 預設參數
:::

## 6-3 作用域與可變物件陷阱

### 區域變數與全域變數

函式裡面新建的變數只活在函式裡，叫做**區域變數（local variable）**；函式外面的是**全域變數（global variable）**。

```python
x = 10            # 全域

def show():
    x = 5         # 這是新的區域變數，不會影響外面的 x
    print(x)      # 5

show()
print(x)          # 10
```

如果要在函式裡修改全域變數，必須用 `global` 宣告——但通常不建議，因為會讓程式變難追蹤：

```python
count = 0

def increase():
    global count
    count += 1

increase()
print(count)      # 1
```

**更好的做法**：把值當參數傳進去，把結果 `return` 出來。

如果是在函式裡面再定義內層函式，而內層函式要修改外層函式的區域變數，則要用 `nonlocal` 宣告：`global` 針對的是最外層的全域變數，`nonlocal` 針對的是外層函式的區域變數。下面的例題 1 就會用到。

### 可變物件當預設參數的陷阱

```python
# ❌ 危險！這個 list 只建立一次，會在所有呼叫之間共用
def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))     # ['a']
print(add_item("b"))     # ['a', 'b']  ← 不是 ['b']！
```

正確寫法：預設值用 `None`，進函式再建立新的 list。

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

### 函式會改到傳進去的可變物件

`list`、`dict` 傳進函式後，在函式裡面修改它，**外面的同一個物件也會被改到**：

```python
def add_score(scores, score):
    scores.append(score)

my_scores = [80, 90]
add_score(my_scores, 100)
print(my_scores)     # [80, 90, 100]
```

如果不想改到原本的，可以先複製一份：`scores = scores.copy()`。

:::tip[💡 小技巧]
函式盡量不要擅自修改外面傳進來的資料。需要改時，複製一份再改，或把新結果 `return` 回去。
:::

:::warning[⚠️ 常見錯誤]
把 `[]`、`{}` 直接寫成預設參數，是 Python 最有名的陷阱之一。請改用 `None` 當預設值。
:::

:::example[📝 例題 1：計數器]
**題目**：寫一個 `make_counter()`，回傳一個可以「每呼叫一次就加 1」的函式。不要用 `global`。

**步驟**：

1. 在 `make_counter` 裡建立 `count = 0`。
2. 定義內層函式 `increase()`，加上 `nonlocal count`（宣告要修改外層函式的區域變數）再 `count += 1`。
3. 回傳 `increase`。

**解答**：

```python
def make_counter():
    count = 0
    def increase():
        nonlocal count
        count += 1
        return count
    return increase

counter = make_counter()
print(counter())   # 1
print(counter())   # 2
```
:::

:::example[📝 例題 2：安全的預設值]
**題目**：改寫下面的函式，讓每次呼叫都不會共用同一個 list：

```python
def add_item(item, items=[]):
    items.append(item)
    return items
```

**步驟**：

1. 把預設值改成 `None`。
2. 在函式裡 `if items is None: items = []`。
3. 再 `append` 並回傳。

**解答**：

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("a"))   # ['a']
print(add_item("b"))   # ['b']
```
:::

:::try[🧪 試試看]
寫一個 `double_all(numbers)` 函式，把清單裡的每個數字都乘以 2，並比較「直接改原清單」與「回傳新清單」兩種寫法。
:::

:::quiz[🧠 小測 6-3]
**1. 函式裡用 `x = 5` 建立的 x 是？**
- [x] 區域變數
- [ ] 全域變數
- [ ] 常數

**2. 哪一個寫法會有「共用預設 list」的陷阱？**
- [x] `def f(x, items=[]):`
- [ ] `def f(x, items=None):`
- [ ] `def f(x, items=()):`

**3. 把 list 傳進函式並在裡面 `append`，原本的 list 會？**
- [x] 也會被改變
- [ ] 不會被改變
- [ ] 自動複製一份
:::

## 6-4 遞迴與 docstring

### 遞迴：函式呼叫自己

**遞迴（recursion）** 是函式在裡面呼叫自己。寫遞迴一定要有兩件事：

1. **基礎情況（base case）**：什麼時候停止。
2. **遞迴步（recursive step）**：往基礎情況靠近。

```python
def factorial(n):
    if n == 0 or n == 1:      # base case
        return 1
    return n * factorial(n - 1)   # recursive step

print(factorial(5))    # 120
```

追蹤 `factorial(3)`：

```text
factorial(3) = 3 * factorial(2)
             = 3 * 2 * factorial(1)
             = 3 * 2 * 1
             = 6
```

### 費氏數列

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))     # 55
```

這個寫法很直白，但 `fib(30)` 會很慢（重複計算很多次）。之後學到「快取」與「迴圈版」就能改善。

### 遞迴 vs 迴圈

很多問題用迴圈或遞迴都能解。遞迴寫起來比較像數學定義；迴圈通常比較快、也比較不容易爆掉（Python 的遞迴深度預設約 1000 層）。

### docstring：函式的說明書

在函式第一行寫一個字串，就是 **docstring**，可以用 `help()` 查看：

```python
def add(a, b):
    """回傳 a + b 的和。"""
    return a + b

help(add)
```

:::tip[💡 小技巧]
寫遞迴時，先在腦中確認兩件事：**什麼時候會停？每次呼叫有沒有變小？** 少一個都可能變成無限遞迴（`RecursionError`）。
:::

:::warning[⚠️ 常見錯誤]
忘記寫 base case，或遞迴時參數沒有往 base case 靠近，會出現 `RecursionError: maximum recursion depth exceeded`。
:::

:::example[📝 例題 1：遞迴加總]
**題目**：寫一個遞迴函式 `total(n)`，回傳 1 + 2 + …… + n。

**步驟**：

1. base case：`n == 0` 時回傳 0。
2. 遞迴步：回傳 `n + total(n - 1)`。
3. 測試 `total(5)` 應該是 15。

**解答**：

```python
def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(5))    # 15
```
:::

:::example[📝 例題 2：最大公因數]
**題目**：用輾轉相除法寫一個遞迴的 `gcd(a, b)`。

**步驟**：

1. base case：`b == 0` 時回傳 `a`。
2. 遞迴步：回傳 `gcd(b, a % b)`。

**解答**：

```python
def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

print(gcd(12, 18))    # 6
```
:::

:::try[🧪 試試看]
用迴圈改寫 `factorial(n)`，再比較兩個版本的寫法。
:::

:::challenge[🔥 挑戰題]
寫一個遞迴函式 `count_down(n)`，從 n 倒數印到 1，最後印出 `"Go!"`。
:::

:::key[🔑 名詞卡]
**函式**：有名字的一段程式碼。**參數／引數**：定義時的名字／呼叫時傳的值。**`return`**：把結果交回呼叫者。**預設參數**：沒傳時使用的值。**`*args`／`**kwargs`**：收集多個位置參數／關鍵字參數。**作用域**：變數有效的範圍。**遞迴**：函式呼叫自己。**docstring**：函式的說明字串。
:::

:::quiz[🧠 小測 6-4]
**1. 遞迴一定要有什麼才不會無限呼叫？**
- [x] 基礎情況（base case）
- [ ] 全域變數
- [ ] 迴圈

**2. `def f(n): return 1 if n == 0 else n * f(n - 1)`，`f(4)` 是？**
- [x] 24
- [ ] 10
- [ ] 4

**3. docstring 寫在函式的哪裡？**
- [x] 函式第一行
- [ ] 檔案最後一行
- [ ] `return` 後面
:::

:::tip[💡 小技巧]
要同時得到商和餘數，用內建的 `divmod`：`q, r = divmod(17, 5)` → `q=3, r=2`；函式也可以用 `return q, r` 一次回傳兩個值。
:::

:::exam[🏆 大測：第 6 章]
**1. 哪一個關鍵字用來定義函式？**
- [x] `def`
- [ ] `func`
- [ ] `function`

**2. `def add(a, b): return a + b`，`add(2, 3)` 的結果是？**
- [x] 5
- [ ] `a + b`
- [ ] None

**3. 沒有 `return` 的函式回傳什麼？**
- [x] None
- [ ] 0
- [ ] 空字串

**4. 呼叫 `f(x=1, y=2)` 使用的是？**
- [x] 關鍵字參數
- [ ] 位置參數
- [ ] 預設參數

**5. `def f(a, b=10):` 呼叫 `f(5)` 時 `b` 是？**
- [x] 10
- [ ] 5
- [ ] 錯誤

**6. 定義 `def f(*args):` 時，`args` 是什麼？**
- [x] tuple
- [ ] dict
- [ ] list

**7. 定義 `def f(**kw):` 時，`kw` 是什麼？**
- [x] dict
- [ ] tuple
- [ ] str

**8. `def f(x, items=[]):` 的陷阱是什麼？**
- [x] 預設 list 被所有呼叫共用
- [ ] 參數不能是 list
- [ ] 一定要用關鍵字呼叫

**9. `x = 10` 後，函式內 `x = 5; print(x)` 會印出？**
- [x] 5
- [ ] 10
- [ ] None

**10. `factorial(4)` 的值是？**
- [x] 24
- [ ] 12
- [ ] 4

**11. `def total(n): return 0 if n == 0 else n + total(n - 1)`，`total(3)` 是？**
- [x] 6
- [ ] 3
- [ ] 0

**12. 查看函式 docstring 可用哪個內建函式？**
- [x] `help()`
- [ ] `print()`
- [ ] `doc()`
:::
