---
title: 'Why Encrypt: Threat Models and Classical Ciphers'
order: 1
level: 2
minutes: 22
summary: 'First work out what encryption is protecting and who it is defending against (the threat model), then use the Caesar cipher, the substitution cipher and the Vigenère cipher to see why old methods get broken, and finally meet the basic principles of modern cryptography and the map of the whole book.'
---

:::note[📌 Chapter overview]
Every time you type a password into a website, send a message in a chat app or transfer money with a banking app, there is a layer of encryption protecting you behind the scenes. This chapter answers three questions first: **what needs protecting** (confidentiality, integrity, authentication), **who we are defending against** (the threat model), and **why old ciphers are not enough** (classical ciphers and frequency analysis). At the end it explains two great principles of modern cryptography (Kerckhoffs's principle and the one-time pad) and gives a roadmap of the book's ten chapters.
:::

## 1-1 What encryption protects

Think about the last time you bought something online: you typed in your account name and password to log in, filled in your address, entered your card details and pressed confirm. That data travels through several routers, servers and cables that you have never seen. If the data on its way is a “postcard”, anyone who can reach that path can read it; encryption is putting the data into a box that only the recipient can open.

Let us start with a few basic terms:

| Term | Meaning | Example |
| --- | --- | --- |
| Plaintext | The original data before encryption | `the password is hunter2` |
| Ciphertext | The scrambled result after encryption | `9f2a c7e1 40bd …` |
| Encryption | Turning plaintext into ciphertext with a key | Putting a letter in a safe |
| Decryption | Turning ciphertext back into plaintext with a key | Opening the safe with a key |
| Key | The secret parameter that controls encryption and decryption | The key to the safe |
| Algorithm | The mathematical steps for encrypting and decrypting | The way the safe is built |

Encryption is not only about “stopping other people from seeing things”. Cryptography usually tries to achieve four goals:

| Goal | What question it answers | Everyday example |
| --- | --- | --- |
| Confidentiality | Can other people see the content? | Only the recipient can read the message |
| Integrity | Has the content been changed? | The bank transfer amount has not been altered to another amount |
| Authentication | Is the other party really who they claim to be? | You are connected to the real bank site, not a fake page |
| Non-repudiation | Can what was done be proven later? | A document you signed cannot deny that you signed it |

Remember: **encryption only solves confidentiality**. An encrypted message can still be deleted, replayed, or sent by somebody else. So in practice encryption is always combined with hashes, signatures and certificates — these will appear one by one in the later chapters of this book.

So who are we defending against? That is the **threat model**. Before designing any security measure, answer three questions:

1. **What needs protecting?** (Passwords, bank details, chat contents, the website's own source code?)
2. **Who are we defending against?** (A passer-by passively eavesdropping, a person in the middle who can change the data, an attacker who breaks into the server, an insider employee, or someone with a quantum computer?)
3. **What happens if things go wrong?** (Just embarrassment, or lost money and leaked personal data?)

:::tip[💡 Tip]
“Encrypting” cannot replace “don't hand it over”. Even if a message is encrypted, if you paste the password or verification code straight to the other person, that route goes around the encryption. The first step of any threat model is always: does this data really need to leave my device?
:::

:::warning[⚠️ Common mistake]
Many people think “if it uses HTTPS, it is safe”. HTTPS protects the **transmission in transit**; the passwords stored on the server, or who gets hold of your account, are a different matter. This book treats “encryption in transit” and “encryption at rest” separately.
:::

:::example[📝 Example 1: Which goal was broken?]
**Task**: Xiaoming transferred 1,000 yuan to his landlord with an online transfer. An attacker changed the message halfway along, so the amount became 10,000 yuan, but the connection still looked normal. Which goal did the attacker break?

**Steps**:

1. The attacker did not read the content (otherwise how could he change it) — but he did change the content.
2. Changing 1,000 into 10,000 counts as “the content has been modified”, so **integrity** was broken.
3. The recipient still believes the message came from Xiaoming, so “authentication” is affected too, but what was most directly broken is integrity.

**Answer**: Integrity. This also shows why encryption alone is not enough: you also need a message authentication code or a digital signature.
:::

:::example[📝 Example 2: How do you write a threat model?]
**Task**: A school club wants to use an online form to collect contact details from its members. Using the three steps “what to protect, who to defend against, what happens”, write a simple threat model.

**Steps**:

1. What to protect: members' names, phone numbers, email addresses and student IDs.
2. Who to defend against: random eavesdroppers on the network, people pretending to be club officers to look up the data, and the person in charge of the form accidentally leaking it.
3. What happens: members get harassed, receive scam calls, or have their personal data sold.
4. So the measures could be: let only members fill in the form, store the data in an account protected by a password, and close the public link when you are done.

**Answer**: There is no single correct answer for a threat model; the key is to state clearly “what is protected — the adversary — the consequence”, so that you know which tools to use.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of the following is the main guarantee that “encryption” provides?**
- [x] Only someone who has the key can read the content
- [ ] The data will never be lost
- [ ] The message is always sent by the person themselves

> Explanation: Encryption (confidentiality) ensures that someone without the key cannot make sense of the content; not losing data depends on backups, and confirming the sender's identity depends on authentication.

**2. What is the first step of a “threat model”?**
- [x] First ask what data you need to protect
- [ ] First go and buy the most expensive antivirus software
- [ ] First decide which encryption algorithm to use

> Explanation: A threat model starts with “what to protect, who to defend against, and how serious the consequences are”; the tools are decided later.

**3. An attacker changes the amount in an encrypted transfer message, and the recipient does not notice. Which goal has been broken?**
- [x] Integrity
- [ ] Confidentiality
- [ ] Availability

> Explanation: Content being tampered with and going unnoticed is a break of integrity. Confidentiality is about content not leaking; availability is about whether the system can be used.

**4. Regarding “confidentiality” and “integrity”, which of the following statements is correct?**
- [x] Encrypting data alone does not necessarily reveal that the data has been modified
- [ ] Encrypted data cannot be modified
- [ ] Encryption and integrity are the same thing

> Explanation: Encryption only stops the content from being read; to detect tampering you need to add a message authentication code (MAC) or a digital signature.
:::

## 1-2 Classical ciphers: from Caesar to Vigenère

Long before computers existed, people designed encryption methods with paper and pencil. These methods are no longer secure today, but they are very useful for understanding why methods get broken.

### The Caesar cipher: shift the letters forward

The rule of the Caesar cipher is very simple: shift every English letter forward by a fixed number of places. Take a shift of 3 as an example:

| Plaintext | a | b | c | d | e | … | z |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ciphertext | d | e | f | g | h | … | c |

So `attack at dawn` becomes `dwwdfn dw gdzq`.

Its key is just one number: how many places to shift. With 26 English letters, there are at most 25 valid keys. Anyone can try all the possibilities within 25 seconds — this kind of attack is called **brute force**.

### The substitution cipher: swap each letter freely

What if, instead of a fixed shift, each letter could be swapped for any other letter? For example `a→q`, `b→w`, `c→e`… This method is called a **substitution cipher**.

There are 26! ≈ 4 × 10²⁶ possible arrangements, so brute force will not work. But a substitution cipher is still easy to break, because of **frequency analysis**:

- In English, `e` appears most often, then `t`, and `a`, `o` and `i` are also very common.
- The symbol that appears most often in the ciphertext is very likely to be `e`.
- Short English words (such as `the`, `and`, `is`) also have very recognisable shapes.

As long as you have a long enough ciphertext, you can count letter frequencies and compare common letter groups, and recover most of the content in a few minutes.

### The Vigenère cipher: take turns with a set of keys

The Vigenère cipher tries to improve on this: instead of one fixed shift, it uses a **keyword** to decide the shift at each position. Repeat the keyword, line it up with the plaintext, and shift each letter separately:

```
明文：  attack at dawn
金鑰：  LEMONL EM ONLE
結果：  lxfopv ef rnhr
```

(The key `LEMON` is used repeatedly: L shifts by 11, E by 4, M by 12…)

Because each position uses a different shift, the letter frequencies are “scattered”, and so the Vigenère cipher was thought for several hundred years to be hard to break. It was not until the 19th century that someone found that if you guess the length of the keyword and split the ciphertext into groups, each group turns back into a Caesar cipher and can be broken — this method later became known as the Kasiski examination.

**Conclusion**: The weakness of classical ciphers is not that “the secret was not written carefully enough”, but that the method itself has a structure that statistics can exploit. The goal of modern cryptography is to design algorithms that cannot be broken efficiently even if the attacker knows the method and has seen a large number of plaintext–ciphertext pairs.

:::tip[💡 Tip]
Whenever you see any trick like “shift the letters”, “XOR with the key” or “split the ciphertext into blocks”, you can ask: after the attacker collects a large number of plaintext–ciphertext pairs, can they find a pattern? That is exactly the first question when evaluating a cipher.
:::

:::warning[⚠️ Common mistake]
“My substitution rule is so complicated that nobody can guess it” — do not base security on “the attacker cannot guess the rule”. As long as the rule is reused, statistical analysis will find the pattern sooner or later.
:::

:::example[📝 Example 1: Decrypting the Caesar cipher]
**Task**: A Caesar cipher encrypted with a shift of 3 gives the ciphertext `grj zkdqh`. Recover the plaintext.

**Steps**:

1. Encryption shifts forward by 3, so decryption shifts backward by 3.
2. `g` → `d`, `r` → `o`, `j` → `g`, giving `dog`.
3. `z` → `w`, `k` → `h`, `d` → `a`, `q` → `n`, `h` → `e`, giving `whane`.
4. Together it is `dog whane` (did the original mean `dog whine`? But by the rules it is `grj zkdqh`).

**Answer**: Just shift each letter backward by 3. This question also reminds you that the key wraps around the alphabet: shifting `a` back by 3 wraps round to `x`.
:::

:::example[📝 Example 2: Why is this not a secure method?]
**Task**: Someone says: “Letter frequency analysis needs a long enough ciphertext, and I only send short messages, so it is very secure.” What is wrong with this claim?

**Steps**:

1. Short messages are indeed harder to analyse, but the attacker does not have only one message.
2. The same key is reused on many messages, so the attacker can collect ciphertexts from many different situations and analyse them together.
3. Moreover, a modern threat model does not defend against “a single attack” but against “being breakable over the long term”.

**Answer**: Security cannot depend on “the message is short” or “there are only a few”. As long as the key is reused, the accumulated data is enough for frequency analysis to work.
:::

:::quiz[🧠 Quiz 1-2]
**1. Why is the Caesar cipher insecure?**
- [x] There are only 25 keys, so they can all be tried one by one
- [ ] Because it does not use English letters
- [ ] Because its key is too long

> Explanation: With 26 English letters there are only 25 valid shifts, so brute force can break it.

**2. The substitution cipher has a huge key space. What is the main reason it can still be broken?**
- [x] Statistical analysis of how often letters appear
- [ ] Because there are too few letters
- [ ] Because it cannot encrypt English

> Explanation: A substitution cipher keeps the positional statistics of the letters, so frequency analysis can guess which letter each symbol stands for.

**3. What was the key discovery that broke the Vigenère cipher?**
- [x] Once you find the key length, each group turns back into a simple shift cipher
- [ ] Its key is too short — only one letter
- [ ] It cannot encrypt spaces

> Explanation: Once you know the key length, split the ciphertext by position, and each group is a fixed Caesar shift.

**4. What lesson can we learn from the failure of classical ciphers?**
- [x] Security cannot be based on “other people cannot guess the rule”
- [ ] As long as there are enough letters, it is secure
- [ ] Encryption methods should not be made public

> Explanation: Kerckhoffs's principle tells us: even if the method is public, security still rests on the key; relying on a secret rule will be broken sooner or later.
:::

## 1-3 Basic principles of cryptography

### Kerckhoffs's principle

The 19th-century Dutch linguist Kerckhoffs proposed: **a cryptosystem should remain secure even if everything about it except the key is public.**

In other words, the algorithm can be public — it should even be examined by the whole world; the only real secret is the key. AES, RSA and TLS are all public algorithms, and thousands of people around the world study whether they can be broken.

This is a very counter-intuitive but important idea:

| The wrong idea | The right idea |
| --- | --- |
| “My encryption method is my own invention, nobody knows it, so it is secure” | “The algorithm is public for experts to examine; security rests on the key” |
| “I'll just hide it away” | “Anything hidden will leak sooner or later” |
| “I feel safer writing my own encryption” | “Use standard algorithms that have been verified” |

### Confusion and diffusion

Claude Shannon proposed two basic properties that make modern block encryption secure:

- **Confusion**: the relationship between plaintext and ciphertext must be very complicated, so that an attacker cannot work straight back from ciphertext to plaintext.
- **Diffusion**: a small change in the plaintext (for example, changing one bit) must affect many bits of the ciphertext.

The design of AES is built around these two properties (you will see this in the next chapter).

### The one-time pad: theoretically perfect encryption

The **one-time pad** is the only encryption method proven to be “information-theoretically secure”. The procedure is:

1. Prepare a key string that is completely random and as long as the plaintext (known only to the two parties).
2. XOR each bit of the plaintext with the corresponding bit of the key.
3. Decryption is just the same XOR again.

For example (using letters makes it easier to understand):

```
明文：  hello
金鑰：  xmcwe
密文：  eolaa   （每個字母各自位移，沒有規律）
```

Why is it perfect? Because the key is completely random, any ciphertext could correspond to any plaintext, and even an attacker with unlimited computing power cannot tell which one is right. It has three strict conditions:

1. The key must be truly random.
2. The key can be used only once, and must be destroyed after use.
3. The key is as long as the plaintext, and must first be delivered securely to the other party.

The third point makes it hard to use in practice: to send a 1 GB video you must first send a 1 GB key. So modern cryptography instead uses “a shorter secret” to produce “a long string that looks random” — this is the stream encryption, block encryption and key exchange covered in the chapters that follow.

:::tip[💡 Tip]
This is not a matter of “the longer the better”: the point is “never reuse a key”. If the same key encrypts twice, XORing the two ciphertexts cancels the key and leaves only the difference between the two plaintexts — many famous breaks (including WEP and older Wi-Fi) happened exactly this way.
:::

:::warning[⚠️ Common mistake]
Many people think “encryption strength = how mysterious the algorithm is”. In fact, the strongest standard algorithms (AES, ChaCha20) have source code anyone can read; what usually goes wrong is **poor key handling**: keys that are too short, reused, written into the code, or not generated truly at random.
:::

:::example[📝 Example 1: How is Kerckhoffs's principle applied?]
**Task**: Xiao Chen wrote a file encryption tool. He published his own encryption algorithm in a paper, but the key is stored only on his own computer. Is this secure? Why?

**Steps**:

1. The algorithm is public → this follows Kerckhoffs's principle, and is actually a good thing, because others can examine it.
2. What should really be kept secret is the key, and the key is stored on his own computer.
3. But a “self-invented algorithm” has not been examined, so it may still have flaws; even if it were not public, that would not be the right reason for security.
4. It is better to use a public, verified standard (such as AES-GCM).

**Answer**: Making the algorithm public does not by itself affect security; what really matters is “the self-invented algorithm has not been examined” and how the key is stored.
:::

:::example[📝 Example 2: Reusing a key with XOR]
**Task**: Plaintext A is `1001 0110` and plaintext B is `1010 0101`. Both are XORed with the same key `1111 0000`. An attacker has both ciphertexts. What can they do to see the relationship between the plaintexts?

**Steps**:

1. Ciphertext A = `1001 0110` XOR `1111 0000` = `0110 0110`.
2. Ciphertext B = `1010 0101` XOR `1111 0000` = `0101 0101`.
3. XOR the two ciphertexts again: `0110 0110` XOR `0101 0101` = `0011 0011`.
4. This result is exactly “plaintext A XOR plaintext B” — the key has been cancelled out.

**Answer**: The attacker does not need to know the key; XORing the two ciphertexts gives the difference between the two plaintexts. So the same key must never be reused.
:::

:::quiz[🧠 Quiz 1-3]
**1. According to Kerckhoffs's principle, where should the security of a cryptosystem be based?**
- [x] Keeping the key secret
- [ ] Keeping the algorithm secret
- [ ] The length of the ciphertext

> Explanation: Kerckhoffs's principle holds that the algorithm can be public, and only the key is secret.

**2. For a one-time pad to work, what conditions must the key satisfy?**
- [x] Random, as long as the plaintext, and used only once
- [ ] Made up of the digits 1 to 9
- [ ] Can be reused many times

> Explanation: If the key is reused or is not random, the information-theoretic security guarantee is lost.

**3. What does Shannon's “diffusion” mean?**
- [x] Changing one bit of the plaintext affects many bits of the ciphertext
- [ ] The longer the ciphertext, the more secure
- [ ] The key has to be spread out to many people

> Explanation: Diffusion dilutes the statistics and makes it hard to work back from ciphertext to plaintext; this is the goal of AES's design.

**4. Why is the one-time pad rarely used directly in practice?**
- [x] The key is as long as the plaintext, so distribution and management are difficult
- [ ] It has been proven insecure
- [ ] It can only encrypt numbers

> Explanation: The one-time pad is theoretically secure, but it requires sending a key of the same length in advance over a secure channel, and the key can be used only once, so in practice it is not economical.
:::

## 1-4 The map of modern cryptography

Modern cryptography is not a single algorithm but a whole toolbox. First look at the whole picture:

| Category | Main use | Representative algorithms | Chapter in this book |
| --- | --- | --- | --- |
| Symmetric encryption | Protecting large amounts of data | AES, ChaCha20 | Chapter 2 |
| Key exchange | The two ends agree on a shared key | Diffie–Hellman, ECDH | Chapter 3 |
| Public-key cryptography | Encrypting small keys, signatures | RSA, ECC (Ed25519) | Chapter 4 |
| Hashing and password storage | Fingerprints, integrity, passwords | SHA-256, Argon2id | Chapter 5 |
| Digital signatures and certificates | Proving identity and the origin of content | RSA-PSS, ECDSA, X.509 | Chapter 6 |
| Security protocols | Combining the tools above | TLS, HTTPS | Chapter 7 |
| Wireless network security | Protecting Wi-Fi | WPA2, WPA3 | Chapter 8 |
| Virtual private networks | Protecting remote connections | IPsec, WireGuard | Chapter 9 |
| Practice and key management | Using it correctly, facing the future | KMS, PQC | Chapter 10 |

### Symmetric vs. asymmetric: fastest vs. most convenient

- **Symmetric encryption**: encryption and decryption use the same key; it is fast and suits large amounts of data.
- **Asymmetric (public-key) encryption**: there is a pair of keys; the public key can be given to anyone, while you keep the private key yourself. It is slow, but you do not need to share a secret in advance.

```text
對稱式：  甲乙共用一把鑰匙  →  快，但怎麼把鑰匙交給對方？
非對稱式：甲的公鑰（大家都能拿）＋甲的私鑰（只有甲有）  →  慢，但不需要共用秘密
```

### In practice, everything is “hybrid”

Modern secure connections (such as HTTPS) are almost always a hybrid approach:

1. First use an asymmetric method (key exchange / certificates) to confirm the other party's identity and agree on a temporary symmetric key.
2. After that, all the bulk data is encrypted with that symmetric key (for example AES-GCM).

This combines the convenience of asymmetric methods with the speed of symmetric ones. Starting in the next chapter, we will go in through the king of symmetric encryption — AES.

:::tip[💡 Tip]
Whenever you see a new term (for example “post-quantum”, “zero-knowledge proof” or “homomorphic encryption”), first ask which category it belongs to: is it encryption? A signature? A protocol? The map in this book can help you classify new terms so that marketing talk does not lead you around.
:::

:::warning[⚠️ Common mistake]
Do not think “if I use asymmetric encryption, I do not need to worry about symmetric keys”. Asymmetric algorithms are usually only used to protect “keys” or “signatures”; the actual data still relies on symmetric encryption. If keys are not generated and managed properly, the whole chain goes wrong.
:::

:::example[📝 Example 1: Choosing the right tool]
**Task**: You want to encrypt 5 GB of backup data and store it in the cloud. Which kind of algorithm should you use? Why?

**Steps**:

1. Symmetric encryption is fast and suits large amounts of data → choose symmetric encryption (for example AES-256-GCM).
2. Asymmetric encryption is slow and not suitable for encrypting 5 GB of data directly.
3. But the key must be stored properly: consider deriving the key with a password derivation function, or keeping it in a key management service.

**Answer**: Use symmetric encryption (AES-256-GCM and similar) for the large amount of data, and store the key separately and securely.
:::

:::example[📝 Example 2: Which tool does this requirement need?]
**Task**: A company wants every employee to download a software installer from its official website, and to confirm that the downloaded file has not been swapped for another one by someone else. Which kind of tool should be used?

**Steps**:

1. To “confirm the file has not been changed” → you can use a hash (compare the SHA-256 digest).
2. To “confirm it was published by the official organisation” → you can use a digital signature (the official party signs with its private key, and you verify with the public key).
3. These two needs are usually used together: the developer provides a signature file and the public-key fingerprint.

**Answer**: Use a hash digest and a digital signature; this is also why many Linux packages and software download pages provide a “SHA-256 checksum” and a “PGP signature”.
:::

:::quiz[🧠 Quiz 1-4]
**1. Why do real HTTPS connections use “hybrid” encryption?**
- [x] Exchange keys with an asymmetric method, then encrypt bulk data with a symmetric method
- [ ] Because symmetric encryption is insecure
- [ ] Because asymmetric encryption is faster

> Explanation: Asymmetric methods are good at key exchange and authentication, while symmetric methods are good at the speed of encrypting and decrypting large amounts of data; combining the two is the most efficient.

**2. Which of the following “use and tool” pairs is the most correct?**
- [x] Confirming whether a file has been changed — hash function
- [ ] Exchanging keys — database index
- [ ] Protecting Wi-Fi — DNS lookup

> Explanation: A hash function can serve as a digital fingerprint of a file to check integrity; key exchange uses Diffie–Hellman, and Wi-Fi security uses WPA2/WPA3.

**3. What is the biggest practical difficulty of symmetric encryption?**
- [x] How to hand the same key to the other party securely
- [ ] It is too slow to encrypt large files
- [ ] It cannot be used on the internet

> Explanation: Symmetric encryption is very fast, but the two sides first need to share the same key; how to distribute that key securely is its main difficulty.

**4. Which of the following is an “asymmetric” cryptographic tool?**
- [x] A pair of keys: a public key and a private key
- [ ] Using the same password to encrypt and decrypt
- [ ] Compressing the input into a fixed-length digest

> Explanation: Public-key cryptography uses a pair of keys; encrypting and decrypting with the same password is symmetric; a fixed-length digest is a hash.
:::

:::try[🧪 Try it]
Take pen and paper, write your own name in a Caesar cipher (shift of 3) as ciphertext, then ask a friend to help recover it. Next think: if your name is in English and only 6 letters long, is frequency analysis useful? Try again with an English sentence of 30 letters, and see which one is easier to guess.
:::

:::challenge[🔥 Challenge]
Implement encryption and decryption with the Vigenère cipher in any tool you can run (a spreadsheet is fine), and encrypt an English sentence of 20 letters. Then encrypt another sentence with the same key and decrypt it back following your method. Finally answer: if an attacker knows that these two ciphertexts were encrypted with the same key, what clues can they get? (Hint: think about the XOR reuse mentioned in section 1-3.)
:::

:::key[🔑 Key terms]
**Plaintext / ciphertext**: the original data and the encrypted data. **Key**: the secret parameter that controls encryption and decryption. **Confidentiality**: the content does not leak. **Integrity**: the content has not been altered. **Authentication**: confirming the other party's identity. **Non-repudiation**: being able to prove afterwards that a certain thing really was done by someone. **Threat model**: first defining what is protected, the adversary and the consequences. **Caesar cipher**: a classical cipher with a fixed shift. **Substitution cipher**: a classical cipher that replaces letters according to a table. **Vigenère cipher**: a polyalphabetic substitution cipher where a keyword decides each letter's shift. **Frequency analysis**: a method of breaking encryption by using how often letters appear. **Kerckhoffs's principle**: the algorithm can be public; security rests only on the key. **One-time pad**: an encryption method that is theoretically perfect, with a key that is random, as long as the message, and used only once.
:::

:::exam[🏆 Chapter 1 test]
**1. Which of the following guarantees does encryption mainly provide?**
- [x] People without the key cannot read the content
- [ ] Data will not be deleted
- [ ] A web page will not be redesigned

> Explanation: Encryption deals with confidentiality; keeping data and web page versions is the job of other mechanisms.

**2. What does a “threat model” mainly aim to answer?**
- [x] What to protect, who to defend against, and how serious the consequences are
- [ ] Which company's antivirus software to use
- [ ] Which programming language to encrypt with

> Explanation: A threat model first defines what is protected, the adversary and the impact, and then decides on the tools.

**3. Which goal is “confirming that the content of a message has not been changed”?**
- [x] Integrity
- [ ] Confidentiality
- [ ] Availability

> Explanation: Integrity ensures that data has not been modified without authorisation.

**4. What is the main reason the Caesar cipher can be broken easily?**
- [x] There are only 25 possible keys
- [ ] Its alphabet is larger than English
- [ ] It does not use a key

> Explanation: There are only 25 valid shifts, so you can simply try them one by one.

**5. What attack is a substitution cipher vulnerable to?**
- [x] Frequency analysis
- [ ] Man-in-the-middle attack
- [ ] Denial-of-service attack

> Explanation: A substitution cipher keeps the frequency with which letters appear, so statistical methods can infer the correspondence.

**6. Why is the Vigenère cipher harder to break than the Caesar cipher?**
- [x] Each position uses a different shift
- [ ] Its key is used only once
- [ ] It does not use an alphabet

> Explanation: The Vigenère cipher uses a keyword to produce several shifts, scattering the single frequency pattern.

**7. What is the content of Kerckhoffs's principle?**
- [x] The security of a cryptosystem should depend only on the key, not on the secrecy of the algorithm
- [ ] The algorithm of a cryptosystem must be kept secret
- [ ] The key must be public

> Explanation: The algorithm can be public and open to inspection; the only secret should be the key.

**8. What conditions must a one-time pad meet to achieve theoretical perfect security?**
- [x] The key is random, as long as the plaintext, and used only once
- [ ] The key is a short string of fixed length
- [ ] The key can be reused to encrypt different messages

> Explanation: All three are necessary; if one is missing, an attacker may find a pattern.

**9. Which of the following is “symmetric encryption”?**
- [x] Encryption and decryption use the same key
- [ ] Encrypt with the public key, decrypt with the private key
- [ ] Compress the data to make it smaller

> Explanation: By definition, symmetric means the key is the same.

**10. Why does HTTPS use both asymmetric and symmetric methods?**
- [x] Exchange keys asymmetrically and encrypt bulk data symmetrically, getting both convenience and speed
- [ ] Because symmetric encryption has already been broken
- [ ] Because asymmetric encryption is faster

> Explanation: Asymmetric methods solve key exchange and symmetric methods solve data volume; the combination is the basis of modern TLS.
:::
