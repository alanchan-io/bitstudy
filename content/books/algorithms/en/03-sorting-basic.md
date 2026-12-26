---
title: 'Sorting Basics: The O(n²) Trio'
order: 3
level: 2
minutes: 23
summary: 'Start with the three most intuitive sorting algorithms: bubble sort floats the max value up each pass, selection sort picks the min value each pass, and insertion sort inserts each item into the sorted left side. Trace steps one by one, write Python implementations, and learn about swap counts and sorting stability.'
---

:::note[📌 Chapter Key Points]
Sorting arranges a list of data in order by size. It looks simple, yet it is the best training ground for getting started with algorithms: it lets you experience the two basic actions of "comparing" and "swapping" firsthand, and brings Chapter 2's Big-O from paper into code. The trio introduced in this chapter—bubble, selection, and insertion sort—are all O(n²) in the worst case, yet each has clever thinking and suits different data patterns. By the end, you will hand-trace every pass, write correct loops, and explain why "stability" matters.
:::

## 3-1 Bubble Sort

**Bubble sort** is the easiest to understand: repeatedly compare two adjacent elements, and swap them if the front one is larger than the back one; after each pass, the current maximum value "floats" like a bubble to the rightmost end of the unsorted portion.

Taking `[5, 1, 4, 2]` as an example, the first pass from left to right:

| Step | Comparison | Action | Array State |
| --- | --- | --- | --- |
| 1 | 5 and 1 | 5 > 1, swap | `[1, 5, 4, 2]` |
| 2 | 5 and 4 | 5 > 4, swap | `[1, 4, 5, 2]` |
| 3 | 5 and 2 | 5 > 2, swap | `[1, 4, 2, 5]` |

At the end of the first pass, the maximum value 5 is in place. The second pass only needs to handle the first 3 items, and so on. Written in Python:

```python
def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):              # n - 1 passes total
        swapped = False
        for j in range(n - 1 - i):      # skip the i already-sorted items each pass
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:                 # no swaps this pass means already sorted
            break
    return arr
```

Let's analyze the cost: the outer loop runs at most `n - 1` passes, and the inner comparison counts are `n - 1, n - 2, ..., 1`, summing to `n(n - 1)/2`, so both average and worst cases are **O(n²)** with **O(1)** extra space. With the `swapped` flag added, if the input is already sorted, the first pass makes no swaps and ends immediately, giving a best case of **O(n)**.

Another property of bubble sort is **stability**: it swaps only when `arr[j] > arr[j + 1]` (strictly greater), so two equal elements are never swapped, preserving their relative order.

:::tip[💡 Quick Tip]
Writing the inner upper bound as `range(n - 1 - i)` instead of `range(n - 1)` both prevents `arr[j + 1]` from going out of bounds and skips sorted elements at the end, cutting comparisons directly in half. The `swapped` flag costs almost nothing yet makes "nearly sorted data" dramatically faster—a worthwhile optimization.
:::

:::warning[⚠️ Common Mistake]
Writing the swap condition as `>=` instead of `>`. This repeatedly swaps equal elements, doing redundant work and **breaking stability**—an identical key originally in front gets moved behind. Another common mistake is writing `range(n)` for the inner loop while accessing `arr[j + 1]`, which causes an out-of-bounds index error on the last step.
:::

:::example[📝 Example 1: Hand-Tracing Bubble Sort Passes]
**Problem**: Run bubble sort on `[3, 6, 2, 4]`, write the array after the first and second passes, and state the position of the maximum value.

**Steps**:

1. Pass 1: compare 3,6 (no swap) → `[3,6,2,4]`; compare 6,2 (swap) → `[3,2,6,4]`; compare 6,4 (swap) → `[3,2,4,6]`.
2. Pass 1 ends; max value 6 floats to index 3 and is settled.
3. Pass 2 handles only the first 3 items: compare 3,2 (swap) → `[2,3,4,6]`; compare 3,4 (no swap), yielding `[2,3,4,6]`.
4. Pass 3 checks the first 2 items with no swaps; the flag triggers early exit.

**Solution**: After Pass 1: `[3, 2, 4, 6]`; after Pass 2: `[2, 3, 4, 6]`, finally sorted. Having each pass settle "the maximum value of the unsorted part" is the core invariant of bubble sort.
:::

