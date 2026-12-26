---
title: 'Capstone Project: Designing an Effective Problem-Solving Pipeline'
order: 10
level: 3
minutes: 24
summary: 'Chain Chapters 1–9 into one complete problem-solving pipeline: from reading and modeling to choosing structures, implementing and verifying correctness, then analyzing complexity, finding bottlenecks, and optimizing, and finally bringing exercises into real applications. A running example — "top K search keywords by frequency" — shows how to combine a hash table, a size-K min-heap, and rigorous verification.'
---

:::note[📌 Chapter Overview]
You now have sorting, searching, hashing, data structures, greedy, and dynamic programming in your toolkit; but real problem solving never means "pull out one tool alone" — it means chaining them in order: **read and model the problem, choose the right structure, write the code and prove it correct, and only then analyze efficiency, find the bottleneck, and optimize**. This chapter gathers Chapters 1–9 into a reusable pipeline through one running example — "find the K most frequent keywords in a stream" — so you see that a deliverable solution must not only "compute right" but also "compute fast, be maintainable, and be explainable".
:::

## 10-1 Reading, Modeling, and Choosing Structures

Faced with a new task, preparation before coding often decides success more than coding itself. Our running example: **a site collects a stream of user search keywords and wants the K most frequent ones as this week's trending list**.

Step one is **reading the problem**, turning a vague request into a precise spec by asking at least four things:

| Question | Clarified for this example | What goes wrong if unanswered |
| --- | --- | --- |
| What is the input, and how big? | A stream of keywords (possibly repeated), n up to millions | Cannot pick a structure without knowing scale |
| What is the output? | The top K keywords with their counts | Ambiguous basis for "top K" |
| What about ties? | Ties broken by lexicographic order ascending | Inconsistent output on equal counts; tests not reproducible |
| Timeliness and boundaries? | Periodic tally; handle empty input, K = 0, K > number of distinct keywords | Missing boundaries crash in production |

Step two is **modeling**: abstract the real-world statement into known computational problems. This task stacks two subproblems — first "count how often each keyword appears" (**frequency counting**), then "take the K highest counts" (**top-K selection**). Once split, familiar structures fall into place:

- Frequency counting needs "given a keyword, quickly look up and update its count" → **hash table (Chapter 7)**, average O(1) update.
- Top-K needs "maintain the best K seen so far and quickly replace the worst" → **min-heap of capacity K (Chapters 4, 8)**, whose root is the worst of those K, with O(log K) replacement.

| Subtask | Structure | Operation cost | Reason |
| --- | --- | --- | --- |
| Count occurrences | Hash table (`dict` / `Counter`) | Average O(1) each, O(n) total | Key is the keyword; increment directly |
| Maintain top K | Min-heap of capacity K | O(log K) per distinct keyword, O(U log K) total | Root is the worst candidate, easy to compare/replace |
| Produce output | Extract and sort from heap | O(K log K) | K is usually far smaller than n, so cheap |

Here U is the number of **distinct** keywords (U ≤ n). In step three, **choosing structures**, weigh alternatives: sorting all "keyword → count" pairs then taking the first K costs O(n + U log U), while "hash table + size-K heap" costs O(n + U log K) — a clear gap when U is large and K small. This is Section 8-4's "inventory operations, then choose structures" in practice.

:::tip[💡 Tip]
When modeling, try to express the task as a **combination of known problems**: frequency counting, top-K, shortest path, interval overlap… The closer you map to familiar prototypes, the more directly structures apply without inventing from scratch. Five extra minutes in reading the spec to clarify "ties, empty inputs, scale" usually saves countless rounds of rework later.
:::

:::warning[⚠️ Common mistakes]
Coding before clarifying the sorting basis for "top K" and the tie rule. If the problem does not state how ties are ordered, different people produce different but "apparently correct" outputs, making verification impossible. Another mistake is admiring a single operation's complexity while ignoring the **actual sizes of n and U**, picking an approach unsuited to the data distribution.
:::

:::example[📝 Example 1: Splitting a request into two subtasks]
**Problem**: Given the keyword sequence `["compress", "sort", "compress", "search", "sort", "compress"]` and `K = 2`, list the results of "frequency counting" and "top K" separately, and explain how the tie rule affects output.

**Steps**:

