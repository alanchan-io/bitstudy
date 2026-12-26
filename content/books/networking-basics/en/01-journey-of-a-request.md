---
title: 'The Journey of a Web Request'
order: 1
level: 2
minutes: 22
summary: 'Starting from typing a URL in the browser and pressing Enter, trace how data crosses the world to reach the server and return to your screen; learn the basic request-response model, every role involved in the journey, and why networks are designed in layers.'
---

:::note[📌 Chapter Highlights]
Every day you type a URL into your browser and press Enter, and a few hundred milliseconds later the page appears. This seemingly effortless instant actually involves a series of precisely coordinated steps: translating the URL into an address, establishing a connection, sending a request, forwarding it through countless routers, processing it on a server, and sending the result back along the route. After reading this chapter, you will be able to break this journey into clear stages, recognize the devices and services playing different roles along the way, and understand why "layering" is the most important design philosophy in the entire networking world. In the chapters that follow, we will dive into each layer one by one.
:::

## 1-1 Starting from Typing a URL

Everything starts with a URL. When you type `https://example.com/products?id=42` into your browser and press Enter, the first thing the browser does is not immediately connect to a machine, but **first parse this URL** to extract several key pieces of information.

A typical URL (Uniform Resource Locator) can be broken down into several parts:

| Part | Example | Meaning and Purpose |
| --- | --- | --- |
| Scheme | `https` | Determines which set of rules to communicate with, and whether to encrypt |
| Host | `example.com` | The name of the server to find, which will later be converted to an IP address |
| Port | `:443` (HTTPS default, often omitted) | Which service window on the server to connect to |
| Path | `/products` | Which resource on the server you want |
| Query | `?id=42` | Attached parameters used by the server to decide what content to return |
| Fragment | `#reviews` (not sent to the server) | Tells the browser to scroll/jump to a specific section within the page |

The most easily misunderstood parts are the port and the fragment. If the port is not written, the browser fills in a default value based on the scheme: 80 for HTTP, and 443 for HTTPS. The fragment after `#` only exists on the browser side to scroll to a spot on the page and is **not** included in the outgoing request.

After parsing the URL, the browser proceeds in this order: hand the host name to DNS to look up the IP address → establish a connection with that address → if HTTPS, complete the encryption handshake → send the request → wait for the response. This chapter establishes the big picture; the details will be unpacked in Chapters 2 through 5.

- **Step 1: Parse the URL** to extract components like scheme, host, and path.
- **Step 2: Look up the address**, converting the human-readable domain name into a machine-readable IP address.
- **Step 3: Establish a connection**, laying down a data channel between the client and the server.
- **Step 4: Send the request and receive the response**, completing an exchange of information.

:::tip[💡 Quick Tip]
To read a URL quickly, build the habit of "looking for `://` from left to right and slashes from left to right": before `://` is the scheme, before the first `/` is the host, after it is the path, and after `?` is the query. The browser's Developer Tools also break these fields apart in the "Network" panel; compare them two or three times and you will master it.
:::

:::warning[⚠️ Common Mistakes]
Thinking that "if there is no port written in the URL, no port is being used." In fact, a port always exists; it is just omitted when using the default value. `https://example.com` and `https://example.com:443` point to the exact same service. Another common misconception is treating `#fragment` as a parameter sent to the server; it is actually used only by the browser itself.
:::

:::example[📝 Example 1: Breaking Down a URL]
**Question**: Please break down `https://shop.example.org:8443/books/123?lang=en#description`. Write out the scheme, host, port, path, query string, and fragment one by one, and point out which parts are sent to the server.

**Steps**:

1. Before `://` is the scheme: `https`.
2. Immediately after, up to the first single `/`, is `host:port`, namely host `shop.example.org` and port `8443` (this URL explicitly specifies a non-default port).
3. `/books/123` is the path.
4. After `?` and before `#` is the query string `lang=en`.
5. After `#` is the fragment `description`, kept by the browser for in-page positioning.

**Answer**: Scheme `https`, host `shop.example.org`, port `8443`, path `/books/123`, query `lang=en`, fragment `description`. Except for the fragment `#description` which is not sent, all other information participates in building the request.
:::

:::example[📝 Example 2: Default Ports and URL Equivalence]
**Question**: Alex says "`http://example.com:80/` and `http://example.com` connect to different places because the latter has no port." Determine whether this is correct and explain why; what if it is changed to `https://example.com`?

