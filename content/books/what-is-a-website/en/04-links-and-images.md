---
title: 'Links and images: connecting web pages together'
order: 4
level: 1
minutes: 18
summary: 'Create hyperlinks with the a tag (external links, site links, in-page anchors and email links), add images with the img tag, and get to grips with alt text, image paths and figure captions.'
---

:::note[📌 Chapter overview]
A website is called a "web" because its pages are joined together by **links**. This chapter covers the two most important tags: `<a>` for links and `<img>` for images. Once you have learned them, your pages can take readers elsewhere and show off your own photos.
:::

## 4-1 Hyperlinks: one tag to reach another page

A **hyperlink** is made with the `<a>` tag, and its `href` attribute says where the link goes:

```html
<a href="https://www.example.com">Example website</a>
```

Taking that line apart:

| Part | What it does |
| --- | --- |
| `<a>` | The opening tag of the hyperlink (anchor) |
| `href="https://www.example.com"` | The address to go to (**h**ypertext **ref**erence) |
| `Example website` | The text shown on screen, usually blue and underlined |
| `</a>` | The closing tag of the hyperlink |

A link does not have to wrap text; it can wrap a whole image:

```html
<a href="https://www.example.com"><img src="images/logo.png" alt="The example website's logo"></a>
```

`<a>` has two other commonly used attributes:

- `target="_blank"`: open the link in a new tab.
- `title="..."`: the hint text shown when the mouse hovers over it.

```html
<a href="https://www.example.com" target="_blank" title="Opens in a new tab">Example website</a>
```

Link text should be **descriptive**, such as "see the full record of the 2026 launch event", rather than "click here". Screen reader users often jump from link to link, listening only to the "link" items; if every link is called "click here", they will have no idea where they lead.

:::tip[💡 Tip]
A link to someone else's website is an **external link**. For any address that is not your own, write the full `https://` — do not write just `www.example.com`; without the `https://`, the browser treats it as a file inside your own folder.
:::

:::warning[⚠️ Common mistake]
`target="_blank"` is handy for opening a new tab, but do not add it to every link. If readers only want to glance at something short and end up with a pile of tabs, it gets annoying. Use it mainly when linking to another website, when the content is long, or when readers may want to compare the two side by side.
:::

:::example[📝 Example 1: Why does this link not open?]
**Task**: Mei writes `<a href="www.example.com">Example website</a>`, but clicking it online does nothing. What is wrong?

**Steps**:

1. The `href` does not include `https://`.
2. The browser treats `www.example.com` as a relative path inside its own folder, and looks for a file called `www.example.com`.
3. To link to another website, you must write the full address `https://www.example.com`.

**Answer**: The protocol is missing; change it to `href="https://www.example.com"`.
:::

:::example[📝 Example 2: What makes good link text?]
**Task**: Which of these two links is better, and why? (A) `<a href="report.html">click here</a>` (B) `<a href="report.html">See the annual report</a>`

**Steps**:

1. If (A)'s "click here" is read out on its own, you cannot tell where it goes.
2. (B)'s "See the annual report" makes the purpose clear.
3. Link text should make sense on its own.

**Answer**: (B) is better, because the link text itself explains what it leads to.
:::

:::quiz[🧠 Quiz 4-1]
**1. Which tag do you use to create a hyperlink?**
- [x] `<a>`
- [ ] `<img>`
- [ ] `<link>`

> Explanation: A hyperlink uses `<a>` with an `href` attribute; `<img>` is an image, and `<link>` is a file link for the browser (you will meet it later when you add CSS).

**2. What is the job of the `href` attribute?**
- [x] To state the address the link goes to
- [ ] To set the text colour
- [ ] To adjust the font size

> Explanation: `href` stands for hypertext reference, and it holds the target address.

**3. Which attribute makes a link open in a new tab?**
- [x] `target="_blank"`
- [ ] `href="_blank"`
- [ ] `title="_blank"`

> Explanation: `target="_blank"` means "open in a new browser tab"; `title` is the mouse-hover hint text.
:::

## 4-2 Site links, anchors and email links

When linking to another page on the same website, just write a **relative path** in `href`. Continuing with the folder structure from Chapter 2:

```text
my-website/
├─ index.html
├─ about.html
├─ projects/
│  └─ first.html
└─ images/
   └─ avatar.jpg
```

