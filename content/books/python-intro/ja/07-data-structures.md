---
title: データ構造：list、tuple、dict、set
order: 7
level: 2
minutes: 26
summary: list でデータの列を保存し、tuple でデータを守り、dict でキーから値を引き、set で重複を除いて集合演算を行う。走査と内包表記も。
---

:::note[📌 この節のポイント]
プログラムは数字を計算するだけでなく、「ひとまとまりの」データも扱います：リスト、座標、辞書のようなデータ、重複のない集合。この章では Python で最もよく使う 4 つのデータ構造、`list`、`tuple`、`dict`、`set` を学びます。
:::

## 7-1 list：順序があって変更可能なリスト

**list（リスト）** は角カッコ `[]` で囲み、中にたくさんの値を入れられ、しかも**変更できます**。

```python
fruits = ["りんご", "バナナ", "みかん"]
print(fruits[0])      # りんご   ← 0 から数える
print(fruits[-1])     # みかん   ← 最後の要素
print(len(fruits))    # 3
```

### スライス（slice）

```python
nums = [10, 20, 30, 40, 50]
print(nums[1:4])      # [20, 30, 40]      ← インデックス 1 から 3 まで（4 は含まない）
print(nums[:3])       # [10, 20, 30]      ← 先頭から 3 まで
print(nums[2:])       # [30, 40, 50]      ← 2 から最後まで
print(nums[::2])      # [10, 30, 50]      ← 1 つおきに取る
print(nums[::-1])     # [50, 40, 30, 20, 10]  ← 逆順
```

### 変更とよく使うメソッド

```python
nums = [1, 2, 3]
nums[0] = 100             # インデックス 0 の値を置き換える
nums.append(4)            # 末尾に追加 → [100, 2, 3, 4]
nums.extend([5, 6])       # 別のリストを後ろにつなげる
nums.insert(1, 50)        # インデックス 1 に 50 を挿入
nums.remove(50)           #「値」50 を削除
last = nums.pop()         # 最後の要素を取り出して削除
nums.sort()               # 小さい順に並べ替える（元の list を変更する）
nums.sort(reverse=True)   # 大きい順に
```

- `in` はその値があるかどうかを調べます：`"バナナ" in fruits` → `True`
- `sorted(nums)` は**新しい**ソート済みリストを返し、元のリストは変えません。
- `sum(nums)`、`max(nums)`、`min(nums)` で合計や最大・最小をすばやく求められます。

### ネストしたリスト

リストの中にリストを入れられます。たとえば表を表すのに便利です：

```python
scores = [[80, 90], [70, 60], [95, 88]]
print(scores[1][0])    # 70  ← 2 行目の 1 番目
```

:::tip[💡 小ワザ]
`sort()` は元のリストを変更し、`sorted()` は新しいリストを返します。元の順序を残したいときは `sorted()` を使いましょう。
:::

:::warning[⚠️ よくある間違い]
`nums[len(nums)]` は `IndexError` になります。インデックスは `len(nums) - 1` までしかないからです。最後の要素は `nums[-1]` で取りましょう。
:::

:::example[📝 例題 1：成績の統計]
**問題**：`scores = [80, 95, 70, 60, 88]` のとき、合計点、平均、最高点、最低点を出力しましょう。

**手順**：

1. `sum()`、`len()` で平均を計算する。
2. `max()`、`min()` で最大値・最小値を探す。
3. f-string で小数第 2 位まで出力する。

**答え**：

```python
scores = [80, 95, 70, 60, 88]
print(f"合計点：{sum(scores)}")
print(f"平均：{sum(scores) / len(scores):.2f}")
print(f"最高：{max(scores)}、最低：{min(scores)}")
```
:::

:::example[📝 例題 2：買い物リスト]
**問題**：空のリスト `cart` を作り、`"りんご"`、`"牛乳"`、`"パン"` を順に追加してから `"牛乳"` を削除し、最後にリストと長さを出力しましょう。

**手順**：

1. `cart = []`。
2. `append()` で 3 つ追加する。
3. `remove("牛乳")` で削除する。
4. `cart` と `len(cart)` を出力する。

