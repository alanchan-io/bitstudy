---
title: 'Traffic analysis and availability monitoring'
order: 9
level: 3
minutes: 22
summary: 'Understand the collection and query data of Search Console, choose privacy-friendly analysis tools, and set up online status alerts.'
---

:::note[📌 Chapter Focus]
Going online is not the end: whether you have been found, whether there has been a crash, and which page is the most popular should all be answered based on data, not feelings.
:::

## 9-1 Search Console: Coverage, Query & Performance

**Google Search Console (GSC)** is the most authoritative free source of information for website owners. After verifying the domain, you can see:

| Report | What to answer |
| --- | --- |
| Index coverage/web page index | Which pages are included, which are excluded and why |
| Search results (Query/Page) | What words did the user use to find which page, exposure and clicks |
| Core web experience | LCP/INP/CLS on-site data of real users |
| Problem and security notifications | Alerts for manual operations, malware, broken links, etc. |

When interpreting, remember:**High exposure and low clicks** often mean that the title/description is not attractive enough or does not match the intention;** it is exposed but not included **, go back and check robots/noindex/content quality.

:::example[📝 Example 1：Find the first article that should be optimized from GSC]
**Question:** An article has 10,000 impressions, a CTR of 0.4%, and an average ranking of 8th. What to do first?

**Steps:**

1. High exposure means that search engines have included and considered it relevant, and the problem is on the click or ranking margins.
2. First check whether the title/description clearly answers the search intent and whether it is too long.
3. Improve titles and content depth, and watch rankings and click-through rates change.

**Answer:** Prioritize rewriting the title/description and content, and then follow up for two to four weeks.
:::

:::example[📝 Example 2：Handle index exclusion reasons]
**Question:** GSC shows that most pages are excluded due to "blocked by robots.txt". How to fix it?

**Steps:**

1. Check whether `robots.txt` is written by mistake as `Disallow: /`.
2. After correction, verify with the robots.txt test tool and resubmit the sitemap.
3. Request re-indexing and wait for the crawler to re-crawl.

**Answer:** Fix robots.txt and require re-indexing, rather than just changing the page content.
:::

:::try[🧪 Try It]
Verify your domain to Search Console, submit a sitemap, and record the number of included pages, top three query terms, and average click-through rate within a week.
:::

:::key[🔑 Key Terms]
**Search Console **: Official report on website indexing and search performance provided by Google.** Impressions **: The number of times the page appears in search results.** Click-through rate (CTR)**: Number of clicks divided by number of impressions.
:::

:::quiz[🧠 Quick Quiz 9-1]
**1. What is the main information provided by Search Console?**
- [ ] Server CPU temperature
- [x] Index status, search queries, and core experience
- [ ] Hard drive serial number
- [ ] bank account

> Explanation: It's the official source of search performance and health data.

**2. High exposure but extremely low click-through rate, usually check first?**
- [ ] DNS TTL
- [x] Are the title and description consistent with the intent?
- [ ] TLS cipher suite
- [ ] Picture format

> Explanation: An unappealing summary or mismatched intent will drive down clicks.

**3. What should I do when GSC displays "Blocked by robots.txt"?**
- [ ] Write more articles
- [x] Fix robots.txt and request reindexing
- [ ] Change domain name
- [ ] Turn off HTTPS

> Explanation: It must be unblocked before it can be crawled.
:::

## 9-2 Privacy-friendly analysis and indicator interpretation

