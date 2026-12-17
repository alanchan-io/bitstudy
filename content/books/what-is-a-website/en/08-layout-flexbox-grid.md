---
title: 'Layouts: an introduction to Flexbox and Grid'
order: 8
level: 1
minutes: 20
summary: 'Use Flexbox to line elements up in a row or a column, use Grid for two-dimensional grid layouts, and learn the basics of position and the z-index layer order.'
---

:::note[📌 Chapter overview]
The pages in earlier chapters were all laid out "top to bottom", one thing after another. But real web pages need things **side by side**: menu items in a row, work cards in two columns, a sidebar on the right. This chapter covers two modern layout tools: **Flexbox** (one-dimensional) and **Grid** (a two-dimensional grid), plus a little `position` for positioning.
:::

## 8-1 Layout concepts: containers and items

Before doing layout, let's establish two terms:

- **Container**: the element responsible for laying things out, such as `<header>`, `<main>`, or a `<div class="cards">`.
- **Item**: a child inside the container, such as each `<li>` in a menu, or each work card.

Flexbox and Grid both work by "declaring a layout method on the container"; the items then arrange themselves automatically:

```css
.cards {
  display: flex;   /* the items in this container should sit side by side */
}
```

The difference between the two tools:

| Tool | Direction | When to use |
| --- | --- | --- |
| Flexbox | **One-dimensional**: one row or one column | Menu bars, button rows, the inside of a card (image + text) |
| Grid | **Two-dimensional**: rows and columns at once | Page columns, card walls, dashboards |

**Almost all modern page layouts use these two**, instead of forcing things into place with `float`, `table` or `position: absolute`. Let's start with Flexbox.

:::tip[💡 Tip]
When you get a design, first ask: "Is this block mainly one row, or many rows with columns?" One row (or a few rows) → Flexbox; a neat grid of many columns and rows → Grid. It is not a matter of one being right and the other wrong; often the two are used in turn, for example using Grid for a card wall and Flexbox inside each card for the image and text.
:::

:::warning[⚠️ Common mistake]
`display: flex` goes on the **container**, not on the items. For example, to put `<li>` elements side by side, write `display: flex` on the `<ul>`, not on the `<li>`.

```css
/* Correct: on the container ul */
nav ul { display: flex; }
```

:::

:::example[📝 Example 1: Finding the container and the items]
**Task**: Look at the HTML below. Mei wants the three `<article>` elements side by side on desktop. Which element's CSS should get `display: flex;`?

```html
<section class="works">
  <article class="card">Project 1</article>
  <article class="card">Project 2</article>
  <article class="card">Project 3</article>
</section>
```

**Steps**:

1. The three `<article class="card">` elements are the ones to line up; they are the "items".
2. Their parent is `<section class="works">`, which is the "container".
3. `display: flex;` goes on `.works`.

**Answer**: On `.works`, the container's CSS: `.works { display: flex; }`.
:::

:::example[📝 Example 2: Flexbox or Grid?]
**Task**: Which suits each of these three needs better, Flexbox or Grid? (A) A website's navigation bar with five links in a row (B) A two-column page: article on the left, sidebar on the right (C) A 3-column × 2-row wall of work cards

**Steps**:

1. (A) is one row → Flexbox.
2. (B) is left and right columns → either Flexbox (one row, two columns) or Grid (two columns) works; for a simple one-row, two-column arrangement, Flexbox is the most direct.
3. (C) is a clear 3-column × 2-row grid → Grid.

**Answer**: (A) Flexbox, (B) Flexbox (or a two-column Grid), (C) Grid.
:::

:::quiz[🧠 Quiz 8-1]
**1. To line up the three `<li>` elements in a container in one row, where does `display: flex;` go?**
- [x] On the `<ul>`'s CSS
- [ ] On each `<li>`'s CSS
- [ ] On the `<body>`'s `<title>`

> Explanation: `display: flex` is set on the "container", which is the `<ul>`; the `<li>` items then line up automatically.

**2. What kind of layout is Flexbox best at?**
- [x] One-dimensional: a row or a column
- [ ] Three-dimensional
- [ ] Colours only

> Explanation: Flexbox is one-dimensional (a row or a column); a grid with both columns and rows is better left to Grid.

