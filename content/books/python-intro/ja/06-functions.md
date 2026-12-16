---
title: 関数：プログラムを小さな部品に分ける
order: 6
level: 2
minutes: 22
summary: def で関数を定義し、引数を渡して結果を受け取る。デフォルト引数、*args、スコープ、再帰も。
---

:::note[📌 この節のポイント]
プログラムが長くなるにつれて、繰り返しのコードを**関数（function）** にまとめると、読みやすく、直しやすく、テストもしやすくなります。この章では、いちばん基本の定義と呼び出しから始めて、デフォルト引数、可変長引数、再帰まで学びます。
:::

## 6-1 関数の定義と呼び出し

**関数**は名前の付いたコードのまとまりです。1 回書けば、何度でも呼び出せます。

```python
def say_hello():
    print("Hello!")

say_hello()     # Hello!
say_hello()     # Hello!
```

- `def` は「関数を定義する」ためのキーワードです。
- 関数名の後ろにはカッコ `()` とコロン `:` が必要です。
- 関数の中のコードはインデントします。
- 使うときは、関数名にカッコを付けて書きます：`say_hello()`。

### 引数：データを関数に渡す

```python
def greet(name):
    print(f"こんにちは、{name}！")

greet("ミン")     # こんにちは、ミン！
greet("メイ")     # こんにちは、メイ！
```

定義時のカッコの中の `name` を**仮引数（parameter）**、呼び出し時に渡す `"ミン"` を**実引数（argument）** と呼びます。

### return：結果を返す

`print` は画面に表示するだけです。**`return`** は結果を呼び出し元に返します：

```python
def add(a, b):
    return a + b

result = add(3, 4)
print(result)        # 7
print(add(10, 20))   # 30
```

`return` を書かない関数は、実は `None`（「何もない」を表す）を返します。

### print と return の違い

```python
def add_print(a, b):
    print(a + b)     # 表示するだけ

def add_return(a, b):
    return a + b     # 値を返す

x = add_print(2, 3)    # 画面には 5 が出るが、x は None
y = add_return(2, 3)   # y は 5
```

計算に結果を使いたいなら、`return` を使いましょう。

### 複数の値を返す

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([3, 7, 2, 9])
print(low, high)     # 2 9
```

Python は実は **タプル（tuple）** を 1 つ返し、それを 2 つの変数に「分解」しています。

:::tip[💡 小ワザ]
関数名は「動詞 + 名詞」で付けましょう（たとえば `calculate_area`、`get_average`）。そうすれば、読む人がひと目で何をする関数かわかります。
:::

:::warning[⚠️ よくある間違い]
関数の戻り値を使うときによくあるつまずきが 2 つあります。1 つ目は戻り値を受け取らないこと：`add(3, 4)` と書くだけでも関数は呼ばれますが、結果は保存も出力もされません。`result = add(3, 4)` か `print(add(3, 4))` と書きましょう。2 つ目は呼び出すときにカッコを忘れること：`add` と書くと関数そのものを取るだけで、実行されません。
:::

:::example[📝 例題 1：円の面積を計算する]
**問題**：`circle_area(r)` という関数を書き、円の面積を返しましょう（π = 3.14159）。

**手順**：

1. `def circle_area(r):` で関数を定義する。
2. `3.14159 * r ** 2` を計算する。
3. `return` で結果を返す。

**答え**：

```python
def circle_area(r):
    return 3.14159 * r ** 2

print(circle_area(3))     # 28.27431
```
:::

:::example[📝 例題 2：最大値と最小値]
**問題**：`min_max(numbers)` という関数を書き、リストの中の最小値と最大値を返しましょう。

**手順**：

1. 組み込みの `min()`、`max()` を使う。
2. `return` で一度に 2 つの値を返す。
3. 呼び出すときに 2 つの変数で受け取る。

**答え**：

```python
def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([5, 2, 9, 1])
print(low, high)     # 1 9
```
:::

:::try[🧪 やってみよう]
`is_even(n)` という関数を書き、`True` か `False` を返すようにします。`print(is_even(4))` でテストしてみましょう。
:::

:::quiz[🧠 小テスト 6-1]
**1. `def` の用途は？**
- [x] 関数を定義する
- [ ] 関数を呼び出す
- [ ] 関数を削除する

**2. `return` を書かない関数は何を返す？**
- [x] `None`
- [ ] `0`
- [ ] エラーになる

**3. `def double(x): return x * 2` を定義して `double(5)` を呼び出すと？**
- [x] 10
- [ ] 5
- [ ] `x * 2`

**4. どの行が関数の呼び出し？**
- [x] `greet("ミン")`
- [ ] `def greet(name):`
- [ ] `greet = "ミン"`
:::

## 6-2 デフォルト引数・キーワード引数・可変長引数

### デフォルト引数：渡さなければデフォルト値を使う

```python
def greet(name, greeting="こんにちは"):
    print(f"{greeting}、{name}！")

