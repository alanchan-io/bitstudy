---
title: 型別註記、dataclass 與 Enum
order: 3
level: 3
minutes: 22
summary: 用型別註記讓程式自己說明資料的樣貌；用 dataclass 少寫樣板程式碼；用 Enum 與 NamedTuple 表達有限選項與結構化資料。
---

:::note[📌 本章重點]
Python 是動態型別語言，但「不檢查型別」不等於「不能寫清楚型別」。這一章教你用**型別註記（type hints）**當作活的文件、用 **`@dataclass`** 自動產生常見方法、用 **`Enum`** 表示一組固定的值，並認識 `Protocol` 與泛型。
:::

## 3-1 型別註記入門

**型別註記**是在程式碼裡標明「這個參數／回傳值是甚麼型別」。Python 執行時**不會**因為你寫錯型別而報錯，但它能讓編輯器、`mypy` 等工具幫你檢查。

```python
def greet(name: str) -> str:
    return f"你好，{name}！"
```

- `name: str`：參數 `name` 是字串。
- `-> str`：這個函式回傳字串。

### 變數的註記

```python
age: int = 15
price: float = 29.9
names: list[str] = ["小明", "小美"]
scores: dict[str, int] = {"國文": 85, "數學": 92}
point: tuple[int, int] = (3, 4)
```

| 寫法 | 意思 |
| --- | --- |
| `list[int]` | 整數的 list |
| `dict[str, int]` | 鍵是字串、值是整數的 dict |
| `tuple[int, str]` | 第一個是 int、第二個是 str 的 tuple |
| `set[str]` | 字串的 set |

### 可以是 None：Optional 與 `| None`

```python
def find_user(user_id: int) -> str | None:
    if user_id == 1:
        return "小明"
    return None
```

`str | None` 表示「字串或 None」。這種寫法需要 Python 3.10+；舊寫法是 `Optional[str]`（要 `from typing import Optional`），在 Python 3.9 也可用 `from __future__ import annotations` 讓註記延後求值。

### 函式也可以當型別：Callable

```python
from typing import Callable

def apply(func: Callable[[int], int], value: int) -> int:
    return func(value)

print(apply(lambda x: x * 2, 5))   # 10
```

`Callable[[int], int]` 表示「接收一個 int、回傳 int 的函式」。

### 用 mypy 檢查

```text
python -m pip install mypy
mypy app.py
```

```python
def add(a: int, b: int) -> int:
    return a + b

add("3", 4)      # mypy 會說：Argument 1 has incompatible type "str"
```

:::tip[💡 小技巧]
不用一次幫所有程式加註記。先從「公開的函式」開始：參數與回傳值標上型別，就是最好的文件。
:::

:::warning[⚠️ 常見錯誤]
型別註記**不會**在執行時強制檢查：`add("3", 4)` 照樣能執行，但會在 `a + b` 那一行拋出 `TypeError`（字串和整數不能相加）。型別註記只是給檢查工具的提示，要真的檢查請用 mypy／pyright，或在函式裡自己驗證。
:::

:::example[📝 例題 1：加上型別註記]
**題目**：替下面的函式加上型別註記：

```python
def average(scores):
    return sum(scores) / len(scores)
```

**步驟**：

1. `scores` 是整數的 list → `list[int]`。
2. 回傳值是除法結果 → `float`。

**解答**：

```python
def average(scores: list[int]) -> float:
    return sum(scores) / len(scores)
```
:::

:::example[📝 例題 2：可能回傳 None]
**題目**：寫一個 `first_or_none(items: list[int]) -> int | None`：清單不是空的就回傳第一個，否則回傳 `None`。

**步驟**：

1. `if items:` → `return items[0]`。
2. 否則 `return None`。
3. 回傳型別寫 `int | None`。

**解答**：

```python
def first_or_none(items: list[int]) -> int | None:
    if items:
        return items[0]
    return None

print(first_or_none([3, 4]))   # 3
print(first_or_none([]))       # None
```
:::

