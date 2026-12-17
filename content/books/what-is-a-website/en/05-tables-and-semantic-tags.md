---
title: 'Tables and semantic tags: giving content meaning'
order: 5
level: 1
minutes: 20
summary: 'Build tables with table, tr, th and td, and learn about headers, merged cells and table captions; then use semantic tags such as header, nav, main, section, article and footer to mark up the skeleton of a whole page.'
---

:::note[📌 Chapter overview]
So far we have learned all sorts of "text tags". This chapter covers two things: first, **tables** — arranging data that has rows and columns; second, **semantic tags** — using tags to tell the browser, search engines and screen readers "this block is navigation, that block is the main content". With semantic tags, your page goes from "a pile of words" to "a structured document".
:::

## 5-1 Table basics: table, tr, th and td

A **table** presents data that has rows and columns, such as a timetable, a report card or a price list. A basic table needs four tags:

| Tag | Full name | What it does |
| --- | --- | --- |
| `<table>` | table | The extent of the whole table |
| `<tr>` | table row | One row of the table (horizontal) |
| `<th>` | table header | A header cell (a heading) |
| `<td>` | table data | A data cell |

```html
<table>
  <caption>My weekly timetable</caption>
  <tr>
    <th>Day</th>
    <th>Morning</th>
    <th>Afternoon</th>
  </tr>
  <tr>
    <td>Monday</td>
    <td>Maths</td>
    <td>PE</td>
  </tr>
  <tr>
    <td>Tuesday</td>
    <td>Chinese</td>
    <td>Art</td>
  </tr>
</table>
```

Browsers add faint grid lines to tables by default, but they are usually not very pretty; later we will use CSS to lay tables out better.

A few things to watch:

- **`<tr>` must go inside `<table>`, and `<td>` and `<th>` must go inside `<tr>`**; the order cannot be reversed.
- `<th>` is bold and centred by default; it means "this cell is a heading", not just another data cell.
- `<caption>` is the title of the whole table and must be the first thing after `<table>` opens. It is displayed above the table and is especially important for screen readers.
- Tables are for presenting **data**, not for layout. If you want two blocks side by side, use CSS layout (you will learn it in Chapter 8), not a table.

:::tip[💡 Tip]
When writing a table, first count "how many cells are in each row". The most common mistake is leaving out a `<td>` in one row, which makes the whole table go crooked. When you are done, open it in the browser and look at the table structure in the developer tools (`F12`).
:::

:::warning[⚠️ Common mistake]
Every row of a table must have the same number of cells. If one row has 2 cells and the others have 3, the browser fills in the gaps with blanks, and the table looks lopsided. When you really need to merge cells, use `colspan` and `rowspan` from the next section.
:::

:::example[📝 Example 1: How many columns does this table have?]
**Task**: Look at the timetable above. Say how many columns and rows the table has, how many cells there are in total, and which cells are the headers.

**Steps**:

1. Each row has 3 cells (`<th>` or `<td>`) → 3 columns.
2. The first row is the header and the next two rows are data → 3 rows.
3. 3 columns × 3 rows = 9 cells. The three `<th>` cells in the first row are the headers.

**Answer**: 3 columns, 3 rows and 9 cells; the headers are the three cells "Day", "Morning" and "Afternoon".
:::

