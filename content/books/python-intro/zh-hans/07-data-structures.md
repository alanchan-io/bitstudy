---
title: 数据结构：list、tuple、dict、set
order: 7
level: 2
minutes: 26
summary: 用 list 存一串数据、tuple 保护数据、dict 用键查值、set 去重与集合运算，还有遍历与推导式。
---

:::note[📌 本节重点]
程序不只要算数字，还要处理「一整串」数据：列表、坐标、字典式数据、不重复的集合。这一章学会 Python 最常用的四种数据结构：`list`、`tuple`、`dict`、`set`。
:::

## 7-1 list：有序、可变的列表

**list（列表）** 用方括号 `[]` 包住，里面可以放很多值，而且**可以改变**。

```python
fruits = ["苹果", "香蕉", "橘子"]
print(fruits[0])      # 苹果   ← 从 0 开始数
print(fruits[-1])     # 橘子   ← 最后一个
print(len(fruits))    # 3
```

### 切片（slice）

```python
nums = [10, 20, 30, 40, 50]
print(nums[1:4])      # [20, 30, 40]      ← 索引 1 到 3（不包含 4）
print(nums[:3])       # [10, 20, 30]      ← 从头取到 3
print(nums[2:])       # [30, 40, 50]      ← 从 2 取到最后
print(nums[::2])      # [10, 30, 50]      ← 每隔一个取
print(nums[::-1])     # [50, 40, 30, 20, 10]  ← 反转
```

### 修改与常用方法

```python
nums = [1, 2, 3]
nums[0] = 100             # 替换索引 0 的值
nums.append(4)            # 加到最后 → [100, 2, 3, 4]
nums.extend([5, 6])       # 把另一个列表接在后面
nums.insert(1, 50)        # 在索引 1 插入 50
nums.remove(50)           # 移除「值」50
last = nums.pop()         # 取出并移除最后一个
nums.sort()               # 从小到大排序（会改变原来的 list）
nums.sort(reverse=True)   # 从大到小
```

- `in` 检查有没有这个值：`"香蕉" in fruits` → `True`
- `sorted(nums)` 返回**新的**排好序列表，不会改原来的。
- `sum(nums)`、`max(nums)`、`min(nums)` 可以快速算总和与极值。

### 嵌套列表

列表里面可以再放列表，例如表示一个表格：

```python
scores = [[80, 90], [70, 60], [95, 88]]
print(scores[1][0])    # 70  ← 第 2 行第 1 个
```

:::tip[💡 小技巧]
`sort()` 会改变原来的列表，`sorted()` 则返回新列表。需要保留原顺序时用 `sorted()`。
:::

:::warning[⚠️ 常见错误]
`nums[len(nums)]` 会出现 `IndexError`，因为索引只到 `len(nums) - 1`。最后一个元素要用 `nums[-1]`。
:::

:::example[📝 例题 1：成绩统计]
**题目**：`scores = [80, 95, 70, 60, 88]`，打印总分、平均、最高与最低。

**步骤**：

1. 用 `sum()`、`len()` 算平均。
2. 用 `max()`、`min()` 找极值。
3. 用 f-string 打印到小数点后第二位。

**解答**：

```python
scores = [80, 95, 70, 60, 88]
print(f"总分：{sum(scores)}")
print(f"平均：{sum(scores) / len(scores):.2f}")
print(f"最高：{max(scores)}，最低：{min(scores)}")
```
:::

:::example[📝 例题 2：购物清单]
**题目**：建立空列表 `cart`，依次加入 `"苹果"`、`"牛奶"`、`"面包"`，再移除 `"牛奶"`，最后打印列表与长度。

**步骤**：

1. `cart = []`。
2. 用 `append()` 加入三样。
3. 用 `remove("牛奶")` 移除。
4. 打印 `cart` 与 `len(cart)`。

**解答**：

```python
cart = []
cart.append("苹果")
cart.append("牛奶")
cart.append("面包")
cart.remove("牛奶")
print(cart)        # ['苹果', '面包']
print(len(cart))   # 2
```
:::

:::try[🧪 试一试]
建立 `nums = [5, 3, 8, 1, 9]`，把它排序、反转、取出前三个元素，各打印一次。
:::

:::quiz[🧠 小测 7-1]
**1. `a = [10, 20, 30]`，`a[1]` 是？**
- [x] 20
- [ ] 10
- [ ] 30

**2. `a[-1]` 是？**
- [x] 最后一个元素
- [ ] 第一个元素
- [ ] 会出错