greet("ミン")                    # こんにちは、ミン！
greet("ミン", "おはよう")         # おはよう、ミン！
```

デフォルト値を持つ引数は必ず**後ろ**に置かなければなりません：

```python
# ❌ 構文エラー：デフォルト値のない引数は、デフォルト値のある引数の後ろに置けない
def bad(a=1, b):
    ...
```

### キーワード引数：名前で値を指定する

呼び出すときに「名前=値」の形で書くと、順番が関係なくなり、読みやすくなります：

```python
def create_user(name, age, city="台北"):
    print(f"{name}、{age} 歳、{city} 在住")

create_user("ミン", 15)
create_user(name="メイ", age=16, city="高雄")
```

### *args：任意の数の位置引数を受け取る

```python
def total(*numbers):
    print(numbers)        # (1, 2, 3)  ← タプル
    return sum(numbers)

print(total(1, 2, 3))     # 6
print(total(10, 20))      # 30
```

### **kwargs：任意の数のキーワード引数を受け取る

```python
def show_info(**info):
    for key, value in info.items():
        print(f"{key}：{value}")

show_info(name="ミン", age=15)
# name：ミン
# age：15
```

`info.items()` はキーと値を同時に取り出します（`info` は辞書で、第 7 章で詳しく扱います）。今はこのまま使ってみましょう。

### アンパック：リストや辞書を引数に展開する

```python
def add(a, b):
    return a + b

nums = [3, 4]
print(add(*nums))         # 7（add(3, 4) と同じ）
```

:::tip[💡 小ワザ]
引数が多いときは、キーワード引数で呼び出す（`create_user(name="ミン", age=15)`）と、順番を覚え間違えるのを防げて、コードも読みやすくなります。
:::

:::warning[⚠️ よくある間違い]
`*args` に入るのは **tuple**、`**kwargs` に入るのは **dict** です。関数の中では、ふつうの tuple／dict と同じように扱えます。
:::

:::example[📝 例題 1：平均を計算する]
**問題**：`average(*scores)` という関数を書き、任意の数の点数を受け取って平均を返しましょう。

**手順**：

1. `*scores` ですべての点数を集める（tuple）。
2. `sum(scores) / len(scores)`。
3. 結果を返す。

**答え**：

```python
def average(*scores):
    if len(scores) == 0:
        return 0
    return sum(scores) / len(scores)

print(average(80, 90, 100))     # 90.0
print(average(60, 70))          # 65.0
```
:::

:::example[📝 例題 2：プロフィールカード]
**問題**：`card(**info)` という関数を書き、任意の数の「項目 → 値」を 1 枚のカードとして出力しましょう。

**手順**：

1. `**info` ですべてのキーワード引数を集める（dict）。
2. `for key, value in info.items()` で走査する。
3. 1 行ずつ出力する。

**答え**：

```python
def card(**info):
    print("=== プロフィールカード ===")
    for key, value in info.items():
        print(f"{key}：{value}")

card(name="ミン", age=15, city="台北")
```
:::

:::try[🧪 やってみよう]
`greet` 関数を書き換えて、3 つ目のデフォルト値付きの引数 `times=1` を加え、あいさつを何度も繰り返して出力できるようにしましょう。
:::

:::quiz[🧠 小テスト 6-2]
**1. `def f(a, b=2):` の `b` は？**
- [x] デフォルト値を持つ引数
- [ ] 必須の引数
- [ ] キーワード

**2. `def f(*args):` の `args` の型は？**
- [x] tuple
- [ ] list
- [ ] dict

**3. `def f(**kwargs):` の `kwargs` の型は？**
- [x] dict
- [ ] tuple
- [ ] list

**4. `greet(greeting="おはよう", name="ミン")` を呼び出すとき、この書き方を何と呼ぶ？**
- [x] キーワード引数
- [ ] 位置引数
- [ ] デフォルト引数
:::

## 6-3 スコープと可変オブジェクトの落とし穴

### ローカル変数とグローバル変数

関数の中で新しく作った変数は関数の中でだけ生きていて、**ローカル変数（local variable）** と呼ばれます。関数の外にあるのは**グローバル変数（global variable）** です。

```python
x = 10            # グローバル

def show():
    x = 5         # これは新しいローカル変数で、外側の x には影響しない
    print(x)      # 5

show()
print(x)          # 10
```

関数の中でグローバル変数を変更したいときは、`global` で宣言する必要があります。ただし、プログラムを追いにくくするので、ふつうはおすすめしません：

```python
count = 0

def increase():
    global count
    count += 1

