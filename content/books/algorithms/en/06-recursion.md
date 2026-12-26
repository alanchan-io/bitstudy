---
title: 'Recursion and Divide and Conquer'
order: 6
level: 3
minutes: 23
summary: 'Start from the idea of a function calling itself, see how the base case and call stack determine whether recursion terminates safely, organize the idea into the three steps of divide and conquer, and compare recursion with iteration across readability, space, and efficiency.'
---

:::note[📌 Chapter Overview]
Chapter 4's merge sort and Chapter 5's binary search actually hide the same move: **handing the problem to a "smaller version of itself" to solve**. This technique of a function calling itself is **recursion**, one of the most elegant and most error-prone tools in algorithm design. This chapter first teaches you to write recursion that stops and to understand how the call stack builds up and unwinds, then organizes it into the general skeleton of **divide and conquer**, and finally faces recursion's costs honestly to decide when to use it and when to rewrite it as a loop.
:::

## 6-1 What Is Recursion

**Recursion** means a function calls **itself** while being defined. It sounds circular, but as long as each call handles a "smaller, closer-to-the-answer" subproblem it is quite natural — like Russian nesting dolls, opened layer by layer until you reach the smallest doll that cannot be opened further.

A correct recursive function always has two parts:

| Part | Role | What happens if missing |
| --- | --- | --- |
| **Base case** | Directly gives the answer for the smallest problem, with no further recursion | Calls forever until stack overflow |
| **Recursive case** | Shrinks the problem, calls itself on the subproblem, then assembles the answer | Problem never shrinks; also never terminates |

Take factorial `n!`: `n! = n × (n-1)!` and `0! = 1`. The formula itself smells of recursion — to compute `n!`, first compute `(n-1)!`:

```python
def factorial(n):
    if n == 0:                 # base case: 0! = 1
        return 1
    return n * factorial(n - 1) # recursive case: n shrinks to n - 1
```

| Call | Depends on | Returns |
| --- | --- | --- |
| `factorial(0)` | None (base case) | 1 |
| `factorial(1)` | `1 * factorial(0)` | 1 |
| `factorial(2)` | `2 * factorial(1)` | 2 |
| `factorial(3)` | `3 * factorial(2)` | 6 |
| `factorial(4)` | `4 * factorial(3)` | 24 |

Beyond factorial, recursion is everywhere: the sum of a list is "first element + sum of the rest"; reversing a string is "last character + reverse of the prefix"; directory size is "files at this level + sizes of subdirectories". The common signal is **the problem and its subproblems have the same shape, only smaller**.

It must be stressed: recursion is not "a cleverer loop" but a way of **describing a solution using the structure of the problem itself**. Any recursion can be rewritten iteratively (Section 6-4 demonstrates this), but for some problems — trees and nested data (Chapter 8) — recursion is far more intuitive than manually managing loop state.

:::tip[💡 Tip]
When writing recursion, **write the base case first, then the recursive case**, and begin by asking: "What is the smallest case that needs no further splitting?" Then check that every recursive call's arguments move **strictly toward that smallest case** (e.g. `n - 1`, halving the range). Get these two right and you are halfway there; the rest is assembling the subproblem's answer.
:::

:::warning[⚠️ Common mistakes]
The classic error is **a base case that can never be reached**: setting `factorial(n)`'s base case to `n == 1` and then calling it with `n = 0` sends `0 → -1 → -2 → …` forever, never hitting 1. Another error is passing unchanged arguments (such as `factorial(n)` or `factorial(n + 1)`), also causing infinite calls. Some think "the computer is fast enough", but infinite recursion is not slow — it exhausts memory outright.
:::

