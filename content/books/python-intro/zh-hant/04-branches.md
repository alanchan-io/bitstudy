---
title: 條件判斷：if / elif / else
order: 4
level: 2
minutes: 20
summary: 讓程式學會做選擇：比較運算子、布林值、if / elif / else，還有真值判斷、in、三元運算式與 match / case。
---

:::note[📌 本章重點]
到目前為止，程式都是一行一行往下跑。這一章讓程式「看情況」：條件成立就做 A，不成立就做 B。
:::

## 4-1 比較運算子與布林值

**布林值（bool）** 只有兩個：`True`（真）和 `False`（假）。比較兩個值，就會得到布林值。

```python
print(5 > 3)      # True
print(5 == 5)     # True
print(5 != 5)     # False
```

| 運算子 | 意思 | 例子 |
| --- | --- | --- |
| `==` | 相等 | `3 == 3` → True |
| `!=` | 不相等 | `3 != 4` → True |
| `>`、`<` | 大於、小於 | `5 > 2` → True |
| `>=`、`<=` | 大於等於、小於等於 | `5 <= 5` → True |

**請注意：`=` 是指派，`==` 才是比較。** 這兩個符號長得很像，但做的事完全不同。

還可以用 `and`、`or`、`not` 把條件組合起來：

```python
age = 20
print(age >= 18 and age < 65)   # True
print(age < 12 or age > 65)     # False
print(not (age == 20))          # False
```

### 真值表

| A | B | `A and B` | `A or B` |
| --- | --- | --- | --- |
| True | True | True | True |
| True | False | False | True |
| False | True | False | True |
| False | False | False | False |

- `and`：兩邊都 True，結果才 True。
- `or`：只要有一邊 True，結果就是 True。
- `not`：把 True 變 False、False 變 True。

:::tip[💡 小技巧]
`and` 比 `or` 先算，但括號可以改變順序，也能讓程式更好讀。不確定就加括號。
:::

:::warning[⚠️ 常見錯誤]
把比較寫成 `if x = 5:` 會出現 `SyntaxError`。想比較請用 `==`。
:::

下方例題會用到 `if / else` 的寫法，這些語法在第 4-2 節會完整說明，這裡可以先看例子體會條件判斷。

:::example[📝 例題 1：奇數還是偶數？]
**題目**：給定 `n = 7`，判斷它是奇數還是偶數。

**步驟**：

1. 用 `%` 取餘數：`n % 2`
2. 餘數 0 就是偶數，否則奇數。
3. 用 `if / else` 印出結果。

**解答**：

```python
n = 7
if n % 2 == 0:
    print("偶數")
else:
    print("奇數")
```
:::

:::example[📝 例題 2：門票能不能買？]
**題目**：年齡 12 歲以上、未滿 65 歲的人可以買「成人票」，其他人買「優待票」。用一個條件式判斷 `age = 70` 該買哪一種。

**步驟**：

1. 條件是「`age >= 12` **且** `age < 65`」。
2. 用 `and` 組合兩個比較。
3. 用 `if / else` 印出結果。

**解答**：

```python
age = 70
if age >= 12 and age < 65:
    print("成人票")
else:
    print("優待票")
```
:::

:::quiz[🧠 小測 4-1]
**1. `10 == 10` 的結果是？**
- [x] `True`
- [ ] `False`
- [ ] 會出現錯誤

**2. 想檢查 `a` 是否小於等於 5，應該怎麼寫？**
- [x] `a <= 5`
- [ ] `a =< 5`
- [ ] `a = 5`

**3. `True and False` 的結果是？**
- [x] `False`
- [ ] `True`
- [ ] `None`

**4. `not (3 > 2)` 的結果是？**
- [x] `False`
- [ ] `True`
- [ ] `3`
:::

## 4-2 if / elif / else：讓程式選路

Python 的條件語法長這樣：

```python
score = 75

if score >= 90:
    print("A")
elif score >= 60:
    print("及格")
else:
    print("不及格")
```

有三個規則要記牢：

1. 條件後面要有**冒號 `:`**。
2. 要執行的程式碼要**縮排**（通常 4 個空格）。
3. `elif` 可以有很多個，`else` 最多一個。

判斷的順序是**從上到下**：只要有一個條件成立，就執行它下面的程式碼，然後跳過整個 `if`。所以條件要從「最嚴格」排到「最寬鬆」。

### 巢狀條件

