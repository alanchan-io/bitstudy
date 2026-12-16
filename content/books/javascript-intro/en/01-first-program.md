---
title: 'What is JavaScript? Your first line of code'
order: 1
level: 2
minutes: 18
summary: 'Discover what JavaScript is used for and where it runs, write your first line of code, console.log, in the browser console, and learn to read common error messages.'
---

:::note[📌 Chapter overview]
JavaScript is the programming language that makes web pages “come alive”. This chapter explains where it runs, how to write your first line of code `console.log` in the simplest way, and how to read—and fix—messages when a program goes wrong.
:::

## 1-1 What is JavaScript? Where does it run?

**JavaScript (often shortened to JS) is the programming language of the web.** A website usually relies on three technologies working together:

| Technology | What it handles | Example |
| --- | --- | --- |
| HTML | Content and structure | Headings, paragraphs, images, buttons |
| CSS | Appearance and layout | Colour, font, spacing, page layout |
| JavaScript | Behaviour and interaction | What happens after a button is clicked, form checking, updating the screen |

Pages made with HTML and CSS alone are “static”: everyone sees the same thing, and the page cannot respond to your actions. JavaScript lets a page “think before it reacts”: checking whether the password you typed is long enough, working out the total of a shopping cart, dragging images with the mouse, popping up a message.

Common uses of JavaScript include:

- Making buttons, menus and pop-up windows respond
- Checking form contents (for example, whether an email address is in the right format)
- Fetching data from a server (for example, looking up the weather or loading comments)
- Creating animations, interactive charts and small games
- Running programs on a server (through Node.js; this course includes it as optional practice only)

JavaScript was born in the browser in 1995 and was later standardised as **ECMAScript** (this book uses modern syntax, corresponding to ECMAScript 2023 and later). It is a different language from **Java**: the names are similar but the two are unrelated, and beginners often confuse them.

**JavaScript can run in several environments:**

| Environment | How to start | Good for |
| --- | --- | --- |
| A browser's developer console | Press `F12` → switch to the Console tab | Trying a few lines right away, with nothing to install |
| An HTML file with `<script>` | Create a `.html` file in an editor and open it in a browser | Making a web page interactive (Chapter 9) |
| Node.js | Install Node.js, then run a `.js` file in the terminal | Practising code, writing small tools (optional) |
| An online playground | Open the web page and start writing | Public computers where installing software is awkward |

All the exercises from this chapter onwards can be done in the **browser console**; you do not need to install any software.

:::tip[💡 Tip]
After opening Chrome or Edge, press `Ctrl` + `Shift` + `J` (on macOS, `Cmd` + `Option` + `J`) to jump straight to the console without switching tabs.
:::

:::warning[⚠️ Common mistake]
`JavaScript` and `Java` are two different languages. When you search a search engine or ask an AI, search for “JavaScript”, not just “Java”; otherwise you will find tutorials for another language.
:::

:::example[📝 Example 1: Which language should she use?]
**Task**: Mei wants to add a “press the button and a message pops up” feature to a web page. Should she use HTML, CSS or JavaScript?

**Steps**:

1. The button itself (the rectangle and the text on it) is content and structure → HTML.
2. The button's colour, rounded corners and font are appearance → CSS.
3. “What happens after the button is pressed” is behaviour and interaction → JavaScript.

**Answer**: JavaScript.
:::

:::example[📝 Example 2: Choosing an environment]
**Task**: Ming is using a public computer at the library, where software cannot be installed, and just wants to try one line of JavaScript. What should he do?

**Steps**:

1. Software cannot be installed → installing Node.js is not an option.
2. The browser already has an environment for running JavaScript.
3. Open the browser, press `F12` to open the console, type `console.log("Hello!")` in the Console tab and press Enter.

**Answer**: Use the browser's developer console (Console).
:::

:::quiz[🧠 Quiz 1-1]
**1. On a web page, which technology is mainly responsible for “what happens after a button is clicked”?**
- [ ] HTML
- [ ] CSS
- [x] JavaScript

> Explanation: HTML handles content and structure, and CSS handles appearance; it is JavaScript that “responds to actions and changes behaviour”.

**2. Which of the following is an environment for running JavaScript?**
- [x] A browser's developer console
- [ ] Your computer's power settings
- [ ] An image viewer

