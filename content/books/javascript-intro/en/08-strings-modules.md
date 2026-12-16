---
title: 'Strings, regular expressions and modules'
order: 8
level: 2
minutes: 22
summary: 'Learn common string methods and the basics of regular expressions, understand import / export modules, and handle errors gracefully with try / catch.'
---

:::note[📌 Chapter overview]
Text data turns up in almost every program. This chapter starts with the common string methods, then introduces regular expressions, which can “match text patterns”, then splits a program into files (modules), and finally shows how to use `try` / `catch` to handle situations that might go wrong.
:::

## 8-1 Common string methods

Strings (string) are immutable: no string method changes the original string; each one returns a new string.

```js
const text = "  Hello, JavaScript!  ";

console.log(text.length);            // 23 (including the spaces at both ends)
console.log(text.trim());            // "Hello, JavaScript!" (leading and trailing whitespace removed)
console.log(text.trim().toUpperCase()); // "HELLO, JAVASCRIPT!"
console.log(text.trim().toLowerCase()); // "hello, javascript!"
```

Here are the common string methods:

| Method | What it does | Example |
| --- | --- | --- |
| `length` | the length of the string | `"abc".length` → 3 |
| `trim()` | removes leading and trailing whitespace | `"  hi  ".trim()` → `"hi"` |
| `toUpperCase()` | converts to uppercase | `"hi".toUpperCase()` → `"HI"` |
| `toLowerCase()` | converts to lowercase | `"HI".toLowerCase()` → `"hi"` |
| `includes(s)` | whether it contains a piece of text | `"hello".includes("ell")` → true |
| `startsWith(s)` / `endsWith(s)` | whether it starts / ends with a piece of text | `"hello".startsWith("he")` → true |
| `indexOf(s)` | position of the first occurrence (-1 if not found) | `"hello".indexOf("l")` → 2 |
| `slice(a, b)` | takes out a piece of text | `"hello".slice(1, 4)` → `"ell"` |
| `split(sep)` | splits into an array at the separator | `"a,b".split(",")` → `["a", "b"]` |
| `replace(a, b)` | replaces the first match | `"a-a".replace("a", "b")` → `"b-a"` |
| `replaceAll(a, b)` | replaces every match | `"a-a".replaceAll("a", "b")` → `"b-b"` |
| `repeat(n)` | repeats n times | `"ha".repeat(3)` → `"hahaha"` |
| `padStart(n, s)` | pads the front with a character up to length n | `"7".padStart(3, "0")` → `"007"` |

```js
const fruits = "apple,banana,orange";
const list = fruits.split(",");
console.log(list);            // ['apple', 'banana', 'orange']
console.log(list.join(", ")); // apple, banana, orange

const line = "user: Ming";
console.log(line.startsWith("user:"));   // true
console.log(line.replace("Ming", "Hua")); // user: Hua
```

You can also read characters by index:

```js
const word = "JavaScript";
console.log(word[0]);     // J
console.log(word.at(-1)); // t (the last character)
```

:::tip[💡 Tip]
When handling user input, `trim()` first and then compare; that way extra spaces will not wrongly make two values count as different. For example `name.trim() === "Ming"`.
:::

:::warning[⚠️ Common mistake]
Strings are immutable: `str.toUpperCase();` on its own does not change `str`. Write `str = str.toUpperCase();` or use the returned value.
:::

:::example[📝 Example 1: Cleaning up input]
**Task**: A user enters `"  Ming  "`. Remove the whitespace, convert it to lowercase, store it in a variable and print it.

**Steps**:

1. First use `trim()` to remove the leading and trailing whitespace.
2. Then use `toLowerCase()`.
3. Because the method returns a new value, store it back in the variable.

**Answer**:

```js
let name = "  Ming  ";
name = name.trim().toLowerCase();
console.log(name);   // ming
```
:::

:::example[📝 Example 2: Splitting out a date]
**Task**: The string `"2026-12-16"` is separated by `-`. Use `split` to take out the year, month and day.

**Steps**:

1. Use `split("-")` to split it into an array.
2. Use indexes 0, 1 and 2 to get each part.
3. Print the result.

**Answer**:

