---
title: 'Caching, CDNs & Proxies'
order: 8
level: 3
minutes: 24
summary: 'Inventory from browser to database how caching shortens the journey of data; explain how CDN edge nodes respond nearby, the difference between forward and reverse proxies, and how to weigh cache invalidation against consistency.'
---

:::note[📌 Chapter Overview]
The fastest request on the network is **one that never has to reach the server at all**. A cache stores a previously fetched response closer to the user and faster to read, so repeated access does not repeat the whole journey; a CDN scales this idea to edge nodes around the world, while proxies forward, filter, or accelerate requests along the path. Caching also brings a classic dilemma: what if the data changes while an old copy remains? By the end of this chapter you will be able to draw the full cache hierarchy, distinguish the roles of different proxies, and balance "fast" against "correct" using versioned filenames, invalidation strategies, and consistency design.
:::

## 8-1 Where Caching Happens

On its way from browser to database, almost every stop along a request can temporarily store data, forming a **cache hierarchy**. The closer to the user, the more time and bandwidth a hit saves; the closer to the backend, the better it protects the database and expensive computations.

| Layer | Maintained by | Typically stores | Main controller |
| --- | --- | --- | --- |
| Browser cache | User's browser | HTML, CSS, JS, images | Server `Cache-Control`, `ETag` |
| Service Worker | Site frontend code | Custom offline assets and API responses | Cache strategy written by developers |
| Local/corporate proxy | Network administrator | Resources shared by many LAN users | Proxy config and HTTP headers |
| CDN edge node | CDN provider | Static files, shareable public responses | `Cache-Control: public`, `s-maxage` |
| Reverse proxy / gateway cache | Site operations | Page fragments, API responses | Proxy config and response headers |
| Application-layer cache | Application developers | Database query results, sessions, computed values | Code (e.g. Redis) |
| Database cache | Database engine | Indexes, query pages, connections | Internal DB mechanisms |

One crucial distinction is **private cache** versus **shared cache**. A browser serves a single user, so it is a private cache and may hold responses containing personal data (marked `private` or `no-store`). Proxies and CDNs serve many people at once, so they are shared caches and should only hold public content unrelated to any user (marked `public`). Putting a personalized response into a shared cache can let user A see user B's data — a severe privacy incident.

Besides `max-age`, `no-cache`, and `no-store` introduced in Chapter 6, shared caches pay special attention to several directives:

- **`s-maxage=600`**: applies only to shared caches (CDN, proxy) and takes precedence over `max-age`, letting edges and browsers have different lifetimes.
- **`must-revalidate`**: once stale, the cache must revalidate with the origin server and may not serve the old copy on its own.
- **`stale-while-revalidate=60`**: within 60 seconds after expiry, may serve stale content while refreshing asynchronously in the background, balancing speed and freshness.
- **`stale-if-error=300`**: when the origin fails, allows serving a stale copy for up to 300 seconds as graceful degradation.

| Event | Meaning | Effect on the backend |
| --- | --- | --- |
| Hit | A fresh copy exists in cache and is returned directly | No load added to the origin |
| Miss | No copy in cache; must fetch from origin or the next layer | Generates an origin request |
| Revalidation | Copy is stale; origin is asked and returns `304` | Saves the body, still incurs a round trip |
| Hit ratio | Hits ÷ total requests | Higher means lower average latency and origin load |

How much caching saves depends on the design of the **cache key**. By default it is often the request method plus the full URL, but with `Vary: Accept-Encoding`, compressed and uncompressed versions are stored separately. If unnecessary query parameters (such as `utm_source` used for tracking) enter the key, the same content gets split into many copies and the hit ratio drops. Conversely, if a parameter genuinely changes the response, it must stay in the key or the wrong content will be served.

:::tip[💡 Tip]
To tell whether a request hit the cache, inspect response headers: many CDNs provide `X-Cache: HIT` or `CF-Cache-Status: HIT`, while `Age` shows how many seconds the copy has been sitting in cache; compare it with `Cache-Control: max-age` to estimate time until expiry. To raise hit ratio, first measure which URLs are most requested and which have the lowest hit rate — normalizing query parameters and unifying host/case is usually more effective than blindly lengthening TTL.
:::

