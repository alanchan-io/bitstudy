---
title: 'Choose hosting method'
order: 3
level: 2
minutes: 22
summary: 'Compare the cost, maintenance and scalability of static hosting, platform hosting and VPS and avoid vendor lock-in.'
---

:::note[📌 Chapter Focus]
There is no "best" hosting, only "the most suitable for current traffic and maintenance capabilities". Choosing the right solution will save an order of magnitude in cost and effort.
:::

## 3-1 Static hosting, platform hosting and VPS comparison

| Solution | Suitability | Advantages | Cost |
| --- | --- | --- | --- |
| Static hosting (GitHub Pages, Cloudflare Pages, Netlify) | HTML/Astro/Hugo | Free quota, fast speed, free server | Cannot run permanent backend programs |
| Platform hosting (Vercel, Render, Fly.io, Cloudflare Workers) | Requires API/Scheduling/Functions | Automatic deployment, easy expansion | According to platform specifications, usage billing may be possible |
| VPS (Linux + Nginx) | Requires complete control and self-built services | Highest flexibility, can install any software | Requires self-update, backup, protection and monitoring |
| Shared hosting | Traditional PHP/WordPress | Cheap, cPanel is easy to use | Resources are shared with neighbors, flexibility is limited |

Newbies are advised to start with **static hosting or platform hosting **: no need to touch SSH, system updates and firewalls, leaving time for content and products.

:::example[📝 Example 1：Choose a plan based on your needs]
**Question:** A personal technology blog (Astro static generation + full-text search) receives about 20,000 views per month. Which hosting should I choose?

**Steps:**

1. There is no server-side writing requirement, just static.
2. GitHub Pages/Cloudflare Pages has sufficient free quota and is fast with CDN.
3. No system maintenance burden of a VPS.

**Answer:** Static hosting + CDN, the cost is almost zero and the maintenance is the most labor-saving.
:::

:::example[📝 Example 2：When is it time to upgrade to a VPS or Platform Functions]
**Question:** The blog has added "reader comments" and "anonymous feedback", and the data needs to be saved in the database. what to do?

**Steps:**

1. Static + Platform Functions + Hosted Database/D1 are preferred, no need to worry about the server.
2. If you need permanent background programs, special protocols or self-control of DB, then consider VPS.
3. Estimate monthly usage and supplier pricing first to avoid bill surprises after exceeding the free quota.

**Answer:** Choose static + serverless/hosted database first; only use VPS if you have clear control needs.
:::

:::try[🧪 Try It]
List the three technical requirements of your website (whether there is a backend, database, and permanent connection), choose a hosting plan based on the table above, and write down the reasons.
:::

:::key[🔑 Key Terms]
**Static hosting **: Only provides file and CDN hosting methods.** Serverless function **: A short-lived backend execution environment triggered by events.** VPS **: Virtual Private Server, a virtual host that manages its own operating system.
:::

:::quiz[🧠 Quick Quiz 3-1]
**1. Is a purely static portfolio best suited?**
- [ ] VPS self-hosting Nginx
- [x] Static hosting + CDN
- [ ] Self-built computer room
- [ ] Shared PHP hosting

> Explanation: Archive hosting is the fastest, most effortless and cheap.

**2. What are the main additional responsibilities of VPS over static hosting?**
- [ ] no responsibility
- [x] System updates, security, backup and monitoring
- [ ] Can't write programs
- [ ] Cannot have domain name

> Explanation: The higher the flexibility, the heavier the maintenance responsibility.

**3. Need a lightweight API but don't want to worry about the server? Is this suitable?**
- [x] Platform Functions/Workers
- [ ] Buy a physical server now
- [ ] Pure FTP
- [ ] Only change DNS

> Explanation: Serverless functions just fill in the need for lightweight backends.
:::

## 3-2 Cost, traffic and scalability assessment

When estimating costs, don't just look at the monthly fee, but add up:**Domain name + hosting + bandwidth/excess requests + database + backup + monitoring + human maintenance **.

| Projects | Common billing dimensions |
| --- | --- |
| Static hosting | Monthly bandwidth, build minutes |
| Functions／Workers | Number of requests, CPU milliseconds, outbound traffic |
| Database | Storage space, number of reads and writes, number of connections |
| Image/CDN | Number of conversions, traffic |

There are three things to ask about scalability: Will a sudden increase in traffic tenfold cause paralysis? Can it be expanded horizontally? Are there **usage warnings and upper limits** when the free quota is exceeded to avoid huge bills overnight?

