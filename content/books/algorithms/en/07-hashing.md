---
title: 'Hashing & Dictionaries: Trading Space for Time'
order: 7
level: 3
minutes: 22
summary: 'Start from hash functions that map arbitrary data to a fixed position, see why collisions are unavoidable, compare separate chaining with open addressing, apply dictionaries and sets to cut problems like "find the first duplicate" from O(n²) to average O(n), and weigh hash average-case speed against worst-case risk versus sorted search.'
---

:::note[📌 Chapter Overview]
Chapter 1 designed "find the first duplicate": compare backward for each element, worst case O(n²). Chapters 5 and 6 taught sorting followed by binary search, reducing queries to O(log n) but still paying an upfront cost. This chapter brings in a more powerful tool: **hashing**. It uses extra space to build a direct "key → position" mapping, completing insertion, lookup, and deletion in **average O(1)**; Python's `dict` and `set` are its incarnations. The price: hashing does not preserve order, degrades in the worst case, and requires remembering the "space for time" trade. By the end you will know when to reach for a dictionary without hesitation and when to fall back to a sorted array.
:::

## 7-1 What Is a Hash Function

Imagine a row of numbered drawers for storing student IDs. Instead of searching one by one, define a rule: **take the student ID modulo the number of drawers**, and put it in the drawer with that remainder. To find a student later, apply the same rule and go straight to the right drawer. This rule — "mapping arbitrary data to a position within a fixed range" — is a **hash function**.

| Property | Meaning | Why it matters |
| --- | --- | --- |
| **Determinism** | The same input always produces the same output | Otherwise you could not find what you stored |
| **Uniformity** | Outputs spread evenly across positions | Avoids crowding, preserving efficiency |
| **Fast to compute** | Evaluation takes O(1) or a very low constant | Hashing itself must not slow the whole operation |
| **Fixed range** | Output is a bucket index in `0 .. m-1` | Can be used directly as an array index |

The simplest demonstration is integer modulo hashing `h(k) = k % m`. With `m = 10` drawers:

```python
def hash_mod(key, m):
    return key % m

# h(23) = 3, h(47) = 7, h(105) = 5, h(30) = 0
```

Strings can be hashed too, for example by summing character codes and taking the remainder. Practical hash functions (such as the one Python uses for `dict`) mix in more bit operations so similar inputs (`"apple"` and `"apples"`) also spread apart — the **avalanche effect**: a small change in input causes a large change in output.

One thing **cannot be prevented no matter what**: **collisions**. Different keys can produce the same position, e.g. `h(23) = 3` and `h(33) = 3`. This follows inevitably from the **pigeonhole principle** — there are far more possible keys than buckets m, so a one-to-one mapping is impossible. Therefore the goal of hash design is never "eliminate collisions" but "**make collisions rare and handle them well when they occur**" (Section 7-2).

:::tip[💡 Tip]
To evaluate a hash function, do not just check whether a few convenient examples spread out; ask: **does it still spread similar or patterned inputs (such as all multiples of 10) evenly?** `h(k) = k % 10` sends keys that are all multiples of 10 into bucket 0. Choosing a prime number of buckets m, or mixing bits thoroughly, greatly reduces such patterned collisions.
:::

:::warning[⚠️ Common mistakes]
Assuming "a good hash function never collides" and therefore letting each bucket hold at most one item. By the pigeonhole principle, whenever the key space exceeds the bucket count collisions are inevitable; **you must pair hashing with a collision mechanism**, or the second item landing in a bucket silently overwrites the first and data is lost. Another mistake is using a mutable object as a key (Section 7-4).
:::

:::example[📝 Example 1: Computing modulo hashes and observing collisions]
**Problem**: Place keys `8, 15, 22, 29, 36` into 7 buckets using `h(k) = k % 7`. List each bucket's contents and count the collisions.

**Steps**:

1. `8 % 7 = 1` → bucket 1.
2. `15 % 7 = 1` → bucket 1 (collides with 8).
3. `22 % 7 = 1` → bucket 1 (collides again).
4. `29 % 7 = 1` → bucket 1.
5. `36 % 7 = 1` → bucket 1.