:::warning[⚠️ Common mistakes]
Assuming "the longer the TTL, the better". Too long and updates take forever to take effect; too short and frequent origin fetches defeat the purpose. Another common error is ignoring `Vary` and cache keys, placing personalized pages that depend on cookies or language into a shared CDN so different users see each other's content. Remember: a shared cache holds only responses that look the same to everyone.
:::

:::example[📝 Example 1: Reading cache headers and hit behavior]
**Problem**: An image returns `Cache-Control: public, max-age=60, s-maxage=3600` and `Age: 120`. ① Will the browser send a request if it revisits after 30 seconds? ② Is the CDN edge copy stale at this moment? ③ How can the edge keep serving briefly if the origin fails?

**Steps**:

1. The browser only looks at `max-age=60`: after 30 seconds it is still within its lifetime, so it uses the local cache and sends no request.
2. The CDN is a shared cache and uses `s-maxage=3600` (which takes precedence over `max-age`); `Age: 120` means the copy has been stored 120 seconds, below 3600, so it is still fresh and can be served directly.
3. To keep serving stale content if the origin fails, add `stale-if-error=300`, allowing up to 300 seconds of degraded service; if you also want background refreshes without making users wait, add `stale-while-revalidate=60`.

**Solution**: ① The browser sends no request; ② the CDN copy is still fresh (120 < 3600) and hits; ③ combining `stale-if-error` and `stale-while-revalidate` preserves availability and response speed during origin problems or background refreshes.
:::

:::example[📝 Example 2: Cache keys and hit ratio]
**Problem**: A homepage image `https://example.com/logo.png` is heavily accessed, often with different tracking parameters such as `?utm_source=a` and `?utm_source=b`. The CDN currently uses the full URL as the cache key and has a low hit ratio. Analyze the cause and propose an improvement.

**Steps**:

1. Different `utm_source` values make the URL a different cache key; even though the same image is returned, it is split into multiple copies.
2. Each copy must be fetched from the origin separately, wasting bandwidth and lowering the hit ratio.
3. Improvement: configure cache-key normalization at the CDN to ignore tracking parameters like `utm_*` that do not affect the response, keeping only parameters that genuinely change content (or none at all).
4. The precondition is confirming the resource's response **does not vary** with those parameters; if a parameter changes the content (such as `?size=small`), it must be kept in the key and cannot be ignored along with the rest.

**Solution**: The problem is that irrelevant parameters dilute the cache key. Normalizing the key by ignoring tracking parameters that do not affect content lets all visits share one copy and greatly raises the hit ratio; parameters that influence the response must still be kept to preserve correctness.
:::

:::quiz[🧠 Quiz 8-1]
**1. Which cache layer is a "shared cache" and must never hold responses with personal data?**
- [x] CDN edge node
- [ ] A single user's browser cache
- [ ] That user's dedicated Service Worker cache

> Explanation: A CDN serves an unspecified multitude of users, making it a shared cache; storing personalized responses there risks cross-user data leakage.

**2. Which type of cache does `s-maxage=3600` mainly affect?**
- [x] Shared caches (such as CDNs and proxies), taking precedence over `max-age`
- [ ] Only the browser's private cache
- [ ] Only database indexes

> Explanation: `s-maxage` sets the lifetime specifically for shared caches, letting edges and browsers follow different policies.

**3. Which statement about cache keys is correct?**
- [x] Keep parameters that change the response, and ignore irrelevant ones to improve hit ratio
- [ ] Always ignore every query parameter; that is safest
- [ ] Cache keys have no relation to hit ratio

> Explanation: Ignoring content-affecting parameters serves wrong responses; keeping irrelevant ones dilutes copies and lowers hit ratio, so each parameter must be judged by its effect on content.
:::

## 8-2 How a CDN Accelerates Delivery

A **CDN (Content Delivery Network)** is a distributed service made up of data centers spread around the world, called **edge nodes** (edge / PoP). Its core idea is straightforward: rather than making a user in Japan connect every time to an origin server in the United States, put the content — either pre-loaded or fetched on first request — at the edge node nearest Japan and respond locally from then on.

When a user accesses a URL served through a CDN, the flow is roughly:

1. DNS resolves the domain to the edge node the CDN selects for that user (often based on geography, network latency, node load, or Anycast routing).
2. The browser establishes a TCP/TLS connection to that edge node; TLS is usually terminated at the edge, shortening the geographic distance of the handshake.
3. The edge checks the cache key: if a fresh copy exists, it returns it directly (**hit**) and the journey ends there.
4. On a miss, the edge fetches the content from the **origin server** (**origin fetch**), stores a copy according to headers, and returns it to the user.
5. Subsequent identical requests are served directly by the edge with no origin fetch.

