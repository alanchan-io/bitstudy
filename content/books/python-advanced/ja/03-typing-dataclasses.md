---
title: 型ヒント、dataclass、Enum
order: 3
level: 3
minutes: 22
summary: 型ヒントでプログラム自身にデータの形を語らせ、dataclass で定型コードを減らし、Enum と NamedTuple で限られた選択肢と構造化データを表します。
---

:::note[📌 この節のポイント]
Python は動的型付け言語ですが、「型をチェックしない」ことは「型をはっきり書けない」ことではありません。この章では、**型ヒント（type hints）** を生きたドキュメントとして使い、**`@dataclass`** でよくあるメソッドを自動生成し、**`Enum`** で決まった値の組を表す方法を学びます。さらに `Protocol` とジェネリクスにも触れます。
:::

## 3-1 型ヒント入門

**型ヒント**とは、コードの中で「この引数／戻り値はどんな型か」を示すものです。Python は実行時にあなたが型を間違えて書いても**エラーにはしません**が、エディターや `mypy` などのツールがチェックしてくれます。

```python
def greet(name: str) -> str:
    return f"こんにちは、{name}！"
```

- `name: str`：引数 `name` は文字列。
- `-> str`：この関数は文字列を返す。

### 変数の注釈

```python
age: int = 15
price: float = 29.9
names: list[str] = ["太郎", "花子"]
scores: dict[str, int] = {"国語": 85, "数学": 92}
point: tuple[int, int] = (3, 4)
```

| 書き方 | 意味 |
| --- | --- |
| `list[int]` | 整数の list |
| `dict[str, int]` | キーが文字列、値が整数の dict |
| `tuple[int, str]` | 1 つ目が int、2 つ目が str の tuple |
| `set[str]` | 文字列の set |

### None があり得る：Optional と `| None`

```python
def find_user(user_id: int) -> str | None:
    if user_id == 1:
        return "太郎"
    return None
```

`str | None` は「文字列または None」を表します。この書き方には Python 3.10+ が必要です。古い書き方は `Optional[str]` で（`from typing import Optional` が必要）、Python 3.9 では `from __future__ import annotations` を使って注釈の評価を遅延させることもできます。

### 関数も型にできる：Callable

```python
from typing import Callable

def apply(func: Callable[[int], int], value: int) -> int:
    return func(value)

print(apply(lambda x: x * 2, 5))   # 10
```

`Callable[[int], int]` は「int を 1 つ受け取り、int を返す関数」を表します。

### mypy でチェックする

```text
python -m pip install mypy
mypy app.py
```

```python
def add(a: int, b: int) -> int:
    return a + b

add("3", 4)      # mypy はこう言う：Argument 1 has incompatible type "str"
```

:::tip[💡 小ワザ]
すべてのプログラムに一度に注釈を付ける必要はありません。まず「公開する関数」から始めましょう：引数と戻り値に型を付けておくだけで、最高のドキュメントになります。
:::

:::warning[⚠️ よくある間違い]
型ヒントは実行時に**チェックされません**：`add("3", 4)` はそのまま実行できますが、`a + b` の行で `TypeError` が発生します（文字列と整数は足せません）。型ヒントはチェッカーへの手がかりにすぎないので、本当にチェックしたいなら mypy／pyright を使うか、関数の中で自分で検証しましょう。
:::

:::example[📝 例題 1：型ヒントを付ける]
**問題**：次の関数に型ヒントを付けましょう：

```python
def average(scores):
    return sum(scores) / len(scores)
```

**手順**：

1. `scores` は整数の list → `list[int]`。
2. 戻り値は割り算の結果 → `float`。

**答え**：

```python
def average(scores: list[int]) -> float:
    return sum(scores) / len(scores)
```
:::

:::example[📝 例題 2：None を返す可能性がある]
**問題**：`first_or_none(items: list[int]) -> int | None` を書きましょう：リストが空でなければ最初の要素を返し、そうでなければ `None` を返します。

