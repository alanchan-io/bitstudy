---
title: 'Select domain name and DNS settings'
order: 2
level: 2
minutes: 22
summary: 'From the selection of top-level domains, registration and privacy settings, to the practice of A/CNAME/MX/TXT records and TTL, transmission time.'
---

:::note[📌 Chapter Focus]
The domain name is the house number of the website, and the DNS is the phone book that points the house number to the house. If the setting is wrong, the website or mailbox may "not find this person".
:::

## 2-1 Choosing and registering a domain: top-level domains, privacy and renewal

When choosing a domain name, you should take into account the factors that are **easy to remember, easy to read, trustworthy and long-term **:

| Considerations | Suggestions |
| --- | --- |
| Top-level domain (TLD) | `.com` has the highest versatility; `.tw`/`.hk` has a local feel; `.dev`/`.io` is suitable for technical products |
| Length and spelling | Short, avoid confusing letters (such as `l`/`1`, `0`/`O`), and don’t have too many hyphens |
| Trademarks and similarities | Search trademarks and existing websites before registration to avoid infringement |
| WHOIS Privacy | Turn on privacy protection to prevent your address and phone number from being harassed by crawlers |
| Registrar and Renewal | Look at the renewal price instead of the first-year price, and confirm the automatic renewal, transfer policy and support |

:::warning[⚠️ Common Mistake]
They only paid attention to the $1 discount in the first year, but did not turn off automatic renewal or check the renewal price, and were suddenly charged a high fee in the second year; or tied the domain name and the domain administrator account to a single mailbox, and the domain name was transferred after the mailbox was lost.
:::

:::example[📝 Example 1：Compare two candidate domain names]
**Question:** Candidate A: `alan-design.com`; Candidate B: `a1an_d3sign.xyz`. Which one is more suitable as a personal brand?

**Steps:**

1. A is easy to pronounce, spell, and speak, and `.com` is highly versatile.
2. B confuses `1/l`, `3/e` with the bottom line and is almost impossible to convey correctly when spoken.
3. B's `.xyz` is also more likely to be mistaken by users as a suspicious link.

**Answer:** Choose A; readability and trustworthiness are more important than saving a few characters.
:::

:::example[📝 Example 2：Protect domain name accounts]
**Question:** The domain name registrar account only uses a long-term unorganized mailbox, and there is no MFA. How to reinforce it?

**Steps:**

1. Use a primary, protected mailbox instead, and enable passkeys or TOTP.
2. Turn on the registrar lock and automatic renewal, and confirm that the contact email is valid.
3. Store recovery codes and account information in a password manager and check expiration dates regularly.

**Answer:** The domain name is the root of the website and should be protected against high-value accounts.
:::

:::try[🧪 Try It]
Come up with three candidate domain names, check each one for readability, trademark similarity, renewal price and WHOIS privacy settings, select one and record the registration expiration date.
:::

:::key[🔑 Key Terms]
**Domain name **: A website name that is easy to remember.** TLD **: Top-level domain, such as `.com`, `.tw`, `.dev`.** WHOIS Privacy **: A service that hides registrant contact information.** Registration Lock **: Protection against unauthorized transfer of domain names.
:::

:::quiz[🧠 Quick Quiz 2-1]
**1. When choosing a domain name, why is the renewal price more important than the first year?**
- [ ] Different fonts
- [x] There is often a discount in the first year, and if you hold it for a long time, it depends on the renewal.
- [ ] DNS renewal only
- [ ] cannot be transferred

> Explanation: Domain names need to be renewed every year, so the total long-term cost should be compared.

**2. Which domain name is best for dictating to clients?**
- [ ] x8d_9q.xyz
- [x] alan-studio.com
- [ ] a1an-studio.top
- [ ] www-www-1.info

> Explanation: Clear, less confusing, and the TLD is credible.

**3. What is the main use of WHOIS privacy?**
- [ ] Speed up DNS
- [x] Prevent the registrant’s address and phone number from being made public
- [ ] Automatic renewal
- [ ] Compress website

> Explanation: Reduce the risk of personal information being collected and harassed.
:::

## 2-2 DNS records: A, AAAA, CNAME, MX, TXT

DNS translates domain names into IPs and handles email and authentication. Most common record types:

| Type | Point to | Purpose |
| --- | --- | --- |
| `A` | IPv4 address | `example.com → 203.0.113.10` |
| `AAAA` | IPv6 address | `example.com → 2001:db8::1` |
| `CNAME` | Another domain name | `www → example.com`, pointing to the hosting platform |
| `MX` | Mail server | Let `name@example.com` receive mail |
| `TXT` | Any text | Domain verification, SPF, DKIM records |
| `NS` | Name Servers | Specify who manages the DNS for this domain |

