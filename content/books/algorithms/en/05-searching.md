---
title: 'Searching: From Linear to Binary'
order: 5
level: 2
minutes: 22
summary: 'Start from linear search comparing item by item, learning "stop when found" plus worst and average cases. Then study binary search—requiring sorted data—to slash time to O(log n), unpack loop invariants and boundaries to dodge off-by-one bugs, and weigh when "sort first, search later" pays off.'
---

:::note[📌 Chapter Key Points]
When searching for a book in Chapter 1, we already saw both "flip page by page" and "halve the range." This chapter formalizes them: **linear search** isn't picky about data and faithfully scans start to finish; **binary search** demands sorted data, eliminating half each step and running orders of magnitude faster. Though seemingly simple, binary search is one of the easiest algorithms for beginners to mess up on boundaries—so we dedicate an entire section to nailing `lo`, `hi`, and `mid` updates. By the end, you'll both write bug-free searches and judge the higher-level trade-off of "whether to pay to sort first."
:::

## 5-1 Linear Search

**Linear search** is the most direct approach: start from the first item, compare against the target one by one, return the index on a match; if all items are checked with no match, return "not found" (conventionally `-1`).

| Property | Description |
| --- | --- |
| Precondition | None; sorted or unsorted both work |
| Order | Sequentially from index 0 forward |
| Best case | Target is the first item, O(1) |
| Worst case | Target is absent or at the very end, O(n) |
| Average case | Assuming uniform position likelihood, ~n/2 checks, still O(n) |
| Extra space | O(1), just a few variables |

```python
def linear_search(arr, target):
    for i in range(len(arr)):
        if arr[i] == target:
            return i          # stop immediately on hit, don't check further
    return -1                 # full array checked, target absent
```

Pay attention to "**stop when found**": it gives a single-comparison best case, the efficiency source highlighted back in Chapter 1. If the problem asks for "all matching positions," you cannot return early—change `return` to "record and continue," returning the entire list at the end.

The strength of linear search is having **almost no preconditions**. Data might change every minute, might not be sortable, or might live in a linked list (Chapter 8)—here checking one by one is actually the safest pick. On tiny data (say a dozen items), its tiny constant can even beat fancier methods that carry heavier overhead.

Also, don't overlook "partial match" variants: finding the largest element `≤ target` or the first position `> target` can be done with minor tweaks to the same loop; this "scan while updating the best answer" pattern underpins more complex logic later.

:::tip[💡 Quick Tip]
Linear search's loop variable `i` runs from 0 to `len(arr) - 1` via `range(len(arr))`. Returning `-1` for "not found" doesn't collide with valid index `0`, because `-1` isn't a valid forward index—but watch out in Python: indexing `arr[-1]` silently grabs the last item! Always check `>= 0` before using the returned index.
:::

:::warning[⚠️ Common Mistake]
Confusing "find the first match" with "find all matches": returning immediately inside the loop yields only the leftmost hit on duplicates. If all indices or counts are needed, you must scan the whole array. Also watch empty arrays—`range(0)` skips the loop cleanly and returns `-1`, whereas hand-rolled `while` loops easily slip up on boundaries.
:::

:::example[📝 Example 1: Linear Search Comparison Counts]
**Problem**: In `[12, 7, 19, 3, 19, 8]`, search for `19`. How many comparisons and what result for "first matching index" vs. "all matching indices"? What about searching for `99`?

**Steps**:

1. First `19`: compares 12, 7, 19; hits at index 2 and stops → 3 comparisons, returns 2.
2. All `19`s: cannot stop early; checks indices 0 through 5 → 6 comparisons, returns `[2, 4]`.
3. Searching `99`: all six fail to match → 6 comparisons, returns `-1` (or empty list per convention).

**Solution**: Single-target linear search stops at index 2 (3 comparisons), saving the back half via "stop when found"; "all positions" must inspect every element even after hitting a match, reflecting worst-case O(n).
:::

