---
title: クラスとオブジェクト：データと振る舞いをひとつに
order: 1
level: 3
minutes: 28
summary: class で自分だけの型を作る：属性、メソッド、カプセル化、継承、特殊メソッド、dataclass。最後に図書管理システムを作ります。
---

:::note[📌 この節のポイント]
プログラムが大きくなるにつれて、「関係するデータ」と「それを操作する関数」をひとつにまとめると保守しやすくなります。これがオブジェクト指向（OOP）です。この章では、クラスの基本文法から始めて、継承、特殊メソッド、dataclass、そして小さなプロジェクトまで学びます。
:::

## 1-1 クラスからオブジェクトへ

**クラス（class）** は設計図です。**オブジェクト（object、またはインスタンス instance）** は、その設計図から作ったものです。

```python
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def summary(self):
        return f"『{self.title}』全 {self.pages} ページ"

book = Book("Python 入門", 320)
print(book.title)      # Python 入門
print(book.summary())  # 『Python 入門』全 320 ページ
```

いくつかキーワードを押さえておきましょう：

- `class Book:` は `Book` という名前のクラスを定義します。
- `__init__` は**コンストラクタ**：オブジェクトを作るときに自動で実行され、最初の**属性（attribute）** を設定します。
- `self` は「このオブジェクト自身」を表します。`self.title = title` は、このオブジェクトの `title` 属性に、渡された `title` を設定するという意味です。
- `def summary(self):` は**メソッド（method）**：クラスに属する関数です。

オブジェクトはいくつでも作れ、それぞれが自分のデータを持ちます：

```python
b1 = Book("Python 入門", 320)
b2 = Book("アルゴリズム入門", 280)
print(b1.title, b2.title)
```

:::tip[💡 小ワザ]
属性名はできるだけ `__init__` の引数名と同じにしましょう。たとえば `self.name = name`。そうすれば、読む人がひと目でわかります。
:::

:::warning[⚠️ よくある間違い]
`self` を書き忘れると、`def summary():` はエラーになります（`TypeError: summary() takes 0 positional arguments but 1 was given`。Python 3.10+ ではクラス名が付き、`Book.summary() takes 0 positional arguments but 1 was given` のようになります）。メソッドの第 1 引数はふつう `self` です（`@classmethod` の第 1 引数はクラス `cls`、`@staticmethod` には自動で渡される引数はありません）。
:::

:::example[📝 例題 1：座標点を作る]
**問題**：`x`、`y` の 2 つの属性と、`(x, y)` という文字列を返すメソッドを持つ `Point` クラスを書きましょう。

**手順**：

1. `__init__(self, x, y)` を定義して座標を保存する。
2. 文字列を返す `show(self)` を定義する。
3. オブジェクトを作って呼び出す。

**答え**：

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

:::example[📝 例題 2：生徒と合格判定]
**問題**：`name`、`score` の 2 つの属性と、`is_pass()` メソッド（60 点以上なら `True` を返す）を持つ `Student` クラスを書きましょう。2 人の生徒を作って結果を出力します。

**手順**：

1. `__init__` で `name` と `score` を保存する。
2. `is_pass(self)` が `self.score >= 60` を返すようにする。
3. 2 つのオブジェクトを作り、メソッドを呼び出す。

**答え**：

```python
class Student:
    def __init__(self, name, score):
        self.name = name
        self.score = score

    def is_pass(self):
        return self.score >= 60

s1 = Student("ミン", 85)
s2 = Student("メイ", 45)
print(s1.name, s1.is_pass())   # ミン True
print(s2.name, s2.is_pass())   # メイ False
```
:::

:::quiz[🧠 小テスト 1-1]
**1. `self` は何を表す？**
- [x] いまのオブジェクト自身
- [ ] クラスの名前
- [ ] 前の行の変数