:::try[🧪 試試看]
把 `def double(x): return x * 2` 加上型別註記，再用 mypy 檢查查看。
:::

:::quiz[🧠 小測 3-1]
**1. `def f(x: int) -> str:` 表示？**
- [x] 參數是 int，回傳值是 str
- [ ] 參數是 str，回傳值是 int
- [ ] 一定要傳兩個參數

**2. `list[int]` 表示什麼？**
- [x] 一個裡面放整數的 list
- [ ] 一個整數
- [ ] 一定要有 5 個元素

**3. `str | None` 的意思是？**
- [x] 可能是字串，也可能是 None
- [ ] 字串加上 None
- [ ] 只能是 None

**4. 哪個工具可以靜態檢查型別註記？**
- [x] mypy
- [ ] pip
- [ ] venv
:::

## 3-2 dataclass 深入

`@dataclass` 會根據你寫的欄位，自動產生 `__init__`、`__repr__`、`__eq__`：

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

p = Point(3, 4)
print(p)               # Point(x=3, y=4)
print(p == Point(3, 4))   # True
```

### 預設值與 field

```python
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    score: int = 0
    tags: list[str] = field(default_factory=list)   # 可變的預設值
```

⚠️ 可變的預設值（list、dict）不能用 `tags: list[str] = []`，要用 `field(default_factory=list)` 才會「每個物件各自一份」。

### frozen：不可修改

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
p.x = 5         # ❌ FrozenInstanceError
```

### order：可以比大小

```python
@dataclass(order=True)
class Score:
    name: str
    value: int

print(sorted([Score("小美", 80), Score("小明", 95)]))
# 先比 name（宣告在前）：'小明' < '小美'
# [Score(name='小明', value=95), Score(name='小美', value=80)]
```

### `__post_init__`：初始化後再做點事

```python
@dataclass
class Circle:
    radius: float
    area: float = 0.0

    def __post_init__(self):
        self.area = 3.14159 * self.radius ** 2
```

### asdict 與 replace

```python
from dataclasses import asdict, replace

p = Point(1, 2)
print(asdict(p))                # {'x': 1, 'y': 2}
p2 = replace(p, x=10)
print(p2)                       # Point(x=10, y=2)
```

:::tip[💡 小技巧]
「資料類別」用 `@dataclass`；「行為很多的類別」才自己寫 class。`frozen=True` 很適合當作字典的鍵或常數。
:::

:::warning[⚠️ 常見錯誤]
`@dataclass` 的欄位順序會影響 `__init__`：有預設值的欄位一定要放在沒有預設值的欄位**後面**。
:::

:::example[📝 例題 1：用 dataclass 表示一本書]
**題目**：用 `@dataclass` 定義 `Book`：`title: str`、`pages: int`、`tags: list[str]`（預設空清單）。建立兩本書，印出來並比較。

**步驟**：

1. `from dataclasses import dataclass, field`。
2. 欄位寫上型別；`tags` 用 `field(default_factory=list)`。
3. 建立兩個物件並印出、比較。

**解答**：

```python
from dataclasses import dataclass, field

@dataclass
class Book:
    title: str
    pages: int
    tags: list[str] = field(default_factory=list)

b1 = Book("Python 進階", 300)
b2 = Book("Python 進階", 300)
print(b1)            # Book(title='Python 進階', pages=300, tags=[])
print(b1 == b2)      # True
```
:::

:::example[📝 例題 2：不可變的座標]
**題目**：定義 `frozen=True` 的 `Point(x, y)`，試著修改 `p.x` 會發生什麼事？

**步驟**：

1. 在 `@dataclass(frozen=True)` 上加參數。
2. 建立 `p = Point(1, 2)`。
3. 執行 `p.x = 5` → 拋出 `FrozenInstanceError`。

