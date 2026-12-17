---
title: 'Project: a personal portfolio home page'
order: 10
level: 1
minutes: 30
summary: 'Bring together the HTML and CSS from the first ten chapters, and build a complete personal portfolio home page step by step, from planning and semantic structure to styling and adapting for phones.'
---

:::note[📌 Chapter overview]
This is the last chapter, and the final check. We are going to put together everything learned so far and build a personal portfolio home page that you **really can show to other people**: a header, navigation, an about section, work cards, contact details and a footer; CSS colour and layout; and it looks good on a phone too. Open your editor and follow along, step by step.
:::

## 10-1 Project planning: think it through before you start

Before writing a web page, take ten minutes to plan. There are four things to prepare:

**1. Content list** — what should this page have?

| Block | Content |
| --- | --- |
| Header | Site name (your name), navigation (About, Works, Contact) |
| Hero | A one-line introduction, profile photo |
| About me | Two or three sentences about yourself, a few keywords |
| Works | Three cards: work title, one-line description, link |
| Contact | Email, GitHub link |
| Footer | Copyright |

**2. Wireframe** — sketch the position of each block on paper, with no colours or details needed:

```text
┌─────────────────────────────────────┐
│  Mei's Little Corner  About Works Contact  │  ← header
├─────────────────────────────────────┤
│                                     │
│   Hello, I'm Mei           [ photo ]│  ← hero
│   A high-school student who loves   │
│   building web pages                │
│                                     │
├─────────────────────────────────────┤
│  About me                           │
│  Two or three sentences about me    │  ← section
├─────────────────────────────────────┤
│  Works                              │
│  ┌──────┐ ┌──────┐ ┌──────┐        │
│  │Work 1│ │Work 2│ │Work 3│        │  ← section
│  └──────┘ └──────┘ └──────┘        │
├─────────────────────────────────────┤
│  Contact: mei@example.com           │  ← section
├─────────────────────────────────────┤
│  © 2026 Mei                         │  ← footer
└─────────────────────────────────────┘
```

**3. Colour scheme** — pick 3 to 4 colours, not too many:

| Use | Colour | Code |
| --- | --- | --- |
| Main colour (buttons, links) | Deep emerald green | `#0c6b5d` |
| Accent (labels, highlights) | Bright yellow | `#f2c14e` |
| Dark text | Ink | `#16212a` |
| Background | Paper white | `#f7f7f2` |

**4. Fonts** — built-in system fonts or free web fonts are enough:

```css
font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
```

**Folder structure**:

```text
my-website/
├─ index.html
├─ style.css
└─ images/
   ├─ avatar.jpg
   └─ work-1.jpg
```

:::tip[💡 Tip]
For your first project, **keep the scope small**: three work cards are enough; do not try to build five pages straight away. First get one page to the point where "it makes you smile", then expand. A wireframe drawn on paper is ten times faster than opening the editor and typing at random.
:::

:::warning[⚠️ Common mistakes]
Opening the editor and starting on HTML straight away, then realising halfway through that "I am not sure what I am making", so an hour later you are still changing things back and forth. Spend ten minutes writing down the content list and the wireframe before opening the editor — those ten minutes will save you half an hour.
:::

:::example[📝 Example 1: Turning content into a planning table]
**Task**: Hua wants to make a "photography portfolio" home page. He has a profile photo, six photographs, a one-line introduction and an Instagram link. Help him put together a simple content list (which blocks, and what goes in each).

**Steps**:

1. Hero: a one-line introduction plus the profile photo.
2. Works section: the six photographs, each with a title and a one-line description (cards will do).
3. Contact section: the Instagram link.
4. Add a header and footer, so the header has the site name and navigation.

**Answer**: Header (site name + navigation), hero (introduction + profile photo), works section (six photo cards), contact section (Instagram link), footer (copyright).
:::

:::example[📝 Example 2: Why draw a wireframe?]
**Task**: Mei says: "A wireframe cannot turn into a web page directly — what is the point of drawing it?" Answer her with two points.

**Steps**:

1. A wireframe first settles "what blocks there are and where each one goes", so when you write HTML you do not have to make it up as you go.
2. It makes you think through the layout on big and small screens: how many columns on a large screen, and how many on a phone.
3. Drawing a wireframe is faster than changing code.

