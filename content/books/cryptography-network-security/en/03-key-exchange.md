---
title: 'Key Exchange: Diffie–Hellman and Session Keys'
order: 3
level: 2
minutes: 22
summary: 'How can two people agree on a key that only the two of them know while someone else is listening in? This chapter starts with the key distribution problem, uses modular arithmetic to show why Diffie–Hellman works, and then explains man-in-the-middle attacks and forward secrecy.'
---

:::note[📌 Chapter overview]
The symmetric encryption from the previous chapter is fast and useful, but it comes with one prerequisite: **both sides must first share the same key**. The trouble is, how do you get the key to the other person while someone else is listening? This chapter introduces Diffie–Hellman key exchange: two people each keep part of the secret to themselves, exchange only numbers that can be made public, and still end up with the same key. We will also look at what it lacks (authentication) and why a "man in the middle" can slip in.
:::

## 3-1 The key distribution problem

Recall the previous chapter: to encrypt data with AES, the two sides must already share a key. So here is the question:

- Ming is in Shanghai and Mei is in Taipei, and the two have never met.
- They want to communicate in secret over the internet, but anyone could be listening on that network.
- If they send the key directly over the network, whoever is listening gets the key too.

This is the **key distribution problem**. There are several traditional solutions:

| Method | How it works | Drawback |
| --- | --- | --- |
| Exchanging in person | Write the key down when you meet | Not remote; limited reach |
| Mail or courier | Send it as a physical letter | Slow; can be intercepted |
| A third-party trust center | Everyone agrees on a key with the center, and the center distributes it | If the center is compromised, everything leaks |
| A key exchange protocol | Send no key; exchange only public information and each side computes the same key | Needs authentication (see section 3-4) |

Traditional methods all need either a "pre-shared secret" or a "trusted third party". In 1976, Whitfield Diffie and Martin Hellman proposed a fourth approach: **the two sides pass no secret at all, exchange only numbers that can be made public, and still end up with the same key**.

:::tip[💡 Tip]
To judge whether a key exchange protocol is secure, ask two things first: first, given everything that was exchanged publicly, can an eavesdropper compute the key? Second, is the party I am exchanging with really the person I think it is? (The second point is often the real vulnerability in practice.)
:::

:::warning[⚠️ Common mistakes]
"Just encrypt the key when you send it over a messaging app" — but then what key do you use to encrypt that key? It turns into an infinite loop. Key distribution needs a fundamental solution, such as the key exchange algorithms in this chapter.
:::

