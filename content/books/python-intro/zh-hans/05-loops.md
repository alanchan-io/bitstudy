---
title: 循环：for 与 while
order: 5
level: 2
minutes: 22
summary: 让电脑帮你重复做事：for 遍历范围与数据、while 条件成立就一直跑，还有 break、continue 与嵌套循环。
---

:::note[📌 本节重点]
这一章你会学到：① 用 `for` 重复固定次数 ② 用 `while` 在条件成立时一直重复 ③ 用 `break`、`continue` 控制循环 ④ 写出嵌套循环。
:::

## 5-1 for 循环与 range

想象你要打印 1 到 100。写 100 个 `print` 太笨了。**循环（loop）** 让电脑帮你重复做事：

```python
for i in range(5):
    print(i)
```

输出：

```text
0
1
2
3
4
```

拆开来看：

- `for` 是「对每一个……做……」。
- `range(5)` 产生 `0, 1, 2, 3, 4` 这五个数字（**不包含 5**）。
- `i` 是每一轮会拿到的数字（变量名可以自己取）。
- 循环里要重复的代码要**缩进**。

### range 的常见写法

| 写法 | 产生的数字 | 说明 |
| --- | --- | --- |
| `range(5)` | 0, 1, 2, 3, 4 | 从 0 开始，到 5 之前 |
| `range(1, 6)` | 1, 2, 3, 4, 5 | 从 1 开始，到 6 之前 |
| `range(2, 11, 2)` | 2, 4, 6, 8, 10 | 每次加 2（步长） |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 | 步长是负的 → 倒数 |

```python
for i in range(1, 6):
    print("第", i, "次")
```

### 遍历字符串

`for` 也可以逐一遍历字符串里的每个字符：

```python
for ch in "Python":
    print(ch)
print("结束")
```

### 累加器：把结果加起来

```python
total = 0
for i in range(1, 11):
    total += i          # 等同于 total = total + i
print(total)            # 55
```

`total += i` 是「把 `i` 加到 `total` 上再存回去」的简写。

:::tip[💡 小技巧]
`range(10)` 是 0 到 9，不是 1 到 10！想数到 10 要写 `range(1, 11)`。这是初学者最常犯的错。
:::

:::warning[⚠️ 常见错误]
循环后面忘记加冒号 `:`，或循环里的代码没有缩进，都会出现 `SyntaxError`／`IndentationError`。
:::

:::example[📝 例题 1：1 到 10 的平方]
**题目**：用 `for` 循环打印 1²、2²、……、10²。

**步骤**：

1. `range(1, 11)` 产生 1 到 10。
2. 用 `i ** 2` 算平方。
3. 用 f-string 打印出来。

**解答**：

```python
for i in range(1, 11):
    print(f"{i} 的平方是 {i ** 2}")
```
:::

:::example[📝 例题 2：1 加到 100]
**题目**：用循环算出 1 + 2 + 3 + …… + 100。

**步骤**：

1. 准备一个变量 `total = 0`。
2. 用 `range(1, 101)` 遍历 1 到 100。
3. 每一轮把 `i` 加到 `total`。
4. 循环结束后打印 `total`。

**解答**：

```python
total = 0
for i in range(1, 101):
    total += i
print(total)     # 5050
```
:::

:::try[🧪 试一试]
用 `range` 打印 10 到 1 的倒数，再打印 0 到 20 的所有偶数。
:::

:::quiz[🧠 小测 5-1]
**1. `for i in range(3): print(i)` 会打印？**
- [x] 0 1 2
- [ ] 1 2 3
- [ ] 1 2 3 4

**2. `range(1, 5)` 会产生哪些数字？**
- [x] 1, 2, 3, 4
- [ ] 1, 2, 3, 4, 5
- [ ] 0, 1, 2, 3, 4

**3. `range(2, 10, 2)` 的数字有几个？**
- [x] 4 个（2、4、6、8）
- [ ] 5 个（2、4、6、8、10）
- [ ] 3 个

**4. 想让循环跑 10 次，应该用？**
- [x] `for i in range(10):`
- [ ] `for i in range(1, 10):`
- [ ] `for i in 10:`
:::

