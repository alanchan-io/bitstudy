---
title: 'What is a website? From browser to web page'
order: 1
level: 1
minutes: 18
summary: 'What websites and web pages are, where page files live, how a browser turns HTML, CSS and JavaScript into the page you see, and the only tools you need to start practising.'
---

:::note[📌 Chapter overview]
This is the first chapter of the book. We will not write any code yet. First we get three things straight: what a website is, where web page files live, and what a browser does after you open an address. Once these are clear, writing HTML and CSS later will feel much easier.
:::

## 1-1 What are websites and web pages?

A **web page** is a document containing text, images, links and other content. A **website** is a group of web pages kept together and linked to each other. The shopping sites, school home pages and news sites you open every day are all made of many web pages.

| Term | What it is | Example |
| --- | --- | --- |
| Web page | A document a browser can display | An article, a product page |
| Website | A set of linked web pages, usually under one domain | A school website, an online bookshop |
| URL (web address) | The address of a page on the web | `https://www.example.com/books/index.html` |

Every web page has a **URL**. Let's take the URL above apart:

```text
https://www.example.com/books/index.html
protocol    domain              path (file location)
```

- **Protocol**: `https://` means the page is sent in an encrypted way; the older form is `http://`.
- **Domain**: `www.example.com` is the name of the site, like the street address of a building.
- **Path**: `/books/index.html` is where this document sits inside the building; the last part, `index.html`, is the file name.

Pages are connected by **hyperlinks**: click a link on one page and the browser goes and fetches another page. This "linked together" idea is the foundation of the web.

Web pages come in two broad kinds, depending on how they are produced:

| Kind | How it is produced | Example |
| --- | --- | --- |
| Static page | The file is written in advance and saved as `.html`; the server simply sends it out | A personal portfolio, documentation |
| Dynamic page | A program on the server builds the content on the spot for each request | A shopping cart, a social feed |

This book starts with **static pages** because they are the simplest: you write one file, and the browser shows one page.

:::tip[💡 Tip]
When an address stops at a folder and ends with a slash (for example `https://www.example.com/books/`), the server usually looks for the `index.html` inside that folder automatically. That is why `index.html` is the usual name for a home page.
:::

:::warning[⚠️ Common mistake]
Paths and file names in a URL may be **case-sensitive**. On many servers `index.html` and `Index.html` are two different files, so links must match exactly.
:::

:::example[📝 Example 1: Taking a URL apart]
**Task**: For `https://school.example.edu.tw/courses/web/index.html`, name the protocol, the domain and the path.

**Steps**:

1. `https://` at the front is the protocol.
2. `school.example.edu.tw` is the domain.
3. `/courses/web/index.html` is the path of the file on the server.

**Answer**: The protocol is `https://`, the domain is `school.example.edu.tw`, and the path is `/courses/web/index.html`.
:::

:::example[📝 Example 2: How a website and its pages relate]
**Task**: Mei builds a personal site with three pages — Home, About me and Works — and puts links to the other two on the home page. How many web pages are there, and what do they form together?

**Steps**:

1. Home is one document, About me is another, Works is another → 3 web pages.
2. The three pages are connected by links.
3. A set of linked web pages is one website.

**Answer**: There are 3 web pages, and together they form one website.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of these is a "web page"?**
- [x] A document a browser can display
- [ ] A server
- [ ] A browser program

> Explanation: A web page is a document that a browser displays; a server is the computer that stores files, and a browser is the program that shows them.

**2. In `https://www.example.com/books/index.html`, which part is the domain?**
- [x] `www.example.com`
- [ ] `https://`
- [ ] `/books/index.html`

> Explanation: `https://` is the protocol, `/books/index.html` is the path, and `www.example.com` in the middle is the domain.

**3. What is the biggest difference between a static page and a dynamic page?**
- [x] A static page is a file written in advance; a dynamic page is generated on the spot by a server program
- [ ] A static page is always uglier
- [ ] A dynamic page does not need a browser

> Explanation: Static versus dynamic is about how the content is produced, not about looks; both still need a browser to display them.
:::

## 1-2 What a browser does when it opens a page

When you type an address and press Enter, several things happen within a second:

1. **Look up the address**: the browser uses DNS to turn the domain name into the server's IP address, like looking up a phone number in a directory.
2. **Send a request**: the browser tells the server, "Please give me the file `/books/index.html`."
3. **Receive the file**: the server sends the HTML file back.
4. **Draw the page**: the browser reads the HTML, finds out which images, CSS and other things it needs, and paints them into the page you see.

```text
Browser  ──"Please give me /books/index.html"──▶  Server
Browser  ◀──"Here is the HTML file"─────────────  Server
```

Two terms come up all the time in this process:

- **HTML file**: the content and structure of the page — where the headings, paragraphs and images go.
- **Server**: a computer that is always on and hands out files or computed results to others.

Once the browser receives the HTML, it parses each tag into a "node" and arranges them into a tree called the **DOM** (Document Object Model). Every piece of text, image and button on screen corresponds to a node in that tree. Changing a page with JavaScript later is really just changing this tree. For now you only need to know the word exists.

You can also look at a page's "source" directly in the browser: right-click on the page and choose "View page source" to see line after line of HTML. Press `F12` to open the "Developer tools" for an even fuller view of the structure and styles.

:::tip[💡 Tip]
Keyboard shortcuts for viewing source: `Ctrl`+`U` on Windows, `⌥`+`⌘`+`U` on macOS. Viewing source or right-clicking on someone else's site does not change anything of theirs, so it is perfectly safe.
:::

:::warning[⚠️ Common mistake]
Seeing "404 Not Found" does not mean your computer is broken. It means the server cannot find a file at that address — the URL may be mistyped, or the file may have been removed.
:::

:::example[📝 Example 1: Why text shows first and images trickle in]
**Task**: When you open a page with lots of images, the text appears first and the images fill in one by one. Why?

**Steps**:

1. The server sends the HTML file first, and the text lives inside it, so it shows up first.
2. Only when the browser reads an `<img>` tag does it learn that it must download an image file.
3. Image files are bigger and take a while to download; they appear once downloaded.

**Answer**: HTML is smaller than images and arrives first; images are fetched separately after the browser discovers the `<img>` tags.
:::

:::example[📝 Example 2: Finding a heading in the browser]
**Task**: You want to know how a page's heading was written. Describe the steps to view the page source in the browser and what you might see.

**Steps**:

1. Right-click on an empty area of the page.
2. Choose "View page source".
3. The browser opens a new tab showing the page's HTML; look for a line like `<h1>…</h1>`.

**Answer**: "View page source" in the right-click menu shows the HTML; a heading is usually a `<h1>` to `<h6>` tag.
:::

:::quiz[🧠 Quiz 1-2]
**1. After you enter a URL in the browser, what does the first request to the server usually ask for?**
- [x] The HTML file at that path
- [ ] The whole server
- [ ] The browser's installer

> Explanation: The browser first asks the server for that page's HTML; only after reading it does the browser know which images, styles or scripts to download too.

**2. What is the DOM?**
- [x] The tree of nodes the browser builds by parsing HTML
- [ ] An image format
- [ ] Another name for a URL

> Explanation: The DOM is the tree structure built after the browser receives the HTML; everything on the page maps to nodes in that tree.

**3. What does "404" on a page mean?**
- [x] The server cannot find a file matching that address
- [ ] The computer's network cable is broken
- [ ] The page has too many images

> Explanation: 404 is the status code a server returns for "not found", usually because the URL is wrong or the file has been moved.
:::

## 1-3 HTML, CSS and JavaScript: three languages, three jobs

A web page is mainly built by three languages working together. Think of building a house:

| Language | Job | House analogy | File extension |
| --- | --- | --- | --- |
| HTML | Content and structure: what is a heading, what is a paragraph, where an image goes | The frame and rooms | `.html` |
| CSS | Looks and layout: colour, font, size, spacing, position | Paint, tiles and furniture | `.css` |
| JavaScript | Behaviour and interaction: what happens when a button is clicked, form checks, live updates | Light switches and appliances | `.js` |

Here is the same heading written in each of the three languages:

```html
<h1>My first web page</h1>
<p>What lovely weather today.</p>
```

```css
h1 {
  color: #0c6b5d;
}
```

```js
document.querySelector("h1").textContent = "Hello!";
```

- HTML uses **tags** (like `<h1>` and `</h1>`) to mark up content and tell the browser "this is a heading".
- CSS uses **rules** to say what a given tag should look like.
- JavaScript writes **actions**, such as replacing the heading text.

This book focuses on **HTML and CSS** only: first learning to put content on a page, then making it look good. Programming with JavaScript is left to the next book, JavaScript Basics; that is where you will make pages come alive.

:::tip[💡 Tip]
When writing a page, ask yourself: "Is this content or looks?" Content goes in HTML, looks go in CSS. Keep the two apart and the page stays clean and easy to change — swapping colours later means touching only the CSS.
:::

:::warning[⚠️ Common mistake]
Do not use HTML tags just because they make things look bigger — for example writing several `<br>` tags in a row to create blank space, or using a heading tag just to enlarge text. Font size, colour and spacing belong to CSS.
:::

:::example[📝 Example 1: Telling the three languages apart]
**Task**: Which language is each of these? (A) `<p>Welcome</p>` (B) `p { color: red; }` (C) `alert("Welcome");`

