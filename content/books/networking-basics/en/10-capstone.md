---
title: 'Capstone Project: Tracing a Complete Request'
order: 10
level: 3
minutes: 24
summary: 'Put the principles of the first nine chapters into action: set up an observation environment, record a real request layer by layer across DNS, connection, TLS, HTTP, cache, and rendering, analyze the bottleneck from evidence, and distill the process into a reusable practical checklist.'
---

:::note[📌 Chapter Overview]
After reading the principles, the best way to solidify them is to **measure once with your own hands**. This chapter turns the first nine chapters into one complete project: choose a target, prepare tools, record the duration of every stage of a request from DNS to pixels on screen, find the real bottleneck from evidence, and finally reduce the whole workflow to a checklist. You will find that the book's abstract terms — RTT, TTFB, cache hit, layout — become concrete numbers on a timeline; and the habit of "verifying hypotheses with data" is exactly what separates a senior engineer from a beginner.
:::

## 10-1 Setting Up the Observation Environment

Before doing anything, pin down "what we observe, which tools, what record format, and what boundaries", so you do not discover halfway that the data cannot be compared. Ideally choose a target where you can **observe both browser and server** (such as a site running locally or a test deployment you control); if you only want to observe a public site, measuring from the outside with browser and command-line tools still teaches the complete workflow.

| Category | Tool | Role | Preparation |
| --- | --- | --- | --- |
| Browser | Chrome/Edge DevTools | Waterfall, DOM, rendering, cache status | Familiar with F12 and Network/Performance panels |
| Command line | `curl` | Precisely control requests, split stage timings | Confirm installed (built in on Windows 10+) |
| DNS | `nslookup` / `dig` | Query resolution results and TTL | Built in or install DNS tools |
| Connection | `Test-NetConnection` / `nc` | Verify TCP reachability | Built in or install netcat |
| TLS | `openssl s_client` | Inspect certificate chain and handshake | Install OpenSSL |
| Recording | Text editor or spreadsheet | Consolidate per-layer data and timeline | Create a project folder |

Create a working folder and write an **observation manifest** first, recording the target and environmental conditions so results are comparable and reproducible:

```text
request-audit/
├── manifest.md        # target URL, method, time, network, expected status code
├── dns.txt            # nslookup / dig output
├── curl-verbose.txt   # full curl -v negotiation
├── curl-timing.txt    # curl -w stage timings
├── timing.csv         # organized stage timing table
└── notes.md           # hypotheses, observations, conclusions
```

`manifest.md` should record at least: target URL, request method, observation time, network type (wired / Wi-Fi / cellular), whether a proxy was used, browser version, and expected status code. This context is essential — the same site produces different numbers on Wi-Fi and cellular, and without noting conditions you cannot compare results later.

- **Do both cold and warm runs**: one "cold cache" (disable cache or use a fresh session) and one "warm cache" (normal reload); comparing the two shows the value of caching most clearly.
- **Hold variables steady**: pause background downloads (system updates, cloud sync) during measurement so other traffic does not interfere with bandwidth.
- **Respect boundaries and privacy**: observe only systems you are authorized to test or public sites, at a gentle rate; always remove cookies, tokens, and personal information before recording or sharing `curl` commands, and never intercept other people's sensitive connections.

:::tip[💡 Tip]
To also observe the server-side view, add a unique request ID (see Chapter 7) to every request on your own test site and note that ID in `manifest.md`. Then one request in the browser waterfall can be matched precisely with proxy logs, application logs, and database slow-query logs — tracing from "user perception" all the way to "each line of backend code". This is the most effective way to do a complete trace.
:::

:::warning[⚠️ Common mistakes]
Starting to measure without recording the conditions, then switching networks, enabling a proxy, or forgetting to disable cache so the two datasets cannot be compared — wasted effort. Another common mistake is high-frequency load testing against a production site or attempting to intercept HTTPS traffic, which is discourteous and may violate regulations or terms of service; while learning, stick to authorized test sites or low-frequency public observations, and always mask sensitive information.
:::

:::example[📝 Example 1: Designing the observation manifest]
**Problem**: You are tracing the first load of `https://shop.example.org/products/42`. List the fields `manifest.md` should contain and explain why each exists.

