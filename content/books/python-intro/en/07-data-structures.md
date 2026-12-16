---
title: 'Data Structures: list, tuple, dict, set'
order: 7
level: 2
minutes: 26
summary: Use list to store a sequence of data, tuple to protect data, dict to look up values by key, set to remove duplicates and do set operations, plus iteration and comprehensions.
---

:::note[📌 Key points]
Programs don't just compute numbers — they also handle “whole sequences” of data: lists, coordinates, dictionary-style data, collections without duplicates. In this chapter you will learn Python's four most commonly used data structures: `list`, `tuple`, `dict` and `set`.
:::

## 7-1 list: an ordered, mutable list

A **list** is wrapped in square brackets `[]`; it can hold many values, and it **can be changed**.

```python
fruits = ["apple", "banana", "orange"]
print(fruits[0])      # apple   ← counting starts at 0
print(fruits[-1])     # orange   ← the last one
print(len(fruits))    # 3
```

### Slicing

```python
nums = [10, 20, 30, 40, 50]
print(nums[1:4])      # [20, 30, 40]      ← index 1 to 3 (not including 4)
print(nums[:3])       # [10, 20, 30]      ← from the start up to 3
print(nums[2:])       # [30, 40, 50]      ← from 2 to the end
print(nums[::2])      # [10, 30, 50]      ← every other one
print(nums[::-1])     # [50, 40, 30, 20, 10]  ← reversed
```

### Modifying and common methods

```python
nums = [1, 2, 3]
nums[0] = 100             # replace the value at index 0
nums.append(4)            # add to the end → [100, 2, 3, 4]
nums.extend([5, 6])       # attach another list to the end
nums.insert(1, 50)        # insert 50 at index 1
nums.remove(50)           # remove the “value” 50
last = nums.pop()         # take out and remove the last one
nums.sort()               # sort from small to large (changes the original list)
nums.sort(reverse=True)   # from large to small
```

- `in` checks whether the value exists: `"banana" in fruits` → `True`
- `sorted(nums)` returns a **new** sorted list and does not change the original.
- `sum(nums)`, `max(nums)`, `min(nums)` quickly give the total and the extremes.

### Nested lists

A list can contain other lists — for example, to represent a table:

```python
scores = [[80, 90], [70, 60], [95, 88]]
print(scores[1][0])    # 70  ← the first item of row 2
```

:::tip[💡 Tip]
`sort()` changes the original list, while `sorted()` returns a new list. When you need to keep the original order, use `sorted()`.
:::

:::warning[⚠️ Common mistake]
`nums[len(nums)]` raises `IndexError`, because indexes only go as far as `len(nums) - 1`. For the last element use `nums[-1]`.
:::

:::example[📝 Example 1: Score statistics]
**Question**: `scores = [80, 95, 70, 60, 88]` — print the total, average, highest and lowest.

**Steps**:

1. Use `sum()` and `len()` to compute the average.
2. Use `max()` and `min()` for the extremes.
3. Print to two decimal places with an f-string.

**Answer**:

```python
scores = [80, 95, 70, 60, 88]
print(f"Total: {sum(scores)}")
print(f"Average: {sum(scores) / len(scores):.2f}")
print(f"Highest: {max(scores)}, lowest: {min(scores)}")
```
:::

:::example[📝 Example 2: Shopping list]
**Question**: Create an empty list `cart`, add `"apple"`, `"milk"` and `"bread"` in order, then remove `"milk"`, and finally print the list and its length.

**Steps**:

1. `cart = []`.
2. Add the three items with `append()`.
3. Remove with `remove("milk")`.
4. Print `cart` and `len(cart)`.

**Answer**:

```python
cart = []
cart.append("apple")
cart.append("milk")
cart.append("bread")
cart.remove("milk")
print(cart)        # ['apple', 'bread']
print(len(cart))   # 2
```
:::

:::try[🧪 Try it]
Create `nums = [5, 3, 8, 1, 9]`, sort it, reverse it, and take out the first three elements — printing once after each step.
:::

:::quiz[🧠 Quiz 7-1]
**1. `a = [10, 20, 30]` — what is `a[1]`?**
- [x] 20
- [ ] 10
- [ ] 30

**2. What is `a[-1]`?**
- [x] The last element
- [ ] The first element
- [ ] An error

**3. `a = [1, 2, 3]` — after `a.append([4, 5])`, what is `len(a)`?**
- [x] 4
- [ ] 5
- [ ] 6

