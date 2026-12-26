---
title: 'Common Problems and Debugging'
order: 9
level: 3
minutes: 24
summary: 'Build a systematic approach to network debugging: work layer by layer from "cannot connect" through DNS, connections, and TLS; dissect the latency, bandwidth, and handshake costs behind "slow"; quickly look up common error codes; and use browser DevTools and command-line tools to verify hypotheses.'
---

:::note[📌 Chapter Overview]
The first eight chapters built a complete map of the principles; now turn it into problem-solving ability. Nothing is worse in network failures than "trying a bit of this and a bit of that", because symptoms often look alike: "cannot connect" may be DNS, a firewall, a proxy, or a server that is not running; "slow" may be distance, bandwidth, handshake count, or a slow database query. This chapter teaches you to work in a **layered, verifiable** way — locate the layer from the symptom, gather evidence with the right tools, then determine the root cause from error codes and the timeline. By the end you will not only fix the problem in front of you, but also explain clearly *why* it was the cause.
:::

## 9-1 Cannot Connect: From DNS to Connections

"Cannot connect" is the most common and most vague symptom. Rather than guessing, work **bottom-up** using the layered view from Chapter 1, where every layer offers one clear yes/no question to verify.

| Layer | Question to ask | Verification tool | What failure means |
| --- | --- | --- | --- |
| Local network | Is there outbound connectivity? | `ping 8.8.8.8`, `ipconfig` / `ip addr` | No IP, no default gateway, Wi-Fi or cable issue |
| DNS | Does the domain resolve to an IP? | `nslookup example.com`, `dig example.com` | `NXDOMAIN`, resolution timeout, wrong DNS config |
| Routing | Can packets reach the destination? | `tracert` / `traceroute` | A hop drops packets or takes a detour |
| TCP connection | Is the destination port reachable? | `Test-NetConnection`, `nc -vz`, `telnet` | Refused (no listener) or timed out (firewall blocks) |
| TLS | Do certificate and handshake succeed? | Browser padlock, `openssl s_client` | Expired cert, hostname mismatch, incomplete chain |
| HTTP / proxy | Did the request arrive, is a proxy interfering? | `curl -v`, browser proxy settings | Leftover proxy settings, bad redirect, auth failure |

Two fundamentally different failures appear most often in practice and must be told apart:

- **Connection refused**: packets reached the destination, but nothing is listening on that IP:port, or the OS rejected them outright. It means "the network works; the service is not running or bound to the wrong interface" — usually check the process and `ss -tlnp` on the server.
- **Connection timed out**: packets were sent but no reply came back, most often silently dropped by a firewall, security group, or router. It means "the path is blocked"; inspect firewall rules and upstream allowlists instead of hastily restarting the service.

DNS also has several traps: before TTL expires a changed record may still resolve to the old IP; the local `hosts` file may override DNS; `example.com` and `www.example.com` are different records; and if the system prefers IPv6 while the server listens only on IPv4, you may see "others can connect, I cannot". Command-line tools let you cross-check quickly:

```bash
nslookup example.com
curl -v --connect-timeout 5 https://example.com
```

- **Establish scope first**: is it only me, or everyone? For only me, check local network, DNS, and proxy; for everyone, check the service, firewall, and upstream.
- **Try a known-good site first**: if other sites also fail, the problem is likely local networking or DNS rather than the target site.
- **Preserve evidence before acting**: note the error message, timestamp, and `curl -v` output before restarting or changing settings so you do not destroy clues.

:::tip[💡 Tip]
On Windows `Test-NetConnection example.com -Port 443` checks DNS resolution and TCP reachability in one command; on Linux/macOS use `nc -vz example.com 443`. If TCP works but HTTPS fails, use `curl -v https://example.com` to see which step of the TLS handshake stalls. Verifying the four gates — resolve → connect → handshake → HTTP — separately prevents mistaking a firewall problem for a code bug.
:::

:::warning[⚠️ Common mistakes]
Ping the target domain the moment connection fails, then conclude "the server is down" because ping gets no reply. Many servers and firewalls deliberately block ICMP (the protocol ping uses), so a failed ping does not mean the site is unavailable; verify HTTP/HTTPS directly with `curl -v` or a port test. Another common misconception is expecting DNS changes to take effect worldwide immediately, ignoring propagation delay from TTL and recursive resolver caches.
:::

