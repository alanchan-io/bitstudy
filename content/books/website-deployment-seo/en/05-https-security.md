---
title: 'HTTPS and website security headers'
order: 5
level: 2
minutes: 22
summary: 'Enable TLS credentials with auto-renewal, force HTTPS, handle mixed content, and patch critical security headers like CSP.'
---

:::note[📌 Chapter Focus]
Without HTTPS, passwords and forms would be like postcards on the Internet; with HTTPS, but lacking security headers, several important guardrails are still missing.
:::

## 5-1 TLS certificates and automatic renewal

HTTPS requires a valid TLS certificate to prove domain identity. Modern practices almost always automate issuance and renewal by the hosting platform or Let's Encrypt:

| Method | Fit | Description |
| --- | --- | --- |
| Platform hosting certificate | Static/platform hosting | Automatic issuance and renewal after binding domain name |
| Let's Encrypt + Certbot | Self-built VPS | Free, 90-day validity, cron automatic renewal |
| Paid commercial certificate | Specific business needs | Including verification and insurance, more procedures |

:::warning[⚠️ Common Mistake]
Expired credentials are one of the most common causes of online failures. After enabling automatic renewal, you still need to set an "alarm 30 days before expiration" and check it quarterly to avoid silent failure of the renewal script.
:::

The certificate should cover both `example.com` and `www.example.com` (or set up SAN), and confirm that the relay certificate chain is complete.

:::example[📝 Example 1：Choose a voucher plan]
**Question:** For a personal website hosted on Cloudflare Pages, do I need to use Certbot to apply for a certificate?

**Steps:**

1. The platform has integrated automatic TLS, which will automatically issue and renew the domain name after binding it.
2. Self-management adds another schedule that may go wrong.
3. Just confirm that HTTPS is in effect and automatically convert http to https.

**Answer:** No; use platform automated credentials and regularly verify renewal and expiration dates.
:::

:::example[📝 Example 2：VPS automatic renewal]
**Question:** How to avoid expiration after 90 days when building a self-built Nginx certificate using Let's Encrypt?

**Steps:**

1. Install Certbot and set up `certbot renew --dry-run` authentication.
2. Confirm that systemd timer or cron is executed regularly, and Nginx reload is triggered after renewal.
3. Set up expiration date alarms to avoid silent renewal failures.

**Answer:** Automatic renewal + drill + alarm, all three are required.
:::

:::try[🧪 Try It]
Use your browser to check your site's credentials: issuer, covered domain, expiration date, and confirm that `http://` will automatically go to `https://`.
:::

:::key[🔑 Key Terms]
**TLS Certificate **: Proves a domain's identity and enables encrypted electronic files.** Let's Encrypt **: A free, automated credential authority.** SAN **: Multiple domain names listed in the certificate.
:::

:::quiz[🧠 Quick Quiz 5-1]
**1. The typical validity period of a Let's Encrypt credential is approximately?**
- [x] 90 days
- [ ] 10 years
- [ ] permanent
- [ ] 1 day

> Explanation: The short-term validity design requires automatic renewal.

**2. What's most important when using Let's Encrypt on your self-built VPS?**
- [ ] Remember to renew manually
- [x] Set up automatic renewal and verify regularly
- [ ] Turn off HTTPS
- [ ] Only use http

> Explanation: Automation + alarms can avoid overdue shutdowns.

**3. What is the function of the certificate SAN field?**
- [ ] Store password
- [x] List multiple domains for which the certificate applies
- [ ] Set DNS TTL
- [ ] Compress pictures

> Explanation: One certificate can cover both the root domain name and www.
:::

## 5-2 Enforcing HTTPS, HSTS and mixed content

After enabling the credentials, you must also ensure that visitors **must use encrypted connections **:

1. **HTTP → HTTPS 301 Permanent Redirect **: Set at the CDN or server level.
2. **HSTS header **: `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`, tells the browser to connect directly via HTTPS in the future to resist downgrade attacks. Make sure all subdomains support HTTPS before enabling preload.
3. **Clear mixed content **: If an HTTPS page loads images, scripts or styles from `http://`, the browser will block or warn you, and it may be tampered with in the process.

```html
<!-- 避免 -->
<img src="http://example.com/a.jpg">
<!-- 使用相對路徑或 https -->
<img src="/images/a.jpg">
```

:::example[📝 Example 1：Fix mixed content]
**Question:** Browser DevTools warns "Mixed Content: Loading http://cdn.old.com/lib.js", how to fix it?