**2. `__init__` はいつ実行される？**
- [x] 新しいオブジェクトを作るたびに
- [ ] `print` を呼んだときだけ
- [ ] プログラムが終わるとき

**3. 1 つのクラスからオブジェクトはいくつ作れる？**
- [x] 好きなだけ作れる
- [ ] 1 つだけ
- [ ] 最大 2 つ

**4. `b = Book("Python 入門", 320)` の `b` は？**
- [x] `Book` クラスのインスタンス（オブジェクト）
- [ ] 1 つのメソッド
- [ ] 1 つの属性
:::

## 1-2 カプセル化・継承・特殊メソッド

### 継承（inheritance）

新しいクラスが、別のクラスの属性とメソッドを「引き継ぐ」しくみです：

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb
```

- `EBook` は `Book` の**サブクラス**、`Book` は**スーパークラス**です。
- `super().__init__(...)` は親クラスのコンストラクタを呼び出します。

### 特殊メソッド（dunder methods）

前後に二重アンダースコアが付いたメソッドは Python の「マジックメソッド」です。オブジェクトが組み込みの構文を使えるようになります：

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

- `__repr__`：開発者向けの文字列表現で、`repr()`・対話モード・デバッグで使われます。`print()` は `__str__` を優先し、`__str__` が定義されていないときだけ `__repr__` にフォールバックします（上の例で `print(Point(1, 2))` が `Point(1, 2)` と出力されるのはこのためです）。
- `__eq__`：`==` の振る舞いを定義します。

### カプセル化と `@property`

Python では、「プライベート」な属性は慣習的にアンダースコア 1 つで始めます（`self._balance`）。安全に読み書きしたいときは `@property` を使います：

```python
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance
```

:::tip[💡 小ワザ]
データを入れるだけのクラス（たとえば `Point(x, y)`）なら、まず `@dataclass` を検討しましょう：

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int
```

`__init__`、`__repr__`、`__eq__` を自動で作ってくれます。
:::

:::warning[⚠️ よくある間違い]
サブクラスの `__init__` で `super().__init__(...)` を呼び忘れると、親クラスの属性が初期化されず、あとで `AttributeError` になります。
:::

:::example[📝 例題 1：銀行口座]
**問題**：`deposit(amount)` と `withdraw(amount)` を持つ `Account` クラスを作りましょう。残高が足りないときは引き出さないこと。

**手順**：

1. `__init__` で `self._balance = 0` を設定する。
2. `deposit` で残高に金額を足す。
3. `withdraw` で先に残高が足りるか確認する。

**答え**：

```python
class Account:
    def __init__(self):
        self._balance = 0

    def deposit(self, amount):
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            print("残高不足")
            return
        self._balance -= amount

a = Account()
a.deposit(100)
a.withdraw(30)
print(a._balance)   # 70
```
:::

:::example[📝 例題 2：電子書籍]
**問題**：`Book` には `title`、`pages` があります。`size_mb` 属性を加えたサブクラス `EBook(Book)` を書き、`summary()` を上書きしてファイルサイズも含めましょう。

**手順**：

1. `EBook.__init__` でまず `super().__init__(title, pages)` を呼ぶ。
2. 次に `self.size_mb = size_mb` を設定する。
3. `summary()` を上書きする：`super().summary()` にファイルサイズを加える。

**答え**：

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb

    def summary(self):
        return f"{super().summary()}（{self.size_mb} MB）"

e = EBook("Python 入門", 320, 5.2)
print(e.summary())   # 『Python 入門』全 320 ページ（5.2 MB）
```
:::

:::try[🧪 やってみよう]
`Book` に `__repr__` を加えて、`print(book)` が `Book('Python 入門', 320)` のような内容を出力するようにしましょう。
:::

:::quiz[🧠 小テスト 1-2]
**1. `class EBook(Book):` は何を表す？**
- [x] EBook が Book を継承する
- [ ] Book が EBook を継承する
- [ ] EBook と Book は無関係

**2. どのメソッドで `==` の振る舞いを定義できる？**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`

