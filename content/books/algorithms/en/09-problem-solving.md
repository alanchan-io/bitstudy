---
title: 'Problem-Solving Thinking: Greedy & Dynamic Programming'
order: 9
level: 3
minutes: 24
summary: 'Learn to break unfamiliar problems into manageable pieces and find patterns by hand-calculating examples, then meet two classic strategies: greedy, taking the locally best choice at each step, and dynamic programming, recording overlapping subproblems to reuse their answers. Through making change, climbing stairs, and interval scheduling, learn when to use each and test intuition with counterexamples.'
---

:::note[📌 Chapter Overview]
Previous chapters taught sorting, searching, and data structures — tools each useful in its own right. But when facing an unseen problem, the hardest part is often not "how to write it" but "**which direction to think**". This chapter supplies that missing piece: first extract patterns from examples, then meet two major design paradigms — **greedy algorithms** and **dynamic programming**. Greedy is nimble but requires proving that "best right now" truly leads to the global best; dynamic programming is robust, avoiding recomputation by storing subproblem answers. By the end you will see these are not memorized labels but choices derived from the **structure of the optimal solution**.
:::

## 9-1 Breaking Down Problems: Finding Patterns from Examples

Given an unfamiliar problem, the worst move is to rush to the keyboard. Section 1-1 advised "hand-calculate a small example"; this section expands it into a fuller **decomposition workflow**: fix input and output first, hand-calculate several examples, identify "how the answer is built up", and only then write executable steps.

| Step | What to do | Concrete question |
| --- | --- | --- |
| 1. Clarify the spec | Define input, output, and constraints | How large is the range? What about empty or duplicate inputs? Maximum value or any feasible solution? |
| 2. Hand-calculate | Work 3 to 5 small examples yourself, including boundaries | What information did I use at each step? Is there a less effortful route? |
| 3. Find the pattern | State clearly "how the answer is composed from smaller answers" | Can the answer for a large problem be derived from one slightly smaller? |
| 4. Test counterexamples | Deliberately seek tricky inputs to break the pattern | Does this still hold at extremes or unusual denominations? |

Two questions are especially useful when decomposing. The first is **"drop one level"**: reduce the size (e.g. change `n` to `n - 1`) and ask how the answer changes; if "the answer for `n` equals the answer for `n - 1` plus some term", dynamic programming is looming. The second is **"the last step"**: suppose you already have an optimal solution, ask what its final decision was, and whether what remains before it is a smaller instance of the same problem — this is the key handle for testing whether greedy works.

Take "climbing stairs": each move climbs 1 or 2 steps; how many ways reach step `n`? Hand-calculate: `f(1) = 1` (1), `f(2) = 2` (1+1, 2), `f(3) = 3` (111, 12, 21), `f(4) = 5`. Notice `f(4) = f(3) + f(2)`: if the last step came from step 3 climbing 1, there are `f(3)` ways; if from step 2 climbing 2, there are `f(2)` ways — disjoint and exhaustive. This "last step" analysis turns intuition into a provable recurrence `f(n) = f(n-1) + f(n-2)`.

:::tip[💡 Tip]
When hand-calculating, do not pick only "smooth" examples; deliberately add one boundary (empty, single item, all identical) and one "looks deceptive" example. If the pattern still makes sense on those, confidence rises sharply; conversely a single counterexample stops a wrong direction immediately, saving hours of debugging.
:::

:::warning[⚠️ Common mistakes]
Rushing to generalize from one or two examples. Examples can *inspire* a guess but cannot *prove* it; intuitively smooth patterns often fail quietly on special inputs (the making-change counterexample in 9-2 is typical). The right mindset: use examples to generate candidates, then test them with counterexamples and rigorous argument.
:::

:::example[📝 Example 1: Decomposing stair climbing via "the last step"]
**Problem**: Each move climbs 1 or 2 steps. Find the number of ways `f(n)` to reach step `n`, and explain what `f(0)` and `f(1)` should be for consistency.

