---
title: 'Measuring Quality: Time and Space Complexity'
order: 2
level: 2
minutes: 23
summary: 'Learn to compare algorithms not by using a timer, but by "how the number of steps grows with the data size." Understand how Big-O notation ignores constants and lower-order terms, recognize common complexity classes, and distinguish between worst, average, and best cases.'
---

:::note[📌 Chapter Key Points]
In Chapter 1 we learned how to write down a solution clearly. Next we must answer an even more pressing question: **is this solution good?** "It runs fast" is not a reliable answer, because the exact same piece of code can vary by several times in seconds across different computers, different languages, and different data sizes. This chapter gives you a ruler unaffected by the environment—**time and space complexity**—and uses Big-O notation to state precisely "how much more effort it takes as the data grows." From here on, when discussing sorting and searching, we rely on this ruler to weigh trade-offs.
:::

## 2-1 Why Count Steps Instead of Seconds

Intuitively, the simplest way to compare two algorithms is to "time them with a stopwatch." However, a stopwatch measures the performance of **this run, on this machine, with this data**, mixing in too many variables unrelated to the algorithm itself.

| Factors Affecting Seconds | Why They Interfere with Comparison |
| --- | --- |
| Hardware speed | New computers are faster than old ones; switching machines flips the conclusion |
| Programming language and compiler | For the exact same steps, actual runtime in C vs. Python can differ by dozens of times |
| Other programs running concurrently | System load fluctuates, causing the same code to time very differently across two runs |
| Content and size of input data | One thousand items and one million items naturally shouldn't take the same time |

So we ask a more fundamental question instead: **As the data size `n` grows, roughly how much do the "basic operations" required by the algorithm increase?** Basic operations refer to actions that "take fixed time," such as comparisons, assignments, additions, and subtractions. Counting steps effectively strips away hardware and language, leaving only the algorithm's own skeleton.

Compare the two code snippets below to feel the difference:

```python
# Version A: sum all elements in the array
def total_once(arr):
    total = 0
    for x in arr:          # runs n times
        total += x         # 1 addition each time
    return total

# Version B: add every pair of elements once
def total_pairs(arr):
    total = 0
    for x in arr:          # outer loop n times
        for y in arr:      # inner loop n times
            total += x + y
    return total
```

If `arr` has `n` items, Version A does about `n` additions; Version B's inner loop runs `n × n = n²` times. When the data increases from 100 items to 1,000 items, A does roughly 10 times more work, while B does **100 times** more work. This change in multiplier is the information we truly want to capture.

| Data Size n | Version A (~n ops) | Version B (~n² ops) |
| --- | --- | --- |
| 10 | 10 | 100 |
| 100 | 100 | 10,000 |
| 1,000 | 1,000 | 1,000,000 |
| 10,000 | 10,000 | 100,000,000 |

The "roughly how many times" on the left isn't an exact number of seconds, but a **growth trend**; it is immune to hardware and language, so it can be used for fair comparisons.

:::tip[💡 Quick Tip]
When counting steps, you don't need to calculate line by line. First find how many times the **innermost loop** executes, then multiply by the outer loop counts. For example, two nested loops each running `n` times can immediately be judged as `n × n` level; focusing on "which part is repeated the most" is more efficient than counting every assignment.
:::

:::warning[⚠️ Common Mistake]
Using a single timed run in seconds as the conclusion for how good an algorithm is, especially when the data size is small. With a few dozen items, `n²` and `n log n` might both "finish instantly," showing no difference; you have to let `n` grow for the gap between growth curves to emerge. Also, don't forget that **input content** also affects the step count (discussed in Section 2-4), so any timing must state what kind of data was tested.
:::

:::example[📝 Example 1: Counting the Execution Count of Two Loops]
**Problem**: In the following code, how many times in total does `print` execute (in terms of `n`)?

```python
for i in range(n):        # n times
    for j in range(3):    # fixed 3 times
        print(i, j)
```

**Steps**:

1. Outer loop `i` goes from 0 to `n - 1`, for a total of `n` times.
2. Inner loop `j` runs a fixed 3 times, independent of `n`.
3. Total count is `n × 3 = 3n`.

**Solution**: `3n` times in total. Notice that the constant 3 does not change with `n`. Soon in Section 2-2, we will see that such fixed multipliers are ignored in the overall growth class and written as O(n).
:::

:::example[📝 Example 2: Not All Nested Loops Are n²]
**Problem**: In the following code, how many times does `print` execute?

