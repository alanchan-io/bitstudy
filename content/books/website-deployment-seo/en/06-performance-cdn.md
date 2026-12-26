---
title: 'Speed, cache, and CDN'
order: 6
level: 3
minutes: 24
summary: 'Understand the three-tier caching of browsers, CDNs and servers, optimize images and fonts, and use Core Web Vitals and Lighthouse to identify bottlenecks.'
---

:::note[📌 Chapter Focus]
A second delay may result in the loss of a group of visitors, which may also affect search rankings. Speed ​​is not about showing off skills, but about removing unnecessary work.
:::

## 6-1 Caching levels: browser, CDN, and server

The same file may go through three layers of cache, the closer it is to the visitor, the faster:

```text
訪客瀏覽器  ──(未命中)──▶  CDN 邊緣節點  ──(未命中)──▶  源站伺服器
   Cache-Control                  s-maxage / CDN 設定        原始檔案
```

| Hierarchy | Control method | Suitable content |
| --- | --- | --- |
| Browser | `Cache-Control: public, max-age=31536000, immutable` | JS/CSS/images with mixed content |
| CDN | `s-maxage`, cache rules, purge | HTML, images, API read-only results |
| Server/Application | Memory cache, query cache | Expensive database computing |

**Cache-Busting **: Add content hash (such as `app.a1b2c3.js`) to the static file name. When the content changes, the file name will change accordingly, so you can safely set up a one-year cache. For HTML itself, set up a short cache or `no-cache` to ensure that updates can take effect immediately.

:::example[📝 Example 1：Design cache strategy]
**Question:** A blog has `app.css`, article HTML and user avatar. What cache should be set for each?

**Steps:**

1. `app.[hash].css`: one year immutable (the file name changes with the content).
2. Article HTML: Short TTL or `no-cache`, paired with CDN revalidation for instant updates.
3. Avatar: Set the medium and long cache based on the version number or URL parameters, and change the URL when changing the avatar.

**Answer:** Static resource long cache + file name versioning, HTML short cache to facilitate updates.
:::

:::example[📝 Example 2：Why do visitors still see old CSS after updating?]
**Question:** After the new colors were launched, some returning visitors still saw the old styles. What is the most likely cause?

**Steps:**

1. The browser or CDN still has a cache of the old CSS.
2. If the CSS file name is fixed (such as `/style.css`), the one-year cache will always hit the old file.
3. The solution is to hash the file name with content and purge CDN in an emergency.

**Answer:** Lack of Cache-Busting; file name and content should be hashed.
:::

:::try[🧪 Try It]
Use `curl -I` to check the `Cache-Control` of your website's JS/CSS/HTML and record whether you use versioning and long caching for static resources.
:::

:::key[🔑 Key Terms]
**CDN **: A globally distributed edge cache network that allows content to be served from nodes closest to visitors.** Cache-Control **: HTTP header that controls cache lifetime and behavior.** Cache-Busting **: Let the file URL change with the content to update the cache.
:::

:::quiz[🧠 Quick Quiz 6-1]
**1. Is `main.a1b2c3.js` with mixed content suitable for setting?**
- [ ] no-store
- [x] Long-term immutable cache
- [ ] Not cached
- [ ] Only saved for 1 second

> Explanation: Content changes mean file name changes, which can be safely cached for a long time.

**2. It is generally not recommended to cache HTML pages for one year because?**
- [ ] Too big
- [x] When content is updated, visitors will see the old version for a long time
- [ ] Cannot use HTTPS
- [ ] CDN does not support

> Explanation: HTML is updated frequently and should be cached or revalidated.

**3. What happens when CDN misses?**
- [ ] Directly reply 404
- [x] Return to the origin site to crawl and cache according to rules
- [ ] Automatically compress databases
- [ ] Re-register domain name

> Explanation: This is origin fetch.
:::

## 6-2 Images, fonts and Core Web Vitals

The largest items are usually images and fonts. The optimization sequence should be to compress them first:

| Techniques | Effects |
| --- | --- |
| Modern format WebP/AVIF | 30–60% smaller than JPEG/PNG at the same image quality |
| Responsive `srcset` | Mobile phones only download the appropriate size without wasting bandwidth |
| `loading="lazy"` | Delayed loading of images below the first screen |
| Correct `width`/`height` | Avoid layout shift (CLS) |
| Font `font-display: swap` + subsetting | Text is displayed first to reduce waiting and latin subset outflow |

Google's **Core Web Vitals** are three user experience metrics:

-**LCP** (Largest Contentful Paint): Maximum content (often main image or title) appearance time, target ≤ 2.5 seconds.
-**INP** (Interaction to Next Paint): Interaction response delay, target ≤ 200 ms.
-**CLS** (Cumulative Layout Shift): layout jumps during loading, target ≤ 0.1.