**解答**：

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
# p.x = 5    # dataclasses.FrozenInstanceError
```
:::

:::try[🧪 試試看]
把 `Student` 的 `tags` 從 `field(default_factory=list)` 改成 `= []`，執行並觀察會出現什麼錯誤。
:::

:::quiz[🧠 小測 3-2]
**1. `@dataclass` 會自動產生哪三個方法？**
- [x] `__init__`、`__repr__`、`__eq__`
- [ ] `__add__`、`__len__`、`__iter__`
- [ ] 只有 `__init__`

**2. 可變的預設值（list）要怎麼寫？**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= list`

**3. `@dataclass(frozen=True)` 的物件可以修改屬性嗎？**
- [x] 不行，會拋出例外
- [ ] 可以
- [ ] 只能改一次

**4. `asdict(p)` 回傳什麼？**
- [x] 把 dataclass 轉成 dict
- [ ] 複製物件
- [ ] 排序所有欄位
:::

## 3-3 Enum、NamedTuple 與 Literal

### Enum：固定的選項

```python
from enum import Enum, auto

class Color(Enum):
    RED = "red"
    GREEN = "green"
    BLUE = "blue"

print(Color.RED)           # Color.RED
print(Color.RED.value)     # red
print(Color.RED.name)      # RED
print(Color("red"))        # Color.RED
```

- 用 `Color.RED` 而不是隨便寫 `"red"`，拼錯編輯器會馬上提醒。
- `for c in Color:` 可以走訪所有選項。
- `auto()` 讓 Python 自動給值：`RED = auto()`。

### NamedTuple：有名字的 tuple

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

p = Point(3, 4)
print(p.x, p.y)       # 3 4
print(p[0])           # 3 ← 仍然可以像 tuple 一樣用索引
```

NamedTuple 不可變，適合當作輕量的小資料結構。

### Literal：限定幾個值

```python
from typing import Literal

def move(direction: Literal["up", "down", "left", "right"]) -> None:
    print("往", direction, "走")

move("up")        # ✅
move("north")     # mypy 會說型別不符
```

:::tip[💡 小技巧]
`Enum` 適合「一組固定選項」；`Literal` 適合「只想在型別註記裡限定幾個字串」；`NamedTuple` 適合「不想寫 class 又想有欄位名稱」。
:::

:::warning[⚠️ 常見錯誤]
`Color.RED == "red"` 的結果是 `False`！要比較請用 `Color.RED.value == "red"` 或 `Color("red")`。
:::

:::example[📝 例題 1：用 Enum 表示狀態]
**題目**：定義 `Status` 列舉：`TODO`、`DOING`、`DONE`。寫一個 `describe(status)` 印出中文說明。

**步驟**：

1. `class Status(Enum)` 定義三個值。
2. `if status == Status.TODO: ...`。
3. 呼叫三個不同的狀態測試。

**解答**：

```python
from enum import Enum

class Status(Enum):
    TODO = "todo"
    DOING = "doing"
    DONE = "done"

def describe(status: Status) -> str:
    if status == Status.TODO:
        return "待辦"
    if status == Status.DOING:
        return "進行中"
    return "完成"

print(describe(Status.DOING))    # 進行中
```
:::

:::example[📝 例題 2：NamedTuple 計算距離]
**題目**：用 `NamedTuple` 定義 `Point(x: int, y: int)`，寫一個 `distance(a, b)` 回傳兩點的距離（不需開根號，回傳平方距離）。

**步驟**：

1. 定義 `class Point(NamedTuple): x: int; y: int`。
2. `(a.x - b.x) ** 2 + (a.y - b.y) ** 2`。

**解答**：

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

def squared_distance(a: Point, b: Point) -> int:
    return (a.x - b.x) ** 2 + (a.y - b.y) ** 2

print(squared_distance(Point(0, 0), Point(3, 4)))   # 25
```
:::

:::try[🧪 試試看]
定義 `Color` Enum 並用 `for c in Color: print(c.name, c.value)` 走訪所有選項。
:::

