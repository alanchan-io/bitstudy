---
title: 類別與物件：把資料和行為綁在一起
order: 4
level: 3
minutes: 24
summary: 用 class 建立自己的型別：屬性、方法、封裝、繼承與特殊方法。
---

:::note[📌 本節重點]
當程式越來越大，把「相關的資料」和「操作這些資料的函式」綁在一起會更好維護。這就是物件導向（OOP）。
:::

## 4-1 從類別到物件

**類別（class）** 是一張設計圖；**物件（object，或稱實例 instance）** 是照著設計圖做出來的東西。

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
忘記寫 `self`：`def summary():` 會出錯（`TypeError: summary() takes 0 positional arguments but 1 was given`）。方法的第一個參數永遠是 `self`。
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

:::quiz[🧠 小測 4-1]
**1. `self` 代表什麼？**
- [x] 目前這個物件自己
- [ ] 類別的名稱
- [ ] 上一行的變數

**2. `__init__` 什麼時候執行？**
- [x] 每次建立新物件時
- [ ] 只有在呼叫 `print` 時
- [ ] 程式結束時
:::

## 4-2 封裝、繼承與特殊方法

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

- `__repr__`：給開發者看的字串表示，print 時就會用到。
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

:::example[📝 例題 2：銀行帳戶]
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

:::try[🧪 試試看]
替 `Book` 加上 `__repr__`，讓 `print(book)` 輸出像 `Book('Python 入門', 320)` 的內容。
:::

:::challenge[🔥 挑戰題]
寫一個 `Vector` 類別，支援向量相加（`__add__`）、長度（`__len__`）與相等比較（`__eq__`）。
:::

:::key[🔑 名詞卡]
**類別**：設計圖。**物件／實例**：照設計圖做出來的東西。**屬性**：物件裡的資料。**方法**：物件裡的操作。**繼承**：沿用另一個類別。**`__repr__`、`__eq__`**：讓物件支援 `print` 與 `==`。
:::

:::quiz[🧠 小測 4-2]
**1. `class EBook(Book):` 表示什麼？**
- [x] EBook 繼承 Book
- [ ] Book 繼承 EBook
- [ ] EBook 和 Book 無關

**2. 哪個方法可以定義 `==` 的行為？**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`
:::

:::exam[🏆 大測：第 4 章]
**1. 建立物件的正確寫法是？（`Book` 需要一個 `title` 參數）**
- [x] `b = Book("Python 入門")`
- [ ] `b = Book.new("Python 入門")`
- [ ] `b = new Book("Python 入門")`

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

**5. `__repr__` 回傳的東西會被誰使用？**
- [x] `print()`、除錯時顯示物件
- [ ] 計算機
- [ ] 只有 `==` 會用

**6. 哪一個寫法正確地讓 `Point(1, 2) == Point(1, 2)` 得到 True？**
- [x] 定義 `__eq__` 比較座標
- [ ] 定義 `__init__`
- [ ] 定義 `__repr__`
:::
