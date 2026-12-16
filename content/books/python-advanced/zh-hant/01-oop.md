---
title: 類別與物件：把資料和行為綁在一起
order: 1
level: 3
minutes: 28
summary: 用 class 建立自己的型別：屬性、方法、封裝、繼承、特殊方法、dataclass，最後做一個圖書管理系統。
---

:::note[📌 本章重點]
當程式越來越大，把「相關的資料」和「操作這些資料的函式」綁在一起會更好維護。這就是物件導向（OOP）。這一章從類別的基本語法，一路學到繼承、特殊方法、dataclass 與小型專案。
:::

## 1-1 從類別到物件

**類別（class）** 是一張設計圖；**物件（object，或稱實例 instance）** 是照著設計圖做出來的實體。

```python
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def summary(self):
        return f"《{self.title}》共 {self.pages} 頁"

book = Book("Python 入門", 320)
print(book.title)      # Python 入門
print(book.summary())  # 《Python 入門》共 320 頁
```

幾個關鍵字：

- `class Book:` 定義一個叫做 `Book` 的類別。
- `__init__` 是**建構子**：每次建立物件時自動執行，用來設定初始的**屬性（attribute）**。
- `self` 代表「這個物件自己」。`self.title = title` 的意思是：把這個物件的 `title` 屬性設成傳進來的 `title`。
- `def summary(self):` 是**方法（method）**：屬於類別的函式。

你可以建立很多個物件，每個都有自己的資料：

```python
b1 = Book("Python 入門", 320)
b2 = Book("演算法入門", 280)
print(b1.title, b2.title)
```

:::tip[💡 小技巧]
屬性的名稱盡量和 `__init__` 的參數一樣，例如 `self.name = name`。這樣讀程式的人一眼就懂。
:::

:::warning[⚠️ 常見錯誤]
忘記寫 `self`：`def summary():` 會出錯（`TypeError: summary() takes 0 positional arguments but 1 was given`；Python 3.10+ 的訊息會帶類別名稱，例如 `Book.summary() takes 0 positional arguments but 1 was given`）。方法的第一個參數通常是 `self`（`@classmethod` 的第一個參數是類別 `cls`，`@staticmethod` 則沒有自動傳入的參數）。
:::

:::example[📝 例題 1：建立一個座標點]
**題目**：寫一個 `Point` 類別，有 `x`、`y` 兩個屬性，以及一個回傳 `(x, y)` 字串的方法。

**步驟**：

1. 定義 `__init__(self, x, y)` 儲存座標。
2. 定義 `show(self)` 回傳字串。
3. 建立物件並呼叫。

**解答**：

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def show(self):
        return f"({self.x}, {self.y})"

p = Point(3, 4)
print(p.show())   # (3, 4)
```
:::

:::example[📝 例題 2：學生與及格判斷]
**題目**：寫一個 `Student` 類別，有 `name`、`score` 兩個屬性，以及 `is_pass()` 方法（分數 60 以上回傳 `True`）。建立兩位學生並印出結果。

**步驟**：

1. `__init__` 儲存 `name` 與 `score`。
2. `is_pass(self)` 回傳 `self.score >= 60`。
3. 建立兩個物件，呼叫方法。

**解答**：

```python
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score

    def is_pass(self):
        return self.score >= 60

s1 = Student("小明", 85)
s2 = Student("小美", 45)
print(s1.name, s1.is_pass())   # 小明 True
print(s2.name, s2.is_pass())   # 小美 False
```
:::

:::quiz[🧠 小測 1-1]
**1. `self` 代表什麼？**
- [x] 目前這個物件自己
- [ ] 類別的名稱
- [ ] 上一行的變數

**2. `__init__` 什麼時候執行？**
- [x] 每次建立新物件時
- [ ] 只有在呼叫 `print` 時
- [ ] 程式結束時

**3. 一個類別可以建立幾個物件？**
- [x] 想建幾個就建幾個
- [ ] 只能一個
- [ ] 最多兩個

**4. `b = Book("Python 入門", 320)` 中的 `b` 是？**
- [x] `Book` 類別的實例（物件）
- [ ] 一個方法
- [ ] 一個屬性
:::

## 1-2 封裝、繼承與特殊方法

### 繼承（inheritance）

讓一個新類別「沿用」另一個類別的屬性與方法：

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb
```

- `EBook` 是 `Book` 的**子類別**，`Book` 是**父類別**。
- `super().__init__(...)` 呼叫父類別的建構子。

### 特殊方法（dunder methods）

以雙底線包住的方法是 Python 的「魔法方法」，讓你的物件能使用內建語法：

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