**4. What is the result of `[1, 2, 3, 4][1:3]`?**
- [x] `[2, 3]`
- [ ] `[1, 2]`
- [ ] `[2, 3, 4]`
:::

## 7-2 Iteration, comprehensions and the copy trap

### Iterating over a list

```python
scores = [80, 95, 70]
for s in scores:
    print(s)

for i, s in enumerate(scores):
    print(f"Item {i + 1}: {s}")
```

### List comprehension

Produce a new list in one line: `[expression for variable in data]`

```python
squares = [x * x for x in range(1, 6)]
print(squares)                       # [1, 4, 9, 16, 25]

evens = [x for x in range(10) if x % 2 == 0]
print(evens)                         # [0, 2, 4, 6, 8]

names = ["amy", "bob"]
upper = [n.upper() for n in names]
print(upper)                         # ['AMY', 'BOB']
```

### The copy trap: `b = a` is not a copy

```python
a = [1, 2, 3]
b = a             # b and a point at the “same” list!
b.append(4)
print(a)          # [1, 2, 3, 4]  ← a was changed too
```

To really make a copy (starting again from `a = [1, 2, 3]`):

```python
a = [1, 2, 3]
b = a.copy()      # or b = a[:] or b = list(a)
b.append(4)
print(a)          # [1, 2, 3]
```

### The copy trap with nested lists

```python
grid = [[0] * 3] * 2       # ❌ the two rows are actually the same list
grid[0][0] = 1
print(grid)                # [[1, 0, 0], [1, 0, 0]]

grid = [[0] * 3 for _ in range(2)]   # ✅ every row is new
```

Note that `.copy()`, `[:]` and `list(a)` are all **shallow copies**: the outer list is new, but any inner lists are still shared. When you need a fully independent deep copy, use `copy.deepcopy()`:

```python
import copy
b = copy.deepcopy(a)
```

:::tip[💡 Tip]
A comprehension is just a `for` loop written on one line. When it gets too complicated (more than two levels), it is better to go back to an ordinary loop — it reads more easily.
:::

:::warning[⚠️ Common mistake]
`b = a` only makes `b` another name for `a`; it is not a copy. To copy, use `a.copy()` or `a[:]`.
:::

:::example[📝 Example 1: Squares and filtering]
**Question**: Use a comprehension to produce the squares of 1 to 20, keeping only the squares of even numbers.

**Steps**:

1. `[x * x for x in range(1, 21)]` produces the squares.
2. Add a condition: an even square → means `x` is even.
3. Or use `if (x * x) % 2 == 0`.

**Answer**:

```python
result = [x * x for x in range(1, 21) if (x * x) % 2 == 0]
print(result)
# [4, 16, 36, 64, 100, 144, 196, 256, 324, 400]
```
:::

:::example[📝 Example 2: A safe copy]
**Question**: You have a set of scores `scores = [80, 90]`. Copy it to `backup`, add 100 to `backup`, and confirm that `scores` was not changed.

**Steps**:

1. Create a new list with `scores.copy()`.
2. Do `backup.append(100)`.
3. Print both lists to confirm.

**Answer**:

```python
scores = [80, 90]
backup = scores.copy()
backup.append(100)
print(scores)    # [80, 90]
print(backup)    # [80, 90, 100]
```
:::

:::try[🧪 Try it]
Use a comprehension to turn `["apple", "banana", "cherry"]` all into uppercase, then filter out the words whose length is greater than 5.
:::

:::quiz[🧠 Quiz 7-2]
**1. What is the result of `[x * 2 for x in [1, 2, 3]]`?**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**2. `a = [1, 2]`; `b = a`; after `b.append(3)`, what is `a`?**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] `[3]`

**3. Which method makes a real copy of a list?**
- [x] `a.copy()`
- [ ] `a = b`
- [ ] `a.append(b)`

**4. What is the result of `[x for x in range(6) if x % 2 == 1]`?**
- [x] `[1, 3, 5]`
- [ ] `[0, 2, 4]`
- [ ] `[1, 3, 5, 7]`
:::

## 7-3 tuple and set

### tuple: an immutable sequence

A **tuple** is wrapped in round brackets `()`; once created it **cannot be changed**.

```python
point = (3, 4)
print(point[0])       # 3
x, y = point          # unpacking
print(x, y)           # 3 4
```

A tuple with only one element needs a comma: `(5,)`.

Swapping the values of two variables actually relies on tuples:

```python
a, b = 1, 2
a, b = b, a
print(a, b)           # 2 1
```