1. Frequency counting: compress 3, sort 2, search 1.
2. Top 2: highest is "compress" (3), second "sort" (2), "search" (1) loses.
3. Tie check: if instead `K = 2` with counts "alpha 2, beta 2, gamma 1", alpha and beta tie and require the pre-agreed lexicographic order to decide rank and selection.

**Solution**: Top 2 are "compress (3)" and "sort (2)". No tie occurs here, but once K cuts through a tie (as with alpha/beta both 2), without a lexicographic rule the output is not unique — showing the tie rule must be written into the spec during modeling.
:::

:::example[📝 Example 2: Comparing total costs of two approaches]
**Problem**: With n = 1,000,000 keywords, U = 200,000 distinct, and K = 10, compare the rough operation counts of "sort everything" versus "hash table + size-K min-heap", and say when the former is actually adequate.

**Steps**:

1. Sort everything: hash count O(n), then sort U items O(U log U) ≈ 200,000 × 18 ≈ 3.6 million comparisons.
2. Min-heap: count O(n), then for each of U distinct keywords one comparison with the root and at most an O(log K) replacement — roughly 200,000 × 3–4 ≈ 600,000–800,000 steps, and most items never enter the heap.
3. If K approaches U (e.g. K = 190,000), the heap loses its edge and plain sorting is simpler with lower constants.

**Solution**: When K ≪ U, "hash table + size-K heap" wins at O(n + U log K); but when K is close to U, sorting's O(n + U log U) is comparable in complexity and simpler to implement. Structure choice must factor in the **actual ratio of K to U**, not a memorized "heaps are always faster".
:::

:::quiz[🧠 Quiz 10-1]
**1. In the reading phase, which is most easily overlooked yet directly makes output non-reproducible?**
- [x] The tie-breaking rule for equal counts
- [ ] What to name variables
- [ ] Which text editor to use

> Explanation: Without a defined tie order, the same input has multiple "apparently correct" outputs, making verification and comparison impossible; it must be fixed in the spec.

**2. Which structure combination best suits "top K by frequency"?**
- [x] A hash table for counts plus a min-heap of capacity K for candidates
- [ ] Only a stack (LIFO)
- [ ] Re-sorting all data on every query

> Explanation: The hash table makes single-item counting average O(1); the size-K min-heap keeps the worst candidate at the root for O(log K) replacement — the standard "frequency + top-K" pairing.

**3. When might "sort everything then take top K" be more appropriate than a size-K min-heap?**
- [x] When K is close to the number of distinct keywords U
- [ ] When K = 1 and n is huge
- [ ] When the input has no duplicates at all

> Explanation: As K approaches U the heap holds nearly every element, so O(n + U log K) loses its edge while O(n + U log U) sorting is simpler with acceptable constants.
:::

## 10-2 Implementation and Verifying Correctness

Only after spec and structures are fixed do we implement. A good habit: **write pseudocode to state the flow cleanly, then translate to code**, while thinking "how will I prove this right?" Here is the two-phase solution:

```text
Algorithm TopK(keyword stream, K):
    if K ≤ 0, return empty list
    counts ← empty hash table
    for each keyword w in stream:            # Phase 1: frequency counting, O(n)
        counts[w] ← counts[w] + 1
    heap ← empty min-heap (items are (count, reverse-lex(w), w))
    for each (w, c) in counts:               # Phase 2: top K, O(U log K)
        item ← (c, reverse-lex(w), w)         # makes "higher count, smaller lex" better
        if heap size < K:
            push item
        else if item is better than heap root:
            pop root, push item
    return the K items in heap sorted by "count desc, lex asc"
```

Now translate to Python. The key detail is **tie comparison**: `heapq` is a min-heap, so we want the "worst" item (lowest count, and largest lexicographic keyword among ties) at the root. A small `Rev` wrapper reverses string comparison so a lexicographically smaller keyword compares as "greater" (better):

```python
import heapq
from collections import Counter

class Rev:
    """Reverse lexicographic order: smaller strings compare as 'greater'."""
    def __init__(self, s):
        self.s = s
    def __lt__(self, other):
        return self.s > other.s

def top_k_keywords(stream, k):
    if k <= 0:
        return []
    counts = Counter(stream)                 # Phase 1: hash counting, O(n)
    heap = []                                # Phase 2: capacity-k min-heap
    for w, c in counts.items():
        item = (c, Rev(w), w)
        if len(heap) < k:
            heapq.heappush(heap, item)
        elif item > heap[0]:                 # replace only if better than worst candidate
            heapq.heapreplace(heap, item)
    return sorted(((w, c) for c, _, w in heap), key=lambda x: (-x[1], x[0]))
```

