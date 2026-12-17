---
title: 'CSS basics: styles and selectors'
order: 6
level: 1
minutes: 20
summary: 'Learn the three ways to write CSS and the external stylesheet, get to grips with element, class and id selectors, set colour, font and alignment, and understand the cascade, inheritance and specificity.'
---

:::note[📌 Chapter overview]
The first five chapters were all about writing HTML: putting content onto the page. But plain HTML is black text on white — rather ugly. From this chapter we start learning **CSS**, to give pages colour, fonts and sizes. CSS syntax is simple: pick an element (or several), then tell the browser "this is how they should look".
:::

## 6-1 What CSS is: three ways to write it and the external stylesheet

A CSS rule looks like this:

```css
h1 {
  color: #0c6b5d;
  font-size: 32px;
}
```

| Part | Name | Explanation |
| --- | --- | --- |
| `h1` | Selector | States which elements the styles apply to |
| `{ ... }` | Rule block | Holds the declarations, one by one |
| `color` | Property | The thing to adjust, such as colour |
| `#0c6b5d` | Value | The setting for this property |
| `color: #0c6b5d;` | Declaration | Property and value, followed by a semicolon `;` |

There are three ways to write CSS inside HTML:

**Method 1: inline styles**, written in an element's `style` attribute.

```html
<p style="color: red;">This paragraph is red.</p>
```

**Method 2: an internal stylesheet**, written in a `<style>` tag inside `<head>`.

```html
<head>
  <meta charset="UTF-8">
  <title>My page</title>
  <style>
    p { color: red; }
  </style>
</head>
```

**Method 3: an external stylesheet**, with the CSS in a separate `.css` file linked in with `<link>`.

```html
<head>
  <meta charset="UTF-8">
  <title>My page</title>
  <link rel="stylesheet" href="style.css">
</head>
```

```css
/* style.css */
p { color: red; }
```

This book mainly uses **method 3: the external stylesheet**. The reason is simple: one CSS file can serve several HTML files at once; change a colour once, and every page changes with it. Inline styles (method 1) make the HTML long and messy, so avoid them where possible.

Remember the `<link>` line: `rel="stylesheet"` means "this is a stylesheet", and `href` holds the path to the CSS file. It uses `href` just like `<a>`, but `<link>` goes inside `<head>` and has no closing tag.

:::tip[💡 Tip]
Choose **UTF-8** when saving CSS files too. Put `style.css` in the same folder as `index.html` and `href` is just `style.css`; if it is in a `css` folder, write `css/style.css`. After editing and saving the file, switch to the browser and press `F5` to refresh: both the HTML and the CSS must be saved for the page to update.
:::

:::warning[⚠️ Common mistake]
Forgetting the semicolon `;` in CSS is the most common mistake. Every declaration should end with a semicolon (the last one can be left out, but it is better to write it). Also, CSS property names are case-sensitive (`color` cannot be written `Color`), and a **colon** `:` separates property from value, not an equals sign.
:::

:::example[📝 Example 1: What does this CSS do?]
**Task**: Look at the CSS below and say what it selects and what it changes.

```css
p {
  color: #0c6b5d;
  font-size: 18px;
}
```

**Steps**:

1. The selector is `p`, meaning every `<p>` paragraph on the page.
2. First declaration: `color` is set to `#0c6b5d`, turning the text a dark green.
3. Second declaration: `font-size` is set to `18px`, making the font 18 pixels.

**Answer**: It turns the text of every `<p>` on the page dark green and sets the font size to 18 pixels.
:::

:::example[📝 Example 2: Which line links the CSS file?]
**Task**: Mei writes her CSS in `style.css`, in the same folder as `index.html`. Write the link that should be added inside `<head>`.

**Steps**:

1. An external stylesheet uses the `<link>` tag.
2. `rel` is `stylesheet`.
3. `href` is the CSS file's relative path, `style.css`.

**Answer**: `<link rel="stylesheet" href="style.css">`, placed after `<title>` inside `<head>`.
:::

:::quiz[🧠 Quiz 6-1]
**1. To keep CSS in a separate file, which tag links it into the HTML?**
- [x] `<link rel="stylesheet" href="style.css">`
- [ ] `<style href="style.css">`
- [ ] `<script src="style.css"></script>`

> Explanation: An external stylesheet uses `<link>` with `rel="stylesheet"`; `<script>` is for JavaScript and `<style>` is how you write an internal stylesheet.

**2. In the CSS declaration `color: red;`, what is `color`?**
- [x] A property
- [ ] A selector
- [ ] A value

