---
title: 'Technical SEO: sitemaps, robots, and structured data'
order: 8
level: 3
minutes: 24
summary: 'Correctly generate sitemap.xml and robots.txt, handle canonical URLs, multi-language hreflang and 404, and add JSON-LD and Open Graph.'
---

:::note[📌 Chapter Focus]
After the content is prepared, technical settings determine whether search engines can successfully read your website. These files usually only need to be created once, but can save debugging time in the long term.
:::

## 8-1 sitemap.xml and robots.txt

**sitemap.xml** is a list of important URLs in the site, helping crawlers to discover pages faster (especially deep or new content):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/works/case-a/</loc>
    <lastmod>2026-12-26</lastmod>
  </url>
</urlset>
```

List only URLs that **post back 200, are canonical, and allow indexing **; submit to Search Console and point at `robots.txt`: `Sitemap: https://example.com/sitemap.xml`.

**robots.txt** tells the crawler which paths should not be crawled (such as `/admin/`, `/api/`), but it is a "polite request", not access control; sensitive data must be protected by verification and permissions, not robots.txt alone.

:::example[📝 Example 1：Compose robots.txt]
**Question:** A website has public articles, `/admin/` backend and `/api/feedback` endpoints. Write an appropriate robots.txt.

**Steps:**

1. `User-agent: *` allows scraping public paths.
2. `Disallow: /admin/`, `Disallow: /api/`.
3. Plus `Sitemap: https://example.com/sitemap.xml`.

**Answer:** 

```text
User-agent: *
Disallow: /admin/
Disallow: /api/
Sitemap: https://example.com/sitemap.xml
```
:::

:::example[📝 Example 2：Avoid common sitemap mistakes]
**Question:** What happens if someone puts all 301 redirect pages, 404 pages, and `noindex` pages into sitemap.xml?

**Steps:**

1. Wasted crawl budget and caused Search Console to report numerous exclusion errors.
2. It may confuse crawlers as to which pages are legitimate.
3. Only keep 200, canonical, and indexable URLs.

**Answer:** The sitemap should be automatically filtered by the build process to contain only healthy pages.
:::

:::try[🧪 Try It]
Generate `sitemap.xml` and `robots.txt` for your site, submit the sitemap to Search Console and observe the status.
:::

:::key[🔑 Key Terms]
**sitemap.xml **: An XML file that lists the indexable URLs of your site.** robots.txt **: Fetching rule file for crawlers.** Crawling budget **: Search engines have limited crawling resources.
:::

:::quiz[🧠 Quick Quiz 8-1]
**1. What is the Disallow of robots.txt?**
- [ ] Access control (security protection)
- [x] Crawl suggestions for compliance crawlers, not permission control
- [ ] HTTPS settings
- [ ] DNS records

> Explanation: Malicious crawlers can ignore it, and smart paths must be protected by verification.

**2. What kind of URL should sitemap.xml contain?**
- [ ] All 404 pages
- [x] 200. Formal and indexable pages
- [ ] Administrator login page
- [ ] 301 redirect page

> Explanation: Save your crawl budget by keeping your list clean.

**3. What is the statement in robots.txt that points to sitemap?**
- [x] Sitemap: https://example.com/sitemap.xml
- [ ] MAP: ...
- [ ] INDEX: ...
- [ ] Allow: sitemap

> Explanation: Provides an absolute URL as `Sitemap:`.
:::

## 8-2 Canonical URLs, multilingual hreflangs and 404s

**Canonical URL **: When similar content has multiple URLs (including parameters, http/https, www/non-www), use `<link rel="canonical" href="https://example.com/...">` to indicate the representative page, and use 301 to unify the external URL.

**Multi-language hreflang **: If the same page has Traditional Chinese/Simplified Chinese/English versions, mark each other to allow search engines to display the correct version to users of the correct language:

```html
<link rel="alternate" hreflang="zh-Hant" href="https://example.com/zh-hant/about/">
<link rel="alternate" hreflang="en" href="https://example.com/en/about/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/about/">
```

`hreflang` must be **two-way equivalent** (A refers to B, and B also refers to A), and each version is marked as its own canonical to avoid being judged as duplicate content.

**404 and 410 **: Pages that do not exist will return 404 (permanently removed and available 410). Do not return all 200 "not found" soft 404s, otherwise search engines will mistakenly think that they are all valid pages.

