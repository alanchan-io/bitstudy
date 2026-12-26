---
title: 'The HTTP Protocol: Requests and Responses'
order: 4
level: 2
minutes: 23
summary: 'Unpack the actual format of HTTP messages, understand request lines, headers, blank lines, and bodies, learn the five status code classes and common methods, and compare HTTP/1.1, HTTP/2, and HTTP/3 in performance and multiplexing.'
---

:::note[📌 Chapter Highlights]
The first three chapters got the data "delivered": DNS found the address, and TCP built a reliable connection. Now we ask: "How must the sent data be written so the server understands it?" That is the job of **HTTP** (Hypertext Transfer Protocol). By the end of this chapter, you will be able to read every line of an HTTP request and response, judge outcomes by status code, tell GET from POST, and explain why HTTP/2 and HTTP/3 outperform HTTP/1.1.
:::

## 4-1 Structure of a Request

An HTTP request (prior to HTTP/3) is a **plain-text** message composed of four parts in order: request line, headers, a blank line, and an optional body.

```http
GET /products?id=42 HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0
Accept: text/html

```

Section by section:

| Part | Content | Description |
| --- | --- | --- |
| Request line | `GET /products?id=42 HTTP/1.1` | Method, request target, HTTP version separated by spaces |
| Headers | `Host: example.com`, etc. | One `Name: Value` per line providing metadata |
| Blank line | An empty line | Marks the end of headers; the body starts after it |
| Body | Optional | Data sent to the server, like a form or JSON |

The **request target** is usually the path plus query string (e.g., `/products?id=42`), except when sending through an HTTP proxy, where it is the full URL so the proxy knows where to forward it.

Among headers, `Host` is **mandatory** in HTTP/1.1. Because one server may host multiple domains (virtual hosts) on the same IP, it relies on `Host` to know whether you want `example.com` or `another.com`.

To see real requests, inspect lines starting with `>` using `curl -v`:

```bash
curl -v https://example.com
```

Lines like `> GET / HTTP/2` and `> Host: example.com` show what the client logically sends (over HTTPS the wire bytes are encrypted, though `curl -v` displays the decrypted logical text).

:::tip[💡 Quick Tip]
Treat the "blank line" as a dividing line: above it are headers; below it is the body. Many "malformed request" or "server cannot read body" bugs happen from missing that blank line or mismatching `Content-Length` with the actual body length.
:::

:::warning[⚠️ Common Mistakes]
Assuming every HTTP request *must* have a body. GET requests usually have no body and put parameters in the query string; POST commonly carries data in the body. Another misconception is thinking `Host` is optional—in HTTP/1.1 omitting it can trigger `400 Bad Request`.
:::

:::example[📝 Example 1: Reading a Request Line by Line]
**Question**: Identify the method, request target, version, two headers, and whether a body exists:

```http
POST /api/orders HTTP/1.1
Host: shop.example.com
Content-Type: application/json

{"item":"book","qty":2}
```

**Steps**:

1. Request line `POST /api/orders HTTP/1.1` → method `POST`, target `/api/orders`, version `HTTP/1.1`.
2. Before the blank line are two headers: `Host: shop.example.com` and `Content-Type: application/json`.
3. After the blank line is `{"item":"book","qty":2}`, the JSON body declared by `Content-Type`.

**Answer**: Method `POST`, path `/api/orders`, version `HTTP/1.1`; headers `Host` and `Content-Type`; body exists and contains a JSON order string.
:::

:::example[📝 Example 2: Multiple Domains on One IP]
**Question**: Both `a.example.com` and `b.example.com` resolve to `203.0.113.7` on port 443. How does the server know which site a request targets?

**Steps**:

1. TCP/TLS only sees `203.0.113.7:443`; IP alone cannot distinguish domains.
2. The HTTP request carries `Host: a.example.com` or `Host: b.example.com`.
3. The server (or reverse proxy) dispatches based on `Host` to the matching virtual host config.

**Answer**: Via the `Host` header (and in HTTPS, SNI during the TLS handshake also declares the domain to pick the right certificate). That powers virtual hosting.
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the main purpose of the blank line in an HTTP request?**
- [x] Marks the end of headers; the body follows
- [ ] Separates method and path
- [ ] Signals a failed request

> Explanation: The blank line divides headers from the body; it is required even when no body is present.

**2. Which header is mandatory in HTTP/1.1 and lets a server distinguish sites sharing an IP?**
- [x] Host
- [ ] Accept
- [ ] User-Agent

> Explanation: `Host` declares the target domain (and port) for virtual host routing.

