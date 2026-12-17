---
title: 'Public-Key Cryptography: RSA and Elliptic Curves'
order: 4
level: 2
minutes: 24
summary: 'Can you communicate securely without exchanging a key first? This chapter explains how public and private keys divide the work, walks you through the intuition behind RSA, elliptic curve cryptography (ECC), and why modern systems all use hybrid encryption.'
---

:::note[📌 Chapter overview]
Diffie–Hellman in the previous chapter solved "agreeing on a key," but not "how do you confirm who the other person is?" Public-key cryptography uses **a pair of keys** to handle both problems at once: the public key is given to anyone, while the private key stays with you alone. This chapter covers its two uses (encryption and signatures), the mathematical intuition behind **RSA**, **elliptic curve cryptography (ECC)**, and why real-world systems always rely on "hybrid encryption."
:::

## 4-1 The Idea of Public Keys

Imagine a lock with two keyholes: **anyone can lock something in with the key on the left, but only the key on the right can open it.** Make the left key public to the whole world and keep the right key in your pocket — that is the core of public-key cryptography.

### One Pair of Keys, Two Uses

| Use | Which key to use | Which key to verify／decrypt with | Purpose |
| --- | --- | --- | --- |
| Encryption | The recipient's **public key** | The recipient's **private key** | Keep the contents private |
| Digital signature | Your own **private key** | Your own **public key** | Prove it is really you and the content was not altered |

These two uses are often confused. Remember this rule of thumb: **"Encrypt with someone else's public key; sign with your own private key."**

### Public-Key vs. Symmetric Keys

| Item | Symmetric encryption | Public-key cryptography |
| --- | --- | --- |
| Number of keys | The two parties share one key | Each person has a pair (public key + private key) |
| Speed | Fast | Slow (usually hundreds to thousands of times slower) |
| Good for | Large amounts of data | Key exchange, signatures, authentication |
| Key distribution | Difficult (a shared secret is needed first) | The public key can be published |
| Forward secrecy | Depends on how keys are generated | Depends on the protocol (e.g. DHE) |

:::tip[💡 Tip]
A public key can go on a website or in an email signature block; it does not matter if lots of people copy it. **A private key must never leak.** So your old computers, backup files, and code repositories are all high-risk places for private key leaks.
:::

:::warning[⚠️ Common mistake]
"Public-key cryptography solves everything" — wrong. It is slow and cannot directly encrypt large files; in practice it is a tool for "establishing trust and exchanging keys," while large amounts of data still go to symmetric encryption.
:::

:::example[📝 Example 1: Which key should we use?]
**Question**: Amy wants to send a letter that only Ben can read, and she wants Ben to be sure it really came from her. Which keys should she use?

**Steps**:

1. "Only Ben can read it" → encrypt the content with **Ben's public key**.
2. "Ben can trust that Amy wrote it" → sign with **Amy's private key**.
3. In practice you usually first hash the content and sign that digest, then use Ben's public key to encrypt the transmission key and the signature.

**Answer**: Encrypt with Ben's public key and sign with Amy's private key.
:::

:::example[📝 Example 2: Which is not a good use of public keys?]
**Question**: Which of the following is least suitable for direct use of public-key cryptography? ① Exchanging keys during a TLS handshake ② Encrypting a 2 GB video ③ Creating a signature for a program installer.

**Steps**:

1. ① Key exchange → suitable (e.g. ECDHE).
2. ② Large amounts of data → not suitable, because it is too slow; use symmetric encryption.
3. ③ Signing a file → suitable; in practice you sign the file's hash value.

**Answer**: ② is the least suitable.
:::

:::quiz[🧠 Quiz 4-1]
**1. To send a message that "only the recipient can read," which key should you encrypt with?**
- [x] The recipient's public key
- [ ] The recipient's private key
- [ ] Your own private key

> Explanation: Encryption uses the recipient's public key, so only the recipient holding the matching private key can open it.

**2. To let others confirm that "this document really came from you," which key should you use?**
- [x] Your own private key
- [ ] Your own public key
- [ ] The other person's public key

> Explanation: A signature uses the signer's private key, and verification uses their public key.

**3. Which of the following is a drawback of public-key cryptography?**
- [x] It is slow and unsuitable for large amounts of data
- [ ] Public keys cannot be made public
- [ ] It cannot be used for signatures

> Explanation: Public-key operations are costly, so large amounts of data are usually left to symmetric encryption.

**4. Why can the public key be published but the private key cannot?**
- [x] As long as the private key has not leaked, attackers cannot decrypt or forge signatures
- [ ] Because the public key contains no information
- [ ] Because a public key can only be used once