:::example[📝 Example 1：Design multi-language hreflang]
**Question:** A page has trilingual versions of `/zh-hant/about/`, `/zh-hans/about/`, and `/en/about/`. How to mark it?

**Steps:**

1. Each of the three pages lists links to all three versions of `hreflang` (including itself).
2. The language code uses BCP 47 (such as `zh-Hant`, `zh-Hans`, `en`).
3. Add `x-default` to point to the default page when the language is not matched.

**Answer:** The three pages annotated each other bidirectionally, and each set itself as canonical.
:::

:::example[📝 Example 2：Diagnostic software 404]
**Question:** Enter `/no-such-page`, which does not exist, but HTTP 200 is returned and "page not found" is displayed. What's the impact?

**Steps:**

1. Search engines may include a large number of incorrect URLs as valid pages.
2. Wasted crawl budget and lowered overall quality signal.
3. The 404 status code should be returned correctly, and links back to the homepage and search should be provided on the page.

**Answer:** Fix 404 to true and check with crawler regularly.
:::

:::try[🧪 Try It]
Check whether the HTTP status code of the non-existent path on your website is 404, and confirm whether the hreflang and canonical of each language page are consistent in both directions.
:::

:::key[🔑 Key Terms]
**Canonical URL **: A preferred URL that represents a group of similar pages.** hreflang **: Attributes that mark different language/regional versions of the same content.** Soft 404 **: Returns 200 but displays an error setting of content not found.
:::

:::quiz[🧠 Quick Quiz 8-2]
**1. What is the function of `rel="canonical"`?**
- [ ] Force HTTPS
- [x] Specify representative URLs for similar/duplicate content
- [ ] Set up DNS
- [ ] Compress pictures

> Explanation: Concentrate weight on the preferred URL.

**2. What is the most important requirement for hreflang annotation?**
- [ ] Mark only one page
- [x] Two-way equivalence and mutual reference between related language versions
- [ ] Fill in whatever you want
- [ ] Must use IP

> Explanation: One-way labels are ignored.

**3. The page that does not exist returns 200 + "not found", also known as?**
- [ ] Hard 404
- [x] Soft 404
- [ ] 301
- [ ] HSTS

> Explanation: Should be changed to a true 404 status code.
:::

## 8-3 JSON-LD structured data and Open Graph