**Answer**: It settles the structure and layout first, so you do not have to think while coding; and it makes it easy to plan the phone version in advance.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is the best first step before you start writing a web page?**
- [x] Write a content list and draw a wireframe
- [ ] Buy a domain first
- [ ] Install Photoshop first

> Explanation: Plan the content and layout first so that you do not discover halfway through that you are not sure what you are making.

**2. What is a wireframe?**
- [x] A sketch drawn with lines showing where each block of the page goes
- [ ] The final coloured design
- [ ] A kind of image format

> Explanation: A wireframe is a skeleton sketch of the page, showing only where blocks sit, without colours or details.

**3. Which statement about colour schemes is better?**
- [x] Pick 2–4 main colours and use black, white and grey for the rest
- [ ] Choose a bright colour for every block
- [ ] Colour schemes are not important at all

> Explanation: Few, consistent colours make a page look designed; too many colours look messy.
:::

## 10-2 Writing the HTML: semantic structure

Following the wireframe, write the HTML first. Notice that we use the semantic tags from Chapter 5: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, and the `<a>` and `<img>` from Chapter 4.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mei's Little Corner | Personal portfolio</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="site-header">
    <h1 class="site-title">Mei's Little Corner</h1>
    <nav>
      <ul class="nav-list">
        <li><a href="#about">About</a></li>
        <li><a href="#works">Works</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <section class="hero">
      <div class="hero-text">
        <h2>Hello, I'm Mei</h2>
        <p>A high-school student who loves building web pages, making my own little corner with HTML and CSS.</p>
        <a class="btn" href="#works">See my work</a>
      </div>
      <img class="avatar" src="images/avatar.jpg" alt="Mei's selfie" width="180" height="180">
    </section>

    <section id="about" class="section">
      <h2>About me</h2>
      <p>I am a high-school student, and I have been interested in computers since junior high. In my first year of high school I borrowed an HTML book from the library and fell head first into the world of web pages.</p>
      <p>I like doing things with the simplest tools: Notepad, a browser, and a little bit of curiosity.</p>
    </section>

    <section id="works" class="section">
      <h2>Works</h2>
      <div class="cards">
        <article class="card">
          <h3>My first web page</h3>
          <p>The first HTML file I wrote in Notepad: just one heading and one sentence.</p>
          <a href="projects/first.html">See the work →</a>
        </article>
        <article class="card">
          <h3>My profile page</h3>
          <p>A self-introduction page with images, lists and links.</p>
          <a href="projects/about.html">See the work →</a>
        </article>
        <article class="card">
          <h3>This website</h3>
          <p>The page you are looking at now: a responsive portfolio made with HTML and CSS.</p>
          <a href="index.html">Right here →</a>
        </article>
      </div>
    </section>

    <section id="contact" class="section">
      <h2>Contact me</h2>
      <p>If you have a question, fancy a chat, or have a suggestion for me, feel free to email me.</p>
      <ul class="contact-list">
        <li>Email: <a href="mailto:mei@example.com">mei@example.com</a></li>
        <li>GitHub: <a href="https://github.com/">github.com</a></li>
      </ul>
    </section>
  </main>

  <footer class="site-footer">
    <p>&copy; 2026 Mei. Made by hand with HTML and CSS.</p>
  </footer>
</body>
</html>
```

**Why write the HTML this way?** A few key points:

- `<head>` contains the four lines for `charset`, `viewport`, `title` and the link to `style.css` — not one of them can be left out.
- The heading hierarchy is `h1` (site name) → `h2` (section titles) → `h3` (card titles), with no levels skipped.
- Each `<section>` has its own heading and `id`, so the navigation's `#about`, `#works` and `#contact` can jump to them.
- Images have `alt`, and the button is `<a class="btn">` rather than `<div onclick>` — clear semantics.
- All folder paths are relative: `style.css`, `images/avatar.jpg`.

:::tip[💡 Tip]
When you have written the HTML and opened it in the browser, you will see a page "without its clothes on": black text on white, a long string of links, a very large image. This is normal. **Content first, styles after** — that way you can confirm the content and structure are right before worrying about looks.
:::

:::warning[⚠️ Common mistake]
Watch out for a few things that are easily missed: have you written `<meta name="viewport">`? Is the path in `<link rel="stylesheet">` right? Are any `id`s repeated (`about`, `works` and `contact`, one each)? Does the navigation link `href="#works"` match `id="works"`? Only when these four are fine is the HTML finished.
:::

