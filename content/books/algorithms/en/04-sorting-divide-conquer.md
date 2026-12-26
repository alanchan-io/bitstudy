---
title: 'Efficient Sorting: Divide and Conquer'
order: 4
level: 3
minutes: 24
summary: 'Use divide and conquer to break big problems into small ones. Learn three O(n log n) efficient sorts—merge sort, quicksort, and heapsort—breaking down recursive steps, writing Python implementations, analyzing worst vs. average cases, and learning to choose practically based on stability, memory, and data characteristics.'
---

:::note[📌 Chapter Key Points]
Chapter 3's trio all take O(n²) in the worst case and choke once data grows large. This chapter swaps in weapons that can truly handle millions of items: **merge sort, quicksort, and heapsort**, compressing time down to O(n log n). The first two embody **divide and conquer**—splitting the array smaller, sorting each part, and combining; the third cleverly uses an invisible tree called a "heap" to keep the max right at your fingertips. By the end you will see there is no absolute winner among the three: choosing depends on stability, extra space, and what the data looks like.
:::

## 4-1 Merge Sort

**Merge sort** is the textbook demonstration of divide and conquer, with three crystal-clear steps:

1. **Divide**: Split the array down the middle into left and right halves.
2. **Conquer**: Recursively sort both halves; when only one item remains, it is naturally sorted and returned directly.
3. **Combine**: Zip the two sorted subarrays together by repeatedly picking the smaller front item to form one sorted array.

Taking `[38, 27, 43, 3]` as an example, divide down to single items and merge layer by layer:

| Level | Action | Result |
| --- | --- | --- |
| Divide | `[38, 27, 43, 3]` → `[38, 27]` and `[43, 3]` → four singles | — |
| Merge 1 | `[38]` and `[27]` → `[27, 38]`; `[43]` and `[3]` → `[3, 43]` | `[27, 38]`, `[3, 43]` |
| Merge 2 | Take smaller front items from `[27, 38]` and `[3, 43]` | `[3, 27, 38, 43]` |

```python
def merge_sort(arr):
    if len(arr) <= 1:              # base case: 0 or 1 item is already sorted
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])   # sort left half
    right = merge_sort(arr[mid:])  # sort right half
    return merge(left, right)

def merge(left, right):
    result, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:    # <= takes left first on ties to preserve stability
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    result.extend(left[i:])        # cleanup: append remaining chunk
    result.extend(right[j:])
    return result
```

**Time complexity**: Let `T(n) = 2T(n/2) + O(n)` (two recursive calls plus one linear merge), which solves to **O(n log n)**. Crucially, **no matter how the input is ordered, the splits are identical**, so best, average, and worst cases are all O(n log n)—more reassuring than quicksort. The price is a temporary array during merging: **O(n)** extra space.

Merge sort is **stable**: `left[i] <= right[j]` picks the left-half item first on ties, and items from the left half originally appeared before the right half, preserving relative order.

:::tip[💡 Quick Tip]
Using `<=` instead of `<` during merging is the crucial stroke that keeps merge sort stable; and never forget the cleanup lines `result.extend(left[i:])` and `result.extend(right[j:])`—once one half runs out, the rest of the other half is already sorted and can be attached in bulk.
:::

:::warning[⚠️ Common Mistake]
Forgetting the base case `if len(arr) <= 1: return arr` causes infinite recursion until stack overflow; miscalculating `mid` can also prevent a half from shrinking. Also, don't assume "divide and conquer is always faster"—its edge comes from "O(n) merging"; if merging takes O(n²), the whole sort gets slower.
:::

:::example[📝 Example 1: Hand-Tracing the Merge Step]
**Problem**: Merge two sorted arrays `L = [2, 5, 8]` and `R = [3, 5, 9]` using merge sort's `merge`. Show which element is picked at each step and label the two 5s.

**Steps**:

1. Compare 2 and 3 → take 2 (advance `L`); compare 5 and 3 → take 3.
2. Compare 5(`L`) and 5(`R`) → because of `<=`, take `L`'s 5 first (label `5a`).
3. Compare 8 and 5(`R`, label `5b`) → take `5b`; compare 8 and 9 → take 8.
4. `L` is exhausted; append remaining 9 from `R`.

**Solution**: Merged result `[2, 3, 5a, 5b, 8, 9]`. Since `5a` started in the left half and `5b` in the right half, `5a` stays ahead of `5b`, confirming `<=` preserves stability.
:::

