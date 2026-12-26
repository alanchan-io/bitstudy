---
title: 'Protection against common attacks on web applications'
order: 8
level: 3
minutes: 24
summary: 'Implement SQL injection, XSS, and CSRF protection from the OWASP Top 10 perspective, and implement permission checks, rate limits, and dependency management.'
---

:::note[📌 Chapter Focus]
When setting up your own website or developing an API, the most common problems are still these old problems. This chapter discusses each piece of defense based on "what an attacker would do."
:::

## 8-1 SQL injection and parameterized queries

When user input is spelled into SQL syntax, it is possible to change the query structure:

```python
# 危險
sql = f"SELECT * FROM users WHERE name = '{name}'"
# 輸入：' OR '1'='1' --  → 列出所有使用者
```

Protection core:**Always use parameterized queries/prepared statements **, and use minimum privilege database accounts, input validation (type, length, whitelist) and WAF as defense in depth.

```python
# 安全
cur.execute("SELECT * FROM users WHERE name = ?", (name,))
```

Don't forget that when the `ORDER BY` field and `LIMIT` quantity cannot use parameter placeholders, you must use **whitelist control** (for example, only `created_at` and `price` are allowed), and user strings must not be spliced directly.

:::example[📝 Example 1：Fix login query]
**Question:** Change `f"SELECT * FROM users WHERE email='{email}' AND password='{pwd}'"` to safe writing and explain which two layers of protection are needed.

**Steps:**

1. Use `cur.execute('SELECT * FROM users WHERE email = ?', (email,))` instead, and only perform constant-time comparison after hashing.
2. The database account only gives necessary `SELECT／INSERT` permissions.
3. Add rate limiting and WAF as defense in depth.

**Answer:** Parameterization is the foundation, minimum permissions + current limit are the depth.
:::

:::example[📝 Example 2：Secure dynamic ORDER BY]
**Question:** API allows `?sort=price|created_at&dir=asc|desc`, how to avoid injection?

**Steps:**

1. Use a fixed whitelist lookup table for `sort` and `dir`.
2. Only the literal values found in the whitelist are spliced into SQL.
3. If it is not in the whitelist, a 400 error will be returned.

**Answer:** Whitelist mappings, such as `{'price': 'price', 'created_at': 'created_at'}`, never concatenate the raw input directly.
:::

:::try[🧪 Try It]
Write a query API that receives `?sort=`, change it to whitelist mapping, and use `'price; DROP TABLE users;--` to test whether it is blocked.
:::

:::key[🔑 Key Terms]
**SQL injection **: A vulnerability where input is parsed into SQL syntax.** Prepared statement **: A query method that separates syntax and parameters.** Whitelist **: Only accepts a predefined set of legal values.
:::

:::quiz[🧠 Quick Quiz 8-1]
**1. The most fundamental way to prevent SQL injection?**
- [ ] Convert to fullwidth
- [x] Parameterized query
- [ ] Encrypt SQL string
- [ ] increase LIMIT

> Explanation: Parameters are always treated as values rather than syntax.

**2. `ORDER BY` What should I do when the parameter placeholder cannot be used directly in the field?**
- [ ] Direct splicing of user input
- [x] Use whitelist to map to fixed column names
- [ ] Use LIKE instead
- [ ] Close database

> Explanation: Whitelisting is the only safe practice for dynamic identifiers.

**3. What is the role of WAF in SQL injection protection?**
- [ ] replace parameterization
- [x] Defense in depth is not a replacement for secure coding
- [ ] Automatic backup
- [ ] Replace HTTPS

> Explanation: WAF blocks common patterns, but is still fundamentally parameterized and least privileged.
:::

## 8-2 XSS, CSRF and output encoding

**XSS (cross-site scripting)**: The `<script>` entered by the user is executed as program code by the browser, which can steal cookies and impersonate operations.

- The core of protection is **context-related output encoding** (HTML, attributes, JS, and URLs have their own rules). The Modern framework will automatically escape by default to avoid manual spelling of `innerHTML`.
- Used with **CSP (Content-Security-Policy)** to limit the source of executable scripts as the second line of defense.

**CSRF (Cross-site Request Forgery)**: When a user has logged in to site A and clicks on malicious site B, site B will automatically send a "transfer" request to site A, and the browser will also bring site A's cookie.

- Protection: `SameSite=Lax/Strict` Cookie +**CSRF Token** (carried by form or custom header) + `POST/PUT/DELETE` instead of `GET` is required for state changes.