**Steps**:

1. The default port for HTTP is 80, and the default port for HTTPS is 443.
2. When a URL omits the port, the browser automatically fills in the corresponding default value based on the scheme.
3. Therefore, `http://example.com` is equivalent to `http://example.com:80`, whereas `https://example.com` is equivalent to `https://example.com:443`, which is different from the former.

**Answer**: Alex's statement is incorrect. Omitting the port does not mean there is no port; it means using the protocol's default port. HTTP and HTTPS point to different services because their default ports differ (80 vs. 443).
:::

:::quiz[🧠 Quiz 1-1]
**1. In the URL `https://example.com/a/b?x=1#top`, which item is NOT sent to the server?**
- [x] `#top` fragment
- [ ] `/a/b` path
- [ ] `x=1` query string

> Explanation: The fragment is only for in-page positioning in the browser and is not included in the HTTP request; both the path and query string are sent to the server.

**2. If the URL is `https://example.com` with no port specified, what port is actually used?**
- [x] 443
- [ ] 80
- [ ] 0

> Explanation: The default port for HTTPS is 443; 80 is the default port for HTTP.

**3. When a browser processes an HTTPS URL, which of the following sequences is most reasonable?**
- [x] Parse URL → DNS lookup for IP → Establish connection & complete encryption handshake → Send request
- [ ] Send request → DNS lookup → Parse URL
- [ ] Encryption handshake → Parse URL → DNS lookup

> Explanation: The browser must first know which host and port to connect to before looking up the address, establishing the connection, and completing the encryption handshake prior to sending plaintext requests.
:::

## 1-2 The Basic Request-Response Model

Stripping away the complex details, the core model of all network communication is really just one sentence: **the client sends a request, and the server returns a response.** This is the "request-response" model.

| Role | What It Does | Common Examples |
| --- | --- | --- |
| Client | Actively initiates requests, waits for and interprets responses | Browsers, mobile apps, command-line tools |
| Server | Passively listens, receives requests, processes them, and returns results | Web servers, API servers, database frontends |

This model has three characteristics worth remembering first:

1. **Initiated actively by the client**: The server does not push data to the client unprompted (data push uses separate mechanisms, but the basic model remains question-and-answer).
2. **Requests and responses appear in pairs**: Each request usually corresponds to one response, which carries a status code telling the client how it went.
3. **A protocol is a shared language**: Both client and server must follow the same format and workflow to understand each other; this agreement is called a "protocol."

By design, HTTP is also **stateless**: after the server finishes processing a request, it does not actively remember "what this person did last time." The reason you can stay logged in is that the browser attaches information like Cookies or tokens to every request so the server can re-identify you, not because the server remembers you.

You can observe this exchange most directly with the command-line tool `curl`. For example:

```bash
curl -i https://example.com
```

Adding `-i` prints the response headers as well, letting you see the status line, several headers, and the response body after a blank line. This is the "request-response" model in its rawest form.

:::tip[💡 Quick Tip]
When debugging, first ask: "Did the request arrive? What is the response status code?" Splitting the problem into "outbound" and "inbound" halves and checking the Developer Tools "Network" panel helps you quickly tell which side went wrong. If there is no response at all, it is usually stuck at connection or DNS; if you receive 4xx/5xx, the request arrived and the issue is on the server side or in the request itself.
:::

:::warning[⚠️ Common Mistakes]
Misunderstanding "stateless" as "the server cannot store any data." Stateless means **the protocol itself does not require the server to remember client state across requests**; databases, Sessions, and Cookies still exist—clients just have to explicitly bring back identification info with each request instead of relying on the connection to automatically keep a memory.
:::

:::example[📝 Example 1: Identifying Client and Server]
**Question**: Determine who is the client and who is the server in the following scenarios: ① A browser opening a news webpage; ② A mobile stock-quote app fetching the latest prices from a quote service; ③ A background program sending a heartbeat check to an API every minute.

**Steps**:

1. ① The browser actively initiates the request, so it is the client; the news site's server returns the page, so it is the server.
2. ② The mobile app actively requests quotes, so it is the client; the quote service returns numbers, so it is the server.
3. ③ The background program actively sends the check, so it is the client; the API service receiving the check is the server.

**Answer**: The clients are the browser, mobile app, and background program; the servers are the news site, quote service, and API service. The criterion is "who actively initiates the request," not device size or whether a human is operating it.
:::