## 5-2 while 循环：条件成立就一直做

`for` 适合「知道要做几次」的情况；**`while`** 则适合「不知道几次，只知道什么时候停」：

```python
count = 3
while count > 0:
    print(count)
    count -= 1      # 一定要改变条件里的变量！
print("起飞！")
```

执行顺序：

1. 检查条件 `count > 0`。
2. 条件成立 → 执行循环里面的代码。
3. 回到第 1 步。条件不成立 → 跳出循环。

### 无限循环

如果条件永远成立，程序就会一直跑下去（可以用 `Ctrl + C` 中断）：

```python
# ❌ count 从来没变，永远不会停
count = 3
while count > 0:
    print(count)
```

### break：立刻跳出循环

```python
while True:
    answer = input("请输入密码：")
    if answer == "1234":
        print("正确！")
        break
    print("密码错误，再试一次")
```

`while True:` 加上 `break` 是很常见的「一直问，直到对为止」写法。

### continue：跳过这一轮

```python
for i in range(1, 6):
    if i == 3:
        continue        # 跳过 3，继续下一轮
    print(i)            # 1 2 4 5
```

### for 还是 while？

| 情况 | 用哪个 |
| --- | --- |
| 知道要跑几次（例如 1 到 100） | `for` |
| 知道范围或有一串数据 | `for` |
| 一直做，直到某个条件才停（例如输入密码） | `while` |

:::tip[💡 小技巧]
写 `while` 循环时，先问自己：「什么时候会停？哪一行会让条件变成 False？」如果答不出来，八成会变成无限循环。
:::

:::warning[⚠️ 常见错误]
在 `while` 循环里忘了让计数器变化（例如忘了 `count -= 1`），程序会停不下来。
:::

:::example[📝 例题 1：密码重试]
**题目**：一直请用户输入密码，直到输入 `"open"` 为止；每次错误都打印「再试一次」。

**步骤**：

1. 用 `while True` 不断询问。
2. 用 `if` 判断是否等于 `"open"`。
3. 对了就 `break`，不对就打印提示继续。

**解答**：

```python
while True:
    pwd = input("密码：")
    if pwd == "open":
        print("欢迎！")
        break
    print("再试一次")
```
:::

:::example[📝 例题 2：算一个数有几位数]
**题目**：给定整数 `n = 12345`，用 `while` 算出它有几位数。

**步骤**：

1. 准备计数器 `digits = 0`。
2. 当 `n > 0` 时，把 `n` 除以 10（`n //= 10`）并让 `digits += 1`。
3. 循环结束后打印 `digits`。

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

:::try[🧪 试一试]
写一个 `while` 循环，从 1 开始每次乘以 2，打印所有小于 1000 的结果（1、2、4、8、……）。
:::

:::quiz[🧠 小测 5-2]
**1. `while` 循环什么时候停止？**
- [x] 条件变成 False 时
- [ ] 执行一次之后就一定停
- [ ] 只有按 Ctrl+C 才会停

**2. 假设一开始 `x = 1`，下面哪一个 `while` 会变成无限循环？**
- [x] `while x > 0: print(x)`（x 没有变）
- [ ] `while x > 0: x -= 1`
- [ ] `while False: print(x)`

**3. `break` 的作用是？**
- [x] 立刻跳出目前这一层循环
- [ ] 跳过这一轮，继续下一轮
- [ ] 结束整个程序

**4. 下面程序会打印什么？**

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

## 5-3 嵌套循环：循环里面还有循环

`for` 里面可以再放一个 `for`。外层跑一次，内层就要全部跑完一轮。

```python
for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()     # 换到下一行
```

输出：

```text
1 2 3
2 4 6
3 6 9
```

内层总共会执行 3 × 3 = 9 次。

### 打印图形

```python
for i in range(1, 6):
    print("*" * i)
```

输出：

```text
*
**
***
****
*****
```

### break 只会跳出「一层」

```python
for i in range(3):
    for j in range(3):
        if j == 1:
            break       # 只跳出内层的 for j
        print(i, j)
```

