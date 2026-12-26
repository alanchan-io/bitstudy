---
title: 'Official launch and long-term maintenance'
order: 10
level: 3
minutes: 24
summary: 'Use twenty online checks to guard the first release, establish a rhythm of regular updates, backups and dependency upgrades, and be able to respond calmly when failures occur.'
---

:::note[📌 Chapter Focus]
The first launch day is exciting, but the real test of the site is the next three years: content becomes outdated, the suite ages, and domain names expire. This chapter gives you a maintenance map that you can use over and over again.
:::

## 10-1 Twenty items to check before going online

Think of going online as a pre-flight inspection, ticking off items one by one instead of relying on memory:

| Category | Check items |
| --- | --- |
| Domain and DNS | ① Both the root domain name and www can be connected ② A/CNAME/MX is correct ③ WHOIS privacy and automatic renewal ④ Registration lock and MFA |
| Connectivity & Security | ⑤ HTTPS valid with www ⑥ HTTP→HTTPS 301 ⑦ HSTS ⑧ CSP and nosniff headers ⑨ No mixed content |
| Content and SEO | ⑩ Home page and all links have no 404 ⑪ Each page has a unique title ⑫ sitemap.xml and robots.txt ⑬ Open Graph ⑭ JSON-LD ⑮ Mobile version layout is normal |
| Performance and Accessibility | ⑯ Lighthouse mobile version performance ≥ 80 ⑰ Images are compressed and lazy ⑱ Keyboard operable and alternative text |
| Maintenance and operation | ⑲ The source code is in Git, and the environment variables have file or key management. ⑳ Monitoring and alarming have been enabled and tested and delivered |

:::tip[💡 Tip]
Make these twenty items into a CI check and a Markdown checklist, and rerun it every time there is a major revision. Automation can check links, status codes and headers; manual work only needs to focus on content quality and layout.
:::

:::example[📝 Example 1：Find the three most commonly missed items]
**Question:** A developer confirmed that the page could be opened and HTTPS was working properly and then announced the launch. Three problems occurred a week later. Which tests were most likely not done?

**Steps:**

1. The domain name automatic renewal/registration lock is not set, or the certificate renewal alarm is not set.
2. Sitemap/robots or 404 is not handled properly, and the search and inclusion are abnormal.
3. Monitoring alarms were not enabled and the failure was discovered very late.

**Answer:** Maintenance and SEO projects are most often ignored, but have the longest impact.
:::

:::example[📝 Example 2：Automate inspections]
**Question:** Among the twenty items, which ones are suitable for inclusion in CI and which ones require manual confirmation?

**Steps:**

1. CI: Internal Links 404, Duplicate Titles, Sitemap Validity, Security Headers, Lighthouse Thresholds.
2. Manual: whether the content is correct, the layout is beautiful, the form is actually sent, and whether the alarm is delivered.
3. Combining the two saves time without missing out on experience issues.

**Answer:** Machines check structure and status, people check meaning and feelings.
:::

:::try[🧪 Try It]
Save the above table as your go-live checklist, verify the current website item by item and mark the unfinished items and expected completion dates.
:::

:::key[🔑 Key Terms]
**Go-live Checklist **: Standardized pre-launch verification process.** Release threshold **: The conditions that must be passed before being allowed to go online.** Manual review **: Content and experience items that require human judgment.
:::

:::quiz[🧠 Quick Quiz 10-1]
**1. What is the most frequently ignored but costly aspect of online inspections?**
- [ ] button rounded corners
- [x] Domain name renewal and monitoring alarms
- [ ] Footer text
- [ ] Picture shadow

> Explanation: These two incidents will make the website directly unreachable or delay discovery.

**2. Which of the following is best suited for automated inspection?**
- [ ] Is the article’s point of view profound?
- [x] Is the link within the site 404?
- [ ] Do you like the color matching?
- [ ] Is the tone friendly?

> Explanation: Status codes and structures can be stably verified by tools.

**3. Which redirect should be used for HTTP→HTTPS?**
- [ ] 302
- [x] 301 permanent
- [ ] 307
- [ ] Not turning

> Explanation: 301 allows search engines to focus their weight on the HTTPS version.
:::

## 10-2 Content update, backup and dependency upgrade

After the website is online, a sustainable **maintenance rhythm** is required (it is recommended to write it into the calendar):

| Frequency | Job |
| --- | --- |
| Weekly | View alarms and exceptions, reply to forms/feedback, and quickly publish content corrections |
| Monthly | Check analysis and Search Console, backup and restore random checks, check authorization and accounts |
| Quarterly | Update packages/system security patches, Lighthouse health checks, check domain names and certificate expiration |
| Annually | Review structure and costs, organize or archive old content, and practice complete disaster recovery |

**Dependency upgrade** Don’t upgrade all at once: read the changelog first, verify in the preview environment, and then go online; submit the lockfile to ensure reproducibility.** Backup** covers source code (Git remote), content and database (regular export + off-site version), and remember that this is an extension of the 3-2-1 principle of "Information Security Practice".

