---
title: 'DOM and events: bringing the page to life'
order: 9
level: 2
minutes: 26
summary: 'Get to know the DOM tree: select, change, add and delete page elements, and use addEventListener to handle events such as clicks, typing and form submission.'
---

:::note[📌 Chapter overview]
The earlier chapters wrote programs in the console; this chapter makes JavaScript really change the page: selecting elements, changing text, switching styles, adding items, and reacting when the user clicks or types. This is where “interactive web pages” begin.
:::

## 9-1 Getting to know the DOM and selecting elements

After the browser loads HTML, it turns every tag into a tree of **nodes** called the **DOM** (Document Object Model). JavaScript reads and changes the page through the DOM:

```html
<body>
  <h1 id="title">Welcome</h1>
  <p class="lead">This is the first paragraph</p>
  <ul id="list">
    <li>Item one</li>
    <li>Item two</li>
  </ul>
</body>
```

```js
// Select an element
const title = document.querySelector("#title");
console.log(title.textContent);   // Welcome

const lead = document.querySelector(".lead");   // select by class
const items = document.querySelectorAll("#list li");
console.log(items.length);        // 2

const byId = document.getElementById("title");   // select by id
console.log(byId.textContent);   // Welcome
```

| Method | How to select | Returns |
| --- | --- | --- |
| `document.querySelector(selector)` | CSS selector; the first match | One element, or `null` |
| `document.querySelectorAll(selector)` | CSS selector; all matches | NodeList (works with `forEach`) |
| `document.getElementById(id)` | By id name | One element, or `null` |

CSS selectors: `#id` is an id, `.class` is a class, `tag` is a tag name, and `#list li` means “the li inside #list”.

When no element is found, `querySelector` returns `null`. Acting on it directly causes an error, so check that it exists first:

```js
const box = document.querySelector("#not-found");
if (box) {
  box.textContent = "Found it";
}
```

:::tip[💡 Tip]
In the “Elements” tab of your browser's developer tools, right-click any element → “Copy → Copy selector” to get the CSS selector for it straight away.
:::

:::warning[⚠️ Common mistake]
If you put `<script>` in `<head>`, the elements have not finished loading, so `querySelector` finds nothing and returns `null`. The simplest fix is to put `<script>` at the very end, just before `</body>`, or add `defer`.
:::

:::example[📝 Example 1: Selecting a heading]
**Task**: A page has `<h1 id="title">Welcome</h1>`. Use JavaScript to get it and print its text content.

**Steps**:

1. `document.querySelector("#title")` selects this element.
2. Use `.textContent` to read the text.
3. Print the result, “Welcome”.

**Answer**:

```js
const title = document.querySelector("#title");
console.log(title.textContent);   // Welcome
```
:::

:::example[📝 Example 2: Counting the items]
**Task**: `<ul id="list">` contains three `<li>` elements. Use JavaScript to work out how many items there are.

**Steps**:

1. Use `document.querySelectorAll("#list li")` to select all the li elements.
2. Read `.length`.
3. The result is 3.

**Answer**:

```js
const items = document.querySelectorAll("#list li");
console.log(items.length);   // 3
```
:::

:::quiz[🧠 Quiz 9-1]
**1. What does `document.querySelector(".lead")` select?**
- [x] The first element whose class is lead
- [ ] The element whose id is lead
- [ ] The element whose tag name is lead

> Explanation: A period . means a class selector; # is what stands for an id.

**2. What does `querySelector` return when it cannot find an element?**
- [x] `null`
- [ ] `undefined`
- [ ] An empty string

> Explanation: querySelector returns null when no matching element is found.

**3. Which method should you use to select all the `<li>` elements at once?**
- [x] `document.querySelectorAll("li")`
- [ ] `document.getElementById("li")`
- [ ] `document.querySelector("li")`

> Explanation: querySelectorAll returns every matching element; querySelector takes only the first one.

**4. Why is `<script>` usually placed just before `</body>`?**
- [x] So that the HTML elements have loaded and can be found when selecting
- [ ] So that JavaScript runs faster
- [ ] Because script cannot be placed earlier

> Explanation: The browser parses HTML from top to bottom, so putting it at the end guarantees the elements already exist in the DOM.
:::

## 9-2 Changing content, styles and attributes

Once you have selected an element, you can change its text content and its styles.

```js
const title = document.querySelector("#title");

title.textContent = "Welcome to JavaScript";   // change the text
title.classList.add("highlight");            // add a class
title.style.color = "crimson";               // set an inline style directly
```

**The difference between textContent and innerHTML**:

```js
const box = document.querySelector("#box");

box.textContent = "<strong>bold</strong>";
// on screen: <strong>bold</strong> (plain text)

box.innerHTML = "<strong>bold</strong>";
// on screen: bold (actually rendered bold)
```

