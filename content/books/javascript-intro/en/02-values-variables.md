---
title: 'Values, types and variables'
order: 2
level: 2
minutes: 22
summary: 'Meet the basic types of JavaScript (numbers, strings, booleans, undefined and null), declare variables with let and const, and learn template literals and type conversion.'
---

:::note[📌 Chapter overview]
A program's job is to “process data”. This chapter introduces the data types JavaScript uses most, shows you how to put data into a **variable** with `let` and `const`, then how to combine text with template literals, and finally how to convert one type into another.
:::

## 2-1 Values and types: numbers, strings and booleans

In JavaScript, every piece of data has a **type**. A type tells us the “nature” of a value: whether it can be used in arithmetic, whether it can be joined onto other text, and whether it is true or false. The most common types are:

| Type | Description | Example |
| --- | --- | --- |
| **number** | Integers and decimals are both numbers | `42`, `3.14`, `-7` |
| **string** | Text, written inside quotes | `"Hello"`, `'hello'` |
| **boolean** | Only two values: true or false | `true`, `false` |
| **undefined** | “No value yet” | `undefined` |
| **null** | “Deliberately set to no value” | `null` |
| **object** | Compound data such as objects and arrays (Chapters 6 and 7) | `{ name: "Ming" }` |

JavaScript makes no distinction between an “integer type” and a “decimal type”: both are `number`:

```js
console.log(42);      // 42
console.log(3.14);    // 3.14
console.log(1 + 2);   // 3
console.log(10 / 4);  // 2.5
```

Numbers have two special values: `Infinity` (infinity, for example when you divide by 0) and `NaN` (Not a Number — a number that means “not a number”):

```js
console.log(1 / 0);       // Infinity
console.log("abc" * 2);   // NaN (a string cannot be multiplied by a number)
```

`NaN` has one special property: it is not equal to any value (including itself), so use `Number.isNaN()` to test for it:

```js
console.log(NaN === NaN);          // false
console.log(Number.isNaN(NaN));    // true
```

The booleans `true` and `false` usually come from comparisons: for example, the result of `10 > 3` is `true` (Chapter 3 explains this in detail).

`undefined` and `null` both mean “no value”, but they mean different things: `undefined` is “the system has not given it a value yet” (for example, a variable that was declared but not assigned), while `null` is “we deliberately set it to have no value”. As a beginner, just remember: **when you see `undefined`, a value was usually forgotten; when you see `null`, someone usually set it on purpose.**

Types can be checked with `typeof`:

```js
console.log(typeof 42);         // number
console.log(typeof "Hello");    // string
console.log(typeof true);       // boolean
console.log(typeof undefined);  // undefined
```

:::tip[💡 Tip]
The result of `typeof` is a string (for example `"number"`), so when you compare, both sides need quotes: `typeof 42 === "number"`.
:::

:::warning[⚠️ Common mistake]
`typeof null` returns `"object"`. This is a special quirk left over from the early days of JavaScript; it is not a mistake on your part. To test for `null`, use `value === null`.
:::

:::example[📝 Example 1: Finding the type]
**Task**: What type is each of the four values below? (Look with `typeof`.)

```js
99
"99"
true
undefined
```

**Steps**:

1. `99` has no quotes → a number, `number`.
2. `"99"` has quotes → text, `string`.
3. `true` → a boolean, `boolean`.
4. `undefined` → the type is `undefined`.

**Answer**: `number`, `string`, `boolean`, `undefined`.
:::

:::example[📝 Example 2: The difference between numbers and strings]
**Task**: Which line works out `3`? Which line joins the two values together?

```js
console.log(1 + 2);
console.log("1" + 2);
```

**Steps**:

1. In `1 + 2`, both sides are numbers → addition → `3`.
2. In `"1" + 2`, the left side is a string → `+` becomes “joining” → `"12"`.
3. The rule: as soon as one side of `+` is a string, the two sides are joined into a string.

**Answer**: `1 + 2` gives `3`; `"1" + 2` gives `12`.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is the type of `"42"`?**
- [x] string
- [ ] number
- [ ] boolean