```js
const date = "2026-12-16";
const [year, month, day] = date.split("-");
console.log(year, month, day);   // 2026 12 16
```
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the result of `"  hello  ".trim()`?**
- [x] `"hello"`
- [ ] `"  hello"`
- [ ] `"hello  "`

> Explanation: trim() removes the whitespace at the beginning and end of the string.

**2. What is the result of `"a,b,c".split(",")`?**
- [x] `["a", "b", "c"]`
- [ ] `"a b c"`
- [ ] `["a,b,c"]`

> Explanation: split() cuts at the given separator and returns an array.

**3. What is the result of `"hello".indexOf("z")`?**
- [x] `-1`
- [ ] `0`
- [ ] `undefined`

> Explanation: indexOf returns -1 when it cannot find the value.

**4. What is the result of `"7".padStart(3, "0")`?**
- [x] `"007"`
- [ ] `"700"`
- [ ] `"0"`

> Explanation: padStart pads the front of the string with the given character until the length is 3.
:::

## 8-2 Introduction to regular expressions

A **regular expression** (regular expression, for short regex) is a syntax for describing “text patterns”. You can use it to check whether a string fits a certain format, or to find and replace the parts that match.

Wrap the pattern in two forward slashes:

```js
const pattern = /^[0-9]+$/;
console.log(pattern.test("12345"));   // true
console.log(pattern.test("12a45"));   // false
```

`/^[0-9]+$/` means: “the whole string is digits, and there is at least one”.

Here are the common symbols:

| Symbol | Meaning | Example |
| --- | --- | --- |
| `.` | any single character | `a.c` matches abc, a1c |
| `\d` | one digit (0–9) | `\d\d` matches 12 |
| `\w` | a letter, digit or underscore | `\w+` matches hello |
| `\s` | a whitespace character | `a\sb` matches `a b` |
| `+` | the previous item appears 1 or more times | `\d+` matches 123 |
| `*` | the previous item appears 0 or more times | `ab*` matches a, ab, abbb |
| `?` | the previous item appears 0 or 1 times | `a?b` matches b, ab |
| `{3}` / `{2,4}` | an exact count / a range of repeats | `\d{4}` matches 2026 |
| `^` / `$` | start / end of the string | `^A` means “starts with A” |
| `[abc]` | any one of the characters in the brackets | `[aeiou]` matches a vowel |
| `[^abc]` | any character other than those in the brackets | `[^0-9]` means “not a digit” |
| `\|` | or | `cat\|dog` matches cat or dog |
| `i` flag | case-insensitive | `/hello/i` |

A few practical examples:

```js
// check whether it is a 4-digit number
console.log(/^\d{4}$/.test("2026"));   // true
console.log(/^\d{4}$/.test("26"));     // false

// check the basic format of an email
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
console.log(emailPattern.test("mei@example.com"));   // true
console.log(emailPattern.test("mei@example"));       // false

// replace every digit
console.log("a1b2c3".replace(/\d/g, "#"));   // a#b#c#
```

The `g` flag means “global”: find every match, not just the first one. Both `replace` and `replaceAll` can take a regular expression; `match`, meanwhile, pulls out the matching content:

```js
const text = "Phone: 0912-345-678";
const numbers = text.match(/\d+/g);
console.log(numbers);   // ['0912', '345', '678']
```

:::tip[💡 Tip]
You do not need to memorise regular expressions; start by using them for “format checks”: digits `/^\d+$/`, letters and digits `/^[A-Za-z0-9]+$/`, email `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`. You can also test straight away in the browser console with `pattern.test("string")`.
:::

:::warning[⚠️ Common mistake]
Regular expressions that are too loose or too strict are both common. For example, using `/^\d+$/` to check a phone number will reject numbers written with `-`. When what you need is a “format check” rather than “perfect validation”, start from a simple, readable pattern.
:::

:::example[📝 Example 1: Checking for digits]
**Task**: Decide whether `"12a"` and `"1234"` are “all digits”.

**Steps**:

1. Use `^\d+$` to mean “the whole string is digits, at least one”.
2. `"12a"` contains an a → `false`.
3. `"1234"` is all digits → `true`.

**Answer**:

```js
const isDigits = /^\d+$/;
console.log(isDigits.test("12a"));    // false
console.log(isDigits.test("1234"));   // true
```
:::