When a function returns multiple values, it is actually returning a tuple:

```python
def min_max(nums):
    return min(nums), max(nums)

low, high = min_max([3, 9, 1])
```

**When to use a tuple?** When the data will not change (coordinates, dates, dict keys).

### set: a collection without duplicates

A **set** is created with curly braces `{}` or `set()`. Its elements **do not repeat**, and it has **no fixed order**.

```python
s = {1, 2, 2, 3}
print(s)              # {1, 2, 3}  ← duplicates removed automatically

s.add(4)              # add
s.remove(1)           # remove
print(2 in s)         # True
```

Set operations:

```python
a = {1, 2, 3}
b = {2, 3, 4}
print(a | b)      # union {1, 2, 3, 4}
print(a & b)      # intersection {2, 3}
print(a - b)      # difference {1}
print(a ^ b)      # symmetric difference {1, 4}
```

`in` is very fast on a set (much faster than on a list), which makes it great for “has this thing appeared before?” checks.

```python
names = ["Ming", "Mei", "Ming", "Hua"]
print(set(names))          # {'Ming', 'Mei', 'Hua'} (order not fixed)
print(list(set(names)))    # convert back to a list
```

:::tip[💡 Tip]
If you want to remove duplicates and still keep the original order, use `list(dict.fromkeys(names))` (you will meet dict in section 7-4).
:::

:::warning[⚠️ Common mistake]
`{}` is an **empty dict**, not an empty set. To create an empty set, write `set()`.
:::

:::example[📝 Example 1: Find the repeated names]
**Question**: `names = ["Ming", "Mei", "Ming", "Hua", "Mei"]` — find the names that appear more than once.

**Steps**:

1. Prepare empty sets `seen` and `dups`.
2. Walk each name: if it is in `seen`, add it to `dups`.
3. Otherwise add it to `seen`.
4. Print `dups`.

**Answer**:

```python
names = ["Ming", "Mei", "Ming", "Hua", "Mei"]
seen = set()
dups = set()
for n in names:
    if n in seen:
        dups.add(n)
    else:
        seen.add(n)
print(dups)      # {'Ming', 'Mei'} (order may vary)
```
:::

:::example[📝 Example 2: Mutual friends]
**Question**: Ming's friends are `{"Mei", "Hua", "Qiang"}` and Mei's friends are `{"Ming", "Hua", "Zhen"}`. Print their mutual friends.

**Steps**:

1. Represent the two friends with two sets.
2. Use `&` to get the intersection.
3. Print the result.

**Answer**:

```python
ming = {"Mei", "Hua", "Qiang"}
mei = {"Ming", "Hua", "Zhen"}
print(ming & mei)     # {'Hua'}
```
:::

:::try[🧪 Try it]
Given the two lists `[1, 2, 3, 4]` and `[3, 4, 5]`, use set operations to print the union, intersection and difference.
:::

:::quiz[🧠 Quiz 7-3]
**1. `x = (1, 2, 3)` — can you do `x[0] = 9`?**
- [x] No, a tuple is immutable
- [ ] Yes
- [ ] You must use `list()` first

**2. What is the length of `{1, 2, 2, 3}`?**
- [x] 3
- [ ] 4
- [ ] 2

**3. What does `set()` create?**
- [x] An empty set
- [ ] An empty dict
- [ ] An empty list

**4. What is the result of `{1, 2} & {2, 3}`?**
- [x] `{2}`
- [ ] `{1, 2, 3}`
- [ ] `{1, 3}`
:::

## 7-4 dict: a dictionary that looks up values by key

A **dict** stores data as `{key: value}`, and quickly finds the matching **value** through a **key**.

```python
student = {"name": "Ming", "age": 15, "score": 90}
print(student["name"])        # Ming
student["score"] = 95         # modify
student["city"] = "Taipei"       # add
print(student)
# {'name': 'Ming', 'age': 15, 'score': 95, 'city': 'Taipei'}
```

### Getting values: `[]` and `.get()`

```python
print(student["email"])               # ❌ KeyError: no such key
print(student.get("email"))           # None
print(student.get("email", "none"))    # 'none' (custom default)
```

Looking things up with `.get()` is safer — the program will not crash just because a key is missing.

### Iterating over a dict

```python
for key in student:
    print(key, student[key])

for key, value in student.items():
    print(f"{key}: {value}")

print(student.keys())      # all keys
print(student.values())    # all values
```

### Common operations