**3. Which item is NOT in the request line?**
- [x] Response status code
- [ ] Method
- [ ] HTTP version

> Explanation: The request line is `Method Target Version`; status codes appear in the server's response status line.
:::

## 4-2 Response Structure and Status Codes

An **HTTP response** mirrors a request: status line, headers, blank line, body.

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 1256

<!DOCTYPE html>
<html lang="en">...
```

The status line contains `version, status code, reason phrase`, e.g., `HTTP/1.1 200 OK`. The three-digit **status code** is the most direct indicator of the outcome, grouped into five classes by its first digit:

| Class | Range | Meaning | Common Examples |
| --- | --- | --- | --- |
| 1xx | 100–199 | Informational; request received, continuing | 100 Continue, 101 Switching Protocols |
| 2xx | 200–299 | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | 300–399 | Redirection; further request needed | 301 Moved Permanently, 302 Found, 304 Not Modified |
| 4xx | 400–499 | Client error | 400, 401, 403, 404, 405, 429 |
| 5xx | 500–599 | Server error | 500, 502, 503, 504 |

Key codes to remember:

| Code | Name | Typical Scenario |
| --- | --- | --- |
| 200 | OK | Request succeeded; content returned |
| 201 | Created | New resource created (common on POST) |
| 204 | No Content | Succeeded with no body (common on DELETE) |
| 301 / 302 | Permanent / Temporary Redirect | `Location` header points to the new URL |
| 304 | Not Modified | Cache is still valid; body omitted (see Ch. 6) |
| 400 | Bad Request | Malformed request or invalid parameters |
| 401 | Unauthorized | Unauthenticated; credentials required |
| 403 | Forbidden | Authenticated, but lacking permission |
| 404 | Not Found | Resource does not exist |
| 429 | Too Many Requests | Rate-limited due to excessive requests |
| 500 | Internal Server Error | Unexpected server-side error |
| 502 / 504 | Bad Gateway / Gateway Timeout | Upstream failure or timeout behind a proxy |

Use `curl -I` to fetch only response headers and check the status code quickly:

```bash
curl -I https://example.com
```

:::tip[💡 Quick Tip]
When debugging, read the first digit first: 2 = success, 3 = check `Location`, 4 = inspect your request (URL, params, auth), 5 = server or upstream issue. Distinguishing 401 ("who are you?") from 403 ("you lack permission") saves massive time.
:::

:::warning[⚠️ Common Mistakes]
Mixing up 401 and 403, or thinking 3xx means "error." 3xx is normal redirection (e.g., `http` → `https` or old URL → new URL). Likewise, 304 is not an error—it tells the browser "your cached copy is still fresh, use it," so there is no body.
:::

:::example[📝 Example 1: Interpreting Status Codes]
**Question**: An API returns: ① 201, ② 301, ③ 401, ④ 403, ⑤ 502. Explain the most likely cause for each.

**Steps**:

1. 201 Created: POST successfully created a new resource (e.g., a new order).
2. 301 Moved Permanently: Resource moved permanently; `Location` gives the new URL.
3. 401 Unauthorized: Missing or invalid credentials; server doesn't know who you are.
4. 403 Forbidden: Identity verified, but account lacks access rights.
5. 502 Bad Gateway: Reverse proxy/gateway failed to get a valid response from upstream.

**Answer**: "Created," "permanent redirect," "unauthenticated," "forbidden," and "upstream gateway failure." The first two are normal flows; the last three point to credentials, authorization, and backend health.
:::

:::example[📝 Example 2: 3xx and Location Headers]
**Question**: Requesting `http://example.com/page` returns `301 Moved Permanently` with `Location: https://example.com/page`. What does the browser do next, and why is it configured this way?

**Steps**:

1. Reading 3xx and `Location`, the browser automatically sends a new request to `https://example.com/page`.
2. 301 signals a permanent move; browsers and search engines update bookmarks/indexes.
3. Motivation: enforce HTTPS encryption and consolidate traffic to a canonical URL.

**Answer**: The browser follows `Location` to fetch the HTTPS version; 301 upgrades security and consolidates SEO ranking.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which class does `404 Not Found` belong to?**
- [x] 4xx client error
- [ ] 3xx redirection
- [ ] 5xx server error

> Explanation: 404 means the server cannot find the requested resource, under 4xx client errors.

**2. How should `401 Unauthorized` be interpreted?**
- [x] Valid authentication credentials were not provided yet
- [ ] Logged in, but no permission
- [ ] Server program crashed