`if` 裡面還可以再放 `if`：

```python
score = 75
attended = True

if score >= 60:
    if attended:
        print("通過")
    else:
        print("缺課太多")
else:
    print("分數不足")
```

:::tip[💡 小技巧]
條件很多時，先想「最常見的情況」放哪兒。能用 `elif` 就不要一直寫新的 `if`——後者會把每個條件都檢查一次。
:::

:::warning[⚠️ 常見錯誤]
縮排不一致（有的 4 個空格、有的 2 個）會出現 `IndentationError`。
:::

:::example[📝 例題 3：成績等級]
**題目**：分數 90 以上 A、60 以上及格、其餘不及格。寫出程式。

**步驟**：

1. 先檢查 `score >= 90`（最嚴格）。
2. 再檢查 `score >= 60`。
3. 剩下的用 `else`。

**解答**：

```python
score = 75
if score >= 90:
    print("A")
elif score >= 60:
    print("及格")
else:
    print("不及格")
```
:::

:::example[📝 例題 4：密碼驗證]
**題目**：輸入的密碼是 `"1234"` 就印「歡迎」，否則印「密碼錯誤」。

**步驟**：

1. 用 `input()` 讀進密碼。
2. 用 `==` 比較是否等於 `"1234"`。
3. 用 `if / else` 印出結果。

**解答**：

```python
password = input("請輸入密碼：")
if password == "1234":
    print("歡迎")
else:
    print("密碼錯誤")
```
:::

:::try[🧪 試試看]
改寫例子，讓它再分一級：80–89 分印出「B」。
:::

:::quiz[🧠 小測 4-2]
**1. 下面哪一行缺少冒號，會造成語法錯誤？**
- [ ] `if x > 0:`
- [x] `if x > 0`
- [ ] `else:`

**2. `if` 區塊裡的程式碼必須？**
- [x] 縮排
- [ ] 和 `if` 同一行
- [ ] 用大括號 `{}` 包起來

**3. `score = 55` 時，下面程式印出什麼？**

```python
if score >= 60:
    print("過")
else:
    print("不過")
```

- [x] 不過
- [ ] 過
- [ ] 都不印
:::

## 4-3 更複雜的條件：真值、in 與三元運算式

### 什麼是「真」？什麼是「假」？

在 `if` 裡面，不一定只能放比較的結果。Python 幾乎所有的值都可以被當成 True 或 False：

| 被當成 False 的值 | 說明 |
| --- | --- |
| `False` | 布林假 |
| `0`、`0.0` | 數字零 |
| `""` | 空字串 |
| `[]`、`{}`、`()` | 空的容器 |
| `None` | 「空值」 |

其他的值幾乎都是 True（例如 `1`、`"a"`、`[0]`）。

```python
name = input("名字：")
if name:               # name 不是空字串 → True
    print(f"你好，{name}")
else:
    print("你沒有輸入名字")
```

### in：檢查有沒有在裡面

```python
word = "Python"
print("Py" in word)        # True
print("py" in word)        # False ← 大小寫有別
print("x" not in word)     # True

if "a" in ["a", "b", "c"]:
    print("找到了")
```

### 串接比較

Python 可以直接寫 `0 <= x < 100`（而且 `x` 只算一次）：

```python
x = 50
if 0 <= x < 100:
    print("x 在 0 到 100 之間")
```

### 三元運算式：一行寫完 if / else

```python
score = 75
result = "及格" if score >= 60 else "不及格"
print(result)      # 及格
```

### and / or 的短路特性

`A and B` 如果 `A` 已經是 False，就不會再計算 `B`；`A or B` 如果 `A` 是 True，也不會算 `B`。可以拿來避免錯誤：

```python
age = 0
# age 是 0（falsy），所以不會除以 0
if age != 0 and 100 / age > 10:
    ...
```

### any / all

先說明兩個寫法：`scores = [80, 55, 90]` 是用方括號包住一串資料，稱為清單（第 7 章詳談）；`for s in scores` 是「逐一走過清單每一項」的寫法（第 5 章會學到 `for`）。現在先理解 `any`（有任何一項成立）和 `all`（全部成立）的意思即可。

```python
scores = [80, 55, 90]
print(any(s < 60 for s in scores))   # True  ← 有任何一個不及格
print(all(s >= 60 for s in scores))  # False ← 全部都及格嗎？
```

