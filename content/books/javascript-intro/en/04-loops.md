---
title: 'Loops: doing the same thing again and again'
order: 4
level: 2
minutes: 20
summary: 'Use for, while and for...of to make a program repeat, learn to control the flow with break and continue, and get to know common loop patterns such as accumulating, counting and searching.'
---

:::note[📌 Chapter overview]
One of the things computers do best is the same task over and over again. In this chapter you will learn the three loops `for`, `while` and `for...of`, work with `break` and `continue`, and meet the most common patterns: “accumulating”, “counting” and “finding the maximum”.
:::

## 4-1 for loops

To print the numbers 1 to 5 on the screen, you could write five lines of `console.log`:

```js
console.log(1);
console.log(2);
console.log(3);
console.log(4);
console.log(5);
```

But what if you want to print up to 1000? That is when you need a **loop**. The `for` loop is the most commonly used loop in JavaScript:

```js
for (let i = 1; i <= 5; i++) {
  console.log(i);
}
```

The line `for (let i = 1; i <= 5; i++)` has three parts, separated by semicolons:

| Part | Syntax | What it does | When it runs |
| --- | --- | --- | --- |
| Initialisation | `let i = 1` | Creates the counter variable `i` | Once, before the loop starts |
| Condition | `i <= 5` | Keeps going only while it is true | Checked at the start of each round |
| Update | `i++` | Adds 1 to `i` after each round | At the end of each round |

The order of execution is: initialise → check the condition → run the code inside the braces → update → check the condition again → … until the condition is no longer true, and then the loop ends.

**Starting from 0** is also very common: `for (let i = 0; i < 5; i++)` runs 5 times, with `i` taking the values 0, 1, 2, 3, 4 in turn. This style is especially common when walking through an array (Chapter 6).

```js
let sum = 0;
for (let i = 1; i <= 10; i++) {
  sum += i;          // add i to sum on each round
}
console.log(sum);    // 55
```

The code above is the **accumulate** pattern: first prepare a variable `sum = 0`, add each value to it inside the loop, and when the loop ends you have the total.

:::tip[💡 Tip]
Declare the counter variable of a `for` loop with `let` (for example `for (let i = 0; ...)`), not `const`, because `i` is updated on every round.
:::

:::warning[⚠️ Common mistake]
“Repeat 5 times” uses `i < 5` (0 to 4), not `i <= 5` (1 to 5). One extra equals sign makes the count one off; this kind of mistake is called an **off-by-one error**.
:::

:::example[📝 Example 1: Countdown]
**Task**: Use a `for` loop to count down from 5 to 1, then print “Liftoff!”.

**Steps**:

1. Start at 5: `let i = 5`.
2. The condition is `i >= 1`, so each round counts down: `i--`.
3. After the loop ends, print “Liftoff!”.

**Answer**:

```js
for (let i = 5; i >= 1; i--) {
  console.log(i);
}
console.log("Liftoff!");
```
:::

:::example[📝 Example 2: The sum from 1 to 100]
**Task**: Work out the total of 1 + 2 + 3 and so on up to 100.

**Steps**:

1. Prepare an accumulator variable, `let sum = 0;`.
2. Let `i` run from 1 to 100, adding `sum += i` on every round.
3. After the loop ends, print `sum`.

**Answer**:

```js
let sum = 0;
for (let i = 1; i <= 100; i++) {
  sum += i;
}
console.log(sum);   // 5050
```
:::

:::quiz[🧠 Quiz 4-1]
**1. How many times does the body of `for (let i = 0; i < 3; i++)` run?**
- [x] 3 times
- [ ] 2 times
- [ ] 4 times

> Explanation: i is 0, 1, 2 in turn, running once each for a total of 3 times; when i becomes 3 the condition is no longer true and the loop ends.

**2. In `for (let i = 1; i <= 5; i++)`, what does the `i++` part do?**
- [x] Adds 1 to i after each round
- [ ] Sets i to 0 before the loop starts
- [ ] Checks whether i is less than 5

> Explanation: The three parts inside the for parentheses are, in order, initialisation, condition and update; i++ is the update that runs at the end of each round.

**3. What is the final value of `sum` in the program below?**

