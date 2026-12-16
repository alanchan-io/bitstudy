---
title: 'Functions: packaging up your code'
order: 5
level: 2
minutes: 24
summary: 'Learn to package reusable code with function declarations, function expressions and arrow functions, and understand the basics of parameters, return values, scope and closures.'
---

:::note[📌 Chapter overview]
When the same piece of code is needed several times, or when you want to break a big problem into small steps, a **function** is the best tool. This chapter covers three ways to write functions, advanced uses of parameters, and two important ideas: scope and closures.
:::

## 5-1 Function declarations: defining and calling

A function is a named piece of code: you pass in input (**parameters**) and get back output (a **return value**).

```js
function greet(name) {
  return "Hello, " + name + "!";
}

console.log(greet("Ming"));   // Hello, Ming!
console.log(greet("Hua"));   // Hello, Hua!
```

Let's take it apart:

- `function` is the keyword that says “I am defining a function”.
- `greet` is the name of the function.
- `(name)` is a **parameter**, which stands for the data passed in when the function is called.
- `return` hands the result back and ends the execution of the function.
- `greet("Ming")` **calls** the function, passing in `"Ming"`.

**A function without `return`** returns `undefined`:

```js
function sayHi(name) {
  console.log("Hello, " + name);
}
const result = sayHi("Ming");   // prints "Hello, Ming"
console.log(result);            // undefined
```

So “printing inside a function” and “returning a value” are two different things: the first only displays something, while the second lets later code use the result.

**A function can have several parameters**:

```js
function add(a, b) {
  return a + b;
}
console.log(add(3, 5));   // 8
```

Function declarations have a handy feature: **you can call them before they are defined** (because JavaScript “hoists” function declarations to the top before running the code):

```js
console.log(add(3, 5));   // 8

function add(a, b) {
  return a + b;
}
```

:::tip[💡 Tip]
Start function names with a verb (for example `calculateTotal`, `formatName`, `isValid`); then they read like a sentence and the code is easier to understand.
:::

:::warning[⚠️ Common mistake]
Without `return` you cannot get the result back: `function add(a, b) { a + b; }` returns `undefined`. To “hand out” the result, you must write `return`.
:::

:::example[📝 Example 1: A greeting function]
**Task**: Write a function `sayHello` that takes a name and returns “Hello, <name>”. Then call it with two names.

**Steps**:

1. Define the function with `function sayHello(name)`.
2. Build the string with a template literal and `return` it.
3. Call `sayHello("Ming")` and `sayHello("Hua")`.

**Answer**:

```js
function sayHello(name) {
  return `Hello, ${name}`;
}
console.log(sayHello("Ming"));   // Hello, Ming
console.log(sayHello("Hua"));    // Hello, Hua
```
:::

:::example[📝 Example 2: Calculating the area of a circle]
**Task**: Write a function `circleArea(r)` that returns the area of a circle with radius `r` (use 3.14 for π), and work out the area for radius 5.

**Steps**:

1. Define the function with the radius `r` as its parameter.
2. Return `3.14 * r * r`.
3. Call `circleArea(5)`.

**Answer**:

```js
function circleArea(r) {
  return 3.14 * r * r;
}
console.log(circleArea(5));   // 78.5
```
:::

:::quiz[🧠 Quiz 5-1]
**1. Which keyword is used inside a function to hand the result back?**
- [x] `return`
- [ ] `give`
- [ ] `console.log`

> Explanation: return hands the value back to where the function was called and ends the function.

**2. What is the return value of a function that has no `return`?**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> Explanation: When a function has no return, it returns undefined by default.

**3. What is the result of calling `add(2, 3)` on `function add(a, b) { return a + b; }`?**
- [x] `5`
- [ ] `23`
- [ ] `undefined`

> Explanation: 2 + 3 = 5; both parameters are numbers.

**4. Which of the following statements about function declarations is correct?**
- [x] You can call it before it is defined
- [ ] You can only call it after it is defined
- [ ] A function cannot have parameters