**Steps:**

1. Convert the resource to HTTPS or download it to your own website and serve it with a relative path.
2. If the old CDN does not support HTTPS, you should change providers or remove the resource.
3. Avoid hardcoding `http://` in `<script>`.

**Answer:** Change all resources to HTTPS/relative paths and confirm in DevTools that there are no warnings.
:::

:::example[📝 Example 2：Be careful about enabling HSTS preload]
**Question:** The webmaster added all subdomains to HSTS preload, but `old.example.com` still only supports HTTP. what happens?

**Steps:**

1. The browser will force HTTPS for all subdomains.
2. `old.example.com` will not be able to be opened, and users cannot click "Continue" to skip it.
3. Preload removal requires lengthy review and cache updates, which has far-reaching consequences.

**Answer:** Before enabling preload, you must first confirm that all subdomains support HTTPS, or do not use includeSubDomains first.
:::

:::try[🧪 Try It]
Use the Console and Network panels of your browser's DevTools to check the website for mixed content warnings and confirm that HTTP requests are returning 301 to HTTPS.
:::

:::key[🔑 Key Terms]
**HSTS **: Security header that requires browsers to only use HTTPS connections.** Mixed content **: When an HTTPS page loads HTTP resources.** 301 Redirect **: Status code for permanent relocation, suitable for HTTP→HTTPS.
:::

:::quiz[🧠 Quick Quiz 5-2]
**1. Which status code should be used when converting HTTP to HTTPS?**
- [ ] 302 Temporarily
- [x] 301 permanent
- [ ] 404
- [ ] 500

> Explanation: Permanent redirection allows search engines to focus their weight on the HTTPS version.

**2. What is the main function of HSTS?**
- [ ] Compress pictures
- [x] Require browsers to connect only via HTTPS to prevent downgrade attacks
- [ ] Automatic backup
- [ ] Speed ​​up DNS

> Explanation: Avoid first-time connections being downgraded to clear text HTTP.

**3. HTTPS page still loading `http://` image?**
- [ ] Normal display
- [x] Blocked or warned as mixed content
- [ ] Automatically upgrade encryption
- [ ] Increase SEO score

> Explanation: Violates page integrity and confidentiality and should use HTTPS instead.
:::

## 5-3 CSP, nosniff and Referrer-Policy

In addition to HTTPS, adding a few lines of HTTP response headers can significantly reduce the risk of XSS and information leakage:

| header | example | purpose |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' https:` | Limit the scripts, styles and resource sources that can be loaded |
| `X-Content-Type-Options` | `nosniff` | Disable browsers from guessing file types |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | When crossing sites, only the source is sent without the complete path |
| `X-Frame-Options` | `DENY` | Prevent pages from being embedded in iframes and click hijacking |
| `Permissions-Policy` | `camera=(), microphone=()` | Disable unused browser permissions |

```http
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
```

:::tip[💡 Tip]
CSP first observes the violation report with `Content-Security-Policy-Report-Only` to confirm that it does not accidentally block legitimate resources, and then officially activates it. If you use inline script, give priority to changing it to an external file or adding a nonce/hash, rather than opening `'unsafe-inline'` hastily.
:::

:::example[📝 Example 1：Write a set of headers for a static website]
**Question:** For a purely static portfolio (CSS/JS/images from my own domain, no third-party scripts), what headers are recommended?

**Steps:**

1. `Content-Security-Policy: default-src 'self'; object-src 'none'`.
2. `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`.
3. `Referrer-Policy: strict-origin-when-cross-origin`.

**Answer:** The above four items, plus HTTPS and HSTS, cover most basic protections.
:::

:::example[📝 Example 2：Step by step import of CSP]
**Question:** After launching strict CSP directly, one of the embedded maps on the website suddenly went blank. How to make safe adjustments?

**Steps:**

1. First use Report-Only mode to collect a list of blocked resources.
2. Only whitelist legal sources for this map (e.g. `frame-src https://maps.example`).
3. Make sure everything is correct before officially launching it to avoid opening the entire site `'unsafe-inline'`.

**Answer:** Iterate in the manner of Report-Only → Precision Whitelist → Officially enabled.
:::

:::try[🧪 Try It]
Include the above security headers in the hosting platform or `_headers` archive, and use DevTools or `curl -I` to confirm that the response indeed has these headers.
:::