**手順**：

1. `if items:` → `return items[0]`。
2. そうでなければ `return None`。
3. 戻り値の型は `int | None` と書く。

**答え**：

```python
def first_or_none(items: list[int]) -> int | None:
    if items:
        return items[0]
    return None

print(first_or_none([3, 4]))   # 3
print(first_or_none([]))       # None
```
:::

:::try[🧪 やってみよう]
`def double(x): return x * 2` に型ヒントを付けて、mypy でチェックしてみましょう。
:::

:::quiz[🧠 小テスト 3-1]
**1. `def f(x: int) -> str:` は何を表す？**
- [x] 引数は int、戻り値は str
- [ ] 引数は str、戻り値は int
- [ ] 必ず 2 つの引数を渡す

**2. `list[int]` は何を表す？**
- [x] 整数を入れた list
- [ ] 整数 1 つ
- [ ] 必ず 5 つの要素がある

**3. `str | None` の意味は？**
- [x] 文字列か None のどちらか
- [ ] 文字列に None を足したもの
- [ ] None しかない

**4. 型ヒントを静的にチェックできるツールは？**
- [x] mypy
- [ ] pip
- [ ] venv
:::

## 3-2 dataclass を深掘りする

`@dataclass` は、書いたフィールドに応じて `__init__`、`__repr__`、`__eq__` を自動生成します：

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

### デフォルト値と field

```python
from dataclasses import dataclass, field

@dataclass
class Student:
    name: str
    score: int = 0
    tags: list[str] = field(default_factory=list)   # 変更可能なデフォルト値
```

⚠️ 変更可能なデフォルト値（list、dict）は `tags: list[str] = []` と書けません。`field(default_factory=list)` を使うと「オブジェクトごとに別々の 1 つ」になります。

### frozen：変更不可

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
p.x = 5         # ❌ FrozenInstanceError
```

### order：大小比較が可能

```python
@dataclass(order=True)
class Score:
    name: str
    value: int

print(sorted([Score("太郎", 95), Score("花子", 80)]))
# name を先に比較する（先に宣言されている）：'太郎' < '花子'
# [Score(name='太郎', value=95), Score(name='花子', value=80)]
```

### `__post_init__`：初期化のあとで少し処理をする

```python
@dataclass
class Circle:
    radius: float
    area: float = 0.0

    def __post_init__(self):
        self.area = 3.14159 * self.radius ** 2
```

### asdict と replace

```python
from dataclasses import asdict, replace

p = Point(1, 2)
print(asdict(p))                # {'x': 1, 'y': 2}
p2 = replace(p, x=10)
print(p2)                       # Point(x=10, y=2)
```

:::tip[💡 小ワザ]
「データのクラス」には `@dataclass` を。「振る舞いの多いクラス」は自分で class を書きましょう。`frozen=True` は辞書のキーや定数にするのに向いています。
:::

:::warning[⚠️ よくある間違い]
`@dataclass` のフィールドの順序は `__init__` に影響します：デフォルト値のあるフィールドは、必ずデフォルト値のないフィールドの**後ろ**に置かなければなりません。
:::

:::example[📝 例題 1：dataclass で本を表す]
**問題**：`@dataclass` で `Book` を定義しましょう：`title: str`、`pages: int`、`tags: list[str]`（デフォルトは空のリスト）。本を 2 冊作り、出力して比較します。

**手順**：

1. `from dataclasses import dataclass, field`。
2. フィールドに型を書く。`tags` は `field(default_factory=list)` を使う。
3. オブジェクトを 2 つ作り、出力して比較する。

**答え**：

```python
from dataclasses import dataclass, field

@dataclass
class Book:
    title: str
    pages: int
    tags: list[str] = field(default_factory=list)