**Solution**: All five land in bucket 1, with 4 collisions. The keys differ by 7 (a multiple of m), so their remainders match. This shows two things: collisions cannot be avoided merely because "keys look different", and **the hash function must suit the data** — modulo m is the worst choice for inputs in an arithmetic progression of step m.
:::

:::example[📝 Example 2: Designing a simple string hash]
**Problem**: Let `h(s) = (sum(ord(c) for c in s)) % 10`, where `ord(c)` is a character's integer code. Compare `h("ab")` with `h("ba")`, and `h("aa")` with `h("bb")`, and point out the weakness.

**Steps**:

1. `ord('a') = 97, ord('b') = 98`.
2. `h("ab") = (97 + 98) % 10 = 195 % 10 = 5`; `h("ba") = (98 + 97) % 10 = 5` — they collide.
3. `h("aa") = 194 % 10 = 4`; `h("bb") = 196 % 10 = 6`.
4. `h("ab") = 5` and `h("ba") = 5` show **character order is ignored**, so any anagram collides.

**Solution**: This function only sums codes, ignoring order and easily colliding on rearrangements — poor uniformity. A better approach weights each character by position, e.g. `h = (h * 31 + ord(c)) % m`, giving `"ab"` and `"ba"` different values; this multiplicative trick is common in practical hashes.
:::

:::quiz[🧠 Quiz 7-1]
**1. Why is a "collision-free hash function" impossible in general?**
- [x] The number of possible keys far exceeds the bucket count, so by the pigeonhole principle two keys must map to the same bucket
- [ ] Because hash functions cannot do addition
- [ ] Because computers cannot compute remainders

> Explanation: A domain larger than the codomain cannot be one-to-one; hash tables must build in collision handling instead of hoping for zero collisions.

**2. Which is NOT a property of a good hash function?**
- [x] Giving all similar inputs exactly the same output
- [ ] Determinism: same input gives same output
- [ ] Uniformity: outputs spread evenly across buckets

> Explanation: Good hashes pursue the avalanche effect, spreading even similar inputs; crowding similar inputs causes many collisions and slow queries.

**3. What happens when hashing `10, 20, 30, 40` with `h(k) = k % 10`?**
- [x] All four go into bucket 0
- [ ] They spread evenly into four buckets
- [ ] A division error occurs

> Explanation: All are multiples of 10 with remainder 0; when bucket count resonates with a pattern in the data, modulo hashing fails badly.
:::

## 7-2 Hash Tables and Collision Handling

A **hash table** uses an array as **buckets**, maps keys to bucket indices with a hash function, and stores data there. Two main collision strategies:

| Method | Approach | Advantages | Drawbacks |
| --- | --- | --- | --- |
| **Separate chaining** | Each bucket holds a list; colliding keys go into that list | Simple; can hold more items than buckets | Extra list nodes; less cache-friendly |
| **Open addressing** | On collision, probe forward for an empty slot (linear probing, quadratic probing, double hashing) | All data in one array; compact and cache-friendly | Prone to clustering; deletion needs special markers; load factor must stay low |

**Separate chaining** is straightforward for insert and lookup: compute `h(key)`, then linearly compare keys in that bucket's list (comparing the **actual key**, not just the hash value, because a collision means equal hashes with different keys):

```python
class HashTableChaining:
    def __init__(self, m):
        self.buckets = [[] for _ in range(m)]

    def _hash(self, key):
        return hash(key) % len(self.buckets)

    def put(self, key, value):
        b = self.buckets[self._hash(key)]
        for pair in b:                 # update if key exists
            if pair[0] == key:
                pair[1] = value
                return
        b.append([key, value])         # otherwise insert

    def get(self, key):
        for k, v in self.buckets[self._hash(key)]:
            if k == key:
                return v
        return None
```

**Open addressing** builds no lists; it searches the array for "the next empty slot". The simplest, **linear probing**, tries `pos = (h(key) + i) % m` for `i = 0, 1, 2, …`; if keys bunch into one region, **clustering** forms and probe sequences lengthen. Quadratic probing jumps by `+ i²`, and double hashing uses a second hash function for the step, both easing clustering. Deletion in open addressing cannot simply clear a slot (it would break the probe chain for later colliding keys); a "deleted" marker is required.

