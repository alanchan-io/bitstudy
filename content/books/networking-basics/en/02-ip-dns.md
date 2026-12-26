---
title: 'IP, Domains, and DNS'
order: 2
level: 2
minutes: 23
summary: 'Understand the purpose of IP addresses through the "street address" analogy, compare IPv4 and IPv6 and their transition, follow the domain name hierarchy to see how DNS resolves names into addresses, and finally use nslookup and dig to inspect records behind a URL yourself.'
---

:::note[📌 Chapter Highlights]
In the previous chapter, we saw that the browser must first convert `example.com` into an IP address before it knows where to send data. This chapter lays it all out: what an IP address really is, why we need IPv6, how domain names are organized hierarchically, and how DNS—the "phone book of the Internet"—works. By the end, you will not only explain "what happens after typing a URL," but also look up a domain's records yourself and understand caching and common resolution failures.
:::

## 2-1 What Is an IP Address

If a network is a city and devices are households, then an **IP address** is each household's street address. Formally called an "Internet Protocol address," it is a logical address used at the IP layer to uniquely identify a network interface and enable packets to find their destination.

Every device going online—whether a phone, laptop, or server—gets at least one IP address. When sending a packet, the IP header records both the **source address** and **destination address**, allowing routers to decide where to send the next hop.

| Property | Description |
| --- | --- |
| Logical address | Assigned at the network layer; changes with the network you join, unlike a physical MAC address burned into the network card |
| Hierarchical structure | Composed of a "network prefix + host part," making it easy for routers to look up by network rather than per host |
| Uniqueness | On the public Internet, public IP addresses must be globally unique |
| Mutability | Home broadband IPs are often dynamically assigned by ISPs; servers usually use static IPs |

An important distinction: **IP addresses are divided into public and private**. Public addresses are directly routable on the Internet; private addresses (like `192.168.x.x`, `10.x.x.x`, `172.16.x.x` to `172.31.x.x`) are used only inside homes or companies. Your phone and computer at home likely hold private addresses, sharing a single public IP to access the Internet via your router's **NAT (Network Address Translation)**.

A subnet mask or prefix length (like `/24`) marks "how many leading bits are the network and how many trailing bits are the host." For example, `192.168.1.10/24` means the first 24 bits belong to the network; hosts in the same subnet can talk directly, while crossing subnets requires a router.

:::tip[💡 Quick Tip]
At work or home, run `ipconfig` (Windows) or `ip addr` (macOS/Linux) to view your assigned IP address, subnet mask, and default gateway. Then visit a "what is my IP" service and compare the two: if they differ, you are behind NAT, and the outside world sees your router's public address.
:::

:::warning[⚠️ Common Mistakes]
Confusing IP addresses with MAC addresses. A MAC address is a fixed physical address assigned at the factory, valid only within the "same local area network" to pass frames to the next device. An IP address is a logical address that crosses multiple networks for end-to-end addressing. At every router hop, MAC addresses change to the next hop's, while source and destination IP addresses usually stay the same.
:::

:::example[📝 Example 1: Reading Subnets and Prefixes]
**Question**: One computer has the address `192.168.1.25/24`, another has `192.168.1.100/24`, and a third has `192.168.2.5/24`. Which ones are in the same subnet and can communicate directly?

**Steps**:

1. `/24` means the first 24 bits (the first three octets) are the network part, and the last octet is the host part.
2. The first two machines both have the network part `192.168.1`, so they belong to the same subnet.
3. The third machine's network part is `192.168.2`, different from the first two, so it requires routing.

**Answer**: `192.168.1.25` and `192.168.1.100` are in the same subnet and can communicate directly; `192.168.2.5` is in another subnet and must be reached via the default gateway (router).
:::

:::example[📝 Example 2: Private Addresses and NAT]
**Question**: Three devices at home have IPs `192.168.1.11`, `192.168.1.12`, and `192.168.1.13`, sharing a public IP `203.0.113.7` through a router. When `192.168.1.11` requests a website, what will be the destination IP of the packet returned by the website, and why?

**Steps**:

1. Private addresses are not routable on the public Internet, so the router performs NAT on outbound packets, rewriting the source IP to the public IP `203.0.113.7` (and recording the port mapping).
2. The website only sees `203.0.113.7`, so the response's destination IP is this public address.
3. When the router receives the response, it forwards it back to `192.168.1.11` using the recorded mapping.

**Answer**: The destination IP is `203.0.113.7`. NAT allows multiple internal devices to share one public IP, using an "IP + port" mapping table to route return data back to the right internal device.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is the primary role of an IP address in a network?**
- [x] Logical addressing so packets can find their destination across networks
- [ ] Uniquely identifying network card hardware forever
- [ ] Encrypting packet contents

> Explanation: IP is a network-layer logical address that spans networks; MAC is the hardware-level physical address.

**2. Which of the following falls in a private IP address range?**
- [x] 192.168.1.10
- [ ] 8.8.8.8
- [ ] 1.1.1.1

> Explanation: `192.168.0.0/16` is a private range defined by RFC 1918; 8.8.8.8 and 1.1.1.1 are public DNS service addresses.

**3. Which statement about the `/24` prefix length is correct?**
- [x] The first 24 bits are the network part, and the remaining 8 bits are the host part
- [ ] Exactly 24 hosts are available
- [ ] Indicates the 24th router

> Explanation: IPv4 has 32 bits total; `/24` means 24 network bits and 8 host bits, holding 256 addresses (including network and broadcast addresses).
:::

## 2-2 IPv4 and IPv6

Two generations of the IP protocol currently coexist on the Internet: **IPv4** and **IPv6**. Understanding their differences explains why addresses come in two distinct formats and why transitioning to IPv6 is necessary.

| Comparison | IPv4 | IPv6 |
| --- | --- | --- |
| Address length | 32 bits | 128 bits |
| Notation | Dotted decimal, e.g., `203.0.113.7` | Colon-separated hex, e.g., `2001:db8::1` |
| Total addresses | ~4.3 billion | ~3.4 × $10^{38}$ |
| Subnet prefix | Commonly `/24`, `/16` | Commonly `/64` |
| Header | More complex, includes checksum | Simplified, fixed length for fast forwarding |
| NAT requirement | Widely required | Designed for direct end-to-end addressing (NAT still optional) |
| Status | Exhausted, prolonged by NAT | Gradually adopted as the long-term solution |

IPv4's 32 bits can provide at most ~4.3 billion addresses, far fewer than the number of connected devices worldwide. To cope with the shortage, the industry developed stopgaps like NAT, private address reuse, and CIDR (Classless Inter-Domain Routing), but the fundamental fix is IPv6's vast address space.

IPv6 notation has two convenient shortening rules: leading `0`s in each group can be omitted, and consecutive all-zero groups can be compressed once with `::`. Thus `2001:0db8:0000:0000:0000:0000:0000:0001` shortens to `2001:db8::1`. Note that `::` can appear **only once** per address; otherwise it is ambiguous how many groups of zeros were omitted.

During the transition, most systems use **dual-stack**: supporting both IPv4 and IPv6, preferring IPv6 and falling back to IPv4 if it fails. That is why a single domain often has both an A record (IPv4) and an AAAA record (IPv6).

:::tip[💡 Quick Tip]
To remember IPv6 compression rules, stick to "drop leading zeros, compress consecutive zeros, compress only once." To verify an address, expand `::` back into the missing `0000` groups until you have 8 groups of 4 hex digits. When unsure, verify with `ping -6` or inspect the domain's AAAA records.
:::

:::warning[⚠️ Common Mistakes]
Assuming IPv6 is just "longer IPv4" and that the two can talk directly. IPv4 and IPv6 are distinct protocols with different address formats and packet headers; **an IPv6-only client cannot directly connect to an IPv4-only server** without dual-stack, tunneling, or translation. Another common error is writing `::` twice, which creates parsing ambiguity.
:::

:::example[📝 Example 1: Expanding a Compressed IPv6 Address]
**Question**: Expand `2001:db8::1` into its full eight-group hexadecimal format, and determine whether `2001::db8::1` is valid.

**Steps**:

1. `2001:db8::1` explicitly lists 3 groups (`2001`, `db8`, `1`), so 5 groups are missing; `::` represents five `0000` groups.
2. Expanded: `2001:0db8:0000:0000:0000:0000:0000:0001`.
3. `2001::db8::1` contains `::` twice, so the number of compressed zero groups in each spot cannot be uniquely determined.

**Answer**: The full format is `2001:0db8:0000:0000:0000:0000:0000:0001`; `2001::db8::1` is invalid because `::` can appear at most once in a single address.
:::

:::example[📝 Example 2: Why Can Five Billion Devices Still Use IPv4?]
**Question**: Worldwide connected devices exceed IPv4's 4.3 billion address limit, yet most people still get online normally. Name two mechanisms and explain their roles.

**Steps**:

1. NAT (Network Address Translation): Lets an entire home or corporate network share a handful of public IPs, using "ports" to distinguish internal connections.
2. Private address reuse: Different homes can all use `192.168.1.x` simultaneously because these addresses are only valid inside local networks and never enter public routing.

**Answer**: Thanks to NAT and private address reuse, vast numbers of devices share limited public IPv4 addresses. However, this complicates end-to-end connectivity and requires extra traversal handling, which is why IPv6 remains the long-term solution.
:::

:::quiz[🧠 Quiz 2-2]
**1. What is the length of an IPv6 address?**
- [x] 128 bits
- [ ] 32 bits
- [ ] 64 bits

> Explanation: IPv4 is 32 bits, while IPv6 is 128 bits, solving address exhaustion.

**2. Which of the following is a valid compressed IPv6 notation?**
- [x] 2001:db8::1
- [ ] 2001::db8::1
- [ ] 2001:db8:::1

> Explanation: `::` compresses consecutive zero groups and may appear only once per address, never as three colons.

**3. What does "dual-stack" refer to?**
- [x] A host or system supporting both IPv4 and IPv6, choosing as needed
- [ ] Bonding two IPv4 addresses together
- [ ] Using two network cables to increase bandwidth

> Explanation: Dual-stack is the common transition approach allowing devices to speak both protocol generations.
:::

## 2-3 Domain Names and DNS Resolution

Nobody wants to memorize `203.0.113.7`, but everyone remembers `example.com`. A **domain name** is a human-friendly name given to an IP address, and **DNS** (Domain Name System) translates names into addresses.

Domains are **hierarchical**, read from right to left, with higher levels on the right:

| Level | Example (`www.example.com`) | Description |
| --- | --- | --- |
| Root | Implied `.` | Topmost level, pointing to top-level domain servers |
| Top-Level Domain (TLD) | `com` | e.g., `com`, `org`, `tw`, `edu` |
| Second-Level Domain | `example` | Registered, owned, and managed by the registrant |
| Subdomain | `www` | Divided by the domain owner, e.g., `api`, `mail` |

When you query `www.example.com`, DNS does not consult a single super-database; instead it performs a **distributed, hierarchical** lookup:

1. The browser checks its local cache and the OS `hosts` file.
2. If not found, it asks a **recursive resolver** (usually provided by your ISP or public DNS like `8.8.8.8` / `1.1.1.1`).
3. The resolver queries in order: root server → TLD server → the domain's **authoritative name server**, getting the answer.
4. The resolver caches the result (for the record's TTL, Time To Live) and returns it to your computer.

DNS stores more than just A records; multiple record types serve different purposes:

| Record Type | Purpose | Example |
| --- | --- | --- |
| A | Domain → IPv4 address | `example.com → 203.0.113.7` |
| AAAA | Domain → IPv6 address | `example.com → 2001:db8::1` |
| CNAME | Alias → another domain | `www.example.com → example.com` |
| MX | Mail server responsible for receiving email | `example.com → mail.example.com` |
| TXT | Arbitrary text, often for verification or SPF | `v=spf1 ...` |
| NS | Points to the domain's authoritative name servers | `example.com → ns1.example.com` |

TTL (Time To Live) decides how long an answer may be cached. Longer TTLs mean faster lookups and lower load, but slower propagation of changes; shorter TTLs offer more flexibility when switching servers, at the cost of extra latency and server load.

:::tip[💡 Quick Tip]
To verify whether a domain change has propagated, cross-check with `nslookup` against different public DNS servers (e.g., `nslookup example.com 8.8.8.8`) and watch the returned TTL. If you still get an old value locally, the cache may not have expired yet—wait for the TTL to expire or flush your local DNS cache (`ipconfig /flushdns` on Windows).
:::

:::warning[⚠️ Common Mistakes]
Mixing up "DNS resolution" with "establishing a connection." DNS only "looks up the answer" and returns records like IP addresses; actually transferring data, establishing TCP, and performing the TLS handshake all happen *after* getting the address. Another misconception is thinking DNS returns only one address: popular domains often return multiple A records to balance traffic.
:::

:::example[📝 Example 1: Tracing a Recursive Lookup]
**Question**: Describe the steps a recursive resolver takes to answer a query for `www.example.com`. How does the flow change if the resolver already has a cached record whose TTL has not expired?

**Steps**:

1. Your computer checks its local cache; on a miss, it asks the recursive resolver.
2. Without a cache entry, the resolver asks a root server "Who manages `.com`?" → gets the TLD server address.
3. It asks the `.com` server "Who manages `example.com`?" → gets the authoritative name server address.
4. Finally, it asks the authoritative server "What is the A record for `www.example.com`?" → gets the IP, caches it, and returns it.
5. If the resolver already has an unexpired cache entry, it returns the answer immediately, skipping steps 2–4.

**Answer**: The full path is "local → recursive resolver → root → TLD → authoritative server," returning along the path and caching per TTL. On a cache hit, it takes only one round-trip and is noticeably faster.
:::

:::example[📝 Example 2: Reading A, AAAA, and CNAME Records]
**Question**: Querying `www.example.com` returns `CNAME → example.com`, and querying `example.com` returns `A → 203.0.113.7` and `AAAA → 2001:db8::1`. What address will the browser ultimately connect to, and what role does CNAME play?

**Steps**:

1. CNAME is an "alias" record, meaning `www.example.com` does not point directly to an IP, but to another canonical name `example.com`.
2. The resolver continues resolving `example.com` to fetch its A and AAAA records.
3. If the device prefers IPv6 and the network supports it, it uses `2001:db8::1`; otherwise it uses `203.0.113.7`.

**Answer**: Aliases are resolved down to final A/AAAA records, so the browser connects to `203.0.113.7` or `2001:db8::1`. CNAME lets multiple hostnames share the same address configuration, simplifying management and migrations.
:::

:::quiz[🧠 Quiz 2-3]
**1. In `www.example.com`, which part is the Top-Level Domain (TLD)?**
- [x] com
- [ ] example
- [ ] www

> Explanation: Domain levels decrease from right to left: `com` is the TLD, `example` is the second-level domain, and `www` is the subdomain.

**2. Which DNS record points a domain to an IPv6 address?**
- [x] AAAA
- [ ] A
- [ ] MX

> Explanation: A maps to IPv4, AAAA maps to IPv6, and MX points to mail servers.

**3. What does TTL represent in a DNS record?**
- [x] How long the resolution result may be cached
- [ ] Connection timeout limit
- [ ] Certificate validity period in days

> Explanation: Measured in seconds, TTL controls how long a cache entry remains valid before re-querying the authoritative server.
:::

## 2-4 Inspecting What Lies Behind a URL

Once you understand the theory, verify it hands-on. The two most common lookup tools are `nslookup` and `dig`: the former is built into most OSes and easy to start with; the latter produces more detailed output favored by admins and engineers.

In your terminal, type:

```bash
nslookup example.com
```

It displays the DNS server used and the returned A record. To specify a particular DNS server, add a second argument:

```bash
nslookup example.com 1.1.1.1
```

`dig` lets you specify record types and separates the Answer, Authority, and Additional sections:

```bash
dig example.com AAAA +short
dig example.com MX
```

`+short` prints only the concise answer, great for scripts. When reading `dig` output, note that `ANSWER SECTION` holds the actual resolved records, and the `TTL` column shows remaining cache time.

| Tool / Command | Purpose |
| --- | --- |
| `nslookup example.com` | Query the A record using the default resolver |
| `nslookup example.com 8.8.8.8` | Query a specific public DNS to compare cache differences |
| `dig example.com ANY` | View multiple record types (restricted by some providers) |
| `dig example.com MX +short` | Get concise mail exchange records only |
| `ipconfig /flushdns` | Flush the local DNS cache on Windows |
| `ping example.com` | Test both "can it resolve?" and "is it reachable?" |

If a lookup returns `NXDOMAIN`, the **domain does not exist**; if the domain exists but has no records of the requested type, it returns `NOERROR` with an empty answer. Clearly distinguishing the two is the first step in debugging.

:::tip[💡 Quick Tip]
When a site "works for everyone else but not me," query different DNS servers with `nslookup` to quickly spot local cache or ISP resolver issues. Combine with `ping <IP>` to separate "resolution failure" from "connectivity failure."
:::

:::warning[⚠️ Common Mistakes]
Seeing `ping` fail and concluding "the site is down." `ping` uses ICMP, which many servers and firewalls deliberately block, so `ping` may get no reply even while HTTP works fine. The right way is to test separately: use `nslookup` for resolution, then `curl -I` or a browser for the application layer.
:::

:::example[📝 Example 1: Reading Lookup Results]
**Question**: An engineer runs `nslookup shop.example.com` and gets `Address: 203.0.113.50`, then runs `nslookup shop.example.com 8.8.8.8` and gets `203.0.113.60`. Provide the most likely explanations and next checks.

**Steps**:

1. The two queries used different resolvers; the local or ISP cache may still hold an old record whose TTL has not expired.
2. Alternatively, the domain uses geo-routing or DNS load balancing, returning different IPs to different sources.
3. Next steps: inspect returned TTLs, compare against the authoritative server, and flush local cache if needed.

**Answer**: Most likely stale vs. fresh cache or smart routing. Verify the TTL and the authoritative server's current record before deciding whether to wait for expiration, flush the cache, or treat multi-IP distribution as expected.
:::

:::example[📝 Example 2: NXDOMAIN vs. Empty Answer]
**Question**: Querying `no-such-host.example.com` returns `NXDOMAIN`, while querying `TXT` records for `example.com` returns `NOERROR` with no answer. Explain the difference.

**Steps**:

1. `NXDOMAIN` means the entire domain name does not exist in the DNS hierarchy—the name itself is invalid.
2. `NOERROR` with an empty answer means the domain exists and the query succeeded, just with no records of that type.
3. Debugging directions differ: for the former check spelling or registration; for the latter check whether that record type is supposed to exist.

**Answer**: `NXDOMAIN` means "this name doesn't exist," whereas `NOERROR` with an empty answer means "the name exists, just not this record type." Reading status codes prevents mistaking "no TXT record" for "broken domain."
:::

:::quiz[🧠 Quiz 2-4]
**1. Which command queries a domain's mail server records?**
- [x] `dig example.com MX`
- [ ] `dig example.com A`
- [ ] `ping example.com MX`

> Explanation: MX records point to mail servers and can be queried via `dig`; `ping` does not take record types.

**2. What does `NXDOMAIN` from `nslookup` mean?**
- [x] The domain name does not exist
- [ ] Connection timed out
- [ ] Certificate expired

> Explanation: NXDOMAIN (Non-Existent Domain) means no such domain exists in DNS, usually a typo or unregistered name.

**3. Why can't a failed `ping` directly prove a website is down?**
- [x] Firewalls may block ICMP while HTTP/HTTPS services still work normally
- [ ] `ping` only checks DNS, not the network
- [ ] `ping` can never fail

> Explanation: ICMP and HTTP are different protocols; verify layer by layer using `nslookup` and `curl -I`.
:::

:::try[🧪 Try It Out]
In your terminal, run `nslookup example.com`, `nslookup example.com 8.8.8.8`, and `dig example.com +short` in sequence, observing whether the addresses and TTLs match. Then look up `A`, `AAAA`, `CNAME`, and `MX` records for a site you visit often. Finally, run `ipconfig /flushdns` (Windows) or `sudo dscacheutil -flushcache` (macOS) to clear your local cache, re-query, and compare the timing and results.
:::

:::challenge[🔥 Challenge]
Pick a large site (like `www.google.com` or `www.cloudflare.com`), use `dig` to inspect its multiple A and AAAA records, and repeat the query three times at different moments, noting if the answers change and what the TTL is. Think about why such sites return multiple addresses with very short TTLs. Write a brief memo listing reasons why "DNS result" and "actual connected IP" may differ, and explain how to verify the real target with `curl -v`.
:::

:::key[🔑 Glossary Card]
**IP address**: Logical address at the network layer identifying an interface for packet routing. **Public / Private IP**: Globally routable address vs. internal-network-only address. **NAT (Network Address Translation)**: Mechanism letting multiple internal devices share a public IP. **Subnet mask / Prefix length**: Marks the boundary between network and host bits in an IP. **IPv4**: 32-bit, dotted-decimal, exhausted address space. **IPv6**: 128-bit, colon-separated hex, long-term solution. **Dual-stack**: Supporting both IPv4 and IPv6. **Domain name**: Human-friendly hierarchical name for an IP. **DNS**: Distributed system resolving domains to records. **Recursive resolver**: Service querying down the hierarchy and caching answers on behalf of clients. **Authoritative name server**: Holds the official records for a domain. **A / AAAA / CNAME / MX / TXT / NS**: Records for IPv4, IPv6, alias, mail server, text, and name servers. **TTL**: Cache lifetime of a DNS record. **NXDOMAIN**: Response indicating a non-existent domain.
:::

:::exam[🏆 Chapter 2 Exam]
**1. What is the main difference between an IP address and a MAC address?**
- [x] IP is a cross-network logical address; MAC is a network-card physical address
- [ ] They are identical, just different names
- [ ] MAC encrypts data while IP compresses it

> Explanation: IP handles end-to-end addressing at the network layer; MAC handles hop-to-hop frame delivery at the data link layer.

**2. Which numbers make up the network part of `192.168.10.5/24`?**
- [x] 192.168.10
- [ ] 192.168
- [ ] 192.168.10.5

> Explanation: `/24` means the first 24 bits (first three octets) are the network part, and the last octet is the host part.

**3. What technology lets home routers share one public IP among multiple devices?**
- [x] NAT (Network Address Translation)
- [ ] DNS
- [ ] TLS

> Explanation: NAT rewrites source addresses and ports on packets and maintains a mapping table for return traffic.

**4. How many bits are in an IPv6 address?**
- [x] 128 bits
- [ ] 32 bits
- [ ] 48 bits

> Explanation: IPv6 uses 128 bits, offering vastly more addresses than IPv4.

**5. Which IPv6 address is valid?**
- [x] 2001:db8::1
- [ ] 2001::db8::1
- [ ] 2001:db8:::1

> Explanation: `::` may appear only once to compress consecutive zero groups, and never as three colons.

**6. In `mail.example.com`, which is the second-level domain?**
- [x] example
- [ ] com
- [ ] mail

> Explanation: From right to left: TLD `com`, second-level domain `example`, subdomain `mail`.

**7. Which DNS record maps a domain to an IPv6 address?**
- [x] AAAA
- [ ] A
- [ ] CNAME

> Explanation: A maps to IPv4, AAAA to IPv6, and CNAME is an alias.

**8. In DNS resolution, who directly holds a domain's official records?**
- [x] Authoritative name server
- [ ] Local hosts file
- [ ] Router

> Explanation: Authoritative name servers are the official source of records; recursive resolvers query and cache them.

**9. Which statement about DNS TTL is correct?**
- [x] It determines how long results can be cached; longer means slower updates but faster lookups
- [ ] It sets the TCP connection timeout
- [ ] It sets certificate expiration

> Explanation: TTL controls caching duration, balancing change propagation speed against resolver load.

**10. What does `NXDOMAIN` from `nslookup` mean?**
- [x] No such domain name exists
- [ ] Domain exists, but lacks that record type
- [ ] Server refused TCP connection

> Explanation: NXDOMAIN indicates the name does not exist; "name exists without that record" returns NOERROR with an empty answer.
:::
