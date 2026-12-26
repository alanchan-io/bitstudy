---
title: 'CSS: Appearance and Layout'
order: 3
level: 2
minutes: 23
summary: 'Starting from a single style rule, learn selectors and specificity, the box model and sizing math, then master Flexbox and Grid layout tools. Finally, learn responsive design with media queries and use design systems to keep an entire site consistent and maintainable.'
---

:::note[📌 Chapter Highlights]
The HTML written in the previous chapter has a clear skeleton, but its default look is plain: left-aligned text, blue links, no spacing. CSS (Cascading Style Sheets) decides "what this content looks like and where it sits." After reading this chapter, you will precisely target elements with selectors, calculate dimensions cleanly with the box model, build 1D and 2D layouts using Flexbox and Grid, make the same site look great on both mobile and desktop, and prevent messy stylesheets using a design system.
:::

## 3-1 Selectors and Style Rules

A CSS rule consists of a "selector" and a "declaration block": the selector decides who gets styled, and the declaration block specifies which properties to change.

```css
h1 {
  color: #1a1a1a;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}
```

| Selector | Syntax | Matches |
| --- | --- | --- |
| Element | `p` | All `<p>` elements |
| Class | `.card` | All elements with `class="card"` |
| ID | `#header` | The single element with `id="header"` |
| Descendant | `nav a` | All `<a>` elements inside `<nav>` |
| Pseudo-class | `a:hover` | Links when hovered by the mouse |
| Attribute | `input[required]` | Input fields that have the `required` attribute |

Styles can live in three places: an external file (`<link rel="stylesheet">`, most recommended), a `<style>` tag, or an element's `style` attribute. In practice, almost everything goes into external files for caching and reuse.

When multiple rules match the same element, the browser uses the **cascade** to decide who wins: rules appearing later, selectors with higher specificity, or declarations marked `!important` take priority. Because `!important` breaks normal order and makes debugging harder, avoid it whenever possible.

:::tip[💡 Quick Tip]
Prefer applying styles through "classes" rather than sprinkling `id` or `!important` everywhere. Classes can be reused and stacked—like `class="card featured"`. When you need an override, write a more specific class instead of adding `!important`.
:::

:::warning[⚠️ Common Mistake]
Stuffing all CSS into elements' `style` attributes (inline styles). Not only does this clutter HTML and prevent reuse across pages, its specificity is so high that it becomes hard to override. Aside from a few dynamically calculated values, keep styles in stylesheets.
:::

:::example[📝 Example 1: Writing Selectors for Cards]
**Problem**: A page has `<article class="card"><h2>Title</h2><a href="#">Read</a></article>`. Write CSS to: ① add rounded corners and a border to all cards; ② make headings inside cards dark blue; ③ underline links inside cards on hover.

**Steps**:

1. Target the card itself with `.card`.
2. Target the heading inside the card using the descendant selector `.card h2`.
3. Target hover using the pseudo-class `.card a:hover`.

**Answer**:

```css
.card { border: 1px solid #ddd; border-radius: 8px; padding: 1rem; }
.card h2 { color: #1d4ed8; }
.card a:hover { text-decoration: underline; }
```

Narrowing from general to specific keeps styles strictly inside the card without leaking into other blocks.
:::

:::example[📝 Example 2: Deciding Which Rule Wins]
**Problem**: Given `p { color: gray; }`, `.note { color: blue; }`, and `#tip { color: green; }`, if an element is `<p id="tip" class="note">`, what color will the text be? Why?

**Steps**:

1. Compare selector specificity: element (0,0,1) < class (0,1,0) < ID (1,0,0).
2. All three match the same element; the ID is the most specific.
3. With no `!important`, specificity decides directly.

**Answer**: Green. `#tip` has the highest specificity, overriding `.note` and `p`. Whenever a style refuses to change later on, check first if a higher-specificity rule or `!important` is winning.
:::

:::quiz[🧠 Quiz 3-1]
**1. To style every element with `class="badge"` at once, which selector should you use?**
- [x] `.badge`
- [ ] `#badge`
- [ ] `badge`

> Explanation: A dot denotes a class selector, which can be reused; `#` is an ID selector meant for a unique `id`.

**2. In `a:hover`, what category does `:hover` belong to?**
- [x] Pseudo-class, indicating mouse hover state
- [ ] Selecting all classes named hover
- [ ] Selecting child elements

