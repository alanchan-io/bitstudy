---
title: 'Your first HTML page: creating a file and opening it in a browser'
order: 2
level: 1
minutes: 20
summary: 'Learn the basic skeleton of an HTML document, write your first web page in Notepad and open it in a browser, understand tags, elements, attributes and comments, and get to grips with folder and file naming conventions.'
---

:::note[📌 Chapter overview]
In the last chapter you learned that a web page is a document written in HTML. This chapter is hands-on: you will type a complete HTML file in Notepad, save it, open it in a browser, and learn to read how tags are written. You will make your very first web page.
:::

## 2-1 The HTML skeleton: DOCTYPE, html, head and body

Every HTML file has a basic "skeleton". Save the following as an `.html` file and you have a complete web page:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My first web page</title>
</head>
<body>
  <h1>Hello, world!</h1>
  <p>This is the first web page I have written by hand.</p>
</body>
</html>
```

Let's look at it line by line:

| What you write | What it does |
| --- | --- |
| `<!DOCTYPE html>` | Tells the browser: this is an HTML5 document. Put it on the first line of the file. |
| `<html lang="en">` | The root of the whole document; all content is wrapped inside it. `lang` states the language of the page. |
| `<head>...</head>` | Information for the browser; it is not shown on the page. |
| `<meta charset="UTF-8">` | Declares that the file uses UTF-8 encoding, so non-English text does not turn into gibberish. |
| `<title>...</title>` | The title on the browser tab, and the title shown in search results. |
| `<body>...</body>` | All the content you can see goes here. |
| `<h1>...</h1>` | A level-1 heading (the main heading). |
| `<p>...</p>` | A paragraph. |

Fill in `lang` according to the language: Traditional Chinese pages use `zh-Hant`, Simplified Chinese `zh-Hans`, English `en` and Japanese `ja`. It does not change how the page looks, but it is a great help to search engines, screen readers and the browser's pronunciation.

Remember the division of labour between these two places: **`<head>` is for machines, `<body>` is for people**. Both `<title>` and `<h1>` act like a "title", but `<title>` appears on the browser tab, while `<h1>` appears in the page content itself.

:::tip[💡 Tip]
Memorise the skeleton, or save it as `template.html` to use as a "blank template". Copy this template for every new page, then change the `<title>` and the content of `<body>`, and you will never forget the `meta` or `DOCTYPE`.
:::

:::warning[⚠️ Common mistake]
The angle brackets of a tag must be **half-width** `<` and `>`, never the full-width `＜` `＞`; there must be no space inside a tag either (`< h1 >` is wrong). Also, forgetting the closing tag is the most common beginner mistake.
:::

:::example[📝 Example 1: Which content shows on the page?]
**Task**: Look at the skeleton above. When you open this page, which text appears in the browser window?

**Steps**:

1. The `<title>` and `<meta>` inside `<head>` do not appear in the page content; the text of `<title>` appears on the tab.
2. `<body>` contains `<h1>Hello, world!</h1>` and `<p>This is the first web page I have written by hand.</p>`.
3. So the window shows the big heading "Hello, world!" and one paragraph.

**Answer**: The screen shows the heading "Hello, world!" and the paragraph "This is the first web page I have written by hand."; the tab shows "My first web page".
:::

:::example[📝 Example 2: What is the difference between title and h1?]
**Task**: Mei says: "`<title>` and `<h1>` are both titles — surely writing one is enough?" Explain the difference between the two.

**Steps**:

1. `<title>` sits inside `<head>` and shows on the browser tab, in bookmarks and in search results.
2. `<h1>` sits inside `<body>` and shows in the page content as the page's main heading.
3. They live in different places and do different jobs, so you normally write both: `<title>` describes the whole page, and `<h1>` is the main heading on the page.

**Answer**: `<title>` is the page title used on the tab and in search results; `<h1>` is the big heading you see on the page. Write both.
:::

:::quiz[🧠 Quiz 2-1]
**1. Which line is usually the first line of an HTML file?**
- [x] `<!DOCTYPE html>`
- [ ] `<title>Home</title>`
- [ ] `<meta charset="UTF-8">`

> Explanation: `<!DOCTYPE html>` tells the browser that this is an HTML5 document, and by convention it is written at the very top of the file.

**2. To make Chinese headings display properly, you have already written `<title>` inside `<head>`; which line do you still need to declare the encoding?**
- [x] `<meta charset="UTF-8">`
- [ ] `<h1 lang="en">`
- [ ] `<body charset="UTF-8">`

> Explanation: The encoding declaration goes inside `<head>` as `<meta charset="UTF-8">`; neither `<h1>` nor `<body>` is the place for a charset declaration.

**3. If you want to add a single sentence to the screen, which pair of tags should it go inside?**
- [x] Between `<body>` and `</body>`
- [ ] Between `<head>` and `</head>`
- [ ] Before `<!DOCTYPE html>`

> Explanation: The content shown to readers lives inside `<body>`; `<head>` holds information for the browser and search engines, which is not displayed on the page.
:::

## 2-2 Writing your first page in Notepad and opening it in a browser

Time to get hands-on. The steps are:

1. Create a folder on your desktop and name it `my-website` (all lowercase, with a hyphen in the middle).
2. Open Notepad (on Windows: search for "Notepad" in the Start menu; on macOS: search for "TextEdit" in Launchpad, then choose "Format → Make Plain Text").
3. Type the following HTML:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Mei's first web page</title>
</head>
<body>
  <h1>Hello, I'm Mei</h1>
  <p>I am learning to build web pages, and this is the first one I have written.</p>
</body>
</html>
```