print(Point(1, 2))                 # Point(1, 2)
print(Point(1, 2) == Point(1, 2))  # True
```

- `__repr__`：給開發者看的字串表示，用於 `repr()`、互動模式與除錯；`print()` 會優先使用 `__str__`，沒有定義 `__str__` 時才退回使用 `__repr__`（所以上例 `print(Point(1, 2))` 印出 `Point(1, 2)`）。
- `__eq__`：定義 `==` 的行為。

### 封裝與 `@property`

在 Python 中，「私有」屬性慣例上以一個底線開頭（`self._balance`）。想安全地讀寫，可以用 `@property`：

```python
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance
```

:::tip[💡 小技巧]
如果一個類別只是用來裝資料（例如 `Point(x, y)`），可以先用 `@dataclass`：

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int
```

它會自動幫你產生 `__init__`、`__repr__` 和 `__eq__`。
:::

:::warning[⚠️ 常見錯誤]
在子類別的 `__init__` 裡忘記呼叫 `super().__init__(...)`，父類別的屬性就不會初始化，之後用到會出現 `AttributeError`。
:::

:::example[📝 例題 1：銀行帳戶]
**題目**：建立 `Account` 類別，有 `deposit(amount)` 和 `withdraw(amount)` 方法；餘額不足時不要扣款。

**步驟**：

1. `__init__` 設定 `self._balance = 0`。
2. `deposit` 把金額加到餘額。
3. `withdraw` 先檢查餘額夠不夠。

**解答**：

```python
class Account:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            print("餘額不足")
            return
        self._balance -= amount

a = Account()
a.deposit(100)
a.withdraw(30)
print(a._balance)   # 70
```
:::

:::example[📝 例題 2：電子書]
**題目**：`Book` 有 `title`、`pages`。寫一個子類別 `EBook(Book)` 加上 `size_mb` 屬性，並覆寫 `summary()` 加上檔案大小。

**步驟**：

1. `EBook.__init__` 先呼叫 `super().__init__(title, pages)`。
2. 再設定 `self.size_mb = size_mb`。
3. 覆寫 `summary()`：用 `super().summary()` 加上檔案大小。

**解答**：

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb

    def summary(self):
        return f"{super().summary()}（{self.size_mb} MB）"

e = EBook("Python 入門", 320, 5.2)
print(e.summary())   # 《Python 入門》共 320 頁（5.2 MB）
```
:::

:::try[🧪 試試看]
替 `Book` 加上 `__repr__`，讓 `print(book)` 輸出像 `Book('Python 入門', 320)` 的內容。
:::

:::quiz[🧠 小測 1-2]
**1. `class EBook(Book):` 表示什麼？**
- [x] EBook 繼承 Book
- [ ] Book 繼承 EBook
- [ ] EBook 和 Book 無關

**2. 哪個方法可以定義 `==` 的行為？**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`

**3. 子類別的 `__init__` 要呼叫父類別的建構子，該寫？**
- [x] `super().__init__(...)`
- [ ] `self.__init__(...)`
- [ ] `parent().__init__(...)`

**4. 以一個底線開頭的屬性（如 `self._balance`）是什麼意思？**
- [x] 照慣例表示「內部使用」，請外部不要直接改
- [ ] Python 會禁止外部存取
- [ ] 一定是常數
:::

## 1-3 更多特殊方法與運算子重載

上一節看過 `__repr__` 與 `__eq__`。Python 的許多運算子與內建函式都對應到特殊方法（dunder methods），常見的如下：

| 你寫的 | Python 呼叫的 |
| --- | --- |
| `print(obj)` | `obj.__str__()` 或 `obj.__repr__()` |
| `len(obj)` | `obj.__len__()` |
| `a + b` | `a.__add__(b)` |
| `a == b` | `a.__eq__(b)` |
| `a < b` | `a.__lt__(b)` |
| `obj[i]` | `obj.__getitem__(i)` |
| `x in obj` | `obj.__contains__(x)` |
| `with obj:` | `obj.__enter__()`、`obj.__exit__()` |

### `__str__` 與 `__repr__`

- `__repr__`：給**開發者**看的，通常在互動模式、除錯時顯示。
- `__str__`：給**使用者**看的，`print()`、`str()` 會優先使用它。

```python
class Book:
    def __init__(self, title):
        self.title = title

    def __repr__(self):
        return f"Book({self.title!r})"

    def __str__(self):
        return f"《{self.title}》"

b = Book("Python 入門")
print(b)          # 《Python 入門》  ← 用 __str__
print(repr(b))    # Book('Python 入門') ← 用 __repr__
```