```js
let sum = 0;
for (let i = 1; i <= 4; i++) {
  sum += i;
}
```
- [x] `10`
- [ ] `4`
- [ ] `6`

> Explanation: 1 + 2 + 3 + 4 = 10.

**4. Which of the following for loops correctly “repeats 5 times”?**
- [x] `for (let i = 0; i < 5; i++)`
- [ ] `for (let i = 1; i < 5; i++)`
- [ ] `for (let i = 0; i <= 5; i++)`

> Explanation: i runs from 0 to 4, which is 5 times in all, so the condition i < 5 is correct.
:::

## 4-2 while and do...while loops

When you only find out as you go how many times you need to repeat, a `while` loop feels more natural than a `for` loop. Its syntax is:

```js
let i = 1;
while (i <= 5) {
  console.log(i);
  i++;
}
```

A `while` loop has only a condition — no initialisation and no update; you write those two things yourself, outside and inside the loop. As long as the condition is truthy it keeps repeating, until the condition is no longer true.

For example: “A bank deposit of 1000 yuan earns 2% interest a year. After how many years will it exceed 1500 yuan?”

```js
let money = 1000;
let years = 0;
while (money <= 1500) {
  money = money * 1.02;
  years++;
}
console.log(`It takes ${years} years; the amount becomes ${money.toFixed(0)} yuan`);
```

`do...while` is very similar to `while`, but **the condition is checked at the end of the loop**, so the body always runs at least once:

```js
let n = 10;
do {
  console.log(n);
  n++;
} while (n < 5);
// prints 10 once, because the body runs before the condition is checked
```

:::tip[💡 Tip]
When you use `while`, remember to move the condition “towards the end” inside the loop (for example with `i++`). If you forget, the loop will never stop.
:::

:::warning[⚠️ Common mistake]
If you accidentally write an **infinite loop** (a condition that is always true), the browser tab freezes. You can press “Stop” on the console's tab or close the tab. When writing `while`, think it through first: when will the condition become false?
:::

:::example[📝 Example 1: Counting the digits]
**Task**: Given the positive integer 12345, use a `while` loop to work out how many digits it has.

**Steps**:

1. Prepare a counter, `let count = 0;`.
2. Each division by 10 removes one digit: `n = Math.floor(n / 10)`.
3. Keep going while `n` is greater than 0, adding `count++` each time.

**Answer**:

```js
let n = 12345;
let count = 0;
while (n > 0) {
  n = Math.floor(n / 10);
  count++;
}
console.log(count);   // 5
```
:::

:::example[📝 Example 2: At least once]
**Task**: What does the program below print?

```js
let x = 100;
do {
  console.log("Run once");
  x++;
} while (x < 50);
```

**Steps**:

1. A `do...while` runs the code inside the braces once first.
2. Only then does it check the condition `x < 50`: by now x is 101, so the condition is not true.
3. So the body runs just once and the loop ends.

**Answer**: It prints “Run once” once.
:::

:::quiz[🧠 Quiz 4-2]
**1. Does a `while` loop check the condition first, or run the body first?**
- [x] Checks the condition first, and runs only if it is true
- [ ] Runs the body first, then checks the condition
- [ ] Does both at the same time

> Explanation: A while loop checks the condition at the start of every round; it is do...while that runs the body first and checks afterwards.

**2. What is the biggest difference between `do...while` and `while`?**
- [x] The body of do...while runs at least once
- [ ] do...while has no condition
- [ ] while cannot be used with numbers

> Explanation: do...while checks the condition at the very end of the loop, so the body runs at least once.

**3. How does the loop below run?**

```js
let i = 0;
while (i < 3) {
  console.log(i);
  i++;
}
```
- [x] Prints 0, 1, 2 in order
- [ ] Repeats 0 for ever
- [ ] Prints 1, 2, 3 in order

> Explanation: i starts at 0 and goes up by 1 each time; after printing 2, i becomes 3, the condition is no longer true and the loop ends.

**4. When writing a `while` loop, what happens if you forget to update the condition variable?**
- [x] It may become an infinite loop
- [ ] The program updates it for you automatically
- [ ] The condition automatically becomes false