:::tip[💡 小技巧]
`if name:` 比 `if name != "":` 簡潔；`if not items:` 比 `if len(items) == 0:` 好讀。
:::

:::warning[⚠️ 常見錯誤]
`is` 是比較「是不是同一個物件」，不是比較值相不相等。比較值要用 `==`；判斷是不是 `None` 時才用 `is None`。
:::

:::example[📝 例題 1：三元運算式]
**題目**：用一行程式碼，判斷 `n = 7` 是奇數還是偶數，並把結果存進 `label`。

**步驟**：

1. 條件：`n % 2 == 0`。
2. 成立時的值：`"偶數"`；不成立時的值：`"奇數"`。
3. 寫成 `label = "偶數" if 條件 else "奇數"`。

**解答**：

```python
n = 7
label = "偶數" if n % 2 == 0 else "奇數"
print(label)      # 奇數
```
:::

:::example[📝 例題 2：檢查使用者名稱]
**題目**：使用者名稱必須「長度 3 到 12」且「只能是小寫英文字母」。給定 `username = "amy"`，判斷它是否合法。

**步驟**：

1. 長度條件：`3 <= len(username) <= 12`。
2. 字元條件：`username.isascii()` 確認全是英文字母等 ASCII 字元，`username.isalpha()` 確認全是字母（不含數字），`username.islower()` 確認全是小寫。單用 `islower()` 會讓 `"amy123"` 也通過，所以三個都要檢查。
3. 用 `and` 組合所有條件。

**解答**：

```python
username = "amy"
if 3 <= len(username) <= 12 and username.isascii() and username.isalpha() and username.islower():
    print("合法")
else:
    print("不合法")
```
:::

:::quiz[🧠 小測 4-3]
**1. `if []:` 會把空的 list 當成？**
- [x] False
- [ ] True
- [ ] 會出錯

**2. `"a" in "cat"` 的結果是？**
- [x] True
- [ ] False
- [ ] `"a"`

**3. `x = 5` 時，`"大" if x > 3 else "小"` 的結果是？**
- [x] `"大"`
- [ ] `"小"`
- [ ] `True`

**4. `0 <= x < 10` 的意思是什麼？**
- [x] `x >= 0` 而且 `x < 10`
- [ ] `x >= 0` 或 `x < 10`
- [ ] `x` 等於 0 到 10 的整數
:::

## 4-4 match / case 與綜合演練

當你有一長串「同一個變數等於某個值就做某件事」的判斷，Python 3.10 之後可以用 **`match` / `case`**：

```python
command = "start"

match command:
    case "start":
        print("開始！")
    case "stop":
        print("停止。")
    case "help" | "?":
        print("指令：start、stop、help")
    case _:                   # _ 代表「其他情況」
        print("不認識的指令")
```

- `case "help" | "?"` 表示兩個都可以（`|` 是「或」）。
- `case _` 是最後一個「預設」分支，慣例上放最後；若放前面，後面的 `case` 永遠匹配不到。

也可以比對「有固定結構的資料」。例如 `point = (0, 3)` 是用小括號把兩個值組合成一個有序組合（tuple，第 7 章會教）；`case (0, y):` 會比對第一個值是 0，並把第二個值綁到變數 `y`（下面的例子會印出「在 y 軸上，y = 3」）。這段屬於進階選讀，先看懂意思即可。

```python
point = (0, 3)
match point:
    case (0, 0):
        print("原點")
    case (0, y):
        print(f"在 y 軸上，y = {y}")
    case _:
        print("其他位置")
```

### 綜合演練

**閏年判斷**：西元年份「能被 4 整除、但不能被 100 整除」或者「能被 400 整除」就是閏年。

```python
year = 2024
if year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):
    print("閏年")
else:
    print("平年")
```

:::tip[💡 小技巧]
`match / case` 適合「一個值對很多固定選項」的情況（像是指令、狀態）；如果條件是範圍或複雜的比較，用 `if / elif` 比較自然。
:::

:::warning[⚠️ 常見錯誤]
`match` 語句結尾的冒號 `:` 和每個 `case` 的縮排、冒號都不能少。另外 `match` 是比對「值」，不是重新定義變數。
:::

:::example[📝 例題 1：用 match 寫計分]
**題目**：`grade = "A"`，用 `match / case` 印出對應的分數區間：A → 90 分以上、B → 80–89、C → 70–79、其他 → 70 以下。

**步驟**：

