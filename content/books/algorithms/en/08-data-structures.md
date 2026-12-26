---
title: 'Matching Data Structures to Algorithms'
order: 8
level: 3
minutes: 23
summary: 'How data is stored directly determines how fast an algorithm runs. Compare arrays and linked lists on access and insertion costs, meet stacks and queues that govern order of entry and exit, build trees and binary search trees for fast lookup, and practice choosing structures by operation frequency so hard solutions become natural.'
---

:::note[📌 Chapter Overview]
Earlier chapters focused on "steps", but the same steps with a different way of storing data can differ enormously in efficiency. Chapter 1's "find the first duplicate" took O(n²) with two nested loops; Chapter 7's hash table cut it to O(n) — the difference was not cleverness but the **data structure**. This chapter introduces four foundational families: **arrays** stored contiguously, **linked lists** connected by pointers, **stacks and queues** that govern entry/exit order, and **trees and binary search trees** with branching hierarchy. You will build a crucial intuition: first inventory "what operations we perform and how often", then pick a structure — not the other way around.
:::

## 8-1 Arrays, Linked Lists, and Access Speed

An **array** stores a sequence of elements in **contiguous memory** with equal width, so given the start address and index `i`, the address of element `i` is directly computed as "start + i × element size" — one step, **O(1) random access**. The cost: inserting or deleting in the middle requires shifting every later element to preserve contiguity, worst-case **O(n)**.

A **linked list** does the opposite: each **node** stores only "its own value" and a **pointer** to the next node, and nodes may be scattered across memory. Inserting after a known node changes two pointers, **O(1)**; but finding the `i`-th item means walking from the head along pointers, **O(n)**.

| Operation | Array | Linked list |
| --- | --- | --- |
| Access item `i` by index | O(1) | O(n) |
| Insert / delete at the front | O(n) (shifting) | O(1) |
| Insert / delete after a known node | O(n) (shifting) | O(1) |
| Append at the end | O(1) (with spare capacity) | O(n) (must find tail; O(1) with a tail pointer) |
| Memory allocation | Contiguous, compact | Scattered, extra pointer per node |
| Cache locality | Good; neighbors loaded together | Poorer; pointer jumping |

A practical note: because arrays are contiguous, the CPU's **cache** often loads neighboring elements together, so arrays usually beat linked lists on real machines even when asymptotic complexity matches. Also, Python's `list` is actually a **dynamic array** (allocating a larger contiguous block and copying when full), not a linked list; for fast operations at both ends the standard library provides `collections.deque` (double-ended queue).

```python
a = [10, 20, 30, 40]
a[2] = 99          # array: O(1), directly change slot 2
a.insert(0, 5)     # array: O(n), everything after shifts right

class Node:                        # linked-list node
    def __init__(self, value, next_node=None):
        self.value, self.next = value, next_node

head = Node(10, Node(20, Node(30)))
head.next = Node(15, head.next)    # insert after head: change pointers, O(1)
```

:::tip[💡 Tip]
To choose between array and linked list, ask one question: **"Do I most often fetch by position, or rewire pointers at a known position?"** The first calls for an array, the second for a linked list. If both are frequent, that usually signals a higher-level structure (a tree in 8-3 or a hash table in Chapter 7) rather than compromising between the two.
:::

:::warning[⚠️ Common mistakes]
Remembering "linked-list insertion is O(1)" as "linked-list insertion is always O(1)". That O(1) **assumes you already hold the target node**; if the problem says "insert at position `i`", you still spend O(n) walking from the head, making the total O(n). Another common misconception is treating Python's `list` as a linked list and assuming `insert(0, x)` is cheap — it shifts the whole array every time.
:::

:::example[📝 Example 1: Choosing a structure by operation frequency]
**Problem**: A system maintains student scores with two main operations: "given seat number `i`, immediately read the `i`-th student's score" and "occasionally append one record at term end". Choose between array and linked list, explaining why for one million queries per month and one append.

**Steps**:

1. Inventory operations and frequency: read item `i` 1,000,000 times; append at the end once.
2. Array: O(1) × 1,000,000 ≈ 1,000,000 steps; append (with space) O(1).
3. Linked list: O(n) × 1,000,000 ≈ 1,000,000 × n steps; append (with tail pointer) O(1).
4. Comparison: queries vastly outnumber appends, so the array's O(1) random access wins overwhelmingly.