:::example[📝 Example 1: Tracing factorial's expansion and return]
**Problem**: Write out the full expansion of `factorial(4)`, marking the "downward calls" and "upward returns" phases, and explain why multiplication happens during the return phase.

**Steps**:

1. Downward calls: `factorial(4)` → `4 * factorial(3)` → `3 * factorial(2)` → `2 * factorial(1)` → `1 * factorial(0)`.
2. Base case reached: `factorial(0)` directly returns 1 without calling itself.
3. Upward returns: `factorial(1) = 1 * 1 = 1`; `factorial(2) = 2 * 1 = 2`; `factorial(3) = 3 * 2 = 6`; `factorial(4) = 4 * 6 = 24`.

**Solution**: Recursion splits into "expand and suspend" and "settle layer by layer from the bottom". Because `n * (...)` must wait for the subproblem to return before multiplying, the real computation happens in the **return phase**; this "suspend first, settle later" behavior is exactly what the call stack explains in the next section.
:::

:::example[📝 Example 2: Deciding whether recursion terminates]
**Problem**: All three functions below try to sum 1 through positive integer `n`. Determine whether each terminates and fix any problems.

```python
# A
def sum_a(n):
    if n == 1: return 1
    return n + sum_a(n - 1)

# B
def sum_b(n):
    if n == 1: return 1
    return n + sum_b(n)      # note the argument

# C
def sum_c(n):
    if n == 0: return 0
    return n + sum_c(n - 1)
```

**Steps**:

1. A: terminates at `n == 1` and decreases by 1, so it works for `n ≥ 1`; but `n = 0` goes negative forever.
2. B: calls `sum_b(n)` with an unchanged argument, repeating the identical call — infinite recursion.
3. C: base case `n == 0`, decreasing by 1, terminates for all `n ≥ 0`, and `n = 0` correctly returns 0.

**Solution**: A and C are correct within their stated input ranges, with C more complete (including 0); B lacks "making the problem smaller" and must use `sum_b(n - 1)`. This shows two iron rules: **the base case must cover all valid inputs**, and **every call must move toward it**.
:::

:::quiz[🧠 Quiz 6-1]
**1. What two elements must a correct recursive function have?**
- [x] A base case and a recursive case that makes the problem smaller
- [ ] A `for` loop and a global variable
- [ ] At least two recursive calls

> Explanation: The base case guarantees termination; the recursive case shrinks the problem and assembles the answer. Missing either causes infinite calls or no recursion at all.

**2. `factorial(n)` has base case `n == 0` but calls `factorial(n + 1)`. What happens?**
- [x] The argument grows, never reaching 0, causing infinite recursion
- [ ] It returns n factorial normally
- [ ] It automatically switches to iteration

> Explanation: Recursive calls must move toward the base case; `n + 1` moves away, so it cannot terminate.

**3. Which problem is most naturally described with recursion?**
- [x] Directory size: files at this level plus the sizes of subdirectories (same structure, smaller scale)
- [ ] Summing ten numbers as fast as possible
- [ ] Reading a configuration constant

> Explanation: Recursion shines when a problem splits into subproblems isomorphic to itself but smaller; simple linear summation is more direct with a loop.
:::

## 6-2 Base Cases and the Call Stack

Why can recursion "suspend and then return"? The answer is the **call stack**. Each time a function is called, the computer allocates a **stack frame** holding that call's parameters, local variables, and the return address ("which line to continue at after returning"). The stack follows **last-in, first-out (LIFO)**: the most recently called function finishes first, and the caller cannot continue until it returns.

For `factorial(3)`, the stack evolves as follows:

| Stage | Stack (bottom to top) | Action |
| --- | --- | --- |
| Call 1 | `f(3)` | Suspended, waiting for `f(2)` |
| Call 2 | `f(3)`, `f(2)` | Suspended, waiting for `f(1)` |
| Call 3 | `f(3)`, `f(2)`, `f(1)` | Suspended, waiting for `f(0)` |
| Base | `f(3)`, `f(2)`, `f(1)`, `f(0)` | `f(0)` returns 1, pops |
| Return | `f(3)`, `f(2)`, `f(1)` | `f(1) = 1×1 = 1`, pops |
| Return | `f(3)`, `f(2)` | `f(2) = 2×1 = 2`, pops |
| Return | `f(3)` | `f(3) = 3×2 = 6`, pops, done |

**Recursion depth** is the maximum number of frames simultaneously on the stack. Linear recursion such as factorial, which calls itself only once per call, has depth about n, so its **space complexity is O(n)**. The stack is not infinite: if recursion is too deep or the base case is missing, available stack space is exhausted, triggering a **stack overflow**. Python's default recursion limit is about 1000 levels, beyond which `RecursionError` is raised.

Consider a deceptively innocent but dangerous recursion — the Fibonacci sequence:

```python
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)   # same subproblems recomputed over and over
```

Each call spawns **two** subcalls, forming an exponentially growing **call tree**. Computing `fib(40)` recomputes `fib(38)`, `fib(37)`, and others countless times, taking **O(φⁿ)** (roughly O(2ⁿ)) even at depth 40. The problem is not recursion itself but **not remembering results already computed** — exactly what Chapter 9's dynamic programming solves.

| Property | Linear recursion (e.g. factorial) | Binary recursion (e.g. naive Fibonacci) |
| --- | --- | --- |
| Calls per invocation | 1 | 2 |
| Maximum depth | O(n) | O(n) |
| Overlapping subproblems | No | Yes, heavily repeated |
| Time complexity | O(n) | On the order of O(2ⁿ) |

:::tip[💡 Tip]
To check a base case's reliability, do not just test "typical inputs"; deliberately try **boundary values and failure values just below the boundary**: if the base case is `n == 1`, test `n = 1` and `n = 0`; writing `n <= 1` makes `n = 0` safe. Also sketching the first three levels of the call tree usually reveals immediately whether subproblems repeat and whether depth grows linearly or exponentially.
:::

:::warning[⚠️ Common mistakes]
Thinking "having an `if` base case is enough" while some valid inputs bypass it (e.g. `n == 1` fails to stop `n = 0`); or assuming recursion "uses no memory", ignoring that every level holds a stack frame, making space O(n) at depth O(n). Another misconception is blaming `fib(n)`'s slowness on "recursion is always slower than loops" — the true culprit is **repeated computation**, and adding memoization later makes the recursive version O(n) as well.
:::

:::example[📝 Example 1: Tracing the call stack and maximum depth]
**Problem**: Consider `sum_to(n)` (returns the sum 1 to n). Draw the call order for `sum_to(4)`, the return value at each level, and state the maximum stack depth and space complexity.

```python
def sum_to(n):
    if n == 0:
        return 0
    return n + sum_to(n - 1)
```

**Steps**:

1. Downward calls: `sum_to(4)` → `sum_to(3)` → `sum_to(2)` → `sum_to(1)` → `sum_to(0)`, five frames simultaneously on the stack.
2. Base: `sum_to(0)` returns 0 and pops.
3. Upward returns: `sum_to(1)=1`, `sum_to(2)=3`, `sum_to(3)=6`, `sum_to(4)=10`.

**Solution**: Maximum depth is 5 (including the `n = 0` frame), generalizing to n + 1, so space complexity is O(n). Note `sum_to` calls itself only once with no overlapping subproblems, so time is O(n); compared with the iterative version in Section 6-4, time is the same and the difference is only stack space.
:::

:::example[📝 Example 2: Counting repetition in the Fibonacci call tree]
**Problem**: Draw the call tree for `fib(4)`, count how many times `fib(1)` and `fib(0)` are called, and explain why naive recursion explodes exponentially.

**Steps**:

1. `fib(4)` → `fib(3)` and `fib(2)`.
2. `fib(3)` → `fib(2)` and `fib(1)`; `fib(2)` → `fib(1)` and `fib(0)`.
3. Expanding all branches: `fib(2)` is called 2 times, `fib(1)` 3 times, `fib(0)` 2 times.
4. Each level down multiplies node count by roughly φ ≈ 1.618, so total calls grow exponentially with n.

**Solution**: The same `fib(2)` is computed twice in different branches, and its `fib(1)` and `fib(0)` descendants repeat along with it. As n grows, duplication balloons to O(2ⁿ) time; caching computed values (memoization, Chapter 9) or iterating bottom-up both reduce it to O(n).
:::

:::quiz[🧠 Quiz 6-2]
**1. What is the access order of the call stack?**
- [x] Last-in, first-out (LIFO); the most recently called function returns first
- [ ] First-in, first-out (FIFO); the earliest call finishes first
- [ ] Random order, at the operating system's whim

> Explanation: Each level must wait for the subfunction it called to return before settling, so LIFO is natural — the source of the "expand–return" two-phase behavior.

**2. What is the space complexity of linear recursion (one self-call per call, depth n)?**
- [x] O(n), because n stack frames are held simultaneously
- [ ] O(1), recursion needs no extra space
- [ ] O(log n)

> Explanation: Every call occupies a stack frame; at maximum depth n the space is O(n), and excessive depth causes stack overflow.

**3. What is the root cause of naive `fib(n)`'s slowness?**
- [x] Massive recomputation of identical subproblems in the call tree
- [ ] Python does not support recursion
- [ ] Stack depth exceeds n²

> Explanation: Binary branching solves the same `fib(k)` repeatedly, giving roughly O(2ⁿ) time; memoization or iteration avoids the repetition.
:::

## 6-3 The Three Steps of Divide and Conquer

**Divide and conquer** organizes recursion into a reusable problem-solving pattern. Faced with a large problem, do three things in order:

| Step | Name | What to do | Merge sort example |
| --- | --- | --- | --- |
| 1 | **Divide** | Split the large problem into smaller, isomorphic subproblems | Split the array at the midpoint into left and right halves |
| 2 | **Conquer** | Recursively solve each subproblem; solve directly when too small to split | Sort each half recursively; a single element returns immediately |
| 3 | **Combine** | Assemble the subproblem answers into the answer for the original | Merge the two sorted halves into one sorted array |

Chapter 4's merge sort and quicksort, and Chapter 5's binary search, are all divide-and-conquer instances; they differ in how cheap "divide" and "combine" are:

| Algorithm | Divide | Subproblems | Combine | Time |
| --- | --- | --- | --- | --- |
| Binary search | Take midpoint, keep one necessary half | 1 (solve only one side) | None, return directly | O(log n) |
| Merge sort | Split in half | 2 | O(n) linear merge | O(n log n) |
| Quicksort | Partition by pivot | 2 (unequal sizes) | Almost none | Average O(n log n) |

Divide-and-conquer time is usually derived from a **recurrence**: let `T(n)` be the time to process n items. Binary search gives `T(n) = T(n/2) + O(1)`, one comparison per level across log n levels → O(log n). Merge sort gives `T(n) = 2T(n/2) + O(n)`, O(n) merging per level across log n levels → O(n log n). This reveals the key to speed: **divide and combine must be cheap**. If combining alone costs O(n²), even a beautiful split will not beat solving directly.

Beyond sorting and searching, divide and conquer handles "crossing the midpoint" problems. For **maximum subarray sum**: split the array in half; the answer lies entirely in the left half, entirely in the right half, or **crossing the midpoint**. Solve the first two recursively; for the third, sum leftward from the midpoint for the best suffix and rightward for the best prefix, then add them; take the maximum of three, for O(n log n) total time.

:::tip[💡 Tip]
When designing a divide-and-conquer algorithm, first ask "**how do I stitch subproblem answers back into the original answer?**" If combining is expensive, divide and conquer may not pay off; if combining is linear or constant, it often reduces the asymptotic order. Write `T(n) = a·T(n/b) + f(n)`, where `a` is the number of subproblems, `b` the shrink factor, and `f(n)` the divide-plus-combine cost, then compare total work per level to estimate the time class quickly.
:::

:::warning[⚠️ Common mistakes]
Assuming "two recursive calls means O(log n)". Levels and subproblem counts are different things: binary search keeps only one half (a = 1) and is O(log n); merge sort solves both halves (a = 2) and is O(n log n); solving both halves with an O(n²) merge is slower still. Another trap is unbalanced splitting — if each call peels off just one element (`T(n) = T(n-1) + O(n)`), there are n levels rather than log n, degenerating to O(n²).
:::

:::example[📝 Example 1: Maximum subarray sum by divide and conquer]
**Problem**: For `[1, -3, 5, -2, 9, -8, -6]`, use divide and conquer to find the contiguous subarray with the largest sum. Split, compute the best crossing-the-midpoint sum, and compare with the left and right answers.

**Steps**:

1. Split: midpoint index 3, left `[1, -3, 5, -2]`, right `[9, -8, -6]`.
2. Left recursive answer: `[5]` with sum 5 (note `[5, -2]` is only 3); right recursive answer: `[9]` with sum 9.
3. Crossing the midpoint: accumulating left from index 3, the best suffix among `-2` and `5, -2` is 3 (taking `[5, -2]`); accumulating right from index 4, the best prefix among `9` and `9, -8` is 9 (taking `[9]`); combined `3 + 9 = 12`, corresponding to `[5, -2, 9]`.
4. Take the maximum of three: `max(5, 9, 12) = 12`.

**Solution**: The answer is `[5, -2, 9]` with sum 12. The key is not to omit the "crossing the midpoint" case — it must combine a suffix of the left half with a prefix of the right half; comparing only the two halves gives the wrong answer 9. Time is `T(n) = 2T(n/2) + O(n) = O(n log n)`; Chapter 9 shows a cleverer O(n) solution.
:::

:::example[📝 Example 2: Binary search as three-step divide and conquer]
**Problem**: Re-describe binary search on a sorted array using the three steps divide, conquer, combine, and write its recurrence and time complexity.

**Steps**:

1. Divide: take midpoint `mid`, splitting the array into left half, midpoint, and right half.
2. Conquer: compare `A[mid]` with the target; equal means done, too small recurses only on the right half, too large only on the left — **solve one subproblem of half the size**.
3. Combine: the subproblem's answer is the original answer; no extra assembly.
4. Recurrence: `T(n) = T(n/2) + O(1)`, about log₂n levels.

**Solution**: Binary search is a textbook divide-and-conquer case with "easy divide, one side solved, zero combine", giving O(log n). This explains its difference from merge sort: what matters is not "whether it is divide and conquer" but how much work and how many subproblems remain per level.
:::

:::quiz[🧠 Quiz 6-3]
**1. What are the three standard steps of divide and conquer, in order?**
- [x] Divide, conquer, combine
- [ ] Sort, search, verify
- [ ] Initialize, loop, return

> Explanation: Split into smaller problems, solve recursively, then assemble sub-answers; merge sort is the canonical example of this skeleton.

**2. For merge sort's recurrence `T(n) = 2T(n/2) + O(n)`, what is the time complexity?**
- [x] O(n log n)
- [ ] O(log n)
- [ ] O(n²)

> Explanation: log n levels with O(n) total merge work per level multiply to O(n log n); unlike binary search's O(log n), which solves only one side.

**3. When finding maximum subarray sum by divide and conquer, besides "entirely left" and "entirely right", which case must be considered?**
- [x] A segment crossing the midpoint, containing a left suffix and a right prefix
- [ ] Only the single midpoint element
- [ ] Elements that repeat in the array

> Explanation: The best segment may cross the split line; omitting it gives too small an answer. The best crossing segment is the best left suffix plus the best right prefix.
:::

## 6-4 Recursion vs. Iteration

Since any recursion can be rewritten as a loop (iteration), how should you choose? Compare the real differences:

| Aspect | Recursion | Iteration (loop) |
| --- | --- | --- |
| Readability | Mirrors the problem definition; especially concise for divide and conquer and trees | Clear for linear flows, but nested structures require manual state management |
| Space | O(recursion depth), needing stack frames | Usually O(1), unless you supply your own stack |
| Constant overhead | Extra cost per function call | Lower, and easier for compilers to optimize |
| Risk | Stack overflow when too deep | No stack overflow, but a wrong loop condition can still run forever |
| Best for | Divide and conquer, tree/graph traversal, nested data | Simple accumulation, search, performance-critical hot paths |

Turning linear recursion into iteration usually just means turning "parameters" into "loop variables":

```python
# Recursive: space O(n)
def factorial_rec(n):
    if n == 0: return 1
    return n * factorial_rec(n - 1)

# Iterative: space O(1)
def factorial_iter(n):
    result = 1
    for k in range(1, n + 1):
        result *= k
    return result
```

Both take O(n) time, but iteration needs no n stack frames, reducing space from O(n) to O(1) and avoiding depth limits. A special form called **tail recursion** places the recursive call as the function's final action, with no computation left after it returns; in principle the same stack frame can be reused (tail-call elimination), reducing space to O(1). Unfortunately Python does not perform this optimization automatically, so tail recursion in Python still consumes O(n) stack and should be rewritten as a loop in practice.

So when should you happily use recursion? When **the problem itself is tree-shaped or hierarchical**: traversing folders, walking binary trees (Chapter 8), merge sort (Chapter 4), and divide-and-conquer maximum subarray are almost "copying the definition", whereas iterative versions require simulating a stack manually, making code longer and more error-prone. Also, **writing the recursive version first to validate your thinking, then rewriting iteratively if needed**, is a very practical development order.

Do not forget Section 6-2's lesson: whether recursion is slow usually depends on **whether subproblems overlap**, not on recursion itself. Adding memoization to recursive Fibonacci cuts time from O(2ⁿ) to O(n), preserving both readability and efficiency (Chapter 9 explores this deeply).

:::tip[💡 Tip]
Decide with two questions: **"Is this problem's structure naturally recursive (divide and conquer, tree, nested)?"** If yes, use recursion for clarity. **"Will depth be large, or is this a frequently called hot path?"** If yes, switch to iteration to save stack and call overhead. If unsure, write the intuitive recursive version first to verify correctness, then rewrite based on measurements — safe and reassuring.
:::

:::warning[⚠️ Common mistakes]
Forcing simple accumulation or factorial into recursion "because it looks concise", paying O(n) space and call overhead while worrying about `RecursionError`. Another misconception is "tail recursion saves space in every language" — tail-call elimination depends on the language and compiler, and Python does not guarantee it; when you need O(1) space in Python, write a loop directly rather than relying on tail recursion.
:::

:::example[📝 Example 1: Rewriting linear recursion iteratively]
**Problem**: Convert `sum_to(n)` (sum 1 to n) from recursive to iterative, compare time and space, and explain behavior at `n = 0`.

**Steps**:

1. Recursive: `if n == 0: return 0`, else `return n + sum_to(n - 1)`, depth n + 1, space O(n).
2. Iterative: set `total = 0`, `for k in range(1, n + 1): total += k`, return `total`.
3. At `n = 0`, `range(1, 1)` is empty, the loop does not run, and 0 is returned — matching the recursive version.

**Solution**:

```python
def sum_to_iter(n):
    total = 0
    for k in range(1, n + 1):
        total += k
    return total
```

Both take O(n) time, but iteration uses O(1) space, has no stack-overflow risk, and lower constants; for simple linear accumulation, iteration is the more practical choice.
:::

:::example[📝 Example 2: Fixing recursive Fibonacci with memoization]
**Problem**: Add a dictionary `memo` to `fib(n)` recording already-computed results so each `fib(k)` is computed only once. Write the code and analyze time and space.

**Steps**:

1. If `n <= 1`, return n directly.
2. If `n` is in `memo`, return `memo[n]` directly.
3. Otherwise compute `memo[n] = fib(n-1) + fib(n-2)` and return it.

**Solution**:

```python
def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    if n <= 1:
        return n
    if n not in memo:
        memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]
```

There are only n + 1 possible values from 0 to n, each computed once, so time drops to O(n), with `memo` and the stack each taking O(n) space. This proves "what was slow was repeated computation, not recursion", and foreshadows Chapter 9's dynamic programming.
:::

:::quiz[🧠 Quiz 6-4]
**1. What is the most direct benefit of rewriting linear recursion iteratively?**
- [x] Space drops from O(n) to O(1), avoiding stack overflow
- [ ] Time drops from O(n) to O(log n)
- [ ] The code is guaranteed to become shorter

> Explanation: Iteration needs no n stack frames, saving space and removing depth limits; the time class usually stays the same and code length depends on the problem.

**2. Which statement about Python tail recursion is correct?**
- [x] Python does not perform tail-call elimination automatically, so tail recursion still uses O(n) stack
- [ ] Python automatically turns any tail recursion into an O(1)-space loop
- [ ] Tail recursion makes no function calls in Python

> Explanation: Tail-call elimination depends on the language implementation; CPython does not optimize it, so write a loop when O(1) space is required.

**3. Which situation best justifies keeping a recursive solution?**
- [x] Traversing a directory tree or implementing merge sort, where the problem is naturally hierarchical
- [ ] Summing one million numbers
- [ ] A very deep counter that adds one per call

> Explanation: Tree and divide-and-conquer structures map directly to recursion, making it readable and easy to prove; very deep linear work should be iterative to avoid stack overflow.
:::

:::try[🧪 Try it]
Take three slips of paper and write "base case", "how the problem shrinks", and "how sub-answers are assembled". Then use recursion to describe a hierarchical everyday task, such as "clean the whole house: clean this level, then repeat the same steps for each room". Next deliberately remove the base case and imagine what happens; then restate it iteratively and compare which reads more naturally. If you know Python, actually run `factorial(2000)` and `factorial_iter(2000)` to witness `RecursionError` versus the iterative version firsthand.
:::

:::challenge[🔥 Challenge]
Design a recursive function `max_depth(nested)` taking a possibly multi-level nested list (e.g. `[1, [2, [3, 4], 5], 6]` has depth 3; empty list `[]` has depth 1) and returning its maximum nesting depth. Requirements: ① define the base case (handling non-list elements and empty lists); ② traverse each level recursively; ③ analyze time and space complexity; ④ explain which data structure an iterative rewrite would need to simulate the stack. Hint: think of "each level" as "take the maximum depth of every child element, then add one".
:::

:::key[🔑 Key terms]
**Recursion**: a function calling itself within its own definition to solve a smaller isomorphic subproblem. **Base case**: the smallest case that stops recursing and gives an answer directly. **Recursive case**: the part that shrinks the problem and calls itself. **Call stack**: the LIFO memory region managing function calls. **Stack frame**: the parameters, local variables, and return address allocated per call. **LIFO (last-in, first-out)**: the last to enter is the first to leave. **Recursion depth**: the maximum number of frames simultaneously on the stack. **Stack overflow**: the error when excessive depth exhausts stack space. **Call tree**: a tree view of recursive calls used to spot repeated computation. **Divide and conquer**: repeatedly applying divide, conquer, and combine. **Recurrence**: an equation expressing `T(n)` in terms of smaller inputs. **Iteration**: repeating with a loop rather than self-calls. **Tail recursion**: a recursive call as the function's final action, potentially eliminable to save stack (not guaranteed in Python). **Memoization**: caching computed subproblem answers to avoid recomputation.
:::

:::exam[🏆 Chapter 6 exam]
**1. What does a recursive function most fundamentally rely on to terminate correctly?**
- [x] A base case covering all valid inputs, with every call moving toward it
- [ ] A fast enough CPU clock
- [ ] At least one `for` loop in the function

> Explanation: The base case gives a stopping point and decreasing arguments guarantee reaching it; missing either means infinite recursion.

**2. `factorial(n)` uses base case `n == 0` but calls `factorial(n - 2)`. What happens for `n = 3`?**
- [x] It skips 0 into negatives, never hitting the base case, causing infinite recursion
- [ ] It correctly returns 6
- [ ] It returns 0

> Explanation: `3 → 1 → -1 → -3 → …` never hits `n == 0`; the shrink step must be able to land on the base case.

**3. Which statement about call-stack behavior is correct?**
- [x] LIFO; a parent function can continue only after its child returns
- [ ] FIFO; the outermost call finishes first
- [ ] All levels share the same local variables

> Explanation: Each level has its own stack frame and must wait for its subcall to return before settling, hence LIFO.

**4. What is the auxiliary space complexity of linear recursion of depth n?**
- [x] O(n)
- [ ] O(1)
- [ ] O(log n)

> Explanation: n stack frames coexist on the stack, so space is O(n); excessive depth causes stack overflow.

**5. Why does naive `fib(n)` grow exponentially in time?**
- [x] The call tree repeatedly recomputes identical subproblems
- [ ] Stack frames are too large
- [ ] Integer addition is too slow

> Explanation: Binary branching produces massive overlapping subproblems; memoization or iteration reduces it to O(n).

**6. What is the correct order of divide and conquer's three steps?**
- [x] Divide → conquer → combine
- [ ] Combine → divide → conquer
- [ ] Conquer → combine → divide

> Explanation: Split into subproblems, solve recursively, then assemble sub-answers into the original answer.

**7. Binary search's recurrence is `T(n) = T(n/2) + O(1)`. What is its time?**
- [x] O(log n)
- [ ] O(n log n)
- [ ] O(n²)

> Explanation: Constant work per level with only one side solved, across log n levels, gives O(log n).

**8. What is the time of merge sort `T(n) = 2T(n/2) + O(n)`?**
- [x] O(n log n)
- [ ] O(log n)
- [ ] O(2ⁿ)

> Explanation: log n levels each doing O(n) merging multiply to O(n log n).

**9. In Python, what is the most direct benefit of rewriting linear recursion iteratively?**
- [x] Saving O(n) stack space and avoiding `RecursionError`
- [ ] Lowering the time complexity by one order
- [ ] Eliminating all repeated computation

> Explanation: Iteration needs no per-level stack frames, so space becomes O(1) with no depth limit; the time class is unchanged.

**10. Which statement about tail recursion and when to use recursion is most accurate?**
- [x] Python does not guarantee tail-call elimination; for tree-shaped and divide-and-conquer problems recursion is often clearer than manual iteration
- [ ] Tail recursion guarantees O(1) space in every language, so always use recursion
- [ ] Recursion is always slower than iteration and should never be used

> Explanation: Tail-call elimination depends on the language; recursion's value lies in mirroring hierarchical structure, balanced against depth, hot paths, and readability.
:::
