---
title: 条件判断：if / elif / else
order: 4
level: 2
minutes: 20
summary: 让程序学会做选择：比较运算符、布尔值、if / elif / else，还有真值判断、in、三元表达式与 match / case。
---

:::note[📌 本节重点]
到目前为止，程序都是一行一行往下跑。这一章让程序「看情况」：条件成立就做 A，不成立就做 B。
:::

## 4-1 比较运算符与布尔值

**布尔值（bool）** 只有两个：`True`（真）和 `False`（假）。比较两个值，就会得到布尔值。

```python
print(5 > 3)      # True
print(5 == 5)     # True
print(5 != 5)     # False
```

| 运算符 | 意思 | 例子 |
| --- | --- | --- |
| `==` | 相等 | `3 == 3` → True |
| `!=` | 不相等 | `3 != 4` → True |
| `>`、`<` | 大于、小于 | `5 > 2` → True |
| `>=`、`<=` | 大于等于、小于等于 | `5 <= 5` → True |

**请注意：`=` 是赋值，`==` 才是比较。** 这两个符号长得很像，但做的事完全不同。

还可以用 `and`、`or`、`not` 把条件组合起来：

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

- `and`：两边都 True，结果才 True。
- `or`：只要有一边 True，结果就是 True。
- `not`：把 True 变 False、False 变 True。

:::tip[💡 小技巧]
`and` 比 `or` 先算，但括号可以改变顺序，也能让程序更好读。不确定就加括号。
:::

:::warning[⚠️ 常见错误]
把比较写成 `if x = 5:` 会出现 `SyntaxError`。想比较请用 `==`。
:::

下方例题会用到 `if / else` 的写法，这些语法在第 4-2 节会完整说明，这里可以先看例子体会条件判断。

:::example[📝 例题 1：奇数还是偶数？]
**题目**：给定 `n = 7`，判断它是奇数还是偶数。

**步骤**：

1. 用 `%` 取余数：`n % 2`
2. 余数 0 就是偶数，否则奇数。
3. 用 `if / else` 打印结果。

**解答**：

```python
n = 7
if n % 2 == 0:
    print("偶数")
else:
    print("奇数")
```
:::

:::example[📝 例题 2：门票能不能买？]
**题目**：年龄 12 岁以上、未满 65 岁的人可以买「成人票」，其他人买「优待票」。用一个条件式判断 `age = 70` 该买哪一种。

**步骤**：

1. 条件是「`age >= 12` **且** `age < 65`」。
2. 用 `and` 组合两个比较。
3. 用 `if / else` 打印结果。

**解答**：

```python
age = 70
if age >= 12 and age < 65:
    print("成人票")
else:
    print("优待票")
```
:::

:::quiz[🧠 小测 4-1]
**1. `10 == 10` 的结果是？**
- [x] `True`
- [ ] `False`
- [ ] 会出现错误

**2. 想检查 `a` 是否小于等于 5，应该怎么写？**
- [x] `a <= 5`
- [ ] `a =< 5`
- [ ] `a = 5`

**3. `True and False` 的结果是？**
- [x] `False`
- [ ] `True`
- [ ] `None`

**4. `not (3 > 2)` 的结果是？**
- [x] `False`
- [ ] `True`
- [ ] `3`
:::

## 4-2 if / elif / else：让程序选路

Python 的条件语法长这样：

```python
score = 75

if score >= 90:
    print("A")
elif score >= 60:
    print("及格")
else:
    print("不及格")
```

有三条规则要记牢：

1. 条件后面要有**冒号 `:`**。
2. 要执行的代码要**缩进**（通常 4 个空格）。
3. `elif` 可以有很多个，`else` 最多一个。

判断的顺序是**从上到下**：只要有一个条件成立，就执行它下面的代码，然后跳过整个 `if`。所以条件要从「最严格」排到「最宽松」。

### 嵌套条件

`if` 里面还可以再放 `if`：

```python
score = 75
attended = True

if score >= 60:
    if attended:
        print("通过")
    else:
        print("缺课太多")
else:
    print("分数不足")
```

