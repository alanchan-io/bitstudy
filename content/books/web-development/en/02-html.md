---
title: 'HTML: The Skeleton of Content'
order: 2
level: 2
minutes: 22
summary: 'Starting from a minimal HTML document, learn document structure and semantic tags, master organizing content with text, lists, links, images, tables, and forms, and build basic concepts of accessibility and SEO so your pages are readable by both everyone and search engines.'
---

:::note[📌 Chapter Highlights]
If you compare a website to a house, HTML (HyperText Markup Language) is its steel frame and walls: it decides where the foyer is, where the living room is, where headings go, and where forms live. It is not responsible for looking pretty or animating; instead, it labels content with the meaning of "what this is." After reading this chapter, you will write clearly structured, semantically correct HTML documents, know how to add necessary descriptions to images and forms, and understand why these seemingly small details directly affect users with disabilities and search engine indexing.
:::

## 2-1 Document Structure and Semantic Tags

First, let's look at a minimal yet complete HTML document. Almost all web pages grow from this skeleton:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Bit Study's First Practice</title>
</head>
<body><h1>Hello, Web World</h1><p>This is my first webpage.</p></body>
</html>
```

| Markup | Role |
| --- | --- |
| `<!DOCTYPE html>` / `<html lang="en">` | Declares standards mode and document language (English) |
| `<head>`, `<title>` | Metadata and browser tab title; not directly shown in the body |
| `<meta charset="UTF-8">` / `<meta name="viewport">` | Prevents garbled characters / renders on mobile based on device width |
| `<body>` | Visible text, images, and interactive content |

Early developers often used piles of meaningless `<div>` tags to build an entire page, but modern HTML provides a set of **semantic tags** that directly describe the meaning of a block:

| Semantic Tag | What It Represents |
| --- | --- |
| `<header>` / `<footer>` | Header (logo) and footer (copyright, contact info) |
| `<nav>` | Primary navigation link menu |
| `<main>` | Main content of the page; appears only once per page |
| `<article>` / `<section>` | Self-contained content / a section with a shared theme |
| `<aside>` | Supplementary or sidebar content, like author bio or table of contents |

:::tip[💡 Quick Tip]
To decide whether to use `<div>` or a semantic tag, just ask one question: "Does this block of content have a clear role?" If yes, use the corresponding tag (`<nav>` for navigation, `<article>` for an article); only use `<div>` if it is genuinely just a wrapper container for styling/layout. Clear semantics save effort later when writing CSS and supporting accessibility.
:::

:::warning[⚠️ Common Mistake]
Using `<b>` and `<i>` simply as tools to "make bold, make italic," or putting visible text inside `<head>`. `<strong>` and `<em>` convey vocal emphasis, while visual appearance belongs in CSS. Content in `<head>` will not display in the main body of the page, so putting it there hides it from users.
:::

:::example[📝 Example 1: Building a Blog Homepage Skeleton]
**Problem**: A personal blog has a "logo and menu," an "article list," an "author bio on the right," and a "footer copyright." Write the overall structure using semantic tags.

**Steps**:

1. Put the logo and menu inside `<header>`, and use `<nav>` for the menu.
2. Put the main content inside the single `<main>`, wrapping each post in `<article>`.
3. The author bio is supplementary info, so use `<aside>`; use `<footer>` for copyright.

**Answer**:

```html
<body>
  <header><p>Bit Study</p><nav><a href="/">Home</a></nav></header>
  <main><article><h2>First Note</h2></article><article><h2>Second Note</h2></article></main>
  <aside><h2>About the Author</h2></aside>
  <footer><p>© 2026 Bit Study</p></footer>