**Steps**:

1. Hand-calculate: `f(1) = 1`, `f(2) = 2`, `f(3) = 3`, `f(4) = 5`.
2. Analyze the last step: to reach step `n` (n ≥ 2), the final move comes either from `n-1` climbing 1, or from `n-2` climbing 2.
3. The two classes are disjoint and exhaustive, so `f(n) = f(n-1) + f(n-2)`.
4. Set boundaries: for `f(2) = f(1) + f(0)` to hold, we need `f(0) = 1` ("standing on the ground, climbing nothing" counts as one starting way) and `f(1) = 1`.

**Solution**: The recurrence is `f(0) = 1, f(1) = 1, f(n) = f(n-1) + f(n-2)`. Then `f(5) = f(4) + f(3) = 5 + 3 = 8`. Note the "empty way" convention `f(0) = 1`: it makes the formula consistent from the smallest scale — the craft of aligning boundaries during decomposition.
:::

:::example[📝 Example 2: Proposing and testing two guesses for making change]
**Problem**: Make amount 6 using coins of denominations `1, 3, 4`, minimizing the number of coins. Someone guesses "always take the largest denomination not exceeding the remainder". Hand-check the guess and find the true minimum.

**Steps**:

1. Greedy guess: the largest denomination ≤ 6 is 4; take 4 leaving 2; then take 1 and 1 — 3 coins (4 + 1 + 1).
2. Alternative: 3 + 3 = 6, only 2 coins.
3. Compare: 2 < 3, so "take the largest each time" fails here.
4. Confirm exhaustively: one coin is impossible (largest is 4 < 6), so 2 is optimal.

**Solution**: The guess is refuted by the counterexample 6; the minimum is 2 coins (3 + 3). An intuition that works on `1, 5, 10, 25` can have holes with other denominations — searching for counterexamples is indispensable during decomposition and foreshadows the key split in 9-2 and 9-3.
:::

:::quiz[🧠 Quiz 9-1]
**1. Why hand-calculate 3 to 5 small examples (including boundaries) when decomposing a problem?**
- [x] To see from concrete computation how the answer builds from smaller answers and expose boundary issues early
- [ ] Because finishing examples proves the solution correct
- [ ] Because computers cannot handle large inputs

> Explanation: Hand calculation grounds abstract rules in specifics, helping form pattern guesses and check boundaries; examples provide clues but cannot replace proof.

**2. When analyzing "the last step of an optimal solution", what are we mainly trying to confirm?**
- [x] Whether before the final decision there remains a smaller instance of the same problem
- [ ] Whether the input is already sorted
- [ ] Which programming language to use

> Explanation: If "optimal solution = optimal solution to a smaller problem + last step", you have the recurrence or DP structure and a basis for testing greedy validity.

**3. What does the case of denominations `1, 3, 4` making 6 mainly illustrate?**
- [x] A plausible intuitive pattern can still be overturned by one counterexample; verification is essential
- [ ] Greedy is always slower than dynamic programming
- [ ] Larger denominations always give worse answers

> Explanation: Greedy gives 3 coins while the optimum is 2, proving the discipline "examples inspire guesses, counterexamples test them" rather than trusting intuition.
:::

## 9-2 Greedy Algorithms

The **greedy algorithm** strategy is blunt: **at every step choose the option that looks best right now, never reversing the decision**, hoping a chain of local optima leads to the global optimum. It is usually fast and space-efficient, e.g. O(n log n) in scheduling problems (mostly sorting).

But "best now" is not "best overall". For greedy to be correct, two properties are generally needed:

- **Greedy choice property**: there exists a globally optimal solution whose first step is exactly the action we choose now.
- **Optimal substructure**: after making that choice, solving the remaining subproblem optimally yields an optimal solution to the original.

The most common way to prove the greedy choice property is an **exchange argument**: suppose an optimal solution's first step differs from ours; swap its first step for ours and argue the result is still optimal (or no worse). If the swap can be repeated, an optimal solution consistent with greedy exists.

