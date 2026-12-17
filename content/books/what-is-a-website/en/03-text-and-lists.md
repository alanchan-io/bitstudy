---
title: 'Text content: headings, paragraphs, emphasis and lists'
order: 3
level: 1
minutes: 18
summary: 'Build a heading hierarchy with h1 to h6, organise text with paragraphs, line breaks and emphasis tags, learn unordered and ordered lists, and how to write quotations, code and special characters.'
---

:::note[📌 Chapter overview]
The most common content on a web page is text. This chapter covers all the HTML tags for handling text in one go: headings, paragraphs, line breaks, bold, italics, lists, quotations, code, and special characters like `<` that need escaping. Once you have finished, you will be able to put a whole article onto a web page.
:::

## 3-1 Heading hierarchy: h1 to h6

HTML provides six levels of heading tag: `<h1>` to `<h6>`. `<h1>` is the largest and most important, `<h6>` the smallest and least important, splitting down level by level like a book's chapters, sections and subsections.

```html
<h1>My web page</h1>
<h2>Portfolio</h2>
<h3>Web page practice</h3>
<h4>My first project</h4>
<h5>What I learned</h5>
<h6>Further notes</h6>
```

There are a few important rules for heading tags:

- **A page usually has only one `<h1>`**, used as the main heading of the whole page.
- **Do not skip levels**: going straight from `<h2>` to `<h4>` leaves readers and search engines unsure of the structure; go down one level at a time.
- **Headings are structure, not big text**. If you want text to be bigger, use CSS's `font-size`, not an `<h3>` forced onto a sentence just to make it large.

The heading hierarchy also determines the "outline". Browsers, screen readers and search engines all follow the order of `<h1>`, `<h2>` and so on to build a table of contents for the page. Screen reader users can press a shortcut key to jump straight to a particular `<h2>` and start reading.

:::tip[💡 Tip]
Before writing a page, list its outline first: `<h1>` for the main heading, `<h2>` for each block, `<h3>` for sub-topics within a block. Write the outline on paper, then turn it into heading tags, and the page structure will not get messy.
:::

:::warning[⚠️ Common mistake]
Using `<h1>` as "the tag with the biggest text": Mei puts five `<h1>` elements on a page just because she thinks it makes every heading stand out. This leaves search engines unsure what the page is about, and screen readers keep announcing "level-one heading". Leave the appearance of heading sizes to CSS.
:::

:::example[📝 Example 1: What is wrong with this heading structure?]
**Task**: The heading structure below has two problems. Find them.

```html
<h1>Travel notes</h1>
<h2>Trip to Japan</h2>
<h4>Day 1</h4>
<h5>Day 2</h5>
```

**Steps**:

1. It jumps straight from `<h2>` to `<h4>`, missing out `<h3>` — a skipped level.
2. "Day 1" and "Day 2" are at the same level, yet use two different tags, `<h4>` and `<h5>`.
3. They should be put at the same level, for example both `<h3>`.

**Answer**: A skipped level (`h2` → `h4`) and inconsistent levels for headings at the same level; change them to `<h3>Day 1</h3>` and `<h3>Day 2</h3>`.
:::

:::example[📝 Example 2: Outlining an article with headings]
**Task**: An article is about "Learning to cook" and has two main parts, "Getting the ingredients ready" and "Three steps", with "Three steps" further divided into "Washing the vegetables", "Chopping the vegetables" and "Into the pan". Write out the arrangement of heading tags.

**Steps**:

1. The topic of the whole article is the main heading → `<h1>Learning to cook</h1>`.
2. The two main parts are the second level → `<h2>Getting the ingredients ready</h2>`, `<h2>Three steps</h2>`.
3. "Washing the vegetables", "Chopping the vegetables" and "Into the pan" are subsections under "Three steps" → three `<h3>` elements.

**Answer**: `<h1>Learning to cook</h1>`, `<h2>Getting the ingredients ready</h2>`, `<h2>Three steps</h2>`, followed by `<h3>Washing the vegetables</h3>`, `<h3>Chopping the vegetables</h3>` and `<h3>Into the pan</h3>`.
:::

:::quiz[🧠 Quiz 3-1]
**1. Which tag is usually the main heading of a web page?**
- [x] `<h1>`
- [ ] `<h6>`
- [ ] `<p>`

> Explanation: `<h1>` is the most important level of heading, usually used once per page as the main heading; `<h6>` is the smallest sub-heading, and `<p>` is a paragraph.

**2. Which heading order does not skip a level?**
- [x] `<h1>` → `<h2>` → `<h3>`
- [ ] `<h1>` → `<h3>` → `<h2>`
- [ ] `<h2>` → `<h4>` → `<h6>`