:::example[📝 Example 1: Locating the layer from an error message]
**Problem**: Three users report being unable to reach `https://shop.example.com`, and their browsers show ① `ERR_NAME_NOT_RESOLVED` ② `ERR_CONNECTION_REFUSED` ③ `ERR_CONNECTION_TIMED_OUT`. Determine the most likely layer for each and what to check next.

**Steps**:

1. ① `ERR_NAME_NOT_RESOLVED`: the domain yields no IP — DNS layer. Check `nslookup shop.example.com`, DNS server settings, whether the record exists, and whether a recent change is still propagating.
2. ② `ERR_CONNECTION_REFUSED`: TCP arrived but nothing is listening — transport/service layer. Check on the server whether the process runs and is bound to the correct interface and port (443).
3. ③ `ERR_CONNECTION_TIMED_OUT`: no response to packets, most likely dropped by a firewall or router. Check server and upstream firewalls, security groups, and source allowlists.

**Solution**: ① DNS resolution failure; ② no service listening on the destination port; ③ connection silently dropped by a firewall or network device. All three present as "cannot connect", yet their root causes sit at different layers and require completely different fixes.
:::

:::example[📝 Example 2: Why "everyone else can connect, I cannot"]
**Problem**: Colleagues can all open `https://internal.example.com`, but Chen's computer cannot; `ping 8.8.8.8` works, yet `nslookup internal.example.com` returns a different IP from colleagues'. Infer the likely cause and propose checks.

**Steps**:

1. Outbound networking works (ping succeeds), so the problem is not the physical connection.
2. Different resolution results mean Chen's DNS source or local configuration differs: a different DNS server, corporate split-horizon DNS, or an old IP in the local `hosts` file.
3. Checks: ① inspect `C:\Windows\System32\drivers\etc\hosts` (or `/etc/hosts`) for a static entry for that domain; ② compare DNS servers from `ipconfig /all`; ③ cross-check with `nslookup internal.example.com <corporate-DNS>` to force the same resolver.
4. If resolution matches yet connection still fails, compare proxy settings and IPv6 preference, and use `curl -v` to see which gate fails.

**Solution**: Most likely a different DNS resolution source (local hosts override, different DNS server, or split-horizon internal/external view) returned a different IP. Checking hosts, DNS settings, and forcing the same resolver in order isolates the difference.
:::

:::quiz[🧠 Quiz 9-1]
**1. What is the most likely cause of `ERR_CONNECTION_REFUSED` in a browser?**
- [x] No service is listening on the destination IP:port, or the service is bound to the wrong interface
- [ ] The domain name cannot be resolved
- [ ] The certificate has expired

> Explanation: Connection refused means packets reached the destination and were rejected, indicating no listener or a binding problem.

**2. Which interpretation of a failed `ping` is correct?**
- [x] It does not necessarily mean the server is down; a firewall may be blocking ICMP
- [ ] It definitely means the website has crashed
- [ ] It means DNS resolution failed

> Explanation: ICMP is often blocked; verify the service directly with `curl -v` or a port test.

**3. After changing a DNS record, why do some users still reach the old IP?**
- [x] The old record is still within its TTL, so recursive resolvers and local machines still cache it
- [ ] Because HTTPS encrypts the IP
- [ ] Because browsers do not support the new IP

> Explanation: DNS caches expire by TTL; propagation or active cache clearing is needed for universal effect.
:::

## 9-2 Slow: Latency, Bandwidth, and Handshakes

"Slow" needs finer breakdown because different causes call for entirely different fixes. Two terms are most often confused: **latency** and **bandwidth**.

| Concept | Meaning | Unit | Analogy |
| --- | --- | --- | --- |
| Latency | Time for data to travel from source to destination | Milliseconds (ms) | How long a truck takes for one trip |
| Round-trip time (RTT) | Total time for outbound plus return | Milliseconds (ms) | Time to send a letter and get a reply |
| Bandwidth | Maximum data volume per unit time | Mbps / Gbps | How many lanes a road has |
| Throughput | Actual achieved transfer rate | Mbps | How much cargo actually passes per hour |

A high-bandwidth but high-latency link (such as an intercontinental fiber) transfers one large file quickly, but **many small requests** slowly, because each must wait a full RTT. Conversely, a low-latency, low-bandwidth network handles small requests fast but cannot push large files. This explains two classes of optimization:

- **Reduce round trips**: combine small files, use sprites or bundling, enable HTTP/2 multiplexing and HTTP/3, remove unnecessary redirects, pre-connect with `preconnect`, and make good use of keep-alive.
- **Reduce bytes transferred**: compress text (gzip/Brotli), convert images to WebP/AVIF and resize for the screen, remove unused code, and cache repeated resources.

**Handshake cost** is often underestimated. A brand-new HTTPS connection may pay DNS lookup + TCP three-way handshake + TLS handshake, amounting to several RTTs before the first byte arrives. TLS 1.3 shortened the handshake to 1-RTT (with 0-RTT resumption), and HTTP/3 uses QUIC to combine transport and cryptographic handshakes, further reducing first-connection latency; connection reuse and `preconnect` avoid paying that cost on later requests.

When analyzing "slow", first see where the time goes by splitting key timestamps with `curl -w`:

```bash
curl -o /dev/null -s -w 'DNS:%{time_namelookup}\nTCP:%{time_connect}\nTLS:%{time_appconnect}\nTTFB:%{time_starttransfer}\nTotal:%{time_total}\n' https://example.com
```

- Large `time_namelookup` → slow DNS; check resolvers and cache.
- Large `time_connect` / `time_appconnect` → network distance or slow TCP/TLS handshake; consider a nearby CDN, keep-alive, HTTP/3.
- Large gap between `time_starttransfer` and the above → high **time to first byte (TTFB)**; bottleneck is server processing or origin fetch, so check the database, application logic, and backend cache.
- `time_total` much larger than `time_starttransfer` → slow body download; check file size, compression, bandwidth, and CDN absence.

:::tip[💡 Tip]
In DevTools' Network panel, the **Waterfall** is more useful than a single total duration: it colors DNS, connection, TLS, waiting for server (TTFB), and download as separate segments. If many small requests line up waiting for earlier ones, you are hitting HTTP/1.1 connection limits or serial requests; if every request's "waiting" is long, the problem is almost certainly in the backend rather than the frontend or network bandwidth.
:::

:::warning[⚠️ Common mistakes]
Assuming "upgrading bandwidth solves every slowdown". If the bottleneck is high RTT plus many serial small requests, more bandwidth barely helps; what you need is fewer round trips and less geographic distance. Another common misjudgment is blaming the network for "long time to first byte", when TTFB mainly reflects server and backend processing speed; split the stages first, then apply the matching fix, so you do not pay for bandwidth without improvement.
:::

:::example[📝 Example 1: Serial small requests and RTT]
**Problem**: A page needs 20 small files of 5 KB each, and the RTT between user and server is 100 ms. If they are downloaded serially one by one over HTTP/1.1 (each waiting one round trip, ignoring transfer time), roughly how long does it take? How much is saved by switching to HTTP/2 multiplexing over one connection?

**Steps**:

1. Serially, each file costs about one RTT = 100 ms, so 20 files take `20 × 100 = 2000` ms (about 2 seconds), excluding the initial connection handshake.
2. Total data is only `20 × 5 KB = 100 KB`, which any modern bandwidth transfers in tens of milliseconds, showing the bottleneck is round-trip count rather than bandwidth.
3. With HTTP/2 multiplexing, all 20 requests run in parallel over one connection and round trips overlap, finishing in roughly 1 RTT (~100 ms) plus transfer time.
4. Saving is about `2000 - 100 = 1900` ms, nearly 95%; bundling files achieves a similar effect.

**Solution**: About 2 seconds serially versus about 0.1 seconds with HTTP/2 parallelism, saving roughly 1.9 seconds. In high-latency environments, reducing round trips beats increasing bandwidth.
:::

:::example[📝 Example 2: Identifying the bottleneck from curl timings]
**Problem**: `curl -w` on an API returns: DNS 5 ms, TCP 20 ms, TLS 40 ms, TTFB 1850 ms, total 1900 ms. Identify the bottleneck and list what to check next.

**Steps**:

1. DNS (5 ms), TCP (20 ms), and TLS (40 ms) total about 65 ms — all normal, so the problem is not the network or handshake.
2. TTFB is 1850 ms; subtracting ~65 ms leaves about 1785 ms spent "after the request arrived, waiting for the server's first byte", meaning TTFB is too high.
3. Body download is `1900 - 1850 = 50 ms`, also not a bottleneck.
4. Check: backend application logs and request ID, database slow queries and indexes, whether an external API is being awaited, thread/connection pool queuing, and any abnormal synchronous calls.