> Explanation: 401 means "unauthenticated"; authenticated without permission is 403.

**3. Which statement about `304 Not Modified` is correct?**
- [x] Cached content is still valid; response usually has no body
- [ ] Resource was permanently deleted
- [ ] Request syntax error

> Explanation: 304 results from cache revalidation, letting the browser reuse its local copy to save bandwidth.
:::

## 4-3 Methods, Headers, and Body

HTTP defines several **methods** declaring what action to perform on a resource:

| Method | Semantics | Has Body? | Idempotent? |
| --- | --- | --- | --- |
| GET | Retrieve a resource | Usually no | Yes |
| POST | Submit / create a resource | Often yes | No |
| PUT | Replace a resource completely | Yes | Yes |
| PATCH | Partially update a resource | Yes | No |
| DELETE | Delete a resource | Usually no | Yes |
| HEAD | Fetch headers only, no body | No | Yes |
| OPTIONS | Ask which methods are supported | No | Yes |

**Idempotency** is key: executing the same request once vs. multiple times yields the same final server state. Deleting the same item twice leaves it "gone"; posting an order twice may create two orders, so POST is not idempotent. Idempotency determines whether clients can safely retry on flaky networks.

Headers carry request metadata:

| Header | Purpose |
| --- | --- |
| `Content-Type` | Declares body format, e.g., `application/json`, `text/html` |
| `Content-Length` | Byte length of body (or `Transfer-Encoding: chunked`) |
| `Accept` | Declares acceptable response formats |
| `Authorization` | Carries credentials, e.g., `Bearer <token>` |
| `Cookie` / `Set-Cookie` | Client returns / server sets session identifiers |
| `Cache-Control` | Controls caching behavior (see Ch. 6 & 8) |
| `User-Agent` | Identifies client software and version |

The body holds actual data in the format promised by `Content-Type`. Modern APIs favor JSON; classic forms use `application/x-www-form-urlencoded` or `multipart/form-data` (for file uploads).

Sending a JSON POST with `curl`:

```bash
curl -X POST https://example.com/api/orders \
  -H "Content-Type: application/json" \
  -d '{"item":"book","qty":2}'
```

Here `-X` sets the method, `-H` adds a header, and `-d` supplies the body.