:::example[📝 Example 2: Counting Merge Layers]
**Problem**: For 8 items in merge sort, how many "layers" of merging are needed at most? Roughly how many items are processed per layer? How many layers for n = 1,000,000?

**Steps**:

1. Halving each time: 8 = 2³, so 3 split layers and 3 merge layers.
2. Each merge layer handles all 8 items in total (grouped as 4 pairs, 2 pairs, 1 pair), so O(n) per layer × 3 layers → O(n log n).
3. 1,000,000 ≈ 2²⁰, so about 20 layers.

**Solution**: 8 items need 3 layers of n items each; a million items need only ~20 layers. This explains how O(n log n) effortlessly handles big data—layer depth grows only at log n.
:::

:::quiz[🧠 Quiz 4-1]
**1. What are the three divide-and-conquer steps of merge sort in order?**
- [x] Divide → Conquer recursively → Combine
- [ ] Compare → Swap → Repeat
- [ ] Pick pivot → Partition → Merge

> Explanation: Merge sort halves first, recursively sorts both halves, then merges the two sorted arrays; picking a pivot and partitioning is quicksort.

**2. What is merge sort's worst-case time complexity?**
- [x] O(n log n)
- [ ] O(n²)
- [ ] O(n)

> Explanation: Splits are independent of input order, with O(n) merging per layer across log n layers, so all three cases are O(n log n).

**3. Why does merge sort need more extra memory?**
- [x] Merging two sorted arrays requires temporary space of O(n) to hold the result
- [ ] Because it recurses so many times, copying the entire array each call
- [ ] Because it uses a hash table

> Explanation: Mainly `merge` needs a temporary array up to length n to hold merged output (O(n) space); recursion depth itself is only O(log n).
:::

## 4-2 Quicksort

**Quicksort** also uses divide and conquer, but puts its effort into "**dividing**" rather than "combining":

1. **Choose a pivot**: Pick one element from the array as the pivot.
2. **Partition**: Place elements smaller than the pivot on the left, larger on the right, settling the pivot in the middle.
3. **Recurse**: Repeat on the left and right segments; stop when a segment has length 0 or 1.

Since the left and right sides are completely independent after partitioning, no merge step is needed—when recursion returns, the array is already sorted.

```python
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]              # pick middle element as pivot
    left  = [x for x in arr if x <  pivot]
    mid   = [x for x in arr if x == pivot]
    right = [x for x in arr if x >  pivot]
    return quicksort(left) + mid + quicksort(right)
```

Taking `[3, 6, 8, 1, 5, 2]` with midpoint `8` as pivot: `[3, 6, 1, 5, 2]` (< 8) go left, `[8]` (= 8) stays middle, right is empty; recurse on the left with `1` as pivot, splitting into empty and `[3, 6, 5, 2]`... splitting layer by layer until assembled in sorted order.

**A major key to efficiency is "how well the pivot is picked"**:

| Case | Partition Result | Time |
| --- | --- | --- |
| Average (pivot near median) | Roughly halves each time; recursion depth O(log n), O(n) per layer | **O(n log n)** |
| Worst (always picks max or min) | Only peels off 1 item each time; recursion depth O(n) | **O(n²)** |

If an array is already sorted and you always pick the last item as pivot, each layer only settles one element, falling into worst-case O(n²). In practice, **random pivot selection** or **median-of-three** (median of first, middle, and last items) drastically lowers this risk; with lots of duplicates, the three-way `left / mid / right` split above also prevents identical items from piling onto one side.

Quicksort is **unstable**: partitioning can scramble the relative order of equal elements. In space, recursion uses the call stack: O(log n) average, O(n) worst. Despite a worse worst-case than merge sort, its **in-place partitioning, great cache performance, and small constant** make it one of the fastest general-purpose sorts.

:::tip[💡 Quick Tip]
The easiest way to dodge quicksort's worst case is **picking a random pivot** (`pivot = random.choice(arr)`), making repeated bad pivots extremely unlikely; or use median-of-three, which shines on already-sorted or reversed data. Never hardcode the first or last item as pivot.
:::

:::warning[⚠️ Common Mistake]
Writing only `< pivot` and `> pivot` during partitioning and **forgetting elements equal to the pivot**—those items vanish into thin air! Always collect `== pivot` into `mid`, or use `>=` on one side. Another mistake is calling quicksort "always O(n log n)"—its worst case is O(n²), just rare on average.
:::