```python
for i in range(n):            # i = 0 .. n-1
    for j in range(i, n):     # j = i .. n-1
        print(i, j)
```

**Steps**:

1. When `i = 0`, the inner loop runs `n` times; when `i = 1`, it runs `n - 1` times; and so on, until `i = n - 1` when it runs 1 time.
2. Total count is `n + (n - 1) + ... + 1 = n(n + 1) / 2`.
3. Expanding gives `(n² + n) / 2`, where the dominant term is on the order of `n²`.

**Solution**: `n(n + 1) / 2` times in total, about `n² / 2`. This shows that "having two nested loops" doesn't equal `n²` literally, though when the inner count decreases with `i`, the total still falls in the `n²` class; learning to sum helps avoid misjudging by intuition.
:::

:::quiz[🧠 Quiz 2-1]
**1. Why don't we usually compare execution seconds directly when measuring how good an algorithm is?**
- [x] Seconds are affected by hardware, language, and system load, failing to reflect the algorithm's own growth trend
- [ ] Because seconds are always integers
- [ ] Because computers do not support timing

> Explanation: Actual runtime mixes in environmental factors; counting how basic operations change with n yields portable, comparable conclusions.

**2. A program has an outer loop running n times and an inner loop running a fixed 5 times. Roughly how many basic operations are there in total?**
- [x] 5n
- [ ] n²
- [ ] 5ⁿ

> Explanation: The inner loop count is fixed and does not change with n, so it is n × 5 = 5n—still linear growth, not quadratic.

**3. Roughly how many times does the loop `for i in range(n): for j in range(i, n):` execute?**
- [x] n(n + 1) / 2, belonging to the n² class
- [ ] n² + n, belonging to the n³ class
- [ ] Fixed n times

> Explanation: The inner count decreases from n to 1, summing to n(n + 1)/2, whose highest-order term is n².
:::

## 2-2 Big-O Notation and Growth Rates

In the previous section we saw expressions with constants and lower-order terms like `3n` and `n(n + 1)/2`. Calculating them precisely every time is both tedious and misses the point. **Big-O notation** exists to focus attention on "when `n` is very large, which term dominates the growth."

Formally, if there exist some constant `c > 0` and some threshold `n₀` such that `T(n) ≤ c · f(n)` holds for all `n ≥ n₀`, we write `T(n) = O(f(n))`. In plain English: **when the data is large enough, T(n) will not grow faster than some fixed multiple of f(n)**. It describes an "upper bound," not an exact runtime.

In practice, simplifying to Big-O takes just two rules of thumb:

1. **Drop constant coefficients**: `3n` → `O(n)`, `n² / 2` → `O(n²)`.
2. **Keep only the highest-order term**: `n² + 10n + 500` → `O(n²)`; `n log n + n` → `O(n log n)`.

Why can we drop them? Because once `n` is large, the impact of lower-order terms and coefficients is relatively tiny. Feel it with actual numbers:

| n | 2n | n² | 2n vs. n² |
| --- | --- | --- | --- |
| 10 | 20 | 100 | n² is already 5× |
| 100 | 200 | 10,000 | 50× |
| 1,000 | 2,000 | 1,000,000 | 500× |

Even if `2n` has a 2 in front of it, `n²` eventually leaves it far behind; this "eventually" is the long-term trend Big-O cares about.

Besides O, textbooks occasionally mention two other notations; placing them side by side keeps them from getting mixed up:

| Notation | Meaning | Plain English |
| --- | --- | --- |
| **O (big-O)** | Upper bound on growth | "Grows at most this fast" |
| **Ω (big-Omega)** | Lower bound on growth | "Grows at least this fast" |
| **Θ (big-Theta)** | Same upper and lower bound, tightly sandwiched | "Is exactly this order" |

This chapter and the whole book focus mainly on O, because when designing algorithms what we fear most is "how bad can it get in the worst case," and an upper bound answers that question directly.

:::tip[💡 Quick Tip]
When you see a polynomial expression, circle the "fastest-growing term," erase its coefficient, and that's your O. For example, in `5n² + 100n + 3`, circle `5n²`, drop 5, and get `O(n²)`. Don't be scared by the 100 in front—when `n` is large enough, `n²` always beats `100n`.
:::

:::warning[⚠️ Common Mistake]
Interpreting `O(n)` as "runs exactly n steps" or "is always faster than O(n²)." O is an upper bound rather than an exact step count, and "grows slower in the long run" does not mean it is always faster on **small data**: an `O(n)` with a huge constant can completely be slower than `O(n²)` at n = 20. Big-O describes long-term growth, not the ranking of a single benchmark.
:::

