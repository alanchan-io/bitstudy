---
title: 'The box model: padding, margin and borders'
order: 7
level: 1
minutes: 18
summary: 'Understand that every element is a box made of content, padding, border and margin; learn to set padding, margin, border and box-sizing, and get to know display modes and background decoration.'
---

:::note[📌 Chapter overview]
To CSS, every element on a web page is a **rectangular box**. That box has content, padding, a border and a margin. Once you understand the box model, you can control an element's spacing, size and position precisely. This is the most important lesson in CSS, so take your time and work through it by hand.
:::

## 7-1 Every element is a box

CSS draws every element as a rectangular box, divided from the inside out into four layers:

```text
┌──────────────── margin ────────────────┐
│  ┌──────────── border ────────────┐    │
│  │  ┌──────── padding ────────┐   │    │
│  │  │      content            │   │    │
│  │  │   (text / images)       │   │    │
│  │  └─────────────────────────┘   │    │
│  └────────────────────────────────┘    │
└────────────────────────────────────────┘
```

| Layer | English | What it is | What it is used for |
| --- | --- | --- | --- |
| Content | content | The text, image or child elements themselves | Decided by the element's content and `width`/`height` |
| Padding | padding | The **inside space** between the content and the border | Keeps the content from touching the border |
| Border | border | The line around the box | Framing a card or a button |
| Margin | margin | The distance between the box and **other boxes** | The gap between paragraphs |

In one sentence: **padding is the space inside the box, margin is the space outside the box**. Padding pushes the border outwards (the box gets bigger); margin does not change the box's own size, it just pushes it away from other elements.

```css
.card {
  padding: 20px;     /* 20px between the content and the border */
  border: 2px solid #0c6b5d;
  margin: 16px;      /* the distance from other elements outside */
}
```

You can use the browser's developer tools (`F12` → Elements): move the mouse over any element and a coloured box diagram appears — blue is the content, green is padding, yellow-orange is the border, orange is the margin. That diagram is the box model.

:::tip[💡 Tip]
When writing CSS, put `* { box-sizing: border-box; }` at the very top of the stylesheet (`*` is the selector for "all elements"). Then a `width` you set includes padding and border, which makes working out sizes much easier. The next section explains why.
:::

:::warning[⚠️ Common mistake]
**It is easy to mix up margin and padding**. To keep the text inside a button away from the button's edges → use `padding`. To put space between two buttons → use `margin`. If you cannot remember, think: padding is inside, margin is outside.
:::

:::example[📝 Example 1: How wide is this box?]
**Task**: A `<div>` is given `width: 200px; padding: 10px; border: 2px solid black; margin: 20px;`. What is the "actual width it takes up" on screen? And how much space does its margin take up in total?

**Steps**:

1. In the default `content-box` mode, `width` counts only the width of the content: 200px.
2. Add the left and right padding (10 × 2 = 20px) and the left and right border (2 × 2 = 4px) → 200 + 20 + 4 = 224px.
3. Margin is not part of the box itself, but 20px on each side makes the gap to its neighbours bigger, so the total space it occupies is 224 + 40 = 264px.

**Answer**: The box itself is 224px wide; including its left and right margins it takes up 264px of width.
:::

:::example[📝 Example 2: padding or margin?]
**Task**: Mei wants to do two things: (A) make the text inside a card sit 16px from the border; (B) put a 24px gap between two cards. Which property should she use for each?

**Steps**:

1. (A) is "space inside the card" → use `padding: 16px;`.
2. (B) is "between card and card" → use `margin: 24px;` (or `margin-bottom`).
3. Do not swap the two words: padding is inside, margin is outside.

**Answer**: (A) `padding: 16px;`; (B) `margin: 24px;`.
:::

:::quiz[🧠 Quiz 7-1]
**1. In the box model, what is the space between the content and the border called?**
- [x] padding
- [ ] margin
- [ ] border

> Explanation: Padding is the inside space between the content and the border; margin is the distance outside the box.

**2. Which property adjusts "the distance between two paragraphs"?**
- [x] `margin`
- [ ] `padding`
- [ ] `color`

> Explanation: The distance between elements is the margin; `padding` is space inside the element.