> Explanation: `color` is the property being adjusted (the colour), `red` is the value, and something like `h1` is the selector.

**3. Which of these CSS snippets is written correctly?**
- [x] `p { color: blue; }`
- [ ] `p { color = blue; }`
- [ ] `p ( color: blue; )`

> Explanation: A CSS rule wraps its declarations in curly braces, uses a colon rather than an equals sign between property and value, and uses `{}`, not `()`.
:::

## 6-2 Selectors: elements, class and id

A selector decides "which elements this style applies to". The common ones are:

| Selector | How to write it | What it selects |
| --- | --- | --- |
| Element selector | `p { ... }` | Every `<p>` element |
| Class selector | `.intro { ... }` | Elements with `class="intro"` |
| id selector | `#contact { ... }` | The one element with `id="contact"` |
| Group selector | `h1, h2 { ... }` | Every `<h1>` and `<h2>` |
| Descendant selector | `nav a { ... }` | `<a>` elements inside `<nav>` only |

**class** and **id** are written in HTML attributes:

```html
<p class="intro">I'm Mei, and I'm learning to build web pages.</p>
<p>This is an ordinary paragraph.</p>
<p id="special">This paragraph has a special id.</p>
```

```css
.intro {
  color: #0c6b5d;
  font-size: 20px;
}

#special {
  background-color: #f2c14e;
}
```

Note how they are written in CSS: a class needs a **dot** `.` in front, and an id needs a **hash** `#` in front.

**The difference between class and id**:

| | class | id |
| --- | --- | --- |
| How many times can it be used on one page? | Many times; reusable | Only once (cannot be repeated) |
| Can one element have more than one? | Yes, separated by spaces: `class="card highlight"` | No, only one |
| Purpose | Defines "a kind of style" for many elements to share | Marks the one and only element of that kind on the page |

**Most of the time, favour class**. Keep id for "in-page anchor links" or unique blocks, such as giving `<main>` an id. Class names should be meaningful, such as `.card`, `.nav-link`, `.btn-primary`, not names that describe appearance like `.red-box` (later, when you want to change the colour, the name gets awkward).

**Descendant selectors** are very handy: `nav a { color: white; }` means "only `<a>` elements inside `<nav>` turn white", so links elsewhere on the page (such as in the article body) are unaffected.

:::tip[💡 Tip]
One element can use several classes at once. For example, `<div class="card highlight">` has both the `.card` and `.highlight` styles. When writing CSS, first pull the "shared styles" out into a class, then write small modifier classes to add or take away details — a very common pattern.
:::

:::warning[⚠️ Common mistake]
The most common mistake is **forgetting the `.` or `#`**: writing `intro { ... }` selects an `<intro>` tag that does not exist at all, and the same goes for `contact { ... }`. Remember: `.intro` selects a class, `#contact` selects an id, and `p` selects `<p>` elements. Also, class names **are case-sensitive**: `.Intro` and `.intro` are different.
:::

:::example[📝 Example 1: What does this CSS select?]
**Task**: Look at the HTML below. Which paragraphs does the `.note` style apply to? And `#top`?

```html
<p class="note">First paragraph</p>
<p>Second paragraph</p>
<p class="note highlight">Third paragraph</p>
<p id="top">Fourth paragraph</p>
```

**Steps**:

1. `.note` selects elements whose `class` contains `note` → the first and third paragraphs.
2. The third paragraph has two classes (`note` and `highlight`), so it also contains `note`.
3. `#top` selects the element with `id="top"` → only the fourth paragraph.

**Answer**: `.note` applies to the first and third paragraphs; `#top` applies to the fourth paragraph.
:::

:::example[📝 Example 2: The reach of a descendant selector]
**Task**: Which links does the CSS below turn white?

```css
nav a {
  color: white;
}
```

```html
<nav><a href="index.html">Home</a></nav>
<p>See <a href="about.html">About me</a></p>
```

**Steps**:

1. `nav a` is a descendant selector: it selects only `<a>` elements inside `<nav>`.
2. The "Home" link inside `<nav>` matches.
3. The "About me" link in the paragraph is not inside `<nav>`, so it is not selected.

**Answer**: Only the "Home" link inside `<nav>` turns white; the link in the paragraph stays as it is.
:::

:::quiz[🧠 Quiz 6-2]
**1. In CSS, how do you write a selector for elements with `class="card"`?**
- [x] `.card`
- [ ] `#card`
- [ ] `card`

> Explanation: A class selector starts with a dot `.`; `#card` selects an id, and `card` selects a `<card>` tag.