:::tip[💡 小技巧]
写嵌套循环前，先想清楚「外层负责什么、内层负责什么」。例如九九乘法表：外层是「第几行」，内层是「这一行的每一格」。
:::

:::warning[⚠️ 常见错误]
内层循环里用了跟外层一样的变量名（例如外层 `i`、内层也用 `i`），会覆盖外层循环变量目前的值；同一轮外层若还要再用它，结果就会出错。请用不同的名字（`i`、`j`）。
:::

:::example[📝 例题 1：九九乘法表]
**题目**：打印 1 到 9 的乘法表，每一行用 tab 隔开。

**步骤**：

1. 外层 `i` 从 1 到 9。
2. 内层 `j` 从 1 到 9，打印 `i * j`，结尾用 `end="\t"`。
3. 内层结束后 `print()` 换行。

**解答**：

```python
for i in range(1, 10):
    for j in range(1, 10):
        print(f"{j}×{i}={i * j}", end="\t")
    print()
```
:::

:::example[📝 例题 2：数字直角三角形]
**题目**：打印 5 层的数字三角形：

```text
1
1 2
1 2 3
1 2 3 4
1 2 3 4 5
```

**步骤**：

1. 外层 `i` 从 1 到 5，代表第几层。
2. 内层 `j` 从 1 到 `i`，打印 `j`。
3. 用 `end=" "` 让数字在同一行，打完一层就换行。

**解答**：

```python
for i in range(1, 6):
    for j in range(1, i + 1):
        print(j, end=" ")
    print()
```
:::

:::try[🧪 试一试]
改用 `while` 改写九九乘法表；再试着打印倒三角形的星号。
:::

:::quiz[🧠 小测 5-3]
**1. 外层跑 3 次、内层跑 4 次，内层的代码总共执行几次？**
- [x] 12 次
- [ ] 7 次
- [ ] 4 次

**2. 内层循环里的 `break` 会跳出哪一个循环？**
- [x] 只跳出内层
- [ ] 同时跳出内外两层
- [ ] 整个程序

**3. 要打印 4 层的直角三角形星号，最适合用？**
- [x] 外层控制行数、内层控制该行打印几个 `*`
- [ ] 一个 `print("*" * 4)` 重复四次
- [ ] 只能一层循环
:::

## 5-4 遍历数据与常用技巧

先补充几个后面会用到的写法：用 `[]` 包住一串数据叫做列表，例如 `numbers = [3, 7, 2, 9, 4]`；`numbers[0]` 是列表的第一项（索引从 0 开始）；`for x in 列表` 会逐项遍历列表里的每个元素。列表推导式在这里先看懂意思就好，第 7 章会完整介绍列表。

`for` 不只可以遍历 `range`，也可以遍历字符串、列表（第 7 章会详细介绍）与字典。

### enumerate：同时拿到位置与内容

```python
fruits = ["苹果", "香蕉", "橘子"]
for i, fruit in enumerate(fruits, start=1):
    print(i, fruit)
# 1 苹果
# 2 香蕉
# 3 橘子
```

### zip：把两串数据配对

```python
names = ["小明", "小华", "小美"]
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

### 反转字符串

```python
s = "Python"
rev = ""
for ch in s:
    rev = ch + rev
print(rev)      # nohtyP
```

### 列表推导式：一行写完的循环

熟练之后，可以用**列表推导式（list comprehension）**把「遍历 → 筛选／转换」写成一行：

```python
squares = [x * x for x in range(1, 6)]
print(squares)          # [1, 4, 9, 16, 25]

evens = [x for x in range(1, 11) if x % 2 == 0]
print(evens)            # [2, 4, 6, 8, 10]
```

:::tip[💡 小技巧]
`sum()`、`len()`、`max()`、`min()` 是现成的函数，列表上的求和、长度、最大值最小值不必自己写循环。
:::

:::example[📝 例题 1：计算平均分数]
**题目**：`scores = [80, 95, 70, 60, 88]`，用循环算总分与平均。

**步骤**：

1. 遍历列表，把每个分数加到 `total`。
2. 除以 `len(scores)`。
3. 打印到小数点后第二位。

**解答**：

```python
scores = [80, 95, 70, 60, 88]
total = 0
for s in scores:
    total += s