:::example[📝 Example 2: Comparison Count and Early Exit]
**Problem**: Run the above bubble sort with `swapped` on `[1, 2, 3, 4, 5]` (already sorted) and `[5, 4, 3, 2, 1]` (completely reversed). How many passes and comparisons does each take?

**Steps**:

1. Already sorted: Pass 1 makes `n - 1 = 4` comparisons with no swaps; `swapped` is False, directly breaks → 1 pass, 4 comparisons.
2. Completely reversed: every pass swaps, cannot exit early; `n - 1 = 4` passes, `4 + 3 + 2 + 1 = 10` comparisons.

**Solution**: Already sorted takes 1 pass and 4 comparisons (O(n)); completely reversed takes 4 passes and 10 comparisons (O(n²)). This shows how the same code drops from best O(n) to worst O(n²) based on input, echoing Section 2-4.
:::

:::quiz[🧠 Quiz 3-1]
**1. After each pass of bubble sort, which element is guaranteed to be in its final position?**
- [x] The largest element in the unsorted part, floated to its rightmost end
- [ ] The smallest element, moved to the leftmost end
- [ ] The middle element

> Explanation: Each pass pushes the larger adjacent item rightward, so by the end of a pass the max is guaranteed to reach the right end of the unsorted interval—your anchor for verifying hand traces.

**2. With the `swapped` flag added, what is the time of bubble sort on "already sorted" input?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(log n)

> Explanation: Pass 1 exits early with no swaps, scanning only n - 1 times, so the best case is O(n).

**3. Why should bubble sort's swap condition use `>` rather than `>=`?**
- [x] To avoid swapping equal elements, preserving stability and saving unnecessary swaps
- [ ] Because `>=` causes a syntax error
- [ ] Because `>` cuts the comparison count in half

> Explanation: Swapping only on strictly greater leaves equal items untouched, keeping the relative order of identical keys unchanged—that is stability.
:::

## 3-2 Selection Sort

**Selection sort** changes strategy: instead of swapping all the way along, each pass **finds the minimum value** in the "unsorted" portion and swaps it with the first position of that portion. Doing only one swap per pass settles one element.

Taking `[5, 3, 8, 2]` as an example:

| Pass | Unsorted Portion | Minimum | Array After Swap |
| --- | --- | --- | --- |
| 1 | `[5, 3, 8, 2]` | 2 (index 3) | `[2, 3, 8, 5]` |
| 2 | `[3, 8, 5]` | 3 (already first) | `[2, 3, 8, 5]` |
| 3 | `[8, 5]` | 5 (index 3) | `[2, 3, 5, 8]` |

The Python implementation is below; the key is remembering the "index of the minimum" rather than the value itself:

```python
def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):          # first i items sorted; find the i-th smallest
        min_idx = i
        for j in range(i + 1, n):   # find min in unsorted portion
            if arr[j] < arr[min_idx]:
                min_idx = j
        if min_idx != i:
            arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr
```

Selection sort's comparison count is completely fixed: no matter what the data looks like, the inner loop always compares `n(n - 1)/2` times, so **best, average, and worst cases are all O(n²)** with O(1) extra space. Its advantage is that **the number of swaps is at most n - 1**, making it cheaper than bubble sort when swapping is expensive (e.g., each item is a large block of data).

However, it is **unstable**. For example, on `[2a, 2b, 1]` (2a and 2b have the same value, with a originally earlier): Pass 1 swaps minimum 1 with `2a` at index 0, giving `[1, 2b, 2a]`. Originally `2a` was before `2b`, and now it is behind—their relative order is reversed.

:::tip[💡 Quick Tip]
Remember one contrast: "Bubble sort **compares less, swaps more**; selection sort **compares more, swaps less**." Both are O(n²) in comparisons, yet selection sort swaps only once per pass; if each data unit is huge (such as an entire record), this is worth factoring in.
:::

:::warning[⚠️ Common Mistake]
Tracking the value with `min_val = arr[i]` inside the loop and trying to find its index afterward easily goes out of sync after multiple updates; maintain `min_idx` directly instead. Another mistake is thinking "only one swap per pass" makes it O(n)—don't forget finding the minimum still requires scanning the unsorted portion; comparisons are the main cost, so it is still O(n²).
:::

:::example[📝 Example 1: Tracing Selection Sort Pass by Pass]
**Problem**: Run selection sort on `[4, 1, 3, 1, 5]`, writing out the array after each pass (label the two 1s as `1a` and `1b` to observe stability).

