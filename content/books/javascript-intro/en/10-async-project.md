---
title: 'Asynchronous code, fetch and a small project'
order: 10
level: 2
minutes: 28
summary: 'Understand the difference between synchronous and asynchronous code, learn to use Promise and async/await to call fetch for data from the network, and build a small to-do list project with localStorage.'
---

:::note[📌 Chapter overview]
When a user clicks a button or your page asks the network for data, the result is not there “right away”. This chapter shows you **Promise** and **async/await**, gets data from a public API with `fetch`, stores data in the browser with `localStorage`, and finally puts everything you have learned together into a small to-do list project.
:::

## 10-1 Synchronous, asynchronous and callbacks

Ordinary code runs **synchronously**, line by line: the next line waits until the previous one is done. But some things need “waiting” — asking a website for data, for example, may take several seconds. JavaScript does not sit there idly; it handles these things **asynchronously**:

```js
console.log("1. Start");

setTimeout(() => {
  console.log("3. One second later");
}, 1000);

console.log("2. Print this line first");
```

The output is `1. Start` → `2. Print this line first` → `3. One second later`. `setTimeout` only “schedules” a function to run 1000 milliseconds later; the program does not stop and wait for it.

**A callback** is the earliest way of handling asynchronous code: you pass in “what to do later” as a function. But when several asynchronous steps have to run one after another, it turns into this:

```js
step1(() => {
  step2(() => {
    step3(() => {
      // Layers inside layers: this is called "callback hell"
    });
  });
});
```

To solve this problem, JavaScript provides Promise and async/await.

:::tip[💡 Tip]
Even with the time set to 0, `setTimeout(() => console.log("Hi"), 0)` still runs after the current code — because it is put into the “to-do queue” and only gets its turn once the current code has finished.
:::

:::warning[⚠️ Common mistake]
An asynchronous result does not appear straight away. If you set a variable inside `setTimeout` and read it immediately outside, you will get `undefined` — because the function has not run yet.
:::

:::example[📝 Example 1: Working out the order of execution]
**Task**: What does the program below print, in order?

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

**Steps**:

1. First `console.log("A")` runs and prints A.
2. `setTimeout` only schedules a function; it does not run it yet.
3. Next `console.log("C")` runs and prints C.
4. Finally the event loop runs the queued function and prints B.

**Answer**: `A`, `C`, `B`.
:::

:::example[📝 Example 2: Passing a result with a callback]
**Task**: Write a `later(callback)` function that calls `callback("Done")` after 500 milliseconds.

**Steps**:

1. The function takes one `callback` parameter.
2. Use `setTimeout` to run `callback("Done")` after 500 milliseconds.
3. When calling it, use an arrow function to receive the result and print it.

**Answer**:

```js
function later(callback) {
  setTimeout(() => {
    callback("Done");
  }, 500);
}

later((message) => {
  console.log(message);   // Done (about 0.5 seconds later)
});
```
:::

:::quiz[🧠 Quiz 10-1]
**1. In what order does the program below print its output?**

```js
console.log("1");
setTimeout(() => console.log("2"), 0);
console.log("3");
```
- [x] `1` → `3` → `2`
- [ ] `1` → `2` → `3`
- [ ] `2` → `1` → `3`

> Explanation: The setTimeout function is queued and runs only after the current code has finished, so 1 and 3 are printed first.

**2. In asynchronous code, what is a “callback”?**
- [x] A function you pass in to be called at the right moment later
- [ ] A function that runs immediately
- [ ] Printing the code out

> Explanation: A callback is “the function to run later”, called by someone else at the right time.

**3. Why does nesting callbacks deeper and deeper cause “callback hell”?**
- [x] Because several steps have to happen in order, and the code ends up nested layer after layer, hard to read
- [ ] Because functions cannot return a value
- [ ] Because JavaScript does not support functions

> Explanation: Multiple layers of callbacks push the code further to the right and make debugging and maintenance difficult.

**4. What does the second argument of setTimeout mean?**
- [x] The delay in milliseconds
- [ ] The number of times to repeat
- [ ] The command's number

> Explanation: setTimeout(function, milliseconds) waits the given number of milliseconds before running the function.
:::