**3. From inside to outside, what is the correct order of the box model?**
- [x] content → padding → border → margin
- [ ] margin → border → padding → content
- [ ] content → border → padding → margin

> Explanation: The innermost is the content, then outwards padding, border and margin.
:::

## 7-2 padding, margin, border and box-sizing

**Shorthand for padding and margin** (when all four sides are the same):

```css
.box {
  padding: 16px;      /* 16px on all four sides */
  margin: 0;          /* 0 on all four sides, often used to reset browser defaults */
}
```

When the four sides differ, there are two ways to write it:

```css
.box {
  padding: 10px 20px;        /* 10px top and bottom, 20px left and right */
  padding: 10px 20px 30px 40px;  /* top, right, bottom, left (clockwise) */
  margin-top: 8px;           /* adjust only the top side */
  margin-bottom: 16px;
}
```

The order of the four values is **top → right → bottom → left** (think of it as "clockwise": top, right, bottom, left). With two values it is "top and bottom, left and right". You can also set a single side: `padding-left`, `margin-top` and so on.

The **border** shorthand sets three things at once:

```css
.box {
  border: 2px solid #0c6b5d;   /* width, style, colour */
  border-radius: 12px;         /* rounded corners */
  border-bottom: 3px solid #f2c14e;  /* only the bottom line */
}
```

Common border styles are `solid` (a solid line), `dashed` (a dashed line) and `dotted` (a dotted line).

**box-sizing**: this property decides whether `width` means "the content" or "the total width including padding and border".

| Value | What `width: 200px` means |
| --- | --- |
| `content-box` (default) | Only the content is 200px; padding and border are added on top → it actually gets bigger |
| `border-box` | Content + padding + border together come to 200px |

In practice you will almost always put this line at the top of the stylesheet:

```css
* {
  box-sizing: border-box;
}
```

Once it is there, `width: 200px` really means 200px, and padding will not keep making it wider. You really must learn this trick.

**Centring** can also use `margin`: `div { width: 400px; margin: 0 auto; }` centres a block of fixed width horizontally (`auto` splits the remaining space equally between left and right).

:::tip[💡 Tip]
`margin: 0 auto;` is the classic way to "centre horizontally": give the element a fixed `width` (or `max-width`), set left and right margin to `auto`, and it centres. Pair it with `max-width: 800px;` so that it does not overflow the screen on a phone either.
:::

:::warning[⚠️ Common mistake]
When two blocks stacked on top of each other both have a `margin`, the browser lets their **margins collapse**: it takes the larger one instead of adding them. For example, an upper block with `margin-bottom: 20px` and a lower block with `margin-top: 30px` end up 30px apart, not 50px. This is not a bug, it is a CSS rule. To make both take effect, use padding or change the layout method.
:::

:::example[📝 Example 1: How do you write padding for four sides?]
**Task**: A block needs "8px top, 16px right, 24px bottom, 16px left". Write it with the four-value shorthand.

**Steps**:

1. The order of the four values is top, right, bottom, left.
2. Top 8, right 16, bottom 24, left 16.
3. Write `padding: 8px 16px 24px 16px;`.

**Answer**: `padding: 8px 16px 24px 16px;` (you can also use the three-value shorthand `padding: 8px 16px 24px;`, because when left and right match it can be shortened to three values).
:::

:::example[📝 Example 2: How wide is it with border-box?]
**Task**: With `* { box-sizing: border-box; }` applied, how wide is a block with `width: 200px; padding: 10px; border: 2px solid black;` in practice?

**Steps**:

1. `border-box` makes `width` include content, padding and border.
2. So the overall width is the 200px you set.
3. The width actually available to the content is 200 − 20 (padding) − 4 (border) = 176px.

**Answer**: The overall width is 200px; the content area is 176px wide.
:::

:::quiz[🧠 Quiz 7-2]
**1. What does `padding: 10px 20px;` mean?**
- [x] 10px top and bottom, 20px left and right
- [ ] 10px top, 20px bottom
- [ ] 30px on all four sides

> Explanation: In the two-value shorthand, the first value sets top and bottom and the second sets left and right.

**2. In `border: 2px solid #0c6b5d;`, what is `solid`?**
- [x] The border style (a solid line)
- [ ] The colour
- [ ] The width