> Explanation: Headings should go down one level at a time; `<h1>` → `<h2>` → `<h3>` skips no levels, while the other options all skip intermediate levels.

**3. What is the right way to make a piece of text look bigger?**
- [x] Use CSS to adjust `font-size`
- [ ] Change the text to `<h1>`
- [ ] Paste it three times

> Explanation: Heading tags express "structural level", not font size; appearance is left to CSS.
:::

## 3-2 Paragraphs, line breaks and emphasis

A **paragraph** is wrapped in a `<p>` tag. By default the browser leaves a little space before and after each `<p>`, separating the paragraphs.

```html
<p>This is a paragraph of text.</p>
<p>This is the second paragraph of text.</p>
```

One thing beginners often misunderstand: **pressing Enter to start a new line in the HTML source does not make a new line on the web page**. The browser collapses consecutive whitespace (including newlines) into a single space. To really break a line, there are several ways:

| Need | How to write it | Explanation |
| --- | --- | --- |
| A new paragraph | `<p>...</p><p>...</p>` | The most common approach |
| Force a line break within a paragraph | First line<br>Second line | `<br>` is an empty element meaning "break the line here" |
| Draw a divider line | `<hr>` | Marks a change of topic; also an empty element |

Next, the tags for **emphasising** text:

| Tag | Meaning | Default appearance |
| --- | --- | --- |
| `<strong>...</strong>` | This text is **important** | Bold |
| `<em>...</em>` | This text needs **emphasis of tone** | Italic |
| `<mark>...</mark>` | This text is **marked out** (like a highlighter) | Yellow background |
| `<small>...</small>` | **Smaller text** such as notes and legal notices | Smaller font |

```html
<p>Please <strong>save first</strong>, then press <em>refresh</em>. Remember: <mark>save the file as UTF-8</mark>.</p>
<p><small>This page was last updated in December 2026.</small></p>
```

`<strong>` and `<em>` are not just "bold" and "italic": they also tell screen readers "give this emphasis", and search engines take them into account too.

:::tip[💡 Tip]
When writing an article, one sentence per `<p>` and one topic per `<h2>` reads clearly. Do not cram a whole article into one `<p>` and break it up with a pile of `<br>` tags: the structure gets messy, and changing the layout afterwards is a headache.
:::

:::warning[⚠️ Common mistake]
Do not use `<br>` to create blank space between paragraphs, and do not use `<br><br><br>` to stretch out height. The distance between paragraphs and the size of the blank space are CSS's job; `<br>` is only for when a line really needs to break within the same paragraph of text, such as lines of a poem or an address.
:::

:::example[📝 Example 1: How will this appear on screen?]
**Task**: When the browser opens the HTML below, how will the text be arranged?

```html
<p>First line
Second line</p>
<p>Third line<br>Fourth line</p>
```

**Steps**:

1. Between "First line" and "Second line" in the first `<p>` there is only a newline and no `<br>`, so the browser turns the newline into a space → it displays on one line: "First line Second line".
2. Between "Third line" and "Fourth line" in the second `<p>` there is a `<br>` → it really breaks the line.
3. The two `<p>` elements are separate paragraphs, with space between them.

**Answer**: The first paragraph displays as "First line Second line"; the second displays as two lines: "Third line" and "Fourth line".
:::

:::example[📝 Example 2: strong or em?]
**Task**: In the sentence "Do not eat or drink in the laboratory", "do not eat or drink" needs special emphasis, and this is a rule. Should you use `<strong>` or `<em>`? Why?

**Steps**:

1. `<strong>` means "this content is important", with a tone of warning or rule.
2. `<em>` means "emphasis of tone", like raising your voice when speaking.
3. "Do not eat or drink" is an important rule → `<strong>` is more suitable.

**Answer**: Use `<strong>do not eat or drink</strong>`; `<em>` is for emphasising the tone of a particular word (for example "I **really** don't know").
:::

:::quiz[🧠 Quiz 3-2]
**1. When you press Enter in the HTML source, how does the browser display it?**
- [x] It becomes a single space; the line does not break
- [ ] The line always breaks
- [ ] An error message appears

> Explanation: The browser collapses consecutive whitespace and newlines into one space; to break a line you must use `<br>` or split it into two `<p>` elements.

**2. Which tag means "this text is important"?**
- [x] `<strong>`
- [ ] `<em>`
- [ ] `<br>`

> Explanation: `<strong>` means important content and displays in bold by default; `<em>` is emphasis of tone, and `<br>` is a line break.

