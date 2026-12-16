---
title: 'Objects: organising data by name'
order: 7
level: 2
minutes: 22
summary: 'Learn to group related data with objects, read and change properties, use methods and this, and get to know destructuring, spread, JSON and optional chaining.'
---

:::note[📌 Chapter overview]
A person has a name, an age and an email address, and keeping them in three separate variables gets confusing fast. **Objects** (object) let us put related data into one container and get at it by name (key). This chapter is about reading objects, methods and `this`, plus handy techniques such as destructuring, spread and JSON.
:::

## 7-1 Object basics

**Objects** are created with curly braces `{}`. The data inside comes as “key and value” pairs called **properties** (property):

```js
const person = {
  name: "Ming",
  age: 20,
  city: "Taipei",
};

console.log(person.name);      // Ming
console.log(person["age"]);    // 20
console.log(person);           // { name: 'Ming', age: 20, city: 'Taipei' }
```

There are two ways to read a property:

| Way | Syntax | When to use it |
| --- | --- | --- |
| Dot notation | `person.name` | The property name is fixed |
| Square brackets | `person["name"]` | The property name is held in a variable, or contains special characters |

```js
const key = "age";
console.log(person[key]);   // 20 (the variable's value is used as the property name)
```

**Adding and changing** properties:

```js
person.age = 21;              // change
person.email = "a@b.com";     // add
console.log(person);
delete person.city;           // delete
console.log(person);
```

**Nested objects**: a property can also hold another object or an array.

```js
const student = {
  name: "Mei",
  scores: [90, 85, 78],
  contact: {
    email: "mei@example.com",
    phone: "0900-000-000",
  },
};

console.log(student.contact.email);   // mei@example.com
console.log(student.scores[1]);       // 85
console.log(student.name);            // Mei
```

The difference between objects and arrays: **arrays are read by position (index), objects by name (key)**. When you are not sure whether a property exists, you can check with `in`:

```js
console.log("name" in student);   // true
console.log("address" in student); // false
```

:::tip[💡 Tip]
If the property name is decided by a variable, use brackets: `person[fieldName]`. If the property name contains a space or a hyphen (for example `"full name"`), only brackets will work: `person["full name"]`.
:::

:::warning[⚠️ Common mistake]
Reading a property that does not exist does not raise an error; you just get `undefined`: `person.height` is `undefined`. If you then try something like `.length` on it, you get a `TypeError`.
:::

:::example[📝 Example 1: Creating and reading]
**Task**: Create a `book` object with three properties, `title` ("JavaScript Basics"), `pages` (320) and `author` ("Alan"), and print the title and the number of pages.

**Steps**:

1. Create the object with curly braces, separating property names and values with colons.
2. Use `book.title` to get the title.
3. Use `book.pages` to get the number of pages.

**Answer**:

```js
const book = { title: "JavaScript Basics", pages: 320, author: "Alan" };
console.log(book.title);   // JavaScript Basics
console.log(book.pages);   // 320
```
:::

:::example[📝 Example 2: Changing and adding properties]
**Task**: Change the age of `person` to 21, add an `email` property, and finally delete `city`.

**Steps**:

1. `person.age = 21;` changes it.
2. `person.email = "ming@example.com";` adds it.
3. `delete person.city;` deletes it.

**Answer**:

```js
const person = { name: "Ming", age: 20, city: "Taipei" };
person.age = 21;
person.email = "ming@example.com";
delete person.city;
console.log(person);   // { name: 'Ming', age: 21, email: 'ming@example.com' }
```
:::

:::quiz[🧠 Quiz 7-1]
**1. For `const p = { a: 1, b: 2 };`, what is `p.b`?**
- [x] `2`
- [ ] `1`
- [ ] `undefined`

> Explanation: p.b reads the value whose key is b, which is 2.

**2. Which of the following gets the property of an object that the variable `key` points to?**
- [x] `obj[key]`
- [ ] `obj.key` always corresponds to the variable's value
- [ ] `obj(key)`

> Explanation: Brackets use the value of the variable as the property name; obj.key means the fixed name "key".

**3. What do you get when you read a property that does not exist on an object?**
- [x] `undefined`
- [ ] An error appears at once
- [ ] `null`

