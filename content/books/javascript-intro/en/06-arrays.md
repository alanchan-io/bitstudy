---
title: 'Arrays: managing a group of data at once'
order: 6
level: 2
minutes: 24
summary: 'Learn how to create and access arrays, add and remove elements with push, pop, slice and splice, and work with a whole set of data using methods such as map, filter, reduce, find and sort.'
---

:::note[📌 Chapter overview]
When there is more than one piece of data — the scores of five classmates, or ten to-do items, for example — you should use an **array**. This chapter covers how to access an array, add and remove elements, and use `map`, `filter` and `reduce`, the methods that are used most often and do the most to shorten your programs.
:::

## 6-1 Creating and accessing arrays

An **array** is “an ordered list of values”. You create one with square brackets `[]` and separate the elements with commas:

```js
const fruits = ["apple", "banana", "orange"];
console.log(fruits);        // [ 'apple', 'banana', 'orange' ]
console.log(fruits.length); // 3
console.log(fruits[0]);     // apple
console.log(fruits[2]);     // orange
```

**Indexes start at 0**: the first element is `fruits[0]`, and the last is `fruits[fruits.length - 1]`.

```js
console.log(fruits[fruits.length - 1]);   // orange
console.log(fruits.at(-1));               // orange (a negative index counts from the end)
console.log(fruits[3]);                   // undefined (out of range, no error)
```

You can **change** an element by its index, and you can also **add** one to the end:

```js
fruits[1] = "mango";
console.log(fruits);        // [ 'apple', 'mango', 'orange' ]
fruits[3] = "grape";
console.log(fruits);        // [ 'apple', 'mango', 'orange', 'grape' ]
```

An array can hold values of any type, and it can also hold another array (a **nested array**):

```js
const mixed = [1, "two", true, null];
const grid = [
  [1, 2, 3],
  [4, 5, 6],
];
console.log(grid[1][2]);   // 6
```

The length is `length`, and it updates automatically as elements are added or removed:

```js
const list = [];
console.log(list.length);   // 0
list[0] = "A";
console.log(list.length);   // 1
```

:::tip[💡 Tip]
When you want “the last element”, `arr[arr.length - 1]` is the most general way to write it; `arr.at(-1)` is shorter, and it is supported by modern browsers and Node.js 20+ alike.
:::

:::warning[⚠️ Common mistake]
Array indexes start at 0. For an array of length 3, the valid indexes are 0, 1 and 2; reading `arr[3]` does not raise an error — you just get `undefined`.
:::

:::example[📝 Example 1: Reading scores]
**Task**: In the score array `[85, 92, 78, 90]`, what did the first student score? And the last one? How many students are there in total?

**Steps**:

1. The first one is at index 0 → `scores[0]`.
2. The last one is at `scores.length - 1` → `scores[3]`.
3. The number of students is `scores.length`.

**Answer**:

```js
const scores = [85, 92, 78, 90];
console.log(scores[0]);                  // 85
console.log(scores[scores.length - 1]);  // 90
console.log(scores.length);              // 4
```
:::

:::example[📝 Example 2: Changing an array element]
**Task**: In the array `["red", "yellow", "blue"]`, change “yellow” to “green”, then print the whole array.

**Steps**:

1. “yellow” is at index 1.
2. Change it with `colors[1] = "green"`.
3. Print `colors`.

**Answer**:

```js
const colors = ["red", "yellow", "blue"];
colors[1] = "green";
console.log(colors);   // [ 'red', 'green', 'blue' ]
```
:::

:::quiz[🧠 Quiz 6-1]
**1. In `const a = ["x", "y", "z"];`, what is `a[1]`?**
- [x] `"y"`
- [ ] `"x"`
- [ ] `"z"`

> Explanation: Indexes start at 0: a[0] is "x" and a[1] is "y".

**2. In an array of length 5, what is the index of the last element?**
- [x] `4`
- [ ] `5`
- [ ] `0`

> Explanation: Indexes run from 0 to length - 1, so it is 4.

**3. After `const a = [1, 2]; a[2] = 3;`, what is `a.length`?**
- [x] `3`
- [ ] `2`
- [ ] `undefined`

> Explanation: Assigning to a[2] extends the array up to index 2, so its length becomes 3.

**4. With `const a = [1, 2, 3];`, what do you get when you read `a[5]`?**
- [x] `undefined`
- [ ] An error
- [ ] `0`

