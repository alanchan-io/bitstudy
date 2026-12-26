---
title: 'What Is an Algorithm: From Recipes to Steps'
order: 1
level: 2
minutes: 21
summary: 'Starting from everyday experiences like cooking and finding directions, learn that an algorithm is simply "a clear, finite, executable set of steps", then the three criteria for judging a good algorithm, express ideas with flowcharts and pseudocode, and finally turn a real problem into a solution.'
---

:::note[📌 Chapter Overview]
You execute algorithms every day: following a recipe to make a pot of soup, using navigation to walk from home to the station, or sorting a stack of exam papers by seat number. What these tasks share is not the *result* but *how each step is carried out*. An algorithm is precisely about that sequence of steps. By the end of this chapter you will be able to describe a solution in precise language, judge whether it qualifies, and write the idea in your head as instructions that another person — or a computer — can follow. This is the foundation for every remaining chapter in the book.
:::

## 1-1 Algorithms in Everyday Life

Before rushing into code, think of an algorithm as a **recipe** — that is closest to the word's original meaning. A recipe does not cook for you; it only tells you which actions, in which order, produce a particular result.

| Everyday task | Input | Sequence of steps | Output |
| --- | --- | --- | --- |
| Cooking instant noodles | Water, noodles, seasoning packet | Boil water → add noodles → time three minutes → turn off heat → mix in seasoning | A bowl of noodles |
| Finding a book | Title, bookshelf | Compare titles starting from the first book → stop when found | The book's location (or "not found") |
| Lining up by height | A group of people | Repeatedly compare adjacent people; taller one moves back | A line ordered short to tall |
| Making change | Amount, available denominations | Each time take the largest denomination not exceeding the remainder, subtract, repeat | A set of notes and coins |

These four examples seem unrelated, yet they share the same skeleton: **first there is an input, then a finite number of explicit actions, and finally an output**. The input may be numbers, text, a stream of data, or even a pot of ingredients; the output is the answer we want.

Notice the phrase "**stop when found**". When looking for a book, if you find it on the first shelf you do not search the entire bookshelf. This property — being able to finish without doing all the work — is a precious source of efficiency in algorithm design. Chapter 5 pushes this idea to its limit when discussing searching.

Look at it from another angle: the same problem can be solved by many algorithms. To sort a deck of cards you can insert each card one at a time into the already-sorted portion, or repeatedly swap adjacent pairs. Different solutions require very different amounts of effort. So studying algorithms is not only about asking "can it be solved?", but "**how can it be solved better?**"

:::tip[💡 Tip]
To rewrite an everyday task as an algorithm, fill in these three blanks first: **What is the input? What happens at each step? When is it finished?** Once you can fill all three, you already hold the outline of an algorithm. The third blank, the stopping condition, is the one most often forgotten — yet it is exactly what separates an algorithm from "keep going forever".
:::

:::warning[⚠️ Common mistakes]
Many people equate "algorithm" with "code". In fact an algorithm is the **idea of the steps that solve the problem**; code is just one way of writing those steps in a particular language. The same algorithm can be expressed in Python, C, a flowchart, or even a numbered list in Chinese. Think through the steps first, then write the program — the order cannot be reversed.
:::

:::example[📝 Example 1: Breaking a daily routine into input, steps, and output]
**Problem**: Before leaving home each day, Mei "checks her backpack: first the textbooks, then the pencil case, finally the water bottle; if any item is missing, she adds it." Identify the input, steps, and output of this process, and state its stopping condition.

**Steps**:

1. Input: today's list of required items (textbook, pencil case, water bottle) and the current contents of the backpack.
2. Steps: check textbook → pencil case → water bottle in order; for each item, add it if missing.
3. Output: a backpack with all required items, plus a result indicating whether everything is present.
4. Stopping condition: finish once all three items have been checked.

**Solution**: This is precisely a finite, explicit sequence of steps. Pay special attention to "in order" and "once all three have been checked" — only when both the order and the stopping condition are spelled out is this a procedure someone can actually follow, rather than a vague "tidy up your bag".
:::

