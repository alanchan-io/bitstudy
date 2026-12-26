---
title: 'JavaScript: Bringing Pages to Life'
order: 4
level: 2
minutes: 23
summary: 'Build programming intuition from variables, types, and functions; make pages respond to users with DOM manipulation and events; handle asynchronous data with Promises, async/await, and fetch; and organize robust code with modules and error handling.'
---

:::note[📌 Chapter Highlights]
Pages from the previous two chapters have a clean HTML skeleton and appealing CSS appearance, yet clicking does nothing—they are still just handsome static posters. JavaScript is the language that brings pages to life: it reads user input, updates the UI in real time, asks the backend for data, and handles errors gracefully. This chapter walks from variables and functions through DOM events, async requests, and modules, laying essential programming foundations for upcoming backend and API chapters.
:::

## 4-1 Variables, Types, and Functions

JavaScript executes in the browser to add behavior to pages. Usually, an external script is included before `</body>` via `<script src="app.js" defer></script>`; `defer` waits until HTML parsing finishes before running, preventing attempts to access elements that don't exist yet.

**Variables** give names to data. Modern JavaScript declares them with `const` and `let`, avoiding legacy `var`:

| Declaration | Can Reassign? | Scope | Recommendation |
| --- | --- | --- | --- |
| `const` | No | Block `{}` | Default choice, clear intent |
| `let` | Yes | Block `{}` | Use only when reassignment is needed |
| `var` | Yes | Function | Legacy syntax prone to hoisting/redeclaration issues; avoid |

**Types** determine what operations data supports:

| Type | Example | Description |
| --- | --- | --- |
| String | `'Hello'` | Text; single quotes, double quotes, or template literals |
| Number | `42`, `3.14` | Integers and floating-point numbers share one type |
| Boolean | `true`, `false` | Truth values used in conditions |
| `null` / `undefined` | `null`, `undefined` | Explicitly "no value" vs. not yet assigned |
| Object | `{ name: 'Xiao Zhi' }` | Collection of key–value pairs |
| Array | `[1, 2, 3]` | Ordered list of values |

Use **strict equality** `===` when comparing, as it checks both value and type. Loose equality `==` coerces types silently—e.g., `0 == false` is `true`, whereas `0 === false` is `false`. **Functions** bundle reusable logic, taking parameters and returning results, like `function calcTotal(price, count) { return price * count; }`, or arrow syntax `(n) => n * 2`. Template literals wrap strings in backticks and embed values via `${...}`, reading far more cleanly than string concatenation.

:::tip[💡 Quick Tip]
Start every variable declaration with `const`, switching to `let` only when reassignment is genuinely required. This reduces accidental mutations and signals intent clearly to anyone reading the code. Always compare with `===`, and check types with `typeof` or `Array.isArray()`.
:::

:::warning[⚠️ Common Mistake]
Adding strings directly to numbers: `'Total: ' + 3 + 2` evaluates to `'Total: 32'` because once JavaScript sees a string, subsequent numbers concatenate as text. Finish math first or use a template literal like `` `Total: ${3 + 2}` ``. Another common slip is writing `=` (assignment) inside an `if` condition instead of `===`.
:::

:::example[📝 Example 1: Calculating a Cart Discount]
**Problem**: Write code to calculate a shopping cart total: unit price `250`, quantity `4`. If the subtotal reaches `1000`, apply a 20% discount. Show variable declarations, conditional logic, and final amount.

**Steps**:

1. Declare unchanging unit price and quantity with `const`.
2. Use `if` to check the discount threshold; multiply by `0.8` when met.
3. Because total gets updated, declare it with `let` and log it.

```javascript
const unitPrice = 250;
const count = 4;
let total = unitPrice * count;
if (total >= 1000) total *= 0.8;
console.log(total); // 800
```

**Answer**: Subtotal is `1000`, qualifying for the discount, leaving `800`. `total` needs reassignment (`let`), while price and count stay fixed (`const`).
:::