> Explanation: Browsers have a built-in JavaScript engine, so the developer console (Console) can run JavaScript directly.

**3. Which statement about the relationship between JavaScript and Java is correct?**
- [ ] JavaScript is short for Java
- [x] They are different languages that simply have similar names
- [ ] Java runs only in browsers, and JavaScript runs only on servers

> Explanation: JavaScript and Java are two different languages; only their names are similar, and neither derives from the other.

**4. Which pairing of a website's three main technologies is correct?**
- [x] HTML for structure, CSS for appearance, JavaScript for behaviour
- [ ] HTML for behaviour, CSS for structure, JavaScript for appearance
- [ ] All three are only about appearance

> Explanation: HTML for content and structure, CSS for appearance and layout, JavaScript for behaviour and interaction — this division of labour is the basic idea behind web pages.
:::

## 1-2 Your first line: console.log

The most common way to output something in JavaScript is `console.log`. It prints what is inside the parentheses to the **console**:

```js
console.log("Hello, world!");
```

Type this line in the console and press Enter, and you will see:

```text
Hello, world!
```

Let's break it down:

- `console` is a built-in browser object that represents the “console”.
- `.log` is a **method** of `console` (a function inside an object) that means “record a line of message”.
- The dot `.` in between means “take the log inside console”.
- What goes inside the parentheses `()` is what you want to display.

**Text must go inside quotes.** Both double quotes `"..."` and single quotes `'...'` work, as long as the two ends match:

```js
console.log("I am a string");
console.log('Single quotes work too');
console.log(2026);
console.log("Price:", 199);
```

These four lines output `I am a string`, `Single quotes work too`, `2026` and `Price: 199` respectively. Text (called a **string**) needs quotes, while numbers do not; when you separate several values with commas, `console.log` joins them with a space and outputs them together.

**Comments** are explanatory text written for people and are not executed:

```js
// This is a single-line comment: from the two slashes to the end of the line, nothing is executed
console.log("Hello"); // You can also write one after the code

/*
  This is a multi-line comment.
  It can span several lines.
*/
console.log("Goodbye");
```

Each complete line of code is called a **statement**. In JavaScript, a statement may end with a semicolon `;` or without one; this book makes a habit of adding semicolons so that the boundaries of the code are clear.

:::tip[💡 Tip]
While typing code in the console, press `Shift` + `Enter` to start a new line and keep typing; the code runs only when you press `Enter`.
:::

:::warning[⚠️ Common mistake]
Quotes must always come in pairs: `console.log("Hello);` is missing the closing quote and causes a syntax error. If you need the same kind of quote inside a string, use the other kind instead: `console.log("She said 'hello'");`.
:::

:::example[📝 Example 1: Output a greeting]
**Task**: Use one line of JavaScript to print “Welcome to JavaScript” in the console.

**Steps**:

1. To print text, use `console.log`.
2. Put the text inside quotes.
3. Add a semicolon at the end.

**Answer**:

```js
console.log("Welcome to JavaScript");
```
:::

:::example[📝 Example 2: Output two lines]
**Task**: In the same program, output the two lines “I am starting to learn JavaScript” and “It is sunny today”.

**Steps**:

1. Use one `console.log` for each line of output.
2. Put each piece of text inside its own pair of quotes.
3. Programs run from top to bottom, so the two lines appear in order.

**Answer**:

```js
console.log("I am starting to learn JavaScript");
console.log("It is sunny today");
```
:::

:::example[📝 Example 3: Numbers and text]
**Task**: Output the sentence “One notebook costs 45 dollars; three cost 135 dollars in total.”

**Steps**:

1. The sentence is text, so it needs to be wrapped in quotes.
2. You can also separate text and numbers with commas: `console.log("Three cost", 135, "dollars");`.
3. Note that `135` is a number and needs no quotes; add quotes and it becomes text (Chapter 2 explains the difference).

**Answer**:

```js
console.log("One notebook costs 45 dollars; three cost 135 dollars in total");
// Or separate several values with commas
console.log("Three cost", 135, "dollars");
```
:::

:::quiz[🧠 Quiz 1-2]
**1. Which of the following lines should you use to print one line of message to the console?**
- [x] `console.log("Hello");`
- [ ] `print("Hello");`
- [ ] `Console.Log("Hello");`