**2. Which selector selects the element with `id="top"`?**
- [x] `#top`
- [ ] `.top`
- [ ] `<top>`

> Explanation: An id selector starts with a hash `#`, so it is `#top`.

**3. What does the CSS `h1, h2 { color: blue; }` mean?**
- [x] Every `<h1>` and `<h2>` turns blue
- [ ] Only an `<h2>` inside an `<h1>` turns blue
- [ ] The first `<h1>` and the second `<h2>` turn blue

> Explanation: The comma is a "group selector": both are selected and each gets the same style.
:::

## 6-3 Colour, fonts and text styles

The CSS properties you adjust most often all have to do with text. First, the three ways to write **colour**:

| Way | Example | Explanation |
| --- | --- | --- |
| Keyword | `red`, `navy`, `gray` | Common colour names |
| Hexadecimal colour code | `#0c6b5d` | `#` plus 6 digits (two each for red, green and blue) |
| rgb() | `rgb(12, 107, 93)` | The values for red, green and blue (0–255) |

Colour codes are easy to find online: search for "HTML colour codes" or "color picker" and you will find plenty of tools. For example, `#0c6b5d` is a deep emerald green and `#f2c14e` is a bright yellow.

Properties for **text**:

```css
body {
  font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: #16212a;
  background-color: #f7f7f2;
  text-align: left;
}
```

| Property | What it does | Common values |
| --- | --- | --- |
| `color` | Text colour | A colour code |
| `font-family` | Font | `"Georgia", serif` and so on |
| `font-size` | Font size | `16px`, `1.2rem` |
| `font-weight` | Font weight | `normal`, `bold`, `700` |
| `line-height` | Line height (leading) | `1.6` (1.6 times the font size) |
| `text-align` | Alignment | `left`, `center`, `right` |
| `text-decoration` | Underline | `none`, `underline` |
| `letter-spacing` | Letter spacing | `1px` |

**`font-family` can list several fonts**, separated by commas: the browser uses the first font it can find. The `sans-serif` at the end is a "generic font family", a guaranteed last resort so that there is always a font to fall back on.

To add colour to the **background**, use `background-color`. `body { background-color: #f7f7f2; }` gives the whole page a pale beige tint.

**CSS comments** are wrapped in `/* ... */`, unlike HTML's `<!-- ... -->`. A comment at the top of the file can explain what the stylesheet is responsible for.

:::tip[💡 Tip]
`line-height: 1.6;` is the key to making text comfortable to read: lines that are too tightly packed are tiring. Also, when a font name contains a space, wrap it in quotation marks, for example `"Noto Sans TC"` or `"Times New Roman"`: `font-family: "Times New Roman", serif;`.
:::

:::warning[⚠️ Common mistake]
**Do not muddle `color` and `background-color`**: `color` is the colour of the text, `background-color` is the colour of the background. To put white text on a dark background, set both: `color: white; background-color: #16212a;`. Set only one and the text and background may end up the same colour — "invisible".
:::

:::example[📝 Example 1: How will this CSS make the heading look?]
**Task**: Describe the effect of the CSS below.

```css
h1 {
  color: #f2c14e;
  background-color: #16212a;
  font-size: 36px;
  text-align: center;
}
```

**Steps**:

1. `color`: the text is yellow (`#f2c14e`).
2. `background-color`: the background is a dark blue-black (`#16212a`).
3. `font-size: 36px`: the text is large.
4. `text-align: center`: the text is centred.

**Answer**: Every `<h1>` becomes "large yellow text on a dark background", centred horizontally.
:::

:::example[📝 Example 2: Why is my text invisible?]
**Task**: Mei writes `p { color: white; }`, and suddenly none of the paragraphs on the page can be seen. Why? How should it be fixed?

**Steps**:

1. `color: white` sets the text to white.
2. The page's default background is white too; white text on a white background is naturally invisible.
3. Fix 1: change the text colour to something dark. Fix 2: add a dark background at the same time, for example `background-color: #16212a;`.

**Answer**: White text on a white background is invisible; either change `color` to a dark colour, or give the paragraph a dark `background-color`.
:::

:::quiz[🧠 Quiz 6-3]
**1. Which property sets the colour of text?**
- [x] `color`
- [ ] `background-color`
- [ ] `font-size`

> Explanation: `color` is the text colour; `background-color` is the background colour; `font-size` is the size of the text.

**2. Which of these is a valid hexadecimal colour code?**
- [x] `#0c6b5d`
- [ ] `0c6b5d`
- [ ] `color-0c6b5d`