Performance hinges on the **load factor** `α = n / m` (n items, m buckets): higher α means more collisions and probing. In practice, when α exceeds a threshold (commonly 0.7–0.75), the table performs **rehashing**: doubling the bucket count and remapping every item. Amortized insertion remains **average O(1)**; lookup is average O(1) under uniformity but **worst-case O(n)** when all keys collide into one bucket, degenerating to linear search.

:::tip[💡 Tip]
When searching a collided bucket, compare the **key itself**, never only the hash value. Different keys can share a hash; matching on hash alone returns someone else's data. Also treat load factor as a thermometer: resize in time as data grows to keep average O(1).
:::

:::warning[⚠️ Common mistakes]
First, clearing a slot to `None` on deletion in open addressing, making keys that probed past it unfindable — use a dedicated "deleted" marker or rebuild the table. Second, assuming "hash tables guarantee O(1)" while ignoring worst-case O(n) when collisions concentrate. Third, forgetting that m changed when rehashing and reusing old modulo results, after which items can never be found.
:::

:::example[📝 Example 1: Insert and query with separate chaining]
**Problem**: A hash table has 5 buckets with `h(k) = k % 5`. Insert `12, 17, 22, 7` in order using separate chaining, draw the buckets, and state how many comparisons a query for `22` requires.

**Steps**:

1. `12 % 5 = 2` → bucket 2: `[12]`.
2. `17 % 5 = 2` → bucket 2: `[12, 17]` (collision, appended).
3. `22 % 5 = 2` → bucket 2: `[12, 17, 22]`.
4. `7 % 5 = 2` → bucket 2: `[12, 17, 22, 7]`.
5. Query `22`: computes bucket 2, compares 12, 17, 22 — 3 comparisons to hit.

**Solution**: All four land in bucket 2 because each leaves remainder 2 mod 5; looking up 22 takes 3 comparisons, showing "more collisions make that bucket slower". If data spread evenly across 5 buckets with about one item each, queries approach O(1). A uniform hash function and enough buckets are the two pillars of efficiency.
:::

:::example[📝 Example 2: The insertion and deletion trap of linear probing]
**Problem**: In a size-7 hash table with `h(k) = k % 7`, insert `15, 22, 29` using linear probing. Then delete `15`: why does clearing that slot directly make `22` unfindable, and what should you do?

**Steps**:

1. Insert 15: `15 % 7 = 1`, place at index 1.
2. Insert 22: `22 % 7 = 1` occupied, try index 2, place there.
3. Insert 29: `29 % 7 = 1` occupied, index 2 occupied, try index 3, place there.
4. If index 1 is cleared: searching for 22 starts at index 1, hits an empty slot and wrongly concludes "not found" without ever reaching index 2.
5. Correct approach: leave a `DELETED` marker at index 1; probing continues past such markers and stops only at a genuinely empty slot.

**Solution**: Every entry in linear probing depends on the chain "no truly empty slot between the hash position and its actual position"; digging a hole in the middle breaks that chain. Use a `DELETED` marker or rebuild the table to keep lookups correct — this is why open addressing is trickier than separate chaining.
:::

:::quiz[🧠 Quiz 7-2]
**1. What is the main difference between separate chaining and open addressing?**
- [x] The former attaches a list to each bucket for collided items; the latter searches forward inside the array for an empty slot
- [ ] The former needs no hash function, the latter does
- [ ] The former guarantees O(1), the latter guarantees O(log n)

> Explanation: Both need a hash function and are average O(1) / worst O(n); the difference is whether collided data lives in an external list or stays in the array at another slot.

**2. How is a hash table's load factor α defined?**
- [x] Number of items n divided by bucket count m (α = n / m)
- [ ] Bucket count m divided by item count n
- [ ] Collisions divided by queries

> Explanation: α = n/m reflects average crowding; high α increases collisions and probing, so tables resize and rehash past a threshold.

**3. Why can't deletion in open addressing simply set the slot to empty?**
- [x] It breaks the probe path of other collided elements, causing them to be judged absent
- [ ] It invalidates the hash function
- [ ] It makes the load factor negative

> Explanation: Displaced elements rely on "no truly empty slot along the way"; clearing one makes searches stop early. Use a "deleted" marker instead.
:::

## 7-3 Dictionaries and Sets in Action