> Explanation: An index that is out of range returns undefined; it does not throw an error.
:::

## 6-2 Adding and removing elements

JavaScript arrays come with many methods for adding and removing elements. Here are the most commonly used ones first:

| Method | What it does | Changes the original array? | Return value |
| --- | --- | --- | --- |
| `push(x)` | Adds to the end | Yes | The new length |
| `pop()` | Removes the last element | Yes | The element that was removed |
| `unshift(x)` | Adds to the front | Yes | The new length |
| `shift()` | Removes the first element | Yes | The element that was removed |
| `slice(a, b)` | Takes out a subarray (not including b) | No | A new array |
| `splice(a, n)` | Deletes n elements starting at a | Yes | The deleted elements |
| `concat(...)` | Joins arrays | No | A new array |

```js
const queue = ["A", "B"];
queue.push("C");            // add to the end: ["A", "B", "C"]
console.log(queue);

const last = queue.pop();   // remove the last element; last is "C"
console.log(queue);         // ["A", "B"]

queue.unshift("Z");         // add to the front: ["Z", "A", "B"]
console.log(queue);

const first = queue.shift();   // remove the first element; first is "Z"
console.log(queue);            // ["A", "B"]
```

**slice and splice are easy to mix up**:

```js
const letters = ["a", "b", "c", "d", "e"];

console.log(letters.slice(1, 3));   // ["b", "c"] (the original array is unchanged)
console.log(letters);               // still ["a", "b", "c", "d", "e"]

const removed = letters.splice(1, 2);   // delete 2 elements starting at index 1
console.log(removed);               // ["b", "c"]
console.log(letters);               // ["a", "d", "e"] (the original array has been changed)
```

Other handy helpers:

```js
console.log(["a", "b"].concat(["c"]));   // ["a", "b", "c"]
console.log(["a", "b", "c"].join("-"));  // "a-b-c"
console.log(["a", "b", "c"].includes("b")); // true
console.log(["a", "b", "c"].indexOf("c"));  // 2
```

:::tip[💡 Tip]
Calling `slice()` with no arguments returns a **shallow copy**: `const copy = arr.slice();`. When you want to keep the original array but change one element, copying it first is a good habit.
:::

:::warning[⚠️ Common mistake]
`slice` does not change the original array, but `splice` does. And `slice(1, 3)` takes indexes 1 and 2 (not 3), while the second argument of `splice(1, 2)` means “how many to delete”, not “up to where”.
:::

:::example[📝 Example 1: Shopping list]
**Task**: Starting from the shopping list `["milk", "eggs"]`, add “bread”, then remove “eggs” once you have bought them, and print the final list.

**Steps**:

1. Add to the end: `list.push("bread")` → `["milk", "eggs", "bread"]`.
2. Find the index of “eggs”: `list.indexOf("eggs")` → 1.
3. Use `splice(1, 1)` to delete 1 item.

**Answer**:

```js
const list = ["milk", "eggs"];
list.push("bread");
list.splice(list.indexOf("eggs"), 1);
console.log(list);   // [ 'milk', 'bread' ]
```
:::

:::example[📝 Example 2: Taking the first three with slice]
**Task**: Take the first three elements from `[10, 20, 30, 40, 50]` and check that the original array has not been changed.

**Steps**:

1. The first three are indexes 0, 1 and 2, so use `slice(0, 3)`.
2. Print the new array.
3. Print the original array again to check that it has not changed.

**Answer**:

```js
const nums = [10, 20, 30, 40, 50];
const top3 = nums.slice(0, 3);
console.log(top3);   // [10, 20, 30]
console.log(nums);   // [10, 20, 30, 40, 50]
```
:::

:::quiz[🧠 Quiz 6-2]
**1. Which method should you use to add an element to the end of an array?**
- [x] `push`
- [ ] `pop`
- [ ] `shift`

> Explanation: push adds an element to the end; pop removes the last element and shift removes the first.

**2. What is the result of `[1, 2, 3].slice(1, 2)`?**
- [x] `[2]`
- [ ] `[2, 3]`
- [ ] `[1, 2]`

> Explanation: slice(1, 2) starts at index 1 and stops before index 2 (2 itself is not included), so the result is just [2].

**3. Which method “changes” the original array?**
- [x] `splice`
- [ ] `slice`
- [ ] `concat`

> Explanation: splice modifies the original array directly; slice and concat return a new array.

