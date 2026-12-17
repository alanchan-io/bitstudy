---
title: 'Symmetric Encryption: AES and Block Modes'
order: 2
level: 2
minutes: 24
summary: 'Understand the basic model of symmetric encryption, take apart the four steps of AES, then use ECB, CBC, CTR and GCM to see why “the same block cipher gives very different results in different modes,” and finally get to know stream ciphers and ChaCha20.'
---

:::note[📌 Chapter overview]
Symmetric encryption is the workhorse of modern cryptography: the same key handles both encryption and decryption, it is fast, and it suits protecting large amounts of data. This chapter first explains the basic model of symmetric encryption and its two goals, confusion and diffusion, then takes apart the inner steps of **AES**, compares several common **modes of operation** (ECB, CBC, CTR, GCM), and finally introduces stream ciphers and **ChaCha20**.
:::

## 2-1 The basic model of symmetric encryption

Symmetric encryption means **encryption and decryption use the same key**. The process is simple:

```text
加密：  密文 = E(金鑰, 明文)
解密：  明文 = D(金鑰, 密文)
```

For example:

```python
# 概念示意（不是可直接執行的程式）
密文 = encrypt(key, b"transfer 1000 TWD")
明文 = decrypt(key, 密文)
```

This kind of encryption comes in two big families:

| Type | How it works | Input length | Examples |
| --- | --- | --- | --- |
| Block cipher | Processes fixed-size blocks at a time | e.g. 128 bits (16 bytes) | AES |
| Stream cipher | Generates a keystream and XORs it byte by byte with the data | Unlimited | ChaCha20 |

Either way, a good symmetric cipher has to satisfy the two properties mentioned in the previous chapter:

- **Confusion**: the relationship between plaintext and key must be too complex to work backwards directly.
- **Diffusion**: changing one bit of plaintext should change about half the bits of the ciphertext (the avalanche effect).

:::tip[💡 Tip]
The hard part of symmetric encryption is not the algorithm itself, but **how to get the key to the other side**. If the two parties send the key over a chat app, the key can be stolen over that same channel. The key exchange in Chapter 3 is meant to solve this problem.
:::

:::warning[⚠️ Common mistake]
“Once it is encrypted, we are done” — encrypting the same plaintext with the same key gives exactly the same ciphertext. An attacker cannot see the content, but can see “this piece of data is the same as last time.” This is called pattern leakage. The modes of operation in the next section deal with this.
:::

:::example[📝 Example 1: Symmetric or asymmetric?]
**Question**: Which of the following are symmetric encryption? ① Encrypt with a public key and decrypt with a private key ② Compress and decompress a ZIP with the same password ③ The user and the website each use the same working key to encrypt connection data.

**Steps**:

1. ① uses different public and private keys, so it is asymmetric.
2. ② uses the same password → symmetric.
3. ③ both ends share the same key → also symmetric.

**Answer**: ② and ③. As long as encryption and decryption use the same secret, it is symmetric.
:::

:::example[📝 Example 2: The avalanche effect]
**Question**: Someone says: “If you change just one character of the plaintext encrypted with AES, the ciphertext should only be a little different, right?” Is this correct?

**Steps**:

1. A good block cipher is designed for diffusion.
2. Change one bit of the plaintext, and after several rounds of substitution and mixing, about half of the ciphertext bits change.
3. So the ciphertexts of two adjacent plaintexts look completely unrelated.

**Answer**: No. This is the avalanche effect, and it is why AES contains many rounds of steps.
:::

:::quiz[🧠 Quiz 2-1]
**1. What does symmetric encryption mean?**
- [x] Encryption and decryption use the same key
- [ ] Encryption and decryption use different keys
- [ ] No key is used at all

> Explanation: The defining feature of symmetric encryption is that encryption and decryption share the same key.

**2. What is the main difference between a block cipher and a stream cipher?**
- [x] A block cipher processes fixed-size blocks at a time, while a stream cipher works byte by byte
- [ ] A block cipher needs no key
- [ ] A stream cipher can only be used for images