4. Save it: choose "File → Save As", set "Save as type" to "All files", type `index.html` as the file name, choose `UTF-8` as the encoding, and save it into the `my-website` folder.
5. Open `my-website` in File Explorer and double-click `index.html`; the browser opens the page.
6. To make changes later: edit the content in Notepad → save → switch to the browser and press `F5` (or `Ctrl`+`R`) to refresh, and you will see the new version.

If double-clicking opens it in some other text editor, right-click the file → "Open with" → choose Chrome, Edge, Firefox or Safari. While editing, it helps to put the Notepad and browser windows side by side: change a line, save, refresh, and see the result straight away.

:::tip[💡 Tip]
On Windows you can use `Win`+`←` and `Win`+`→` to snap two windows side by side; on macOS you can drag a window to the left or right edge of the screen. Editing on one side while previewing on the other makes learning much faster.
:::

:::warning[⚠️ Common mistake]
If you change the HTML but see no difference, there are usually two reasons: you **forgot to save** (the Notepad title shows `*`), or you **did not refresh the browser**. Also, "View page source" in the browser is read-only: to change anything you must go back to the editor and edit the original file.
:::

:::example[📝 Example 1: You changed the content but the page did not change]
**Task**: Ming changes the text of `<h1>` in Notepad to "Welcome", but the browser still shows the old "Hello, I'm Mei". What should he check?

**Steps**:

1. First check the Notepad tab title: an asterisk or the word "Unsaved" means the file has not been saved.
2. Press `Ctrl`+`S` to save.
3. Go back to the browser and press `F5` or `Ctrl`+`R` to refresh.

**Answer**: Make sure the file is saved, then refresh the browser; only when both are done will the new content appear.
:::

:::example[📝 Example 2: Double-clicking shows code instead of a page]
**Task**: Ying double-clicks `index.html`, but Notepad opens and shows a pile of tag text. How can she open it in a browser instead?

**Steps**:

1. Right-click `index.html`.
2. Choose "Open with".
3. Pick Chrome, Edge, Firefox or Safari from the list and press OK.

**Answer**: Use "Open with" from the right-click menu to choose a browser; once the system remembers it, double-clicking will open the file in the browser from then on.
:::

:::quiz[🧠 Quiz 2-2]
**1. When saving an HTML file in Notepad, which combination of choices is correct?**
- [x] File name `index.html`, save as type "All files", encoding UTF-8
- [ ] File name `Home`, save as type "Text Documents", encoding ANSI
- [ ] File name `index.html.docx`, save as type "Word Document"

> Explanation: The file name must end in `.html`, the save as type must be "All files" so `.txt` is not added automatically, and the encoding must be UTF-8 for Chinese text to display correctly.

**2. After editing an HTML file and saving it, how do you make the browser show the latest version?**
- [x] Press `F5` or `Ctrl`+`R` in the browser to refresh
- [ ] Restart the computer
- [ ] Rename the file

