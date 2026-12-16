---
title: 'Loops: for and while'
order: 5
level: 2
minutes: 22
summary: 'Let the computer repeat work for you: `for` walks over ranges and data, `while` keeps going while a condition is true, plus `break`, `continue` and nested loops.'
---

:::note[📌 Key points]
In this chapter you will learn: ① repeat a fixed number of times with `for` ② keep repeating while a condition holds with `while` ③ control loops with `break` and `continue` ④ write nested loops.
:::

## 5-1 for loops and range

Imagine you want to print the numbers 1 to 100. Writing 100 `print` statements is silly. A **loop** lets the computer do the repeating for you:

```python
for i in range(5):
    print(i)
```

Output:

```text
0
1
2
3
4
```

Breaking it down:

- `for` means “for each … do …”.
- `range(5)` produces the five numbers `0, 1, 2, 3, 4` (**not including 5**).
- `i` is the number you get on each round (you can choose the variable name yourself).
- The code to repeat inside the loop must be **indented**.

### Common ways to write range

| Form | Numbers produced | Explanation |
| --- | --- | --- |
| `range(5)` | 0, 1, 2, 3, 4 | Starts at 0, stops before 5 |
| `range(1, 6)` | 1, 2, 3, 4, 5 | Starts at 1, stops before 6 |
| `range(2, 11, 2)` | 2, 4, 6, 8, 10 | Add 2 each time (step) |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 | Negative step → counts down |

```python
for i in range(1, 6):
    print("Round", i, "time")
```

### Walking through a string

`for` can also walk through each character of a string one by one:

```python
for ch in "Python":
    print(ch)
print("Done")
```

### Accumulator: adding up the results

```python
total = 0
for i in range(1, 11):
    total += i          # same as total = total + i
print(total)            # 55
```

`total += i` is shorthand for “add `i` to `total` and store it back”.

:::tip[💡 Tip]
`range(10)` is 0 to 9, not 1 to 10! To count to 10 you need `range(1, 11)`. This is the mistake beginners make most often.
:::

:::warning[⚠️ Common mistake]
Forgetting the colon `:` after the loop header, or not indenting the code inside the loop, both produce a `SyntaxError` / `IndentationError`.
:::

:::example[📝 Example 1: Squares from 1 to 10]
**Question**: Use a `for` loop to print 1², 2², …, 10².

**Steps**:

1. `range(1, 11)` produces 1 through 10.
2. Compute the square with `i ** 2`.
3. Print it with an f-string.

**Answer**:

```python
for i in range(1, 11):
    print(f"{i} squared is {i ** 2}")
```
:::

:::example[📝 Example 2: Sum from 1 to 100]
**Question**: Use a loop to compute 1 + 2 + 3 + … + 100.

**Steps**:

1. Set up a variable `total = 0`.
2. Walk 1 through 100 with `range(1, 101)`.
3. On each round add `i` to `total`.
4. Print `total` after the loop ends.

**Answer**:

```python
total = 0
for i in range(1, 101):
    total += i
print(total)     # 5050
```
:::

:::try[🧪 Try it]
Use `range` to print a countdown from 10 to 1, then print all the even numbers from 0 to 20.
:::

:::quiz[🧠 Quiz 5-1]
**1. What does `for i in range(3): print(i)` print?**
- [x] 0 1 2
- [ ] 1 2 3
- [ ] 1 2 3 4

**2. Which numbers does `range(1, 5)` produce?**
- [x] 1, 2, 3, 4
- [ ] 1, 2, 3, 4, 5
- [ ] 0, 1, 2, 3, 4

**3. How many numbers are in `range(2, 10, 2)`?**
- [x] 4 (2, 4, 6, 8)
- [ ] 5 (2, 4, 6, 8, 10)
- [ ] 3

**4. To make a loop run 10 times, which should you use?**
- [x] `for i in range(10):`
- [ ] `for i in range(1, 10):`
- [ ] `for i in 10:`
:::

## 5-2 while loops: keep going while the condition holds

`for` suits the case where you “know how many times”; **`while`** suits the case where you “don't know how many times, you only know when to stop”:

```python
count = 3
while count > 0:
    print(count)
    count -= 1      # you must change a variable in the condition!
print("Liftoff!")
```