| Acceleration mechanism | How it works | Benefit |
| --- | --- | --- |
| Nearby response | Edge nodes sit close to users, shortening physical distance and round-trip time | Noticeably lower latency |
| Origin offload | Edges absorb most requests, reducing origin traffic | Lower origin load and bandwidth cost |
| TLS termination | Encrypted handshake completes at the edge and connections can be reused | Fewer handshake round trips, faster TTFB |
| Transport optimization | Supports HTTP/2, HTTP/3 (QUIC), Brotli compression | Better experience on high-latency or lossy networks |
| Image and video optimization | Automatic format conversion, resizing, Range streaming by device | Fewer bytes transferred |
| Security protection | Edges absorb traffic surges and block malicious requests | Higher availability, DDoS mitigation |

CDNs have two caching modes: **pull**, where the edge fetches from the origin only when someone first asks for the content (most common and simplest), and **push**, where the publisher proactively uploads files to the CDN, suitable for large files or pre-launch distribution. To prevent many edges from hitting the origin simultaneously, providers often add an **origin shield**: a single intermediate node that fetches from the origin while other edges fetch from it, reducing the number of requests the origin must handle.

CDNs are not only good at static files. With short TTLs, `stale-while-revalidate`, or lightweight logic running at the edge, they can also accelerate some dynamic or semi-dynamic content; but responses involving logged-in user data, shopping carts, or real-time inventory generally still need to go to the origin or use private caching, and should not be placed in shared edges.

- **Anycast**: multiple edge nodes advertise the same IP address, and routing automatically steers users to the topologically nearest node.
- **Smart routing**: for dynamic requests, a CDN can choose a less congested path back to the origin rather than relying solely on geography.
- **Signed URLs**: generate time-limited URLs for private files, combining CDN acceleration with access control.
- **Geo-restriction**: allow or block access by source country to meet licensing and regulatory requirements.

:::tip[💡 Tip]
After enabling a CDN, do not only check whether "average latency dropped"; watch three sets of numbers: cache hit ratio, origin bandwidth, and P95/P99 time to first byte. If hit ratio is low, first check whether the origin set `Cache-Control: no-store`/`private` or the cache key contains too many parameters; if hit ratio is high yet users still feel slow, the problem may lie in DNS node selection, TLS, or the last mile between edge and user rather than the origin.
:::

:::warning[⚠️ Common mistakes]
Assuming "plugging in a CDN automatically makes everything faster". If the origin returns `Cache-Control: no-cache` or `private`, or most requests carry personalized cookies, the CDN may barely cache anything and simply add one more hop. Another common misconception is treating a CDN as "data backup": a CDN is a cache, not the authoritative source of data; edge copies can be evicted or expire, so the origin must still keep a complete and correct copy.
:::

:::example[📝 Example 1: Estimating CDN offload]
**Problem**: An image is requested 10 million times per day, averaging 200 KB each, with a CDN cache hit ratio of 95%. Estimate how much origin bandwidth is saved per day; if the hit ratio falls to 80%, by what factor does origin traffic increase?

**Steps**:

1. At 95% hit, origin fetches = `10 million × 5% = 500,000`, so origin bandwidth = `500,000 × 200 KB = 100 GB`.
2. Without a CDN, all requests would hit the origin: `10 million × 200 KB = 2000 GB`, so the saving is `2000 - 100 = 1900 GB` (about 95%).
3. At 80% hit, origin fetches = `10 million × 20% = 2,000,000`, so origin bandwidth = `2,000,000 × 200 KB = 400 GB`.
4. Compared with the 95% case, origin traffic becomes `400 / 100 = 4` times higher — a small dip in hit ratio hits the origin dramatically.

**Solution**: At 95% hit, about 1900 GB of origin bandwidth is saved each day; when the hit ratio drops to 80%, origin traffic rises to 400 GB, four times the original. This shows why maintaining a high hit ratio is vital for protecting the origin and why cache-key design deserves careful effort.
:::

:::example[📝 Example 2: Deciding what belongs in a shared CDN]
**Problem**: A site has ① a main product image, ② "My Orders" HTML personalized per logged-in user, ③ a real-time inventory API, and ④ a content-hashed CSS file. For each, decide whether it suits shared CDN edge caching and explain why.