> Explanation: Reading a property that does not exist returns undefined; it does not throw an error at the moment of reading.

**4. What is the main difference between objects and arrays?**
- [x] Arrays are read by index (position), objects by name (key)
- [ ] Arrays cannot hold strings
- [ ] Objects cannot be changed

> Explanation: Arrays go by index position and objects by key name; that is the fundamental difference between the two.
:::

## 7-2 Objects, methods and this

Objects can hold not only data but also functions. A function kept in an object is called a **method** (method):

```js
const counter = {
  count: 0,
  increment() {
    this.count++;
    return this.count;
  },
};

console.log(counter.increment());   // 1
console.log(counter.increment());   // 2
console.log(counter.count);         // 2
```

`increment() { ... }` is shorthand for `increment: function () { ... }`.

Inside a method, `this` means “the object that called this method”:

```js
const user = {
  name: "Ming",
  introduce() {
    return `I am ${this.name}`;
  },
};
console.log(user.introduce());   // I am Ming
```

**Note that arrow functions have no `this` of their own**: if you write a method in an object with an arrow function, `this` will not point to that object:

```js
const bad = {
  name: "Ming",
  introduce: () => `I am ${this.name}`,   // this is not bad
};
console.log(bad.introduce());   // I am undefined
```

So: **for object methods, use an ordinary function (or method shorthand), not an arrow function.**

:::tip[💡 Tip]
If a method needs a small inner function (for example inside `forEach`), you can first save `const self = this;` outside it, or just use an arrow function (an arrow function inherits the `this` of the enclosing method).
:::

:::warning[⚠️ Common mistake]
Taking a method out on its own and calling it loses `this`: `const fn = counter.increment; fn();` gives an error or returns `undefined`. Keep the object with it: `counter.increment()`.
:::

:::example[📝 Example 1: A method that introduces itself]
**Task**: Create a `student` object with `name` and `score`, and write a method `report()` that returns “Ming scored 90 points”.

**Steps**:

1. Put `name` and `score` in the object.
2. Write `report() { ... }` using method shorthand.
3. Inside the method, use `this.name` and `this.score`.

**Answer**:

```js
const student = {
  name: "Ming",
  score: 90,
  report() {
    return `${this.name} scored ${this.score} points`;
  },
};
console.log(student.report());   // Ming scored 90 points
```
:::

:::example[📝 Example 2: Why does it print undefined?]
**Task**: The program below prints “I am undefined”. Where is the problem?

```js
const user = {
  name: "Mei",
  introduce: () => `I am ${this.name}`,
};
console.log(user.introduce());
```

**Steps**:

1. `introduce` is written as an arrow function.
2. An arrow function has no `this` of its own and uses the outer (global) `this`.
3. The global `this` has no `name` property → `undefined`.

**Answer**: Change `introduce` into an ordinary method: `introduce() { return \`I am ${this.name}\`; }`.
:::

:::quiz[🧠 Quiz 7-2]
**1. Inside an object's method, what does `this` mean?**
- [x] The object that called this method
- [ ] The function itself
- [ ] The browser's address

> Explanation: In a method, this points to “the object that called the method”.

**2. Which of the following is suitable as a method of an object?**
- [x] `name() { return this.name; }`
- [ ] `name: () => this.name`
- [ ] `name = this.name`

> Explanation: An arrow function has no this of its own, so it is not suitable as an object method.

**3. For `const counter = { count: 0, inc() { this.count++; return this.count; } };`, after calling `counter.inc()` twice, what is `counter.count`?**
- [x] `2`
- [ ] `1`
- [ ] `0`

> Explanation: Each call to inc adds 1 to the object's count, so after two calls it is 2.

**4. Why can taking a method out and calling it on its own go wrong?**
- [x] It loses the original this target
- [ ] The method is deleted automatically
- [ ] The object turns into an array

> Explanation: this depends on “how it is called”; called on its own, this no longer points to the original object.
:::

## 7-3 Destructuring, spread and optional chaining

**Object destructuring**: pull the properties of an object out into variables in one go.

```js
const user = { name: "Ming", age: 20, city: "Taipei" };
const { name, age } = user;
console.log(name);   // Ming
console.log(age);    // 20
```