**4. What is the return value of `[1, 2, 3].pop()`?**
- [x] `3`
- [ ] `1`
- [ ] `[1, 2]`

> Explanation: pop removes and returns the last element, which is 3.
:::

## 6-3 map, filter and forEach

When walking through an array, apart from `for...of`, JavaScript offers more conversational methods, usually used together with arrow functions.

**forEach**: does one thing for each element (it does not return a new array).

```js
const fruits = ["apple", "banana", "orange"];
fruits.forEach((fruit, index) => {
  console.log(`${index + 1}. ${fruit}`);
});
// 1. apple
// 2. banana
// 3. orange
```

**map**: “transforms” each element into a new value and returns a new array of the same length.

```js
const numbers = [1, 2, 3, 4];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6, 8]

const names = ["Ming", "Hua"];
const greetings = names.map((name) => `Hello, ${name}`);
console.log(greetings);   // ['Hello, Ming', 'Hello, Hua']
```

**filter**: keeps the elements that match a condition and returns a new array.

```js
const scores = [55, 80, 92, 40, 76];
const passed = scores.filter((score) => score >= 60);
console.log(passed);   // [80, 92, 76]

const evens = [1, 2, 3, 4, 5, 6].filter((n) => n % 2 === 0);
console.log(evens);    // [2, 4, 6]
```

How do you choose between the three? To **do something**, use `forEach`; to **transform a list**, use `map`; to **filter**, use `filter`. And `map` and `filter` do not change the original array, so you can chain them with confidence:

```js
const result = [1, 2, 3, 4, 5]
  .filter((n) => n % 2 === 1)   // keep the odd numbers [1, 3, 5]
  .map((n) => n * n);           // square them [1, 9, 25]
console.log(result);
```

:::tip[💡 Tip]
The parameters of an arrow function can be written without parentheses, for example `numbers.map(n => n * 2)`; when there is only one parameter, both styles are common — the important thing is to stay consistent across the whole project.
:::

:::warning[⚠️ Common mistake]
If the arrow function passed to `map` uses braces `{}`, it must have a `return`: `numbers.map((n) => { n * 2 })` gives `[undefined, undefined, ...]`. When the body is a single expression, leave the braces out.
:::

:::example[📝 Example 1: Adding bonus points to scores]
**Task**: Add 5 points to every score in `[70, 85, 60]` and return the new array.

**Steps**:

1. Transform each one → use `map`.
2. The arrow function returns `score + 5`.
3. Print the new array.

**Answer**:

```js
const scores = [70, 85, 60];
const bumped = scores.map((score) => score + 5);
console.log(bumped);      // [75, 90, 65]
console.log(scores);      // [70, 85, 60] (the original array is unchanged)
```
:::

:::example[📝 Example 2: Filtering even numbers]
**Task**: Pick out all the even numbers from `[12, 7, 30, 5, 18]`.

**Steps**:

1. The condition is `n % 2 === 0`.
2. Use `filter` to keep the elements that match the condition.
3. The result is `[12, 30, 18]`.

**Answer**:

```js
const nums = [12, 7, 30, 5, 18];
const evens = nums.filter((n) => n % 2 === 0);
console.log(evens);   // [12, 30, 18]
```
:::

:::quiz[🧠 Quiz 6-3]
**1. Which method should you use to multiply every element of an array by 2?**
- [x] `map`
- [ ] `filter`
- [ ] `forEach`

> Explanation: map transforms each element into a new value and returns a new array.

**2. What is the result of `[1, 2, 3, 4].filter((n) => n > 2)`?**
- [x] `[3, 4]`
- [ ] `[1, 2]`
- [ ] `[true, true]`

> Explanation: filter keeps the elements that satisfy n > 2, which are 3 and 4.

**3. What will `result` be in the program below?**

```js
const result = [1, 2, 3].map((n) => { n * 2 });
```
- [x] `[undefined, undefined, undefined]`
- [ ] `[2, 4, 6]`
- [ ] `[1, 2, 3]`

> Explanation: The arrow function has {} but no return, so every element returns undefined.

**4. What effect do `map` and `filter` have on the original array?**
- [x] They do not change the original array
- [ ] They change the original array directly
- [ ] They empty the original array

> Explanation: map and filter both return a new array; the original array stays as it was.
:::

## 6-4 reduce, find and sort