**Solution**: The bottleneck is server-side processing (TTFB ~1.8 s), unrelated to DNS, TLS, or bandwidth. Prioritize database slow queries, external service timeouts, and application queuing rather than rushing to add bandwidth or a CDN.
:::

:::quiz[🧠 Quiz 9-2]
**1. In a high-latency, small-payload scenario, what is usually the most effective improvement?**
- [x] Reduce round trips, e.g. combining requests, HTTP/2 multiplexing, fewer redirects
- [ ] Simply doubling all bandwidth
- [ ] Replacing images with higher-resolution ones

> Explanation: The bottleneck comes from the number of RTTs; reducing round trips improves perceived speed more than adding bandwidth.

**2. In `curl -w`, what does a notably large `time_starttransfer` indicate?**
- [x] High TTFB, with the bottleneck usually in server processing or backend origin fetch
- [ ] DNS resolution is too slow
- [ ] The response body file is too large

> Explanation: `time_starttransfer` is when the first byte arrives; subtracting connection setup reflects backend processing time.

**3. Which statement about TLS 1.3 and HTTP/3 is correct?**
- [x] TLS 1.3 reduces the handshake to 1-RTT; HTTP/3 uses QUIC to combine transport and encryption handshakes to lower first-connection latency
- [ ] Both require a full DNS lookup for every request
- [ ] They turn HTTP into plaintext transmission

> Explanation: A key goal of the newer protocols is cutting handshake round trips to improve first-connection performance on high-latency networks.
:::

## 9-3 Error Code Quick Reference

When you see an error code, first decide **which layer produced it**, and the search space shrinks immediately: DNS resolution, TCP connection, TLS handshake, HTTP status, or the browser's own `net` errors.

| Layer | Common error | Typical meaning | Check first |
| --- | --- | --- | --- |
| DNS | `NXDOMAIN`, `ERR_NAME_NOT_RESOLVED` | Domain does not exist or resolution failed | Domain spelling, DNS records, resolver |
| TCP | `ERR_CONNECTION_REFUSED` | No service listening on destination port | Service process, bind address and port |
| TCP | `ERR_CONNECTION_TIMED_OUT` | No response to connection; often dropped by firewall | Firewall, security group, routing |
| TLS | `ERR_CERT_DATE_INVALID` | Certificate expired or not yet valid | Certificate validity and auto-renewal |
| TLS | `ERR_CERT_COMMON_NAME_INVALID` | Certificate domain does not match visited domain | Certificate SAN, www vs. apex |
| HTTP 3xx | `301`, `302`, `307`, `308` | Redirect | Redirect chain too long or looping |
| HTTP 4xx | `400`, `401`, `403`, `404`, `429` | Request itself or permission problem | Request format, credentials, path, rate limit |
| HTTP 5xx | `500`, `502`, `503`, `504` | Server or upstream failure | App logs, backend health, proxy timeouts |

HTTP status codes fall into five classes by their first digit, worth memorizing:

- **1xx Informational**: request received, continue processing (e.g. `100 Continue`).
- **2xx Success**: `200 OK`, `201 Created`, `204 No Content` (success with no body), `206 Partial Content` (Range segments, used for resumable media).
- **3xx Redirection**: `301` permanent, `302` temporary, `304 Not Modified` (cache validation unchanged), `308` permanent while preserving method. If `301` points back to itself, you get `ERR_TOO_MANY_REDIRECTS`.
- **4xx Client error**: `400` bad syntax, `401` unauthenticated (missing credentials), `403` authenticated but forbidden, `404` resource not found, `408` request timeout, `429` too many requests (rate limited).
- **5xx Server error**: `500` internal application error, `501` method not implemented, `502` proxy received an invalid upstream response, `503` service temporarily unavailable (often overload or maintenance), `504` proxy timed out waiting for upstream.

A few pairs are especially easy to confuse: **401 vs. 403** — the first asks "who are you? you are not verified", the second says "I know who you are, but you may not"; **502 vs. 504** — the first means the upstream returned an invalid response or dropped the connection, the second means the upstream did not respond within the timeout; **404 vs. 403** — servers sometimes return 404 deliberately to hide a private resource's existence and avoid information leakage.