| Which page you are on | Want to link to | How to write `href` |
| --- | --- | --- |
| `index.html` | `about.html` | `about.html` |
| `index.html` | `projects/first.html` | `projects/first.html` |
| `projects/first.html` | `about.html` | `../about.html` |
| `projects/first.html` | `index.html` | `../index.html` |

`../` means "go back up one folder". `./` means "this current folder"; `./about.html` and `about.html` mean the same thing.

**In-page anchors**: if a page is long and you want readers to jump to a section with one click, first give the destination an `id`:

```html
<h2 id="contact">Contact me</h2>
<p>……</p>

<a href="#contact">Jump to Contact me</a>
```

The `#` in `href="#contact"` means "the place on this page whose id is contact". You can also point to an anchor from another page: `about.html#contact`. A common way to get back to the top of a page is `<a href="#top">Back to top</a>`, together with `<body id="top">`.

An **email link** uses `mailto:`; clicking it opens your email program:

```html
<a href="mailto:mei@example.com">Email Mei</a>
```

A **phone link** uses `tel:`, so tapping it on a phone starts a call:

```html
<a href="tel:+886912345678">Call me</a>
```

:::tip[💡 Tip]
For site links, just write `href="about.html"`, not `href="C:\Users\mei\Desktop\my-website\about.html"`. When the file is moved to another computer or uploaded to a server, that kind of local path breaks straight away. Leave it to relative paths: keep the files together and it works.
:::

:::warning[⚠️ Common mistake]
An anchor's `id` cannot contain Chinese characters, spaces or special symbols, and it must not be duplicated. `<h2 id="聯絡我">` may fail to match in some browsers or URL encodings; use lowercase English and hyphens, such as `id="contact"` or `id="my-projects"`.
:::

:::example[📝 Example 1: How many times do you use `../`?]
**Task**: The folder structure is the same as above. Inside `projects/first.html`, you want to link to `images/avatar.jpg`. How should `href` be written?

**Steps**:

1. `first.html` is inside the `projects` folder.
2. The `images` folder is at the same level as `projects`, in the folder above them.
3. First go back up one level → `../`, then enter the `images` folder → `images/avatar.jpg`.

**Answer**: `../images/avatar.jpg`.
:::

:::example[📝 Example 2: Making an in-page table of contents]
**Task**: A page has three sections, with the headings `<h2 id="about">About me</h2>`, `<h2 id="works">Works</h2>` and `<h2 id="contact">Contact</h2>`. Write the table-of-contents links that would appear at the top of the page.

**Steps**:

1. Each item in the table of contents is a link.
2. The target is an `id` on this page, so `href` must start with `#`.
3. Write it like `<a href="#about">About me</a>`.

**Answer**: `<a href="#about">About me</a>`, `<a href="#works">Works</a>` and `<a href="#contact">Contact</a>`, placed at the top of the page (you can put them in a `<nav>`).
:::

:::quiz[🧠 Quiz 4-2]
**1. In `index.html`, to link to `about.html` in the same folder, what should `href` say?**
- [x] `about.html`
- [ ] `../about.html`
- [ ] `https://about.html`

> Explanation: For a file at the same level, just write its name; `../` means the level above, and `https://about.html` is not a valid address.

**2. What does the `#` in `<a href="#contact">` mean?**
- [x] Link to an element on this page whose `id` is `contact`
- [ ] Link to another website
- [ ] It is a comment

> Explanation: A link starting with `#` is an in-page anchor, jumping to the place on this page with `id="contact"`.

**3. Which `href` is a correct email link?**
- [x] `mailto:mei@example.com`
- [ ] `email:mei@example.com`
- [ ] `https://mei@example.com`

> Explanation: An email link is `mailto:` followed by the mailbox, not `email:`; the last one is a web address rather than a mailbox.
:::

## 4-3 Images: adding photos with the img tag

Images use the `<img>` tag, which is an **empty element** (no closing tag). Its two most important attributes are `src` and `alt`:

```html
<img src="images/avatar.jpg" alt="Mei's selfie, with a park in the background">
```