:::example[📝 Example 2: Two algorithms for the same problem]
**Problem**: To find "Chen Xiaoming" in a phone book, two approaches are possible: (A) turn page by page from the first to the last, stopping when you see the name; (B) open to the middle, decide whether to search the first or second half based on alphabetical order, and halve the range repeatedly. Compare how their steps differ, and say when (A) is actually faster.

**Steps**:

1. (A) does not require sorted data; it compares entry by entry and in the worst case scans the entire book.
2. (B) requires entries already sorted by name; each step eliminates half the range, so it takes far fewer steps than (A).
3. If the target is on the very first page, (A) finds it on the first step, while (B) still has to locate the midpoint and narrow down repeatedly; here (A) is more direct.

**Solution**: There is no "always best" algorithm, only one better suited to particular conditions. (B)'s advantage rests on the precondition that the data is sorted, and it need not win when the target sits right at the beginning; this trade-off recurs in Chapters 2 and 5.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which is closest to the definition of an algorithm?**
- [x] A clear, finite, sequentially executable set of steps that turns input into output
- [ ] A piece of already-compiled machine code
- [ ] A computer hardware component that performs calculations

> Explanation: An algorithm is the idea of the steps that solve a problem, independent of language or machine; it must be explicit, finite, and produce an output.

**2. Why is "add a pinch of salt" a bad algorithmic step?**
- [x] "A pinch" is not precise enough; different people executing it get different results
- [ ] Because a recipe cannot serve as input
- [ ] Because seasoning is not a calculation

> Explanation: Every step of an algorithm must be unambiguous so that any executor reaches the same result; vague wording must be replaced with an exact quantity or criterion.

**3. Why is "stop when found" an important design choice?**
- [x] It lets the algorithm finish early without doing all the work, saving cost
- [ ] It makes the output random
- [ ] It means the algorithm needs no input

> Explanation: An explicit stopping condition — especially terminating as soon as the goal is reached — is key to both finiteness and efficiency, and avoids redundant work.
:::

## 1-2 What Makes a Good Algorithm

Being able to run is not the same as running well. An algorithm handed to someone else (or to a computer) to follow must pass at least four basic thresholds, plus one requirement that matters enormously in practice.

| Criterion | Meaning | What happens if it is missing |
| --- | --- | --- |
| **Definiteness** | Every step is clear, with no ambiguity | Different people produce different results; not reproducible |
| **Finiteness** | A finite number of steps; always terminates | Runs forever; the program "hangs" |
| **Feasibility** | Every step can be carried out with basic operations | Looks fine on paper, cannot actually be done |
| **Correctness** | Gives the right output for every valid input | Right most of the time, wrong at the critical moment |

One more point is often forgotten: the input and output must also be clearly defined. If you have not decided whether you are sorting numbers or strings, or how duplicate elements should be treated, you cannot even discuss correctness.

Take finiteness as an example. The following procedure looks reasonable but never stops:

```python
# Bad example: missing an explicit stopping condition
def bad_search(arr, target):
    i = 0
    while i < len(arr):
        if arr[i] == target:
            return i
        # Forgot to increment i; i stays 0 forever
    return -1
```

Because `i` never changes, if the first element is not the target the loop compares the same position endlessly. The fix is a single line `i += 1` at the end of the loop so every step moves toward the boundary. Checking "does the loop variable steadily advance?" is a fundamental debugging skill.

Now consider correctness. A sorting algorithm may sort `[3, 1, 2]` correctly, but if it crashes on an empty array `[]` or a single element `[7]`, it is still not correct. **Edge cases in the input (empty, single element, duplicates, already sorted, all identical) are often where bugs hide**, and Chapters 3 and 5 will test these repeatedly.