> Explanation: A hexadecimal colour code starts with `#` followed by 6 digits (or 3), for example `#0c6b5d` or `#fff`.

**3. Which property centres a block of text?**
- [x] `text-align: center;`
- [ ] `font-size: center;`
- [ ] `align-text: center;`

> Explanation: Alignment uses `text-align`, with values `left`, `center` and `right`; CSS has no `align-text` property.
:::

## 6-4 The cascade, inheritance and specificity

When several CSS rules apply to the same element at once, the browser has to decide "which one to listen to". This is called the **CSS cascade**. There are three basic principles:

**1. Later beats earlier**: in the same stylesheet, a rule written later overrides one written earlier.

```css
p { color: blue; }
p { color: red; }   /* This comes later, so paragraphs are red */
```

**2. The more specific, the higher the priority**: element selector < class selector < id selector.

```css
p { color: blue; }          /* least specific */
.intro { color: green; }    /* more specific than p */
#top { color: red; }        /* most specific */
```

When a single `<p class="intro" id="top">` matches all three, the red from `#top` is used.

**3. Inheritance**: some properties are "passed down" from a parent element to its children. For example, once `body { color: #16212a; }` is set, the paragraphs, headings and lists below all automatically take the same text colour (because `color`, `font-family` and `line-height` are inherited). `margin`, `padding` and `border` are not inherited.

In practice there are two more things to note:

- **Inline styles have the highest priority**: styles written in `style="..."` take precedence over rules in the stylesheet.
- **`!important`**: adding `!important` after a declaration forces it to win, but makes things hard to change later — **beginners should leave it alone for now**.

With the browser's developer tools (`F12` → Elements → Styles) you can see step by step "which rule is the one taking effect" — rules that are struck through are the ones that have been overridden.

```css
/* Not sure who will win? See for yourself */
body {
  color: #16212a;
  font-family: "Noto Sans TC", sans-serif;
}

.intro {
  color: #0c6b5d;
}
```