**Steps**:

1. Target URL and method (`GET https://shop.example.org/products/42`): defines the subject and avoids confusion afterward.
2. Observation time and time zone: allows correlation with server logs by timestamp.
3. Network environment (Wi-Fi / wired, VPN / proxy on or off): latency and routing vary by environment, so hold it fixed or note it.
4. Browser and version, cache disabled?, incognito?: sets the baseline for cache and rendering behavior.
5. Expected status code (`200`) and expected key assets (HTML, CSS, JS, hero image): criteria for checking success.
6. Request ID (if obtainable): the bridge linking frontend and backend logs.

**Solution**: Record at minimum the target, time, network environment, browser and cache state, expected result, and any available request ID. These fields make data comparable and reproducible, and let you quickly tell whether an anomaly came from "the environment changed" or "the site changed".
:::

:::example[📝 Example 2: Arranging a cold-cache vs. warm-cache comparison]
**Problem**: To quantify the effect of caching on the same page, design two observation runs and state which metrics to record for comparison.

**Steps**:

1. First run (cold cache): open an incognito window with "Disable cache" checked or clear the site's cache first, load the page, and record each request's status code, whether it was `200`, TTFB, total time, and response size.
2. Second run (warm cache): turn off "Disable cache", reload in the same tab, and record which resources show `(disk cache)`, `(memory cache)`, or `304`.
3. Comparison metrics: total load time, number of origin requests (count of `200`s), `304` and cache-hit counts, and total downloaded bytes.
4. Expectation: under warm cache most static assets hit cache or return `304`, so origin requests and download volume drop noticeably and total time shortens.

**Solution**: Use "cold cache" as the baseline and "warm cache" to observe the difference, comparing total time, origin request count, cache hits, and downloaded bytes. This quantifies the improvement concretely instead of saying vaguely "it feels faster".
:::

:::quiz[🧠 Quiz 10-1]
**1. What is the main purpose of recording network environment and cache state in `manifest.md`?**
- [x] Fixing or noting variables so measurements across runs are comparable and reproducible
- [ ] Making the page load faster
- [ ] Replacing DNS resolution

> Explanation: Latency and cache behavior depend heavily on environment; recording conditions is what lets you interpret and compare data correctly.

**2. Why is it recommended to perform both "cold cache" and "warm cache" observations?**
- [x] The contrast concretely quantifies caching's effect on duration, origin requests, and download volume
- [ ] Because the first measurement always fails
- [ ] To trigger a 500 error

> Explanation: Cold cache establishes a no-cache baseline and warm cache shows hit benefits; contrasting them is the most convincing evidence.

**3. Which violates safe and courteous observation principles?**
- [x] High-frequency load testing against a production site and intercepting other users' HTTPS plaintext
- [ ] Observing an authorized test site
- [ ] Removing cookies and tokens before sharing a `curl` command

> Explanation: Avoid affecting live services or violating privacy; mask sensitive information before sharing.
:::

## 10-2 Recording a Request Layer by Layer

With the environment ready, collect evidence layer by layer in the order from Chapter 9. The benefit is that every slice of time has a source, and in the end you can assemble a complete and trustworthy timeline.

**Step 1: DNS resolution**

```bash
nslookup shop.example.org
```

Record the resolved IP, DNS server, and response time; if multiple IPs come back, several edge or load-balancing nodes sit behind the name.

**Step 2: TCP connection and TLS handshake**

```bash
curl -v -o /dev/null -s https://shop.example.org/products/42
```

`-v` prints the resolved IP, whether TCP connected, TLS version and certificate info, and the complete request/response headers. Save the output as `curl-verbose.txt`; from it you can confirm whether a CDN was hit, whether a proxy was involved, and whether `Content-Encoding` compression was used. For a more detailed certificate chain, add `openssl s_client -connect shop.example.org:443 -servername shop.example.org`.

**Step 3: Splitting stage timings**

```bash
curl -o /dev/null -s -w 'DNS:%{time_namelookup} TCP:%{time_connect} TLS:%{time_appconnect} TTFB:%{time_starttransfer} Total:%{time_total} Status:%{http_code} Size:%{size_download}\n' https://shop.example.org/products/42
```

**Step 4: Full browser-side view**