:::tip[💡 小技巧]
条件很多时，先想「最常见的情况」放哪儿。能用 `elif` 就不要一直写新的 `if`——后者会把每个条件都检查一次。
:::

:::warning[⚠️ 常见错误]
缩进不一致（有的 4 个空格、有的 2 个）会出现 `IndentationError`。
:::

:::example[📝 例题 3：成绩等级]
**题目**：分数 90 以上 A、60 以上及格、其余不及格。写出程序。

**步骤**：

1. 先检查 `score >= 90`（最严格）。
2. 再检查 `score >= 60`。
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

:::example[📝 例题 4：密码验证]
**题目**：输入的密码是 `"1234"` 就打印「欢迎」，否则打印「密码错误」。

**步骤**：

1. 用 `input()` 读进密码。
2. 用 `==` 比较是否等于 `"1234"`。
3. 用 `if / else` 打印结果。

**解答**：

```python
password = input("请输入密码：")
if password == "1234":
    print("欢迎")
else:
    print("密码错误")
```
:::

:::try[🧪 试一试]
改写例子，让它再分一级：80–89 分打印「B」。
:::

:::quiz[🧠 小测 4-2]
**1. 下面哪一行缺少冒号，会造成语法错误？**
- [ ] `if x > 0:`
- [x] `if x > 0`
- [ ] `else:`

**2. `if` 区块里的代码必须？**
- [x] 缩进
- [ ] 和 `if` 同一行
- [ ] 用大括号 `{}` 包起来

**3. `score = 55` 时，下面程序打印什么？**

```python
if score >= 60:
    print("过")
else:
    print("不过")
```

- [x] 不过
- [ ] 过
- [ ] 都不打印
:::

## 4-3 更复杂的条件：真值、in 与三元表达式

### 什么是「真」？什么是「假」？

在 `if` 里面，不一定只能放比较的结果。Python 几乎所有的值都可以被当成 True 或 False：

| 被当成 False 的值 | 说明 |
| --- | --- |
| `False` | 布尔假 |
| `0`、`0.0` | 数字零 |
| `""` | 空字符串 |
| `[]`、`{}`、`()` | 空的容器 |
| `None` | 「没有内容」 |

其他的值几乎都是 True（例如 `1`、`"a"`、`[0]`）。

```python
name = input("名字：")
if name:               # name 不是空字符串 → True
    print(f"你好，{name}")
else:
    print("你没有输入名字")
```

### in：检查有没有在里面

```python
word = "Python"
print("Py" in word)        # True
print("py" in word)        # False ← 大小写有区别
print("x" not in word)     # True

if "a" in ["a", "b", "c"]:
    print("找到了")
```

### 链式比较

Python 可以直接写 `0 <= x < 100`（而且 `x` 只算一次）：

```python
x = 50
if 0 <= x < 100:
    print("x 在 0 到 100 之间")
```

### 三元表达式：一行写完 if / else

```python
score = 75
result = "及格" if score >= 60 else "不及格"
print(result)      # 及格
```

### and / or 的短路特性

`A and B` 如果 `A` 已经是 False，就不会再计算 `B`；`A or B` 如果 `A` 是 True，也不会算 `B`。可以拿来避免错误：

```python
age = 0
# age 是 0（falsy），所以不会除以 0
if age != 0 and 100 / age > 10:
    ...
```

### any / all

先说明两个写法：`scores = [80, 55, 90]` 是用方括号包住一串数据，称为列表（第 7 章详谈）；`for s in scores` 是「逐项走过列表每一项」的写法（第 5 章会学到 `for`）。现在先理解 `any`（有任何一项成立）和 `all`（全部成立）的意思即可。

```python
scores = [80, 55, 90]
print(any(s < 60 for s in scores))   # True  ← 有任何一个不及格
print(all(s >= 60 for s in scores))  # False ← 全部都及格吗？
```

:::tip[💡 小技巧]
`if name:` 比 `if name != "":` 简洁；`if not items:` 比 `if len(items) == 0:` 好读。
:::