**答え**：

```python
cart = []
cart.append("りんご")
cart.append("牛乳")
cart.append("パン")
cart.remove("牛乳")
print(cart)        # ['りんご', 'パン']
print(len(cart))   # 2
```
:::

:::try[🧪 やってみよう]
`nums = [5, 3, 8, 1, 9]` を作り、並べ替える、逆順にする、先頭 3 つの要素を取り出す、をそれぞれ 1 回ずつ出力しましょう。
:::

:::quiz[🧠 小テスト 7-1]
**1. `a = [10, 20, 30]` のとき、`a[1]` は？**
- [x] 20
- [ ] 10
- [ ] 30

**2. `a[-1]` は？**
- [x] 最後の要素
- [ ] 最初の要素
- [ ] エラーになる

**3. `a = [1, 2, 3]` で `a.append([4, 5])` を実行したあと、`len(a)` は？**
- [x] 4
- [ ] 5
- [ ] 6

**4. `[1, 2, 3, 4][1:3]` の結果は？**
- [x] `[2, 3]`
- [ ] `[1, 2]`
- [ ] `[2, 3, 4]`
:::

## 7-2 走査・内包表記・コピーの落とし穴

### リストを走査する

```python
scores = [80, 95, 70]
for s in scores:
    print(s)

for i, s in enumerate(scores):
    print(f"{i + 1} 番目：{s}")
```

### リスト内包表記（list comprehension）

1 行で新しいリストを作ります：`[式 for 変数 in データ]`

```python
squares = [x * x for x in range(1, 6)]
print(squares)                       # [1, 4, 9, 16, 25]

evens = [x for x in range(10) if x % 2 == 0]
print(evens)                         # [0, 2, 4, 6, 8]

names = ["amy", "bob"]
upper = [n.upper() for n in names]
print(upper)                         # ['AMY', 'BOB']
```

### コピーの落とし穴：`b = a` はコピーではない

```python
a = [1, 2, 3]
b = a             # b と a は「同じ」リストを指している！
b.append(4)
print(a)          # [1, 2, 3, 4]  ← a も書き換わった
```

本当にコピーするには（ここで `a = [1, 2, 3]` からやり直します）：

```python
a = [1, 2, 3]
b = a.copy()      # または b = a[:] または b = list(a)
b.append(4)
print(a)          # [1, 2, 3]
```

### ネストしたリストのコピーの落とし穴

```python
grid = [[0] * 3] * 2       # ❌ 2 つの行は実は同じ list
grid[0][0] = 1
print(grid)                # [[1, 0, 0], [1, 0, 0]]

grid = [[0] * 3 for _ in range(2)]   # ✅ 各行が新しい list になる
```

`.copy()`、`[:]`、`list(a)` はどれも**浅いコピー**です：外側のリストは新しくなりますが、内側のリストは共有されたままです。完全に独立した深いコピーが必要なときは、`copy.deepcopy()` を使えます：

```python
import copy
b = copy.deepcopy(a)
```

:::tip[💡 小ワザ]
内包表記は 1 行で書いた `for` ループです。複雑すぎる（2 段より深い）ときは、普通のループに戻したほうが読みやすくなります。
:::

:::warning[⚠️ よくある間違い]
`b = a` は `b` を `a` のもう 1 つの名前にするだけで、コピーではありません。コピーしたいときは `a.copy()` か `a[:]` を使いましょう。
:::

:::example[📝 例題 1：2 乗と絞り込み]
**問題**：内包表記で 1 から 20 までの 2 乗を作り、偶数の 2 乗だけを残しましょう。

**手順**：

1. `[x * x for x in range(1, 21)]` で 2 乗を作る。
2. 条件を加える：2 乗が偶数 → `x` が偶数、ということ。
3. または `if (x * x) % 2 == 0` を使う。

**答え**：

```python
result = [x * x for x in range(1, 21) if (x * x) % 2 == 0]
print(result)
# [4, 16, 36, 64, 100, 144, 196, 256, 324, 400]
```
:::