:::tip[💡 Tip]
A suggested order for writing CSS: first the settings for "the whole page" (`body`'s font and colour), then the "shared styles" (`.card`), and only at the end "individual tweaks". Also, the shorter the stylesheet, the less the rules fight each other; if a colour you clearly wrote does not seem to work, press `F12` first to see whether another rule is overriding it.
:::

:::warning[⚠️ Common mistake]
Do not treat `!important` as a cure-all. It only makes the problem "look solved"; when you want to change the style later you will find nothing you write overrides it. If your CSS is full of `!important`, it is almost certainly because the order or specificity of your selectors was not thought through.
:::

:::example[📝 Example 1: What colour is it in the end?]
**Task**: Look at the HTML and CSS below. What colour will this text be in the end?

```html
<p class="intro" id="top">Hello</p>
```

```css
p { color: black; }
.intro { color: green; }
#top { color: red; }
```

**Steps**:

1. All three rules match this `<p>`.
2. Compare specificity: `p` < `.intro` < `#top`.
3. The most specific is `#top`, so its red is used.

**Answer**: Red.
:::

:::example[📝 Example 2: Does the later rule win?]
**Task**: These two rules appear in the same stylesheet. What colour does an element with `.intro` end up? Does "later beats earlier" come into it?

```css
.intro { color: green; }
p { color: black; }
```

**Steps**:

1. The first rule is `.intro` (a class) and the second is `p` (an element).
2. Although `p` is written later, a class is more specific than an element selector.
3. So the green from `.intro` still wins.

**Answer**: Green; "later beats earlier" only decides the outcome when two rules have **the same specificity**.
:::

:::quiz[🧠 Quiz 6-4]
**1. Which of these selectors is the most "specific", with the highest priority?**
- [x] `#top`
- [ ] `.intro`
- [ ] `p`

> Explanation: The priority order is id (`#`) > class (`.`) > element, so `#top` comes first.

**2. What is "inheritance"?**
- [x] Some styles of a parent element (such as text colour) pass down to its children
- [ ] CSS files are backed up automatically
- [ ] HTML tags turn into CSS automatically

> Explanation: Text properties such as `color` and `font-family` pass from parent to child; this is called inheritance.

**3. Ming's CSS will not override a colour, however he changes it. What is the most likely cause?**
- [x] A more specific rule (such as an id or an inline style) is overriding it
- [ ] His computer is broken
- [ ] CSS cannot change colours

> Explanation: Press `F12` first to see which rule is taking effect; most likely a more specific selector (id, inline style) has higher priority than his own rule.
:::

:::try[🧪 Try it]
Add a `style.css` to your `my-website` folder and link it into the `index.html` you wrote in Chapter 5 with `<link>`. Write `body { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; color: #16212a; background-color: #f7f7f2; line-height: 1.6; }`, then add `h1 { color: #0c6b5d; }`. After saving, press `F5` in the browser and see what is different.
:::

:::challenge[🔥 Challenge]
Design a colour scheme for your personal website: in `style.css`, use a CSS comment `/* ... */` to write "This is my website's colour scheme"; define three classes (for example `.accent` for the main colour, `.muted` for secondary text, `.center` for centring), and use each of them in the HTML. Then prove "priority" once more: write `p { color: gray; }` and `.intro { color: #0c6b5d; }`, observe which colour takes effect, and write down the reason in your notebook.
:::

:::key[🔑 Key terms]
**CSS**: the style language for the looks and layout of web pages. **Selector**: the part that says which elements the styles apply to. **Declaration**: a line of setting in the form `property: value;`. **Inline style**: a style written in the `style="..."` attribute. **Internal stylesheet**: styles written inside `<style>`. **External stylesheet**: styles in a `.css` file, linked in with `<link rel="stylesheet" href="...">`. **Class selector**: `.name`, which can apply to many elements. **id selector**: `#name`, matching the one and only element of that name on a page. **Descendant selector**: `nav a`, selecting "`a` inside `nav`". **Group selector**: `h1, h2`, selecting both at once. **Cascade**: the order of precedence when several rules conflict. **Inheritance**: styles passing from parent element to child element. **`font-family`**: font. **`text-align`**: text alignment. **`line-height`**: line height.
:::

:::exam[🏆 Chapter 6 test]
**1. What is the `p` in a CSS rule called?**
- [x] A selector
- [ ] A property
- [ ] A value

> Explanation: `p` is the selector, stating which elements the style applies to, such as every `<p>`; `color` is the property.

**2. To link the external stylesheet `style.css` into the HTML, where should it be written?**
- [x] `<link rel="stylesheet" href="style.css">` inside `<head>`
- [ ] `<a href="style.css">style</a>` at the end of `<body>`
- [ ] `style.css` inside `<style>`

> Explanation: An external stylesheet uses `<link>` inside `<head>`; `<a>` is a link for readers to click, not a stylesheet for the browser to read.

**3. How do you write the CSS selector for elements with `class="intro"`?**
- [x] `.intro`
- [ ] `#intro`
- [ ] `intro`

> Explanation: A class selector has a `.` in front; `#intro` selects `id="intro"`.

**4. Which CSS declaration turns the text a dark green?**
- [x] `color: #0c6b5d;`
- [ ] `background-color: #0c6b5d;`
- [ ] `font-size: #0c6b5d;`

> Explanation: Text colour uses `color`; `background-color` changes the background.

**5. An element matches all three rules: `p`, `.intro` and `#top`. Which one wins in the end?**
- [x] `#top`
- [ ] `p`
- [ ] The two are blended together

> Explanation: The priority order is id > class > element, so the most specific `#top` wins.

**6. Which group of properties is inherited from parent elements to children?**
- [x] `color`, `font-family`
- [ ] `margin`, `border`
- [ ] `padding`, `border-radius`

> Explanation: Text-related properties (colour, font, line height and so on) are inherited; box spacing and borders are not.

**7. Which styles does `<p class="note highlight">` apply?**
- [x] Both `.note` and `.highlight`
- [ ] Only `.note`
- [ ] Neither, because an element cannot have two classes

> Explanation: One element can have several classes separated by spaces, and both are applied.

**8. Why does this book recommend keeping CSS in an external file?**
- [x] One CSS file can be shared by several HTML files; change it once and all of them update
- [ ] Because HTML cannot hold styles
- [ ] Because external files are always faster

> Explanation: An external stylesheet is the easiest to share and maintain; HTML can also hold inline or internal styles, so it is not that it cannot hold them.

**9. Which links does `nav a { color: white; }` select?**
- [x] Only `<a>` elements inside `<nav>`
- [ ] Every `<a>` on the page
- [ ] Every `<nav>`

> Explanation: The descendant selector `nav a` selects only links inside `<nav>`, a narrower reach than writing `a` alone.

**10. Which of these is a CSS comment?**
- [x] `/* This is a comment */`
- [ ] `<!-- This is a comment -->`
- [ ] `// This is a comment`

> Explanation: CSS comments use `/* ... */`; `<!-- -->` is an HTML comment.
:::