**Structured data (JSON-LD)** Use standard vocabulary (Schema.org) to tell the search engine "This is an article/a book/FAQ" and have the opportunity to obtain a rich summary (rich result):

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Book",
  "name": "資料庫入門：表格、查詢與設計",
  "author": { "@type": "Person", "name": "Alan Chan" },
  "inLanguage": "zh-Hant"
}
</script>
```

**Open Graph (OG)** controls the title, description and thumbnail when sharing to social software:

```html
<meta property="og:title" content="資料庫入門：表格、查詢與設計">
<meta property="og:description" content="10 章循序學會資料庫設計">
<meta property="og:image" content="https://example.com/covers/db.png">
<meta property="og:type" content="article">
```

:::tip[💡 Tip]
JSON-LD content must be consistent with the actual visible content on the page; marking non-existent data in order to grab rich snippets may violate search engine specifications. Use Rich Results Test to verify the syntax after going online.
:::

:::example[📝 Example 1：Add Open Graph to the article]
**Question:** When an article is shared to the community, only the URL is displayed without a thumbnail. What meta tags should be added?

**Steps:**

1. `og:title`, `og:description`, `og:image` (absolute URL).
2. `og:type=article`, `og:url` (regular website).
3. Verify that the image is publicly crawlable and of a suitable size (1200×630 is a common recommendation).

**Answer:** Complete the above OG tag and verify the cache using community debugging tools.
:::

:::example[📝 Example 2：Added Book structured data]
**Question:** How should an e-book page want search engines to understand the title, author and language?

**Steps:**

1. Added JSON-LD for `@type: Book` in `<head>`.
2. Fill in `name`, `author`, `inLanguage` consistent with the page.
3. Use Rich Results Test to verify that there are no syntax errors.

**Answer:** As in the example in this section, use the Book type from Schema.org.
:::

:::try[🧪 Try It]
Add an Open Graph tag and a set of JSON-LD to an article on your website, and verify it with the community-shared debugging tool and Rich Results Test.
:::

:::key[🔑 Key Terms]
**JSON-LD **: Structured data placed in `<script type="application/ld+json">` in JSON format.** Schema.org **: A universal vocabulary for structured data.** Open Graph **: Meta protocol that controls social sharing preview cards.
:::

:::quiz[🧠 Quick Quiz 8-3]
**1. Where is JSON-LD usually placed on the page?**
- [ ] CSS file
- [x] `<head>` or `<body>` of `<script type="application/ld+json">`
- [ ] robots.txt
- [ ] Image ALT

> Explanation: Embed with script tag without affecting the visual image.

**2. Open Graph main control?**
- [ ] DNS resolution
- [x] Title, description and thumbnail for social sharing
- [ ] TLS version
- [ ] database index

> Explanation: Allow links to display full previews on messaging and social platforms.

**3. What should the content of structured data be?**
- [x] Consistent with visible content on the page
- [ ] Try to write information that does not exist to get a summary
- [ ] Full of keywords
- [ ] Encryption

> Explanation: Inconsistencies may violate the specification and result in rejection.
:::

:::challenge[🔥 Challenge]
Complete a technical SEO package for your website: sitemap.xml, robots.txt, canonical, multi-language hreflang, 404 handling, Open Graph and at least one set of JSON-LD, and list validation tools and expected results.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Google Search Console | Submit sitemap, view index and errors | Free | Essential |
| Rich Results Test | Validate JSON-LD | Free | Structured data before going online |
| Facebook Sharing Debugger | Check Open Graph Preview | Free | Social Sharing Acceptance |
| Screaming Frog | Check the whole site canonical／404 | Free quota | Regular health checkup |
:::

:::exam[🏆 Chapter Exam：Chapter 8]
**1. What are the main functions of sitemap.xml?**
- [ ] encrypted website
- [x] Help search engines discover the page
- [ ] Set up TLS
- [ ] generate thumbnails

> Explanation: Provides an inventory of indexable URLs.

**2. Can robots.txt protect `/admin/` from being hacked?**
- [ ] Okay, completely enough
- [x] No, it is just a suggestion for compliance crawlers
- [ ] Only valid on HTTPS
- [ ] Only valid on mobile phones

> Explanation: Access control must rely on authentication and authorization.

**3. Canonical link rel=canonical used?**
- [ ] Set home page
- [x] Preferred URLs for handling duplicate/similar content
- [ ] Speed up CDN
- [ ] Setting 404

> Explanation: Concentrate weight and avoid dilution with duplicate content.

**4. How to set up multi-language hreflang?**
- [ ] Mark only one side
- [x] All versions annotate each other bidirectionally
- [ ] Determine by IP
- [ ] Put in robots.txt

> Explanation: One-way will be considered invalid.

**5. What does "Soft 404" mean?**
- [ ] 404 page design is very soft
- [x] It returns 200 but shows that the content cannot be found.
- [ ] 404 redirect to homepage
- [ ] 301 Permanent redirection

> Explanation: A true 404 status code should be returned.

**6. Where do the vocabulary used by JSON-LD come from?**
- [x] Schema.org
- [ ] CSS Variables
- [ ] DNS RFC
- [ ] Git

> Explanation: Schema.org is a universal vocabulary for structured data.

**7. Open Graph's `og:image` recommended?**
- [ ] relative path
- [x] Publicly accessible absolute URL
- [ ] Local file path
- [ ] data URI

> Explanation: The social crawler needs to be able to download the image from outside.

**8. What are the common platforms for submitting sitemaps?**
- [x] Google Search Console
- [ ] dig
- [ ] WHOIS
- [ ] SSL Labs

> Explanation: Search Console allows you to view inclusion status and errors.

**9. Is it possible that the structure and data annotation are inconsistent with the page content?**
- [ ] Extra points
- [x] Ignored or punished as misleading
- [ ] automatic correction
- [ ] Accelerate LCP

> Explanation: Should faithfully reflect visible content.

**10. What is the meaning of `<lastmod>` in sitemap?**
- [x] Last modified time reminder
- [ ] Expiration time
- [ ] TLS validity period
- [ ] Cache seconds

> Explanation: To help the crawler determine whether it needs to be re-crawled, the true value should be filled in.
:::