:::example[📝 Example 1：Improve homepage LCP]
**Question:** Lighthouse displays LCP in 4.8 seconds, and the largest element is a 3MB above-the-fold banner PNG. List specific improvements.

**Steps:**

1. Convert to WebP/AVIF and compress appropriately (often down to 200–400KB).
2. Provide `srcset` according to the device, and make sure the first screen image is not set to lazy.
3. Pair CDN with `fetchpriority="high"` to allow browsers to download first.

**Answer:** By thumbnailing the image first, changing the format, and using a CDN, you can usually compress the LCP to within 2.5 seconds.
:::

:::example[📝 Example 2：Eliminate CLS layout jitter]
**Question:** The height of the image before loading is 0. After loading, the text below is pushed down, and the CLS exceeds the standard. How to fix it?

**Steps:**

1. In `<img>` explicitly write `width` and `height` or set `aspect-ratio`.
2. The displacement caused by font loading can use `font-display: swap` as a fallback font of similar size.
3. Fixed space is reserved for advertising or embed blocks.

**Answer:** Reserve space for dynamic resources to prevent layout from jumping during loading.
:::

:::try[🧪 Try It]
Use Lighthouse to test the homepage once, record LCP/INP/CLS and the largest image file; compress the largest image first and retest.
:::

:::key[🔑 Key Terms]
**Core Web Vitals **: Three core metrics that measure loading, interaction and visual stability.** LCP **: Maximum content draw time.** CLS **: Cumulative layout displacement.
:::

:::quiz[🧠 Quick Quiz 6-2]
**1. What does LCP primarily measure?**
- [x] The time it takes for the largest content element to appear
- [ ] Number of DNS queries
- [ ] button rounded corners
- [ ] Image resolution limit

> Explanation: Reflects the speed at which users see the main content.

**2. What does CLS mean?**
- [ ] Mouse movement distance
- [x] Unexpected displacement of screen elements during loading
- [ ] CPU temperature
- [ ] word count

> Explanation: Reserved space for images and embeddings can be greatly improved.

**3. Which attribute is commonly used for delayed loading of images below the fold?**
- [x] loading="lazy"
- [ ] loading="now"
- [ ] defer="img"
- [ ] async="src"

> Explanation: `loading="lazy"` Let the browser download only when it is close to the visible area.
:::

## 6-3 Find performance bottlenecks with Lighthouse

**Lighthouse** (Chrome DevTools or CLI) gives you performance, accessibility, best practices, and SEO scores, and lists Opportunities and Diagnostics.

Recommended measurement method:

1. **Test both mobile and desktop versions **: Most visitors are on mobile phones, and mobile versions are usually slower and more critical.
2. **Test in throttling mode **: Simulate real 4G and CPU to avoid being blinded by the high-speed environment of the machine.
3. **Run at least three times and take the median **: A single result is greatly affected by background programs.
4. **Change one item at a time and retest **: Confirm that each optimization really works.

```bash
npx lighthouse https://example.com --only-categories=performance,seo,accessibility   --preset=desktop --output=html --output-path=./lh-report.html
```

:::tip[💡 Tip]
The score is just a convenient meter for tracking, not the end point. What you should really look at is "Which resource blocks the first rendering", "Which image is the LCP element" and "Is there any unused JS"? It is more effective to deal with each item one by one than chasing scores.
:::

:::example[📝 Example 1：Read the Lighthouse report]
**Question:** The report points out "Remove unused JavaScript 180KB" and "Serve images in next-gen formats". Which one should be done first?

**Steps:**

1. Sorted by impact on LCP/total bytes.
2. If JS that is not used on the first screen blocks rendering, split it first/delay loading; at the same time, convert the large image to WebP/AVIF.
3. Each time one item is changed, the test is retested, and changes in LCP and total downloads are recorded.

**Answer:** Prioritize resources that block rendering and have the largest volume, and verify them with measurements.
:::

:::example[📝 Example 2：Avoid being misled by native scores]
**Question:** The developers used high-speed fiber optics and a top-end CPU to achieve a score of 100, but mobile phone users complained of slowness after it went online. What went wrong?

**Steps:**

1. Mobile version and network/CPU throttling are not enabled.
2. The development machine cache is already hot and does not emulate real 4G.
3. The mobile version throttling mode and the median of multiple measurements should be used as the basis.

**Answer:** Switch to mobile defaults + throttling + multiple measurements to get closer to real users.
:::

:::try[🧪 Try It]
Run the mobile version of Lighthouse on your website, write down LCP/INP/CLS, maximum opportunities, and choose one improvement before retesting for comparison.
:::