:::warning[⚠️ 常见错误]
`is` 是比较「是不是同一个对象」，不是比较值相不相等。比较值要用 `==`；判断是不是 `None` 时才用 `is None`。
:::

:::example[📝 例题 1：三元表达式]
**题目**：用一行代码，判断 `n = 7` 是奇数还是偶数，并把结果存进 `label`。

**步骤**：

1. 条件：`n % 2 == 0`。
2. 成立时的值：`"偶数"`；不成立时的值：`"奇数"`。
3. 写成 `label = "偶数" if 条件 else "奇数"`。

**解答**：

```python
n = 7
label = "偶数" if n % 2 == 0 else "奇数"
print(label)      # 奇数
```
:::

:::example[📝 例题 2：检查用户名]
**题目**：用户名必须「长度 3 到 12」且「只能是小写英文字母」。给定 `username = "amy"`，判断它是否合法。

**步骤**：

1. 长度条件：`3 <= len(username) <= 12`。
2. 字符条件：`username.isascii()` 确认全是英文字母等 ASCII 字符，`username.isalpha()` 确认全是字母（不含数字），`username.islower()` 确认全是小写。单用 `islower()` 会让 `"amy123"` 也通过，所以三个都要检查。
3. 用 `and` 组合所有条件。

**解答**：

```python
username = "amy"
if 3 <= len(username) <= 12 and username.isascii() and username.isalpha() and username.islower():
    print("合法")
else:
    print("不合法")
```
:::

:::quiz[🧠 小测 4-3]
**1. `if []:` 会把空的 list 当成？**
- [x] False
- [ ] True
- [ ] 会出错

**2. `"a" in "cat"` 的结果是？**
- [x] True
- [ ] False
- [ ] `"a"`

**3. `x = 5` 时，`"大" if x > 3 else "小"` 的结果是？**
- [x] `"大"`
- [ ] `"小"`
- [ ] `True`

**4. `0 <= x < 10` 的意思是什么？**
- [x] `x >= 0` 而且 `x < 10`
- [ ] `x >= 0` 或 `x < 10`
- [ ] `x` 等于 0 到 10 的整数
:::

## 4-4 match / case 与综合演练

当有一长串「同一个变量等于某个值就做某件事」的判断时，Python 3.10 之后可以用 **`match` / `case`**：

```python
command = "start"

match command:
    case "start":
        print("开始！")
    case "stop":
        print("停止。")
    case "help" | "?":
        print("命令：start、stop、help")
    case _:                   # _ 代表「其他情况」
        print("不认识的命令")
```

- `case "help" | "?"` 表示两个都可以（`|` 是「或」）。
- `case _` 是最后一个「默认」分支，惯例上放最后；若放前面，后面的 `case` 永远匹配不到。

也可以比对「有固定结构的数据」。例如 `point = (0, 3)` 是用小括号把两个值组合成一个有序组合（tuple，第 7 章会教）；`case (0, y):` 会比对一个值是 0，并把第二个值绑定到变量 `y`（下面的例子会打印「在 y 轴上，y = 3」）。这段属于进阶选读，先看懂意思即可。

```python
point = (0, 3)
match point:
    case (0, 0):
        print("原点")
    case (0, y):
        print(f"在 y 轴上，y = {y}")
    case _:
        print("其他位置")
```

### 综合演练

**闰年判断**：公历年份「能被 4 整除、但不能被 100 整除」或者「能被 400 整除」就是闰年。

```python
year = 2024
if year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):
    print("闰年")
else:
    print("平年")
```

:::tip[💡 小技巧]
`match / case` 适合「一个值对很多固定选项」的情况（像是命令、状态）；如果条件是范围或复杂的比较，用 `if / elif` 比较自然。
:::

:::warning[⚠️ 常见错误]
`match` 语句结尾的冒号 `:` 和每个 `case` 的缩进、冒号都不能少。另外 `match` 是比较「值」，不是重新定义变量。
:::

:::example[📝 例题 1：用 match 写计分]
**题目**：`grade = "A"`，用 `match / case` 打印对应的分数区间：A → 90 分以上、B → 80–89、C → 70–79、其他 → 70 以下。

**步骤**：