**Steps**:

1. Initial: `[4, 1a, 3, 1b, 5]`.
2. Pass 1: minimum is `1a` (index 1, seen first), swap with index 0 → `[1a, 4, 3, 1b, 5]`.
3. Pass 2: unsorted `[4, 3, 1b, 5]` has min `1b` (index 3), swap with index 1 → `[1a, 1b, 3, 4, 5]`.
4. Pass 3: unsorted `[3, 4, 5]` has min 3 already first; Pass 4 has 4 already first, done.

**Solution**: Final `[1a, 1b, 3, 4, 5]`. In this example the two 1s happened to preserve their order, yet that is not guaranteed; the next example shows a counterexample where order is broken.
:::

:::example[📝 Example 2: Proving Selection Sort Is Unstable with a Counterexample]
**Problem**: Given input `[2a, 2b, 1]`, where `2a` and `2b` both equal 2 and `2a` is originally in front, what is their relative order after selection sort?

**Steps**:

1. Pass 1: find the minimum in `[2a, 2b, 1]`, getting 1 (index 2).
2. Swap `2a` at index 0 with 1 at index 2 → `[1, 2b, 2a]`.
3. The remaining part is already sorted; in the end `2b` is before `2a`.

**Solution**: `2a` was swapped behind `2b`, reversing their relative order, so selection sort is **unstable**. This is an unavoidable side effect of "long-distance swaps" and its weak point when original order must be preserved.
:::

:::quiz[🧠 Quiz 3-2]
**1. What is the main action in each pass of selection sort?**
- [x] Find the minimum value in the unsorted portion and swap it with the first position of that portion
- [ ] Compare adjacent elements and swap pairs
- [ ] Insert a new element into the sorted left side

> Explanation: Selection sort determines the position of one minimum per pass with only one swap; adjacent swapping is bubble sort, and inserting left is insertion sort.

**2. What is the time complexity of selection sort on "already sorted" input?**
- [x] O(n²)
- [ ] O(n)
- [ ] O(n log n)

> Explanation: Even when sorted, it still scans the unsorted portion to find the min, making a fixed n(n-1)/2 comparisons, so all three cases are O(n²).

**3. Which statement about selection sort is correct?**
- [x] At most n - 1 swaps, but the sort is unstable
- [ ] O(n²) swaps, and the sort is stable
- [ ] O(n) extra space

> Explanation: It swaps at most once per pass (few swaps), yet long-distance swaps can scramble the relative order of equal keys (unstable), with O(1) extra space.
:::

## 3-3 Insertion Sort

**Insertion sort** imitates organizing playing cards: the cards in your left hand are already sorted; pick up the next card, scan left to find where it belongs, and shift larger cards one slot to the right as needed.

Taking the first few steps of `[5, 2, 4, 6, 1, 3]` as an example:

| Step | Element Processed | Sorted Left Portion | After Insertion |
| --- | --- | --- | --- |
| 1 | 2 | `[5]` | `[2, 5, 4, 6, 1, 3]` |
| 2 | 4 | `[2, 5]` | `[2, 4, 5, 6, 1, 3]` |
| 3 | 6 | `[2, 4, 5]` | `[2, 4, 5, 6, 1, 3]` (no shift needed) |
| 4 | 1 | `[2, 4, 5, 6]` | `[1, 2, 4, 5, 6, 3]` |

The Python version has a neat detail: "hold" the value to be inserted in hand, shift elements right to open a slot, and place it back at the end to avoid repeated pairwise swaps:

```python
def insertion_sort(arr):
    for i in range(1, len(arr)):    # treat arr[0] as already sorted
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:   # shift right only when strictly greater
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr
```

The cost of insertion sort depends on **how close to sorted the data already is**:

- Already sorted: each item compares once with no shifts, **best O(n)**.
- Completely reversed: the i-th item shifts past all i items before it, **worst O(n²)**.
- Random data: shifts about halfway on average, still **O(n²)**, though usually with a smaller constant than bubble and selection.