With hash tables we get the two most widely used abstract data types in programming: **dictionary** and **set**. A dictionary stores "key → value" pairs supporting fast lookup, update, and deletion by key; a set cares only whether an element is present and removes duplicates automatically. In Python both are implemented on hash tables, so insert, lookup, and delete are average O(1).

| Operation | Dictionary `dict` | Set `set` | Average time |
| --- | --- | --- | --- |
| Add / update | `d[k] = v` | `s.add(x)` | O(1) |
| Check membership | `k in d` | `x in s` | O(1) |
| Delete | `del d[k]` | `s.remove(x)` | O(1) |
| Deduplicate | — | `set(arr)` | O(n) |
| Intersection / union | — | `s1 & s2` / `s1 \| s2` | On the order of O(min(n, m)) |

Return to Chapter 1's "find the first duplicate": comparing backward over `0..i-1` costs worst-case O(n²). With a set of "values seen so far", scan once while checking and recording, cutting it to average O(n):

```python
def first_duplicate(arr):
    seen = set()
    for x in arr:
        if x in seen:          # first value seen a second time is the answer
            return x
        seen.add(x)
    return None
```

Another classic is **two-sum**: given an array and target T, find two indices with `arr[i] + arr[j] = T`. A brute-force double loop is O(n²); using a dictionary mapping "already-seen value → index", for each `x` check whether `T - x` has appeared, finishing in one pass at average O(n):

```python
def two_sum(arr, target):
    seen = {}                  # value → index
    for i, x in enumerate(arr):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i            # check before storing to avoid pairing x with itself
    return None
```

Pay special attention to "**check before storing**": if you store `x` first and then check `need`, when `target = 2x` you match the current element with itself and return the same index twice. Such "update order" details often decide success more than choosing the right data structure.

:::tip[💡 Tip]
When you see keywords like "has it appeared", "first duplicate", "count frequencies", or "find a complement", think dictionaries and sets: store what you have seen and trade an O(n) backward scan for an O(1) lookup. Also remember `d.get(key, default)` handles missing keys gracefully, e.g. `counts[x] = counts.get(x, 0) + 1` counts in one line.
:::

:::warning[⚠️ Common mistakes]
First, reversing "check" and "store" (as in two-sum storing first), letting an element pair with itself. Second, using a dictionary when you need "in order" or "smallest/largest key": Python 3.7+ `dict` preserves insertion order but is **not sorted by key** and does not support efficient range queries — use a sorted array or Chapter 8's binary search tree instead. Third, thinking `x in d` checks values; it checks **keys** — for values iterate `d.values()` or build a reverse index.
:::

:::example[📝 Example 1: Counting frequencies and finding the mode]
**Problem**: Given `[3, 1, 3, 2, 1, 3]`, count each number's occurrences with a dictionary and find the most frequent one. Analyze time and space.

**Steps**:

1. Scan and count: `3→1, 1→1, 3→2, 2→1, 1→2, 3→3`, giving `{3: 3, 1: 2, 2: 1}`.
2. Iterate the dictionary for the largest count: 3 (appears 3 times).
3. Each update `counts[x] = counts.get(x, 0) + 1` is average O(1) over n items; iterating k distinct keys is O(k) ≤ O(n).

**Solution**:

```python
def majority_element(arr):
    counts = {}
    for x in arr:
        counts[x] = counts.get(x, 0) + 1
    best, best_count = None, -1
    for k, c in counts.items():
        if c > best_count:
            best, best_count = k, c
    return best
```

Average time O(n), space O(k) (k distinct values, worst O(n)). Compared with sorting's O(n log n) and O(1) extra space, the dictionary trades space for linear time — a concrete instance of "space for time".
:::

:::example[📝 Example 2: Intersecting two arrays with sets]
**Problem**: Given two possibly duplicated ID lists `A = [1, 2, 2, 3]` and `B = [2, 3, 3, 4]`, find the distinct IDs appearing in both, and compare set-based and double-loop complexity.

**Steps**:

1. Convert to sets: `set(A) = {1, 2, 3}`, `set(B) = {2, 3, 4}`.
2. Intersect: `set(A) & set(B) = {2, 3}`.
3. A double loop searches B linearly for each item of A, O(|A|·|B|); the set method builds in O(|A| + |B|) and intersects in about O(min(|A|, |B|)).

**Solution**:

```python
def common_ids(A, B):
    return set(A) & set(B)
```