**3. `a = [1, 2, 3]`，执行 `a.append([4, 5])` 后 `len(a)` 是？**
- [x] 4
- [ ] 5
- [ ] 6

**4. `[1, 2, 3, 4][1:3]` 的结果是？**
- [x] `[2, 3]`
- [ ] `[1, 2]`
- [ ] `[2, 3, 4]`
:::

## 7-2 遍历、推导式与复制陷阱

### 遍历列表

```python
scores = [80, 95, 70]
for s in scores:
    print(s)

for i, s in enumerate(scores):
    print(f"第 {i + 1} 个：{s}")
```

### 列表推导式（list comprehension）

用一行产生新列表：`[表达式 for 变量 in 数据]`

```python
squares = [x * x for x in range(1, 6)]
print(squares)                       # [1, 4, 9, 16, 25]

evens = [x for x in range(10) if x % 2 == 0]
print(evens)                         # [0, 2, 4, 6, 8]

names = ["amy", "bob"]
upper = [n.upper() for n in names]
print(upper)                         # ['AMY', 'BOB']
```

### 复制陷阱：`b = a` 不是复制

```python
a = [1, 2, 3]
b = a             # b 和 a 指向「同一个」列表！
b.append(4)
print(a)          # [1, 2, 3, 4]  ← a 也被改了
```

要真的复制一份（这里重新从 `a = [1, 2, 3]` 开始）：

```python
a = [1, 2, 3]
b = a.copy()      # 或 b = a[:] 或 b = list(a)
b.append(4)
print(a)          # [1, 2, 3]
```

### 嵌套列表的复制陷阱

```python
grid = [[0] * 3] * 2       # ❌ 两行其实是同一个 list
grid[0][0] = 1
print(grid)                # [[1, 0, 0], [1, 0, 0]]

grid = [[0] * 3 for _ in range(2)]   # ✅ 每一行都是新的
```

要注意 `.copy()`、`[:]`、`list(a)` 都是**浅复制**：外层列表是新的，但里面的内层列表仍然共用。需要完全独立的深层复制时，可以用 `copy.deepcopy()`：

```python
import copy
b = copy.deepcopy(a)
```

:::tip[💡 小技巧]
推导式就是用一行写的 `for` 循环。太复杂（超过两层）时，还是写回一般的循环比较好读。
:::

:::warning[⚠️ 常见错误]
`b = a` 只是让 `b` 变成 `a` 的另一个名字，不是复制。想复制请用 `a.copy()` 或 `a[:]`。
:::

:::example[📝 例题 1：平方与筛选]
**题目**：用推导式产生 1 到 20 的平方，只留下偶数的平方。

**步骤**：

1. `[x * x for x in range(1, 21)]` 产生平方。
2. 加上条件：平方是偶数 → 代表 `x` 是偶数。
3. 或用 `if (x * x) % 2 == 0`。

**解答**：

```python
result = [x * x for x in range(1, 21) if (x * x) % 2 == 0]
print(result)
# [4, 16, 36, 64, 100, 144, 196, 256, 324, 400]
```
:::

:::example[📝 例题 2：安全的复制]
**题目**：有一份成绩 `scores = [80, 90]`。复制一份 `backup`，给 `backup` 加上 100 分，确认 `scores` 没有被改到。

**步骤**：

1. 用 `scores.copy()` 建立新列表。
2. 对 `backup.append(100)`。
3. 打印两个列表确认。

**解答**：

```python
scores = [80, 90]
backup = scores.copy()
backup.append(100)
print(scores)    # [80, 90]
print(backup)    # [80, 90, 100]
```
:::

:::try[🧪 试一试]
用推导式把 `["apple", "banana", "cherry"]` 全部转成大写，再筛选出长度大于 5 的单词。
:::

:::quiz[🧠 小测 7-2]
**1. `[x * 2 for x in [1, 2, 3]]` 的结果？**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**2. `a = [1, 2]`；`b = a`；`b.append(3)` 后 `a` 是？**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] `[3]`

**3. 哪个方法是「真的复制」列表？**
- [x] `a.copy()`
- [ ] `a = b`
- [ ] `a.append(b)`

**4. `[x for x in range(6) if x % 2 == 1]` 的结果？**
- [x] `[1, 3, 5]`
- [ ] `[0, 2, 4]`
- [ ] `[1, 3, 5, 7]`
:::

## 7-3 tuple 与 set

### tuple：不可变的序列

**tuple（元组）** 用圆括号 `()` 包住，建立之后**不能修改**。