> Explanation: The order is width `2px`, style `solid` (a solid line), colour `#0c6b5d`.

**3. With `box-sizing: border-box;` applied, how wide is a block with `width: 200px` in practice?**
- [x] 200px (including padding and border)
- [ ] 200px, plus padding and border separately
- [ ] 100px

> Explanation: `border-box` makes `width` include padding and border, so the overall width stays at 200px.
:::

## 7-3 display: how elements are laid out

Every element has a `display` value that decides how it "takes up space" on screen:

| `display` | Behaviour | Examples |
| --- | --- | --- |
| `block` | Takes a whole line to itself; width and height can be set | `<h1>`, `<p>`, `<div>`, `<section>` |
| `inline` | Sits on the same line as the text; width and height cannot be set | `<a>`, `<span>`, `<strong>`, `<em>` |
| `inline-block` | Sits on the same line as the text, but width and height can be set | Buttons, labels |
| `none` | Not displayed at all, and takes up no space | Elements you want to hide for now |

The difference between block elements and inline elements:

```html
<p>This is a paragraph of text.</p>
<p>This is a second paragraph of text.</p>
```

The two `<p>` elements **each take a line of their own**, because `<p>` is block. If you replace them with two `<span>` elements, they **sit side by side on the same line**, because `<span>` is inline.

`<span>` is an "inline container with no semantics": it does not break the line itself, it simply lets you wrap a short stretch of text and colour it with CSS, for example:

```html
<p>The price is <span class="price">$300</span>, on special offer today.</p>
```

```css
.price {
  color: #c0392b;
  font-weight: bold;
}
```

To change how an element is displayed, you can change `display` directly in CSS:

```css
nav li {
  display: inline-block;   /* puts list items side by side, making a horizontal menu */
  margin-right: 12px;
}

.hidden {
  display: none;           /* set none to hide something */
}
```

:::tip[💡 Tip]
Elements with `display: inline` **cannot** have `width` or `height` set, and `margin` in the vertical direction may not work either; if you set them and nothing happens, try changing `display` to `inline-block` or `block` first.
:::

:::warning[⚠️ Common mistake]
An element hidden with `display: none` **cannot be read by screen readers either** (which affects accessibility). If you only want to "hide it visually but let assistive tools know about it", you will learn more advanced techniques later; for this chapter, just remember: to make something disappear completely use `display: none`; to put it in a row with others use `display: inline-block`.
:::

:::example[📝 Example 1: Why do three divs each take a line?]
**Task**: Mei writes three `<div>` elements: `<div>1</div><div>2</div><div>3</div>`. Each one takes its own line, but she wants all three side by side. What should she change?

**Steps**:

1. `<div>` is `display: block` by default, so it takes a whole line.
2. To put them side by side in CSS, you can first give them `div { display: inline-block; }`.
3. Or later, use Flexbox's `display: flex;` on their outer container (you will learn it in the next chapter; it is the most common modern approach).

**Answer**: Set the `div`'s `display` to `inline-block`, or add `display: flex;` to their outer container.
:::

:::example[📝 Example 2: What is the difference between span and div?]
**Task**: "Please mark the word 'free' in this sentence in red." Jin wraps the two characters in `<div class="red">free</div>`, and the whole sentence breaks onto two lines. Why? Which tag should he use?

**Steps**:

1. `<div>` is a block element and takes a whole line, so it splits the sentence.
2. To mark just a short piece of text within a sentence, use the inline container `<span>`.
3. Rewrite it as `<span class="red">free</span>`.

**Answer**: `<div>` is a block element and breaks the line; use `<span>` (inline) instead and the line will not break.
:::

:::quiz[🧠 Quiz 7-3]
**1. Which kind of element has `display: block` (a line to itself) by default?**
- [x] `<p>`
- [ ] `<a>`
- [ ] `<span>`

> Explanation: `<p>`, `<div>`, `<h1>` and so on are block elements; `<a>`, `<span>` and `<strong>` are inline.

**2. What can you do in CSS to make list items line up horizontally?**
- [x] Set `li` to `display: inline-block;`
- [ ] Set `li` to `display: none;`
- [ ] Change the colour of `ul`

> Explanation: `inline-block` puts the items side by side on one line; `display: none` makes them disappear completely.