:::example[📝 Example 2: Turning spaces into commas]
**Task**: The string `"apple banana orange"` is separated by spaces; change it so it is separated by commas.

**Steps**:

1. Use the regular expression `/\s+/`, which matches “one or more whitespace characters”.
2. Use `replace` to replace them with `","`.
3. The result is `"apple,banana,orange"`.

**Answer**:

```js
const text = "apple banana orange";
console.log(text.replace(/\s+/g, ","));   // apple,banana,orange
```
:::

:::quiz[🧠 Quiz 8-2]
**1. What does the regular expression `/^\d+$/` mean?**
- [x] The whole string is digits, at least one
- [ ] The string contains a licence plate format
- [ ] It is enough to start with a digit

> Explanation: ^ is the start, $ is the end, and \d+ is one or more digits, so the whole string must be digits.

**2. What is the result of `/abc/.test("xabcy")`?**
- [x] `true`
- [ ] `false`
- [ ] `"abc"`

> Explanation: Without ^ and $, it matches as long as the string contains abc.

**3. What is the result of `"a1b2".replace(/\d/g, "#")`?**
- [x] `"a#b#"`
- [ ] `"a#b2"`
- [ ] `"a1b2"`

> Explanation: The g flag means global, so every digit is replaced with #.

**4. Which symbol stands for “one digit”?**
- [x] `\d`
- [ ] `\w`
- [ ] `\s`

> Explanation: \d means a digit 0–9; \w is a letter, digit or underscore, and \s is whitespace.
:::

## 8-3 Modules: import and export

As programs get bigger, keeping everything in one file becomes hard to maintain. **Modules** (module) let us split a program into several files: use `export` to “export” the functions and variables you want to share, and `import` to “import” them.

First create a file `math.js`:

```js
// math.js
export function add(a, b) {
  return a + b;
}

export const PI = 3.14;
```

Use them in another file, `main.js`:

```js
// main.js
import { add, PI } from "./math.js";

console.log(add(2, 3));   // 5
console.log(PI);          // 3.14
```

- The two files need to be in the same folder, and the path `./math.js` must include `.js`.
- You can also use `import * as math from "./math.js"`, then `math.add()` and `math.PI`.
- To rename something, use `as`: `import { add as plus } from "./math.js"`.

**Default export**: a module can have only one default export.

```js
// greet.js
export default function greet(name) {
  return `Hello, ${name}`;
}
```

```js
// main.js
import greet from "./greet.js";
console.log(greet("Ming"));
```

When you use modules in a web page, the `<script>` tag needs `type="module"`. When running with Node.js, it is recommended to use the `.mjs` extension, or to add `"type": "module"` to `package.json`.

:::tip[💡 Tip]
When importing, always write the full relative path (including `./` and `.js`); it works properly in both browsers and Node.js and is less error-prone.
:::

:::warning[⚠️ Common mistake]
Functions that are `export`ed are imported with `import { name }`; those with `export default` are imported directly with any name, `import name`. When the two are mixed (`import greet, { add } from "./greet.js"`), the default export's name comes first.
:::

:::example[📝 Example 1: Exporting a function]
**Task**: Export `double(n)` from `utils.js`, then import it in `main.js` and call `double(5)`.

**Steps**:

1. In `utils.js`, write `export function double(n) { return n * 2; }`.
2. In `main.js`, write `import { double } from "./utils.js";`.
3. Call it and print the result, 10.

**Answer**:

```js
// utils.js
export function double(n) {
  return n * 2;
}

// main.js
import { double } from "./utils.js";
console.log(double(5));   // 10
```
:::

:::example[📝 Example 2: Default export]
**Task**: Export `formatPrice(price)` with a default export, and use it in another file.

**Steps**:

1. `export default function formatPrice(price) { return `$${price}`; }`.
2. No curly braces are needed when importing: `import formatPrice from "./format.js";`.
3. Call it and see the result.

**Answer**:

```js
// format.js
export default function formatPrice(price) {
  return `$${price}`;
}

// main.js
import formatPrice from "./format.js";
console.log(formatPrice(99));   // $99
```
:::

:::quiz[🧠 Quiz 8-3]
**1. To export a function so that another file can use it, which keyword do you use?**
- [x] `export`
- [ ] `import`
- [ ] `share`