**Verifying correctness** cannot rely on "the sample passed"; layer your checks:

| Verification layer | What to do | What it catches |
| --- | --- | --- |
| Boundary inputs | Empty stream, K = 0, K ≥ U, all identical keywords | Crashes, index errors, wrong return format |
| Hand-checked comparison | Work 5–8 small examples item by item | Conceptual errors in updates and tie handling |
| Brute-force cross-check | Random small data compared against "count all then sort" | Subtle bugs in heap replacement conditions |
| Invariant checks | Confirm "heap size ≤ K" and "root is worst candidate" at all times | Cumulative errors after long streams |

**Brute-force cross-checking (differential testing)** is especially powerful: write a slow but obviously correct reference implementation (count everything, then sort), and compare outputs on hundreds of random small inputs. Any mismatch pinpoints the bug far faster than staring at code.

:::tip[💡 Tip]
Write the "obviously correct but slow" brute-force version first, then the "fast but tricky" optimized version, and cross-check them on random small data. The brute-force version is a safety net: at every optimization step you can immediately confirm "I haven't broken the answer".
:::

:::warning[⚠️ Common mistakes]
Using `c >= heap[0][0]` as the replacement condition, ignoring "on ties keep the lexicographically smaller keyword", so equal-count keys get replaced wrongly. Another common error is declaring done after one or two smooth examples without testing K = 0, empty streams, or K larger than distinct count, then crashing on boundaries in production.
:::

:::example[📝 Example 1: Hand-tracing heap updates]
**Problem**: Stream `["a", "b", "a", "c", "b", "a"]`, `K = 2`, ties broken by lexicographic ascending. Give frequency counts, trace the capacity-2 min-heap step by step, and write the final output.

**Steps**:

1. Phase 1: a=3, b=2, c=1.
2. Process a(3): heap not full, push (3, a) → `{(3,a)}`.
3. Process b(2): push (2, b) → `{(2,b), (3,a)}` (worst root is b).
4. Process c(1): 1 < root 2, no replacement; c loses.

**Solution**: Final output by "count desc, lex asc" is `("a",3), ("b",2)`. Because Phase 1 fixes each keyword's final count before the heap runs, there are no stale entries with outdated counts — much simpler than updating online. That is one reason to prefer two phases over incremental updates.
:::

:::example[📝 Example 2: Catching a replacement-condition bug by brute-force cross-check]
**Problem**: Someone writes the replacement condition as `c >= heap[0][0]` (greater or equal). Construct a small input where this differs from the correct "count desc, lex asc" answer, and explain what went wrong.

**Steps**:

1. Take stream `["a", "b"]`, `K = 1`, ties lexicographic ascending.
2. Brute-force answer: a=1, b=1 tie, pick lexicographically smaller `"a"`.
3. Buggy version: counts processed with a first, push (1,"a"); then b, since 1 ≥ 1, replaces (1,"a") with (1,"b").
4. Compare: buggy returns `"b"`, correct is `"a"` — the improper tie replacement is caught.

**Solution**: `["a", "b"], K = 1` exposes it: correct `"a"`, but `>=` evicts the lexicographically smaller candidate on a tie. Tie handling must include lexicographic order in the comparison key (like `Rev` above), or use strict greater-than plus separate tie logic.
:::

:::quiz[🧠 Quiz 10-2]
**1. What is the main value of brute-force cross-checking (differential testing)?**
- [x] Comparing the optimized version against a simple, obviously correct reference on random small data to catch subtle bugs
- [ ] Making the program run faster
- [ ] Replacing all complexity analysis

> Explanation: A brute-force version's correctness is easy to trust; using it as a safety net to compare outputs pinpoints logic flaws immediately — a powerful implementation and debugging tool.

**2. Which input best tests boundary handling?**
- [x] Empty stream, K = 0, K greater than distinct count, all identical
- [ ] One already-sorted set with no duplicates
- [ ] A single item