:::example[📝 Example 1: Simplifying Expressions to Big-O]
**Problem**: Simplify the following counts to Big-O: ① `7n + 42` ② `2n² + 50n + 3` ③ `0.5 n log n + 8n`.

**Steps**:

1. ① Highest-order term is `7n`, drop coefficient 7 → `O(n)`.
2. ② Highest-order term is `2n²`, drop coefficient 2, discard `50n` and `3` → `O(n²)`.
3. ③ Compare `n log n` and `n`: the former grows faster; keep `0.5 n log n`, drop coefficient → `O(n log n)`.

**Solution**: ① O(n); ② O(n²); ③ O(n log n). The key to simplification is always "who dominates when n is very large," rather than keeping every term.
:::

:::example[📝 Example 2: Verifying O Using the Definition]
**Problem**: Explain why `T(n) = 3n + 10` is `O(n)`, and find a valid pair of `c` and `n₀`.

**Steps**:

1. We need `c` and `n₀` such that `3n + 10 ≤ c · n` holds for all `n ≥ n₀`.
2. When `n ≥ 10`, `10 ≤ n`, so `3n + 10 ≤ 3n + n = 4n`.
3. Therefore choosing `c = 4` and `n₀ = 10` works.

**Solution**: Taking `c = 4, n₀ = 10` (or any larger c and corresponding n₀) satisfies `T(n) ≤ c·n`, so `T(n) = O(n)`. This demonstrates that "there exists a pair of constants" in the Big-O definition does not require uniqueness—just one witness pair is enough.
:::

:::quiz[🧠 Quiz 2-2]
**1. What is the Big-O of `T(n) = 4n² + 20n + 7`?**
- [x] O(n²)
- [ ] O(n)
- [ ] O(4n² + 20n)

> Explanation: Keep only the highest-order term n² and drop the coefficient 4 to get O(n²); Big-O does not retain constants or lower-order terms.

**2. What does Big-O notation describe?**
- [x] An upper bound on how execution time (or step count) grows as input size n gets large
- [ ] The exact runtime in seconds of an algorithm on a specific machine
- [ ] The number of lines of code

> Explanation: O characterizes the upper bound of long-term growth, independent of hardware, language, and exact constants.

**3. Regarding O, Ω, and Θ, which statement is correct?**
- [x] O is an upper bound, Ω is a lower bound, and Θ indicates matching upper and lower bounds
- [ ] All three are completely synonymous and interchangeable
- [ ] Ω represents the best case, and O represents the worst case

> Explanation: The three describe the direction of growth bounds; Ω and O are lower and upper bounds respectively, and Θ is the tight exact order sandwiched by both—a different dimension from "best/worst case."
:::

## 2-3 Common Complexity Classes

Only a handful of complexity classes appear repeatedly in practice. Arrange them from slowest to fastest growth and remember their typical examples, and you will be able to classify a piece of code quickly when you see it.

| Class | Name | Typical Example | Approx. Ops at n = 1,000 |
| --- | --- | --- | --- |
| **O(1)** | Constant | Reading `A[0]` by index, adding two numbers | 1 |
| **O(log n)** | Logarithmic | Binary search (Chapter 5) | ~10 |
| **O(n)** | Linear | Single loop to find max, linear search | 1,000 |
| **O(n log n)** | Linearithmic | Merge sort, heapsort (Chapter 4) | ~10,000 |
| **O(n²)** | Quadratic | Bubble, selection, insertion sort (Chapter 3) | 1,000,000 |
| **O(2ⁿ)** | Exponential | Enumerating all subsets | Astronomical |
| **O(n!)** | Factorial | Enumerating all permutations | Completely infeasible |

Two places are especially worth pausing to appreciate. First, **why O(log n) is so fast**: by halving the range each time, 1,000 items shrink to 1 item in only about 10 steps (since 2¹⁰ = 1,024); even increasing to a million items takes only about 20 steps. That is the power of binary search.

Second, **the chasm between O(n²) and O(n log n)**: at n = 1,000, the two differ by about 100 times; at n = 1,000,000, the gap widens to about 100,000 times. This explains why Chapter 3's sorts are "easy to understand but slow once data grows," while Chapter 4's divide-and-conquer sorts can handle millions of items.

Besides time, we must also count **space**: how much extra memory an algorithm needs while running, also expressed in terms of growth with n.