> Explanation: With quotes it is text; `typeof "42"` is `"string"`.

**2. In JavaScript, what is the result of `10 / 4`?**
- [x] `2.5`
- [ ] `2` (it keeps only the whole number)
- [ ] It causes an error

> Explanation: JavaScript numbers include decimals, so 10 / 4 gives 2.5.

**3. Which of the following values means “deliberately set to have no value”?**
- [x] `null`
- [ ] `true`
- [ ] `0`

> Explanation: null is a deliberate “no value”; undefined means the system has not given a value yet.

**4. What is the result of `typeof "hello"`?**
- [x] `"string"`
- [ ] `"hello"`
- [ ] `"text"`

> Explanation: `typeof` returns the name of the type. The type name of a string is `"string"`.
:::

## 2-2 Variables: storing data with let and const

Printing a number with `console.log(42)` every time is inconvenient, and there is no way to keep the value and use it again. A **variable** is a named storage location: you can store a value in it and take it out later by its name.

```js
let score = 90;
console.log(score);   // 90
score = 95;           // assign a new value
console.log(score);   // 95
```

This line, `let score = 90;`, does three things:

1. It declares a variable with `let`; the name is `score`.
2. `=` is the **assignment operator** (it stores the value on the right in the left side).
3. It stores the number `90` in `score`.

JavaScript has two common ways of declaring a variable:

| Keyword | Can it be reassigned? | When to use it |
| --- | --- | --- |
| `const` | No | **Use it by default**; the value does not change |
| `let` | Yes | When you need to reassign |
| `var` | Yes | An older form; avoid it in new code |

```js
const appName = "BitStudy";
console.log(appName);   // BitStudy

let count = 0;
count = count + 1;      // now 1
console.log(count);     // 1
```

If you assign a new value to a `const`, you get `TypeError: Assignment to constant variable.`:

```js
const pi = 3.14;
pi = 3.14159;   // TypeError: Assignment to constant variable.
```

**Naming rules**: a variable name is made up of English letters, digits, the underscore `_` and the dollar sign `$`. It cannot start with a digit, and it cannot be a reserved word (such as `let`, `const` or `if`). JavaScript is case-sensitive: `score` and `Score` are two different variables. By convention, variables use **camelCase** (a lowercase first letter, with each following word starting with a capital letter), for example `totalPrice` and `userName`.

```js
let userName = "Ming";
let totalPrice = 120;
console.log(userName, totalPrice);   // Ming 120
```

A variable that is declared but not given a value has the value `undefined`:

```js
let message;
console.log(message);   // undefined
message = "Found it";
console.log(message);   // Found it
```

:::tip[💡 Tip]
When you are not sure whether to use `const` or `let`, write `const` first. When you find that you really do need to change the value, change it to `let`. This avoids accidentally changing data that should not be changed.
:::

:::warning[⚠️ Common mistake]
A variable name cannot start with a digit: `let 1stPlace = "Ming";` causes a syntax error. Rewrite it as `let firstPlace = "Ming";` and it works.
:::

:::example[📝 Example 1: Declaring and changing a value]
**Task**: Declare a variable to hold “a wallet balance of 500 yuan”, update it after spending 120 yuan, and print how much money is left.

**Steps**:

1. The amount changes → declare it with `let`: `let money = 500;`.
2. Spend 120 yuan → `money = money - 120;` (it becomes 380).
3. Print it with `console.log(money);`.

**Answer**:

```js
let money = 500;
money = money - 120;
console.log(money);   // 380
```
:::

:::example[📝 Example 2: Finding the error]
**Task**: What is wrong with the program below?

```js
const total = 100;
total = 200;
console.log(total);
```

**Steps**:

1. The first line declares the variable with `const`.
2. The second line assigns a new value to `total`.
3. A value declared with `const` cannot be reassigned, so a `TypeError` appears.

**Answer**: If the value needs to be changed, use `let` instead; if the value never changes, delete the second line.
:::