:::example[📝 Example 2: Choosing a Safe "Not Found" Sentinel]
**Problem**: Write `find_score(arr, name)` where `arr` holds `(name, score)` pairs; return the student's score, or `None` (not `-1`) if absent. Explain why `-1` is a poor sentinel here.

**Steps**:

1. Iterate through `(n, s)`; if `n == name`, return `s`.
2. After the loop ends with no match, return `None`.
3. A score itself might legitimately be `-1` (e.g., penalty or absence), so returning `-1` wouldn't let callers distinguish "missing student" from "score is -1."

**Solution**:

```python
def find_score(arr, name):
    for n, s in arr:
        if n == name:
            return s
    return None
```

A sentinel value must be something **impossible among valid outputs**; returning `None` cleanly separates "not found" from any valid score.
:::

:::quiz[🧠 Quiz 5-1]
**1. If data is "already sorted," does linear search guarantee fewer than n comparisons?**
- [x] No; unless the algorithm explicitly exploits sortedness to exit early, worst case is still n comparisons
- [ ] Yes, sorted data is always O(log n)
- [ ] Yes, sorted data always takes one comparison

> Explanation: Standard linear search never uses sorted order, so missing or trailing targets still scan all n items; to exploit order, switch to binary search.

**2. Searching for `4` in `[4, 9, 4, 2]`, if the code returns on the first match, what index is returned?**
- [x] 0
- [ ] 2
- [ ] `[0, 2]`

> Explanation: "Stop when found" returns the leftmost hit at 0; collecting all matches requires removing the early return and scanning to the end.

**3. Which statement about linear search's space and time is correct?**
- [x] Extra space O(1), worst-case time O(n)
- [ ] Extra space O(n), worst-case time O(log n)
- [ ] Extra space O(1), worst-case time O(log n)

> Explanation: Only a few tracking variables are needed (O(1) space), and in the worst case all n items are compared (O(n) time).
:::

## 5-2 Binary Search

If the data is **already sorted ascending**, we can do far better than scanning one by one. Compare the middle element against the target:

| Comparison | Conclusion | Next Step |
| --- | --- | --- |
| `A[mid] == target` | Found it | Return `mid` |
| `A[mid] < target` | Target can only be in the right half | Set `lo = mid + 1` |
| `A[mid] > target` | Target can only be in the left half | Set `hi = mid - 1` |

Every comparison **cuts the search range roughly in half**—that is **binary search**. Because the data is sorted, the discarded half cannot hide the target, so we never need to inspect it.

```python
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1      # closed interval [lo, hi]
    while lo <= hi:
        mid = lo + (hi - lo) // 2  # avoids lo + hi overflow; floors down
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1           # exclude mid itself
        else:
            hi = mid - 1           # exclude mid itself
    return -1
```

**Why O(log n)?** Range length halves each round: n → n/2 → n/4 → … → 1, taking about log₂n rounds of one comparison each, so time is **O(log n)**. Feel the scale: finding one item in a million sorted items takes up to a million checks linearly, vs. about 20 with binary search—a fundamental class difference.

**Midpoint detail**: `mid = lo + (hi - lo) // 2` matches `(lo + hi) // 2` in Python, yet avoids `lo + hi` integer overflow in languages like C and Java—a great habit from day one. Integer division floors downward, leaning left on even lengths without harming correctness as long as `lo` and `hi` updates stay consistent.

The **loop invariant** is the key to understanding binary search: if the target exists in the original array, it still lies inside the current `[lo, hi]`. Comparing `A[mid]` and discarding `mid` plus the impossible side preserves that invariant; once `lo > hi`, the interval is empty, so returning `-1` is completely justified.

:::tip[💡 Quick Tip]
Think of `lo` and `hi` as the "**closed range where the answer could still live**." For every update line you write, ask: "Could the piece I just threw away possibly hide the answer?" If "impossible," the update is safe; if there's any chance, the update is buggy.
:::