## 10-2 Promise

**Promise** is an object that stands for “a result that will come in the future”. It has three states:

- **pending**: the starting state.
- **fulfilled**: the result has arrived.
- **rejected**: an error happened.

Use `.then()` to receive the successful result and `.catch()` to receive the reason for failure:

```js
const promise = new Promise((resolve, reject) => {
  setTimeout(() => {
    resolve("Data arrived");
  }, 500);
});

promise
  .then((data) => console.log(data))     // Data arrived
  .catch((error) => console.log(error)); // runs only when there is an error
```

Several asynchronous steps can be chained with `.then`; you can also send several requests at once and use `Promise.all` to wait for them all:

```js
Promise.all([
  Promise.resolve(1),
  Promise.resolve(2),
  Promise.resolve(3),
]).then((values) => console.log(values));   // [1, 2, 3]
```

`Promise.resolve(value)` immediately creates a fulfilled Promise; `Promise.reject(error)` creates a rejected one.

Promise sounds a little abstract, but you **rarely need to write `new Promise` yourself**. In real code you mostly use a Promise returned by something else (such as `fetch`), then pick up the result with `await` (next section).

:::tip[💡 Tip]
`return` a new Promise inside `.then()` and you can keep chaining `.then()`. If all you want is to handle things in order, `async/await` reads more like ordinary code.
:::

:::warning[⚠️ Common mistake]
If a Promise fails and nothing handles it with `.catch()`, the browser console shows an `Uncaught (in promise)` error message. Remember to add `catch`, or use `try / catch` (with await).
:::

:::example[📝 Example 1: Promise success and failure]
**Task**: Write a `checkScore(score)` that returns a successful Promise (value “Pass”) when the score is 60 or more, and a failed Promise (error “Fail”) otherwise. Print both cases.

**Steps**:

1. Use `new Promise((resolve, reject) => { ... })`.
2. If the condition holds, `resolve("Pass")`; otherwise `reject(new Error("Fail"))`.
3. Use `.then` and `.catch` to print the result.

**Answer**:

```js
function checkScore(score) {
  return new Promise((resolve, reject) => {
    if (score >= 60) {
      resolve("Pass");
    } else {
      reject(new Error("Fail"));
    }
  });
}

checkScore(80).then((msg) => console.log(msg));        // Pass
checkScore(50).catch((err) => console.log(err.message)); // Fail
```
:::

:::example[📝 Example 2: Waiting in parallel]
**Task**: Use `Promise.all` to wait for three already-fulfilled Promises at the same time, and print the array of their results.

**Steps**:

1. Make an array holding three `Promise.resolve(...)`.
2. Wrap it in `Promise.all([...])`.
3. Use `.then` to print the values.

**Answer**:

```js
Promise.all([
  Promise.resolve("A"),
  Promise.resolve("B"),
  Promise.resolve("C"),
]).then((values) => console.log(values));   // ["A", "B", "C"]
```
:::

:::quiz[🧠 Quiz 10-2]
**1. Which of the following is not one of the three states of a Promise?**
- [x] cancelled
- [ ] pending
- [ ] fulfilled

> Explanation: The states of a Promise are pending, fulfilled and rejected.

**2. Which method catches the reason a Promise failed?**
- [x] `.catch()`
- [ ] `.then()`
- [ ] `.finallyOnly()`

> Explanation: .then() receives the successful result; .catch() receives the reason for failure.

**3. What does `Promise.resolve(42).then((v) => console.log(v))` print?**
- [x] `42`
- [ ] `undefined`
- [ ] `Promise`

> Explanation: Promise.resolve(42) is a fulfilled Promise with the value 42, so then receives 42.

**4. Which method is best for waiting until three asynchronous tasks have all finished and then handling the results at once?**
- [x] `Promise.all`
- [ ] `Promise.race`
- [ ] `setTimeout`

> Explanation: Promise.all waits for every Promise in the array to finish, then returns an array of results.
:::

## 10-3 async/await and fetch

**async/await** is a cleaner way of using Promise. Put `async` in front of a function, and inside it you can use `await` to “wait” for a Promise's result:

```js
async function loadData() {
  const result = await Promise.resolve("Data");
  console.log(result);   // Data
}

loadData();
```

`await` pauses the execution of that function until the Promise settles, then continues; but it does **not** block other code.

A function marked `async` always returns a Promise; to get the value it returns, use `.then()` or `await` it inside another async function.

**fetch** is the function built into the browser for sending HTTP requests; it returns a Promise. Getting JSON data from the network usually takes two steps:

```js
async function getWeather() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
  );
  const data = await response.json();
  console.log(data.current_weather.temperature);
}

getWeather();
```

Breaking it down:

1. `await fetch(url)`: send the request and wait for the server's response (you get `response`).
2. `await response.json()`: parse the response body into a JavaScript object (this is asynchronous too).
3. `data.current_weather.temperature`: pull out the field you want.

**Handling errors**: wrap it in `try / catch`. Checking `response.ok` tells you whether the request succeeded (status code 200–299):

```js
async function getWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const data = await response.json();
    console.log(`Temperature: ${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("Failed to get data:", error.message);
  }
}

getWeather();
```

:::tip[💡 Tip]
In the browser's developer tools, the “Network” tab shows the request and response of every `fetch` — the best helper for debugging API problems.
:::

:::warning[⚠️ Common mistake]
`fetch` only rejects when something fails at the network level; when the server returns 404 or 500 it does not reject — instead `response.ok` becomes `false`. So you must check `response.ok` yourself.
:::

:::example[📝 Example 1: Reading weather data]
**Task**: Use `fetch` to get weather data from Open-Meteo and print `current_weather.temperature`.

**Steps**:

1. Use `await fetch(url)` to get the response.
2. Use `await response.json()` to turn the response into an object.
3. Print `data.current_weather.temperature`.

**Answer**:

```js
async function showWeather() {
  const response = await fetch(
    "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
  );
  const data = await response.json();
  console.log(data.current_weather.temperature);
}

showWeather();
```
:::

:::example[📝 Example 2: Adding error handling]
**Task**: Add a check to the previous example that throws an error when response.ok is false, and print the error message with try / catch.

**Steps**:

1. After `await fetch(...)`, check `response.ok`.
2. If it is not OK, `throw new Error(...)`.
3. Wrap it in `try / catch`, and on error print with `error.message`.

**Answer**:

```js
async function showWeather() {
  try {
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current_weather=true"
    );
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }
    const data = await response.json();
    console.log(`Temperature: ${data.current_weather.temperature}°C`);
  } catch (error) {
    console.log("Failed to get data:", error.message);
  }
}

showWeather();
```
:::

:::quiz[🧠 Quiz 10-3]
**1. Inside an async function, which keyword do you use to wait for a Promise's result?**
- [x] `await`
- [ ] `wait`
- [ ] `defer`

> Explanation: await waits for a Promise to finish and gives you its result; it must be written inside an async function.

**2. What does `await response.json()` do?**
- [x] Parses the response body into a JavaScript object
- [ ] Turns an object into a JSON string
- [ ] Sends a new request

> Explanation: response.json() reads the response and parses it into a JavaScript object or array.

**3. When does the Promise returned by fetch reject?**
- [x] On a network-level failure (for example, no connection or unable to connect)
- [ ] When the server returns 404
- [ ] When the returned JSON is not an object

> Explanation: When the server returns 404 or 500, fetch still succeeds; use response.ok to check.

**4. To tell whether an HTTP request succeeded (status code 200–299), which property should you check?**
- [x] `response.ok`
- [ ] `response.status === 200` is always enough
- [ ] `response.success`

> Explanation: response.ok is true for status codes 200–299; also remember that 200 is not the only success status.
:::

## 10-4 Building a to-do list with localStorage

After all that groundwork, let's put what you have learned together into a to-do list that is “still there after you reload”.

**localStorage** lets the browser store data on your own computer; close the tab and open it again and the data is still there. It can only store strings, so an object has to go through `JSON.stringify()` first, and on reading it comes back through `JSON.parse()`:

```js
localStorage.setItem("name", "Ming");
console.log(localStorage.getItem("name"));   // Ming

