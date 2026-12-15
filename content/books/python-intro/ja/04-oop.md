---
title: クラスとオブジェクト：データと振る舞いをひとつに
order: 4
level: 3
minutes: 24
summary: class で自分だけの型を作る：属性、メソッド、カプセル化、継承、特殊メソッド。
---

:::note[📌 この節のポイント]
プログラムが大きくなると、「関係するデータ」と「それを操作する関数」をまとめたほうが保守しやすくなります。これがオブジェクト指向（OOP）です。
:::

## 4-1 クラスからオブジェクトへ

**クラス（class）** は設計図。**オブジェクト（object、インスタンス instance とも）** は、その設計図から作ったものです。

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

押さえておきたいキーワード：

- `class Book:` は `Book` というクラスの定義。
- `__init__` は**コンストラクタ**：オブジェクトを作るときに自動で実行され、最初の**属性（attribute）**を設定します。
- `self` は「このオブジェクト自身」を表します。`self.title = title` は、このオブジェクトの `title` 属性に引数 `title` を入れる、という意味。
- `def summary(self):` は**メソッド（method）**：クラスに属する関数。

オブジェクトはいくつでも作れ、それぞれ別のデータを持ちます。

```python
b1 = Book("Python 入門", 320)
b2 = Book("アルゴリズム入門", 280)
print(b1.title, b2.title)
```

:::tip[💡 小ワザ]
属性名は `__init__` の引数名と同じにすると読みやすいです。例：`self.name = name`。
:::

:::warning[⚠️ よくある間違い]
`self` を忘れて `def summary():` と書くとエラーになります（`TypeError: summary() takes 0 positional arguments but 1 was given`）。メソッドの最初の引数は必ず `self` です。
:::

:::example[📝 例題 1：座標の Point クラス]
**問題**：`x`、`y` 属性と、`(x, y)` という文字列を返すメソッドを持つ `Point` クラスを書きましょう。

**手順**：

1. `__init__(self, x, y)` で座標を保存する。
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

:::quiz[🧠 小テスト 4-1]
**1. `self` は何を表す？**
- [x] このオブジェクト自身
- [ ] クラスの名前
- [ ] 前の行の変数

**2. `__init__` はいつ実行される？**
- [x] 新しいオブジェクトを作るたび
- [ ] `print` を呼んだときだけ
- [ ] プログラムが終わるとき
:::

## 4-2 カプセル化・継承・特殊メソッド

### 継承（inheritance）

新しいクラスが別のクラスの属性とメソッドを「引き継ぐ」しくみです。

```python
class EBook(Book):
    def __init__(self, title, pages, size_mb):
        super().__init__(title, pages)
        self.size_mb = size_mb
```

- `EBook` は `Book` の**サブクラス**、`Book` は**スーパークラス**。
- `super().__init__(...)` は親クラスのコンストラクタを呼びます。

### 特殊メソッド（dunder methods）

前後に二重アンダースコアが付いたメソッドは Python の「マジックメソッド」。オブジェクトが組み込みの文法を使えるようになります。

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

- `__repr__`：開発者向けの文字列表現。`print` で使われます。
- `__eq__`：`==` の振る舞いを定義します。

### カプセル化と `@property`

Python では「プライベート」な属性はアンダースコア 1 つで始めるのが慣習です（`self._balance`）。読み書きを制御したいときは `@property` を使います。

```python
class Account:
    def __init__(self, balance):
        self._balance = balance

    @property
    def balance(self):
        return self._balance
```

:::tip[💡 小ワザ]
データを入れるだけのクラス（`Point(x, y)` など）は、まず `@dataclass` を検討しましょう。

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
サブクラスの `__init__` で `super().__init__(...)` を呼び忘れると、親の属性が初期化されず、あとで `AttributeError` になります。
:::

:::example[📝 例題 2：銀行口座]
**問題**：`deposit(amount)` と `withdraw(amount)` を持つ `Account` クラスを作りましょう。残高が足りないときは引き出さないこと。

**手順**：

1. `__init__` で `self._balance = 0` を設定。
2. `deposit` で残高に足す。
3. `withdraw` で残高を先に確認する。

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

:::try[🧪 やってみよう]
`Book` に `__repr__` を追加して、`print(book)` が `Book('Python 入門', 320)` のような表示になるようにしましょう。
:::

:::challenge[🔥 チャレンジ]
`Vector` クラスを作り、足し算（`__add__`）、長さ（`__len__`）、等値比較（`__eq__`）に対応させましょう。
:::

:::key[🔑 用語カード]
**クラス**：設計図。**オブジェクト／インスタンス**：設計図から作ったもの。**属性**：オブジェクトのデータ。**メソッド**：オブジェクトの操作。**継承**：別のクラスを引き継ぐこと。**`__repr__`、`__eq__`**：`print` や `==` に対応させるためのメソッド。
:::

:::quiz[🧠 小テスト 4-2]
**1. `class EBook(Book):` は何を意味する？**
- [x] EBook が Book を継承する
- [ ] Book が EBook を継承する
- [ ] EBook と Book は無関係

**2. `==` の振る舞いを定義できるメソッドは？**
- [ ] `__init__`
- [x] `__eq__`
- [ ] `__repr__`
:::

:::exam[🏆 章末テスト：第 4 章]
**1. オブジェクトを作る正しい書き方は？（`Book` には `title` 引数が 1 つ必要）**
- [x] `b = Book("Python 入門")`
- [ ] `b = Book.new("Python 入門")`
- [ ] `b = new Book("Python 入門")`

**2. `self.title = title` の役割は？**
- [x] このオブジェクトの title 属性を設定する
- [ ] クラス変数を設定する
- [ ] title を表示する

**3. メソッドの最初の引数はふつう？**
- [x] `self`
- [ ] `this`
- [ ] `object`

**4. `super().__init__(...)` は何に使う？**
- [x] 親クラスのコンストラクタを呼ぶ
- [ ] 新しいオブジェクトを作る
- [ ] オブジェクトを削除する

**5. `__repr__` が返す文字列は誰が使う？**
- [x] `print` やデバッガがオブジェクトを表示するとき
- [ ] 電卓
- [ ] `==` だけ

**6. `Point(1, 2) == Point(1, 2)` を True にするには？**
- [x] 座標を比べる `__eq__` を定義する
- [ ] `__init__` を定義する
- [ ] `__repr__` を定義する
:::