increase()
print(count)      # 1
```

**よりよいやり方**：値を引数として渡し、結果を `return` で返します。

関数の中でさらに内側の関数を定義し、その内側の関数が外側の関数のローカル変数を変更したいときは、`nonlocal` で宣言します。`global` は最も外側のグローバル変数に対するもので、`nonlocal` は外側の関数のローカル変数に対するものです。下の例題 1 で使います。

### 可変オブジェクトをデフォルト引数にする落とし穴

```python
# ❌ 危険！この list は 1 回だけ作られ、すべての呼び出しで共有される
def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item("a"))     # ['a']
print(add_item("b"))     # ['a', 'b']  ← ['b'] にはならない！
```

正しい書き方：デフォルト値に `None` を使い、関数の中で新しい list を作ります。

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

### 関数は渡された可変オブジェクトを書き換える

`list`、`dict` を関数に渡して、関数の中で変更すると、**外側の同じオブジェクトも書き換わります**：

```python
def add_score(scores, score):
    scores.append(score)

my_scores = [80, 90]
add_score(my_scores, 100)
print(my_scores)     # [80, 90, 100]
```

元の値を変えたくないときは、先にコピーします：`scores = scores.copy()`。

:::tip[💡 小ワザ]
関数は、外から渡されたデータをこっそり書き換えないようにしましょう。変更が必要なときは、コピーしてから変更するか、新しい結果を `return` で返します。
:::

:::warning[⚠️ よくある間違い]
`[]`、`{}` をそのままデフォルト引数に書くのは、Python で最も有名な落とし穴の 1 つです。`None` をデフォルト値にしましょう。
:::

:::example[📝 例題 1：カウンター]
**問題**：`make_counter()` を書き、「呼び出されるたびに 1 ずつ増える」関数を返しましょう。`global` は使いません。

**手順**：

1. `make_counter` の中で `count = 0` を作る。
2. 内側の関数 `increase()` を定義し、`nonlocal count`（外側の関数のローカル変数を変更する宣言）を付けてから `count += 1` する。
3. `increase` を返す。

**答え**：

```python
def make_counter():
    count = 0
    def increase():
        nonlocal count
        count += 1
        return count
    return increase

counter = make_counter()
print(counter())   # 1
print(counter())   # 2
```
:::

:::example[📝 例題 2：安全なデフォルト値]
**問題**：次の関数を書き換えて、呼び出すたびに同じ list が共有されないようにしましょう：

```python
def add_item(item, items=[]):
    items.append(item)
    return items
```

**手順**：

1. デフォルト値を `None` に変える。
2. 関数の中で `if items is None: items = []` とする。
3. そのあと `append` して返す。

**答え**：

```python
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("a"))   # ['a']
print(add_item("b"))   # ['b']
```
:::

:::try[🧪 やってみよう]
`double_all(numbers)` という関数を書き、リストの中の数字をすべて 2 倍にします。「元のリストを直接変更する」書き方と「新しいリストを返す」書き方を比べてみましょう。
:::

:::quiz[🧠 小テスト 6-3]
**1. 関数の中で `x = 5` として作った x は？**
- [x] ローカル変数
- [ ] グローバル変数
- [ ] 定数

**2. どの書き方に「デフォルト list の共有」という落とし穴がある？**
- [x] `def f(x, items=[]):`
- [ ] `def f(x, items=None):`
- [ ] `def f(x, items=()):`

**3. list を関数に渡して、その中で `append` すると、元の list は？**
- [x] 書き換わる
- [ ] 書き換わらない
- [ ] 自動的にコピーされる
:::

## 6-4 再帰と docstring

### 再帰：関数が自分自身を呼ぶ

**再帰（recursion）** は、関数が中で自分自身を呼び出すことです。再帰を書くには必ず 2 つのものが必要です：

1. **基底条件（base case）**：いつ止まるか。
2. **再帰ステップ（recursive step）**：基底条件に近づいていくこと。

```python
def factorial(n):
    if n == 0 or n == 1:      # 基底条件（base case）
        return 1
    return n * factorial(n - 1)   # 再帰ステップ（recursive step）

print(factorial(5))    # 120
```

`factorial(3)` を追ってみましょう：

```text
factorial(3) = 3 * factorial(2)
             = 3 * 2 * factorial(1)
             = 3 * 2 * 1
             = 6
```

### フィボナッチ数列

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(10))     # 55
```

この書き方はとても素直ですが、`fib(30)` はとても遅くなります（同じ計算を何度も繰り返すため）。あとで「キャッシュ」と「ループ版」を学ぶと改善できます。

### 再帰 vs ループ

多くの問題はループでも再帰でも解けます。再帰は数学の定義に似た書き方になり、ループのほうがたいてい速く、桁あふれもしにくくなります（Python の再帰の深さはデフォルトで約 1000 段）。

### docstring：関数の説明書

関数の 1 行目に文字列を書くと、それが **docstring** になり、`help()` で見られます：

