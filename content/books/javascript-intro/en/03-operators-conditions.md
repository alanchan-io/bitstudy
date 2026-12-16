---
title: 'Operators and conditionals'
order: 3
level: 2
minutes: 22
summary: 'Learn arithmetic, comparison and logical operators, use if / else to let a program choose different paths depending on conditions, and get to know switch, the ternary operator and truthiness.'
---

:::note[📌 Chapter overview]
A program cannot only “do things in order”; it also needs to “look at the situation and act”. This chapter uses operators for calculation and comparison, then uses `if`, `else`, `switch` and the ternary operator to let a program take different paths depending on different conditions.
:::

## 3-1 Arithmetic and assignment operators

JavaScript's arithmetic operators are much the same as in maths class:

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `+` | add | `7 + 2` | `9` |
| `-` | subtract | `7 - 2` | `5` |
| `*` | multiply | `7 * 2` | `14` |
| `/` | divide | `7 / 2` | `3.5` |
| `%` | remainder (modulo) | `7 % 2` | `1` |
| `**` | power | `2 ** 3` | `8` |

As in maths, operators have a **precedence**: `*`, `/` and `%` are calculated first, then `+` and `-`. When in doubt, add parentheses to make the order clear at a glance:

```js
console.log(2 + 3 * 4);        // 14
console.log((2 + 3) * 4);      // 20
```

An **assignment operator** stores the result on the right into the variable on the left. Besides `=`, there are shorthand forms:

```js
let score = 10;
score += 5;    // same as score = score + 5, becomes 15
score -= 3;    // same as score = score - 3, becomes 12
score *= 2;    // same as score = score * 2, becomes 24
console.log(score);   // 24
```

`++` and `--` add 1 to or subtract 1 from a variable:

```js
let count = 0;
count++;   // becomes 1
count++;   // becomes 2
count--;   // becomes 1
console.log(count);   // 1
```

A small reminder: `+` turns into “concatenation” when it meets a string, so make sure numbers really are numbers (Chapter 2 covered `Number()`).

:::tip[💡 Tip]
`%` can be used to test “odd or even” and “whether it divides exactly”: `n % 2 === 0` means n is even. This is useful when working out leap years, pagination and alternating switches.
:::

:::warning[⚠️ Common mistake]
Between numbers, `+` is addition, but as soon as one side is a string it becomes concatenation: `1 + "2"` is `"12"`, not `3`. Use `Number()` to convert to a number before calculating.
:::

:::example[📝 Example 1: Calculating an average]
**Task**: Xiaoming's three quiz scores are 80, 95 and 70. Work out the average and print it.

**Steps**:

1. Add the three scores first: `80 + 95 + 70` → 245.
2. Divide by 3 → about 81.666….
3. Show it to two decimal places: `Math.round()` or `toFixed(2)`, or just print the original value.

**Answer**:

```js
const average = (80 + 95 + 70) / 3;
console.log(average);            // 81.66666666666667
console.log(average.toFixed(2)); // "81.67"
```
:::

:::example[📝 Example 2: Odd or even]
**Task**: Is the number 17 odd or even? Use `%` to find out.

**Steps**:

1. An even number divided by 2 leaves a remainder of 0.
2. `17 % 2` equals 1 → not 0.
3. The remainder is not 0 → odd.

**Answer**:

```js
const n = 17;
console.log(n % 2 === 0 ? "even" : "odd");   // odd
```
:::

:::quiz[🧠 Quiz 3-1]
**1. What is the result of `7 % 3`?**
- [x] `1`
- [ ] `2`
- [ ] `2.33`

> Explanation: % takes the remainder: 7 divided by 3 is 2 remainder 1, so the result is 1.

**2. After `let x = 4; x += 3;`, what is `x`?**
- [x] `7`
- [ ] `43`
- [ ] `12`

> Explanation: `x += 3` is the same as `x = x + 3`, so 4 + 3 = 7.

**3. What is the result of `2 + 3 * 4`?**
- [x] `14`
- [ ] `20`
- [ ] `24`