**Solution**: Choose an **array** (Python `list`). A linked list's strength is rewiring pointers at a known node; this problem needs no middle insertion and relies heavily on index access. This illustrates a general rule: **put the most frequent operation on the structure's strong suit**.
:::

:::example[📝 Example 2: The cost of repeatedly inserting at the front]
**Problem**: To output `n` items in reverse reading order, someone inserts each new item at the front (`insert(0, x)` for arrays, `head.next = Node(x, head)` for linked lists). Compute both time complexities and explain the difference.

**Steps**:

1. Array: on the `k`-th insertion, `k` existing items shift right, costing O(k); total `1 + 2 + … + (n-1) = O(n²)`.
2. Linked list: each time create a node, point `next` at the old `head`, and update `head` — O(1); n times gives O(n).
3. Note: with an array you could instead `append` in order and reverse once at the end, for O(n) total — better than inserting at the front while reading.

**Solution**: Repeated front insertion costs O(n) for a linked list and O(n²) for an array. But the smartest approach is "append all, then reverse once" in O(n) with an array — showing that **beyond choosing a structure, you can also adjust operation order**.
:::

:::quiz[🧠 Quiz 8-1]
**1. Why can an array access any element by index in O(1)?**
- [x] Elements are contiguous and equal-width, so the address follows directly from start plus index
- [ ] The array maintains an internal lookup table
- [ ] Array elements are always already sorted

> Explanation: Contiguity and equal width make "start + i × size" a one-step address calculation, with no traversal — the root of fast random access.

**2. Given a pointer to a node, how long does inserting a new node after it take in a linked list?**
- [x] O(1), just adjusting two pointers
- [ ] O(n), must scan from head to tail
- [ ] O(log n), must binary search first

> Explanation: With the target node in hand, creating a node and rewiring `next` is independent of list length; O(n) applies only when you are given an index instead of a node.

**3. Which statement about Python's `list` is correct?**
- [x] It is a dynamic array, so `list.insert(0, x)` shifts later elements and is O(n)
- [ ] It is a linked list, so `list.insert(0, x)` is O(1)
- [ ] It supports O(1) insertion and deletion at arbitrary positions

> Explanation: Python's `list` uses contiguous memory: index access is O(1), while inserting/deleting at the front or middle shifts elements, O(n).
:::

## 8-2 Stacks and Queues

Some problems care not only "what is stored" but "**in what order things enter and leave**". Two rules abstract the most common order requirements:

- **Stack**: **last-in, first-out (LIFO)**, like a pile of plates — the last placed is taken first. Operations `push` (put on top), `pop` (remove top), `peek` (view top without removing), all **O(1)**.
- **Queue**: **first-in, first-out (FIFO)**, like a ticket line — the first to arrive is served first. Operations `enqueue` (add at rear), `dequeue` (remove from front), all **O(1)**.

| Structure | Order rule | Core operations | Typical uses |
| --- | --- | --- | --- |
| Stack | LIFO | `push` / `pop` / `peek` | Bracket matching, call stack, undo, depth-first traversal |
| Queue | FIFO | `enqueue` / `dequeue` | Printer scheduling, request buffering, breadth-first / level-order traversal |

Both are "abstract rules" implementable with the structures from 8-1. A **linked list** is most direct: a stack pushes/pops at the head; a queue removes at the head and adds at the tail (keeping a tail pointer makes both ends O(1)). A stack is also natural on an **array**, growing and shrinking at the end; but a queue using a plain array with "remove from the front" must shift every remaining item, degrading to O(n). The fix is a **circular array**: treat the array as wrapped around, advancing with `(index + 1) % capacity`, so no shifting is needed.

Chapter 6's **call stack** is a classic stack application: each function call pushes an execution record, and returning pops from the top, so the most recently called function returns first.

```python
stack = []
stack.append(1); stack.append(2)   # push: list's end works as a stack
top = stack.pop()                  # pop → 2, LIFO

from collections import deque
q = deque()
q.append(1); q.append(2)           # enqueue: use deque to avoid list.pop(0)'s O(n)
first = q.popleft()                # dequeue → 1, FIFO
```