:::example[📝 例題 2：安全なコピー]
**問題**：成績のデータ `scores = [80, 90]` があります。`backup` にコピーを作り、`backup` に 100 点を追加して、`scores` が書き換わっていないことを確かめましょう。

**手順**：

1. `scores.copy()` で新しいリストを作る。
2. `backup.append(100)` する。
3. 2 つのリストを出力して確認する。

**答え**：

```python
scores = [80, 90]
backup = scores.copy()
backup.append(100)
print(scores)    # [80, 90]
print(backup)    # [80, 90, 100]
```
:::

:::try[🧪 やってみよう]
内包表記で `["apple", "banana", "cherry"]` をすべて大文字に変え、次に長さが 5 より大きい語だけを絞り込みましょう。
:::

:::quiz[🧠 小テスト 7-2]
**1. `[x * 2 for x in [1, 2, 3]]` の結果は？**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**2. `a = [1, 2]`；`b = a`；`b.append(3)` のあと、`a` は？**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] `[3]`

**3. どのメソッドがリストを「本当にコピー」する？**
- [x] `a.copy()`
- [ ] `a = b`
- [ ] `a.append(b)`

**4. `[x for x in range(6) if x % 2 == 1]` の結果は？**
- [x] `[1, 3, 5]`
- [ ] `[0, 2, 4]`
- [ ] `[1, 3, 5, 7]`
:::

## 7-3 tuple と set

### tuple：不変のシーケンス

**tuple（タプル）** は丸カッコ `()` で囲み、作ったあとは**変更できません**。

```python
point = (3, 4)
print(point[0])       # 3
x, y = point          # アンパック（unpacking）
print(x, y)           # 3 4
```

要素が 1 つだけの tuple にはカンマが必要です：`(5,)`。

2 つの変数の値を入れ替えるのは、実は tuple のおかげです：

```python
a, b = 1, 2
a, b = b, a
print(a, b)           # 2 1
```

関数が複数の値を返すときも、実は tuple を返しています：

```python
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([3, 9, 1])
```

**tuple はいつ使う？** データが変わらないときです（座標、日付、辞書のキー）。

### set：重複しない集合

**set（集合）** は波カッコ `{}` または `set()` で作り、中の要素は**重複せず**、**決まった順序もありません**。

```python
s = {1, 2, 2, 3}
print(s)              # {1, 2, 3}  ← 自動的に重複を除く

s.add(4)              # 追加
s.remove(1)           # 削除
print(2 in s)         # True
```

集合演算：

```python
a = {1, 2, 3}
b = {2, 3, 4}
print(a | b)      # 和集合 {1, 2, 3, 4}
print(a & b)      # 積集合 {2, 3}
print(a - b)      # 差集合 {1}
print(a ^ b)      # 対称差集合 {1, 4}
```

`in` で set を調べるのはとても速く（list よりずっと速い）、「このものは前に出てきたか」を判断するのに向いています。

```python
names = ["ミン", "メイ", "ミン", "ホア"]
print(set(names))          # {'ミン', 'メイ', 'ホア'}（順序は一定ではない）
print(list(set(names)))    # リストに戻す
```

:::tip[💡 小ワザ]
重複を除きつつ元の順序を残したいときは、`list(dict.fromkeys(names))` を使えます（7-4 節で dict を扱います）。
:::

:::warning[⚠️ よくある間違い]
`{}` は**空の dict** で、空の set ではありません。空の集合を作るには `set()` と書きます。
:::

:::example[📝 例題 1：重複する名前を見つける]
**問題**：`names = ["ミン", "メイ", "ミン", "ホア", "メイ"]` から、2 回以上出てくる名前を見つけましょう。

**手順**：

1. 空の集合 `seen` と `dups` を用意する。
2. 各名前を走査する：`seen` にあれば `dups` に追加する。
3. そうでなければ `seen` に追加する。
4. `dups` を出力する。

**答え**：

```python
names = ["ミン", "メイ", "ミン", "ホア", "メイ"]
seen = set()
dups = set()
for n in names:
    if n in seen:
        dups.add(n)
    else:
        seen.add(n)
print(dups)      # {'ミン', 'メイ'}（順序は異なることがある）
```
:::