**Steps**:

1. ① Main product image: everyone sees the same content and it rarely changes — an excellent fit; set a long TTL and a content-hashed path.
2. ② "My Orders" HTML: varies by logged-in user and contains personal data — must never enter a shared cache; set `private, no-store` or keep it only in browser-private storage.
3. ③ Real-time inventory API: changes frequently and must be accurate — unsuitable for long caching; use a very short TTL or no caching, and if needed offload with an application-layer cache.
4. ④ Hashed CSS: if content does not change, the filename does not change — ideal for `public, max-age=31536000, immutable` long-term caching.

**Solution**: ① and ④ suit shared CDN caching; ② must be excluded for personalization and privacy, and ③ is unsuitable due to immediacy and correctness. The criterion is "is it independent of the user, and can it tolerate being slightly stale for a period?"
:::

:::quiz[🧠 Quiz 8-2]
**1. What does a CDN edge normally do on a cache miss?**
- [x] Fetch the content from the origin, cache it according to headers, then return it to the user
- [ ] Return 404 and ask the user to retry
- [ ] Forward the request to another user's browser

> Explanation: On a miss the edge fetches from the origin, decides whether to store it based on headers such as `Cache-Control`, and then responds.

**2. Which is least suitable for shared CDN caching?**
- [x] A personalized account page generated for the logged-in user
- [ ] A content-hashed JavaScript file
- [ ] A public product image

> Explanation: Personalized responses contain sensitive data; storing them in a shared cache can let different users see each other's content.

**3. What problem does a CDN's "origin shield" mainly solve?**
- [x] Preventing many edge nodes from hitting the origin at once by funneling origin fetches through one intermediate layer
- [ ] Encrypting users' passwords
- [ ] Replacing DNS resolution

> Explanation: Origin shield consolidates origin requests, reducing sudden load on the origin during misses or invalidation.
:::

## 8-3 Forward Proxies and Reverse Proxies

A **proxy** is an intermediary that forwards requests on someone else's behalf. Depending on **which side it stands on and whom it speaks for**, proxies are divided into forward and reverse proxies; their names differ by only two words, yet their roles are opposite.

| Aspect | Forward proxy | Reverse proxy |
| --- | --- | --- |
| Position | Near the client, between users and the internet | Near the servers, between the internet and backends |
| Speaks for | **Clients**, accessing external sites on their behalf | **Servers**, accepting and dispatching external requests |
| Hides | The client's real IP | The backend server's real IP |
| Common uses | Corporate internet gateway, content filtering, shared cache, debugging interception | TLS termination, load balancing, caching, protection, routing |
| Client configuration | Usually requires manual or system-level proxy setup | None; users simply connect to the same domain |

A **forward proxy** commonly appears when a company or school centrally controls internet access, logs traffic, and blocks certain sites; developers use tools such as Fiddler, Charles, or mitmproxy to intercept and inspect HTTP/HTTPS requests from a phone or browser; it can also save external bandwidth through a shared cache. In use, the browser or system is configured with the proxy address and sends HTTP requests directly to it; for HTTPS, the client first issues a `CONNECT` method asking the proxy to establish a tunnel, after which TLS content is end-to-end encrypted and the proxy cannot see plaintext unless the user additionally installs and trusts the proxy's certificate (man-in-the-middle decryption, common in corporate security inspection).

A **reverse proxy** is the protagonist of Chapter 7: users are completely unaware, believing they connect to `example.com`, when in fact they reach the proxy, which dispatches to a backend. For a website, the reverse proxy is a unified entry point that centralizes TLS, caching, rate limiting, and health checks.

There is also a **transparent proxy**: it requires no client configuration; network equipment (such as a router or gateway) redirects traffic to the proxy without users noticing. Functionally it may act as a forward proxy (accelerating or filtering for LAN users), but because no setup is needed it is often mistaken for "no proxy at all".

- **A proxy is not NAT**: NAT rewrites IP headers so multiple internal devices share one public IP and works at the network layer; a proxy understands and forwards HTTP requests at the application layer, enabling caching, filtering, and header adjustments.
- **Boundary between proxy and gateway**: when the intermediary performs a substantive protocol conversion (for example HTTP to another backend protocol, or terminating a connection and initiating a new one), it is often called a gateway or API gateway; in practice terms overlap, and what matters is clarifying "who terminates the connection, who understands the content, and who is hidden".
- **Specifying a proxy on the command line**: `curl -x http://proxy.example.com:8080 https://example.com` accesses through a forward proxy; environment variables `HTTP_PROXY` and `HTTPS_PROXY` are also read automatically by many tools.