### 運算子重載：讓 `+` 有意義

```python
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __len__(self):
        return 2

    def __getitem__(self, index):
        return (self.x, self.y)[index]

v1 = Vector(1, 2)
v2 = Vector(3, 4)
print(v1 + v2)        # Vector(4, 6)
print(len(v1))        # 2
print(v1[0], v1[1])   # 1 2
```

:::tip[💡 小技巧]
`repr()` 的輸出盡量寫成「看起來就像合法的 Python 程式碼」——例如 `Vector(1, 2)`。這樣除錯時特別好用。
:::

:::warning[⚠️ 常見錯誤]
`__repr__`、`__add__` 等方法一定要 `return` 一個值，不能只 `print`。`__len__` 必須回傳非負整數，否則會出錯。
:::

:::example[📝 例題 1：金錢相加]
**題目**：寫一個 `Money` 類別（有 `amount` 屬性），支援 `+`（相加）與 `==`（比較金額）。

**步驟**：

1. 定義 `__init__` 存 `amount`。
2. 定義 `__add__`：回傳新的 `Money(self.amount + other.amount)`。
3. 定義 `__eq__` 比較金額。
4. 定義 `__repr__` 方便印出。

**解答**：

```python
class Money:
    def __init__(self, amount):
        self.amount = amount

    def __add__(self, other):
        return Money(self.amount + other.amount)

    def __eq__(self, other):
        return self.amount == other.amount

    def __repr__(self):
        return f"Money({self.amount})"

print(Money(100) + Money(50))     # Money(150)
print(Money(100) == Money(100))   # True
```
:::

:::example[📝 例題 2：可索引的書櫃]
**題目**：寫一個 `Shelf` 類別，裡面放一個 list；支援 `len(shelf)` 和 `shelf[0]`。

**步驟**：

1. `__init__` 存 `self.books`。
2. `__len__` 回傳 `len(self.books)`。
3. `__getitem__` 回傳 `self.books[index]`。

**解答**：

```python
class Shelf:
    def __init__(self, books):
        self.books = books

    def __len__(self):
        return len(self.books)

    def __getitem__(self, index):
        return self.books[index]

s = Shelf(["A", "B", "C"])
print(len(s))     # 3
print(s[1])       # B
```
:::

:::try[🧪 試試看]
替 `Vector` 加上 `__eq__`，讓 `Vector(1, 2) == Vector(1, 2)` 得到 `True`。
:::

:::quiz[🧠 小測 1-3]
**1. `len(obj)` 會呼叫哪個特殊方法？**
- [x] `__len__`
- [ ] `__size__`
- [ ] `__count__`

**2. `a + b` 會呼叫 `a` 的哪個方法？**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__sum__`

**3. `print(obj)` 優先使用哪個方法？**
- [x] `__str__`
- [ ] `__repr__`
- [ ] `__print__`

**4. `obj[i]` 會呼叫哪個方法？**
- [x] `__getitem__`
- [ ] `__index__`
- [ ] `__get__`
:::

## 1-4 類別變數、staticmethod / classmethod 與 dataclass

### 類別變數與實例變數

- **實例變數**：每個物件自己一份（在 `__init__` 裡用 `self.xxx` 設定）。
- **類別變數**：所有物件共用一份（直接寫在類別裡）。

```python
class Dog:
    species = "Canis familiaris"     # 類別變數

    def __init__(self, name):
        self.name = name             # 實例變數

    @classmethod
    def from_dict(cls, data):        # 用類別當第一個參數
        return cls(data["name"])

    @staticmethod
    def bark():                      # 不需要 self，也不需要 cls
        return "Woof!"

d = Dog("小黑")
print(d.name, d.species)          # 小黑 Canis familiaris
print(Dog.bark())                 # Woof!
d2 = Dog.from_dict({"name": "小白"})
print(d2.name)                    # 小白
```

### classmethod vs staticmethod

| 寫法 | 第一個參數 | 用途 |
| --- | --- | --- |
| 一般方法 | `self` | 操作這個物件 |
| `@classmethod` | `cls`（類別本身） | 建立物件的替代方式（factory） |
| `@staticmethod` | 沒有 | 跟類別有關、但不需要物件資料的工具函式 |

### dataclass：自動產生常見方法

```python
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    score: int = 0