**3. Which of these is an "empty element" (no closing tag)?**
- [x] `<br>`
- [ ] `<p>`
- [ ] `<strong>`

> Explanation: Tags like `<br>` and `<hr>`, which wrap no content, are called empty elements and need no closing tag.
:::

## 3-3 Lists: ul, ol and dl

When the content is a series of items, a list is clearer than paragraphs. HTML has three kinds of list:

| Kind | Tag | When to use it | Default style |
| --- | --- | --- | --- |
| Unordered list | `<ul>` | Items have no particular order, such as a shopping list or hobbies | Bullet points |
| Ordered list | `<ol>` | Items have an order, such as steps or a ranking | 1. 2. 3. |
| Description list | `<dl>` | Terms and their explanations, such as a glossary | Indented |

Each item in a list is wrapped in `<li>`, and `<li>` must go inside `<ul>`, `<ol>` or `<dl>`:

```html
<h3>Shopping list</h3>
<ul>
  <li>Milk</li>
  <li>Eggs</li>
  <li>Bread</li>
</ul>

<h3>Steps for cooking noodles</h3>
<ol>
  <li>Boil the water</li>
  <li>Put in the noodles</li>
  <li>Wait three minutes, then drain</li>
</ol>
```

Lists can also be **nested**: put another list inside an `<li>`.

```html
<ul>
  <li>Stationery
    <ul>
      <li>Pencil</li>
      <li>Eraser</li>
    </ul>
  </li>
  <li>Drinks</li>
</ul>
```

A description list is a little different: each pair is a `<dt>` (term) and a `<dd>` (description).

```html
<dl>
  <dt>HTML</dt>
  <dd>The language for the content and structure of web pages.</dd>
  <dt>CSS</dt>
  <dd>The language for the appearance and layout of web pages.</dd>
</dl>
```

`<ol>` has two more useful attributes: `start="5"` makes the numbering start at 5, and `reversed` counts the numbers backwards. For the exercises in this book, getting to know the basic usage is enough for now.

:::tip[💡 Tip]
Navigation bars, menus and tables of contents are all really lists in HTML. When you write CSS later you will find that making a menu out of `<ul>` plus `<li>` is especially easy to lay out; that is why the source code of many websites' menus looks like lists.
:::

:::warning[⚠️ Common mistake]
`<li>` cannot go directly inside `<body>`, nor directly inside another `<li>` or anywhere other than a list. It must be wrapped in `<ul>`, `<ol>` or `<dl>`; otherwise the HTML structure breaks the rules, and the browser may go ahead and add tags for you at random.
:::

:::example[📝 Example 1: ul or ol?]
**Task**: Should each of these three items use an unordered list or an ordered list? (A) A website's navigation items: Home, Works, Contact me (B) The three steps to install an app (C) My three hobbies

**Steps**:

1. (A)'s navigation items are just side by side, with no order → unordered list `<ul>`.
2. (B)'s steps have an order that cannot be shuffled → ordered list `<ol>`.
3. (C)'s hobbies have no order → unordered list `<ul>`.

**Answer**: (A) `<ul>`, (B) `<ol>`, (C) `<ul>`.
:::