:::tip[💡 Tip]
When you cannot tell forward from reverse, ask one question: **"Who configures the proxy?"** If the user or system must fill in a proxy address to "go out on my behalf", it is a forward proxy; if users configure nothing and the site places it in front of its servers, it is a reverse proxy. When debugging corporate networks, check `HTTP_PROXY`/`HTTPS_PROXY` and browser proxy settings first — many "cannot reach an external site" cases are simply leftover proxy configuration.
:::

:::warning[⚠️ Common mistakes]
Assuming "HTTPS traffic through a forward proxy means the proxy can read the content". Unless the client actively trusts a certificate provided by the proxy, `CONNECT` creates an end-to-end TLS tunnel in which the proxy sees only the destination host and port, not the path, headers, or body. Another common mix-up is reversing which side a forward versus reverse proxy hides: a forward proxy hides the client, and a reverse proxy hides the backend.
:::

:::example[📝 Example 1: Identifying the proxy type]
**Problem**: Identify the proxy type in each scenario: ① employees must configure `proxy.corp.local:8080` in their browsers to access the web; ② a user visits `shop.example.com`, DNS points to Nginx, which forwards to backend `10.0.0.7:8080`; ③ a dorm router automatically directs LAN traffic to a cache server with no student configuration required.

**Steps**:

1. ① Employees configure a proxy on their side to access external sites on their behalf, hiding client IPs: forward proxy.
2. ② Users configure nothing; the proxy stands in front of the website's servers and hides the backend: reverse proxy.
3. ③ Clients are unaware and network equipment redirects traffic: transparent proxy; in terms of whom it serves, it accesses external resources on behalf of LAN users, so it is a deployment form of a forward proxy.

**Solution**: ① forward proxy; ② reverse proxy; ③ transparent proxy (functionally a forward proxy). The criterion is "who configures it, whom it serves, and whom it hides", not merely whether traffic passes through an intermediary device.
:::

:::example[📝 Example 2: What a forward proxy can see with HTTPS]
**Problem**: An employee visits `https://bank.example.com/account` through a forward proxy, and the company has installed no proxy certificate. What information can the proxy see and what can it not see? How does this change if the company installs and trusts a self-signed certificate?

**Steps**:

1. The client first sends `CONNECT bank.example.com:443` to the proxy, so the proxy knows the destination host and port.
2. Once the tunnel is established, browser and bank perform TLS directly; the HTTP request (including `/account`, headers, cookies, and body) is encrypted.
3. The proxy merely relays encrypted bytes and cannot read the path or content, nor does it need to terminate TLS.
4. If the company distributes a self-signed root certificate that employees trust, the proxy can terminate TLS and re-encrypt (man-in-the-middle decryption) to inspect content; this is common in corporate security, but only on the premise that users explicitly trust that certificate.

**Solution**: Without a proxy certificate, the proxy knows only the destination `bank.example.com:443` plus traffic size and timing, and cannot see the path or plaintext; if clients trust a certificate issued by the proxy, the proxy can decrypt and inspect, but thereby also gains the ability to view sensitive content, requiring organizational trust and governance.
:::

:::quiz[🧠 Quiz 8-3]
**1. Which statement about forward and reverse proxies is correct?**
- [x] A forward proxy accesses external sites on behalf of clients and hides the client; a reverse proxy accepts requests for servers and hides the backend
- [ ] A forward proxy hides the backend; a reverse proxy hides the client
- [ ] Both must be manually configured by users with a proxy address

> Explanation: The difference is "whom it speaks for": forward proxies serve clients, reverse proxies serve the server side.

**2. Without trusting a proxy certificate, what can a forward proxy see when HTTPS passes through it?**
- [x] The destination host and port, but not the encrypted HTTP path and content
- [ ] The full plaintext request body and cookies
- [ ] Nothing at all, not even the destination address

> Explanation: `CONNECT` builds an end-to-end TLS tunnel; the proxy knows the destination but cannot read encrypted content.

**3. What characterizes a transparent proxy?**
- [x] Clients need no configuration; network equipment directs traffic to the proxy
- [ ] It handles only HTTPS and never HTTP
- [ ] It is always located inside a server room