> Explanation: A block cipher works in units of fixed-length blocks (for example, 16 bytes in AES); a stream cipher generates a keystream and combines it with the data byte by byte.

**3. Which of the following is an example of diffusion?**
- [x] Changing one bit of plaintext changes about half the bits of the ciphertext
- [ ] The more people a key is shared with, the better
- [ ] The ciphertext length equals the data length

> Explanation: Diffusion means that a tiny change in the plaintext spreads to most of the ciphertext bits.

**4. What is the main practical difficulty of symmetric encryption?**
- [x] How the two parties obtain the same key securely
- [ ] It cannot handle text data
- [ ] It is much slower than asymmetric encryption

> Explanation: Symmetric encryption is fast, but key distribution needs another secure channel or a key exchange mechanism.
:::

## 2-2 How AES works

**AES (Advanced Encryption Standard)** is the standard chosen by the U.S. NIST in 2001, and it is still the most widely used block cipher in the world.

### Basic specifications

| Item | Details |
| --- | --- |
| Block size | Fixed at 128 bits (16 bytes) |
| Key length | 128, 192 or 256 bits (256 is common in practice) |
| Number of rounds | 10 rounds (128-bit key), 12 (192), 14 (256) |
| Design features | Uses byte substitution (S-box) and linear column mixing; easy to accelerate in hardware |

When AES encrypts, it first arranges the 16 bytes of plaintext into a 4 × 4 grid (called the **state**), then repeats four steps:

1. **AddRoundKey**: XOR the state with the round key.
2. **SubBytes**: each byte is looked up in a table and replaced with another byte (provides confusion).
3. **ShiftRows**: each row is cyclically shifted left by a different number of positions (spreads data across columns).
4. **MixColumns**: the four bytes of each column are linearly mixed (provides diffusion).

The last round omits MixColumns. Decryption does the same steps in reverse order (with the inverse S-box and inverse shifts).

### Key expansion

An AES-256 key is only 32 bytes, but AES-256 needs 15 round keys (one initial plus 14 rounds). The **key expansion (key schedule)** expands the original key into these round keys: each round substitutes, shifts, and XORs with a constant the words from the previous round to produce the next round key.

### Why is AES secure?

- No practical known attack can break full AES-256 in a reasonable time.
- The best-known attacks target versions with fewer rounds.
- When an AES system is broken in practice, it is almost always **key management or the mode of operation** that failed, not AES itself.

:::tip[💡 Tip]
An article that says “AES-256 encryption” has told you only half the story: you also need to know which mode is used (CBC, GCM…), how the random numbers are generated, and how the key is stored. These often matter more for security than “AES or AES-256.”
:::

:::warning[⚠️ Common mistake]
Some people replace AES with “simple encryption I wrote myself,” on the grounds that “AES is too complex.” A home-made algorithm has not been examined by mathematicians and is not standardized, so it is almost certainly more dangerous than using the built-in AES.
:::

:::example[📝 Example 1: What do the four AES steps do?]
**Question**: Which property from the previous section do SubBytes and MixColumns correspond to?

**Steps**:

1. SubBytes applies a nonlinear substitution to each byte → makes the relationship between input and output hard to invert → **confusion**.
2. MixColumns mixes the four bytes of a column → a change in one byte affects the whole column → **diffusion**.
3. ShiftRows moves bytes from different columns into the same column → lets the effect of diffusion travel further.

**Answer**: SubBytes provides confusion and MixColumns provides diffusion; ShiftRows helps diffusion reach the whole block.
:::

:::example[📝 Example 2: AES key length]
**Question**: A system currently uses AES-128 and wants to upgrade the key to AES-256. Apart from the key growing from 16 bytes to 32 bytes, will the encryption process take longer? Why?

**Steps**:

1. AES-128 needs 10 rounds; AES-256 needs 14 rounds.
2. Each round runs four steps on the 16-byte state, so AES-256 has 4 more rounds.

**Answer**: It takes about 40% more rounds, so it is slightly slower; but how the key is generated and stored matters more than its length alone.
:::