> Explanation: export is for exporting; import is used on the receiving end.

**2. When importing `export function add()`, which is the correct way to write it?**
- [x] `import { add } from "./math.js";`
- [ ] `import add from "./math.js";`
- [ ] `include add from "./math.js";`

> Explanation: Named exports are imported with curly braces.

**3. Which of the following statements about default export is correct?**
- [x] A module can have only one default export
- [ ] A module can have many default exports
- [ ] A default export does not need the export keyword

> Explanation: There can be only one default export, and it is imported without curly braces.

**4. When you use import / export code in HTML, what must you add to the `<script>` tag?**
- [x] `type="module"`
- [ ] `type="text/javascript"`
- [ ] `async`

> Explanation: To use module syntax, the script tag must have type="module".
:::

## 8-4 Error handling: try / catch

Some errors are “possible”: for example, a user types in a string that is not JSON, or the network drops. Instead of letting the whole program stop, you can prepare a way to deal with it in advance: **try / catch**.

```js
try {
  const data = JSON.parse("{ not JSON }");
  console.log(data);
} catch (error) {
  console.log("Parse failed: ", error.message);
}
```

- Put the code that “might go wrong” inside `try { }`.
- As soon as an error happens, the program jumps straight to `catch (error) { }`; `error` is the error object.
- `error.name` is the error type (for example `SyntaxError`), and `error.message` is the error message.

We can also throw an error ourselves: `throw new Error("message")`.

```js
function divide(a, b) {
  if (b === 0) {
    throw new Error("The divisor cannot be 0");
  }
  return a / b;
}

try {
  console.log(divide(10, 2));   // 5
  console.log(divide(10, 0));   // this line throws an error and jumps to catch
} catch (error) {
  console.log(error.message);   // The divisor cannot be 0
}
```

The `finally` block runs whether or not there was an error; it is often used for “clean-up” work (closing files, hiding a loading icon):

```js
try {
  console.log("start");
} catch (error) {
  console.log("error");
} finally {
  console.log("always runs");
}
```

:::tip[💡 Tip]
Do not leave `catch (error)` empty (an empty catch hides the error); at least use `console.log(error.message)` or show a message to the user.
:::

:::warning[⚠️ Common mistake]
If an error thrown by `throw new Error("x")` is not wrapped in `try`, it stops the whole program. Not every error should be wrapped in try: errors in the program's logic should be fixed; only “external data” or “operations that may fail as expected” are suitable.
:::

:::example[📝 Example 1: Safe JSON parsing]
**Task**: Write a `safeParse(text)` function that parses JSON; if it fails, return `null`.

**Steps**:

1. Wrap `JSON.parse(text)` in `try`.
2. On success, `return` the parsed result.
3. In the `catch`, `return null`.

**Answer**:

```js
function safeParse(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}
console.log(safeParse('{"a":1}'));    // { a: 1 }
console.log(safeParse("oops"));       // null
```
:::

:::example[📝 Example 2: Checking the error message]
**Task**: What error does `JSON.parse("{oops}")` throw? Use `try / catch` to print the error type and message.

**Steps**:

1. Run `JSON.parse("{oops}")` inside `try`.
2. In `catch (error)`, print `error.name` and `error.message`.
3. The error type is `SyntaxError`.

**Answer**:

```js
try {
  JSON.parse("{oops}");
} catch (error) {
  console.log(error.name);     // SyntaxError
  console.log(error.message);
}
```
:::

:::quiz[🧠 Quiz 8-4]
**1. What is try / catch for?**
- [x] Catching errors that may happen, so the whole program does not stop
- [ ] Making the program faster
- [ ] Turning a function into an arrow function

> Explanation: When something goes wrong inside try, the program jumps to catch, so it can handle the problem properly.

**2. In `catch (error)`, which property of the error object holds the error message?**
- [x] `error.message`
- [ ] `error.text`
- [ ] `error.info`

> Explanation: The error object has properties such as name and message; the message is in message.

**3. What does `throw new Error("The divisor cannot be 0");` do?**
- [x] Throws an error on purpose
- [ ] Prints a warning message and carries on
- [ ] Sets the variable to 0

> Explanation: throw stops the current execution and hands the error to the catch above.