:::example[📝 Example 1: Finding the problem in this HTML]
**Task**: Hua writes only `<meta charset="UTF-8">` and `<title>` in `<head>`, and forgets two lines. What problem does his page have on a phone? And why does his new CSS file not apply at all?

**Steps**:

1. The line he forgot is `<meta name="viewport" content="width=device-width, initial-scale=1.0">`, so on a phone the page is shrunk to a tiny size.
2. The other line is `<link rel="stylesheet" href="style.css">`, so the CSS is not applied at all.
3. Add these two lines back.

**Answer**: The viewport `meta` is missing (text is tiny on a phone) and `<link rel="stylesheet">` is missing (the CSS is not loaded).
:::

:::example[📝 Example 2: Matching blocks to semantic tags]
**Task**: In the HTML of 10-2, which tag wraps the site name and the navigation? And the whole "About me" block? And the copyright at the bottom?

**Steps**:

1. The site name and navigation are inside `<header class="site-header">`.
2. "About me" is a `<section>` with the id `about` and the class `section`.
3. The copyright is inside `<footer class="site-footer">`.

**Answer**: The site name and navigation are in `<header>`; "About me" is the `<section>` whose id is `about`; the copyright is in `<footer>`.
:::

:::quiz[🧠 Quiz 10-2]
**1. In this project's `<head>`, which line makes the phone lay the page out correctly?**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta charset="UTF-8">`
- [ ] `<title>Mei's Little Corner</title>`

> Explanation: The viewport `meta` makes a phone lay out the page at the device width; `charset` is the encoding, and `title` is the page title.

**2. Which element must the navigation's `<a href="#works">` match?**
- [x] The element with `id="works"`
- [ ] The element with `class="works"`
- [ ] A `<works>` tag

> Explanation: `#works` is an in-page anchor, matching the element with `id="works"`.

**3. When is it appropriate to use `<article>` rather than `<section>`?**
- [x] When the content could stand on its own, like a post or a work card
- [ ] For any block at all
- [ ] For the copyright in the footer

> Explanation: `<article>` represents content that can be read on its own (such as a card or a post); an ordinary topic block uses `<section>`.
:::

## 10-3 Writing the CSS: colour, layout and interaction

With the HTML done, it is time to "put its clothes on". Treat the whole HTML above as fixed content and add a `style.css` as follows:

```css
/* ===== Mei's portfolio styles ===== */

/* 1. Basic reset: make width include padding and border */
* {
  box-sizing: border-box;
}

/* 2. Site-wide fonts and colours */
body {
  margin: 0;
  font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color: #16212a;
  background-color: #f7f7f2;
  line-height: 1.7;
}

/* 3. Navigation bar and header */
.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px 32px;
  background-color: #16212a;
  color: #f7f7f2;
}

.site-title {
  margin: 0;
  font-size: 1.5rem;
}

.nav-list {
  display: flex;
  gap: 24px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-list a {
  color: #f7f7f2;
  text-decoration: none;
}

.nav-list a:hover {
  color: #f2c14e;
}

/* 4. Width and spacing of the main content */
main {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 5. Hero: image and text side by side */
.hero {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 48px 0;
}

.hero-text h2 {
  margin-top: 0;
  font-size: 2rem;
}

.avatar {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #0c6b5d;
}

/* 6. Buttons */
.btn {
  display: inline-block;
  padding: 12px 24px;
  background-color: #0c6b5d;
  color: #fff;
  border-radius: 8px;
  text-decoration: none;
}

.btn:hover {
  background-color: #094f45;
}

/* 7. Spacing for each section */
.section {
  padding: 40px 0;
  border-top: 1px solid #d8d8cf;
}

.section h2 {
  color: #0c6b5d;
}

/* 8. Work card wall: three-column grid */
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.card {
  background-color: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card h3 {
  margin-top: 0;
}

/* 9. Contact list */
.contact-list {
  padding-left: 1.2rem;
}

/* 10. Footer */
.site-footer {
  margin-top: 40px;
  padding: 24px;
  text-align: center;
  background-color: #16212a;
  color: #f7f7f2;
  font-size: 0.9rem;
}

/* 11. Mobile version: screen width 700px or less */
@media (max-width: 700px) {
  .site-header {
    justify-content: center;
    padding: 20px;
  }

  .hero {
    flex-direction: column;
    text-align: center;
    padding: 32px 0;
  }

  .cards {
    grid-template-columns: 1fr;
  }
}
```