`textContent` treats the content as plain text only, so it is safer; `innerHTML` parses the string as HTML. **Never put user input into innerHTML** (it can turn into malicious code, called XSS). In general, use `textContent` to change text.

**classList** is the handiest tool for working with classes:

```js
el.classList.add("active");       // add a class
el.classList.remove("active");    // remove a class
el.classList.toggle("active");    // remove if present, add if not
console.log(el.classList.contains("active"));   // whether it contains the class
```

**Attributes**:

```js
const link = document.querySelector("a");
console.log(link.getAttribute("href"));   // read an attribute
link.setAttribute("href", "https://example.com");
link.href = "https://example.com";        // you can also set it directly by property name
```

:::tip[💡 Tip]
When you want to switch an appearance (for example day/night or on/off), `classList.toggle("active")` together with CSS `.active { ... }` is the cleanest way; try to avoid hard-coding lots of `style` in JavaScript.
:::

:::warning[⚠️ Common mistake]
Putting user input straight into `innerHTML` is a common security hole. Unless you are sure the content is safe HTML, use `textContent`. Also, setting `.textContent` on something that `querySelector` returned as `null` gives a `TypeError`.
:::

:::example[📝 Example 1: Changing button text]
**Task**: There is a `<button id="btn">Send</button>`. Change its text to “Sent” and add the class `done`.

**Steps**:

1. Select `#btn`.
2. Set `textContent = "Sent"`.
3. `classList.add("done")`.

**Answer**:

```js
const btn = document.querySelector("#btn");
btn.textContent = "Sent";
btn.classList.add("done");
```
:::

:::example[📝 Example 2: Showing hint text]
**Task**: The nickname the user typed is `<b>Ming</b>`. What happens if you put it into `innerHTML`? Why use `textContent`?

**Steps**:

1. `innerHTML` treats `<b>Ming</b>` as HTML, so Ming becomes bold.
2. If the user typed something like `<img src=x onerror=...>`, it could run malicious code.
3. With `textContent` the text is shown exactly as written, which is much safer.

**Answer**: Use `textContent` instead, so the nickname is shown as plain text only.
:::

:::quiz[🧠 Quiz 9-2]
**1. Which property should you use to change the text inside an element and avoid it being treated as HTML?**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `value`

> Explanation: textContent treats the content as plain text and does not parse HTML, so it is safer.

**2. What does `el.classList.toggle("active")` do?**
- [x] Removes active if it is there, adds it if it is not
- [ ] Always adds active
- [ ] Deletes the element

> Explanation: toggle means “switch”: remove if present, add if not.

**3. You want to change a link's `href` attribute to `https://example.com`. How can you do it?**
- [x] `link.setAttribute("href", "https://example.com")`
- [ ] `link.textContent = "https://example.com"`
- [ ] `link.remove()`

> Explanation: setAttribute sets an attribute value on an element.

**4. Why is it not a good idea to put user input straight into `innerHTML`?**
- [x] Malicious HTML or code may be injected
- [ ] It makes the browser slower
- [ ] innerHTML can only be used to show numbers

> Explanation: innerHTML parses HTML; if user input contains a script or event attributes it can lead to XSS.
:::

## 9-3 Adding and removing elements

With JavaScript you can add or remove elements on the page dynamically.

```js
const list = document.querySelector("#list");

// create a new element
const item = document.createElement("li");
item.textContent = "Item three";

// add to the end of the list
list.append(item);

// add to the very beginning
list.prepend(item);

// remove from the page
item.remove();
```

**Turning an array into a list** is a very common pattern:

```js
const fruits = ["apple", "banana", "orange"];
const list = document.querySelector("#list");

list.textContent = "";   // clear the existing content first

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```

You can also use `insertAdjacentHTML` or `innerHTML`, but for user data use `createElement` plus `textContent`; it is safe and clear.

Other useful methods:

```js
el.before(newEl);   // insert before el
el.after(newEl);    // insert after el
el.replaceWith(newEl);   // replace el
el.remove();        // remove el
```

:::tip[💡 Tip]
When you want to draw a list again, first clear it with `list.textContent = ""`, then `append` the new elements one by one; this is simpler and less error-prone than “finding and deleting them one at a time”.
:::

:::warning[⚠️ Common mistake]
`append()` takes an “element object”, not a string: `list.append("Item three")` will add it, but if you want to use a string, use `insertAdjacentText` or `createElement` and set `textContent` first. Use `insertAdjacentHTML` only when you are inserting an HTML string.
:::

:::example[📝 Example 1: Adding an item]
**Task**: Add an `<li>` to `#list` with the text “New item”, at the end of the list.

**Steps**:

1. `const li = document.createElement("li");`.
2. `li.textContent = "New item";`.
3. `document.querySelector("#list").append(li);`.

**Answer**:

```js
const li = document.createElement("li");
li.textContent = "New item";
document.querySelector("#list").append(li);
```
:::

:::example[📝 Example 2: Showing an array as a list]
**Task**: Show `["apple", "banana", "orange"]` inside `<ul id="fruit-list">`.

**Steps**:

1. Select `#fruit-list` and clear it.
2. Go through the array, create an `<li>` for each fruit and set its text.
3. Append each `<li>` to the list.

**Answer**:

```js
const fruits = ["apple", "banana", "orange"];
const list = document.querySelector("#fruit-list");
list.textContent = "";

for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.append(li);
}
```
:::

:::quiz[🧠 Quiz 9-3]
**1. Which method should you use to create a new `<li>` element?**
- [x] `document.createElement("li")`
- [ ] `document.query("li")`
- [ ] `document.newElement("li")`

> Explanation: createElement creates a new element node.

**2. Which method adds an element to the end of its parent element?**
- [x] `parent.append(child)`
- [ ] `parent.remove(child)`
- [ ] `child.append(parent)`

> Explanation: append is called on the parent element and adds the child to the end.

**3. What is the simplest way to clear a list?**
- [x] `list.textContent = ""`
- [ ] `list.deleteAll()`
- [ ] `list = null`

> Explanation: Setting textContent to an empty string removes all child nodes, and it is often used to redraw a list.

**4. Which method removes an element from the screen?**
- [x] `el.remove()`
- [ ] `el.hide()`
- [ ] `el.delete()`

> Explanation: remove() removes the element from the DOM.
:::

## 9-4 Events: addEventListener

When the user does something (clicks, types, submits a form), the browser fires an **event** (event). Using `addEventListener`, we can specify “which function to run when the event happens”:

```js
const btn = document.querySelector("#btn");

btn.addEventListener("click", () => {
  console.log("The button was clicked!");
});
```

Common events:

| Event | When it fires |
| --- | --- |
| `click` | When the element is clicked |
| `input` | When you type in an input box or its content changes |
| `change` | When an input box loses focus, a drop-down changes, and so on |
| `submit` | When a form is submitted |
| `keydown`／`keyup` | When a key is pressed／released |

**Reading what the user typed**:

```js
const input = document.querySelector("#name");
const output = document.querySelector("#output");

input.addEventListener("input", (event) => {
  output.textContent = `Hello, ${event.target.value}`;
});
```

The callback function receives an **event object** `event`: `event.target` is the element that fired the event, and `event.target.value` is the current value of the input box.

**Submitting a form**: by default the `submit` event reloads the page; stop it with `event.preventDefault()`:

```js
const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (input.value.trim() === "") return;

  const li = document.createElement("li");
  li.textContent = input.value;
  list.append(li);
  input.value = "";   // clear the input box
});
```

This piece is a tiny to-do list: type text → press Enter → it is added to the list. In chapter 10 we will add saving to `localStorage` so the data is still there after a reload.

:::tip[💡 Tip]
In an event handler, it is very common to stop empty input first with `if (input.value.trim() === "") return;`; `return` leaves the function immediately, so the code after it does not run.
:::

:::warning[⚠️ Common mistake]
If the page keeps reloading after you click the form's submit button, you probably forgot `event.preventDefault()`. Also, `input.value` is always a **string**; remember to convert it with `Number()` before doing arithmetic.
:::

:::example[📝 Example 1: Click counter]
**Task**: There is a button `#btn` and a `<span id="count">0</span>`. Every time the button is clicked, the number goes up by 1.

**Steps**:

1. Prepare the variable `let count = 0;`.
2. Use `addEventListener("click", ...)` to listen to the button.
3. On each click `count++`, and write the new value into the `textContent` of `#count`.

**Answer**:

```js
let count = 0;
const btn = document.querySelector("#btn");
const span = document.querySelector("#count");

btn.addEventListener("click", () => {
  count++;
  span.textContent = count;
});
```
:::

:::example[📝 Example 2: Stopping the form from reloading]
**Task**: Why does the page reload immediately after you press the “Send” button? How do you stop it?

**Steps**:

1. The default behaviour of a form's `submit` event is to submit and reload the page.
2. Call `event.preventDefault()` in the submit handler.
3. After that you can handle the data yourself with JavaScript, with no reload.

**Answer**:

```js
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("Form intercepted, no reload");
});
```
:::

:::quiz[🧠 Quiz 9-4]
**1. Which event should you use to run a function when a button is clicked?**
- [x] `click`
- [ ] `hover`
- [ ] `load`

> Explanation: The click event fires when the user clicks an element.

**2. In an input event, which property of the event object (event) gives you the current value of the input box?**
- [x] `event.target.value`
- [ ] `event.value.target`
- [ ] `event.input`

> Explanation: event.target is the element that fired the event, and value is its value.

