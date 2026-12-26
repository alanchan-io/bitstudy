---
title: 'TCP and UDP: Reliable Delivery'
order: 3
level: 2
minutes: 23
summary: 'Starting from packets and connections, dissect how TCP achieves reliable delivery via the three-way handshake, sequence numbers, acknowledgments, and retransmissions; contrast with UDP’s trade-offs for low latency; and explain how ports and multiplexing let a single server handle thousands of connections.'
---

:::note[📌 Chapter Highlights]
IP does its "best effort" to deliver packets, but it does not guarantee arrival or order. Real applications often demand more: a webpage cannot miss a piece, a bank transfer cannot happen twice, while a livestream cannot pause for retransmissions. These two needs are met at the transport layer by **TCP** and **UDP**. After this chapter, you will understand what the three-way handshake establishes, which mechanisms preserve TCP reliability, why UDP remains indispensable, and how ports deliver data to the right program.
:::

## 3-1 Packets and Connections

IP at the network layer slices data into packets and sends them out, but packets on a congested network may be **lost, delayed, duplicated, or arrive out of order**. Imagine mailing a 100-page document in 100 separate envelopes: the recipient might receive #3 before #1, or #47 might never arrive. The transport layer solves how to turn these unreliable building blocks back into complete, ordered data.

First, clarify three frequently mixed-up terms:

| Concept | Meaning | Handled By |
| --- | --- | --- |
| Packet | Network-layer transmission unit containing IP header and data | IP and routers |
| Segment / Datagram | Transport-layer unit containing port headers, etc. | TCP / UDP |
| Frame | Network-access-layer unit containing MAC addresses | Ethernet, Wi-Fi |

A **connection** is not a physical wire strung between machines, but a shared "state" maintained in memory by both communicating parties: each other's addresses, ports, sequence numbers, window sizes, and so on. With this state, both sides track "what was sent, what was received, and what is still missing."

TCP and UDP part ways right at this starting point:

- **TCP (Transmission Control Protocol)**: Establishes a connection first, then delivers an ordered, lossless, non-duplicated byte stream.
- **UDP (User Datagram Protocol)**: Establishes no connection; simply fires off each datagram quickly without guaranteeing the outcome.

| Property | TCP | UDP |
| --- | --- | --- |
| Connection | Required (three-way handshake) | Connectionless |
| Delivery guarantee | Guaranteed; retransmits lost data | Not guaranteed; lost is lost |
| Ordering | Guaranteed in-order delivery | No ordering guarantee |
| Header overhead | Larger (at least 20 bytes) | Tiny (8 bytes) |
| Flow & congestion control | Yes | No |
| Typical uses | Web, file transfers, email | DNS queries, streaming media, real-time games |

:::tip[💡 Quick Tip]
To pick between TCP and UDP, ask: "What happens if one piece of data goes missing?" If it is fine (e.g., a missing voice frame or player position update) and retransmission is too slow, lean toward UDP; if not (e.g., transfer amounts, webpage code), you need TCP's reliability. Modern QUIC (underlying HTTP/3) rebuilds reliability on top of UDP, combining the best of both worlds.
:::

:::warning[⚠️ Common Mistakes]
Assuming "TCP is slow and UDP is fast" is an absolute law. TCP's extra overhead comes from connection setup and reliability mechanisms, but on high-latency or lossy networks, UDP without custom retransmission and error handling pushes even more complex logic onto the application layer. Speed depends on the scenario, not the protocol name.
:::

:::example[📝 Example 1: Choosing a Transport Protocol]
**Question**: Choose TCP or UDP for each application and give one reason: ① Downloading an installer; ② Broadcasting player positions in a multiplayer shooter; ③ Querying DNS for `example.com`; ④ Loading a bank transaction statement.

**Steps**:

1. ① One missing byte corrupts an installer → TCP.
2. ② Position updates require real-time speed; stale positions are useless even if delivered → UDP.
3. ③ DNS queries are tiny and can retry on their own, avoiding connection setup round-trips → UDP (TCP also supported when needed).
4. ④ Transaction statements cannot lose or reorder data → TCP (actually HTTPS over TCP).

