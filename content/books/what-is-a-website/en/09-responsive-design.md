---
title: 'Looks good on a phone too: responsive design'
order: 9
level: 1
minutes: 18
summary: 'Understand viewport and device width, learn relative units such as percentages, rem and vw, use media queries to switch layouts at different screen widths, and take care of image and button readability.'
---

:::note[📌 Chapter overview]
More than half of the people who open your website will be on a phone. **Responsive design** means the same web page has one layout on a computer and automatically changes to another on a phone. It relies on three things: the `viewport` declaration, relative units, and `@media` queries. Once you have finished this chapter, your portfolio will look good on a phone too.
:::

## 9-1 Why we need responsive design

A computer screen might be 1920px wide, while a phone screen is only 390px. If a page's widths are hard-coded, phone readers have to swipe left and right to get through a single line.

When you open a non-responsive page on a phone, the browser pretends to be a 980px-wide "small computer" and shrinks the whole page into the phone screen, leaving text so small it is almost unreadable.

To tell the browser "this page really does have a mobile version", add this line inside `<head>`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

- `width=device-width`: makes the page width equal the device width (390px on a phone, not 980px).
- `initial-scale=1.0`: shows it at 1× scale from the start, without shrinking.

**The three basic principles of responsive design**:

1. **Use relative units**: do not hard-code `width: 1000px`; use percentages or `max-width` instead.
2. **Use `@media` queries**: when the screen is narrower, switch to another layout.
3. **Keep images and content flexible**: images at most 100% wide, lines of text not too long, buttons big enough to tap easily.

The industry calls this approach "mobile first": write the mobile styles first, then add the large-screen styles with a `min-width` media query. The other way is "desktop first": write the desktop version first, then change it for small screens with `max-width`. Both work; this book teaches "desktop first" first because it is more intuitive.

:::tip[💡 Tip]
You can simulate a phone with Chrome or Edge on a computer: press `F12` to open the developer tools, click the "phone/tablet" icon in the top-left corner (Toggle device toolbar), and you can choose an iPhone, Pixel or other model to watch the phone view while you edit the CSS.
:::

:::warning[⚠️ Common mistake]
**Forgetting `<meta name="viewport">`** is the most common beginner mistake: you have written a media query, but on a phone nothing happens, because the phone browser is still laying out the page in a pretend 980px window. Make sure every HTML file's `<head>` has this line.
:::

:::example[📝 Example 1: What happens without a viewport?]
**Task**: Mei's page on a phone looks "all shrunk, text tiny, has to be zoomed to read", and she says she has written media queries. What is the most likely cause?

**Steps**:

1. A phone browser pretends to be 980px wide by default.
2. If `<head>` has no `<meta name="viewport" ...>`, media query conditions such as `max-width: 600px` are never triggered.
3. Fix: add `<meta name="viewport" content="width=device-width, initial-scale=1.0">` to `<head>`.

**Answer**: The viewport `<meta>` declaration is missing; add it and the media queries will take effect.
:::

:::example[📝 Example 2: Which of these is more flexible?]
**Task**: Compare these two snippets. Which one is less likely to cause problems on a phone? (A) `.box { width: 900px; }` (B) `.box { width: 100%; max-width: 900px; }`

**Steps**:

1. (A) hard-codes 900px, which does not fit a phone screen (390px) and produces a horizontal scrollbar.
2. (B) says "at most 900px", so on a phone it uses the full 100% width.
3. The flexible way is "percentage + `max-width`".

**Answer**: (B); `width: 100%; max-width: 900px;` is at most 900px on a large screen and shrinks automatically on a small one.
:::