```python
point = (3, 4)
print(point[0])       # 3
x, y = point          # 拆包（unpacking）
print(x, y)           # 3 4
```

只有一个元素的 tuple 要加逗号：`(5,)`。

交换两个变量的值，事实上就是靠 tuple：

```python
a, b = 1, 2
a, b = b, a
print(a, b)           # 2 1
```

函数返回多个值时，事实上也是返回 tuple：

```python
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([3, 9, 1])
```

**什么时候用 tuple？** 数据不会变的时候（坐标、日期、字典的键）。

### set：不重复的集合

**set（集合）** 用大括号 `{}` 或 `set()` 建立，里面的元素**不重复**，而且**没有固定顺序**。

```python
s = {1, 2, 2, 3}
print(s)              # {1, 2, 3}  ← 自动去重

s.add(4)              # 加入
s.remove(1)           # 移除
print(2 in s)         # True
```

集合运算：

```python
a = {1, 2, 3}
b = {2, 3, 4}
print(a | b)      # 并集 {1, 2, 3, 4}
print(a & b)      # 交集 {2, 3}
print(a - b)      # 差集 {1}
print(a ^ b)      # 对称差集 {1, 4}
```

`in` 检查在 set 里非常快（比 list 快很多），适合「这个内容有没有出现过」的判断。

```python
names = ["小明", "小美", "小明", "小华"]
print(set(names))          # {'小明', '小美', '小华'}（顺序不固定）
print(list(set(names)))    # 转回列表
```

:::tip[💡 小技巧]
想去重又需要保留原来顺序时，可以用 `list(dict.fromkeys(names))`（第 7-4 节会看到 dict）。
:::

:::warning[⚠️ 常见错误]
`{}` 是**空的 dict**，不是空的 set。要建立空集合要写 `set()`。
:::

:::example[📝 例题 1：找出重复的名字]
**题目**：`names = ["小明", "小美", "小明", "小华", "小美"]`，找出那些出现超过一次的名字。

**步骤**：

1. 准备空集合 `seen` 与 `dups`。
2. 遍历每个名字：如果在 `seen` 里就加进 `dups`。
3. 否则加进 `seen`。
4. 打印 `dups`。

**解答**：

```python
names = ["小明", "小美", "小明", "小华", "小美"]
seen = set()
dups = set()
for n in names:
    if n in seen:
        dups.add(n)
    else:
        seen.add(n)
print(dups)      # {'小明', '小美'}（顺序可能不同）
```
:::

:::example[📝 例题 2：共同好友]
**题目**：小明的朋友 `{"小美", "小华", "阿强"}`、小美的朋友 `{"小明", "小华", "阿珍"}`。打印他们的共同好友。

**步骤**：

1. 用两个 set 表示两位朋友。
2. 用 `&` 取交集。
3. 打印结果。

**解答**：

```python
ming = {"小美", "小华", "阿强"}
mei = {"小明", "小华", "阿珍"}
print(ming & mei)     # {'小华'}
```
:::

:::try[🧪 试一试]
给定两个列表 `[1, 2, 3, 4]` 与 `[3, 4, 5]`，用集合运算打印并集、交集、差集。
:::

:::quiz[🧠 小测 7-3]
**1. `x = (1, 2, 3)`，可以做 `x[0] = 9` 吗？**
- [x] 不行，tuple 不可变
- [ ] 可以
- [ ] 要先用 `list()`

**2. `{1, 2, 2, 3}` 的长度是？**
- [x] 3
- [ ] 4
- [ ] 2

**3. `set()` 建立的内容是？**
- [x] 空集合
- [ ] 空字典
- [ ] 空列表

**4. `{1, 2} & {2, 3}` 的结果是？**
- [x] `{2}`
- [ ] `{1, 2, 3}`
- [ ] `{1, 3}`
:::

## 7-4 dict：用键查值的字典

**dict（字典）** 用 `{键: 值}` 存储数据，通过**键（key）** 快速找到对应的**值（value）**。

```python
student = {"name": "小明", "age": 15, "score": 90}
print(student["name"])        # 小明
student["score"] = 95         # 修改
student["city"] = "台北"       # 新增
print(student)
# {'name': '小明', 'age': 15, 'score': 95, 'city': '台北'}
```

### 取值：`[]` 与 `.get()`

```python
print(student["email"])               # ❌ KeyError：没有这个键
print(student.get("email"))           # None
print(student.get("email", "没有"))    # '没有'（自定义默认值）
```