**3. Which of these is an "inline container with no semantics"?**
- [x] `<span>`
- [ ] `<div>`
- [ ] `<section>`

> Explanation: `<span>` is an inline container with no semantics; `<div>` is a block container; `<section>` has semantics.
:::

## 7-4 Backgrounds, rounded corners and shadows

A box's appearance can be dressed up further.

**Background**:

```css
.box {
  background-color: #16212a;                    /* background colour */
  background-image: url("images/pattern.png"); /* background image */
  background-size: cover;                       /* image covers the whole box */
  background-repeat: no-repeat;                 /* do not tile it */
  background-position: center;                 /* centre it */
}
```

**Rounded corners**: `border-radius` set to 8px gives a slightly rounded feel; `50%` turns a square into a circle.

```css
.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;     /* a perfectly round profile picture */
  border: 3px solid #fff;
}
```

**Shadows**:

- `box-shadow`: a shadow for a rectangular box.
- `text-shadow`: a shadow for text.

```css
.card {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

h1 {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}
```

The order of `0 2px 8px rgba(0, 0, 0, 0.15)` is: horizontal offset 0, vertical offset 2px, blur 8px, colour black at 15% opacity. In `rgba()`, the `a` is the alpha (opacity): 1 is opaque, 0 is fully transparent.

**Opacity** can also be set with the `opacity` property:

```css
.muted {
  opacity: 0.6;   /* the whole element (text and background) becomes 60% opaque */
}
```

Be careful to tell them apart: `opacity` fades the whole element, including the background behind it; `rgba()` affects only the one colour you write.

:::tip[💡 Tip]
For a profile picture: `border-radius: 50%;` plus `object-fit: cover;` lets a photo that is not square fill the round frame without being distorted. `object-fit: cover` means "crop to fill, without distorting".
:::

:::warning[⚠️ Common mistake]
`box-shadow` cannot be written with just two numbers. `box-shadow: 0 2px;` is wrong (offsets only, with no blur and no colour, is technically allowed, but the colour defaults to black and it looks strange). The usual four-value form is "horizontal, vertical, blur, colour"; you can also put `inset` somewhere at the front to make it an inner shadow.
:::

:::example[📝 Example 1: Making a round profile picture]
**Task**: Mei wants `images/avatar.jpg` to show as a perfect circle 120×120. Write the HTML and CSS.

**Steps**:

1. In HTML use `<img class="avatar" src="images/avatar.jpg" alt="profile photo">`.
2. In CSS set `width: 120px; height: 120px;`.
3. Add `border-radius: 50%;` to make it round, and `object-fit: cover;` to stop the photo distorting.

**Answer**: CSS: `.avatar { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; }`
:::

:::example[📝 Example 2: How do you write this shadow?]
**Task**: Write a line of CSS that gives `.card` a shadow that is "a little below, with a soft blur".

**Steps**:

1. The shadow order is: horizontal offset, vertical offset, blur radius, colour.
2. Offset down by 2px → `0 2px`.
3. Blur 8px, pale black → `8px rgba(0, 0, 0, 0.15)`.
4. Put together: `box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);`.

**Answer**: `.card { box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); }`
:::

:::quiz[🧠 Quiz 7-4]
**1. What should `border-radius` be to turn a square image into a perfect circle?**
- [x] `50%`
- [ ] `10px`
- [ ] `solid`

> Explanation: `border-radius: 50%` turns a square into a circle; `10px` is only a small rounded corner.

**2. Which property adds a "shadow to a box"?**
- [x] `box-shadow`
- [ ] `text-shadow`
- [ ] `background-color`

> Explanation: `box-shadow` is the shadow of a box; `text-shadow` is the shadow of text.

**3. What does the final `0.15` in `rgba(0, 0, 0, 0.15)` stand for?**
- [x] Opacity (alpha); the bigger it is, the more opaque
- [ ] The width of the shadow
- [ ] The font size

> Explanation: The a in `rgba` is alpha opacity: 0 is fully transparent, 1 is opaque, and `0.15` is a very faint black.
:::

:::try[🧪 Try it]
Add `* { box-sizing: border-box; }` at the top of `style.css`, then give a `<section>` the class `class="card"` and try: `padding: 24px; border: 2px solid #0c6b5d; border-radius: 12px; margin-bottom: 24px; background-color: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);`. Save the file, tidy up and see whether the card feels like it is "floating".
:::