:::quiz[🧠 小測 3-3]
**1. `Color.RED.value` 回傳什麼？**
- [x] `RED` 對應的值（例如 `"red"`）
- [ ] 名稱 `"RED"`
- [ ] 0

**2. `NamedTuple` 和一般 `tuple` 的關係是？**
- [x] 可以用欄位名稱，也可以用索引
- [ ] 完全無關
- [ ] NamedTuple 可以修改

**3. `Literal["up", "down"]` 的用途？**
- [x] 在型別註記裡限定只能是這兩個字串
- [ ] 建立字串清單
- [ ] 定義列舉類別
:::

## 3-4 Protocol 與泛型簡介

### Protocol：鴨子型別的型別檢查

Python 有句名言：「如果它走起來像鴨子、叫起來像鴨子，那它就是鴨子。」`Protocol` 讓型別檢查器也懂這件事：

```python
from typing import Protocol

class HasArea(Protocol):
    def area(self) -> float: ...

def print_area(shape: HasArea) -> None:
    print(f"面積：{shape.area()}")

class Circle:
    def __init__(self, r: float):
        self.r = r
    def area(self) -> float:
        return 3.14159 * self.r ** 2

class Square:
    def __init__(self, side: float):
        self.side = side
    def area(self) -> float:
        return self.side ** 2

print_area(Circle(2))     # 面積：12.56636
print_area(Square(3))     # 面積：9
```

`Circle` 與 `Square` 都沒有繼承 `HasArea`，但只要它們有 `area()` 方法，type checker 就認為它們「符合」這個 Protocol。

### TypeVar：泛型函式

```python
from typing import TypeVar

T = TypeVar("T")

def first(items: list[T]) -> T:
    return items[0]

print(first([1, 2, 3]))       # 1
print(first(["a", "b"]))      # a
```

`T` 代表「某種型別」——呼叫時傳 `list[int]` 就回 `int`，傳 `list[str]` 就回 `str`。程式實際印出的是 `1` 和 `a`；型別檢查器則會由傳入的引數推得 `T` 分別是 `int` 和 `str`（靜態型別，不會印出來）。

### 一些實務建議

- Python 3.9+ 可以直接用小寫 `list[int]`、`dict[str, int]`，不必再從 `typing` 匯入 `List`、`Dict`。`X | None` 這種聯集寫法則需要 Python 3.10+（3.9 可搭配 `from __future__ import annotations` 或改用 `Optional`）。
- `from __future__ import annotations` 可以讓註記變成字串，避免循環匯入的問題。
- 大型專案可以用 `mypy --strict` 或 `pyright` 當作 CI 的一部分。

:::tip[💡 小技巧]
不確定該用抽象基底類別（ABC）還是 Protocol 時：**Protocol 不需要修改被檢查的類別**，對既有程式碼最友善。
:::

:::warning[⚠️ 常見錯誤]
`Protocol` 只影響「靜態型別檢查」，Python 在執行時**不會**驗證一個物件有沒有符合 Protocol。
:::

:::example[📝 例題 1：可印出的 Protocol]
**題目**：定義 `Printable` Protocol（有 `to_text(self) -> str`）；寫一個 `show(obj: Printable)` 印出 `obj.to_text()`。

**步驟**：

1. `class Printable(Protocol): def to_text(self) -> str: ...`。
2. `show(obj)` 裡 `print(obj.to_text())`。
3. 定義一個有 `to_text` 的 `Book` 類別測試。

**解答**：

```python
from typing import Protocol

class Printable(Protocol):
    def to_text(self) -> str: ...

def show(obj: Printable) -> None:
    print(obj.to_text())

class Book:
    def __init__(self, title: str):
        self.title = title
    def to_text(self) -> str:
        return f"《{self.title}》"

show(Book("Python 進階"))     # 《Python 進階》
```
:::