> Explanation: The public key is designed to be public; security comes from the private key being held only by you.
:::

## 4-2 The Intuition and Steps of RSA

**RSA** (proposed by Rivest, Shamir and Adleman in 1977) is the best-known public-key algorithm. Its security rests on the difficulty of factoring large integers into prime factors.

### Key Generation

1. Pick two very large random primes `p` and `q`.
2. Compute `n = p × q` and `φ(n) = (p − 1)(q − 1)`.
3. Choose a small integer `e`, for example `65537` (it must be coprime to φ(n)).
4. Compute the private exponent `d` such that `e × d ≡ 1 (mod φ(n))`.
5. The public key is `(n, e)` and the private key is `d` (in practice you also keep information about `p` and `q`).

### Encryption and Decryption

- Encrypt: `C = M^e mod n`
- Decrypt: `M = C^d mod n`

### A Small-Number Demonstration

So that we can calculate by hand, we use very small primes:

```text
p = 61, q = 53
n = 61 × 53 = 3233
φ(n) = 60 × 52 = 3120
e = 17
d = 2753    （因為 17 × 2753 ≡ 1 mod 3120）

公鑰 = (n=3233, e=17)
私鑰 = d=2753
```

Encrypt the plaintext `M = 65`:

```text
C = 65^17 mod 3233 = 2790
```

Decrypt:

```text
M = 2790^2753 mod 3233 = 65
```

### Why Is It Hard to Break?

The attacker knows `n` and `e`. To work out the private key `d`, they must first factor `n` into `p` and `q`, because `φ(n)` requires `(p − 1)(q − 1)`. If `n` is a 2048-bit number, factoring it takes far more time than current computers can manage.

### Practical Cautions

- Real RSA keys are 2048–4096 bits long; 1024 bits is no longer secure.
- For encryption use **OAEP padding** (which prevents certain kinds of attacks); for signatures, **PSS** is recommended.
- "Using raw RSA as the encryption formula straight from the textbook" is insecure (it is vulnerable to constructive attacks).

:::tip[💡 Tip]
RSA encryption and signing are "the same operation done with different keys": encryption uses the public key and decryption the private key; signing operates with the private key and verification with the public key. This symmetry comes from the properties of modular exponentiation.
:::

:::warning[⚠️ Common mistake]
"`e = 3` is faster for RSA, so let's just use 3" — a small e can make encryption insecure in some cases (for example, without proper padding you can take the cube root). In practice use `e = 65537` with standard padding.
:::

:::example[📝 Example 1: Working through small-number RSA]
**Question**: Following the example above, the plaintext is `M = 72` and the public key is `(n = 3233, e = 17)`. Compute the ciphertext and verify decryption with the private key `d = 2753`.

**Steps**:

1. Encrypt: `C = 72^17 mod 3233`.
2. Compute by repeated squaring and multiplication to get `C = 3000`.
3. Decrypt: `3000^2753 mod 3233 = 72`.

**Answer**: The ciphertext is 3000, and decrypting it gives back 72.
:::

:::example[📝 Example 2: Why factor n?]
**Question**: An attacker already knows the public key `(n = 3233, e = 17)` and wants to compute the private key `d`. What must they know first? How hard is this problem in the real world?

**Steps**:

1. `d` is the inverse of `e` modulo φ(n).
2. To know φ(n) = (p − 1)(q − 1), you must first know the prime factors p and q of n.
3. The small number 3233 can be factored at a glance into 61 × 53; but a 2048-bit n cannot be factored in any reasonable time.

**Answer**: You must first factor `n`. That is easy for small numbers, but real RSA keys are hard to factor — that is the basis of RSA's security.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which hard problem does RSA's security mainly rest on?**
- [x] Factoring large integers into primes
- [ ] The discrete logarithm problem
- [ ] The sorting problem

> Explanation: RSA's security is based on how hard it is to factor n into two large primes p and q.

**2. In the small-number demonstration, which two primes multiply to give `n = 3233`?**
- [x] 61 × 53
- [ ] 31 × 103
- [ ] 23 × 141

> Explanation: Both 61 and 53 are prime, and their product is 3233.

**3. Which two numbers make up an RSA public key?**
- [x] n and e
- [ ] p and q
- [ ] d and φ(n)

> Explanation: The public key is (n, e); the private key is d (and in practice p, q and so on are kept too).

**4. Which statement about RSA padding is correct?**
- [x] Encryption needs standard padding such as OAEP; you cannot use the plain RSA formula directly
- [ ] Padding is only there to make the ciphertext look nice
- [ ] It is secure without padding too

