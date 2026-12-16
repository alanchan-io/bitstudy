---
title: Web Scraping Basics
order: 6
level: 3
minutes: 24
summary: 'Read HTML structure, extract public data with BeautifulSoup and CSS selectors, and follow robots.txt and copyright rules.'
---

:::note[📌 Chapter overview]
A lot of data only ever appears on web pages, with no API on offer. In this chapter you will learn to read HTML, find elements with the browser's developer tools, pull data down with `BeautifulSoup` and CSS selectors, save it as CSV, and understand the rules you should follow — `robots.txt`, rate limits and copyright. `beautifulsoup4` is an external package, so first install it with Thonny → Tools → Manage packages.
:::

## 6-1 HTML structure and developer tools

**HTML** uses layers of tags to describe the content of a web page. Tags can carry **attributes**, and have an opening and a closing tag:

```html
<!DOCTYPE html>
<html lang="zh-Hant">
  <head>
    <title>Library example</title>
  </head>
  <body>
    <h1 class="page-title">My Library</h1>
    <ul class="books">
      <li class="book"><a href="/books/python-intro/">Python Basics</a></li>
      <li class="book"><a href="/books/python-advanced/">Python Advanced</a></li>
    </ul>
  </body>
</html>
```

| Tag | Purpose |
| --- | --- |
| `<html>`, `<head>`, `<body>` | The skeleton of the page |
| `<h1>`–`<h6>` | Headings |
| `<p>` | Paragraph |
| `<a href="...">` | Hyperlink |
| `<ul>`, `<li>` | Bulleted list |
| `<table>`, `<tr>`, `<th>`, `<td>` | Table, row, header cell, data cell |
| `<div>`, `<span>` | Containers for grouping things |
| `class`, `id` | Marks on an element that make it easy to select |

**Developer tools** are the most important tool for finding data:

1. Open the page in a browser and press `F12` (or right-click → "Inspect").
2. Use the arrow in the top-left corner ("Select an element") to click on the data on the page.
3. In the Elements panel you see the HTML of that element: the tag, the `class`, the `id` and the text.

With `class` and `id` you can target elements precisely: for example `.book` means every element with `class="book"`, and `#main` means the single one with `id="main"`.

:::tip[💡 Tip]
In the Elements panel, right-click an element → Copy → Copy selector and the browser will generate a CSS selector for you. Keep it if it works; if it is unwieldy, simplify it yourself.
:::

:::warning[⚠️ Common mistake]
"View page source" shows the HTML the server sent at the start; the Elements panel shows the result after JavaScript has run. The two can be different (section 6-4 explains this).
:::

:::example[📝 Example 1: Read an HTML fragment]
**Task**: Look at the HTML below and answer: how many links (`<a>`) does this document have? What is the text of the first link?

```html
<ul class="books">
  <li class="book"><a href="/b/1">Python Basics</a></li>
  <li class="book"><a href="/b/2">Python Advanced</a></li>
  <li class="book"><a href="/b/3">Database Basics</a></li>
</ul>
```

**Steps**:

1. Count how many times `<a` appears: 3.
2. The content of the first `<a>` sits between its opening and closing tags: `Python Basics`.

**Answer**: There are 3 links; the text of the first link is "Python Basics".
:::

:::example[📝 Example 2: Write a selector]
**Task**: To select "all the `class="book"` items in the `list`" in the HTML above, how could you write the CSS selector?

**Steps**:

1. The outer element is `<ul class="books">`, so select `.books`.
2. The items inside are `li.book`.
3. Put them together: `.books .book` or `ul.books > li.book`.

**Answer**: `.books .book` (or `ul.books > li.book`).
:::

:::quiz[🧠 Quiz 6-1]
**1. In HTML, what is the `<a>` in `<a href="/b/1">Python Basics</a>`?**
- [x] A hyperlink tag
- [ ] A paragraph tag
- [ ] A table tag

**2. What can you see in the Elements panel of the developer tools (F12)?**
- [x] The current element structure of the page
- [ ] Only the JavaScript source code
- [ ] The server's username and password

**3. What does the CSS selector `.books .book` mean?**
- [x] All elements with class book inside the element with class books
- [ ] An element that has both classes at the same time
- [ ] The one element whose id is books
:::

## 6-2 BeautifulSoup and CSS selectors

`BeautifulSoup` parses a piece of HTML into an object you can search. Before you use it, install `beautifulsoup4` in Thonny's "Tools → Manage packages"; when importing, write `from bs4 import BeautifulSoup`:

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python Basics</a></li>
  <li class="book"><a href="/b/2">Python Advanced</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")

for link in soup.select("ul.books li a"):
    print(link.get_text(strip=True), link.get("href"))