:::challenge[🔥 Challenge]
Make a "button": in the HTML use `<a class="btn" href="#">Click me</a>`, and in the CSS give `.btn` the settings `display: inline-block; padding: 12px 24px; background-color: #0c6b5d; color: white; border-radius: 8px; text-decoration: none;`. Then use `:hover` for a colour change when the mouse hovers over it: `.btn:hover { background-color: #094f45; }`. Finally, try changing the numbers in `padding` and `border-radius` and watch how the button changes.
:::

:::key[🔑 Key terms]
**Box model**: every element is a rectangular box made of content, padding, border and margin. **content**: the content area. **padding**: the space inside, between the content and the border. **border**: the border. **margin**: the distance between the box and other elements. **`border-radius`**: rounded corners. **`box-sizing: border-box`**: makes `width` include padding and border. **`display`**: how an element takes up space. **`block`**: a block element that takes a line of its own. **`inline`**: an inline element that sits alongside text. **`inline-block`**: sits in a row but can have width and height set. **`display: none`**: hidden completely. **`<span>`**: an inline container with no semantics. **`background-color`**: background colour. **`box-shadow` / `text-shadow`**: a box's shadow / a text's shadow. **`rgba()`**: a colour with transparency. **`opacity`**: the transparency of the whole element.
:::

:::exam[🏆 Chapter 7 test]
**1. In the box model, what is the outermost layer of space called?**
- [x] margin
- [ ] padding
- [ ] border

> Explanation: From inside out it is content → padding → border → margin, so the outermost is margin.

**2. In `padding: 10px 20px 30px 40px;`, what is the "top" value?**
- [x] 10px
- [ ] 20px
- [ ] 40px

> Explanation: The order of the four values is top, right, bottom, left; the first value is the top, 10px.

**3. In `border: 2px solid #0c6b5d;`, which part is the "width"?**
- [x] `2px`
- [ ] `solid`
- [ ] `#0c6b5d`

> Explanation: The order is width, style, colour: `2px` is the width, `solid` is the style and `#0c6b5d` is the colour.

**4. What is the main benefit of adding `box-sizing: border-box;`?**
- [x] `width` includes padding and border, so working out sizes is simpler
- [ ] Elements can no longer be hidden
- [ ] The font gets bigger automatically

> Explanation: `border-box` makes the width and height you set include padding and border, so you no longer have to add them up yourself.

**5. Which of these elements is `display: block` by default?**
- [x] `<div>`
- [ ] `<a>`
- [ ] `<span>`

> Explanation: `<div>`, `<p>` and `<h1>` are block; `<a>`, `<span>` and `<strong>` are inline.

**6. How can you make three `<li>` elements line up as a horizontal menu?**
- [x] `li { display: inline-block; }`
- [ ] `li { display: none; }`
- [ ] `li { color: red; }`

> Explanation: `inline-block` puts elements side by side while still allowing width and height to be set; `display: none` hides them.

**7. Which declaration turns an image into a perfect circle?**
- [x] `border-radius: 50%;`
- [ ] `border: 50px solid;`
- [ ] `margin: 50%;`

> Explanation: `border-radius: 50%` rounds all four corners of a square into arcs, making a circle.

**8. What effect does `margin: 0 auto;` have together with a fixed `width`?**
- [x] The element is centred horizontally
- [ ] The element moves downwards
- [ ] The element becomes round

> Explanation: Setting left and right margin to auto splits the remaining space evenly, centring an element of fixed width.

**9. Which property makes the "whole element" (including its background) semi-transparent?**
- [x] `opacity: 0.6;`
- [ ] `color: 0.6;`
- [ ] `font-size: 0.6;`

> Explanation: `opacity` controls the transparency of the whole element; `color` only changes the text colour.

**10. Two blocks stacked vertically both have a margin (lower one 20px, upper one 30px). How far apart are they?**
- [x] 30px (the larger one)
- [ ] 50px (the two added together)
- [ ] 20px (the smaller one)

> Explanation: The vertical margins of adjacent blocks collapse, taking the larger 30px rather than adding them.
:::