| Attribute | Purpose | Can it be left out? |
| --- | --- | --- |
| `src` | The file path or address of the image | No |
| `alt` | Replacement text when the image cannot be shown | No (very important) |
| `width`, `height` | The image's width and height (in pixels) | Optional, but recommended |
| `title` | Hint text shown when the mouse hovers over it | Optional |

**`alt` is the most easily overlooked, yet most important attribute.** It has three uses:

1. When an image fails to load or is switched off, readers see the `alt` text.
2. Screen readers read `alt` aloud to visually impaired readers.
3. Search engines use `alt` to understand what the image contains.

The principle for writing `alt` is "**describe in one sentence what this image conveys**":

- A content photo: `alt="Mei's selfie in the park, with a big lawn behind her"`.
- A decorative image (only for looks): `alt=""` (an empty string, so screen readers skip straight past it).
- Do not write `alt="image"` or `alt="photo"` — that says nothing at all.

Adding `width` and `height` lets the browser reserve the space before the image downloads, so the page jumps around less:

```html
<img src="images/avatar.jpg" alt="Mei's selfie" width="200" height="200">
```

Old pages often contain old-fashioned markup like `<img src="a.jpg" align="left">`; this has been superseded, and alignment and sizing are now left to CSS.

:::tip[💡 Tip]
If you cannot think what to write for `alt`, ask yourself: "If this image disappeared, what information would the reader lose?" The answer is what `alt` should say. If it is purely decorative and nothing is lost without it, write `alt=""`.
:::

:::warning[⚠️ Common mistake]
A wrong path is the most common cause of a "broken" image. When a tiny broken-image icon appears, check in this order: (1) is the file name's capitalisation right? (2) is the image really in the `images` folder? (3) is the extension `.jpg` or `.jpeg`? (4) does the path start from "this HTML file"?
:::

:::example[📝 Example 1: Writing a correct image tag]
**Task**: Hua's photo is at `images/park.jpg`. He wants to put it in `index.html`, see "cherry blossom trees in the park" if the image is missing, and have a width and height of 300 pixels each. Write this `<img>`.

**Steps**:

1. Put the image path in `src`: `images/park.jpg`.
2. Put the replacement text in `alt`: `cherry blossom trees in the park`.
3. Add `width="300" height="300"`.

**Answer**: `<img src="images/park.jpg" alt="cherry blossom trees in the park" width="300" height="300">`
:::

:::example[📝 Example 2: What alt should a decorative image have?]
**Task**: Mei puts a purely decorative wavy-line image `images/wave.png` in the page header; it carries no information. What should `alt` say?

**Steps**:

1. This image is purely for looks and has no informational content.
2. Tell the screen reader to "skip it" → use the empty string `alt=""`.
3. Do not leave out the `alt` attribute itself, and do not use a meaningless description like "wavy line".

**Answer**: `alt=""` (an empty string).
:::

:::quiz[🧠 Quiz 4-3]
**1. Which attribute of `<img>` holds the image's path?**
- [x] `src`
- [ ] `href`
- [ ] `alt`

> Explanation: `src` is short for source, and holds the path to the image file; `href` is for links; `alt` is the replacement text.

**2. When an image cannot be loaded, the browser shows the text of which attribute?**
- [x] `alt`
- [ ] `src`
- [ ] `width`

> Explanation: `alt` is the replacement text; it is shown when the image fails to load, and screen readers read it out too.

**3. What should `alt` be for a purely decorative image with no information?**
- [x] `alt=""` (an empty string)
- [ ] `alt="image"`
- [ ] Leave out the `alt` attribute entirely

> Explanation: An empty-string `alt` tells screen readers "this is decoration, skip it"; leaving out `alt` altogether actually makes them read the file name.
:::

## 4-4 Image paths, captions and image formats

Like links, image paths come in two kinds: **relative paths** and **absolute URLs**:

```html
<!-- Relative path: the image sits alongside the HTML, good for your own site -->
<img src="images/avatar.jpg" alt="Mei's selfie">

<!-- Absolute URL: links straight to someone else's server, where you do not control the content -->
<img src="https://example.com/banner.png" alt="The example website's banner">
```

For your own images, always use relative paths and keep them inside the project folder. If you link directly to someone else's image on the web, the moment they delete the file or change the address, your page shows a broken image; and putting someone's image on your page without permission may also raise copyright issues.