:::quiz[🧠 Quiz 2-2]
**1. A variable declared with which keyword cannot be given a new value?**
- [x] `const`
- [ ] `let`
- [ ] `var`

> Explanation: const is short for constant: once declared, a variable cannot be given a new value.

**2. Which line is a valid variable name?**
- [x] `let totalScore = 0;`
- [ ] `let 2ndScore = 0;`
- [ ] `let my-score = 0;`

> Explanation: A variable name cannot begin with a digit and cannot contain a hyphen; `totalScore` follows the camelCase rule.

**3. What does `let x; console.log(x);` display?**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> Explanation: A variable that has been declared but not yet given a value has the value undefined.

**4. What happens if you assign a new value to a `const`?**
- [x] A `TypeError` appears
- [ ] The value is changed to the new one
- [ ] The program simply skips that line

> Explanation: A variable declared with const cannot be reassigned; a TypeError is thrown when the code runs.
:::

## 2-3 Template literals: combining text and variables

Often you need to put data into a sentence, for example “Ming, you scored 90 points”. JavaScript has two ways to write this.

**The first way: joining strings with `+`**

```js
const name = "Ming";
const score = 90;
console.log(name + " scored " + score + " points");
// Ming scored 90 points
```

When joining with `+` it is easy to miss a space, and the quotes keep opening and closing, so a long sentence becomes hard to read.

**The second way: template literals**

Wrap the whole sentence in a **backtick** `` ` `` (top left of the keyboard, to the left of the number 1), and put variables inside `${}`:

```js
const name = "Ming";
const score = 90;
console.log(`${name} scored ${score} points`);
// Ming scored 90 points
```

This lets you put in not only variables but also expressions:

```js
const price = 60;
const amount = 3;
console.log(`Total ${price * amount} yuan`);
// Total 180 yuan
```

Template literals have two more advantages:

1. **They can span lines**: just press Enter for a new line, with no need to add `\n`.
2. **Quotes do not need escaping**: single quotes or double quotes inside the sentence need no special treatment.

```js
console.log(`First line
second line`);
```

:::tip[💡 Tip]
Backticks and single quotes are different keys on the keyboard: on the keyboard commonly used in Taiwan, the backtick is below `Esc` and to the left of the number 1. If you cannot type it, use `+` to join strings instead.
:::

:::warning[⚠️ Common mistake]
Inside `${}` in a template literal, only something written without quotes is a variable; if you write `${"name"}`, what is printed is the text `name`, not the value of the variable.
:::

:::example[📝 Example 1: A greeting]
**Task**: Use a template literal to output “Good morning, Hua! Welcome to JavaScript class.”

**Steps**:

1. Wrap the whole sentence in backticks.
2. Put the name you need into `${}`.
3. Write the rest of the text just as it is.

**Answer**:

```js
const name = "Hua";
console.log(`Good morning, ${name}! Welcome to JavaScript class.`);
```
:::

:::example[📝 Example 2: Working out the total price]
**Task**: One notebook costs 45 yuan, and Ming bought 4. Use a template literal to print “4 notebooks cost 180 yuan in total”.

**Steps**:

1. Store the unit price and the quantity in variables: `const price = 45; const count = 4;`.
2. Use the expression `${price * count}` for the total.
3. Write the rest of the text just as it is (watch the unit and the comma).

**Answer**:

```js
const price = 45;
const count = 4;
console.log(`${count} notebooks cost ${price * count} yuan in total`);
// 4 notebooks cost 180 yuan in total
```
:::

:::quiz[🧠 Quiz 2-3]
**1. Which symbol do you use to wrap a whole piece of text as a template literal?**
- [x] Backtick `` ` ``
- [ ] Braces `{}`
- [ ] Square brackets `[]`

> Explanation: A template literal wraps the whole piece of text in backticks.

**2. Which of the following lines correctly prints “Hello, Ming”?**
- [x] `` console.log(`Hello, ${name}`); ``
- [ ] `console.log("Hello, {name}");`
- [ ] `` console.log("Hello, $(name)"); ``