:::example[📝 Example 2: Extracting Repeated Logic into a Function]
**Problem**: Three orders need shipping fees calculated under the rule "free shipping at `500` or above, otherwise `60`." Design a function and run it on all three amounts.

**Steps**:

1. Identify the varying input (order amount) as a parameter.
2. Wrap the shipping rule inside the function body and return the fee.
3. Call it on each amount instead of copy-pasting the `if` statement three times.

```javascript
function getShippingFee(amount) {
  return amount >= 500 ? 0 : 60;
}
for (const amount of [320, 580, 120]) {
  console.log(`${amount} → shipping ${getShippingFee(amount)}`);
}
```

**Answer**: Extracting the rule centralizes maintenance—if the free-shipping threshold later moves to `600`, changing one function updates all three calculations automatically.
:::

:::quiz[🧠 Quiz 4-1]
**1. Which declaration suits a total amount that "needs reassignment later"?**
- [x] `let total = 0;`
- [ ] `const total = 0;`
- [ ] `var` is the only valid syntax

> Explanation: `let` permits reassignment with block scope; `const` cannot be reassigned, and `var` is legacy syntax best avoided.

**2. What does `0 === false` evaluate to?**
- [x] `false`, because strict equality also checks type
- [ ] `true`, because both are falsy
- [ ] Throws an error

> Explanation: `===` requires matching value and type; `0` is a number and `false` is a boolean, so the result is `false`.

**3. How do you default a discount parameter to zero when omitted?**
- [x] `function f(price, discount = 0) { ... }`
- [ ] `function f(price, discount == 0) { ... }`
- [ ] Callers must always pass the second argument manually

> Explanation: Default parameters use `=`; omitting that argument during a call automatically uses `0`.
:::

## 4-2 DOM Manipulation and Events

When browsers load HTML, they parse tags into a tree of objects called the **Document Object Model (DOM)**. JavaScript manipulates this tree to alter content, styles, and structure. **Selecting elements** comes first:

| Method | Returns | Best Used For |
| --- | --- | --- |
| `querySelector(selector)` | First matching element | Grabbing one element via CSS selector |
| `querySelectorAll(selector)` | All matching elements (NodeList) | Handling multiple similar elements at once |
| `getElementById(id)` | Element with matching `id` | Fast lookup when unique ID is known |

Once selected, read/write properties: `textContent` for plain text, `classList.add()` / `toggle()` for CSS classes, `value` for form inputs, and `createElement()` / `append()` to insert new elements. **Events** are actions triggered by users or the browser (click, input, submit), wired with `addEventListener`, e.g., `btn.addEventListener('click', () => { ... })`. Listeners receive an **event object** featuring `event.target` (the element that fired it), `event.preventDefault()` (canceling defaults like page reloads on form submit), and `event.stopPropagation()` (halting event bubbling).

:::tip[💡 Quick Tip]
Keep styling in CSS and behavior in JavaScript: rather than writing `element.style.color = 'red'`, toggle a class with `classList.toggle('active')` and style it in CSS. For lists with many clickable children, attach one listener to their shared parent and inspect `event.target` ("event delegation"), avoiding re-binding whenever new items are added.
:::

:::warning[⚠️ Common Mistake]
Calling `querySelector` before the DOM finishes parsing yields `null`, and accessing `.value` throws a `TypeError`. Place scripts before `</body>` or add `defer`. Another high-risk bug is injecting user input directly into `innerHTML`—if the input holds malicious tags, it can trigger XSS (covered in Chapter 7). Always display user text with `textContent`.
:::

:::example[📝 Example 1: Building a Character Counter]
**Problem**: A page has `<textarea id="note">` and `<span id="count">0</span>`. Update the character count live as the user types.

**Steps**:

1. Grab the textarea and count span.
2. Listen for the `input` event, which fires on every content change.
3. Read `textarea.value`, trim whitespace, and assign `.length` to `span.textContent`.