> Explanation: Once the file is saved, refreshing the page makes the browser read the file again. Renaming the file changes its address; that is not a refresh.

**3. Why is it recommended to put the editor and browser windows side by side?**
- [x] Edit, save and refresh in one smooth flow, seeing the result immediately
- [ ] It makes the computer run faster
- [ ] You can only save a file when windows are side by side

> Explanation: Side-by-side windows are just for convenience, so you can compare the code with what is on screen straight away; this has nothing to do with performance or saving.
:::

## 2-3 Headings, paragraphs and comments: reading and writing tags

The heart of HTML is the **tag**. Most tags come in pairs: an opening tag `<p>`, the content, and a closing tag `</p>`; together the three are called an **element**. The closing tag has an extra slash `/`.

Tags can be wrapped inside one another; this is called **nesting**:

```html
<h1>Getting to know tags</h1>
<p>This is a <strong>very important</strong> paragraph.</p>
<!-- This line is a comment; the browser will not show it -->
```

- `<h1>...</h1>` is a main heading; `<p>...</p>` is a paragraph.
- `<strong>...</strong>` goes inside a paragraph and means "this text should be emphasised"; by default it shows in bold.
- `<!-- ... -->` is a **comment**, written only for the person reading the code; the browser ignores it. It is handy for temporarily disabling a piece of code or leaving yourself a note.

Many tags can also take **attributes**, written inside the opening tag in the form `name="value"`:

```html
<p lang="en" title="This hint appears when you hover over it">Hover over this text to see it.</p>
```

- `lang` states the language of this text; `title` is the little hint that appears when the mouse rests on the text.
- Attribute values are usually wrapped in **double quotes**; single quotes also work, but making a habit of double quotes is more consistent.

Some tags have no closing tag and wrap no content; these are called **empty elements**, such as `<meta charset="UTF-8">`, the line break `<br>` and the horizontal rule `<hr>`. An empty element needs only its opening tag.

For layout, indent wrapped tags to the right (for example by two spaces), lining up one level at a time. Browsers do not actually care about indentation or newlines, but it makes the code much easier for people to read.

:::tip[💡 Tip]
When writing a tag, type the opening and closing tags together first (`<p></p>`), then put the content in the middle — that way you are less likely to forget the closing tag. Comments can go above a tag, for example `<!-- Main heading -->`, so that when you come back later you get up to speed quickly.
:::

:::warning[⚠️ Common mistake]
Comments **cannot be nested**: `<!-- outer <!-- inner --> outer -->` makes the browser end the comment early and show garbage. Also, do not put `--` (two hyphens) inside a comment. HTML tag names are case-insensitive — `<P>` and `<p>` behave the same — but by convention the industry uses lowercase throughout.
:::

:::example[📝 Example 1: What will this HTML display?]
**Task**: When the browser opens the following `<body>` content, what appears on the screen?

```html
<h1>Shopping list</h1>
<p>Today I need to buy <strong>milk</strong> and eggs.</p>
<!-- Remember to bring a shopping bag -->
```

**Steps**:

1. `<h1>` shows the main heading "Shopping list".
2. `<p>` shows "Today I need to buy milk and eggs.", with "milk" (the part wrapped in `<strong>`) in bold.
3. `<!-- ... -->` is a comment and is not displayed.

**Answer**: The main heading "Shopping list", plus "Today I need to buy **milk** and eggs." ("milk" in bold); the comment does not appear.
:::

:::example[📝 Example 2: Finding the mistakes in tags]
**Task**: What is wrong with each of these three lines? (A) `<p>Hello<p>` (B) `＜h1＞Title＜/h1＞` (C) `<p>First paragraph</p></p>`

**Steps**:

1. In A, the second `<p>` is missing its slash; it should be the closing tag `</p>`.
2. In B, full-width angle brackets `＜＞` are used, and the browser will not treat them as tags.
3. In C there is an extra `</p>` with no matching opening tag.

**Answer**: A is missing the slash in its closing tag; B needs half-width `<` `>`; C has a surplus closing tag that should be deleted.
:::

:::quiz[🧠 Quiz 2-3]
**1. In HTML, which of these is a closing tag?**
- [x] `</p>`
- [ ] `<p>`
- [ ] `<!-- p -->`

> Explanation: A closing tag starts with `</`, such as `</p>`; `<p>` is an opening tag and `<!-- ... -->` is a comment.