Sets deduplicate automatically, returning `{2, 3}` with no repeats — exactly the meaning of "common IDs". At tens of thousands of entries the gap between O(n²) and O(n) is dramatic; but if the requirement is "intersection preserving duplicate counts from A", you cannot convert directly to sets and must count with a dictionary instead.
:::

:::quiz[🧠 Quiz 7-3]
**1. In the dictionary solution to `two_sum`, why check `target - x` before storing `x`?**
- [x] To avoid pairing an element with itself when `target = 2x`
- [ ] Because dictionaries must be queried before they can be written
- [ ] To keep the dictionary sorted

> Explanation: Storing first would let `x` find itself, returning a duplicate index; checking first guarantees two distinct elements.

**2. What is the average time complexity of "find the first duplicate" rewritten with a set?**
- [x] O(n)
- [ ] O(n²)
- [ ] O(log n)

> Explanation: Each item needs one average O(1) `in` check and one `add`, so one linear scan is O(n), at the cost of O(n) extra space.

**3. What does `x in d` check when `d` is a dictionary?**
- [x] Whether `x` is a key of `d`
- [ ] Whether `x` is a value of `d`
- [ ] Whether `x` exceeds all keys of `d`

> Explanation: Dictionaries index by keys, so `in` checks keys; to check values use `d.values()` or build a reverse mapping.
:::

## 7-4 Hash Risks and When to Use Hashing

Hashing is powerful but not a cure-all. Lay out its **risks**:

| Risk | Description | Response |
| --- | --- | --- |
| **Worst-case O(n)** | Many colliding keys (or a crafted attack) degrade lookup to linear scanning | Good hash function, randomized seed, resize when needed |
| **No order preserved** | Cannot efficiently answer "smallest key" or "which keys lie in a range" | Use a sorted array or binary search tree (Chapter 8) |
| **Space cost** | Bucket array and resize headroom take O(n) space | Consider sorting or other structures under tight memory |
| **Keys must be hashable and immutable** | Changing a key's contents changes its hash, making it unfindable | Use immutable values such as integers, strings, tuples as keys |

The last point is a common trap: Python's `list` cannot be a dictionary key because it is mutable; if you insert a mutable object and then modify it, its `hash()` changes and looking it up later goes to a different bucket, effectively "losing" the data. Moreover, ordinary dictionary hashes (such as Python's `hash`) pursue **speed**, not tamper resistance; for security uses such as password storage or file integrity verification, use a **cryptographic hash** such as SHA-256, with a salt for passwords — never substitute an ordinary dictionary hash.

So how do you choose between "sorted + binary search" and "hashing"? The key is **what operations you need** and **how many queries you perform**:

| Need | Recommended tool | Time (average / worst) |
| --- | --- | --- |
| One-off lookup, changing data | Linear search | O(n) / O(n) |
| Many lookups needing ordered output, range queries, min/max | Sorted + binary search, or binary search tree | O(log n) / O(log n)–O(n) |
| Many lookups needing exact "key → value" with no order concerns | Hash table / dict / set | O(1) / O(n) |
| Hard worst-case guarantee, real-time systems | Balanced binary search tree (Chapter 8) | O(log n) / O(log n) |

The "no order concerns" row is the crux: **hashing trades O(n) space and worst-case O(n) risk for blazing average O(1) exact lookup**; if you must guarantee "never slow no matter how adversarial the input", or need order-related operations, turn to trees. In practice Python's `dict` has tiny constants and a highly optimized implementation, making it the first choice in most scenarios — but knowing its limits lets you pick correctly at critical moments.

:::tip[💡 Tip]
Decide with three questions: **"Do I need order or range queries?"** If yes, do not use hashing. **"Can I accept the theoretical worst-case O(n)?"** If no (real-time systems, user-supplied input), consider a balanced tree. **"Is memory sufficient?"** If yes and you only need exact lookup, use a dict or set freely. Running through these three usually makes the answer clear.
:::

:::warning[⚠️ Common mistakes]
Treating a dictionary as "naturally sorted" and using it directly for top-K or range statistics, yielding poor efficiency or wrong logic; or using hash tables in security contexts assuming Python's `hash()` resists reversal or collision attacks (it is not designed for security, and its seed may differ across runs). Another mistake is ignoring the immutable-key requirement, using a `list` as a key or mutating a key object afterward, causing bizarre "cannot find my data" bugs.
:::