:::example[📝 Example 2: Statelessness and Login]
**Question**: After Mia logs into a website, she clicks "My Account" and is asked to log in again. She complains that "the server forgot me." Explain the possible reason from the perspective of HTTP statelessness, and explain how websites usually prevent this.

**Steps**:

1. HTTP itself does not preserve state across requests; the server does not automatically remember "who just logged in."
2. Upon successful login, the server usually sends a Session ID or token to the browser via `Set-Cookie` in the response.
3. On every subsequent request, the browser must actively attach that Cookie; if the Cookie is not sent due to settings, expiration, or domain mismatch, the server cannot recognize the user's identity.

**Answer**: It is not that the server has a "bad memory," but that a stateless protocol requires the client to prove its identity on every request. Websites rely on Cookies/tokens to carry back identity info on each request; once missing or invalid, the user is treated as not logged in.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which statement about the "request-response" model is correct?**
- [x] The client actively initiates a request, and the server receives it and returns a response
- [ ] The server can actively push requests to the client at any time without waiting
- [ ] Requests and responses are independent with no correspondence

> Explanation: The basic model is active client and passive server, with requests and responses appearing in pairs.

**2. What does it mean when HTTP is called "stateless"?**
- [x] The protocol itself does not require the server to retain client state across requests; identity must be carried in each request
- [ ] The server is forbidden from using a database
- [ ] You must re-enter your username and password on every request

> Explanation: Statelessness is a protocol-layer design; combined with Cookies or tokens, login state can be maintained without re-authenticating every time.

**3. When running `curl -i https://example.com`, what does `-i` do?**
- [x] Includes the response headers in the output to observe status codes and metadata
- [ ] Changes the request to an encrypted connection
- [ ] Prints only the response body and hides headers

> Explanation: `-i` (include) includes HTTP response headers in the output, which is helpful for debugging.
:::

## 1-3 Who Participates in This Journey

A seemingly "point-to-point" webpage load is actually a relay race involving many roles along the way. Listing them out prevents the misconception that "the browser connects directly to the machine holding the webpage."

| Participant | Responsibility | Stage of the Journey |
| --- | --- | --- |
| Browser | Parses the URL, initiates requests, renders the returned page | Starting point (client) |
| DNS Resolver | Translates domain names into IP addresses | "Asking for directions" before departing |
| Routers & Network Devices | Forward packets hop by hop based on destination address | Mid-journey forwarding |
| CDN or Reverse Proxy | Responds or forwards requests from a location closest to the user | Checkpoint before the server |
| Web / API Server | Actually processes the request and generates the response | Destination (server side) |
| Databases & Other Backends | Provide data and store state | Behind the server |

Two roles are especially easy to overlook. The first is the **DNS resolver**: like a phone book, it first converts `example.com` into a connectable IP address; without this step, the browser has no idea where to send the request. Chapter 2 explains this in detail.

The second is the **CDN (Content Delivery Network) and reverse proxy**: large websites rarely let all requests hit a single host directly. A common practice is to catch requests at edge nodes or a reverse proxy layer first—if cached content can be returned directly, respond immediately; otherwise, forward to the application server behind it. This both accelerates and protects. Chapters 7 and 8 expand on this.

Meanwhile, data traveling between routers does not "occupy a dedicated line straight to the destination." Instead, it is sliced into individual **packets**, each forwarded along viable paths and reassembled at the destination. This concept of "store-and-forward" and "packetization" is foundational to understanding network latency and reliability.

- **Origin**: The browser turns intent into a protocol-compliant request.
- **Directions**: DNS turns a name into an address.
- **Forwarding**: Countless routers relay packets toward the destination using routing tables.
- **Checkpoint**: CDN / reverse proxy filters, caches, or dispatches.
- **Destination**: The server processes and responds, and data travels back to the browser.

:::tip[💡 Quick Tip]
To see "who participated," run `traceroute example.com` in your terminal (`tracert example.com` on Windows). It lists every router hop and round-trip time a packet passes through, making the abstract mid-journey path instantly concrete. If a few hops show asterisks, it usually means the device does not respond to probe packets—not necessarily a failure.
:::

:::warning[⚠️ Common Mistakes]
Thinking "one domain maps to only one server." In reality, a popular domain often has dozens or even hundreds of servers and multiple IP addresses behind it; DNS and load balancers distribute requests across different machines. You usually connect to the nearest edge node rather than a single standalone host.
:::

