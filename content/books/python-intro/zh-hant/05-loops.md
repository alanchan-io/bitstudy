---
title: 迴圈：for 與 while
order: 5
level: 2
minutes: 22
summary: 讓電腦幫你重複做事：for 走訪範圍與資料、while 條件成立就一直跑，還有 break、continue 與巢狀迴圈。
---

:::note[📌 本章重點]
這一章你會學到：① 用 `for` 重複固定次數 ② 用 `while` 在條件成立時一直重複 ③ 用 `break`、`continue` 控制迴圈 ④ 寫出巢狀迴圈。
:::

## 5-1 for 迴圈與 range

想像你要印出 1 到 100。寫 100 個 `print` 太笨了。**迴圈（loop）** 讓電腦幫你重複做事：

```python
for i in range(5):
    print(i)
```

輸出：

```text
0
1
2
3
4
```

拆開來看：

- `for` 是「對每一個……做……」。
- `range(5)` 產生 `0, 1, 2, 3, 4` 這五個數字（**不包含 5**）。
- `i` 是每一輪會拿到的數字（變數名稱可以自己取）。
- 迴圈裡要重複的程式碼要**縮排**。

### range 的常見寫法

| 寫法 | 產生的數字 | 說明 |
| --- | --- | --- |
| `range(5)` | 0, 1, 2, 3, 4 | 從 0 開始，到 5 之前 |
| `range(1, 6)` | 1, 2, 3, 4, 5 | 從 1 開始，到 6 之前 |
| `range(2, 11, 2)` | 2, 4, 6, 8, 10 | 每次加 2（步長） |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 | 步長是負的 → 倒數 |

```python
for i in range(1, 6):
    print("第", i, "次")
```

### 走訪字串

`for` 也可以逐一走訪字串裡的每個字元：

```python
for ch in "Python":
    print(ch)
print("結束")
```

### 累加器：把結果加起來

```python
total = 0
for i in range(1, 11):
    total += i          # 等同於 total = total + i
print(total)            # 55
```

`total += i` 是「把 `i` 加到 `total` 上再存回去」的簡寫。

:::tip[💡 小技巧]
`range(10)` 是 0 到 9，不是 1 到 10！想數到 10 要寫 `range(1, 11)`。這是初學者最常犯的錯。
:::

:::warning[⚠️ 常見錯誤]
迴圈後面忘記加冒號 `:`，或迴圈裡的程式碼沒有縮排，都會出現 `SyntaxError`／`IndentationError`。
:::

:::example[📝 例題 1：1 到 10 的平方]
**題目**：用 `for` 迴圈印出 1²、2²、……、10²。

**步驟**：

1. `range(1, 11)` 產生 1 到 10。
2. 用 `i ** 2` 算平方。
3. 用 f-string 印出來。

**解答**：

```python
for i in range(1, 11):
    print(f"{i} 的平方是 {i ** 2}")
```
:::

:::example[📝 例題 2：1 加到 100]
**題目**：用迴圈算出 1 + 2 + 3 + …… + 100。

**步驟**：

1. 準備一個變數 `total = 0`。
2. 用 `range(1, 101)` 走過 1 到 100。
3. 每一輪把 `i` 加到 `total`。
4. 迴圈結束後印出 `total`。

**解答**：

```python
total = 0
for i in range(1, 101):
    total += i
print(total)     # 5050
```
:::

:::try[🧪 試試看]
用 `range` 印出 10 到 1 的倒數，再印出 0 到 20 的所有偶數。
:::

:::quiz[🧠 小測 5-1]
**1. `for i in range(3): print(i)` 會印出？**
- [x] 0 1 2
- [ ] 1 2 3
- [ ] 1 2 3 4

**2. `range(1, 5)` 會產生哪些數字？**
- [x] 1, 2, 3, 4
- [ ] 1, 2, 3, 4, 5
- [ ] 0, 1, 2, 3, 4

**3. `range(2, 10, 2)` 的數字有幾個？**
- [x] 4 個（2、4、6、8）
- [ ] 5 個（2、4、6、8、10）
- [ ] 3 個

**4. 想讓迴圈跑 10 次，應該用？**
- [x] `for i in range(10):`
- [ ] `for i in range(1, 10):`
- [ ] `for i in 10:`
:::

## 5-2 while 迴圈：條件成立就一直做

`for` 適合「知道要做幾次」的情況；**`while`** 則適合「不知道幾次，只知道什麼時候停」：