</body>
```

Every block carries meaning, making future styling and screen reader navigation much more intuitive.
:::

:::example[📝 Example 2: Finding Errors in Structure]
**Problem**: The snippet below has three issues. Identify and fix them:

```html
<html>
<head><h1>My Website</h1><title>Home</title></head>
<body><div>First Introduction</div></body>
</html>
```

**Steps**:

1. Missing `<!DOCTYPE html>`, and `<html>` lacks a `lang` attribute.
2. `<h1>` is visible content and does not belong in `<head>`; it should be moved to `<body>`.
3. "First Introduction" is self-contained content, so `<article>` paired with a heading is better than a meaningless `<div>`.

**Answer**: Add the document type, `lang="en"`, and `<meta charset="UTF-8">`; move `<h1>` into `<body>`; change to `<article><h2>First Introduction</h2></article>`. Now both semantics and structure are complete.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is the main purpose of `<meta charset="UTF-8">`?**
- [x] Specifies character encoding so characters display correctly
- [ ] Sets the background color of the page
- [ ] Loads JavaScript code

> Explanation: Encoding determines how bytes are converted into text; without it, non-ASCII characters easily turn into garbled text.

**2. Which semantic tag wraps the "main content" and should only appear once per page?**
- [x] `<main>`
- [ ] `<aside>`
- [ ] `<nav>`

> Explanation: `<main>` represents the core content of the page; `<aside>` is supplementary and `<nav>` is for navigation.

**3. Which statement about `<!DOCTYPE html>` is correct?**
- [x] Declares that the document should be parsed in HTML5 standards mode
- [ ] Used to import an external stylesheet
- [ ] Can be omitted with zero impact

> Explanation: It tells the browser to render in standards mode; omitting it may trigger legacy quirks mode and break layouts.
:::

## 2-2 Text, Lists, and Links

The bulk of content is made up of text. HTML provides clearly hierarchical headings, paragraphs, lists, and links so information is read in a structured way.

| Category | Tag | Purpose |
| --- | --- | --- |
| Headings | `<h1>`–`<h6>` | Builds a hierarchy from large to small; usually only one `<h1>` per page |
| Paragraphs & Emphasis | `<p>`, `<strong>`, `<em>` | Paragraph breaks and tonal emphasis; meaning over appearance |
| Unordered / Ordered Lists | `<ul>` / `<ol>` with `<li>` | Unordered items / ordered steps and rankings |
| Description Lists | `<dl>`, `<dt>`, `<dd>` | Displays terms and definitions in pairs |
| Hyperlinks | `<a href="...">` | Links to another page, an anchor, or a file |

There are several common ways to write links that are worth understanding all at once:

```html
<p>Go to <a href="https://example.com">an external website</a>.</p>
<p>Jump to <a href="#contact">the contact section</a>.</p>
<p id="contact">Contact: hello@example.com</p>
<p><a href="https://example.com" target="_blank" rel="noopener noreferrer">Open in new tab</a></p>
```

- `href="#contact"` jumps to the element with `id="contact"` on the same page, great for long-page tables of contents; when using `target="_blank"` to open a new tab, pair it with `rel="noopener noreferrer"` to prevent the new page from interfering with the original via `window.opener`.
- Link text should **make sense on its own**. Avoid phrases like "click here" that lose meaning out of context.

:::tip[💡 Quick Tip]
Step headings down strictly in hierarchy—don't skip levels just for font size (e.g., jumping from `<h1>` straight to `<h4>`). Let CSS control size; the job of `<h1>` to `<h6>` is expressing the outline of "what contains what," which screen readers and search engines rely on to understand page structure.
:::

:::warning[⚠️ Common Mistake]
Using `<br>` as a paragraph separator by typing several line breaks in a row for spacing, or wrapping an entire paragraph in `<a>` when only a few words are meant to be clicked. Separate paragraphs with `<p>` and leave spacing to CSS; only wrap the actual clickable text inside links.
:::

:::example[📝 Example 1: Organizing a Recipe Semantically]
**Problem**: Organize a "Milk Tea Recipe" into HTML: main title, short description, ingredients (four items, unordered), and steps (three steps, ordered).

**Steps**:

1. Use a single `<h1>` for the main title and `<p>` for the description.
2. Ingredients have no strict order, so use `<ul>`; steps have an order, so use `<ol>`. Label each group with `<h2>`.

**Answer**:

```html
<h1>Milk Tea Recipe</h1><p>Brew a cup of rich milk tea in just three minutes.</p>
<h2>Ingredients</h2><ul><li>1 black tea bag</li><li>150 ml hot water</li><li>100 ml milk</li><li>Sugar to taste</li></ul>
<h2>Steps</h2><ol><li>Steep the tea bag for three minutes.</li><li>Add sugar and stir to dissolve.</li><li>Pour in milk and mix well.</li></ol>
```

With clear list semantics, adding custom numbering styles or accessibility support later won't require rewriting the structure.
:::

:::example[📝 Example 2: Rewriting Unclear Links]
**Problem**: A page is full of `<a href="/report">Click here</a>` and `<a href="/report">More</a>`. Explain the issue and rewrite it.

**Steps**:

1. Screen readers often read out a standalone list of all links; "Click here" and "More" give no clue where they lead, and search engines struggle to judge the destination topic.
2. Rewrite with text that describes the destination content.

**Answer**: Rewrite as `<a href="/report">Download the 2026 Annual Report</a>`. The link text carries its own context, making browsing, navigation, and search clearer. If the design forces a short word, supplement the full description with `aria-label`.
:::

:::quiz[🧠 Quiz 2-2]
**1. Which pair of tags should be used to represent "steps with a specific order"?**
- [x] `<ol>` with `<li>`
- [ ] `<ul>` with `<li>`
- [ ] `<p>` with `<br>`

> Explanation: `<ol>` (ordered list) carries sequential meaning, ideal for steps and rankings; `<ul>` is for unordered items.

**2. When opening a new tab with `target="_blank"`, which attribute is recommended alongside it for security?**
- [x] `rel="noopener noreferrer"`
- [ ] `rel="stylesheet"`
- [ ] `charset="UTF-8"`

> Explanation: This combination blocks the new tab from accessing the original page and limits referrer info transmission, reducing security risks.

**3. What does the link `href="#faq"` do?**
- [x] Jumps to the position on the same page where `id="faq"` is located
- [ ] Links to an external website named faq
- [ ] Downloads a file named faq

> Explanation: Links starting with `#` point to an anchor within the document, received by the matching `id`.
:::