**Steps**:

1. A wraps text in a `<p>` tag → it defines content and structure → HTML.
2. B sets the `color` property inside braces → look and style → CSS.
3. C is an instruction that performs an action → JavaScript.

**Answer**: (A) HTML, (B) CSS, (C) JavaScript.
:::

:::example[📝 Example 2: What if you write HTML only?]
**Task**: Ming writes only HTML and no CSS. What will his page look like when opened?

**Steps**:

1. HTML supplies the content and structure, so headings, paragraphs and images all appear.
2. With no CSS, the browser uses its default styles: black text on white, bold larger headings, default spacing between paragraphs.
3. The page is readable, but has none of your own colours or layout.

**Answer**: The content is complete and readable, but the look is the browser's plain default; CSS is needed for custom styling.
:::

:::quiz[🧠 Quiz 1-3]
**1. To set the page background colour and font size, which language should you use?**
- [x] CSS
- [ ] HTML
- [ ] JavaScript

> Explanation: Colour, font, size and spacing are all looks, and CSS is in charge of looks.

**2. What is HTML's main job?**
- [x] Defining the content and structure of a page
- [ ] Calculating probabilities
- [ ] Popping up a window after a button is clicked

> Explanation: HTML uses tags to mark the meaning and structure of content such as headings, paragraphs and images; interactive behaviour belongs to JavaScript.

**3. Which kind of file is `<h1>My page</h1>` most likely to appear in?**
- [x] A `.html` file
- [ ] A `.css` file
- [ ] A `.jpg` file

> Explanation: `<h1>` is an HTML tag and lives in `.html` files; a `.css` file does not contain tags like this.
:::

## 1-4 Getting ready: all you need is a browser and a text editor

The good news: writing web pages needs no expensive software. You only need two things:

1. **A browser**: Chrome, Edge, Firefox or Safari is already on your computer, and any of them works. This book uses "Refresh" (`F5` or `Ctrl`+`R`) to see the result of your edits.
2. **A plain text editor**: where you type HTML and CSS. The simplest is the built-in Notepad; for a step up you can download VS Code for free (optional, not required).

| System | Built-in plain text editor | How to open it |
| --- | --- | --- |
| Windows 11 | Notepad | Search "Notepad" in the Start menu |
| macOS | TextEdit | Search "TextEdit" in Launchpad and switch to plain text mode |
| Linux | gedit / Kate / Mousepad, etc. | Look for "Text Editor" in the applications list |

Before you start, make a dedicated folder and keep every file inside it:

```text
my-website/
├─ index.html
├─ about.html
├─ style.css
└─ images/
   └─ photo.jpg
```

Three things matter when saving:

- **File name**: lowercase English letters, digits and hyphens, no spaces; call the main page `index.html`.
- **Extension**: it must be `.html` (or `.css`), not `.txt`, and not Word's `.docx`.
- **Encoding**: choose **UTF-8** so non-English text does not turn into gibberish.

In Windows Notepad, for example: type your content → "File → Save as" → set "Save as type" to "All files" → enter `index.html` → choose "UTF-8" for encoding → Save. Then double-click the file in File Explorer and it opens in your browser.

:::tip[💡 Tip]
In File Explorer, turn on "View → Show → File name extensions" so that endings like `.txt` and `.html` are visible; that way you will not accidentally save `index.html.txt`.
:::

:::warning[⚠️ Common mistake]
Do not type HTML in Word or Google Docs and save it as a document; those programs add lots of formatting of their own. Use a plain text editor such as Notepad, TextEdit or VS Code.
:::

:::example[📝 Example 1: The file name became index.html.txt]
**Task**: After saving in Notepad, Hua sees the file name `index.html.txt`. Double-clicking it shows only a pile of text, not a web page. Why?

**Steps**:

1. When saving, if you typed `index.html` but left "Save as type" at "Text Documents (*.txt)", the system appends `.txt`.
2. So the real extension is `.txt`, and the browser treats it as ordinary text.
3. Fix: change "Save as type" to "All files" when saving, or rename the file to `index.html` afterwards.

**Answer**: The file is actually `.txt`, not `.html`; save it again as `.html`, or show extensions and rename it.
:::

:::example[📝 Example 2: Chinese text turns into gibberish]
**Task**: After Ying opens her page, the Chinese text shows up as "æ–‡å—­"-style gibberish. What is the most likely cause?

**Steps**:

1. Chinese text is stored on the computer in some encoding.
2. If the file was saved with the wrong encoding (for example ANSI or Big5) while the browser reads it as UTF-8, the characters turn to gibberish.
3. Fix: in Notepad's "Save as", set the encoding to UTF-8 and save again.

**Answer**: The file was not saved as UTF-8; save it again with UTF-8 encoding.
:::