> Explanation: RSA without proper padding is vulnerable to constructive attacks; in practice OAEP (encryption) and PSS (signatures) are used.
:::

## 4-3 Elliptic Curve Cryptography (ECC)

**Elliptic curve cryptography (Elliptic Curve Cryptography, ECC)** is another family of public-key cryptography, and it is now mainstream. It performs operations on "points" on an elliptic curve rather than on modular exponentiation of large numbers.

### Why Use ECC?

| Security level | RSA key length | ECC key length |
| --- | --- | --- |
| About 128-bit security | 3072 bits | 256 bits |
| About 192-bit security | 7680 bits | 384 bits |

ECC keys are shorter, the arithmetic is faster, and they use less bandwidth, which makes them well suited to phones, IoT and TLS handshakes.

### What an Elliptic Curve Looks Like

An elliptic curve is the curve drawn by an equation of the following form:

```text
y² = x³ + ax + b
```

Cryptographers choose a "base point G" on it and define "point addition":

- Adding two points gives another point on the curve.
- Adding the same point k times is written `k × G`.
- Given the result of `k × G`, working backwards to k is called the **elliptic curve discrete logarithm problem (ECDLP)**; there is currently no efficient solution.

### Common ECC Algorithms

| Use | Algorithm | Notes |
| --- | --- | --- |
| Key exchange | ECDH, X25519 | The two sides agree on a shared key |
| Signatures | ECDSA, Ed25519 | Digital signatures |
| Common curves | P-256, Curve25519 | Parameters strictly verified |

**Ed25519** and **X25519** (which use the Curve25519 curve) are popular because they are simple to implement, fast and constant-time, and they are used in many systems such as SSH, TLS, Signal and WireGuard.

:::tip[💡 Tip]
Don't be scared of "ECC," "ECDH," "Ed25519" or "X25519" — they are all members of the elliptic curve family: ECDH／X25519 handle key exchange, and ECDSA／Ed25519 handle signatures.
:::

:::warning[⚠️ Common mistake]
It is not safe to just pick any elliptic curve you like. The parameters of many standard curves have been strictly tested; parameters chosen at random may contain "back doors" or weaknesses.
:::

:::example[📝 Example 1: How to choose key lengths?]
**Question**: A company is choosing keys for a new mobile app. A developer asks, "Which is better, RSA 3072 or ECC 256?" Compare the trade-offs between the two.

**Steps**:

1. In security, RSA 3072 and ECC 256 are roughly equal (about 128-bit security).
2. ECC keys are shorter and faster, which is friendlier to phones.
3. RSA has better compatibility, and some older systems still use it.

**Answer**: New systems usually choose ECC (for example Ed25519 signatures and X25519 key exchange); RSA 3072 is also acceptable but slower and with larger keys.
:::

:::example[📝 Example 2: Are these two the same thing?]
**Question**: Which of the following statements is correct? ① ECDH is used for key exchange ② Ed25519 is used for signatures ③ X25519 is a kind of symmetric encryption.

**Steps**:

1. ECDH is elliptic curve Diffie–Hellman → it really is key exchange.
2. Ed25519 is an elliptic curve signature algorithm → it is used for signatures.
3. X25519 is key exchange on Curve25519 → it is not symmetric encryption.

**Answer**: ①② are correct, ③ is wrong.
:::

:::quiz[🧠 Quiz 4-3]
**1. Compared with RSA, what is the main advantage of ECC?**
- [x] Shorter keys and faster operations at the same security level
- [ ] It needs no keys
- [ ] It can replace hash functions

> Explanation: ECC reaches the same security strength as RSA with shorter keys and performs better too.

**2. Which of the following pairs is correct?**
- [x] Ed25519 — digital signatures
- [ ] X25519 — symmetric encryption
- [ ] ECDH — cryptographic hashing

> Explanation: Ed25519 is for signatures; X25519 and ECDH are for key exchange; hashing is a different kind of tool.

**3. Which problem does elliptic curve cryptography's security rest on?**
- [x] The elliptic curve discrete logarithm problem
- [ ] Factoring large integers into primes
- [ ] The travelling salesman problem

> Explanation: ECC's security is based on the discrete logarithm problem on elliptic curves, for which there is currently no efficient solution.

**4. Why is it not recommended to design the parameters of an elliptic curve yourself?**
- [x] The parameters may hide weaknesses or back doors, and are unsafe without testing
- [ ] Because mathematics does not allow it
- [ ] Because there is only one curve

> Explanation: Curve parameters need strict verification (for example Curve25519, P-256); with self-chosen parameters you cannot be sure of security.
:::

## 4-4 Hybrid Encryption in Practice