localStorage.setItem("user", JSON.stringify({ name: "Ming" }));
const user = JSON.parse(localStorage.getItem("user"));
console.log(user.name);   // Ming

localStorage.removeItem("name");
```

**Small project: to-do list**

Prepare an HTML file; open it in the browser and it works:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>To-do list</title>
</head>
<body>
  <h1>To-do list</h1>
  <form id="form">
    <input id="input" placeholder="Enter a new item" />
    <button type="submit">Add</button>
  </form>
  <ul id="list"></ul>

  <script>
    const form = document.querySelector("#form");
    const input = document.querySelector("#input");
    const list = document.querySelector("#list");

    // Read the data back from localStorage; if there is none, use an empty array
    let todos = JSON.parse(localStorage.getItem("todos") ?? "[]");

    function save() {
      localStorage.setItem("todos", JSON.stringify(todos));
    }

    function render() {
      list.textContent = "";
      for (const todo of todos) {
        const li = document.createElement("li");
        li.textContent = todo;
        list.append(li);
      }
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (text === "") return;

      todos.push(text);
      save();
      render();
      input.value = "";
    });

    render();
  </script>
</body>
</html>
```

Which of the things you learned earlier does this small project use?

- Arrays and `push` (Chapter 6)
- Objects, `JSON.stringify` / `JSON.parse` (Chapter 7)
- `try / catch` (Chapter 8)
- Selecting DOM elements and creating elements (Chapter 9)
- The form `submit` event and `preventDefault` (Chapter 9)
- `??` nullish coalescing (Chapter 7)

:::tip[💡 Tip]
`localStorage.getItem("todos")` is `null` when there is no data; use `?? "[]"` to give it the default value `"[]"`, so that `JSON.parse` gets an empty array instead of failing.
:::

:::warning[⚠️ Common mistake]
localStorage can only store strings. Storing an array directly turns it into a string like `"a,b"`, and reading it back gives you a string, not an array. Always store with `JSON.stringify()` and read with `JSON.parse()`.
:::

:::example[📝 Example 1: Storing an array]
**Task**: Store `["Buy milk", "Do homework"]` in localStorage (key `todos`), then read it back and print the first item.

**Steps**:

1. `JSON.stringify` turns the array into a string, then `setItem` stores it.
2. `getItem` reads the string back; use `JSON.parse` to turn it into an array again.
3. Take index 0.

**Answer**:

```js
localStorage.setItem("todos", JSON.stringify(["Buy milk", "Do homework"]));
const todos = JSON.parse(localStorage.getItem("todos"));
console.log(todos[0]);   // Buy milk
```
:::

:::example[📝 Example 2: Clearing data]
**Task**: Delete `todos` from localStorage and confirm that reading it gives `null`.

**Steps**:

1. Use `localStorage.removeItem("todos")`.
2. `getItem("todos")` will give `null`.

**Answer**:

```js
localStorage.removeItem("todos");
console.log(localStorage.getItem("todos"));   // null
```
:::

:::quiz[🧠 Quiz 10-4]
**1. What data type can localStorage store?**
- [x] Strings
- [ ] Arrays
- [ ] Any type can be stored directly

> Explanation: localStorage can only store strings; objects and arrays have to be turned into JSON strings first.

**2. What should you do first to store an object in localStorage?**
- [x] `JSON.stringify(obj)`
- [ ] `JSON.parse(obj)`
- [ ] `obj.toString()` is enough

> Explanation: An object has to be turned into a string with JSON.stringify() before it can be stored in localStorage.

**3. For `JSON.parse(localStorage.getItem("todos") ?? "[]")`, what do you get when the key does not exist?**
- [x] An empty array `[]`
- [ ] `null`
- [ ] An error

> Explanation: getItem returns null; `?? "[]"` turns it into "[]", and JSON.parse then turns that into an empty array.

**4. Which method deletes an item from localStorage?**
- [x] `localStorage.removeItem("key")`
- [ ] `localStorage.delete("key")`
- [ ] `localStorage.clear("key")`

> Explanation: removeItem deletes the specified key; clear() wipes all the data.
:::