- **Read the status code first, then the body**: 4xx/5xx response bodies or logs often contain clear messages, but do not guess from "the page shows an error".
- **Distinguish "no response" from "error response"**: no status code at all points to connection/DNS/TLS layers; a status code means the request arrived and the issue is at the application layer.
- **Watch for cache/proxy disguise**: 502/504 may be generated by the proxy rather than returned directly by the application, so compare logs on both sides.

:::tip[💡 Tip]
Keep the browser's `net::ERR_*` codes and HTTP status codes mentally separate: the former are the browser's diagnosis *before receiving a complete HTTP response* (DNS, TCP, TLS, connection drop), while the latter are explicit statuses returned by a server or proxy. When debugging, ask "is there a status code?" If yes, look up the 4xx/5xx meaning and logs; if no, go back to verifying DNS → TCP → TLS layer by layer.
:::

:::warning[⚠️ Common mistakes]
Treating every `404 Not Found` as "the server is down", or blaming every `500` on the network. 404 means the requested path does not exist and is usually unrelated to connectivity; 500 is an internal application error requiring backend logs and stack traces. Another common misconception is that `429` means a permanent ban: it usually just means a rate limit was triggered, and checking `Retry-After` and lowering request frequency restores access.
:::

:::example[📝 Example 1: Interpreting 401, 403, 404, and 429]
**Problem**: An API returns `401`, `403`, `404`, and `429` for four requests. Explain what the client most likely encountered in each case and how to handle it.

**Steps**:

1. `401 Unauthorized`: no valid authentication credential was supplied (missing `Authorization` header or expired token); log in again or attach a valid token.
2. `403 Forbidden`: identity is verified, but this account lacks permission for that resource; check permission settings rather than retrying login.
3. `404 Not Found`: the path or resource does not exist (or is deliberately hidden); verify the URL and resource ID; no authentication change is needed.
4. `429 Too Many Requests`: too many requests in a short time triggered a rate limit; back off according to `Retry-After` or reduce concurrency.

**Solution**: The four correspond to "unauthenticated", "forbidden", "not found", and "too frequent". Reading the status semantics correctly is the first step to choosing the right action instead of blindly retrying or logging in again.
:::

:::example[📝 Example 2: The difference between 502 and 504]
**Problem**: A reverse proxy sits in front of two application servers. During peak hours the logs show `502` and `504` in succession. Explain the difference in visible causes and design a way to distinguish and troubleshoot them.

**Steps**:

1. `502 Bad Gateway`: the proxy connected upstream, but the upstream returned an unparseable response, closed the connection prematurely, or its process crashed and broke the connection.
2. `504 Gateway Timeout`: the proxy received no upstream response within its configured wait time, commonly because the upstream is too slow, waiting on a database lock, or out of connections.
3. Troubleshooting: compare backend error logs for the same period (crash/exception?) with slow-query and processing durations; check proxy `proxy_connect_timeout`, `proxy_read_timeout`, and backend health-check records.
4. Crash traces in the backend lean toward 502; a backend still alive but exceeding the proxy timeout leans toward 504.

**Solution**: 502 points to "invalid or interrupted upstream response", while 504 points to "upstream timed out without replying". Cross-checking backend crash logs, duration distribution, and proxy timeout settings distinguishes service failure from mere slowness, leading to either fixing the crash or optimizing performance/adjusting timeouts.
:::

:::quiz[🧠 Quiz 9-3]
**1. What is the key difference between `401 Unauthorized` and `403 Forbidden`?**
- [x] The first means not yet authenticated; the second means authenticated but lacking permission
- [ ] The first means the path does not exist; the second means the server crashed
- [ ] They are exact synonyms

> Explanation: 401 asks for valid credentials; 403 means identity is known but authorization is denied.

**2. What does a `504 Gateway Timeout` from a reverse proxy most likely mean?**
- [x] The proxy timed out waiting for upstream; the upstream is too slow or did not respond
- [ ] The user's browser version is too old
- [ ] The DNS domain does not exist

> Explanation: 504 is a proxy wait timeout; 502 more often means an invalid upstream response or broken connection.

**3. Which is a "browser net error" rather than an HTTP status code?**
- [x] `ERR_NAME_NOT_RESOLVED`
- [ ] `404`
- [ ] `304`

> Explanation: `ERR_*` is the browser's diagnosis before obtaining an HTTP response; 404 and 304 are explicit HTTP status codes.
:::

## 9-4 DevTools and Command-Line Tools