> Explanation: A template literal needs backticks plus ${} for variable interpolation.

**3. What is the output of `const a = 3; console.log(\`${a + 2}\`);`?**
- [x] `5`
- [ ] `a + 2`
- [ ] `${a + 2}`

> Explanation: An expression can go inside ${}; 3 + 2 is worked out first and then put into the sentence.

**4. Which statement about template literals is correct?**
- [x] They can be written across several lines
- [ ] They can only be used with numbers
- [ ] They cannot contain variables

> Explanation: Template literals can include line breaks, and they can also insert variables and expressions.
:::

## 2-4 Type conversion

Sometimes the type of a piece of data is not what you need: for example, what a user types into an input box is often the string `"20"`, but we want to use it for addition. This is when you need **type conversion**.

**Converting to a number**: `Number()`, `parseInt()`, `parseFloat()`

```js
console.log(Number("42"));       // 42
console.log(Number("3.14"));     // 3.14
console.log(Number("abc"));      // NaN (cannot be converted)
console.log(parseInt("42px"));   // 42 (takes the integer at the start)
console.log(parseFloat("3.5kg")); // 3.5
```

**Converting to a string**: `String()` or a template literal

```js
console.log(String(42));      // "42"
console.log(`${42}`);         // "42"
```

**Converting to a boolean**: `Boolean()`

```js
console.log(Boolean(1));        // true
console.log(Boolean(0));        // false
console.log(Boolean(""));       // false (empty string)
console.log(Boolean("hello"));  // true
```

**Automatic conversion (implicit conversion)**: JavaScript sometimes converts types by itself, and this is often a source of errors:

```js
console.log("5" + 2);     // "52" (string concatenation)
console.log("5" - 2);     // 3 (the minus sign turns the string into a number)
console.log("5" == 5);    // true (== does type conversion; not recommended)
console.log("5" === 5);   // false (=== compares type and value; recommended)
```

`===` (three equals signs) is called **strict equality**: it does not convert types automatically when comparing. You should use `===` on almost every occasion, not `==`.

:::tip[💡 Tip]
When you are not sure whether a value is a number or a string, you can check it with `typeof`; `Number("abc")` gives `NaN`, and you can use `Number.isNaN()` to tell whether the conversion succeeded.
:::

:::warning[⚠️ Common mistake]
`+"5"` can also turn a string into a number, but it is hard to read; use `Number("5")` instead. Also, `parseInt("08:30")` gives `8` (it stops when it reaches the colon); to parse a time, split the string first (Chapter 8).
:::

:::example[📝 Example 1: Adding up numbers from input]
**Task**: Two values entered by a user are the strings `"12"` and `"8"`. Work out their sum and print it.

**Steps**:

1. Adding the strings directly gives `"128"`, not the sum.
2. First use `Number()` to turn both strings into numbers.
3. Then add them and print the result.

**Answer**:

```js
const a = Number("12");
const b = Number("8");
console.log(a + b);   // 20
```
:::

:::example[📝 Example 2: Is it a valid number?]
**Task**: Use a program to check whether `"abc"`, once converted to a number, is a valid number.

**Steps**:

1. Use `Number("abc")` to get `NaN`.
2. `NaN` cannot be compared directly with `===`.
3. Use `Number.isNaN()` to test it; you get `true` (the conversion failed).

**Answer**:

```js
const value = Number("abc");
console.log(Number.isNaN(value));   // true
```
:::

:::quiz[🧠 Quiz 2-4]
**1. What is the result of `Number("12")`?**
- [x] The number `12`
- [ ] The string `"12"`
- [ ] `NaN`

> Explanation: Number() turns a string that looks like a number into the number type.

**2. What is the result of `"5" + 2`?**
- [x] `"52"`
- [ ] `7`
- [ ] `NaN`

> Explanation: As soon as one side of + is a string, the two sides are joined into a string.

**3. Which form is “stricter” and does not convert types automatically?**
- [x] `===`
- [ ] `==`
- [ ] `=`

> Explanation: === compares both value and type, and does not perform type conversion.