> Explanation: Multiplication comes before addition: 3 × 4 = 12, then add 2 to get 14.

**4. What does `count++` do?**
- [x] Adds 1 to count
- [ ] Multiplies count by 2
- [ ] Sets count to 0

> Explanation: `++` is the increment operator; it means add 1.
:::

## 3-2 Comparison operators and truthiness

To make a program decide something, it first needs to be able to “compare”. The result of a comparison is always a boolean, `true` or `false`:

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `===` | strict equality (same value and same type) | `5 === 5` | `true` |
| `!==` | strict inequality | `5 !== "5"` | `true` |
| `>` | greater than | `8 > 5` | `true` |
| `<` | less than | `8 < 5` | `false` |
| `>=` | greater than or equal to | `5 >= 5` | `true` |
| `<=` | less than or equal to | `5 <= 4` | `false` |

JavaScript has two kinds of equality comparison: `===` (three equals signs) and `==` (two equals signs). `==` converts types before comparing, and its rules are complicated and easy to get wrong:

```js
console.log(5 == "5");     // true (converted automatically)
console.log(5 === "5");    // false (different types)
console.log(null == undefined);   // true
console.log(null === undefined);  // false
```

**Always use `===` and `!==`**; do not use `==` and `!=`.

### Truthy and falsy values

Where JavaScript needs to decide whether a “condition holds”, it converts any value into a boolean. The values that become `false` are called **falsy**, and there are only these few:

```js
false, 0, -0, 0n, "", null, undefined, NaN
```

Almost every other value is **truthy**. Note a few examples that are easy to misunderstand:

```js
console.log(Boolean(""));      // false (empty string)
console.log(Boolean("0"));     // true (a string with content)
console.log(Boolean([]));      // true (an empty array is true too)
console.log(Boolean({}));      // true (an empty object is true too)
```

:::tip[💡 Tip]
To test whether a string is empty, you can use `if (!str) { ... }`; but be careful that `"0"` is truthy. If the user is typing plain text, this is usually fine.
:::

:::warning[⚠️ Common mistake]
`NaN` is not equal to any value, including itself: `NaN === NaN` is `false`. To test whether something is `NaN`, use `Number.isNaN()`.
:::

:::example[📝 Example 1: Pass or fail]
**Task**: A score of 60 or above is a pass. Compare whether 58 is a pass.

**Steps**:

1. Use a comparison operator: `58 >= 60`.
2. 58 is not greater than or equal to 60 → the result is `false`.
3. Print the result.

**Answer**:

```js
console.log(58 >= 60);   // false
```
:::

:::example[📝 Example 2: Finding truthy and falsy values]
**Task**: Which of the following values are treated as `false`?

```js
0, "0", "", [], null
```

**Steps**:

1. `0` is falsy.
2. `"0"` is a string with content → truthy.
3. `""` is an empty string → falsy.
4. `[]` an empty array → truthy.
5. `null` → falsy.

**Answer**: `0`, `""` and `null` are treated as `false`.
:::

:::quiz[🧠 Quiz 3-2]
**1. What is the result of `5 === "5"`?**
- [x] `false`
- [ ] `true`
- [ ] An error occurs

> Explanation: === also compares types; a number and a string are different types, so it is false.

**2. Which of the following values is truthy?**
- [x] `"0"`
- [ ] `0`
- [ ] `""`

> Explanation: The string "0" has content, so it is truthy; the number 0 and the empty string are falsy.

**3. What is the result of `8 >= 8`?**
- [x] `true`
- [ ] `false`
- [ ] `8`

> Explanation: Greater than or equal to includes the case of equality, so 8 >= 8 is true.

**4. What is the correct way to test whether `x` is `NaN`?**
- [x] `Number.isNaN(x)`
- [ ] `x === NaN`
- [ ] `x == NaN`

> Explanation: NaN is not equal to any value (including itself); you must use Number.isNaN() to test it.
:::