:::tip[💡 Tip]
To choose between stack and queue, ask: **"Should the newest event be handled first, or the earliest?"** The first is a stack (e.g. "undo the last action"), the second a queue (e.g. "first come, first served"). Words like "recent", "previous layer", "roll back" usually mean stack; "in order", "scheduling", "level by level" usually mean queue.
:::

:::warning[⚠️ Common mistakes]
Using Python `list.pop(0)` as a queue's dequeue. `pop(0)` shifts every element after index 0 forward one slot, taking O(n) rather than O(1), which becomes visibly slow at scale; use `collections.deque.popleft()`. Another error is mixing up the active ends: a stack operates on one side (the top), while a queue separates entry (rear) from exit (front) — reversing them breaks the FIFO guarantee.
:::

:::example[📝 Example 1: Checking bracket matching with a stack]
**Problem**: Given a string containing only `(` and `)`, determine whether brackets are balanced (every `)` matches an earlier unmatched `(`, and none remain at the end). Design the algorithm and trace `(()())` and `())`.

**Steps**:

1. Prepare an empty stack and read characters left to right.
2. On `(`: `push` it.
3. On `)`: if the stack is empty, there is no matching `(` — invalid; otherwise `pop` one `(`.
4. After reading all characters, the string is valid only if the stack is empty.

**Solution**:
- `(()())`: push `(`, push `(` → `)` pops one → push `(` → `)` pops → `)` pops, stack empty → **valid**.
- `())`: push `(` → `)` pops (stack now empty) → next `)` finds empty stack → **invalid**.

Each character enters and leaves the stack at most once, so time is O(n) and worst-case extra space O(n). The stack's role is "remembering the most recent unmatched left bracket".
:::

:::example[📝 Example 2: Index arithmetic in a circular array]
**Problem**: A circular queue of capacity 5 currently has `front = 3`, `rear = 0` (`rear` points to the next writable slot), holding items at indices 3, 4, 0. After one `enqueue` and one `dequeue`, what are the new `front` and `rear`?

**Steps**:

1. `enqueue` writes at `rear = 0`, then `rear ← (0 + 1) % 5 = 1`.
2. `dequeue` removes `front = 3`, then `front ← (3 + 1) % 5 = 4`.
3. Remaining items occupy indices 4 and 0; no elements were shifted.

**Solution**: New `front = 4`, `rear = 1`. Taking `% 5` makes the index "wrap" from 4 back to 0, simulating a ring so both ends stay O(1); the cost is needing conditions such as `(rear + 1) % capacity == front` to distinguish "full" from "empty" — take care in implementation.
:::

:::quiz[🧠 Quiz 8-2]
**1. Which is best implemented with a stack?**
- [x] A text editor's "undo": roll back the most recent operation
- [ ] A printer printing documents in submission order
- [ ] Handling support calls in arrival order

> Explanation: Undo always handles the most recent action, matching LIFO; printers and call centers are first-come-first-served, hence queues.

**2. Why is `list.pop(0)` discouraged for implementing a queue in Python?**
- [x] It shifts all later elements, taking O(n)
- [ ] It breaks FIFO order
- [ ] It can only pop the last element

> Explanation: Removing the front forces every remaining item to move up, costing time proportional to length; use `collections.deque.popleft()` for O(1).

**3. What problem does a circular array solve for array-based queues?**
- [x] The O(n) cost of shifting all elements when removing from the front
- [ ] Inability to store duplicate values
- [ ] Inability to access by index

> Explanation: Modulo arithmetic wraps the index so front removal and rear insertion need no shifting, keeping O(1); the trade-off is extra logic to distinguish empty from full.
:::

## 8-3 Trees and Binary Search Trees

A **tree** is a hierarchical, non-linear structure: one **root** at the top, each node may have several **children**, and nodes with none are **leaves**. The number of edges from a node to the root is its **depth**; the maximum depth is the tree's **height**. Trees turn "one long linear chain" into "multiple branching layers", letting data be filtered level by level.

The most useful kind is the **binary search tree (BST)**: each node has at most two children and satisfies the key property — **every value in the left subtree is smaller than the node, and every value in the right subtree is larger** (assuming no duplicates; if allowed, decide consistently whether they go left or right).