:::tip[💡 Tip]
To check whether an algorithm is finite, ask: **with each repetition, are we one step closer to the end?** Whether an index increases, a range shrinks, or the number of remaining items decreases, as long as you can point to a quantity that strictly changes each round and cannot pass below zero, you have argued that it terminates.
:::

:::warning[⚠️ Common mistakes]
Do not declare an algorithm correct because "I tried three examples and they all worked". A few examples only build confidence; they cannot prove correctness, which must hold for **all** valid inputs. Instead of trying more convenient cases, deliberately hunt for the nastiest edge inputs to break your solution.
:::

:::example[📝 Example 1: Identifying which criterion a procedure violates]
**Problem**: A set of instructions for "computing an average" says: "Add up the scores, divide by the number of students present, and round to *about* an integer." Point out sentence by sentence which criteria are violated.

**Steps**:

1. "About" an integer → not explicit; nobody can tell whether to round up or down, violating definiteness.
2. If "the number of students present" is zero → division by zero cannot be performed; the boundary is unhandled, violating feasibility and correctness.
3. It never says what to return when there are no scores → output is undefined, so correctness cannot even be judged.

**Solution**: At least definiteness, feasibility, and correctness are violated. To improve it, specify "round to one decimal place" and "if the count is zero, return 0 or an error message", so every step and every input has a unique result.
:::

:::example[📝 Example 2: Fixing a procedure that never stops]
**Problem**: The following pseudocode tries to sum all elements of array `A`, but it is flawed. Find the problem and write a corrected version.

```
total ← 0
i ← 0
while i <= length(A)
    total ← total + A[i]
    i ← i + 1
```

**Steps**:

1. Index `i` starts at 0, so the last valid index is `i = length(A) - 1`.
2. The condition `i <= length(A)` makes the loop read the nonexistent `A[length(A)]` when `i = length(A)`, going out of bounds.
3. Change the condition to `i < length(A)` so the loop stops exactly when `i` reaches `length(A)`.

**Solution**: Change the condition to `while i < length(A)`. Now `i` increases by one each round and has a clear upper bound, giving finiteness; for an empty array (`length(A) = 0`) it skips the loop and returns 0, covering both correctness and the edge case.
:::

:::quiz[🧠 Quiz 1-2]
**1. "A finite number of steps; always terminates" corresponds to which criterion?**
- [x] Finiteness
- [ ] Definiteness
- [ ] Feasibility

> Explanation: Finiteness requires termination within a finite number of steps; definiteness concerns unambiguous steps, and feasibility concerns whether each step can actually be performed.

**2. A sorting algorithm gives the right answer for `[2, 1]` but crashes on `[]`. Which requirement does it mainly violate?**
- [x] Correctness (it should give the right output for every valid input)
- [ ] Definiteness (the steps are clear)
- [ ] Finiteness (it still terminates)

> Explanation: An empty array is a valid input that must be handled properly; being correct on only some inputs is not a correct algorithm.

**3. Which action best helps confirm that a loop is finite?**
- [x] Identify a variable that strictly decreases (or increases) on every iteration and is bound by a limit
- [ ] Add more comments inside the loop
- [ ] Run it on a faster computer

> Explanation: If you can name a measure that advances toward the end each round without crossing the boundary, termination is guaranteed; faster hardware or extra comments cannot repair an infinite loop.
:::

## 1-3 Expressing Algorithms with Flowcharts and Pseudocode

An idea in your head does not count until you can communicate it, inspect it, and turn it into a program. The two most common forms of expression are **flowcharts** and **pseudocode**.

| Form | Good at | Not good at | When to use |
| --- | --- | --- | --- |
| Flowchart | Seeing branches, loops, and flow direction at a glance | Becomes bulky and hard to edit as steps grow | Explaining process structure; teaching beginners |
| Pseudocode | Compact, close to program logic, easy to translate into any language | Not guaranteed to compile and run directly | Designing and discussing the algorithm itself |
| Code | Directly executable and testable | Syntax details distract from the logic | Implementation and verification |

