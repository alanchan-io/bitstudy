---
title: 'Digital Signatures and Certificates'
order: 6
level: 2
minutes: 22
summary: 'A digital signature proves that “this data was signed by someone’s private key and has not been altered”; a certificate says “this is the website’s public key”. This chapter goes from how signatures work to PKI, CAs, certificate chains and revocation.'
---

:::note[📌 Key points of this chapter]
The previous chapter showed that hashing can prove content has not been altered, but it cannot prove who did it. A **digital signature** combines a “hash” with a “public key”: you sign with the private key and verify with the public key, which confirms the source and prevents the content from being tampered with. But how do you know whether this public key really belongs to the bank? That question is answered by **certificates** and **PKI (Public Key Infrastructure)**. This chapter takes apart, layer by layer, the world behind the padlock in your browser's address bar.
:::

## 6-1 How digital signatures work

A digital signature has three goals:

1. **Authentication of origin**: confirming who signed it.
2. **Integrity**: the content has not been altered since it was signed.
3. **Non-repudiation**: the signer cannot deny it later.

### Basic principle

In practice, you do not sign the whole file directly; you hash it first and then sign:

```text
1. 計算雜湊：  h = SHA-256(文件)
2. 用私鑰簽章： 簽章 = sign(私鑰, h)
3. 驗證：用公鑰驗證 sign(公鑰, 簽章) == h
```

Why hash first? Because public-key operations are slow while hashing is fast; and files can be large.

### The verification process

| Step | Signer | Verifier |
| --- | --- | --- |
| 1 | Compute the file's hash | Receive the file and the signature |
| 2 | Sign the hash with the private key | Verify the signature with the public key |
| 3 | Send the file together with the signature | Compare with the hash they computed |

If even one character of the file is changed:

- The hash the verifier computes will be different.
- The signature was made on the old hash, so verification fails.

### Common signature algorithms

| Algorithm | Type | Typical uses |
| --- | --- | --- |
| RSA-PSS | RSA | Certificates, legacy systems |
| ECDSA | Elliptic curve | TLS certificates |
| Ed25519 | Elliptic curve | SSH, software distribution, Signal |
| DSA | Discrete logarithm | Rarely used; being phased out |

:::tip[💡 Tip]
Signatures and encryption are easy to confuse. Remember this contrast: **encryption** lets only the recipient see the content; a **signature** lets everyone verify the source. A signature does not hide the content.
:::

:::warning[⚠️ Common mistake]
“The file isn't encrypted, so it's insecure” — not necessarily. The purpose of a signature is to prove origin and integrity, not to provide confidentiality. If you need both, use signing and encryption together (the order — sign first or encrypt first — matters).
:::

:::example[📝 Example 1: What does a signature protect?]
**Task**: Company A publishes a “security advisory” with a digital signature. An attacker changes “please update immediately” to “please do not update”, but does not have A's private key. Can the attacker make the signature still pass?

**Steps**:

1. The signature was made on the hash of the original advisory.
2. Once the attacker changes the wording, the hash is different.
3. They do not have A's private key, so they cannot sign the new hash.
4. When the verifier recomputes the hash, it will not match.

**Answer**: No. Verification fails, and the attacker's change is detected.
:::

:::example[📝 Example 2: Sign first or encrypt first?]
**Task**: You want to send a confidential file to a friend: only they should be able to see it, and they should be able to confirm that it came from you. What order should you use?

**Steps**:

1. Sign first: compute the hash of the file and sign it with your private key.
2. Then encrypt: encrypt the “file + signature” together with your friend's public key.
3. When your friend receives it, they first decrypt it with their private key, then verify the signature with your public key.

**Answer**: Sign first, then encrypt. This guarantees confidentiality and also lets the recipient verify the signature.
:::

:::quiz[🧠 Quiz 6-1]
**1. Which key is mainly used to sign a digital signature?**
- [x] The signer's private key
- [ ] The signer's public key
- [ ] The recipient's public key