s = Student("小明", 85)
print(s)          # Student(name='小明', score=85)
print(s == Student("小明", 85))   # True
```

- 自動產生 `__init__`、`__repr__`、`__eq__`。
- 欄位後面可以給預設值。
- `@dataclass(frozen=True)` 可以讓物件變成不可修改（像 tuple 一樣）。

:::tip[💡 小技巧]
「只是要裝資料」的類別就用 `@dataclass`；「有行為、有邏輯」的類別才自己寫 class。這樣程式碼少一半。
:::

:::warning[⚠️ 常見錯誤]
把可變的預設值放進 dataclass 欄位（例如 `items: list = []`）會出錯，要改用 `field(default_factory=list)`。
:::

:::example[📝 例題 1：用 dataclass 表示一本書]
**題目**：用 `@dataclass` 定義 `Book`，欄位有 `title`（字串）、`pages`（整數）、`author`（預設值 `"佚名"`）。建立一本書並印出來。

**步驟**：

1. `from dataclasses import dataclass`。
2. 在類別上寫 `@dataclass`。
3. 寫欄位的名稱與型別。
4. 建立物件並 `print`。

**解答**：

```python
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    pages: int
    author: str = "佚名"

b = Book("Python 入門", 320, "位元書房")
print(b)   # Book(title='Python 入門', pages=320, author='位元書房')
```
:::

:::example[📝 例題 2：用 classmethod 建立物件]
**題目**：`Person` 有 `name`、`age`。加一個 `from_birth_year(cls, name, birth_year)` 的 classmethod，用今年 2026 年算出年齡。

**步驟**：

1. 定義 `@classmethod`。
2. 第一個參數是 `cls`。
3. 算出 `2026 - birth_year` 並 `return cls(name, age)`。

**解答**：

```python
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    @classmethod
    def from_birth_year(cls, name, birth_year):
        return cls(name, 2026 - birth_year)

p = Person.from_birth_year("小明", 2010)
print(p.name, p.age)     # 小明 16
```
:::

:::try[🧪 試試看]
把 `Student` dataclass 改成 `@dataclass(frozen=True)`，試著修改 `s.score = 100`，觀察會發生什麼事。
:::

:::quiz[🧠 小測 1-4]
**1. 類別變數和實例變數的差別是？**
- [x] 類別變數所有物件共用；實例變數每個物件各有一份
- [ ] 完全一樣
- [ ] 類別變數不能修改

**2. `@classmethod` 的第一個參數是？**
- [x] `cls`
- [ ] `self`
- [ ] `static`

**3. `@dataclass` 會自動產生哪些方法？**
- [x] `__init__`、`__repr__`、`__eq__`
- [ ] `__add__`、`__len__`
- [ ] 只有 `__init__`

**4. 哪一種方法不需要 `self` 也不需要 `cls`？**
- [x] `@staticmethod`
- [ ] `@classmethod`
- [ ] 一般方法
:::

## 1-5 綜合演練：圖書管理系統

把這一章所學內容全部用上，寫一個小小的圖書管理系統：

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author

    def __repr__(self):
        return f"Book({self.title!r}, {self.author!r})"


class Library:
    def __init__(self):
        self.books = []

    def add(self, book):
        self.books.append(book)

    def find(self, keyword):
        return [b for b in self.books if keyword in b.title]

    def __len__(self):
        return len(self.books)

    def __getitem__(self, index):
        return self.books[index]


lib = Library()
lib.add(Book("Python 入門", "位元書房"))
lib.add(Book("演算法入門", "位元書房"))

print(len(lib))             # 2
print(lib[0].title)         # Python 入門
print(lib.find("Python"))   # [Book('Python 入門', '位元書房')]
```

這個小系統用了：`__init__`、方法、`__repr__`、`__len__`、`__getitem__`、以及「一個類別裡面放另一個類別的物件」的組合。

:::tip[💡 小技巧]
設計類別時，先問「這個物件有什麼資料？會做什麼事？」資料變成屬性，動作變成方法。不要為了用 OOP 而用 OOP。
:::

:::example[📝 例題 1：加上借書功能]
**題目**：替 `Book` 加上 `borrowed` 屬性（預設 `False`）；替 `Library` 加上 `borrow(title)` 方法，找到書就借出（`borrowed = True`）並回傳 `True`，找不到回傳 `False`。

**步驟**：

1. `Book.__init__` 加 `self.borrowed = False`。
2. `Library.borrow` 走訪 `self.books`。
3. 找到標題相同的書 → 設 `b.borrowed = True`，回傳 `True`。
4. 都沒有找到 → 回傳 `False`。

**解答**：

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.borrowed = False

class Library:
    # ...略（同上面的 __init__、add）...

    def borrow(self, title):
        for b in self.books:
            if b.title == title:
                b.borrowed = True
                return True
        return False