**reduce**: “shrinks” the whole array down to a single value, such as a total, a maximum, or an object.

```js
const nums = [1, 2, 3, 4, 5];
const sum = nums.reduce((acc, n) => acc + n, 0);
console.log(sum);   // 15
```

The first argument of `reduce` is a callback function `(accumulator, current element)`, and the second argument is the starting value of the accumulator.

```js
const cart = [
  { name: "Notebook", price: 45, count: 2 },
  { name: "Pencil", price: 10, count: 5 },
];
const total = cart.reduce((acc, item) => acc + item.price * item.count, 0);
console.log(total);   // 140
```

**find / findIndex**: find the first element that matches a condition (or its index).

```js
const users = [
  { id: 1, name: "Ming" },
  { id: 2, name: "Hua" },
];
const user = users.find((u) => u.id === 2);
console.log(user.name);   // Hua

const index = users.findIndex((u) => u.id === 2);
console.log(index);       // 1
```

**some / every**: check whether “at least one” or “all” of the elements match a condition.

```js
const scores = [80, 55, 90];
console.log(scores.some((s) => s < 60));   // true (at least one is below 60)
console.log(scores.every((s) => s >= 60)); // false (not all of them pass)
```

**sort**: sorting. Note that by default it “converts the elements to strings and compares them character by character”, which gets numbers in the wrong order:

```js
console.log([10, 2, 1].sort());              // [1, 10, 2] (dictionary order, not what you want)
console.log([10, 2, 1].sort((a, b) => a - b)); // [1, 2, 10] (smallest to largest)
console.log([10, 2, 1].sort((a, b) => b - a)); // [10, 2, 1] (largest to smallest)
```

Also, **destructuring assignment** lets you pull out several values at once:

```js
const [first, second, ...rest] = [10, 20, 30, 40];
console.log(first);   // 10
console.log(second);  // 20
console.log(rest);    // [30, 40]

const [x, y] = [1, 2];
console.log(x + y);   // 3
```

:::tip[💡 Tip]
`sort` changes the original array. If you want to keep the original order, copy it first and then sort: `const sorted = [...scores].sort((a, b) => a - b);`.
:::

:::warning[⚠️ Common mistake]
Remember to pass the second argument (the starting value) to `reduce`: if you leave it out, the first element is used as the starting value, and on an empty array it throws an error straight away. When summing, the starting value is usually `0`.
:::

:::example[📝 Example 1: Summing with reduce]
**Task**: Use `reduce` to work out the total of `[5, 10, 15, 20]`.

**Steps**:

1. The callback function is `(acc, n) => acc + n`.
2. The starting value is `0`.
3. The result is 50.

**Answer**:

```js
const nums = [5, 10, 15, 20];
const total = nums.reduce((acc, n) => acc + n, 0);
console.log(total);   // 50
```
:::

:::example[📝 Example 2: Sorting scores from highest to lowest]
**Task**: Sort `[72, 95, 88]` from highest to lowest without changing the original array.

**Steps**:

1. Copy it with `[...scores]`, or with `scores.slice()`.
2. The comparison function for `sort` is `(a, b) => b - a` for largest to smallest.
3. Print the sorted result and the original array.

**Answer**:

```js
const scores = [72, 95, 88];
const sorted = [...scores].sort((a, b) => b - a);
console.log(sorted);    // [95, 88, 72]
console.log(scores);    // [72, 95, 88]
```
:::

:::quiz[🧠 Quiz 6-4]
**1. What is the result of `[1, 2, 3, 4].reduce((acc, n) => acc + n, 0)`?**
- [x] `10`
- [ ] `4`
- [ ] `24`

> Explanation: reduce adds up 1 + 2 + 3 + 4 with a starting value of 0, so the result is 10.

**2. What is the result of `[10, 2, 1].sort()`?**
- [x] `[1, 10, 2]`
- [ ] `[1, 2, 10]`
- [ ] `[10, 2, 1]`

> Explanation: With no comparison function, sort converts the elements to strings before comparing them, so "10" comes before "2".

**3. Which method should you use to find the first element in an array that matches a condition?**
- [x] `find`
- [ ] `filter`
- [ ] `map`

> Explanation: find returns the first matching element; filter returns an array of all the matching elements.

**4. What is the result of `[80, 70, 60].every((s) => s >= 60)`?**
- [x] `true`
- [ ] `false`
- [ ] `[true, true, true]`