:::example[📝 例題 2：泛型的 last 函式]
**題目**：寫一個泛型函式 `last(items: list[T]) -> T | None`，回傳清單最後一個元素，空清單回傳 `None`。

**步驟**：

1. `T = TypeVar("T")`。
2. `if not items: return None`。
3. `return items[-1]`。

**解答**：

```python
from typing import TypeVar

T = TypeVar("T")

def last(items: list[T]) -> T | None:
    if not items:
        return None
    return items[-1]

print(last([1, 2, 3]))    # 3
print(last([]))           # None
```
:::

:::try[🧪 試試看]
用 `python -m mypy --strict` 檢查你的程式，觀察會出現哪些型別警告。
:::

:::challenge[🔥 挑戰題]
結合這一章的所有內容：用 `Enum` 定義 `Priority`（LOW／MEDIUM／HIGH）、用 `@dataclass` 定義 `Task`（title、priority、done 預設 False），寫一個 `TaskList` 類別加上 `add()` 與 `pending()` 方法，全部加上型別註記。
:::

:::key[🔑 名詞卡]
**型別註記**：`x: int`、`-> str`。**「或 None」**：`str | None`。**`Callable`**：函式的型別。**`dataclass`**：自動產生 `__init__` 等方法的類別。**`field(default_factory=...)`**：可變預設值。**`frozen=True`**：不可變的 dataclass。**`Enum`**：列舉。**`NamedTuple`**：有名字的 tuple。**`Protocol`**：結構化型別（鴨子型別）。**`TypeVar`**：泛型。
:::

:::quiz[🧠 小測 3-4]
**1. `Protocol` 的用途是？**
- [x] 定義「只要有這些方法就符合」的型別
- [ ] 加密資料
- [ ] 加速程式

**2. `T = TypeVar("T")` 用在哪裡？**
- [x] 泛型函式或類別的型別參數
- [ ] 全域變數
- [ ] 迴圈計數器

**3. Protocol 在執行時會檢查物件嗎？**
- [x] 不會，只給型別檢查器用
- [ ] 會，違反就拋錯
- [ ] 只有 `isinstance` 會用
:::

:::tip[💡 小技巧]
想把 dataclass 轉成字典，用 `dataclasses.asdict(obj)`；要複製一份稍作修改，用 `dataclasses.replace(obj, age=18)`。
:::

:::exam[🏆 大測：第 3 章]
**1. `def f(x: int) -> str:` 的功能是？**
- [x] 標註參數與回傳值的型別
- [ ] 強制 x 只能是 int
- [ ] 把 x 轉成 str

**2. `dict[str, int]` 的意思是？**
- [x] 鍵是 str、值是 int 的字典
- [ ] 兩個 str 的字典
- [ ] 長度為 2 的字典

**3. `int | None` 表示？**
- [x] 可能是 int 或 None
- [ ] 整數乘以 None
- [ ] 一定要是 int

**4. 哪個工具會根據型別註記給出警告？**
- [x] mypy
- [ ] pip
- [ ] logging

**5. `@dataclass` 不會自動產生哪個方法？**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**6. 可變的預設值要寫成？**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= None`

**7. `@dataclass(frozen=True)` 的效果是？**
- [x] 建立後不能修改屬性
- [ ] 不能比較
- [ ] 自動排序

**8. 想表示「一組固定選項（紅、綠、藍）」，最適合用？**
- [x] `Enum`
- [ ] `int`
- [ ] `list`

**9. `Color.RED == "red"` 的結果是？**
- [x] False
- [ ] True
- [ ] 錯誤

**10. 哪一個「不可變」又可以用欄位名稱存取？**
- [x] `NamedTuple`
- [ ] `list`
- [ ] `dict`

**11. `Literal["up", "down"]` 用在？**
- [x] 型別註記
- [ ] 執行時檢查
- [ ] 建立清單

**12. `Protocol` 對應哪個軟體設計概念？**
- [x] 鴨子型別
- [ ] 繼承
- [ ] 封裝
:::