> Explanation: Pseudo-classes starting with a colon apply styles based on element state (hover, focus, visited, etc.).

**3. What is the main downside of overusing `!important`?**
- [x] Breaks cascade order, making future overrides and debugging harder
- [ ] Prevents the stylesheet from saving
- [ ] Disables all selectors completely

> Explanation: `!important` forces a rule to win, which often leads to stacking more `!important` declarations later into an unmaintainable mess.
:::

## 3-2 The Box Model

Browsers treat every element as a rectangular box. From inside out, the box model is: **content → padding → border → margin**.

| Part | Role | Included in Background? |
| --- | --- | --- |
| Content | Actual text, images, etc. | Yes |
| `padding` | Breathing room between content and border | Yes |
| `border` | Line wrapping around the padding | Yes |
| `margin` | Spacing separating this box from other boxes | No, transparent |

The key concept is `box-sizing`. Under default `content-box`, `width` counts only content, so adding padding and border makes the total box wider; under `border-box`, `width` already includes padding and border, making math far more intuitive. That's why almost every project puts a global reset at the top:

```css
*, *::before, *::after { box-sizing: border-box; }
```

Margins have one common trap: **vertically adjacent blocks collapse their margins (margin collapse)**, taking the larger value rather than adding them together. However, children inside Flexbox and Grid containers do not collapse margins.

:::tip[💡 Quick Tip]
Set `box-sizing: border-box` at the start of every project, and use shorthands like `padding: 1rem 2rem` (top/bottom, left/right) to manage space. When you want a card to sit cleanly at 100% container width while still having padding, `border-box` prevents "adding padding broke the layout."
:::

:::warning[⚠️ Common Mistake]
Setting `width: 100%` plus `padding: 20px` on an element under default `content-box` makes its total width "100% + 40px," overflowing its container. Switch to `border-box` so width stays locked at 100% and padding grows inward.
:::