## 3-3 if / else and logical operators

`if` is the most basic tool for making a program “look at the situation and act”:

```js
const score = 85;
if (score >= 60) {
  console.log("Pass");
}
```

After `if`, the parentheses hold the condition; only when the condition holds (is truthy) does the code inside the braces run. Add `else` and `else if`, and you can handle several cases:

```js
const score = 85;
if (score >= 90) {
  console.log("Excellent");
} else if (score >= 60) {
  console.log("Pass");
} else {
  console.log("Fail");
}
```

JavaScript checks conditions from top to bottom; as soon as it meets one that holds, it runs that branch and never looks at the `else if` and `else` after it.

### Logical operators

| Operator | Meaning | Example | Result |
| --- | --- | --- | --- |
| `&&` | and (both sides hold) | `age >= 18 && hasTicket` | true only when both sides are true |
| `\|\|` | or (either side holds) | `isWeekend \|\| isHoliday` | true if either side is true |
| `!` | not (the opposite) | `!isFull` | turns true into false |

```js
const age = 20;
const hasTicket = true;
if (age >= 18 && hasTicket) {
  console.log("Entry allowed");
}
```

The logical operators check from top to bottom and stop when the result is already settled (this is called **short-circuit evaluation**):

```js
const name = "";
const display = name || "Guest";
console.log(display);   // Guest (the empty string is falsy, so the value after it is used)
```

:::tip[💡 Tip]
When a condition is long, you can store it in a variable and test that, for example `const canVote = age >= 18 && hasId;` and then `if (canVote)`. This makes the code easier to read.
:::

:::warning[⚠️ Common mistake]
Writing `=` (assignment) instead of `===` (comparison) in an `if` condition: `if (score = 60)` stores 60 in `score`, and the condition is always true. Always use `===` when comparing.
:::

:::example[📝 Example 1: Grade levels]
**Task**: Given a score, print “Excellent” for 90 or above, “Pass” for 60 to 89, and “Fail” for under 60.

**Steps**:

1. Test the highest case first: `score >= 90`.
2. Then test `score >= 60`.
3. If neither matches, it is a fail.

**Answer**:

```js
const score = 75;
if (score >= 90) {
  console.log("Excellent");
} else if (score >= 60) {
  console.log("Pass");
} else {
  console.log("Fail");
}
// Pass
```
:::

:::example[📝 Example 2: Can you come in?]
**Task**: You must be at least 18 and hold a ticket to be admitted. Use logical operators to check the case `age = 20`, `hasTicket = true`.

**Steps**:

1. Both conditions must hold → use `&&`.
2. `age >= 18` is true and `hasTicket` is true → the whole thing is true.
3. Print “Entry allowed”.

**Answer**:

```js
const age = 20;
const hasTicket = true;
if (age >= 18 && hasTicket) {
  console.log("Entry allowed");
}
```
:::

:::quiz[🧠 Quiz 3-3]
**1. What is needed for the condition “`age >= 18 && hasTicket`” to hold?**
- [x] Both conditions hold
- [ ] Either one holds is enough
- [ ] Neither condition holds

> Explanation: && means “and”; the result is true only when both sides are true.

**2. What is the result of `!false`?**
- [x] `true`
- [ ] `false`
- [ ] `undefined`

> Explanation: ! means “not”: it turns true into false and false into true.

**3. In `if (x = 5)`, what does this condition mean?**
- [x] 5 is assigned to x, and the condition is always true
- [ ] It tests whether x equals 5
- [ ] It tests whether x is less than 5

> Explanation: A single equals sign is assignment, not comparison; comparisons use ===.

**4. What is the output of the program below?**

```js
const n = 3;
if (n > 5) {
  console.log("A");
} else if (n > 2) {
  console.log("B");
} else {
  console.log("C");
}
```
- [x] `B`
- [ ] `A`
- [ ] `C`

> Explanation: n > 5 is false; moving on, n > 2 is true, so it prints B.
:::

## 3-4 switch and the ternary operator