**3. When using Flexbox, what does "item" mean?**
- [x] A child element inside the container
- [ ] The whole web page
- [ ] The CSS file

> Explanation: The container is the layer responsible for layout, and the children inside it are the items.
:::

## 8-2 Flexbox: lining items up in a row

The basic Flexbox step: **write `display: flex;` on the container**, and the items inside are lined up in a row by default.

```css
.nav-list {
  display: flex;
  gap: 24px;                  /* space between the items */
  justify-content: center;    /* alignment along the main axis (horizontal) */
  align-items: center;        /* alignment along the cross axis (vertical) */
  list-style: none;           /* remove the list bullets */
  padding: 0;
  margin: 0;
}
```

The four most commonly used properties:

| Property | What it does | Common values |
| --- | --- | --- |
| `gap` | The space between items | `16px`, `1rem` |
| `justify-content` | Alignment in the **horizontal** direction (main axis) | `flex-start`, `center`, `space-between` |
| `align-items` | Alignment in the **vertical** direction | `flex-start`, `center`, `stretch` |
| `flex-wrap` | Whether to wrap when items do not fit | `nowrap` (default), `wrap` |

The values of `justify-content` are easy to remember:

- `flex-start`: to the left (the start).
- `center`: centred.
- `flex-end`: to the right (the end).
- `space-between`: flush with both ends, with the space spread evenly between (great for a navigation bar: logo on the left, menu on the right).

There are two more properties often used alongside:

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-links {
  display: flex;
  gap: 20px;
}

/* Let one item fill the remaining space */
.grow {
  flex: 1;
}

/* Let items wrap, for when the screen is small */
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.cards .card {
  flex: 1 1 260px;   /* at least 260px wide, growing if there is room */
}
```

`flex-direction: column;` changes the direction to a vertical column instead of a row.

:::tip[💡 Tip]
"Centre horizontally + centre vertically" is a classic CSS challenge, but Flexbox solves it in three lines:

```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
```

This method is often used to centre a home page's big heading, or to centre a pop-up window.
:::

:::warning[⚠️ Common mistake]
`justify-content` and `align-items` are often swapped: **`justify-content` controls the horizontal (main axis)**, and `align-items` controls the vertical (cross axis). Memory aid: the default flex direction is left to right, so the line along it is called the "main axis"; to centre along it, use `justify-content: center;`.
:::

:::example[📝 Example 1: What will this navigation bar look like?]
**Task**: The CSS below is applied to `<nav class="nav">` (which contains an `<h1>` and a `<ul>`). What will it look like?

```css
.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

**Steps**:

1. `display: flex`: the `<h1>` and `<ul>` sit side by side in one row.
2. `justify-content: space-between`: each sits at its own end, left and right, with the space between them empty.
3. `align-items: center`: the two are vertically centred.

**Answer**: The site title on the left and the menu on the right, on the same row and vertically centred.
:::

:::example[📝 Example 2: Wrapping cards when they do not fit]
**Task**: Mei uses `display: flex;` to lay out six cards. They fit in one row on a wide screen, but on a phone they are all squashed together. Which property should she add? Does she need to set anything else after adding it?

**Steps**:

1. Add `flex-wrap: wrap;` so that items automatically move to the next line when they do not fit.
2. Also add `gap: 16px;` so there is space between the cards.
3. If needed, give the cards a "minimum width": `.card { flex: 1 1 260px; }`.

**Answer**: Add `flex-wrap: wrap;` on the container (along with `gap` and a minimum width for the cards), and they will wrap automatically.
:::

:::quiz[🧠 Quiz 8-2]
**1. Which property centres Flexbox items horizontally?**
- [x] `justify-content: center;`
- [ ] `align-items: center;`
- [ ] `text-align: center;`

> Explanation: `justify-content` aligns the main axis (horizontal by default); `align-items` is the vertical direction.

**2. Which property is now the recommended way to put space between items?**
- [x] `gap`
- [ ] `border`
- [ ] `font-size`

> Explanation: `gap` sets the space between items directly, with no need to add margin to every item.

**3. A navigation bar should have "logo on the left, menu on the right". Which value of `justify-content` should be used?**
- [x] `space-between`
- [ ] `center`
- [ ] `flex-start`