You can rename them and set default values:

```js
const { name: userName, city = "not set" } = user;
console.log(userName);   // Ming
```

Function parameters can use destructuring too:

```js
function greet({ name, age }) {
  return `${name}, ${age} years old`;
}
console.log(greet({ name: "Hua", age: 18 }));   // Hua, 18 years old
```

**Spreading objects**: copy the properties of an object, or merge several objects.

```js
const base = { name: "Ming", age: 20 };
const copy = { ...base, city: "Taipei" };
console.log(copy);   // { name: 'Ming', age: 20, city: 'Taipei' }

const merged = { ...base, age: 21 };   // later properties override earlier ones
console.log(merged.age);   // 21
```

**Walking through the keys and values of an object**: `Object.keys()`, `Object.values()`, `Object.entries()`.

```js
const scores = { Chinese: 85, Maths: 92, English: 78 };
console.log(Object.keys(scores));    // ['Chinese', 'Maths', 'English']
console.log(Object.values(scores));  // [85, 92, 78]

for (const [subject, score] of Object.entries(scores)) {
  console.log(`${subject}: ${score}`);
}
```

**Optional chaining `?.`**: stops safely when it meets `null` or `undefined`, instead of throwing an error.

```js
const student = { name: "Mei", contact: null };
console.log(student.contact?.email);   // undefined (no error)
```

**Nullish coalescing `??`**: uses the right-hand value only when the left side is `null` or `undefined` (unlike `||`, `0` and `""` are not replaced).

```js
const count = 0;
console.log(count || 5);   // 5 (0 is falsy, so it is replaced)
console.log(count ?? 5);   // 0 (0 is not null/undefined, so it is kept)
```

:::tip[💡 Tip]
When handling an API response that “might have no data”, a common pattern is `data?.items ?? []`: use `data.items` if it is there, otherwise an empty array. This avoids errors later on.
:::

:::warning[⚠️ Common mistake]
If you destructure with `const { name } = user;` and `user` is `undefined`, it throws a `TypeError`. When you are not sure the object exists, use `?.` first or add a default: `const { name } = user ?? {};`.
:::

:::example[📝 Example 1: Destructuring and default values]
**Task**: The object `{ name: "Ming" }` has no `age` property. Destructure it to get `name` and `age`, and let `age` default to 18.

**Steps**:

1. Use `const { name, age = 18 } = user;`.
2. There is no `age` property, so the default value 18 is used.
3. Print both variables.

**Answer**:

```js
const user = { name: "Ming" };
const { name, age = 18 } = user;
console.log(name);   // Ming
console.log(age);    // 18
```
:::

:::example[📝 Example 2: Reading nested data safely]
**Task**: With `const data = { user: null };`, get `data.user.name` without an error.

**Steps**:

1. `data.user` is `null`.
2. Writing `data.user.name` directly gives a TypeError.
3. Use optional chaining: `data.user?.name`, which gives `undefined`.

**Answer**:

```js
const data = { user: null };
console.log(data.user?.name);   // undefined
```
:::

:::quiz[🧠 Quiz 7-3]
**1. After `const { a, b } = { a: 1, b: 2 };`, what is `a + b`?**
- [x] `3`
- [ ] `12`
- [ ] `undefined`

> Explanation: Destructuring gives a the value 1 and b the value 2, so the sum is 3.

**2. Which of the following gives null-safe property access?**
- [x] `obj?.name`
- [ ] `obj?.name` is exactly the same as `obj.name`
- [ ] `obj..name`

> Explanation: `?.` returns undefined when obj is null or undefined, instead of throwing an error.

**3. What is the result of `const x = 0; console.log(x ?? 10);`?**
- [x] `0`
- [ ] `10`
- [ ] `null`

> Explanation: ?? uses the right side only when the left side is null or undefined; 0 is kept.

**4. What does `{ ...a, b: 2 }` do?**
- [x] Copies the properties of a and adds b
- [ ] Turns a into an array
- [ ] Deletes the properties of a

> Explanation: Object spread copies all the properties of a into a new object, then adds b.
:::

## 7-4 JSON and arrays of objects

In real programs, objects are often kept in arrays, forming “one record after another”. This is called an **array of objects**, and it is also the most common format for data returned by an API:

```js
const students = [
  { name: "Ming", score: 82 },
  { name: "Hua", score: 58 },
  { name: "Mei", score: 91 },
];

console.log(students[0].name);   // Ming
console.log(students.map((s) => s.score));   // [82, 58, 91]

const passed = students.filter((s) => s.score >= 60);
console.log(passed.length);   // 2
```

**JSON** is a text format for exchanging data on the web. It looks a lot like a JavaScript object, but the rules are stricter: keys must use double quotes, there are no comments and no functions. JavaScript provides two methods to convert between the two:

```js
const data = { name: "Ming", scores: [90, 80] };

const text = JSON.stringify(data);
console.log(text);   // {"name":"Ming","scores":[90,80]}

const back = JSON.parse(text);
console.log(back.name);   // Ming
```

**Common ways to pull “one field” out of an array of objects**:

```js
const names = students.map((s) => s.name);          // ["Ming", "Hua", "Mei"]
const top = [...students].sort((a, b) => b.score - a.score)[0];
console.log(top.name);   // Mei

const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);    // 77
```

:::tip[💡 Tip]
What you read from old browser data (such as `localStorage`) is a JSON string. Remember to convert it back to an object with `JSON.parse()` before using it; when saving, use `JSON.stringify()` (you will use this in Chapter 10).
:::

:::warning[⚠️ Common mistake]
JSON keys must use double quotes. `'{ name: "Ming" }'` is not valid JSON, and `JSON.parse()` throws a `SyntaxError`. The correct form is `'{"name":"Ming"}'`.
:::

:::example[📝 Example 1: Working out the average score]
**Task**: Use the `students` array to work out the average score.

**Steps**:

1. Use `reduce` to add up each person's score, starting from 0.
2. Divide by `students.length`.
3. The result is 77.

**Answer**:

```js
const students = [
  { name: "Ming", score: 82 },
  { name: "Hua", score: 58 },
  { name: "Mei", score: 91 },
];
const average = students.reduce((sum, s) => sum + s.score, 0) / students.length;
console.log(average);   // 77
```
:::

:::example[📝 Example 2: JSON there and back]
**Task**: Turn `{ id: 1, ok: true }` into a JSON string, then turn it back into an object and print `ok`.

**Steps**:

1. `JSON.stringify({ id: 1, ok: true })` → `'{"id":1,"ok":true}'`.
2. `JSON.parse()` turns it back into an object.
3. Read the `ok` property.

**Answer**:

```js
const text = JSON.stringify({ id: 1, ok: true });
console.log(text);             // {"id":1,"ok":true}
const obj = JSON.parse(text);
console.log(obj.ok);           // true
```
:::

:::quiz[🧠 Quiz 7-4]
**1. Which method do you use to turn an object into a JSON string?**
- [x] `JSON.stringify()`
- [ ] `JSON.parse()`
- [ ] `String()`

> Explanation: JSON.stringify() turns a JavaScript value into a JSON string; JSON.parse() does the opposite.

**2. Which of the following is valid JSON?**
- [x] `{"name":"Ming"}`
- [ ] `{ name: "Ming" }`
- [ ] `{name: 'Ming'}`

> Explanation: JSON keys and strings must both use double quotes, and the quotes around keys cannot be left out.

**3. After `filter((s) => s.score >= 80)` on the array of objects `[{ name: "A", score: 60 }, { name: "B", score: 90 }]`, how many are left?**
- [x] 1
- [ ] 2
- [ ] 0

> Explanation: Only B, with a score of 90, meets >= 80, so one is left.

**4. What is the result of `JSON.parse('{"a":1}')`?**
- [x] The object `{ a: 1 }`
- [ ] The string `'{"a":1}'`
- [ ] The number 1

> Explanation: JSON.parse() turns a JSON string back into a JavaScript object.
:::

:::try[🧪 Try it]
Type the program below into the console, look at the results of destructuring and the rest operator, then change `city` to a property that does not exist and see what you get:

```js
const user = { name: "Mei", age: 18, city: "Taichung" };
const { name, ...others } = user;
console.log(name);     // Mei
console.log(others);   // { age: 18, city: 'Taichung' }
```
:::