print(f"平均：{total / len(scores):.2f}")   # 平均：78.60
```
:::

:::example[📝 例题 2：列出及格的分数]
**题目**：从 `scores = [55, 90, 72, 45, 88]` 挑出 60 分以上的分数，存成新列表。

**步骤**：

1. 用列表推导式遍历每个分数。
2. 加上 `if s >= 60` 筛选。
3. 打印新列表。

**解答**：

```python
scores = [55, 90, 72, 45, 88]
passed = [s for s in scores if s >= 60]
print(passed)     # [90, 72, 88]
```
:::

:::try[🧪 试一试]
用 `enumerate` 打印列表 `["A", "B", "C"]` 的索引与内容；再用 `zip` 配对两个列表。
:::

:::challenge[🔥 挑战题]
打印 1 到 100 之间所有「除以 3 余 1」的数字，并算出它们的总和。
:::

:::key[🔑 名词卡]
**`for`**：遍历范围或数据的循环。**`range`**：产生数字序列。**`while`**：条件成立时一直重复。**`break`**：跳出循环。**`continue`**：跳过这一轮。**嵌套循环**：循环里面还有循环。**列表推导式**：`[表达式 for 变量 in 数据 if 条件]`。
:::

:::quiz[🧠 小测 5-4]
**1. `enumerate(["a", "b"])` 的第一个元素是？**
- [x] `(0, "a")`
- [ ] `(1, "a")`
- [ ] `"a"`

**2. `zip([1, 2], ["a", "b"])` 会配对成？**
- [x] `(1, "a")`、`(2, "b")`
- [ ] `[1, 2, "a", "b"]`
- [ ] `(1, 2)`、`("a", "b")`

**3. 要用 `for` 取得「索引」与「元素」两个值，该用？**
- [x] `enumerate`
- [ ] `zip`
- [ ] `range`
:::

:::tip[💡 小技巧]
`for ... else`：循环如果没有被 `break` 中断，就会执行 `else` 里的代码——很适合「找不到就打印提示」的写法。
:::

:::exam[🏆 大测：第 5 章]
**1. `for i in range(4): print(i)` 会依次打印什么？**
- [x] 0、1、2、3
- [ ] 1、2、3、4
- [ ] 0、1、2、3、4

**2. `for i in range(3, 8, 2):` 的 `i` 会依次是？**
- [x] 3, 5, 7
- [ ] 3, 4, 5, 6, 7
- [ ] 3, 5, 7, 9

**3. 假设一开始 `x = 1`，哪一行会让 `while` 变成无限循环？**
- [x] `while x < 5: print(x)`
- [ ] `while x < 5: x += 1`
- [ ] `while False: print(x)`

**4. `for i in range(3): print(i)` 总共执行几次 `print`？**
- [x] 3
- [ ] 2
- [ ] 4

**5. 想要「一直问到用户说对为止」，最适合用？**
- [x] `while True:` ＋ `break`
- [ ] `for i in range(1):`
- [ ] 一个 `if`

**6. 在循环中，哪个指令会「跳过这一轮剩下的代码」？**
- [x] `continue`
- [ ] `break`
- [ ] `pass`

**7. 外层 `for i in range(2)`、内层 `for j in range(3)`，内层总共跑几次？**
- [x] 6
- [ ] 5
- [ ] 3

**8. `total = 0` 后执行 `for i in range(1, 4): total += i`，`total` 是？**
- [x] 6
- [ ] 9
- [ ] 3

**9. `[x * 2 for x in [1, 2, 3]]` 的结果是？**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**10. `for ch in "Hi": print(ch)` 一共打印几行？**
- [x] 2
- [ ] 1
- [ ] 3

**11. `print("*" * 3)` 打印什么？**
- [x] `***`（同一行）
- [ ] `*3`
- [ ] 三个 `*` 各打印一行

**12. 下面哪一个会让循环打印 `1 2 3`？**
- [x] `for i in range(1, 4): print(i, end=" ")`
- [ ] `for i in range(1, 3): print(i, end=" ")`
- [ ] `for i in range(4): print(i, end=" ")`
:::