:::warning[⚠️ Common Mistake]
Running binary search without ensuring the data is **sorted first**, or forgetting `+1` / `-1` when discarding `mid` (writing `lo = mid` or `hi = mid`). The latter stalls forever when `lo` and `hi` differ by 1 and `mid == lo`. Another trap is writing `while lo < hi` instead of `while lo <= hi` on a closed interval, skipping the final single-element check.
:::

:::example[📝 Example 1: Hand-Tracing Binary Search Rounds]
**Problem**: Binary search for `23` in `[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]`. List `lo`, `hi`, `mid`, and each comparison result, plus the total comparison count.

**Steps**:

1. Start `lo=0, hi=9`, `mid=0+(9-0)//2=4`, `A[4]=16 < 23` → `lo=5`.
2. `lo=5, hi=9`, `mid=5+(9-5)//2=7`, `A[7]=56 > 23` → `hi=6`.
3. `lo=5, hi=6`, `mid=5+(6-5)//2=5`, `A[5]=23 == 23` → return 5.

**Solution**: Hit index 5 in 3 comparisons (vs. 6 linearly). The gap explodes with length: barely noticeable at 10 items, yet 20 vs. 500,000 at a million.
:::

:::example[📝 Example 2: Binary Searching a Missing Element]
**Problem**: On the same array, search for `20`. Trace every round and explain how the loop ends and proves `20` is absent.

**Steps**:

1. `lo=0, hi=9, mid=4, A[4]=16 < 20` → `lo=5`.
2. `lo=5, hi=9, mid=7, A[7]=56 > 20` → `hi=6`.
3. `lo=5, hi=6, mid=5, A[5]=23 > 20` → `hi=4`.
4. Now `lo=5 > hi=4`; `while lo <= hi` fails, exiting to return `-1`.

**Solution**: In round 3, `A[5]=23 > 20` inside range `[5, 6]`; since data is sorted, everything from index 5 rightward is even bigger, safely excluded via `hi=4`. An empty range rules out the target completely, so `-1` is exact.
:::

:::quiz[🧠 Quiz 5-2]
**1. What is the most crucial precondition for binary search to achieve O(log n)?**
- [x] Data is sorted in an order matching the comparisons
- [ ] Data contains no duplicate elements
- [ ] Data count must be a power of 2

> Explanation: Binary search works by discarding half the impossible range, valid only when sorted; duplicates and non-power-of-two lengths do not break this complexity.

**2. In the closed interval `[lo, hi]` style, why set `lo = mid + 1` instead of `lo = mid` when `A[mid] < target`?**
- [x] Because `A[mid]` was already checked and ruled out, so it must be excluded to prevent infinite loops
- [ ] Because `mid` is not a valid index
- [ ] To cut two-thirds of the range at once

> Explanation: Setting `lo = mid` stalls when `hi - lo == 1` and `mid == lo`; `+1` guarantees the range strictly shrinks every round.

**3. Roughly how many comparisons does binary search need at most on 1,000 sorted items?**
- [x] About 10 (log₂1000 ≈ 9.97)
- [ ] About 100
- [ ] About 500

> Explanation: Halving each round gives log₂1000 ≈ 10 worst case, vastly fewer than linear search's 1,000.
:::

## 5-3 Binary Search Boundaries and Traps

The idea of binary search fits in three lines, yet bugs almost always strike at the **boundaries**. An industry saying claims "fewer than half of programmers write binary search bug-free on the first try," not because the concept is hard, but because **off-by-one errors** (`<=` vs `<`, `mid` vs `mid - 1`) sneak in so easily.

The fix is choosing one **interval convention** up front and keeping initialization, loop condition, and updates completely consistent. The two most common conventions:

| Item | Closed Interval `[lo, hi]` | Half-Open Interval `[lo, hi)` |
| --- | --- | --- |
| Init | `lo = 0, hi = n - 1` | `lo = 0, hi = n` |
| Loop condition | `while lo <= hi` | `while lo < hi` |
| Midpoint | `mid = lo + (hi - lo) // 2` | `mid = lo + (hi - lo) // 2` |
| `A[mid] < target` | `lo = mid + 1` | `lo = mid + 1` |
| `A[mid] > target` | `hi = mid - 1` | `hi = mid` |
| After loop | `lo > hi`, absent | `lo == hi`, insertion point |

Both are valid—**never mix them**. Combining closed-interval `hi = n - 1` with half-open `hi = mid` leaves the last element unchecked forever.

Half-open intervals naturally answer "boundary insertion point" queries: **the first index `>= target`** (known as `lower_bound`). Even when the target is absent, `lo` at loop end points right where the target should be inserted:

```python
def lower_bound(arr, target):
    lo, hi = 0, len(arr)          # [lo, hi), answer lies inside
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] < target:     # mid too small; answer is rightward (excl. mid)
            lo = mid + 1
        else:                     # arr[mid] >= target; mid may be the answer
            hi = mid              # keep mid, keep checking left for earlier hit
    return lo
```

| Array | Target | `lower_bound` Return | Meaning |
| --- | --- | --- | --- |
| `[1, 3, 3, 5]` | `3` | 1 | Index of the first 3 |
| `[1, 3, 3, 5]` | `4` | 3 | Where 4 should be inserted |
| `[1, 3, 3, 5]` | `0` | 0 | Smaller than all; insert at front |
| `[1, 3, 3, 5]` | `9` | 4 | Larger than all; insert at end |

To find "the last position `≤ target`," simply update on `arr[mid] <= target` with `lo = mid + 1` and return `lo - 1` at the end. This pair of tricks is gold for duplicates and range queries.

:::tip[💡 Quick Tip]
When debugging binary search, test arrays of length **0, 1, and 2**: empty skips the loop, single item hits properly, and two items distinguish left from right. Those three tiny tests catch almost every boundary bug in seconds.
:::

:::warning[⚠️ Common Mistake]
Mixing two interval conventions (dropping the last element or looping forever), setting `hi = n - 1` in a half-open style, or pairing floor-division `mid` with `lo = mid` (which freezes when `hi - lo == 1`). Remember the golden check: **every round must strictly shrink the interval length**.
:::

:::example[📝 Example 1: Spotting a Binary Search Boundary Bug]
**Problem**: Find the bug in the code below and give an input that triggers it.

```python
def buggy(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid
        else:
            hi = mid - 1
    return arr[lo] == target
```

**Steps**:

1. Init `hi = len(arr) - 1` is closed, yet the loop uses `while lo < hi` (patched awkwardly by checking `arr[lo]` at the end).
2. The fatal bug is `lo = mid` when `arr[mid] < target`. On `arr = [1, 3], target = 3`: `lo=0, hi=1, mid=0`, `arr[0]=1 < 3` → `lo=0`, unchanged forever—infinite loop.
3. Fix: use consistent closed-interval `while lo <= hi`, `lo = mid + 1`, `hi = mid - 1`, and return `-1` if not found.

**Solution**:

```python
def fixed(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

On `[1, 3]` looking for `3`, `buggy` hangs forever; `fixed` sets `lo=1` on round 1 and returns `1` on round 2.
:::

:::example[📝 Example 2: Counting Duplicates with lower_bound]
**Problem**: In sorted `[1, 2, 2, 2, 4, 5]`, use "first position `>= x`" and "first position `> x`" to count occurrences of `2`, and write the formula.

**Steps**:

1. `lower_bound(arr, 2)`: returns first index `>= 2`, which is 1.
2. `upper_bound(arr, 2)` (first index `> 2`): returns 4 (value 4).
3. All `2`s occupy `[1, 4)`, so count is `4 - 1 = 3`.

**Solution**: In sorted data, duplicates are always contiguous. Setting `L = lower_bound(arr, x)` and `R = upper_bound(arr, x)`, the count of `x` is simply `R - L`—both O(log n), avoiding linear scanning.
:::

:::quiz[🧠 Quiz 5-3]
**1. For half-open interval `[lo, hi)`, which initialization and loop condition match?**
- [x] `lo = 0, hi = len(arr)` with `while lo < hi`
- [ ] `lo = 0, hi = len(arr) - 1` with `while lo < hi`
- [ ] `lo = 0, hi = len(arr) - 1` with `while lo <= hi`

> Explanation: `[lo, hi)` excludes `hi`, so `hi` must start at `n` to cover the last element `n-1`, and `lo < hi` checks non-emptiness.

**2. What best guarantees that a binary search loop terminates?**
- [x] After every round's update, the search interval length strictly decreases
- [ ] Writing the midpoint as `(lo + hi) // 2`
- [ ] Checking if data is empty at the top

> Explanation: Strictly shrinking non-negative length guarantees termination in finite rounds; midpoint formula and empty checks cannot alone fix `lo = mid`.

**3. On `[1, 3, 3, 5, 7]`, what does `lower_bound(arr, 3)` return?**
- [x] 1
- [ ] 2
- [ ] 3

> Explanation: `lower_bound` returns the first index `>= 3`, which is 1 (the first `3`). The first index `> 3` would be 3.
:::

## 5-4 Relationship Between Searching and Sorting

A practical question arises: binary search is much faster, **provided data is sorted**. On unsorted data, should you sort first and then search?

Suppose you perform q searches on n items. Sorting with Chapter 4's O(n log n) first then binary searching in O(log n) yields:

| Approach | Total Time | Best Scenario |
| --- | --- | --- |
| Linear search every time | O(q · n) | Only 1–2 queries, or constantly changing data |
| Sort once, binary search each query | O(n log n + q · log n) | Many queries on relatively static data |
| Sort before every single query | O(q · n log n) | Almost always wasteful, rarely sensible |

Comparing the first two: when q is tiny (e.g., 1 query), the `n log n` upfront cost exceeds a single `n` scan—linear search wins. When q is huge (thousands/millions), the sorting cost amortizes across queries and O(log n) dominates. **"Whether to pay an upfront cost" is a recurring trade-off in algorithm design**, and Chapter 7's hash table offers a third answer: spending extra memory for average O(1) lookup.

Binary search also has an advanced use called **binary search on answer**: when the answer lies in a numeric range and "whether candidate x is feasible" is monotonic (if x works, looser values also work), you can binary search the answer itself. For example, "at most how many problems can be finished in time T?"—binary search the count and verify each candidate in O(n), turning O(n · max) into O(n log max).

Finally, a theoretical note: under the "comparison-only" model, confirming whether a value exists in n sorted items takes **at least ⌈log₂(n+1)⌉ comparisons in the worst case**—each comparison at most halves remaining possibilities. In other words, binary search isn't just fast; within this model it **cannot be made significantly faster**. To break past comparisons, switch tools (like Chapter 7's hashing, trading extra space for direct positioning).

:::tip[💡 Quick Tip]
When deciding "preprocess vs. scan directly," estimate **query count q** first. For q = 1, skip sorting or building tables; for large q, write out `preprocess + q × query` and plug in rough magnitudes rather than guessing.
:::

:::warning[⚠️ Common Mistake]
Thinking "binary search is always faster than linear search," so repeatedly paying O(n log n) to sort unsorted or constantly mutated data before searching—ending up far slower than linear scans. Also avoid applying binary search on answer when feasibility isn't monotonic.
:::

:::example[📝 Example 1: Comparing "Sort + Binary" vs. "Linear Every Time"]
**Problem**: On n = 10,000 unsorted items, compare rough operation counts for q = 1 and q = 1,000 queries between direct linear search and merge sort + binary search.

**Steps**:

1. Linear search worst case ≈ 10,000 per query: q = 1 takes 10,000; q = 1,000 takes 10,000,000.
2. Sorting ≈ n log₂n ≈ 10,000 × 13.3 ≈ 133,000 ops; each binary search ≈ 13 ops.
3. q = 1: sort + binary ≈ 133,013 vs. linear 10,000 → direct linear search wins.
4. q = 1,000: sort + 1,000 binary ≈ 133,000 + 13,000 = 146,000 vs. linear 10,000,000 → sort + binary crushes it.

**Solution**: For one query, sorting doesn't pay off; for a thousand, upfront cost amortizes away and binary search dominates. Judge by total cost including preprocessing and query count.
:::

:::example[📝 Example 2: Checking Monotonicity for Binary Search on Answer]
**Problem**: On n adjacent plots, plot i has `a[i] ≥ 0` crops (non-negative). We want **contiguous** k plots with total crops ≥ T. If feasible for k = 4, is it guaranteed for k = 3 and k = 5? Can we binary search k?

**Steps**:

1. Since all `a[i] ≥ 0`, expanding a valid 4-plot window by one more plot never lowers the sum: k = 4 feasible implies k = 5 feasible.
2. k = 3 is not guaranteed—all 4 may be required to reach T.
3. Thus `feasible(k)` switches monotonically from false to true as k grows; we can binary search k in `[1, n]` with an O(n) sliding-window check per step.

**Solution**: With non-negative elements, `feasible(k)` is monotonically non-decreasing, so binary search on answer gives O(n log n). Note that negative values would break monotonicity, and flipping the goal to "longest window with sum ≤ T" reverses the monotonic direction.
:::

:::quiz[🧠 Quiz 5-4]
**1. For a single search on n unsorted items, which is usually cheapest?**
- [x] Direct linear search without sorting first
- [ ] Sort in O(n log n) then binary search
- [ ] Sort first, then linear search

> Explanation: For q = 1, O(n log n) sorting costs more than a single O(n) linear scan; query count q drives the choice.

**2. On n = 10,000 unsorted items with q = 10,000 queries, sort O(n log n) + q binary O(log n) totals roughly?**
- [x] O(n log n + q log n) ≈ 260K ops, far beating O(qn) ≈ 100M
- [ ] O(qn), same as linear every time
- [ ] O(n + q), faster than binary

> Explanation: Sorting ~130K plus 10,000 × ~13 ≈ 130K totals ~260K, massively below 10,000 × 10,000.

**3. What core condition enables "binary search on answer"?**
- [x] "Whether a candidate value is feasible" is monotonic with respect to the answer
- [ ] The array has zero duplicates
- [ ] The answer is an integer under 100

> Explanation: Monotonicity splits infeasible and feasible candidates into two contiguous halves so binary search can pinpoint the boundary.
:::

:::try[🧪 Try It Out]
Grab a shuffled 52-card deck. First search linearly for the Ace of Spades and note the worst-case flips. Then sort by suit and rank and binary search for the same card, counting comparisons. Next repeat for searching 20 different cards to feel sorting cost amortize, and try searching for a missing card (like the 15 of Spades) to watch the range shrink to empty.
:::

:::challenge[🔥 Challenge]
Given a sorted array with possible duplicates (e.g., `[1, 2, 2, 2, 3, 4, 4, 9]`), write two O(log n) functions: ① `count_occurrences(arr, x)` returning how many times x appears; ② `first_ge_index(arr, x)` returning the first index `≥ x` (or `len(arr)` if all are `< x`). Verify on empty array, all-equal elements, target smaller than min, and target larger than max.
:::