```

A few commonly used methods:

| Syntax | Meaning |
| --- | --- |
| `BeautifulSoup(html, "html.parser")` | Parse HTML (with the built-in parser) |
| `soup.select("CSS selector")` | Find all matching elements with a CSS selector; returns a list |
| `soup.select_one("selector")` | Find the first matching element |
| `soup.find_all("li")` | Find every `<li>` tag |
| `tag.get_text(strip=True)` | Get the text inside an element (stripping extra whitespace) |
| `tag.get("href")` | Get an attribute value; returns `None` if the attribute is not there |

```python
from bs4 import BeautifulSoup

html = """
<ul class="books">
  <li class="book"><a href="/b/1">Python Basics</a></li>
  <li class="book"><a href="/b/2">Python Advanced</a></li>
</ul>
"""

soup = BeautifulSoup(html, "html.parser")
first = soup.select_one("li.book a")
print(first.get_text(strip=True))   # Python Basics
print(first["href"])                # /b/1 (same as first.get("href"))
```

The usual flow when writing a scraper is: **find the tag and class that hold the data with devtools → write the selector with `select` → pull out the fields with `get_text` and `get` → check the result against the page**.

:::tip[💡 Tip]
If you are not sure a selector is right, first `print(len(soup.select("...")))` inside the loop; if the number is off, try writing it another way.
:::

:::warning[⚠️ Common mistake]
If `soup.select()` comes back with an empty list, check first: did the page really download HTML (see the example in 6-3), did you spell the class name correctly, and is the capitalisation the same?
:::

:::example[📝 Example 1: Pull the text and URL of every link]
**Task**: Use `BeautifulSoup` to extract the text and `href` of every `<a>` from the HTML below.

```html
<nav>
  <a href="/">Home</a>
  <a href="/books/">Library</a>
  <a href="/search/">Search</a>
</nav>
```

**Steps**:

1. Parse the HTML.
2. Get all the links with `soup.select("nav a")`.
3. Print `link.get_text(strip=True)` and `link.get("href")`.

**Answer**:

```python
from bs4 import BeautifulSoup

html = '<nav><a href="/">Home</a><a href="/books/">Library</a><a href="/search/">Search</a></nav>'
soup = BeautifulSoup(html, "html.parser")

for link in soup.select("nav a"):
    print(link.get_text(strip=True), link.get("href"))
```
:::

:::example[📝 Example 2: Take only elements with a class]
**Task**: From the HTML, take the numbers inside every `<span class="price">` and add them up.

**Steps**:

1. Find all the prices with `soup.select("span.price")`.
2. Convert the text from `get_text(strip=True)` with `float()` and add it up.
3. Use `try / except` to catch the cases that are not numbers.

**Answer**:

```python
from bs4 import BeautifulSoup

html = '<div><span class="price">120</span><span class="price">45.5</span></div>'
soup = BeautifulSoup(html, "html.parser")

total = 0.0
for span in soup.select("span.price"):
    text = span.get_text(strip=True)
    try:
        total += float(text)
    except ValueError:
        print("Not a number:", text)

print("Total:", total)
```
:::

:::quiz[🧠 Quiz 6-2]
**1. What does `soup.select("li.book a")` return?**
- [x] A list of all the elements that match this CSS selector
- [ ] Only the first matching element
- [ ] An image

**2. What does `tag.get("href")` return when the element has no `href` attribute?**
- [x] `None`
- [ ] An empty string
- [ ] The program raises an error

**3. Which statement gets the text inside an element and strips the whitespace at both ends?**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text.strip`
- [ ] `tag.get_text(True)`
:::

## 6-3 Extracting tables and saving them as CSV

A data table on a web page is usually a `<table>` wrapping `<tr>` (rows) and `<td>` (cells). Walk through each row with `BeautifulSoup`, pull out the text, and hand it to the `csv` module from the previous chapter to save:

```python
import csv
from pathlib import Path
from bs4 import BeautifulSoup

html = """
<table id="scores">
  <tr><th>Name</th><th>Score</th></tr>
  <tr><td>Mei</td><td>88</td></tr>
  <tr><td>Ming</td><td>92</td></tr>
</table>
"""

soup = BeautifulSoup(html, "html.parser")
table = soup.select_one("table#scores")

rows = []
for tr in table.select("tr"):
    cells = [td.get_text(strip=True) for td in tr.find_all(["th", "td"])]
    rows.append(cells)

header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```

When actually scraping a page, first download the HTML with `urllib`, then hand it to BeautifulSoup:

```python
import urllib.request
from bs4 import BeautifulSoup

url = "https://example.com/page"
req = urllib.request.Request(url, headers={"User-Agent": "bitstudy-demo/1.0"})
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode("utf-8")

soup = BeautifulSoup(html, "html.parser")
print(len(soup.select("table tr")), "rows")
```