> Explanation: The output method in JavaScript is `console.log`, and it is case-sensitive.

**2. Which of the following lines has a syntax error?**
- [ ] `console.log("Hi");`
- [x] `console.log("Hi);`
- [ ] `console.log('Hi');`

> Explanation: `console.log("Hi);` is missing the closing quote, so the string does not end properly and a SyntaxError appears.

**3. In JavaScript, how do you output the number 2026 with `console.log`?**
- [x] `console.log(2026);`
- [ ] `console.log[2026];`
- [ ] `print(2026);`

> Explanation: A number can go straight inside the parentheses without quotes; adding quotes turns it into text instead.

**4. Which of the following is a comment?**
- [x] `// this is a note`
- [ ] `<> this is a note`
- [ ] `# this is a note`

> Explanation: JavaScript uses `//` for single-line comments and `/* ... */` for multi-line comments.
:::

## 1-3 Running code in the console and in files

### Method 1: The browser console (nothing to install, the most convenient)

1. Open Chrome, Edge or Firefox.
2. Press `F12` (on macOS, `Cmd` + `Option` + `I`) to open the developer tools.
3. Switch to the **Console** tab.
4. Type the code where the cursor is blinking, for example `console.log("Hi");`, and press Enter.
5. The next line shows `Hi`, which means the program ran successfully.

After `console.log` runs, the console usually displays one more line, `undefined`. This is because `console.log` itself has no return value (it returns `undefined`); it is not an error and can be ignored.

### Method 2: Save it as a .js file and run it with Node.js (optional)

If you want to keep a program and run it again later, you can save it as a file:

1. Create a new file in any text editor (such as VS Code) and type `console.log("Hello from a file");`.
2. When saving, use the `.js` extension, for example `hello.js`.
3. Install Node.js (download the LTS version from [nodejs.org](https://nodejs.org/)).
4. Open a terminal (on Windows, search for “Command Prompt” or “PowerShell”), change to the folder containing the file, and type:

```bash
node hello.js
```

5. The screen prints `Hello from a file`.

### Method 3: The HTML script tag (used in Chapter 9)

JavaScript can also go inside a web page:

```html
<script>
  console.log("A greeting from the web page");
</script>
```

Put this in a `.html` file and open it in a browser, and you can see the message in the console in just the same way.

:::tip[💡 Tip]
In the console, press ↑ (the up arrow) to bring back the previous command, edit it and press Enter to run it again — no need to retype it.
:::

:::warning[⚠️ Common mistake]
If you type code in the console and do not press Enter, nothing happens; the code runs only when you press Enter. If you press Enter halfway through a line and get an error, press ↑ to bring it back and finish it.
:::

:::example[📝 Example 1: Using the console for the first time]
**Task**: Hua wants to print “I did it” in the browser console. Write down the steps.

**Steps**:

1. Open the browser and press `F12` to open the developer tools.
2. Switch to the Console tab.
3. Type `console.log("I did it");` and press Enter.
4. When the next line shows `I did it`, it has worked.

**Answer**: Open the console → type `console.log("I did it");` → press Enter.
:::

:::example[📝 Example 2: Save a file and run it]
**Task**: Ying saved her program as `hello.js` and wants to run it with Node.js on her own computer. What command should she type?

**Steps**:

1. Open a terminal.
2. Change to the folder containing `hello.js`.
3. Type `node hello.js` and press Enter.

**Answer**:

```bash
node hello.js
```
:::

:::quiz[🧠 Quiz 1-3]
**1. What is the shortcut for opening the developer tools in Chrome? (Windows)**
- [x] `F12`
- [ ] `F1`
- [ ] `F5`

> Explanation: `F12` (or `Ctrl` + `Shift` + `I`) opens the developer tools; `F5` reloads the page.

**2. What is the usual file extension when you save JavaScript as a file?**
- [x] `.js`
- [ ] `.py`
- [ ] `.html`

> Explanation: JavaScript files use the `.js` extension; `.html` is a web page and `.py` is Python.

**3. After running `console.log("Hi")`, the console shows one extra line, `undefined`. What is it?**
- [x] The normal result of a function with no return value — not an error
- [ ] A serious error in the program
- [ ] A network connection failure

> Explanation: `console.log` prints the message, but it has no return value of its own, so the console showing `undefined` is normal.

**4. Which key brings back the previous command in the console so you can run it again?**
- [x] ↑ (the up arrow)
- [ ] ↓ (the down arrow)
- [ ] `Esc`

> Explanation: The console remembers the commands you have typed; press ↑ to bring one back, edit it or run it again.
:::

## 1-4 When something goes wrong: reading error messages

Errors are perfectly normal when writing code. What matters is not avoiding every error, but **understanding the message and knowing where to fix it**. Common JavaScript errors fall into a few types:

| Error type | Example message | Meaning | Common cause |
| --- | --- | --- | --- |
| `SyntaxError` | `Unexpected end of input` | The syntax is wrong, so the program cannot even start | Missing parenthesis, quote or comma |
| `ReferenceError` | `x is not defined` | That name cannot be found | A misspelt name, or a variable not yet declared |
| `TypeError` | `foo is not a function` | The value is of the wrong type | Calling something that is not a function as if it were one |

When reading an error message, follow this order:

1. **Look at the error type**: is it `SyntaxError`, `ReferenceError` or `TypeError`?
2. **Look at the name**: which name does `x is not defined` refer to? It is usually where the spelling went wrong.
3. **Look at the location**: the `at ...:line:column` at the end of the message tells you which line the error is on.
4. **Go back to the code**: check the spelling of that name, and whether quotes and parentheses come in pairs.

For example, if you type:

```js
console.log("Hello);
```

you will see `SyntaxError`. This is because the string does not end properly: the browser starts reading everything after it, and only reports the problem when it reaches the end and finds something wrong. Now look at:

```js
consoel.log("Hello");
```

you will see `ReferenceError: consoel is not defined`. `console` has been misspelt as `consoel`, so the browser cannot find that name. Change it to the correct `console.log` and it works.

:::tip[💡 Tip]
An error message is a clue written for people, not a machine telling you off. Read the whole sentence first, find the “error type” and the “name”, then go back and fix it — this is usually much faster than changing things at random.
:::

:::warning[⚠️ Common mistake]
When a message says `ReferenceError: myVar is not defined`, besides a misspelling, it may also be that **quotes do not come in pairs**, causing the code to break in an odd place. Order to check: quotes first, then parentheses, then spelling.
:::

:::example[📝 Example 1: A missing closing parenthesis]
**Task**: What error does the line below cause? How do you fix it?

```js
console.log("Hello"
```

**Steps**:

1. The error type is `SyntaxError`.
2. The message mentions “missing `)`” or “unexpected end of input”.
3. When calling a function, the left and right parentheses must come in pairs, so add `)` at the end.

**Answer**:

```js
console.log("Hello");
```
:::

:::example[📝 Example 2: A name spelt wrong]
**Task**: If the code is written as `cosole.log("Hi");`, what message do you see? How do you fix it?

**Steps**:

1. The message is `ReferenceError: cosole is not defined`.
2. It means the browser cannot find anything called `cosole`.
3. Compare it with the correct spelling `console` and put the `o` and the `s` back in the right places.

**Answer**: Change it back to `console.log("Hi");`.
:::

:::quiz[🧠 Quiz 1-4]
**1. `console.log("Hi";` is missing the closing parenthesis. What kind of error appears?**
- [x] `SyntaxError`
- [ ] `ReferenceError`
- [ ] `TypeError`

> Explanation: Parentheses that do not come in pairs are a syntax-level error, so a SyntaxError is reported.

**2. What is the most likely cause of the message `ReferenceError: consoel is not defined`?**
- [x] `console` has been misspelt
- [ ] The network is disconnected
- [ ] Enter was not pressed

> Explanation: ReferenceError means the name cannot be found; here it is because `console` has been misspelt as `consoel`.

**3. When reading an error message, what should you look at first?**
- [x] The error type and the name it mentions
- [ ] How long the error message is
- [ ] The brightness of the screen

> Explanation: Look first at the error type (SyntaxError, ReferenceError and so on) and the name mentioned in the message; that tells you where to go and fix things.

**4. Which of the following errors is most likely caused by “the value is of the wrong type”?**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `ReferenceError`

> Explanation: TypeError means a value is not of the expected type — for example, calling something that is not a function as if it were one.
:::

:::try[🧪 Try it]
Open your browser's developer console and type the three lines below in order. After each one, press Enter and watch the result:

1. `console.log("Hello");`
2. `console.log("Hello);` (deliberately missing a quote — look at the error message)
3. `consoel.log("Hello");` (deliberately misspelt — look at the error message)
:::

:::challenge[🔥 Challenge]
Write three lines of `console.log` that print your name, one skill you want to learn this year, and “I started learning JavaScript in 2026”. Save them as a `.js` file and run it with Node.js (or paste them into the console to run them).
:::

:::key[🔑 Key terms]
**JavaScript**: the programming language that gives web pages behaviour and interaction; its standard name is ECMAScript. **HTML**: the content and structure of a web page. **CSS**: the appearance and layout of a web page. **console**: the built-in console object in a browser. **console.log**: the method that prints content to the console. **Console**: the place in a browser's developer tools where you can run programs and read messages. **Node.js**: a runtime that lets JavaScript run outside the browser (for example, in a terminal on your computer). **string**: text, written inside quotes. **comment**: explanatory text that is not executed, written with `//` or `/* */`. **SyntaxError**: a syntax error. **ReferenceError**: a name cannot be found. **TypeError**: the wrong type. **statement**: one complete line of code.
:::

:::exam[🏆 Chapter 1 test]
**1. Which technology is responsible for a web page's “behaviour and interaction”?**
- [x] JavaScript
- [ ] HTML
- [ ] CSS

> Explanation: HTML handles content and structure and CSS handles appearance; behaviour and interaction are left to JavaScript.

**2. Which of the following environments can run JavaScript without installing any software?**
- [x] A browser's developer console
- [ ] Node.js
- [ ] Thonny

> Explanation: Browsers have a built-in JavaScript engine; just open the console (Console) and it is ready.

**3. What does `console.log("Hi")` do?**
- [x] Prints `Hi` to the console
- [ ] Saves `Hi` as a file
- [ ] Closes the web page

> Explanation: The purpose of `console.log` is to output what is inside the parentheses to the console.

**4. Which of the following lines is valid JavaScript?**
- [x] `console.log("Hello");`
- [ ] `print("Hello");`
- [ ] `console.log(Hello);`

> Explanation: JavaScript uses `console.log`, and text needs quotes.

**5. How should the number 100 be written in `console.log`?**
- [x] `console.log(100);`
- [ ] It can only be written as `console.log("100");`
- [ ] It must use square brackets: `console.log[100];`

> Explanation: A number can go straight inside the parentheses; adding quotes turns it into text.

**6. How do you write a single-line comment?**
- [x] `// a note`
- [ ] `<!-- a note -->`
- [ ] `/* a note` (with no ending)

> Explanation: Single-line comments use `//`; multi-line comments are the ones that use `/* ... */`.

**7. `console.log("Hello);` produces an error. Why?**
- [x] The string is missing the closing quote
- [ ] There is no comment
- [ ] There is no semicolon

> Explanation: Quotes must come in pairs; a missing closing quote causes a syntax error because the string never ends.

**8. What does the message `ReferenceError: x is not defined` mean?**
- [x] The code cannot find anything named x
- [ ] The computer is out of memory
- [ ] The number x is too large

> Explanation: ReferenceError means a name cannot be found, usually because it is misspelt or not yet declared.

**9. Which error is most likely caused by “parentheses that do not come in pairs”?**
- [x] `SyntaxError`
- [ ] `TypeError`
- [ ] `ReferenceError`

> Explanation: Parentheses or quotes that do not come in pairs are syntax errors (SyntaxError).

**10. After `console.log("Hi");` runs, the console shows one extra line, `undefined`. What does that mean?**
- [x] It is the normal result of a function with no return value
- [ ] The program is corrupted
- [ ] The browser is broken

> Explanation: `console.log` itself returns no value (it returns undefined), so it is normal for the console to display it.

**11. To save a program as a file for Node.js to run, which extension should you use?**
- [x] `.js`
- [ ] `.html`
- [ ] `.css`

> Explanation: JavaScript files use the `.js` extension.

**12. What is the relationship between JavaScript and Java?**
- [x] Two different languages that simply have similar names
- [ ] JavaScript is the old name for Java
- [ ] Java is an abbreviation of JavaScript

> Explanation: Neither derives from the other; it is just that the names are often confused.
:::