A classic success is the **activity selection problem**: given intervals with start and end times, select the maximum number of non-overlapping activities. Sort **by end time ascending**, then repeatedly pick the earliest-ending activity that does not conflict with those already chosen. The intuition: "the earlier it ends, the more room remains"; an exchange argument proves any optimal solution's first activity can be swapped for the earliest-ending one without reducing the count.

| Problem | Greedy criterion | Correct? | Key reason |
| --- | --- | --- | --- |
| Activity selection (max count) | Pick earliest-ending activity | Yes | Early end leaves maximum room; exchange argument |
| Making change (`1, 5, 10, 25`) | Take largest denomination ≤ remainder | Yes | This canonical system never penalizes large coins |
| Making change (`1, 3, 4`, amount 6) | Take largest denomination ≤ remainder | No | 4 + 1 + 1 is 3 coins, worse than 3 + 3 (2 coins) |
| Maximum subarray sum | Decide on the fly "extend or restart" | Yes | If the running sum is negative, extending only drags it down |

```python
def activity_selection(intervals):
    # intervals: [(start, end), ...], returns max non-overlapping set
    intervals.sort(key=lambda x: x[1])   # sort by end time
    chosen, last_end = [], float('-inf')
    for start, end in intervals:
        if start >= last_end:            # no conflict with last chosen
            chosen.append((start, end))
            last_end = end
    return chosen
```

:::tip[💡 Tip]
To decide whether greedy applies, actively **look for a counterexample**: ask "could being greedy now crowd out a better future?" If you can construct an input where greedy loses, abandon it and move to dynamic programming; if none comes to mind, try an exchange argument to upgrade "intuition" into "proof".
:::

:::warning[⚠️ Common mistakes]
Declaring greedy correct because "it feels reasonable" without verification. Making change is the most famous trap: flawless on `1, 5, 10, 25`, it collapses on `1, 3, 4`. Another mistake is treating "greedy is fast" as the sole reason to choose it — without a correctness proof, speed only delivers a beautiful wrong answer.
:::

:::example[📝 Example 1: Step-by-step greedy activity selection]
**Problem**: Five activities `(1,3), (2,5), (3,7), (4,6), (6,8)` (parentheses are start and end times; end equal to next start is not a conflict). Use "earliest end first" to select the maximum non-overlapping set and show the process.

**Steps**:

1. Already sorted by end time: `(1,3), (2,5), (4,6), (3,7), (6,8)`.
2. Pick `(1,3)`, `last_end = 3`.
3. `(2,5)` has start 2 < 3, conflict, skip; `(4,6)` has 4 ≥ 3, pick it, `last_end = 6`.
4. `(3,7)` has 3 < 6, conflict, skip; `(6,8)` has 6 ≥ 6, pick it, `last_end = 8`.
5. Selected 3 activities: `(1,3), (4,6), (6,8)`.

**Solution**: Maximum is 3. Note `(6,8)` can follow `(4,6)` because the problem states "end equal to start is not a conflict"; read such boundary conventions carefully or you will choose `>` instead of `>=` incorrectly. The criterion is justified by an exchange argument, so greedy is correct here.
:::

:::example[📝 Example 2: Why weighted interval scheduling defeats greedy]
**Problem**: Extend the previous problem by giving each activity a "value" and maximizing total value of non-overlapping activities. Let `(1,4)` have value 10, while `(1,2)`, `(2,3)`, `(3,4)` each have value 4. Compare "earliest end first" with the optimum.

**Steps**:

1. Greedy (earliest end): picks `(1,2)`, `(2,3)`, `(3,4)`, total value 4 + 4 + 4 = 12.
2. Alternative: pick only `(1,4)` for value 10 — lower; greedy still wins here.
3. Change `(1,4)`'s value to 100: greedy gets 12 while picking only `(1,4)` gets 100 — greedy loses badly.
4. The "earliest end" criterion for maximizing *count* no longer applies to maximizing *value*.