Order of execution:

1. Check the condition `count > 0`.
2. Condition holds → run the code inside the loop.
3. Go back to step 1. Condition fails → leave the loop.

### Infinite loops

If the condition is always true, the program keeps running forever (you can interrupt it with `Ctrl + C`):

```python
# ❌ count never changes, so it never stops
count = 3
while count > 0:
    print(count)
```

### break: leave the loop immediately

```python
while True:
    answer = input("Enter the password: ")
    if answer == "1234":
        print("Correct!")
        break
    print("Wrong password, try again")
```

`while True:` plus `break` is a very common “keep asking until it is right” pattern.

### continue: skip this round

```python
for i in range(1, 6):
    if i == 3:
        continue        # skip 3, go on to the next round
    print(i)            # 1 2 4 5
```

### for or while?

| Situation | Which to use |
| --- | --- |
| You know how many times to run (e.g. 1 to 100) | `for` |
| You know the range or have a sequence of data | `for` |
| Keep going until some condition stops it (e.g. entering a password) | `while` |

:::tip[💡 Tip]
When writing a `while` loop, first ask yourself: “When will it stop? Which line makes the condition False?” If you cannot answer, it will probably turn into an infinite loop.
:::

:::warning[⚠️ Common mistake]
Forgetting to change the counter inside a `while` loop (for example, forgetting `count -= 1`) makes the program never stop.
:::

:::example[📝 Example 1: Password retry]
**Question**: Keep asking the user for a password until they enter `"open"`; print “Try again” on every wrong answer.

**Steps**:

1. Use `while True` to keep asking.
2. Use `if` to check whether it equals `"open"`.
3. If it is right, `break`; if not, print a hint and continue.

**Answer**:

```python
while True:
    pwd = input("Password: ")
    if pwd == "open":
        print("Welcome!")
        break
    print("Try again")
```
:::

:::example[📝 Example 2: Count the digits of a number]
**Question**: Given the integer `n = 12345`, use a `while` loop to count how many digits it has.

**Steps**:

1. Set up a counter `digits = 0`.
2. While `n > 0`, divide `n` by 10 (`n //= 10`) and do `digits += 1`.
3. Print `digits` after the loop ends.

**Answer**:

```python
n = 12345
digits = 0
while n > 0:
    n //= 10
    digits += 1
print(digits)     # 5
```
:::

:::try[🧪 Try it]
Write a `while` loop that starts at 1, multiplies by 2 each time, and prints every result less than 1000 (1, 2, 4, 8, …).
:::

:::quiz[🧠 Quiz 5-2]
**1. When does a `while` loop stop?**
- [x] When the condition becomes False
- [ ] It always stops after one run
- [ ] Only when you press Ctrl+C

**2. Assuming `x = 1` at the start, which of these `while` loops becomes an infinite loop?**
- [x] `while x > 0: print(x)` (x never changes)
- [ ] `while x > 0: x -= 1`
- [ ] `while False: print(x)`

**3. What does `break` do?**
- [x] Leaves the current loop immediately
- [ ] Skips this round and continues to the next
- [ ] Ends the whole program

**4. What does the program below print?**

```python
for i in range(1, 5):
    if i == 2:
        continue
    print(i)
```
- [x] 1, 3, 4
- [ ] 1, 2, 3, 4
- [ ] 1
:::

## 5-3 Nested loops: a loop inside a loop

You can put one `for` inside another `for`. Each time the outer loop runs once, the inner loop runs all the way through.

```python
for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end=" ")
    print()     # move to the next line
```

Output:

```text
1 2 3
2 4 6
3 6 9
```

The inner loop runs a total of 3 × 3 = 9 times.

### Printing shapes

```python
for i in range(1, 6):
    print("*" * i)
```

Output:

```text
*
**
***
****
*****
```

### break only leaves one level

```python
for i in range(3):
    for j in range(3):
        if j == 1:
            break       # only leaves the inner for j
        print(i, j)
```

:::tip[💡 Tip]
Before writing a nested loop, think clearly about “what the outer loop is responsible for and what the inner loop is responsible for”. For the times table, for example: the outer loop is “which row” and the inner loop is “each cell of that row”.
:::