> Explanation: `space-between` puts the first item at the left, the last at the right, and shares the space evenly between them.
:::

## 8-3 Grid: making two-dimensional columns and rows

**Grid** suits layouts "with columns and rows at once". First, the most basic two-column layout:

```css
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;  /* left column 2 parts, right column 1 part */
  gap: 24px;
}
```

```html
<div class="layout">
  <main>Article content</main>
  <aside>Sidebar</aside>
</div>
```

The `2fr 1fr` above means: divide the space into 3 parts, the left takes 2 and the right takes 1. `fr` is a "fraction" unit, and it is the best thing about Grid.

Next, a 3-column card wall:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);  /* 3 columns, all the same width */
  gap: 20px;
}
```

`repeat(3, 1fr)` is the same as `1fr 1fr 1fr`. To make the card wall drop to 2 columns and then 1 column automatically as the screen narrows, use this trick (together with the responsive design in Chapter 9):

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
```

`repeat(auto-fit, minmax(260px, 1fr))` means: "each column at least 260px, and at most sharing the remaining space evenly; fit as many columns as you can, and wrap when they do not fit." With this trick you need no extra media queries for phones or desktops, which is very handy.

For the other, less common Grid properties, just knowing the names is enough for now: `grid-template-rows` (row heights), `grid-column` / `grid-row` (which columns and rows a given item occupies).

:::tip[💡 Tip]
"Grid for the outside frame, Flex for the inside furniture" is a common pairing: use `display: grid` on `<main class="layout">` to split "main text + sidebar" into two columns, then use Flexbox for the buttons or image-and-text inside each block.
:::

:::warning[⚠️ Common mistake]
Grid's `gap`, like Flexbox's `gap`, is written on the **container**. Do not write it on the items. Also, the value of `grid-template-columns` states the **number of columns**, not "the width of a column" (`100px` is a fixed width, `1fr` shares out the space). To divide evenly, use `repeat(3, 1fr)`.
:::

:::example[📝 Example 1: How many columns does this Grid have?]
**Task**: A container has `grid-template-columns: 200px 1fr 2fr; gap: 20px;`. How many columns are there in total? Which column is the widest?

**Steps**:

1. Three values → 3 columns.
2. The first column is a fixed 200px; the remaining space, after taking out the two gaps, is divided into 1 + 2 = 3 parts.
3. The right-hand column is 2fr, taking 2 parts, so it is the widest.

**Answer**: 3 columns; the third column (`2fr`) is the widest.
:::

:::example[📝 Example 2: Why did the card wall wrap by itself?]
**Task**: Mei writes `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`. How many columns appear on a screen 1200px wide? (Ignore the gap for now.)

**Steps**:

1. Each column is at least 260px.
2. 1200 ÷ 260 ≈ 4.6 → at most 4 columns fit.
3. The remaining space is shared between those 4 columns → about 300px each.

**Answer**: 4 columns (1200 ÷ 260, rounded down).
:::

:::quiz[🧠 Quiz 8-3]
**1. For a two-column layout with "left column 2 parts, right column 1 part", what should `grid-template-columns` say?**
- [x] `2fr 1fr`
- [ ] `2px 1px`
- [ ] `grid: 2, 1`

> Explanation: `fr` is a proportional unit: `2fr 1fr` means the left takes 2 parts and the right takes 1.

**2. What does `repeat(3, 1fr)` mean?**
- [x] 3 columns, all the same width
- [ ] 3 rows, all the same height
- [ ] Repeat the same element 3 times

> Explanation: `repeat(3, 1fr)` is the same as `1fr 1fr 1fr`, i.e. 3 equal-width columns.

**3. Where is Grid's `gap: 20px;` written?**
- [x] On the container that has `display: grid`
- [ ] On each item
- [ ] Inside the `<body>`'s `font-size`

> Explanation: `gap` is a container-level property, managing the space between the items in the container.
:::

## 8-4 position: placing elements at a chosen spot

Ordinary elements flow automatically according to the layout so far. But sometimes we want an element to "leave the queue" and sit at a chosen spot: for example a "back to top" button fixed in the top-right corner of the screen, or a "sale" label stuck to a corner of a card.

The `position` property has five common values:

| Value | Behaviour |
| --- | --- |
| `static` | The default; flows with normal layout |
| `relative` | Nudged relative to its own original position (with `top`, `left` and so on) |
| `absolute` | Positioned freely relative to the "nearest positioned ancestor" |
| `fixed` | Fixed at a spot in the browser window; does not move when the page scrolls |
| `sticky` | Flows normally at first, then "sticks" to the top of the screen once you scroll to it |

Properties used with it: `top`, `right`, `bottom`, `left` (how far from the edge) and `z-index` (which one is on top).

Example: **a "back to top" button fixed to the bottom-right corner**.

```css
.back-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  background-color: #0c6b5d;
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
}
```

Example: **a "sale" label in the top-right corner of a card** (the classic `absolute` plus `relative` pairing).

```css
.card {
  position: relative;   /* makes the absolute item use this card as its reference */
}

.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background-color: #f2c14e;
  padding: 4px 8px;
  border-radius: 4px;
}
```

Note: to use `absolute`, its parent needs `position: relative`, otherwise it runs off to a corner of the whole page.

**`z-index`** decides which element sits on top of which: the bigger the number, the higher the layer, and it only works on elements that have `position` set (to something other than static).

:::tip[💡 Tip]
A common "centring" trick: `position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);` puts an element in the exact centre of its parent. Flexbox is more common nowadays, but when you see someone's code written like this, know that it is centring something.
:::

:::warning[⚠️ Common mistake]
An element with `position: absolute` **leaves the normal flow** and no longer takes up space, so the elements below move up. This is great for decoration such as a small label in a card corner that does not affect other content; but if it is the main content, lay it out with Flexbox or Grid rather than forcing it with `absolute`, or the whole page falls apart as soon as it is resized.
:::

:::example[📝 Example 1: What does this label use as its reference?]
**Task**: `.card` has `position: relative;`, and the `.badge` inside it has `position: absolute; top: 10px; right: 10px;`. Where does this label appear?

**Steps**:

1. `absolute` looks for the "nearest positioned ancestor", which is `.card` (because it has `relative` set).
2. `top: 10px; right: 10px;` means 10px from the card's top edge and 10px from its right edge.
3. So the label appears in the top-right corner of the card.

**Answer**: Inside the card, 10px in from the top-right corner.
:::

:::example[📝 Example 2: Choosing the right position value]
**Task**: Which `position` value should each of these situations use? (A) A "chat" button in the bottom-right corner of a web page, always visible while scrolling (B) A table's header row, which sticks to the top of the screen once you scroll past it (C) A sale label in the corner of a card

**Steps**:

1. (A) Fixed to the window, not moving as you scroll → `fixed`.
2. (B) Sticks once you scroll to it → `sticky`.
3. (C) Placed in the corner of the card, relative to the card → `absolute` (with `relative` on the parent).

**Answer**: (A) `fixed`, (B) `sticky`, (C) `absolute`.
:::

:::quiz[🧠 Quiz 8-4]
**1. Which value fixes a "back to top" button to the bottom-right corner of the screen, not moving when you scroll?**
- [x] `position: fixed;`
- [ ] `position: static;`
- [ ] `position: relative;`

> Explanation: `fixed` is positioned relative to the browser window; `static` is the default and scrolls with the page.

**2. When using `position: absolute;`, which setting is often added to its parent so that the position is based on the parent?**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `font-weight: bold;`

> Explanation: `absolute` is based on the "nearest positioned ancestor"; adding `relative` to the parent makes it that reference.

**3. What does the number in `z-index` represent?**
- [x] The bigger the number, the higher the layer
- [ ] The bigger the number, the bigger the font
- [ ] The smaller the number, the earlier it is shown

> Explanation: `z-index` controls the stacking order when elements overlap; the bigger the number, the higher it sits.
:::

:::try[🧪 Try it]
Turn the `<nav>` on the Chapter 5 home page into a Flexbox menu: `.nav ul { display: flex; gap: 20px; list-style: none; padding: 0; }`. Then make `<main>` two columns: `display: grid; grid-template-columns: 2fr 1fr; gap: 24px;`, and add an `<aside>` inside `<main>` as a sidebar. Resize the browser window and see how the columns change.
:::