:::example[📝 Example 1: Ordering the Roles in the Journey]
**Question**: When a user types `https://news.example.com` in the browser and sees the homepage, list at least five participants in order and describe each responsibility in one sentence.

**Steps**:

1. Browser: Parses the URL and constructs the HTTP request.
2. DNS Resolver: Looks up the IP address corresponding to `news.example.com`.
3. Routers: Forward packets hop by hop based on the destination address.
4. CDN / Reverse Proxy: Returns a cached homepage at the edge or forwards the request to the backend.
5. Web Server & Database: Generate or assemble the homepage content and return it.

**Answer**: In order: Browser → DNS Resolver → Routers → CDN / Reverse Proxy → Web Server (and Database). If any link is missing, the page cannot render properly; DNS and routers handle "finding and delivering," while CDNs and servers handle "responding correctly."
:::

:::example[📝 Example 2: Why Not Just Connect Directly to an IP?]
**Question**: Sam says: "Since we end up connecting by IP address anyway, wouldn't it be easier if everyone just memorized IPs and skipped DNS and domain names?" Give two reasons against this.

**Steps**:

1. Readability and memory: IP addresses (especially IPv6) are hard to memorize, whereas domain names carry meaning and are easy to type and share.
2. Flexibility and mutability: A server's IP can change due to scaling, migration, or load balancing; the domain stays the same, and you only need to update the DNS record—users never have to change the URL.

**Answer**: Domain names provide a human-friendly, stable entry point, while DNS dynamically maps that entry point to actual addresses. In addition, one domain can map to multiple servers for load balancing and fault tolerance; hardcoding IPs would lose all these benefits.
:::

:::quiz[🧠 Quiz 1-3]
**1. In a web request, what is the DNS resolver primarily responsible for?**
- [x] Converting a domain name into an IP address
- [ ] Encrypting an IP address into a domain name
- [ ] Directly generating the HTML content of a webpage

> Explanation: DNS is a distributed naming system responsible for name-to-address lookups so the browser knows where to connect.

**2. Which statement about how data is transmitted over a network is correct?**
- [x] Data is sliced into packets, forwarded hop by hop through multiple routers, and reassembled at the destination
- [ ] A dedicated physical line is built between two machines before sending all data
- [ ] Every packet must follow the exact same path

> Explanation: Packet switching enables resource sharing and fault tolerance; different packets may take different paths and are reassembled in order upon arrival.

**3. What role does a CDN or reverse proxy typically play in the journey?**
- [x] Intercepts requests in front of the server, serving cached responses or forwarding to the backend
- [ ] Formats the URL properly
- [ ] Replaces the browser in executing JavaScript

> Explanation: They sit between clients and application servers to accelerate, distribute traffic, and protect the backend.
:::

## 1-4 Layered Thinking: Why Split Into Multiple Layers

If every trip online required simultaneously handling "voltage signals, packet routing, lost-packet retransmission, encryption, URL formatting, and page layout," the complexity would be unmaintainable. Network engineers solved this with **layering**: splitting functions into clearly bounded, cooperating layers where upper layers simply use services provided by lower layers without worrying about how those lower layers are implemented.

In practice, two models are often compared: the theoretical **OSI 7-layer model**, and the **TCP/IP 4-layer model** that actually powers the Internet.

| TCP/IP Layer | Main Responsibility | Typical Protocols / Data Units | Corresponding OSI Layer(s) |
| --- | --- | --- | --- |
| Application | Handles user-facing semantics and formats | HTTP, DNS, TLS; Message | Application, Presentation, Session |
| Transport | End-to-end delivery, connections, and reliability | TCP, UDP; Segment / Datagram | Transport |
| Network (Internet) | Addressing and cross-network routing | IP, ICMP; Packet | Network |
| Network Access (Link) | Frame transmission on physical networks | Ethernet, Wi-Fi; Frame | Data Link, Physical |

As data moves downward, each layer prepends its own **header** to the upper layer's data; this action is called **encapsulation**. Upon reaching the destination, headers are stripped off layer by layer, called **decapsulation**. You can picture it like mailing a letter: the letter (application data) goes into an envelope (TCP header), gets an address and postage (IP header), and is finally loaded onto a mail truck (frame) for delivery.

Layering brings three concrete benefits:

- **Clear responsibilities**: Improving a routing algorithm does not require touching HTTP; changing encryption methods does not require rewriting applications.
- **Independent evolution**: Each layer can upgrade on its own, such as transitioning from IPv4 to IPv6, or HTTP/1.1 to HTTP/3.
- **Easier debugging**: When something breaks, you can pinpoint layer by layer—"is it DNS, TCP, IP, or the application layer?" The debugging workflow in Chapter 9 is built directly on this.

:::tip[💡 Quick Tip]
When encountering a network failure, develop the habit of checking layer by layer from bottom-up or top-down: first verify network access and IP reachability (can you `ping`?), then check whether DNS resolves, next see if the TCP connection establishes, and finally inspect the HTTP status code. Layered troubleshooting keeps you from guessing blindly.
:::

:::warning[⚠️ Common Mistakes]
Treating the OSI 7-layer and TCP/IP 4-layer models as two conflicting standards, or memorizing layer numbers without being able to state what each layer does. What matters most in exams and practice is the responsibility mapping: "who handles addressing, who handles reliable delivery, who handles application format." OSI is mostly a teaching model, while the real Internet runs on the TCP/IP protocol suite.
:::

:::example[📝 Example 1: Placing Functions in the Right Layer]
**Question**: Assign the following functions to the appropriate TCP/IP layer: ① Looking up the IP for `example.com`; ② Requesting retransmission when a packet is lost; ③ Deciding which router receives the next hop of a packet; ④ Defining the syntax of `GET /index.html`; ⑤ Transmitting frames over Ethernet.

**Steps**:

1. ① DNS name resolution: Application layer (DNS itself is an application-layer protocol).
2. ② Retransmission and reliability: Transport layer (TCP's responsibility).
3. ③ Addressing and routing: Network layer (IP).
4. ④ Request method and syntax: Application layer (HTTP).
5. ⑤ Physical network frame transmission: Network Access layer.

**Answer**: ① Application, ② Transport, ③ Network, ④ Application, ⑤ Network Access. Note in particular that even though DNS "looks up addresses," it is an application-layer protocol, not part of the network layer.
:::

:::example[📝 Example 2: Encapsulation Order]
**Question**: A browser wants to send an HTTP request. Write out the order in which the data is encapsulated from inside to outside, and explain what each layer adds.

**Steps**:

1. Application layer produces the HTTP message (method, path, headers, body).
2. Transport layer (TCP) adds headers such as port numbers and sequence numbers to form a segment.
3. Network layer (IP) adds headers such as source and destination IP addresses to form a packet.
4. Network Access layer adds MAC addresses and a frame check sequence to form a frame sent onto the physical network.

**Answer**: HTTP message → TCP segment → IP packet → network frame. The receiving end decapsulates in reverse, stripping headers from outside to inside to restore the original HTTP message.
:::

:::quiz[🧠 Quiz 1-4]
**1. In the TCP/IP 4-layer model, which layer is responsible for "addressing and cross-network routing"?**
- [x] Network layer (IP)
- [ ] Application layer
- [ ] Network Access layer

> Explanation: IP handles logical addressing and routing; Transport handles end-to-end reliability, and Network Access handles frame delivery within a single network.

**2. What does "encapsulation" mean when sending data?**
- [x] Each layer prepends its own header to the data from the layer above, wrapping it layer by layer
- [ ] Compressing data into a single bit
- [ ] Encrypting data into an unreadable form

> Explanation: Encapsulation is the layer-by-layer addition of headers, which is distinct from encryption; the receiver decapsulates in reverse order.

**3. Which of the following is an "application-layer" protocol?**
- [x] DNS
- [ ] IP
- [ ] Ethernet

> Explanation: DNS and HTTP both belong to the application layer; IP is in the network layer, and Ethernet is in the network access layer.
:::

:::try[🧪 Try It Out]
Open your browser's Developer Tools (usually `F12`), switch to the "Network" tab, reload any website you visit often, and click on the first document request. Try to locate in the Headers tab: the request method, status code, protocol (may show `http/2` or `https`), and whether the response includes `content-type`. Then run `curl -I https://example.com` in your terminal and compare the status code and headers seen in both places to feel what "request-response" looks like in the real world.
:::

:::challenge[🔥 Challenge]
Pick a website you visit frequently, use `tracert` (Windows) or `traceroute` (macOS/Linux) to observe the path packets take, and record the hop count and round-trip times; then run `nslookup` to find its IP address. Next, draw a flowchart marking where the six roles mentioned in this chapter (browser, DNS resolver, routers, CDN/reverse proxy, server, database) intervene, and hypothesize: if the site slows down one day, which layer would you check first? Explain why.
:::

:::key[🔑 Glossary Card]
**URL (Uniform Resource Locator)**: Specifies scheme, host, port, path, query, and other info. **Protocol**: Format and workflow rules agreed upon by communicating parties. **Request-Response**: Basic model where the client initiates a request and the server returns a matching response. **Stateless**: The protocol does not require servers to retain state across requests; Cookies/tokens prove identity. **DNS**: Distributed system that resolves domain names to IP addresses. **Packet**: Data unit sliced and wrapped with headers for network transmission. **Router**: Device that forwards packets hop by hop based on destination address. **CDN (Content Delivery Network)**: Distributed edge nodes that cache and accelerate content delivery. **Reverse Proxy**: Sits in front of servers to receive and dispatch requests. **Layering**: Splitting network functions into well-defined layers where upper layers use lower layers' services. **Encapsulation**: Adding headers layer by layer as data moves downward. **TCP/IP 4 Layers**: Application, Transport, Network, and Network Access layers.
:::

:::exam[🏆 Chapter 1 Exam]
**1. How is the fragment after `#` in a URL handled?**
- [x] Used only by the browser for in-page positioning; not sent to the server
- [ ] Sent to the server as a query parameter
- [ ] Used to specify the encryption algorithm

> Explanation: Fragments are handled client-side by the browser and omitted from the outgoing HTTP request.

**2. What is the default port for HTTPS?**
- [x] 443
- [ ] 80
- [ ] 53

> Explanation: HTTPS defaults to 443, HTTP to 80, and DNS commonly uses 53.

**3. Which statement about the "request-response" model is correct?**
- [x] The client actively initiates, the server passively responds, and they appear in pairs
- [ ] The server can send data to the client unprompted
- [ ] A request never gets a response

> Explanation: In the basic model, the client initiates and waits for a response, one response per request.

**4. What does HTTP statelessness mean?**
- [x] The protocol itself does not require servers to remember clients across requests; Cookies or tokens maintain identity
- [ ] Servers cannot connect to databases
- [ ] A physical line must be rebuilt for every request

> Explanation: Statelessness is a protocol design; login state is maintained by identifiers sent with each request.

**5. Which role is responsible for translating domain names into IP addresses?**
- [x] DNS resolver
- [ ] Router
- [ ] Reverse proxy

> Explanation: DNS handles name-to-address lookups; routers forward packets, and reverse proxies receive and dispatch requests.

**6. How is data typically sent from source to destination across the Internet?**
- [x] Sliced into packets, forwarded hop by hop through multiple routers, and reassembled at the destination
- [ ] Sent all at once over a dedicated physical line
- [ ] All packets are forced to follow the exact same fixed path

> Explanation: Packet switching allows networks to be shared and fault-tolerant; packets may take different paths before reassembly.

**7. Why does a popular domain usually map to more than one server?**
- [x] For load balancing, fault tolerance, and serving users from nearby locations via multiple servers and edge nodes
- [ ] Because DNS requires at least two servers
- [ ] Because IP addresses ran out, unrelated to performance

> Explanation: Multiple servers and CDNs distribute traffic, improve availability, and reduce latency.

**8. "Requesting retransmission when a packet is lost" is primarily the responsibility of which layer?**
- [x] Transport layer (TCP)
- [ ] Network layer (IP)
- [ ] Network Access layer

> Explanation: TCP provides reliability, ordering, and retransmission at the transport layer; IP itself does not guarantee delivery.

**9. What is the action of each layer adding a header to the upper layer's data as it moves downward called?**
- [x] Encapsulation
- [ ] Decapsulation
- [ ] Routing

> Explanation: Encapsulation adds headers layer by layer; stripping them off at the destination is decapsulation.

**10. If a website is completely unreachable and the browser receives no response, which should you check first according to layered debugging?**
- [x] Underlying layers such as network connectivity and DNS resolution
- [ ] Whether the page CSS layout looks good
- [ ] Whether a database column name is misspelled

> Explanation: No response means the connection or addressing stage may have failed, so troubleshoot from the bottom up (network, DNS, TCP connection) before looking at the application layer.
:::