Save and refresh the browser. You will see: a dark header with the navigation spread left and right; a hero with "text on the left, round profile photo on the right"; a works section with three white cards side by side; a dark strip for the footer. Narrow the window below 700px and the hero stacks vertically and the cards become a single column.

**Which parts of the book does this CSS draw on?**

| This part | Concept used |
| --- | --- |
| `* { box-sizing: border-box; }` | The box model (Chapter 7) |
| `body`'s font and colour | Inheritance, text styles (Chapter 6) |
| `.site-header`'s `display: flex` | Flexbox (Chapter 8) |
| `.nav-list a:hover` | Selectors (Chapter 6) |
| `.avatar`'s `border-radius: 50%` | Rounded corners and image cropping (Chapter 7) |
| `.cards`'s `display: grid` | Grid (Chapter 8) |
| `@media (max-width: 700px)` | Responsive design (Chapter 9) |

:::tip[💡 Tip]
The order for writing CSS can go like this: **reset → site-wide fonts and colours → layout → per-section styles → responsive**. Put a comment line before each section (for example `/* 8. Work card wall */`) so that when you come back to change it you know what each part does.
:::

:::warning[⚠️ Common mistake]
`style.css` and `index.html` must be in **the same folder** for `href="style.css"` to find it. Images go in the `images/` folder, matching `src="images/avatar.jpg"`. If a piece of CSS does not take effect, press `F12` first and check whether the rule appears in Elements — most likely a selector name is mistyped (for example `.nav-list` written as `.navlist`) or the dot `.` is missing.
:::

:::example[📝 Example 1: Why does this CSS not work?]
**Task**: Mei wants her cards to have a white background, so she writes `card { background-color: #fff; }`, but nothing happens. Why?

**Steps**:

1. The HTML is `<article class="card">`, which is a class.
2. Written as `card { ... }` in CSS, it is treated as a tag selector for a `<card>` element, which of course cannot be found.
3. Fix: add the dot: `.card { background-color: #fff; }`.

**Answer**: A class selector needs a `.` in front; change it to `.card` and it will work.
:::

:::example[📝 Example 2: Giving each card a different colour?]
**Task**: Mei wants to give the titles of the three cards different colours, without changing the HTML. How can she do it?

**Steps**:

1. She could use the `:nth-child()` selector: `.card:nth-child(1) { ... }`.
2. Or use a descendant selector together with `:nth-child`.
3. But the best approach is: "consistency matters more than frills" — give all three cards the same colour. If you really need to tell them apart, add a class in the HTML.

**Answer**: Something like `.card:nth-child(1) { ... }` works; but it is better to keep the three cards to one colour scheme, and the layout will look neater.
:::

:::quiz[🧠 Quiz 10-3]
**1. Which CSS makes `.site-header`'s title and navigation sit at opposite ends?**
- [x] `display: flex; justify-content: space-between;`
- [ ] `display: block; margin: 0 auto;`
- [ ] `position: fixed; z-index: 1;`

> Explanation: Flexbox's `justify-content: space-between` pushes the first item and the last item to the left and right ends.

**2. What is the result of `.cards { display: grid; grid-template-columns: repeat(3, 1fr); }`?**
- [x] A card wall of three equal-width columns
- [ ] One column with the three cards stacked
- [ ] A two-column layout

> Explanation: `repeat(3, 1fr)` is three equal-width columns.

**3. Why write `.cards { grid-template-columns: 1fr; }` inside `@media (max-width: 700px)`?**
- [x] To change the three columns to a single column on a phone
- [ ] To make the cards bigger
- [ ] To hide the cards

> Explanation: Three columns are too cramped on a narrow screen, so it changes to a single column (`1fr`) so the cards stack one by one.
:::

## 10-4 Responsive checks and finishing up

The last step is **checking**. After finishing on a computer, make sure phones, tablets and large screens are all okay too.

**Checklist**:

| What to check | How to check |
| --- | --- |
| Mobile version | Press `F12` → phone mode → choose an iPhone, Pixel or other model, and scroll through |
| Horizontal scrollbar | Narrow the window and see whether a horizontal scrollbar appears at the bottom (there should not be one) |
| Images | Any broken images, distortion, or overflow from the container? |
| Links | Every navigation link jumps to its matching `id`; external links use full addresses |
| Heading hierarchy | Any levels skipped? Is there only one `<h1>`? |
| `alt` | Every image has `alt` (decorative images use `alt=""`) |
| Contrast | Is the contrast between text and background enough (dark text on a light background, light text on a dark background)? |
| Keyboard | Does pressing `Tab` stop on every link and button in turn? |
| HTML validation | Check with the W3C validator; there should be no errors |