```javascript
const note = document.querySelector('#note');
const count = document.querySelector('#count');
note.addEventListener('input', () => {
  count.textContent = note.value.trim().length;
});
```

**Answer**: Listening to `input` (not `click`) updates immediately with every keystroke, and `textContent` safely updates the number without disturbing existing markup.
:::

:::example[📝 Example 2: Intercepting Form Submission]
**Problem**: When `<form id="loginForm">` submits, intercept it and log the account to the console instead of reloading the entire page. Explain the key line.

**Steps**:

1. Grab the form and listen to `submit`.
2. Call `event.preventDefault()` immediately to cancel the browser's default full-page reload.
3. Read the account input value and log it.

```javascript
const form = document.querySelector('#loginForm');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const account = form.querySelector('#account').value;
  console.log('Submitted account:', account);
});
```

**Answer**: The critical line is `event.preventDefault()`. Without it, the browser reloads the page immediately and console output flashes away or never shows.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which method grabs all `.item` elements on a page at once?**
- [x] `document.querySelectorAll('.item')`
- [ ] `document.querySelector('.item')`
- [ ] `document.getElementById('.item')`

> Explanation: `querySelectorAll` returns every matching element; `querySelector` returns only the first, and `getElementById` matches a single `id`.

**2. What is the safer way to render text typed by a user?**
- [x] Set the element's `textContent`
- [ ] Set the element's `innerHTML`
- [ ] Write it straight into the `style` attribute

> Explanation: `textContent` treats input strictly as plain text and escapes special characters; `innerHTML` parses HTML tags, risking script injection.