:::example[📝 Example 1：Block XSS]
**Question:** The message board directly inserted the user input into `innerHTML`, and someone posted `<img src=x onerror=alert(1)>`. How to fix it?

**Steps:**

1. Instead use `textContent` or the frame's preset text interpolation so that the content is treated as plain text.
2. If you must support limited formats, use a mature sanitization library (such as DOMPurify) for whitelist filtering.
3. Plus CSP limits inline scripts and external sources.

**Answer:** Output encoding/sanitization is fundamental and CSP is deep.
:::

:::example[📝 Example 2：Block CSRF]
**Question:** A logged-in user clicks on a malicious link and automatically sends a transfer POST. List three layers of protection.

**Steps:**

1. Cookie set `SameSite=Lax` or `Strict`.
2. The form/request brings the CSRF Token bound to the Session for server verification.
3. Avoid using GET for sensitive operations and may require password revalidation or MFA.

**Answer:** Three layers are used together: SameSite + CSRF Token + sensitive operation re-verification.
:::

:::try[🧪 Try It]
Deliberately enter `<script>alert(1)</script>` in a simple message board, observe the difference before and after the repair, and add CSRF Token to the form.
:::

:::key[🔑 Key Terms]
**XSS **: Malicious scripts are injected into the page and executed in other users' browsers.** Output encoding **: Convert special characters into safe representations according to the output context.** CSRF **: Pretending to use the logged-in user's cookie to send unintentional requests.
:::

:::quiz[🧠 Quick Quiz 8-2]
**1. What are the core practices to prevent XSS?**
- [ ] It's safe after filtering all angle brackets
- [x] Output encoding/disinfection according to context, and matched with CSP
- [ ] Just use GET
- [ ] Turn off cookies

> Explanation: Different contexts require different encodings to ensure reliable processing during output.

**2. What types of attacks does SameSite Cookie primarily mitigate?**
- [ ] SQL injection
- [x] CSRF
- [ ] Brute force cracking
- [ ] middleman

> Explanation: Limit cross-site requests to automatically include cookies.

**3. Why shouldn't you use GET to perform status changes such as transfers?**
- [ ] URL too long
- [x] Easily triggered by links, preloads, and referers, and does not conform to semantic meaning
- [ ] Cannot use HTTPS
- [ ] Cannot set cookies

> Explanation: GET should be kept safe and idempotent, and methods such as POST should be used for state changes.
:::

## 8-3 Permission checking, rate limiting and dependency management

Many vulnerabilities are not complex cryptography, but "forgetting to check whether the user can read this information":

-**IDOR (Insecure Direct Object Reference)**: Change the URL `/orders/1001` to `/orders/1002` to see other people's orders. Every time you read or write, you must verify ** resource ownership and authorization** on the server side. You cannot just rely on the front-end to hide the button.
-**Rate Limiting **: Login, OTP, password reset, and API endpoints are limited based on IP + account to slow down brute force cracking and credential stuffing.
-**Dependency Management **: Update packages in a timely manner, use `npm audit`, `pip-audit`, `Dependabot` to track CVEs; remove packages that are no longer maintained.

:::tip[💡 Tip]
All authorization judgments are placed on the server side, close to data access (such as `WHERE id = ? AND owner_id = ?`), and consistent responses are returned for "non-existent resources" and "no access" to avoid leaking the existence of resources.
:::

:::example[📝 Example 1：Fix IDOR]
**Question:** `GET /api/invoices/42` only checks "logged in" and then returns the invoice, allowing any member to change his account to view other people's invoices. How to fix it?

**Steps:**

1. Add the attribution condition when querying: `WHERE id = 42 AND member_id = :current_user_id`.
2. If it cannot be found, 404 will be returned (does not distinguish between non-existence and no rights).
3. And record abnormal access attempts in the log.

**Answer:** Enforce checking of owner_id at the data access layer instead of just trusting the frontend.
:::

:::example[📝 Example 2：Design login current limit]
**Question:** To prevent brute-force cracking and credential stuffing when logging into API, how should we design the current limit?

**Steps:**

1. Also set windows based on source IP and target account (for example, up to 10 failures every 15 minutes).
2. Add a delay or short lockout after consecutive failures and trigger a warning notification.
3. Avoid relying only on IP (can cause accidental damage under NAT) or only on account (dispersed sources can be bypassed).

**Answer:** IP + account dual-dimensional current limiting + exponential delay + alarm.
:::

:::try[🧪 Try It]
Add "resource ownership check" and a rate limit of 20 times per minute to a simple API, and use scripts to verify that unauthorized and over-limit requests are rejected.
:::