:::example[📝 Example 2: Finding the table's mistake]
**Task**: What is wrong with this table?

```html
<table>
  <tr>
    <th>Item</th>
    <th>Price</th>
  </tr>
  <tr>
    <td>Notebook</td>
    <td>30</td>
    <td>dollars</td>
  </tr>
</table>
```

**Steps**:

1. The first row has 2 cells, but the second row has 3 — the cell counts do not match.
2. "dollars" is the unit of the price and can be written after "30": `<td>30 dollars</td>`.
3. Alternatively, add "unit" to the header row so that every row has 3 cells.

**Answer**: The second row has an extra cell; change `<td>30</td><td>dollars</td>` to `<td>30 dollars</td>` so that every row has 2 cells.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which tag is "one row" of a table?**
- [x] `<tr>`
- [ ] `<td>`
- [ ] `<table>`

> Explanation: `<tr>` is table row; a row holds `<td>` or `<th>` cells.

**2. Which tag is a "header cell"?**
- [x] `<th>`
- [ ] `<td>`
- [ ] `<caption>`

> Explanation: `<th>` is table header and marks a header cell; `<td>` is an ordinary data cell; `<caption>` is the title of the whole table.

**3. Which tag is the title of the whole table?**
- [x] `<caption>`
- [ ] `<title>`
- [ ] `<h1>`

> Explanation: `<caption>` goes inside `<table>` as the table's title; `<title>` is the page title.
:::

## 5-2 Advanced tables: header, body and merged cells

A more complete table divides its content into parts: `<thead>` holds the header, `<tbody>` the data, and `<tfoot>` the final totals. That way CSS can later pin the header in place, or a program can process the data.

```html
<table>
  <caption>Three months of pocket money</caption>
  <thead>
    <tr>
      <th>Month</th>
      <th>Income</th>
      <th>Spending</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>January</td>
      <td>500</td>
      <td>320</td>
    </tr>
    <tr>
      <td>February</td>
      <td>500</td>
      <td>410</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td>Total</td>
      <td>1000</td>
      <td>730</td>
    </tr>
  </tfoot>
</table>
```

**Merged cells** use two attributes:

- `colspan="2"`: this cell **spans two columns horizontally**.
- `rowspan="2"`: this cell **spans two rows vertically**.

```html
<table>
  <tr>
    <th>Subject</th>
    <th>Test 1</th>
    <th>Test 2</th>
  </tr>
  <tr>
    <td>Maths</td>
    <td colspan="2">Absent (on leave for both)</td>
  </tr>
</table>
```

"Test 1" and "Test 2" were two columns, but now one cell spans both, so that row only needs 2 cells (`Maths` and the spanning cell).

The same goes for merging with `rowspan`: the next row down, which is merged into it, needs one fewer cell.

:::tip[💡 Tip]
First draw the table on paper and mark "which cell spans how many columns and rows", then start writing HTML. The danger with merged cells is writing "by feel" — draw it first and how many cells each row needs becomes obvious.
:::

:::warning[⚠️ Common mistake]
After merging cells, **the other cells in that row still have to "add up to the number of columns"**. For example, in a 3-column table that uses `colspan="2"`, only 1 more cell can be written (2 + 1 = 3). Write too many or too few and the whole table slips out of place.
:::

:::example[📝 Example 1: How many cells when one spans two columns?]
**Task**: In a 4-column table, one row should have a cell spanning 3 columns. How many `<td>` cells in total should that row contain?

**Steps**:

1. The whole table has 4 columns.
2. The cell spanning 3 columns occupies the width of 3 columns.
3. What is left is 4 − 3 = 1 column, so the row contains 2 cells in total: one spanning cell and one for the remaining column.

**Answer**: 2 `<td>` cells in total, one of them with `colspan="3"`.
:::

:::example[📝 Example 2: Reading numbers from a table]
**Task**: Looking at the "pocket money" table in 5-2, how much was spent in January? What is the total spending over the three months? Explain which tags you read these numbers from.

**Steps**:

1. The "January" row is inside `<tbody>`, and its third cell, "320", is the spending.
2. The bottom row in `<tfoot>` is "Total", where the "Spending" column shows 730.
3. The headers are in `<thead>`, stating what each column represents.

**Answer**: January's spending is 320 and the three-month total spending is 730; they are read from the third cell of the `<tbody>` data row and the "Total" row of `<tfoot>` respectively.
:::

:::quiz[🧠 Quiz 5-2]
**1. Which tag usually holds a table's "data area"?**
- [x] `<tbody>`
- [ ] `<thead>`
- [ ] `<tfoot>`

> Explanation: `<thead>` is the header, `<tbody>` the main body of data, and `<tfoot>` the footer totals.

**2. Which attribute makes a cell span two columns horizontally?**
- [x] `colspan="2"`
- [ ] `rowspan="2"`
- [ ] `width="2"`

> Explanation: `colspan` is column span; `rowspan` is row span.

**3. In a 3-column table, one row contains `<td colspan="2">…</td>`. How many `<td>` cells in total does that row contain?**
- [x] 2
- [ ] 3
- [ ] 1

> Explanation: The cell spanning 2 columns already takes up 2 columns; the remaining 1 column needs 1 more cell, so there are 2 `<td>` cells in total.
:::

## 5-3 Semantic tags: telling the browser what each block is

So far we have put text, links and images onto the page one at a time. But a whole page is usually divided into several blocks: header, menu, main content, footer. HTML has a whole set of **semantic tags** whose names say "what this block is":

| Tag | What it represents | Common content |
| --- | --- | --- |
| `<header>` | The top of the page or of a block | Site name, logo, main heading |
| `<nav>` | Navigation bar | Menu, table of contents |
| `<main>` | The **main content** of this page | Only one per page |
| `<section>` | A topic block | An "About me" block, a "Works" block |
| `<article>` | A piece of writing that stands on its own | A post, a news item, a card |
| `<aside>` | Supplementary content, sidebar | Adverts, related links, notes |
| `<footer>` | The bottom of the page or of a block | Copyright, contact details |

A page laid out with semantic tags looks roughly like this:

```html
<body>
  <header>
    <h1>Mei's personal website</h1>
    <nav>
      <ul>
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html">About me</a></li>
        <li><a href="projects.html">Works</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <section id="about">
      <h2>About me</h2>
      <p>I am a high-school student who loves building web pages.</p>
    </section>

    <article>
      <h2>My first web page</h2>
      <p>This is the first web page I wrote in Notepad.</p>
    </article>
  </main>

  <aside>
    <h2>A small note</h2>
    <p>This website is still under construction.</p>
  </aside>

  <footer>
    <p>&copy; 2026 Mei</p>
  </footer>
</body>
```

Why not just use `<div>` for everything? Because `<div>` has no meaning in itself. Semantic tags have three benefits:

1. **Screen reader users** can press a shortcut key to jump straight to `<main>` or `<nav>`, without listening to the whole page from the beginning.
2. **Search engines** can understand what is an article and what is navigation, indexing the page more accurately.
3. **You yourself**, coming back to change the page, see `<header>` and know it is the page header — far easier to understand than a pile of `<div>`s.

`<div>` is still useful: it is a "generic container with no semantics at all", used when you need a block purely to hold things and add styling and cannot find a more suitable semantic tag.

:::tip[💡 Tip]
How do you tell `<section>` and `<article>` apart? Ask yourself: "Would this block still make sense taken out on its own?" If it would (like a post or a product) use `<article>`; if it is just a topic block of this page (like "About us") use `<section>`. Also, `<section>` should ideally have its own heading (`<h2>` etc.); a block without a heading is better as a `<div>`.
:::

:::warning[⚠️ Common mistake]
`<main>` can only appear once per page, and it **cannot** be wrapped inside `<header>`, `<nav>`, `<footer>` or `<aside>`. Some people also reuse `<header>` and `<footer>` inside every small block; that is not an error, but do not forget: a header is `<header>`, and the whole page's footer is the last thing in `<body>`.
:::

:::example[📝 Example 1: Which tag does this block need?]
**Task**: Which semantic tag best fits each of these three blocks? (A) The menu bar at the top of the website (B) The main article content on a page (C) The block at the very bottom of the page saying "© 2026 Mei".

**Steps**:

1. The menu bar is navigation → `<nav>` (it can be wrapped inside `<header>`).
2. The main content → `<main>`.
3. The copyright at the bottom → `<footer>`.

**Answer**: (A) `<nav>` (inside `<header>`), (B) `<main>`, (C) `<footer>`.
:::

:::example[📝 Example 2: Who benefits from semantic tags?]
**Task**: Ming says: "I built exactly the same page with `<div>` and it looks identical — why should I use semantic tags?" Give him two benefits.

**Steps**:

1. Visually it may indeed be the same, because semantic tags have no special default styling.
2. The difference is in "meaning": screen readers can jump to `<main>` or `<nav>` for quick navigation.
3. Search engines can also understand the page's structure and main points.

**Answer**: It is friendlier to screen reader users (who can jump quickly to the main content), and search engines and tools can more easily understand the page's structure.
:::

:::quiz[🧠 Quiz 5-3]
**1. Which tag should hold the main content of a page?**
- [x] `<main>`
- [ ] `<aside>`
- [ ] `<footer>`

> Explanation: `<main>` holds this page's main, non-repeated content, and there can only be one per page.

**2. Which tag best suits a website's navigation menu?**
- [x] `<nav>`
- [ ] `<article>`
- [ ] `<section>`

> Explanation: `<nav>` is the navigation block, and it can contain a `<ul>` list of menu links.

**3. Which of these statements is correct?**
- [x] `<div>` has no semantics and is a generic container
- [ ] `<div>` can only hold images
- [ ] `<div>` is the main content of a page

> Explanation: `<div>` does not stand for any particular meaning; it is just a container for holding things, and the main content belongs in `<main>`.
:::

## 5-4 Putting a whole page together with semantic tags

Now combine the skeleton from Chapter 2, the text tags from Chapter 3, the links and images from Chapter 4, and the semantic tags from this chapter, and you have a complete web page. Save the following as `index.html` and open it in a browser:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Mei's personal website</title>
</head>
<body>
  <header>
    <h1>Mei's personal website</h1>
    <nav>
      <ul>
        <li><a href="#about">About me</a></li>
        <li><a href="#works">Works</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <section id="about">
      <h2>About me</h2>
      <img src="images/avatar.jpg" alt="Mei's selfie" width="160" height="160">
      <p>Hello, I'm Mei, and I'm learning to build web pages.</p>
    </section>

    <section id="works">
      <h2>Works</h2>
      <article>
        <h3>My first web page</h3>
        <p>The first page of my life, written in Notepad — <a href="projects/first.html">see the work</a>.</p>
      </article>
    </section>
  </main>

  <footer>
    <p>&copy; 2026 Mei. <a href="mailto:mei@example.com">Email me</a></p>
  </footer>
</body>
</html>
```

This page has no CSS yet, so it looks plain: black text on white, with heading sizes decided by the browser. But its **structure is already complete** — header, navigation, main content, two sections and a footer — and the heading hierarchy is `h1` → `h2` → `h3` with no levels skipped.

There is also a neat accessibility trick: a **skip to main content link**. It lets keyboard users press `Tab` once to skip past the menu and go straight to the main content:

```html
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header>…</header>
  <main id="main">…</main>
</body>
```

With a few lines of CSS, this link stays hidden normally and only appears when `Tab` is pressed (you will learn CSS later).

Finally, once your HTML is written you can have it checked: search for "HTML validator" in a search engine, or go to the W3C online validator (validator.w3.org), upload or paste the file, and it will tell you where a tag was left unclosed or where the structure breaks the rules.

:::tip[💡 Tip]
Press `F12` in the browser to open the developer tools, and the "Elements" tab shows the whole HTML tree as the browser has parsed it. If a tag is missing its closing tag, you will see what the browser has "padded in for you", in a different colour — the fastest way to debug.
:::

:::warning[⚠️ Common mistake]
An `id` **cannot be repeated** within a page. Mei wrote `id="about"` on two `<section>` elements, so the in-page link only jumps to the first one. Every `id` must be unique, and should not use Chinese characters or spaces.
:::

:::example[📝 Example 1: Drawing a structure diagram for this page]
**Task**: Look at the complete page in 5-4. List the top-level elements inside `<body>` in order, and say which two blocks are inside `<main>`.

**Steps**:

1. The direct children of `<body>`, in order, are `<header>`, `<main>` and `<footer>`.
2. `<main>` contains two `<section>` elements: `id="about"` and `id="works"`.
3. The second `<section>` also contains an `<article>`.

**Answer**: The top level is `<header>` → `<main>` → `<footer>`; inside `<main>` are `<section id="about">` and `<section id="works">`.
:::

:::example[📝 Example 2: Finding the structural mistake]
**Task**: Hua says his website has two `<main>` elements, one for the article and one for the sidebar. Is that right?

**Steps**:

1. A page can only have one `<main>`, representing the content this page most wants readers to see.
2. A sidebar is not the main content; it should use `<aside>`.
3. Fix: change the sidebar's `<main>` to `<aside>`.

**Answer**: No; there is only one `<main>` per page, and the sidebar should use `<aside>`.
:::

:::quiz[🧠 Quiz 5-4]
**1. How many `<main>` elements can a page have?**
- [x] One
- [ ] Two
- [ ] One per block

> Explanation: `<main>` represents this page's single, main content area; there can only be one per page.

**2. Where are a site's name and menu bar at the top of a page most often placed together?**
- [x] `<header>`
- [ ] `<footer>`
- [ ] `<aside>`

> Explanation: Header information goes in `<header>`, and the menu is then wrapped in a `<nav>` inside it.

**3. Which tag gives you a "container with no semantics, purely for holding things"?**
- [x] `<div>`
- [ ] `<section>`
- [ ] `<article>`

> Explanation: `<div>` has no semantics and is a generic container; blocks with meaning use `<section>`, `<article>` and so on.
:::

:::try[🧪 Try it]
Save the complete page from 5-4 as `index.html` in your `my-website` folder, and make an `about.html` following the same structure (replace `<main>` with an article introducing yourself). Then add a link to `about.html` in the home page's `<nav>`, and add a link back to `index.html` in `about.html`'s `<nav>`. Switch back and forth between the two pages.
:::

:::challenge[🔥 Challenge]
Make a "my weekly timetable" page called `timetable.html`: use `<table>` with `<caption>`, `<thead>`, `<tbody>` and `<tfoot>` to list Monday to Friday lessons (5 columns). The "Lunch break" row should have a single cell spanning all 5 columns with `colspan`; the final `<tfoot>` should have a row showing "total lessons". It is best to draw it on paper first, then write the HTML. When you are done, open it in the browser and use the `F12` developer tools to check that the number of rows and cells matches.
:::

:::key[🔑 Key terms]
**`<table>`**: a table. **`<tr>`**: one row of a table. **`<th>`**: a header cell. **`<td>`**: a data cell. **`<caption>`**: a table's title. **`<thead>` / `<tbody>` / `<tfoot>`**: header area, data area, footer area. **`colspan`**: how many columns a cell spans horizontally. **`rowspan`**: how many rows a cell spans vertically. **Semantic tags**: tags whose names explain the meaning of their content, such as `<nav>` and `<article>`. **`<header>`**: page header. **`<nav>`**: navigation area. **`<main>`**: the one and only main content of a page. **`<section>`**: a topic block. **`<article>`**: a piece of writing that can be read on its own. **`<aside>`**: supplementary content or a sidebar. **`<footer>`**: page footer. **`<div>`**: a generic container with no semantics. **HTML validator**: a tool that checks whether HTML structure follows the rules.
:::

:::exam[🏆 Chapter 5 test]
**1. Which tag is "one data cell" in a table?**
- [x] `<td>`
- [ ] `<th>`
- [ ] `<tr>`

> Explanation: `<td>` is table data, an ordinary data cell; `<th>` is a header cell and `<tr>` is a row.

**2. Which tag must `<tr>` always go inside?**
- [x] `<table>`, `<thead>`, `<tbody>` or `<tfoot>`
- [ ] `<p>`
- [ ] `<head>`

> Explanation: `<tr>` is a table row and must be inside table-related tags; `<thead>`, `<tbody>` and `<tfoot>` all belong to the table area.

**3. Which attribute makes a cell span two rows vertically?**
- [x] `rowspan="2"`
- [ ] `colspan="2"`
- [ ] `height="2"`

> Explanation: `rowspan` is the row span; `colspan` is the column span.

**4. Which tag holds the title text of the whole table?**
- [x] `<caption>`
- [ ] `<thead>`
- [ ] `<h1>`

> Explanation: `<caption>` is the title of `<table>`; `<thead>` is the header area, and `<h1>` is the page heading.

**5. Which semantic tag represents "the main content of this page"?**
- [x] `<main>`
- [ ] `<article>`
- [ ] `<nav>`

> Explanation: `<main>` is the main content of the whole page, and there is only one per page.

**6. Which tag best suits a website's menu bar?**
- [x] `<nav>`
- [ ] `<footer>`
- [ ] `<section>`

> Explanation: `<nav>` specifically represents a navigation area; `<footer>` is the page footer.

**7. Which tag should an article use to say "this can be taken out and read on its own"?**
- [x] `<article>`
- [ ] `<div>`
- [ ] `<aside>`

> Explanation: `<article>` represents content that can stand alone, such as a post or a news item; `<aside>` is supplementary information.

**8. What is the main purpose of `<div>`?**
- [x] To act as a generic container with no semantics
- [ ] To act as a page heading
- [ ] To act as a table

> Explanation: `<div>` has no semantics; it is just a container for holding things and adding styles later.

**9. In a 3-column table, one row contains `<td colspan="3">Lunch</td>`. How many more `<td>` cells are in that row?**
- [x] 0
- [ ] 2
- [ ] 3

> Explanation: The cell with `colspan="3"` already fills all 3 columns, so that row needs no other cells.

**10. Why is it recommended to use semantic tags instead of `<div>` for everything?**
- [x] So screen readers and search engines can understand the page's structure
- [ ] Because the page will definitely look prettier
- [ ] Because `<div>` has been abolished

> Explanation: Semantic tags do not affect appearance, but they let assistive tools and search engines know what each block is; `<div>` is still usable.
:::