**2. In `<p title="hint text">content</p>`, what is `title`?**
- [x] An attribute
- [ ] A tag
- [ ] A comment

> Explanation: Something written inside the opening tag in the form "name="value"" is an attribute; `title` is the attribute's name.

**3. How does the comment `<!-- this is not for readers -->` appear in the browser?**
- [x] It is not displayed at all
- [ ] It appears at the top of the page
- [ ] It appears in the tab title

> Explanation: Comments are only for the person writing the page; the browser ignores them, so they appear neither on the page nor on the tab.
:::

## 2-4 Where files go: folders, file names and relative positions

When a website has several pages, **the files should live in the same folder**, and the folder structure should be clear. For example:

```text
my-website/
├─ index.html
├─ about.html
├─ contact.html
├─ style.css
└─ images/
   ├─ profile.jpg
   └─ banner.png
```

- `index.html` is the home page, and the first file a visitor's browser opens when they come to your website.
- Other pages sit at the same level as the home page and link to each other with **relative paths**: to link from `index.html` to `about.html`, just write `about.html`.
- Images all go in the `images` folder; to refer to one from the home page, write `images/profile.jpg`.

Suggested rules for naming files and folders:

| Rule | Good example | Not recommended |
| --- | --- | --- |
| All lowercase English | `about.html` | `About.HTML` |
| Use hyphens instead of spaces | `my-first-page.html` | `my first page.html` |
| No Chinese or special symbols | `contact.html` | `聯絡我.html`, `page#1.html` |
| Extension matches the content | web page `.html`, stylesheet `.css`, image `.jpg`/`.png` | Naming an image `.html` |

Why be so fussy? Because servers and URLs are sensitive to case, spaces and Chinese characters. A space in a URL turns into `%20`, Chinese turns into a long string of gibberish, and on some servers a difference in case means a different file. Simple lowercase English and hyphens cause the fewest problems.

:::tip[💡 Tip]
Give every project its own folder and keep all its files inside it. To back it up or send it to someone, just zip the whole folder — the website travels complete, with no missing images.
:::

:::warning[⚠️ Common mistake]
Do not put images on your desktop or in your Downloads folder and point the web page at them from there. Once the folder is moved or sent to someone else, the image paths break and broken-image icons appear. Keep all assets inside the project folder.
:::

:::example[📝 Example 1: Writing the right relative paths]
**Task**: Using the folder structure above, how should `index.html` write the path to link to `about.html`, and the path to show `profile.jpg` inside the `images` folder?

**Steps**:

1. `about.html` and `index.html` are at the same level → write `about.html` directly.
2. `profile.jpg` is inside the `images` folder → write the folder name first, then the file name: `images/profile.jpg`.
3. Use the forward slash `/` in paths.

**Answer**: For `about.html`, write `about.html`; for the image, write `images/profile.jpg`.
:::

:::example[📝 Example 2: Why avoid spaces in file names?]
**Task**: Mei names a photo `my photo.jpg`, and the image does not show up on the page. What could be the reason?

**Steps**:

1. Spaces cannot appear directly in a URL; the browser turns a space into `%20`.
2. If the HTML says `my photo.jpg`, or the encoding does not match, the file may not be found.
3. Fix: rename the file to `my-photo.jpg` and update the HTML to `images/my-photo.jpg` as well.

**Answer**: A file name containing a space makes the path fail to match; rename it with a hyphen to `my-photo.jpg` and update the HTML to match.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is a website's home page file usually called?**
- [x] `index.html`
- [ ] `first.html`
- [ ] `main.txt`

> Explanation: Servers and browsers look for `index.html` by default as the folder's home page.

**2. Which of these file names best follows the book's advice?**
- [x] `my-first-page.html`
- [ ] `My First Page.html`
- [ ] `我的第一頁.html`

> Explanation: All lowercase, hyphens instead of spaces, and no Chinese or special symbols is the naming style that is friendliest to servers.

**3. What is a path such as `images/profile.jpg` called?**
- [x] A relative path
- [ ] An absolute path
- [ ] A comment

> Explanation: A path that starts from the current file's location and describes the position with folders and a file name is a relative path; only addresses starting with `https://...` are full URLs.
:::