```python
def add(a, b):
    """a + b の和を返す。"""
    return a + b

help(add)
```

:::tip[💡 小ワザ]
再帰を書くときは、頭の中で 2 つのことを確認しましょう：**いつ止まるか？ 毎回の呼び出しで小さくなっているか？** どちらかが欠けると、無限再帰（`RecursionError`）になることがあります。
:::

:::warning[⚠️ よくある間違い]
基底条件を書き忘れたり、再帰で引数が基底条件に近づかなかったりすると、`RecursionError: maximum recursion depth exceeded` が起きます。
:::

:::example[📝 例題 1：再帰で総和を求める]
**問題**：再帰関数 `total(n)` を書き、1 + 2 + …… + n を返しましょう。

**手順**：

1. 基底条件：`n == 0` のとき 0 を返す。
2. 再帰ステップ：`n + total(n - 1)` を返す。
3. `total(5)` が 15 になるかテストする。

**答え**：

```python
def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(5))    # 15
```
:::

:::example[📝 例題 2：最大公約数]
**問題**：ユークリッドの互除法で、再帰的な `gcd(a, b)` を書きましょう。

**手順**：

1. 基底条件：`b == 0` のとき `a` を返す。
2. 再帰ステップ：`gcd(b, a % b)` を返す。

**答え**：

```python
def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

print(gcd(12, 18))    # 6
```
:::

:::try[🧪 やってみよう]
`factorial(n)` をループで書き直し、2 つのバージョンを比べてみましょう。
:::

:::challenge[🔥 チャレンジ]
再帰関数 `count_down(n)` を書き、n から 1 までカウントダウンして出力し、最後に `"Go!"` と出力しましょう。
:::

:::key[🔑 用語カード]
**関数**：名前の付いたコードのまとまり。**仮引数／実引数**：定義時の名前／呼び出し時に渡す値。**`return`**：結果を呼び出し元に返す。**デフォルト引数**：渡さなかったときに使う値。**`*args`／`**kwargs`**：複数の位置引数／キーワード引数を集める。**スコープ**：変数が有効な範囲。**再帰**：関数が自分自身を呼ぶこと。**docstring**：関数の説明用の文字列。
:::

:::quiz[🧠 小テスト 6-4]
**1. 再帰が無限に呼び出されないために必ず必要なものは？**
- [x] 基底条件（base case）
- [ ] グローバル変数
- [ ] ループ

**2. `def f(n): return 1 if n == 0 else n * f(n - 1)` の `f(4)` は？**
- [x] 24
- [ ] 10
- [ ] 4

**3. docstring は関数のどこに書く？**
- [x] 関数の 1 行目
- [ ] ファイルの最後の行
- [ ] `return` の後ろ
:::

:::tip[💡 ヒント]
商と余りを同時に求めるには、組み込みの `divmod` を使います：`q, r = divmod(17, 5)` → `q=3, r=2`。関数でも `return q, r` と書けば、2 つの値を一度に返せます。
:::

:::exam[🏆 章末テスト：第 6 章]
**1. どのキーワードが関数を定義する？**
- [x] `def`
- [ ] `func`
- [ ] `function`

**2. `def add(a, b): return a + b` のとき、`add(2, 3)` の結果は？**
- [x] 5
- [ ] `a + b`
- [ ] None

**3. `return` のない関数は何を返す？**
- [x] None
- [ ] 0
- [ ] 空の文字列

**4. `f(x=1, y=2)` を呼び出すときに使っているのは？**
- [x] キーワード引数
- [ ] 位置引数
- [ ] デフォルト引数

**5. `def f(a, b=10):` を `f(5)` で呼び出すとき、`b` は？**
- [x] 10
- [ ] 5
- [ ] エラー

**6. `def f(*args):` を定義するとき、`args` は何？**
- [x] tuple
- [ ] dict
- [ ] list

**7. `def f(**kw):` を定義するとき、`kw` は何？**
- [x] dict
- [ ] tuple
- [ ] str

**8. `def f(x, items=[]):` の落とし穴は？**
- [x] デフォルトの list がすべての呼び出しで共有される
- [ ] 引数に list を使えない
- [ ] 必ずキーワード引数で呼ばなければならない

**9. `x = 10` のあと、関数の中で `x = 5; print(x)` を実行すると何を出力する？**
- [x] 5
- [ ] 10
- [ ] None

**10. `factorial(4)` の値は？**
- [x] 24
- [ ] 12
- [ ] 4

**11. `def total(n): return 0 if n == 0 else n + total(n - 1)` のとき、`total(3)` は？**
- [x] 6
- [ ] 3
- [ ] 0

**12. 関数の docstring を見るには、どの組み込み関数を使う？**
- [x] `help()`
- [ ] `print()`
- [ ] `doc()`
:::