b1 = Book("Python 応用", 300)
b2 = Book("Python 応用", 300)
print(b1)            # Book(title='Python 応用', pages=300, tags=[])
print(b1 == b2)      # True
```
:::

:::example[📝 例題 2：不変の座標]
**問題**：`frozen=True` の `Point(x, y)` を定義し、`p.x` を変更しようとすると何が起きるでしょう？

**手順**：

1. `@dataclass(frozen=True)` に引数を付ける。
2. `p = Point(1, 2)` を作る。
3. `p.x = 5` を実行 → `FrozenInstanceError` が送出される。

**答え**：

```python
@dataclass(frozen=True)
class Point:
    x: int
    y: int

p = Point(1, 2)
# p.x = 5    # dataclasses.FrozenInstanceError
```
:::

:::try[🧪 やってみよう]
`Student` の `tags` を `field(default_factory=list)` から `= []` に変えて、実行するとどんなエラーが出るか見てみましょう。
:::

:::quiz[🧠 小テスト 3-2]
**1. `@dataclass` が自動生成する 3 つのメソッドは？**
- [x] `__init__`、`__repr__`、`__eq__`
- [ ] `__add__`、`__len__`、`__iter__`
- [ ] `__init__` だけ

**2. 変更可能なデフォルト値（list）はどう書く？**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= list`

**3. `@dataclass(frozen=True)` のオブジェクトの属性は変更できる？**
- [x] できない。例外が送出される
- [ ] できる
- [ ] 1 回だけならできる

**4. `asdict(p)` は何を返す？**
- [x] dataclass を dict に変換したもの
- [ ] オブジェクトのコピー
- [ ] すべてのフィールドをソートしたもの
:::

## 3-3 Enum、NamedTuple、Literal

### Enum：決まった選択肢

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

- 適当に `"red"` と書くのではなく `Color.RED` を使えば、打ち間違いをエディターがすぐに知らせてくれます。
- `for c in Color:` ですべての選択肢をたどれます。
- `auto()` で Python が値を自動で割り当てます：`RED = auto()`。

### NamedTuple：名前のついた tuple

```python
from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

p = Point(3, 4)
print(p.x, p.y)       # 3 4
print(p[0])           # 3 ← tuple のようにインデックスも使える
```

NamedTuple は不変で、軽量な小さなデータ構造として向いています。

### Literal：いくつかの値に限定する

```python
from typing import Literal

def move(direction: Literal["up", "down", "left", "right"]) -> None:
    print(direction, "の方向へ進む")

move("up")        # ✅
move("north")     # mypy は型が合わないと言う
```

:::tip[💡 小ワザ]
`Enum` は「決まった選択肢の組」に、`Literal` は「型ヒントの中でいくつかの文字列に限定したいだけ」のときに、`NamedTuple` は「class を書かずにフィールド名が欲しい」ときに向いています。
:::

:::warning[⚠️ よくある間違い]
`Color.RED == "red"` の結果は `False` です！ 比較するには `Color.RED.value == "red"` か `Color("red")` を使ってください。
:::

:::example[📝 例題 1：Enum で状態を表す]
**問題**：`Status` 列挙型を定義しましょう：`TODO`、`DOING`、`DONE`。`describe(status)` を書き、状態に応じた説明を出力します。

**手順**：

1. `class Status(Enum)` で 3 つの値を定義する。
2. `if status == Status.TODO: ...`。
3. 3 つ別の状態で呼び出してテストする。

**答え**：

```python
from enum import Enum

class Status(Enum):
    TODO = "todo"
    DOING = "doing"
    DONE = "done"

def describe(status: Status) -> str:
    if status == Status.TODO:
        return "未着手"
    if status == Status.DOING:
        return "進行中"
    return "完了"

print(describe(Status.DOING))    # 進行中
```
:::

:::example[📝 例題 2：NamedTuple で距離を計算する]
**問題**：`NamedTuple` で `Point(x: int, y: int)` を定義し、2 点の距離を返す `distance(a, b)` を書きましょう（平方根は取らず、平方距離を返します）。