A flowchart uses a few fixed shapes: an oval for **start/end**, a parallelogram for **input/output**, a rectangle for a **processing step**, a diamond for a **decision (branch)**, and arrows for flow direction. Here is the flow for "find the maximum value":

```text
Start → read A → max ← A[0], i ← 1
   ↓
[ i < length(A)? ] ──no──→ output max → End
   │yes
   ↓
[ A[i] > max? ] ──yes──→ max ← A[i] ─┐
   │no                               ├→ i ← i + 1 → back to decision
   └─────────────────────────────────┘
```

By contrast, the same idea in pseudocode takes only a few lines to become perfectly clear:

```text
Algorithm FindMax(A):
    if A is empty, return "no data"
    max ← A[0]
    for i from 1 to length(A) - 1:
        if A[i] > max:
            max ← A[i]
    return max
```

Pseudocode has no single official syntax; what matters is **consistent conventions and clear meaning**: use indentation for nesting, `←` for assignment, `if…then…` for branching, and `for…repeat` for loops. As long as a reader understands it without misreading, it is good pseudocode.

In practice this book first uses pseudocode to state the *idea* cleanly, then adds a Python demonstration when helpful. Language syntax details (such as slicing notation or zero-based indexing) can obscure the algorithm itself; once the logic is straight, translating it into any language is merely a matter of craft.

:::tip[💡 Tip]
When writing pseudocode, give variables **names that state their role** (such as `max`, `i`, `total`), and write down the initial value before the loop. Small choices like "`max ← A[0]` rather than `max ← 0`" let the algorithm handle even an array in which all elements are negative.
:::

:::warning[⚠️ Common mistakes]
Do not make pseudocode identical to one particular language's syntax, and do not start agonizing over "should I add a colon or a semicolon?" Pseudocode exists to communicate logic, not to pass a compiler; obsessing over syntax pulls you into implementation details too early and distracts from the question that really matters: "are the steps right?"
:::

:::example[📝 Example 1: Rewriting a flowchart as pseudocode]
**Problem**: A process reads an integer `n`; if `n < 0` it outputs "negative" and ends, otherwise it sums from 1 up to `n` and outputs the total. Write it as pseudocode and confirm the behavior when `n = 0`.

**Steps**:

1. Read `n`.
2. Test `n < 0`: if true, output "negative" and terminate.
3. Otherwise set `total ← 0` and for `i` from 1 to `n` perform `total ← total + i`.
4. Output `total`.

**Solution**:

```text
Algorithm SumToN(n):
    read n
    if n < 0:
        output "negative"
        return
    total ← 0
    for i from 1 to n:
        total ← total + i
    output total
```

When `n = 0` the loop is skipped and 0 is output directly, matching the meaning of "there are no positive integers from 1 to 0 to add" — the edge case is handled properly.
:::

:::example[📝 Example 2: Spotting an initial-value trap in pseudocode]
**Problem**: Xiao Qiang wrote pseudocode to "find the minimum": `min ← 0`, then compare each element with `若 A[i] < min 則 min ← A[i]` (if `A[i] < min`, set `min ← A[i]`). What does it return for `[5, 8, 3]`, and where is the problem?

**Steps**:

1. Initial `min = 0`.
2. Compare 5: `5 < 0` is false, so `min` stays 0.
3. Compare 8 and 3: neither is less than 0, so `min` remains 0 throughout.
4. It outputs 0, which is not even in the array — the answer is wrong.

**Solution**: The initial value must not be assumed to be 0; set `min ← A[0]` and begin comparing from `i = 1`, so the result is correct whether the data is all positive, all negative, or contains zero. This also reminds us: **the initial value must come from the problem itself, not from a convenient number that looks harmless**.
:::

:::quiz[🧠 Quiz 1-3]
**1. In a flowchart, which shape usually represents a yes/no decision branch?**
- [x] Diamond
- [ ] Oval
- [ ] Parallelogram

> Explanation: A diamond represents a condition, an oval start/end, a parallelogram input/output, and a rectangle processing.