> Explanation: A transparent proxy relies on network equipment to redirect traffic, and users are usually unaware of it.
:::

## 8-4 Cache Invalidation and Consistency

The happiest moment for a cache is when "content never changes", but reality is the opposite: articles get edited, prices change, images get replaced. Keeping stale cached copies reasonably consistent with the origin is the central trade-off of cache design, captured in the old joke: "There are only two hard things in computer science: cache invalidation and naming things."

Common invalidation and update strategies include:

| Strategy | Approach | Advantages | Cost |
| --- | --- | --- | --- |
| Expiration (TTL) | Set a lifetime; validate or refetch only after expiry | Simple, no active notification needed | Stale content may be seen during the lifetime |
| Versioned filenames | Content changes → filename/URL changes (content hash) | Safe long-term caching with no immediate purge | Build pipeline must update references |
| Active purge | Call a CDN API on publish to remove specific URLs | Updates take effect immediately | Propagation takes time and can miss nodes |
| Tag invalidation (tag / surrogate key) | Tag responses and purge a whole related group at once | Good for batch updates of related content | Requires cache-layer tag support |
| Optimistic update | Serve stale + background refresh (`stale-while-revalidate`) | Users do not wait; smooth experience | Briefly tolerates inconsistency |

Among these, **versioned filenames** are the design worth adopting first: when `app.a1b2c3.js` changes, the build produces `app.9c4b77.js` and HTML updates its reference. Even if the old file remains in cache, it is no longer used, so you get both "cache forever" and "update instantly" without fighting cache purges. The entry HTML itself gets a short TTL or `no-cache`, so users pick up the newest filename references quickly.

When a popular cache entry expires all at once, a **cache stampede** (thundering herd) can occur: thousands of requests simultaneously discover the stale copy and hit the origin together, overwhelming the database. Mitigations include:

- **Request coalescing (singleflight)**: allow only one request per cache key to hit the origin; others wait and share the result.
- **Probabilistic early refresh**: before TTL ends, probabilistically recompute ahead of time based on remaining lifetime and access rate, spreading updates over time.
- **Jitter**: add a random offset to TTL so many items do not expire in the same second.
- **Isolation and degradation**: combine `stale-while-revalidate` with circuit breaking to serve stale content when the origin is under stress, keeping the service stable.

For consistency, first clarify the requirement: static images and stylesheets usually tolerate brief old versions, so **eventual consistency** suffices; financial data and inventory decrements require **strong consistency** and should not rely on potentially delayed edge caches, but on database transactions. In practice you trade off "how soon an update takes effect", "how much origin load is tolerable", and "how long users can wait".

:::tip[💡 Tip]
Before launch, answer two questions for each asset class: "How stale may this content be at most?" and "Can its URL change on update?" If the URL can change, use content-hashed filenames with long caching and you are nearly done; only when the URL cannot change *and* updates must be immediate should you consider active purge, remembering that purge needs propagation time and that you should monitor the resulting temporary hit-ratio dip and origin spike.
:::

:::warning[⚠️ Common mistakes]
Assuming "one CDN purge call makes every user worldwide see the new version next second". Purge requests must propagate to edge nodes, and users' browser caches are unaffected by CDN purge, so they may still serve old copies; thus "purging the CDN" cannot replace good versioning design. Another common mistake is setting TTL to 0 during an invalidation storm, sending every request straight to the origin and escalating a mere update delay into a service outage.
:::

:::example[📝 Example 1: Designing a cache update plan for a blog]
**Problem**: A blog has article HTML, article cover images, and `main.css`. The author edits articles often and wants readers to see updates promptly while keeping a high hit ratio. Design a caching strategy for the three and describe the update flow.

**Steps**:

1. Article cover images: filename includes a content hash (e.g. `cover-3f9a.jpg`) with `public, max-age=31536000, immutable`; changing the image changes the filename, so no purge is needed.
2. `main.css`: likewise hashed (`main.a1b2.css`) and cached long-term; rebuild and update HTML references when styles change.
3. Article HTML: fixed URL (e.g. `/posts/42`), with a shorter `max-age` or `no-cache`, optionally `stale-while-revalidate`; or actively purge that URL on publish.
4. Update flow: author publishes → system updates HTML and references → optionally purge the article URL at the edge → readers revalidate HTML to obtain new references and new assets.