The root domain name (`example.com`) and `www.example.com` are two different names. Usually, `www` is set to `CNAME` to point to the root domain name, so that both can connect to the same website. Modifying the MX may affect mailbox sending and receiving. Be sure to back up the original records first.

:::example[📝 Example 1：Plan basic DNS records]
**Question:** There is already a domain name `example.com`, and the hosting platform has given it IP `203.0.113.10`, and hopes that `www.example.com` can also be opened, and the mailbox is given to Gmail. List records.

**Steps:**

1. `A  @  203.0.113.10` (root domain name).
2. `CNAME  www  example.com` (or point to a platform-provided target).
3. `MX  @  1 SMTP.GOOGLE.COM` (set according to vendor documentation) + necessary TXT verification.

**Answer:** A is responsible for the root URL, CNAME is responsible for www, MX and TXT are responsible for emails.
:::

:::example[📝 Example 2：Choice of CNAME and A]
**Question:** The hosting platform requires the root domain name to point to a platform URL such as `$NAME`, but the DNS standard does not allow a CNAME for the root domain name. what to do?

**Steps:**

1. Some DNS providers provide ALIAS/ANAME/CNAME Flattening, which can be resolved into A records at the root.
2. Or regularly obtain the platform IP and update the A record.
3. If the platform supports proxies such as Cloudflare, it can also be handled by its file settings.

**Answer:** Use your DNS provider's ALIAS/ANAME (or CNAME flattening) and don't set up a CNAME at the root that violates the rules.
:::

:::try[🧪 Try It]
On the domain name you own or use for practice, add `A` and `CNAME`, and use `nslookup` or `dig` to confirm the resolution result.
:::

:::key[🔑 Key Terms]
**A record **: Domain name points to an IPv4 address.** CNAME **: A domain name points to another domain name (alias).** MX **: Mail exchange records.** TXT **: Commonly used for domain ownership and email security verification.
:::

:::quiz[🧠 Quick Quiz 2-2]
**1. To point `www.example.com` to `example.com`, usually use?**
- [ ] MX
- [x] CNAME
- [ ] TXT
- [ ] NS

> Explanation: CNAME aliases one name to another.

**2. To enable `user@example.com` to receive emails, what settings are required?**
- [ ] A record
- [x] MX records
- [ ] CNAME
- [ ] TTL

> Explanation: MX specifies the server responsible for mail for this domain.

**3. What kind of record are SPF and DKIM verification usually stored in?**
- [x] TXT
- [ ] A
- [ ] MX
- [ ] CNAME

> Explanation: Email verification information is published as a TXT record.
:::

## 2-3 TTL, propagation time and common settings errors

**TTL (Time To Live)** is the number of seconds that DNS records can be cached. The longer the TTL, the faster the parsing and the fewer queries; the shorter the TTL, the faster the modification will take effect.

- 24 to 48 hours before preparing to migrate the website, lower the TTL (such as 300 seconds) to make the switch smoother.
- After stabilization, increase it (such as 3600 or 86400 seconds) to reduce the burden of recursive DNS.
-Downstream ISPs and operating systems may still delay updates based on their own caches, so "propagation" is not immediate and often takes minutes to hours.

Common mistakes:

| Error | Symptoms | How to check |
| --- | --- | --- |
| Only one side of the root domain name and www | One kind of URL can be opened, the other 404 | Both sides are `nslookup` |
| CNAME conflicts with other records | Some services are abnormal | Check that the same name cannot coexist CNAME and A/TXT |
| Forgot to change NS | I changed the record at the registrar but it didn't take effect | Confirm that the authoritative NS points to the service that actually manages DNS |
| Misspelled IP or target | Connected to wrong location or timed out | ZZI47​​ZZ Check |

:::example[📝 Example 1：TTL when planning migration]
**Question:** I'm moving my website from Platform A to Platform B this week, how do I schedule the TTL to avoid visitors seeing a mix of New/Old?

**Steps:**

1. Reduce A/CNAME TTL to 300 seconds 24–48 hours before migration.
2. After the new platform is ready and verified, switch the record to the new IP/target.
3. After observing stabilization for 24–48 hours, adjust the TTL back to more than 3600 seconds.

**Answer:** First lower TTL → switch → observe → call back to reduce the chaos caused by cache.
:::

:::example[📝 Example 2：Diagnosis "The record was changed but it did not take effect"]
**Question:** The user changed the A record in the DNS management background, but the browser still connects to the old site. How to investigate in an organized manner?

**Steps:**