**2. When writing "find the maximum" in pseudocode, why is `max ← A[0]` recommended over `max ← 0`?**
- [x] If all elements are negative, starting at 0 never updates and returns the wrong answer
- [ ] Because `A[0]` is faster to compute
- [ ] Because 0 is not an integer

> Explanation: Starting from an actual data element avoids a mismatch between the initial value and the data's range; for an all-negative array `max ← 0` fails most obviously.

**3. Which statement about pseudocode is correct?**
- [x] Its goal is to express the logic clearly, without requiring direct compilation in a specific language
- [ ] It must strictly follow Python syntax
- [ ] It only counts if drawn as a flowchart

> Explanation: Pseudocode is a design-time tool for communication and reasoning; you may define your own conventions as long as they are consistent and unambiguous.
:::

## 1-4 From Problem to Solution: Your First Exercise

So far we have learned what an algorithm is and how to express it. Now combine the two and walk through the opening moves of solving a real problem. Faced with an unfamiliar problem, instead of rushing to type code, follow these four steps:

| Step | What to do | Concrete question |
| --- | --- | --- |
| 1. Understand the problem | Clarify input, output, and constraints | What does the input look like? What must be returned? How large is the range? |
| 2. Work out the rules | Hand-calculate a small example | How is the answer derived step by step? |
| 3. Write the steps | Describe the general process in pseudocode | How many times does this action repeat? When does it stop? |
| 4. Verify edge cases | Test extreme inputs | What happens with empty, single, duplicate, or all-identical data? |

Let us demonstrate with a concrete problem: **given a sequence of integers, find the first number that occurs more than once (scanning left to right, the duplicate value whose *second occurrence* comes earliest)**.

First hand-calculate: `[4, 2, 7, 2, 4]`. Scanning left to right, the `2` at index 3 is the first value we have "seen before", so the answer is 2 (not 4: 4 also repeats, but its second occurrence is at index 4, later).

Next turn "seen before" into executable steps: we need somewhere to remember "which values have been seen so far". The most direct approach is, for each position `i`, check positions `0 .. i-1` for the same value; return immediately on the first match.

```text
Algorithm FirstDuplicate(A):
    for i from 0 to length(A) - 1:
        for j from 0 to i - 1:
            if A[i] == A[j]:
                return A[i]
    return "no duplicates"
```

Finally verify edge cases: an empty array and a single-element array never enter the inner loop and return "no duplicates" directly; an array with no duplicates is also handled correctly. As for efficiency, this "look back for every element" approach gets noticeably slow as data grows — it is the classic example whose cost Chapter 2 teaches you to calculate and whose performance Chapter 7 shows you to improve dramatically with a hash table.

This is what makes problem solving so rewarding: **first get "clearly thought through and correct", then get "fast"**. The chapters ahead will take you from this first step all the way to analyzing, optimizing, and confidently explaining "why this solution is good".

:::tip[💡 Tip]
When stuck, do not stare at a blank screen. Take a small example of 3 to 5 items and work it through step by step with your finger. The hand calculation usually reveals "wait, what information did I just use?" — and that is exactly the variable or data structure the algorithm needs.
:::

:::warning[⚠️ Common mistakes]
Start typing the moment you read the problem, thinking as you write. That may work by luck on easy tasks, but as conditions multiply it easily produces code that passes the sample yet fails other inputs. Spending a few minutes writing the input, output, and hand-worked example on paper saves far more time than debugging afterward.
:::

:::example[📝 Example 1: Walking through the four problem-solving steps]
**Problem**: Given a sequence of non-negative integers, find the two largest values (duplicates count, so for `[5, 5, 3]` the answer is 5 and 5). Use the four-step method.

**Steps**:

1. Understand: input is an array of non-negative integers, output is the largest and second largest values; at least two elements are required.
2. Hand-calculate `[3, 9, 4, 9, 1]`: see 3 (largest 3, second none), see 9 (largest 9, second 3), see 4 (second 4), see 9 (equal to largest, second becomes 9), answer 9 and 9.
3. Write steps: scan once, maintaining `max1` and `max2`; for each `x`, if `x >= max1` then `max2 ← max1, max1 ← x`, else if `x > max2` then `max2 ← x`.
4. Verify: for `[5, 5, 3]` the `>=` makes the second 5 set `max2 ← 5`, which is correct; `[7, 7, 7]` likewise gives 7 and 7.

**Solution**: The "single scan maintaining the top two" pseudocode above is the solution and handles duplicate maxima correctly. The key is using `>=` rather than `>` — exactly the kind of detail that makes the final step worthwhile.
:::

:::example[📝 Example 2: Testing a plausible-looking solution]
**Problem**: Xiao Ming designs a procedure to "find the difference between the maximum and minimum of an array": `max ← 0, min ← 0`, update each as he scans, then return `max - min`. What does it produce for `[10, 20, 30]` and `[-5, -2, -9]`, and what is wrong?

**Steps**:

1. `[10, 20, 30]`: `max` updates to 30, `min` stays 0 (no element below 0), returning `30 - 0 = 30`, whereas the correct answer is `30 - 10 = 20`.
2. `[-5, -2, -9]`: `max` stays 0, `min` updates to -9, returning `0 - (-9) = 9`, whereas the correct answer is `-2 - (-9) = 7`.
3. The root cause is setting the initial values to 0, which need not lie within the data's range; initialize both `max` and `min` to `A[0]` and scan from `i = 1`.

**Solution**: Both answers are wrong. Changing to `max ← A[0], min ← A[0]` lets every element (positive or negative) participate in the comparisons; remember to handle the empty array first. This once again confirms the initial-value principle from Section 1-3.
:::

:::quiz[🧠 Quiz 1-4]
**1. In the four-step method, why is hand-calculating a small example recommended first?**
- [x] It reveals the information and steps actually needed, avoiding premature coding
- [ ] Because computers cannot handle large examples
- [ ] Because hand calculation can replace edge-case validation

> Explanation: A small example makes abstract rules concrete and shows which variables to track and how to update them — a bridge from the problem statement to pseudocode.

**2. In "find the first duplicate", what does "first" mean here?**
- [x] The value whose second occurrence is leftmost during a left-to-right scan
- [ ] The numerically smallest duplicate value
- [ ] The value with the highest frequency in the array

> Explanation: "First" must be defined by the problem; here it means the earliest second occurrence, not magnitude or frequency — showing how important it is to read the output definition carefully.

**3. Why should `max` and `min` be initialized to `A[0]` when finding their difference?**
- [x] It guarantees the initial values lie within the data range, so both positive and negative cases work
- [ ] Because `A[0]` is always the maximum
- [ ] Because it saves one loop

> Explanation: Initializing to 0 fails when all data is positive or all negative; initializing from an actual element ensures every value is compared correctly.
:::

:::try[🧪 Try it]
Pick something you did this week (such as "brew a cup of tea", "walk from your dorm to class", or "sort photos by date") and write it using this chapter's three blanks: **input, step-by-step actions, output and stopping condition**. Then deliberately make one step vague (like "wait a bit" or "add a little") and ask a friend to follow your instructions literally. See whether they get stuck at exactly the same place. That will let you feel firsthand how much definiteness matters.
:::

:::challenge[🔥 Challenge]
Design an algorithm: given a sequence of integers, find the **contiguous subarray with the largest sum** (for example, `[1, -3, 5, -2, 9, -8, -6]` gives `5, -2, 9` with sum 12). Follow the four steps: ① define input/output and how all-negative input is handled; ② hand-calculate two examples; ③ write pseudocode; ④ verify with an empty array, a single element, and all-negative values. Hint: as you scan, keep asking "should I extend the previous segment, or start fresh here?"
:::