> Explanation: Function declarations are hoisted, so you can call them before they are defined.
:::

## 5-2 Function expressions and arrow functions

Besides `function greet() {}`, JavaScript has two other ways to write a function.

**Function expression**: store a function in a variable as a value.

```js
const greet = function (name) {
  return "Hello, " + name;
};
console.log(greet("Ming"));
```

**Arrow function**: the shorthand that has been the most common since ES6.

```js
const greet = (name) => {
  return "Hello, " + name;
};
```

If the function has only a single `return` statement, you can also leave out the braces and `return`:

```js
const add = (a, b) => a + b;
console.log(add(3, 4));   // 7
```

When there is only one parameter, the parentheses can be left out too:

```js
const double = n => n * 2;
console.log(double(7));   // 14
```

| Style | Example | Characteristics |
| --- | --- | --- |
| Function declaration | `function add(a, b) { return a + b; }` | Hoisted; can be called first |
| Function expression | `const add = function (a, b) { return a + b; };` | Can only be called after it is stored in a variable |
| Arrow function | `const add = (a, b) => a + b;` | The shortest; often used for callbacks |

**A function can be passed to another function as a value**; a function passed in this way is called a **callback function** (callback):

```js
function doTwice(action) {
  action();
  action();
}

doTwice(() => console.log("Hello"));
// Hello
// Hello
```

This feature is used everywhere in array methods (Chapter 6) and event handling (Chapter 9):

```js
const numbers = [1, 2, 3];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);   // [2, 4, 6]
```

:::tip[💡 Tip]
When an arrow function is a single-line expression, you don't need `{}` or `return`; but if you want to return an object, remember to wrap it in parentheses: `const make = () => ({ a: 1 });`.
:::

:::warning[⚠️ Common mistake]
Arrow functions do not have their own `this` (Chapter 7 will cover this). If a method of an object needs `this`, use an ordinary function, not an arrow function.
:::

:::example[📝 Example 1: Rewriting as an arrow function]
**Task**: Rewrite the function below as an arrow function:

```js
function square(n) {
  return n * n;
}
```

**Steps**:

1. Declare the function name with `const`: `const square =`.
2. Put the parameter in parentheses: `(n) =>`.
3. A single-line expression can leave out the braces and `return`.

**Answer**:

```js
const square = (n) => n * n;
console.log(square(6));   // 36
```
:::

:::example[📝 Example 2: Calculating the price with tax]
**Task**: Write an arrow function `withTax(price)` that returns the price plus 5% tax (rounded to the nearest whole number).

**Steps**:

1. Write it as an arrow function with `price` as the parameter.
2. The expression is `price * 1.05`.
3. Use `Math.round()` to round it.

**Answer**:

```js
const withTax = (price) => Math.round(price * 1.05);
console.log(withTax(100));   // 105
console.log(withTax(99));    // 104
```
:::

:::quiz[🧠 Quiz 5-2]
**1. What is the result of calling `double(5)` on the arrow function `const double = n => n * 2;`?**
- [x] `10`
- [ ] `5`
- [ ] `52`

> Explanation: The arrow function multiplies n by 2, so 5 × 2 = 10.

**2. What do you call a function that is passed to another function as a parameter?**
- [x] A callback function (callback)
- [ ] A nested function
- [ ] An arrow function

> Explanation: A function passed in as a parameter and called later is called a callback function.

**3. `const add = (a, b) => a + b;` — which of these is the brace version of the arrow function?**
- [x] `(a, b) => { return a + b; }`
- [ ] `(a, b) => { a + b }`
- [ ] `(a, b) => return a + b;`

> Explanation: With braces you must write return explicitly to get a return value.

**4. What is the main difference between a function expression and a function declaration?**
- [x] A function expression must first be stored in a variable before it can be called
- [ ] A function expression cannot have parameters
- [ ] A function expression cannot have a return

> Explanation: A function expression is a value, so it must first be assigned to a variable; a function declaration is hoisted.
:::