:::quiz[🧠 Quiz 9-1]
**1. Which line makes a phone display a responsive page correctly?**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta charset="UTF-8">`
- [ ] `<link rel="stylesheet" href="viewport.css">`

> Explanation: The viewport `meta` tells the phone "the page width is your width"; `charset` is the encoding declaration.

**2. Why should you not hard-code a block's width as `width: 1000px`?**
- [x] Phone screens are narrower, so a horizontal scrollbar appears and you have to swipe
- [ ] The browser crashes when a width is hard-coded
- [ ] CSS does not allow numbers

> Explanation: A fixed width does not fit on a narrow screen and overflows; percentages and `max-width` are more flexible.

**3. Which browser tool can preview a mobile view on a computer?**
- [x] Device emulation in the developer tools (`F12`)
- [ ] A printer
- [ ] Task Manager

> Explanation: The `F12` developer tools can switch to phone model sizes to simulate the display on a phone.
:::

## 9-2 Relative units: letting sizes adjust to the screen

CSS units come in two kinds, "absolute" and "relative":

| Unit | What it is | Example |
| --- | --- | --- |
| `px` | Pixels, a fixed size | `font-size: 16px;` |
| `%` | Relative to the size of the parent element | `width: 100%;` |
| `rem` | Relative to the font size of the **root element** (`<html>`) | `font-size: 1.2rem;` |
| `em` | Relative to the font size of **the element itself** | `padding: 1em;` |
| `vw` / `vh` | 1% of the viewport width / height | `width: 50vw;` |

The most used is **`rem`**:

```css
html {
  font-size: 16px;    /* 1rem = 16px */
}

h1 {
  font-size: 2rem;    /* 32px */
}

p {
  font-size: 1rem;    /* 16px */
}
```

The advantage of `rem`: if you later change the `font-size` of `html` to 18px, the whole site's fonts scale up with it. If a reader uses the browser's "increase font size" feature, `rem` scales with that too.

**`max-width` combined with `width: 100%`** is the basic move for keeping content from overflowing the screen:

```css
.container {
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 16px;
}

img {
  max-width: 100%;
  height: auto;
}
```

`img { max-width: 100%; height: auto; }` is two lines just about every website has: images never overflow their container, and keep their proportions.

**`clamp()`** lets a font size scale automatically within a range:

```css
h1 {
  font-size: clamp(1.6rem, 5vw, 3rem);
}
```

It means: at least 1.6rem, at most 3rem, and in between it adjusts automatically according to `5vw` (5% of the viewport width).

:::tip[💡 Tip]
Line length also affects reading. A line of text should not be too long — around 30–40 Chinese characters (roughly 60–80 English letters). Setting `max-width: 42rem;` on the article container is the most comfortable to read on a large screen.
:::

:::warning[⚠️ Common mistake]
`width: 100%` together with `padding` very easily makes an element overflow the screen (the padding gets counted into the 100%). Remember to put `* { box-sizing: border-box; }` at the top of the stylesheet, or use `width: auto` when adding padding to a `width: 100%` container.
:::

:::example[📝 Example 1: With these settings, how wide is the container?]
**Task**: A container has `width: 100%; max-width: 800px; margin: 0 auto;`. How wide is it on a computer 1400px wide? And on a phone 390px wide?

**Steps**:

1. Computer: `width: 100%` is 1400px, but `max-width: 800px` caps it → 800px, and `margin: 0 auto` centres it.
2. Phone: 100% = 390px, which does not exceed the cap → 390px.
3. So the container scales with the screen width, never over 800px.

**Answer**: 800px on a computer, 390px on a phone.
:::

:::example[📝 Example 2: Why does the image overflow the screen?]
**Task**: Mei puts in a photo 2000px wide, and on a phone it is wider than the screen. Write two lines of CSS to fix it.

**Steps**:

1. Set `max-width: 100%;` so the photo is at most as wide as its container.
2. Set `height: auto;` so the height is worked out from the proportions and the image does not distort.
3. It is worth adding `display: block;` (an image is not text, and by default leaves a little gap below it).

**Answer**: `img { max-width: 100%; height: auto; }`.
:::

:::quiz[🧠 Quiz 9-2]
**1. What is `1rem` relative to?**
- [x] The font size of the root element (`<html>`)
- [ ] The width of the image
- [ ] The height of the browser window

> Explanation: `rem` is root em, relative to the `font-size` of `<html>`; `em` is relative to the element's own font size.

**2. Which two lines of CSS are most commonly used so that an image never overflows its container?**
- [x] `max-width: 100%; height: auto;`
- [ ] `width: 2000px; height: 2000px;`
- [ ] `display: none;`

> Explanation: `max-width: 100%` keeps the image within its container, and `height: auto` keeps its proportions without distortion.

**3. What does `clamp(1.6rem, 5vw, 3rem)` mean?**
- [x] The font scales automatically between 1.6rem and 3rem according to the viewport width
- [ ] The font is fixed at 5vw
- [ ] It sets three elements separately

> Explanation: `clamp(minimum, preferred, maximum)` lets the value adjust within the range according to `5vw`.
:::

## 9-3 Media queries: different styles for different widths

A **media query** wraps CSS inside `@media`: first the condition, then the styles:

```css
/* Default (desktop): two columns */
.layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