**Polish and extras (if you have time)**:

- Add `html { scroll-behavior: smooth; }` to your CSS, so anchor jumps such as `#works` "glide smoothly" down the page.
- Use `:focus-visible` for keyboard focus styles: `a:focus-visible { outline: 3px solid #f2c14e; outline-offset: 2px; }`.
- Use the HTML entity `&copy;` for the copyright symbol in the footer, rather than typing "©" directly.

**Reading a web page with the browser's developer tools**:

1. `F12` → Elements: look at the HTML structure; moving the mouse over it shows the box model diagram.
2. `F12` → Console: if the page is broken, first check here for red error messages.
3. Double-clicking inside Elements lets you **edit the text live**, which is handy for testing whether a piece of copy looks good; but this is only temporary — real changes must be made in the editor to the original file.

**What next?** You have finished your first website. To put it "online" for others to see, you need somewhere that gives people the address: you can put a static site on GitHub Pages or Cloudflare Pages for free (upload the files from the `my-website` folder). That is covered in the "deployment and going live" material. To read more about HTML and CSS, look things up on MDN Web Docs (search for "MDN element reference"). To make pages "come alive" — buttons that expand, forms that validate — read *JavaScript Basics* next.

:::tip[💡 Tip]
Zip the whole `my-website` folder into a single zip file and keep a copy in the cloud: that is your first "project backup". Back it up after each version and you can go back whenever you need to — this is the earliest kind of "version control" you will learn.
:::

:::warning[⚠️ Common mistake]
A project is "finished" not when "the last line is written", but when "**it opens properly on someone else's device too**". Before uploading or sending the files to someone, do three things: look through it in phone mode, rename the folder and open it again to confirm the paths are fine, and share the whole folder together (you cannot send just `index.html`; the CSS and images are needed too).
:::

:::example[📝 Example 1: The cards are one column on a phone, but the lines are too long?]
**Task**: On Mei's page on a phone, the cards are a single column, but the lines of text are too long and tiring to read. What can she add inside `@media`?

**Steps**:

1. The lines are too long because there is no width limit.
2. In the phone media query she can add `main { padding: 0 16px; }` or give `p { max-width: 36em; }`.
3. She could also set `max-width: 960px` on `main` in the desktop version (she already has it).

**Answer**: Limit the line length of paragraphs in the media query (for example `p { max-width: 36em; }`), or set the left and right padding of `main` properly.
:::

:::example[📝 Example 2: Where does this checklist fail?]
**Task**: In the page Hua hands in: the navigation links do nothing when clicked; the images have `alt="image"`; pressing `Tab` stops on nothing. Point out two things that should be fixed.

**Steps**:

1. The navigation links may be missing `href="#works"`, or the `id` may be misspelled → check that the two match.
2. `alt="image"` does not describe the image's content → change it to a specific description or `alt=""`.
3. `Tab` stops on nothing → the links may be written as `<div>` rather than `<a>`, or the link's colour and background may be the same.

**Answer**: Fix the navigation's `href` and `id`; change `alt` to a meaningful description; make sure the clickable elements are `<a>` or `<button>`.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the most convenient way to check the mobile version?**
- [x] Press `F12` to open the developer tools and switch to phone mode
- [ ] Restart the computer
- [ ] Minimise the window

> Explanation: The developer tools emulate many phone models, so you can see the effect of media queries straight away.

**2. Which of these is a problem that "should be fixed"?**
- [x] A horizontal scrollbar appears on a phone
- [ ] The page uses a dark background
- [ ] The cards have rounded corners

> Explanation: A horizontal scrollbar means an element overflows the screen, which is a layout error; a dark background and rounded corners are just design choices.

**3. Which way should the copyright symbol in the footer be written so that it displays correctly?**
- [x] `&copy;`
- [ ] Type `©` directly in the HTML
- [ ] `(c)`

> Explanation: `&copy;` is an HTML character entity reference; the browser displays ©, and it is readable in all four languages and every encoding.
:::