Good debugging hinges on **choosing the right tool to verify a hypothesis**. Browser DevTools excels at observing the frontend view and rendering, while command-line tools are better for controlling variables precisely, reproducing issues, and automating checks; the two complement each other.

**Common DevTools panels (open with F12):**

| Panel | What it shows | Typical use |
| --- | --- | --- |
| Network | Request list, status codes, headers, waterfall, responses | Failed requests, TTFB, cache hits, payload size |
| Elements | Actual DOM and applied styles | Inspect rendering, compare source with DOM |
| Console | JavaScript errors and warnings | Catch script exceptions, mixed content, CORS errors |
| Performance | Main thread, layout, paint timeline | Find long tasks, layout thrashing, jank |
| Application | Storage, cookies, Service Worker, cache | Clear caches, inspect sessions and offline cache |
| Security | Certificate and connection encryption info | Check certificate validity and mixed content |

A few high-frequency Network panel tricks: check "Disable cache" to simulate a first visit; check "Preserve log" so records are not cleared on redirects; use throttling to simulate 3G or a slow network; right-click any request and choose "Copy as cURL" to move the browser's exact request into the terminal for reproduction.

**Command-line tool quick reference:**

| Tool | Purpose | Common example |
| --- | --- | --- |
| `curl` | Send precise HTTP requests, inspect headers and timings | `curl -v -I https://example.com` |
| `nslookup` / `dig` | Query DNS resolution and record types | `dig example.com A` |
| `ping` | Test ICMP connectivity and RTT (may be blocked) | `ping example.com` |
| `tracert` / `traceroute` | List every hop packets pass through | `tracert example.com` |
| `Test-NetConnection` / `nc` | Test whether a host and port are reachable | `Test-NetConnection example.com -Port 443` |
| `openssl s_client` | Inspect TLS handshake and certificate chain | `openssl s_client -connect example.com:443` |
| `ss` / `netstat` | List local listening ports and connections | `ss -tlnp` |

A few `curl` flags are worth memorizing: `-v` shows the full request/response negotiation, `-I` fetches headers only (HEAD), `-i` includes headers and body, `-L` follows redirects, `-w` prints custom timing and status output, `-x` specifies a proxy, and `-o /dev/null` discards the body to show only metadata.

A robust debugging workflow boils down to:

1. **Reproduce and record**: note time, URL, error message, and whether it reproduces reliably.
2. **Define scope**: one user / one region / all users? One resource / the whole site?
3. **Verify by layer**: DNS → TCP → TLS → HTTP, eliminating one at a time without skipping steps.
4. **Form a hypothesis and prove it with tools**: e.g. "suspected high TTFB" → confirm with `curl -w` and backend logs.
5. **Fix and re-verify**: retest after changes, ensure no other functionality broke, and document the root cause to prevent recurrence.

:::tip[💡 Tip]
Saving the command from "Copy as cURL" is the most efficient way to communicate with colleagues or file a bug report: it carries method, headers, and cookies intact so the recipient can paste it into a terminal and reproduce the exact request. Attach the time, status code, and `curl -v` output as well to avoid rounds of "what did you try?" — and remember to remove tokens and other sensitive data before sharing.
:::

:::warning[⚠️ Common mistakes]
Seeing "cannot connect" in the browser and rushing to change code without ever opening DevTools or running `curl -v` to see which layer actually failed; also, leaving "Disable cache" checked and forgetting to turn it off, leading to the false conclusion that caching never works. Another risk is pasting a `curl` command containing cookies or authorization headers into a public group, effectively handing out login credentials; always mask sensitive fields before sharing.
:::

:::example[📝 Example 1: Designing a verification command]
**Problem**: A user reports `https://api.example.com/v1/items` is slow, and you suspect high backend TTFB rather than the network. Write a `curl` command that shows per-stage timings and status code together, and explain how to interpret the result.

**Steps**:

1. Use `-o /dev/null` to discard the body and `-s` for quiet mode, focusing on the timing breakdown.
2. Use `-w` to output `time_namelookup`, `time_connect`, `time_appconnect`, `time_starttransfer`, `time_total`, and `http_code`.
3. Example: `curl -o /dev/null -s -w 'DNS:%{time_namelookup} TCP:%{time_connect} TLS:%{time_appconnect} TTFB:%{time_starttransfer} Total:%{time_total} Status:%{http_code}\n' https://api.example.com/v1/items`
4. Interpretation: if `TTFB` minus `TLS` is still large, the bottleneck is backend processing; if `DNS` or `TLS` is large, resolution or handshake is at fault; if `Total` greatly exceeds `TTFB`, body transfer is the bottleneck.