:::example[📝 Example 1: Tracing One Quicksort Partition]
**Problem**: On `[7, 2, 9, 4, 5, 1]`, pick midpoint `arr[2] = 9` as the pivot. Write `left`, `mid`, and `right` after partitioning, and state what will be recursed next.

**Steps**:

1. Pivot `pivot = 9`.
2. Less than 9: `[7, 2, 4, 5, 1]`; equal to 9: `[9]`; greater than 9: empty `[]`.
3. 9 sits at the far right (nothing is larger), so only `left` needs further recursion.

**Solution**: `left = [7, 2, 4, 5, 1]`, `mid = [9]`, `right = []`. This exposes the bad case of "picking the max as pivot": only one element is fixed per step, degrading to O(n²) if repeated—highlighting why pivot choice matters.
:::

:::example[📝 Example 2: Why Three-Way Partition Handles Heavy Duplicates]
**Problem**: Compare the above three-way quicksort and a simplified two-way version (`<` vs `>=`) on `[3, 3, 3, 3, 3, 3]`.

**Steps**:

1. Three-way: any pivot picks 3; `left = []`, `mid = [3,3,3,3,3,3]`, `right = []`, returns in one step, time O(n).
2. Two-way (`<` and `>=`): all elements are ≥ 3, piling into the right segment; only 1 pivot settles, forcing n recursive layers, time O(n²).

**Solution**: Three-way partitioning gathers all equal elements into `mid` in one shot, preventing extreme imbalance on duplicates—showing that in duplicate-heavy scenarios, partition design matters more than the textbook slogan "average O(n log n)."
:::

:::quiz[🧠 Quiz 4-2]
**1. What is the main difference between quicksort and merge sort?**
- [x] Quicksort puts its effort into partitioning and returns sorted without merging; merge sort needs an extra merge step
- [ ] Quicksort is always a stable sort
- [ ] Merge sort doesn't use recursion at all

> Explanation: After quicksort partitions, left and right are already positioned with no merge needed; merge sort splits then spends O(n) merging with O(n) temporary space.

**2. What typically triggers quicksort's worst-case O(n²)?**
- [x] Always picking the current max or min as pivot, making partitions extremely unbalanced
- [ ] The data size happens to be a power of 2
- [ ] All items are equal using three-way partitioning

> Explanation: Severely unbalanced splits drive recursion depth to O(n), e.g., sorted data with a fixed last-item pivot; random pivots largely prevent this.

**3. Which statement about quicksort's stability and space is correct?**
- [x] Unstable; average recursive stack space O(log n)
- [ ] Stable; space O(1)
- [ ] Stable; space O(n)

> Explanation: Partitioning scrambles relative order of equal items (unstable); recursion depth is O(log n) average, O(n) worst.
:::

## 4-3 Heapsort and Heaps

**Heapsort** skips divide and conquer and borrows a special data structure instead—a **heap**. Here we use a **max heap**: a complete binary tree where every parent node is greater than or equal to its children, so **the maximum value is always at the root**.

Complete binary trees have a lovely property: no real node pointers are needed—an **array** represents them directly. For index `i`:

| Relationship | Index Formula |
| --- | --- |
| Parent | `(i - 1) // 2` |
| Left child | `2 * i + 1` |
| Right child | `2 * i + 2` |

Heapsort has two phases: ① **Build a max heap** from the original array; ② Repeatedly swap the root (max) with the last element, shrink the heap range, and run "**sift down**" on the new root to restore the heap property.

```python
def heap_sort(arr):
    n = len(arr)
    def sift_down(start, size):
        root = start
        while True:
            child = 2 * root + 1            # left child
            if child >= size:
                break
            if child + 1 < size and arr[child + 1] > arr[child]:
                child += 1                  # pick larger right child instead
            if arr[root] >= arr[child]:
                break                       # max-heap property satisfied
            arr[root], arr[child] = arr[child], arr[root]
            root = child                    # keep checking downward

    for i in range(n // 2 - 1, -1, -1):     # build heap from last internal node up
        sift_down(i, n)
    for end in range(n - 1, 0, -1):         # repeatedly pull max to the end
        arr[0], arr[end] = arr[end], arr[0]
        sift_down(0, end)
    return arr
```

Taking `[4, 10, 3, 5, 1]`: building the heap puts max 10 at index 0; swap 10 with 1 at index 4, shrink the heap to the first 4 items, and sift down so 5 rises to the root; repeat until size is 1 to finish sorting.