:::quiz[🧠 Quiz 2-2]
**1. How many bits is the AES block size?**
- [x] 128 bits
- [ ] 256 bits
- [ ] 64 bits

> Explanation: The AES block size is fixed at 128 bits (16 bytes); only the key length has three options: 128／192／256.

**2. In AES, which step mainly provides confusion?**
- [x] SubBytes
- [ ] ShiftRows
- [ ] AddRoundKey

> Explanation: The nonlinear table lookup in SubBytes makes the input–output relationship complex; it is the main source of confusion.

**3. What is the total number of rounds in AES-256?**
- [x] 14 rounds
- [ ] 10 rounds
- [ ] 12 rounds

> Explanation: AES-128 has 10 rounds, AES-192 has 12, and AES-256 has 14 (not counting the initial AddRoundKey).

**4. Which statement is most accurate?**
- [x] In practice, AES problems usually come from key management or the mode of operation
- [ ] AES-128 can already be broken by an ordinary computer in a few seconds
- [ ] AES is only secure if the algorithm is kept secret

> Explanation: AES itself is very strong; the risks mostly come from leaked or reused keys, or from improper use of modes.
:::

## 2-3 Block modes: ECB, CBC, CTR and GCM

AES by itself can only encrypt 16 bytes of data. To encrypt longer data, you use a **mode of operation** to split the data into blocks and chain them together. The choice of mode makes a huge difference to security.

### ECB: the simplest and the most dangerous

ECB (Electronic Codebook) encrypts each block independently with the same key:

```text
區塊1 → AES → 密文1
區塊2 → AES → 密文2
```

The problem is serious: **identical plaintext blocks produce identical ciphertext blocks**. If you use it to encrypt an image, everywhere the color is the same the ciphertext will be the same too, so the outline of the image is still visible (the famous “ECB penguin”).

### CBC: chaining each block to the previous one

CBC (Cipher Block Chaining) XORs each plaintext block with the previous ciphertext block before encrypting it; the first block is XORed with a random **initialization vector (IV)**:

```text
C1 = E(K, P1 XOR IV)
C2 = E(K, P2 XOR C1)
C3 = E(K, P3 XOR C2)
```

- Identical plaintext blocks no longer produce identical ciphertexts (because the previous ciphertext differs).
- Drawbacks: you need an IV (it must be different every time and unpredictable); you need padding; encryption cannot be parallelized; and early systems lacked integrity checks, making them vulnerable to **padding oracle** attacks.

### CTR: turning a block cipher into a stream cipher

CTR (Counter mode) does not encrypt the plaintext directly. Instead it encrypts “increasing counter values” to get a keystream, then XORs the keystream with the plaintext:

```text
Ks1 = E(K, nonce || 1)   → C1 = P1 XOR Ks1
Ks2 = E(K, nonce || 2)   → C2 = P2 XOR Ks2
```

- It can be computed in parallel and needs no padding.
- But **a nonce must never be reused**: the same key and nonce pair produces exactly the same keystream, and XORing two ciphertexts reveals the relationship between the plaintexts.

### GCM: encryption that also covers integrity

GCM (Galois/Counter Mode) is an AEAD mode (Authenticated Encryption with Associated Data) built on CTR plus a **message authentication code (tag)**:

- It keeps the data confidential.
- It also produces a tag so the receiver can check whether the data has been altered.
- It also authenticates data that is not encrypted but still must be protected against tampering (such as protocol headers).

GCM is one of the main modes used by TLS 1.3 today. When using GCM, **reusing a nonce is a fatal mistake**: reusing a nonce under the same key not only leaks the plaintext but may also let an attacker forge tags.

:::tip[💡 Tip]
The choice is simple for modern projects: if a cryptography library offers authenticated encryption (AEAD) such as **AES-GCM** or **ChaCha20-Poly1305**, just use it; do not hack together your own CBC or ECB.
:::

:::warning[⚠️ Common mistake]
The CBC IV must not be fixed. Some teaching examples hard-code the IV as a string of zeros for simplicity; that makes the same plaintext always produce the same ciphertext, throwing away the very advantage of CBC.
:::