```python
count = 3
while count > 0:
    print(count)
    count -= 1      # 一定要改變條件裡的變數！
print("起飛！")
```

執行順序：

1. 檢查條件 `count > 0`。
2. 條件成立 → 執行迴圈裡面的程式碼。
3. 回到第 1 步。條件不成立 → 跳出迴圈。

### 無限迴圈

如果條件永遠成立，程式就會一直跑下去（可以用 `Ctrl + C` 中斷）：

```python
# ❌ count 從來沒變，永遠不會停
count = 3
while count > 0:
    print(count)
```

### break：立刻跳出迴圈

```python
while True:
    answer = input("請輸入密碼：")
    if answer == "1234":
        print("正確！")
        break
    print("密碼錯誤，再試一次")
```

`while True:` 加上 `break` 是很常見的「一直問，直到對為止」寫法。

### continue：跳過這一輪

```python
for i in range(1, 6):
    if i == 3:
        continue        # 跳過 3，繼續下一輪
    print(i)            # 1 2 4 5
```

### for 還是 while？

| 情況 | 用哪個 |
| --- | --- |
| 知道要跑幾次（例如 1 到 100） | `for` |
| 知道範圍或有一串資料 | `for` |
| 一直做，直到某個條件才停（例如輸入密碼） | `while` |

:::tip[💡 小技巧]
寫 `while` 迴圈時，先問自己：「什麼時候會停？哪一行會讓條件變成 False？」如果答不出來，八成會變成無限迴圈。
:::

:::warning[⚠️ 常見錯誤]
在 `while` 迴圈裡忘了讓計數器變化（例如忘了 `count -= 1`），程式會停不下來。
:::

:::example[📝 例題 1：密碼重試]
**題目**：一直請使用者輸入密碼，直到輸入 `"open"` 為止；每次錯誤都印出「再試一次」。

**步驟**：

1. 用 `while True` 不斷詢問。
2. 用 `if` 判斷是否等於 `"open"`。
3. 對了就 `break`，不對就印提示繼續。

**解答**：

```python
while True:
    pwd = input("密碼：")
    if pwd == "open":
        print("歡迎！")
        break
    print("再試一次")
```
:::

:::example[📝 例題 2：算一個數有幾位數]
**題目**：給定整數 `n = 12345`，用 `while` 算出它有幾位數。

**步驟**：

1. 準備計數器 `digits = 0`。
2. 當 `n > 0` 時，把 `n` 除以 10（`n //= 10`）並讓 `digits += 1`。
3. 迴圈結束後印出 `digits`。

**解答**：

```python
n = 12345
digits = 0
while n > 0:
    n //= 10
    digits += 1
print(digits)     # 5
```
:::

:::try[🧪 試試看]
寫一個 `while` 迴圈，從 1 開始每次乘以 2，印出所有小於 1000 的結果（1、2、4、8、……）。
:::

:::quiz[🧠 小測 5-2]
**1. `while` 迴圈什麼時候停止？**
- [x] 條件變成 False 時
- [ ] 執行一次之後就一定停
- [ ] 只有按 Ctrl+C 才會停

**2. 假設一開始 `x = 1`，下面哪一個 `while` 會變成無限迴圈？**
- [x] `while x > 0: print(x)`（x 沒有變）
- [ ] `while x > 0: x -= 1`
- [ ] `while False: print(x)`

**3. `break` 的作用是？**
- [x] 立刻跳出目前這一層迴圈
- [ ] 跳過這一輪，繼續下一輪
- [ ] 結束整個程式

**4. 下面程式會印出什麼？**

```python
for i in range(1, 5):
    if i == 2:
        continue
    print(i)
```
- [x] 1、3、4
- [ ] 1、2、3、4
- [ ] 1
:::

## 5-3 巢狀迴圈：迴圈裡面還有迴圈

`for` 裡面可以再放一個 `for`。外層跑一次，內層就要全部跑完一輪。

```python
for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()     # 換到下一行
```

輸出：

```text
1 2 3
2 4 6
3 6 9
```

內層總共會執行 3 × 3 = 9 次。

### 印出圖形

```python
for i in range(1, 6):
    print("*" * i)
```

輸出：

```text
*
**
***
****
*****
```

### break 只會跳出「一層」

```python
for i in range(3):
    for j in range(3):
        if j == 1:
            break       # 只跳出內層的 for j
        print(i, j)
```