Earlier chapters mentioned "hybrid encryption." Now let's explain it clearly.

### Why Not Encrypt Large Data Directly with Public-Key Cryptography?

1. **Speed**: RSA operations are hundreds to thousands of times slower than AES.
2. **Size limit**: The length of data RSA can encrypt cannot exceed the key length (for example, 2048 bits can only encrypt about 245 bytes of data).
3. **Security**: Symmetric authenticated encryption (AES-GCM, ChaCha20-Poly1305) is more efficient and simpler for large amounts of data.

### The Hybrid Encryption Process

```text
1. 產生隨機的對稱金鑰（會議金鑰）
2. 用公開金鑰（或 ECDHE）把會議金鑰送給對方
3. 之後所有資料都用會議金鑰做對稱式加密
4. 結束後把會議金鑰丟掉
```

Take TLS 1.3 as an example: key exchange uses ECDHE, the server signs with its certificate (public key) to prove its identity, and data is encrypted with AES-GCM or ChaCha20-Poly1305.

### Key Lengths and Security Levels

| Algorithm | Recommended key length | Approximate security level |
| --- | --- | --- |
| RSA | 2048–4096 bits | 112–128 bits |
| ECC (Ed25519／X25519) | 256 bits | About 128 bits |
| AES | 128–256 bits | 128–256 bits |
| Symmetric key exchange | 256 bits | About 128 bits |

### A Note on Post-Quantum Cryptography

In 2015 the U.S. NIST began a selection process for "post-quantum" public-key algorithms, because future large-scale quantum computers might break RSA and ECC with Shor's algorithm. In the coming years, systems will gradually move to new standards (for example ML-KEM and ML-DSA). Chapter 10 will look at this topic in more depth.

:::tip[💡 Tip]
When designing a system, don't "invent your own encryption process." Use a standard protocol (TLS 1.3, Signal Protocol, WireGuard) or the "hybrid encryption" interface provided by a library, and let it choose the key lengths and padding for you.
:::

:::warning[⚠️ Common mistake]
"Public-key cryptography can replace symmetric encryption" — no. The two work together: public keys handle "trust and keys," symmetric encryption handles "large amounts of data." Without either one, modern secure communication is impossible.
:::

:::example[📝 Example 1: Protect a file with hybrid encryption]
**Question**: You are designing a feature that lets users upload an encrypted file for a friend. Write out the process using hybrid encryption.

**Steps**:

1. Randomly generate a symmetric key (for example a 256-bit AES key).
2. Encrypt the file contents with AES-GCM.
3. Encrypt that symmetric key with the friend's public key.
4. Give the friend the encrypted file together with the encrypted key; the friend uses their private key to unwrap the key, then decrypts the file.

**Answer**: This is hybrid encryption — "symmetric encryption for the content plus asymmetric encryption for the key."
:::

:::example[📝 Example 2: How much data can RSA encrypt?]
**Question**: A system uses RSA-2048 to directly encrypt a 1 MB document. What problems might it run into?

**Steps**:

1. The plaintext length RSA-2048 can directly encrypt is limited (about 190 bytes including padding).
2. 1 MB is far beyond the limit, so it would have to be split into many blocks, which is very slow.
3. The right approach is to encrypt the 1 MB document with symmetric encryption, then use RSA only to encrypt that symmetric key.

**Answer**: Directly encrypting 1 MB does not work; use hybrid encryption instead.
:::

:::quiz[🧠 Quiz 4-4]
**1. What is the basic process of hybrid encryption?**
- [x] Protect a symmetric key with a public key, then encrypt the data with the symmetric key
- [ ] Encrypt all data with RSA alone
- [ ] Encrypt with AES alone, with no key exchange

> Explanation: Hybrid encryption uses a public key to deliver a symmetric key, and then encrypts large amounts of data symmetrically.

**2. Why not encrypt large files directly with RSA?**
- [x] RSA is slow and the data length it can encrypt is limited
- [ ] RSA is insecure
- [ ] RSA cannot decrypt

> Explanation: RSA operations are costly and the plaintext length is limited by the key length, so it is only suited to encrypting keys or small amounts of data.

**3. Which "key length — security level" pair is more accurate?**
- [x] RSA 3072 bits and ECC 256 bits are roughly equivalent
- [ ] RSA 2048 bits and AES 128 bits are equivalent
- [ ] RSA 256 bits and ECC 256 bits are equivalent

> Explanation: NIST recommends RSA 3072 and ECC 256 to correspond to about 128-bit security.

**4. Why might RSA and ECC be threatened by quantum computers in the future?**
- [x] Quantum computers can run Shor's algorithm, breaking integer factoring and discrete logarithms
- [ ] Quantum computers directly peek at the keys
- [ ] Quantum computers make keys longer