:::example[📝 Example 1: Why does ECB reveal the picture?]
**Question**: Someone encrypts an image with black text on a white background using ECB mode. It has clearly been encrypted, so why can you still make out the original pattern?

**Steps**:

1. ECB encrypts each 16-byte block independently with the same key.
2. In the image, large adjacent white areas have the same data content → so their ciphertext blocks are the same too.
3. Even though the attacker does not know what the plaintext is, they can see “which positions have identical blocks.”

**Answer**: ECB preserves the repetition pattern between blocks, so the distribution of the pattern is still visible. That is why modern systems do not use ECB.
:::

:::example[📝 Example 2: How serious is nonce reuse?]
**Question**: A chat app uses the same nonce for the same key every time in CTR mode. What can an attacker do?

**Steps**:

1. The same key and nonce produce the same keystream.
2. XOR the two ciphertexts C1 and C2: C1 XOR C2 = (P1 XOR Ks) XOR (P2 XOR Ks) = P1 XOR P2.
3. The keystream cancels out → the attacker gets the difference between the two plaintexts, and with some known plaintext can recover the full content.

**Answer**: Nonce reuse lets XORing ciphertexts reveal relationships between plaintexts, so you must make sure a different nonce is used for every encryption.
:::

:::quiz[🧠 Quiz 2-3]
**1. What is the biggest security problem with ECB mode?**
- [x] Identical plaintext blocks produce identical ciphertext blocks
- [ ] It is much slower than CBC
- [ ] It cannot encrypt binary data

> Explanation: ECB has no chaining, so repeated data blocks are repeated in the ciphertext too, leaking the pattern of the data.

**2. How should the IV be chosen in CBC mode?**
- [x] Random and different for every encryption
- [ ] Fixed in the program so everyone uses the same one
- [ ] Simply set it to all zeros

> Explanation: If the IV is fixed or predictable, the same plaintext still yields the same ciphertext, and CBC loses its protection.

**3. Regarding the nonce in CTR mode, which of the following is correct?**
- [x] A nonce must not be reused under the same key
- [ ] A nonce can be repeated freely without affecting security
- [ ] A nonce must be kept secret from the other party

> Explanation: A repeated nonce makes the keystream repeat, and an attacker can XOR the two ciphertexts to get the difference between plaintexts; the nonce can be public, but it must not be reused.

**4. What does GCM mode add over CTR?**
- [x] A message authentication code (tag) that can check whether the data was altered
- [ ] A longer block size
- [ ] Automatic key management

> Explanation: GCM is an AEAD mode; besides encrypting, it produces an authentication tag.
:::

## 2-4 Stream ciphers and ChaCha20

The idea of a **stream cipher** is: use the key and a nonce to generate a “keystream” as long as the data, then XOR the keystream with the plaintext byte by byte:

```text
密文 = 明文 XOR 金鑰流
明文 = 密文 XOR 金鑰流
```

It does not need to split data into 16-byte blocks, so it suits continuous data such as network packets and streaming media.

### ChaCha20

**ChaCha20** is a stream cipher designed by Daniel J. Bernstein, and it now stands alongside AES as a mainstream choice:

| Item | ChaCha20 | AES-GCM |
| --- | --- | --- |
| Design | Stream cipher | Block cipher + GCM mode |
| Speed | Usually faster on devices without AES hardware acceleration | Very fast when hardware acceleration (such as AES-NI) is available |
| Where it is used | TLS 1.3, WireGuard, phones | TLS 1.3, disk encryption, VPNs |
| Nonce size | 96 or 192 bits | 96 bits |

Internally, ChaCha20 is built from “Quarter Round” functions made of addition, XOR and bit rotation, repeated 20 times (hence the name ChaCha20).

### Poly1305 and AEAD

ChaCha20 on its own provides only confidentiality. In practice it is paired with the **message authentication code Poly1305** to form **ChaCha20-Poly1305** (AEAD):

- ChaCha20 does the encryption;
- Poly1305 produces the authentication tag that ensures the data has not been altered.

### Relationship with the nonce

