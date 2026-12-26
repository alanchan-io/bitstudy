---
title: 'Pre-launch planning: goals, audience and structure'
order: 1
level: 2
minutes: 20
summary: 'First think clearly about who the website should serve and what content should be included, and then decide on technology selection and launch checklist.'
---

:::note[📌 Chapter Focus]
Many people only find out after finishing the page that "they don't know where to put it, what the domain name is, and who will maintain it after it goes online." Thirty minutes of planning before going online can save thirty hours of rework after going online.
:::

## 1-1 First think about what problem the website wants to solve

Before building your first button, answer four questions:

| Question | Sample Answer |
| --- | --- |
| Who is this website for? | Potential clients who want to see me for side leaf design |
| What are they here to accomplish? | View the works, learn about the fees, and send us an email |
| What does success look like? | Receive 3 valid inquiry letters every month |
| How much maintenance am I willing to invest? | Update the work once a month, no backend writing |

The goals will directly determine the architecture: the portfolio only needs static pages; member login requires servers and databases; e-commerce also requires cash flow, inventory and regulations. Choose the **simplest solution** that can achieve your goals first, rather than starting with the most complex framework.

:::example[📝 Example 1：Reverse function from target]
**Question:** A Ming wants to build a "personal resume + portfolio" website, with the goal of allowing employers to quickly contact him. Should there be member login, message board and real-time chat?

**Steps:**

1. Employers only need to view static content and a contact method.
2. Logging in and chatting increase maintenance, security and personal data risks, but do not increase the goal achievement rate.
3. Just make a small number of selected works + clear the contact form/email address.

**Answer:** No; the simplest static website + contact portal is most suitable for the purpose.
:::

:::example[📝 Example 2：Define measurable success metrics]
**Question:** Is "making the website beautiful" a good goal? How to rewrite it?

**Steps:**

1. Subjective description cannot be verified whether it is achieved.
2. Change to observable metrics, such as "at least 2 contact via form per month within three months of launch" or "Lighthouse performance ≥ 90".
3. Indicators can also in turn determine whether to add analytics tools.

**Answer:** Rewrite it into specific, measurable goals and choose features accordingly.
:::

:::try[🧪 Try It]
Write down your website goals in five lines: audience, core mission, success metrics, maintenance frequency, and budget cap.
:::

:::key[🔑 Key Terms]
**Goal-oriented planning **: First determine the specific results the website wants to achieve, and then work backwards on functions and technologies.** Minimum Viable Website (MVP)**: The most streamlined version that meets your core goals.** Feature creep **: The continuous addition of unnecessary features, leading to increased costs and risks.
:::

:::quiz[🧠 Quick Quiz 1-1]
**1. What should you check first before deciding on the website structure?**
- [ ] Which framework is the most popular?
- [x] Goals, Audiences, and Actions to be Accomplished
- [ ] Server brand
- [ ] Font licensing

> Explanation: Demand determines technology, not the other way around.

**2. Which portfolio website is usually best suited?**
- [ ] First build a complete e-commerce backend
- [x] Static page + contact portal
- [ ] Self-built instant chat
- [ ] Blockchain login

> Explanation: Simple static websites are low cost, fast, and easy to maintain.

**3. Which of the following is a more measurable goal?**
- [ ] Make it more beautiful
- [x] At least 2 form inquiries per month
- [ ] as fast as possible
- [ ] look professional

> Explanation: Only observable indicators can verify the effectiveness.
:::

## 1-2 Information Architecture and Site Map

**Information Architecture (IA)** determines what pages are and how they are connected to each other. First draw the site map, then write the HTML:

```text
/
├─ /about/          關於我
├─ /works/          作品集
│  ├─ /works/case-a/
│  └─ /works/case-b/
├─ /articles/       文章
└─ /contact/        聯絡
```

Three practical principles:

1. **One URL corresponds to one topic **: It is easy to maintain and is also conducive to search engine inclusion.
2. **Less than three clicks **: Important content should not be buried in deep menus.
3. **The URL is readable and stable **: Use `/works/case-a/` instead of `/?p=123`; try not to change the URL after going online, and set up a 301 redirect if it is changed.

:::example[📝 Example 1：Design a small sitemap]
**Question:** A small coffee shop wants to build a website: menu, store location, business hours, and reservation information. Draw the page structure and URL.