**3. To stop a form submission from reloading the page, what do you call inside the listener?**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.target.reset()`

> Explanation: `preventDefault()` cancels default browser actions (like form reload); `stopPropagation()` stops event bubbling.
:::

## 4-3 Asynchronous Code and Fetch

Requesting backend data or waiting on timers takes time. If JavaScript paused everything to wait, the whole page would freeze. Browsers therefore use **asynchronous** execution: register "run this when done" and keep handling other work in the meantime. A **Promise** represents a future result with three states:

| State | Meaning | Handling |
| --- | --- | --- |
| `pending` | Still in progress | — |
| `fulfilled` | Succeeded with a result | `.then()` or `await` |
| `rejected` | Failed with a reason | `.catch()` or `try/catch` |

Instead of nested `.then()` chains, modern JavaScript favors `async` / `await`: mark a function `async` to pause inside it with `await` until a Promise settles, reading like synchronous code. **fetch** is the browser's built-in HTTP request API returning a Promise:

| Goal | Key `fetch` Pattern |
| --- | --- |
| Retrieve data | `fetch(url)` (defaults to GET) |
| Send JSON | Add `method: 'POST'`, `headers: { 'Content-Type': 'application/json' }`, `body: JSON.stringify(data)` |
| Confirm success | Check `response.ok` (status 200–299) |
| Parse response | `await response.json()` (also asynchronous) |

:::tip[💡 Quick Tip]
`fetch` only rejects when the network itself fails; even if the server replies `404` or `500`, the Promise still resolves—only `response.ok` is `false`. Always check `response.ok` before parsing `response.json()`. For multiple independent requests, run them together with `Promise.all([fetch(a), fetch(b)])` instead of sequential `await` calls.
:::

:::warning[⚠️ Common Mistake]
Forgetting `await` before `fetch` or `response.json()`, which operates on an unfinished Promise and renders `[object Promise]` or `undefined`. Using `await` inside a normal function lacking `async` immediately throws a syntax error. Sending JSON without `Content-Type` or `JSON.stringify` prevents the backend from reading the body cleanly.
:::

:::example[📝 Example 1: Asynchronously Loading and Rendering Post Titles]
**Problem**: The backend exposes `GET /api/posts`, returning a JSON array with `id` and `title`. Render each title into `<ul id="postList">` and handle failures.

**Steps**:

1. Write an `async` function calling `await fetch('/api/posts')`.
2. Check `response.ok` and throw on failure; otherwise parse `await response.json()`.
3. Clear the list, create an `<li>` per post using `textContent`, and show a friendly message in `catch`.

```javascript
async function renderPosts() {
  const list = document.querySelector('#postList');
  try {
    const res = await fetch('/api/posts');
    if (!res.ok) throw new Error('Server error');
    const posts = await res.json();
    list.replaceChildren();
    for (const post of posts) {
      const li = document.createElement('li');
      li.textContent = post.title;
      list.append(li);
    }
  } catch (err) {
    list.textContent = 'Unable to load posts right now. Please try again later.';
    console.error(err);
  }
}
renderPosts();
```

**Answer**: Validate status, parse JSON, then update the DOM. `replaceChildren()` clears old items in one call so repeated renders never pile up duplicates, while `catch` balances user-friendly hints with console debugging.
:::

:::example[📝 Example 2: Parallel Request Performance]
**Problem**: A page needs both "authors list" and "categories list" from two APIs. Compare sequential `await` vs. `Promise.all` wait times and write the better version.

**Steps**:

1. Assuming each takes 300ms, sequential `await` takes ~600ms because the second waits for the first.
2. Firing both Promises together inside `Promise.all` finishes in ~300ms.
3. Destructure both responses for downstream rendering.

```javascript
async function loadMeta() {
  const [a, b] = await Promise.all([
    fetch('/api/authors'), fetch('/api/categories'),
  ]);
  if (!a.ok || !b.ok) throw new Error('Failed to load metadata');
  return { authors: await a.json(), categories: await b.json() };
}
```

**Answer**: Independent requests should run in parallel to minimize wait times; use sequential `await` only when the second request depends on the first's result.
:::

:::quiz[🧠 Quiz 4-3]
**1. When a server returns 404, what happens to the `fetch` Promise?**
- [x] It still fulfills, but `response.ok` is `false`
- [ ] It automatically jumps into `catch` and throws
- [ ] It returns `null` directly

> Explanation: `fetch` only rejects on network failures; HTTP error statuses must be checked explicitly via `response.ok` or `response.status`.

**2. What converts a JavaScript object into a JSON string for a request body?**
- [x] `JSON.stringify(data)`
- [ ] `JSON.parse(data)`
- [ ] `data.toString()`

> Explanation: `stringify` encodes an object into JSON text; `parse` decodes JSON text back into an object.

**3. To shorten total wait time for two independent requests, what is best?**
- [x] Issue both together with `Promise.all`
- [ ] `await` them one by one inside a loop
- [ ] Delay the second request with `setTimeout`

> Explanation: Parallel requests run concurrently, so total duration equals the slowest one instead of their sum.
:::

## 4-4 Modules and Error Handling

As scripts grow, cramming everything into one file makes code hard to read, edit, and isolate. **Modularization** splits files by responsibility, connecting them with `export` and `import` loaded via `<script type="module" src="app.js">`. Modules have isolated scopes (no global pollution) and defer execution by default. Alongside named exports, `export default` exports one primary value.

**Error handling** prevents unexpected failures from crashing everything. Wrap risky code in `try / catch / finally` and raise explicit errors with `throw`, e.g., `if (amount < 0) throw new TypeError('Amount cannot be negative');`. Common built-in error types include:

| Error Type | Typical Cause |
| --- | --- |
| `SyntaxError` | Invalid syntax that cannot be parsed |
| `ReferenceError` | Accessing an undeclared variable |
| `TypeError` | Invalid operation on a type (e.g., reading a property on `null`) |
| `RangeError` | Number out of allowed range (e.g., infinite recursion) |

:::tip[💡 Quick Tip]
Split modules by "responsibility" rather than "line count": e.g., `api.js` handles requests, `format.js` handles formatting, and `app.js` wires events. When debugging with `console.log`, `console.error`, and DevTools breakpoints, read the error type and message first, then trace the call stack instead of guessing line by line.
:::

:::warning[⚠️ Common Mistake]
Writing empty `catch (e) {}` blocks or only calling `console.log`, silently swallowing failures with zero user feedback. Another frequent mistake is forgetting `type="module"` in HTML or omitting `.js` extensions from `import` paths, causing browsers to report module-not-found errors.
:::

:::example[📝 Example 1: Splitting API Logic into Modules]
**Problem**: One file mixes "price formatting" and "fetching products," both reused across three pages. Split them into modules and show how to import them.

**Steps**:

1. Create `format.js` exporting `formatPrice` to format currency with thousands separators.
2. Create `api.js` exporting `fetchProducts` for `GET /api/products` with status checking.
3. Import both in `app.js` so it focuses purely on rendering and events.

```javascript
// format.js
export function formatPrice(amount) {
  return `$${amount.toLocaleString('en-US')}`;
}
// api.js
export async function fetchProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('Unable to load products');
  return res.json();
}
// app.js
import { formatPrice } from './format.js';
import { fetchProducts } from './api.js';
const products = await fetchProducts();
console.log(formatPrice(products[0].price));
```

**Answer**: Each module handles one job and can be reused across pages; changing the API URL or currency format later touches only a single file.
:::

:::example[📝 Example 2: Guarding Form Parsing with try/catch]
**Problem**: On submit, parse an input price string into a number and double it, displaying a clear error message instead of crashing on invalid text.

**Steps**:

1. Wrap conversion and checks in `parseAmount`, throwing a `TypeError` when invalid.
2. Call it inside `try`, updating the UI only on success.
3. In `catch`, display `error.message` to the user.

```javascript
function parseAmount(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new TypeError('Please enter a valid non-negative amount');
  return n;
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const msg = document.querySelector('#msg');
  try {
    msg.textContent = `Result: $${parseAmount(document.querySelector('#price').value) * 2}`;
  } catch (error) {
    msg.textContent = error.message;
  }
});
```

**Answer**: Centralizing validation and throwing descriptive errors lets `catch` translate failures cleanly for users, keeping `NaN` out of calculations and the app running smoothly.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which attribute must `<script>` have to load ES modules in HTML?**
- [x] `type="module"`
- [ ] `type="javascript"`
- [ ] `async="module"`

> Explanation: `type="module"` instructs the browser to parse the file as a module with isolated scope and `import`/`export` support.

**2. Reading a property on `null` (like `null.value`) throws which error type?**
- [x] `TypeError`
- [ ] `SyntaxError`
- [ ] `RangeError`

> Explanation: Invalid operations on a type throw `TypeError`; `SyntaxError` is malformed code, and `RangeError` is numeric overflow.

**3. Which statement about `finally` is correct?**
- [x] It runs regardless of whether `try` succeeded or entered `catch`
- [ ] It runs only when an error occurs
- [ ] It runs only when no error occurs

> Explanation: `finally` is ideal for guaranteed cleanup, like turning off a loading indicator or releasing resources.
:::

:::try[🧪 Try It Yourself]
Practice in the browser DevTools Console: declare variables with `const` and `let`, then try reassigning `const` to inspect the error. Next, open the "Network" tab on a favorite site, pick a request returning JSON, copy its URL, and fetch and render it on your own page using `async`/`await`. Deliberately break the URL afterward to watch `response.ok` and `catch` catch the failure.
:::

:::challenge[🔥 Challenge]
Build an interactive "Weather Card": type a city name to asynchronously fetch data from a public weather API (or mock endpoint) and display temperature and description, meeting four requirements: (1) show "Loading..." while fetching; (2) show a friendly message if city isn't found or server errors; (3) split "temperature formatting" and "API request" into two modules; (4) handle validation and async errors with `try/catch`. Sketch the data flow across modules and explain each layer's role.
:::

:::key[🔑 Key Terms]
**JavaScript**: Programming language running in browsers to add behavior to pages. **Variables (`const` / `let`)**: Named data bindings; `const` prevents reassignment, `let` allows it. **Strict Equality (`===`)**: Operator checking both value and type. **Function**: Reusable code block accepting arguments and returning results. **DOM (Document Object Model)**: Object tree representing parsed HTML for script manipulation. **Event**: User or browser action listened to with `addEventListener`. **Event Delegation**: Attaching one listener to a parent to catch child events via bubbling. **Asynchronous**: Continuing other tasks without blocking while waiting for operations. **Promise**: Object representing a future result (`pending`, `fulfilled`, `rejected`). **async / await**: Syntax making async code read synchronously. **fetch**: Built-in browser API for making HTTP requests. **ES Module**: Code-splitting mechanism using `export` / `import`. **Exception Handling (`try / catch / finally`)**: Structure catching and handling runtime errors gracefully.
:::

:::exam[🏆 Chapter 4 Exam]
**1. Which variable declaration is block-scoped and permits reassignment?**
- [x] `let`
- [ ] `const`
- [ ] `var`

> Explanation: `let` is block-scoped and reassignable; `const` forbids reassignment, and `var` is function-scoped legacy syntax.

**2. What does `typeof []` return?**
- [x] `'object'`
- [ ] `'array'`
- [ ] `'undefined'`

> Explanation: Arrays are objects in JavaScript, so `typeof` returns `'object'`; use `Array.isArray()` to detect arrays.

**3. Which property reads the current text inside a form input box?**
- [x] `value`
- [ ] `textContent`
- [ ] `innerHTML`

> Explanation: Form controls store their values in `value`; general elements use `textContent` / `innerHTML`.

**4. To avoid script injection when rendering a user's nickname, which should you use?**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `document.write()`

> Explanation: `textContent` escapes special characters and displays pure text, preventing HTML/script execution.

**5. To stop a `submit` event from reloading the page, call:**
- [x] `event.preventDefault()`
- [ ] `event.stopPropagation()`
- [ ] `event.preventDefaultAll()`

> Explanation: `preventDefault()` stops the browser's default action; `stopPropagation()` stops event bubbling.

**6. Which is NOT one of a Promise's three states?**
- [x] `cancelled`
- [ ] `pending`
- [ ] `rejected`

> Explanation: Promises only exist in `pending`, `fulfilled`, or `rejected` states.

**7. How does `fetch` handle an HTTP 500 status code?**
- [x] The Promise still fulfills; you must check `response.ok`
- [ ] It automatically triggers `catch`
- [ ] It returns `undefined`

> Explanation: `fetch` only rejects on network failure; HTTP errors require checking `response.ok`.

**8. What is the correct combination for sending a JSON request body?**
- [x] `headers: { 'Content-Type': 'application/json' }` with `body: JSON.stringify(data)`
- [ ] `body: JSON.parse(data)` with no headers
- [ ] Passing a plain object directly as `body`

> Explanation: Request bodies must be serialized strings (`JSON.stringify`) labeled with the right `Content-Type` header.

**9. To shorten total wait time for two independent API requests, use:**
- [x] `Promise.all`
- [ ] Sequential `await`
- [ ] `setTimeout` in turn

> Explanation: Running requests concurrently bounds total duration by the slowest request rather than summing them.

**10. Which statement about ES modules and error handling is accurate?**
- [x] Load with `type="module"`, connect via `export` / `import`, and catch runtime errors with `try/catch`
- [ ] Modules share global variables and overwrite each other
- [ ] Omitting `catch` blocks doesn't affect error handling

> Explanation: Modules isolate scope and require explicit exports/imports; omitting `catch` swallows errors silently.
:::