The nonce of ChaCha20 is combined with the key to produce the keystream, so the nonce likewise must never be reused under the same key. This is also why TLS 1.3 strictly requires that “each key is used only once and replaced when done.”

:::tip[💡 Tip]
If you need to encrypt data in code, pick a standard library (for example Python's `cryptography` or Node.js's `crypto`), use **AES-256-GCM** or **ChaCha20-Poly1305**, and do not manage the nonce yourself (let the library generate it randomly for you). This is safer than implementing any encryption from scratch.
:::

:::warning[⚠️ Common mistake]
“I will just generate the nonce with my own pseudo-random number generator” — if the nonce is not random enough, or the seed is guessed, an attacker may be able to reproduce the keystream. Use the secure random numbers provided by the operating system (for example the `secrets` module, or `/dev/urandom`, `/dev/random`).
:::

:::example[📝 Example 1: Encrypting and decrypting with a stream cipher]
**Question**: A stream cipher produces the keystream `1011 0110`, and the plaintext is `0110 1111`. Compute the ciphertext and explain what decryption does.

**Steps**:

1. Encryption: plaintext XOR keystream = `0110 1111` XOR `1011 0110` = `1101 1001`.
2. Decryption: ciphertext XOR keystream = `1101 1001` XOR `1011 0110` = `0110 1111` (back to the plaintext).

**Answer**: The ciphertext is `1101 1001`; decryption simply performs the same XOR again.
:::

:::example[📝 Example 2: AES-GCM or ChaCha20-Poly1305?]
**Question**: You need to add local data encryption to a mobile app. The phone's processor has AES hardware acceleration, but you also need to run on many kinds of devices. Which should you choose?

**Steps**:

1. Both are secure AEAD schemes with sufficient security.
2. When AES hardware acceleration is available, AES-GCM is the fastest.
3. ChaCha20-Poly1305 performs better on devices without AES acceleration and is simple to implement.
4. If there are older devices, consider ChaCha20-Poly1305; otherwise AES-GCM is also a good choice.

**Answer**: Either will do; choose based on whether the device has AES hardware acceleration, and use the authenticated encryption provided by a library rather than rolling your own.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is the basic operation of a stream cipher?**
- [x] XOR the plaintext with a keystream
- [ ] Split the plaintext into 16-byte blocks and encrypt them
- [ ] Encrypt the plaintext with a public key

> Explanation: A stream cipher generates a keystream first, then XORs it with the plaintext byte by byte.

**2. Which algorithm is ChaCha20 often paired with to provide data integrity?**
- [x] Poly1305
- [ ] SHA-1
- [ ] DES

> Explanation: ChaCha20-Poly1305 is a common AEAD combination, with Poly1305 producing the authentication tag.

**3. Why does TLS 1.3 require that keys not be reused for too long?**
- [x] To avoid nonce reuse and to limit the impact of a leaked key
- [ ] Because keys expire and have to be repurchased
- [ ] To make connections slower

> Explanation: Repeating a key–nonce combination is risky; rotating keys regularly also means a leaked old key cannot decrypt later data.

**4. On a device without AES hardware acceleration, which of the following is usually faster?**
- [x] ChaCha20
- [ ] AES-256-CBC
- [ ] ECB

> Explanation: ChaCha20 is designed to run fast in pure software; ECB is insecure anyway and should not be an option.
:::

:::try[🧪 Try it]
Do a small experiment with Python's `cryptography` package (`pip install cryptography`): encrypt the same text twice with AES-GCM, print the ciphertext and nonce from both runs, and observe whether the two results differ. Then try fixing the nonce to a constant value, and see what you think is leaked when the results become the same. (Test only on your own computer, and do not use this to protect real data.)
:::

:::challenge[🔥 Challenge]
Find a small image (say 64 × 64 pixels), encrypt it into ciphertext files using ECB and CBC modes respectively, and then open those files as images to see what they look like. Describe in words the differences you see, and explain using this section: why can CBC “hide” the pattern? (Note: this is only a teaching experiment; do not use the image or the key to encrypt important files.)
:::