:::key[🔑 Key terms]
**Algorithm**: a clear, finite, executable set of steps turning input into output. **Definiteness**: every step is unambiguous. **Finiteness**: finitely many steps, guaranteed to terminate. **Feasibility**: every step can be carried out with basic operations. **Correctness**: the right output for every valid input. **Input / output**: the data an algorithm reads and the result it returns. **Termination condition**: the condition deciding when to stop. **Flowchart**: a tool using shapes and arrows to depict a process. **Pseudocode**: a language-independent description of steps close to program logic. **Edge case**: error-prone input such as empty, single, duplicate, or extreme values. **Initial value**: the value assigned to a variable before a loop begins; it should be compatible with the data's range.
:::

:::exam[🏆 Chapter 1 exam]
**1. What is the core definition of an algorithm?**
- [x] A clear, finite, executable set of steps that turns input into output
- [ ] A particular programming language
- [ ] A machine that computes at high speed

> Explanation: An algorithm is the idea of the steps that solve a problem, independent of implementation language or hardware, and it must be explicit, finite, and produce an output.

**2. Which best demonstrates definiteness?**
- [x] "If the score is greater than or equal to 60, output pass"
- [ ] "If the score is decent, treat it as a pass"
- [ ] "Approximately a pass is fine"

> Explanation: Definiteness requires a unique, unambiguous criterion for every step; "decent" and "approximately" lead different people to different results.

**3. A process repeats forever without stopping. Which criterion does it mainly violate?**
- [x] Finiteness
- [ ] Definiteness
- [ ] Feasibility

> Explanation: Finiteness requires termination within a finite number of steps; an infinite loop is the classic violation.

**4. A sorting algorithm works on ordinary data but crashes on an empty array. What does it violate?**
- [x] Correctness (an empty array is valid input and must be handled)
- [ ] Definiteness (the steps are still clear)
- [ ] Finiteness (it still terminates)

> Explanation: Correctness must cover all valid inputs; failing on an edge case means the algorithm is not correct.

**5. In a flowchart, what does a rectangle usually represent?**
- [x] A processing step
- [ ] A decision
- [ ] Start and end

> Explanation: Rectangle = processing, diamond = decision, oval = start/end, parallelogram = input/output.

**6. When finding the maximum, why shouldn't the initial value be 0?**
- [x] If all data is negative, the maximum is wrongly left at 0
- [ ] Because 0 cannot be compared
- [ ] Because 0 makes the loop run one extra time

> Explanation: The initial value should come from an array element such as `A[0]`, so it cannot fall outside the actual data range.

**7. What is the main purpose of pseudocode?**
- [x] Expressing algorithmic logic clearly for communication, without tying it to a specific language
- [ ] Replacing a compiler to produce executables directly
- [ ] Serving as a graphics format for drawing flowcharts

> Explanation: Pseudocode is a design-time tool with customizable syntax; the point is clear logic that can be translated into any language.

**8. Which of the following is NOT one of this chapter's basic criteria for a good algorithm?**
- [x] It must be written in Python
- [ ] Definiteness
- [ ] Finiteness

> Explanation: Choice of language is irrelevant to algorithm quality; definiteness, finiteness, feasibility, and correctness are the core criteria.

**9. What is the main value of hand-calculating a small example before solving a problem?**
- [x] Seeing which variables and steps are needed from a concrete calculation, reducing the risk of coding it wrong too early
- [ ] It can completely replace later edge-case validation
- [ ] It guarantees the algorithm is the fastest possible

> Explanation: Hand calculation grounds abstract rules in specifics and guides step design, but it cannot replace correctness proofs and says nothing about efficiency.

**10. Regarding "the same problem can have multiple algorithms", which statement is most accurate?**
- [x] Different solutions involve trade-offs in step count, preconditions, and applicable situations; none is absolutely best
- [ ] Every problem has exactly one correct algorithm
- [ ] An algorithm with more steps is necessarily more correct

> Explanation: As with page-by-page versus halving search, each approach has preconditions and strengths; weighing those trade-offs by context is the essence of algorithm design.
:::