Open DevTools' Network panel, check "Disable cache", and reload; click the main document request and note DNS, Initial connection, SSL, Waiting for server response (TTFB), and Content Download on the "Timing" tab; then expand all resources on the page and record their count, total size, and status distribution. For automation or sharing with colleagues, export a HAR (HAR files contain sensitive information and must be scrubbed before sharing).

**Step 5: Rendering and cache corroboration**

Record one load in the Performance panel, observing DOMContentLoaded, Load, First Contentful Paint (FCP), and whether long tasks occurred; check cache and Service Worker state in the Application panel; if it is your own server, pull proxy and application logs by request ID.

Organize the collected numbers into unified tables for calculation:

| Stage | Measurement source | Example value | Related chapter |
| --- | --- | --- | --- |
| DNS resolution | `time_namelookup` | 8 ms | Chapter 2 |
| TCP connection | `time_connect - time_namelookup` | 22 ms | Chapter 3 |
| TLS handshake | `time_appconnect - time_connect` | 45 ms | Chapter 5 |
| Time to first byte (TTFB) | `time_starttransfer - time_appconnect` | 680 ms | Chapter 7 |
| Body download | `time_total - time_starttransfer` | 120 ms | Chapters 4, 8 |
| Total | `time_total` | 875 ms | Overall |

| Observation | Recorded content | Example |
| --- | --- | --- |
| Response headers | `Cache-Control`, `Age`, `X-Cache`, `Content-Encoding` | `Age: 300`, `X-Cache: HIT`, `gzip` |
| Status distribution | Count of each status class | `200×18`, `304×4`, `(disk cache)×12` |
| Key assets | Sizes of HTML, CSS, JS, hero image | HTML 12 KB, hero 480 KB |
| Rendering milestones | DOMContentLoaded, Load, FCP | 900 ms, 1.4 s, 1.05 s |

- **Subtract adjacent values for stage duration**: `curl -w` gives cumulative times; you must subtract the previous value from the next to get the real time of each stage, never sum the cumulative values directly.
- **Same request, same session**: as much as possible have `curl` and the browser measure the same URL under the same cache state, to avoid comparing apples with oranges.
- **Keep raw output**: the original `curl -v` and HAR are the basis for later verification; archive them before summarizing.

:::tip[💡 Tip]
To make the "timeline" reveal the bottleneck at a glance, draw the table's stages as a horizontal stacked bar: DNS 8, TCP 22, TLS 45, TTFB 680, download 120, total 875 ms. Visually the TTFB segment dominates, telling you immediately to look at the backend rather than fussing over DNS or compression. This habit of "draw the timeline first, then allocate effort" keeps you from spending energy where the bottleneck is not.
:::

:::warning[⚠️ Common mistakes]
Adding the five cumulative `curl -w` times directly to produce an inflated "total duration"; `time_total` already includes every earlier stage, so summing double-counts. Another common mistake is concluding "the site is slow" from one `curl` call while ignoring that the browser also loads dozens of subresources, executes JavaScript, and computes layout; the command line measures a single request, while page perception is the sum of all resources and rendering — interpret them separately.
:::

:::example[📝 Example 1: Converting cumulative times into stage durations]
**Problem**: A `curl -w` run outputs: DNS 10 ms, TCP 35 ms, TLS 80 ms, TTFB 900 ms, total 1050 ms. Compute each stage's actual duration, give its share of the total, and identify the largest bottleneck.

**Steps**:

1. DNS = `10 - 0 = 10` ms.
2. TCP = `35 - 10 = 25` ms.
3. TLS = `80 - 35 = 45` ms.
4. Time to first byte (TTFB) = `900 - 80 = 820` ms.
5. Body download = `1050 - 900 = 150` ms; total 1050 ms (do not sum the stages again).
6. Share: TTFB is about 78%, far above the other stages.

**Solution**: Stages are DNS 10, TCP 25, TLS 45, TTFB 820, download 150 ms; the largest bottleneck is TTFB (~78%). Prioritize backend processing, database queries, and origin fetches rather than DNS or body compression.
:::

:::example[📝 Example 2: Cross-checking differences between browser and command line]
**Problem**: For the same page, `curl` measures main-document TTFB at 200 ms, but the browser's Performance panel shows first byte around 900 ms and FCP 1.2 s. Propose at least three possible causes and how to verify them.