> Explanation: If the condition variable never changes, the condition stays true for ever and the loop never stops.
:::

## 4-3 for...of, break and continue

When you walk through every element of a collection (an array or a string, for example), `for...of` is the most natural choice:

```js
const fruits = ["apple", "banana", "orange"];
for (const fruit of fruits) {
  console.log(fruit);
}
// apple
// banana
// orange
```

On each round, `for...of` puts the next element into `fruit`, going through the whole array in order. It can also walk through every character of a string:

```js
for (const ch of "JavaScript") {
  console.log(ch);
}
```

**If you want to walk through the keys of an object**, use `for...in` (Chapter 7 explains this in detail):

```js
const person = { name: "Ming", age: 20 };
for (const key in person) {
  console.log(key);   // name, age (in order)
}
```

### break and continue

- `break`: immediately **leaves** the whole loop.
- `continue`: **skips the rest of the code in this round** and goes straight to the next round.

```js
for (let i = 1; i <= 5; i++) {
  if (i === 3) {
    continue;      // skip 3
  }
  console.log(i);  // 1, 2, 4, 5
}
```

```js
for (let i = 1; i <= 5; i++) {
  if (i === 3) {
    break;         // stop the whole loop when it reaches 3
  }
  console.log(i);  // 1, 2
}
```

### Nested loops

A loop can contain another loop; this is called a **nested loop**. For example, printing the multiplication table:

```js
for (let i = 2; i <= 3; i++) {
  for (let j = 1; j <= 3; j++) {
    console.log(`${i} x ${j} = ${i * j}`);
  }
}
```

For each round of the outer loop, the inner loop runs a full round. 2 × 1 to 2 × 3, then 3 × 1 to 3 × 3.

:::tip[💡 Tip]
When you want the current index (which position you are at) with `for...of`, you can use `for (const [index, item] of fruits.entries())`. The index starts at 0.
:::

:::warning[⚠️ Common mistake]
Declare the variable of a `for...of` loop with `const` (or `let`), for example `for (const x of list)`. If you write `for (x of list)` without declaring it, strict mode reports an error.
:::

:::example[📝 Example 1: Sum and average of an array]
**Task**: Given the array `[80, 95, 70, 90]`, use `for...of` to work out the total and the average.

**Steps**:

1. Prepare `let sum = 0;`.
2. Use `for...of` to go through each score and add it to `sum`.
3. The average is `sum / scores.length`.

**Answer**:

```js
const scores = [80, 95, 70, 90];
let sum = 0;
for (const score of scores) {
  sum += score;
}
console.log(sum);                  // 335
console.log(sum / scores.length);  // 83.75
```
:::

:::example[📝 Example 2: Find the first even number]
**Task**: In `[3, 7, 8, 10]`, find the first even number and print it; stop searching as soon as you find it.

**Steps**:

1. Use `for...of` to look at each number one by one.
2. `n % 2 === 0` means an even number.
3. When you find one, print it and use `break` to end the loop.

**Answer**:

```js
const numbers = [3, 7, 8, 10];
for (const n of numbers) {
  if (n % 2 === 0) {
    console.log(`The first even number is ${n}`);   // 8
    break;
  }
}
```
:::

:::quiz[🧠 Quiz 4-3]
**1. When `for...of` is used to walk through an array, what does the variable represent?**
- [x] The array element for the current round
- [ ] The index of the element
- [ ] The length of the array

> Explanation: for...of puts the next element into the variable on each round, so what you get is the element itself.

**2. What does `continue` do?**
- [x] Skips the rest of this round and goes on to the next one
- [ ] Ends the whole loop
- [ ] Restarts the loop

> Explanation: continue skips only the current round; it is break that leaves the whole loop.

**3. What does `break` do?**
- [x] Ends the whole loop immediately
- [ ] Skips this round
- [ ] Pauses for a moment and then continues

> Explanation: When break is reached the loop ends at once and no further rounds run.

**4. How many numbers does the program below print?**

```js
for (let i = 1; i <= 5; i++) {
  if (i === 4) break;
  console.log(i);
}
```
- [x] 3 (1, 2, 3)
- [ ] 4 (1, 2, 3, 4)
- [ ] 5