:::tip[💡 Tip]
Set "Billing Alarms" and "Usage Limits" on the day you go online. Many platforms default to automatic deductions when the free quota is used up. A crawler or traffic burst may cause you to receive an unexpected bill.
:::

:::example[📝 Example 1：Estimate one month’s cost]
**Question:** The domain name is 400 yuan per year, static hosting is free, image CDN is about 20 yuan per month, and monitoring is free. What is the approximate total cost per year?

**Steps:**

1. Domain name 400 yuan/year.
2. CDN 20 × 12 = 240 yuan/year.
3. The total cost is about 640 yuan/year, excluding manpower.

**Answer:** About 640 yuan/year; remember to include renewal and excess usage.
:::

:::example[📝 Example 2：Prevent overbilling]
**Question:** An article was widely forwarded by the community, and the number of Functions requests increased dramatically. How to protect yourself in advance?

**Steps:**

1. Set monthly budget caps and usage alarms on the platform.
2. Set long caches for static resources and set API acceleration rate limits.
3. If necessary, enable CDN to cache the entire page to reduce function calls.

**Answer:** Budget upper limit + alarm + cache + current limit, four layers of protection.
:::

:::try[🧪 Try It]
Make an annual cost spreadsheet for the plan you selected, and mark the free quota and alarm settings for each service.
:::

:::key[🔑 Key Terms]
**Usage billing **: Charges are based on the number of requests, traffic or computing time.** Horizontal expansion **: Increase the number of instances to share traffic.** Budget Alert **: Proactively notify you when usage is close to the upper limit to avoid unexpected deductions.
:::

:::quiz[🧠 Quick Quiz 3-2]
**1. What’s the last thing you should ignore when estimating hosting costs?**
- [x] Domain name renewal and excess usage
- [ ] Mouse brand
- [ ] desktop wallpaper
- [ ] Keyboard arrangement

> Explanation: Hidden costs often come from excess traffic and renewal fees.

**2. When traffic suddenly increases tenfold, what should you confirm first?**
- [x] Whether it can be automatically expanded and whether there is a usage limit
- [ ] Font licensing
- [ ] button rounded corners
- [ ] Footer text

> Explanation: Avoid service interruptions or bill shocks.

**3. What is an effective way to reduce function calls in static websites?**
- [ ] Close cache
- [x] Make good use of CDN and browser cache
- [ ] Add request
- [ ] Turn off HTTPS

> Explanation: Caching entire pages or resources can significantly reduce backend and bandwidth costs.
:::

## 3-3 Profile and Account Ownership: Avoiding Vendor Lock-in

Hosting is convenient, but don’t leave your “unique source code and data” on a single platform. Three basic rules:

1. **The source code is in an independent Git repository **: It will not disappear due to the deactivation of the hosting platform account, and is regularly pushed to at least one remote site under your control.
2. **Content can be exported **: Articles/data are in standard Markdown, SQL, JSON and other open formats, and you know how to `pg_dump` or export them.
3. **Domain names and DNS accounts are independent and hardened **: Domain name registrars and hosts can be separated to avoid losing both if a single certificate is lost.

| Check items | Questions |
| --- | --- |
| If I stop using this platform tomorrow, how long will it take to move to another platform? | Goal: Within one day |
| Can I export all data and settings? | There should be a clear export path |
| Do I alone control the account and have MFA enabled? | should be yes |

:::example[📝 Example 1：Design portable content formats]
**Question:** Some people only write all articles in the database of an online WYSIWYG platform, without an export function. What are the risks?

**Steps:**

1. Articles may not be taken away when the platform is suspended, prices are increased, or your account is locked.
2. The closed format is also difficult to transfer to other static generators.
3. Markdown+ images should be exported regularly, or local files should be used from the beginning.

**Answer:** Keep the local master copy in an open format, and the platform only serves as a release channel.
:::

:::example[📝 Example 2：Separate the two riskiest accounts]
**Question:** Both domain name registration and website hosting use the same service and the same set of credentials. What are the risks?

**Steps:**

1. When the account is hacked or the service is disputed, both the domain name and the website are controlled by others.
2. Transferring a domain name may also be affected by hosting status.
3. Domain names can be placed with a reputable independent registrar and enable registration lock and MFA.

**Answer:** Accounts and services are properly separated to reduce the risk of single point lockout.
:::