**Steps**:

1. Different cache state: `curl` may have received a cached or different protocol version while the browser with disabled cache needed an origin fetch; compare `Age`, `X-Cache`, and status codes on both.
2. Different request contents: the browser also sends cookies, different `Accept-Encoding`/`User-Agent`, which may trigger personalization or a different response; use "Copy as cURL" to make both requests identical before comparing.
3. Connection and queuing differences: the browser issues many requests concurrently, limited by connection count or HTTP/1.1 queuing, so the main document may wait behind earlier resources; check whether HTTP/2 is enabled and inspect waterfall queuing.
4. Rendering cost: FCP 1.2 s also includes parsing HTML, building DOM/CSSOM, blocking scripts, and first paint, so it is naturally later than TTFB; check long tasks and blocking resources in the Performance panel.

**Solution**: Differences can come from cache state, request headers/personalization, connection queuing, and browser rendering cost. First unify request conditions with "Copy as cURL", then compare cache headers, waterfall queuing, and the performance timeline to clarify each factor.
:::

:::quiz[🧠 Quiz 10-2]
**1. `curl -w` returns cumulative times DNS 10, TCP 30, TLS 70, TTFB 500, total 600 (ms). What is the actual TLS handshake duration?**
- [x] 40 ms (`70 - 30`)
- [ ] 70 ms
- [ ] 100 ms

> Explanation: `curl -w` values are cumulative; the TLS stage is `time_appconnect - time_connect = 40` ms.

**2. Following the previous question, what is the actual time to first byte (TTFB) stage duration?**
- [x] 430 ms (`500 - 70`)
- [ ] 500 ms
- [ ] 600 ms

> Explanation: The TTFB stage is `time_starttransfer - time_appconnect = 500 - 70 = 430` ms.

**3. Why should the five cumulative `curl -w` times not be summed as the total duration?**
- [x] Because they are cumulative and summing double-counts; `time_total` already includes all earlier stages
- [ ] Because the numbers are too small
- [ ] Because TLS is not counted in time

> Explanation: Stage durations come from subtracting adjacent cumulative values; `time_total` is itself the total.
:::

## 10-3 Analyzing the Bottleneck

With a complete timeline and resource list, turn "observation" into "conclusion". Follow one principle: **let evidence speak, and rank by impact**. Find the single longest slice of total time first, then ask "what governs this slice?", instead of reaching for the most fashionable optimization by impression.

| Symptom evidence | Possible root cause | Related principle | Priority action |
| --- | --- | --- | --- |
| High DNS time | Slow resolver, overly short cache TTL | Chapter 2 | Use a fast resolver, proper TTL, `preconnect` |
| High TCP/TLS | Geographic distance, new connection every time | Chapters 3, 5 | Nearby CDN, keep-alive, TLS 1.3, HTTP/3 |
| High TTFB | Database slow query, external API, overloaded backend | Chapter 7 | Add indexes, app-layer cache, async work, scale out |
| High download time | Oversized files, no compression, no CDN | Chapters 4, 8 | Compression, image conversion/resizing, CDN offload |
| Too many serial requests | HTTP/1.1 limits, excessive small files | Chapters 4, 6 | HTTP/2 multiplexing, bundling, `preload` |
| Janky rendering | Long tasks, layout thrashing, blocking scripts | Chapter 6 | `defer`/`async`, `transform` animations, split long tasks |
| Low cache hit ratio | Bad headers, irrelevant parameters in cache key | Chapter 8 | Versioned filenames, normalized cache keys, tune `Cache-Control` |

Apply a three-part **"hypothesis — evidence — action"** pattern so conclusions withstand scrutiny:

1. **Hypothesis**: e.g. "the 680 ms TTFB comes from a database slow query".
2. **Evidence**: backend slow-query logs show a 620 ms query at the same time; cache hit ratio also correlates negatively with TTFB.
3. **Action**: add an index to that query and an application-layer cache, expecting TTFB below 100 ms, then retest to verify.