:::example[📝 例題 2：共通の友達]
**問題**：ミンの友達は `{"メイ", "ホア", "チャン"}`、メイの友達は `{"ミン", "ホア", "ジェン"}` です。2 人の共通の友達を出力しましょう。

**手順**：

1. 2 つの set で 2 人それぞれの友達を表す。
2. `&` で積集合を取る。
3. 結果を出力する。

**答え**：

```python
ming = {"メイ", "ホア", "チャン"}
mei = {"ミン", "ホア", "ジェン"}
print(ming & mei)     # {'ホア'}
```
:::

:::try[🧪 やってみよう]
2 つのリスト `[1, 2, 3, 4]` と `[3, 4, 5]` が与えられたとき、集合演算で和集合、積集合、差集合を出力しましょう。
:::

:::quiz[🧠 小テスト 7-3]
**1. `x = (1, 2, 3)` のとき、`x[0] = 9` はできる？**
- [x] できない、tuple は不変だから
- [ ] できる
- [ ] 先に `list()` を使えばよい

**2. `{1, 2, 2, 3}` の長さは？**
- [x] 3
- [ ] 4
- [ ] 2

**3. `set()` で作られるのは？**
- [x] 空の集合
- [ ] 空の辞書
- [ ] 空のリスト

**4. `{1, 2} & {2, 3}` の結果は？**
- [x] `{2}`
- [ ] `{1, 2, 3}`
- [ ] `{1, 3}`
:::

## 7-4 dict：キーで値を引く辞書

**dict（辞書）** は `{キー: 値}` でデータを保存し、**キー（key）** から対応する**値（value）** をすばやく見つけます。

```python
student = {"name": "ミン", "age": 15, "score": 90}
print(student["name"])        # ミン
student["score"] = 95         # 変更
student["city"] = "台北"       # 追加
print(student)
# {'name': 'ミン', 'age': 15, 'score': 95, 'city': '台北'}
```

### 値の取得：`[]` と `.get()`

```python
print(student["email"])               # ❌ KeyError：このキーは存在しない
print(student.get("email"))           # None
print(student.get("email", "なし"))    # 'なし'（自分で決めたデフォルト値）
```

`.get()` で調べるほうが安全で、キーが見つからなくてもプログラムが落ちません。

### dict を走査する

```python
for key in student:
    print(key, student[key])

for key, value in student.items():
    print(f"{key}：{value}")

print(student.keys())      # すべてのキー
print(student.values())    # すべての値
```

### よく使う操作

```python
student.pop("city")         # 削除して値を返す
del student["age"]          # 削除
print("name" in student)    # キーが存在するか確認 → True
print(len(student))         # キーと値の組の数
```

### カウント：`.get()` の定番の使い方

```python
text = "hello world"
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
# {'h': 1, 'e': 1, 'l': 3, 'o': 2, ' ': 1, 'w': 1, 'r': 1, 'd': 1}
```

`collections.Counter` を直接使うこともできます：

```python
from collections import Counter
print(Counter("hello"))    # Counter({'l': 2, 'h': 1, 'e': 1, 'o': 1})
```

### ネストしたデータ（JSON のような形）

```python
book = {
    "title": "Python 入門",
    "tags": ["Python", "プログラミング"],
    "author": {"name": "ビット書房", "year": 2026},
}
print(book["author"]["name"])     # ビット書房
print(book["tags"][0])            # Python
```

:::tip[💡 小ワザ]
`if key in dict:` の代わりに `.get(key, デフォルト値)` を使うと、コードがすっきりして間違いも起きにくくなります。
:::

:::warning[⚠️ よくある間違い]
存在しないキーを `dict[key]` で読むと `KeyError` になります。キーがあるかどうかわからないときは `.get()` を使いましょう。
:::

:::example[📝 例題 1：文字を数える]
**問題**：`word = "banana"` が与えられたとき、辞書を使って各文字が何回出てくるかを求めましょう。

**手順**：