:::example[📝 Example 1: Why dictionaries cannot guarantee worst-case O(1)]
**Problem**: A hash table has m = 100 buckets. Someone deliberately crafts 5000 keys whose `h(k)` all equal 7. What is the worst-case number of comparisons to query one key, what is the time class, and how can it be mitigated?

**Steps**:

1. All 5000 keys crowd into bucket 7; with separate chaining that bucket's list has length 5000.
2. Querying the key at the end requires 5000 comparisons, i.e. O(n).
3. Mitigations: use a high-quality hash with a randomized seed so attackers cannot predict collisions; monitor load factor and resize; if an absolute worst-case O(log n) guarantee is required, use a balanced binary search tree.

**Solution**: A hash table's O(1) is **average** (assuming uniform hashing), not a worst-case guarantee; concentrated collisions degrade it to O(n). When a problem demands worst-case efficiency, you cannot casually write "hashing is O(1)".
:::

:::example[📝 Example 2: Choosing a data structure by requirement]
**Problem**: For each need pick one of "linear search / sorted + binary search / hash table / balanced binary search tree" and explain: ① a support system must look up a member's name by ID in real time with worst-case query no worse than O(log n); ② a product list is imported once daily, then queried repeatedly by price range; ③ count occurrences of each character in a text, with no ordering needed.

**Steps**:

1. ① Needs "key → value" with a **worst-case O(log n)** guarantee: balanced binary search tree; hashing is faster on average but worst-case O(n), failing the guarantee.
2. ② Needs **price range queries**, an order-dependent operation: sorted + binary search (or a search tree); hashing cannot handle ranges efficiently.
3. ③ Needs only **frequency counting with no order**: a dictionary is fastest, finishing in one average O(n) scan.

**Solution**: ① Balanced binary search tree; ② sorted + binary search; ③ dictionary. "Fast lookup" is not the only criterion — **worst-case guarantees** and **whether order is needed** are often decisive.
:::

:::quiz[🧠 Quiz 7-4]
**1. What are the average and worst-case lookup complexities of a hash table?**
- [x] Average O(1), worst-case O(n)
- [ ] Average O(log n), worst-case O(log n)
- [ ] Average O(1), worst-case O(1)

> Explanation: Uniform distribution locates a bucket in one step; when many collisions concentrate in one bucket it degenerates to O(n) linear scanning.

**2. Which need is least suited to a hash table?**
- [x] Finding all records whose keys lie in `[10, 20]`
- [ ] Looking up a name by member ID
- [ ] Checking whether a student ID has appeared before

> Explanation: Hashing scrambles key order and cannot support efficient range queries; use a sorted array or binary search tree instead.

**3. Why can't a Python `list` be a dictionary key?**
- [x] It is mutable; modifying its contents changes its hash, so storage and lookup positions disagree
- [ ] It is too long
- [ ] It cannot be compared for size

> Explanation: Dictionary keys must be hashable and immutable; a mutated key "loses itself", so use an immutable `tuple` instead.
:::

:::try[🧪 Try it]
Take a printed dictionary or address book: first find a word by "scanning page by page without the index" to feel O(n); then use the radical/alphabetical index to jump directly and feel hashing's "one-step arrival". Next deliberately force ten different words onto the same page number (simulating collisions) and see how slow lookup becomes. If you know Python, count character frequencies in a long text using `list` versus `dict`, time both, and use `len(set(text))` to observe how distinct count affects extra space.
:::

:::challenge[🔥 Challenge]
Design a function `first_unique_char(s)` returning the index of the first character appearing **exactly once** in `s`, or `-1` if none (e.g. `"swiss"` → 0, `"aabb"` → -1). Requirements: ① count frequencies with a dictionary, then make a second pass to find the answer, analyzing time and space; ② explain why a single pass cannot determine "first"; ③ if the requirement changed to "return the character smallest in lexicographic order among those appearing once", is a dictionary still enough — how would you adjust?
:::