Remember to compare **cold/warm cache** and **before/after improvement**: after applying a fix, rerun with the same `manifest` conditions, put old and new timelines side by side, and confirm the bottleneck really shifted and total time really dropped rather than "feeling faster". If you changed several things at once, you cannot tell which worked, so change one main variable at a time whenever possible.

A practical priority order is: **eliminate obvious backend bottlenecks (TTFB) first, then address transport and caching (CDN, compression, versioning), and finally polish rendering and frontend experience**. If TTFB is high, shrinking an image by 20 KB will barely be noticed; putting effort into the largest share gives the highest return.

:::tip[💡 Tip]
For each candidate improvement estimate "expected gain ÷ implementation cost": adding a database index may take minutes yet cut 600 ms of TTFB, while refactoring the entire frontend framework may take weeks to save 30 ms. Do low-cost, high-gain changes first and retest after each one, letting the timeline tell you where to go next — far safer than changing a pile of things at once.
:::

:::warning[⚠️ Common mistakes]
Seeing "images are large" and immediately compressing them while missing the real bottleneck of 800 ms TTFB; or changing CDN, compression, cache headers, and code all at once, so it gets faster but you cannot say which change worked and cannot reuse the lesson next time. Another common error is concluding from a single measurement: network variance is large, so repeat several times and take the median or inspect the distribution rather than being misled by one accidental spike.
:::

:::example[📝 Example 1: Ranking improvements by the timeline]
**Problem**: A page shows TTFB 820 ms, body download 150 ms, 40 subresources totaling 1.2 MB mostly serial over HTTP/1.1, and a 300 ms long task during rendering. Rank the top three improvements by "impact × cost" and explain why.

**Steps**:

1. TTFB 820 ms is the single largest slice, and no subresource is discovered until HTML arrives, giving it the highest leverage: first check database slow queries and application-layer cache, usually relatively low cost and highest gain.
2. 40 small files serial over HTTP/1.1: enable HTTP/2 multiplexing, bundle critical small files, and serve static assets via CDN, significantly shortening load and round trips — second highest gain.
3. 300 ms long task: find the blocking script, add `defer`, split expensive functions, improving interactivity and FCP — third.
4. Body download 150 ms is relatively minor; image compression can wait.

**Solution**: Priority ① optimize backend TTFB (slow queries / cache) → ② enable HTTP/2 + CDN and reduce serial small files → ③ address the 300 ms long task and blocking script. The ranking follows share and leverage, solving the root that holds up every later step first.
:::

:::example[📝 Example 2: Validating an improvement with "hypothesis — evidence — action"]
**Problem**: You suspect an API is slow because it lacks caching, so you add a 60-second application-layer cache. Design verification steps to confirm the improvement and state which side effects to watch.

**Steps**:

1. **Baseline**: before the change, measure 5 times under fixed conditions and record median TTFB and source database query count.
2. **Hypothesis**: after adding a 60 s cache, repeated requests will have noticeably lower TTFB and far fewer database queries.
3. **Evidence**: after the change, measure 5 times the same way and compare median TTFB and query count; if the former drops and the latter falls, the hypothesis holds.
4. **Side effects**: confirm whether data freshness is acceptable (up to 60 s stale), whether cache stampede or accidental sharing of personalized data occurs, and monitor hit ratio and error rate.

**Solution**: Use before/after median TTFB and database query counts as evidence, while checking consistency, hit ratio, and error rate, so you can confirm the speedup truly came from caching and introduced no stale-data or stampede problems.
:::

:::quiz[🧠 Quiz 10-3]
**1. A timeline shows TTFB accounts for 78% of total duration. What is the most reasonable first action?**
- [x] Investigate backend processing, database slow queries, and origin fetch
- [ ] Compress images first
- [ ] Switch DNS resolvers first

> Explanation: TTFB reflects server and backend processing cost; when it dominates, treat it directly rather than touching minor slices first.

**2. What is the point of the "hypothesis — evidence — action" method?**
- [x] State a testable hypothesis, prove it with measurements, then act and retest
- [ ] Change code straight from intuition
- [ ] Change everything at once and look at the result afterward

> Explanation: Evidence-backed, step-by-step validation ensures improvements work and builds reusable judgment.

**3. Why measure several times under the same conditions after an improvement?**
- [x] Network variance is large; median or distribution avoids being misled by a single accidental spike
- [ ] Because the first measurement is always wrong
- [ ] To let TTL expire automatically