> Explanation: When i equals 4, break ends the loop, so only 1, 2, 3 are printed.
:::

## 4-4 Common loop patterns

Once you know the syntax, what matters more is recognising the **common ways of thinking**. The three below turn up in almost every program:

**1. Accumulate**: add up every value.

```js
let total = 0;
for (const n of [10, 20, 30]) {
  total += n;
}
console.log(total);   // 60
```

**2. Count**: count how many items meet a condition.

```js
const scores = [55, 80, 92, 40, 76];
let passed = 0;
for (const score of scores) {
  if (score >= 60) {
    passed++;
  }
}
console.log(passed);   // 3
```

**3. Find the maximum / minimum**: assume the first value is the maximum, then compare one by one.

```js
const scores = [55, 80, 92, 40, 76];
let max = scores[0];
for (const score of scores) {
  if (score > max) {
    max = score;
  }
}
console.log(max);   // 92
```

Modern JavaScript also has array methods such as `map`, `filter` and `reduce` (Chapter 6) that can make many loops shorter; but get comfortable with `for` and `for...of` first, so that you can understand what other people are doing.

:::tip[💡 Tip]
When finding the maximum, `let max = -Infinity;` is also common; but it assumes the list contains only numbers. If the list might be empty, it is safer to start from the first value and check the length.
:::

:::warning[⚠️ Common mistake]
The first element of an array has index 0 and the last has index `arr.length - 1`. Using `for (let i = 0; i <= arr.length; i++)` runs one extra time and reads `undefined`; the condition should be `i < arr.length`.
:::

:::example[📝 Example 1: How many passed?]
**Task**: In the score array `[55, 80, 92, 40, 76]`, how many people scored 60 or more?

**Steps**:

1. Prepare a counter, `let passed = 0;`.
2. Check `score >= 60` one by one.
3. When it matches, `passed++`; print the result at the end.

**Answer**:

```js
const scores = [55, 80, 92, 40, 76];
let passed = 0;
for (const score of scores) {
  if (score >= 60) {
    passed++;
  }
}
console.log(passed);   // 3
```
:::

:::example[📝 Example 2: FizzBuzz]
**Task**: Print the numbers 1 to 15. For multiples of 3 print “Fizz”, for multiples of 5 print “Buzz”, for multiples of both 3 and 5 print “FizzBuzz”, and otherwise print the number itself.

**Steps**:

1. Go from 1 to 15.
2. Check multiples of both 3 and 5 first (`i % 15 === 0`).
3. Then check multiples of 3 and multiples of 5 separately.
4. If neither applies, print the number.

**Answer**:

```js
for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) {
    console.log("FizzBuzz");
  } else if (i % 3 === 0) {
    console.log("Fizz");
  } else if (i % 5 === 0) {
    console.log("Buzz");
  } else {
    console.log(i);
  }
}
```
:::

:::quiz[🧠 Quiz 4-4]
**1. Which of the following is the “count” pattern?**
- [x] Prepare a counter and add 1 whenever the condition is met
- [ ] Add up every value
- [ ] Find the maximum

> Explanation: The counting pattern prepares a counter variable and does += 1 or ++ whenever the condition is true.

**2. When finding the maximum, what do you assume first?**
- [x] Assume the first element is the maximum
- [ ] Assume the maximum is 0
- [ ] Assume the maximum is -100

> Explanation: Take the first element as the current maximum and update it by comparing one by one; this works for any numbers, negative ones included.

**3. The array has length 5. What is the problem with the loop below?**

```js
for (let i = 0; i <= 5; i++) {
  console.log(arr[i]);
}
```
- [x] It runs one extra time and prints undefined
- [ ] It runs one time too few
- [ ] There is no problem

> Explanation: The valid indexes are 0 to 4; i <= 5 runs as far as i = 5, and reading arr[5] gives undefined.

**4. For a loop that “adds up every value in an array”, what should the starting value be?**
- [x] `let total = 0;`
- [ ] `let total = 1;`
- [ ] `let total;`

> Explanation: Accumulating should start from 0 so that the total is not affected.
:::

:::try[🧪 Try it]
Run the program below in the console and see what it prints; then change `i++` to `i += 2` and observe the difference.