> Explanation: Shor's algorithm can efficiently solve integer factoring and discrete logarithms on a quantum computer, which is why NIST is pushing post-quantum standards.
:::

:::try[🧪 Try it yourself]
Use Python's built-in functions to work through small-number RSA once: take `p = 61`, `q = 53`, `e = 17`, and `n = p*q`. Encrypt `m = 65` with `pow(m, e, n)`, then compute `d` and decrypt with `pow(c, d, n)` to confirm you get 65 back. (Hint: `d = pow(e, -1, (p-1)*(q-1))`)
:::

:::challenge[🔥 Challenge]
Suppose you are the security consultant for a team. The team wants to design key exchange for a mobile app connecting to a server, and someone suggests "let's just use RSA-1024, it's simple." Write a reply explaining at least three things that should be changed (hints: key length, forward secrecy, authentication, standard protocols).
:::

:::key[🔑 Glossary]
**Public-key cryptography**: Cryptography that uses a pair of keys, a public key and a private key. **Public key**: A key that can be given to anyone. **Private key**: A key that must be kept secret. **RSA**: A public-key algorithm based on the difficulty of prime factorization. **OAEP／PSS**: Standard padding schemes for RSA. **Elliptic curve cryptography (ECC)**: Public-key cryptography based on the discrete logarithm problem on elliptic curves. **ECDH／X25519**: Elliptic curve key exchange. **Ed25519**: An elliptic curve signature algorithm. **Hybrid encryption**: Protecting a symmetric key with a public key, then encrypting large amounts of data with the symmetric key. **Shor's algorithm**: An algorithm that, in theory, can break RSA and ECC on a quantum computer.
:::

:::exam[🏆 Chapter 4 Exam]
**1. To make a message readable only by the recipient, which key should you encrypt with?**
- [x] The recipient's public key
- [ ] The recipient's private key
- [ ] Your own public key

> Explanation: Encrypt with the recipient's public key, and only the person who holds the matching private key can decrypt it.

**2. To let others verify that you signed a document, which key should you sign with?**
- [x] Your own private key
- [ ] Your own public key
- [ ] The other person's private key

> Explanation: A signature is produced with the signer's private key, and verification uses their public key.

**3. Which hard problem does RSA's security rest on?**
- [x] Factoring large integers into primes
- [ ] Elliptic curve discrete logarithms
- [ ] Graph colouring

> Explanation: RSA relies on the computational difficulty of factoring the large integer n = p × q.

**4. In the small-number RSA demonstration, what is the public key?**
- [x] (n = 3233, e = 17)
- [ ] (p = 61, q = 53)
- [ ] d = 2753

> Explanation: The public key is (n, e); p, q and d are all secret information.

**5. Which of the following is an advantage of ECC?**
- [x] Shorter key lengths at the same security level
- [ ] It needs no secure random numbers
- [ ] It can replace hash functions

> Explanation: ECC achieves high security strength with short keys, which suits devices with limited resources.

**6. What is Ed25519 used for?**
- [x] Digital signatures
- [ ] Symmetric encryption
- [ ] Data compression

> Explanation: Ed25519 is a signature algorithm built on Curve25519.

**7. Why is hybrid encryption used in practice?**
- [x] Asymmetric cryptography exchanges keys and symmetric cryptography encrypts large data, balancing security and efficiency
- [ ] Because asymmetric cryptography has been broken
- [ ] Because symmetric cryptography needs no keys

> Explanation: Hybrid encryption is the standard design of today's security protocols.

**8. What problem do you run into when encrypting a 1 MB file directly with RSA-2048?**
- [x] The data exceeds the length limit, so it must be split and is extremely slow
- [ ] There is no problem at all
- [ ] The file gets smaller after encryption

> Explanation: RSA can only encrypt plaintext of limited length; large amounts of data should be left to symmetric encryption.

**9. Which of the following about RSA padding is correct?**
- [x] Using OAEP can prevent certain constructive attacks
- [ ] Padding makes security worse
- [ ] Padding is only needed for signatures

> Explanation: Correct padding (OAEP for encryption, PSS for signatures) is essential for using RSA securely.

**10. Why are quantum computers thought to threaten RSA and ECC?**
- [x] Shor's algorithm can efficiently solve integer factoring and discrete logarithms on a quantum computer
- [ ] Quantum computers can guess private keys
- [ ] Quantum computers steal public keys

> Explanation: Shor's algorithm gives an exponential speed-up for these two problems, which is why NIST is promoting post-quantum cryptography.
:::