> Explanation: Repeated measurements reduce random fluctuation and make before/after comparisons more trustworthy.
:::

## 10-4 From Principles to a Practical Checklist

Finally, distill the ten chapters into a **checklist you can tick through before launch or during a health check**. It is both the deliverable of this project and a standard operations reference for maintaining services later.

| Layer | Check item | Pass criterion | Tool |
| --- | --- | --- | --- |
| DNS | Domain resolves correctly, reasonable TTL, IPv4/IPv6 as needed | No `NXDOMAIN`, stable resolution | `nslookup` / `dig` |
| TCP/TLS | Port reachable, valid certificate, TLS 1.2+/1.3 enabled | No handshake errors, certificate not expired | `Test-NetConnection`, `openssl s_client` |
| HTTP | Correct status codes, needed cache and security headers present | No unexpected 4xx/5xx | `curl -v -I` |
| Browser | Critical rendering assets loaded early, no long-blocking scripts | TTFB and FCP within targets | DevTools |
| Cache/CDN | Static assets versioned, hit ratio on target, personalized content out of shared cache | High hit ratio, no data leakage | `X-Cache`, `Age` |
| Server | Adequate concurrency and connection pools, sensible health checks and timeouts | No mass 502/504 at peak | Access logs, monitoring |
| Monitoring | RED metrics, P95/P99, request ID, and alerts configured | Anomalies detectable and traceable | Monitoring dashboard |

A complete trace report should contain these five parts so readers grasp the whole picture quickly:

- **Summary**: target, time, environment, overall duration, and a one-sentence conclusion (what the bottleneck is).
- **Timeline**: the stage duration table or stacked chart assembled in Section 10-2.
- **Evidence**: `curl -v`, `curl -w`, status distribution, cache headers, waterfall, and log excerpts (with sensitive data masked).
- **Analysis**: bottlenecks and improvement priority using "hypothesis — evidence — action", with trade-offs explained.
- **Action and verification**: actual changes, retest results, and follow-up items.

Review the whole journey: typing a URL in the browser (Chapter 1), DNS lookup (Chapter 2), TCP/UDP delivery (Chapter 3), HTTP and HTTPS exchange (Chapters 4, 5), browser parsing, rendering, and caching (Chapter 6), server processing and dispatch (Chapter 7), CDN and proxy acceleration (Chapter 8), systematic debugging (Chapter 9), and finally measuring this entire chain with your own hands. The network looks complex, but it is really layers with clear divisions of labor cooperating; once you can break it down layer by layer and verify with evidence, neither "cannot connect" nor "slow" remains a mystery.

:::tip[💡 Tip]
Save this checklist as a shared team document and follow it on every launch or health check, keeping a report each time; after a few rounds you will accumulate a **baseline** for your own service (normal duration, hit ratio, error rate). With a baseline, any future deviation is spotted immediately and debugging upgrades from "reactive firefighting" to "preventive care" — exactly the step that turns principles into engineering capability.
:::

:::warning[⚠️ Common mistakes]
Treating the checklist as magic that "guarantees nothing will go wrong once ticked", while not recording baselines, not setting alerts, and not retesting after changes; the checklist's value comes from "consistent and continuous execution", not formal ticking. Another misconception is trying to do every optimization at once, which makes changes hard to verify and hard to roll back when something breaks; in practice focus on the main bottleneck per round and proceed to the next only after confirming the effect.
:::

:::example[📝 Example 1: Writing a one-sentence conclusion for the report]
**Problem**: A trace produces DNS 9 ms, TCP 24 ms, TLS 42 ms, TTFB 760 ms, download 130 ms; 32 subresources with 26 cache hits (81% hit ratio); and a 700 ms slow query in backend logs. Write the report's "one-sentence conclusion" and identify the first action.

**Steps**:

1. Total is about `9 + 24 + 42 + 760 + 130 = 965` ms, with TTFB at ~79%, an overwhelming bottleneck.
2. Cache hit ratio 81% is decent and not the main issue; DNS/TLS are also normal.
3. The 700 ms backend slow query closely matches TTFB and is the best-supported root cause.
4. A one-sentence conclusion should name the "bottleneck, evidence, and action".