| Operation | Average | Worst (degenerate chain) | Approach |
| --- | --- | --- | --- |
| Search | O(log n) | O(n) | Start at root; go left if smaller, right if larger |
| Insert | O(log n) | O(n) | Search as above to an empty slot, attach new node |
| Delete | O(log n) | O(n) | Handle zero / one / two children separately |
| In-order traversal | O(n) | O(n) | Left → root → right, yielding sorted order |

**Traversal** visits every node once in some order. Three common orders for binary trees: **pre-order (root → left → right)** suits copying a tree; **in-order (left → root → right)** on a BST yields a sorted sequence, a beautiful link to Chapter 4's sorting; **post-order (left → right → root)** handles children before the root, e.g. computing directory sizes.

```python
class Node:
    def __init__(self, value):
        self.value, self.left, self.right = value, None, None

def bst_search(root, target):
    cur = root
    while cur is not None and cur.value != target:
        cur = cur.left if target < cur.value else cur.right
    return cur

def bst_insert(root, value):
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = bst_insert(root.left, value)
    else:
        root.right = bst_insert(root.right, value)
    return root

def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.value] + inorder(root.right)
```

Important warning: a BST's O(log n) holds only when the tree is **roughly balanced**. Inserting `1, 2, 3, 4, 5` in order makes each new value larger than the last, growing a right-leaning chain of height `n - 1`, with search degraded to O(n) — no better than a linked list. Practical **balanced binary search trees** such as **AVL trees** and **red-black trees** rotate automatically on insert/delete to maintain height O(log n). Meanwhile Chapter 4's **heap** is also a complete binary tree satisfying "parent is not smaller than children" (heap property), not a BST — do not confuse the two.

:::tip[💡 Tip]
Memorize the BST motto: **"small left, large right; in-order yields sorted"**. To verify a BST, do one in-order traversal and check the result is strictly increasing. To keep search O(log n), the key is not "being binary" but "being balanced" — random insertion order is safe, strongly patterned order is dangerous.
:::

:::warning[⚠️ Common mistakes]
Treating "binary search tree" as "any binary tree": an arbitrary binary tree need not satisfy small-left/large-right, so you cannot binary-search it. Another common mix-up is confusing a **heap** with a **BST**: a heap guarantees the root is the maximum (or minimum) for O(1) extreme retrieval, but does **not** guarantee the whole left subtree is smaller and the right larger, so you cannot search arbitrary values in a heap as in a BST.
:::

:::example[📝 Example 1: Inserting and searching in a BST]
**Problem**: Insert `50, 30, 70, 20, 40, 60` in order into an empty BST (smaller left, larger right), draw the final structure, and state which nodes a search for `40` and `65` visits.

**Steps**:

1. Insert 50 as root; 30 < 50 goes left; 70 > 50 goes right.
2. 20 < 30 goes left of 30; 40 > 30 goes right of 30; 60 > 50 and 60 < 70 goes left of 70.
3. Structure: root 50, left child 30 (left 20, right 40), right child 70 (left 60).
4. Search 40: 50 → 30 → 40, found in 3 steps.
5. Search 65: 50 → 70 → 60, right of 60 is empty, "not found" in 3 steps.

**Solution**: Final tree height 2 (three levels). Search 40 follows `50 → 30 → 40` and succeeds; search 65 follows `50 → 70 → 60` and hits a null pointer. Each comparison eliminates an entire subtree — the reason BST search beats linear search. An in-order traversal here gives `20, 30, 40, 50, 60, 70`.
:::

:::example[📝 Example 2: Recognizing degeneration]
**Problem**: Insert `10, 20, 30, 40, 50` in order into a BST. What shape results, how many comparisons does searching `50` need, and how does that compare with linear search on the same five items in an array?

**Steps**:

1. Each new value exceeds the previous, so all go right: `10 → 20 → 30 → 40 → 50`, a right-leaning chain of height 4.
2. Searching 50 compares from 10 through 50 — 5 comparisons.
3. Linear search also takes up to 5; a balanced BST would need only O(log n) ≈ 2–3, but degeneration erases the advantage.