**Solution**: Give static assets whose filenames can change to content hashing with long-lived caching, and give fixed-URL article HTML short-lived validation or active purge. This preserves a high hit ratio while letting article updates take effect within a reasonable time, avoiding origin shocks from large-scale purges.
:::

:::example[📝 Example 2: Causes and mitigation of a cache stampede]
**Problem**: A popular API response is set to `Cache-Control: public, max-age=60` and receives about 5,000 requests per minute. Someone notices a spike in origin database load right at the start of every minute. Explain why and propose at least three mitigations.

**Steps**:

1. After the initial fill, all requests obtain the copy at nearly the same time, so their TTLs also expire nearly together at 60 seconds.
2. At expiry, a large batch of requests simultaneously sees the stale copy and hits the origin together, creating a cache stampede (thundering herd) that overwhelms the database.
3. Mitigation 1: request coalescing, allowing only one request per key to fetch from the origin and sharing the result.
4. Mitigation 2: add random jitter to TTL (for example 55–70 seconds) to spread expiry times.
5. Mitigation 3: enable `stale-while-revalidate` to serve stale content immediately and refresh once in the background, so users do not wait and origin calls do not surge concurrently.

**Solution**: The spike comes from a herd of copies expiring together. Request coalescing, TTL jitter, and `stale-while-revalidate` (plus early refresh if needed) stagger origin fetches and flatten the instantaneous load, protecting the origin database.
:::

:::quiz[🧠 Quiz 8-4]
**1. Why does "content-hashed filenames + long-lived caching" achieve both fast updates and good performance?**
- [x] When content changes the filename changes, so the new URL naturally bypasses old cache and stale copies need no immediate purge
- [ ] Because it automatically disables all caching
- [ ] Because it compresses files close to zero size

> Explanation: Content addressing means "same URL implies same content"; old caches are harmless, and new content takes effect via a new URL.

**2. What is a cache stampede?**
- [x] Many popular cache entries expiring simultaneously, causing concurrent origin fetches that overwhelm the origin
- [ ] A user repeatedly hitting refresh
- [ ] Physical destruction of a CDN node

> Explanation: Mass simultaneous expiry sends many requests to the origin at once; mitigate with coalescing, jitter, and background refresh.

**3. After calling an active CDN purge, why might users still see old content?**
- [x] Purge needs propagation time, and users' browser caches are unaffected by CDN purge
- [ ] Because purge only clears DNS records
- [ ] Because HTTPS forbids clearing caches

> Explanation: Edge purges have propagation delay and cannot reach browser-private caches, which still require versioning or short-lived validation; purge cannot replace good design.
:::

:::try[🧪 Try it]
Find a site using a well-known CDN and run `curl -I https://.../some-static-asset` to inspect response headers: look for `Cache-Control`, `Age`, `ETag`, and CDN-specific cache-status headers such as `X-Cache` or `CF-Cache-Status`. Run it two or three times in a row to see whether `Age` increases and whether the status is `HIT`; then retry with irrelevant parameters like `?utm_source=test` and observe whether the cache key and hit status change, verifying this chapter's cache-key concepts firsthand.
:::

:::challenge[🔥 Challenge]
Suppose you run an image-heavy e-commerce site that recently adopted a CDN but sees only a 60% hit ratio, and whenever seasonal banners change some users report "seeing the old image". Propose a complete diagnosis and improvement plan: ① list causes and checks that lower hit ratio across `Cache-Control`, `Vary`, cache keys, cookies, and query parameters; ② explain how to combine content-hashed filenames, tag invalidation, and `stale-while-revalidate` to achieve both "high hit ratio" and "prompt updates"; ③ if origin traffic spikes at the moment of an update, how would you use origin shield, request coalescing, and jitter to avoid a cache stampede? Sketch a concise request flow and state which metrics to watch for each change.
:::