:::tip[💡 小技巧]
寫巢狀迴圈前，先想清楚「外層負責什麼、內層負責什麼」。例如九九乘法表：外層是「第幾列」，內層是「這一列的每一格」。
:::

:::warning[⚠️ 常見錯誤]
內層迴圈裡用了跟外層一樣的變數名稱（例如外層 `i`、內層也用 `i`），會覆蓋外層迴圈變數目前的值；同一輪外層若還要再用它，結果就會出錯。請用不同的名字（`i`、`j`）。
:::

:::example[📝 例題 1：九九乘法表]
**題目**：印出 1 到 9 的乘法表，每一列用 tab 隔開。

**步驟**：

1. 外層 `i` 從 1 到 9。
2. 內層 `j` 從 1 到 9，印出 `i * j`，結尾用 `end="\t"`。
3. 內層結束後 `print()` 換行。

**解答**：

```python
for i in range(1, 10):
    for j in range(1, 10):
        print(f"{j}×{i}={i * j}", end="\t")
    print()
```
:::

:::example[📝 例題 2：數字直角三角形]
**題目**：印出 5 層的數字三角形：

```text
1
1 2
1 2 3
1 2 3 4
1 2 3 4 5
```

**步驟**：

1. 外層 `i` 從 1 到 5，代表第幾層。
2. 內層 `j` 從 1 到 `i`，印出 `j`。
3. 用 `end=" "` 讓數字在同一行，印完一層就換行。

**解答**：

```python
for i in range(1, 6):
    for j in range(1, i + 1):
        print(j, end=" ")
    print()
```
:::

:::try[🧪 試試看]
改用 `while` 改寫九九乘法表；再試著印出倒三角形的星號。
:::

:::quiz[🧠 小測 5-3]
**1. 外層跑 3 次、內層跑 4 次，內層的程式碼總共執行幾次？**
- [x] 12 次
- [ ] 7 次
- [ ] 4 次

**2. 內層迴圈裡的 `break` 會跳出哪一個迴圈？**
- [x] 只跳出內層
- [ ] 同時跳出內外兩層
- [ ] 整個程式

**3. 要印出 4 層的直角三角形星號，最適合用？**
- [x] 外層控制列數、內層控制該列印幾個 `*`
- [ ] 一個 `print("*" * 4)` 重複四次
- [ ] 只能一層迴圈
:::

## 5-4 走訪資料與常用技巧

先補充幾個後面會用到的寫法：用 `[]` 包住一串資料叫做清單，例如 `numbers = [3, 7, 2, 9, 4]`；`numbers[0]` 是清單的第一項（索引從 0 開始）；`for x in 清單` 會逐項走訪清單裡的每個元素。清單推導式在這裡先看懂意思就好，第 7 章會完整介紹清單。

`for` 不只可以走訪 `range`，也可以走訪字串、清單（第 7 章會詳細介紹）與字典。

### enumerate：同時拿到位置與內容

```python
fruits = ["蘋果", "香蕉", "橘子"]
for i, fruit in enumerate(fruits, start=1):
    print(i, fruit)
# 1 蘋果
# 2 香蕉
# 3 橘子
```

### zip：把兩串資料配對

```python
names = ["小明", "小華", "小美"]
scores = [90, 85, 78]
for name, score in zip(names, scores):
    print(f"{name}：{score} 分")
```

### 找最大值

```python
numbers = [3, 7, 2, 9, 4]
best = numbers[0]
for n in numbers:
    if n > best:
        best = n
print(best)     # 9
```

### 反轉字串

```python
s = "Python"
rev = ""
for ch in s:
    rev = ch + rev
print(rev)      # nohtyP
```

### 清單推導式：一行寫完的迴圈

熟練之後，可以用**清單推導式（list comprehension）**把「走訪 → 篩選／轉換」寫成一行：

```python
squares = [x * x for x in range(1, 6)]
print(squares)          # [1, 4, 9, 16, 25]

evens = [x for x in range(1, 11) if x % 2 == 0]
print(evens)            # [2, 4, 6, 8, 10]
```

:::tip[💡 小技巧]
`sum()`、`len()`、`max()`、`min()` 是現成的函式，清單上的加總、長度、最大最小值不必自己寫迴圈。
:::

:::example[📝 例題 1：計算平均分數]
**題目**：`scores = [80, 95, 70, 60, 88]`，用迴圈算總分與平均。

**步驟**：