**Solution**: It degenerates into a right-leaning chain, needing 5 comparisons for 50 — matching worst-case linear search. BST efficiency rests on the implicit assumption of balance; for naturally sorted input, use a balanced tree (AVL, red-black) or Chapter 7's hash table.
:::

:::quiz[🧠 Quiz 8-3]
**1. What characterizes the sequence produced by an in-order traversal (left → root → right) of a BST?**
- [x] Strictly increasing order (a sorted sequence)
- [ ] Always decreasing
- [ ] Always unpredictable

> Explanation: By the small-left/large-right property, in-order traversal lists all nodes in ascending key order — one of the BST's most elegant properties.

**2. Inserting sorted data `1, 2, 3, 4, 5, 6` into a BST yields what worst-case search complexity?**
- [x] O(n), because the tree degenerates into a chain
- [ ] O(log n), because every BST is guaranteed balanced
- [ ] O(1), because the address is computable

> Explanation: Increasing input puts every node in the right subtree, height n-1, so search compares node by node, O(n); balancing mechanisms are needed to prevent this.

**3. Which statement about heaps and BSTs is correct?**
- [x] A heap guarantees the root is an extreme (max or min) but not small-left/large-right, so it cannot search arbitrary values like a BST
- [ ] They are identical structures with different names
- [ ] A BST guarantees the root is the maximum

> Explanation: A heap maintains parent-child ordering for O(1) extreme retrieval; a BST maintains global left-small/right-large ordering for searching arbitrary keys. A BST root is near the median, not the maximum.
:::

## 8-4 Choosing the Right Structure Makes Algorithms Simple

Reviewing the book's turning points where "changing the structure made it fast" reveals a common thread:

| Need | Naive array-only approach | With the right structure | Why the structure helps |
| --- | --- | --- | --- |
| Find first duplicate (Ch. 1, 7) | Backward double loop O(n²) | Hash table / set O(n) | Uses space to remember "seen values" |
| Get current maximum anytime (Ch. 4) | Scan each time O(n) | Heap: insert O(log n), max O(1) | Keeps the maximum at the root |
| Process tasks in order | Shift front each time O(n) | Queue O(1) | Divides front and rear, no shifting |
| Roll back the last step | Recompute each time O(n) | Stack O(1) | LIFO matches undo exactly |
| Maintain sorted data dynamically and search | Re-sort after each insert O(n log n) | Balanced BST O(log n) | Hierarchical filtering preserves order |

Choosing a structure follows a reusable **three-step decision method**:

1. **List the operations**: not just "what to store" but "which actions, how many times". "Check max 1000 times, insert 10 times" may favor a different structure from "check max 10 times, insert 1000 times".
2. **Match against structural strengths**: multiply each candidate structure's per-operation complexity by its frequency to estimate total cost, rather than judging a single operation's "fastest look".
3. **Weigh space and implementation cost**: hash tables and trees use extra pointers or buckets; for small data or simple operations a clean array is often faster and less error-prone than a complex balanced tree.

For example, maintain a set of numbers supporting "insert one" and "return the current maximum at any time". With an array, insert is O(1) (`append`) but max is O(n); if you sort after every insert, max is O(1) but insert is O(n log n). A **heap** (Section 4-3) gives insert O(log n) and max O(1), robust regardless of operation ratio — the power of "the structure makes the algorithm simple".

:::tip[💡 Tip]
Before coding, draw an "**operations × counts**" table on paper: rows are needed actions (query, insert, delete, get extreme, ordered output…), columns are expected frequencies, then fill each candidate structure's complexity and sum them. That small table often gives the answer directly, saving rework from discovering too late that your choice is too slow.
:::

:::warning[⚠️ Common mistakes]
Over-engineering to "use an advanced structure". For a few dozen items processed once, implementing a balanced tree for O(log n) can cost more in pointers, debugging time, and constants than a plain array scan. The opposite extreme is clinging to one structure: insisting on an array with frequent front insertions and repeatedly paying O(n) shifts. Structures serve operations; there is no universally best choice.
:::

:::example[📝 Example 1: Choosing a structure for a "live median"]
**Problem**: Design a data structure supporting continuous integer insertions and returning the "current median" at any time (middle value for odd count, average of the two middle values for even). Explain why a single array or a single heap is insufficient and sketch the direction.

**Steps**:

1. Single array: sorting after each insertion costs O(n log n); leaving it unsorted and finding the median on demand costs O(n).
2. Single heap: a heap guarantees the root is max (or min), not the "middle" element.
3. Idea: maintain **two heaps** — a max-heap for the smaller half and a min-heap for the larger half, keeping their sizes differing by at most 1.
4. The median is then at the roots: for odd count take the root of the larger heap, for even average both roots; insertion O(log n), median O(1).

**Solution**: The insight is "splitting one hard problem into two smaller ones each structure handles well": the max-heap guards the maximum of the smaller half, the min-heap the minimum of the larger half, and the boundary is the median. Chapter 10's capstone further demonstrates combining existing structures.
:::

:::example[📝 Example 2: Sliding-window maximum with a monotonic queue]
**Problem**: Given `[2, 3, 4, 2, 6, 2, 5, 1]` and window size `k = 3`, output the maximum of each length-3 contiguous window. Explain why "scan each window separately" is O(nk) and how a **monotonic queue** reduces it to O(n).

**Steps**:

1. Naive: `n - k + 1` windows, each scanning k items → O(nk).
2. Monotonic queue: keep a `deque` of **indices** whose values decrease from front to rear; as the right edge advances, pop from the rear every value smaller than the new one, then push the new index.
3. If the front index has slid out of the window (index ≤ right edge − k), pop it; the front index now gives the current window's maximum.
4. Step by step: `[2,3,4]` → 4; `[3,4,2]` → 4; `[4,2,6]` → 6; `[2,6,2]` → 6; `[6,2,5]` → 6; `[2,5,1]` → 5.

**Solution**: Output `[4, 4, 6, 6, 6, 5]`. Each index enters and leaves the queue at most once, so total time is O(n), far better than O(nk). The queue is given an extra invariant — maintaining descending size order — a classic advanced stack/queue application.
:::

:::quiz[🧠 Quiz 8-4]
**1. What should you do first when choosing a data structure?**
- [x] List the required operations and their frequencies, then compare structures' complexities
- [ ] Pick the most complex, fanciest structure
- [ ] Consider only total data size, ignoring operations

> Explanation: Structures serve operations; inventorying operation types and counts is what lets you estimate total cost and find the structure's strong suit.

**2. For "get the current maximum at any time while continuously inserting new numbers", which is best?**
- [x] Heap: insert O(log n), get max O(1)
- [ ] Hash table: average O(1) for arbitrary key lookup, but no size ordering
- [ ] Stack: only retrieves the last item pushed, not the maximum

> Explanation: A heap keeps the maximum at the root, giving O(1) retrieval and O(log n) insertion adjustment — an exact fit for "frequent max + ongoing inserts".

**3. Which statement about "choosing the right structure" and "algorithm efficiency" is most accurate?**
- [x] Switching to a suitable structure for the same problem often cuts complexity substantially, e.g. duplicates from O(n²) to O(n)
- [ ] Data structures affect only memory, not time
- [ ] A clever enough algorithm makes every structure's time complexity identical

> Explanation: Chapters 1 and 7 demonstrate it directly: algorithm steps and storage must work together, and the structure often determines whether a full scan can be avoided.
:::

:::try[🧪 Try it]
Benchmark "inserting n items at the front" in Python: time `list.insert(0, x)` versus `collections.deque.appendleft(x)` for `n = 1000, 10000, 100000` using `time.perf_counter()`. Record results in a table and observe whether the former approaches quadratic growth while the latter stays near linear. Then try "append all, then reverse once" and see which of the three is fastest — and explain why.
:::

:::challenge[🔥 Challenge]
Design a **MinStack** supporting `push(x)`, `pop()`, `top()`, and `get_min()`, with **all four operations O(1)** and minimal extra space. Hint: besides its own value, each element can also record "the minimum so far"; a more space-efficient version pushes a condensed record only when the minimum changes. Write pseudocode or Python, and explain why `get_min()` is O(1).
:::