**3. サブクラスの `__init__` から親クラスのコンストラクタを呼ぶには？**
- [x] `super().__init__(...)`
- [ ] `self.__init__(...)`
- [ ] `parent().__init__(...)`

**4. アンダースコア 1 つで始まる属性（`self._balance` など）は何を意味する？**
- [x] 慣習的に「内部用」を表し、外部から直接変更しないでほしい
- [ ] Python が外部からのアクセスを禁止する
- [ ] 必ず定数である
:::

## 1-3 さらなる特殊メソッドと演算子のオーバーロード

前の節で `__repr__` と `__eq__` を見ました。Python の多くの演算子や組み込み関数は特殊メソッド（dunder methods）に対応しています。主なものは次のとおりです：

| 書くコード | Python が呼び出すもの |
| --- | --- |
| `print(obj)` | `obj.__str__()` または `obj.__repr__()` |
| `len(obj)` | `obj.__len__()` |
| `a + b` | `a.__add__(b)` |
| `a == b` | `a.__eq__(b)` |
| `a < b` | `a.__lt__(b)` |
| `obj[i]` | `obj.__getitem__(i)` |
| `x in obj` | `obj.__contains__(x)` |
| `with obj:` | `obj.__enter__()`、`obj.__exit__()` |

### `__str__` と `__repr__`

- `__repr__`：**開発者**向けで、ふつうは対話モードやデバッグのときに表示されます。
- `__str__`：**ユーザー**向けで、`print()`、`str()` が優先して使います。

```python
class Book:
    def __init__(self, title):
        self.title = title

    def __repr__(self):
        return f"Book({self.title!r})"

    def __str__(self):
        return f"『{self.title}』"

b = Book("Python 入門")
print(b)          # 『Python 入門』  ← __str__ が使われる
print(repr(b))    # Book('Python 入門') ← __repr__ が使われる
```

### 演算子のオーバーロード：`+` に意味を持たせる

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

:::tip[💡 小ワザ]
`repr()` の出力は「見た目がそのまま正しい Python のコード」になるように書きましょう——たとえば `Vector(1, 2)`。そうするとデバッグのときに特に便利です。
:::

:::warning[⚠️ よくある間違い]
`__repr__`、`__add__` などのメソッドは必ず値を `return` しなければならず、`print` するだけではいけません。`__len__` は負でない整数を返す必要があり、そうでないとエラーになります。
:::

:::example[📝 例題 1：お金を足す]
**問題**：`amount` 属性を持つ `Money` クラスを書き、`+`（足し算）と `==`（金額の比較）に対応させましょう。

**手順**：

1. `__init__` を定義して `amount` を保存する。
2. `__add__` を定義する：新しい `Money(self.amount + other.amount)` を返す。
3. `__eq__` を定義して金額を比べる。
4. 出力しやすいように `__repr__` を定義する。

**答え**：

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

:::example[📝 例題 2：インデックスで引ける本棚]
**問題**：内部に list を持つ `Shelf` クラスを書き、`len(shelf)` と `shelf[0]` に対応させましょう。

**手順**：

1. `__init__` で `self.books` を保存する。
2. `__len__` が `len(self.books)` を返す。
3. `__getitem__` が `self.books[index]` を返す。

**答え**：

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

:::try[🧪 やってみよう]
`Vector` に `__eq__` を加えて、`Vector(1, 2) == Vector(1, 2)` が `True` になるようにしましょう。
:::

:::quiz[🧠 小テスト 1-3]
**1. `len(obj)` はどの特殊メソッドを呼び出す？**
- [x] `__len__`
- [ ] `__size__`
- [ ] `__count__`