1. `counts = {}`。
2. 各文字を走査し、`counts.get(ch, 0) + 1` で更新する。
3. 辞書を出力する。

**答え**：

```python
word = "banana"
counts = {}
for ch in word:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)     # {'b': 1, 'a': 3, 'n': 2}
```
:::

:::example[📝 例題 2：都市ごとにグループ分けする]
**問題**：`people = [("ミン", "台北"), ("メイ", "高雄"), ("ホア", "台北")]` を都市ごとにグループ分けしましょう。

**手順**：

1. `groups = {}` を用意する。
2. `(name, city)` を走査する。
3. `city` がまだ `groups` にないなら、空のリストを入れておく：`if city not in groups: groups[city] = []`。
4. `groups[city]` に `name` を追加する：`groups[city].append(name)`。
5. 結果を出力する。

**答え**：

```python
people = [("ミン", "台北"), ("メイ", "高雄"), ("ホア", "台北")]
groups = {}
for name, city in people:
    if city not in groups:
        groups[city] = []
    groups[city].append(name)
print(groups)
# {'台北': ['ミン', 'ホア'], '高雄': ['メイ']}
```
:::

:::try[🧪 やってみよう]
`stock = {"りんご": 3, "バナナ": 0}` を作り、`.get()` で `"みかん"` の在庫を調べて「その商品はありません」と出力しましょう。
:::

:::quiz[🧠 小テスト 7-4]
**1. `d = {"a": 1}` のとき、`d["b"]` は？**
- [x] KeyError
- [ ] None を返す
- [ ] 0 を返す

**2. `d.get("b", 0)` は見つからないとき何を返す？**
- [x] 0
- [ ] None
- [ ] KeyError

**3. dict の「キーと値」を走査するにはどのメソッドを使う？**
- [x] `.items()`
- [ ] `.keys()`
- [ ] `.values()`

**4. `counts[ch] = counts.get(ch, 0) + 1` の用途は？**
- [x] カウント：まだ出ていなければ 1 から始め、出ていれば 1 を足す
- [ ] ch を削除する
- [ ] ch を文字列にする
:::

## 7-5 データ構造の選び方

| データ構造 | 順序あり？ | 変更可能？ | 重複可？ | 特徴 | 向いている用途 |
| --- | --- | --- | --- | --- | --- |
| `list` | ✔ | ✔ | ✔ | インデックスでアクセス | 順序のあるデータの列 |
| `tuple` | ✔ | ✘ | ✔ | 不変 | 変わらない組（座標、戻り値） |
| `dict` | ✔（挿入順を保持） | ✔ | キーは重複不可、値は重複可 | キーで値をすばやく引く | 名前のある項目、カウント、表引き |
| `set` | ✘ | ✔ | ✘ | 重複の除去、集合演算 | 重複しない集合、すばやい検索 |

### 総合：生徒の成績管理

「生徒」を dict で表し、すべての生徒を list に入れる——これがいちばんよくあるデータの組み合わせです：

```python
students = [
    {"name": "ミン", "score": 85},
    {"name": "メイ", "score": 92},
    {"name": "ホア", "score": 78},
]
for s in students:
    print(f"{s['name']}：{s['score']}")
```

:::tip[💡 小ワザ]
「順序が必要」→ list、「変更してはいけない」→ tuple、「名前で値を引く」→ dict、「重複を除きたい、集合演算をしたい」→ set。
:::

:::example[📝 例題 1：最高点の生徒]
**問題**：上の `students` から、点数がいちばん高い生徒を探しましょう。

**手順**：

1. まず 1 位を `students[0]` と仮定する。
2. 各生徒を走査し、点数がもっと高ければ更新する。
3. 名前と点数を出力する。

**答え**：

```python
best = students[0]
for s in students:
    if s["score"] > best["score"]:
        best = s
print(f"最高得点：{best['name']}（{best['score']}）")
```
:::

:::example[📝 例題 2：科目ごとの合計点表]
**問題**：`records = [("国語", 85), ("数学", 90), ("国語", 78)]` のとき、辞書を使って各科目の合計点を集計しましょう。

**手順**：