:::try[🧪 Try it]
Build the portfolio following 10-2 and 10-3 (you can swap in your own content: name, introduction, three works). Once it opens with a dark header, the hero image and text side by side, and three columns of cards, press `F12` to switch to phone mode and test it once at two different phone sizes.
:::

:::challenge[🔥 Challenge]
Upgrade the portfolio into a **small multi-page website**: add `about.html` and `projects.html`, all three files using the same `style.css`. Change the navigation to link to the real pages (rather than `#` anchors). Finally, zip the folder as `my-website.zip` and give it to a friend, asking them to unzip it on their own computer and open `index.html` to see whether it displays properly — if their images or styles are missing, a path is wrong.
:::

:::key[🔑 Key terms]
**Wireframe**: a sketch drawn with lines showing where each block of the page goes. **Breakpoint**: the width at which the layout switches, such as 700px. **`:hover`**: the style when the mouse hovers over something. **Project folder**: the folder holding the HTML, CSS and images; share it as a whole. **Responsive check**: confirming the layout with the developer tools' phone mode. **HTML validator**: a tool that checks HTML structure. **`scroll-behavior: smooth`**: makes anchor jumps scroll smoothly. **`:focus-visible`**: a style shown only when an element has keyboard focus.
:::

:::exam[🏆 Chapter 10 test]
**1. What should be the first step in a web page project?**
- [x] Write a content list and draw a wireframe
- [ ] Write the CSS first
- [ ] Go live first

> Explanation: Settle the content and layout first, then write the HTML and CSS, so you do not keep redoing things.

**2. What are the four key lines in this portfolio's `<head>`?**
- [x] `charset`, `viewport`, `title`, `link rel="stylesheet"`
- [ ] `<h1>`, `<h2>`, `<p>`, `<img>`
- [ ] `<header>`, `<nav>`, `<main>`, `<footer>`

> Explanation: These four lines are in `<head>`: encoding, viewport setting, page title and CSS link; the last two options are HTML content and the body's structure.

**3. Which technique gives the portfolio header its "site name on the left, navigation on the right"?**
- [x] `.site-header { display: flex; justify-content: space-between; }`
- [ ] `.site-header { display: block; }`
- [ ] `.site-header { position: fixed; }`

> Explanation: Flexbox's `justify-content: space-between` pushes the two child elements to the left and right ends.

**4. What layout is `.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }`?**
- [x] A card wall of three equal-width columns with a 20px gap
- [ ] A list of three equal-height rows
- [ ] Just one card

> Explanation: `repeat(3, 1fr)` is three equal-width columns, and `gap: 20px` is the space between them.

**5. In the phone media query, which style turns `.hero` from "image and text side by side" into "stacked vertically"?**
- [x] `flex-direction: column;`
- [ ] `flex-direction: row;`
- [ ] `display: none;`

> Explanation: `flex-direction: column` turns Flexbox items from a row into a column; `display: none` hides the content.

**6. Why put `* { box-sizing: border-box; }` at the top of the CSS?**
- [x] So the width and height you set include padding and border, making sizes easier to work out
- [ ] To make all text bold
- [ ] To hide all elements

> Explanation: `border-box` makes the width include padding and border, so `width` is exactly what you set.

**7. What is the most convenient tool for checking a responsive layout?**
- [x] Phone mode in the browser's developer tools (`F12`)
- [ ] Word's page setup
- [ ] A calculator

> Explanation: The developer tools can emulate many phone sizes, showing the effect of media queries straight away.

**8. Which of these is **not** a check to do before finishing the portfolio?**
- [x] Delete all the images
- [ ] Check whether the mobile version has a horizontal scrollbar
- [ ] Confirm that every navigation link jumps to the right `id`

> Explanation: Deleting the images removes content from the portfolio; checking the scrollbar, links and images are all necessary confirmations.

**9. Which line of CSS makes in-page anchor jumps scroll smoothly?**
- [x] `html { scroll-behavior: smooth; }`
- [ ] `html { overflow: hidden; }`
- [ ] `html { font-size: 0; }`

> Explanation: `scroll-behavior: smooth` makes anchor jumps scroll smoothly.

**10. How should the portfolio be shared so that it displays properly on someone else's computer?**
- [x] Zip the whole project folder (HTML, CSS, images) and send it to them
- [ ] Send only `index.html`
- [ ] Send only the CSS file

> Explanation: A web page needs HTML, CSS and images; if one is missing there will be broken images or no styles. Share the whole folder to be complete.
:::