**2. `a + b` は `a` のどのメソッドを呼び出す？**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__sum__`

**3. `print(obj)` はどのメソッドを優先して使う？**
- [x] `__str__`
- [ ] `__repr__`
- [ ] `__print__`

**4. `obj[i]` はどのメソッドを呼び出す？**
- [x] `__getitem__`
- [ ] `__index__`
- [ ] `__get__`
:::

## 1-4 クラス変数、staticmethod / classmethod と dataclass

### クラス変数とインスタンス変数

- **インスタンス変数**：オブジェクトごとに 1 つ（`__init__` の中で `self.xxx` で設定します）。
- **クラス変数**：すべてのオブジェクトで 1 つを共有します（クラスの中に直接書きます）。

```python
class Dog:
    species = "Canis familiaris"     # クラス変数

    def __init__(self, name):
        self.name = name             # インスタンス変数

    @classmethod
    def from_dict(cls, data):        # クラスを第 1 引数にする
        return cls(data["name"])

    @staticmethod
    def bark():                      # self も cls も不要
        return "ワン！"

d = Dog("クロ")
print(d.name, d.species)          # クロ Canis familiaris
print(Dog.bark())                 # ワン！
d2 = Dog.from_dict({"name": "シロ"})
print(d2.name)                    # シロ
```

### classmethod vs staticmethod

| 書き方 | 第 1 引数 | 用途 |
| --- | --- | --- |
| 通常のメソッド | `self` | このオブジェクトを操作する |
| `@classmethod` | `cls`（クラスそのもの） | オブジェクトを作る別の方法（factory） |
| `@staticmethod` | なし | クラスに関係するが、オブジェクトのデータを必要としないユーティリティ関数 |

### dataclass：よく使うメソッドを自動生成

```python
from dataclasses import dataclass

@dataclass
class Student:
    name: str
    score: int = 0

s = Student("ミン", 85)
print(s)          # Student(name='ミン', score=85)
print(s == Student("ミン", 85))   # True
```

- `__init__`、`__repr__`、`__eq__` を自動で生成します。
- フィールドの後ろにデフォルト値を付けられます。
- `@dataclass(frozen=True)` で、オブジェクトを変更不可にできます（tuple のように）。

:::tip[💡 小ワザ]
「データを入れるだけ」のクラスには `@dataclass` を。「振る舞いやロジックがある」クラスは自分で class を書きましょう。そうすればコードが半分になります。
:::

:::warning[⚠️ よくある間違い]
dataclass のフィールドに可変のデフォルト値（たとえば `items: list = []`）を入れるとエラーになります。`field(default_factory=list)` を使いましょう。
:::

:::example[📝 例題 1：dataclass で本を表す]
**問題**：`@dataclass` で `Book` を定義します。フィールドは `title`（文字列）、`pages`（整数）、`author`（デフォルト値 `"名無し"`）。本を 1 冊作って出力しましょう。

**手順**：

1. `from dataclasses import dataclass`。
2. クラスに `@dataclass` を書く。
3. フィールドの名前と型を書く。
4. オブジェクトを作って `print` する。

**答え**：

```python
from dataclasses import dataclass

@dataclass
class Book:
    title: str
    pages: int
    author: str = "名無し"

b = Book("Python 入門", 320, "ビット書房")
print(b)   # Book(title='Python 入門', pages=320, author='ビット書房')
```
:::

:::example[📝 例題 2：classmethod でオブジェクトを作る]
**問題**：`Person` に `name`、`age` があります。今年を 2026 年として年齢を計算する `from_birth_year(cls, name, birth_year)` という classmethod を加えましょう。

**手順**：

1. `@classmethod` を定義する。
2. 第 1 引数は `cls`。
3. `2026 - birth_year` を計算し、`return cls(name, age)` する。

**答え**：

```python
class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    @classmethod
    def from_birth_year(cls, name, birth_year):
        return cls(name, 2026 - birth_year)