:::key[🔑 Key terms]
**Cache**: temporarily storing a fetched response for reuse by later requests. **Cache hierarchy**: multiple cache layers from browser to database, near to far. **Private cache**: dedicated to one user (e.g. browser), may hold personalized content. **Shared cache**: serving many users (e.g. CDN, proxy), should hold only public content. **`s-maxage`**: lifetime directive applying only to shared caches. **`stale-while-revalidate`**: serve stale content while refreshing in the background. **`stale-if-error`**: permit briefly serving a stale copy when the origin fails. **Cache key**: the combination of request elements determining a copy's identity. **Hit ratio**: hits divided by total requests. **CDN (Content Delivery Network)**: edge nodes distributed worldwide that cache and respond locally. **Edge node (edge / PoP)**: a CDN facility facing users. **Origin server**: the authoritative source of content. **Origin fetch**: the edge retrieving content from the origin on a miss. **Anycast**: multiple nodes advertising one IP, with routing to the nearest node. **Origin shield**: an intermediate layer consolidating origin fetches to reduce origin load. **Forward proxy**: accesses the web on behalf of clients and hides the client. **Reverse proxy**: accepts requests for servers and hides the backend. **Transparent proxy**: a proxy requiring no client configuration, with traffic redirected by network equipment. **Cache stampede**: concurrent origin fetches triggered by many copies expiring together. **Request coalescing**: letting only one request per key hit the origin. **Eventual / strong consistency**: tolerating brief stale versions versus requiring immediate correctness.
:::

:::exam[🏆 Chapter 8 exam]
**1. Which layer is a "shared cache" that must never cache responses with personal data?**
- [x] CDN edge node
- [ ] A single user's browser memory cache
- [ ] A single user's Service Worker cache

> Explanation: A shared cache serves an unspecified multitude of users; storing personalized responses there causes cross-user data leakage.

**2. For `Cache-Control: public, max-age=60, s-maxage=3600`, what are the lifetimes for the browser and the CDN respectively?**
- [x] Browser 60 seconds, CDN 3600 seconds
- [ ] Browser 3600 seconds, CDN 60 seconds
- [ ] Both 60 seconds

> Explanation: `s-maxage` applies only to shared caches and takes precedence over `max-age`, so CDN uses 3600 s and browser uses 60 s.

**3. Which statement about `stale-while-revalidate` is correct?**
- [x] After expiry it may serve stale content while refreshing in the background, balancing speed and freshness
- [ ] It forbids using any stale copy
- [ ] It requires retransmitting the full body every time

> Explanation: This directive lets users avoid waiting for an origin fetch while the copy is refreshed asynchronously in the background.

**4. What does a CDN edge normally do on a cache miss?**
- [x] Fetch from the origin, cache according to headers, then return the content
- [ ] Return 404 directly
- [ ] Obtain the content from another user's browser

> Explanation: On a miss the edge fetches from the origin and decides whether to store the copy based on response headers.

**5. Which best achieves both "long-term caching" and "immediate updates"?**
- [x] Content-hashed filenames with long `max-age`, changing the filename and updating HTML references on release
- [ ] Setting `no-store` on every file
- [ ] Purging every CDN node worldwide on each update

> Explanation: Content addressing gives new content a new URL so old caches age out naturally, without relying on purge propagation.

**6. What is the main difference between a forward proxy and a reverse proxy?**
- [x] A forward proxy serves clients and hides the client; a reverse proxy serves servers and hides the backend
- [ ] A forward proxy is always faster
- [ ] A reverse proxy must be manually configured by users

> Explanation: Their positions and the parties they serve are opposite; users usually only configure forward proxies.

**7. What can a forward proxy see when HTTPS passes through it without an installed certificate?**
- [x] The destination host and port, but not the encrypted path and content
- [ ] Full cookies and request body
- [ ] Not even the destination address

> Explanation: `CONNECT` establishes an end-to-end TLS tunnel; the proxy only relays encrypted bytes.

**8. What is a cache stampede?**
- [x] Many popular copies expiring simultaneously, causing concurrent origin fetches that overwhelm the origin
- [ ] A user repeatedly refreshing the page
- [ ] Cache write failures due to insufficient disk space

> Explanation: Mass simultaneous expiry sends many requests to the origin at once; mitigate with coalescing, jitter, and background refresh.

**9. Which is NOT an effective mitigation for a cache stampede?**
- [x] Setting all cache TTLs to 0
- [ ] Adding random jitter to TTL
- [ ] Enabling request coalescing (singleflight)

> Explanation: TTL 0 sends every request directly to the origin and worsens pressure; jitter and coalescing spread out the spike.

**10. Which statement about active CDN purge is correct?**
- [x] Purge must propagate to each edge and cannot clear users' browser caches
- [ ] It takes effect globally in an instant, including all browsers
- [ ] It can completely replace versioned filename design

> Explanation: Purge has propagation delay and does not reach browser-private caches, so it must still be paired with versioning and proper TTLs.
:::