:::challenge[🔥 Challenge]
Make a three-column "work card wall": in the HTML use a `<div class="cards">` wrapping six `<article class="card">` elements, each card with an `<h3>` heading and a `<p>`. In the CSS use `display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;`. Then give one of the cards `position: relative;` and put a `<span class="badge">NEW</span>` inside it (`position: absolute; top: 8px; right: 8px;`). Make the browser window wider and narrower and watch how the number of columns changes.
:::

:::key[🔑 Key terms]
**Container / item**: the element responsible for layout, and the child elements inside the container. **Flexbox**: one-dimensional layout, `display: flex`. **`gap`**: the space between items. **`justify-content`**: alignment on the main axis (horizontal). **`align-items`**: alignment on the cross axis (vertical). **`flex-wrap`**: wrap when items do not fit. **`flex: 1`**: let an item fill the remaining space. **Grid**: two-dimensional layout, `display: grid`. **`grid-template-columns`**: defines the columns. **`fr`**: a proportional unit. **`repeat(auto-fit, minmax(260px, 1fr))`**: the card-wall pattern that works out the number of columns automatically. **`position`**: the positioning method. **`relative`**: nudge relative to its own original position. **`absolute`**: relative to the nearest positioned ancestor. **`fixed`**: fixed to the window. **`sticky`**: sticks once you scroll to it. **`z-index`**: layer order.
:::

:::exam[🏆 Chapter 8 test]
**1. To line up three `<li>` elements side by side, which element's CSS should get `display: flex;`?**
- [x] `<ul>`
- [ ] `<li>`
- [ ] `<a>`

> Explanation: Flexbox's `display: flex` is set on the container (`<ul>`), and the items inside then line up.

**2. Which direction does Flexbox's `justify-content` mainly align?**
- [x] The main axis (horizontal by default)
- [ ] Vertical
- [ ] Font size

> Explanation: `justify-content` aligns the main axis, and the default flex direction is left to right; the vertical direction uses `align-items`.

**3. Which property most directly leaves a fixed gap between items?**
- [x] `gap`
- [ ] `border`
- [ ] `text-decoration`

> Explanation: `gap` sets the space between items and works for both Flexbox and Grid.

**4. How many columns does `grid-template-columns: 1fr 2fr;` represent?**
- [x] 2 columns, with widths in the ratio 1:2
- [ ] 2 rows
- [ ] 3 columns

> Explanation: Two values = 2 columns, and `1fr` and `2fr` mean a width ratio of 1 to 2.

**5. Which of these is `repeat(3, 1fr)` equal to?**
- [x] `1fr 1fr 1fr`
- [ ] `3fr`
- [ ] `1fr 3fr`

> Explanation: `repeat(3, 1fr)` simply repeats `1fr` three times, which is 3 equal-width columns.

**6. Which `position` value fixes an element to the browser window so it does not move when the page scrolls?**
- [x] `fixed`
- [ ] `static`
- [ ] `relative`

> Explanation: `fixed` is relative to the browser window and does not leave the window as the page scrolls.

**7. When using `position: absolute;`, what is the parent element usually set to?**
- [x] `position: relative;`
- [ ] `display: none;`
- [ ] `position: fixed;`

> Explanation: `absolute` looks for the nearest positioned ancestor as its reference; setting the parent to `relative` is the most common way.

**8. Which of these makes a card wall "drop to fewer columns automatically when the screen narrows"?**
- [x] `grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));`
- [ ] `grid-template-columns: 260px;`
- [ ] `display: block;`

> Explanation: `auto-fit` plus `minmax` works out the number of columns from the available width, with no need for an extra media query.

**9. What is `z-index` for?**
- [x] Deciding the stacking order of overlapping elements
- [ ] Setting the font weight
- [ ] Changing an element's width

> Explanation: The bigger the `z-index` number, the higher the layer; it is often used for dropdown menus, pop-ups and labels.

**10. Which kind of layout is most suited to Flexbox?**
- [x] A navigation bar: a row of links
- [ ] A 3-column, 4-row photo wall
- [ ] A large grid covering the whole page

> Explanation: Flexbox is a one-dimensional layout, perfect for a "single row" like a navigation bar; grids with many columns and rows use Grid.
:::