> Explanation: A signature is produced with your own private key, and verified with the corresponding public key.

**2. Why is a document usually hashed before it is signed?**
- [x] Public-key operations are slow, so hashing first makes it faster
- [ ] Because hashing can encrypt the document
- [ ] Because hashing can generate keys

> Explanation: A signature only needs to operate on a fixed-length hash, which is both fast and secure.

**3. A digital signature** cannot **guarantee which of the following?**
- [x] The content will not be seen by others
- [ ] The source is the signer
- [ ] The content has not been altered

> Explanation: Confidentiality requires encryption; a signature only proves origin and integrity.

**4. Without the signer's private key, can an attacker modify a signed document?**
- [x] They can modify it, but verification will fail
- [ ] They can modify it and the signature remains valid
- [ ] They cannot touch the file at all

> Explanation: The attacker can change the file, but cannot produce a signature matching the new content, so verification will catch it.
:::

## 6-2 Signatures, MACs and non-repudiation

### The difference between signatures and HMAC

| Item | HMAC | Digital signature |
| --- | --- | --- |
| Key | A symmetric key shared by both parties | Sign with private key, verify with public key |
| Can a third party verify? | No (the verifier also has the key, so you cannot prove they didn't do it) | Yes (anyone can verify with the public key) |
| Non-repudiation | No (both parties have the key) | Yes |
| Speed | Fast | Slow |
| Common uses | API request signing | Software distribution, certificates, blockchains |

The key difference is **non-repudiation**:

- With HMAC, both A and B know the same key, so A can say: “That part wasn't mine; B computed it themselves.”
- With a digital signature, only A has the private key, and anyone with the public key can verify, so A can hardly deny it.

### Timestamps and proof of existence

A signature only proves “you signed this document”; it does not necessarily prove “when you signed it”. If you need proof of time, you can use:

- **Time Stamping Authority (TSA)**: signs “document hash + time”.
- **Blockchain timestamp**: writes the hash into a public ledger.
- **Trusted time source**: for example a notary or a government agency.

### Practical applications

- **Software distribution**: packages of Linux distributions, Windows drivers, developer signing of macOS apps.
- **SSH host keys**: servers prove their identity with signatures.
- **Electronic official documents / invoices**: signatures from certificates issued by the government.
- **Version control**: Git commits can be signed with GPG/SSH.

:::tip[💡 Tip]
When you download open-source software, look out for two things: the **SHA-256 digest** on the official website and the **signature file (.sig/.asc)**. The digest only lets you check that the content matches; the signature is what proves that “these two pieces really come from the official source”.
:::

:::warning[⚠️ Common mistake]
“If it's signed, it must be right” — a signature only proves “who signed it” and “whether the content has been altered”; it does not guarantee that the content is correct. A malicious signer can still sign false information.
:::

:::example[📝 Example 1: Who can verify?]
**Task**: A company signs its reports with HMAC and shares the key with all its shareholders. A shareholder says: “This report wasn't issued by the company; someone else forged it.” Can the company prove otherwise?

**Steps**:

1. HMAC requires a shared key, and the shareholders have the key too.
2. Therefore a shareholder can also compute the same HMAC, so there is no way to prove the company made it.
3. For non-repudiation, the company should use its private key to make a digital signature.

**Answer**: It cannot prove it. A shared key lets both sides produce the same signature; you need digital signatures to achieve non-repudiation.
:::

:::example[📝 Example 2: How do you obtain the signature and the public key?]
**Task**: You want to verify the signature on a letter, but your friend says his public key is on his blog. What should you do to confirm that it really is his public key?

**Steps**:

1. If you can confirm the public-key fingerprint with him in person, that is the safest option (for example face to face or by video).
2. If you only got it from the internet, check that the blog has not been compromised and that its certificate is valid.
3. A better way: go through a trusted certificate authority, or a trust channel established in advance.

**Answer**: Confirm the public key through a trusted channel; otherwise an attacker could put up a fake public key and forge signatures (see PKI in the next section).
:::

:::quiz[🧠 Quiz 6-2]
**1. What is the biggest difference between HMAC and digital signatures?**
- [x] Digital signatures can provide non-repudiation
- [ ] HMAC is slower
- [ ] Digital signatures do not need a key

> Explanation: HMAC's key is shared by both parties, so it cannot prove who made it; digital signatures use a private key, and anyone can verify with the public key.

**2. Which of the following can a digital signature guarantee?**
- [x] The signer holds the corresponding private key
- [ ] The content is definitely correct
- [ ] The content of the document will not leak

> Explanation: A signature only proves origin and integrity; it does not guarantee that the content is factually correct, nor does it provide confidentiality.

**3. To prove that “a document existed at a particular time”, what can you use?**
- [x] A signature from a Time Stamping Authority
- [ ] Putting the document on a cloud drive
- [ ] Changing the document's file name

> Explanation: A TSA signs “document hash + time”, providing proof of time.

**4. Which of the following is an application of digital signatures?**
- [x] Verifying the source of packages during operating system updates
- [ ] Compressing file size
- [ ] Hiding code

> Explanation: Software distribution signatures let users verify that a downloaded package really comes from the official source.
:::

## 6-3 Public Key Infrastructure (PKI) and X.509 certificates

We now know: sign with the private key, verify with the public key. But there is still a big question: **how do you know that a public key really belongs to a website?**

If an attacker puts a fake public key on a web page, your verification can still “succeed” — because the signature was made with the attacker's own private key. The system that solves this problem is called **PKI (Public Key Infrastructure)**.

### What is a certificate

A **digital certificate** is like an “ID card” for the internet. It contains:

- Subject: who this public key belongs to (for example `www.example.com`).
- Public key.
- Validity period (Not Before / Not After).
- Issuer: which CA issued it.
- Signature: the CA signs the whole certificate with its private key.

So a certificate means: **“The CA says this public key belongs to this website”**, backed by a signature.

### X.509 format

The most common certificate format is called **X.509** (itself a public standard). Common certificate file extensions: `.cer`, `.crt`, `.pem`, `.der`.

### Certificate Authority (CA)

A CA (Certificate Authority) plays the role of a “trusted third party”:

- It verifies the applicant's identity (different levels of CA verify to different degrees).
- It issues certificates with its own private key.
- Browsers and operating systems come with a built-in **list of trusted root certificates** (trust store).

### Types of certificates

| Type | Level of verification | Use |
| --- | --- | --- |
| DV (Domain Validation) | Only verifies control of the domain | Ordinary HTTPS websites |
| OV (Organization Validation) | Verifies company information | Business websites |
| EV (Extended Validation) | Stricter identity checks | Finance, government |
| Self-signed certificate | Signed by yourself | Development and testing, internal systems |

Self-signed certificates show a warning in browsers; they are fine for testing, but not for public websites.

:::tip[💡 Tip]
With `openssl` you can print the certificate of any public website and look at its fields:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -text
```

Look for Subject, Issuer, Not After and the Public-Key length.
:::

:::warning[⚠️ Common mistake]
“I'll just sign a certificate for my website myself — it's my own site anyway” — that does not work for public services. Browsers only trust CAs in their built-in root certificate list. To let visitors avoid warnings, you need a certificate from a CA (many are free now, such as Let's Encrypt).
:::

:::example[📝 Example 1: What is in a certificate?]
**Task**: A website certificate says Subject: `www.shop.example`, Issuer: `Example CA`, valid until 2026-01-01. What question does each piece of information answer?

**Steps**:

1. Subject answers “who this public key belongs to” → the website's domain.
2. Issuer answers “who issued this certificate” → Example CA.
3. The validity period answers “how long this guarantee lasts” → after it expires, the browser warns.

**Answer**: Subject is the subject, Issuer is the issuing CA, and the date fields are the validity period; the browser checks all three.
:::

:::example[📝 Example 2: How does the browser confirm a certificate is genuine?]
**Task**: You connect to `bank.example`, and the browser receives a certificate said to be issued by some CA. How does the browser know that this CA is trustworthy?

**Steps**:

1. The browser has a built-in list of trusted root certificates (maintained by the operating system or the browser vendor).
2. The browser verifies the certificate's signature with that CA's public key.
3. It then checks whether the certificate's subject matches the domain, whether it is within its validity period, and whether it has been revoked.

**Answer**: The CA is confirmed through the browser's built-in root store; the signature is then verified with the CA's public key, and finally the domain and dates are checked.
:::

:::quiz[🧠 Quiz 6-3]
**1. What is the main function of a digital certificate (X.509)?**
- [x] Binding a public key to an identity, guaranteed by a CA's signature
- [ ] Encrypting the articles on a website
- [ ] Speeding up page loading

> Explanation: A certificate binds a public key to a website's identity and establishes trust through the CA's signature.

**2. Which of the following is a common field of a certificate?**
- [x] Subject, Issuer and validity period
- [ ] The HTML title
- [ ] The website's traffic statistics

> Explanation: An X.509 certificate contains fields such as subject, issuer, validity period and public key.

**3. Why can't a public website use only its own self-signed certificate?**
- [x] Browsers do not trust self-signed certificates, so visitors see a security warning
- [ ] Self-signed certificates are trusted by everyone
- [ ] Self-signed certificates are too fast

> Explanation: Browsers only trust their built-in root CA list; a self-signed certificate is not on it, so they warn.

**4. Who is responsible for issuing certificates?**
- [x] A certificate authority (CA)
- [ ] Website visitors
- [ ] Domain name registrars (usually they do not issue directly)

> Explanation: The CA verifies applicants and issues certificates, signing with its own private key.
:::

## 6-4 Certificate chains, revocation and Certificate Transparency

### Certificate chain

Certificates are usually not issued directly by a “root CA”; they are layered:

```text
根 CA（Root CA）         → 內建在瀏覽器、作業系統
   └ 中間 CA（Intermediate CA） → 由根簽發，長期有效
        └ 網站憑證（Leaf）      → 由中間 CA 簽發
```

Verification goes up layer by layer until it reaches a trusted root certificate. Why use an intermediate CA? Because the root CA's private key is extremely valuable and must be kept offline in a very secure place; it cannot be used every day to sign websites.

### Certificate revocation

If a website's private key leaks, or the website no longer exists, the CA needs to invalidate its certificate as soon as possible. Common mechanisms:

| Mechanism | How it works | Characteristics |
| --- | --- | --- |
| CRL (Certificate Revocation List) | The CA periodically publishes a list of revoked certificates | Simple, but often not timely enough |
| OCSP (Online Certificate Status Protocol) | The browser queries the CA in real time | Real-time, but leaks browsing history |
| OCSP Stapling | The server obtains the status in advance and includes it | Faster and more private |
| Short-lived certificates | Certificates valid for only a few dozen days | Expire naturally, reducing the need for revocation |

The “short-lived certificates” promoted by free CAs such as Let's Encrypt are a recent trend (90 days or less).

### Certificate Transparency (CT)

Certificate Transparency (CT) requires CAs to publicly log the certificates they issue in auditable logs. The benefits are:

- If a CA mistakenly issues a certificate for your domain, you can find out.
- It is hard for an attacker to quietly obtain a fake certificate.

### Common certificate problems

| Situation | Message | Possible cause |
| --- | --- | --- |
| Certificate expired | `NET::ERR_CERT_DATE_INVALID` | The site forgot to renew it, or the local clock is wrong |
| Name mismatch | `NET::ERR_CERT_COMMON_NAME_INVALID` | Connecting to a different domain, or redirected to a malicious site |
| Untrusted issuer | `NET::ERR_CERT_AUTHORITY_INVALID` | A self-signed certificate, or a device intercepting the connection |
| Certificate revoked | `NET::ERR_CERT_REVOKED` | Revoked because the private key leaked |

:::tip[💡 Tip]
When you see “Your connection is not private”, **do not click “Proceed”** — especially on shopping, banking, or password-entry sites. This usually means there is a problem with the certificate: it could be a misconfiguration, or someone impersonating the website.
:::

:::warning[⚠️ Common mistake]
“If the browser shows a padlock, it's safe” — the padlock only means the connection is encrypted; phishing sites can obtain valid certificates too. You still need to look at the URL and the site's content.
:::

:::example[📝 Example 1: How do you judge a certificate error?]
**Task**: You connect to an internal company system `https://intranet.local` and the browser shows “This website's security certificate is not valid”. Is this an attack?

**Steps**:

1. First look at the date of the error: has the certificate expired? Did the system administrator forget to renew it?
2. Then look at the issuer: is it a self-signed certificate the company created itself (common for internal systems)?
3. If it is the company's self-signed certificate, that is a normal setup; you can ask the administrator to add the root certificate to the trust list.
4. If this error suddenly appears when you are on public Wi-Fi, you should strongly suspect a man-in-the-middle attack.

**Answer**: Not necessarily. Check whether it is “self-signed / expired” or “from an unknown issuer”; be extra careful about warnings on public networks.
:::

:::example[📝 Example 2: Why use Certificate Transparency?]
**Task**: A CA's systems are compromised and an attacker signs a certificate for your domain. How can Certificate Transparency help you detect this?

**Steps**:

1. CT requires all publicly trusted certificates to be written to public logs.
2. You can subscribe to a monitoring service for “who has requested certificates for my domain”.
3. When a certificate appears that you did not request, you receive a notification.

**Answer**: CT makes issuance publicly recorded so anyone can monitor it, and thus detect certificates of unknown origin.
:::

:::quiz[🧠 Quiz 6-4]
**1. In which direction is a certificate chain verified?**
- [x] From the website certificate up through intermediate CAs to a trusted root CA
- [ ] From the root CA down to all websites
- [ ] No verification is needed

> Explanation: The browser verifies from the website certificate all the way to a trusted root certificate, checking the signature at each level.

**2. Why do CAs use an intermediate CA to issue website certificates instead of using the root CA directly?**
- [x] The root CA's private key must be heavily protected and cannot be used frequently
- [ ] Intermediate CAs are cheaper
- [ ] The root CA cannot sign

> Explanation: Delegating issuance to an intermediate CA lets the root CA's private key be kept offline, reducing the risk of leakage.

**3. Which of the following is a certificate revocation mechanism?**
- [x] CRL and OCSP
- [ ] DNS and DHCP
- [ ] HTTP and FTP

> Explanation: CRL (revocation list) and OCSP (online status query) are both mechanisms for invalidating certificates early.

**4. What is the purpose of Certificate Transparency?**
- [x] Making all issued certificates publicly searchable, so anomalies can be found
- [ ] Making certificates renew automatically
- [ ] Making web pages load faster

> Explanation: CT logs certificates in public logs, making erroneous or malicious issuance detectable.
:::

:::try[🧪 Try it]
In your browser, click the padlock to the left of the address bar → “Connection is secure” → “Certificate is valid”, and look at the Subject, Issuer, validity period and public-key algorithm. Then open a terminal and use `openssl s_client` (macOS/Linux) or PowerShell's `Invoke-WebRequest` to view the certificate of the same website.
:::

:::challenge[🔥 Challenge]
Imagine an internal system with 50 servers that need HTTPS, but you do not want every system administrator to have access to the root CA's private key. Design a certificate architecture that uses an “intermediate CA”: explain where the root CA is kept, who manages it, how intermediate CAs are created and revoked, and what to do if an intermediate CA's private key leaks.
:::

:::key[🔑 Glossary]
**Digital signature**: signing a document's hash with a private key so that anyone can verify the source and integrity with the public key. **Non-repudiation**: the signer cannot deny it later. **RSA-PSS / ECDSA / Ed25519**: common digital signature algorithms. **Time Stamping Authority (TSA)**: a third party that provides proof of time. **PKI**: Public Key Infrastructure, the system for managing certificates and keys. **X.509 certificate**: contains the subject, public key, validity period, issuer and signature. **CA**: certificate authority; issues and vouches for certificates. **Self-signed certificate**: a certificate you issued yourself; browsers do not trust it by default. **Certificate chain**: the verification path from a website certificate to a root CA. **CRL / OCSP**: certificate revocation mechanisms. **Certificate Transparency (CT)**: publicly logging issued certificates for auditing.
:::

:::exam[🏆 Chapter test: Chapter 6]
**1. Which key is mainly used to generate a digital signature?**
- [x] The signer's private key
- [ ] The signer's public key
- [ ] The verifier's private key

> Explanation: A signature is generated with the signer's private key, and verified with their public key.

**2. Which of the following can a digital signature not guarantee?**
- [x] The content will not leak
- [ ] The source is the signer
- [ ] The content has not been modified

> Explanation: Confidentiality requires encryption; a signature only guarantees origin and integrity.

**3. Why is a document usually hashed before it is signed?**
- [x] Public-key operations are slow, so signing a fixed-length hash is more efficient
- [ ] Hashing can encrypt the document
- [ ] Hashing can generate keys

> Explanation: Hashing before signing reduces the computational load and also works for large files.

**4. What is the main difference between HMAC and digital signatures?**
- [x] Digital signatures provide non-repudiation; HMAC does not
- [ ] HMAC is slower than digital signatures
- [ ] Digital signatures do not need a public key

> Explanation: HMAC's shared key lets both sides produce the same tag, so it cannot prove who made it; digital signatures use a private key, so they can.

**5. Which of the following is NOT a main field of an X.509 certificate?**
- [x] The website's traffic statistics
- [ ] Subject
- [ ] Issuer

> Explanation: A certificate contains fields such as subject, issuer, validity period, public key and signature; it does not contain traffic statistics.

**6. How does a browser know that a CA is trustworthy?**
- [x] A built-in list of trusted root certificates
- [ ] The user types it in on every connection
- [ ] The server tells the browser

> Explanation: Browsers and operating systems come with built-in trusted root certificates, which provide the starting point of trust.

**7. Why use an intermediate CA to issue website certificates?**
- [x] To protect the root CA's private key and reduce the risk of it leaking
- [ ] Certificates from an intermediate CA are cheaper
- [ ] The root CA cannot sign

> Explanation: The layered design lets the root CA's private key be kept offline and used rarely.

**8. Which of the following is NOT a certificate revocation or invalidation mechanism?**
- [x] Cookie
- [ ] CRL
- [ ] OCSP

> Explanation: Cookies have nothing to do with certificate management; CRL, OCSP and short-lived certificates are all useful mechanisms.

**9. When a browser shows “This connection is not private”, what is the least advisable thing to do?**
- [x] Click “Proceed” and enter your password
- [ ] First check the certificate details and the cause of the error
- [ ] Check again using mobile data

> Explanation: A certificate warning may be a man-in-the-middle attack; entering your username and password is very risky, so investigate first.

**10. What is the purpose of Certificate Transparency (CT)?**
- [x] Publicly issued certificates are recorded, so unauthorised issuance can be discovered
- [ ] To make web encryption faster
- [ ] To make CAs free

> Explanation: CT logs certificates in auditable logs so that anomalous issuance can be detected.
:::
