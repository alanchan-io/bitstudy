---
title: 'Search Engine Primer: Getting Your Content Found'
order: 7
level: 3
minutes: 22
summary: 'Understand the basic logic of crawling, indexing and ranking, correctly match the title, description, title hierarchy and internal links, and pay attention to content quality.'
---

:::note[📌 Chapter Focus]
Being online does not mean being found. Search engine optimization (SEO) is not keyword stacking, but a basic project that “allows crawlers to understand and satisfy readers.”
:::

## 7-1 Basic logic of crawlers, indexing and ranking

Search engines generally do three things:

| Stages | What to do | How you can help |
| --- | --- | --- |
| Crawling | Visiting pages along links | Provide clear internal links and sitemaps |
| Indexing | Parse and store in a queryable database | Does not block crawlers and avoid duplicate/thin content |
| Ranking | Sort by hundreds of signals such as relevance and authority | Write content that truly answers search intent |

Key concepts:**Being indexed is the prerequisite for ranking **. You can first use `site:example.com` or Search Console's "Web Page Index Coverage" to confirm whether the page is indexed; if it is not indexed, then check `robots.txt`, noindex tag, 404 or the content is too thin.

:::example[📝 Example 1：The diagnostic page was not found]
**Question:** Newly published articles cannot be found. What are the possible reasons? How to investigate in an organized manner?

**Steps:**

1. First confirm whether `site:example.com/文章網址` is included.
2. Check whether `robots.txt` is blocked by mistake, whether there is `<meta name="robots" content="noindex">` on the page, and whether 200 is returned.
3. Make sure the homepage and related articles have links pointing to it, and submit the sitemap to Search Console.

**Answer:** Sort in the order of "Crawlable → Indexable → Linked → Valuable Content".
:::

:::example[📝 Example 2：Avoid duplicate content dilution]
**Question:** What are the risks if the same article appears on `/post/1`, `/post/1?utm_source=fb`, and `/post/1?print=1` at the same time?

**Steps:**

1. The search engine may disperse the inclusion and weight, or select an undesirable URL to represent.
2. iparams create a large number of approximate URLs and waste crawling budget.
3. The preferred URL should be specified as `rel=canonical` and have the tracking parameter version point to it.

**Answer:** Use canonical links to concentrate authority on a single representative URL.
:::

:::try[🧪 Try It]
Use `site:你的網域` to check whether the three pages have been indexed, and view the index coverage report in Search Console.
:::

:::key[🔑 Key Terms]
**Crawling **: Search engines read pages along links.** Index **: Organize page content into a searchable database.** Rank **: Display order based on relevance, quality, and authority.** Crawling budget **: The number of pages that a search engine is willing to crawl within a certain period of time.
:::

:::quiz[🧠 Quick Quiz 7-1]
**1. What is usually the first prerequisite for SEO?**
- [ ] Buy keyword advertising
- [x] Make the page crawlable and included in the index
- [ ] stacked keywords
- [ ] Close sitemap

> Explanation: It is impossible to rank naturally without being indexed.

**2. `site:example.com` is mainly used for inspection?**
- [ ] SSL level
- [x] Which pages in this domain have been indexed by search engines
- [ ] DNS TTL
- [ ] Hosting costs

> Explanation: An easy way to quickly check the status of your index.

**3. What should be used when a large number of URL parameters result in the same content?**
- [ ] noindex all
- [x] rel=canonical specifies the preferred URL
- [ ] Turn off HTTPS
- [ ] add ads

> Explanation: Canonical links focus weight on representative pages.
:::

## 7-2 title, description and title hierarchy

**`<title>`** is the blue title of the search results, and it is also an important element that affects clicks and relevance: it is unique per page, about 50–60 words, put the core words in front and add the brand.**`<meta name="description">`** Although it may not directly affect rankings, it often acts as a summary to affect click-through rate.

```html
<title>資料庫入門：表格、查詢與設計 | 位元書房</title>
<meta name="description" content="從資料表、主鍵到 SQL 查詢與正規化，10 章循序學會資料庫設計，附範例與練習。">
```