:::example[📝 Example 1: Calculating a Box's Actual Width]
**Problem**: A `<div>` has `width: 300px; padding: 20px; border: 5px solid #000;`. Calculate its total occupied width under both `content-box` and `border-box`.

**Steps**:

1. `content-box`: 300px content + 20px left & right padding + 5px left & right border.
2. Total width = 300 + 20×2 + 5×2 = 350px.
3. `border-box`: 300px already includes padding and border, so total width is 300px (leaving 300 − 40 − 10 = 250px for content).

**Answer**: 350px under `content-box` and 300px under `border-box`. This is exactly why real projects favor `border-box`—no manual subtraction required.
:::

:::example[📝 Example 2: Explaining Unexpected Spacing Between Paragraphs]
**Problem**: Two adjacent `<p>` elements have `margin-bottom: 20px` and `margin-top: 30px`. A developer expects 50px between them, but gets 30px. Explain why.

**Steps**:

1. Both block elements are vertically adjacent.
2. In normal document flow, vertical margins collapse to the larger value instead of summing.
3. Thus max(20, 30) = 30px.

**Answer**: Margin collapse causes the actual gap to be 30px. To avoid collapse, place them in a Flexbox/Grid container or apply margins consistently in one direction (e.g., `margin-bottom` only) and control gaps with `gap`.
:::

:::quiz[🧠 Quiz 3-2]
**1. What is the correct inside-out order of the box model?**
- [x] Content → Padding → Border → Margin
- [ ] Margin → Border → Padding → Content
- [ ] Content → Margin → Border → Padding

> Explanation: `padding` sits inside the border around content; `border` surrounds it; `margin` is outermost and transparent, spacing elements apart.

**2. After setting `box-sizing: border-box`, what does `width: 200px` represent?**
- [x] Total box width of 200px including padding and border
- [ ] Only content is 200px; padding and border are added outside
- [ ] Includes margin only

> Explanation: `border-box` makes the declared width cover content, padding, and border, making layout math straightforward.

**3. In normal document flow, how are margins between two vertically adjacent blocks handled?**
- [x] They collapse, taking the larger value
- [ ] They are added together
- [ ] They take the smaller value

> Explanation: This is margin collapse; Flexbox/Grid children do not collapse and typically use `gap` instead.
:::

## 3-3 Flexbox and Grid

Modern layouts rely on two tools: **Flexbox handles one dimension (a row or a column), while Grid handles two dimensions (rows and columns simultaneously)**.

With Flexbox, give the parent `display: flex` to turn it into a flex container, making direct children flex items:

| Property | Applied To | Effect |
| --- | --- | --- |
| `flex-direction` | Container | Main axis direction: `row` (horizontal) or `column` (vertical) |
| `justify-content` | Container | Alignment and space distribution along the main axis |
| `align-items` | Container | Alignment along the cross axis |
| `gap` | Container | Spacing between items |
| `flex: 1` | Item | Shares remaining space equally |

With Grid, declare tracks first and place items into the cells:

```css
.layout { display: grid; grid-template-columns: 240px 1fr; gap: 1.5rem; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
```

`1fr` means "one fraction of remaining space," so `repeat(3, 1fr)` creates three equal columns. The selection rule is simple: use Flexbox for navbars, button groups, and single rows of cards; use Grid for page skeletons, card matrices, and dashboards. You can freely nest them together.

:::tip[💡 Quick Tip]
Prefer Flexbox and Grid over forcing layouts with floats or absolute positioning. To vertically center items in a row, just use `display: flex; align-items: center;`. To make equal-width cards that wrap automatically with spacing, one line—`grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))`—does the trick.
:::

:::warning[⚠️ Common Mistake]
Mixing up `justify-content` and `align-items`. Always check the main axis direction first: when `flex-direction: row`, the main axis is horizontal, so `justify-content` handles left/right and `align-items` handles top/bottom. Switch to `column`, and their directions swap.
:::

:::example[📝 Example 1: Building a Centered Navigation Bar]
**Problem**: A header has the site name on the left and a row of menu links on the right, vertically centered. Implement this with Flexbox.

**Steps**:

1. Set `display: flex` on the container and use `justify-content: space-between` to push the two blocks to opposite ends.
2. Use `align-items: center` for vertical centering.
3. Make the menu itself a flex container with `gap` to space links evenly.

**Answer**:

```css
.header { display: flex; justify-content: space-between; align-items: center; padding: 1rem; }
.nav { display: flex; gap: 1.5rem; }
```

A few short lines replace tedious floats and clearfixes, staying cleanly aligned across screen widths.
:::

:::example[📝 Example 2: Creating an Auto-Wrapping Card Grid]
**Problem**: Cards should be at least 220px wide, automatically fill available width, adjust column count based on screen size, and have a 1rem gap. Write the Grid setup.

**Steps**:

1. Use `display: grid` to establish a 2D grid.
2. `repeat(auto-fit, minmax(220px, 1fr))` lets the browser automatically calculate how many columns fit while keeping each at least 220px.
3. Set `gap: 1rem` for consistent spacing.

**Answer**:

```css
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
```

This transitions smoothly from one column on mobile to multiple columns on desktop without writing explicit media queries—a staple responsive card pattern.
:::

:::quiz[🧠 Quiz 3-3]
**1. What are Flexbox and Grid each best suited for?**
- [x] Flexbox excels at 1D arrangements; Grid excels at 2D row-and-column layouts
- [ ] Flexbox only controls colors; Grid only controls fonts
- [ ] Both are identical and freely interchangeable

> Explanation: Flexbox distributes space along a single main axis; Grid defines rows and columns simultaneously for overall page structures and matrices.

**2. When `flex-direction: row`, which direction does `justify-content` control?**
- [x] Horizontal main-axis alignment and space distribution
- [ ] Vertical cross-axis direction
- [ ] Font size

> Explanation: `justify-content` always acts along the main axis (horizontal for `row`); `align-items` handles the cross axis.

**3. What does `repeat(3, 1fr)` mean?**
- [x] Creates three columns that split available space equally
- [ ] Repeats three rows of fixed 1px
- [ ] Repeats the content three times

> Explanation: `fr` is a fractional unit, so three `1fr` tracks divide the container's available width into equal thirds.
:::

## 3-4 Responsive Design and Design Systems

The same website gets opened on phones, tablets, and desktops. **Responsive design** adapts layouts to viewport width instead of maintaining separate versions for every device.

The core tool is the **media query**: rules inside only apply when the condition holds.

```css
.menu { flex-direction: column; }
@media (min-width: 768px) {
  .menu { flex-direction: row; }
}
```

| Concept | Practice |
| --- | --- |
| Fluid sizing | Use `%`, `fr`, `max-width` instead of fixed pixel widths |
| Breakpoints | Switch where a layout starts feeling cramped, e.g., 768px, 1024px |
| Mobile-first | Write mobile styles first, then progressively enhance with `min-width` |
| Flexible images | `img { max-width: 100%; height: auto; }` to prevent overflow |

As sites grow, scattered colors and font sizes become hard to keep consistent. A **design system** centralizes shared decisions into reusable variables (commonly called design tokens):

```css
:root {
  --color-primary: #2563eb;
  --color-text: #1f2937;
  --space-md: 1rem;
  --radius: 8px;
}
.button { background: var(--color-primary); padding: var(--space-md); border-radius: var(--radius); }
```

Changing `--color-primary` once updates the primary color across the whole site, ensuring consistency and making themes or dark mode easy later on.

:::tip[💡 Quick Tip]
Adopt a "mobile-first" approach: make the smallest screen work nicely first, then layer wider-screen layouts using `@media (min-width: ...)`. This usually produces shorter CSS and prevents desktop styles from accidentally breaking mobile views.
:::

:::warning[⚠️ Common Mistake]
Hardcoding widths only for a specific phone model (like `@media (max-width: 390px)`), or forgetting the viewport meta tag from Chapter 2. Without `<meta name="viewport">`, phones pretend they are wide desktops and zoom the page out, stopping media queries from triggering properly.
:::

:::example[📝 Example 1: Collapsing Two Columns to One on Mobile]
**Problem**: On desktop, a layout has "240px sidebar + main content"; on mobile, it stacks vertically into one column. Implement this using a mobile-first media query.

**Steps**:

1. Start with the mobile default: single-column grid.
2. At `min-width: 768px`, switch to `grid-template-columns: 240px 1fr`.
3. Add `gap` so both layouts have clean spacing.

**Answer**:

```css
.page { display: grid; gap: 1rem; }
@media (min-width: 768px) {
  .page { grid-template-columns: 240px 1fr; }
}
```

Mobile renders one column and wide screens automatically render two, with no duplicate stylesheets required.
:::

:::example[📝 Example 2: Unifying Brand Color with Variables]
**Problem**: Buttons, links, and tags all share primary color `#2563eb`, and the brand recolors to `#0d9488`. Explain how CSS variables reduce this to a one-line change.

**Steps**:

1. Define `--color-primary: #2563eb;` inside `:root`.
2. Reference `var(--color-primary)` across all three components instead of hardcoding hex codes.
3. To recolor, edit only that single line in `:root` to `#0d9488`.

**Answer**:

```css
:root { --color-primary: #2563eb; }
a, .button, .tag { color: var(--color-primary); }
```

Changing `--color-primary` updates all three components simultaneously, and adding companion variables like `--color-primary-dark` simplifies hover states and dark themes.
:::

:::quiz[🧠 Quiz 3-4]
**1. What does `@media (min-width: 768px)` mean?**
- [x] Apply the enclosed rules when viewport width is at least 768px
- [ ] Apply when viewport width is under 768px
- [ ] Restrict resolution to 768 pixels

> Explanation: `min-width` means "no smaller than," commonly paired with mobile-first progressive enhancement.

**2. Which CSS rule prevents images from overflowing narrow containers?**
- [x] `img { max-width: 100%; height: auto; }`
- [ ] `img { width: 999px; }`
- [ ] `img { display: none; }`

> Explanation: Capping max width at the parent container with automatic proportional height prevents both horizontal overflow and distortion.

**3. What is the primary benefit of using CSS variables (like `--color-primary`) in a design system?**
- [x] Centralizes shared values so one edit takes effect across the entire site
- [ ] Disables CSS support in browsers
- [ ] Replaces HTML tags

> Explanation: Design tokens keep colors, spacing, and radii consistent, maintainable, and easy to theme.
:::

:::try[🧪 Try It Yourself]
Style the personal bio page you built in Chapter 2: define primary color and radius tokens inside `:root` and `.card`, build a centered navigation bar with Flexbox, and arrange three skill cards with Grid. Then narrow the browser window to see how cards squeeze, and add an `@media` rule to collapse them into one column on narrow screens (double-checking `<meta name="viewport">` is present).
:::

:::challenge[🔥 Challenge]
Design a "Book List Dashboard": desktop shows a fixed 240px left sidebar and 3-column book cards; tablet shows 2 columns; mobile collapses to 1 column with navigation tucked into a horizontal bar at the top. Store all colors, spacing, and border radii in `:root` variables and reference only those tokens. Inspect the layout at 375px, 768px, and 1280px for horizontal scrollbars or cramped text, explaining why you picked your breakpoints.
:::

:::key[🔑 Key Terms]
**CSS (Cascading Style Sheets)**: Style language describing HTML appearance and layout. **Selector**: Opening part of a rule specifying which elements to style. **Cascade**: Browser mechanism weighing order, specificity, and importance to pick final styles. **Specificity**: Basis for comparing selector precision. **Box Model**: Rectangular structure of content, padding, border, and margin. **`box-sizing`**: Controls whether `width` includes padding and border. **Flexbox**: 1D layout model distributing space along a main axis. **Grid**: 2D layout model defining rows and columns simultaneously. **Main / Cross Axis**: Directions parallel / perpendicular to `flex-direction` in Flexbox. **Responsive Design**: Design approach adapting layouts to viewport size. **Media Query**: Rule conditionally applying styles. **Breakpoint**: Width threshold where layout switches. **Design System**: Reusable specification centralizing colors, spacing, and components. **Design Token**: Design decision represented as a variable.
:::

:::exam[🏆 Chapter 3 Exam]
**1. Which selector targets all elements with `class="tag"`?**
- [x] `.tag`
- [ ] `#tag`
- [ ] `tag`

> Explanation: A dot denotes a reusable class selector; `#` denotes a unique ID.

**2. Which statement about CSS cascade and specificity is correct?**
- [x] ID selectors are more specific than class selectors
- [ ] Class selectors are more specific than ID selectors
- [ ] All selectors have identical priority

> Explanation: Specificity order is ID > class/attribute/pseudo-class > element.

**3. In the box model, which transparent region sits outside the border to space elements apart?**
- [x] Margin
- [ ] Padding
- [ ] Content

> Explanation: `margin` is outermost and transparent, creating distance between neighboring boxes.

**4. With `box-sizing: border-box` and `width: 250px; padding: 15px;`, what is the box's total width?**
- [x] 250px
- [ ] 280px
- [ ] 235px

> Explanation: `border-box` includes padding and border inside `width`, so total width stays 250px.

**5. In `display: flex; flex-direction: row`, which property controls horizontal alignment and space distribution?**
- [x] `justify-content`
- [ ] `align-items`
- [ ] `flex-wrap`

> Explanation: `justify-content` distributes along the main axis (horizontal for `row`); `align-items` handles the cross axis.

**6. Which syntax creates a "three equal-width column" Grid?**
- [x] `grid-template-columns: repeat(3, 1fr)`
- [ ] `grid-template-rows: 3px`
- [ ] `display: flex; flex: 3`

> Explanation: `1fr` shares remaining space equally; three `1fr` columns create thirds.

**7. What is the cleanest way to lay out a 1D group of buttons horizontally and vertically centered?**
- [x] `display: flex; align-items: center;`
- [ ] `display: grid; grid-template-columns: 1fr 1fr;`
- [ ] `position: absolute;`

> Explanation: Flexbox fits single-axis layouts nicely, and `align-items: center` centers items along the cross axis.

**8. When does `@media (min-width: 1024px)` take effect?**
- [x] When viewport width is greater than or equal to 1024px
- [ ] Only below 1024px
- [ ] Only when printing

> Explanation: `min-width` means "at least," commonly used in mobile-first progressive enhancement.

**9. Which setting keeps images inside their container while preserving aspect ratio?**
- [x] `max-width: 100%; height: auto;`
- [ ] `width: 100%; height: 100%;`
- [ ] `min-width: 100%;`

> Explanation: Capping max width to the container while scaling height automatically prevents both overflow and stretching.

**10. What is the primary purpose of defining `--color-primary` centrally in a design system?**
- [x] Editing one place updates the whole site, maintaining consistency
- [ ] Giving every component a different primary color
- [ ] Replacing media queries

> Explanation: Design tokens centralize shared values for easy maintenance, theming, and visual consistency.
:::
