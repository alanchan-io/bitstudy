---
title: 'Using Encryption Correctly: Practice, Key Management, and the Future'
order: 10
level: 2
minutes: 22
summary: 'Choosing the right algorithm is only the beginning. This chapter collects the most common cryptographic mistakes in practice, covers how keys are generated, stored, rotated, and destroyed, and finally introduces post-quantum cryptography and where migration is headed.'
---

:::note[📌 Key points of this chapter]
The previous nine chapters introduced the tools and protocols of cryptography. This final chapter returns to practice: **cryptography rarely fails because the mathematics is broken; it usually fails because it is used wrongly.** We will go through the most common implementation mistakes (such as turning off certificate verification, reusing a nonce, or hard-coding keys in source code), explain the basic principles of key management, and finally introduce **post-quantum cryptography** and the challenges we will face in the near future.
:::

## 10-1 Do not roll your own encryption

### Why not invent your own algorithm or scheme?

| Homemade item | Common problem |
| --- | --- |
| An encryption algorithm you thought up yourself | Never analysed by cryptographers; may have fatal weaknesses |
| An encryption scheme you assembled yourself | May miss details such as authentication, nonces, or padding |
| A random number generator you wrote yourself | Predictable, biased |
| Your own constant-time comparison | Vulnerable to timing attacks |

Cryptographers have a saying: **"Anyone can invent a cipher they can't break themselves."** The point is that your own invention always feels secure to you, but a skilled attacker can find the problems.

### Practical advice

- Use **standard algorithms**: AES-GCM, ChaCha20-Poly1305, SHA-256, Ed25519, X25519.
- Use **well-tested libraries**: Python's `cryptography`, Node.js's built-in `crypto`, Go's `crypto/*`, Java's `javax.crypto`, OpenSSL, and so on.
- Use **high-level APIs**: for example an `encrypt` function that incorporates AEAD, rather than assembling low-level encryption and hashing yourself.
- Do not design database columns, file formats, or protocols in a way that requires special cryptographic tricks.

:::tip[💡 Tip]
When choosing a library, look at its maintenance status, whether it has been publicly reviewed, and whether it uses national standard algorithms. For small projects you can also use the tools the OS provides (such as the `openssl` command line) for verification.
:::