:::key[🔑 Key Terms]
**IDOR **: Access other people's resources through predictable identifiers.** Rate Limit **: Limit the number of requests per unit time.** CVE **: A publicly disclosed vulnerability number used to track package fixes.
:::

:::quiz[🧠 Quick Quiz 8-3]
**1. What is the most reliable position to protect against IDOR?**
- [ ] Frontend button hidden
- [x] Check resource ownership when accessing data on the server side
- [ ] JavaScript obfuscation
- [ ] URL plus random numbers

> Explanation: Any hiding on the front end can be bypassed and authorization must be performed by the server.

**2. Which dimension is more robust in terms of login current limit?**
- [ ] Only by IP
- [ ] Only by account
- [x] Dual dimensions of IP and account
- [ ] No limit at all

> Explanation: The dual dimension can take into account the NAT environment and decentralized credential stuffing.

**3.  Dependabot/pip-audit Main assistance?**
- [ ] Beautify the layout
- [x] Discover dependency package Known vulnerabilities and remind you to update
- [ ] Compress pictures
- [ ] Manage DNS

> Explanation: Automated tracking of CVEs is the foundation of dependency governance.
:::

:::challenge[🔥 Challenge]
Make an OWASP protection checklist for a self-hosted membership and review website: write down the specific implementation and verification methods of SQL injection, XSS, CSRF, IDOR, rate limiting, dependency updates, HTTPS and logs one by one.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| OWASP ZAP | Automated Web vulnerability scanning | Free and open source | Self-check before going online |
| Dependabot/npm audit/pip-audit | Dependency CVE checking | Free | CI integration |
| Burp Suite Community | Intercepting and Manual Testing Requests | Free Edition | In-depth Verification Authorization |
| ModSecurity / Cloudflare WAF | Network layer rule protection | Free/Paid | Defense in depth |
:::

:::exam[🏆 Chapter Exam：Chapter 8]
**1. What are the main contents of OWASP Top 10?**
- [ ] ten programming languages
- [x] List of the most critical security risks for web applications
- [ ] Ten databases
- [ ] Top 10 website design styles

> Explanation: It is the industry's common web risk priority list.

**2. What is the main difference between SQL injection and XSS?**
- [x] The former attacks database syntax, and the latter attacks browser page scripts.
- [ ] exactly the same
- [ ] The former only affects CSS
- [ ] The latter only affects DNS

> Explanation: The injection point is different from the victim end.

**3.  Can parameterized query be prevented?**
- [x] SQL injection
- [ ] XSS
- [ ] CSRF
- [ ] DDoS

> Explanation: It allows user input not to be treated as SQL syntax.

**4. What type of risk is CSP primarily used to reduce?**
- [x] XSS and unauthorized script execution
- [ ] Hard drive failure
- [ ] DNS Expiration
- [ ] Password too short

> Explanation: Limit the scripts/resource sources that can be loaded and executed.

**5. Is CSRF Token a must-have?**
- [ ] Predictable and fixed
- [x] Bind to Session, each form cannot be guessed
- [ ] Put it in the public API
- [ ] The shorter the better

> Explanation: An attacker also cannot guess the random value bound to the Session.

**6. What is the essence of IDOR?**
- [ ] Encryption too weak
- [x] Lack of object-level authorization checks
- [ ] Font too big
- [ ] HTTPS is not enabled

> Explanation: Being able to guess the ID and not verifying the attribution by the server constitutes a breach of authority.

**7. Should state change operations be avoided?**
- [ ] POST
- [ ] PUT
- [ ] DELETE
- [x] GET

> Explanation: GET may be triggered accidentally by preloads, crawlers, or links.

**8. What should rate limiting usually be paired with?**
- [ ] Only counts successes
- [x] Number of failures, IP and account dimensions, and alarms
- [ ] No diary at all
- [ ] Close MFA

> Explanation: Multi-dimensional and alerting can effectively suppress credential stuffing.

**9. It is found that a dependent package has a known CVE, what should I do?**
- [ ] ignore until something happens
- [x] Assess the impact and upgrade or replace as soon as possible
- [ ] Change the version number to look better
- [ ] Turn off the firewall

> Explanation: Timely patching is the core of dependency management.

**10. Where is the most reliable implementation of authorization checking?**
- [ ] Menu display logic
- [x] Close to the server side where data is accessed
- [ ] Browser Console
- [ ] DNS settings

> Explanation: The attribution conditions of the data layer cannot be bypassed at any entry point.
:::