## 5-3 Advanced uses of parameters: defaults, rest parameters and spread

**Default parameters**: if no argument is passed when the function is called, the default value is used.

```js
function greet(name = "guest") {
  return `Hello, ${name}`;
}
console.log(greet());        // Hello, guest
console.log(greet("Ming"));  // Hello, Ming
```

**Rest parameter**: use `...` to collect the “extra” parameters into an array.

```js
function sumAll(...numbers) {
  let total = 0;
  for (const n of numbers) {
    total += n;
  }
  return total;
}
console.log(sumAll(1, 2, 3));       // 6
console.log(sumAll(10, 20, 30, 40)); // 100
```

**Spread**: when calling a function, “unpack” an array into individual parameters.

```js
const values = [3, 1, 4];
console.log(Math.max(...values));   // 4
```

The spread operator can also be used with arrays to create a new array:

```js
const a = [1, 2];
const b = [...a, 3, 4];
console.log(b);   // [1, 2, 3, 4]
```

| Use | Where it goes | What it does |
| --- | --- | --- |
| Rest parameter `...nums` | In the parameter list of a function definition | Collects several parameters into an array |
| Spread `...arr` | When calling a function or creating an array | Unpacks an array into individual values |

:::tip[💡 Tip]
A default parameter only takes effect when a value is “missing” or `undefined` is passed; passing `null` or `0` does not use the default. `greet(0)` gives `Hello, 0`.
:::

:::warning[⚠️ Common mistake]
The rest parameter must always come last in the parameter list: `function f(...rest, last)` is a syntax error; write `function f(first, ...rest)` instead.
:::

:::example[📝 Example 1: A greeting with a default value]
**Task**: Write a function `hello(name = "classmate")` that uses the name if one is given, and says “classmate” if not.

**Steps**:

1. Add `= "classmate"` after the parameter to set the default value.
2. Return the greeting with a template literal.
3. Call `hello()` and `hello("Mei")` and look at the results.

**Answer**:

```js
function hello(name = "classmate") {
  return `Hello, ${name}`;
}
console.log(hello());        // Hello, classmate
console.log(hello("Mei"));   // Hello, Mei
```
:::

:::example[📝 Example 2: Finding the largest value in an array]
**Task**: Use the spread operator and `Math.max()` to find the largest value in `[8, 3, 12, 5]`.

**Steps**:

1. `Math.max` receives individual numbers, not an array.
2. Use `...` to spread the array into numbers and pass them in: `Math.max(...arr)`.
3. The result is 12.

**Answer**:

```js
const arr = [8, 3, 12, 5];
console.log(Math.max(...arr));   // 12
```
:::

:::quiz[🧠 Quiz 5-3]
**1. For `function f(a = 10) { return a; }`, what is the result of calling `f()`?**
- [x] `10`
- [ ] `undefined`
- [ ] `0`

> Explanation: When no argument is passed, the default value of 10 is used.

**2. What is the rest parameter `...numbers` inside the function?**
- [x] An array
- [ ] A number
- [ ] A string

> Explanation: The rest parameter collects several parameters into one array.

**3. What is the result of `Math.max(...[2, 9, 4])`?**
- [x] `9`
- [ ] `NaN`
- [ ] `[2, 9, 4]`

> Explanation: After spreading it is the same as Math.max(2, 9, 4), which gives 9.

**4. Which of the following is correct about the position of the rest parameter?**
- [x] `function f(first, ...rest) {}`
- [ ] `function f(...rest, last) {}`
- [ ] `function f(...a, ...b) {}`

> Explanation: The rest parameter must come last, and a function can have only one.
:::

## 5-4 Scope and closures

**Scope** means “where a variable can be used”.

```js
let globalVar = "I am a global variable";

function show() {
  let localVar = "I am a local variable";
  console.log(globalVar);   // can read the global variable
  console.log(localVar);    // can read its own local variable
}

show();
console.log(localVar);   // ReferenceError: localVar is not defined
```

- **Global variable**: declared outside all functions, readable throughout the whole program.
- **Local variable**: declared inside a function, readable only inside that function.