:::try[🧪 Try it]
Save this section's “to-do list” HTML as `todo.html` and open it in the browser: add a few items, reload the page, and see whether the data is still there. Then open the developer tools → Application tab → Local Storage and look at what is stored inside.
:::

:::challenge[🔥 Challenge]
Add a “delete” feature to the to-do list: put an “✕” button after each item; pressing it removes the matching item from the array, saves again and re-renders. Hint: use `splice`, `render()` and `addEventListener("click", ...)`.
:::

:::key[🔑 Key terms]
**Synchronous**: runs line by line in order. **Asynchronous**: does not wait; it schedules something to run later. **Callback function**: a function that is called later. **Promise**: an object representing a future result, with three states: pending / fulfilled / rejected. **then / catch**: methods for receiving the successful result / the reason for failure. **Promise.all**: waits for several Promises to all finish. **async**: marks a function as asynchronous; it returns a Promise. **await**: waits for a Promise's result inside an async function. **fetch**: the function that sends HTTP requests, returning a Promise. **response.ok**: whether the HTTP status code is in 200–299. **response.json()**: parses the response into an object. **localStorage**: local storage provided by the browser (strings only). **JSON.stringify / JSON.parse**: convert between objects and JSON strings. **To-do list project**: a small app combining the DOM, events, arrays and localStorage.
:::

:::exam[🏆 Chapter 10 test]
**1. Which line below is printed first?**

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```
- [x] `A`
- [ ] `B`
- [ ] `C`

> Explanation: The program runs from top to bottom, so A is printed first; the setTimeout function is queued and runs last.

**2. What are the three states of a Promise?**
- [x] pending, fulfilled, rejected
- [ ] loading, done, stop
- [ ] start, wait, end

> Explanation: A Promise has three states: pending, fulfilled and rejected.

**3. Which method receives the successful result of a Promise?**
- [x] `.then()`
- [ ] `.catch()`
- [ ] `.wait()`

> Explanation: .then() receives the successful result, .catch() receives the reason for failure.

**4. Which keyword do you use inside an async function to wait for an asynchronous result?**
- [x] `await`
- [ ] `yield` can only be used for await
- [ ] `wait`

> Explanation: await is used to wait for a Promise and must be written inside an async function.

**5. What is `await response.json()` used for?**
- [x] Parsing the response body into a JavaScript object
- [ ] Turning an object into a JSON string
- [ ] Closing the connection

> Explanation: response.json() returns the parsed object; put await in front to wait for it to finish.

**6. What happens when fetch meets an HTTP 404?**
- [x] The Promise still fulfills, but `response.ok` is false
- [ ] The Promise rejects immediately
- [ ] The browser forces the page to close

> Explanation: fetch only rejects on network failure; HTTP errors have to be checked with response.ok.

**7. Which method waits for three Promises to all finish?**
- [x] `Promise.all`
- [ ] `Promise.one`
- [ ] `Promise.then`

> Explanation: Promise.all waits for all the Promises to finish, then returns an array of results.

**8. What does localStorage's `getItem` method return when the key does not exist?**
- [x] `null`
- [ ] `undefined`
- [ ] An empty string

> Explanation: getItem returns null when it cannot find the key.

**9. What is the correct way to store an array in localStorage?**
- [x] `JSON.stringify` it into a string first, then store it
- [ ] Store it directly; it turns into an array automatically
- [ ] Store it as a number

> Explanation: localStorage can only store strings, so an array has to be converted with JSON.stringify first.

**10. Where is localStorage data stored?**
- [x] In the reader's browser (on the local machine)
- [ ] In the website's server database
- [ ] On a cloud drive

> Explanation: localStorage is stored in the user's own browser, not on the server.

**11. Which event lets you read what the user has typed in a form?**
- [x] The `input` event (or read `input.value`)
- [ ] The `click` event always works
- [ ] Only `keydown` can get the value

> Explanation: The input event fires when the user types, and event.target.value gives the current value.

**12. In asynchronous code, can `try / catch` catch an error from `await`?**
- [x] Yes — when await fails it throws an error, which try / catch catches
- [ ] No, you can only use .then
- [ ] Only for number types

> Explanation: In an async function, awaiting a failed Promise throws an error, which try / catch can catch.
:::