**3. A form's submit event keeps reloading the page. Which method stops it?**
- [x] `event.preventDefault()`
- [ ] `event.stop()`
- [ ] `return false` always works

> Explanation: preventDefault() cancels the default behaviour of the event (submitting a form reloads the page).

**4. Which event keeps firing while the user types and the content changes?**
- [x] `input`
- [ ] `click`
- [ ] `submit`

> Explanation: The input event fires when the content of an input box changes; it is good for live previews.
:::

:::try[🧪 Try it]
Create an `index.html` on your own computer, paste in the code below, and open it in a browser: click the button to watch the number change, then change the code and see what happens.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>DOM practice</title>
</head>
<body>
  <h1 id="title">Hello</h1>
  <button id="btn">Click me</button>
  <p id="status">Not clicked yet</p>
  <script>
    const btn = document.querySelector("#btn");
    const status = document.querySelector("#status");
    btn.addEventListener("click", () => {
      status.textContent = "You clicked the button!";
    });
  </script>
</body>
</html>
```
:::

:::challenge[🔥 Challenge]
Make a “to-do list” page: an input box, an “Add” button, and a list. When you press Add or press Enter, turn the text in the input box into a new list item (do not add empty input); clicking an item toggles a strikethrough (use `classList.toggle` together with CSS).
:::

:::key[🔑 Key terms]
**DOM**: the tree of nodes the browser builds after parsing HTML; JavaScript changes the page through it. **querySelector**: selects the first element matching a CSS selector. **querySelectorAll**: selects all matching elements. **textContent**: the text content of an element (plain text). **innerHTML**: the HTML content of an element (parses HTML; watch out for XSS). **classList**: methods for working with an element's classes (add, remove, toggle, contains). **setAttribute／getAttribute**: set and read attributes. **createElement**: creates a new element. **append／prepend**: add an element to the end／beginning. **remove**: removes an element. **Event**: a notification the browser sends when the user does something. **addEventListener**: sets which function to run when an event happens. **Event object event**: contains information such as `target`. **event.target.value**: the current value of an input box. **preventDefault**: cancels the default behaviour of an event.
:::

:::exam[🏆 Chapter 9 test]
**1. Which way of selecting the element with id title is correct?**
- [x] `document.querySelector("#title")`
- [ ] `document.querySelector(".title")`
- [ ] Nothing other than `document.getElementById("title")` works

> Explanation: # is the CSS selector for an id; `.title` is a class.

**2. What does `querySelectorAll("li")` return?**
- [x] A collection of all matching `<li>` elements
- [ ] The first `<li>` found
- [ ] A string

> Explanation: querySelectorAll returns all matching elements (a NodeList).

**3. Which property is best for putting text into an element safely?**
- [x] `textContent`
- [ ] `innerHTML`
- [ ] `outerHTML`

> Explanation: textContent treats the content as plain text, does not parse HTML, and has no XSS risk.

**4. What does `el.classList.toggle("open")` do?**
- [x] Removes open if present, adds it if not
- [ ] Always adds open
- [ ] Always removes open

> Explanation: toggle switches the class; it is the handiest way to make an on/off switch.

**5. Which method should you use to create a new `<div>` element?**
- [x] `document.createElement("div")`
- [ ] `document.querySelector("div")`
- [ ] `document.getDiv()`

> Explanation: createElement creates a new element node.

**6. Which method adds a child element to the end of its parent element?**
- [x] `append`
- [ ] `remove`
- [ ] `querySelector`

> Explanation: append attaches the element to the end of the parent element.

**7. What is the correct way to run some code when the user clicks a button?**
- [x] `btn.addEventListener("click", handler)`
- [ ] Anything other than `btn.onClick = handler` is wrong
- [ ] `click(btn, handler)`

> Explanation: The standard way is addEventListener plus the event name and the handler function.

**8. What is `event.target.value` usually used for?**
- [x] Getting the current value of an input box
- [ ] Getting the position of an element
- [ ] Getting the class of an element

> Explanation: event.target is the element that fired the event, and value is its value.

**9. What is the default behaviour of a form's submit event?**
- [x] Submit the form and reload the page
- [ ] Just print a message
- [ ] Open a new window

> Explanation: By default the form sends the data to the server and the page reloads; usually you stop it with preventDefault().

**10. What does `el.remove()` do?**
- [x] Removes the element from the page
- [ ] Hides the element but keeps its space
- [ ] Clears an input box

> Explanation: remove() deletes the element from the DOM.

**11. Which property reads the text content of an element?**
- [x] `textContent`
- [ ] `value`
- [ ] `style`

> Explanation: textContent is the text inside an element; value is mainly used for form elements.

**12. What is the type of `input.value` for an input box?**
- [x] String
- [ ] Number
- [ ] Boolean

> Explanation: The value of an input box is always a string; remember to convert it with Number() when calculating.
:::
