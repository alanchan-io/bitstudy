---
title: 'HTTPS, TLS, and Certificates'
order: 5
level: 3
minutes: 24
summary: 'Starting from the three risks of plaintext HTTP, explain how HTTPS uses TLS for confidentiality, integrity, and authentication; unpack the TLS handshake and key exchange; and learn digital certificates, trust chains, and how to diagnose common certificate errors.'
---

:::note[📌 Chapter Highlights]
HTTP sends requests and responses in plaintext—any router, café Wi-Fi, or proxy along the way can read or alter them. **HTTPS** places a **TLS** layer between HTTP and TCP, solving three goals at once: no eavesdropping, no tampering, and verifying who you're talking to. By the end of this chapter, you will know how symmetric and asymmetric encryption divide the work, what the TLS handshake negotiates, why browsers trust a certificate, and how to respond to certificate warnings.
:::

## 5-1 Why Encryption Matters

Remember from Chapter 4: HTTP messages are plain text. Typing passwords, credit cards, or private chats over public Wi-Fi on HTTP exposes them to three classic risks:

| Risk | Description | Possible Consequence |
| --- | --- | --- |
| Eavesdropping | Third party reads plaintext in transit | Leaked credentials, passwords, personal data |
| Tampering | Altering requests or responses mid-flight | Injected ads or redirects to malicious sites |
| Impersonation | Pretending to be the server you want | Fake sites stealing credentials and data |

HTTPS (Hypertext Transfer Protocol Secure) is not a completely new protocol—it is simply **"HTTP running over TLS"**: URLs start with `https://`, default port is 443, and a TLS handshake runs after TCP connects before any HTTP traffic is encrypted.

Security targets three properties known as the **CIA triad**:

- **Confidentiality**: Only communicating parties can read content → via **encryption**.
- **Integrity**: Content is unaltered in transit → via **MACs / hashes**.
- **Authentication**: Confirming the peer is truly the target site → via **digital certificates**.

TLS combines two encryption families, playing to each one's strengths:

| Type | Property | Pros | Cons | Role in TLS |
| --- | --- | --- | --- | --- |
| Symmetric | Same key encrypts and decrypts | Fast; great for bulk data | How to share the key safely? | Encrypts actual HTTP traffic |
| Asymmetric | Public key encrypts, private key decrypts | Public key can be shared openly | Slower computation | Authenticates and negotiates keys during handshake |

In one line: **use asymmetric crypto to safely agree on a symmetric key, then use that symmetric key to encrypt the rest of the conversation rapidly.**

:::tip[💡 Quick Tip]
Don't rely solely on the padlock icon: click it to inspect connection and certificate details, or run `curl -I https://example.com`. In DevTools, watch for "Mixed Content" warnings where an HTTPS page loads HTTP sub-resources—those can still be tampered with and should be upgraded.
:::

:::warning[⚠️ Common Mistakes]
Thinking "HTTPS means a site is safe and cannot be a scam." HTTPS only guarantees "encrypted transit and a certificate matching a domain"—phishing sites can easily obtain valid certificates too. Also, encryption protects the entire HTTP message (path, headers, body), not just passwords (though destination IP and some SNI info remain visible).
:::

:::example[📝 Example 1: Mapping Risks to Defenses]
**Question**: A user logs into a bank over HTTP on public Wi-Fi; an attacker reads the password and changes the transfer recipient. Identify which CIA property is violated and which HTTPS mechanism defends it.

**Steps**:

1. Reading plaintext credentials → violates Confidentiality → defended by symmetric encryption.
2. Altering the recipient → violates Integrity → defended by MAC / AEAD integrity checks.
3. Impersonating the bank → violates Authentication → defended by digital certificates and trust chains.

**Answer**: Confidentiality, Integrity, and Authentication—HTTPS defends all three simultaneously.
:::

:::example[📝 Example 2: Why Not Use Asymmetric Encryption for Everything?]
**Question**: Since asymmetric crypto needs no pre-shared secret, why doesn't TLS encrypt all HTTP data with it?

**Steps**:

1. Asymmetric math is far slower than symmetric crypto—too slow for continuous web traffic.
2. Symmetric crypto is fast, needing only a shared secret.
3. TLS negotiates a symmetric key asymmetrically during the handshake, then switches to symmetric crypto for bulk data.

**Answer**: Asymmetric crypto solves key delivery; symmetric crypto handles high-speed bulk encryption—a hybrid design balancing security and speed.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which layer does HTTPS primarily add compared to HTTP?**
- [x] TLS (Transport Layer Security)
- [ ] Extra DNS servers
- [ ] Faster TCP retransmission