**Complexity**: Building the heap takes only **O(n)** (most nodes sit near the leaves with tiny adjustment cost); then pulling n - 1 times takes at most O(log n) sift-down each, totaling **O(n log n)** in best, average, and worst cases alike. Because all swaps happen inside the original array, extra space is **O(1)**—its biggest advantage over merge sort. The trade-off is being **unstable**, usually with a larger constant factor than quicksort.

:::tip[💡 Quick Tip]
Building the heap loops backward from `n // 2 - 1` down to 0 because indices `≥ n // 2` are leaves, which already satisfy the heap property naturally; working upward from the last "node with children" ensures both subtrees are already valid before each sift-down.
:::

:::warning[⚠️ Common Mistake]
Mixing up "max heap" and "min heap": a max heap puts the maximum at the root, ideal for ascending sorts (moving maxes to the end one by one); using a min heap while moving roots to the end produces descending order. Another bug is stopping sift-down after one swap and forgetting `root = child`, leaving the heap broken.
:::

:::example[📝 Example 1: Verifying Parent-Child Index Formulas and Building a Heap]
**Problem**: Draw `[4, 10, 3, 5, 1]` as a complete binary tree using indices 0..4, state the parent and left/right children of index 1, and note where the max sits after building the heap.

**Steps**:

1. Index 0 is root 4; its children are index 1 (10) and index 2 (3); index 1's children are index 3 (5) and index 4 (1).
2. Index 1's parent is `(1 - 1) // 2 = 0` (value 4); left child `2×1+1 = 3` (value 5), right child `2×1+2 = 4` (value 1).
3. During heapify, 10 at index 1 is larger than children 5 and 1 (no change); 4 at index 0 is smaller than 10, so they swap and 10 rises to index 0.

**Solution**: Parent index 0, left child index 3, right child index 4; after building the heap, max 10 sits at the root (index 0)—the core invariant of a max heap.
:::

:::example[📝 Example 2: Comparing Merge Sort and Heapsort]
**Problem**: An embedded system has severely limited memory and requires "worst-case time guarantees" to sort 100,000 items. Between merge sort and heapsort, which should you pick?

**Steps**:

1. Both take O(n log n) time without worst-case degradation, meeting the time guarantee.
2. Merge sort requires O(n) extra space; heapsort requires only O(1) inside the original array.
3. Since stability is not required, heapsort clearly wins under tight memory.

**Solution**: Pick heapsort. It trades stability and a slightly larger constant for O(1) extra space while keeping the same worst-case upper bound as merge sort—a classic constraint-driven engineering choice.
:::

:::quiz[🧠 Quiz 4-3]
**1. In a max heap (represented as an array), where is the maximum value guaranteed to be?**
- [x] At the root, i.e., index 0
- [ ] At the last element of the array
- [ ] In the exact middle of the array

> Explanation: A max heap guarantees parent ≥ children, so the maximum must sit at the root (index 0) before being swapped to the end.

**2. For index `i`, what is the index formula for its left child?**
- [x] `2 * i + 1`
- [ ] `2 * i`
- [ ] `(i - 1) // 2`

> Explanation: In a 0-based array representation, left child is `2i+1`, right child is `2i+2`, and parent is `(i-1)//2`.

**3. What are heapsort's time and extra space?**
- [x] Time O(n log n) (all three cases), extra space O(1)
- [ ] Time O(n log n), extra space O(n)
- [ ] Time average O(n log n), worst O(n²)

> Explanation: Building the heap takes O(n) and extracting n times takes O(log n) each, totaling O(n log n) without degrading; all swaps are in-place, giving O(1) space.
:::

## 4-4 Practical Selection of Sorting Algorithms

By now we've met six main sorts (plus Python's built-in Timsort). Putting them in one table makes the choice clear:

| Algorithm | Best | Average | Worst | Space | Stable | Best Fit |
| --- | --- | --- | --- | --- | --- | --- |
| Bubble sort | O(n) | O(n²) | O(n²) | O(1) | Yes | Teaching only |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) | No | Extremely high swap cost |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) | Yes | Small data, nearly sorted |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes | Need stability, memory available, linked lists |
| Quicksort | O(n log n) | O(n log n) | O(n²) | O(log n) | No | General purpose, in-place, fastest on average |
| Heapsort | O(n log n) | O(n log n) | O(n log n) | O(1) | No | Tight memory, need worst-case bound |

In practice, you rarely implement sorts from scratch—you call the language's built-in sort. Take Python's `sorted()` and `list.sort()`: they use **Timsort**, a hybrid algorithm combining insertion sort and merge sort. It first identifies existing sorted runs in the data, then merges them together. Thus it is **stable**, blazing fast on sorted or nearly sorted data (best O(n)), and still O(n log n) worst case—a superb demonstration of "assembling theoretical properties together."