/* When the screen width is <= 700px, switch to a single column */
@media (max-width: 700px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
```

`@media (max-width: 700px) { ... }` means: **only when the window width is less than or equal to 700px do the styles in the braces apply**.

Common conditions:

| Writing | Meaning |
| --- | --- |
| `@media (max-width: 700px)` | Width ≤ 700px (often used for phones) |
| `@media (min-width: 701px)` | Width ≥ 701px |
| `@media (min-width: 701px) and (max-width: 1024px)` | Tablet range |
| `@media (prefers-color-scheme: dark)` | The user's system is set to dark mode |

A **breakpoint** is "the width at which the layout switches". Common reference values: phones roughly below 600px, tablets 600–1024px, desktops 1024px and above. You do not need to memorise the numbers; the point is to add a breakpoint **when the content really stops fitting**.

Several things often needed for the mobile version:

```css
@media (max-width: 600px) {
  /* Menu in a vertical column */
  .nav-list {
    flex-direction: column;
    gap: 8px;
  }

  /* A slightly smaller font */
  h1 {
    font-size: 1.6rem;
  }

  /* Two columns become one */
  .layout {
    grid-template-columns: 1fr;
  }
}
```

Remember to write the `viewport` at the top so that phones view it properly too. Another handy feature: `@media (hover: hover)` detects whether the device "has a mouse"; phones have no hover, so mouse-only effects for computers can be wrapped inside it.

:::tip[💡 Tip]
Drag the browser window from wide to narrow and watch at what point the content starts to look "squashed and ugly" — that width is your breakpoint. For "desktop first", use `max-width`; for "mobile first", write the phone styles first, then use `@media (min-width: 700px)` to turn it into multiple columns on large screens.
:::

:::warning[⚠️ Common mistake]
Media queries **have higher priority the later they appear in the CSS** (later overrides earlier). So usually you "write the general styles first, and the `@media` blocks last". If `@media` is at the very top, it is easily overridden by general styles after it. Also, do not put a semicolon inside the media query's parentheses: `@media (max-width: 600px)` is the correct form.
:::

:::example[📝 Example 1: How this CSS looks on a phone]
**Task**: Look at the CSS and HTML below. When the window is 500px wide, what does the navigation bar look like?

```css
.nav-list {
  display: flex;
  gap: 24px;
}

@media (max-width: 600px) {
  .nav-list {
    flex-direction: column;
    gap: 8px;
  }
}
```

**Steps**:

1. Window width 500px ≤ 600px → the styles inside `@media` apply.
2. `flex-direction: column;` changes the arrangement from horizontal to vertical.
3. `gap: 8px;` gives the vertical items 8px of spacing.

**Answer**: The menu items stack vertically from top to bottom with an 8px gap.
:::

:::example[📝 Example 2: Why does my media query not work?]
**Task**: Mei writes `@media (max-width: 600px) { h1 { font-size: 14px; } }` at the very top of her CSS, and then `h1 { font-size: 40px; }` further down. Looking at it on a phone (390px wide), the heading is still 40px. Why?

**Steps**:

1. Both rules match (the media query matches, and `h1` selects the same element).
2. Specificity is equal, so it comes down to "later wins" → `h1 { font-size: 40px; }` comes later and overrides the setting in the media query.
3. Fix: move `@media` to the very end of the CSS.

**Answer**: The `@media` at the top is overridden by the later `h1` rule; move the media query to the end and it will take effect.
:::

:::quiz[🧠 Quiz 9-3]
**1. What does `@media (max-width: 600px) { ... }` mean?**
- [x] The styles inside apply only when the window width is less than or equal to 600px
- [ ] The screen width is always 600px
- [ ] This CSS file is only read on phones

> Explanation: `max-width: 600px` is the condition "maximum width no more than 600px", i.e. apply when the width is ≤ 600px.

**2. Where is it least error-prone to put CSS media queries?**
- [x] After the general styles, at the very bottom of the file
- [ ] At the very top of the file
- [ ] In another HTML file

> Explanation: Later rules win; media queries only avoid being overridden by earlier same-name rules if they are written later.

**3. To turn a two-column layout into a single column on a phone (narrow screen), what should the media query say?**
- [x] `grid-template-columns: 1fr;`
- [ ] `grid-template-columns: 2fr 1fr;`
- [ ] `display: none;`

> Explanation: A single column is one `1fr` column; `2fr 1fr` is the two-column version, and `display: none` hides the content.
:::

## 9-4 Images, buttons and small details

The last stretch in making a page responsive is a set of small things that are often overlooked.

**Images**:

```css
img {
  max-width: 100%;
  height: auto;
  display: block;
}
```

**Buttons and links**: on a phone they are pressed with a finger, so the target must be big enough. Clickable buttons and links should be at least **44×44px** (Apple's Human Interface Guidelines use 44px, Google uses 48px).

```css
.btn {
  display: inline-block;
  padding: 12px 24px;      /* 12px top and bottom, 24px left and right: comfortable to tap */
  font-size: 1rem;
  min-height: 44px;
}
```

**Body text**: do not shrink text too much on a phone; `16px` (1rem) is the floor. `line-height: 1.6;` makes paragraphs feel more comfortable.

**Tables**: a large table with five or more columns will be squeezed on a phone. You can wrap it in a container that scrolls horizontally:

```css
.table-wrap {
  overflow-x: auto;
}
```

```html
<div class="table-wrap">
  <table>…</table>
</div>
```

**A checklist for testing the mobile version**:

1. Narrow the browser window, or press `F12` to switch to phone mode.
2. Is there a horizontal scrollbar (there should not be)?
3. Is the text still readable?
4. Are the menu and buttons easy to tap?
5. Are any images broken or distorted?

:::tip[💡 Tip]
Before going live, open a browser window at "phone width" and scroll through the whole page from top to bottom — more useful than a pile of theory. On a real phone you can also preview via "share URL" or your local network IP, but at the beginner stage the developer tools are enough.
:::

:::warning[⚠️ Common mistake]
**Do not use `user-scalable=no` to turn off the user's zoom** (for example `<meta name="viewport" content="width=device-width, user-scalable=no">`). People with poor eyesight rely on pinch-zoom; forbidding zoom is very unfriendly.
:::

:::example[📝 Example 1: The table is cut off on a phone]
**Task**: Mei's timetable has 6 columns and overflows the screen on a phone, with the right side cut off. Without changing the table's content, how can it be handled?

**Steps**:

1. Wrap the `<table>` in a `<div class="table-wrap">`.
2. Give `.table-wrap { overflow-x: auto; }` in CSS.
3. The table then scrolls left and right inside its container and does not stretch the whole page.

**Answer**: Wrap the table in a container with `overflow-x: auto;` and let it scroll horizontally on its own.
:::

:::example[📝 Example 2: The button is too small to tap]
**Task**: Mei's mobile menu links are only as big as the text, and fingers often hit the space beside them. Suggest a way to make them easier to tap.

**Steps**:

1. Give the link `display: inline-block;` so width, height and padding can be set.
2. Add `padding: 12px 16px;` to enlarge the clickable area.
3. Set `min-height: 44px;`, matching the 44px recommended for finger touch.

**Answer**: For example `.nav a { display: inline-block; padding: 12px 16px; min-height: 44px; }`.
:::

:::quiz[🧠 Quiz 9-4]
**1. What is the recommended minimum size of a button on a phone?**
- [x] 44×44px
- [ ] 10×10px
- [ ] 200×200px

> Explanation: Finger touch targets must be big enough; the usual recommendation is at least 44×44px (or 48px).

**2. A very wide table overflows the screen on a phone. How can it be handled?**
- [x] Wrap it in a container with `overflow-x: auto;` so it scrolls horizontally
- [ ] Delete the table
- [ ] Shrink the text to 5px

> Explanation: `overflow-x: auto` lets the table scroll left and right inside its own container without stretching the whole page.

**3. Why is `user-scalable=no` not recommended in the viewport setting?**
- [x] It stops users zooming with two fingers, which is unfriendly to people with poor eyesight
- [ ] The browser then cannot load the CSS
- [ ] It makes the home page slower

> Explanation: Forbidding zoom prevents people who need to zoom from reading the page; leave the user's ability to zoom intact.
:::

:::try[🧪 Try it]
Make the two-column layout from Chapter 8 (`grid-template-columns: 2fr 1fr`) responsive: add `@media (max-width: 700px) { .layout { grid-template-columns: 1fr; } }` at the very bottom of `style.css`. Then press `F12` to switch to phone mode, pick an iPhone, and scroll from top to bottom to check whether a horizontal scrollbar appears.
:::

:::challenge[🔥 Challenge]
Make a "mobile-first" CSS version of your personal website: first write the phone styles (single column, 1rem font, vertical menu), then add the desktop multi-column styles with `@media (min-width: 700px) { ... }`. Finally, drag the browser window slowly from 320px wide to 1400px, confirming that no width produces a horizontal scrollbar and that the text is never too long or too small.
:::

:::key[🔑 Key terms]
**Responsive design**: the same page adjusting its layout automatically to the screen width. **viewport**: the visible area; `<meta name="viewport">` tells a phone that the page width equals the device width. **Relative units**: `%`, `rem`, `em`, `vw`, `vh`. **`rem`**: relative to the root element's font size. **`max-width`**: the maximum width. **`clamp()`**: scales automatically between a minimum and a maximum. **media query**: `@media (condition) { ... }`, applying different styles according to device conditions. **Breakpoint**: the width at which the layout switches. **Mobile first**: write the phone styles first, then add large-screen styles with `min-width`. **`overflow-x: auto`**: allows horizontal scrolling when the container is too narrow. **Touch target**: the clickable area, recommended to be at least 44×44px.
:::

:::exam[🏆 Chapter 9 test]
**1. To make a phone lay out the page at its actual device width, which line goes in `<head>`?**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta name="viewport" content="width=980">`
- [ ] `<link rel="viewport" href="style.css">`

> Explanation: `width=device-width` makes the page width equal the device width; `initial-scale=1.0` is the starting zoom level.

**2. Which unit is best for making fonts scale with the "root element" setting?**
- [x] `rem`
- [ ] `px`
- [ ] `cm`

> Explanation: `rem` is relative to the `font-size` of `<html>`, so changing the root element's setting scales the whole site together.

**3. What does `img { max-width: 100%; height: auto; }` do?**
- [x] The image does not overflow its container and keeps its original proportions
- [ ] The image always becomes a square
- [ ] The image turns black and white automatically

> Explanation: `max-width: 100%` limits the width to the container, and `height: auto` works out the height from the proportions.

**4. When does `@media (max-width: 700px)` apply?**
- [x] When the window width is less than or equal to 700px
- [ ] When the window width is greater than 700px
- [ ] Only when printing

> Explanation: `max-width: 700px` is the condition "maximum width 700px", i.e. when the width is ≤ 700px.

**5. Why are media queries usually put at the end of the CSS file?**
- [x] Because later rules win, so they are not overridden by general styles
- [ ] Because the browser will not read them if they are at the front
- [ ] Because it makes the file smaller

> Explanation: With equal specificity, the rule written later wins; media queries can only override correctly when placed at the end.

**6. To turn a three-column card wall into a single column on a phone, what can be written in the media query?**
- [x] `grid-template-columns: 1fr;`
- [ ] `grid-template-columns: repeat(3, 1fr);`
- [ ] `font-size: 1fr;`

> Explanation: `1fr` is one column; changing the three columns to `1fr` makes a single column.

**7. What does the "5vw" in `clamp(1.6rem, 5vw, 3rem)` represent?**
- [x] 5% of the viewport width
- [ ] A fixed 5 pixels
- [ ] 5 times the font size

> Explanation: `vw` is viewport width, so `5vw` is 5% of the viewport width.

**8. Which declaration keeps the content of a wide container from overflowing on a small screen?**
- [x] `width: 100%; max-width: 1000px;`
- [ ] `width: 1000px;`
- [ ] `width: 50cm;`

> Explanation: `width: 100%` lets it shrink on small screens, and `max-width` caps it on large screens.

**9. What is the recommended minimum clickable area for buttons and links on a phone?**
- [x] 44×44px
- [ ] 10×10px
- [ ] Anything; there is no recommendation

> Explanation: Finger touch needs a large enough target; the usual recommendation is at least 44×44px.

**10. Which practice is the least friendly to users who need to zoom in to read?**
- [x] Setting `user-scalable=no` in the viewport
- [ ] Setting fonts with `rem`
- [ ] Using images with `max-width: 100%`

> Explanation: `user-scalable=no` forbids pinch-zoom, preventing users who need to magnify from doing so.
:::