1. `match grade:`。
2. 依序寫 `case "A":`、`case "B":`、`case "C":`。
3. 最後 `case _:` 處理其他。

**解答**：

```python
grade = "A"
match grade:
    case "A":
        print("90 分以上")
    case "B":
        print("80–89 分")
    case "C":
        print("70–79 分")
    case _:
        print("70 分以下")
```
:::

:::example[📝 例題 2：三角形能否組成？]
**題目**：三邊長 `a = 3`、`b = 4`、`c = 5`。任意兩邊和大於第三邊就能組成三角形，檢查看看。

**步驟**：

1. 條件 1：`a + b > c`。
2. 條件 2：`a + c > b`。
3. 條件 3：`b + c > a`。
4. 用 `and` 串起來。

**解答**：

```python
a, b, c = 3, 4, 5
if a + b > c and a + c > b and b + c > a:
    print("可以組成三角形")
else:
    print("不能組成三角形")
```
:::

:::try[🧪 試試看]
用 `match / case` 寫一個翻譯機：輸入 `"apple"`、`"banana"`、`"cat"` 時印出中文，其他印「不知道」。
:::

:::challenge[🔥 挑戰題]
寫一個簡易計算機：讀入兩個數字和一個運算子（`+`、`-`、`*`、`/`），印出答案；除數為 0 時要提醒使用者。
:::

:::key[🔑 名詞卡]
**布林值**：`True` 或 `False`。**條件運算式**：例如 `age >= 18`。**縮排**：Python 用縮排表示哪些程式碼屬於同一個區塊。**真值（truthy / falsy）**：在 `if` 裡會被當成 True／False 的值。**`in`**：成員測試，檢查值是否在字串、清單等資料裡。**三元運算式**：`A if 條件 else B`。**`match / case`**：多選項比對。
:::

:::quiz[🧠 小測 4-4]
**1. `match` 的 `case _:` 代表？**
- [x] 其他所有情況
- [ ] 什麼都不做
- [ ] 比對底線

**2. 下列哪一個不是 falsy？**
- [x] `"0"`
- [ ] `0`
- [ ] `""`

**3. `case "a" | "b":` 的意思是？**
- [x] 等於 `"a"` 或等於 `"b"` 都符合
- [ ] 等於字串 `"a|b"`
- [ ] 同時等於 `"a"` 和 `"b"`
:::

:::tip[💡 小技巧]
範圍判斷可以連著寫：`if 60 <= score < 70:`，不必寫成 `score >= 60 and score < 70`。
:::

:::exam[🏆 大測：第 4 章]
**1. `7 > 3 and 2 > 5` 的結果是？**
- [x] `False`
- [ ] `True`
- [ ] 錯誤

**2. `not True` 的結果是？**
- [x] `False`
- [ ] `True`
- [ ] `0`

**3. `score = 55` 時，下面程式印出什麼？**
```python
if score >= 60:
    print("過")
else:
    print("不過")
```
- [x] 不過
- [ ] 過
- [ ] 都不印

**4. 哪個寫法能判斷「及格（60 以上）」？**
- [x] `score >= 60`
- [ ] `score > 60`
- [ ] `score = 60`

**5. 一般來說，多個條件要用哪個寫法避免重複檢查？**
- [x] `elif`
- [ ] 一直寫 `if`
- [ ] `for`

**6. `if` 後面忘記加冒號會發生？**
- [x] `SyntaxError`
- [ ] 程式照常執行
- [ ] 只會警告

**7. `if "a" in ["a", "b"]:` 的條件是？**
- [x] True
- [ ] False
- [ ] 錯誤

**8. `x = 10` 時，`"ok" if x > 5 else "no"` 的結果是？**
- [x] `"ok"`
- [ ] `"no"`
- [ ] `True`

**9. 哪個值是 falsy？**
- [x] `[]`
- [ ] `[0]`
- [ ] `" "`

**10. `if 3 < 5 < 7:` 的結果是？**
- [x] True
- [ ] False
- [ ] 語法錯誤

**11. 下面哪一個是判斷「x 不是 None」的正確寫法？**
- [x] `if x is not None:`
- [ ] `if x not None:`
- [ ] `if x is None:`

**12. 閏年的條件是？**
- [x] 能被 4 整除且不能被 100 整除，或能被 400 整除
- [ ] 能被 4 整除就好
- [ ] 能被 100 整除就好
:::