> Explanation: Boundaries hide bugs; empty, zero, oversized, and all-identical probe different assumptions (empty set, return format, unfilled heap, ties).

**3. What is the purpose of the `Rev` wrapper in the example code?**
- [x] Reversing string comparison so the min-heap can rank "higher count, smaller lexicographic" as better
- [ ] Speeding up hash lookups
- [ ] Converting strings to integers

> Explanation: `heapq` offers only a min-heap with no custom comparator; `Rev` makes lexicographically smaller strings compare as greater, so the root is exactly "lowest count, largest lex among ties" — the worst candidate — and tie rules are handled correctly.
:::

## 10-3 Analyzing Complexity and Optimizing

Only after correctness is established do we discuss efficiency. Lay out each step's cost:

- **Phase 1 counting**: n items, average O(1) hash update each → **O(n)**, space O(U).
- **Phase 2 heap**: for U distinct keywords, one O(1) root comparison plus at most one O(log K) replacement → **O(U log K)**, space O(K).
- **Final output**: sorting K items O(K log K); negligible since K ≤ U and usually small.

Total time **O(n + U log K)**, total space **O(U + K)**. Compared with "sort everything" O(n + U log U), the advantage is significant when K ≪ U.

Now find the **bottleneck**: cost concentrates in counting and heap operations, and optimization should first ask "what does the data and requirement look like?" before treating it:

| Scenario | Bottleneck | Optimization | New complexity |
| --- | --- | --- | --- |
| K small, U large | Sorting everything wastes work | Hash table + size-K min-heap | O(n + U log K) |
| K close to U | Heap has no advantage | Count then sort directly | O(n + U log U) |
| Just need "top K" without maintaining a heap | Hand-written heap is error-prone | Use `heapq.nlargest` or quickselect | Average O(n) or O(n + U log K) |
| Keywords are dense small integers | Hash table constants | Use an array indexed directly by value | O(n + value range) |
| Memory cannot hold all U counts | Space O(U + K) | Stream approximation with bounded candidates (e.g. Misra–Gries) | O(n) time, O(K) space |

One more important discipline: **measure before optimizing**. Rather than guessing by intuition what is slow, time real-scale inputs with `time.perf_counter()`, confirm the bottleneck is where you assumed, then act. Premature optimization often makes simple, reliable code complex without real speedup.

:::tip[💡 Tip]
When analyzing complexity, list "time" and "space" separately, state what n, U, and K mean, then plug in actual data sizes to estimate. Many "asymptotically better" algorithms lose to constants and implementation complexity when K is tiny or n modest; a complete efficiency argument gives both asymptotic analysis and a concrete estimate.
:::

:::warning[⚠️ Common mistakes]
Concluding "heaps are always faster than sorting" from big-O alone, ignoring the actual K-to-U ratio and space costs (hash stores U items, heap stores K). Another mistake is rewriting code before measuring, repeatedly simplifying a function that is not the bottleneck — increasing bug risk with zero impact on total time.
:::

:::example[📝 Example 1: Choosing a strategy for different K]
**Problem**: With the same n = 500,000 items and U = 100,000 distinct keywords, compare suitable strategies for (A) K = 5; (B) K = 90,000; (C) approximate high-frequency keywords under a tiny memory budget.

**Steps**:

1. (A) K = 5 ≪ U: size-5 min-heap, O(n + U log 5) ≈ very low, almost no replacements — best.
2. (B) K = 90,000 close to U: heap holds nearly all keywords, O(n + U log K) ≈ O(n + U log U); sorting after counting is simpler.
3. (C) Tiny memory, approximation allowed: use a streaming algorithm such as Misra–Gries with O(K) space, not keeping all U counts.

**Solution**: (A) size-K min-heap; (B) count then sort everything; (C) bounded-candidate streaming approximation. The "same problem" calls for different strategies depending on K and memory budget — an extension of Section 9-4's "derive strategy from properties".
:::

:::example[📝 Example 2: Replacing hash counting with array counting for dense integers]
**Problem**: If keywords are actually integer codes 0–99 (value range 100) with n = 1,000,000 items, compare hash-table counting with a length-100 array, explaining space and speed changes.

**Steps**:

1. Hash table: average O(n) time, O(U) space, with hashing and collision constants.
2. Array: `freq = [0] * 100`, each item does `freq[x] += 1` — O(n) time, fixed O(100) = O(1) space relative to n.
3. Top K: just scan 100 cells, O(100), far faster than heap or sort over U items.

**Solution**: With a small dense value range, an array indexed directly by value removes hashing overhead and uses minimal space — simpler than a hash table. It reminds us to look at "the key's type and value range" before choosing structures, not to reach reflexively for hashing whenever counting appears.
:::

:::quiz[🧠 Quiz 10-3]
**1. What is the total time complexity of the two-phase "hash table + size-K min-heap" solution?**
- [x] O(n + U log K), where U is the number of distinct keywords
- [ ] O(n²)
- [ ] O(n log n), independent of K

> Explanation: Counting is O(n), and the heap does O(log K) per distinct keyword over U items — O(n + U log K); smaller K gives a bigger advantage.

**2. In which case is a size-K min-heap least appropriate to insist on?**
- [x] K is almost equal to the number of distinct keywords U
- [ ] K = 3 and U = 100,000
- [ ] Needing the top 3 of all data

> Explanation: As K approaches U the heap holds nearly every element, so O(n + U log K) loses its edge; counting then sorting is simpler with lower constants.

**3. Which statement about "measure before optimizing" is most accurate?**
- [x] Time real-scale inputs to find the true bottleneck, then optimize that, avoiding premature complexity
- [ ] Rewriting the longest function by intuition is always most effective
- [ ] A smaller big-O always runs faster

> Explanation: Constants, data distribution, and the K/U ratio all affect real performance; measuring confirms optimization hits the real bottleneck and avoids needless complexity and risk.
:::

## 10-4 From Exercises to Real Applications

Between an exercise and a real system lies more than data scale: "**can it run reliably over the long term?**" The same "top K" in a contest has clean input, read once, on one machine; on a real website it must face streams, concurrency, memory limits, and changing requirements.

| Aspect | Exercise | Real application |
| --- | --- | --- |
| Data source | One clean given input | Continuous stream, possibly with dirty data and retries |
| Scale | Tens to thousands | Hundreds of millions per day; cannot fit in memory |
| Timeliness | Just finish computing | Millisecond responses or scheduled batch output |
| Fault tolerance | Input assumed valid | Must handle timeouts, disconnects, missing data |
| Maintenance | Write once, discard | Team collaboration, tests, monitoring, extension |

Moving our example to real scenarios spawns many variants, all resting on the same thinking:

- **Trending searches**: real-time top K, but "last hour" is more meaningful than "all history" → add a sliding time window (the queue concept from 8-2) and expiration/eviction.
- **Log anomaly detection**: find IPs with sudden request spikes → still frequency counting plus threshold / top K, with logs as the source.
- **E-commerce bestsellers**: rank by sales amount rather than count → change "add 1" to "add amount"; structure and complexity derivation barely change.