Variables declared with `let` and `const` also have **block scope**: a variable declared inside `{ }` cannot be seen once you leave the braces.

```js
if (true) {
  let x = 10;
}
console.log(x);   // ReferenceError: x is not defined
```

A **closure** is the “binding” formed by a function together with the variables it remembers. An inner function can read and write the variables of an outer function, even after the outer function has finished running:

```js
function makeCounter() {
  let count = 0;
  return function () {
    count++;
    return count;
  };
}

const counter = makeCounter();
console.log(counter());   // 1
console.log(counter());   // 2
console.log(counter());   // 3
```

After `makeCounter()` finishes, the local variable `count` “should” disappear, but because the inner function is still using it, JavaScript keeps it alive — that is why `counter()` remembers the previous count each time it is called. This is a closure.

Closures have many uses: creating private variables, building counters, and caching. For now, just understand this example; you will come to appreciate it more as you go on.

:::tip[💡 Tip]
Each time the same outer function runs, it creates a fresh set of closures. In `const a = makeCounter(); const b = makeCounter();`, `a` and `b` each have their own `count` and do not affect each other.
:::

:::warning[⚠️ Common mistake]
When you declare a counter variable with `var` in a loop and create functions inside the loop, all the functions share the same `var`, so they all end up pointing at the last value. Using `let` avoids this problem: each round's `let` is a new binding.
:::

:::example[📝 Example 1: Reading scope]
**Task**: What will the program below print?

```js
let x = "outer";
function test() {
  let x = "inner";
  console.log(x);
}
test();
console.log(x);
```

**Steps**:

1. Inside the function `test`, `console.log(x)` first looks for the nearest local variable → prints “inner”.
2. After the function ends, the `console.log(x)` outside reads the global `x` → prints “outer”.
3. The `let x` inside the function exists only inside the function and does not affect the outside.

**Answer**: It prints “inner” and then “outer”.
:::

:::example[📝 Example 2: Building a counter with a closure]
**Task**: Write a `makeCounter(start)` function that takes a starting value and returns a function that adds 1 every time it is called.

**Steps**:

1. Inside `makeCounter`, declare `let n = start;`.
2. Return a function whose body is `n++; return n;`.
3. Call `const c = makeCounter(10);`, then call `c()` three times in a row.

**Answer**:

```js
function makeCounter(start) {
  let n = start;
  return function () {
    n++;
    return n;
  };
}
const c = makeCounter(10);
console.log(c());   // 11
console.log(c());   // 12
```
:::

:::quiz[🧠 Quiz 5-4]
**1. Can a variable declared with `let` inside a function be used outside the function?**
- [x] No, it can only be used inside that function
- [ ] Yes, it can be read throughout the whole program
- [ ] Only numbers can be used

> Explanation: let and const have block scope, so once you leave the block where they were declared they cannot be read.

**2. In general, what is a variable declared outside a function called?**
- [x] A global variable
- [ ] A local variable
- [ ] A default parameter

> Explanation: A variable declared outside all functions is a global variable and can be read everywhere.

**3. What does a closure let an inner function remember?**
- [x] The variables of the outer function
- [ ] The size of the computer screen
- [ ] The URL of a website

> Explanation: A closure keeps the inner function's reference to the outer variables, even after the outer function has finished long ago.

**4. In `const a = makeCounter(); const b = makeCounter();`, do the counts of `a` and `b` affect each other?**
- [x] No, each has its own count
- [ ] Yes, they share the same count
- [ ] Every call resets them to zero

> Explanation: Every call to makeCounter creates new variables and a new closure, independent of each other.
:::

:::try[🧪 Try it]
Type the program below into the console and watch the result of `console.log`; then move `let x` outside the `if` and see whether `console.log(x)` still runs:

```js
if (true) {
  let x = 10;
  console.log(x);   // 10
}
```
:::