1. 各 `(科目, 点数)` を走査する。
2. `totals[subject] = totals.get(subject, 0) + score` を使う。
3. 辞書を出力する。

**答え**：

```python
records = [("国語", 85), ("数学", 90), ("国語", 78)]
totals = {}
for subject, score in records:
    totals[subject] = totals.get(subject, 0) + score
print(totals)      # {'国語': 163, '数学': 90}
```
:::

:::try[🧪 やってみよう]
`students` を点数の高い順に並べ替えましょう（ヒント：`sorted(students, key=lambda s: s["score"], reverse=True)`。`lambda s: s["score"]` は名前のない小さな関数で、`def score_of(s): return s["score"]` と同じ働きをし、`sorted` にどの値で並べ替えるかを伝えます）。
:::

:::challenge[🔥 チャレンジ]
英文の文を入力し、dict で各「単語」が出現する回数を数えて、多い順に出力するプログラムを書きましょう。
:::

:::key[🔑 用語カード]
**list**：順序があって変更可能なリスト。インデックスでアクセスする。**tuple**：不変のシーケンス。**dict**：キーと値の組で、キーから値を引く。**set**：重複しない集合。**スライス**：`a[start:stop:step]`。**内包表記**：`[式 for 変数 in データ if 条件]`。
:::

:::quiz[🧠 小テスト 7-5]
**1. 「変わらない座標 (x, y)」を保存したいとき、いちばん適しているのは？**
- [x] tuple
- [ ] list
- [ ] dict

**2. 重複するデータを除きたいときは？**
- [x] set
- [ ] list
- [ ] tuple

**3. 「学籍番号」から「名前」をすばやく探したいときは？**
- [x] dict
- [ ] list
- [ ] tuple
:::

:::tip[💡 ヒント]
`a + b` は新しいリストを作りますが、`a.extend(b)` は `b` を `a` の後ろにそのまま付け加えます（その場で変更）。結果は似ていますが、メモリの使われ方が異なります。
:::

:::exam[🏆 章末テスト：第 7 章]
**1. `a = [3, 1, 2]` のとき、`sorted(a)` の結果は？**
- [x] `[1, 2, 3]`
- [ ] `[3, 2, 1]`
- [ ] 戻り値はない

**2. `[1, 2, 3] + [4]` の結果は？**
- [x] `[1, 2, 3, 4]`
- [ ] `[5]`
- [ ] `[1, 2, 3, [4]]`

**3. `len("hello")` と `len(["hello"])` はそれぞれ？**
- [x] 5 と 1
- [ ] 1 と 5
- [ ] 5 と 5

**4. `d = {"a": 1, "b": 2}` のとき、`list(d.keys())` の結果は？**
- [x] `['a', 'b']`
- [ ] `[1, 2]`
- [ ] `['a', 1, 'b', 2]`

**5. どの行でエラーになる？**
- [x] `{1, 2}[0]`
- [ ] `[1, 2][0]`
- [ ] `(1, 2)[0]`

**6. `t = (1, 2, 3)` のとき、`t + (4,)` の結果は？**
- [x] `(1, 2, 3, 4)`
- [ ] エラーになる、tuple は足せない
- [ ] `(1, 2, 3, (4,))`

**7. `s = {1, 2, 3}` で `s.add(2)` を実行したあと、`len(s)` は？**
- [x] 3
- [ ] 4
- [ ] 2

**8. `[x for x in range(4) if x % 2 == 0]` の結果は？**
- [x] `[0, 2]`
- [ ] `[2]`
- [ ] `[0, 2, 4]`

**9. `a = [1, 2]`；`b = a`；`b += [3]` のあと、`a` は？**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] エラー

**10. `d = {}` のとき、`d.get("x")` の結果は？**
- [x] None
- [ ] 0
- [ ] KeyError

**11. インデックスで値を取り出せ「ない」データ構造は？**
- [x] set
- [ ] list
- [ ] tuple

**12. `len(set([1, 1, 2, 3, 3]))` の結果は？**
- [x] 3
- [ ] 5
- [ ] 2
:::