:::example[📝 Example 2: Finding the list's mistake]
**Task**: This HTML has one mistake. Find it and correct it.

```html
<ul>
  <li>Apple</li>
  <li>Banana</li>
</ul>
<li>Orange</li>
```

**Steps**:

1. The first two items are wrapped in `<ul>...</ul>`, which is fine.
2. `<li>Orange</li>` falls outside the `<ul>` and has no parent.
3. Fix: move `<li>Orange</li>` inside the `<ul>`.

**Answer**: `<li>Orange</li>` must go between `<ul>` and `</ul>`.
:::

:::quiz[🧠 Quiz 3-3]
**1. Which pair of tags should you use to list "the three steps for making coffee"?**
- [x] `<ol>` and `<li>`
- [ ] `<ul>` and `<li>`
- [ ] `<dl>` and `<dt>`

> Explanation: Steps have an order, so use an ordered list `<ol>`, with each item as an `<li>`.

**2. In a list, what is the tag for each individual item?**
- [x] `<li>`
- [ ] `<ul>`
- [ ] `<p>`

> Explanation: `<li>` is a list item; `<ul>` is the whole unordered list.

**3. Which kind of list do `<dt>` and `<dd>` belong to?**
- [x] The description list `<dl>`
- [ ] The unordered list `<ul>`
- [ ] The ordered list `<ol>`

> Explanation: The `<dl>` description list uses `<dt>` for the term and `<dd>` for the explanation, paired up one set at a time.
:::

## 3-4 Quotations, code and special characters

Articles often quote other people, include a piece of code, or use symbols such as `<` and `>`.

There are two kinds of **quotation**:

- `<blockquote>`: a whole, standalone quotation (such as a famous saying); the browser indents it.
- `<q>`: a short quotation within a sentence; the browser adds quotation marks automatically.

```html
<p>My teacher says: <q>Write the HTML first, then the CSS.</q></p>

<blockquote>
  <p>The way of learning is nothing else than seeking out your own lost heart.</p>
</blockquote>
```

There are also two kinds of **code**:

- `<code>`: a short piece of code within a sentence, such as the property `color`.
- `<pre>`: preserves the original spaces and line breaks, good for a large block of code; putting `<code>` inside `<pre>` says "this part is code".

```html
<p>The CSS <code>color</code> property sets the colour of text.</p>

<pre><code>h1 {
  color: #0c6b5d;
}</code></pre>
```

Finally, **special characters**. HTML uses `<` and `>` as the brackets of a tag. So if you want to show the sentence "what does `<p>` mean?" on screen, writing `<p>` directly will be treated as a tag. In that case use a **character entity reference**:

| To show | Write | Name |
| --- | --- | --- |
| `<` | `&lt;` | less than |
| `>` | `&gt;` | greater than |
| `&` | `&amp;` | ampersand |
| `"` | `&quot;` | quotation mark |
| A space | `&nbsp;` | non-breaking space |
| Copyright symbol | `&copy;` | © |

```html
<p>To show a tag on a web page, write it as &lt;p&gt; like this.</p>
<p>&copy; 2026 Mei's personal website</p>
```

:::tip[💡 Tip]
When writing code examples on a web page, whenever the content contains `<`, always replace it with `&lt;`. If you are unsure, paste the whole piece of code into the page and open it in the browser: if the tag has been "eaten", you forgot to escape it.
:::

:::warning[⚠️ Common mistake]
The `&` character itself must be written as `&amp;` in HTML. For example, to show "A & B", writing `A & B` directly usually still displays, but text such as `AT&T` or `&copy;` can be mistaken for a character entity and display wrongly. Writing `A &amp; B` is the safest.
:::

:::example[📝 Example 1: How do you show tag text on screen?]
**Task**: Hua wants to teach HTML on his own web page, and wants to show this line on screen: `<h1>This is a heading</h1>`. Writing it directly in HTML, however, only shows a big "This is a heading". Why? How should he change it?

**Steps**:

1. Writing `<h1>This is a heading</h1>` directly makes the browser treat it as a real heading tag, so it only shows the big words "This is a heading".
2. To turn `<` and `>` into "text", you must use `&lt;` and `&gt;`.
3. Rewrite it as `&lt;h1&gt;This is a heading&lt;/h1&gt;`.

**Answer**: Because `<h1>` is parsed as a tag; rewrite it as `&lt;h1&gt;This is a heading&lt;/h1&gt;` and it displays as written.
:::

:::example[📝 Example 2: code, pre and blockquote: which is which?]
**Task**: Should each of these three items use `<code>`, `<pre>` or `<blockquote>`? (A) The `font-size` property within a sentence (B) A three-line piece of CSS code (C) A quotation of a famous person's words

**Steps**:

1. (A) is a short piece of code within a sentence → use `<code>`.
2. (B) is several lines of code whose indentation and line breaks need preserving → use `<pre><code>...</code></pre>`.
3. (C) is a quotation → use `<blockquote>`.

**Answer**: (A) `<code>`, (B) `<pre>` wrapping `<code>`, (C) `<blockquote>`.
:::

:::quiz[🧠 Quiz 3-4]
**1. To show the two characters "`<p>`" on a web page, how should you write it?**
- [x] `&lt;p&gt;`
- [ ] `<p>`
- [ ] `\&lt;p\&gt;`

> Explanation: `<` and `>` must be written `&lt;` and `&gt;` for the browser to display them as text rather than as a tag.

**2. Which tag keeps a piece of code's original line breaks and indentation?**
- [x] `<pre>`
- [ ] `<p>`
- [ ] `<q>`

> Explanation: `<pre>` preserves spaces and line breaks; `<p>` collapses consecutive spaces into one, and `<q>` is a short quotation.

**3. Which tag is best for a short piece of code like `color` within a sentence?**
- [x] `<code>`
- [ ] `<blockquote>`
- [ ] `<h4>`

> Explanation: `<code>` marks a short piece of code; `<blockquote>` is a whole-block quotation, and `<h4>` is a heading.
:::

:::try[🧪 Try it]
Add a new `about.html` and use the tags from this chapter to write a one-page introduction to yourself: one `<h1>`, two `<h2>` elements, two `<p>` elements each, one `<ul>` list, one `<ol>` list, and at the end a `<blockquote>` with a sentence you like. Save it and open it in the browser, and look at the heading sizes and the bullets and numbers of the lists.
:::

:::challenge[🔥 Challenge]
Write an "HTML tag cheat sheet" page, `cheatsheet.html`: use a `<dl>` to list at least five tags and what they are for; in each `<dd>`, show how the tag is written using `<code>&lt;tag&gt;</code>`. When you are done, right-click "View page source" in the browser and confirm that what you see in the source is `&lt;`, not a real tag.
:::

:::key[🔑 Key terms]
**`<h1>`–`<h6>`**: six levels of heading, showing the hierarchy of content. **`<p>`**: paragraph. **`<br>`**: a forced line break within a paragraph (empty element). **`<hr>`**: a topic divider (empty element). **`<strong>`**: important content, bold by default. **`<em>`**: emphasis of tone, italic by default. **`<mark>`**: marked-out text, yellow background by default. **`<ul>` / `<ol>`**: unordered / ordered list. **`<li>`**: a list item. **`<dl>` / `<dt>` / `<dd>`**: description list, term, description. **`<blockquote>`**: a whole-block quotation. **`<q>`**: a short quotation within a sentence. **`<code>`**: a short piece of code. **`<pre>`**: a block that preserves spaces and line breaks. **Character entity reference**: a way of writing special characters such as `&lt;`.
:::

:::exam[🏆 Chapter 3 test]
**1. How many times does `<h1>` usually appear on a page?**
- [x] Once, as the page's main heading
- [ ] The more the better
- [ ] Not even once

> Explanation: `<h1>` is the main heading of the page, usually one per page; other headings use `<h2>` and below.

**2. How do you start a new paragraph of text?**
- [x] Wrap the different paragraphs in two `<p>` elements
- [ ] Make the font bigger
- [ ] Use `<h4>`

> Explanation: Paragraphs use `<p>`, and one `<p>` is one paragraph; font size and headings are different ideas.

**3. Which tag means "this sentence is important" and is bold by default?**
- [x] `<strong>`
- [ ] `<em>`
- [ ] `<small>`

> Explanation: `<strong>` means important content and is bold by default; `<em>` is italic and `<small>` is smaller note text.

**4. Which pair of tags builds a list "with a particular order"?**
- [x] `<ol>` and `<li>`
- [ ] `<ul>` and `<li>`
- [ ] `<dl>` and `<dt>`

> Explanation: `<ol>` is an ordered list, with numbers generated automatically; `<ul>` is an unordered list; `<dl>` is a description list.

**5. Where must an `<li>` always go?**
- [x] Inside `<ul>`, `<ol>` or `<dl>`
- [ ] Inside `<head>`
- [ ] Inside `<title>`

> Explanation: `<li>` is a list item and must be wrapped by a list tag; lists cannot go inside `<head>` or `<title>`.

**6. What does the `<br>` tag do?**
- [x] Breaks the line within the same paragraph of text
- [ ] Draws a horizontal line
- [ ] Makes bold text

> Explanation: `<br>` is a line break; drawing a horizontal line is `<hr>`, and bold is `<strong>` or CSS.

**7. To show the less-than sign in "5 &lt; 10" on a web page, what should you write?**
- [x] `&lt;`
- [ ] `<`
- [ ] `&amp;`

> Explanation: `<` should be written `&lt;` or `&#60;`; writing `<` directly makes the browser think a tag is starting.

**8. Which tag is suitable for a whole indented block of quoted text?**
- [x] `<blockquote>`
- [ ] `<q>`
- [ ] `<code>`

> Explanation: `<blockquote>` is a whole-block quotation; `<q>` is a short quotation within a sentence, and `<code>` is code.

**9. Which combination is most suitable for showing a three-line piece of CSS code?**
- [x] `<pre><code>...</code></pre>`
- [ ] `<p><strong>...</strong></p>`
- [ ] `<h3>...</h3>`

> Explanation: `<pre>` preserves line breaks and indentation, and `<code>` marks the content as code; the two together are the best fit.

**10. In a description list, which two tags hold the "term" and the "description"?**
- [x] `<dt>` and `<dd>`
- [ ] `<ul>` and `<li>`
- [ ] `<h2>` and `<p>`

> Explanation: Inside `<dl>`, `<dt>` holds the term and `<dd>` holds the description.
:::