:::key[🔑 Key terms]
**Hashing**: mapping keys to positions in a fixed range via a function for direct access. **Hash function**: a deterministic, uniform, fast mapping with a fixed output range. **Collision**: different keys producing the same hash value, unavoidable by the pigeonhole principle. **Pigeonhole principle**: when keys outnumber buckets, two keys must share a bucket. **Avalanche effect**: a small input change causing a large output change. **Hash table**: a bucket array plus collision handling implementing "key → value" storage. **Separate chaining**: attaching a list to each bucket for colliding keys. **Open addressing**: probing for an empty slot within the array, including linear probing, quadratic probing, and double hashing. **Clustering**: consecutive occupied slots lengthening probe chains. **Load factor**: α = n / m, items divided by buckets. **Rehashing**: resizing and remapping all items to keep load factor low. **Dictionary**: a collection of "key → value" pairs with average O(1) access. **Set**: automatic deduplication with O(1) membership testing. **Cryptographic hash**: a hash with security properties such as collision resistance (e.g. SHA-256), distinct from ordinary dictionary hashing.
:::

:::exam[🏆 Chapter 7 exam]
**1. Which property of a hash function means "the same input always gives the same output"?**
- [x] Determinism
- [ ] Uniformity
- [ ] Avalanche effect

> Explanation: Determinism is what lets you find again what you stored; uniformity affects collision frequency and avalanche affects how similar inputs spread.

**2. Why can collisions never be completely avoided?**
- [x] By the pigeonhole principle, when possible keys outnumber buckets, two keys must map to the same bucket
- [ ] Because hash functions are too slow
- [ ] Because arrays cannot store duplicate values

> Explanation: A domain larger than the codomain cannot be one-to-one, so collision handling is mandatory rather than hoping for zero collisions.

**3. What happens when hashing `16, 24, 32, 40` with `h(k) = k % 8`?**
- [x] All four go into bucket 0 with severe collisions
- [ ] They spread evenly into four buckets
- [ ] A division error occurs

> Explanation: All are multiples of 8 with remainder 0; modulo hashing works poorly when data patterns resonate with the bucket count.

**4. How does separate chaining handle collisions?**
- [x] Each bucket holds a list containing all keys that hash there
- [ ] It overwrites the old data
- [ ] It shifts all data one slot forward

> Explanation: Keys in the same bucket are linked in a list (or similar structure) and compared by actual key — the main distinction from open addressing.

**5. What is the correct way to delete an element in open addressing?**
- [x] Place a "deleted" marker instead of clearing the slot
- [ ] Set the slot to `None`
- [ ] Shrink the whole table by one

> Explanation: Clearing breaks probe chains for displaced keys; a `DELETED` marker lets later searches continue past it.

**6. As load factor α = n / m rises, what typically happens to a hash table?**
- [x] Collisions and probes increase, so it usually resizes and rehashes past a threshold
- [ ] Queries are guaranteed to get faster
- [ ] The hash function automatically becomes cryptographic

> Explanation: Larger α means fuller buckets and lower efficiency; resizing lowers α to maintain average O(1) at the cost of one rehash.

**7. What are the time and extra space of "find the first duplicate" rewritten with a set?**
- [x] Average time O(n), extra space O(n)
- [ ] Time O(n²), space O(1)
- [ ] Time O(log n), space O(log n)

> Explanation: One O(1) check and one add per item gives O(n) for a single scan; the set holds at most n items, so O(n) space.

**8. What is the purpose of "check before storing" in the dictionary solution to `two_sum`?**
- [x] Preventing an element from pairing with itself and returning a duplicate index
- [ ] Keeping the dictionary sorted
- [ ] Reducing space usage

> Explanation: Storing first would let `x` match itself when `target = 2x`; checking first guarantees two distinct indices.

**9. Which need is least suited to a hash table?**
- [x] Querying all records within a price range
- [ ] Looking up a user's data by account
- [ ] Checking whether a set of IDs contains duplicates

> Explanation: Hashing does not preserve key order and cannot support efficient range queries; use a sorted array or binary search tree.

**10. Which statement about average and worst-case hash efficiency is correct?**
- [x] Average O(1), but worst-case O(n) under heavy collisions; use a balanced binary search tree for a worst-case O(log n) guarantee
- [ ] Both average and worst case are guaranteed O(1)
- [ ] Average O(log n), worst-case O(n log n)

> Explanation: O(1) assumes uniform hashing; when worst-case guarantees or order-dependent operations matter, balanced trees are the safer choice.
:::