**手順**：

1. `class Point(NamedTuple): x: int; y: int` を定義する。
2. `(a.x - b.x) ** 2 + (a.y - b.y) ** 2`。

**答え**：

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

:::try[🧪 やってみよう]
`Color` の Enum を定義し、`for c in Color: print(c.name, c.value)` ですべての選択肢をたどってみましょう。
:::

:::quiz[🧠 小テスト 3-3]
**1. `Color.RED.value` は何を返す？**
- [x] `RED` に対応する値（たとえば `"red"`）
- [ ] 名前 `"RED"`
- [ ] 0

**2. `NamedTuple` と普通の `tuple` の関係は？**
- [x] フィールド名でもインデックスでも使える
- [ ] まったく無関係
- [ ] NamedTuple は変更できる

**3. `Literal["up", "down"]` の用途は？**
- [x] 型ヒントの中でこの 2 つの文字列だけに限定する
- [ ] 文字列のリストを作る
- [ ] 列挙型クラスを定義する
:::

## 3-4 Protocol とジェネリクス入門

### Protocol：ダックタイピングの型チェック

Python には有名な言葉があります：「アヒルのように歩き、アヒルのように鳴くなら、それはアヒルだ」。`Protocol` は、型チェッカーにもこの考えを教えてくれます：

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

`Circle` も `Square` も `HasArea` を継承していませんが、`area()` メソッドを持っていれば、型チェッカーはこの Protocol に「適合している」とみなします。

### TypeVar：ジェネリック関数

```python
from typing import TypeVar

T = TypeVar("T")

def first(items: list[T]) -> T:
    return items[0]

print(first([1, 2, 3]))       # 1
print(first(["a", "b"]))      # a
```

`T` は「ある型」を表します——呼び出し時に `list[int]` を渡せば `int` を返し、`list[str]` を渡せば `str` を返します。実際に出力されるのは `1` と `a` です。型チェッカーは渡された引数から `T` がそれぞれ `int` と `str` だと推論します（静的な型であり、出力される文字列ではありません）。

### いくつかの実践的なアドバイス

- Python 3.9+ では小文字の `list[int]`、`dict[str, int]` をそのまま使えるので、`typing` から `List`、`Dict` をインポートする必要はありません。`X | None` のような共用体型の書き方には Python 3.10+ が必要です（3.9 では `from __future__ import annotations` を使うか `Optional` を使います）。
- `from __future__ import annotations` を使うと注釈が文字列になり、循環インポートの問題を避けられます。
- 大きなプロジェクトでは `mypy --strict` や `pyright` を CI の一部として使えます。

:::tip[💡 小ワザ]
抽象基底クラス（ABC）と Protocol のどちらを使うか迷ったら：**Protocol はチェックされる側のクラスを変更しなくてよい**ので、既存のコードに一番やさしいです。
:::

:::warning[⚠️ よくある間違い]
`Protocol` は「静的型チェック」にだけ影響します。Python は実行時に、あるオブジェクトが Protocol に適合しているかどうかを**検証しません**。
:::

:::example[📝 例題 1：出力できる Protocol]
**問題**：`Printable` Protocol（`to_text(self) -> str` を持つ）を定義し、`obj.to_text()` を出力する `show(obj: Printable)` を書きましょう。

**手順**：

1. `class Printable(Protocol): def to_text(self) -> str: ...`。
2. `show(obj)` の中で `print(obj.to_text())`。
3. `to_text` を持つ `Book` クラスを定義してテストする。

**答え**：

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
        return f"『{self.title}』"