It is **stable**: it shifts right only when `arr[j] > key` (strictly greater), so equal elements never pass each other. Because it performs superbly on "nearly sorted" data and uses O(1) extra space, insertion sort is often used as a building block inside more advanced sorts (like Python's built-in Timsort) for small subarrays.

:::tip[💡 Quick Tip]
The order of `while j >= 0 and arr[j] > key` cannot be reversed: check `j >= 0` before reading `arr[j]`, or else at `j = -1` Python's negative indexing will read the last item and misbehave. Also, "save key, shift elements, put key back" cuts assignments in half compared to repeated swaps.
:::

:::warning[⚠️ Common Mistake]
Writing the `while` condition as `arr[j] >= key` shifts equal elements right too, losing stability. Another mistake is forgetting the `j >= 0` boundary check, allowing the index to wrap around to the end of the array; always verify with an input where "the smallest element is at the end."
:::

:::example[📝 Example 1: Step-by-Step Trace of Insertion Sort]
**Problem**: Run insertion sort on `[3, 1, 2]`, showing how the array changes after taking each `key`.

**Steps**:

1. `i = 1`, `key = 1`, `j = 0`: `arr[0] = 3 > 1`, shift to index 1 → `[3, 3, 2]`, `j = -1` ends the loop, put `key` at index 0 → `[1, 3, 2]`.
2. `i = 2`, `key = 2`, `j = 1`: `arr[1] = 3 > 2`, shift to index 2 → `[1, 3, 3]`, `j = 0`.
3. `arr[0] = 1 > 2` is false, stop, put `key` at index 1 → `[1, 2, 3]`.

**Solution**: Final `[1, 2, 3]`. Notice that "shifting" temporarily creates duplicate values (like `[3, 3, 2]`), which is just making room until `key` is placed back to finish the insertion.
:::

:::example[📝 Example 2: Why Insertion Sort Fits Nearly Sorted Data]
**Problem**: An array of 10,000 items is almost completely sorted, except the very last item belongs at the very front. Compare insertion sort and bubble sort on this input.

**Steps**:

1. Insertion sort: the first 9,999 items each compare once with no shifts; the last item shifts left to the front in ~9,999 shifts. Total is about `n + (n - 1)`, still O(n).
2. Bubble sort: that tiny value can move left only one slot per pass, requiring ~n passes comparing and swapping other elements, totaling about n²/2.

**Solution**: Insertion sort takes only ~2n operations (O(n)), while bubble sort takes ~n²/2 (O(n²)). The key difference is "how far a move can travel": insertion sort carries `key` straight to its spot in one go, whereas bubble sort moves an element forward only one slot per pass.
:::

:::quiz[🧠 Quiz 3-3]
**1. What is the time complexity of insertion sort on "already sorted" data?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(n log n)

> Explanation: Each item only compares once with the max on the left to settle with no shifts, giving best O(n).

**2. In insertion sort's `while j >= 0 and arr[j] > key`, why must `j >= 0` come first?**
- [x] Short-circuit evaluation prevents accessing `arr[j]` when j = -1, avoiding out-of-bounds or negative-index bugs
- [ ] Because Python doesn't support `and`
- [ ] To turn the comparison count into O(log n)

> Explanation: Verifying index validity before reading an element is basic boundary safety; reversing them breaks when `key` is the minimum.

**3. What are the time and extra space of insertion sort on worst-case (completely reversed) input?**
- [x] Time O(n²), extra space O(1)
- [ ] Time O(n log n), extra space O(n)
- [ ] Time O(n), extra space O(n)

> Explanation: Completely reversed means every item shifts past all preceding elements (~n(n-1)/2 shifts = O(n²)); only two extra variables (`key` and `j`) are used, so space is O(1).
:::

## 3-4 Comparing the Trio and Stability

Laying the three side by side makes the differences crystal clear. Beyond time and space, **stability** is a property worth discussing on its own.

| Sort | Best | Avg / Worst | Space | Swaps / Shifts | Stable | Core Idea |
| --- | --- | --- | --- | --- | --- | --- |
| Bubble sort | O(n) | O(n²) | O(1) | Many swaps | Yes | Compare adjacent items; max floats up each pass |
| Selection sort | O(n²) | O(n²) | O(1) | Fewest swaps | No | Pick the min each pass and place it in front |
| Insertion sort | O(n) | O(n²) | O(1) | Mostly shifts | Yes | Insert each item into the sorted left portion |

**Stability** means: if two elements have the same sort key, they retain their original relative order after sorting. Why care? Imagine a student grade table sorted first by name, then by "class"; if the sort is stable, classmates stay ordered by name—achieving a multi-key sort of "class first, then name" effortlessly.

See the difference with a concrete example (letters a, b denote original order):

| Original | Bubble (stable) | Insertion (stable) | Selection (unstable) |
| --- | --- | --- | --- |
| `[2a, 1, 2b]` | `[1, 2a, 2b]` | `[1, 2a, 2b]` | `[1, 2b, 2a]` |

Selection sort is unstable because it performs a long-distance swap of 1 with the frontmost `2a`, pushing `2a` past `2b`.

So which one should you pick? Within the O(n²) class, **insertion sort is usually the top practical choice**: it is fastest on small and nearly sorted data, stable, and O(1) space; bubble sort is mostly for teaching; selection sort shines when "swaps cost far more than comparisons." When data gets large, none of the three is enough—it's time for Chapter 4's O(n log n) algorithms.

:::tip[💡 Quick Tip]
To make an unstable sort (like selection sort) stable, attach the "original index" to each element and break key ties using the original index; that way equal elements always stay in original order, at the cost of one extra field per element.
:::

:::warning[⚠️ Common Mistake]
Assuming "stable" means "fewer comparisons" or "more accurate." Stability only concerns **whether the relative order of equal-key elements is preserved**, not speed; bubble and insertion are stable while selection is unstable, yet all three are O(n²) in the worst case.
:::

:::example[📝 Example 1: Judging Stability's Impact on Multi-Key Sorting]
**Problem**: A dataset is already sorted A-to-Z by "name": `[Alice(Class A), Bob(Class A), Carol(Class B)]`. Next, sort by "class" using only a **stable** sort. What is the result? What problem might occur if using **unstable** selection sort instead?

**Steps**:

1. A stable sort orders by class (Class A before Class B); Alice and Bob (both Class A) keep their original order → `[Alice(Class A), Bob(Class A), Carol(Class B)]`.
2. Bonus effect: students within the same class remain sorted by name, achieving "class primary, name secondary."
3. An unstable sort might swap Alice and Bob into `[Bob(Class A), Alice(Class A), ...]`, destroying the carefully sorted name order.

**Solution**: Stability preserves existing order so multiple sorts can "stack" into multi-key sorting; instability can wipe out the previous sort's work. That is the practical value of stability.
:::

:::example[📝 Example 2: Picking the Right O(n²) Sort for a Scenario]
**Problem**: ① A `.csv` adds one new entry daily while the rest is sorted, and we want to keep it sorted; ② Each element is a 10 MB image—comparing only reads the filename, but swapping moves the full data. Which of the trio fits each case?

**Steps**:

1. ① Nearly sorted with one insertion → insertion sort fits best, near O(n) and stable.
2. ② Swap cost is huge → selection sort swaps at most once per pass (O(n) total swaps), cheaper than frequent shifting/swapping in bubble and insertion; alternatively store pointers to avoid moving large objects.

**Solution**: ① Insertion sort; ② Selection sort (or simply swap references/pointers). The "relative cost of comparing vs. swapping" changes the right choice—don't always grab the most famous or fastest on average.
:::

:::quiz[🧠 Quiz 3-4]
**1. What is "stability" in sorting?**
- [x] Elements with identical keys retain their original relative order after sorting
- [ ] The sorted result is different every time
- [ ] The algorithm won't crash

> Explanation: Stability only cares whether equal-key elements keep their relative order, not execution speed.

**2. Which of the trio is unstable?**
- [x] Selection sort
- [ ] Bubble sort
- [ ] Insertion sort

> Explanation: Selection sort's long-distance swaps let equal elements leap over each other; bubble and insertion act only on strictly greater, so they are stable.

**3. On "nearly sorted" data, which of the three usually performs best?**
- [x] Insertion sort
- [ ] Selection sort
- [ ] All three are equally fast

> Explanation: Insertion sort approaches O(n) on nearly sorted data and is stable; selection sort stays fixed O(n²), and bubble sort moves elements only one slot per pass, noticeably slower.
:::

:::try[🧪 Try It Out]
Take a deck of cards and draw 7 at random. Sort them "manually" using bubble, selection, and insertion ideas, counting comparisons and swaps/shifts as you go. Then replace two cards with identical rank but different suits (e.g., 5 of hearts and 5 of diamonds) and sort again to see which method flips their order.
:::

:::challenge[🔥 Challenge]
Design a "**cocktail shaker sort**": a variant of bubble sort where the first pass floats the max rightward, and the second pass reverses to float the min leftward, alternating until a pass makes no swaps. Write the Python implementation and analyze: ① On `[2, 3, 4, 5, 1]` ("min at the end"), how much faster is it than standard bubble sort? ② What are its time complexity (best/worst) and stability?
:::

:::key[🔑 Glossary Card]
**Sorting**: Arranging data into an ordered sequence by a specified key. **Bubble sort**: Repeatedly compares and swaps adjacent elements so the max floats up each pass; best O(n), avg/worst O(n²), stable. **Selection sort**: Each pass finds the min in the unsorted portion and swaps it forward; all cases O(n²), fewest swaps, unstable. **Insertion sort**: Inserts each item into the sorted left portion; best O(n), avg/worst O(n²), stable. **Comparison**: The basic operation judging the order of two elements. **Swap**: Exchanging two elements' positions. **Stability**: Property where equal-key elements keep their original relative order. **Early-exit flag**: Optimization stopping when a pass makes no swaps. **Invariant**: Property guaranteed to hold after each pass, e.g., "the last i items are sorted."
:::

:::exam[🏆 Chapter 3 Exam]
**1. After each pass of bubble sort, which statement is guaranteed to hold?**
- [x] The maximum value of the unsorted part has moved to its rightmost end
- [ ] The minimum value has moved to the leftmost end
- [ ] The entire array is sorted

> Explanation: Adjacent comparisons push larger items rightward, guaranteeing the max settles at the right end of the unsorted region—hence "floating."

**2. With the `swapped` flag added, what is bubble sort's time on already sorted input?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(n log n)

> Explanation: Pass 1 exits early with no swaps after a single scan, giving best case O(n).

**3. How does selection sort's time compare between "already sorted" and "completely reversed" input?**
- [x] Both are O(n²) with a fixed comparison count
- [ ] Former O(n), latter O(n²)
- [ ] Former O(n log n), latter O(n²)

> Explanation: Regardless of input, selection sort always scans the unsorted part for the min, fixing comparisons at n(n-1)/2.

**4. Which of the three O(n²) sorts makes the fewest swaps?**
- [x] Selection sort
- [ ] Bubble sort
- [ ] Insertion sort

> Explanation: Selection sort swaps at most once per pass (at most n - 1 total swaps), fitting high swap-cost cases.

**5. Which of the following sorts is "unstable"?**
- [x] Selection sort
- [ ] Bubble sort
- [ ] Insertion sort

> Explanation: Long-distance swaps in selection sort can reverse the relative order of equal-key elements.

**6. Why is insertion sort especially fast on "nearly sorted" data?**
- [x] Most elements only compare once against the left and rarely shift, approaching O(n)
- [ ] It automatically skips half the elements
- [ ] It uses binary search to find the position

> Explanation: The sorted prefix lets each item settle almost immediately with minimal shifting, making it popular in practice.

**7. If `while j >= 0 and arr[j] > key` in insertion sort is changed to `>=`, what property is lost?**
- [x] Stability
- [ ] Finiteness
- [ ] Correctness (the result is still sorted, just ordered differently)

> Explanation: Equal elements get shifted right too, breaking their original relative order (losing stability), though the result remains sorted.

**8. If you need a "class first, then name" multi-key sort with only one extra sort pass, which property should you prioritize?**
- [x] Stability, so the existing name order within each class is preserved
- [ ] Fewest swaps
- [ ] Largest space complexity

> Explanation: Sorting by name first, then stably sorting by class yields "class primary, name secondary"; an unstable sort scrambles the name order.

**9. What is the space complexity of all three sorts?**
- [x] O(1)
- [ ] O(n)
- [ ] O(n log n)

> Explanation: All three compare, swap, or shift strictly inside the original array using only a few extra variables, giving O(1).

**10. With one million completely random items, what is the fairest assessment of this trio?**
- [x] All three are O(n²) and impractical; switch to Chapter 4's O(n log n) sorts
- [ ] Pick insertion sort because it is stable and therefore fastest
- [ ] Pick bubble sort because it is most intuitive

> Explanation: At n = 10⁶, n² reaches 10¹² operations—completely impractical; neither stability nor intuition bridges a growth-class gap.
:::