1. 走訪清單，把每個分數加到 `total`。
2. 除以 `len(scores)`。
3. 印到小數第二位。

**解答**：

```python
scores = [80, 95, 70, 60, 88]
total = 0
for s in scores:
    total += s
print(f"平均：{total / len(scores):.2f}")   # 平均：78.60
```
:::

:::example[📝 例題 2：列出及格的分數]
**題目**：從 `scores = [55, 90, 72, 45, 88]` 挑出 60 分以上的分數，存成新清單。

**步驟**：

1. 用清單推導式走訪每個分數。
2. 加上 `if s >= 60` 篩選。
3. 印出新清單。

**解答**：

```python
scores = [55, 90, 72, 45, 88]
passed = [s for s in scores if s >= 60]
print(passed)     # [90, 72, 88]
```
:::

:::try[🧪 試試看]
用 `enumerate` 印出清單 `["A", "B", "C"]` 的索引與內容；再用 `zip` 配對兩個清單。
:::

:::challenge[🔥 挑戰題]
印出 1 到 100 之間所有「除以 3 餘 1」的數字，並算出它們的總和。
:::

:::key[🔑 名詞卡]
**`for`**：走訪範圍或資料的迴圈。**`range`**：產生數字序列。**`while`**：條件成立時一直重複。**`break`**：跳出迴圈。**`continue`**：跳過這一輪。**巢狀迴圈**：迴圈裡面還有迴圈。**清單推導式**：`[運算式 for 變數 in 資料 if 條件]`。
:::

:::quiz[🧠 小測 5-4]
**1. `enumerate(["a", "b"])` 的第一個元素是？**
- [x] `(0, "a")`
- [ ] `(1, "a")`
- [ ] `"a"`

**2. `zip([1, 2], ["a", "b"])` 會配對成？**
- [x] `(1, "a")`、`(2, "b")`
- [ ] `[1, 2, "a", "b"]`
- [ ] `(1, 2)`、`("a", "b")`

**3. 要用 `for` 取得「索引」與「元素」兩個值，該用？**
- [x] `enumerate`
- [ ] `zip`
- [ ] `range`
:::

:::tip[💡 小技巧]
`for ... else`：迴圈如果沒有被 `break` 中斷，就會執行 `else` 裡的程式碼——很適合「找不到就印出提示」的寫法。
:::

:::exam[🏆 大測：第 5 章]
**1. `for i in range(4): print(i)` 會依序印出什麼？**
- [x] 0、1、2、3
- [ ] 1、2、3、4
- [ ] 0、1、2、3、4

**2. `for i in range(3, 8, 2):` 的 `i` 會依序是？**
- [x] 3, 5, 7
- [ ] 3, 4, 5, 6, 7
- [ ] 3, 5, 7, 9

**3. 假設一開始 `x = 1`，哪一行會讓 `while` 變成無限迴圈？**
- [x] `while x < 5: print(x)`
- [ ] `while x < 5: x += 1`
- [ ] `while False: print(x)`

**4. `for i in range(3): print(i)` 總共執行幾次 `print`？**
- [x] 3
- [ ] 2
- [ ] 4

**5. 想要「一直問到使用者說對為止」，最適合用？**
- [x] `while True:` ＋ `break`
- [ ] `for i in range(1):`
- [ ] 一個 `if`

**6. 在迴圈中，哪個指令會「跳過這一輪剩下的程式碼」？**
- [x] `continue`
- [ ] `break`
- [ ] `pass`

**7. 外層 `for i in range(2)`、內層 `for j in range(3)`，內層總共跑幾次？**
- [x] 6
- [ ] 5
- [ ] 3

**8. `total = 0` 後執行 `for i in range(1, 4): total += i`，`total` 是？**
- [x] 6
- [ ] 9
- [ ] 3

**9. `[x * 2 for x in [1, 2, 3]]` 的結果是？**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**10. `for ch in "Hi": print(ch)` 一共印幾行？**
- [x] 2
- [ ] 1
- [ ] 3

**11. `print("*" * 3)` 印出什麼？**
- [x] `***`（同一行）
- [ ] `*3`
- [ ] 三個 `*` 各印一行

**12. 下面哪一個會讓迴圈印出 `1 2 3`？**
- [x] `for i in range(1, 4): print(i, end=" ")`
- [ ] `for i in range(1, 3): print(i, end=" ")`
- [ ] `for i in range(4): print(i, end=" ")`
:::