:::tip[💡 Quick Tip]
When building or debugging APIs, verify three things: right method (don't mutate with GET), `Content-Type` matches actual body format, and required headers (like `Authorization`) are present. Many "server didn't receive params" bugs are just missing `Content-Type: application/json`.
:::

:::warning[⚠️ Common Mistakes]
Using GET to mutate server state (e.g., `GET /delete?id=1`). GET should be safe, cacheable, and repeatable; using it to mutate risks accidental triggers by prefetchers, caches, or crawlers. Another mistake is thinking POST is inherently "safer" than GET—security depends on HTTPS encryption, not the method name.
:::

:::example[📝 Example 1: Choosing Methods and Idempotency]
**Question**: Pick the best method and state whether it is idempotent: ① Read product list; ② Add a product; ③ Set stock to exactly 50; ④ Increase stock by 5; ⑤ Delete a product.

**Steps**:

1. ① Read → GET, idempotent (and safe).
2. ② Create → POST, not idempotent (repeats create duplicates).
3. ③ Full replace to 50 → PUT, idempotent (repeating leaves stock at 50).
4. ④ Partial increment +5 → PATCH, not idempotent (repeating adds +10).
5. ⑤ Delete → DELETE, idempotent (repeating leaves it deleted).

**Answer**: ① GET (yes), ② POST (no), ③ PUT (yes), ④ PATCH (no), ⑤ DELETE (yes). The test is whether repeating produces the same final state.
:::

:::example[📝 Example 2: Mismatched Content-Type and Body]
**Question**: An engineer runs `curl -X POST -d '{"name":"Alex"}'` without `-H "Content-Type: application/json"` and gets 400. Why?

**Steps**:

1. `curl -d` defaults `Content-Type` to `application/x-www-form-urlencoded`.
2. Guided by that header, the server parses `{"name":"Alex"}` as form text instead of JSON.
3. Parsing fails or required fields are missing, returning `400 Bad Request`.

**Answer**: Header and body format disagreed. Adding `-H "Content-Type: application/json"` lets the server parse JSON and read `name`.
:::

:::quiz[🧠 Quiz 4-3]
**1. Which method is NOT idempotent?**
- [x] POST
- [ ] GET
- [ ] PUT

> Explanation: Repeating POST can create duplicate resources; GET, PUT, and DELETE converge to the same final state.

**2. Which method checks if a resource exists and fetches headers without downloading the body?**
- [x] HEAD
- [ ] POST
- [ ] PATCH

> Explanation: HEAD returns the same headers as GET without the body.

**3. What does `Content-Type: application/json` declare?**
- [x] The body format is JSON
- [ ] The status code the server should return
- [ ] The connection's encryption algorithm

> Explanation: `Content-Type` describes the body's media type so the receiver knows how to parse it.
:::

## 4-4 From HTTP/1.1 to HTTP/2 and HTTP/3

HTTP semantics (methods, status codes, headers) have stayed remarkably steady, but *how messages hit the wire* evolved drastically to cut latency and boost throughput.

| Version | Transport | Key Improvements | Remaining Limits |
| --- | --- | --- | --- |
| HTTP/1.0 | TCP | New connection per request | Slow; handshake every time |
| HTTP/1.1 | TCP | Keep-alive, pipelining | Needs multiple TCP connections; head-of-line blocking |
| HTTP/2 | TCP | Binary framing, single-connection multiplexing, HPACK header compression | Underlying TCP loss still stalls all streams |
| HTTP/3 | UDP (QUIC) | Reliability & encryption in QUIC, independent streams, faster handshake | Some legacy firewalls/devices need tuning |

**HTTP/1.1** introduced keep-alive to reuse one TCP connection for multiple requests without repeating the three-way handshake. Yet requests still queued sequentially (pipelining was rarely enabled), forcing browsers to open ~6 parallel TCP connections per domain.

**HTTP/2** splits messages into binary **frames** interleaved over one TCP connection (**multiplexing**), compressing repeated headers with HPACK. In DevTools, `h2` means HTTP/2 (still over TCP + TLS).

**HTTP/3** swaps the foundation to **QUIC** (over UDP, see Ch. 3). Each stream handles reliability independently, so one lost packet no longer blocks other streams—solving TCP head-of-line blocking—while integrating TLS 1.3 into the handshake to shave off a round-trip.

:::tip[💡 Quick Tip]
Enable the "Protocol" column in DevTools' Network panel to see `http/1.1`, `h2`, or `h3` per request. On resource-heavy pages, `h2` and `h3` are visibly faster. If a request falls back to `http/1.1`, check server or proxy support.
:::

:::warning[⚠️ Common Mistakes]
Thinking HTTP/2 or HTTP/3 changed GET, POST, 200, or 404 semantics. Only **transport and encoding** evolved; semantics carry straight across. Also, HTTP/3 does not "equal raw UDP"—it uses QUIC over UDP, preserving both reliability and encryption.
:::

:::example[📝 Example 1: HTTP/1.1 Concurrency Bottleneck]
**Question**: A page loads 40 images. Under HTTP/1.1, a browser typically opens ~6 TCP connections. Why is it slow, and how does HTTP/2 help?

**Steps**:

1. In HTTP/1.1, requests on a single connection queue behind previous responses.
2. Opening ~6 connections mitigates this, but each costs TCP + TLS handshakes.
3. HTTP/2 multiplexes all 40 requests as binary frames over one connection with HPACK header compression.

**Answer**: HTTP/1.1 is bottlenecked by one-at-a-time queuing and multi-connection overhead; HTTP/2 cuts latency and overhead via single-connection multiplexing and header compression.
:::

:::example[📝 Example 2: What Problem Does HTTP/3 Solve?]
**Question**: "HTTP/2 already multiplexes—why do we need HTTP/3?" Answer using TCP head-of-line blocking.

**Steps**:

1. HTTP/2 multiplexes at the application layer, yet all streams share one TCP connection.
2. TCP enforces strict byte order; losing one TCP segment stalls *every* stream until retransmitted.
3. HTTP/3 uses QUIC so each stream handles retransmission independently and folds TLS 1.3 into the handshake.

**Answer**: HTTP/3 eliminates underlying TCP head-of-line blocking that HTTP/2 cannot fix, providing stream-level independent reliability and faster handshakes—huge wins on lossy mobile networks.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which is NOT a key improvement of HTTP/2 over HTTP/1.1?**
- [x] Replacing TCP with UDP
- [ ] Binary framing and multiplexing
- [ ] HPACK header compression

> Explanation: HTTP/2 still runs on TCP; moving to UDP (QUIC) happens in HTTP/3.

**2. Which transport protocol underpins HTTP/3?**
- [x] QUIC (built on UDP)
- [ ] Plain TCP
- [ ] ICMP

> Explanation: HTTP/3 uses QUIC over UDP with built-in reliability and encryption.

**3. What is HTTP/2 "multiplexing"?**
- [x] Interleaving frames of multiple requests and responses over one connection
- [ ] Turning on multiple network cards
- [ ] Compressing images into one archive

> Explanation: Framing lets multiple request/response pairs run concurrently on a single TCP connection without queuing.
:::

:::try[🧪 Try It Out]
Run `curl -v -I https://example.com` and identify the connected IP/port, negotiated HTTP version, status code, and at least three response headers. Then open DevTools → Network, enable the "Protocol" column, reload a site, and compare `h2`/`h3`/`http/1.1` against `curl`.
:::

:::challenge[🔥 Challenge]
Using `curl`, send GET, POST (with JSON), PUT, and DELETE requests to a test API, recording status codes and headers. Then deliberately send a POST missing `Content-Type` and a request to a non-existent path. Summarize in a table which errors stem from "request format/headers" versus "resource/permissions," and explain how you would diagnose each using status codes and `curl -v`.
:::

:::key[🔑 Glossary Card]
**HTTP**: Hypertext Transfer Protocol defining client-server request/response formats. **Request line**: Method, target, HTTP version. **Status line**: Version, status code, reason phrase. **Header**: `Name: Value` metadata line. **Body**: Actual payload data. **Host header**: Declares target domain for virtual hosts. **Status code**: Three-digit code in classes 1xx–5xx. **Redirection (3xx)**: Points client to a new URL via `Location`. **Idempotent**: Repeating yields the same final state as running once. **GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS**: Common HTTP methods. **Content-Type**: Declares body media type. **Keep-alive**: Reuses a single TCP connection. **HTTP/2**: Binary framing, multiplexing, HPACK header compression. **HTTP/3**: QUIC (UDP) transport, independent streams, faster handshake. **Head-of-line blocking**: Later data stalled behind earlier missing data.
:::

:::exam[🏆 Chapter 4 Exam]
**1. What are the four parts of an HTTP request in order?**
- [x] Request line, headers, blank line, body
- [ ] Status line, headers, body, blank line
- [ ] Headers, request line, body, checksum

> Explanation: Starts with request line, then headers, blank line delimiter, and optional body.

**2. Which header is mandatory in HTTP/1.1 to distinguish sites sharing an IP?**
- [x] Host
- [ ] Accept
- [ ] Content-Length

> Explanation: `Host` declares the target domain so servers/proxies dispatch to the right site.

**3. When does `201 Created` normally appear?**
- [x] POST successfully created a new resource
- [ ] Request syntax error
- [ ] Cache is still fresh

> Explanation: 201 indicates resource creation; 200 is general success.

**4. Which group contains only server errors?**
- [x] 500, 502, 504
- [ ] 400, 401, 404
- [ ] 301, 302, 304

> Explanation: 5xx are server errors; 4xx are client errors; 3xx are redirects.

**5. What does `403 Forbidden` mean?**
- [x] Identity verified, but lacking permission to access the resource
- [ ] Missing authentication credentials
- [ ] Resource permanently moved

> Explanation: 401 is "unauthenticated"; 403 is "authenticated without permission."

**6. Which method is NOT idempotent?**
- [x] POST
- [ ] GET
- [ ] DELETE

> Explanation: Repeating POST can create duplicate resources; GET, PUT, and DELETE converge to the same state.

**7. Which method retrieves headers only without downloading the body?**
- [x] HEAD
- [ ] PATCH
- [ ] OPTIONS

> Explanation: HEAD returns GET's headers without the body, ideal for status checks.

**8. What is the purpose of `Content-Type`?**
- [x] Declares the data format of the message body
- [ ] Sets the server port
- [ ] Controls TCP retry count

> Explanation: Tells the receiver whether the body is JSON, HTML, or form data for proper parsing.

**9. What is the primary improvement of HTTP/2 over HTTP/1.1?**
- [x] Binary framing, single-connection multiplexing, and header compression
- [ ] Dropping TCP for UDP
- [ ] Removing all status codes

> Explanation: HTTP/2 stays on TCP, reducing latency via framing and HPACK; UDP/QUIC is HTTP/3.

**10. What does HTTP/3 primarily solve by replacing TCP with QUIC?**
- [x] TCP head-of-line blocking, enabling independent stream reliability and faster handshakes
- [ ] Eliminating DNS lookups
- [ ] Removing HTTP headers and status codes

> Explanation: QUIC adds stream-independent retransmission and integrated TLS 1.3 so one lost packet doesn't stall all streams.
:::