:::key[🔑 Glossary Card]
**Linear search**: Sequential comparison from start to finish; no sorting required; O(n) worst, O(1) best, O(1) space. **Binary search**: Requires sorted data; halves range each round; O(log n) time. **Loop invariant**: Property holding on every loop iteration (here, "if target exists, it is inside the current range"). **Closed interval `[lo, hi]`**: Includes both ends; `hi = n - 1`, `lo <= hi`. **Half-open interval `[lo, hi)`**: Includes `lo`, excludes `hi`; `hi = n`, `lo < hi`. **Off-by-one error**: Boundary ±1 or operator mismatch causing missed items or infinite loops. **Lower bound**: First index `≥ target`. **Upper bound**: First index `> target`. **Sentinel**: Special return value marking "not found," distinct from valid outputs. **Binary search on answer**: Binary searching monotonic candidate answers with a feasibility check. **Preprocessing cost**: Upfront cost (like sorting or table building) paid to accelerate later queries.
:::

:::exam[🏆 Chapter 5 Exam]
**1. On ascending sorted data, what is linear search's worst-case time complexity?**
- [x] O(n), because it doesn't exploit sortedness
- [ ] O(log n)
- [ ] O(1)

> Explanation: Standard linear search checks item by item without shrinking the range using order.

**2. How does linear search for "all matching positions" differ from "first match"?**
- [x] It cannot return early and must scan the entire array
- [ ] It must sort first
- [ ] Space complexity drops to O(1)

> Explanation: Returning early grabs only the leftmost match; collecting all matches requires inspecting every item.

**3. What precondition does binary search require?**
- [x] Data is sorted in an order matching the comparisons
- [ ] Data has no duplicates
- [ ] Data length is even

> Explanation: Sortedness safely rules out half each round; duplicates and odd lengths are fine.

**4. Roughly how many comparisons does binary search need at most on 1,000,000 sorted items?**
- [x] About 20
- [ ] About 1,000
- [ ] About 500,000

> Explanation: log₂1,000,000 ≈ 19.93, showcasing O(log n).

**5. In closed interval `[lo, hi]`, if `A[mid] > target`, how do you update?**
- [x] `hi = mid - 1`
- [ ] `hi = mid`
- [ ] `lo = mid + 1`

> Explanation: `A[mid]` and everything to its right are too big, so exclude `mid` via `hi = mid - 1`.

**6. Which skeleton correctly implements half-open `[lo, hi)` binary search?**
- [x] `lo, hi = 0, n; while lo < hi: mid = (lo+hi)//2; ... too small: lo = mid+1, else: hi = mid`
- [ ] `lo, hi = 0, n-1; while lo < hi: ... too big: hi = mid`
- [ ] `lo, hi = 0, n; while lo <= hi: ... too big: hi = mid-1`

> Explanation: Half-open requires `hi = n`, `lo < hi`, and keeping `mid` via `hi = mid` when excluding the right side.

**7. On `[1, 3, 3, 3, 7]`, what does `lower_bound(arr, 3)` return?**
- [x] 1
- [ ] 2
- [ ] 4

> Explanation: First index `>= 3` is 1; first index `> 3` is 4.

**8. Which best prevents binary search from looping infinitely?**
- [x] Ensuring interval length strictly shrinks every round (e.g., `lo = mid + 1` rather than `lo = mid`)
- [ ] Changing midpoint to `(lo + hi + 1) // 2`
- [ ] Copying the data before searching

> Explanation: Strictly shrinking range length guarantees termination; `lo = mid` stalls on two-element gaps.

**9. On n = 500 unsorted items, how should strategy adjust between 1 query vs. 500 queries?**
- [x] 1 query: direct linear search; 500 queries: sort in O(n log n) then binary search each
- [ ] Always sort first in both cases
- [ ] Always linear search in both cases

> Explanation: Query count q decides whether upfront sorting cost pays off.

**10. What mathematical property makes "binary search on answer" possible?**
- [x] Feasibility is monotonic across candidate values, splitting cleanly into infeasible and feasible halves
- [ ] The input array is all positive integers
- [ ] Every check runs in O(1)

> Explanation: Monotonicity justifies discarding half the candidates; each check can take O(n) as long as O(n log range) fits the budget.
:::