用 `.get()` 查数据比较安全，不会因为找不到键而让程序挂掉。

### 遍历 dict

```python
for key in student:
    print(key, student[key])

for key, value in student.items():
    print(f"{key}：{value}")

print(student.keys())      # 所有键
print(student.values())    # 所有值
```

### 常用操作

```python
student.pop("city")         # 删除并返回值
del student["age"]          # 删除
print("name" in student)    # 检查键是否存在 → True
print(len(student))         # 有几组键值
```

### 计数：`.get()` 的经典用法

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

### 嵌套数据（像 JSON 一样）

```python
book = {
    "title": "Python 入门",
    "tags": ["Python", "程序设计"],
    "author": {"name": "位元书房", "year": 2026},
}
print(book["author"]["name"])     # 位元书房
print(book["tags"][0])            # Python
```

:::tip[💡 小技巧]
用 `.get(key, 默认值)` 代替 `if key in dict:`，程序更精简也比较不容易出错。
:::

:::warning[⚠️ 常见错误]
用 `dict[key]` 读不存在的键会出现 `KeyError`。不确定键存不存在时，请用 `.get()`。
:::

:::example[📝 例题 1：字符计数]
**题目**：给定 `word = "banana"`，用字典算出每个字母出现几次。

**步骤**：

1. `counts = {}`。
2. 遍历每个字母，用 `counts.get(ch, 0) + 1` 更新。
3. 打印字典。

**解答**：

```python
word = "banana"
counts = {}
for ch in word:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)     # {'b': 1, 'a': 3, 'n': 2}
```
:::

:::example[📝 例题 2：按城市分组]
**题目**：`people = [("小明", "台北"), ("小美", "高雄"), ("小华", "台北")]`，按城市分组。

**步骤**：

1. 准备 `groups = {}`。
2. 遍历 `(name, city)`。
3. 如果 `city` 还不在 `groups` 里，就先放进一个空列表：`if city not in groups: groups[city] = []`。
4. 把 `name` 加到 `groups[city]`：`groups[city].append(name)`。
5. 打印结果。

**解答**：

```python
people = [("小明", "台北"), ("小美", "高雄"), ("小华", "台北")]
groups = {}
for name, city in people:
    if city not in groups:
        groups[city] = []
    groups[city].append(name)
print(groups)
# {'台北': ['小明', '小华'], '高雄': ['小美']}
```
:::

:::try[🧪 试一试]
建立 `stock = {"苹果": 3, "香蕉": 0}`，用 `.get()` 查 `"橘子"` 的库存并打印「没有这个商品」。
:::

:::quiz[🧠 小测 7-4]
**1. `d = {"a": 1}`，`d["b"]` 会？**
- [x] KeyError
- [ ] 返回 None
- [ ] 返回 0

**2. `d.get("b", 0)` 找不到时返回？**
- [x] 0
- [ ] None
- [ ] KeyError

**3. 遍历 dict 的「键与值」用哪个方法？**
- [x] `.items()`
- [ ] `.keys()`
- [ ] `.values()`

**4. `counts[ch] = counts.get(ch, 0) + 1` 的用途是？**
- [x] 计数：没出现过从 1 开始，出现过就加 1
- [ ] 删除 ch
- [ ] 把 ch 变成字符串
:::

## 7-5 怎么选数据结构？

| 数据结构 | 有序？ | 可修改？ | 可以重复？ | 特色 | 适合 |
| --- | --- | --- | --- | --- | --- |
| `list` | ✔ | ✔ | ✔ | 按索引存取 | 一串有顺序的数据 |
| `tuple` | ✔ | ✘ | ✔ | 不可变 | 不会变的组合（坐标、返回值） |
| `dict` | ✔（有插入顺序） | ✔ | 键不可重复、值可重复 | 用键快速查值 | 有名字的字段、计数、查表 |
| `set` | ✘ | ✔ | ✘ | 去重、集合运算 | 不重复的集合、快速检查 |

### 综合：学生成绩管理

把「学生」用 dict 表示，所有学生放进 list——这是最常见的数据组合：

```python
students = [
    {"name": "小明", "score": 85},
    {"name": "小美", "score": 92},
    {"name": "小华", "score": 78},
]
for s in students:
    print(f"{s['name']}：{s['score']}")
```

:::tip[💡 小技巧]
「需要顺序」→ list；「需要不可变」→ tuple；「用名字查值」→ dict；「要去重或做集合运算」→ set。
:::