```python
student.pop("city")         # delete and return the value
del student["age"]          # delete
print("name" in student)    # check whether the key exists → True
print(len(student))         # how many key-value pairs
```

### Counting: the classic use of `.get()`

```python
text = "hello world"
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
# {'h': 1, 'e': 1, 'l': 3, 'o': 2, ' ': 1, 'w': 1, 'r': 1, 'd': 1}
```

You can also use `collections.Counter` directly:

```python
from collections import Counter
print(Counter("hello"))    # Counter({'l': 2, 'h': 1, 'e': 1, 'o': 1})
```

### Nested data (like JSON)

```python
book = {
    "title": "Python from Scratch",
    "tags": ["Python", "programming"],
    "author": {"name": "BitStudy", "year": 2026},
}
print(book["author"]["name"])     # BitStudy
print(book["tags"][0])            # Python
```

:::tip[💡 Tip]
Use `.get(key, default)` instead of `if key in dict:` — the code is shorter and less likely to go wrong.
:::

:::warning[⚠️ Common mistake]
Reading a key that does not exist with `dict[key]` raises `KeyError`. When you are not sure whether a key exists, use `.get()`.
:::

:::example[📝 Example 1: Character counting]
**Question**: Given `word = "banana"`, use a dict to count how many times each letter appears.

**Steps**:

1. `counts = {}`.
2. Walk each letter and update with `counts.get(ch, 0) + 1`.
3. Print the dict.

**Answer**:

```python
word = "banana"
counts = {}
for ch in word:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)     # {'b': 1, 'a': 3, 'n': 2}
```
:::

:::example[📝 Example 2: Group by city]
**Question**: `people = [("Ming", "Taipei"), ("Mei", "Kaohsiung"), ("Hua", "Taipei")]` — group them by city.

**Steps**:

1. Prepare `groups = {}`.
2. Walk `(name, city)`.
3. If `city` is not in `groups` yet, put an empty list there first: `if city not in groups: groups[city] = []`.
4. Add `name` to `groups[city]`: `groups[city].append(name)`.
5. Print the result.

**Answer**:

```python
people = [("Ming", "Taipei"), ("Mei", "Kaohsiung"), ("Hua", "Taipei")]
groups = {}
for name, city in people:
    if city not in groups:
        groups[city] = []
    groups[city].append(name)
print(groups)
# {'Taipei': ['Ming', 'Hua'], 'Kaohsiung': ['Mei']}
```
:::

:::try[🧪 Try it]
Create `stock = {"apple": 3, "banana": 0}`, use `.get()` to look up the stock of `"orange"` and print “No such item”.
:::

:::quiz[🧠 Quiz 7-4]
**1. `d = {"a": 1}` — what does `d["b"]` do?**
- [x] KeyError
- [ ] Returns None
- [ ] Returns 0

**2. What does `d.get("b", 0)` return when the key is not found?**
- [x] 0
- [ ] None
- [ ] KeyError

**3. Which method iterates over a dict's “keys and values”?**
- [x] `.items()`
- [ ] `.keys()`
- [ ] `.values()`

**4. What is `counts[ch] = counts.get(ch, 0) + 1` used for?**
- [x] Counting: start at 1 if it has not appeared, add 1 if it has
- [ ] Deleting ch
- [ ] Turning ch into a string
:::

## 7-5 How to choose a data structure?

| Data structure | Ordered? | Mutable? | Can repeat? | Features | Good for |
| --- | --- | --- | --- | --- | --- |
| `list` | ✔ | ✔ | ✔ | Access by index | A sequence of data in order |
| `tuple` | ✔ | ✘ | ✔ | Immutable | Combinations that don't change (coordinates, return values) |
| `dict` | ✔ (insertion order) | ✔ | Keys unique, values may repeat | Fast lookup by key | Named fields, counting, lookup tables |
| `set` | ✘ | ✔ | ✘ | Deduplication, set operations | Collections without duplicates, fast checks |

### Putting it together: managing student scores

Represent each “student” as a dict and put all the students in a list — this is the most common combination of data:

```python
students = [
    {"name": "Ming", "score": 85},
    {"name": "Mei", "score": 92},
    {"name": "Hua", "score": 78},
]
for s in students:
    print(f"{s['name']}: {s['score']}")
```

:::tip[💡 Tip]
“Need order” → list; “need immutability” → tuple; “look up a value by name” → dict; “remove duplicates or do set operations” → set.
:::

:::example[📝 Example 1: The student with the highest score]
**Question**: From the `students` above, find the student with the highest score.