A **caption** uses `<figure>` and `<figcaption>`:

```html
<figure>
  <img src="images/park.jpg" alt="A path in the park covered in cherry blossom">
  <figcaption>The cherry blossom path, photographed in the little park last spring.</figcaption>
</figure>
```

`<figure>` can also wrap other content, such as a snippet of code or a quotation; `<figcaption>` is the caption for that block of content.

**Common image formats**:

| Format | Good for | Extension |
| --- | --- | --- |
| JPEG | Photos, colourful images | `.jpg` / `.jpeg` |
| PNG | Screenshots, images needing a transparent background | `.png` |
| SVG | Logos, icons (vector images, stay sharp when enlarged) | `.svg` |
| WebP | Supported by modern browsers, smaller files | `.webp` |
| GIF | Simple animations | `.gif` |

Photos usually use JPEG or WebP; logos that need a transparent background use PNG or SVG. Do not drop a huge 4000-pixel-wide photo straight onto a web page: a single photo can be several MB, and phone readers will have to wait ages. Before uploading, use an image editor to shrink the width to around 800–1200 pixels.

:::tip[💡 Tip]
Right-click an image on a web page and choose "Open image in new tab", and the address bar shows the image's full path. This is a great way to peek at which folder someone else's site keeps its images in, and to work out the image format quickly.
:::

:::warning[⚠️ Common mistake]
Mismatched capitalisation in file names is the number-one killer of relative paths: your file is called `Avatar.JPG` but the HTML says `avatar.jpg`. It may still show on Windows, but upload it to a Linux server and it breaks immediately. Always use lowercase file names, and the shortest extension form such as `.jpg`.
:::

:::example[📝 Example 1: Finding why an image is broken]
**Task**: Mei's folder contains `images/me.png`, and she has written `<img src="/images/me.jpg" alt="Mei">` in `index.html`. The image does not show. Find the two mistakes.

**Steps**:

1. The extension is wrong: the file is `.png`, but `src` says `.jpg`.
2. The `/` at the start of the path means "the root of the website"; if she double-clicks the file on her own computer, that path cannot be found. For her own site she should use the relative path `images/me.png`.
3. Fix: `<img src="images/me.png" alt="Mei">`.

**Answer**: The extension `.jpg` should be `.png`, and the leading `/` should be removed to make the relative path `images/me.png`.
:::

:::example[📝 Example 2: Writing an image with a caption]
**Task**: Use `<figure>` to write an image plus caption: the image is `images/book.jpg`, the `alt` is "an open book on a table", and the caption is "my favourite book".

**Steps**:

1. The outer wrapper is `<figure>...</figure>`.
2. Inside, first put `<img src="images/book.jpg" alt="an open book on a table">`.
3. The caption text uses `<figcaption>my favourite book</figcaption>`.

**Answer**:

```html
<figure>
  <img src="images/book.jpg" alt="an open book on a table">
  <figcaption>My favourite book</figcaption>
</figure>
```
:::

:::quiz[🧠 Quiz 4-4]
**1. Which pair of tags adds a caption to an image?**
- [x] `<figure>` and `<figcaption>`
- [ ] `<p>` and `<br>`
- [ ] `<img>` and `alt`

> Explanation: `<figure>` wraps the image and `<figcaption>` holds the caption; `alt` is replacement text and is not shown below the image.

**2. Which image format is best for "logos and icons" and stays sharp when enlarged?**
- [x] SVG
- [ ] JPEG
- [ ] GIF

> Explanation: SVG is a vector image, so it does not pixelate when scaled up or down, and is common for logos and icons; JPEG is a bitmap photo format.

**3. In `index.html`, to link to `images/avatar.jpg`, which `src` is correct?**
- [x] `images/avatar.jpg`
- [ ] `/C:/Users/mei/Desktop/my-website/images/avatar.jpg`
- [ ] `avatar.jpg`

> Explanation: A relative path starts from the current HTML file, goes into the `images` folder first, then gives the file name; a full local path stops working when moved to another computer.
:::

:::try[🧪 Try it]
In your `my-website` folder, add a new `projects.html` containing: (1) three links to external websites (for example learning sites you like), one of which opens in a new tab; (2) two site links, one back to `index.html` and one to this chapter's `about.html`; (3) at the very top of the page, a `#` anchor link "Jump to the footer" pointing to the footer's `id="bottom"`; (4) an image with a `<figure>` caption.
:::