**4. What is the result of `parseInt("42px")`?**
- [x] `42`
- [ ] `NaN`
- [ ] `"42px"`

> Explanation: parseInt reads an integer from the start of the string and stops at the first non-digit, so it gives 42.
:::

:::try[🧪 Try it]
Type the lines below into the console one after another, and watch the `typeof` and the output of each value:

1. `typeof 42`
2. `typeof "42"`
3. `Number("42") + 1`
4. `"42" + 1`
:::

:::challenge[🔥 Challenge]
Write a small calculator: declare `const price = 80;` and `const count = 3;`, and use a template literal to print “3 items at 80 yuan each, 240 yuan in total”. Then try changing `count` to the string `"3"`, see what the total becomes, and explain why.
:::

:::key[🔑 Key terms]
**type**: the kind of a value, for example number, string or boolean. **number**: a number, including integers and decimals. **string**: text, written inside quotes. **boolean**: true or false, `true` or `false`. **undefined**: declared but with no value yet. **null**: a deliberately set “no value”. **NaN**: a special number meaning “not a number”, tested with `Number.isNaN()`. **typeof**: gets the type name of a value. **variable**: a named storage location. **let**: declares a variable that can be reassigned. **const**: declares a variable that cannot be reassigned. **assignment operator `=`**: stores the value on the right in the variable on the left. **template literal**: text wrapped in backticks, in which `${}` can insert a variable. **type conversion**: changing a value from one type to another, for example with `Number()`, `String()` or `Boolean()`. **strict equality `===`**: a comparison operator that compares both value and type.
:::

:::exam[🏆 Chapter 2 test]
**1. What is the result of `typeof "hello"`?**
- [x] `"string"`
- [ ] `"hello"`
- [ ] `"word"`

> Explanation: typeof returns the type name; the type of a string is "string".

**2. Which of the following is a boolean value?**
- [x] `true`
- [ ] `"true"`
- [ ] `1`

> Explanation: true and false without quotes are booleans; add quotes and they become strings.

**3. Which kind of variable declaration allows the value to be reassigned?**
- [x] `let`
- [ ] `const`
- [ ] None of the above

> Explanation: A variable declared with let can be reassigned; const cannot.

**4. What does `let n; console.log(n);` print?**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> Explanation: A variable that is declared but not assigned a value is undefined.

**5. When declaring a variable, which of the following names is valid?**
- [x] `userName`
- [ ] `user-name`
- [ ] `1user`

> Explanation: A variable name cannot contain a hyphen and cannot begin with a digit.

**6. What is the output of `` const x = 5; console.log(`x is ${x}`); ``?**
- [x] `x is 5`
- [ ] `x is ${x}`
- [ ] `x is x`

> Explanation: ${x} is replaced by the value of the variable, so the output is “x is 5”.

**7. What is the result of `"3" + 4`?**
- [x] `"34"`
- [ ] `7`
- [ ] `NaN`

> Explanation: As soon as one side of + is a string, the two sides are joined, giving "34".

**8. What is the result of `Number("abc")`?**
- [x] `NaN`
- [ ] `0`
- [ ] `"abc"`

> Explanation: When a value cannot be converted to a number, Number() returns NaN.

**9. Which method should you use to test whether a value is `NaN`?**
- [x] `Number.isNaN(value)`
- [ ] `value === NaN`
- [ ] `typeof value === "NaN"`

> Explanation: NaN is not equal to any value (including itself), so use Number.isNaN() to test for it.

**10. What is the result of `"5" === 5`?**
- [x] `false`
- [ ] `true`
- [ ] It causes an error

> Explanation: === compares types; a string and a number are different types, so the result is false.

**11. Which keyword can declare a “constant that does not change”?**
- [x] `const`
- [ ] `let`
- [ ] `var`

> Explanation: A variable declared with const cannot be reassigned.

**12. What is the result of `parseInt("42px")`?**
- [x] `42`
- [ ] `NaN`
- [ ] `"42"`

> Explanation: parseInt reads an integer from the start and stops at the first non-digit character.
:::