When choosing, follow this decision path:

1. **First ask data size**: Under a few dozen items, insertion sort is simple and fast enough; for large data, O(n log n) is mandatory.
2. **Next ask if stability is needed**: Equal keys must keep original order (e.g., multi-key sorts) → merge sort or Timsort.
3. **Next ask about memory and worst-case guarantees**: Tight space plus worst-case O(n log n) → heapsort; willing to accept rare degradation for top average speed → quicksort.
4. **Finally look at data traits**: Already nearly sorted → insertion sort or Timsort excels; heavy duplicates → watch quicksort's partition design.

Don't forget that "sorting" is often a preprocessing step for other algorithms: sorting first lets Chapter 5's binary search drop lookup time from O(n) to O(log n). Sometimes the value of sorting lies not in sorting itself, but in the road it paves for follow-up operations.

:::tip[💡 Quick Tip]
In Python, calling `sorted(items, key=lambda x: x.grade)` directly gives you stability, O(n log n), and heavy optimization; for multi-key sorts, use stability by sorting on the **secondary key first, primary key second** (e.g., name first, then class). Don't rush to hand-roll quicksort unless you have special memory or performance demands.
:::

:::warning[⚠️ Common Mistake]
Memorizing "quicksort is fastest, so always pick it." Quicksort is fast on average, yet unstable and O(n²) worst case; on heavy duplicates or sorted data with a poor pivot, it slows noticeably. Whenever stability, worst-case guarantees, or nearly sorted inputs matter, merge sort, heapsort, or Timsort is often better. There is no "single best"—only "best fit for the constraints."
:::

:::example[📝 Example 1: Choosing Sorts for Three Scenarios]
**Problem**: ① One million transaction records to sort by amount, keeping original time order for ties; ② A sensor with tiny RAM sorting 100,000 readings where worst-case degradation is unacceptable; ③ A nearly ascending list adding just a few entries daily. Which sort fits each?

**Steps**:

1. ① One million + stable → merge sort (or Python `sorted()`'s Timsort).
2. ② Tiny memory + worst-case O(n log n) → heapsort (O(1) space, no degradation).
3. ③ Nearly sorted + few additions → insertion sort, near O(n) and stable.

**Solution**: ① Merge/Timsort; ② Heapsort; ③ Insertion sort. Three scenarios with different constraints lead directly to three different optimal picks.
:::

:::example[📝 Example 2: Multi-Key Sorting Using Stability]
**Problem**: Given student records `(name, class, score)`, sort "by class ascending, and within each class by score descending." If you can call a **stable** sort only twice, in what order should you sort?

**Steps**:

1. A stable sort preserves prior order among tied keys, so the **last** sort's key becomes the "primary key."
2. Sort by score descending first, so ties are already ordered by descending score.
3. Then sort by class ascending; students in the same class keep their score order.

**Solution**: Sort by "score descending" first, then "class ascending." Stacking two stable passes yields "class primary, score secondary"; if the second pass were unstable, the score order inside each class would be scrambled.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which sort does Python's built-in `sorted()` use, with stability?**
- [x] Timsort (combining insertion and merge), stable, worst O(n log n)
- [ ] Plain quicksort, unstable
- [ ] Plain selection sort, stable

> Explanation: Timsort exploits existing sorted runs, staying stable with O(n) best case on nearly sorted data and O(n log n) worst case.

**2. When you need "stability," large data size, and plenty of memory, what should you consider first?**
- [x] Merge sort (or Timsort)
- [ ] Quicksort
- [ ] Heapsort

> Explanation: Merge sort is stable and O(n log n) worst case at the cost of O(n) space; both quick and heap are unstable.

**3. To achieve "class primary, score secondary" with two stable sort passes, what order should you run?**
- [x] Sort by score (secondary key) first, then by class (primary key)
- [ ] Sort by class first, then by score
- [ ] The order doesn't matter

> Explanation: The final pass decides the primary key, keeping the prior pass's order within ties—so "secondary first, primary last."
:::

:::try[🧪 Try It Out]
Use Python's `sorted()` on 10 sample `(name, class, score)` records you invent. First sort by score only, then by class, and verify scores inside each class stay descending. Next swap `key` to `lambda x: (x[1], -x[2])` to finish "class ascending, score descending" in one call, and compare both results.
:::

:::challenge[🔥 Challenge]
Implement an "**in-place partition**" quicksort (Lomuto partition: fix the last item as pivot, use an index `i` to shift smaller items forward, then swap the pivot with `arr[i+1]`). ① Write the Python code operating strictly inside the original array; ② Hand-trace the first partition on `[3, 6, 8, 10, 1, 2, 1]` and show the pivot's final index; ③ Explain why it degrades to O(n²) on already sorted arrays and propose a better pivot rule.
:::

:::key[🔑 Glossary Card]
**Divide and conquer**: Strategy that splits a problem into subproblems, solves them recursively, and combines results. **Merge sort**: Halves then merges two sorted arrays; O(n log n) all cases, O(n) space, stable. **Quicksort**: Picks a pivot and partitions into less/equal/greater before recursing; O(n log n) average, O(n²) worst, unstable, O(log n) space. **Pivot**: Reference element used by quicksort to partition an array. **Partition**: Splitting data to both sides of a pivot. **Heap**: Complete binary tree where parents are not smaller than children, representable in an array via index formulas. **Max heap**: A heap whose root is the maximum value. **Sift down**: Core operation restoring the heap property. **Heapsort**: Builds a max heap then repeatedly extracts the max; O(n log n), O(1) space, unstable. **Timsort**: Python's built-in stable hybrid sort combining insertion and merge. **Stability**: Property where equal keys retain original relative order.
:::

:::exam[🏆 Chapter 4 Exam]
**1. What is merge sort's worst-case time?**
- [x] O(n log n)
- [ ] O(n²)
- [ ] O(n)

> Explanation: Input-independent splits and O(n) merging across log n layers keep all three cases at O(n log n).

**2. Where does merge sort's space complexity mainly come from?**
- [x] The O(n) temporary array needed to hold merged results
- [ ] O(n²) recursive calls
- [ ] Needing a hash table

> Explanation: `merge` allocates temporary space up to length n, making space O(n); recursion depth is only O(log n).

**3. What is the key line that keeps merge sort stable?**
- [x] Taking the left half first on ties (`left[i] <= right[j]`)
- [ ] Using a random pivot
- [ ] Swapping max and min each time

> Explanation: Left-half items originally preceded right-half items, so picking left first on ties preserves stability; random pivots belong to quicksort.

**4. What are quicksort's average and worst-case times respectively?**
- [x] Average O(n log n), worst O(n²)
- [ ] Both O(n log n)
- [ ] Average O(n²), worst O(n log n)

> Explanation: Pivots near the median average O(n log n); always hitting extremes unbalances splits and degrades to O(n²).

**5. Which best lowers the chance of hitting quicksort's worst case?**
- [x] Random pivot selection or median-of-three (first, middle, last)
- [ ] Always picking the first item as pivot
- [ ] Reversing the data first

> Explanation: Random or median-of-three pivots balance partitions, preventing sorted/reversed data from repeatedly hitting extreme pivots.

**6. In an array-represented max heap, what is the parent of index i?**
- [x] `(i - 1) // 2`
- [ ] `2 * i + 1`
- [ ] `2 * i + 2`

> Explanation: Parent is `(i-1)//2`, left child `2i+1`, right child `2i+2`.

**7. What is heapsort's biggest advantage over merge sort?**
- [x] Extra space is only O(1), while worst-case time is also O(n log n)
- [ ] It is a stable sort
- [ ] Average time is O(n)

> Explanation: Heapsort runs in-place without degrading, ideal for tight memory; it is unstable and usually has a larger constant than quicksort.

**8. Regarding the stability of the three O(n log n) sorts, which is correct?**
- [x] Merge sort is stable; quicksort and heapsort are unstable
- [ ] All three are stable
- [ ] Only quicksort is stable

> Explanation: Merge sort breaks ties from the left (stable); quick and heap scramble equal-element order via partitioning/long-distance swaps.

**9. What is the best-case time of Python's `sorted()` (Timsort) on already sorted data?**
- [x] O(n)
- [ ] O(n log n)
- [ ] O(n²)

> Explanation: Timsort detects existing sorted runs, scanning sorted data just once for O(n) best case while keeping O(n log n) worst case.

**10. To sort "by class first, then score within class" using stability, what order should two stable passes run?**
- [x] Sort by score first, then by class
- [ ] Sort by class first, then by score
- [ ] Order does not matter

> Explanation: The final pass sets the primary key; sorting secondary (score) first and primary (class) last preserves score order inside each class.
:::