Save the result as CSV:

```python
import csv
from pathlib import Path

records = [
    {"Name": "Mei", "Score": "88"},
    {"Name": "Ming", "Score": "92"},
]

out = Path(__file__).parent / "output" / "scores.csv"
out.parent.mkdir(exist_ok=True)
with out.open("w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=["Name", "Score"])
    writer.writeheader()
    writer.writerows(records)

print("Wrote:", out.name)
```

:::tip[💡 Tip]
Not every `<tr>` starts with a heading (`<th>`). Some tables use `<td>` for the heading too, so `print` the first two rows to look at the structure before deciding how to split it.
:::

:::warning[⚠️ Common mistake]
`zip(header, row)` silently truncates when the column counts do not match. After scraping, check that every row has the same length, or just print them out and compare.
:::

:::example[📝 Example 1: Turn an HTML table into a list of dictionaries]
**Task**: Turn the table below into the format `[{"Name": ..., "Quantity": ...}, ...]`.

```html
<table><tr><th>Name</th><th>Quantity</th></tr>
<tr><td>Pen</td><td>3</td></tr><tr><td>Book</td><td>5</td></tr></table>
```

**Steps**:

1. Walk through each row with `soup.select("tr")`.
2. Pull each row's text into a list: `[td.get_text(strip=True) for td in tr.find_all(["th", "td"])]`.
3. Treat the first row as the header, and turn the rest into dictionaries with `dict(zip(header, row))`.

**Answer**:

```python
from bs4 import BeautifulSoup

html = "<table><tr><th>Name</th><th>Quantity</th></tr><tr><td>Pen</td><td>3</td></tr><tr><td>Book</td><td>5</td></tr></table>"
soup = BeautifulSoup(html, "html.parser")

rows = [[c.get_text(strip=True) for c in tr.find_all(["th", "td"])] for tr in soup.select("tr")]
header, data = rows[0], rows[1:]
records = [dict(zip(header, row)) for row in data]
print(records)
```
:::

:::example[📝 Example 2: Add up the numbers in a table]
**Task**: Add up the "Quantity" column from the previous question.

**Steps**:

1. Use `sum(int(r["Quantity"]) for r in records)`.
2. Print the result.

**Answer**:

```python
records = [{"Name": "Pen", "Quantity": "3"}, {"Name": "Book", "Quantity": "5"}]
total = sum(int(r["Quantity"]) for r in records)
print("Total quantity:", total)
```
:::

:::quiz[🧠 Quiz 6-3]
**1. Which HTML tag marks a "row" in a table?**
- [x] `<tr>`
- [ ] `<td>`
- [ ] `<table>`

**2. What is the most convenient way to turn one row of an HTML table into a "column name → value" dictionary?**
- [x] `dict(zip(header, row))`
- [ ] `list(header + row)`
- [ ] `header.get(row)`

**3. After `urllib` fetches the HTML, why do you need `.decode("utf-8")`?**
- [x] To turn the response bytes into text
- [ ] To save the text to a file
- [ ] To encrypt it
:::

## 6-4 Static and dynamic pages, robots.txt and good manners

**Static pages**: the HTML the server sends already contains all the content, so `urllib` + `BeautifulSoup` can read it.
**Dynamic pages** (for example content that only loads with JavaScript): the HTML `urllib` receives is an empty shell, and the real data only appears after the browser runs the JavaScript. In that case, either look for the site's API, or use a browser automation tool (Playwright, Selenium) — that is a more advanced topic.

**Before scraping, look at robots.txt.** Websites use `/robots.txt` to state which paths robots may fetch:

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/page"))
```

Other rules to follow:

- **Rate limiting**: add `time.sleep(1)` between pages; do not knock someone else's website over.
- **Identify yourself**: say clearly in the `User-Agent` who you are (for example `bitstudy-demo/1.0`).
- **Respect copyright**: only scrape public data you are allowed to use; do not republish what you scrape.
- **Follow the site's terms**: read the terms of use first; some sites explicitly forbid automated scraping.

:::tip[💡 Tip]
If the website offers an API (search for "site name + API"), prefer the API: the data is cleaner, it is faster, and it is usually the officially allowed way.
:::

:::warning[⚠️ Common mistake]
If you cannot find the data you want in the HTML downloaded by `urllib`, it is not necessarily a bug in your code — the page may be dynamic, or the site may be blocking you. First use the browser's "View page source" to check whether the data is in the original HTML.
:::

:::example[📝 Example 1: Tell whether a page is static or dynamic]
**Task**: The HTML downloaded by `urllib` contains `<div id="app"></div>` and almost nothing else, but the browser shows a table. What kind of page is this?

**Steps**:

1. The raw HTML has only an empty container and no data.
2. The data is produced after the browser runs JavaScript.
3. So it is a dynamic page.

**Answer**: A dynamic page. You can look for its API, or use a browser automation tool.
:::

:::example[📝 Example 2: Use robotparser to check whether a page may be fetched]
**Task**: Suppose `robots.txt` says `User-agent: *` and `Disallow: /private/`. Use `RobotFileParser` to check whether `/private/report` may be fetched.

**Steps**:

1. Use `RobotFileParser` to set the robots.txt URL and call `read()`.
2. Call `rp.can_fetch("bitstudy-demo", "https://example.com/private/report")`.

**Answer**:

```python
from urllib.robotparser import RobotFileParser