p = Person.from_birth_year("ミン", 2010)
print(p.name, p.age)     # ミン 16
```
:::

:::try[🧪 やってみよう]
`Student` の dataclass を `@dataclass(frozen=True)` に変えて、`s.score = 100` を書き換えようとしてみましょう。何が起きるか見てみましょう。
:::

:::quiz[🧠 小テスト 1-4]
**1. クラス変数とインスタンス変数の違いは？**
- [x] クラス変数はすべてのオブジェクトで共有され、インスタンス変数はオブジェクトごとに 1 つ
- [ ] まったく同じ
- [ ] クラス変数は変更できない

**2. `@classmethod` の第 1 引数は？**
- [x] `cls`
- [ ] `self`
- [ ] `static`

**3. `@dataclass` が自動で生成するメソッドは？**
- [x] `__init__`、`__repr__`、`__eq__`
- [ ] `__add__`、`__len__`
- [ ] `__init__` だけ

**4. `self` も `cls` も必要としないメソッドは？**
- [x] `@staticmethod`
- [ ] `@classmethod`
- [ ] 通常のメソッド
:::

## 1-5 総合演習：図書管理システム

この章で学んだことをすべて使って、小さな図書管理システムを書きましょう：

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
lib.add(Book("Python 入門", "ビット書房"))
lib.add(Book("アルゴリズム入門", "ビット書房"))

print(len(lib))             # 2
print(lib[0].title)         # Python 入門
print(lib.find("Python"))   # [Book('Python 入門', 'ビット書房')]
```

この小さなシステムでは、`__init__`、メソッド、`__repr__`、`__len__`、`__getitem__`、そして「1 つのクラスの中に別のクラスのオブジェクトを入れる」組み合わせを使っています。

:::tip[💡 小ワザ]
クラスを設計するときは、まず「このものはどんなデータを持っている？ どんなことをする？」と自問しましょう。データは属性に、動作はメソッドになります。OOP を使うための OOP はやめましょう。
:::

:::example[📝 例題 1：貸し出し機能を加える]
**問題**：`Book` に `borrowed` 属性（デフォルトは `False`）を加えます。`Library` には `borrow(title)` メソッドを加え、本が見つかれば貸し出し（`borrowed = True`）して `True` を返し、見つからなければ `False` を返します。

**手順**：

1. `Book.__init__` に `self.borrowed = False` を加える。
2. `Library.borrow` で `self.books` を走査する。
3. タイトルが同じ本が見つかった → `b.borrowed = True` にして `True` を返す。
4. どれも見つからなかった → `False` を返す。

**答え**：

```python
class Book:
    def __init__(self, title, author):
        self.title = title
        self.author = author
        self.borrowed = False

class Library:
    # ...省略（上の __init__、add と同じ）...

    def borrow(self, title):
        for b in self.books:
            if b.title == title:
                b.borrowed = True
                return True
        return False
```
:::

:::example[📝 例題 2：著者ごとの冊数を集計する]
**問題**：`Library` に `count_by_author()` メソッドを加え、「著者 → 本の冊数」の辞書を返しましょう。

**手順**：

1. 空の辞書 `counts = {}` を用意する。
2. `self.books` を走査し、`counts.get(b.author, 0) + 1` で数える。
3. 辞書を返す。

**答え**：

```python
def count_by_author(self):
    counts = {}
    for b in self.books:
        counts[b.author] = counts.get(b.author, 0) + 1
    return counts

# lib.count_by_author() → {'ビット書房': 2}
```
:::

:::try[🧪 やってみよう]
`Library` に `__contains__` メソッドを書いて、`"Python" in lib` で書名にその文字列が含まれるかを調べられるようにしましょう。
:::

:::challenge[🔥 チャレンジ]
ベクトルの足し算（`__add__`）、長さ（`__len__`）、等値比較（`__eq__`）に対応した `Vector` クラスを書き、さらに「ベクトル × 数」のスカラー乗算に対応する `__mul__` も加えましょう。
:::