Engineering adds several things exercises usually omit: **modularization** (split counting, heap, and output into single-purpose functions), **automated tests** (turn Section 10-2's boundaries and cross-checks into test cases), **monitoring and alerts** (watch latency and memory against budgets), and **documentation** (state tie rules and complexity assumptions so the next maintainer understands).

:::tip[💡 Tip]
Treat every problem-solving project as "someone else will take this over": write the input/output spec, tie and boundary rules, time and space complexity, and include reproducible tests. These habits not only make code more reliable but force clearer thinking — a solution you can explain clearly is usually one you truly understand.
:::

:::warning[⚠️ Common mistakes]
Equating "pretty big-O" with "ready to ship". Real systems often choke on memory, network, or database I/O rather than pure computation; an O(n + U log K) implementation that keeps the entire stream in memory can still blow up. Another mistake is ignoring changing requirements: if tomorrow brings "last hour" or "rank by amount", code written without flexibility or tests becomes painfully hard to modify.
:::

:::example[📝 Example 1: Adapting the design for "trending in the last hour"]
**Problem**: Change the running example from "all-history top K" to "top K in the last hour", with each event carrying a timestamp. Explain what structures and operations to add and how to evict expired data.

**Steps**:

1. Keep the hash table counting keywords within the window.
2. Add a time-ordered queue (or deque) recording `(timestamp, keyword)` so the oldest event can be found for expiration.
3. On each new event: repeatedly pop from the queue front events older than one hour and decrement the corresponding keyword's count (remove from the hash table if it reaches 0).
4. Maintaining top K: count changes can promote previously losing keywords, so revalidate the heap; in practice one often recomputes periodically or uses lazy updates.

**Solution**: The core remains "frequency counting + top K", now with "sliding window + expiration eviction": a time queue removes old data in amortized O(1) while updating counts synchronously. Real requirements usually layer constraints onto an existing skeleton rather than demanding a rewrite.
:::

:::example[📝 Example 2: Swapping the same skeleton to "rank by sales amount"]
**Problem**: An e-commerce site wants real-time top K products by **cumulative sales amount**, with input `(product_id, amount)`. State which parts of the running example stay, which change, and whether complexity changes.

**Steps**:

1. Keep: hash table (now "product → total amount"), size-K min-heap (compare by amount), final output sorting.
2. Change: update `counts[w] += 1` to `totals[id] += amount`; comparison key changes from count to amount, with ties still broken by ascending ID.
3. Complexity: still one O(1) hash update per item and O(log K) per distinct item in the heap, so O(n + U log K) time and O(U + K) space.

**Solution**: Only "the accumulated value" and "the comparison key" changed; skeleton and complexity are unchanged. This confirms the value of modeling: abstracting the problem as "key-value accumulation + top-K selection" means changing domains only swaps parameters, not the algorithm design.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is one key difference between an exercise and a real application?**
- [x] Real applications must continuously handle streams, memory limits, fault tolerance, and long-term maintenance
- [ ] Real applications cannot use hash tables
- [ ] Exercises need not worry about correctness

> Explanation: Real systems face continuous, possibly noisy streams plus timeliness, memory, fault tolerance, and maintainability — while the modeling and structural thinking still carry over.

**2. Changing "all-history top K" to "top K in the last hour" most needs which new mechanism?**
- [x] A sliding time window and eviction of expired events
- [ ] Switching the min-heap to a max-heap
- [ ] Replacing loops with recursion

> Explanation: You must record event timestamps and remove out-of-window data while decrementing counts; a time queue handles eviction in amortized O(1) before maintaining top K.

**3. What best makes a problem-solving project "someone else can take it over"?**
- [x] Documenting the spec, tie and boundary rules, complexity, plus reproducible tests
- [ ] Compressing the code into one line
- [ ] Keeping only the final answer without reasoning

> Explanation: Clear documentation and tests make assumptions transparent and behavior verifiable, lowering maintenance cost and forcing rigorous, complete reasoning.
:::

:::try[🧪 Try it]
Turn a familiar exercise (e.g. Chapter 9's "minimum coins" or this chapter's "top K") into a "deliverable mini-project": ① write explicit input/output specs and tie/boundary rules; ② implement both brute-force and optimized versions and cross-check on 100 random small inputs; ③ time `n = 10³, 10⁴, 10⁵` with `time.perf_counter()` and tabulate to verify the O(n + U log K) growth trend; ④ add a short comment stating time and space complexity. What you hold then is not just "a solved problem" but a deliverable piece of work.
:::

:::challenge[🔥 Challenge]
Extend "top K" into **advanced top-K frequent elements**: given a stream and threshold K, report **all keywords whose count exceeds 1/K of the total** (no ordering required; at most K − 1 such items). Research the **Misra–Gries algorithm's O(K) space approach**: ① explain how keeping at most K − 1 candidates and their counters guarantees no truly frequent element is missed; ② why a second pass is needed to verify candidates' real counts; ③ analyze time and space and compare with this chapter's O(U + K) hash-plus-heap space, explaining when a constant-space streaming algorithm is especially valuable.
:::

:::key[🔑 Key terms]
**Problem-solving pipeline**: the full path of reading → modeling → choosing structures → implementing and verifying → analyzing and optimizing → engineering. **Problem reading**: clarifying input, output, scale, tie rules, and boundaries. **Modeling**: abstracting a real need into a combination of known computational problems. **Frequency counting**: recording occurrences with a hash table or array. **Top-K selection**: finding the K largest (or smallest) items. **Min-heap**: a heap whose root is the smallest element, suited to maintaining "the worst of the current top K" for replacement. **Brute-force cross-check (differential testing)**: comparing an optimized version against a simple, provably correct reference on random small data. **Invariant**: a property that holds throughout an algorithm, such as "heap size ≤ K". **Bottleneck**: the stage dominating total execution time or resource use. **Quickselect**: a selection algorithm finding the k-th largest/smallest element in average O(n). **Sliding window**: a window that moves over time, retaining only the most recent data. **Eviction**: removing old data beyond a time window or capacity. **Modularization**: splitting code into single-purpose, testable components. **Misra–Gries algorithm**: a streaming algorithm finding all elements occurring more than 1/K of the time in O(K) space.
:::

:::exam[🏆 Chapter 10 exam]
**1. Which group should be clarified first in the reading phase?**
- [x] Input/output, data scale, tie rules, and edge cases
- [ ] Variable naming and indentation style
- [ ] Which operating system to use

> Explanation: These four determine whether the spec is unambiguous, the right structure can be chosen, and output is reproducible; vague ties or boundaries make verification impossible.

**2. After modeling, what two subtasks does "top K by frequency" split into?**
- [x] Frequency counting + top-K selection
- [ ] Sorting + binary search
- [ ] Recursion + divide-and-conquer merge

> Explanation: Count occurrences with a hash table, then maintain top K with a capacity-K min-heap — a combination of two classic subproblems.

**3. What does the root of a capacity-K min-heap represent?**
- [x] The lowest-count (worst) item among the current top-K candidates
- [ ] The highest-count item in all data
- [ ] The earliest item in the stream

> Explanation: The min-heap root is the smallest candidate, ready to compare with new items and replace in O(log K) to maintain top K.

**4. What is the total time complexity of the two-phase "hash table + size-K min-heap" solution?**
- [x] O(n + U log K), where U is distinct keyword count
- [ ] O(n²)
- [ ] O(K log n)

> Explanation: Counting O(n), heap O(log K) per distinct keyword over U — O(n + U log K); smaller K gives a bigger advantage.

**5. Which best serves as a "correctness safety net" for an optimized version?**
- [x] Cross-checking against a simple, easily proven brute-force version on random small data
- [ ] Running on several different computers
- [ ] Writing longer comments

> Explanation: A brute-force version's correctness is easy to trust; item-by-item comparison catches subtle bugs introduced by optimization — the most reliable verification during implementation.

**6. Which statement about ties and replacement conditions is correct?**
- [x] Include lexicographic order in the comparison key, replacing only when the new item strictly beats the root ("lowest count, largest lex among ties")
- [ ] Replace whenever the new count is greater than or equal to the root's count
- [ ] Replace the root unconditionally for every item

> Explanation: "Greater or equal" wrongly evicts a lexicographically smaller candidate on a tie; a full comparison key (like `Rev`) enforces the tie rule.

**7. When might "count then sort everything" be more suitable than a size-K min-heap?**
- [x] When K is close to the distinct keyword count U
- [ ] When K = 1
- [ ] When needing the top 1 of all data

> Explanation: As K approaches U the heap holds nearly all elements, O(n + U log K) ≈ O(n + U log U), so sorting is simpler with lower constants.

**8. If keywords are dense integer codes 0–99, what is the simpler counting choice?**
- [x] A length-100 array indexed directly by value
- [ ] A red-black tree
- [ ] Re-sorting every time

> Explanation: With a small dense range, an array indexed by value gives O(1) updates without hashing overhead and O(1) space relative to n.

**9. Changing "all-history top K" to "last hour top K" mainly requires adding what?**
- [x] A sliding time window and eviction of expired events
- [ ] Switching the min-heap to a max-heap
- [ ] Replacing loops with recursion

> Explanation: Record timestamps and remove out-of-window events while decrementing counts; a time queue evicts in amortized O(1) before maintaining top K.

**10. Which statement about "from exercises to real applications" is most accurate?**
- [x] Core modeling and structural thinking carry over, but real systems must also handle streams, memory, fault tolerance, testing, and maintainability
- [ ] A pretty big-O guarantees readiness to ship
- [ ] Real applications never use the algorithms from earlier chapters

> Explanation: The algorithmic skeleton usually survives; what is added is engineering rigor and trade-offs over scale, timeliness, and space. Clear specs, complexity, and tests make a solution deliverable.
:::