**Solution**: Once the objective changes from "count" to "total value", the previously correct greedy criterion fails; "highest value first" can also be refuted (a short high-value interval blocks several medium ones). This requires Section 9-3's dynamic programming, defining states by time point and taking the better of "take or skip".
:::

:::quiz[🧠 Quiz 9-2]
**1. Which two properties are generally required for greedy to guarantee a global optimum?**
- [x] Greedy choice property and optimal substructure
- [ ] Input must be sorted with no duplicates
- [ ] Time complexity must be O(n)

> Explanation: The greedy choice property ensures an optimal solution starts with our local best; optimal substructure ensures the remainder can be optimized independently — usually verified together by an exchange argument.

**2. What is the correct greedy criterion for activity selection?**
- [x] Pick the earliest-ending activity that does not conflict with those chosen
- [ ] Pick the earliest-starting activity
- [ ] Pick the shortest-duration activity

> Explanation: Early ending leaves the most room and is supported by an exchange argument; "earliest start" and "shortest duration" both have counterexamples.

**3. Why does greedy fail for denominations `1, 3, 4` making 6?**
- [x] Taking 4 first leaves 2, filled by two 1s (3 coins), while 3 + 3 needs only 2
- [ ] Because coins cannot be reused
- [ ] Because 6 is not a multiple of 4

> Explanation: This denomination system lacks the "largest is never worse" property; the locally best 4 crowds out the better 3 + 3. Dynamic programming is needed for the minimum.
:::

## 9-3 Dynamic Programming Primer

When greedy intuition fails, **dynamic programming (DP)** usually takes over. Its core is two sentences: break the big problem into **subproblems**, and **store the answers to subproblems** so the same one is never recomputed.

DP applies when both conditions hold:

- **Optimal substructure**: the global optimum is composed of optimal subproblem solutions (shared with greedy).
- **Overlapping subproblems**: different larger problems repeatedly use the **same** smaller subproblems (the key difference from Chapter 6's divide and conquer, whose subproblems are independent).

Two equivalent implementations: **top-down (memoization, recursion + cache)** computes only needed subproblems and stores them; **bottom-up (tabulation, filling a table)** fills from smallest to target, usually avoiding recursion stack overhead.

| Step | What to do | Example: minimum number of coins |
| --- | --- | --- |
| 1. Define the state | Describe a subproblem with minimal variables | `dp[x]` = minimum coins to make amount x |
| 2. Write the transition | How a larger state derives from smaller ones | `dp[x] = min(dp[x - c] + 1)` for any coin c |
| 3. Set initial values | Direct answers for the smallest subproblems | `dp[0] = 0`, everything else infinity |
| 4. Fix order and answer | Ensure dependent states are already computed | x from 1 up to target; answer is `dp[target]` |

```python
def min_coins(amount, coins):
    INF = amount + 1                 # cannot exceed "all 1-coins"
    dp = [INF] * (amount + 1)
    dp[0] = 0                        # making 0 needs no coins
    for x in range(1, amount + 1):
        for c in coins:
            if x >= c:
                dp[x] = min(dp[x], dp[x - c] + 1)
    return dp[amount] if dp[amount] <= amount else -1
```

Verify with denominations `1, 3, 4` for amount 6: `dp[0]=0`, `dp[1]=1`, `dp[2]=2`, `dp[3]=1` (use 3), `dp[4]=1` (use 4), `dp[5]=2` (4+1), `dp[6]=min(dp[5]+1, dp[3]+1, dp[2]+1) = min(3, 2, 3) = 2`, exactly 3 + 3. DP computes every smaller amount, so it escapes greedy's shortsightedness.

Incidentally, stair climbing's `f(n) = f(n-1) + f(n-2)` is also DP: state `f(n)`, transition "sum of previous two", initial `f(0)=f(1)=1`. Plain recursion without caching recomputes the same subproblem an astronomical number of times for `f(50)`; adding memoization or filling bottom-up reduces it to O(n) — "space for time" expressed as a problem-solving strategy.

:::tip[💡 Tip]
When starting out, write **recursion + memoization** first, then convert to **tabulation** if needed. The recursive version follows the "last step" transition directly, closest to your thinking; once verified, rewriting as a bottom-up loop just replaces "recursive call" with "read an already-filled cell", making debugging much easier.
:::

:::warning[⚠️ Common mistakes]
Vague state definitions or missing initial values. In the coin problem, forgetting `dp[0] = 0`, or using 0 instead of infinity for "impossible", causes transitions to treat nonexistent combinations as optimal. Another common error is reversing the table-filling order and reading cells not yet computed; before coding confirm "are all states a transition depends on placed before it?"
:::

:::example[📝 Example 1: Solving stair climbing by tabulation]
**Problem**: Each move climbs 1 or 2 steps. Find the number of ways to reach step 6, listing state, transition, initial values, and filling `f(0)` through `f(6)`.

**Steps**:

1. State: `f(i)` = ways to reach step i.
2. Transition: `f(i) = f(i-1) + f(i-2)` (final move is 1 or 2 steps), for i ≥ 2.
3. Initial: `f(0) = 1` (empty way), `f(1) = 1`.
4. Fill: `f(2)=2`, `f(3)=3`, `f(4)=5`, `f(5)=8`, `f(6)=13`.

**Solution**: `f(6) = 13`. Each cell adds the previous two, so time O(n) and space O(n); noticing only the previous two cells are needed lets you compress to two variables for O(1) space. That compressibility comes directly from "the transition depends on only finitely many prior states".
:::

:::example[📝 Example 2: DP fixing greedy's change-making error]
**Problem**: With denominations `1, 3, 4`, use DP to find the minimum coins for amount 8 and give one concrete set.

**Steps**:

1. State: `dp[x]` = minimum coins for x, `dp[0] = 0`, others initialized to ∞.
2. Compute cell by cell (each takes the min of `dp[x-1]+1`, `dp[x-3]+1`, `dp[x-4]+1`):
   - `dp[1]=1`, `dp[2]=2`, `dp[3]=1`, `dp[4]=1`
   - `dp[5]=2` (4+1), `dp[6]=2` (3+3), `dp[7]=3` (4+3), `dp[8]=2` (4+4)
3. Backtrack: `dp[8]=2` comes from `dp[4]+1`, and `dp[4]=1` from `dp[0]+1` → 4 + 4.

**Solution**: Minimum 2 coins (4 + 4). Greedy also happens to work here (take 4, then 4), but at amount 6 greedy gives 3 while DP gives 2. DP's value is not "always beating greedy", but **guaranteeing the global optimum whenever the transition is correct**, freeing you from worrying whether intuition can be trusted.
:::

:::quiz[🧠 Quiz 9-3]
**1. Which two conditions must both hold for dynamic programming to apply?**
- [x] Optimal substructure and overlapping subproblems
- [ ] Sorted, mutually independent inputs
- [ ] Recursion only, with no loops allowed

> Explanation: Optimal substructure lets big problems compose from small ones; overlapping subproblems make storing answers worthwhile. If subproblems do not overlap, divide and conquer suffices.

**2. Compared with divide and conquer, what is DP's key difference?**
- [x] Subproblems recur, so answers are stored to avoid recomputation
- [ ] It is always faster
- [ ] It never uses recursion

> Explanation: Divide-and-conquer subproblems are independent (left and right halves of merge sort); DP subproblems are reused (`f(n-2)` feeds both `f(n-1)` and `f(n)`), requiring memoization or tabulation.

**3. In the coin-minimization table, why set `dp[0]` to 0?**
- [x] Making amount 0 needs no coins, and it seeds the transitions
- [ ] Because 0 is the smallest denomination
- [ ] Because coins cannot be worth 0

> Explanation: `dp[0] = 0` is the correct answer to the smallest subproblem and lets `dp[c] = dp[0] + 1 = 1` follow; a wrong initial value corrupts every later cell.
:::

## 9-4 Deciding Which Strategy to Use

You now have brute force, greedy, divide and conquer, and dynamic programming. For a new problem, rather than memorizing "which category this belongs to", derive the choice step by step:

| Strategy | Clues | Proof burden | Common time class |
| --- | --- | --- | --- |
| Brute force | Small scale, or clarifying the spec | Low; enumeration is correct | Exponential or O(n²)+ |
| Greedy | A clear "locally best" choice with an exchange argument | High; must prove greedy choice property | Often O(n log n) or O(n) |
| Dynamic programming | Optimal substructure + overlapping subproblems; greedy has counterexamples | Medium; state and transition must be right | Often O(n × number of states) |
| Divide and conquer | Independent subproblems with symmetric structure | Medium; combine must be proved | Often O(n log n) |

The most reliable practical order: **first ask "can greedy be proved?"** If a clear criterion holds up under an exchange argument, prefer it (usually faster and leaner); if you find a counterexample or cannot prove it, **check for overlapping subproblems** and use DP if present; if subproblems do not overlap either, fall back to divide and conquer or a simple approach.

It is worth stressing that greedy and DP are not sharply separate: in some problems a DP transition simplifies to "take only the single best prior state", at which point it is equivalent to greedy. In other words, **greedy can be seen as a special case of dynamic programming** — when comparing all prior states is unnecessary and picking the best one suffices, you can safely speed up. Understanding this relationship is more useful than memorizing problem types.

:::tip[💡 Tip]
In interviews or projects, first give a "understandable, certainly correct" brute-force solution to pin down the spec, then add memoization, tabulation, or greedy improvements step by step. That gives you a correct baseline and lets you explain exactly "what repeated work each optimization removed" — far more convincing than dropping a sophisticated answer out of nowhere.
:::

:::warning[⚠️ Common mistakes]
Treating "greedy or DP?" as a memorization quiz and reflexively picking one upon seeing "minimum" or "maximum". Return instead to the structure of the optimal solution: try counterexamples against greedy, then analyze whether subproblems overlap. Another error is rejecting DP because it is "always slower than greedy" — when layers are shallow and states few, DP is clean and reliable, often more trustworthy than a forced greedy heuristic.
:::

:::example[📝 Example 1: Same change-making problem, different denominations decide the strategy]
**Problem**: Compare suitable strategies for "minimum coins" under two denomination sets: (A) `1, 5, 10, 25`; (B) `1, 3, 4`. Explain why (A) permits greedy and (B) needs DP.

**Steps**:

1. (A) Greedy: for any amount, take the largest denomination not exceeding it. Since 25, 10, 5 are multiples of 5 and 1 fills the remainder, replacing a larger coin with smaller ones never uses fewer coins — an exchange argument confirms correctness.
2. (B) Greedy counterexample: at amount 6, greedy gives 4 + 1 + 1 = 3 coins, optimum 3 + 3 = 2, so greedy fails.
3. (B) Use DP: `dp[x]` stores minimum coins with transition `min(dp[x-c]+1)`, reliably yielding the optimum.

**Solution**: The strategy depends on the **property of the denomination system**, not on wording. Both are called "minimum coins", yet (A) allows nimble greedy and (B) requires DP — a reason to verify properties rather than paste labels.
:::

:::example[📝 Example 2: From activity selection to weighted interval scheduling]
**Problem**: Compare "select the maximum number of non-overlapping activities" with "select the highest total value of non-overlapping activities", explaining why the latter cannot reuse "earliest end first".

**Steps**:

1. Max count: the objective counts activities only; earliest end leaves maximum room, so greedy is correct.
2. Weighted version: the objective includes value; an early-ending, very low-value activity can block a later, much higher-value one.
3. Counterexample: `(1,4)` value 100 versus `(1,2)`, `(2,3)`, `(3,4)` each value 4; earliest-end greedy gets 12, optimum is 100.
4. DP solution: sort by end time, define `dp[i]` as "highest total value from the first i activities"; for activity i take the larger of "skip: `dp[i-1]`" and "take: value + `dp[p(i)]`", where `p(i)` is the last activity not conflicting with it.

**Solution**: Changing the objective changes optimal substructure, invalidating the old greedy criterion; DP is needed to weigh "take or skip". This contrast also shows how to infer "what the state should remember" from "what the objective is".
:::

:::quiz[🧠 Quiz 9-4]
**1. For a brand-new optimization problem, what is the more robust decision order?**
- [x] First try to find and verify a greedy criterion (counterexamples / exchange argument); if it fails, check for overlapping subproblems for DP
- [ ] Always use greedy for "minimum" and DP for "maximum"
- [ ] Pick the fastest-looking implementation without worrying about correctness

> Explanation: Ask first whether greedy can be proved (fast and lean); if not, use overlapping subproblems and optimal substructure to judge DP — derivation from properties, not memorized labels.

**2. What is the most accurate statement about the relationship between greedy and DP?**
- [x] In some problems, if a DP transition needs only the single best prior state, it degenerates into greedy
- [ ] They are unrelated and can never appear in the same kind of problem
- [ ] DP is always faster than greedy

> Explanation: Greedy can be viewed as a special case of DP: when comparing all prior states shows that taking the best one alone is globally optimal, you need not keep every state and efficiency rises.

**3. After switching from activity selection to weighted interval scheduling, why does "earliest end first" stop being correct?**
- [x] The objective becomes total value; an early low-value activity can block a high-value one, making counterexamples easy
- [ ] Because activities can no longer be sorted
- [ ] Because intervals now allow overlaps

> Explanation: A criterion's validity is tied to the objective; once value counts, DP must weigh "take or skip" rather than reusing a count-only greedy rule.
:::

:::try[🧪 Try it]
Take a handful of coins (or write a small program) to test greedy's boundary on making change: for denominations `1, 3, 4`, compute "greedy coin count" versus "DP minimum" for amounts 1 through 20 and list where they differ. Then repeat with `1, 5, 10, 25` and see whether the differences vanish. This little experiment lets you feel the boundary between canonical denomination systems and counterexamples firsthand.
:::

:::challenge[🔥 Challenge]
Design an algorithm for **maximum subarray sum**: given a sequence of integers, find the contiguous subarray with the largest sum (e.g. `[1, -3, 5, -2, 9, -8, -6]` → `5, -2, 9` with sum 12; if all are negative, take the largest single element). ① Use Section 9-1's "last step" to write the transition (hint: let `best[i]` be the maximum subarray sum ending at index i, asking whether it extends the previous segment or restarts at i); ② decide whether this is greedy or DP and explain why; ③ analyze time and space, and try optimizing space to O(1).
:::

:::key[🔑 Key terms]
**Decomposition**: reducing an unfamiliar problem to smaller manageable subproblems and finding patterns from examples. **Optimal substructure**: the global optimum is composed of optimal subproblem solutions. **Greedy algorithm**: a strategy choosing the locally best option at each step without backtracking. **Greedy choice property**: there exists a global optimal solution whose first step is the greedy choice. **Exchange argument**: proving correctness by swapping an optimal solution's first step for the greedy choice without worsening it. **Dynamic programming**: storing answers to overlapping subproblems to avoid recomputation. **Overlapping subproblems**: different larger problems repeatedly use the same smaller subproblems. **State**: the variable(s) describing one subproblem in DP. **Transition**: the relation computing a larger state from smaller ones. **Memoization**: top-down recursion caching computed subproblems. **Tabulation**: bottom-up sequential filling of a state table. **Activity selection**: the classic greedy problem of choosing the most non-overlapping intervals. **Weighted interval scheduling**: maximizing total value of non-overlapping intervals, requiring DP.
:::

:::exam[🏆 Chapter 9 exam]
**1. When decomposing a problem, what is the main purpose of "analyzing the last step of an optimal solution"?**
- [x] Finding the recursive relation between the optimal solution and a smaller instance of the same problem
- [ ] Checking whether the input is sorted
- [ ] Choosing which editor to use

> Explanation: Asking "before the final decision, is what remains a smaller instance of the same problem?" directly yields the transition and is the starting point for testing greedy and DP structure.

**2. Which statement about "hand-calculated examples" and "proof" is correct?**
- [x] Examples inspire guesses, counterexamples refute guesses, and proof establishes correctness
- [ ] Getting three examples right equals a proof
- [ ] Examples are useless; write code immediately

> Explanation: A few examples only build confidence and cannot cover all valid inputs; counterexamples and rigorous argument establish correctness.

**3. Which two conditions are generally needed for greedy to guarantee global optimality?**
- [x] Greedy choice property and optimal substructure
- [ ] Overlapping subproblems and memoization
- [ ] Input must be all positive

> Explanation: The greedy choice property ensures a local best matches some optimum's first step; optimal substructure ensures the rest can be optimized independently — usually verified by an exchange argument.

**4. What is the correct greedy criterion for activity selection?**
- [x] Pick the earliest-ending activity that does not conflict with chosen ones
- [ ] Pick the earliest-starting activity
- [ ] Pick the shortest-duration activity

> Explanation: Early ending leaves the most room and is supported by an exchange argument; "earliest start" and "shortest duration" both have counterexamples.

**5. What is the minimum number of coins for amount 6 with denominations `1, 3, 4`?**
- [x] 2 coins (3 + 3)
- [ ] 3 coins (4 + 1 + 1)
- [ ] 6 coins (six 1s)

> Explanation: Greedy takes 4 and gets 3 coins, but 3 + 3 uses only 2 — the classic counterexample to greedy.

**6. What is the main difference between dynamic programming and divide and conquer?**
- [x] DP's subproblems recur, so answers are stored; divide-and-conquer subproblems are independent
- [ ] DP always uses recursion, divide and conquer always uses loops
- [ ] Divide and conquer cannot handle numbers

> Explanation: Overlap determines whether memoization or tabulation is needed; merge sort's halves do not overlap, while `f(n-2)` in stair climbing is reused repeatedly.

**7. Which condition is required by BOTH greedy and dynamic programming?**
- [x] Optimal substructure
- [ ] Overlapping subproblems
- [ ] Must use an exchange argument

> Explanation: Both require that the global optimum compose from optimal subproblem solutions; overlapping subproblems are specific to DP, exchange arguments are a common greedy proof technique.

**8. In coin-minimization DP, what does `dp[x] = min(dp[x - c] + 1)` mean?**
- [x] The minimum coins for x is the smallest over choices of a last coin c of "minimum for x - c plus one"
- [ ] Coin c must be the largest denomination
- [ ] Each amount may use a coin only once

> Explanation: Enumerating the final coin c and adding 1 to the optimum for `x - c`, then taking the minimum over denominations, is exactly the "last step" transition.

**9. After changing "maximum number of non-overlapping activities" to "highest total value", why must the original greedy be abandoned?**
- [x] The objective change invalidates earliest-end; an early low-value activity can block a high-value one
- [ ] Because activities can no longer be sorted
- [ ] Because values are always negative

> Explanation: A criterion's validity is bound to the objective; with value counted, DP weighing "take or skip" is the standard solution to weighted interval scheduling.

**10. Which statement about the relationship between greedy and DP is most accurate?**
- [x] Greedy can be seen as a special case of DP: when the transition needs only the single best prior state to reach the global optimum, it can safely simplify
- [ ] They are mutually exclusive and never both apply
- [ ] DP is always exactly ten times slower than greedy

> Explanation: If comparing all prior states shows the best single one suffices, you need not keep all states and DP degenerates to greedy; the point is provability, not speed stereotypes.
:::