:::challenge[🔥 Challenge]
Make a "link quiz" page called `link-quiz.html`: first use a `<ul>` to list five websites you visit often, making each item a link with `<a href="...">`; then add a `<figure>` image; finally, put a "back to top" link at the very top of the page and an `<a href="mailto:...">` email link at the very bottom. When you are done, press the `Tab` key to move around the page and see whether focus stops on each link in turn (that is keyboard navigation).
:::

:::key[🔑 Key terms]
**`<a>`**: the hyperlink tag; `href` sets the destination. **`href`**: the address the link goes to. **`target="_blank"`**: open the link in a new tab. **Relative path**: a path starting from the current file, such as `about.html` or `../images/a.jpg`. **`../`**: go back up one folder. **In-page anchor**: a link in the form `#id`, jumping to the element on this page with that `id`. **`mailto:`**: a link that opens an email program; `tel:` is a phone link. **Image tag**: the `img` element (an empty element). **`src`**: the path to the image file. **`alt`**: the image's replacement text, and what screen readers read out. **`<figure>` / `<figcaption>`**: an image or content block and its caption. **Image formats**: JPEG (photos), PNG (transparent backgrounds), SVG (vector), WebP, GIF.
:::

:::exam[🏆 Chapter 4 test]
**1. Which tag creates a hyperlink?**
- [x] `<a>`
- [ ] `<img>`
- [ ] `<link>`

> Explanation: `<a>` together with `href` is a hyperlink; `<img>` is an image; `<link>` is a file association for the browser to read.

**2. Which `href` links to another website?**
- [x] `https://www.example.com`
- [ ] `about.html`
- [ ] `#contact`

> Explanation: An external link needs a full address (including `https://`); `about.html` is a site-relative path, and `#contact` is an in-page anchor.

**3. Inside `projects/first.html`, how do you link to `about.html` one level up?**
- [x] `../about.html`
- [ ] `about.html`
- [ ] `projects/about.html`

> Explanation: `../` first goes back up one folder, then you write `about.html`.

**4. Where does `<a href="#works">Works</a>` link to?**
- [x] The element on the same page with `id="works"`
- [ ] A file in the folder called `#works`
- [ ] A website called works

> Explanation: A `#` at the start means an in-page anchor, jumping to the position of `id="works"`.

**5. What is the purpose of the `alt` attribute on `<img>`?**
- [x] Text shown when the image cannot be displayed, and read out by screen readers
- [ ] To set the image's width
- [ ] To change the image's colour

> Explanation: `alt` is the replacement text; width uses `width`, and colour is controlled by CSS.

**6. When an image file cannot be loaded, which is the least likely cause?**
- [x] This computer does not have a browser installed
- [ ] The file name's capitalisation is wrong
- [ ] The image is not in the `images` folder

> Explanation: The browser must already be open for you to see a broken image; broken images are almost always caused by a wrong path or file name.

**7. Which is the most correct `alt` for a purely decorative image?**
- [x] `alt=""`
- [ ] `alt="decoration"`
- [ ] Leaving out `alt`

> Explanation: An empty-string `alt` tells screen readers to skip the decorative image; leaving out `alt` makes them read out the file name.

**8. Which tag adds a caption to an image?**
- [x] `<figcaption>`
- [ ] `<caption>`
- [ ] `<title>`

> Explanation: `<figcaption>` is the caption for `<figure>`; `<caption>` is a table's title; `<title>` is the page title.

**9. Which image format is best for "web page screenshots" that need a transparent background?**
- [x] PNG
- [ ] JPEG
- [ ] GIF

> Explanation: PNG supports transparent backgrounds, making it good for screenshots and interface images; JPEG does not support transparency, and GIF has only 256 colours.

**10. Which statement about linking to images on external websites is correct?**
- [x] If you link straight to someone else's image, it breaks as soon as they delete the file
- [ ] Adding `alt` means it can never break
- [ ] Doing this raises no copyright issues at all

> Explanation: External images are out of your control; if the owner removes the file or changes the address, it breaks, and there may be licensing issues too. It is better to save images into your own folder.
:::