**Answer**: ① TCP, ② UDP, ③ UDP, ④ TCP. The criterion is the trade-off between reliability and timeliness, and whether the request warrants connection setup cost.
:::

:::example[📝 Example 2: Connections Are State, Not Wires]
**Question**: Sam thinks that "once a TCP connection is established, a dedicated physical line exists between two computers that nobody else can cut into." Point out the error and explain what a connection really is.

**Steps**:

1. Packets in the network are still individually routed by countless routers using IP addresses; no dedicated wire is laid.
2. A connection is simply the state each OS maintains (sequence numbers, ack numbers, buffers, windows, etc.).
3. Thousands of logical connections interleave on the exact same physical line, distinguished by "IP + port."

**Answer**: A TCP connection is an end-to-end logical state, not a physical dedicated line. Data still shares the network with other connections; it is simply tracked and reassembled into an ordered stream at both endpoints.
:::

:::quiz[🧠 Quiz 3-1]
**1. What delivery guarantee does the IP layer provide?**
- [x] Best effort; no guarantee of order or delivery
- [ ] Guaranteed in-order and certain delivery
- [ ] Guaranteed encryption and identity verification

> Explanation: IP is a "best-effort" protocol; reliability is added by transport-layer protocols like TCP.

**2. Which of the following is characteristic of UDP?**
- [x] Connectionless, small header, no delivery or ordering guarantee
- [ ] Requires a three-way handshake and guarantees retransmission
- [ ] Built-in encryption and certificate validation

> Explanation: UDP handles only basic datagram delivery, leaving reliability and ordering to applications that need them.

**3. What is a "TCP connection" essentially?**
- [x] Shared connection state maintained by both endpoints to track order and acknowledgments
- [ ] An unshareable physical network cable
- [ ] A fixed physical slot on the server

> Explanation: A connection is a logical state layered over a shared IP network, identified by connection metadata.
:::

## 3-2 TCP Three-Way Handshake and Reliability

Before sending any application data, TCP must verify that "both sides are present, willing to connect, and agree on starting sequence numbers." This is the **three-way handshake**:

| Step | Direction | Flag(s) | Meaning |
| --- | --- | --- | --- |
| 1 | Client → Server | `SYN` | "I want to connect; my starting sequence number is $x$" |
| 2 | Server → Client | `SYN-ACK` | "Got it, I agree; my starting sequence number is $y$, acknowledging $x+1$" |
| 3 | Client → Server | `ACK` | "Got $y+1$; the connection is officially open" |

Why three times instead of two? The core reason is that **both sides must confirm their sending and the other's receiving work properly** and synchronize starting sequence numbers. With only two steps, the server cannot tell if the client received its reply, risking half-open connections or mistaking delayed old packets for new connections.

Once established, TCP preserves reliability with a suite of mechanisms:

1. **Sequence number**: Every byte is numbered so the receiver can reassemble in order and detect duplicates.
2. **Acknowledgment number**: The receiver reports "I have received up through byte $N$," triggering retransmission for gaps.
3. **Retransmission**: If an acknowledgment times out or duplicates arrive, suspect segments are resent.
4. **Sliding window & flow control**: The receiver advertises available buffer space (window) so the sender does not overwhelm it.
5. **Congestion control**: Adjusts sending rate based on network congestion signals to prevent network collapse.

When closing, a graceful four-way wave uses the **FIN** flag; abrupt aborts use `RST` (reset).

:::tip[💡 Quick Tip]
When inspecting `curl -v https://example.com`, look for `Connected to ...` and `TLSv1.3 ...`. The former means the TCP three-way handshake finished; the latter indicates the TLS handshake followed. Picture "DNS → TCP three-way handshake → TLS handshake → HTTP request" as four sequential gates when debugging.
:::

:::warning[⚠️ Common Mistakes]
Thinking the three-way handshake "sends data three times." Only control messages (`SYN`/`ACK`) are exchanged during the handshake—no webpage content is sent until after step 3. Another common error is thinking UDP does a three-way handshake; UDP has no connection setup procedure at all.
:::