```
:::

:::example[📝 例題 2：統計作者的書]
**題目**：替 `Library` 加一個 `count_by_author()` 方法，回傳「作者 → 書的數量」的字典。

**步驟**：

1. 準備空字典 `counts = {}`。
2. 走訪 `self.books`，用 `counts.get(b.author, 0) + 1` 計數。
3. 回傳字典。

**解答**：

```python
def count_by_author(self):
    counts = {}
    for b in self.books:
        counts[b.author] = counts.get(b.author, 0) + 1
    return counts

# lib.count_by_author() → {'位元書房': 2}
```
:::

:::try[🧪 試試看]
替 `Library` 寫一個 `__contains__` 方法，讓 `"Python" in lib` 可以檢查書名是否包含這段文字。
:::

:::challenge[🔥 挑戰題]
寫一個 `Vector` 類別，支援向量相加（`__add__`）、長度（`__len__`）與相等比較（`__eq__`），再加一個 `__mul__` 支援「向量 × 數字」的純量乘法。
:::

:::key[🔑 名詞卡]
**類別**：設計圖。**物件／實例**：照設計圖做出來的實體。**屬性**：物件裡的資料。**方法**：物件裡的操作。**繼承**：沿用另一個類別。**`__repr__`、`__eq__`、`__len__`**：讓物件支援 `print`、`==`、`len()`。**類別變數**：所有物件共用。**`@classmethod` / `@staticmethod`**：類別層級的方法。**dataclass**：自動產生 `__init__`、`__repr__`、`__eq__` 的類別。
:::

:::quiz[🧠 小測 1-5]
**1. `Library` 裡面放 `self.books = []`，這是什麼關係？**
- [x] Library 物件「包含」Book 物件（組合）
- [ ] 繼承
- [ ] 多型

**2. `__getitem__` 讓物件可以做什麼？**
- [x] 用 `obj[i]` 取值
- [ ] 用 `len(obj)` 取長度
- [ ] 用 `print(obj)` 印出

**3. `Library.add()` 裡面 `self.books.append(book)` 是在做什麼？**
- [x] 把一本書加進這個圖書館的清單
- [ ] 建立新的 Library
- [ ] 刪除一本書
:::

:::tip[💡 小技巧]
兩個物件要能比大小，不必自己寫 `__lt__`、`__le__` 等一整套——在類別前加 `@functools.total_ordering`，再實作 `__eq__` 和 `__lt__` 就好。
:::

:::exam[🏆 大測：第 1 章]
**1. 建立物件的正確寫法是？（`Book` 的建構子需要 `title` 與 `pages` 兩個參數）**
- [x] `b = Book("Python 入門", 320)`
- [ ] `b = Book.new("Python 入門", 320)`
- [ ] `b = new Book("Python 入門", 320)`

**2. `self.title = title` 的作用是？**
- [x] 設定這個物件的 title 屬性
- [ ] 設定類別的變數
- [ ] 印出 title

**3. 方法的第一個參數通常是？**
- [x] `self`
- [ ] `this`
- [ ] `object`

**4. `super().__init__(...)` 用來？**
- [x] 呼叫父類別的建構子
- [ ] 建立新物件
- [ ] 刪除物件

**5. `__repr__` 回傳的內容主要會被誰使用？**
- [x] `repr()`、互動模式與除錯時顯示物件（`print()` 優先使用 `__str__`）
- [ ] 計算機
- [ ] 只有 `==` 會用

**6. 哪一個寫法正確地讓 `Point(1, 2) == Point(1, 2)` 得到 True？**
- [x] 定義 `__eq__` 比較座標
- [ ] 定義 `__init__`
- [ ] 定義 `__repr__`

**7. `len(obj)` 會呼叫哪個方法？**
- [x] `__len__`
- [ ] `__getitem__`
- [ ] `__str__`

**8. `obj + other` 會呼叫 `obj` 的哪個方法？**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__concat__`

**9. `@staticmethod` 定義的方法？**
- [x] 不需要 `self` 也不需要 `cls`
- [ ] 一定要有 `self`
- [ ] 一定要有 `cls`

**10. `@dataclass` 不會自動產生哪個方法？**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**11. 子類別想呼叫父類別的方法，要用？**
- [x] `super()`
- [ ] `parent()`
- [ ] `base()`

**12. 以下哪一個是「類別變數」？**
- [x] 寫在類別裡、所有物件共用
- [ ] 寫在 `__init__` 裡、用 `self` 設定
- [ ] 寫在函式裡的區域變數
:::