:::challenge[🔥 Challenge]
Here is a list of products:
`const items = [{ name: "pen", price: 10 }, { name: "notebook", price: 45 }, { name: "eraser", price: 8 }];`
Use `filter` to find the products that cost 10 yuan or more, use `map` to get their names, and use `reduce` to work out the total price of all the products.
:::

:::key[🔑 Key terms]
**Object**: a container that organises data as keys and values. **Property**: a “key: value” pair inside an object. **Method**: a function kept in an object. **this**: inside a method, points to the object that called it. **Destructuring assignment**: using `const { a, b } = obj` to pull out several properties at once. **Spread operator**: using `{ ...obj }` to copy or merge objects. **Object.keys／values／entries**: get an object's keys, values or key–value pairs. **Optional chaining `?.`**: stops safely when it meets null or undefined. **Nullish coalescing `??`**: uses the right side only when the left side is null or undefined. **JSON**: a text format for exchanging data. **JSON.stringify**: object to string. **JSON.parse**: string to object. **Array of objects**: an array made up of one object after another.
:::

:::exam[🏆 Chapter 7 test]
**1. For `const o = { x: 1, y: 2 };`, what is `o.x`?**
- [x] `1`
- [ ] `2`
- [ ] `"x"`

> Explanation: o.x reads the value of the key x, which is 1.

**2. Which is the correct way to add a property `z` to an object?**
- [x] `o.z = 3;`
- [ ] `o.z(3);`
- [ ] `add o.z = 3;`

> Explanation: Assigning to a new name with dot notation adds the property.

**3. What do you get when you read `o.nothing` (a property that does not exist)?**
- [x] `undefined`
- [ ] The program ends at once
- [ ] `0`

> Explanation: Reading a property that does not exist returns undefined.

**4. Inside an object's method, what does `this` mean?**
- [x] The object that called that method
- [ ] The name of the function
- [ ] The size of the browser window

> Explanation: this points to the object that called the method, letting the method reach the other properties of the same object.

**5. Are arrow functions suitable as object methods?**
- [x] No, because they have no this of their own
- [ ] Yes, and they are better than ordinary functions
- [ ] Only methods dealing with numbers are unsuitable

> Explanation: An arrow function inherits the this of the outer scope and does not point to that object.

**6. After `const { a = 5 } = {};`, what is `a`?**
- [x] `5`
- [ ] `undefined`
- [ ] `0`

> Explanation: The object has no a property, so the default value 5 set in the destructuring is used.

**7. For `const o = { a: 1 }; const p = { ...o, b: 2 };`, what is `p`?**
- [x] `{ a: 1, b: 2 }`
- [ ] `{ b: 2 }`
- [ ] `{ a: 1 }`

> Explanation: Spreading o's properties and adding b gives { a: 1, b: 2 }.

**8. What is the result of `const o = null; console.log(o?.name);`?**
- [x] `undefined`
- [ ] A TypeError appears
- [ ] `null`

> Explanation: Optional chaining returns undefined safely when it meets null.

**9. What is the result of `JSON.stringify({ a: 1 })`?**
- [x] `'{"a":1}'`
- [ ] `{ a: 1 }`
- [ ] `'a: 1'`

> Explanation: JSON.stringify turns the object into a string in JSON format.

**10. Which of the following is valid JSON?**
- [x] `[1, 2, 3]`
- [ ] `{ name: "A" }`
- [ ] `'hello'` (single quotes)

> Explanation: JSON requires double quotes, but arrays, numbers, strings, booleans and null are all valid JSON values; `[1,2,3]` meets the spec.

**11. What is the result of `map((x) => x.n)` on the array of objects `[{ n: 1 }, { n: 2 }, { n: 3 }]`?**
- [x] `[1, 2, 3]`
- [ ] `[{ n: 1 }, { n: 2 }, { n: 3 }]`
- [ ] `6`

> Explanation: map takes out n one by one and returns [1, 2, 3].

**12. What is the result of `const x = null; console.log(x ?? "default");`?**
- [x] `"default"`
- [ ] `null`
- [ ] `undefined`

> Explanation: ?? uses the right-hand value when the left side is null or undefined.
:::