:::example[📝 Example 1: Why can't you just send the key?]
**Task**: Hua writes an AES key in an email and sends it to a colleague over the internet, adding "don't show this email to anyone else". Is this approach safe?

**Steps**:

1. Emails are usually stored on mail servers and may pass through several relays.
2. The mail server's administrator, a compromised account, or a man in the middle where the mail certificate has failed can all see the content.
3. On top of that, the key is kept in the sent folder and the inbox, so the risk of a future leak is even higher.

**Answer**: Not safe. Email is not a secure channel for sending keys; use a key exchange protocol instead, or share the key beforehand through some other secure channel.
:::

:::example[📝 Example 2: The benefits and risks of a trust center]
**Task**: A company requires all employees to use session keys issued by the same "key server". What is the benefit? What is the biggest risk?

**Steps**:

1. Benefit: centralized management; no need for each pair to agree separately, which suits large groups.
2. Risk: this server becomes a "single point of failure" — if it is compromised, every key leaks.
3. Also, everyone has to trust this server first, and how to trust it leads back to the same problem.

**Answer**: The benefit is convenience; the biggest risk is that once the key server is breached, all communication can be decrypted.
:::

:::quiz[🧠 Quiz 3-1]
**1. What does the "key distribution problem" refer to?**
- [x] How two parties can securely obtain the same key
- [ ] How to make encryption faster
- [ ] How to encrypt images

> Explanation: The key distribution problem is: how two parties establish a shared key over a channel that may be eavesdropped on.

**2. What is the main risk of the traditional "third-party trust center" approach to distributing keys?**
- [x] If the center is compromised, everyone's keys leak
- [ ] It is too slow to be usable
- [ ] It cannot be used for asymmetric encryption

> Explanation: A key server holds many keys in one place, which makes it the attacker's favorite target — a single point of failure.

**3. What is the key idea behind Diffie–Hellman key exchange?**
- [x] Exchange only numbers that can be public, and each side computes the same key
- [ ] Send the key by email
- [ ] Split the key in half and send the halves separately

> Explanation: Diffie–Hellman does not transmit the key itself; instead, it lets both sides compute the same secret through a public exchange.

**4. Which of the following statements is correct?**
- [x] A key exchange protocol is only secure if you also confirm the other party's identity
- [ ] As long as the key can be computed, it is secure; identity does not matter
- [ ] Key exchange can be done without any mathematics

> Explanation: Diffie–Hellman itself does not verify identity; without authentication it is exposed to man-in-the-middle attacks (section 3-4).
:::

## 3-2 Modular arithmetic and one-way functions

To understand Diffie–Hellman, you first need a small tool: **modular arithmetic**.

### Clock arithmetic

"mod 12" simply means looking only at the numbers on a clock face: 13 o'clock is the same as 1 o'clock, and 17 o'clock is the same as 5 o'clock. Written out:

```text
13 mod 12 = 1
17 mod 12 = 5
```

Cryptography often uses very large primes as the modulus, for example:

```text
125 mod 23 = 10
```

### Modular exponentiation

Repeatedly multiplying and then taking the remainder is called modular exponentiation:

```text
5^1 mod 23 = 5
5^2 mod 23 = 25 mod 23 = 2
5^3 mod 23 = 10
5^4 mod 23 = 4
```

The point is that **computing forward is fast, but working backward is hard**.

- Given `g = 5`, `p = 23`, and the result `4`, you have to find "what power of 5, mod 23, equals 4".
- Because the numbers are small, here you can just try and see that it is the 4th power.
- But when `p` is a 2048-bit prime, this kind of backward search (called the **discrete logarithm problem**) has no known fast method.

This is what a **one-way function** is: easy to compute, hard to reverse. Much of the security in cryptography rests on this kind of "one-way" property.

:::tip[💡 Tip]
Saying "encryption is one-way" is easy to misunderstand. Here, one-way does not mean "you cannot decrypt"; it means "it is hard to work back from the publicly known result to the private number". That is exactly how Diffie–Hellman hides its private numbers (a and b in the next section).
:::

:::warning[⚠️ Common mistakes]
The small-number demonstration is only there to make the idea easy to follow. Real Diffie–Hellman uses primes of 2048 bits or more (or elliptic curves), not small numbers like 23 — anyone can crack small numbers.
:::

:::example[📝 Example 1: Compute a modular exponentiation]
**Task**: With modulus 23 and `g = 5`, compute `5^3 mod 23` and `5^4 mod 23`.

**Steps**:

1. `5^2 = 25`, and `25 mod 23 = 2`.
2. `5^3 = 5^2 × 5` → `2 × 5 = 10` → `10 mod 23 = 10`.
3. `5^4 = 10 × 5 = 50`, and `50 mod 23 = 50 - 46 = 4`.

**Answer**: `5^3 mod 23 = 10` and `5^4 mod 23 = 4`.
:::

:::example[📝 Example 2: What does one-way mean?]
**Task**: Someone says: "Since going forward is fast, going backward just takes a few more tries, right?" Explain, using the 2048-bit prime example, why that is wrong.

**Steps**:

1. Going forward (computing `g^x mod p`) can be done with the "square and multiply" method, which finishes quickly.
2. Going backward (recovering x from the result) has no known efficient algorithm; the only option is to try candidates one by one.
3. The number of possible x values is 2 to the power of 2048, far more than the number of atoms in the entire universe.
4. Even if every supercomputer in the world worked on it together, it would take longer than the age of the universe.

**Answer**: The gap in difficulty between forward and backward is astronomical, and that is exactly why the discrete logarithm problem can serve as a foundation for cryptography.
:::

:::quiz[🧠 Quiz 3-2]
**1. What is the result of "125 mod 23"?**
- [x] 10
- [ ] 5
- [ ] 23

> Explanation: 23 × 5 = 115, and 125 − 115 = 10.

**2. In modular arithmetic, which problem is considered hard by cryptography?**
- [x] The discrete logarithm problem
- [ ] The addition problem
- [ ] The multiplication problem

> Explanation: Recovering x from the result of `g^x mod p` is the discrete logarithm problem, and no fast algorithm is known today.

**3. What does "one-way function" mean?**
- [x] Computing forward is easy, but reversing it is very hard
- [ ] It can only encrypt, never decrypt
- [ ] It needs no key

> Explanation: A one-way function is one that is easy in the forward direction and hard in reverse; it is one of the sources of security in cryptography.

**4. Why does cryptography use very large primes rather than small numbers?**
- [x] Small numbers let you solve the discrete logarithm just by trying values one by one
- [ ] Multiplication is faster with large numbers
- [ ] Small numbers cannot be used for modular arithmetic

> Explanation: With small numbers the space is too small and an attacker can simply compare against a lookup table; a large prime makes the backward search computationally infeasible.
:::

## 3-3 The Diffie–Hellman steps

Now let's look at how Diffie–Hellman actually works. We'll demonstrate with small numbers first, then explain what the real world uses.

### Public parameters

The two sides agree in advance on two public numbers:

- `p`: a very large prime
- `g`: a small integer (called the generator)

These parameters can be published in broad daylight; it does not matter if an attacker knows them.

### Small-number demonstration (p = 23, g = 5)

| Step | Mei | Ming |
| --- | --- | --- |
| 1. Each chooses a secret number | Chooses `a = 4` (kept secret) | Chooses `b = 3` (kept secret) |
| 2. Compute the public value | `A = 5^4 mod 23 = 4` | `B = 5^3 mod 23 = 10` |
| 3. Exchange the public values | Sends A = 4 to Ming | Sends B = 10 to Mei |
| 4. Each computes the shared secret | `K = B^a mod 23 = 10^4 mod 23 = 18` | `K = A^b mod 23 = 4^3 mod 23 = 18` |

Both sides get **18**, which is the shared key. An eavesdropper knows only `p = 23`, `g = 5`, `A = 4`, and `B = 10`; to compute 18 from those numbers, they would first have to solve the discrete logarithm problem.

### The real-world versions

Real Diffie–Hellman uses:

| Type | What it uses | Common uses |
| --- | --- | --- |
| Finite-field DH | A 2048- or 4096-bit prime | Older TLS, SSH |
| Elliptic-curve DH (ECDH) | Points on an elliptic curve | TLS 1.3, Signal, modern web |
| X25519 | The Curve25519 elliptic curve | TLS 1.3, WireGuard |

The elliptic-curve version (ECDH) reaches the same security level as traditional DH with much shorter keys (for example, 256 bits) and is also faster, which is why it has become the modern mainstream.

:::tip[💡 Tip]
Diffie–Hellman can "use it once and throw it away": each connection picks a fresh random a and b and computes an **ephemeral key**. This practice of switching to a new key for every connection is called **DHE／ECDHE**, and it is also the key to forward secrecy (section 3-4).
:::

:::warning[⚠️ Common mistakes]
It is not true that "once Diffie–Hellman has produced a key, you can start sending anything". Diffie–Hellman is only responsible for arriving at a shared key; next you still have to use that key for authenticated encryption (such as AES-GCM or ChaCha20-Poly1305), and you have to confirm the other party's identity first.
:::

:::example[📝 Example 1: Work through it once]
**Task**: In a system with `p = 23` and `g = 5`, Wei chooses `a = 2` and Ling chooses `b = 6`. Compute the shared key.

**Steps**:

1. Wei's public value is `A = 5^2 mod 23 = 25 mod 23 = 2`.
2. Ling's public value is `B = 5^6 mod 23`. First `5^3 = 10`, then `5^6 = 10^2 = 100`, and `100 mod 23 = 8`.
3. Wei computes `B^a mod 23 = 8^2 = 64`, and `64 mod 23 = 18`.
4. Ling computes `A^b mod 23 = 2^6 = 64`, and `64 mod 23 = 18`.

**Answer**: Both sides get 18; the shared key is 18.
:::

:::example[📝 Example 2: What can an eavesdropper work out?]
**Task**: Continuing from the previous example, an eavesdropper sees `p = 23`, `g = 5`, `A = 2`, and `B = 8`. Can they find the shared key directly?

**Steps**:

1. The eavesdropper knows `A = g^a mod p`, so recovering a means solving a discrete logarithm problem.
2. With these small numbers, a few tries give a = 2, and then `B^a = 18`.
3. But real systems use 2048-bit numbers, so trying values one by one is not feasible.

**Answer**: Small numbers can be cracked by trial and error, but real systems use large numbers that make the backward search computationally infeasible.
:::

:::quiz[🧠 Quiz 3-3]
**1. In Diffie–Hellman, which numbers are public?**
- [x] p, g, and the A and B computed by the two sides
- [ ] The secret numbers a and b chosen by each side
- [ ] The shared key K

> Explanation: p, g, A, and B are all public information; a, b, and the shared key K are the secrets.

**2. Why has elliptic-curve Diffie–Hellman (ECDH) become the modern mainstream?**
- [x] Shorter keys and faster speed for the same security level
- [ ] Because it needs no public parameters
- [ ] Because it needs no identity verification

> Explanation: ECDH reaches the same security strength as traditional DH with shorter keys, and it is faster as well.

**3. What is an "ephemeral key"?**
- [x] A key that is regenerated for every connection and discarded after use
- [ ] A key stored permanently and reused
- [ ] A key sent by email

> Explanation: Choosing a fresh random number for each connection is DHE／ECDHE, and it improves forward secrecy.

**4. Which of the following still has to be done after using Diffie–Hellman?**
- [x] Use the negotiated key for symmetric authenticated encryption
- [ ] Keep p and g secret
- [ ] Publish the shared key on a web page

> Explanation: DH only produces the shared key; after that you use symmetric authenticated encryption to protect the actual data, and you verify identity first.
:::

## 3-4 Man-in-the-middle attacks and forward secrecy

Diffie–Hellman looks almost perfect, but it has one major gap: **it does not verify the other party's identity**.

### Man-in-the-middle attack (MITM)

Suppose Mei wants to communicate with Ming, with an attacker Qiang in between:

```text
小美 ←→ 阿強 ←→ 小明
```

1. Mei thinks she is doing DH with Ming, but she is really doing it with Qiang, and computes a key K1.
2. Qiang also does a DH exchange with Ming and gets a different key K2.
3. From then on, Mei's messages are encrypted with K1 and sent to Qiang; Qiang decrypts with K1 and re-encrypts with K2 to forward them to Ming.

Both sides think they are talking to each other and notice nothing. This is the most famous weakness of Diffie–Hellman.

### The fix: authenticated key exchange

The solution is to **verify the other party's identity at the same time as the exchange**. Common approaches:

- Use a **certificate** (chapter 6) to confirm that the website's key is the bank's public key.
- Use an **SSH host fingerprint** (record it on the first connection and compare it afterward).
- In TLS, the server signs the handshake with its own private key, proving that it holds the private key matching the public key.

### Forward secrecy

If a server's long-term key leaks one day, can an attacker decrypt all the communication they recorded earlier? That depends on whether there is **forward secrecy** (also called perfect forward secrecy):

| Approach | Communication recorded in the past, after the long-term key leaks | Forward secrecy |
| --- | --- | --- |
| Static DH (the same long-term key every time) | All of it can be decrypted | No |
| DHE／ECDHE (an ephemeral key per connection) | The old ephemeral keys are discarded, so it cannot be decrypted | Yes |

That is why TLS 1.3 has **removed** all static key exchange and keeps only (EC)DHE — every connection of every user uses ephemeral keys that provide forward secrecy.

:::tip[💡 Tip]
When someone recommends "use an encrypted communication tool with forward secrecy" (such as Signal), it means: even if a server's key is stolen someday, the conversations recorded in the past cannot be decrypted. This is a standard requirement for modern messaging software.
:::

:::warning[⚠️ Common mistakes]
"Diffie–Hellman has been broken" is a common misunderstanding. What was broken was not the mathematics of DH, but the **lack of identity verification**: as soon as you add certificates or a pre-trusted public-key fingerprint, the man in the middle has no chance.
:::

:::example[📝 Example 1: Is a man-in-the-middle attack happening here?]
**Task**: You connect to public Wi-Fi to log in to your bank's website. The browser pops up a warning: "This site's security certificate is not valid." What could be going on?

**Steps**:

1. A legitimate bank website should have a valid certificate issued by a trusted CA.
2. An invalid certificate may mean that you have connected to a fake site created by an attacker, who is acting as a man in the middle.
3. It could also be something normal, such as the site's certificate having expired, or your connection going through a school network's interception portal.

**Answer**: A certificate warning could be a man-in-the-middle attack or a configuration problem. It is best not to ignore the warning; confirm the network and the URL before continuing.
:::

:::example[📝 Example 2: How should forward secrecy be chosen?]
**Task**: A company's operations staff say: "Our VPN uses a fixed, unchanging RSA key exchange, which is easier to manage." What is the risk of this?

**Steps**:

1. A fixed key means there is no forward secrecy.
2. If this long-term key leaks years later, all the VPN traffic recorded in the past can be decrypted.
3. Switching to ECDHE (which generates a fresh ephemeral key for every connection) means that even if the old key leaks, old data cannot be decrypted.

**Answer**: The risk is losing forward secrecy; it is better to switch to a mode that negotiates an ephemeral key for every connection.
:::

:::quiz[🧠 Quiz 3-4]
**1. Why is Diffie–Hellman vulnerable to man-in-the-middle attacks?**
- [x] It does not itself verify the identity of the party it is exchanging with
- [ ] Its mathematics has been proven to have flaws
- [ ] Its keys are too short

> Explanation: Diffie–Hellman only computes the shared key; it never confirms "is the other party really who they claim to be". Without authentication, an attacker can sit in the middle.

**2. What does "forward secrecy" protect?**
- [x] When a long-term key leaks, communication recorded in the past still cannot be decrypted
- [ ] It stops servers from being hacked
- [ ] It speeds up the TLS handshake

> Explanation: Forward secrecy relies on an ephemeral key per connection, discarded after use; even if a long-term key leaks in the future, past communication cannot be decrypted.

**3. Which of the following provides forward secrecy?**
- [x] ECDHE (a fresh ephemeral key for every connection)
- [ ] Always using the same fixed RSA key
- [ ] Encrypting with a fixed password

> Explanation: Ephemeral keys are discarded after use, so past connections are not affected by a future key leak.

**4. Why does TLS 1.3 keep only (EC)DHE key exchange?**
- [x] To make sure every connection has forward secrecy
- [ ] Because ECDHE is easier to implement
- [ ] Because the other methods are too slow

> Explanation: TLS 1.3 removes static key exchange and requires an ephemeral key for every connection, making forward secrecy the default.
:::

:::try[🧪 Try it]
Do a Diffie–Hellman calculation once with a calculator: set `p = 17` and `g = 3`, choose `a = 5` yourself, and let a friend (or yourself playing the other side) choose `b = 7`. Compute `A = 3^5 mod 17` and `B = 3^7 mod 17`, then compute `B^a mod 17` and `A^b mod 17`, and confirm that both sides get the same result. (Hint: doing this with a program is quick; `pow(g, a, p)` in Python computes it in one step.)
:::

:::challenge[🔥 Challenge]
Write a small program using `pow(g, a, p)` to simulate Diffie–Hellman: randomly generate p (a small prime is fine), g, a, and b, and compute the numbers that each side and the eavesdropper see. Then, with a small p (say, under 100), try writing an "attacker" program that recovers a from A by brute force. Finally, answer: when p becomes 2048 bits, how long would the attacker's program take to work it out?
:::

:::key[🔑 Key terms]
**Key distribution problem**: How to let two parties obtain a shared key over a channel that may be eavesdropped on. **Modular arithmetic**: Arithmetic that only keeps the remainder (such as mod 23). **Discrete logarithm problem**: The hard problem of recovering x from `g^x mod p`. **One-way function**: A function that is easy in the forward direction and hard in reverse. **Diffie–Hellman key exchange**: A protocol where two sides exchange only public numbers and can still compute a shared key. **ECDH**: Diffie–Hellman implemented with elliptic curves. **Man-in-the-middle attack (MITM)**: An attacker establishes a connection with each side separately and intercepts and relays their traffic. **Forward secrecy**: The property that a long-term key leak does not affect past communication. **Ephemeral key**: A key that is regenerated for every connection and discarded after use.
:::

:::exam[🏆 Chapter 3 exam]
**1. What is the core of the key distribution problem?**
- [x] How two parties can get a shared key over a channel that may be eavesdropped on
- [ ] How to choose a long enough password
- [ ] How to compress data

> Explanation: The key distribution problem is about how two parties who have never met and can only communicate over an insecure channel can establish a shared key.

**2. In a Diffie–Hellman system with `p = 23` and `g = 5`, Ming picks `a = 4`. What is his public value A?**
- [x] 4
- [ ] 10
- [ ] 18

> Explanation: `5^4 mod 23 = 625 mod 23`; since 625 = 23 × 27 + 4, A = 4.

**3. Which hard problem does the security of Diffie–Hellman rest on?**
- [x] The discrete logarithm problem
- [ ] Factoring large numbers
- [ ] The sorting problem

> Explanation: Recovering x from `g^x mod p` is the discrete logarithm problem; factoring large numbers is the basis of RSA.

**4. Who knows the final shared key?**
- [x] Only the two parties taking part in the exchange
- [ ] Everyone who can see the exchange
- [ ] The public-key server

> Explanation: The shared key is computed from each side's secret number; an eavesdropper has only the public values and cannot compute the key.

**5. Why can a man-in-the-middle attack successfully break Diffie–Hellman?**
- [x] Because DH itself does not verify the identity of the other party
- [ ] Because DH's numbers are too small
- [ ] Because DH cannot be used on the internet

> Explanation: An attacker can exchange keys with each side separately; without a way to verify identity, neither side knows there is someone in the middle.

**6. Which of the following can fix Diffie–Hellman's man-in-the-middle problem?**
- [x] Verify the other party's identity with a certificate or a pre-trusted public-key fingerprint
- [ ] Hide p and g
- [ ] Halve the key length

> Explanation: Verifying identity (for example, a TLS certificate or an SSH host fingerprint) prevents a man in the middle from impersonating the other party.

**7. What does "forward secrecy" mean?**
- [x] When a long-term key leaks, communication recorded in the past still cannot be decrypted
- [ ] The server will not be compromised
- [ ] Keys are backed up automatically

> Explanation: Forward secrecy means past ephemeral keys are not kept, so a future key leak cannot decrypt old data.

**8. Which approach provides forward secrecy?**
- [x] ECDHE, which generates a fresh ephemeral key for every connection
- [ ] Always using the same fixed RSA key
- [ ] Encrypting directly with a shared password

> Explanation: ECDHE uses ephemeral keys that are discarded after use, so it provides forward secrecy.

**9. What did TLS 1.3 change about key exchange?**
- [x] It removed static key exchange and kept only (EC)DHE
- [ ] It removed all encryption and switched to plaintext
- [ ] It switched to DES as the main cipher

> Explanation: TLS 1.3 requires forward secrecy, so it keeps only the (EC)DHE key exchange that provides it.

**10. Why is ECDH preferred over traditional finite-field DH in practice?**
- [x] Shorter keys, faster speed, and comparable security
- [ ] Because the mathematics of finite-field DH is completely wrong
- [ ] Because ECDH needs no key

> Explanation: ECDH reaches the same security strength with shorter keys and suits modern mobile devices and TLS 1.3.
:::