:::key[🔑 Key terms]
**Data structure**: how data is organized in memory, determining each operation's efficiency. **Array**: contiguous equal-width storage with O(1) random access and O(n) middle insertion/deletion. **Linked list**: nodes joined by pointers, O(1) insertion at a known node and O(n) index access. **Node / pointer**: the basic unit of linked lists and trees and the reference to the next unit. **Stack**: LIFO, supporting `push`, `pop`, `peek`. **Queue**: FIFO, supporting `enqueue`, `dequeue`. **Circular array**: a wrapped array using modulo to avoid queue shifting. **Tree**: a hierarchical non-linear structure with root, parent-child relations, and leaves. **Binary search tree (BST)**: a binary tree with all left values smaller and all right values larger than the node, giving O(log n) search when balanced. **Traversal**: visiting every node once in a chosen order; in-order on a BST yields sorted order. **Heap**: a complete binary tree whose root is max or min, distinct from a BST. **Monotonic queue**: a queue maintaining size order, solving sliding-window extremes in O(n). **Cache locality**: the real speedup from neighboring data being loaded together.
:::

:::exam[🏆 Chapter 8 exam]
**1. What is the most fundamental reason an array accesses an element by index in O(1)?**
- [x] Elements are contiguous and equal-width, so the address computes directly from start plus index
- [ ] The array is already sorted
- [ ] Elements are chained by pointers

> Explanation: Contiguity and equal width allow direct address calculation; pointer chaining is a linked list, which needs O(n) traversal.

**2. Given a node pointer, what is the cost of inserting a new node after it in a linked list?**
- [x] O(1), only rewriting pointers
- [ ] O(n), must shift later elements
- [ ] O(log n)

> Explanation: With the target node in hand, create a node and rewire `next` — independent of length. Given only an index, you would first need O(n) to locate it.

**3. A program reads by index tens of thousands of times per second and rarely inserts. Which structure should be preferred?**
- [x] Array
- [ ] Linked list
- [ ] Stack

> Explanation: Reads dominate, so the array's O(1) random access wins; linked lists are O(n) by index and stacks do not support arbitrary index reads.

**4. Which statement about Python `list.insert(0, x)` is correct?**
- [x] It shifts all existing elements, taking O(n)
- [ ] It is O(1) because `list` is a linked list
- [ ] It automatically converts to a hash table

> Explanation: Python's `list` is a dynamic array; inserting at the front shifts all later elements, linear in length.

**5. Which structure best implements "undo the last operation"?**
- [x] Stack (LIFO)
- [ ] Queue (FIFO)
- [ ] Hash table

> Explanation: Undo always handles the most recent action, matching the stack's last-in-first-out semantics.

**6. What is the better choice for a FIFO queue in Python?**
- [x] `collections.deque` with `append` and `popleft`
- [ ] `list` with `append` and `pop(0)`
- [ ] `list` with `append` and `pop()`

> Explanation: `deque.popleft()` is O(1); `list.pop(0)` shifts elements, O(n); `list.pop()` takes from the rear, which is stack behavior.

**7. What drawback of array-based queues does a circular array mainly fix?**
- [x] The O(n) cost of shifting remaining elements on front removal
- [ ] Inability to store negative numbers
- [ ] Inability to access by index

> Explanation: Modulo arithmetic wraps the index so both ends avoid shifting, keeping O(1); the trade-off is extra logic to distinguish empty from full.

**8. What does an in-order traversal (left → root → right) of a BST produce?**
- [x] A sorted sequence in ascending order
- [ ] A descending sequence
- [ ] A level-order sequence

> Explanation: By the small-left/large-right property, in-order traversal lists all nodes in ascending key order.

**9. What happens when `1, 2, 3, 4, 5, 6, 7` are inserted into a BST in order?**
- [x] The tree degenerates into a right-leaning chain, with worst-case search O(n)
- [ ] The tree automatically stays balanced, search O(log n)
- [ ] It becomes a complete binary tree

> Explanation: Increasing input attaches each node to the right subtree, height n-1; without AVL/red-black balancing, search degrades to linear.

**10. Which comparison between heaps and BSTs is correct?**
- [x] A heap gives O(1) max retrieval but is unsuitable for searching arbitrary values; a balanced BST suits search and maintaining order
- [ ] Both guarantee increasing in-order traversal
- [ ] Both guarantee the root is the maximum

> Explanation: A heap only ensures parent ≥ child, so its root is extreme without global left-small/right-large order; a BST root is not necessarily the maximum, but the structure supports key-based search.
:::