:::try[🧪 Try It]
Make sure you have at least one exportable copy of your website's source code, content, and database, and practice "export + rebuild on local machine" once.
:::

:::key[🔑 Key Terms]
**Vendor lock-in **: Data and processes are highly dependent on a single service and difficult to migrate out.** Open formats **: Markdown, SQL, JSON and other universal formats that can be read by multiple parties.** Portability **: The ability to smoothly move a website and data to another platform.
:::

:::quiz[🧠 Quick Quiz 3-3]
**1. What is the most effective way to avoid vendor lock-in?**
- [ ] Only use the cheapest platform
- [x] Source code and content remain in independent Git and open formats
- [ ] Don't read the contract
- [ ] No device backup

> Explanation: Master the master copy yourself, the platform is just a release channel.

**2. What format is best for long-term storage of articles?**
- [ ] platform private binary
- [x] Markdown and other plain text open formats
- [ ] screenshot
- [ ] Only cache

> Explanation: Plain text is easy to read, easy to version control and convert.

**3. How should domain name accounts be protected?**
- [ ] Share arbitrary passwords with hosting
- [x] Independent account + strong MFA + registration lock
- [ ] No expiration reminder
- [ ] Share publicly

> Explanation: The domain name is the root of the website and requires the highest level of protection.
:::

:::challenge[🔥 Challenge]
Make a hosting decision report for a personal website that is expected to run for three years: compare three options, calculate annual costs, explain traffic and billing protection, and list specific practices for portability and account separation.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| GitHub Pages | Publish static pages from Git repository | Free | For those who already use GitHub |
| Cloudflare Pages / Workers | Static + Edge Functions | Free Credit | Top Choice for Speed and Integration |
| Netlify / Vercel | Static and frame hosting | Free quota | Front-end framework convenience |
| Hetzner / DigitalOcean | VPS | Paid (low price) | When you need complete control |
:::

:::exam[🏆 Chapter Exam：Chapter 3]
**1. Static hosting is not suitable for which of the following needs?**
- [ ] Portfolio
- [ ] Documents and Blogs
- [x] Membership system that needs to be written to the database immediately
- [ ] Download catalog

> Explanation: Functions or backend is required when server-side status writing is required.

**2. What are the main advantages of VPS?**
- [ ] No maintenance at all
- [x] Maximum control and flexibility
- [ ] always free
- [ ] Automatic backup

> Explanation: In contrast, you are responsible for your own safety and maintenance.

**3. What is the basis for billing for Platform Functions?**
- [x] Number of requests and operation time
- [ ] screen size
- [ ] Mouse times
- [ ] Number of fonts

> Explanation: Billing is based on actual usage, and a usage limit is required.

**4. What financial protections should be set on the day of launch?**
- [ ] Close credit card
- [x] Budget alerts and usage caps
- [ ] Hide bill
- [ ] Not tied to any payment method

> Explanation: Avoid huge bills caused by traffic bursts.

**5. What is vendor lock-in?**
- [ ] interfaces are too narrow
- [x] It is difficult for data and processes to leave a single service
- [ ] DNS is too slow
- [ ] Picture too big

> Explanation: High switching costs due to lack of remittance and portability.

**6. The main benefit of keeping your domain name separate from your hosting account?**
- [ ] Load faster
- [x] Reduce single credential or service risk
- [ ] SEO bonus
- [ ] No HTTPS

> Explanation: Avoid losing the house number and website at the same time.

**7. In what form is the most portable way to save the content of a static website?**
- [ ] Platform database private format
- [x] Markdown/HTML+images in Git
- [ ] Paper photocopy
- [ ] browser cache

> Explanation: Plain text + version control can be easily migrated.

**8. How does a CDN primarily help with hosting costs?**
- [ ] Increase the number of requests
- [x] Share traffic and reduce origin load and billing
- [ ] replace domain name
- [ ] Automatically write articles

> Explanation: Cache hits can significantly reduce outbound traffic and operations.

**9. When choosing hosting, when should "renewal and overage pricing" be confirmed?**
- [ ] Let’s talk about it when the bill comes
- [x] Read it carefully before going online
- [ ] Never mind
- [ ] Watch only when migrating

> Explanation: Avoid surprises by understanding the pricing model beforehand.

**10. What is typically the minimum viable hosting starting point for a personal website?**
- [ ] Self-built data center
- [x] Static hosting + Git deployment within free quota
- [ ] Expensive dedicated hosting
- [ ] Not online at all

> Explanation: Go online first and then expand based on actual needs.
:::