1. `match grade:`。
2. 依次写 `case "A":`、`case "B":`、`case "C":`。
3. 最后 `case _:` 处理其他。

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

:::example[📝 例题 2：三角形能否组成？]
**题目**：三边长 `a = 3`、`b = 4`、`c = 5`。任意两边和大于第三边就能组成三角形，检查看看。

**步骤**：

1. 条件 1：`a + b > c`。
2. 条件 2：`a + c > b`。
3. 条件 3：`b + c > a`。
4. 用 `and` 串起来。

**解答**：

```python
a, b, c = 3, 4, 5
if a + b > c and a + c > b and b + c > a:
    print("可以组成三角形")
else:
    print("不能组成三角形")
```
:::

:::try[🧪 试一试]
用 `match / case` 写一个翻译机：输入 `"apple"`、`"banana"`、`"cat"` 时打印中文，其他打印「不知道」。
:::

:::challenge[🔥 挑战题]
写一个简易计算器：读入两个数字和一个运算符（`+`、`-`、`*`、`/`），打印答案；除数为 0 时要提醒用户。
:::

:::key[🔑 名词卡]
**布尔值**：`True` 或 `False`。**条件表达式**：例如 `age >= 18`。**缩进**：Python 用缩进表示哪些代码属于同一个区块。**真值（truthy / falsy）**：在 `if` 里会被当成 True／False 的值。**`in`**：成员测试，检查值是否在字符串、列表等数据里。**三元表达式**：`A if 条件 else B`。**`match / case`**：多选项比对。
:::

:::quiz[🧠 小测 4-4]
**1. `match` 的 `case _:` 代表？**
- [x] 其他所有情况
- [ ] 什么都不做
- [ ] 比对底线

**2. 下列哪一个不是 falsy？**
- [x] `"0"`
- [ ] `0`
- [ ] `""`

**3. `case "a" | "b":` 的意思是？**
- [x] 等于 `"a"` 或等于 `"b"` 都符合
- [ ] 等于字符串 `"a|b"`
- [ ] 同时等于 `"a"` 和 `"b"`
:::

:::tip[💡 小技巧]
范围判断可以连着写：`if 60 <= score < 70:`，不必写成 `score >= 60 and score < 70`。
:::

:::exam[🏆 大测：第 4 章]
**1. `7 > 3 and 2 > 5` 的结果是？**
- [x] `False`
- [ ] `True`
- [ ] 错误

**2. `not True` 的结果是？**
- [x] `False`
- [ ] `True`
- [ ] `0`

**3. `score = 55` 时，下面程序打印什么？**
```python
if score >= 60:
    print("过")
else:
    print("不过")
```
- [x] 不过
- [ ] 过
- [ ] 都不打印

**4. 哪个写法能判断「及格（60 以上）」？**
- [x] `score >= 60`
- [ ] `score > 60`
- [ ] `score = 60`

**5. 一般来说，多个条件要用哪个写法避免重复检查？**
- [x] `elif`
- [ ] 一直写 `if`
- [ ] `for`

**6. `if` 后面忘记加冒号会发生什么？**
- [x] `SyntaxError`
- [ ] 程序照常运行
- [ ] 只会警告

**7. `if "a" in ["a", "b"]:` 的条件是？**
- [x] True
- [ ] False
- [ ] 错误

**8. `x = 10` 时，`"ok" if x > 5 else "no"` 的结果是？**
- [x] `"ok"`
- [ ] `"no"`
- [ ] `True`

**9. 哪个值是 falsy？**
- [x] `[]`
- [ ] `[0]`
- [ ] `" "`

**10. `if 3 < 5 < 7:` 的结果是？**
- [x] True
- [ ] False
- [ ] 语法错误

**11. 下面哪一个是判断「x 不是 None」的正确写法？**
- [x] `if x is not None:`
- [ ] `if x not None:`
- [ ] `if x is None:`

**12. 闰年的条件是？**
- [x] 能被 4 整除且不能被 100 整除，或能被 400 整除
- [ ] 能被 4 整除就好
- [ ] 能被 100 整除就好
:::