:::warning[⚠️ Common mistake]
"My encryption scheme is my own design, so no one can see through it" — algorithms should be public and open to public scrutiny; security comes from the key, not from secrecy (remember Kerckhoffs's principle from chapter 1?).
:::

:::example[📝 Example 1: What is wrong with this approach?]
**Task**: A developer encrypts chat logs using their own scheme: "take each letter of the password and add its ASCII code plus a random offset." What is wrong with this design?

**Steps**:

1. An algorithm that has never been examined by experts can very likely be broken by statistical analysis.
2. They do not use a standard AEAD, so integrity cannot be guaranteed.
3. Key management and random numbers can also go wrong.
4. They should switch to a standard library (for example AES-GCM).

**Answer**: A self-invented cipher is unverified and has no integrity protection; use standard, reviewed libraries and algorithms.
:::

:::example[📝 Example 2: Why use a high-level API?]
**Task**: A library offers both "low-level AES encryption" and a "high-level encrypt_message()". Why is a beginner advised to use the latter?

**Steps**:

1. The high-level API handles IV/nonce generation, mode selection, and the authentication tag internally.
2. The low-level API makes you responsible for these details, and a small slip can mean reusing a nonce or forgetting authentication.
3. The fewer places there are to go wrong, the better.

**Answer**: The high-level API handles the error-prone details for you (nonce, mode, authentication), reducing the risk of misuse.
:::

:::quiz[🧠 Quiz 10-1]
**1. Why is it not advisable to invent your own encryption algorithm?**
- [x] Without analysis by cryptographers, it is likely to have security weaknesses
- [ ] Because a self-made algorithm is slower
- [ ] Because the law forbids it

> Explanation: Cryptographic algorithms need long-term public scrutiny; self-invented methods usually lack enough review.

**2. Which of the following is a feature of a "high-level encryption API"?**
- [x] It handles nonces, modes, and authentication automatically, reducing the risk of misuse
- [ ] It needs no key at all
- [ ] It can only encrypt text

> Explanation: A high-level API manages the error-prone cryptographic details for you (such as the nonce and tag of AEAD).

**3. What does Kerckhoffs's principle imply for system design?**
- [x] Security should depend on the key, not on the secrecy of the algorithm
- [ ] Encryption code should be hidden as much as possible
- [ ] Keys can be made public

> Explanation: The algorithm can be public and open to scrutiny; the only real secret is the key.

**4. Which of the following is correct about random numbers?**
- [x] Keys and nonces must come from a cryptographically secure random source
- [ ] Using the time as a seed is secure enough
- [ ] It is fine to replace them with a fixed number

> Explanation: Weak random numbers make keys or nonces predictable, allowing the encryption to be broken.
:::

## 10-2 Key management

**Key management** is the most important and most often neglected part of cryptographic practice. It includes:

| Stage | What to do | Common mistake |
| --- | --- | --- |
| Generation | Generate high-entropy keys with a cryptographically secure random number generator | Typing a password yourself as the key, or using time as a seed |
| Distribution | Send them by secure means (key exchange, envelope encryption) | Pasting keys into email or chat groups |
| Storage | Store encrypted, control access, protect with hardware | Hard-coding them in source code, putting them in a git repo |
| Use | Least privilege, avoid leaking through logs | Keys showing up in error messages or logs |
| Rotation | Change them regularly and when something happens | Using one key for ten years without changing it |
| Revocation | Invalidate immediately when leaked | No revocation mechanism |
| Destruction | Destroy old keys and backups | Throwing old disks away as they are |

### Generating keys

- Use the operating system's cryptographically secure random numbers: `secrets` (Python), `crypto.randomBytes` (Node.js), `/dev/urandom` (Linux).
- Do not use `random`, `Math.random`, or timestamps as keys.
- Passwords remembered by humans must be converted with a KDF (chapter 5).

### Storing keys

| Method | Notes |
| --- | --- |
| Environment variables | Better than writing them into code, but they may appear in logs or error messages |
| Config files | Need access control; do not commit them to version control |
| Key management service (KMS) | Cloud services (AWS KMS, GCP KMS, Azure Key Vault); centralised management and auditing |
| Hardware security module (HSM) | The key never leaves the hardware; used in high-security scenarios |
| Secret store (such as Vault) | Issues certificates and secrets dynamically |
| Secure hardware in the device | Phone Secure Enclave, TPM |

### Rotation and revocation

- **Regular rotation**: limits how long a leaked key can do damage.
- **Event-driven rotation**: replace immediately when a leak is suspected.
- **Revocation**: certificates have CRL/OCSP; API keys need a process for disabling and reissuing them.

:::tip[💡 Tip]
Secretly check your own project: does `git log -p` contain any `password`, `api_key`, or `secret`? If it does, rotate those keys right away and consider environment variables or a secret service. **Once a key put into git is pushed, it is public.**
:::

:::warning[⚠️ Common mistake]
"I wrote the key in the program and only I use it" — code gets backed up, uploaded, and shared; if it leaks one day, the key is exposed. Keys should be separated from code and have a rotation plan.
:::

:::example[📝 Example 1: Is there a key management problem in this project?]
**Task**: A website's `config.py` contains `API_KEY = "sk-..."`, and it has been committed to a public GitHub repository. What should be done?

**Steps**:

1. Treat it as leaked: anyone (including automated scanning bots) can see it.
2. Go to the service console immediately and rotate or disable the key.
3. Remove it from the code and switch to an environment variable or a key management service.
4. If it is already in the git commit history, consider cleaning the history and checking for other keys.

**Answer**: Rotate the key immediately, remove it from the code, switch to secure storage, and check whether anything else has leaked.
:::

:::example[📝 Example 2: How do you decide the rotation frequency?]
**Task**: How often should a company change its database encryption key? Give at least two considerations.

**Steps**:

1. How sensitive the data protected by the key is, and how long it is used.
2. Requirements from regulations or standards (such as PCI DSS or government rules).
3. Whether changing the key interrupts service, and how much that costs.
4. If there are signs of a leak, change it immediately.

**Answer**: The frequency depends on data sensitivity, regulatory requirements, and operational cost; change immediately when an incident occurs.
:::

:::quiz[🧠 Quiz 10-2]
**1. Which of the following is the least suitable way to generate a key?**
- [x] Using a timestamp as the random source
- [ ] The operating system's cryptographically secure random numbers
- [ ] The `secrets` module

> Explanation: Timestamps are predictable and cannot be used as a cryptographically secure random source.

**2. What happens if you write a key in your code and commit it to public GitHub?**
- [x] The key is effectively leaked and must be rotated immediately
- [ ] Deleting the commit makes it fine
- [ ] There is no risk at all

> Explanation: A public repository can be seen by anyone; even if you delete the commit, it may remain in forks or caches. Rotate immediately.

**3. What is the main purpose of a KMS or HSM?**
- [x] To manage and protect keys centrally and securely
- [ ] To make web pages faster
- [ ] To compress data

> Explanation: A KMS/HSM provides centralised key management, access control, and auditing.

**4. What does "key rotation" mean?**
- [x] Replacing keys regularly to limit the impact of a leak
- [ ] Backing up keys to a public cloud
- [ ] Printing keys out

> Explanation: Rotation retires old keys so that even if one leaks, the damage is limited.
:::

## 10-3 Common cryptographic mistakes

Even when you use standard algorithms, the implementation can go wrong. Here are some classic cases:

### Mistake 1: ECB mode leaks patterns

As chapter 2 discussed: in ECB mode, identical plaintext blocks produce identical ciphertext. An attacker can see repeated patterns in the data without decrypting anything.

### Mistake 2: Nonce reuse

Reusing a nonce with the same key (for example in CTR, GCM, or ChaCha20) repeats the keystream and can even break the authentication mechanism (especially with GCM).

### Mistake 3: Weak random numbers

Generating a key or IV with `random` or a predictable seed gives attackers an opening. Many famous vulnerabilities (such as old smart cards and some Bitcoin wallets) are related to weak random numbers.

### Mistake 4: Turning off certificate verification

```python
# 壞範例：不要這樣寫
urllib.request.urlopen(req, context=ssl._create_unverified_context())
```

Skipping certificate verification removes authentication from HTTPS, letting an attacker act as a man in the middle.

### Mistake 5: Padding oracles and CBC

When decrypting with CBC, an attacker can use error messages to tell whether the padding is correct and gradually recover the plaintext (a padding oracle attack). The fix is to use AEAD (GCM, ChaCha20-Poly1305).

### Mistake 6: Comparing MACs yourself

Comparing authentication tags directly with `==` can be hit by a timing attack; use the constant-time comparison provided by a library (for example `hmac.compare_digest`).

### Mistake 7: Leaking data outside cryptography

| Where it leaks | Example |
| --- | --- |
| Log files | Passwords, keys, or PII get recorded |
| Error messages | Database details are shown |
| URL parameters | A token is put in a GET parameter and gets logged |
| Caches and backups | Plaintext enters other systems before encryption |

:::tip[💡 Tip]
When checking your own code or configuration, start with the "three biggest headaches": are there keys in git? Is certificate verification turned off? Are outdated cryptographic functions (MD5, SHA1, ECB) in use?
:::

:::warning[⚠️ Common mistake]
"We can turn off SSL verification in the test environment and remember to change it back before going live" — someone always forgets. A better approach is a development-only configuration file, rather than turning verification off in the code.
:::

:::example[📝 Example 1: Point out the mistakes]
**Task**: How many problems are there in the following Python code?

```python
import ssl, random, urllib.request
key = "".join(str(random.randint(0, 9)) for _ in range(16))
ctx = ssl._create_unverified_context()
urllib.request.urlopen("https://api.example.com", context=ctx)
```

**Steps**:

1. The key is generated with `random` → not a cryptographically secure random number, and predictable.
2. The key is 16 decimal digits → entropy is far too low.
3. `ssl._create_unverified_context()` turns off certificate verification.
4. The key is written directly in the code → it will leak if the code is under version control.

**Answer**: Weak randomness, too little entropy, certificate verification disabled, and a hard-coded key — at least four problems.
:::

:::example[📝 Example 2: Why can't you turn off certificate checking?]
**Task**: An internal service's certificate has expired, so an engineer changed the program to skip certificate verification. What is the risk?

**Steps**:

1. No certificate verification → highly exposed to man-in-the-middle attacks.
2. An attacker can use a fake certificate to impersonate the server and steal data.
3. The right fix is to renew the certificate or configure trust correctly.

**Answer**: Turning off verification gives up authentication, and an attacker can impersonate the server; fix the certificate problem rather than disabling verification.
:::

:::quiz[🧠 Quiz 10-3]
**1. Which situation is most likely to cause nonce reuse?**
- [x] Using a fixed nonce, or a random generator that is not secure enough
- [ ] The plaintext is too long
- [ ] Using AES-256 instead of AES-128

> Explanation: A fixed nonce, weak random numbers, or system time can cause the same nonce to repeat under one key.

**2. Why is turning off certificate verification dangerous?**
- [x] It removes server authentication and makes man-in-the-middle attacks easy
- [ ] It makes the connection slower
- [ ] It has no effect at all

> Explanation: Certificate verification confirms that the peer is the real server; once it is off, an attacker can impersonate the server.

**3. What is the risk of comparing two authentication tags with `==`?**
- [x] A timing attack can infer the contents from how long the comparison takes
- [ ] The result will be inaccurate
- [ ] It generates a new key

> Explanation: A normal comparison may stop early, letting an attacker infer information from the timing difference; use a constant-time comparison.

**4. Why is it recommended to move from CBC to an AEAD mode?**
- [x] AEAD provides integrity and avoids padding-oracle-type problems
- [ ] Because CBC has been proven insecure
- [ ] Because CBC ciphertext is shorter

> Explanation: AEAD (GCM, ChaCha20-Poly1305) provides both confidentiality and integrity, without CBC's padding problems.
:::

## 10-4 Post-quantum cryptography and the future

### Why worry about quantum computers?

Quantum computers running **Shor's algorithm** (proposed in 1994) could in theory, in polynomial time:

- Factor large integers (→ break RSA).
- Compute discrete logarithms (→ break Diffie–Hellman, ECC).

Today's quantum computers are nowhere near able to break real RSA/ECC keys, but cryptographers have already started preparing, because:

1. Migration usually takes many years.
2. There is the "harvest now, decrypt later" risk: an attacker can record encrypted traffic today and decrypt it once quantum computers arrive in the future.

### Post-quantum cryptography

NIST began soliciting post-quantum algorithms in 2016 and officially published standards in 2024:

| Standard | Use | Principle |
| --- | --- | --- |
| ML-KEM (formerly CRYSTALS-Kyber) | Key encapsulation | Lattice |
| ML-DSA (formerly CRYSTALS-Dilithium) | Digital signature | Lattice |
| SLH-DSA (formerly SPHINCS+) | Digital signature | Hash |
| (FN-DSA coming soon) | Digital signature | Lattice |

"Post-quantum" does not mean it only works on quantum computers: these are new algorithms that run on ordinary computers, but they were designed with quantum attacks in mind.

### What about symmetric encryption?

- The "security" of AES-256 is only halved against a quantum computer (Grover's algorithm), and it is still considered secure.
- So the focus of post-quantum migration is **public-key algorithms** (RSA, ECC).

### Transition strategy: hybrid

In practice, traditional key exchange and post-quantum key exchange are used together first (for example X25519 + ML-KEM). It is secure only if both are secure, which makes the transition period safer.

### What does this mean for ordinary people?

1. **Browser and operating system updates**: future TLS will gradually support post-quantum algorithms; updating your browser is how you keep up.
2. **Certificates and APIs**: organisations should take inventory of the systems using RSA/ECC and plan the migration.
3. **Long-term secrets**: data that must stay protected for a long time (for example more than 20 years) should start to consider post-quantum solutions.

:::tip[💡 Tip]
In Chrome's Developer Tools, open the "Security" panel and check whether the connection already uses a quantum-resistant key exchange (shown as something like X25519Kyber). That means the browser you use is already preparing for the future.
:::

:::warning[⚠️ Common mistake]
"Quantum computers are still far away, so we don't need to care" — migration takes time, and the "harvest now, decrypt later" risk already exists. You do not have to replace everything today, but you must start taking inventory and planning.
:::

:::example[📝 Example 1: Which ones are threatened by quantum computers?]
**Task**: Which of the following cryptographic tools are threatened by Shor's algorithm? (1) RSA signatures (2) AES-256 (3) ECDH key exchange (4) SHA-256.

**Steps**:

1. (1) RSA relies on integer factorisation → threatened by Shor.
2. (2) AES-256 → symmetric; Grover only roughly halves its security strength, so it is still secure enough.
3. (3) ECDH relies on elliptic-curve discrete logarithms → threatened by Shor.
4. (4) SHA-256 → a hash; only mildly affected by Grover, still secure.

**Answer**: (1) and (3); the security of symmetric ciphers and hashes is still considered sufficient (AES-256, SHA-256).
:::

:::example[📝 Example 2: What is "harvest now, decrypt later"?]
**Task**: Why should organisations consider the "harvest now, decrypt later" risk?

**Steps**:

1. An attacker records encrypted traffic today and stores it.
2. They wait until a quantum computer appears in the future (or they gain stronger capabilities) and then decrypt it.
3. Long-term confidential data (such as medical records or government data) still needs to stay secret many years from now.

**Answer**: Because encrypted content can be collected now and decrypted later; long-term secrets need a post-quantum migration plan in advance.
:::

:::quiz[🧠 Quiz 10-4]
**1. Which algorithm is considered a threat to RSA and ECC?**
- [x] Shor's algorithm
- [ ] Grover's algorithm
- [ ] Euclid's algorithm

> Explanation: Shor's algorithm can efficiently solve integer factorisation and discrete logarithms on a quantum computer.

**2. How resistant is symmetric encryption (such as AES-256) to quantum computers?**
- [x] Grover's algorithm only roughly halves its security strength; AES-256 is still considered secure
- [ ] It is completely broken
- [ ] It is completely unaffected

> Explanation: Grover gives a square-root speedup, but AES-256 still retains enough strength.

**3. What is the "harvest now, decrypt later" risk?**
- [x] An attacker records encrypted traffic now and decrypts it later when their capabilities are strong enough
- [ ] An attacker steals the password first, then the data
- [ ] Backing up the data first and then encrypting it

> Explanation: This means long-term confidential data needs post-quantum algorithms considered in advance.

**4. In the NIST post-quantum standards, what is ML-KEM for?**
- [x] Key encapsulation (key exchange)
- [ ] Digital signatures
- [ ] Hashing

> Explanation: ML-KEM (Kyber) is a post-quantum key encapsulation mechanism; signatures use ML-DSA and SLH-DSA.
:::

:::try[🧪 Try it]
Use Python to inspect key use on your own computer: generate a 256-bit key with `secrets.token_bytes(32)` and print the length of its hexadecimal form (it should be 64 characters). Then search the code you have written for hard-coded `password`, `secret`, or `api_key` strings, and think about how to move them to environment variables.
:::

:::challenge[🔥 Challenge]
Write a "cryptography use checklist" for a small website, with at least 10 items, covering: transport (TLS version, HSTS), storage (password hashing, encrypted data), key management (generation, storage, rotation), code (certificate verification must not be disabled, no secrets in logs), and post-quantum readiness. When you are done, swap with a classmate and check each other's checklist.
:::

:::key[🔑 Glossary]
**Key management**: The whole process of a key from generation, distribution, storage, use, and rotation to destruction. **KMS**: Key management service. **HSM**: Hardware security module. **Constant-time comparison**: A comparison whose running time does not depend on the contents, preventing timing attacks. **Padding oracle**: An attack that uses error messages to reveal whether the padding is correct. **Timing attack**: An attack that infers secrets from differences in computation time. **Post-quantum cryptography**: Cryptographic algorithms that can resist attacks by quantum computers. **Shor's algorithm**: A quantum algorithm that can solve integer factorisation and discrete logarithms. **ML-KEM / ML-DSA**: NIST standards for post-quantum key encapsulation and digital signatures. **"Harvest now, decrypt later"**: An attacker records encrypted data now and decrypts it in the future.
:::

:::exam[🏆 Chapter test: Chapter 10]
**1. Why is it not advisable to invent your own encryption algorithm?**
- [x] Without public scrutiny, it is likely to have security weaknesses
- [ ] Because a homemade one is slower
- [ ] Because you are not allowed to use cryptographic terminology

> Explanation: Cryptographic algorithms need long-term public review; self-invented methods are usually unreliable.

**2. Which of the following is a correct way to generate a key?**
- [x] Use the operating system's cryptographically secure random numbers
- [ ] Use a timestamp as the key
- [ ] Use an employee number plus a birthday

> Explanation: Keys need enough entropy and should come from a cryptographically secure random number generator.

**3. You discover that an API key has been committed to a public GitHub repository. What should you do?**
- [x] Revoke or rotate the key immediately and check for other leaks
- [ ] Just delete the commit; no need to change the key
- [ ] Ignore it; nobody will see it

> Explanation: Once pushed to a public repository it is as good as leaked; rotate immediately and do not merely delete the commit.

**4. Which of the following is a common cryptographic implementation mistake?**
- [x] Disabling TLS certificate verification in the code
- [ ] Using AES-GCM
- [ ] Rotating keys regularly

> Explanation: Disabling certificate verification removes server authentication and lets man-in-the-middle attacks in.

**5. What problems can nonce reuse cause?**
- [x] The keystream repeats, leaking plaintext or breaking authentication
- [ ] The database gets slower
- [ ] Certificates expire

> Explanation: Reusing a nonce under the same key destroys the security of the encryption (especially with GCM).

**6. Why is CBC mode often advised to be replaced with AEAD?**
- [x] AEAD provides both confidentiality and integrity and avoids problems such as padding oracles
- [ ] Because AEAD ciphertext is shorter
- [ ] Because CBC has no key

> Explanation: AEAD modes (GCM, ChaCha20-Poly1305) are safer and tamper-resistant.

**7. Which statement about post-quantum cryptography is correct?**
- [x] A set of its standards was published by NIST in 2024, such as ML-KEM
- [ ] It can only run on quantum computers
- [ ] It is only used to protect symmetric encryption

> Explanation: Post-quantum algorithms run on ordinary computers; NIST has published standards such as ML-KEM and ML-DSA.

**8. What kind of algorithms does Shor's algorithm threaten?**
- [x] RSA and ECC (public-key cryptography)
- [ ] AES-256
- [ ] SHA-256

> Explanation: Shor can solve integer factorisation and discrete logarithms, so it threatens RSA and ECC; the threat to symmetric ciphers and hashes is relatively small.

**9. What is "harvest now, decrypt later"?**
- [x] An attacker records encrypted traffic now and decrypts it when they have the capability later
- [ ] Backing up first and then encrypting
- [ ] Cracking the password first and then sending the data

> Explanation: This is an important reason why long-term secrets need to consider post-quantum migration early.

**10. Which of the following is good key management practice?**
- [x] Store keys in a KMS or environment variables, and rotate them regularly
- [ ] Write keys into the code for easier deployment
- [ ] All systems share one key that is never changed

> Explanation: Keys should be separate from code, stored securely, and have rotation and revocation mechanisms.
:::