## 2-3 Images, Tables, and Forms

Websites aren't just text. Images bring content to life, tables present structured data, and forms are the entry point for two-way communication between users and the site.

**Images** use `<img>`. The two most indispensable attributes are `src` (source) and `alt` (alternative text), e.g., `<img src="images/tea.jpg" alt="A cup of hot milk tea with fine foam on top" width="600" height="400">`. `alt` is not decoration; it replaces the image when loading fails or when read aloud by a screen reader. Purely decorative images should use `alt=""` so assistive tools skip them; when a caption is needed, pair `<figure>` with `<figcaption>`.

**Tables** use `<table>`, building a clear structure with `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>`. Name the table with `<caption>`, and mark whether headers correspond to a column or row using `scope="col"` or `scope="row"`. Tables should only be used for tabular data, never for page layouts.

**Forms** are the key to collecting user input. Every field needs a label and a `name`:

```html
<form action="/api/subscribe" method="post">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <button type="submit">Subscribe</button>
</form>
```

| Attribute or Tag | Meaning |
| --- | --- |
| `action` / `method` | Destination backend URL / HTTP method (`get` appends to URL, `post` puts data in request body) |
| `name` | The key name sent for the field so the backend can read its value |
| `label for` | Pairs with a field's `id`; clicking the label focuses the field |
| `required` / `type="email"` | Built-in required check / specifies input type and basic format check |

:::tip[💡 Quick Tip]
Every input field must have a matching `<label for="...">` where `for` equals the field's `id`. Not only does this allow clicking the label text to focus the field, it is also how screen readers identify the field name. Never use `placeholder` alone as a replacement for a label, because it disappears the moment the user starts typing.
:::