| Algorithm | Time | Extra Space | Explanation |
| --- | --- | --- | --- |
| Insertion sort | O(n²) | O(1) | Swaps only inside the original array, borrowing almost no extra space |
| Merge sort | O(n log n) | O(n) | Needs a temporary array during merging |
| Binary search (iterative) | O(log n) | O(1) | Tracks only two variables for left and right boundaries |

Time and space are often trade-offs: spending a bit more memory to remember information already seen often saves a large amount of repeated computation. Chapter 7's hash table is the ultimate demonstration of "**trading space for time**."

:::tip[💡 Quick Tip]
Memorize the common classes as an intuition chart for "n = 1,000": `1 < 10 < 1,000 < 10,000 < 1,000,000 < astronomical`. During interviews or design, first figuring out which slot it falls into is more useful than obsessing over whether the coefficient is 2 or 3; only when two algorithms fall in the same slot do you need to compare constants.
:::

:::warning[⚠️ Common Mistake]
Thinking "O(2ⁿ) is just a little slower than O(n²)." Exponential and factorial growth are explosive: every time n increases by 1, the workload doubles (or multiplies by n); at n = 50, 2ⁿ already far exceeds what any real computer can afford. Also, don't report only time without space—recursion or temporary arrays can quietly eat up massive amounts of memory.
:::

:::example[📝 Example 1: Determining Time and Space Classes of Two Programs]
**Problem**: Analyze the time and extra space (excluding the input array itself) of the following two programs:

```python
# A: find the maximum value
def max_of(arr):
    m = arr[0]
    for x in arr:
        if x > m:
            m = x
    return m

# B: return a reversed copy
def reversed_copy(arr):
    result = []
    for i in range(len(arr) - 1, -1, -1):
        result.append(arr[i])
    return result
```

**Steps**:

1. A: Single loop runs n times, time O(n); uses only one extra variable `m`, space O(1).
2. B: Single loop runs n times, time O(n); creates a separate `result` of length n, space O(n).

**Solution**: Both take O(n) time, but A's extra space is O(1) while B's is O(n). This shows "same time class" doesn't mean "same cost"—whether modifying the original array is allowed and whether extra memory can be allocated both affect the choice.
:::

:::example[📝 Example 2: Feeling Logarithmic Growth in Practice]
**Problem**: Binary search halves the range each time. If there are 1,048,576 (= 2²⁰) items, at most how many comparisons are needed to determine whether the target is present? If the data size doubles again, how much does the count increase?

**Steps**:

1. Halving each time, after k steps the remaining range is `n / 2ᵏ`; to drop to 1, we need `2ᵏ ≥ n`, i.e., `k ≥ log₂ n`.
2. `1,048,576 = 2²⁰`, so `log₂ n = 20`, at most about 20 steps (plus one check).
3. If the data doubles to 2²¹, then `log₂ n = 21`, increasing by only 1 step.

**Solution**: About 20 steps; doubling the data adds only 1 comparison. This is the most charming part of O(log n)—the data explodes, yet the cost barely grows, standing in stark contrast to linear search where doubling the data doubles the work.
:::

:::quiz[🧠 Quiz 2-3]
**1. Which of the following time complexities grows the slowest?**
- [x] O(log n)
- [ ] O(n)
- [ ] O(n log n)

> Explanation: Aside from constant O(1), logarithmic O(log n) grows the slowest among all options, represented by binary search.

**2. Merge sort's O(n log n) time and O(n) extra space mean what, respectively?**
- [x] The step count is roughly proportional to n log n, and temporary space proportional to the data size must be allocated
- [ ] It executes in n log n seconds and occupies n bytes
- [ ] The data size is fixed at n

> Explanation: Both time and space complexity are "growth trends as n grows," not absolute seconds or fixed byte counts.

**3. Which of the following classes is most likely to be "completely infeasible" as n grows?**
- [x] O(n!)
- [ ] O(n log n)
- [ ] O(log n)

> Explanation: Factorial and exponential classes grow explosively and exceed any hardware capacity even at modest n; O(n log n) and O(log n) are practically tractable classes.
:::

## 2-4 Worst, Average, and Best Cases

For the same algorithm, simply changing "what the input looks like" can make the step count differ drastically. Take linear search from Chapter 1 as an example: if the target number happens to be the first item, it finishes in 1 step; if it is not in the array at all, it must search all n items.