> Explanation: HTTPS is "HTTP over TLS," placing encryption and verification between TCP and HTTP.

**2. In the CIA triad, "confirming you reached the real target site" is:**
- [x] Authentication
- [ ] Confidentiality
- [ ] Integrity

> Explanation: Authentication relies on certificates and trust chains; confidentiality on encryption; integrity on MACs.

**3. How do symmetric and asymmetric encryption divide labor in TLS?**
- [x] Asymmetric handles handshake key negotiation; symmetric encrypts bulk traffic
- [ ] Neither is used
- [ ] Symmetric verifies certificates; asymmetric encrypts webpages

> Explanation: The hybrid design combines safe key delivery with fast bulk encryption.
:::

## 5-2 TLS Handshake and Key Exchange

Once the TCP three-way handshake finishes, the client and server run a **TLS handshake** to negotiate version/cipher suite, authenticate the server, and derive shared session keys.

Modern **TLS 1.3** streamlines the flow dramatically:

| Step | Direction | Main Content |
| --- | --- | --- |
| 1 | Client → Server | `ClientHello`: supported TLS versions, cipher suites, key share, SNI |
| 2 | Server → Client | `ServerHello`: chosen version & suite, server key share, certificate, signature |
| 3 | Both | Derive identical session keys from key shares, verify certificate & signature, finish handshake |

Key concepts:

- **SNI (Server Name Indication)**: Declares the target domain inside `ClientHello` so virtual hosts on the same IP return the right certificate (mirroring HTTP's `Host`).
- **Key exchange (ECDHE)**: Both sides contribute ephemeral public keys via Elliptic-Curve Diffie-Hellman to derive a shared secret **that is never sent across the wire**.
- **Forward secrecy**: Because ephemeral keys are discarded after the session, leaking the server's long-term private key later cannot decrypt previously recorded traffic.
- **TLS 1.3 improvements**: Drops weak legacy ciphers, folds key exchange into the first two messages for 1-RTT initial handshakes, and supports 0-RTT resumption.

Once complete, HTTP traffic is encrypted and authenticated with AEAD ciphers (like AES-GCM or ChaCha20-Poly1305).

Inspect handshake info with `curl -v`:

```bash
curl -v https://example.com
```

Lines like `TLSv1.3` and `SSL connection using TLS_AES_256_GCM_SHA384` show the negotiated version and cipher suite.

:::tip[💡 Quick Tip]
For deeper TLS debugging, use `openssl s_client -connect example.com:443 -servername example.com` to inspect certificates, TLS version, and ciphers (`-servername` sets SNI for virtual hosts). Seeing TLS 1.2 instead of 1.3 may indicate an older client or middlebox rather than server limits.
:::

:::warning[⚠️ Common Mistakes]
Using "TLS" and "SSL" interchangeably as active standards. SSL is TLS's obsolete predecessor; current secure versions are TLS 1.2 and 1.3 (even though "SSL certificate" lingers in marketing). Also, the server's private key signs to prove identity—it does *not* directly encrypt all web traffic.
:::

:::example[📝 Example 1: Why TLS 1.3 Is Safer and Faster]
**Question**: Compare TLS 1.2 and TLS 1.3 on security and speed.

**Steps**:

1. Safer: TLS 1.3 removes RSA key transport, RC4, SHA-1, etc., mandating forward-secret key exchange (e.g., ECDHE) and AEAD ciphers.
2. Faster: Sends key shares inside `ClientHello`, cutting initial handshakes from 2-RTT to 1-RTT.
3. Resumed connections can even achieve 0-RTT.

**Answer**: TLS 1.3 simultaneously removes weak algorithms and merges round-trips, beating 1.2 on both security and latency.
:::

:::example[📝 Example 2: Meaning of Forward Secrecy]
**Question**: An attacker records encrypted traffic today; next year the site's long-term private key leaks. With ECDHE forward secrecy, can the attacker decrypt the old traffic?

**Steps**:

1. ECDHE generates ephemeral key pairs per session; session keys never cross the wire.
2. The long-term private key only signs during the handshake and cannot derive past session keys.
3. Ephemeral keys are wiped after the session ends.

**Answer**: No. Forward secrecy ensures a leaked long-term private key does not compromise historical traffic.
:::

:::quiz[🧠 Quiz 5-2]
**1. What does SNI in `ClientHello` provide?**
- [x] The domain name the client wants to connect to, so the server picks the right certificate
- [ ] The user's login password
- [ ] The server's private key

> Explanation: SNI enables virtual hosts on a single IP to return domain-specific certificates.

**2. What does "forward secrecy" guarantee?**
- [x] A future leak of the long-term private key cannot decrypt previously recorded traffic
- [ ] Packets will never be lost
- [ ] Browsers never need updates

> Explanation: Ephemeral per-session key exchanges prevent retroactive decryption from a leaked long-term key.

**3. Which is NOT a TLS 1.3 improvement over TLS 1.2?**
- [x] Re-enabling RC4 and SHA-1 for compatibility
- [ ] Removing weak legacy algorithms
- [ ] Reducing initial handshake to 1-RTT

> Explanation: TLS 1.3 drops weak algorithms and trims round-trips; it never revives deprecated ciphers.
:::

## 5-3 Digital Certificates and Trust Chains

During the TLS handshake, the server presents a **digital certificate**—its "website ID card"—binding a public key to a domain identity and vouched for by a trusted third party.

Main fields of an X.509 certificate:

| Field | Content | Purpose |
| --- | --- | --- |
| Subject | Site name / organization | Identifies who the certificate belongs to |
| Subject Alternative Name (SAN) | List of covered domains | Modern browsers match URLs against this |
| Issuer | Signing Certificate Authority (CA) | Shows who vouches for the certificate |
| Public Key | Server's public key | Used in handshake and verification |
| Validity | Start and expiration dates | Untrusted once expired |
| Signature | Issuer's digital signature | Verifies the certificate was not tampered with |

Why do browsers trust a certificate? Via a **chain of trust**:

1. OSes and browsers ship a built-in list of trusted **root CA** certificates from audited authorities.
2. Root CAs rarely sign site certs directly; they sign **intermediate CAs**, which sign the server's **leaf certificate**.
3. Validation walks `leaf → intermediate → root`, verifying each signature and validity period until reaching a root in the local trust store.

This keeps root private keys offline while intermediates handle daily signing; if an intermediate is compromised, it can be revoked without replacing the root.

**Certificate Transparency (CT)** logs newly issued certificates publicly so owners can detect unauthorized issuance, while automated CAs like **Let's Encrypt** issue free short-lived certs (90 days) via ACME.

:::tip[💡 Quick Tip]
Click the browser padlock → Certificate to view the trust chain, or run `openssl s_client -connect example.com:443 -showcerts`. If a server omits an intermediate certificate, browsers may fetch it automatically while CLI tools fail—causing "works in browser, fails in script."
:::

:::warning[⚠️ Common Mistakes]
Thinking Common Name (CN) is the primary URL check. Modern browsers require **SAN** matches; CN is kept only for legacy compatibility. Also, a self-signed certificate still encrypts—browsers warn because nobody trusted vouches for its identity.
:::

:::example[📝 Example 1: Following a Trust Chain]
**Question**: Visiting `shop.example.com` returns a leaf cert signed by "Example Intermediate CA," signed by "Global Root CA" (in the browser's trust store). How does validation succeed, and why doesn't the root sign the leaf directly?

**Steps**:

1. Check that leaf SAN covers `shop.example.com`, plus validity and revocation status.
2. Verify leaf signature with intermediate public key; verify intermediate signature with root public key.
3. Because every link is valid and anchors in a trusted root, trust holds.
4. Indirect signing keeps the root key offline for risk isolation and easier intermediate rotation.

**Answer**: Verified bottom-up (`leaf → intermediate → root`) to a built-in trust anchor; layered signing isolates risk and aids operations.
:::

:::example[📝 Example 2: SAN and Wildcard Certificates]
**Question**: Can a certificate with SAN `*.example.com` cover `shop.example.com`, `a.b.example.com`, and `example.com`?

**Steps**:

1. `*` matches only a **single** subdomain level, so `shop.example.com` passes.
2. `a.b.example.com` has two levels—no match.
3. Bare domain `example.com` is not matched by `*.example.com`; it must be listed separately.

**Answer**: Only `shop.example.com` matches; `a.b.example.com` and `example.com` must be explicitly added to SAN.
:::

:::quiz[🧠 Quiz 5-3]
**1. Which field do modern browsers primarily match against the URL?**
- [x] Subject Alternative Name (SAN)
- [ ] Serial number
- [ ] Server IP address

> Explanation: SAN is the current matching standard and supports multiple domains and wildcards.

**2. Where does trust-chain verification ultimately anchor?**
- [x] Built-in trusted root CAs in the OS/browser
- [ ] Any self-provided site certificate
- [ ] DNS A record

> Explanation: Signatures are verified up the chain until anchored in the local root trust store.

**3. Which statement about self-signed certificates is correct?**
- [x] They still encrypt, but trigger warnings due to lacking a trusted third-party endorsement
- [ ] They cannot encrypt anything
- [ ] They are always safer than CA-issued certs

> Explanation: Encryption works, but identity cannot be verified—unsuitable for public sites.
:::

## 5-4 Common Certificate Errors

When trust chains or domain checks fail, browsers halt the connection with warnings:

| Browser Error | Common Cause | Proper Fix |
| --- | --- | --- |
| `NET::ERR_CERT_DATE_INVALID` | Expired/not-yet-valid cert, or **wrong local clock** | Sync system time first; if truly expired, renew cert |
| `NET::ERR_CERT_COMMON_NAME_INVALID` | URL not in SAN, or hitting a domain cert via IP | Verify URL matches certificate SAN |
| `NET::ERR_CERT_AUTHORITY_INVALID` | Issuer not trusted (self-signed or private CA) | Install private root internally; use public CA for public sites |
| `NET::ERR_CERT_WEAK_SIGNATURE_ALGORITHM` | Weak signature like SHA-1 | Replace certificate |
| `NET::ERR_SSL_VERSION_OR_CIPHER_MISMATCH` | Incompatible TLS version or cipher | Update client/server; retire legacy TLS |

Two crucial reminders:

- **Wrong system clock** is an overlooked cause of `DATE_INVALID`: if your PC date is off by years, even valid certs appear expired or not yet valid.
- **Never blindly click through warnings**, especially on public Wi-Fi or banking pages—it could signal a man-in-the-middle attack. For internal testing, trust a private CA properly instead.

Additionally, **HSTS (HTTP Strict Transport Security)** lets servers instruct browsers via a header to always use HTTPS, preventing downgrade attacks even if a user types `http://`.

:::tip[💡 Quick Tip]
On certificate errors, check three things: ① System date/time; ② Cert details (SAN, issuer, validity); ③ Cross-test on another device or network. Single-device errors suggest local clock or trust-store issues; all-device errors indicate a server config problem.
:::

:::warning[⚠️ Common Mistakes]
Turning off verification in production code (e.g., `curl -k` or ignoring TLS errors). That disables authentication entirely, welcoming MITM attacks. Temporary bypasses are only for isolated debugging—fix the chain and SAN properly in production.
:::

:::example[📝 Example 1: False Expiration from Wrong Clock]
**Question**: Alex gets `NET::ERR_CERT_DATE_INVALID` on a major site while coworkers connect fine. Analyze cause and fix.

**Steps**:

1. Coworkers succeed, so the server cert is likely fine; issue points to Alex's device.
2. Checking Alex's date/time shows it is set two years in the past, making valid certs look "not yet valid."
3. Enabling automatic time sync resolves the warning.

**Answer**: Wrong local clocks break validity checks. Check whether the error is single-device before blaming the site.
:::

:::example[📝 Example 2: SAN Mismatch with Wildcards]
**Question**: A company installs a `*.company.com` cert on `shop.tw.company.com`, triggering `CERT_COMMON_NAME_INVALID`. Explain why and how to fix it.

**Steps**:

1. `*.company.com` covers only one subdomain level (e.g., `shop.company.com`).
2. `shop.tw.company.com` is two levels deep—outside wildcard scope.
3. Fix: reissue with `shop.tw.company.com` in SAN, or request `*.tw.company.com`.

**Answer**: Wildcards match a single level; deeper subdomains must be listed explicitly in SAN.
:::

:::quiz[🧠 Quiz 5-4]
**1. If only one PC gets `CERT_DATE_INVALID` on every HTTPS site, check what first?**
- [x] Whether that PC's system date and time are correct
- [ ] Website DNS records
- [ ] Network cable

> Explanation: A wrong local clock invalidates date checks across all certificates on that device alone.

**2. What is the best action when seeing a certificate warning?**
- [x] Diagnose the cause (clock, SAN, issuer) and trust a private CA if appropriate, instead of ignoring
- [ ] Always click "Proceed anyway"
- [ ] Disable TLS verification in production

> Explanation: Warnings can signal MITM attacks; diagnose and fix root causes instead of bypassing verification.

**3. What does HSTS primarily do?**
- [x] Tells browsers to always use HTTPS, preventing downgrades and initial-request hijacking
- [ ] Speeds up DNS resolution
- [ ] Auto-renews certificates

> Explanation: HSTS enforces HTTPS via headers and preload lists to block plaintext downgrades.
:::

:::try[🧪 Try It Out]
Click the padlock on a favorite site to view its SAN, issuer, validity, and root/intermediate chain. Then run `curl -vI https://example.com` to locate the TLS version and negotiated cipher. Finally, set your system clock back one day (remember to restore it!) and reload to witness `CERT_DATE_INVALID` firsthand.
:::

:::challenge[🔥 Challenge]
An internal employee-only system uses a private CA. Design a plan so employee browsers trust it without disabling verification or clicking through warnings—cover private key storage and cert validity. Then list what changes (CA, SAN, HSTS, auto-renewal) are needed if the system later goes public.
:::

:::key[🔑 Glossary Card]
**HTTPS**: Encrypted HTTP over TLS. **TLS (Transport Layer Security)**: Protocol providing confidentiality, integrity, and authentication (1.2 / 1.3). **SSL**: Obsolete predecessor of TLS. **CIA triad**: Confidentiality, Integrity, Authentication. **Symmetric crypto**: Shared key, fast. **Asymmetric crypto**: Public/private key pair for handshakes and signatures. **Session key**: Symmetric key negotiated during handshake for bulk traffic. **TLS handshake**: Negotiates version/cipher, verifies identity, derives session keys. **SNI**: ClientHello domain field selecting the right cert. **ECDHE**: Ephemeral key exchange providing forward secrecy. **Forward secrecy**: Past sessions stay safe even if long-term private key leaks. **Digital certificate (X.509)**: Binds public key to domain, signed by a CA. **CA (Certificate Authority)**: Trusted signer vouching for certificates. **SAN**: Domain list matched by modern browsers. **Trust chain**: `leaf → intermediate → root` verification. **Root certificate**: Built-in trust anchor. **Certificate Transparency (CT)**: Public issuance log. **HSTS**: Enforces HTTPS connections.
:::

:::exam[🏆 Chapter 5 Exam]
**1. What is HTTPS essentially?**
- [x] HTTP running over TLS, defaulting to TCP/443
- [ ] A protocol completely unrelated to HTTP
- [ ] Encrypting only passwords while leaving everything else plaintext

> Explanation: HTTPS inserts TLS between TCP and HTTP, encrypting entire HTTP messages and authenticating servers.

**2. Which mechanism guarantees integrity in TLS?**
- [x] MAC / AEAD checks verifying data was not tampered with
- [ ] Symmetric encryption alone
- [ ] DNS caching

> Explanation: Encryption gives confidentiality; MAC/AEAD gives integrity; certificates give authentication.

**3. What is the main role of asymmetric encryption in TLS?**
- [x] Authenticating identity and negotiating session keys during the handshake
- [ ] Directly encrypting all webpage bodies for speed
- [ ] Compressing HTTP headers

> Explanation: Asymmetric handles key delivery and signing; fast symmetric crypto encrypts bulk data.

**4. What is SNI used for in `ClientHello`?**
- [x] Declaring the target domain so the server picks the right certificate
- [ ] Sending the user's password
- [ ] Specifying the TCP port

> Explanation: SNI lets virtual hosts on one IP serve distinct certificates.

**5. What enables forward secrecy?**
- [x] Ephemeral per-session key exchanges (like ECDHE)
- [ ] Keeping private keys longer
- [ ] Reusing one fixed session key

> Explanation: Ephemeral keys prevent leaked long-term keys from decrypting historical traffic.

**6. Which certificate field do modern browsers check first for domain identity?**
- [x] Subject Alternative Name (SAN)
- [ ] Certificate file size
- [ ] Server MAC address

> Explanation: SAN lists covered domains and is the modern standard.

**7. What does a trust chain ultimately rely on?**
- [x] Built-in trusted root CAs in the OS/browser
- [ ] Self-signed site certificates
- [ ] Router MAC address

> Explanation: Verification walks `leaf → intermediate → root`, anchoring in the local root store.

**8. Which is true about a `*.example.com` wildcard certificate?**
- [x] Covers one subdomain level (e.g., `shop.example.com`), not the bare domain or deeper levels
- [ ] Covers all subdomain levels
- [ ] Covers only `example.com`

> Explanation: `*` matches one level; `example.com` and `a.b.example.com` must be listed explicitly in SAN.

**9. If only one PC gets `CERT_DATE_INVALID` on every HTTPS site, what is the likeliest cause?**
- [x] Wrong system clock on that PC
- [ ] All websites expired simultaneously
- [ ] DNS server outage

> Explanation: Local clock skew breaks validity checks across all certs; sync time to fix.

**10. Which statement about HSTS is correct?**
- [x] Instructs browsers to always connect via HTTPS, preventing downgrades
- [ ] Auto-renews certificates
- [ ] Allows bypassing certificate verification

> Explanation: HSTS enforces HTTPS via headers and preload lists to prevent plaintext downgrades.
:::