:::warning[⚠️ Common Mistake]
Sending sensitive data (like passwords) with `method="get"`. GET writes parameters right into the URL, exposing them in browser history, server logs, and shared links. Login, payment, and similar requests should use `post`. Another common mistake is omitting `alt`, leaving only a filename or blank space if an image fails to load.
:::

:::example[📝 Example 1: Writing Appropriate Alt Text for Product Images]
**Problem**: A shopping site has three images: ① a real photo of a "ceramic mug" product; ② a tiny arrow icon next to a button; ③ a purely decorative divider flourish. Write appropriate `alt` text for each.

**Steps**:

1. ① Conveys product information, so describe the key details: "White ceramic mug, 350ml capacity, with wooden handle."
2. ② There is already text next to "Next," so it is decorative; use `alt=""` to avoid duplicate reading.
3. ③ Purely decorative flourish; also use `alt=""` so assistive tools skip it.

**Answer**: ① `alt="White ceramic mug, 350ml capacity, with wooden handle"`; ② and ③ both `alt=""`. The key question is: "If this image is missing, will the user miss information?" If yes, describe it; if no, leave it empty.
:::

:::example[📝 Example 2: Completing a Contact Form]
**Problem**: Write a contact form with a required name, required email, optional message, and a submit button, ensuring labels and fields are properly associated.

**Steps**:

1. Give each of the three fields a unique `id` matched by `<label for>`.
2. Add `required` to name and email, but not to message.
3. Use `<button type="submit">` for the submit button.

**Answer**:

```html
<form action="/api/contact" method="post">
  <label for="name">Name</label><input id="name" name="name" required>
  <label for="mail">Email</label><input id="mail" name="mail" type="email" required>
  <label for="msg">Message</label><textarea id="msg" name="msg" rows="4"></textarea>
  <button type="submit">Submit</button>
</form>
```

Frontend `required` only offers instant prompts; the backend must still validate again (Chapters 1 and 5).
:::

:::quiz[🧠 Quiz 2-3]
**1. Under what circumstance should an `<img>`'s `alt` attribute be left as an empty string `alt=""`?**
- [x] When the image is purely decorative and carries no information that needs to be conveyed
- [ ] When the image file is too large
- [ ] All images should leave it empty

> Explanation: Leaving decorative images empty lets screen readers skip them to avoid clutter; informative images should be briefly described.

**2. In a form, which attribute should `<label for="email">` correspond to?**
- [x] The field's `id="email"`
- [ ] The field's `name="email"`
- [ ] The form's `action`

> Explanation: `for` pairs with the field's `id` so clicking the label focuses the field; `name` is the key sent to the backend.

**3. When submitting a password, which `method` should the form choose?**
- [x] `post`
- [ ] `get`
- [ ] Both are equally secure

> Explanation: `get` exposes data in the URL and logs; `post` places data in the request body, better suited for sensitive content (still requiring HTTPS).
:::

## 2-4 Basics of Accessibility and SEO

Well-written HTML is not just readable by humans—it is readable by assistive technologies and search engines. Both share a common root: **clear semantics**.

**Accessibility (often abbreviated a11y)** ensures that people using screen readers, keyboards, magnifiers, or voice control can smoothly operate the website:

| Practice | Who It Helps | Concrete Action |
| --- | --- | --- |
| Semantic tags | Screen reader users | Use `<nav>`, `<main>`, `<button>` to build navigable regions |
| Alt text | Users with visual impairments | Write `alt` for informative images |
| Form labels | All assistive tools | Pair every field with `<label>` |
| Keyboard accessibility | Users who cannot use a mouse | Prefer native `<button>` and `<a>`, keep visible focus outlines |
| Sufficient contrast | Users with low vision | Ensure enough contrast between text and background; don't rely on color alone for status |

**Search Engine Optimization (SEO)** helps search engines accurately understand and index pages:

- Every page has a unique, fitting `<title>`, and provides a concise summary via `<meta name="description" content="...">`.
- Logical heading hierarchy: one `<h1>` stating the topic, followed in order by `<h2>`, `<h3>`, etc.
- Descriptive link text; keep important content as real HTML text rather than baking it all into images.
- `<html lang="en">` tells search engines and reading tools what language the page is in.

:::tip[💡 Quick Tip]
Think of accessibility as: "Get the basic HTML right, and you're already 80% done." Avoid faking buttons with `<div>`, remember `alt` and `<label>`, and don't remove keyboard focus outlines—these aren't extra burdens, they are the natural outcome of good structure.
:::

:::warning[⚠️ Common Mistake]
Faking a button with `<div onclick=...>` for visual effect, or using CSS to set `outline: none` on `<button>`. The former can't be focused via Tab and doesn't respond to Enter or Space; the latter leaves keyboard users blind to where their cursor is, locking them out. When you need a button, use a real `<button>`.
:::

:::example[📝 Example 1: Accessibility Health Check]
**Problem**: A page has the snippet below. Find three accessibility issues and fix them:

```html
<div class="btn" onclick="submitForm()">Submit</div>
<img src="chart.png">
<input type="text" placeholder="Enter your name">
```

**Steps**:

1. `<div>` posing as a button: change to `<button type="button">`.
2. Image missing `alt`: if it's an important chart, describe its content.
3. Input relies only on `placeholder`: lacks `<label>`, and the hint vanishes when typing.

**Answer**: Change to `<button type="button">Submit</button>`; `<img src="chart.png" alt="2026 quarterly revenue bar chart, peaking in Q3">`; add `<label for="name">Name</label><input id="name" type="text">`. These three fixes make it usable for both keyboards and screen readers.
:::