:::try[🧪 Try it]
Save the skeleton from 2-1 as `template.html` inside your `my-website` folder. Copy it again and rename it `about.html`; change the `<title>` to "About me", the `<h1>` to "About me", and the `<p>` to a short introduction to yourself. Open both files in the browser and see how the tab titles and page content differ.
:::

:::challenge[🔥 Challenge]
Make a `hobbies.html`: the title is "My hobbies"; inside `<body>` use one `<h1>` saying "My three hobbies", then three `<p>` elements, one for each hobby, and add an HTML comment with today's date. When you are done, open it in the browser and right-click "View page source" to confirm that the comment is in the source but does not appear on the page.
:::

:::key[🔑 Key terms]
**HTML document**: a plain text file ending in `.html`, made up of tags. **DOCTYPE**: `<!DOCTYPE html>`, declaring the document is HTML5. **`<html>`**: the root element of the document, wrapping all its content. **`<head>`**: information for the browser and search engines, not shown on the page. **`<body>`**: all the visible content. **`<meta charset="UTF-8">`**: declares the text encoding. **`<title>`**: the page title shown on the tab and in search results. **Tag**: a marker in angle brackets, such as `<p>`. **Element**: opening tag + content + closing tag. **Attribute**: a "name="value"" written inside the opening tag, such as `lang="en"`. **Nesting**: tags inside other tags. **Comment**: `<!-- ... -->`, for people only; the browser ignores it. **Empty element**: an element with no closing tag, such as `<br>` or `<meta>`. **Relative path**: a file path starting from the current file's location, such as `images/profile.jpg`. **`index.html`**: the default file name for a home page.
:::

:::exam[🏆 Chapter 2 test]
**1. Which line declares that this is an HTML5 document?**
- [x] `<!DOCTYPE html>`
- [ ] `<html5>`
- [ ] `<meta charset="UTF-8">`

> Explanation: `<!DOCTYPE html>` is the HTML5 document type declaration; `<meta charset>` declares the encoding.

**2. Which pair of tags holds the content that is visible on the page?**
- [x] `<body>` and `</body>`
- [ ] `<head>` and `</head>`
- [ ] `<title>` and `</title>`

> Explanation: `<body>` is the page's content area; the contents of `<head>` and `<title>` do not show on the page.

**3. Where does the text inside `<title>` appear?**
- [x] On the browser tab and in search results
- [ ] At the top of the page content
- [ ] Next to images

> Explanation: `<title>` is the document's title, shown on the tab, in bookmarks and in search results; a heading on the page itself uses `<h1>`.

**4. Why write `<meta charset="UTF-8">` inside `<head>`?**
- [x] To tell the browser the file uses UTF-8 encoding, so Chinese text does not turn into gibberish
- [ ] To make the page look nicer
- [ ] To set the tab's icon

> Explanation: `charset` declares the text encoding; without it, or with the wrong value, Chinese may display as gibberish.

**5. What is the term for putting `<strong>` inside `<p>`?**
- [x] Nesting
- [ ] A comment
- [ ] An empty element

> Explanation: One tag wrapped inside another is a nested structure.

**6. Which one is a closing tag?**
- [x] `</h1>`
- [ ] `<h1>`
- [ ] `<!h1>`

> Explanation: A closing tag starts with `</`, for example `</h1>`.

**7. Which of these is a comment?**
- [x] `<!-- this is a note -->`
- [ ] `<p>this is a note</p>`
- [ ] `// this is a note`

> Explanation: HTML comments go between `<!--` and `-->`; `//` is not HTML comment syntax.

**8. Which attribute gives a `<p>` a hint that appears when the mouse hovers over it?**
- [x] `title`
- [ ] `lang`
- [ ] `charset`

> Explanation: The `title` attribute provides a hint; `lang` gives the language, and `charset` is used for the encoding declaration.

**9. To link from `index.html` to `about.html` in the same folder, what path should you write?**
- [x] `about.html`
- [ ] `../about.html`
- [ ] `https://about.html`

> Explanation: For a file in the same folder, just write its name; `../` means the folder one level up.

**10. Which of these file names is most suitable for a website?**
- [x] `contact-me.html`
- [ ] `Contact Me.html`
- [ ] `聯絡我.html`

> Explanation: Lowercase English with hyphens is the least error-prone; spaces and Chinese characters tend to get encoded in URLs and then fail to match.
:::