:::quiz[🧠 Quiz 1-4]
**1. What is the minimum you need to do the exercises in this book?**
- [x] A browser and a plain text editor
- [ ] A server and a domain name
- [ ] Drawing software and a printer

> Explanation: You write files on your own computer and open them in a browser; there is no need to rent a server or use design software.

**2. Why write HTML files in a plain text editor instead of Word?**
- [x] A plain text editor stores only text, without adding extra formatting
- [ ] Word cannot type
- [ ] A plain text editor downloads images automatically

> Explanation: A Word `.docx` carries layout information and is not HTML for the browser to read; a plain text editor produces clean files.

**3. Which encoding keeps non-English text from turning into gibberish when saving?**
- [x] UTF-8
- [ ] ANSI
- [ ] JPG

> Explanation: UTF-8 correctly represents Chinese and many other scripts; JPG is an image format, not a text encoding.
:::

:::try[🧪 Try it]
Create a `my-website` folder on your computer and use Notepad to save an `index.html` inside it with any text such as "Hello, this is my first web page", choosing UTF-8 encoding. Then double-click the file in File Explorer and see what the browser shows.
:::

:::challenge[🔥 Challenge]
Open a website you visit often, right-click the home page and choose "View page source". Find: (1) what the page's `<title>` says; (2) at least three `<h1>` or `<p>` tags; (3) where one `<a href="...">` link points. Write them down in a notebook.
:::

:::key[🔑 Key terms]
**Web page**: a document a browser can display. **Website**: a set of linked web pages. **URL (web address)**: the address of a page, made of protocol, domain and path. **Protocol**: the `https://` part, telling how data is sent. **Domain**: the name of the site, such as `www.example.com`. **Path**: where a file sits on the server. **Hyperlink**: a link that takes you to another page when clicked. **Static page**: an HTML file written in advance. **Dynamic page**: a page generated on the spot by a server program. **Server**: a computer that provides files to browsers. **DNS**: the system that turns domain names into IP addresses. **HTML**: the language for content and structure. **CSS**: the language for looks and layout. **JavaScript**: the language for behaviour and interaction. **Tag**: a marker in angle brackets in HTML, such as `<h1>`. **DOM**: the tree of nodes a browser builds after parsing HTML. **Plain text editor**: an editor that stores text only, such as Notepad.
:::

:::exam[🏆 Chapter 1 test]
**1. What is the relationship between a website and a web page?**
- [x] A website is a set of linked web pages
- [ ] A web page is a server
- [ ] A website can only have one web page

> Explanation: A website is made of linked web pages; a single page can also be a small site, but the two are a set and its members.

**2. What is the `https://` part of a URL called?**
- [x] The protocol
- [ ] The domain
- [ ] The path

> Explanation: `https://` is the protocol used to send pages; the `www...` part is the domain.

**3. What is the tree structure a browser builds after parsing HTML called?**
- [x] The DOM
- [ ] CSS
- [ ] A URL

> Explanation: The DOM (Document Object Model) is the node tree built after a browser parses HTML.

**4. Which language is responsible for the "content and structure" of a page?**
- [x] HTML
- [ ] CSS
- [ ] JavaScript

> Explanation: HTML uses tags to define content and structure such as headings, paragraphs and images.

**5. To make a heading green and larger, which kind of file should you edit?**
- [x] A CSS file
- [ ] An HTML file
- [ ] An image file

> Explanation: Colour and font size are looks, so they are written in CSS.

**6. Which of these is a plain text editor?**
- [x] Notepad
- [ ] Paint
- [ ] Calculator

> Explanation: Notepad handles plain text only; Paint is for drawing, and Calculator does arithmetic.

**7. When saving, what is the home page usually named?**
- [x] `index.html`
- [ ] `home.docx`
- [ ] `home.jpg`

> Explanation: `index.html` is the default home page file name servers and browsers look for; `.docx` and `.jpg` are not web page files.

**8. What is the file extension of an HTML file?**
- [x] `.html`
- [ ] `.css`
- [ ] `.js`

> Explanation: `.html` is an HTML file; `.css` is a stylesheet, and `.js` is a JavaScript file.

**9. What does "404 Not Found" in the browser mean?**
- [x] The server cannot find a file at this address
- [ ] The browser needs an update
- [ ] The image is too big

> Explanation: 404 is the server's "file not found" status code, usually caused by a wrong URL.

**10. Why keep "content (HTML)" and "looks (CSS)" in separate places?**
- [x] Each does its own job, so the page is easier to maintain and change
- [ ] Because browsers cannot read a file with both HTML and CSS
- [ ] Because CSS cannot change colours

> Explanation: Kept apart, editing content does not disturb layout and restyling does not touch content — a basic division of labour in web design.
:::