:::example[📝 Example 2: Improving a Page's Search Engine Readability]
**Problem**: A recipe page turns the entire recipe into one big image, uses `<title>Home</title>`, and has no heading tags in the body. Suggest three improvements.

**Steps**:

1. Convert the recipe back to real HTML text (`<h1>`, `<p>`, `<ul>`, `<ol>`) so search engines can index it.
2. Change `<title>` to something specific, like "Ten-Minute Milk Tea Recipe | Bit Study."
3. Add a `<meta name="description">` summary and write `alt` text for images.

**Answer**: Carrying core content in text, providing a unique title and summary, and pairing semantic heading hierarchy with alt text improves both indexing and ranking while making the recipe readable for all visitors and assistive tools.
:::

:::quiz[🧠 Quiz 2-4]
**1. Which of the following best aligns with the principle of "keyboard accessibility"?**
- [x] Using a native `<button>` for clicks and keeping a visible focus outline
- [ ] Making a button with `<div onclick>` and removing outline
- [ ] Supporting only mouse operations

> Explanation: Native buttons natively support Tab focusing and Enter/Space triggering; keeping the focus indicator lets keyboard users see where they are.

**2. What is the main purpose of `<meta name="description">`?**
- [x] Provides a brief summary of page content, commonly shown in search results
- [ ] Changes font size
- [ ] Configures server connections

> Explanation: It serves as a summary for search engines and share previews, helping readers decide whether to click through.

**3. What is the shared foundation of accessibility and SEO?**
- [x] Clear, accurate semantic structure
- [ ] Using lots of animations
- [ ] Turning all text into images

> Explanation: Both rely on machines being able to read what content means—semantic tags, alt text, and hierarchy are the keys.
:::

:::try[🧪 Try It Yourself]
Using a plain text editor (like Notepad or VS Code), create a new `index.html`, paste in the minimal skeleton from Section 2-1, and replace the heading and paragraph with a short bio. Then add an image (remember `alt`), an unordered list (three skills), and a contact form (name, email, submit). Open it in a browser and press the Tab key to step through it, noticing the connection between labels, buttons, and focus.
:::

:::challenge[🔥 Challenge]
Design a single-page menu for a fictional "Community Kitchen": include a header and navigation, main heading, a combo-price table, two lists (signature dishes and allergen notes), one dish photo, and a "Reserve a Table" form (date, party size, notes). Require proper semantic tags throughout, paired `<label>` elements, descriptive `alt` text, and the right `lang`. Write a one-line comment on each block explaining why you chose that tag.
:::

:::key[🔑 Key Terms]
**HTML (HyperText Markup Language)**: Language that marks up content meaning, forming the webpage skeleton. **Element**: Basic unit made of opening tag, content, and closing tag. **Attribute**: Extra info placed on opening tags, like `id`, `href`, `alt`. **Semantic Element**: Tags carrying inherent meaning, like `<header>`, `<main>`, `<article>`. **DOCTYPE**: Declaration telling browsers which parsing mode to use. **Metadata**: Info inside `<head>` describing the page. **Anchor**: A link like `href="#id"` pointing to a location on the same page. **Alt Text**: Text description replacing an image. **Accessibility (a11y)**: Design practices making sites usable by everyone. **SEO (Search Engine Optimization)**: Practices helping search engines understand and index pages. **Form**: Mechanism to collect and submit user input.
:::

:::exam[🏆 Chapter 2 Exam]
**1. Which attribute goes on `<html>` to declare the primary language as English?**
- [x] `lang="en"`
- [ ] `charset="en"`
- [ ] `type="text/html"`

> Explanation: `lang` lets browsers, screen readers, and search engines identify the language; `<meta charset>` handles character encoding.

**2. Which block should normally appear only once per page?**
- [x] `<main>`
- [ ] `<article>`
- [ ] `<aside>`

> Explanation: `<main>` represents the single primary content block of the page; there can be multiple articles and sidebars.

**3. Where should `<title>` be placed?**
- [x] Inside `<head>`
- [ ] Inside `<body>`
- [ ] Inside `<footer>`

> Explanation: `<title>` is document metadata placed in `<head>`, displayed in the browser tab and search results.

**4. Which of the following is an "ordered" list tag?**
- [x] `<ol>`
- [ ] `<ul>`
- [ ] `<dl>`

> Explanation: `<ol>` stands for ordered list; `<ul>` is unordered, and `<dl>` is a description/term list.

**5. When linking with `target="_blank"`, which attribute is recommended alongside it?**
- [x] `rel="noopener noreferrer"`
- [ ] `rel="prev"`
- [ ] `method="post"`

> Explanation: This combination lowers the risk of the new tab interfering with the original page or leaking referrer details.

**6. Which statement about image `alt` text is correct?**
- [x] Informative images should briefly describe content; purely decorative images use `alt=""`
- [ ] All images should be left empty
- [ ] `alt` is used to set the image width

> Explanation: `alt` carries replacement information depending on whether the image conveys meaning; width is controlled by `width` or CSS.

**7. `<label for="mail">` should match which attribute on the input field?**
- [x] `id="mail"`
- [ ] `name="mail"`
- [ ] `value="mail"`

> Explanation: `for` pairs with `id`; `name` is the key sent when the form submits to the backend.

**8. Which `method` should be used when sending sensitive form data like passwords?**
- [x] `post`
- [ ] `get`
- [ ] `link`

> Explanation: `get` exposes data in the URL and logs; sensitive data should travel via `post` over HTTPS.

**9. Which practice is least friendly to keyboard users?**
- [x] Faking a button with `<div onclick>` and removing its focus outline
- [ ] Using a native `<button>`
- [ ] Keeping visible `:focus` styles

> Explanation: `<div>` cannot be focused or triggered via keyboard, and removing the outline leaves users lost on the page.

**10. Which statement about SEO and accessibility is most accurate?**
- [x] Both are built on clear semantics and readable text
- [ ] Turning all text into images helps both
- [ ] Skipping heading levels randomly affects nothing

> Explanation: Semantic tags, descriptive links, alt text, and logical heading hierarchy serve both assistive tools and search engines simultaneously.
:::