show(Book("Python 応用"))     # 『Python 応用』
```
:::

:::example[📝 例題 2：ジェネリックな last 関数]
**問題**：`last(items: list[T]) -> T | None` というジェネリック関数を書き、リストの最後の要素を返します。空のリストなら `None` を返します。

**手順**：

1. `T = TypeVar("T")`。
2. `if not items: return None`。
3. `return items[-1]`。

**答え**：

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

:::try[🧪 やってみよう]
`python -m mypy --strict` で自分のプログラムをチェックし、どんな型警告が出るか見てみましょう。
:::

:::challenge[🔥 チャレンジ]
この章のすべてを組み合わせましょう：`Enum` で `Priority`（LOW／MEDIUM／HIGH）を定義し、`@dataclass` で `Task`（title、priority、done のデフォルトは False）を定義し、`add()` と `pending()` メソッドを持つ `TaskList` クラスを書きます。すべてに型ヒントを付けましょう。
:::

:::key[🔑 用語カード]
**型ヒント**：`x: int`、`-> str`。**「または None」**：`str | None`。**`Callable`**：関数の型。**`dataclass`**：`__init__` などのメソッドを自動生成するクラス。**`field(default_factory=...)`**：変更可能なデフォルト値。**`frozen=True`**：不変の dataclass。**`Enum`**：列挙型。**`NamedTuple`**：名前のついた tuple。**`Protocol`**：構造的型付け（ダックタイピング）。**`TypeVar`**：ジェネリクス。
:::

:::quiz[🧠 小テスト 3-4]
**1. `Protocol` の用途は？**
- [x] 「このメソッドがあれば適合」という型を定義する
- [ ] データを暗号化する
- [ ] プログラムを速くする

**2. `T = TypeVar("T")` はどこで使う？**
- [x] ジェネリック関数やクラスの型パラメーター
- [ ] グローバル変数
- [ ] ループのカウンター

**3. Protocol は実行時にオブジェクトをチェックする？**
- [x] しない。型チェッカーにだけ使われる
- [ ] する。違反したらエラーを送出する
- [ ] `isinstance` だけが使う
:::

:::tip[💡 ヒント]
dataclass を辞書に変換したいときは `dataclasses.asdict(obj)` を、少し変更したコピーを作りたいときは `dataclasses.replace(obj, age=18)` を使います。
:::

:::exam[🏆 章末テスト：第 3 章]
**1. `def f(x: int) -> str:` の機能は？**
- [x] 引数と戻り値の型を注記する
- [ ] x を int に強制する
- [ ] x を str に変換する

**2. `dict[str, int]` の意味は？**
- [x] キーが str、値が int の辞書
- [ ] str が 2 つある辞書
- [ ] 長さが 2 の辞書

**3. `int | None` は何を表す？**
- [x] int または None のどちらか
- [ ] 整数に None を掛けたもの
- [ ] 必ず int

**4. 型ヒントをもとに警告を出すツールは？**
- [x] mypy
- [ ] pip
- [ ] logging

**5. `@dataclass` が自動生成しないメソッドは？**
- [x] `__add__`
- [ ] `__init__`
- [ ] `__repr__`

**6. 変更可能なデフォルト値はどう書く？**
- [x] `field(default_factory=list)`
- [ ] `= []`
- [ ] `= None`

**7. `@dataclass(frozen=True)` の効果は？**
- [x] 作成後に属性を変更できない
- [ ] 比較できない
- [ ] 自動で並べ替えられる

**8. 「決まった選択肢の組（赤、緑、青）」を表すのに最も適しているのは？**
- [x] `Enum`
- [ ] `int`
- [ ] `list`

**9. `Color.RED == "red"` の結果は？**
- [x] False
- [ ] True
- [ ] エラー

**10. 「不変」でフィールド名でもアクセスできるのは？**
- [x] `NamedTuple`
- [ ] `list`
- [ ] `dict`

**11. `Literal["up", "down"]` はどこで使う？**
- [x] 型ヒント
- [ ] 実行時のチェック
- [ ] リストの作成

**12. `Protocol` はどのソフトウェア設計の概念に対応する？**
- [x] ダックタイピング
- [ ] 継承
- [ ] カプセル化
:::