### switch: choosing between fixed options

When the condition is “which of these values does it equal”, `switch` is clearer than a long chain of `else if`:

```js
const day = 3;
switch (day) {
  case 1:
    console.log("Monday");
    break;
  case 2:
    console.log("Tuesday");
    break;
  case 3:
    console.log("Wednesday");
    break;
  default:
    console.log("Another day");
}
```

- `switch (day)` compares the value after each `case`.
- Once something matches, it runs the code below it until `break`.
- **Forgetting `break` makes it carry on into the next case** (called fall-through), which is usually not what you want.
- `default` marks what runs when no case matches (it can be left out).

### The ternary operator: a shorthand for two choices

`condition ? value when true : value when false`

```js
const age = 20;
const status = age >= 18 ? "adult" : "minor";
console.log(status);   // adult
```

It is the same as:

```js
let status;
if (age >= 18) {
  status = "adult";
} else {
  status = "minor";
}
```

The ternary operator suits a short either-or choice. If the situation is complex or you need to do several things, `if / else` is still clearer.

:::tip[💡 Tip]
Don't forget `break` for each case in `switch`. Only merge cases on purpose (without break) when several cases should share the same code, for example `case 1: case 7: console.log("Weekend"); break;`.
:::

:::warning[⚠️ Common mistake]
The ternary operator can only “work out one value”; you cannot put full statements other than `console.log` inside it. For complex logic, use `if / else`.
:::

:::example[📝 Example 1: Day of the week]
**Task**: Use `switch` to find out what day of the week `day = 6` is: 1 to 5 are weekdays, and 6 and 7 are the weekend.

**Steps**:

1. Set `const day = 6;`.
2. `case 1` to `case 5` print “Weekday”; remember `break` for each.
3. `case 6` and `case 7` share the same code to print “Weekend”.
4. `default` prints “Invalid day”.

**Answer**:

```js
const day = 6;
switch (day) {
  case 1:
  case 2:
  case 3:
  case 4:
  case 5:
    console.log("Weekday");
    break;
  case 6:
  case 7:
    console.log("Weekend");
    break;
  default:
    console.log("Invalid day");
}
// Weekend
```
:::

:::example[📝 Example 2: Ticket price]
**Task**: Tickets cost 150 yuan for children under 12 and 250 yuan otherwise. Use the ternary operator to work out the price for `age = 10`.

**Steps**:

1. The condition is `age < 12`.
2. If it holds, give `150`; if not, give `250`.
3. Store the result in `price` and print it.

**Answer**:

```js
const age = 10;
const price = age < 12 ? 150 : 250;
console.log(price);   // 150
```
:::

:::quiz[🧠 Quiz 3-4]
**1. After a `case` in `switch` has run, which keyword do you need to add to jump out?**
- [x] `break`
- [ ] `return`
- [ ] `default`

> Explanation: break ends the switch; without it, execution carries on into the following cases.

**2. In `const x = 5; const y = x > 3 ? "大" : "小";`, what is `y`?**
- [x] `"大"`
- [ ] `"小"`
- [ ] `true`

> Explanation: x > 3 holds, so the ternary operator takes "大", the value before the colon.

**3. When does `default` in `switch` run?**
- [x] When no case matches
- [ ] It always runs first
- [ ] Only when something is wrong

> Explanation: default is the fallback for “all other cases”; it runs when no case matches.

**4. Which of the following statements is correct?**
- [x] `switch` is better suited to comparing several fixed values
- [ ] `switch` can add and subtract decimals
- [ ] The ternary operator can replace every if

> Explanation: switch is clearer for choosing among a fixed set of options; the ternary operator suits a simple either-or choice.
:::

:::try[🧪 Try it]
In the console, try the check below and see what it prints, then change the numbers and watch what happens:

```js
const hour = 14;
if (hour < 12) {
  console.log("Good morning");
} else if (hour < 18) {
  console.log("Good afternoon");
} else {
  console.log("Good evening");
}
```
:::