:::key[🔑 Key Terms]
**CSP **: Restricting the headers of resources that can be loaded and executed on a page is an important aspect of preventing XSS.** nosniff **: Disable MIME guessing.** Referrer-Policy **: Controls how much source URL information is disclosed for cross-site requests.
:::

:::quiz[🧠 Quick Quiz 5-3]
**1. What is the function of `X-Content-Type-Options: nosniff`?**
- [ ] Disable caching
- [x] Prevent the browser from ignoring the declared Content-Type to guess the type
- [ ] Force HTTPS
- [ ] block crawlers

> Explanation: Reduce the risk of uploaded files being executed as scripts.

**2. The most important thing about CSP is prevention?**
- [x] XSS and unauthorized resource loading
- [ ] Hard drive aging
- [ ] DNS Expiration
- [ ] Password too short

> Explanation: Whitelist restricts executable scripts and resource sources.

**3. What are the more robust steps for importing CSP?**
- [ ] Go online directly and strictly
- [x] First use Report-Only to observe, then make precise adjustments and officially launch it.
- [ ] open unsafe-inline
- [ ] Don't do any testing

> Explanation: This can avoid accidentally blocking legitimate functions and then over-relaxing them.
:::

:::challenge[🔥 Challenge]
Design a complete HTTPS and security header configuration for your website: certificate origin and renewal, HTTP→HTTPS redirection, HSTS policy, CSP and other headers, and write out verification instructions.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| SSL Labs Server Test | Check TLS settings and levels | Free | Must test after going online |
| `curl -I` | View HTTP headers | Built-in | Quick verification |
| securityheaders.com | Score Security Headers | Free | Health Checks and Tracking |
| Certbot | Let's Encrypt automatic renewal | Free | Self-built VPS |
:::

:::exam[🏆 Chapter Exam：Chapter 5]
**1. What does a TLS certificate mainly verify?**
- [ ] Server hardware model
- [x] Domain identity and enable encrypted channel
- [ ] Image resolution
- [ ] lines of code

> Explanation: Avoid connecting to fake websites and protect your transmissions.

**2. What does mixed content mean?**
- [ ] Mixing different fonts
- [x] HTTPS page loads HTTP resources
- [ ] Mixing HTML and CSS
- [ ] multiple pictures

> Explanation: All should be changed to HTTPS or relative paths.

**3. What should be confirmed before enabling HSTS preload?**
- [x] All subdomains support HTTPS
- [ ] There are several pictures on the homepage
- [ ] Is the domain name cheap?
- [ ] Whether to use a CDN

> Explanation: After preload takes effect, it cannot be skipped by users and affects all subdomains.

**4. What does `X-Frame-Options: DENY` protect?**
- [x] Clickjacking
- [ ] SQL injection
- [ ] Brute force cracking
- [ ] DNS hijacking

> Explanation: Prevent your own pages from being embedded in iframes from other sites to lure clicks.

**5. `Referrer-Policy` control?**
- [x] How much source URL information is requested to carry
- [ ] browser font
- [ ] TLS version
- [ ] cache time

> Explanation: Prevent the complete path or parameters from being leaked through Referer.

**6. Does Let's Encrypt require manual annual renewal?**
- [ ] Required, and cannot be automatically
- [x] Can be automatically renewed through tools such as Certbot
- [ ] Never need to continue
- [ ] can only pay

> Explanation: 90-day validity paired with automation is standard practice.

**7. What does `default-src 'self'` in CSP mean?**
- [ ] any origin allowed
- [x] By default, only source resources from the same source are allowed
- [ ] Turn off JavaScript
- [ ] Only HTTP allowed

> Explanation: Use the same source as the default whitelist, and then release it one by one when necessary.

**8. At which layer should the 301 redirect from HTTP to HTTPS be located?**
- [ ] Only in front-end JS
- [x] CDN or server layer
- [ ] DNSTXT
- [ ] Browser bookmarks

> Explanation: The most reliable processing at the edge/server, even the first request is protected.

**9. What is the most straightforward instruction to verify security headers?**
- [x] curl -I https://example.com
- [ ] ping example.com
- [ ] nslookup
- [ ] ipconfig

> Explanation: `curl -I` can view response headers.

**10. What is the better solution if CSP blocks legitimate scripts?**
- [ ] Just turn off CSP
- [x] Precisely add trusted sources or nonces instead of open unsafe-inline
- [ ] Change the entire site to http
- [ ] Delete web page

> Explanation: Maintain a minimum whitelist to retain the protection effect.
:::