:::challenge[🔥 Challenge]
Write a function `createMultiplier(factor)` that returns an arrow function which multiplies the number it receives by `factor`. For example, `const triple = createMultiplier(3); triple(7)` should give `21`. Hint: this is a closure.
:::

:::key[🔑 Key terms]
**Function**: a named piece of code that can be called repeatedly. **Function declaration**: defined with the `function` keyword; it is hoisted. **Parameter**: the variable a function receives when it is defined. **Argument**: the value passed in when a function is called. **Return value**: the result a function hands back with `return`. **Function expression**: storing a function in a variable. **Arrow function**: the shorthand form `() => {}`. **Callback function**: a function passed to another function as a parameter. **Default parameter**: the value used when none is given at the call. **Rest parameter**: `...args` collects several parameters into an array. **Spread operator**: `...arr` unpacks an array into individual values. **Scope**: the range in which a variable can be used. **Global variable**: declared outside functions and readable everywhere. **Local variable**: declared inside a function and readable only there. **Closure**: the mechanism by which an inner function remembers outer variables.
:::

:::exam[🏆 Chapter 5 test]
**1. Which keyword does a function use to hand the result back to where it was called?**
- [x] `return`
- [ ] `console.log`
- [ ] `yield`

> Explanation: return returns the result and ends the execution of the function.

**2. What is the return value of a function with no `return`?**
- [x] `undefined`
- [ ] `0`
- [ ] `null`

> Explanation: A function with no return value returns undefined by default.

**3. What is the result of calling `f(4, 5)` on `const f = (a, b) => a * b;`?**
- [x] `20`
- [ ] `9`
- [ ] `45`

> Explanation: The arrow function's expression is a * b, and 4 × 5 = 20.

**4. Which of the following can be “called before it is defined”?**
- [x] A function declaration `function f() {}`
- [ ] A function expression `const f = function () {};`
- [ ] An arrow function `const f = () => {};`

> Explanation: Function declarations are hoisted to the top of their scope, so they can be called first.

**5. `function greet(name = "訪客") { return name; }` — what do you get from calling `greet()`?**
- [x] `"訪客"`
- [ ] `undefined`
- [ ] `null`

> Explanation: When no argument is passed, the default value is used.

**6. What type do the parameters of the rest parameter `function sum(...nums)` become?**
- [x] An array
- [ ] A string
- [ ] A number

> Explanation: The rest parameter is collected into an array, which you can walk through with for...of.

**7. What is the result of `Math.max(...[4, 9, 2])`?**
- [x] `9`
- [ ] `4`
- [ ] `NaN`

> Explanation: The spread operator unpacks the array into 4, 9, 2 and passes them to Math.max, giving 9.

**8. What happens to a variable declared with `let` inside a function once you leave the function?**
- [x] It cannot be accessed; a ReferenceError occurs
- [ ] It becomes a global variable
- [ ] It automatically becomes 0

> Explanation: A local variable exists only inside the function's block and cannot be read from outside.

**9. What does closure mean?**
- [x] An inner function keeps a reference to an outer variable
- [ ] A function inside a function cannot run
- [ ] Adding two strings together

> Explanation: A closure lets an inner function remember and use the variables of an outer function, even after the outer one has ended.

**10. What does the program below print?**

```js
function make() {
  let n = 0;
  return () => ++n;
}
const f = make();
f();
console.log(f());
```
- [x] `2`
- [ ] `1`
- [ ] `0`

> Explanation: The first call to f() makes n become 1 (nothing is printed); after the second call n becomes 2 and is returned.

**11. What is a callback function (callback)?**
- [x] A function passed as a parameter into another function and called later
- [ ] A function that cannot contain variables
- [ ] A function that must be written as an arrow function

> Explanation: A callback function is a function passed to another function and later called by it.

**12. What is the problem with the arrow function `const add = (a, b) => { a + b; };`?**
- [x] It is missing `return`, so calling it gives undefined
- [ ] It cannot have two parameters
- [ ] Its parameters cannot be numbers

> Explanation: An arrow function with braces does not return automatically; you must write return.
:::