```js
for (let i = 1; i <= 10; i++) {
  console.log(i);
}
```
:::

:::challenge[🔥 Challenge]
Write a program that prints all the numbers from 1 to 100 that are “multiples of 3 but not divisible by 5”, and counts how many there are in total. Hint: use `for` with `if` and a counter, without using `filter`.
:::

:::key[🔑 Key terms]
**Loop**: a structure that makes a program repeat a block of code. **for loop**: a loop with three parts — initialisation, condition and update. **Initialisation**: the setup that runs once before the loop starts. **Condition**: the test checked at the start of each round. **Update**: the step that runs at the end of each round. **while loop**: a loop with only a condition, checked before each round. **do...while**: a loop that runs the body first and checks the condition at the end. **for...of**: a loop that walks through the elements of an array or string one by one. **for...in**: a loop that walks through the keys of an object. **break**: ends the whole loop at once. **continue**: skips the rest of this round. **Nested loop**: a loop inside another loop. **Accumulate**: the pattern of adding each value into a total. **Count**: the pattern of counting the items that meet a condition. **Off-by-one error**: an error where the count or index is out by one.
:::

:::exam[🏆 Chapter 4 test]
**1. How many times does the body of `for (let i = 1; i <= 3; i++)` run?**
- [x] 3 times
- [ ] 2 times
- [ ] 4 times

> Explanation: i is 1, 2, 3 in turn, running once each, for 3 times in total.

**2. Which of the following is the “update” part of a for loop?**
- [x] `i++`
- [ ] `let i = 0`
- [ ] `i < 5`

> Explanation: The third part inside the for parentheses is the update that runs at the end of each round; i++ is that update.

**3. What is `s` after `let s = 0; for (let i = 1; i <= 5; i++) s += i;`?**
- [x] `15`
- [ ] `5`
- [ ] `10`

> Explanation: 1 + 2 + 3 + 4 + 5 = 15.

**4. What is the difference between while and do...while?**
- [x] do...while runs at least once
- [ ] while runs at least once
- [ ] They are exactly the same

> Explanation: do...while runs the body before checking the condition, so the body runs at least once.

**5. What does `continue` make the program do?**
- [x] Skip the rest of this round and go on to the next
- [ ] End the whole loop
- [ ] Reset the counter

> Explanation: continue affects only the current round; it does not end the whole loop.

**6. What does `break` make the program do?**
- [x] End the loop immediately
- [ ] Pause for one second
- [ ] Go back to the start of the loop

> Explanation: break immediately jumps out of the current loop.

**7. When `for...of` walks through `["a", "b"]`, what do you get in order?**
- [x] "a", then "b"
- [ ] 0, then 1
- [ ] 2

> Explanation: for...of gives you the element values, which are "a" and "b" in order.

**8. What is the output of the program below?**

```js
let total = 0;
for (const n of [2, 4, 6]) {
  total += n;
}
console.log(total);
```
- [x] `12`
- [ ] `6`
- [ ] `246`

> Explanation: 2 + 4 + 6 = 12.

**9. Which structure is the best fit for printing the multiplication table?**
- [x] A nested loop
- [ ] A single if
- [ ] switch

> Explanation: The outer loop controls one number and the inner loop the other, so a nested loop is the right choice.

**10. The array has length 4. When walking through the indexes, what should the range of i be?**
- [x] 0 to 3
- [ ] 1 to 4
- [ ] 0 to 4

> Explanation: Array indexes start at 0; an array of length 4 has the indexes 0, 1, 2, 3.

**11. To “find the largest number in an array”, what is the starting value usually set to?**
- [x] The first element of the array
- [ ] Always 100
- [ ] Always 0

> Explanation: Using the first element as the starting point is the safest choice, and it is correct for negative numbers too.

**12. Which of the following programs becomes an infinite loop?**
- [x] `let i = 0; while (i < 5) { console.log(i); }`
- [ ] `for (let i = 0; i < 5; i++) { console.log(i); }`
- [ ] `for (const x of [1, 2]) { console.log(x); }`

> Explanation: The condition variable i in the while loop never changes, so the condition stays true for ever and the loop never stops.
:::