:::key[🔑 Key Terms]
**Lighthouse **: Tool for automating reviews of performance, SEO, accessibility, and best practices.** Throttling **: Simulates slower networks and CPUs to approximate real devices.** Opportunities **: Specific suggestions for improvements listed in Lighthouse.
:::

:::quiz[🧠 Quick Quiz 6-3]
**1. When measuring website performance, why should you look at the mobile version?**
- [ ] Mobile phone screen is smaller
- [x] Most visitors use mobile phones and have limited hardware/network access
- [ ] Desktop does not support HTTPS
- [ ] There is no cache on the phone

> Explanation: The mobile version is usually the most conservative and closest to the real benchmark.

**2. How should Lighthouse scores be interpreted?**
- [ ] The higher it is, the less need to change it.
- [x] As a basis for tracking, we still need to look at specific bottlenecks and real user indicators.
- [ ] Only one test is enough
- [ ] Not about SEO

> Explanation: The score is the gauge, the specific diagnosis is the action list.

**3. Why is it recommended to take the median of three measurements?**
- [ ] Make your score higher
- [x] Reduce fluctuations caused by background programs and caches
- [ ] Bypass throttling
- [ ] Increase the number of report pages

> Explanation: The noise in a single measurement is large and the median is relatively stable.
:::

:::challenge[🔥 Challenge]
Make a performance optimization report for your website: record the before and after Lighthouse mobile version scores, LCP/INP/CLS, cache strategy, image and font optimization, and the verification results of each change.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Lighthouse / PageSpeed Insights | Performance, SEO, accessibility health check | Free | Must be tested before and after going online |
| Squoosh / Sharp | Image compression and format conversion | Free | Integrated construction process |
| WebPageTest | Multi-site and waterfall analysis | Free/Paid | In-depth network diagnostics |
| Chrome DevTools Network | View every request and cache | Built-in | Daily debugging |
:::

:::exam[🏆 Chapter Exam：Chapter 6]
**1. What is the main value of CDN?**
- [ ] Rewrite HTML
- [x] Cache content to edge nodes close to visitors
- [ ] Admin password
- [ ] Compressed hard drive

> Explanation: Reduce network distance and origin site load.

**2. What is the main benefit of adding content hash (app.a1b2.js) to the file name?**
- [ ] Nice font
- [x] The cache can be set securely and updates take effect immediately
- [ ] No HTTPS
- [ ] Automatic backup

> Explanation: The URL changes when the content changes, bypassing the old cache.

**3. What are the advantages of WebP/AVIF compared to traditional PNG/JPEG?**
- [ ] Unlimited resolution
- [x] Smaller file size with the same image quality
- [ ] cannot be compressed
- [ ] Only supports desktop computers

> Explanation: Modern encodings drastically save image bytes.

**4. Not included in Core Web Vitals?**
- [ ] LCP
- [ ] INP
- [ ] CLS
- [x] DNS TTL

> Explanation: The three items are LCP, INP, and CLS.

**5. Which indicator does the `width` and `height` properties mainly improve?**
- [x] CLS (layout shift)
- [ ] TLS version
- [ ] MX records
- [ ] Cookie size

> Explanation: Reserve space to prevent images from crowding the layout when loading.

**6. Should the main image on the first screen be set to `loading="lazy"`?**
- [ ] Yes, the sooner the better
- [x] No, it will delay LCP
- [ ] Only when using HTTPS
- [ ] Not related to LCP

> Explanation: Key images on the first screen should be loaded first, and lazy images should be loaded on the off-fold screen.

**7. What is the effect of font `font-display: swap`?**
- [x] Display the backup font first to avoid leaving text blank for a long time
- [ ] Compress pictures
- [ ] Disable caching
- [ ] Automatically convert to HTTPS

> Explanation: Improve text visibility speed at the expense of possible brief font switching.

**8. Lighthouse's "no JavaScript" suggestions usually point to?**
- [x] Remove or delay loading of unused code to reduce downloading and parsing
- [ ] Add JS file
- [ ] Turn off CSP
- [ ] Change browser

> Explanation: Less JS improves downloading, parsing and INP.

**9. Does `Cache-Control: immutable` apply to?**
- [ ] HTML that changes every time
- [x] Content-hash-named static resources
- [ ] Login API
- [ ] Database

> Explanation: Immutable is suitable only if the content never changes in place.

**10. What is the correct process for performance tuning?**
- [ ] Change ten items at a time based on your feelings
- [x] Measure → Find the biggest bottleneck → Improve individual items → Retest
- [ ] Just look at the score
- [ ] Go online directly in case of unexpected events

> Explanation: Only measurement-oriented iteration can confirm the effect.
:::