1. First use `dig @8.8.8.8 +short example.com` to see the value obtained by the public parser.
2. Confirm that the authoritative NS points to the currently modified DNS service.
3. If the public has been updated but the local machine has not changed, it is a local/ISP cache and you can wait for the TTL to expire or flush the DNS.

**Answer:** Authoritative NS → public analysis → local cache, layer-by-layer comparison.
:::

:::try[🧪 Try It]
Use `nslookup` or `dig` to query the A, CNAME, MX, TXT record and TTL of a frequently used domain name, record it and explain the purpose of each entry.
:::

:::key[🔑 Key Terms]
**TTL **: The number of seconds the cache of DNS records remains alive.** Authoritative Name Server **: The official server responsible for answering the domain name record.** DNS propagation **: The process by which caches at all levels gradually update records.
:::

:::quiz[🧠 Quick Quiz 2-3]
**1. How should I adjust the TTL before switching website IP?**
- [ ] Turn it to the highest
- [x] Turn down early (e.g. 300 seconds)
- [ ] Delete A record
- [ ] Change to MX

> Explanation: Short TTL allows each parser to get new values faster after switching.

**2. I changed the record at the registrar but it didn't take effect at all. What's the most likely possibility?**
- [ ] TTL too short
- [x] Authoritative NS points to another DNS service
- [ ] Browser is too new
- [ ] HTTPS is not enabled

> Explanation: Must be modified on the actual authoritative DNS service.

**3. Which of the following records should not exist with the same name as a CNAME record?**
- [x] A record
- [ ] NS records
- [ ] SOA records
- [ ] No conflict

> Explanation: The DNS standard does not allow CNAME and other data records for the same name.
:::

:::challenge[🔥 Challenge]
Write a complete DNS setting table for a personal website that is about to go online: root domain name and www, hosting platform target, email MX, SPF TXT, TTL policy, as well as switching and verification steps on the day of migration.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| `dig` / `nslookup` | Query and verify DNS | Built-in/free | Must-learn diagnosis |
| Cloudflare DNS | Fast and Authoritative DNS + Proxy | Free/Paid | Common Top Picks |
| DNSViz | Visual inspection of DNS settings | Free | Advanced debugging |
| MXToolbox | Check MX/SPF/Blacklist | Free/Paid | Email Settings Acceptance |
:::

:::exam[🏆 Chapter Exam：Chapter 2]
**1. What is the core function of DNS?**
- [ ] Compress pictures
- [x] Resolve domain names into IP and other records
- [ ] Encrypt hard drive
- [ ] Generate HTML

> Explanation: It is the name resolution system of the Internet.

**2. What is the relationship between the root domain names `example.com` and `www.example.com`?**
- [ ] Automatically the same
- [x] Two different names need to be set separately.
- [ ] Can only choose one
- [ ] Automatically merged by browser

> Explanation: Organizations need to explicitly set up both and decide whether to forward each other.

**3. Which record should be used for IPv6 addresses?**
- [ ] A
- [x] AAAA
- [ ] MX
- [ ] TXT

> Explanation: AAAA is responsible for IPv6 resolution.

**4. What does a DNS authoritative server mean?**
- [ ] Fastest public DNS
- [x] The server that officially stores and answers the domain name record
- [ ] user's browser
- [ ] Registrar’s customer service

> Explanation: Modification of records must be done on the authoritative side.

**5. TTL = 86400 means caching?**
- [ ] 86 seconds
- [x] 1 day
- [ ] 1 hour
- [ ] 1 week

> Explanation: 86400 seconds = 24 hours.

**6. Turn on WHOIS privacy for?**
- [ ] speed up website
- [x] Hide registrant personal contact information
- [ ] Automatic backup
- [ ] Enable HTTPS

> Explanation: Reduce personal information exposure and harassment.

**7. Which action will directly affect the receipt of mails in the existing mailbox?**
- [ ] Increase TTL
- [x] Changing MX records by mistake
- [ ] Add TXT
- [ ] Change page title

> Explanation: MX determines the mail delivery destination.

**8. When is ALIAS/ANAME appropriate?**
- [x] The root domain name needs to point to the domain name provided by the platform rather than a fixed IP
- [ ] Set SPF
- [ ] Compress CSS
- [ ] Delete cache

> Explanation: It complements the limitation that the root domain name cannot be set to a standard CNAME.

**9. `dig +short example.com` main display?**
- [ ] Full HTML
- [x] Condensed answers such as the parsed IP
- [ ] Cookie list
- [ ] Image size

> Explanation: Often used to quickly verify DNS validity and values.

**10. What is the main protection of registrar lock?**
- [ ] DNS cache
- [x] Unauthorized domain name transfer
- [ ] DDoS
- [ ] XSS

> Explanation: Additional unlocking procedures are required to transfer domain names.
:::