:::example[📝 例题 1：最高分的学生]
**题目**：从上面的 `students` 找出分数最高的学生。

**步骤**：

1. 先假设第一名是 `students[0]`。
2. 遍历每个学生，分数更高就更新。
3. 打印名字与分数。

**解答**：

```python
best = students[0]
for s in students:
    if s["score"] > best["score"]:
        best = s
print(f"最高分：{best['name']}（{best['score']}）")
```
:::

:::example[📝 例题 2：各科总分表]
**题目**：`records = [("语文", 85), ("数学", 90), ("语文", 78)]`，用字典统计每科的总分。

**步骤**：

1. 遍历每个 `(科目, 分数)`。
2. 用 `totals[subject] = totals.get(subject, 0) + score`。
3. 打印字典。

**解答**：

```python
records = [("语文", 85), ("数学", 90), ("语文", 78)]
totals = {}
for subject, score in records:
    totals[subject] = totals.get(subject, 0) + score
print(totals)      # {'语文': 163, '数学': 90}
```
:::

:::try[🧪 试一试]
把 `students` 按分数从高到低排序（提示：`sorted(students, key=lambda s: s["score"], reverse=True)`；`lambda s: s["score"]` 是没有名字的小函数，等价于 `def score_of(s): return s["score"]`，用来告诉 `sorted` 要按哪个值排序）。
:::

:::challenge[🔥 挑战题]
写一个程序，输入一段英文句子，用 dict 算出每个「单词」出现的次数，并从多到少打印出来。
:::

:::key[🔑 名词卡]
**list**：有序、可变的列表，用索引存取。**tuple**：不可变的序列。**dict**：键值对，用键查值。**set**：不重复的集合。**切片**：`a[start:stop:step]`。**推导式**：`[表达式 for 变量 in 数据 if 条件]`。
:::

:::quiz[🧠 小测 7-5]
**1. 想存储「不会改变的坐标 (x, y)」，用哪一种最合适？**
- [x] tuple
- [ ] list
- [ ] dict

**2. 想把重复的数据去掉，用哪一种？**
- [x] set
- [ ] list
- [ ] tuple

**3. 想用「学号」快速查到「姓名」，用哪一种？**
- [x] dict
- [ ] list
- [ ] tuple
:::

:::tip[💡 小技巧]
`a + b` 会产生新列表，`a.extend(b)` 则直接把 `b` 接到 `a` 后面（原地修改），两者效果相似但内存用法不同。
:::

:::exam[🏆 大测：第 7 章]
**1. `a = [3, 1, 2]`，`sorted(a)` 的结果是？**
- [x] `[1, 2, 3]`
- [ ] `[3, 2, 1]`
- [ ] 无返回值

**2. `[1, 2, 3] + [4]` 的结果是？**
- [x] `[1, 2, 3, 4]`
- [ ] `[5]`
- [ ] `[1, 2, 3, [4]]`

**3. `len("hello")` 与 `len(["hello"])` 分别是？**
- [x] 5 和 1
- [ ] 1 和 5
- [ ] 5 和 5

**4. `d = {"a": 1, "b": 2}`，`list(d.keys())` 的结果是？**
- [x] `['a', 'b']`
- [ ] `[1, 2]`
- [ ] `['a', 1, 'b', 2]`

**5. 哪一行会出错？**
- [x] `{1, 2}[0]`
- [ ] `[1, 2][0]`
- [ ] `(1, 2)[0]`

**6. `t = (1, 2, 3)`，`t + (4,)` 的结果是？**
- [x] `(1, 2, 3, 4)`
- [ ] 出错，tuple 不可加
- [ ] `(1, 2, 3, (4,))`

**7. `s = {1, 2, 3}`，`s.add(2)` 之后 `len(s)` 是？**
- [x] 3
- [ ] 4
- [ ] 2

**8. `[x for x in range(4) if x % 2 == 0]` 的结果是？**
- [x] `[0, 2]`
- [ ] `[2]`
- [ ] `[0, 2, 4]`

**9. `a = [1, 2]`；`b = a`；`b += [3]` 后 `a` 是？**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] 错误

**10. `d = {}`，`d.get("x")` 的结果是？**
- [x] None
- [ ] 0
- [ ] KeyError

**11. 哪一种数据结构「不能」用索引取值？**
- [x] set
- [ ] list
- [ ] tuple

**12. `len(set([1, 1, 2, 3, 3]))` 的结果是？**
- [x] 3
- [ ] 5
- [ ] 2
:::