**Steps:**

1. Home `/` Highlights and business hours summary.
2. `/menu/`, `/location/`, and `/reserve/` are independent.
3. If the menu is frequently updated, consider generating `/menu/` from a data file to avoid changing HTML.

**Answer:** Four clear pages are linked to each other by the navigation bar, and a summary is provided on the home page.
:::

:::example[📝 Example 2：Avoid website earthquakes]
**Question:** What are the consequences of changing `/works/case-a` to `/portfolio/project-1` three months after going online?

**Steps:**

1. Existing bookmarks, external links, and search results are all invalid (404).
2. Search engines need to crawl again, and rankings and traffic may decline.
3. If it must be changed, a 301 permanent redirect should be set up from the old address to the new address.

**Answer:** The URL should be kept stable; be sure to configure 301 if it must be changed.
:::

:::try[🧪 Try It]
Draw a sitemap of your website on paper or in a tool (no more than 8 main pages) and label the main action buttons for each page.
:::

:::key[🔑 Key Terms]
**Information Architecture **: The organization, naming, and navigation structure of website content.** Sitemap **: A diagram that presents the relationships between pages in a tree or process.** 301 Redirect **: A status code that tells browsers and search engines that "the URL has been permanently moved."
:::

:::quiz[🧠 Quick Quiz 1-2]
**1. Is "reachable within three clicks" mainly an optimization?**
- [ ] font size
- [x] Ease of finding information and user experience
- [ ] database index
- [ ] Image compression

> Explanation: Shortening browsing paths can reduce visitor abandonment rates.

**2. Why is it not recommended to change the URL at will after going online?**
- [ ] HTML will become larger
- [x] Old links and search inclusions will become invalid
- [ ] Cannot use HTTPS
- [ ] DNS will automatically expire

> Explanation: It needs to be remedied by 301 redirection, and the ranking may be temporarily affected.

**3. What are the advantages of human-readable URL `/about/` over `/?id=3`?**
- [x] Easier to understand and share, also beneficial to SEO
- [ ] Must be faster
- [ ] No server required
- [ ] Can automatically back up

> Explanation: URLs with clear semantics are friendlier to both humans and crawlers.
:::

## 1-3 Technology Selection and Go-Live Checklist

Technology selection only needs to correspond to three levels:

| Type | Suitable | Common Tools |
| --- | --- | --- |
| Pure static HTML/CSS/JS | Portfolio, documents, blog | Handwritten HTML, Astro, Hugo, MKDocs |
| Static + API / Serverless | Requires forms, messages, lightweight dynamics | Cloudflare Workers, Netlify Functions, Vercel |
| Complete server/VPS | Requires long-term connection, self-built database, special environment | Linux+Nginx+Node/Python/PostgreSQL |

Prepare a Basic checklist before going online:**Domain name and DNS, hosting account, HTTPS certificate, build instructions, environment variables, backup and rollback methods, analysis and monitoring **. Write all the settings into a file and you will be able to save your website after half a year.

:::tip[💡 Tip]
First choose a "platform that can be deployed with one command and has free quota" to complete the first online launch, and then migrate as the traffic grows. A perfect architecture has zero value if it never comes online.
:::

:::example[📝 Example 1：Select the technology level for the scenario]
**Question:** A technical note site updated once a month, with full-text search, but no membership system. Which tier should I choose?

**Steps:**

1. Fixed content, no server operation required → Pure static is most suitable.
2. Full-text search can generate index files during construction and query on the browser side, with zero back-end cost.
3. Deploy to static hosting + automated CI, fast and secure.

**Answer:** Pure static website generator (such as Astro/Hugo) + static hosting.
:::

:::example[📝 Example 2：Make a minimum online list]
**Question:** When deploying a personal website for the first time, what are at least five things you should confirm first?

**Steps:**

1. ① The domain name can be resolved to the hosting location.
2. ② HTTPS is valid and automatically renewed.
3. ③ The construction and deployment process can be reproduced (Git push goes online).
4. ④ There are source code backup and rollback methods.
5. ⑤ Basic monitoring or availability notification.

**Answer:** Domain name, HTTPS, reproducible deployment, backup and rollback, and monitoring, all five are indispensable.
:::

:::try[🧪 Try It]
Write down the technology choices and reasons for your website, and create a go-live checklist of at least eight items.
:::