> Explanation: All three scores are 60 or more, so every returns true.
:::

:::try[🧪 Try it]
Type the following into the console and look at the result of chaining `filter` and `map`; then change it so that it keeps only the even numbers and squares them:

```js
const result = [1, 2, 3, 4, 5]
  .filter((n) => n > 2)
  .map((n) => n * 10);
console.log(result);
```
:::

:::challenge[🔥 Challenge]
Here is an array of student scores:
`const students = [{ name: "Ming", score: 82 }, { name: "Hua", score: 58 }, { name: "Mei", score: 91 }];`
Use `filter` and `map` to find “the names of the students who passed”, then use `reduce` to work out the average score.
:::

:::key[🔑 Key terms]
**Array**: an ordered list of values, created with square brackets `[]`. **Index**: the position number of an element, starting at 0. **length**: the length of an array. **push / pop**: add / remove an element at the end. **unshift / shift**: add / remove an element at the front. **slice**: take out a subarray (without changing the original array). **splice**: delete or insert elements (changes the original array). **join**: join the array elements into a string. **includes**: check whether an array contains a certain value. **forEach**: walk through each element without returning a new array. **map**: transform each element and return a new array. **filter**: filter by a condition and return a new array. **reduce**: shrink an array down to a single value. **find**: find the first element that matches a condition. **some / every**: check whether at least one / all of the elements match. **sort**: sort (numbers need a comparison function). **destructuring assignment**: use `const [a, b] = arr` to pull out several values at once. **spread operator**: `...arr` spreads an array out.
:::

:::exam[🏆 Chapter 6 test]
**1. With `const a = [5, 6, 7];`, what is `a[0]`?**
- [x] `5`
- [ ] `6`
- [ ] `7`

> Explanation: Indexes start at 0, so the first element is 5.

**2. Which property gives you the length of an array?**
- [x] `length`
- [ ] `size`
- [ ] `count`

> Explanation: JavaScript arrays use the length property to give their length.

**3. Which method do you use to add an element to the end of an array?**
- [x] `push`
- [ ] `pop`
- [ ] `shift`

> Explanation: push adds an element to the end and returns the new length.

**4. Which method “directly changes” the original array?**
- [x] `splice`
- [ ] `slice`
- [ ] `map`

> Explanation: splice modifies the original array directly; slice and map return a new array.

**5. What is the result of `[1, 2, 3].map((n) => n + 1)`?**
- [x] `[2, 3, 4]`
- [ ] `[1, 2, 3]`
- [ ] `4`

> Explanation: map adds 1 to each element and returns a new array of the same length.

**6. What is the result of `[1, 2, 3, 4, 5].filter((n) => n % 2 === 0)`?**
- [x] `[2, 4]`
- [ ] `[1, 3, 5]`
- [ ] `[true, true]`

> Explanation: filter keeps the even numbers 2 and 4.

**7. What is the result of `[1, 2, 3].reduce((acc, n) => acc + n, 0)`?**
- [x] `6`
- [ ] `3`
- [ ] `[1, 2, 3]`

> Explanation: 1 + 2 + 3 = 6.

**8. What is the result of `[1, 2, 10, 20].sort()`?**
- [x] `[1, 10, 2, 20]`
- [ ] `[1, 2, 10, 20]`
- [ ] `[20, 10, 2, 1]`

> Explanation: The default sort compares elements as strings, so "10" comes before "2".

**9. Which is the correct way to sort numbers from smallest to largest?**
- [x] `arr.sort((a, b) => a - b)`
- [ ] `arr.sort()`
- [ ] `arr.sort("asc")`

> Explanation: You have to supply the comparison function (a, b) => a - b to sort by numeric value.

**10. What is the result of `[10, 20, 30].find((n) => n > 15)`?**
- [x] `20`
- [ ] `[20, 30]`
- [ ] `1`

> Explanation: find returns the first element that matches the condition, which is 20.

**11. After `const [a, b] = [7, 8];`, what is `a + b`?**
- [x] `15`
- [ ] `78`
- [ ] `7`

> Explanation: Destructuring puts 7 into a and 8 into b, so adding them gives 15.

**12. What is the return value of `[1, 2, 3].forEach((n) => console.log(n))`?**
- [x] `undefined`
- [ ] `[1, 2, 3]`
- [ ] `3`

> Explanation: forEach only walks through the elements and does not return a new array, so its return value is undefined.
:::