:::warning[⚠️ Common mistake]
Using the same variable name in the inner loop as in the outer loop (e.g. outer `i`, inner `i` too) overwrites the outer loop variable's current value; if the outer loop still needs that value in the same round, things go wrong. Use different names (`i`, `j`).
:::

:::example[📝 Example 1: Times table]
**Question**: Print the 1 to 9 times table, with a tab between each cell.

**Steps**:

1. Outer `i` goes from 1 to 9.
2. Inner `j` goes from 1 to 9; print `i * j`, ending with `end="\t"`.
3. After the inner loop finishes, `print()` moves to a new line.

**Answer**:

```python
for i in range(1, 10):
    for j in range(1, 10):
        print(f"{j}×{i}={i * j}", end="\t")
    print()
```
:::

:::example[📝 Example 2: Right triangle of numbers]
**Question**: Print a 5-level number triangle:

```text
1
1 2
1 2 3
1 2 3 4
1 2 3 4 5
```

**Steps**:

1. Outer `i` goes from 1 to 5, representing the level.
2. Inner `j` goes from 1 to `i`, printing `j`.
3. Use `end=" "` to keep the numbers on the same line, and move to a new line after each level.

**Answer**:

```python
for i in range(1, 6):
    for j in range(1, i + 1):
        print(j, end=" ")
    print()
```
:::

:::try[🧪 Try it]
Rewrite the times table using `while`; then try printing an upside-down triangle of stars.
:::

:::quiz[🧠 Quiz 5-3]
**1. If the outer loop runs 3 times and the inner loop runs 4 times, how many times does the inner loop's code run in total?**
- [x] 12 times
- [ ] 7 times
- [ ] 4 times

**2. A `break` inside the inner loop exits which loop?**
- [x] Only the inner loop
- [ ] Both the inner and outer loops at once
- [ ] The whole program

**3. To print a 4-level right triangle of stars, the best approach is?**
- [x] Outer loop controls the number of rows, inner loop controls how many `*` go on that row
- [ ] Repeat one `print("*" * 4)` four times
- [ ] Only one loop is allowed
:::

## 5-4 Walking over data and handy techniques

A few notations used below: square brackets `[]` around a series of values make a list, for example `numbers = [3, 7, 2, 9, 4]`; `numbers[0]` is the first item of the list (indexing starts at 0); `for x in a_list` visits each element of the list one by one. For list comprehensions, just get the idea for now — Chapter 7 covers lists in full.

`for` is not limited to `range`; it can also walk over strings, lists (covered in detail in Chapter 7) and dicts.

### enumerate: get the position and the value at the same time

```python
fruits = ["apple", "banana", "orange"]
for i, fruit in enumerate(fruits, start=1):
    print(i, fruit)
# 1 apple
# 2 banana
# 3 orange
```

### zip: pair up two sequences

```python
names = ["Ming", "Hua", "Mei"]
scores = [90, 85, 78]
for name, score in zip(names, scores):
    print(f"{name}: {score} points")
```

### Finding the maximum

```python
numbers = [3, 7, 2, 9, 4]
best = numbers[0]
for n in numbers:
    if n > best:
        best = n
print(best)     # 9
```

### Reversing a string

```python
s = "Python"
rev = ""
for ch in s:
    rev = ch + rev
print(rev)      # nohtyP
```

### List comprehension: a loop written on one line

Once you are comfortable, you can use a **list comprehension** to write “walk → filter / transform” on a single line:

```python
squares = [x * x for x in range(1, 6)]
print(squares)          # [1, 4, 9, 16, 25]

evens = [x for x in range(1, 11) if x % 2 == 0]
print(evens)            # [2, 4, 6, 8, 10]
```

:::tip[💡 Tip]
`sum()`, `len()`, `max()` and `min()` are ready-made functions — for the total, length, maximum and minimum of a list you do not need to write a loop yourself.
:::

:::example[📝 Example 1: Computing the average score]
**Question**: `scores = [80, 95, 70, 60, 88]` — use a loop to compute the total and the average.

**Steps**:

1. Walk the list and add each score to `total`.
2. Divide by `len(scores)`.
3. Print to two decimal places.

**Answer**:

```python
scores = [80, 95, 70, 60, 88]
total = 0
for s in scores:
    total += s
print(f"Average: {total / len(scores):.2f}")   # Average: 78.60
```
:::

:::example[📝 Example 2: List the passing scores]
**Question**: From `scores = [55, 90, 72, 45, 88]`, pick out the scores of 60 or more and store them in a new list.

**Steps**:

1. Use a list comprehension to walk through each score.
2. Add `if s >= 60` to filter.
3. Print the new list.

**Answer**:

```python
scores = [55, 90, 72, 45, 88]
passed = [s for s in scores if s >= 60]
print(passed)     # [90, 72, 88]
```
:::

:::try[🧪 Try it]
Use `enumerate` to print the index and the value of the list `["A", "B", "C"]`; then use `zip` to pair up two lists.
:::

:::challenge[🔥 Challenge]
Print all the numbers from 1 to 100 that leave a remainder of 1 when divided by 3, and compute their sum.
:::

:::key[🔑 Glossary]
**`for`**: a loop that walks over a range or data. **`range`**: produces a sequence of numbers. **`while`**: repeats while the condition holds. **`break`**: leaves the loop. **`continue`**: skips this round. **Nested loop**: a loop inside a loop. **List comprehension**: `[expression for variable in data if condition]`.
:::

:::quiz[🧠 Quiz 5-4]
**1. What is the first element of `enumerate(["a", "b"])`?**
- [x] `(0, "a")`
- [ ] `(1, "a")`
- [ ] `"a"`

**2. What does `zip([1, 2], ["a", "b"])` pair up?**
- [x] `(1, "a")`, `(2, "b")`
- [ ] `[1, 2, "a", "b"]`
- [ ] `(1, 2)`, `("a", "b")`

**3. To get both the “index” and the “element” with `for`, which should you use?**
- [x] `enumerate`
- [ ] `zip`
- [ ] `range`
:::

:::tip[💡 Tip]
`for ... else`: if the loop is not interrupted by `break`, the code in `else` runs — great for the “print a hint if nothing is found” pattern.
:::

:::exam[🏆 Chapter 5 test]
**1. What does `for i in range(4): print(i)` print, in order?**
- [x] 0, 1, 2, 3
- [ ] 1, 2, 3, 4
- [ ] 0, 1, 2, 3, 4

**2. In `for i in range(3, 8, 2):`, the values of `i` are, in order?**
- [x] 3, 5, 7
- [ ] 3, 4, 5, 6, 7
- [ ] 3, 5, 7, 9

**3. Assuming `x = 1` at the start, which line makes a `while` loop infinite?**
- [x] `while x < 5: print(x)`
- [ ] `while x < 5: x += 1`
- [ ] `while False: print(x)`

**4. How many times does `print` run in total in `for i in range(3): print(i)`?**
- [x] 3
- [ ] 2
- [ ] 4

**5. To “keep asking until the user says the right answer”, which is the best fit?**
- [x] `while True:` + `break`
- [ ] `for i in range(1):`
- [ ] A single `if`

**6. In a loop, which statement “skips the rest of this round”?**
- [x] `continue`
- [ ] `break`
- [ ] `pass`

**7. With an outer `for i in range(2)` and an inner `for j in range(3)`, how many times does the inner loop run in total?**
- [x] 6
- [ ] 5
- [ ] 3

**8. After `total = 0`, running `for i in range(1, 4): total += i` leaves `total` at?**
- [x] 6
- [ ] 9
- [ ] 3

**9. What is the result of `[x * 2 for x in [1, 2, 3]]`?**
- [x] `[2, 4, 6]`
- [ ] `[1, 2, 3, 1, 2, 3]`
- [ ] `6`

**10. How many lines in total does `for ch in "Hi": print(ch)` print?**
- [x] 2
- [ ] 1
- [ ] 3

**11. What does `print("*" * 3)` print?**
- [x] `***` (on one line)
- [ ] `*3`
- [ ] Three `*`, each on its own line

**12. Which of these makes a loop print `1 2 3`?**
- [x] `for i in range(1, 4): print(i, end=" ")`
- [ ] `for i in range(1, 3): print(i, end=" ")`
- [ ] `for i in range(4): print(i, end=" ")`
:::