| Case | Definition | Linear Search Example | When to Look at It |
| --- | --- | --- | --- |
| **Best case** | The luckiest input | Target is the first item, O(1) | Almost never used alone to evaluate |
| **Average case** | Expectation on typical or random input | Target is in the middle on average, O(n) | When the input distribution is known |
| **Worst case** | The unluckiest input | Target is absent or at the last item, O(n) | When a guaranteed upper bound is needed (most common) |

Why does practice care most about the **worst case**? Because a system cannot gamble that "the data will always be cooperative." If a sort takes an entire day on the worst-case input, even if it takes only one second on average, hitting that input once will still cause an incident. The worst case gives the promise: "**no matter what, it will not be slower than this.**"

However, the average case is not useless. Chapter 4's quicksort is a classic example: its worst case is O(n²), yet its average case is O(n log n), and in practice by choosing a proper pivot, the worst case rarely happens—this is a judgment you can only make by "knowing all three cases."

Look at insertion sort as well (broken down in detail in Chapter 3):

- Input **already sorted**: each item only needs one comparison with the previous item to settle, best O(n).
- Input **completely reversed**: each item must move all the way to the front, worst O(n²).
- Input **random**: moves about halfway on average, still O(n²), though with a smaller constant than the worst case.

The exact same code can be O(n) or O(n²) depending on the input order. So when reporting complexity, always state which case you are talking about; simply throwing out "it is O(n²)" is not precise enough.

:::tip[💡 Quick Tip]
When analyzing the worst case, ask yourself: "**Who could deliberately craft an input to torture this code the most?**" For linear search it is "target is absent," for insertion sort it is "completely reversed," and for bubble sort it is "smallest element at the end." Once you think of this "worst-case villain," you've usually caught the worst-case upper bound.
:::

:::warning[⚠️ Common Mistake]
Using the best case as the algorithm's headline, e.g., "insertion sort is O(n)." That is a special case when it hits already-sorted data, not a universal guarantee; casually saying "insertion sort is O(n)" misleads people into thinking it can handle any input. The accurate phrasing is "best O(n), average and worst O(n²)."
:::

:::example[📝 Example 1: Labeling All Three Cases for Linear Search]
**Problem**: In the array `[2, 5, 8, 12, 16]`, linearly search for target `x`. Write out the comparison count and Big-O for the best, average, and worst cases.

**Steps**:

1. Best: `x = 2`, hits on the very first item, 1 comparison → O(1).
2. Worst: `x = 99` (not in array), checks all 5 items before returning "not found," 5 comparisons → O(n).
3. Average: Assuming `x` is equally likely to appear at any position or be absent, checks over half on average; count is proportional to n → O(n).

**Solution**: Best O(1), average O(n), worst O(n). Since O(n) is already the upper bound, we usually just say "linear search is O(n)," separating the three cases when precise discussion is needed.
:::

:::example[📝 Example 2: Identifying What Drives the Input Case]
**Problem**: Why does the step count of insertion sort differ so dramatically between an "already sorted ascending" array and a "completely reversed descending" array? Please explain why.

**Steps**:

1. Insertion sort inserts each new element into the sorted portion on the left, shifting larger elements to the right as needed.
2. When already sorted, each new element is already larger than the max on the left; no elements need to shift, only 1 comparison per item → O(n).
3. When completely reversed, every item must pass all preceding elements to reach the front; the k-th item shifts k times, summing to about n(n-1)/2 → O(n²).

**Solution**: The difference lies in "how many elements need to be shifted," which is determined by how sorted the input already is. This also explains why you cannot evaluate a sort by testing on just one dataset.
:::

:::quiz[🧠 Quiz 2-4]
**1. Why does system design usually use the "worst case" as the primary evaluation basis?**
- [x] It guarantees that no valid input will be slower than that upper bound, preventing loss of control on extreme data
- [ ] Because the worst case always equals the average case
- [ ] Because the best case cannot be calculated

> Explanation: The worst case provides a reliable upper-bound promise, which is especially important for systems that require stable response times.

**2. What is the time complexity of insertion sort on "already sorted" input?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(log n)

> Explanation: When already sorted, each item only compares once with the previous item and requires no shifts, giving best case O(n); its average and worst cases remain O(n²).

**3. If someone only says "an algorithm is O(n)" without specifying the case, what does it usually mean?**
- [x] Unless specified otherwise, it usually refers to the worst-case upper bound
- [ ] It always refers to the best case
- [ ] It means the code is exactly n lines long

> Explanation: For safety, the default in complexity discussions is usually the worst-case upper bound; if you want to discuss average or best, label it explicitly.
:::