:::example[📝 Example 1：Schedule monthly maintenance]
**Question:** It only takes two hours per month for one person to maintain a personal website. How to allocate it to cover the most important things?

**Steps:**

1. 30 minutes: Review alerts, Search Console, and forms.
2. 40 minutes: Content updates and link corrections.
3. 30 minutes: Confirm the backup is successful and perform a random restore.
4. 20 minutes: Package Security Notices and Domain/Credential Expiration Dates.

**Answer:** Fixed rhythm + priority is more reliable than "I'll talk about it when I have time".
:::

:::example[📝 Example 2：Security upgrade kit]
**Question:** There is a security advisory (CVE) on the dependency, but a major version upgrade may damage the layout. How to handle it stably?

**Steps:**

1. First confirm whether the CVE affects the actual usage path and exposure surface.
2. Patches and updates within the same version number will be applied first and verified in the preview environment.
3. If a major version upgrade is required, schedule testing and retain rollback points.

**Answer:** Assess risks first and then upgrade in stages in the preview environment.
:::

:::try[🧪 Try It]
Establish a weekly/monthly/quarterly/yearly maintenance calendar for your website, and set at least three reminders (backup random checks, certificate and domain name expiration, and package security checks).
:::

:::key[🔑 Key Terms]
**Maintenance rhythm **: Routine inspections and updates performed at fixed intervals.** Lockfile **: Records exact dependent versions of files to ensure reproducible builds.** Disaster Recovery Drill **: An exercise that actually verifies that a backup can be restored.
:::

:::quiz[🧠 Quick Quiz 10-2]
**1. What is the worst thing to do for weekly maintenance?**
- [ ] View alarms
- [ ] Reply to form
- [x] Upgrade all major version frameworks at once
- [ ] Fix typo

> Explanation: Major version upgrades should be planned and tested in the preview environment first.

**2. The main purpose of submitting a lockfile?**
- [ ] Make images smaller
- [x] Fixed dependency versions to ensure reproducible builds
- [ ] Speed up DNS
- [ ] Automatic backup

> Explanation: Avoid installing different versions in different environments.

**3. What should be the first step when discovering a suite CVE?**
- [ ] No-brainer full promotion
- [x] Evaluate whether it affects actual use and exposure
- [ ] close website
- [ ] ignore

> Explanation: Determine the risks first and then decide on the pace of repair.

**4. In addition to data, what else should the backup include?**
- [x] Source code and configuration/environment variable inventory
- [ ] Browser bookmarks
- [ ] screenshot
- [ ] cache

> Explanation: Otherwise, the complete service cannot be rebuilt during restore.
:::

## 10-3 Failure response: when the website cannot be opened

When the website cannot be opened, follow the order of "locate first, then repair, then review" to avoid changing more settings in a panic:

```text
1. 確認範圍：只有我打不開，還是所有人？（外部監控／手機網路／curl）
2. 分層定位：DNS 解析 → TCP 連線 → HTTPS 憑證 → HTTP 狀態 → 頁面內容
3. 對照最近變更：剛纔是否改了 DNS／部署／憑證／套件？
4. 優先恢復服務：回滾至上一個良好版本或切回舊 DNS，再查根因
5. 記錄時間軸與事後改進
```

Commonly used quick commands:

```bash
dig +short example.com              # DNS 是否解析到正確 IP
curl -I https://example.com         # HTTP 狀態與標頭
curl -I http://example.com          # 301 是否正確
```

:::warning[⚠️ Common Mistake]
When the problem occurred, I changed three places at once (DNS, hosting settings, and program code). After fixing it, I didn’t know which one took effect, making it easier to make the same mistake again in the future. Move one item at a time and verify.
:::

:::example[📝 Example 1：Use a layered approach to locate "the website cannot be opened"]
**Question:** `curl -I https://example.com` returned `HTTP 200`, but my friend said it could not be opened. What to check next?

**Steps:**

1. First confirm whether it is a DNS cache or network problem in a single region/ISP.
2. Test again on mobile network and external tools.
3. Check if DNS resolves to the old IP, or if the browser has HSTS/cache exceptions.

**Answer:** Cross-compare from the local machine to the outside to distinguish "whole-site failure" and "local analysis problem".
:::

:::example[📝 Example 2：Safe rollback in case of failure]
**Question:** Just after the new version was deployed, the homepage returned 500, and it was only five minutes before it went online. The fastest and most stable way?

**Steps:**

1. Select a successful version to restore on the hosting platform, or `git revert` to trigger a redeployment.
2. Confirm recovery with `curl -I` in an incognito window 200.
3. Later, reproduce and correct it in the preview environment, and then re-publish.

**Answer:** First restore the known good version to restore the service, and then calmly debug the problem.
:::

:::try[🧪 Try It]
Simulate a failure drill: deliberately create 500 in the preview environment, practice using `dig`, `curl -I` and version restore to recover within ten minutes, and write down the timeline.
:::