:::challenge[🔥 Challenge]
Write a program that decides whether a year is a leap year: a year is a leap year if it is divisible by 4 and not by 100, or if it is divisible by 400. Use `%` and logical operators, and test the years 2024, 1900 and 2000.
:::

:::key[🔑 Key terms]
**Arithmetic operators**: `+`, `-`, `*`, `/`, `%`, `**`. **Remainder `%`**: what is left over from a division. **Assignment operators**: `=` and `+=`, `-=`, `*=`, `/=`. **Increment `++` / decrement `--`**: add 1 to or subtract 1 from a variable. **Comparison operators**: `===`, `!==`, `>`, `<`, `>=`, `<=`. **Strict equality `===`**: compares both type and value. **falsy**: a value treated as false (`false`, `0`, `""`, `null`, `undefined`, `NaN`). **truthy**: any other value, treated as true. **if / else**: choose which code to run based on a condition. **Logical operators**: `&&` (and), `||` (or), `!` (not). **Short-circuit evaluation**: when the left side already decides the result, the right side is not evaluated. **switch**: a test that compares against several fixed options. **Ternary operator**: `condition ? when true : when false`.
:::

:::exam[🏆 Chapter 3 test]
**1. What is the result of `10 % 4`?**
- [x] `2`
- [ ] `2.5`
- [ ] `0`

> Explanation: 10 divided by 4 is 2 remainder 2, and % takes the remainder, so the answer is 2.

**2. After `let x = 3; x *= 4;`, what is `x`?**
- [x] `12`
- [ ] `7`
- [ ] `34`

> Explanation: x *= 4 means x = x * 4; 3 × 4 = 12.

**3. Which of the following comparisons gives `true`?**
- [x] `5 !== "5"`
- [ ] `5 === "5"`
- [ ] `null === undefined`

> Explanation: The number 5 and the string "5" are different types, so comparing with !== gives true.

**4. Which of the following values is falsy?**
- [x] `""`
- [ ] `"false"`
- [ ] `" "`

> Explanation: The empty string is falsy; a string with content (including a space) is truthy.

**5. What is the result of `!true`?**
- [x] `false`
- [ ] `true`
- [ ] `null`

> Explanation: ! turns true into false.

**6. What does `age >= 18 || hasParent` mean?**
- [x] 18 or older, or accompanied by a parent — either one is enough
- [ ] Both must hold
- [ ] Neither may hold

> Explanation: || means “or”: the result is true if either side holds.

**7. In an if / else if / else structure, if the first condition holds, what happens to the conditions after it?**
- [x] They are not checked
- [ ] All of them are checked
- [ ] Only else is checked

> Explanation: The program checks from top to bottom; once it finds a branch that holds it runs it, and skips the branches after it.

**8. What happens if a `case` in switch has no `break` after it?**
- [x] It carries on and runs the next case too
- [ ] A syntax error appears
- [ ] The program ends immediately

> Explanation: Without break, fall-through happens and execution carries on downwards.

**9. `const a = 7; const b = a % 2 === 0 ? "偶數" : "奇數";` — what is `b`?**
- [x] `"奇數"`
- [ ] `"偶數"`
- [ ] `true`

> Explanation: 7 % 2 is 1, and `1 === 0` is false, so it takes the value after the colon.

**10. Which form “assigns 5 to x”?**
- [x] `x = 5`
- [ ] `x === 5`
- [ ] `x == 5`

> Explanation: A single equals sign `=` is assignment; `===` and `==` are both comparisons.

**11. In `const s = ""; const name = s || "訪客";`, what is `name`?**
- [x] `"訪客"`
- [ ] `""`
- [ ] `undefined`

> Explanation: An empty string is falsy, so || returns the string on the right.

**12. To test “a is greater than 0 and less than 10”, which is the correct way to write it?**
- [x] `a > 0 && a < 10`
- [ ] `a > 0 || a < 10`
- [ ] `a > 0 & a < 10`

> Explanation: Both conditions must hold, so use && (and).
:::