Traditional analytics tools often rely on cookies and cross-site tracking, and need to deal with consent banners and personal data regulations.**Privacy-friendly analytics** (such as Plausible, Umami, Matomo's own) mostly do not set cookies and do not track cross-site behavior, but can still provide core indicators:

| Indicators | Meaning |
| --- | --- |
| Number of visitors/views | How many people came and how many pages they viewed |
| Popular pages | What content is actually used |
| Traffic source | Search, social, direct input or external link |
| Conversion events | Key actions such as form submission, downloading, registration, etc. |

Interpretation principles:**Look at trends rather than single-day numbers **,** Look at both absolute numbers and proportions **,** Connect indicators back to targets** (such as the number of monthly form inquiries), to avoid falling into the vanity indicator of "increased traffic but no inquiries".

:::example[📝 Example 1：Select analysis tools]
**Question:** A personal portfolio does not want to put a cookie consent banner and does not need advertising and remarketing. Which tool should I choose?

**Steps:**

1. Choose lightweight analytics that do not set cookies or cross-site tracking (such as Plausible/Umami).
2. You can obtain page views, sources and popular pages, and simplify personal information compliance.
3. If you need complete event analysis, you can build Matomo yourself and retain the data.

**Answer:** Privacy-friendly, cookie-free lightweight analytics are best suited.
:::

:::example[📝 Example 2：Interpreting traffic and conversions]
**Question:** The number of pageviews has tripled this month, but the number of form inquiries has remained the same. The possible interpretation?

**Steps:**

1. The traffic may come from the wrong source (e.g. crawlers or social hits that are not relevant to the target audience).
2. The contact form entry is not obvious or the process is broken.
3. You should also check sources, top pages, and form events, not just total pageviews.

**Answer:** Connect metrics back to goals to check source quality and conversion paths.
:::

:::try[🧪 Try It]
Add a set of privacy-friendly analytics to the website, set a key conversion event (such as form submission), and record the source and popular pages for a week.
:::

:::key[🔑 Key Terms]
**Privacy-friendly analysis **: A statistical method that does not rely on cross-site cookie tracking.** Conversion events **: Records of actions that are meaningful to the site's goals.** Vanity Metrics **: Numbers that look good but do not correspond to actual goals.
:::

:::quiz[🧠 Quick Quiz 9-2]
**1. What are the main advantages of cookieless analytics tools?**
- [ ] More information
- [x] Simplify consent and data compliance and make tracking less intrusive
- [ ] Must be free
- [ ] Automatically write articles

> Explanation: Replace individual cross-site tracking with aggregated statistics.

**2. The number of views increases but the inquiries remain unchanged. What is the correct attitude?**
- [ ] Assume the website is successful
- [x] Check whether the traffic source and conversion path are aligned with the target
- [ ] Turn off analysis
- [ ] Change domain name

> Explanation: Quality and target conversion need to be looked at at the same time.

**3. Which of the following is a conversion event?**
- [ ] Page title length
- [x] Form sent successfully
- [ ] DNS TTL
- [ ] SSL issuer

> Explanation: Conversion events correspond to specific actions that the website wants to occur.
:::

## 9-3 Uptime monitoring and alerting

Website crashes are often discovered not by oneself, but through messages from friends. Set up automated availability monitoring:

| Checking the hierarchy | Examples | What to find |
| --- | --- | --- |
| HTTP status | Request homepage every 1–5 minutes | 502/404/Connection timed out |
| Critical path | Form pages, searches, API health checks | Partial functional failures |
| Credential Expiration | TLS Expiration Date Monitoring | Credential Renewal Failed |
| Content and SEO | Home page keywords and sitemap reachability | Empty version published by mistake or wrong redirection |

Set up alarm channels (Email, Slack, Telegram, SMS) and **duty rules **: notifications should be sent to people who can actually handle them, and avoid "alarm fatigue" - combine short-term jitters, set reasonable thresholds, and regularly test whether alarms are actually delivered.

:::example[📝 Example 1：Design a minimal monitoring portfolio]
**Question:** If there is no one on duty 24 hours a day for a personal website, what are the most cost-effective monitoring methods that should be set up?

**Steps:**

1. HTTP checks the homepage and a representative article every 5 minutes.
2. Alert 14 days before TLS certificate expiry.
3. Notifications are sent to the main mailbox + an instant message, and alert delivery is tested once a month.

**Answer:** HTTP availability + certificate expiration + verifiable notification channel, low cost and covering major faults.
:::

:::example[📝 Example 2：Avoid alert fatigue]
**Question:** The monitoring system sends an alarm every minute due to short-term network jitter, and then all the alarms are silenced after a week. How to improve?

**Steps:**

1. Set "Alarm only after 2 to 3 consecutive failures" and recovery notification.
2. Merge same-source alarms and perform hierarchical processing (first page urgent, secondary page slow).
3. Conduct regular drills to ensure that the channel is still effective in the event of a real failure.

**Answer:** Use the number of consecutive failures + classification + recovery notification to reduce noise.
:::

:::try[🧪 Try It]
Enable a free uptime monitoring, deliberately disable or block the website briefly once, confirm that the alert is actually delivered, then restore it and log the restoration notification.
:::

:::key[🔑 Key Terms]
**Availability Monitoring **: Regularly check externally whether the website is responding normally.** Alarm fatigue **: Too much noise causes operators to ignore or mute notifications.** Health check endpoint **: A lightweight path for monitoring and querying service status.
:::

:::quiz[🧠 Quick Quiz 9-3]
**1. "Only informed about the website crash from friends' messages" What is the best way to improve it?**
- [ ] Add article
- [x] External uptime monitoring + alarm
- [ ] Change font
- [ ] Increase DNS TTL

> Explanation: Automated external detection can detect it immediately.

**2. What are the ways to reduce alarm fatigue?**
- [ ] Send text messages every time it shakes
- [x] Alarm and grading only after multiple consecutive failures.
- [ ] Turn off all notifications
- [ ] Only monitor pictures

> Explanation: Reduce false alarms to retain sensitivity to true faults.

**3. Which category does credential expiration monitoring fall into?**
- [ ] efficiency
- [x] Availability and security maintenance
- [ ] SEO keywords
- [ ] Image compression

> Explanation: Expiration will directly make HTTPS invalid and the website cannot be accessed normally.
:::

:::challenge[🔥 Challenge]
Design a set of "post-launch observation instruments" for your website: Search Console tracking projects, privacy-friendly analysis and conversion events, availability and credential monitoring, alert channels and monthly review process.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Google Search Console | Indexing and search queries | Free | Required |
| Plausible / Umami | Cookie-free privacy-friendly analysis | Free/Paid | Lightweight choice |
| UptimeRobot / Better Stack | External availability and credential monitoring | Free quota | Required alerts |
| Matomo | Self-built complete analysis | Open source and free | Complete control of data required |
:::

:::exam[🏆 Chapter Exam：Chapter 9]
**1. What is the difference between Search Console and traffic analysis tools?**
- [ ] exactly the same
- [x] GSC looks at search indexes and queries, and analytics tools look at site visit behavior
- [ ] GSC can only view pictures
- [ ] Analysis tools cannot look at numbers

> Explanation: The two data perspectives are complementary and should be used together.

**2. What is the definition of "exposure"?**
- [ ] User clicks
- [x] The number of times the page appears in search results
- [ ] Page download bytes
- [ ] number of error.log lines

> Explanation: Exposure ÷ Clicks calculates CTR.

**3. Cookieless analytics are still generally available?**
- [x] Aggregated metrics such as popular pages and sources
- [ ] Everyone’s complete cross-site footprint
- [ ] Bank information
- [ ] Password

> Explanation: See trends without tracking individuals.

**4. What conversion events should be responded to?**
- [ ] any button
- [x] Website Core Goals Actions
- [ ] font size
- [ ] DNS records

> Explanation: Such as form submission, download or registration.

**5. Where should availability monitoring be initiated?**
- [ ] Only on my own computer
- [x] external independent node
- [ ] Browser Console
- [ ] DNS cache

> Explanation: An external perspective can reflect real visitor connections.

**6. What will happen if the alert email is sent to a mailbox that is not often read?**
- [ ] Fix faster
- [x] Delayed discovery of accident
- [ ] Automatic backup
- [ ] SEO bonus

> Explanation: The alert must be sent to someone who will actually handle it.

**7. What is the value of an alert 14 days before a voucher expires?**
- [x] Handle renewal failures early to avoid HTTPS outages
- [ ] Make the picture smaller
- [ ] increase traffic
- [ ] replace sitemap

> Explanation: Leave enough window for repair to prevent the website from suddenly becoming unreachable.

**8. It is found that the first traffic source is our own test IP, what should we do?**
- [ ] Treated as real user
- [x] Exclude internal traffic to sanitize data
- [ ] close website
- [ ] Increase TTL

> Explanation: Avoid distortion that affects judgment.

**9. What is the function of alarm recovery notification?**
- [x] Let you know the issue has been resolved and the incident can be archived
- [ ] Increase SMS fee
- [ ] Automatic deployment
- [ ] Replace credentials

> Explanation: Form a complete event life cycle record.

**10. The most important question to ask when reviewing your meter each month?**
- [ ] Have the fonts been changed?
- [x] Whether the goal has improved, and which pages and queries are worth reinvesting in?
- [ ] Hard drive brand
- [ ] Is the keyboard clean?

> Explanation: Let the data feed back content and technical decisions.
:::