:::try[🧪 Try It Out]
Write two Python functions: one single loop that sums 1 to n, and one nested double loop that sums all pairs in `1..n × 1..n`. Time them separately for `n = 100, 1,000, 5,000`, record the seconds, and calculate "when n grows 10×, roughly how many times longer does it take?" You'll find the single loop grows ~10× and the double loop ~100×—this is what this chapter's Big-O looks like on a real machine.
:::

:::challenge[🔥 Challenge]
Given an unsorted array, Jack claims: "I'll sort the data first (using O(n log n) merge sort), then search linearly, so the whole process is O(n log n) + O(n) = O(n log n)." Ask: if searching only **once**, is this worth it compared to direct linear search O(n)? If the same data is searched repeatedly **k times**, how is the total cost calculated? Try to find the threshold condition where "sorting first pays off," and write down your derivation.
:::

:::key[🔑 Glossary Card]
**Time complexity**: The growth trend of basic operation count with input size n. **Space complexity**: The growth trend of extra memory used with input size n. **Big-O notation**: Mathematical notation describing an upper bound on growth, ignoring constants and lower-order terms. **Input size (n)**: The parameter measuring the amount of data. **Primitive operation**: Fixed-time actions such as comparison, assignment, and addition/subtraction. **Constant / Logarithmic / Linear / Linearithmic / Quadratic / Exponential / Factorial**: Common growth classes O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!). **Best / Average / Worst case**: Three analytical perspectives distinguished by input characteristics. **Upper bound**: A growth ceiling guaranteed not to be exceeded. **Space-time tradeoff**: The common trade-off of allocating more memory to save computation.
:::

:::exam[🏆 Chapter 2 Exam]
**1. When analyzing algorithms, why focus on "step count" rather than "seconds"?**
- [x] Step count is unaffected by hardware, language, and load, reflecting the algorithm's own growth trend
- [ ] Because step count is always smaller than seconds
- [ ] Because seconds cannot be represented mathematically

> Explanation: Seconds mix in environmental variables; counting basic operations gives comparable, portable complexity.

**2. What is the Big-O of `T(n) = 6n² + 3n + 100`?**
- [x] O(n²)
- [ ] O(n)
- [ ] O(6n²)

> Explanation: Keep only the highest-order term n² and drop the coefficient to get O(n²).

**3. What is the time complexity of a loop where the outer loop runs n times and the inner loop runs a fixed 4 times?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(4n²)

> Explanation: Total count is 4n; the constant 4 is ignored, so it is O(n).

**4. Which of the following classes grows the fastest?**
- [x] O(2ⁿ)
- [ ] O(n²)
- [ ] O(n log n)

> Explanation: Exponential growth is far faster than quadratic and linearithmic, becoming infeasible even at modest n.

**5. In which type of algorithm does O(n log n) most commonly appear?**
- [x] Efficient sorts such as merge sort and heapsort
- [ ] Reading a single element by index
- [ ] Binary search

> Explanation: Merge sort and heapsort are both O(n log n); index lookup is O(1), and binary search is O(log n).

**6. On n = 2²⁰ items, roughly how many comparisons does binary search need in the worst case?**
- [x] About 20
- [ ] About 1,048,576
- [ ] About 400

> Explanation: Halving each time gives log₂ n = 20, which is tiny compared to n itself.

**7. Regarding the "worst case," which statement is correct?**
- [x] It guarantees that no valid input will be slower than that upper bound
- [ ] It refers to the luckiest input
- [ ] It always equals the best case

> Explanation: The worst case provides a reliable upper-bound promise and is the most commonly adopted basis in system design.

**8. What is the time of insertion sort on "already sorted" data?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(log n)

> Explanation: Already sorted is the best case for insertion sort—each item compares once with no shifting, giving O(n).

**9. Merge sort has O(n log n) time and O(n) space. What does O(n) refer to?**
- [x] During merging, temporary space proportional to the data size must be allocated
- [ ] It runs in n seconds
- [ ] It can handle at most n items

> Explanation: Space complexity describes how extra memory grows with n, not time or a data limit.

**10. If an algorithm is best O(1), average O(n), worst O(n²), which phrasing is most appropriate?**
- [x] Specify the case according to context; use O(n²) when a stable upper bound is required
- [ ] Simply claim it is O(1) for conciseness
- [ ] Three cases cannot exist simultaneously in the same algorithm

> Explanation: The same algorithm can perform differently on different inputs; look at the worst case when guarantees are needed—vaguely reporting only the best case is seriously misleading.
:::