:::key[🔑 用語カード]
**クラス**：設計図。**オブジェクト／インスタンス**：設計図から作ったもの。**属性**：オブジェクトの中のデータ。**メソッド**：オブジェクトの中の操作。**継承**：別のクラスを引き継ぐこと。**`__repr__`、`__eq__`、`__len__`**：オブジェクトを `print`、`==`、`len()` に対応させる。**クラス変数**：すべてのオブジェクトで共有。**`@classmethod` / `@staticmethod`**：クラスレベルのメソッド。**dataclass**：`__init__`、`__repr__`、`__eq__` を自動生成するクラス。
:::

:::quiz[🧠 小テスト 1-5]
**1. `Library` の中に `self.books = []` があります。これはどんな関係？**
- [x] Library オブジェクトが Book オブジェクトを「含む」（コンポジション）
- [ ] 継承
- [ ] ポリモーフィズム

**2. `__getitem__` でオブジェクトは何ができる？**
- [x] `obj[i]` で値を取り出す
- [ ] `len(obj)` で長さを求める
- [ ] `print(obj)` で出力する

**3. `Library.add()` の中の `self.books.append(book)` は何をしている？**
- [x] 1 冊の本をこの図書館のリストに加える
- [ ] 新しい Library を作る
- [ ] 1 冊の本を削除する
:::

:::tip[💡 ヒント]
2 つのオブジェクトを大小比較できるようにするために、`__lt__`、`__le__` などを一式自分で書く必要はありません。クラスの前に `@functools.total_ordering` を付け、`__eq__` と `__lt__` を実装すれば済みます。
:::

:::exam[🏆 章末テスト：第 1 章]
**1. オブジェクトを作る正しい書き方は？（`Book` のコンストラクタには `title` と `pages` の 2 つの引数が必要）**
- [x] `b = Book("Python 入門", 320)`
- [ ] `b = Book.new("Python 入門", 320)`
- [ ] `b = new Book("Python 入門", 320)`

**2. `self.title = title` の役割は？**
- [x] このオブジェクトの title 属性を設定する
- [ ] クラスの変数を設定する
- [ ] title を出力する

**3. メソッドの第 1 引数はふつう？**
- [x] `self`
- [ ] `this`
- [ ] `object`

**4. `super().__init__(...)` は何に使う？**
- [x] 親クラスのコンストラクタを呼ぶ
- [ ] 新しいオブジェクトを作る
- [ ] オブジェクトを削除する

**5. `__repr__` が返すものは主に誰が使う？**
- [x] `repr()`、対話モード、デバッグでオブジェクトを表示するとき（`print()` は `__str__` を優先する）
- [ ] 電卓
- [ ] `==` だけが使う

**6. どの書き方が `Point(1, 2) == Point(1, 2)` を True にする？**
- [x] 座標を比べる `__eq__` を定義する
- [ ] `__init__` を定義する
- [ ] `__repr__` を定義する

**7. `len(obj)` はどのメソッドを呼び出す？**
- [x] `__len__`
- [ ] `__getitem__`
- [ ] `__str__`

**8. `obj + other` は `obj` のどのメソッドを呼び出す？**
- [x] `__add__`
- [ ] `__plus__`
- [ ] `__concat__`

**9. `@staticmethod` で定義したメソッドは？**
- [x] `self` も `cls` も必要としない
- [ ] 必ず `self` が必要
- [ ] 必ず `cls` が必要

**10. `@dataclass` が自動で生成しないメソッドは？**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**11. サブクラスから親クラスのメソッドを呼ぶには？**
- [x] `super()`
- [ ] `parent()`
- [ ] `base()`

**12. 次のうち「クラス変数」はどれ？**
- [x] クラスの中に書かれ、すべてのオブジェクトで共有される
- [ ] `__init__` の中で `self` を使って設定する
- [ ] 関数の中のローカル変数
:::