Use **a `<h1>`** in the main text to express the page theme, and then use `<h2>` and `<h3>` to break it down layer by layer. Don't jump around with title tags just for the sake of font size. This also helps search engines and screen readers understand the structure.

:::example[📝 Example 1：Rewrite page title]
**Question:** The `<title>` of an article is the "Home Page", and the content is actually "Teaching on Deployment of Django to VPS". How to rewrite?

**Steps:**

1. Change to `Django 部署到 VPS 教學：從 Nginx 到 HTTPS | 站長筆記`.
2. The core search terms are placed first, the brand is placed last, and the length is about 50–60 words.
3. The title of each page must be unique to avoid calling the entire site "Home Page".

**Answer:** Put the descriptive core topic in the front of the title and attach the brand.
:::

:::example[📝 Example 2：Check title hierarchy]
**Question:** A certain page jumps directly from `<h1>` to `<h4>`, using only `<h2>` to make the words smaller. What's the problem?

**Steps:**

1. Broken document outlines make it difficult for crawlers and screen readers to understand the hierarchy.
2. Mixing style and semantics can easily cause confusion in future revisions.
3. h1→h2→h3 should be used according to the content hierarchy, and the font size is left to CSS.

**Answer:** Use heading tags in semantic order and visual size is controlled by CSS.
:::

:::try[🧪 Try It]
Check the `<title>`, `<meta description>` and title classes for five pages on your site, note duplicate or overly long items and correct them.
:::

:::key[🔑 Key Terms]
**`<title>`**: Page title, displayed in search results and browser pagination.** meta description **: Page summary suggestions, affecting click intention.** Title level **: The semantic outline formed by h1~h6.
:::

:::quiz[🧠 Quick Quiz 7-2]
**1. What is the best practice regarding `<title>`?**
- [ ] Use the same title throughout the site
- [x] Unique on each page, core words first, about 50–60 words
- [ ] The longer the better
- [ ] No need to write

> Explanation: Unique and descriptive titles help relevancy and click-through rates.

**2. How many `<h1>` should a page usually have?**
- [ ] The more the better
- [x] One, representing the only topic of this page
- [ ] zero
- [ ] ten

> Explanation: h1 represents the main title of the page, and h2/h3 are used as subsections below it.

**3. What is the main impact of meta description?**
- [ ] Server CPU
- [x] Search result snippets and click-through rates
- [ ] DNS resolution
- [ ] Image compression

> Explanation: Although it may not be a direct factor in ranking, it affects whether users click in.
:::

## 7-3 Content quality, internal links and credibility

Modern search algorithms focus on **whether a page actually answers the search intent **. Instead of heaping keywords, why not do:

-**Original and complete **: Gives the steps, examples and common mistakes that readers really need.
-**Clear structure **: summary, sections, tables, code and FAQ, easy to read for both humans and crawlers.
-**Internal links **: Use descriptive anchor text to link related articles to each other to help crawlers discover the page and convey context.
-**Credibility (E-E-A-T)**: Experience, expertise, authority and trustworthiness - identify author, date updated, source and review information.

:::warning[⚠️ Common Mistake]
Generating a large number of empty and repetitive "AI-generated articles" or buying backlinks from unknown sources in order to increase traffic may be effective in the short term, but in the long term they are easily devalued by the algorithm. Content quality and real value are the foundation for sustainability.
:::

:::example[📝 Example 1：Improve internal links]
**Question:** In a "DNS Settings" article, it says "click here" everywhere to link to other pages. How to improve it?

**Steps:**

1. Change the anchor text to a phrase that describes the target content, such as "See HTTPS Certificate Settings".
2. Only link to pages that are truly relevant and avoid being filled with irrelevant links.
3. Make sure the link is valid 200 and uses relative/absolute consistent format within the site.

**Answer:** Use descriptive anchor text to link to related articles, taking into account both readers and crawlers.
:::

:::example[📝 Example 2：Improve credibility of signals]
**Question:** How should a technical teaching article demonstrate E-E-A-T?

**Steps:**

1. Clearly indicate the author, reviewers, and last updated date.
2. The code has actually been executed, and reproducible steps and version applicability are given.
3. Cite official documentation sources and disclose AI-assisted situations (if applicable).

**Answer:** Build trust with verifiable expertise, source transparency, and updated records.
:::

