---
title: 'Servers and Backends'
order: 7
level: 3
minutes: 24
summary: 'Step onto the other end of the response to see how a server listens for and accepts requests, distinguishes static from dynamic responses, why reverse proxies and load balancing are needed, and how logs and monitoring reveal the real health of a service.'
---

:::note[📌 Chapter Overview]
The earlier chapters followed a request all the way to the server's door; now we change perspective and look outward from the server itself. A "server" can be either the program listening for connections or the machine hosting it; it must juggle many connections at once, parse requests, assemble responses, and, as traffic grows, spread the load with reverse proxies and load balancing. Finally we meet logs and monitoring: once a request is over, the traces it leaves in access logs and metrics become the evidence for debugging and optimization later. By the end of this chapter you will have a complete picture of what the other end is busy doing after you press Enter.
:::

## 7-1 How a Server Accepts Requests

The word "server" commonly refers to two things: first, **hardware**, the computer in a data center or cloud that provides a service; second, **software**, the program that actually listens on a network port and handles HTTP messages (such as Nginx, Apache, Node.js, or Go's `net/http`). This chapter focuses on the latter, because it is the service program that decides *how a request is accepted*.

When a server starts it does three things: **bind** to an IP address and port, enter the **listen** state, and repeatedly **accept** incoming connections. Binding to `0.0.0.0:8080` means accepting connections to port 8080 on every network interface; binding only to `127.0.0.1:8080` accepts local connections only. Once a connection arrives, the server reads the bytes, parses the request line, headers, and body according to HTTP, hands them to application logic, and finally writes the status line, headers, and body back to the socket.

The real challenge is **concurrency**: a server must not let everyone else stall just because one user is slowly uploading. The industry has developed several typical models:

| Concurrency model | How it works | Advantages | Best for |
| --- | --- | --- | --- |
| Multi-process | Each connection goes to a child process | Strong isolation; one crash does not bring down the whole server | Traditional web servers (e.g. prefork) |
| Multi-thread | One thread per connection | Easier to share memory | Java, .NET and other multithreaded services |
| Event-driven | Single thread with non-blocking I/O and an event loop | Supports huge numbers of mostly idle connections with few resources | Node.js, Nginx, high-concurrency proxies |
| Hybrid | Multiple processes, each running its own event loop | Balances multi-core utilization with high concurrency | Common in modern high-traffic servers |

The key to event-driven design is **non-blocking I/O**: when a connection is still waiting for data, the server does not wait in place; instead it registers the connection with an event notification mechanism (`epoll` on Linux, `kqueue` on macOS), moves on to serve other connections, and comes back when the data is ready. This makes "tens of thousands of simultaneously open, mostly idle connections" possible and is the foundation that allowed HTTP keep-alive to become widespread.

From request to response, the typical server-side flow is:

- **Accept the connection**: complete the TCP three-way handshake; for HTTPS, finish the TLS handshake before reading the HTTP message.
- **Parse the request**: read the method, path, version, headers, and body, and determine whether the connection stays open (`Connection: keep-alive`).
- **Dispatch the route**: decide which piece of code or which backend service handles the path and method.
- **Produce the response**: assemble the status code, headers, and body, write them to the socket, and if the connection is reusable keep it for the next request.

:::tip[💡 Tip]
To verify whether a service is actually listening and which address and port it is bound to, check with `ss -tlnp` (Linux) or `netstat -ano | findstr :8080` (Windows), then make a real request with `curl -v http://127.0.0.1:8080/health`; the output shows whether the TCP connection was established and what HTTP headers came back. If `ss` shows no listener, the server is not running or bound to the wrong interface; if it is listening but unreachable, look toward the firewall or routing.
:::

:::warning[⚠️ Common mistakes]
Do not assume "one connection equals one request" or "a server can only handle one person at a time". HTTP/1.1 enables keep-alive by default, so a single TCP connection can carry multiple requests in sequence; HTTP/2 multiplexes several requests over the same connection. Another common misconception is that binding `0.0.0.0` means "open to the whole world" — it merely listens on all local interfaces; whether external hosts can reach it is still governed by firewalls, security groups, and upstream routing.
:::

:::example[📝 Example 1: Bind address and reachability]
**Problem**: A service binds to `127.0.0.1:3000` on startup. Opening `http://127.0.0.1:3000` in a browser on the same machine works, but connecting from another computer to `http://192.168.1.10:3000` fails. Explain why and give the fix.

**Steps**:

1. `127.0.0.1` is the loopback address; it accepts only connections destined for the local machine, and packets never leave that computer.
2. When another computer connects to `192.168.1.10:3000`, the destination is this machine's LAN interface, but the server is not listening on that interface, so the connection is refused.
3. Binding to `0.0.0.0:3000` makes the server listen on all interfaces (including both `127.0.0.1` and `192.168.1.10`), so both work.
4. If you only want LAN access, you can still bind `0.0.0.0` and restrict sources with a firewall; if local-only access is intended, keeping `127.0.0.1` is actually safer.

**Solution**: The failure happens because the service is bound to the loopback address with no listener on the external interface. Bind to `0.0.0.0:3000` (plus firewall rules as needed) to allow machines on the same subnet to connect; keep `127.0.0.1` if the service is local-only, to minimize exposure.
:::

:::example[📝 Example 2: Choosing a concurrency model]
**Problem**: A real-time notification service expects to maintain 50,000 simultaneous connections, most of them idle with only occasional small messages. Choose between "one thread per connection" and "event-driven non-blocking I/O", and explain why.

**Steps**:

1. One thread per connection: 50,000 connections mean 50,000 threads, each consuming stack memory and context-switch overhead, making memory and scheduling costs enormous and hard to scale.
2. Event-driven non-blocking I/O: an idle connection occupies only a socket descriptor and a small amount of state, managed uniformly by the event loop and processed only when data is ready.
3. This scenario — many connections with little activity per connection — is exactly what event-driven designs excel at; Nginx and Node.js are typical examples.
4. If instead there were few connections each doing heavy CPU work, the event loop would be blocked by a single computation, and multi-process/multi-thread or background workers would be more appropriate.

**Solution**: Choose event-driven non-blocking I/O. It maintains a huge number of idle connections at very low unit cost; CPU-intensive tasks, by contrast, belong in multiple processes or background workers so they do not block the event loop.
:::

:::quiz[🧠 Quiz 7-1]
**1. What does "binding to `127.0.0.1:8080`" mean?**
- [x] Accept only local connections; other machines cannot connect directly
- [ ] Accept connections on all network interfaces
- [ ] Automatically enable HTTPS encryption

> Explanation: `127.0.0.1` is the loopback address and reachable only locally; listening on all interfaces requires binding to `0.0.0.0`.

**2. What is the main advantage of event-driven non-blocking I/O?**
- [x] Maintaining many concurrent (especially idle) connections with few resources
- [ ] Making a single CPU-bound computation run faster
- [ ] Eliminating the need for TCP connections entirely

> Explanation: Non-blocking I/O does not wait on idle connections, suiting high concurrency with low per-connection activity.

**3. Which statement about HTTP keep-alive is correct?**
- [x] One TCP connection can carry multiple requests in sequence, reducing repeated connection setup
- [ ] A connection can carry only one request and must then close
- [ ] It automatically upgrades HTTP to HTTPS

> Explanation: Keep-alive reuses the connection, saving repeated TCP and TLS handshakes.
:::

## 7-2 Static and Dynamic Responses

What a server returns falls broadly into **static** and **dynamic** responses, with very different generation methods and optimization strategies.

A **static response** comes from a file that already exists on disk or in object storage; the server does almost no computation and simply reads and returns it — for example HTML, CSS, JavaScript, images, and fonts. Such responses are easy to cache and best offloaded to a CDN. When serving them, pay attention to: setting the correct `Content-Type` (MIME type) from the extension, preventing path traversal (a request for `../../etc/passwd` must never read outside the web root), supporting `Range` for resumable downloads or media streaming, and attaching `ETag` or `Last-Modified` for cache validation.

A **dynamic response** is generated afresh for every request: it may query a database, incorporate the logged-in user's data, assemble a page, or return JSON. Stock counts on a product page, search results, and shopping cart contents all change with time and user. Dynamic responses usually disable or shorten browser caching, but an **application-layer cache** (such as Redis) on the server can store query results to avoid hitting the database every time.

| Aspect | Static response | Dynamic response |
| --- | --- | --- |
| Source of content | Pre-existing files | Computed/assembled by code on each request |
| Varies with user/time? | Usually not | Often varies with identity, database, and time |
| Typical examples | Images, CSS, bundled JS | Search results, cart, API JSON |
| Main cost | Disk I/O and bandwidth | CPU, database queries, external service calls |
| Caching strategy | Long-lived cache with content-hashed filenames | Short-lived, Private, or application-layer cache |
| Best offloaded to | CDN edge nodes | Application servers / cache layer |

Dynamic pages commonly take one of two assembly routes: **server-side rendering (SSR)**, where the server fills data into a template and returns complete HTML so users see content quickly and search engines can parse it easily; and **client-side rendering (CSR)**, where the server first returns a shell of HTML plus JavaScript and the browser fetches data via an API and renders it, giving smoother interaction but possibly slower first paint. The two are not mutually exclusive and are often mixed in practice.

The latency of a dynamic request can usually be broken into several parts:

- **Network round trip**: transmission time for the request to arrive and the response to return.
- **Application processing**: routing, validation, business logic, and template/JSON serialization.
- **Data access**: database queries, cache reads/writes, calls to other microservices.
- **Queue waiting**: if thread or connection pools are full, the request must wait in line first.

:::tip[💡 Tip]
Inspecting `curl -i` response headers — `Content-Type`, `Content-Length`, `Cache-Control`, and `ETag` — usually tells you whether a response is static or dynamic: static files tend to have an explicit MIME type and cache headers, while dynamic JSON often shows `application/json` and `Cache-Control: private, no-store`. To see total and per-stage timing, add `curl -w 'DNS:%{time_namelookup} Connect:%{time_connect} TTFB:%{time_starttransfer} Total:%{time_total}\n' -o /dev/null -s <url>` and immediately see whether the delay is in the network or in server processing.
:::

:::warning[⚠️ Common mistakes]
Do not assume "dynamic responses can never be cached" or "static files need no security attention". A dynamic response that depends on few parameters and changes infrequently can still be cached briefly on the server; a static file server that concatenates user input directly into a disk path may suffer **path traversal** and leak system files. Another common misconception is that returning JSON needs no `Content-Type`; without it, browsers or clients may misread the format.
:::

:::example[📝 Example 1: Breaking down a dynamic request's latency]
**Problem**: An API responds in 800 ms total: DNS 20 ms, TCP and TLS handshake 100 ms, time to first byte (`time_starttransfer`) 700 ms, and body receive 100 ms. Estimate how much time "server processing" takes and identify the highest-priority optimization.

**Steps**:

1. `time_starttransfer` measures from sending the request to receiving the first byte of the response, including the outbound trip, server processing, and the start of the return trip.
2. Subtracting DNS (20 ms) and connection handshake (100 ms) leaves roughly `700 - 20 - 100 = 580` ms spent mainly on server-side processing (plus a small part of the return path).
3. The 100 ms body transfer is minor by comparison; the bottleneck is clearly before the response is generated.
4. Use application logs or distributed tracing to determine whether those 580 ms go to a slow database query, an external API call, or application logic.

**Solution**: Server processing takes about 580 ms, the largest share of the total. Prioritize checking database indexes, slow queries, external service timeouts, and application-layer caching — not compressing the body or switching CDNs first.
:::

:::example[📝 Example 2: Path traversal risk in static files]
**Problem**: A server directly concatenates `/var/www` with a user-supplied filename to return files. What could happen on `GET /../../etc/passwd`, and how should it be prevented?

**Steps**:

1. If the code naively joins `/var/www` + `/../../etc/passwd`, the OS resolves `..` upward two levels, producing `/etc/passwd`.
2. The server may return the system account file to an unauthorized user, leaking sensitive data.
3. Defenses: normalize/resolve the path first and confirm the result still lies inside the web root; or reject input containing `..` or null bytes; or use an allowlist mapping so users never specify raw file paths.
4. Also run the service under a low-privilege account so even a mistake limits which files can be read.

**Solution**: Unhandled `..` causes path traversal and can read system files outside the root. Normalize and verify the final path stays inside the web root, reject suspicious input, and run the service with least privilege.
:::

:::quiz[🧠 Quiz 7-2]
**1. Which is best suited for long-term caching at CDN edge nodes?**
- [x] `app.a1b2c3.js` with a content hash in the filename
- [ ] An API response showing the current user's cart
- [ ] Real-time stock price JSON that changes every time

> Explanation: Content-addressed static files do not vary by user and cache well; personalized and real-time data should not be cached long-term.

**2. What is a major advantage of server-side rendering (SSR) over pure client-side rendering (CSR)?**
- [x] Complete HTML arrives sooner for the first screen and is easier for search engines to parse
- [ ] It eliminates the need for HTTP entirely
- [ ] The browser never has to run any JavaScript

> Explanation: SSR produces content on the server, shortening time to meaningful first paint; interactivity may still require JavaScript.

**3. What issue must static file serving specifically guard against?**
- [x] Path traversal, preventing reads outside the web root
- [ ] TLS certificate expiration
- [ ] DNS cache poisoning

> Explanation: Directly concatenating user paths can let `..` escape the root; normalize and check the final path.
:::

## 7-3 Reverse Proxies and Load Balancing

When traffic grows beyond what one application server can handle, or when encryption, caching, and security need to be handled uniformly, a site places a **reverse proxy** *in front of* its application servers. Common software includes Nginx, HAProxy, Envoy, and Caddy. It accepts requests on behalf of clients, forwards them to one or more backend servers, and returns the response to the client. Users always see the same domain and IP and have no idea how many machines sit behind it.

Reverse proxies are widespread because they centralize many common tasks at a single entry point:

- **TLS termination**: the proxy handles HTTPS decryption uniformly, so backends only need to speak HTTP, removing certificate management from every application server (the internal network may still add encryption).
- **Routing and virtual hosts**: dispatch by domain, path, or header to different backend services — for example `/api` to the API service and everything else to the web service.
- **Caching and compression**: store static or semi-static responses and compress text assets, reducing backend load.
- **Security and rate limiting**: hide real backend IPs, block malicious requests, and limit connection counts and request rates.
- **Adding headers**: supply `X-Forwarded-For`, `X-Forwarded-Proto`, and `X-Real-IP` so backends know the original client address and whether HTTPS was used.

| Load-balancing algorithm | Dispatch method | Advantages | Notes |
| --- | --- | --- | --- |
| Round robin | Assign sequentially to each backend | Simple, even | Ignores actual backend busyness |
| Least connections | Send to the backend with the fewest active connections | Good when request durations vary widely | Requires live connection tracking |
| Weighted | Distribute in proportion to weights | Matches traffic to machine capacity | Weights must track real capacity |
| IP hash | Same source always goes to the same backend | Helps maintain session affinity | Can become uneven if users cluster |
| Least response time | Send to the fastest-responding backend | Closest to user-perceived latency | May neglect a new, still-warming backend |

Load balancing is usually paired with **health checks**: periodically probe a `/health` endpoint on each backend, temporarily remove nodes after consecutive failures reach a threshold, and add them back once recovered, so requests are not sent to dead machines. If TLS termination happens at the proxy, make sure backends can determine the original HTTPS request via `X-Forwarded-Proto`, or generated absolute links may mistakenly use `http://`.

- **Layer 4 (L4) balancing**: dispatches by TCP IP address and port, without parsing HTTP content; fast and protocol-agnostic.
- **Layer 7 (L7) balancing**: reads HTTP paths, headers, and cookies for fine-grained routing and caching; more flexible with slightly higher overhead.
- **Stateful vs. stateless**: the best practice is to keep backends as stateless as possible, moving sessions to shared storage (such as Redis), so any backend can serve any request and scaling and failover become much simpler.

:::tip[💡 Tip]
When debugging a reverse proxy, first determine "which layer are you looking at?" If backend logs show every request's source IP as the proxy, you need to set `X-Forwarded-For` and have the application read it; if users are redirected to `http://` links, check whether `X-Forwarded-Proto` is passed correctly. In Nginx, `nginx -t` validates configuration syntax and `nginx -s reload` reloads gracefully without interrupting service.
:::

:::warning[⚠️ Common mistakes]
Confusing a **forward proxy** with a **reverse proxy**: a forward proxy hides **client** identity and browses on their behalf; a reverse proxy stands in front of **servers** and dispatches traffic to them. Another common error is relying on IP hash to preserve login state, then having many users logged out when backends are scaled or removed; the real fix is externalizing sessions so backends are genuinely stateless.
:::

:::example[📝 Example 1: Adding forwarding headers]
**Problem**: A user visits `https://example.com/orders` through Nginx, which terminates TLS and forwards plain HTTP to backend `10.0.0.5:8080` without modifying headers. The backend generates a pagination link `http://example.com/orders?page=2`. Identify the problem and how to fix it.

**Steps**:

1. The original request was HTTPS, but the hop between proxy and backend is HTTP, so the backend only sees a plaintext HTTP request addressed to itself.
2. Not knowing the outside used HTTPS, the backend builds an absolute link with `http`, causing mixed content and possible redirect problems.
3. Fix: Nginx adds `proxy_set_header X-Forwarded-Proto https;`, `X-Forwarded-For $proxy_add_x_forwarded_for;`, and `Host $host;` when forwarding.
4. The backend (or the framework's trusted-proxy configuration) reads `X-Forwarded-Proto` to generate `https://` links and obtains the true client IP from `X-Forwarded-For`.

**Solution**: The issue is that after TLS termination at the proxy, the backend loses the original protocol information. Passing `X-Forwarded-Proto`, `X-Forwarded-For`, and similar headers to the backend and having the application trust and interpret them correctly fixes both generated links and logged client IPs.
:::

:::example[📝 Example 2: Choosing a load-balancing strategy]
**Problem**: A service has two backends: A is stronger and can handle twice the traffic of B, which is weaker; request durations also vary widely (some reports take seconds, others take milliseconds). Design a suitable balancing strategy and explain the role of health checks.

**Steps**:

1. Because capacities differ, start with **weighted** distribution, e.g. A weight 2, B weight 1, matching traffic to capacity.
2. Because durations vary widely, plain round robin may pile long requests onto one node; **least connections** (combined with weights) reflects actual busyness better.
3. Configure periodic health checks probing `/health` on each backend; after consecutive timeouts or 5xx responses, temporarily remove the node so requests do not hit a failed machine.
4. If certain users need to stay on one node, prefer shared sessions over heavy reliance on sticky connections, which become imbalanced during scaling.

**Solution**: Use "weighted + least connections" with health checks enabled: weights reflect machine capacity, least connections absorbs duration variance, and health checks ensure traffic only reaches healthy nodes. Session state should still be externalized to keep backends stateless.
:::

:::quiz[🧠 Quiz 7-3]
**1. Where does a reverse proxy sit, and whom does it serve?**
- [x] In front of the servers, accepting and dispatching client requests for the backends
- [ ] In front of the clients, hiding users' browsing identities
- [ ] Inside the database, responsible for building indexes

> Explanation: A reverse proxy stands before application servers; the proxy that browses on behalf of clients is a forward proxy.

**2. What does "TLS termination" mean in a reverse proxy architecture?**
- [x] The proxy decrypts HTTPS and backends receive HTTP
- [ ] Encryption is disabled completely so traffic flows in plaintext
- [ ] The database handles certificates

> Explanation: The proxy manages certificates and decryption centrally, simplifying backends; internal traffic can still be encrypted if desired.

**3. Why is load balancing commonly paired with health checks?**
- [x] To detect and temporarily remove failing backends so requests are not sent to unusable machines
- [ ] To compress response bodies
- [ ] To increase DNS cache lifetime

> Explanation: Health checks keep traffic on healthy nodes and improve overall availability.
:::

## 7-4 Logs and Monitoring

Once a service is live, "is it healthy right now?" cannot be answered by intuition; it needs **logs** and **monitoring** as evidence. Logs record events one by one: most common is the **access log**, which notes the time, source IP, method, path, status code, response size, and duration of every request; the **error log** records exceptions, timeouts, and configuration problems. A typical Nginx access log line looks like this:

```text
192.0.2.10 - - [26/Dec/2026:14:32:05 +0800] "GET /products/42 HTTP/1.1" 200 3482 0.045
```

Monitoring aggregates events into **metrics**, presents trends as time series, and raises alerts on anomalies. The industry commonly uses the **RED method** to examine user-facing services:

| Metric | English | Meaning | Common observation |
| --- | --- | --- | --- |
| Rate | Rate | Requests handled per second (QPS/RPS) | Compare to normal baseline to spot spikes or drops |
| Errors | Errors | Share of 4xx/5xx responses | Rising 5xx usually points to backend failure |
| Duration | Duration | Distribution of request processing time | Look at average and **P95/P99**, not just the average |

Watching only "average latency" is easily misleading: if 99 requests take 10 ms and one takes 10 seconds, the average is under 120 ms, yet one unfortunate user waited ten seconds. That is why practice emphasizes **percentiles**: P95 means 95% of requests are faster than that value, and P99 exposes long-tail pain even better. In addition, resource-layer metrics such as **CPU, memory, disk I/O, connection count, and thread-pool utilization** reveal whether capacity limits are being approached.

- **Correlation ID (request ID)**: generate a unique identifier for each request at the entry point and carry it through proxy, application, and database logs so one search stitches the entire chain together.
- **Structured logging**: output fields in a fixed format such as JSON for machine querying and aggregation, better than concatenated plain text.
- **Centralized collection**: ship logs from many servers to a central platform (ELK, Loki, or a cloud logging service) for search and retention.
- **Alert thresholds**: define SLOs (service level objectives) for error rate, P99 latency, and availability, and notify when breached instead of waiting for user complaints.

:::tip[💡 Tip]
When troubleshooting, first ask "when did it start and how large is the impact?" Open monitoring to see whether 5xx ratio and P95 latency rose together, then filter access logs by that time window to find the paths and status codes with the most errors; if you have a request ID, take one failing request and follow it across every layer's logs. Do not restart the service right away — snapshot logs and metrics first, because restarting erases the evidence needed to find the root cause.
:::

:::warning[⚠️ Common mistakes]
Monitoring only "the server is alive (can be pinged)" misses cases where the process and connection work but every request returns 500 because the database is unreachable. Another frequent problem is printing **sensitive data** (passwords, tokens, ID numbers) into logs, violating privacy and risking leakage; mask sensitive fields before logging, and watch log disk usage so a full disk does not take down the service.
:::

:::example[📝 Example 1: Diagnosing a problem from access logs]
**Problem**: During a certain period the access log shows many `"POST /api/checkout HTTP/1.1" 502` entries, mostly taking around 30 seconds. Infer the likely cause and list three things to check next.

**Steps**:

1. 502 Bad Gateway means the reverse proxy received an invalid response or no response at all from its backend; the problem usually lies between proxy and backend.
2. A duration near 30 seconds strongly suggests a timeout setting (such as 30 s) on the proxy or backend expiring and cutting the connection.
3. Possible causes: the backend is too slow processing checkout (stuck on a database lock or an external payment API), the backend process crashed, or the backend connection pool is exhausted.
4. Next checks: ① backend error logs and slow queries for that period; ② database connection count, lock waits, and CPU; ③ proxy `proxy_read_timeout` and backend health-check status.

**Solution**: 502 plus a fairly fixed ~30-second duration points to a backend timeout or invalid response. Compare backend error logs, database/external call status, and proxy timeout settings first to determine whether the backend is "too slow" or "already down", then decide whether to adjust timeouts, add indexes, or scale out.
:::

:::example[📝 Example 2: Average latency versus percentiles]
**Problem**: An API handled 100 requests in one minute: 95 took 20 ms, 4 took 200 ms, and 1 took 5000 ms. Compute the average and P95, and explain why looking only at the average is misleading.

**Steps**:

1. Total time = `95×20 + 4×200 + 1×5000 = 1900 + 800 + 5000 = 7700` ms.
2. Average = `7700 / 100 = 77` ms, which looks quite good.
3. P95: sort the 100 values ascending; the 95th is 200 ms (the first 95 are 20 ms, ranks 96–99 are 200 ms), so P95 = 200 ms; P99 = 5000 ms.
4. Although the average is only 77 ms, 1% of users waited 5 seconds; such a long tail can only be seen through percentiles and tracing individual slow requests.

**Solution**: Average 77 ms, P95 about 200 ms, P99 as high as 5000 ms. The average is "diluted" by the many fast requests, hiding a few extremely slow ones; monitoring must include P95/P99 to reflect real user experience.
:::

:::quiz[🧠 Quiz 7-4]
**1. What does a 502 Bad Gateway from a reverse proxy usually indicate?**
- [x] The proxy could not obtain a valid response from the backend; the issue is typically between proxy and backend
- [ ] The user mistyped the URL
- [ ] The browser does not support HTTPS

> Explanation: 502 means the upstream response was abnormal or absent, commonly due to a backend crash or timeout.

**2. Why shouldn't latency monitoring rely only on the average?**
- [x] The average is diluted by many fast requests and hides the long tail of a few very slow ones
- [ ] Averages cannot be plotted on a chart
- [ ] The average is always higher than P99

> Explanation: Percentiles (P95/P99) capture tail experience, whereas the average can make a few slow requests disappear.

**3. What is the main purpose of assigning a unique request ID at the entry point?**
- [x] Linking logs across proxy, application, and database to trace a single request
- [ ] Encrypting the response body
- [ ] Speeding up DNS resolution

> Explanation: A correlation ID lets scattered logs from different layers be assembled into one complete request chain.
:::

:::try[🧪 Try it]
Start a simple static server locally (for example `python -m http.server 8080`, adding `--bind 127.0.0.1` on Windows), access it once with a browser and once with `curl -i http://127.0.0.1:8080/`, and observe the access log printed in the terminal: method, path, status code, and timestamp. Then deliberately request a nonexistent file to see how the log records the 404; finally run `curl -w 'DNS:%{time_namelookup} Connect:%{time_connect} TTFB:%{time_starttransfer} Total:%{time_total}\n' -o /dev/null -s http://127.0.0.1:8080/` to observe stage-by-stage timing and feel the actual rhythm of "how a server accepts a request".
:::

:::challenge[🔥 Challenge]
Suppose you are responsible for a service handling a million requests per day, and users recently report that "the checkout page sometimes spins for a long time". Design an observability and improvement plan: ① what key fields should the reverse proxy, application, and database layers each log, and how should request ID tie them together? ② which RED metrics and resource metrics belong on the dashboard, and how should alert thresholds be set? ③ if 5xx errors concentrate on a particular backend node and P99 spikes, how would you use health checks, weighting, least connections, and slow-query logs to find the root cause? Explain the steps and trade-offs, and identify which changes should be verified in staging first.
:::

:::key[🔑 Key terms]
**Server**: the software that listens on a port and responds to requests, or the machine hosting it. **Bind / listen**: associating a service with a specific IP and port and waiting for connections. **Concurrency**: the ability to handle multiple connections simultaneously. **Event-driven non-blocking I/O**: managing many connections with an event loop instead of waiting on idle I/O. **Static response**: returning the contents of a pre-existing file directly. **Dynamic response**: content generated by code or data queries at request time. **Server-side rendering (SSR)**: the server assembles complete HTML before returning it. **Reverse proxy**: a layer in front of servers that accepts and forwards requests. **TLS termination**: the proxy decrypts HTTPS centrally and backends receive plaintext. **Load balancing**: dispatching requests across multiple backends according to a strategy. **Health check**: periodically probing backends and removing failing nodes. **Access log**: a per-request record of method, path, status code, and duration. **RED method**: evaluating a service via rate, errors, and duration. **Percentiles (P95/P99)**: describing the long tail of latency, complementing the average. **Correlation ID (request ID)**: an identifier linking logs across layers to trace one request.
:::

:::exam[🏆 Chapter 7 exam]
**1. What does a server binding to `0.0.0.0:8080` mean?**
- [x] Listening on port 8080 across all local network interfaces
- [ ] Accepting only local loopback connections
- [ ] Automatically enabling TLS encryption

> Explanation: `0.0.0.0` denotes all interfaces; external reachability still depends on firewalls and upstream network settings.

**2. Which concurrency model best fits many mostly idle connections that occasionally send small messages?**
- [x] Event-driven non-blocking I/O
- [ ] Creating a separate thread for every connection
- [ ] Starting a fresh process for every request

> Explanation: Event-driven I/O maintains large numbers of idle connections at very low cost, avoiding the memory and scheduling overhead of many threads.

**3. Which of the following is typically a static response?**
- [x] A bundled JavaScript file with a hash in its filename
- [ ] Live shopping cart contents
- [ ] Personalized recommendations based on the logged-in user

> Explanation: Static files have fixed content and can be cached long-term; personalized and real-time data must be generated dynamically.

**4. What security issue most concerns a static file server?**
- [x] Path traversal, guarding against `..` reading files outside the root
- [ ] An overly short certificate trust chain
- [ ] A DNS TTL that is too long

> Explanation: Directly concatenating user paths can escape the web root; normalize and verify the final path.

**5. What is the main purpose of adding `X-Forwarded-Proto` at a reverse proxy?**
- [x] Letting backends know whether the original request was HTTPS so they generate correct links
- [ ] Compressing the response body
- [ ] Caching DNS lookups

> Explanation: After TLS termination at the proxy, backends rely on this header to recover the external protocol.

**6. When request durations vary widely, which balancing strategy is generally better than plain round robin?**
- [x] Least connections (combined with weights)
- [ ] A fixed random assignment
- [ ] Always sending to the first backend

> Explanation: Least connections reflects actual backend busyness and avoids piling long requests on one node.

**7. What is the role of health checks in load balancing?**
- [x] Probing backends and temporarily removing failing nodes, then adding them back after recovery
- [ ] Encrypting traffic between backends
- [ ] Executing JavaScript for users

> Explanation: Health checks keep requests away from failed backends and improve availability.

**8. When a reverse proxy returns 502 Bad Gateway, where is the most likely problem?**
- [x] Between proxy and backend: the backend gave no response or an invalid one
- [ ] The user mistyped the URL
- [ ] The browser cache is corrupt

> Explanation: 502 means an abnormal upstream response, often involving a backend crash, timeout, or exhausted connection pool.

**9. Which statement about average versus P99 latency is correct?**
- [x] P99 reveals the long tail of a few extremely slow requests that the average tends to hide
- [ ] The average is always greater than P99
- [ ] P99 means 99% of requests are slower than that value

> Explanation: P99 means 99% of requests are faster than that value and is an important indicator of tail experience.

**10. Why is it recommended to generate a unique request ID at the entry point?**
- [x] To link proxy, application, and database logs and trace the full picture of a single request
- [ ] To replace HTTPS certificates
- [ ] To make DNS resolution faster

> Explanation: A correlation ID lets logs scattered across layers form one complete chain, essential for debugging and tracing.
:::