:::key[🔑 Key terms]
**Symmetric encryption**: encryption and decryption use the same key. **Block cipher**: a cipher that processes fixed-size blocks at a time (AES). **Stream cipher**: a cipher that XORs a keystream byte by byte (ChaCha20). **Confusion**: making the relationship between plaintext and ciphertext hard to invert. **Diffusion**: a small change in plaintext affects many ciphertext bits. **AES**: the block cipher that became the standard in 2001, with a 128-bit block and 128／192／256-bit keys. **Round key**: the subkey used in each round, generated by key expansion. **Mode of operation**: the way a block cipher is applied to long data. **ECB**: encrypts each block independently, preserving repetition patterns. **CBC**: XORs each block with the previous ciphertext and uses an IV. **CTR**: a mode that generates a keystream from a counter. **GCM**: an AEAD mode built on CTR plus an authentication tag. **AEAD**: authenticated encryption that provides both confidentiality and integrity. **Nonce**: a number used once, never reused under the same key. **IV**: initialization vector; in CBC it must be random and different each time.
:::

:::exam[🏆 Chapter 2 test]
**1. What is the key used for in symmetric encryption?**
- [x] The same key is used for encryption and decryption
- [ ] A public key encrypts and a private key decrypts
- [ ] Neither side needs any key

> Explanation: By definition, symmetric encryption shares one key between encryption and decryption.

**2. What is the block size of AES?**
- [x] 128 bits
- [ ] 64 bits
- [ ] 512 bits

> Explanation: AES always uses a 128-bit block, regardless of key length.

**3. In AES, what is the main purpose of MixColumns?**
- [x] Mix the bytes of a column to provide diffusion
- [ ] Make the key longer
- [ ] Generate the initialization vector

> Explanation: MixColumns linearly mixes each column so that a bit change affects more bits.

**4. Why is ECB mode unsuitable for images or highly repetitive data?**
- [x] Identical plaintext blocks produce identical ciphertext blocks
- [ ] Because its key is only 8 bits
- [ ] Because it cannot decrypt

> Explanation: ECB lacks block chaining, so repeated data patterns show up directly in the ciphertext.

**5. What is the role of the IV in CBC mode?**
- [x] Mix the encryption of the first block with a random value too, so identical plaintexts do not produce identical ciphertexts
- [ ] Serve as a second key
- [ ] Compress the data

> Explanation: The IV makes the same plaintext produce different ciphertexts on each encryption; it must be random and different every time.

**6. What is the biggest risk of CTR mode?**
- [x] Reusing the same nonce under the same key
- [ ] It cannot be computed in parallel
- [ ] The data must be padded

> Explanation: A repeated nonce makes the keystream repeat and leaks relationships between plaintexts.

**7. What is the main advantage of GCM mode over plain CTR?**
- [x] Built-in message authentication that can check whether the data has been tampered with
- [ ] It needs no nonce
- [ ] It can generate keys automatically

> Explanation: GCM is AEAD; it produces an authentication tag to protect integrity.

**8. Which of the following is a common AEAD combination?**
- [x] AES-GCM and ChaCha20-Poly1305
- [ ] ECB and MD5
- [ ] DES and SHA-1

> Explanation: AES-GCM and ChaCha20-Poly1305 are both common modern authenticated encryption schemes.

**9. What kind of operations does ChaCha20 mainly use internally?**
- [x] Addition, XOR and bit rotation
- [ ] Division and square roots
- [ ] Table lookups and dictionary search

> Explanation: ChaCha20 is built from Quarter Rounds containing addition, XOR and bit rotation, repeated 20 times.

**10. What is the most appropriate addition to the statement “using AES-256 makes it secure”?**
- [x] You also need to choose the mode of operation correctly (for example GCM) and manage keys and nonces properly
- [ ] As long as the key is long enough, it can never be broken
- [ ] It is safe as long as the algorithm is kept secret

> Explanation: AES itself is strong, but whether a system is secure depends on the whole implementation: mode choice, key generation and storage, nonce usage, and so on.
:::