:::key[🔑 Key Terms]
**Static website **: It is composed of HTML/CSS/JS files and does not require real-time server operation.** Serverless functions **: event-triggered, on-demand backend code.** Go-live Checklist **: A standard procedure for verifying each item before deployment.
:::

:::quiz[🧠 Quick Quiz 1-3]
**1. A personal portfolio with only fixed content, which one is most suitable?**
- [ ] Self-built computer room
- [x] Pure static website + static hosting
- [ ] Decentralized microservices
- [ ] Blockchain database

> Explanation: The static solution is low cost, fast, and has a small attack surface.

**2. What is the main value of "deploy with one command or push"?**
- [ ] More fonts
- [x] Reproducible, reducing human operating errors
- [ ] Make domain names cheaper
- [ ] Automatically write articles

> Explanation: Automated processes are repeatable and easy to roll back.

**3. Which item in the online list is most easily overlooked but is crucial?**
- [x] Backup and rollback methods
- [ ] burger menu color
- [ ] Year at end of page
- [ ] button rounded corners

> Explanation: Whether you can quickly return to a usable version when something goes wrong depends on preparation in advance.
:::

:::challenge[🔥 Challenge]
Write a one-page launch plan for your own website: goals and audience, site map, comparison of three technical solutions and reasons for selection, launch checklist, and maintenance schedule after three months.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| draw.io / Mermaid | Draw website map and process | Free | Planning stage |
| Astro / Hugo | Static website generator | Open source and free | Content-based website |
| GitHub / GitLab | Version control and deployment triggering | Free quota | Reproducible process |
| Lighthouse | Pre-launch quality inspection | Free | Performance and accessibility |
:::

:::exam[🏆 Chapter Exam：Chapter 1]
**1. What is the first step in website planning?**
- [ ] Choose a server operating system
- [x] Clarify goals and audience
- [ ] Register a domain name
- [ ] Buy SSL certificate

> Explanation: Demand precedes technology selection.

**2. Information architecture mainly deals with?**
- [x] Page organization and navigation relationships
- [ ] Image compression rate
- [ ] password hash
- [ ] DNS TTL

> Explanation: Decide which pages to have and how to connect them.

**3. Is it most likely necessary to modify the existing URL after going online?**
- [x] 301 Permanent redirection
- [ ] Raise TTL
- [ ] Turn off HTTPS
- [ ] Re-register domain name

> Explanation: 301 directs traffic and ranking signals from the old site to the new site.

**4. What are the advantages of static websites over full servers?**
- [ ] fast
- [ ] Low maintenance cost
- [ ] Small attack surface
- [x] Naturally suitable for real-time multi-person collaborative editing

> Explanation: Instant writing requires backend and storage services.

**5. What does MVP mean?**
- [ ] The most expensive version
- [x] Minimum viable version that achieves core goals
- [ ] Only home page
- [ ] Unexpected launch

> Explanation: Deliver core value first and then iterate.

**6. What does "functional creep" mean?**
- [x] The more features are added, the more they deviate from the core goal.
- [ ] Button is too narrow
- [ ] Too much traffic
- [ ] Too many fonts

> Explanation: It is easy to increase costs and risks, so you need to exercise restraint.

**7. What is the main purpose of the three-click principle?**
- [x] Let users find important content quickly
- [ ] Limit the number of images
- [ ] Reduce DNS queries
- [ ] Speed up compilation

> Explanation: Reduce browsing depth and improve usability.

**8. Why should deployment settings be written to a file?**
- [x] So that you or your colleagues can reappear and save you half a year later
- [ ] Increase file size
- [ ] Replace backup
- [ ] Make SEO better

> Explanation: Documentation is part of maintainability and disaster recovery.

**9. If the form function does not require a database, is it available?**
- [x] Static hosting + serverless function/third-party form service
- [ ]  necessarily self-built computer room
- [ ]  FTP upload
- [ ] DNSTXT

> Explanation: For lightweight dynamic requirements, you can use Functions or CDN to host form services.

**10. What metrics should a website have for success?**
- [ ] subjective but loud
- [x] Specific and measurable
- [ ] The more blurry the better
- [ ] Change once a day

> Explanation: It can be measured to determine whether it is worth continuing to invest.
:::