:::try[🧪 Try It]
Pick an old article, add three descriptive internal links, update at least one outdated information, and add the author and update date.
:::

:::key[🔑 Key Terms]
**Internal links **: Links between pages within the site to help discover and convey context.** Anchor text **: Link clickable text that should describe the target content.** E-E-A-T **: A quality assessment framework for Experience, Expertise, Authoritativeness, and Trustworthiness.
:::

:::quiz[🧠 Quick Quiz 7-3]
**1. What is the better anchor text?**
- [ ] Click here
- [ ] More
- [x] See "HTTPS and Security Headers"
- [ ] button

> Explanation: Anchor text that describes your target content is more informative for both readers and search engines.

**2. The first E in E-E-A-T?**
- [ ] Experiment
- [x] Experience
- [ ] Email
- [ ] Encrypt

> Explanation: Personal practice and real experience are important signals that the content is credible.

**3. What is the possible result of generating a large number of empty duplicate articles?**
- [ ] The ranking will definitely rise
- [x] May be devalued as low-value content
- [ ] Automatic backup
- [ ] Speed ​​up DNS

> Explanation: Search engines value originality and problem-solving.
:::

:::challenge[🔥 Challenge]
Do a basic SEO check for your website: list five pages of title/description, h1 and title hierarchy, internal links, content originality and credibility information, and write down the top ten corrections.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Google Search Console | Official information on indexing, querying and ranking | Free | Essential |
| Screaming Frog SEO Spider | Crawl your own website to check title/link | Free quota/paid | Medium and large sites |
| Lighthouse SEO Category | Basic SEO and Accessibility Check | Free | Pre-launch Health Check |
| Ahrefs / Semrush | Keyword and Backlink Research | Paid | Advanced Content Strategy |
:::

:::exam[🏆 Chapter Exam：Chapter 7]
**1. What is the core goal of SEO?**
- [ ] deceive search engines
- [x] Let valuable content be found by target readers
- [ ] Increase the number of servers
- [ ] Close cache

> Explanation: Discoverability based on reader value.

**2. How do crawlers mainly discover new pages?**
- [x] Links and sitemaps
- [ ] FTP upload
- [ ] DNS cache
- [ ] Cookies

> Explanation: Internal links and sitemaps are the main entry points.

**3. Being indexed represents?**
- [ ] Ranked first
- [x] The page has been indexed by search engines.
- [ ] HTTPS enabled
- [ ] Traffic exceeded 1,000

> Explanation: Inclusion is a prerequisite for ranking, but it does not guarantee ranking.

**4. Per page title suggestions?**
- [ ] exactly the same
- [x] Unique and descriptive page topic
- [ ] Full of keywords
- [ ] Not available

> Explanation: Balance uniqueness with readability.

**5. What is the main expression of title tags (h1–h6)?**
- [ ] font size
- [x] content semantic level
- [ ] Picture format
- [ ] cache time

> Explanation: Visual styling should be the responsibility of CSS.

**6. What is the main impact of meta description?**
- [ ] Directly determine the number one ranking
- [x] Search result snippets and click-through rates
- [ ] TLS version
- [ ] database index

> Explanation: Writing well increases your chances of clicking through.

**7. Which of the following internal links is more appropriate?**
- [ ] Click here
- [ ] Read more
- [x] DNS record complete setting tutorial
- [ ] Eye-catching

> Explanation: Descriptive anchor text conveys the target content.

**8. What does the T in E-E-A-T stand for?**
- [ ] Time
- [x] Trustworthiness
- [ ] Table
- [ ] Token

> Explanation: Credibility includes source transparency, author information, and accuracy.

**9. What are the risks of buying a lot of low-quality backlinks?**
- [ ] Accelerate CDN
- [x] May be found guilty of ranking manipulation and punished
- [ ] Automatic renewal
- [ ] Improve CLS

> Explanation: Quality of connections is far more important than quantity.

**10. What is a simple query to confirm whether a page is included?**
- [x] site:your domain/page path
- [ ] ping your domain
- [ ] nslookup
- [ ] curl -X DELETE

> Explanation: `site:` can view pages indexed by search engines.
:::