**4. Which block runs whether or not there is an error?**
- [x] `finally`
- [ ] `else`
- [ ] `default`

> Explanation: finally runs whether or not an exception occurred.
:::

:::try[🧪 Try it]
Type the program below into the console, look at the error type and message it outputs, then change `"oops"` to valid JSON `'{"ok":true}'` and see the result:

```js
try {
  const data = JSON.parse("oops");
  console.log(data);
} catch (error) {
  console.log("Error type: ", error.name);
  console.log("Error message: ", error.message);
}
```
:::

:::challenge[🔥 Challenge]
Create a `utils.js` (use `export` to export two functions: `toUpper(text)` and `countWords(text)`), import them in `main.js`, and output the results of `toUpper("hello")` and `countWords("I love JavaScript")`. (You can also write these two functions in a single file first and call them there.)
:::

:::key[🔑 Key terms]
**String methods**: methods for handling text such as `trim()`, `toUpperCase()`, `split()`, `slice()`, `replace()` and `includes()`. **Immutable**: string methods do not change the original string; they return a new string. **Regular expression**: a syntax for describing text patterns, written as `/.../ `. **Flag `g`**: global matching (find every match). **`test()`**: checks whether a string matches a pattern. **Module**: a mechanism for splitting a program into several files. **export / import**: export / import the contents of a module. **default export**: the default export that each module can have only one of. **try / catch**: syntax for catching and handling errors. **throw**: throws an error on purpose. **Error object**: error information with `name` and `message`. **finally**: a block that runs whether or not an error occurs.
:::

:::exam[🏆 Chapter 8 test]
**1. What is the result of `"  hi  ".trim()`?**
- [x] `"hi"`
- [ ] `"  hi"`
- [ ] `"hi  "`

> Explanation: trim() removes the leading and trailing whitespace.

**2. What is the result of `"hello".toUpperCase()`?**
- [x] `"HELLO"`
- [ ] `"hello"`
- [ ] `"Hello"`

> Explanation: toUpperCase() converts the string to uppercase.

**3. What is the result of `"a-b-c".split("-")`?**
- [x] `["a", "b", "c"]`
- [ ] `"abc"`
- [ ] `["a-b-c"]`

> Explanation: split() cuts at the separator and returns an array.

**4. What is the result of `"hello".slice(1, 3)`?**
- [x] `"el"`
- [ ] `"ell"`
- [ ] `"he"`

> Explanation: slice(1, 3) takes indexes 1 to 2 (not including 3), i.e. "el".

**5. What does `\d` mean in a regular expression?**
- [x] One digit
- [ ] One whitespace
- [ ] One letter

> Explanation: \d means a digit from 0 to 9.

**6. What does `+` mean in a regular expression?**
- [x] The previous item appears one or more times
- [ ] It must appear exactly once
- [ ] It means addition

> Explanation: + is a quantifier meaning the previous item repeats 1 or more times.

**7. What can `/^\w+$/` be used to check?**
- [x] The whole string is only letters, digits or underscores
- [ ] The string is only spaces
- [ ] The string is blank

> Explanation: \w is letters, digits and underscore; ^ and $ mean the whole string.

**8. What is the correct way to export a function?**
- [x] `export function add(a, b) { return a + b; }`
- [ ] `import function add(a, b) {}`
- [ ] `function export add(a, b) {}`

> Explanation: Put export in front of the declaration to export it.

**9. In `import { PI } from "./math.js";`, what do the curly braces mean?**
- [x] Import members that are named exports
- [ ] Import the default export
- [ ] Import the whole file

> Explanation: Curly braces are for named exports; a default export is imported without curly braces.

**10. In try / catch, where is the error message stored?**
- [x] `error.message`
- [ ] `error.value`
- [ ] `error.result`

> Explanation: In the error object that catch receives, the message is in the message property.

**11. When does the `finally` block run?**
- [x] Whether or not an error occurred
- [ ] Only when there is an error
- [ ] Only when it succeeds

> Explanation: finally always runs and is often used for clean-up work.

**12. Which of the following lines throws an error on purpose?**
- [x] `throw new Error("Must not be 0");`
- [ ] `catch new Error("Must not be 0");`
- [ ] `error("Must not be 0");`

> Explanation: throw together with new Error creates and throws an error on purpose.
:::