rp = RobotFileParser()
rp.set_url("https://example.com/robots.txt")
rp.read()
print(rp.can_fetch("bitstudy-demo", "https://example.com/private/report"))  # False
```
:::

:::try[🧪 Try it]
On your own computer, use BeautifulSoup to parse a stretch of page source (for example, copy some HTML from the browser's "View page source"), find all the headings and links in it with `select`, and print their text.
:::

:::challenge[🔥 Challenge]
Write a `scrape_table.py`: use `urllib` to fetch a public static HTML page (for example a table on Wikipedia), extract one of its tables with BeautifulSoup, turn it into a list of dictionaries and write it to `output/table.csv`. Remember to set Python's User-Agent, and add `time.sleep(1)` between iterations.
:::

:::key[🔑 Key terms]
**HTML**: the language that describes a page's content with tags. **Tag, attribute**: for example `<a href="...">`. **Developer tools (DevTools)**: the inspector you open in the browser with F12. **CSS selector**: the syntax that targets elements by `class`, `id` or tag hierarchy. **`BeautifulSoup`**: a package that parses HTML. **`select` / `select_one`**: find elements with CSS selectors. **`get_text`**: get the text inside an element. **Static / dynamic page**: the content is in the raw HTML, or only appears after JavaScript runs. **`robots.txt`**: the file where a website declares what robots may fetch. **`RobotFileParser`**: the standard library class that reads robots.txt and decides whether a fetch is allowed.
:::

:::quiz[🧠 Quiz 6-4]
**1. The HTML downloaded with `urllib` does not contain the data you want, but the browser shows it. What is the most likely reason?**
- [x] It is a dynamic page, and the data is produced by JavaScript
- [ ] The network is broken
- [ ] Python does not support HTML

**2. What is `robots.txt` for?**
- [x] Telling robots which paths they may fetch
- [ ] Storing the website's passwords
- [ ] Showing the website's RSS

**3. When writing a web scraper, which practice is more polite?**
- [x] `time.sleep(1)` between pages, and saying who you are in the User-Agent
- [ ] Fetching a thousand pages a second
- [ ] Hiding your identity
:::

:::exam[🏆 Chapter 6 test]
**1. What is the HTML `<a>` tag for?**
- [x] A hyperlink
- [ ] A paragraph
- [ ] An image

**2. What does pressing `F12` in the browser open?**
- [x] The developer tools
- [ ] The downloads manager
- [ ] The bookmarks bar

**3. What does `soup.select("p.note")` select?**
- [x] All `<p>` elements with `class="note"`
- [ ] The first `<p>` element
- [ ] All `<note>` tags

**4. Which statement gets an element's text and strips the whitespace at both ends?**
- [x] `tag.get_text(strip=True)`
- [ ] `tag.text()`
- [ ] `tag.value()`

**5. In an HTML table, which tag marks one data cell?**
- [x] `<td>`
- [ ] `<tr>`
- [ ] `<table>`

**6. What is `dict(zip(header, row))` used for?**
- [x] Combining the header row and the data row into one dictionary
- [ ] Adding two lists together
- [ ] Turning a dictionary into JSON

**7. Which package do you install for BeautifulSoup?**
- [x] `beautifulsoup4`
- [ ] `bs4-parser`
- [ ] `html-selector`

**8. What does `urllib` give you when it fetches a page?**
- [x] Bytes, which you have to decode into text before parsing
- [ ] A BeautifulSoup object directly
- [ ] An Excel file

**9. Which of these is NOT good manners in web scraping?**
- [x] Slowing down the server's responses — it isn't yours anyway
- [ ] Identifying yourself in the User-Agent
- [ ] Respecting robots.txt

**10. Which of the following tells you whether a page is allowed to be fetched by robots?**
- [x] `can_fetch` on `RobotFileParser`
- [ ] Saving the page as a PDF
- [ ] Looking at the website's view count
:::