**Solution**: The command above gives DNS, TCP, TLS, TTFB, total time, and status in one shot. Comparing adjacent stage differences localizes the bottleneck: TTFB minus TLS reflects server processing, total minus TTFB reflects body download, letting you apply the matching fix.
:::

:::example[📝 Example 2: Reading mixed causes from the waterfall]
**Problem**: DevTools' waterfall shows `index.html` with TTFB 1200 ms, followed by `style.css` and `app.js` each with about 500 ms of "waiting"; images show `(disk cache)`. Analyze the likely causes and priority order.

**Steps**:

1. `index.html` TTFB 1200 ms is high, meaning the entry document spent a long time on the server — a backend bottleneck (database, SSR assembly, or origin fetch).
2. `style.css` and `app.js` are only discovered after HTML parsing, and each also waits ~500 ms; they may share the same slow origin, or be limited by HTTP/1.1 connection count without HTTP/2 multiplexing.
3. Images hit `(disk cache)`, showing browser caching works and not every resource is slow.
4. Priority: first investigate backend TTFB of `index.html` (largest payoff), then confirm static assets go through a CDN with HTTP/2, long-lived caching, and `preload`.

**Solution**: The main cause is slow backend processing of the entry HTML, which also delays discovery and loading of child resources; cached images need no action. Optimize HTML TTFB first (backend cache, slow queries, SSR), then put static assets on CDN + HTTP/2 and preload critical resources.
:::

:::quiz[🧠 Quiz 9-4]
**1. Which tool best splits a single HTTPS request into DNS, TCP, TLS, TTFB, and total time?**
- [x] `curl -o /dev/null -s -w '...%{time_starttransfer}...'`
- [ ] `ping`
- [ ] `ipconfig`

> Explanation: `curl -w` prints each stage's timing and status code; ping and ipconfig cannot provide HTTP stage information.

**2. On Windows, which command tests whether port 443 on a host is reachable?**
- [x] `Test-NetConnection example.com -Port 443`
- [ ] `nslookup example.com`
- [ ] `ipconfig /flushdns`

> Explanation: `Test-NetConnection` verifies both resolution and TCP reachability of the specified port; the other two concern DNS only.

**3. What are the purposes of "Disable cache" and "Copy as cURL" in DevTools' Network panel?**
- [x] The former simulates a first visit; the latter produces a terminal command reproducing that request
- [ ] The former deletes cookies; the latter compresses images
- [ ] Both clear browser history

> Explanation: Disable cache helps test first load; Copy as cURL makes it easy to reproduce the exact request in a terminal or bug report.
:::

:::try[🧪 Try it]
Pick a site you visit often and run these three commands in sequence, comparing the outputs: ① `nslookup example.com` (replace with that domain) to see the resolved IP; ② `curl -v -I https://<domain>` to observe DNS, TCP, TLS handshake, and response headers; ③ `curl -o /dev/null -s -w 'DNS:%{time_namelookup} TCP:%{time_connect} TLS:%{time_appconnect} TTFB:%{time_starttransfer} Total:%{time_total} Status:%{http_code}\n' https://<domain>` to note stage timings. Then open DevTools' Network panel, check "Disable cache", reload, open the "Timing" tab of the first document request, and compare the browser waterfall with the `curl` numbers.
:::

:::challenge[🔥 Challenge]
An e-commerce site reports during a promotion that "the checkout page is slow, and a few users cannot open it at all". You have only a browser and a terminal, with no server access. Design an outside-in diagnostic report: ① how to tell whether "cannot open" is a DNS, TCP, TLS, or HTTP layer problem, which command to use for each, and what output to expect; ② how to use `curl -w` and the waterfall to determine whether "slow" comes from TTFB, handshake, or body download, and infer likely backend causes; ③ if some requests return `502`, some `504`, and others `429`, explain the underlying mechanisms and what users can do. Finally list the evidence to attach when reporting to the operations team, and note which sensitive fields must be masked first.
:::

