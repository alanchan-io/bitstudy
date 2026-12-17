---
title: 'TLS and HTTPS'
order: 7
level: 2
minutes: 24
summary: 'Behind the padlock in the browser address bar is TLS, which combines the tools from the previous chapters. This chapter looks at the goals of HTTPS, how the TLS 1.3 handshake works, how data is encrypted after the connection is established, and common certificate and connection problems.'
---

:::note[📌 Key points of this chapter]
The previous chapters introduced symmetric encryption, key exchange, public-key cryptography, and certificates. **TLS (Transport Layer Security)** is the protocol that combines these tools so that browsers and websites can communicate securely. This chapter first looks at the problems TLS solves, then walks step by step through the **TLS 1.3** handshake, explains how data is protected after the connection is established, and finally covers common certificate warnings and practical precautions.
:::

## 7-1 What HTTPS is for

**HTTPS** is, simply put, “HTTP over TLS”: first protect the connection with TLS, then send HTTP requests and responses inside it.

Unencrypted HTTP is a “postcard”: anyone along the network path (a roommate on the same Wi-Fi, your ISP, the coffee shop's network provider) can see the content, and even modify it.

TLS provides three guarantees:

| Goal | Tool | Example |
| --- | --- | --- |
| Confidentiality | Symmetric encryption (AES-GCM, ChaCha20-Poly1305) | Others cannot see the password you type |
| Integrity | The authentication tag of authenticated encryption | The content returned by the website has not been altered |
| Authentication | Certificate + digital signature | You are connected to the real bank website |

There are also things TLS is not responsible for; it is worth clearing up these common misunderstandings:

| Common misunderstanding | The reality |
| --- | --- |
| “With HTTPS, a website is trustworthy” | Phishing sites can have valid certificates too; the padlock only means the connection is encrypted |
| “HTTPS hides which site you connect to” | DNS queries, IP addresses, and SNI can still reveal who you connect to |
| “HTTPS protects data on the server” | It only protects data in transit; the server's database is another matter |

:::tip[💡 Tip]
To decide whether a website is worth entering data into, check three things: whether the URL is correct, whether the certificate is valid, and whether you have entered anything inappropriate on that site. The padlock will not tell you whether the site's operator is a decent person.
:::

:::warning[⚠️ Common mistake]
“This is the company Wi-Fi, so HTTPS makes it safe” — on a public or suspicious network, attackers can still carry out man-in-the-middle attacks or DNS hijacking; certificate warnings deserve even more caution in such environments.
:::

:::example[📝 Example 1: Which of these pieces of information are protected?]
**Task**: You log in to a website over HTTPS on a coffee shop's network. Which of the following are invisible to other people on the Wi-Fi? (1) The password you type. (2) The IP address of the website you are connected to. (3) The web page content returned by the server. (4) The DNS query for the domain name you are connecting to.

**Steps**:

1. The password in (1) is inside TLS → encrypted, so it cannot be seen.
2. The IP address in (2) is part of the packet header → still visible.
3. The response in (3) is inside TLS → encrypted.
4. The DNS query in (4), if not encrypted (ordinary DNS) → may be visible.

**Answer**: (1) and (3) are protected by TLS; (2) and (4) are not necessarily, depending on whether encrypted DNS (DoH/DoT) and other technologies are used.
:::

:::example[📝 Example 2: What is the difference between HTTP and HTTPS?]
**Task**: A company's internal website only offers HTTP. What could happen when an employee enters a password to log in?

**Steps**:

1. HTTP is plaintext transmission; anyone on the same local network (or any network device) can see the account name and password.
2. An attacker can modify the web page content and insert malicious code or a fake login form.
3. An attacker can forge responses.

**Answer**: Passwords can be eavesdropped on and content can be tampered with; internal websites should use HTTPS as well.
:::

:::quiz[🧠 Quiz 7-1]
**1. Which set of guarantees does TLS provide?**
- [x] Confidentiality, integrity, authentication
- [ ] Spam filtering, virus scanning, firewalls
- [ ] Page layout, image compression, video streaming

> Explanation: TLS uses symmetric encryption, authentication tags, and certificate signatures to provide confidentiality, integrity, and server authentication.

**2. “A padlock in the browser means the website is safe” — what is wrong with this statement?**
- [x] Phishing sites can have valid certificates too; the padlock only means the connection is encrypted
- [ ] The padlock only appears on phones
- [ ] The padlock means the website cannot be hacked

> Explanation: A certificate only proves ownership of the domain and that the connection is encrypted; it does not guarantee that the site's content and operator are trustworthy.

**3. After using HTTPS, which of the following can still be seen?**
- [x] The IP address of the destination you connect to
- [ ] The password you type
- [ ] The HTML content returned by the web page

> Explanation: The IP address is in the network-layer header, and TLS does not hide it; the content and password are encrypted.

**4. What is the biggest risk of a website that has only HTTP and no HTTPS?**
- [x] Content can be eavesdropped on and tampered with
- [ ] The web pages will be slower
- [ ] The web pages cannot display images

> Explanation: HTTP is plaintext transmission; anyone on the same network or any device in the middle can see and modify the content.
:::

## 7-2 The TLS 1.3 handshake

The **handshake** is the first step in establishing a TLS connection: the two sides exchange capabilities, verify identities, and negotiate keys. TLS 1.3 (released in 2018) shortens the handshake, which previously took two round trips, to **a single round trip (1-RTT)**, and it is more secure as well.

### The handshake in simplified form

```text
用戶端                                       伺服器
  │ ClientHello                                 │
  │  - 支援的加密套件                             │
  │  - key_share（ECDHE 公開值）                  │
  │ ────────────────────────────────────────►   │
  │                                             │
  │                                 ServerHello │
  │                                   - 選的套件  │
  │                                   - 伺服器 key_share
  │                                 EncryptedExtensions
  │                                 Certificate（憑證）
  │                                 CertificateVerify（簽章）
  │                                 Finished
  │ ◄────────────────────────────────────────   │
  │  客戶端驗證憑證與簽章、送出 Finished            │
  │ ────────────────────────────────────────►   │
  │                                             │
  │ ═══════════ 加密的應用資料開始傳送 ═══════════  │
```

### What each step verifies

| Message | Role |
| --- | --- |
| ClientHello | Tells the server which TLS versions and cipher suites it supports, and includes the ECDHE public value |
| ServerHello | Chooses the parameters and returns the server's ECDHE public value |
| EncryptedExtensions | Additional parameters sent encrypted (from here on, everything is encrypted) |
| Certificate | The server's certificate (which contains its public key) |
| CertificateVerify | The server signs the handshake transcript with its private key, proving it holds the corresponding private key |
| Finished | Verifies that the handshake content has not been altered |

After the handshake completes, both sides use the ECDHE result to arrive at the same **session key**, which is then used for symmetric encryption of subsequent data.

### Why TLS 1.3 is more secure

Compared with TLS 1.2, TLS 1.3:

- **Removes** insecure algorithms (RSA key exchange, CBC mode, RC4, SHA-1).
- All key exchange uses (EC)DHE → **forward secrecy** becomes the default.
- Most handshake messages are encrypted (including the certificate).
- The handshake is faster (1-RTT).

:::tip[💡 Tip]
To check which TLS version a website uses, look in the browser developer tools → “Security” panel; or use `openssl s_client -connect example.com:443 -tls1_3`. Most modern websites support TLS 1.3, and sites that still support TLS 1.0/1.1 should update.
:::

:::warning[⚠️ Common mistake]
“The server's certificate contains a public key, so the server uses the private key for that public key to encrypt data” — that is the old-style RSA key exchange, which TLS 1.3 no longer uses. Modern TLS negotiates ephemeral keys with ECDHE, and the certificate's private key is used only for **signing** to prove identity.
:::

:::example[📝 Example 1: What does the CertificateVerify signature do?]
**Task**: In TLS 1.3, after sending its certificate, the server also sends a CertificateVerify signature. Why is the certificate alone not enough?

**Steps**:

1. A certificate is public information; anyone can download the same certificate.
2. An attacker could also forward that same certificate to the client (a man in the middle, for example).
3. But only the real server holds the corresponding private key and can sign the content of this handshake.
4. The client verifies the signature with the public key in the certificate and can confirm that the other party really holds the private key.

**Answer**: The certificate proves that the public key belongs to that website, and the CertificateVerify signature proves that the other party really holds the corresponding private key.
:::

:::example[📝 Example 2: Changes from TLS 1.2 to TLS 1.3]
**Task**: A server that used TLS 1.2's RSA key exchange now switches to TLS 1.3. What improves in terms of security?

**Steps**:

1. The old RSA key exchange has no forward secrecy.
2. TLS 1.3 mandates ECDHE, generating new keys for each connection, so it has forward secrecy.
3. It also removes options with known problems, such as CBC, RC4, and SHA-1.
4. The handshake is faster too.

**Answer**: It has forward secrecy, removes insecure algorithms, and has a faster handshake.
:::

:::quiz[🧠 Quiz 7-2]
**1. How many round trips does a TLS 1.3 handshake usually take?**
- [x] One round trip (1-RTT)
- [ ] Two round trips
- [ ] Five round trips

> Explanation: TLS 1.3 shortens the handshake to 1-RTT; 0-RTT is an option used when reconnecting (with a replay risk).

**2. In TLS 1.3, what is the private key of the server's certificate mainly used for?**
- [x] Signing the handshake content (CertificateVerify)
- [ ] Directly encrypting all application data
- [ ] Making DNS queries

> Explanation: TLS 1.3 negotiates keys with ECDHE; the certificate's private key is used only for signing to prove identity.

**3. Why is TLS 1.3 considered more secure than TLS 1.2?**
- [x] It removes insecure algorithms, mandates (EC)DHE, and encrypts more handshake messages
- [ ] Because it does not need certificates
- [ ] Because it does not use symmetric encryption at all

> Explanation: TLS 1.3 simplifies and strengthens the cipher suites, providing forward secrecy and more complete encryption.

**4. Which of the following is an insecure practice that TLS 1.3 has removed?**
- [x] Static RSA key exchange
- [ ] ECDHE
- [ ] AES-GCM

> Explanation: Static RSA key exchange has no forward secrecy, and TLS 1.3 has removed it.
:::

## 7-3 After the connection is established

Once the handshake is complete and both sides have the session key, the actual data starts flowing. Pay attention to the following:

- **Symmetric authenticated encryption**: TLS 1.3 uses only AEAD suites (AES-GCM, ChaCha20-Poly1305, or AES-CCM).
- **Key Update**: on a long-lived connection you can request a key change, limiting how much data a single key can encrypt.
- **Session Ticket / PSK**: to avoid a fresh handshake every time, the server can issue a “session ticket” and the connection can be resumed directly next time (fewer round trips).
- **0-RTT**: on reconnection, data can be sent “with zero round trips”, but this early data **has no forward secrecy and may be replayed**, so it is suitable only for idempotent requests (such as GET).

### Common connection problems

| Symptom | Possible cause |
| --- | --- |
| The site's certificate has expired | The site administrator did not renew it; the browser shows a warning |
| You are logged out right after logging in, or the cookie disappears | Check whether HTTP and HTTPS are being mixed |
| You cannot connect from another country or region | The TLS version or cipher suite may be too old |
| A “proxy” certificate appears on the company network | The company may be decrypting your HTTPS traffic (MITM proxy) |

### Corporate TLS inspection

Some companies install their own root certificate on a “security gateway” in the middle, then decrypt and inspect employees' HTTPS traffic. This is a legitimate form of **man in the middle**, but it means:

- The gateway can see your HTTPS content.
- If you see a company root certificate on a personal device, you should know who installed it.
- Be mindful of privacy.

:::tip[💡 Tip]
To quickly find out which TLS version and cipher suite a connection uses, open the browser developer tools → “Network” → click a request → “Security” tab.
:::

:::warning[⚠️ Common mistake]
“0-RTT saves time, so let's use 0-RTT for every request” — 0-RTT data can be replayed (resent) by an attacker. Do not use it for requests with side effects (such as “transfer money”) unless the server has replay protection.
:::

:::example[📝 Example 1: Why update keys?]
**Task**: TLS 1.3 allows a connection to request a key update. Why do this?

**Steps**:

1. The more data is encrypted with the same key, the greater the risk of analysis or leakage.
2. Updating the key limits the lifetime and the amount of data for any single key.
3. It also provides an extra layer of forward secrecy.

**Answer**: To limit how much data a single key handles and to maintain forward secrecy.
:::

:::example[📝 Example 2: Certificates from a company proxy]
**Task**: On your work computer you notice that the certificates of every HTTPS website are issued by the “company internal CA”. What could this mean? What are the privacy implications?

**Steps**:

1. It means the company may be using a TLS inspection gateway to decrypt employees' HTTPS traffic.
2. Employees' HTTPS content on the company network may be recorded.
3. Company computers are managed by the company anyway; but company root certificates should not be installed on personal devices.

**Answer**: The company may be performing TLS decryption and inspection; be mindful of privacy when browsing personal content on company devices.
:::

:::quiz[🧠 Quiz 7-3]
**1. Which type of encryption suite does TLS 1.3 use?**
- [x] AEAD (such as AES-GCM, ChaCha20-Poly1305)
- [ ] ECB
- [ ] Only RSA encryption

> Explanation: TLS 1.3 uses only AEAD suites, which provide authenticated encryption.

**2. What is the purpose of “Key Update”?**
- [x] To limit the amount of data a single key can encrypt while maintaining forward secrecy
- [ ] To make the user enter a new password
- [ ] To reapply for a certificate

> Explanation: Changing keys periodically reduces the exposure risk of any single key.

**3. What is the main risk of 0-RTT data?**
- [x] It may be replayed by an attacker
- [ ] It is not encrypted at all
- [ ] It is slower than 1-RTT

> Explanation: 0-RTT early data has no forward secrecy and can be replayed, so it is suitable for safe, idempotent requests.

**4. If every HTTPS certificate on the company network is issued by the company's internal CA, what does that most likely mean?**
- [x] The company is doing TLS traffic decryption and inspection
- [ ] All websites have switched to the company certificate
- [ ] The browser is broken

> Explanation: To decrypt HTTPS traffic, the company must install its own root certificate on employee devices and re-issue certificates.
:::

## 7-4 Common misconceptions and practice

### Misconception 1: A padlock means a good website

Many phishing sites obtain free certificates too. The padlock only means “the connection is encrypted” and “ownership of the domain has been verified”; **it does not mean the website's content is reliable**. To spot phishing, look at the URL, the content, and whether the site actively asks you to enter sensitive information.

### Misconception 2: HTTPS is slow

The modern TLS 1.3 handshake is short, and combined with session resumption, HTTP/2, and HTTP/3, HTTPS has very little impact on speed. On the contrary, without HTTPS, browsers show warnings and restrict certain features (such as Service Workers and the geolocation API).

### Misconception 3: Dismissing a certificate warning is fine

The browser's option to proceed anyway is an “escape hatch”; once you click it, the system no longer blocks a possible man in the middle. Do not proceed unless you have confirmed a known reason, such as an internal company site or an expired certificate.

### Practice: Checking your HTTPS configuration

| Item | Recommendation |
| --- | --- |
| TLS version | Enable only TLS 1.2 and 1.3 (disable 1.0/1.1) |
| Cipher suites | Use only AEAD suites (AES-GCM, ChaCha20) |
| Certificate | Issued by a trusted CA; remember to renew it |
| HSTS | Add the `Strict-Transport-Security` header to force the browser to use only HTTPS from then on |
| Redirect | Automatically 301 from HTTP to HTTPS |
| Certificate Transparency | You can monitor certificate issuance records for your own domains |

### What is HSTS?

**HSTS (HTTP Strict Transport Security)** lets a website tell the browser: “For this period, connect to this site over HTTPS only.” It prevents an attacker from first redirecting you to HTTP and then acting as a man in the middle. Going further, HSTS preload writes the domain into a built-in list in the browser.

:::tip[💡 Tip]
If you have your own website, you can use SSL Labs' online test tool (search for “SSL Labs test”) to check your configuration score. It will tell you whether your TLS version, certificate, cipher suites, and HSTS are set correctly.
:::

:::warning[⚠️ Common mistake]
“A website can have HTTP too, as long as the login page uses HTTPS” — if other pages still use HTTP, the session cookie may be stolen, and users may be redirected to a look-alike page. The right approach is HTTPS across the entire site.
:::

:::example[📝 Example 1: What does HSTS prevent?]
**Task**: A website has enabled HSTS. An attacker plans to redirect a user from HTTP to a fake site on the user's first connection. What happens to that plan?

**Steps**:

1. The user has connected to the site over HTTPS before, and the browser has remembered HSTS.
2. From then on, even if the user types `http://`, the browser automatically switches to `https://`.
3. The attacker cannot act as a man in the middle using plaintext HTTP.

**Answer**: HSTS makes the browser automatically turn HTTP into HTTPS, reducing downgrade attacks after the first visit; but the very first visit, to a site never connected to before, still needs caution.
:::

:::example[📝 Example 2: Checking a website's HTTPS configuration]
**Task**: A testing tool shows the following results for a website: TLS 1.0 is supported, RC4 is supported, the certificate expires in 3 days, and there is no HSTS. List three things that should be fixed.

**Steps**:

1. Disable TLS 1.0 and 1.1, keeping only TLS 1.2 and 1.3.
2. Disable insecure cipher suites (RC4, CBC, and so on), keeping only AEAD.
3. Renew the certificate immediately and add HSTS.

**Answer**: Update the TLS versions, remove weak suites, renew the certificate, and enable HSTS.
:::

:::quiz[🧠 Quiz 7-4]
**1. Which of the following is correct about the browser's padlock?**
- [x] It only means the connection is encrypted; it does not mean the website's content is trustworthy
- [ ] A padlock always means an official website
- [ ] A padlock means the website cannot be hacked

> Explanation: The padlock only means the TLS connection is encrypted and the certificate is valid; phishing sites can have certificates too.

**2. What does HSTS do?**
- [x] It requires the browser to use only HTTPS to connect to that site from then on
- [ ] It compresses the web page
- [ ] It prevents passwords from being remembered

> Explanation: HSTS is a security header returned by the server that makes the browser use HTTPS automatically and prevents downgrade attacks.

**3. Which of the following is a reason to still do HTTP→HTTPS redirects on an “HTTPS everywhere” site?**
- [x] So that users who type the address with HTTP are sent to the HTTPS version
- [ ] To make the site faster
- [ ] To display ads

> Explanation: A redirect brings people who typed http over to HTTPS, and combined with HSTS it is more complete.

**4. In which situation should insecure cipher suites be disabled?**
- [x] RC4 and TLS 1.0 are still enabled
- [ ] TLS 1.3 and AES-GCM are enabled
- [ ] ECDHE key exchange is used

> Explanation: Old TLS versions and weak suites (RC4, CBC) are no longer secure and should be disabled.
:::

:::try[🧪 Try it yourself]
Open the browser's developer tools (F12) → click “Network” → load a website → click any request → look at the “Security” tab and note the TLS version and cipher suite it uses. Then compare two or three other websites to see who is still using an old version of TLS.
:::

:::challenge[🔥 Challenge]
Suppose you are the administrator of a company website and need to move the whole site from HTTP to HTTPS. List at least 6 implementation steps (hints: obtain a certificate, redirects, HSTS, internal links, the Cookie Secure attribute, mixed content, automatic certificate renewal, monitoring).
:::

:::key[🔑 Key terms]
**TLS**: Transport Layer Security, a protocol that protects the confidentiality, integrity, and identity of network connections. **HTTPS**: HTTP over TLS. **Handshake**: the process of exchanging parameters and verifying identities when establishing a TLS connection. **ClientHello / ServerHello**: the first and second messages in the handshake. **CertificateVerify**: the message in which the server signs with its private key to prove its identity. **1-RTT / 0-RTT**: the number of handshake round trips; 0-RTT is used for reconnection. **Key Update**: changing the key during a connection. **HSTS**: a header that requires the browser to use only HTTPS. **SNI**: the field in the TLS handshake that indicates the domain name. **Mixed content**: the problem of an HTTPS page loading HTTP resources.
:::

:::exam[🏆 Chapter 7 exam]
**1. What does HTTPS mean?**
- [x] HTTP over TLS
- [ ] A compressed version of HTTP
- [ ] Sending web pages over FTP

> Explanation: HTTPS sends HTTP messages over a connection protected by TLS.

**2. What are the three main guarantees TLS provides?**
- [x] Confidentiality, integrity, authentication
- [ ] Compression, caching, courier delivery
- [ ] Antivirus, anti-fraud, anti-advertising

> Explanation: TLS achieves these three goals through symmetric encryption, authentication tags, and certificates.

**3. How many round trips does a TLS 1.3 handshake take?**
- [x] One round trip
- [ ] Two round trips
- [ ] Four round trips

> Explanation: TLS 1.3 shortens the handshake to 1-RTT (0-RTT can be used on reconnection).

**4. In TLS 1.3, what is the private key of the server certificate mainly used for?**
- [x] Signing the handshake details to prove that it holds the private key
- [ ] Encrypting all of the server's responses
- [ ] Looking up DNS records

> Explanation: The signature is sent in the CertificateVerify message, and the server proves its identity with it.

**5. Which of the following is a practice that TLS 1.3 has phased out?**
- [x] Static RSA key exchange
- [ ] ECDHE key exchange
- [ ] AES-GCM encryption

> Explanation: Static RSA has no forward secrecy and has been removed in TLS 1.3.

**6. After the connection is established, what does TLS 1.3 use to encrypt application data?**
- [x] AEAD suites (such as AES-GCM, ChaCha20-Poly1305)
- [ ] Plaintext
- [ ] Only RSA

> Explanation: TLS 1.3 uses only AEAD suites, which provide authenticated encryption.

**7. Which of the following is correct about 0-RTT?**
- [x] Early data may be replayed and is not suitable for requests with side effects
- [ ] It is completely safe and can be used for any request
- [ ] It is slower than 1-RTT

> Explanation: 0-RTT data lacks forward secrecy and may be replayed, so it should be used with caution.

**8. What does HSTS do?**
- [x] It requires the browser to connect to that site using only HTTPS from then on
- [ ] It caches the website's content
- [ ] It hides the server's IP address

> Explanation: HSTS prevents downgrade attacks and man-in-the-middle attacks over HTTP.

**9. What is the right attitude when you see a browser certificate warning?**
- [x] Find out the reason first; do not casually click “Proceed anyway”
- [ ] Close the browser immediately
- [ ] Ignore it, because certificates do not matter

> Explanation: A certificate warning may be a man-in-the-middle attack, or it may be a misconfigured website; either way, find out the reason first.

**10. Which of the following is most correct about the browser's padlock?**
- [x] It means the connection is encrypted and the certificate is valid, but it does not mean the website's content is trustworthy
- [ ] A padlock always means an official website
- [ ] A padlock means the website has no vulnerabilities

> Explanation: Phishing sites can obtain valid certificates too; whether to trust a site still depends on the URL and the site's content.
:::