:::example[📝 Example 1: Tracing a Three-Way Handshake]
**Question**: The client's starting sequence number is 1000, and the server's is 5000. Write the flag, sequence number, and acknowledgment number for each step.

**Steps**:

1. Step 1 (Client → Server): `SYN`, `seq=1000`, no ack yet.
2. Step 2 (Server → Client): `SYN-ACK`, `seq=5000`, `ack=1001` (acknowledging client's 1000, expecting next byte 1001).
3. Step 3 (Client → Server): `ACK`, `seq=1001`, `ack=5001` (acknowledging server's 5000).

**Answer**: `SYN seq=1000` → `SYN-ACK seq=5000, ack=1001` → `ACK seq=1001, ack=5001`. After step 3, both enter the established state and begin transferring data.
:::

:::example[📝 Example 2: Why Not Just Two Handshakes?]
**Question**: Someone proposes simplifying to "client sends SYN, server replies SYN-ACK, then send data," dropping the third ACK. What problems arise?

**Steps**:

1. After sending SYN-ACK, the server cannot confirm whether the client received it, so it doesn't know if it should keep state.
2. If the client never got it, the server wastes resources holding a half-open connection forever.
3. Delayed old SYN packets could trick the server into opening bogus connections without bidirectional sequence confirmation.

**Answer**: The third ACK proves to the server that the client received its reply and agreed on sequence numbers, completing bidirectional verification and synchronization—so at least three steps are required.
:::

:::quiz[🧠 Quiz 3-2]
**1. What is the correct order of the TCP three-way handshake?**
- [x] SYN → SYN-ACK → ACK
- [ ] SYN → ACK → FIN
- [ ] ACK → SYN → SYN-ACK

> Explanation: Client sends SYN, server replies SYN-ACK, and client sends ACK to complete mutual confirmation.

**2. Which field lets the receiver tell the sender "I have received up to this byte"?**
- [x] Acknowledgment number
- [ ] Destination port
- [ ] Checksum

> Explanation: The acknowledgment number indicates the next expected byte sequence number, guiding ordering and retransmission.

**3. What problem does "flow control" primarily solve?**
- [x] Preventing the sender from transmitting faster than the receiver's buffer can handle
- [ ] Encrypting data
- [ ] Turning domains into IP addresses

> Explanation: The receiver advertises window size to pace the sender; this differs from congestion control, which protects the broader network.
:::

## 3-3 The Trade-Offs of UDP

If TCP is so reliable, why do we still need UDP? The answer is **cost**. Reliability is not free: setting up a connection costs a round-trip, acknowledgments and retransmissions add latency, and headers are larger. For some applications, waiting for a late, stale piece of data is worse than dropping it.

UDP deliberately strips those mechanisms away, keeping only two essentials:

- **Port numbers**: To deliver data to the right program.
- **Length and checksum (optional)**: To check if data was corrupted in transit.

| Trade-Off Area | UDP's Choice | Result |
| --- | --- | --- |
| No connection setup | Skips three-way handshake | First datagram goes out immediately; low latency |
| No ack or retransmit | Drops are not recovered | No head-of-line blocking waiting for retransmissions |
| No ordering | Delivered as arrived | Apps decide how to handle order |
| No flow/congestion control | Sends at its own rate | Apps or policies must self-throttle |

Common UDP use cases include:

- **DNS queries**: Questions and answers are tiny; retrying is cheaper than opening a connection.
- **Real-time video & voice**: Better to skip a frame occasionally than freeze waiting for a retransmission.
- **Real-time multiplayer games**: Player positions update every few dozen milliseconds; stale positions aren't worth resending.
- **IoT and broadcasts**: Constrained devices or one-to-many delivery.

Worth noting is **QUIC**: built on top of UDP, it implements its own reliability, ordering, and encryption, integrating TLS 1.3 into the handshake as the foundation of HTTP/3. This shows UDP is more like a "clean canvas" allowing upper layers to build tailored reliability, rather than being "inferior."

:::tip[💡 Quick Tip]
When debugging UDP services, don't expect instant connection errors like TCP. If a UDP packet gets no reply, either the request didn't arrive or the reply was firewalled; rely on application timeouts/retries and tools like `tcpdump` or server logs to trace packet flow.
:::

:::warning[⚠️ Common Mistakes]
Thinking "UDP completely ignores errors." UDP provides an optional checksum to detect corruption; it just **does not automatically retransmit** corrupted or lost packets, discarding them or letting the app decide. Another error is thinking UDP lacks ports—it uses ports for multiplexing just like TCP, only without connection state.
:::

:::example[📝 Example 1: Why Livestreams Favor UDP]
**Question**: A New Year's livestream has 100,000 concurrent viewers, and engineers pick UDP for video streaming. Explain why from "latency" and "loss" perspectives, and describe what happens with TCP.

**Steps**:

1. Livestreams prioritize smoothness and low latency; viewers prefer a tiny skipped frame over freezing.
2. With TCP, one lost segment stalls all subsequent data in that connection until retransmitted (head-of-line blocking), causing playback stutters.
3. UDP skips lost frames so the player keeps decoding newer frames in real time.

**Answer**: UDP avoids cumulative latency from waiting on retransmissions, fitting loss-tolerant real-time streams; streaming protocols still pair it with buffering and forward error correction at the application layer to balance quality.
:::

:::example[📝 Example 2: What Stereotype Does QUIC Break?]
**Question**: HTTP/3 uses QUIC, which runs on UDP yet claims to be "reliable." Explain whether this is a contradiction and the motivation behind the design.

**Steps**:

1. Not a contradiction: UDP only supplies ports and basic datagrams; upper layers can implement reliability themselves.
2. QUIC implements sequence numbers, acks, retransmissions, flow/congestion control, and built-in TLS 1.3 over UDP.
3. Motivation: reduce handshake round-trips, avoid TCP head-of-line blocking, and survive network switches (e.g., Wi-Fi to cellular) gracefully.

**Answer**: UDP is a flexible foundation rather than a verdict of "unreliable"; QUIC moves reliability and encryption to user space, achieving both low latency and reliable transport for HTTP/3.
:::

:::quiz[🧠 Quiz 3-3]
**1. Which is best suited for UDP rather than TCP?**
- [x] Real-time voice call
- [ ] Downloading an OS update package
- [ ] Bank wire transfer

> Explanation: Voice tolerates minor loss but is latency-sensitive; the others cannot lose a single byte.

**2. Does UDP use ports?**
- [x] Yes, to route data to the correct application
- [ ] No, UDP only uses IP addresses
- [ ] Only TCP has ports

> Explanation: Both TCP and UDP use 16-bit ports for multiplexing; the difference is that UDP has no connection state.

**3. What is the relationship between QUIC and UDP?**
- [x] QUIC runs on top of UDP and implements its own reliability and encryption
- [ ] QUIC is a new alias for TCP
- [ ] QUIC offers zero reliability

> Explanation: QUIC uses UDP as a base and builds reliability, ordering, and encryption on top for HTTP/3.
:::

## 3-4 Ports and Multiplexing

A server often has just one (or a few) IP addresses, yet serves HTTP, HTTPS, file transfers, and databases simultaneously. Conversely, your computer runs a browser, chat app, and game at once—how does incoming data know which program gets it? The answer is **ports**.

Ports are 16-bit numbers ranging from `0` to `65535`, divided into three ranges:

| Range | Name | Purpose & Examples |
| --- | --- | --- |
| 0–1023 | Well-known ports | System services: HTTP 80, HTTPS 443, SSH 22, DNS 53 |
| 1024–49151 | Registered ports | App ports registered with IANA: MySQL 3306, PostgreSQL 5432 |
| 49152–65535 | Ephemeral ports | Dynamically assigned by the OS for outbound client connections |

IP alone finds "which machine"; adding the port finds "which service on that machine." Together they form a **socket**: `IP address + port`. A TCP connection is uniquely identified by a 4-tuple: `source IP, source port, destination IP, destination port`.

| Service | Default Port | Transport |
| --- | --- | --- |
| HTTP | 80 | TCP |
| HTTPS | 443 | TCP (HTTP/3 uses UDP/QUIC) |
| DNS | 53 | UDP (TCP when needed) |
| SSH | 22 | TCP |
| SMTP | 25 | TCP |

**Multiplexing** combines data from multiple connections over one physical network; **demultiplexing** separates incoming data back to the right app by socket. This is also how NAT (from Chapter 2) lets many internal devices share one public IP: NAT rewrites both IP and port, mapping `public IP + external port` to `internal IP + internal port`.

:::tip[💡 Quick Tip]
To see which programs are listening on which ports, run `netstat -ano` (Windows) or `ss -tuln` (Linux/macOS). If a local server won't accept connections, check whether it listens on `127.0.0.1` vs. `0.0.0.0` and whether another program already occupies the port.
:::

:::warning[⚠️ Common Mistakes]
Thinking "the port number dictates TCP vs. UDP." TCP and UDP each have independent 65,536-port spaces. `TCP/53` and `UDP/53` are separate endpoints: DNS mostly uses UDP/53, while zone transfers or large responses use TCP/53. Always mention the protocol along with the port.
:::

:::example[📝 Example 1: Identifying Connections with the 4-Tuple]
**Question**: Your PC (`192.168.1.20`) opens two browser tabs to the same server (`203.0.113.7:443`) using source ephemeral ports 51000 and 51001. Write the 4-tuples and explain how the server tells them apart.

**Steps**:

1. Connection 1: `192.168.1.20:51000 → 203.0.113.7:443`.
2. Connection 2: `192.168.1.20:51001 → 203.0.113.7:443`.
3. Although destination IP and port match, the source ports differ, making each 4-tuple unique so the server responds independently.

**Answer**: The two connections are distinguished by source ports 51000 and 51001. `203.0.113.7:443` only identifies the HTTPS service; the full 4-tuple identifies each individual connection.
:::

:::example[📝 Example 2: How NAT Separates Internal Devices]
**Question**: Two internal PCs (`192.168.1.11` and `192.168.1.12`) connect to `203.0.113.9:443` through a router with public IP `203.0.113.7`. NAT assigns external ports 40001 and 40002. How do return packets find the right PC?

**Steps**:

1. The router records: `203.0.113.7:40001 ↔ 192.168.1.11:<src_port>` and `203.0.113.7:40002 ↔ 192.168.1.12:<src_port>`.
2. The server replies to `203.0.113.7:40001` and `203.0.113.7:40002`.
3. The router looks up the table, rewrites destination IP and port to the internal values, and forwards them inside.

**Answer**: NAT translates both IP and port, using the external port as the lookup key so multiple internal devices share one public IP without interference.
:::

:::quiz[🧠 Quiz 3-4]
**1. What is the port range for TCP and UDP?**
- [x] 0 to 65535
- [ ] 0 to 1023
- [ ] 1 to 255

> Explanation: Ports are 16-bit numbers (65,536 total, 0–65535); 0–1023 is just the well-known port segment.

**2. What is the default port for HTTPS?**
- [x] 443
- [ ] 80
- [ ] 22

> Explanation: HTTPS uses 443, HTTP uses 80, and SSH uses 22.

**3. What uniquely identifies a TCP connection?**
- [x] Source IP, source port, destination IP, destination port
- [ ] Destination IP only
- [ ] Source port and destination port only

> Explanation: The 4-tuple (socket pair) uniquely defines a connection for multiplexing and NAT.
:::

:::try[🧪 Try It Out]
Run `netstat -ano` (Windows) or `ss -tuln` (Linux/macOS) to list listening ports and categorize them as well-known, registered, or ephemeral. Open two websites in your browser and re-run the command to observe multiple connections to port `443` with distinct ephemeral source ports—multiplexing in action.
:::

:::challenge[🔥 Challenge]
Suppose you manage a server with one public IP serving both HTTPS (443) and a custom API (8080). Draw a diagram showing how two client connections reach different services via `IP + port`. Next, trace how the 4-tuple changes across a NAT router. Finally, look up why HTTP/3 running on UDP/443 does not collide with DNS on UDP/53.
:::

:::key[🔑 Glossary Card]
**Packet**: Network-layer transmission unit. **Segment / Datagram**: TCP/UDP transport-layer unit. **Connection**: Shared state between endpoints, not a physical wire. **TCP**: Connection-oriented, reliable, ordered transport protocol. **UDP**: Connectionless, low-overhead, best-effort transport protocol. **Three-way handshake**: `SYN`, `SYN-ACK`, `ACK` sequence establishing TCP. **Sequence / Ack numbers**: Fields tracking byte order and receipt. **Retransmission**: Resending lost or timed-out segments. **Flow control**: Receiver pacing sender via window size. **Congestion control**: Adjusting rate to match network capacity. **Head-of-line blocking**: Subsequent data stalled waiting on a lost packet. **QUIC**: Reliable, TLS 1.3-integrated transport over UDP powering HTTP/3. **Port**: 16-bit number identifying a service endpoint on a host. **Socket**: IP address + port. **Multiplexing / Demultiplexing**: Sharing a physical link and separating data by endpoint. **NAT**: Translates both IP and port.
:::

:::exam[🏆 Chapter 3 Exam]
**1. What is the delivery characteristic of the IP layer?**
- [x] Best effort; no ordering or lossless guarantee
- [ ] Guaranteed ordered and lossless delivery
- [ ] Built-in encryption and authentication

> Explanation: Reliability is provided by upper protocols like TCP; IP only offers best-effort forwarding.

**2. Which flags are exchanged in order during a TCP three-way handshake?**
- [x] SYN → SYN-ACK → ACK
- [ ] SYN → FIN → ACK
- [ ] ACK → SYN → RST

> Explanation: Three exchanges verify both directions and synchronize starting sequence numbers.

**3. Which is NOT a goal of the three-way handshake?**
- [x] Negotiating webpage layout
- [ ] Confirming both sides want to connect
- [ ] Synchronizing starting sequence numbers

> Explanation: Layout is handled by HTML/CSS, unrelated to transport-layer handshakes.

**4. Which mechanism prevents TCP from overwhelming the receiver?**
- [x] Flow control (sliding window)
- [ ] DNS caching
- [ ] Certificate trust chain

> Explanation: The receiver advertises window size to pace the sender; congestion control reacts to network load.

**5. Which application fits UDP best?**
- [x] Real-time multiplayer game position updates
- [ ] Downloading an OS image
- [ ] Submitting a bank transfer

> Explanation: Position updates need low latency; stale data isn't worth resending. The others demand 100% reliability.

**6. Which statement about UDP is correct?**
- [x] Connectionless, yet still has ports and an optional checksum
- [ ] Does not use ports at all
- [ ] Built-in retransmission and flow control

> Explanation: UDP retains ports for multiplexing and an optional checksum, without retransmission or flow control.

**7. What is the relationship between QUIC and UDP?**
- [x] QUIC sits atop UDP and implements reliability and encryption itself
- [ ] QUIC is an alias for TCP
- [ ] QUIC forbids encryption

> Explanation: QUIC uses UDP as a flexible base and builds reliability, ordering, and TLS 1.3 on top for HTTP/3.

**8. What is the range of well-known ports?**
- [x] 0–1023
- [ ] 1024–49151
- [ ] 49152–65535

> Explanation: 0–1023 are well-known ports (including 80 and 443); 49152–65535 are ephemeral ports.

**9. Which range do client ephemeral ports usually come from?**
- [x] 49152–65535
- [ ] 0–1023
- [ ] Always port 80

> Explanation: OSes dynamically select unused source ports from the ephemeral range for outbound connections.

**10. What uniquely determines a TCP connection?**
- [x] Source IP, source port, destination IP, destination port (4-tuple)
- [ ] Destination IP and port only
- [ ] Source IP only

> Explanation: The 4-tuple (socket pair) uniquely identifies a connection for multiplexing and NAT.
:::