:::key[🔑 Key Terms]
**Hierarchical positioning **: Check layer by layer according to DNS→Network→TLS→HTTP→Content.** Single-variable factor repair **: Only change one item at a time and verify it to avoid introducing new problems.** Timeline **: Record observations and actions according to time for subsequent review.
:::

:::quiz[🧠 Quick Quiz 10-3]
**1. When troubleshooting that a website cannot be opened, what is the first thing to distinguish?**
- [ ] Is the font loaded?
- [x] Only I can't open it, or everyone else
- [ ] button color
- [ ] Article word count

> Explanation: Defining the scope first can avoid prescribing the wrong medicine.

**2. `dig +short example.com` Main inspection?**
- [ ] Image size
- [x] IP resolved by DNS
- [ ] TLS version
- [ ] Page title

> Explanation: Confirm that the domain is pointing to the correct location.

**3. 500 occurred just after deployment. What is the fastest way to restore service?**
- [ ] Change DNS immediately
- [x] Revert to the last good version
- [ ] Rewrite the entire site
- [ ] Turn off monitoring

> Explanation: Known good versions can stop losses in the shortest time.

**4. What are the main risks of changing multiple settings at once during a failure?**
- [ ] It must not be repairable
- [x] It is impossible to determine which one is really effective, and it is easy to leave hidden dangers
- [ ] Fonts are messed up
- [ ] Domain name expired

> Explanation: Only through single-variable factor verification can reliable experience be accumulated.
:::

:::challenge[🔥 Challenge]
Integrate the entire book and write a "Website Launch and One-Year Maintenance Manual": covering planning, domain name DNS, hosting, CI/CD, HTTPS, performance, SEO, monitoring, twenty inspections before going online, maintenance calendar and hierarchical troubleshooting process.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `dig` / `curl -I` | Hierarchical fault location | Built-in | First-line diagnosis |
| UptimeRobot | Availability and Credential Alerts | Free Credit | Instant Discovery |
| Google Search Console | Inclusion and Security Notices | Free | Official Health Channel |
| Git+ remote backup | Source code and version rollback | Free/paid | Reproducible and restoreable |
:::

:::exam[🏆 Chapter Exam：Chapter 10]
**1. What is the main value of the twenty checks before going live?**
- [ ] Make your code shorter
- [x] Reduce human omissions and ensure readiness at all levels
- [ ] replace monitoring
- [ ] Automatically write articles

> Explanation: Listing turns key settings into repeatable procedures.

**2. Which maintenance calendar is most suitable for credential and domain expiration?**
- [ ] Check manually every day
- [x] Set up automatic renewal in advance + alert before expiration
- [ ] Don't check at all
- [ ] Only check when there is a fault

> Explanation: Automation plus warnings avoid overdue shutdowns.

**3. What is a robust approach to relying on suite upgrades?**
- [ ] Upgrade to the latest version all at once
- [x] Read announcements, preview environment verification, and go online in phases
- [ ] Never upgrade
- [ ] Only change the version number

> Explanation: Verify step-by-step in a rollbackable environment.

**4. What is the correct sequence for fault hierarchical location?**
- [ ] Change the program first and then see
- [x] DNS → Connection → TLS → HTTP → Content
- [ ] Rewrite first
- [ ] Close the domain name first

> Explanation: It is most efficient to eliminate layer by layer from the bottom to the top.

**5. Can `curl -I https://example.com` be seen?**
- [x] HTTP status codes and response headers
- [ ] Complete source code
- [ ] Database content
- [ ] user password

> Explanation: Good for quickly checking status and security headers.

**6. What is the purpose of recording the timeline after a failure?**
- [ ] Add word count
- [x] Restore events and identify process improvements
- [ ] conceal mistakes
- [ ] Speed up DNS

> Explanation: It is the basis for post-mortem review and recurrence prevention.

**7. In addition to the database, what else should a website backup include?**
- [x] Source code and settings
- [ ] Just HTML
- [ ] Only pictures
- [ ] browser cache

> Explanation: A complete rebuild requires programs, settings and data.

**8. What is the purpose of monthly random backup and restore?**
- [ ] Make the hard drive fuller
- [x] Confirm that the backup is actually available and meets the RTO
- [ ] increase traffic
- [ ] replace monitoring

> Explanation: Backups that have not been restored are not reliable.

**9. What should I do if "a security notification appears in Search Console" after going online?**
- [ ] ignore
- [x] Immediately confirm whether it has been compromised and check the pages on the site
- [ ] Add more keywords
- [ ] Change font

> Explanation: Security issues need to be prioritized to avoid damage to visitors and rankings.

**10. What’s the best mentality for a year of maintenance?**
- [ ] Completed as soon as it goes online
- [x] Turn updates, backups, monitoring and reviews into a regular rhythm
- [ ] Wait until something happens and then learn
- [ ] Never upgrade

> Explanation: The website is an ongoing service, not a one-time delivery.
:::