**Solution**: Example conclusion: "This load took about 965 ms total, with the bottleneck concentrated in backend TTFB (760 ms, ~79%), closely matching a 700 ms database slow query; the first action is to index that query and evaluate an application-layer cache, expected to substantially shorten time to first byte." The first action is optimizing that slow query, not tuning cache or DNS.
:::

:::example[📝 Example 2: Designing a closed verification loop for one improvement round]
**Problem**: You completed a round of optimizations from the checklist: content-hashed filenames with long-lived caching for static assets, HTTP/2 enabled, and an index added for a slow query. Explain how to design a "before — after — regression" verification loop so the improvement introduces no new problems.

**Steps**:

1. **Before**: measure 5 times with the fixed `manifest`, recording medians of each stage, cache hit ratio, status distribution, and error rate as the baseline.
2. **After**: retest under the same conditions and compare TTFB, total time, request count, origin fetches, and hit ratio against expectations.
3. **Functional regression**: confirm static asset updates take effect (new filenames referenced), login and personalized pages are not mistakenly stored in shared cache, and no 404s or mixed content appear.
4. **Stability observation**: keep monitoring 5xx, P95/P99, and hit ratio for a period after launch, and keep a rollback plan so changes can be reverted one by one to isolate problems if needed.

**Solution**: Form a closed loop of "baseline → after comparison → functional regression → continuous monitoring with rollback", proving the performance gain while ensuring correctness and stability are not sacrificed, so the optimization lands safely.
:::

:::quiz[🧠 Quiz 10-4]
**1. Which should a complete request trace report NOT include?**
- [x] Unmasked full cookies and access tokens
- [ ] Observation summary and one-sentence conclusion
- [ ] Stage timeline and evidence excerpts

> Explanation: A report should contain all five parts, but sensitive information must be masked before sharing to avoid leakage.

**2. When facing multiple candidate optimizations, what is the safer approach in practice?**
- [x] Rank by "impact ÷ cost", focus on the main bottleneck per round and retest, then move to the next
- [ ] Change everything at once to save trouble
- [ ] Only pick the most visually appealing change

> Explanation: Step-by-step validation attributes gains correctly, eases rollback, and builds reusable judgment.

**3. Where does the real value of a checklist come from?**
- [x] Consistent, continuous execution plus accumulating a baseline so deviations are spotted early
- [ ] Ticking the boxes guarantees the system never fails
- [ ] Replacing all monitoring and alerts

> Explanation: A checklist must be paired with baselines, monitoring, and retesting to upgrade from reactive firefighting to prevention.
:::

:::try[🧪 Try it]
Complete your first trace report: choose a target (preferably a test site where you can observe the server, or a public site), create a `request-audit` folder and `manifest.md`, collect `nslookup`, `curl -v`, `curl -w`, and browser Network panel data following Section 10-2, organize a stage duration table, and draw a stacked timeline. Then run a "cold cache" vs. "warm cache" comparison, write your "one-sentence conclusion" and first action, and finally check against Section 10-4's checklist to mark what the site already does well and what can improve.
:::

:::challenge[🔥 Challenge]
Take this project one step further into a reusable "request health-check script": ① write a Shell or Python script that, given a URL, automatically runs DNS lookup, TCP/TLS checks, and `curl -w` timing breakdown, outputting structured CSV or Markdown tables; ② add both cold/warm cache measurements and repeated runs taking the median to reduce network variance; ③ design simple thresholds (e.g. TTFB > 500 ms, hit ratio < 80%, any 5xx → flag red) so the report highlights suspicious items automatically; ④ write an explanation of how the script maps to the principles of Chapters 2–9 and what limitations apply when interpreting results under different network conditions. Remember: run only against authorized targets and automatically mask sensitive headers in the output.
:::