:::key[🔑 Key terms]
**Layered debugging**: verifying DNS, TCP, TLS, and HTTP one layer at a time instead of guessing. **Connection refused**: no service listening on the destination port, usually a stopped service or wrong bind interface. **Connection timed out**: no response to packets, usually dropped by a firewall or router. **Latency**: time data takes to travel, usually in milliseconds. **Round-trip time (RTT)**: outbound plus return time. **Bandwidth**: maximum data volume per unit time. **Throughput**: actual achieved transfer rate. **Time to first byte (TTFB)**: time from sending the request to receiving the first byte. **Status code**: the three-digit result code returned by a server or proxy. **`401` / `403`**: unauthenticated / authenticated but forbidden. **`502` / `504`**: invalid upstream response / upstream timeout. **`429`**: rate limit triggered. **`net::ERR_*`**: browser diagnostic codes before a complete HTTP response is obtained. **Waterfall**: a timeline view of request stages in the Network panel. **`curl -w`**: custom-formatted output of request stage timings and status codes.
:::

:::exam[🏆 Chapter 9 exam]
**1. A browser shows `ERR_CONNECTION_TIMED_OUT`. Which layer is most likely at fault?**
- [x] TCP connection silently dropped by a firewall or router; no response to packets
- [ ] No service listening on the destination port
- [ ] The domain cannot be resolved

> Explanation: A timeout means no reply arrived, usually firewall/routing blocking; "refused" means the destination explicitly rejected the connection.

**2. On Windows, which command verifies DNS resolution and port 443 reachability together?**
- [x] `Test-NetConnection example.com -Port 443`
- [ ] `ping example.com`
- [ ] `nslookup example.com`

> Explanation: `Test-NetConnection -Port` checks resolution and TCP connection to the port; ping may be blocked by an ICMP firewall and nslookup only checks DNS.

**3. `ping` fails but the website opens normally. What is the most reasonable explanation?**
- [x] The server or a firewall blocks ICMP, so ping is not representative
- [ ] The website has actually crashed
- [ ] DNS resolution must have failed

> Explanation: ICMP and HTTP are different protocols; blocking ping does not affect HTTPS, so verify with `curl -v`.

**4. With high RTT and many small requests, what is the most effective optimization?**
- [x] Reduce round trips, e.g. HTTP/2 multiplexing, combining requests, fewer redirects
- [ ] Only double the bandwidth
- [ ] Increase image resolution

> Explanation: The bottleneck is waiting for each round trip; cutting RTT counts is more effective than adding bandwidth.

**5. `curl -w` shows `time_starttransfer` far greater than `time_appconnect`. What does this mean?**
- [x] High TTFB, with the bottleneck usually in server processing or backend origin fetch
- [ ] DNS resolution is too slow
- [ ] The response body file is too large

> Explanation: The difference mainly reflects time spent waiting for the server's first byte after the request arrived, i.e. backend processing cost.

**6. What is the difference between `401` and `403`?**
- [x] The first is unauthenticated; the second is authenticated but lacking permission
- [ ] The first means the path does not exist; the second means the server crashed
- [ ] They are completely identical

> Explanation: 401 requires valid credentials; 403 is an authorization denial that logging in again cannot fix.

**7. What is the most likely cause of `504 Gateway Timeout` from a reverse proxy?**
- [x] The proxy timed out waiting for upstream; the upstream is too slow or did not respond
- [ ] The upstream returned unparseable data
- [ ] The user typed the wrong URL

> Explanation: 504 is a wait timeout; 502 leans toward an invalid response or broken connection.

**8. What is the appropriate response to `429 Too Many Requests`?**
- [x] Back off according to `Retry-After` and lower the request rate
- [ ] Immediately clear the browser cache
- [ ] Assume a permanent ban and give up

> Explanation: 429 is a rate limit; briefly lowering frequency usually restores access.

**9. Which is a "browser net error" rather than an HTTP status code?**
- [x] `ERR_CERT_DATE_INVALID`
- [ ] `500`
- [ ] `304`

> Explanation: `ERR_*` is the browser's diagnosis before obtaining an HTTP response — here an expired certificate; 500 and 304 are HTTP status codes.

**10. What is the main value of "Copy as cURL" during debugging?**
- [x] Producing a terminal command that precisely reproduces the request, aiding verification and reporting
- [ ] Automatically repairing server configuration
- [ ] Permanently disabling the cache

> Explanation: Copy as cURL preserves method, headers, and parameters for reproduction; mask tokens and other sensitive data before sharing.
:::