**Steps**:

1. First assume the top student is `students[0]`.
2. Walk each student; if the score is higher, update.
3. Print the name and score.

**Answer**:

```python
best = students[0]
for s in students:
    if s["score"] > best["score"]:
        best = s
print(f"Highest: {best['name']} ({best['score']})")
```
:::

:::example[📝 Example 2: Total per subject]
**Question**: `records = [("Chinese", 85), ("Math", 90), ("Chinese", 78)]` — use a dict to total the scores for each subject.

**Steps**:

1. Walk each `(subject, score)`.
2. Use `totals[subject] = totals.get(subject, 0) + score`.
3. Print the dict.

**Answer**:

```python
records = [("Chinese", 85), ("Math", 90), ("Chinese", 78)]
totals = {}
for subject, score in records:
    totals[subject] = totals.get(subject, 0) + score
print(totals)      # {'Chinese': 163, 'Math': 90}
```
:::

:::try[🧪 Try it]
Sort `students` by score from highest to lowest (hint: `sorted(students, key=lambda s: s["score"], reverse=True)`; `lambda s: s["score"]` is a small unnamed function, equivalent to `def score_of(s): return s["score"]`, which tells `sorted` which value to sort by).
:::

:::challenge[🔥 Challenge]
Write a program that takes an English sentence as input, uses a dict to count how many times each “word” appears, and prints them from most frequent to least frequent.
:::

:::key[🔑 Glossary]
**list**: an ordered, mutable list accessed by index. **tuple**: an immutable sequence. **dict**: key-value pairs, looked up by key. **set**: a collection without duplicates. **Slice**: `a[start:stop:step]`. **Comprehension**: `[expression for variable in data if condition]`.
:::

:::quiz[🧠 Quiz 7-5]
**1. To store a “coordinate (x, y) that never changes”, which is the best choice?**
- [x] tuple
- [ ] list
- [ ] dict

**2. To remove duplicate data, which do you use?**
- [x] set
- [ ] list
- [ ] tuple

**3. To quickly look up a “name” by “student ID”, which do you use?**
- [x] dict
- [ ] list
- [ ] tuple
:::

:::tip[💡 Tip]
`a + b` creates a new list, while `a.extend(b)` appends `b` directly to the end of `a` (modifying it in place); the two produce similar results, but their memory use differs.
:::

:::exam[🏆 Chapter 7 test]
**1. `a = [3, 1, 2]` — what is the result of `sorted(a)`?**
- [x] `[1, 2, 3]`
- [ ] `[3, 2, 1]`
- [ ] No return value

**2. What is the result of `[1, 2, 3] + [4]`?**
- [x] `[1, 2, 3, 4]`
- [ ] `[5]`
- [ ] `[1, 2, 3, [4]]`

**3. What are `len("hello")` and `len(["hello"])` respectively?**
- [x] 5 and 1
- [ ] 1 and 5
- [ ] 5 and 5

**4. `d = {"a": 1, "b": 2}` — what is the result of `list(d.keys())`?**
- [x] `['a', 'b']`
- [ ] `[1, 2]`
- [ ] `['a', 1, 'b', 2]`

**5. Which line raises an error?**
- [x] `{1, 2}[0]`
- [ ] `[1, 2][0]`
- [ ] `(1, 2)[0]`

**6. `t = (1, 2, 3)` — what is the result of `t + (4,)`?**
- [x] `(1, 2, 3, 4)`
- [ ] An error: tuples cannot be added
- [ ] `(1, 2, 3, (4,))`

**7. `s = {1, 2, 3}` — after `s.add(2)`, what is `len(s)`?**
- [x] 3
- [ ] 4
- [ ] 2

**8. What is the result of `[x for x in range(4) if x % 2 == 0]`?**
- [x] `[0, 2]`
- [ ] `[2]`
- [ ] `[0, 2, 4]`

**9. `a = [1, 2]`; `b = a`; after `b += [3]`, what is `a`?**
- [x] `[1, 2, 3]`
- [ ] `[1, 2]`
- [ ] An error

**10. `d = {}` — what is the result of `d.get("x")`?**
- [x] None
- [ ] 0
- [ ] KeyError

**11. Which data structure “cannot” get a value by index?**
- [x] set
- [ ] list
- [ ] tuple

**12. What is the result of `len(set([1, 1, 2, 3, 3]))`?**
- [x] 3
- [ ] 5
- [ ] 2
:::