:::key[🔑 Key terms]
**Observation manifest**: a record of target, time, environment, and expected results ensuring comparable and reproducible measurements. **Cold cache**: a first load with no cache or cache disabled, serving as the performance baseline. **Warm cache**: a repeated load with cache present, showing cache benefits. **Cumulative time**: `curl -w` durations measured from request start; subtract adjacent values for each stage. **Timeline**: visualizing stage durations in order to locate the bottleneck quickly. **TTFB (time to first byte)**: time from sending the request to receiving the first byte, mainly reflecting backend processing. **FCP (First Contentful Paint)**: when the browser first paints text or image content. **HAR**: a browser-exported network request log containing sensitive data that must be scrubbed before sharing. **Hypothesis — evidence — action**: stating a testable hypothesis, confirming it with measurements, then improving and retesting. **Baseline**: performance metrics of a service in normal state for detecting future deviations. **Checklist**: a layer-by-layer verification table for consistent pre-launch and health checks. **Regression verification**: confirming an improvement did not break existing functionality or correctness. **Rollback**: retaining the ability to revert changes to reduce launch risk.
:::

:::exam[🏆 Chapter 10 exam]
**1. What is the main purpose of recording network environment and cache state in `manifest.md`?**
- [x] Fixing or noting variables so multiple measurements are comparable and reproducible
- [ ] Making the site automatically faster
- [ ] Replacing DNS resolution

> Explanation: Latency and caching depend on environment; recording conditions is what allows correct interpretation and comparison.

**2. `curl -w` shows DNS 10, TCP 30, TLS 70, TTFB 500, total 600 ms. What is the actual body download duration?**
- [x] 100 ms (`600 - 500`)
- [ ] 500 ms
- [ ] 600 ms

> Explanation: Download time is `time_total - time_starttransfer = 600 - 500 = 100` ms.

**3. Following the previous question, which stage is the largest bottleneck?**
- [x] Time to first byte (TTFB), about 430 ms
- [ ] DNS resolution
- [ ] TLS handshake

> Explanation: TTFB = `500 - 70 = 430` ms, far larger than DNS 10, TCP 20, TLS 40, and download 100 ms.

**4. What is the main purpose of performing both "cold cache" and "warm cache" observations?**
- [x] Quantifying caching's effect on duration, origin requests, and download volume by contrast
- [ ] Triggering server errors
- [ ] Making DNS take effect immediately

> Explanation: Cold cache builds the baseline and warm cache shows hit benefits; the contrast reveals caching's value.

**5. What is a reasonable priority order when analyzing bottlenecks?**
- [x] Address the largest-share, highest-leverage slice first (e.g. high TTFB), then secondary optimizations
- [ ] Always compress images first
- [ ] Pick a random item to change first

> Explanation: Solving the main bottleneck and the root holding up later steps first yields the highest return.

**6. What does "evidence" mean in "hypothesis — evidence — action"?**
- [x] Measurement data and logs used to confirm or refute the hypothesis
- [ ] Personal intuition
- [ ] A colleague's guess

> Explanation: Objective evidence from `curl -w`, waterfalls, and slow-query logs supports correct conclusions.

**7. How should an improvement's effect be verified afterward?**
- [x] Repeat measurements under the same conditions, compare medians and related metrics, and run functional regression
- [ ] Conclude from a single result
- [ ] Skip verification and deploy directly

> Explanation: Repeated measurements reduce variance and confirm correctness was not broken, completing the verification loop.

**8. What risk arises from sharing a `curl` command containing cookies or authorization headers?**
- [x] Leaking login credentials so others can impersonate the user
- [ ] Slowing down DNS
- [ ] Affecting image compression

> Explanation: Mask sensitive headers before recording or sharing debugging commands to prevent credential leakage.

**9. Which statement about the checklist is correct?**
- [x] It must be executed consistently with accumulated baselines, monitoring, and retesting to be valuable
- [ ] Ticking it guarantees the system never fails
- [ ] It can fully replace alerts and logs

> Explanation: A checklist is a standard-operations reference that must pair with baselines, monitoring, and verification to detect deviations early.

**10. Reviewing the whole book, which order best describes a web request from typing a URL to pixels on screen?**
- [x] DNS resolution → TCP/TLS connection → HTTP request and response → browser parsing and rendering (with caches at each layer)
- [ ] Browser renders first → then DNS lookup → finally establish connection
- [ ] TLS handshake first → then resolve the URL → finally DNS lookup

> Explanation: The URL must be resolved to an IP first, then TCP and TLS connections are established before HTTP is sent, and finally the browser parses and renders; caches at any layer may end the journey early.
:::
