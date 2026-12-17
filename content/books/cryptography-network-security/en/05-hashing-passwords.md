---
title: 'Hash Functions and Password Storage'
order: 5
level: 2
minutes: 24
summary: 'A hash function turns data of any length into a fingerprint of fixed length. This chapter introduces its three key properties, explains why websites should not store passwords directly, and compares password hashing methods such as bcrypt and Argon2id with HMAC.'
---

:::note[📌 Key points of this chapter]
This chapter introduces another important tool in cryptography: the **hash function**. Unlike encryption, it cannot be reversed; instead, it compresses any data into a fixed-length “fingerprint”. We will use it to check whether files are intact, to confirm where a message came from, and — the focus of this chapter — to **store user passwords securely**. You will see why “hashing a password directly” is dangerous, and why you need a salt and a deliberately slow algorithm.
:::

## 5-1 What is a hash function

A **hash function** accepts input of any length and produces output of a fixed length. This output goes by many names: hash value, digest, fingerprint.

```text
輸入："hello"
SHA-256 → 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824

輸入："hello!"（只多一個驚嘆號）
SHA-256 → ce06092fb948d9ffac7d1a376e404b26b7575bcc11ee05a4615fef4fec3a308b
```

Add just one character to the input and the output changes completely — this is the **avalanche effect**.

A hash function usable in cryptography must satisfy three properties:

| Property | Meaning | Why it matters |
| --- | --- | --- |
| Preimage resistance | Given a digest, you cannot find the original input | You cannot work backwards from a hash value to the password |
| Second preimage resistance | Given an input, you cannot find another input with the same digest | You cannot pass off another file as the original |
| Collision resistance | You cannot find two different inputs with the same digest | It prevents two deliberately created different documents from having the same signature |

There are practical requirements as well: computation must be fast (except for password storage), the output must be long enough, and the algorithm must be public and well tested.

### Comparison: hashing is not encryption

| | Encryption | Hashing |
| --- | --- | --- |
| Can it be reversed? | Yes (with a key) | No (irreversible by design) |
| Does it use a key? | Yes | Usually no (except HMAC) |
| Purpose | Protect content from being seen | Check integrity, store fingerprints, verify passwords |
| Output length | Related to input length | Fixed |

:::tip[💡 Tip]
Seeing data described as “hashed” and assuming it has been encrypted is a common misunderstanding. A hash cannot be reversed, so it cannot be used to send readable data; but it is ideal as a fingerprint “for comparison”.
:::

:::warning[⚠️ Common mistake]
MD5 and SHA-1 have been shown to allow collisions (two different files with the same digest), so they **must not** be used for anything security-related (such as signatures, passwords or integrity checks). For new projects, use SHA-256, SHA-3 or BLAKE2/BLAKE3.
:::

:::example[📝 Example 1: Should this use hashing or encryption?]
**Task**: Should the following situations use hashing or encryption? (1) A website wants to confirm that the password a user typed is correct. (2) Bank account data is written to a database but must not be visible to administrators. (3) When releasing software, tell users how to confirm that the downloaded file has not been tampered with.

**Steps**:

1. (1) You only need “a comparison” → use hashing (this chapter explains in detail what makes it safe).
2. (2) You will need to recover and use it later → use encryption (symmetric or hybrid).
3. (3) You only need to check whether it has been altered → a hash digest is enough.

**Answer**: (1) hashing, (2) encryption, (3) hashing.
:::

:::example[📝 Example 2: Why limit the input length?]
**Task**: A paper claims to have found two different files with the same SHA-256 digest. How big a deal is that?

**Steps**:

1. No practical collision attack on SHA-256 has been found to date.
2. If a collision really did occur, the impact would be greatest on uses that need “collision resistance” (such as certificate signatures).
3. But in some cases that only “compare whether two things are the same” (such as storing files), the impact is smaller, because an attacker would have to construct it in advance.

**Answer**: It would be a major cryptographic breakthrough, especially for the trustworthiness of signatures and certificates; the main weaknesses of hash functions lie in collisions.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which of the following is a property of a cryptographic hash function?**
- [x] Input of any length, output of fixed length
- [ ] A key is needed to reverse it
- [ ] The output length equals the input length

> Explanation: A hash function turns input of any length into a digest of fixed length.

**2. What does the “avalanche effect” mean?**
- [x] A small change to the input makes the digest very different
- [ ] The longer the output, the safer it is
- [ ] The hash changes over time

> Explanation: Cryptographic hash functions are highly sensitive to input; changing one bit changes about half the bits in the digest.

**3. Which of the following hash algorithms is no longer suitable for security purposes?**
- [x] MD5
- [ ] SHA-256
- [ ] SHA-3

> Explanation: MD5 and SHA-1 have practical collision attacks and must not be used for security purposes.

**4. What is the main difference between hashing and encryption?**
- [x] Hashing is irreversible; encryption can be reversed with a key
- [ ] Hashing uses a key; encryption does not
- [ ] The two are actually the same

> Explanation: Hashing is a one-way fingerprint computation; encryption is a reversible transformation of data.
:::

## 5-2 Common hashes and integrity applications

### Common cryptographic hash functions

| Algorithm | Digest length | Typical uses | Notes |
| --- | --- | --- | --- |
| MD5 | 128 bits | Deprecated | Collisions are easy; not usable for security |
| SHA-1 | 160 bits | Deprecated | Still used for old Git objects, but being phased out |
| SHA-256 | 256 bits | TLS, signatures, file checksums | The most widely used |
| SHA-3 | 224–512 bits | NIST standard | Different internal structure from SHA-2 |
| BLAKE2/BLAKE3 | Depends on variant | High-performance hashing | Fast; good for files and password derivation |

### Integrity checks

When you download a file, the official website usually lists its SHA-256 digest. You can compute it yourself on your own computer:

```bash
# macOS / Linux
shasum -a 256 ubuntu.iso
sha256sum ubuntu.iso

# Windows PowerShell
Get-FileHash ubuntu.iso -Algorithm SHA256
```

Then compare the output with the value on the website. If even one character differs, the file may have been altered or the download may be incomplete.

### Message authentication code: HMAC

An ordinary hash has no key, so an attacker can modify your message and compute the hash again. **HMAC (Hash-based Message Authentication Code)** solves this problem:

```text
HMAC(K, M) = H( (K ⊕ opad) ∥ H( (K ⊕ ipad) ∥ M ) )
```

The idea is to **hash the message together with a shared key**, so that anyone without the key cannot compute the correct tag.

| Tool | Needs a key | What it proves | Common uses |
| --- | --- | --- | --- |
| Ordinary hash | No | Whether a file matches a given digest | Download checks, cache keys |
| HMAC | Yes | The message came from someone holding the key and was not tampered with | API signatures, JWT, cookie verification |
| Digital signature (Chapter 6) | Private key (verified with the public key) | Identity of the source + non-repudiation | Software signing, certificates |

:::tip[💡 Tip]
When you download a Linux image (for example an Ubuntu or Fedora ISO), practise comparing a SHA-256 once: get the checksum from the official website, then compute it yourself with `sha256sum`. This is the most common everyday use of hashing.
:::

:::warning[⚠️ Common mistake]
“When comparing files, just look at the file size” — two files can have the same size but different contents. To verify integrity, use a cryptographic hash (SHA-256 or stronger).
:::

:::example[📝 Example 1: Why list SHA-256 on the download page?]
**Task**: A software website lists a SHA-256 digest next to each download link. Explain how users should use this information and what it protects against.

**Steps**:

1. After downloading the file, the user computes its SHA-256 digest on their own computer.
2. They compare the computed value character by character with the value listed on the website.
3. If they match, the downloaded file is the same as the official release and has not been altered.

**Answer**: It protects against a file being tampered with in transit or during download. If the digest on the website itself were also altered, you would need a digital signature to confirm where the digest came from.
:::

:::example[📝 Example 2: The difference between HMAC and an ordinary hash]
**Task**: A web API lets applications call it. If it only asks callers to put the “SHA-256 of the request body” in a header, what can an attacker do? What changes if HMAC is used instead?

**Steps**:

1. With only an ordinary hash, an attacker can change the request body, recompute SHA-256 and put it in the header; the server cannot tell the difference.
2. With HMAC, the computation needs a shared key; without the key, the attacker cannot compute the correct tag.

**Answer**: An ordinary hash cannot stop “change the content and recompute”; HMAC uses a key so that anyone without the key cannot forge it.
:::

:::quiz[🧠 Quiz 5-2]
**1. Which of the following is a common way to check that a file download is complete?**
- [x] Compare the SHA-256 digest
- [ ] Look at the file name
- [ ] Look at the file's last modified time

> Explanation: A SHA-256 digest verifies whether the file contents match the official release.

**2. What is the main difference between HMAC and an ordinary hash?**
- [x] HMAC requires a shared key
- [ ] HMAC can be obtained for free anywhere
- [ ] HMAC can decrypt messages directly

> Explanation: HMAC uses a key in the computation, so it can prove that a message came from someone holding the key.

**3. Which of the following is best suited to TLS, software signing and file checksums?**
- [x] SHA-256
- [ ] MD5
- [ ] CRC32

> Explanation: SHA-256 is the mainstream cryptographic hash function today; MD5 is no longer safe, and CRC32 is not a cryptographic hash.

**4. Why can't CRC32 be used to check file security?**
- [x] It is easy to deliberately produce a matching result; it is not cryptographically secure
- [ ] It is too slow
- [ ] It requires a key

> Explanation: CRC32 is only for detecting random errors; an attacker can easily construct collisions.
:::

## 5-3 Why passwords must not be hashed directly

Websites need to verify passwords, but they should not store plaintext passwords. The obvious approach is “store the hash of the password”. But **hashing directly (unsalted)** is actually very dangerous.

### Attack 1: Rainbow tables

An attacker can hash common passwords in advance and build a huge lookup table. Taking MD5 as an example:

```text
"123456" → e10adc3949ba59abbe56e057f20f883e
"password" → 5f4dcc3b5aa765d61d8327deb882cf99
```

As soon as the database leaks, the attacker looks up the hashes in the table and knows the passwords. Such a lookup table is called a **rainbow table**.

### Attack 2: Two users with the same password are visible in the database

Without a salt, the same password produces the same hash value. The attacker immediately sees that “these two people have the same password”, and can even learn how many people in a company share one password.

### Solution 1: Salt

A **salt** is a random string unique to each user, hashed together with the password:

```text
雜湊值 = H(salt + 密碼)
```

A salt does two things:

1. Each person's salt is different → the same password produces different hash values.
2. Rainbow tables stop working → the attacker has to recompute for every salt.

A salt does not need to be kept secret; it can be stored in the database alongside the hash value.

### Solution 2: Slow password hashing functions

Ordinary hash functions (such as SHA-256) are designed to be fast; an attacker can try millions of passwords per second. So passwords need a **deliberately slow** algorithm:

| Algorithm | Principle | Notes |
| --- | --- | --- |
| PBKDF2 | Repeats the hash many times | Older standard, but widely supported |
| bcrypt | Key stretching based on Blowfish | Cost factor is adjustable |
| scrypt | Memory-hard | Harder to accelerate with hardware |
| Argon2id | Memory-hard + compute-hard | The modern first choice |

The **cost parameters** of these algorithms (iteration count, memory use) can be raised so that logging in takes a few tens of milliseconds longer for the user, but an attacker making large numbers of guesses pays hundreds of times more.

### How to store passwords properly

This is what password storage looks like on a modern website:

```text
alice:$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>
```

The leading fields show the algorithm and parameters used, followed by the salt and the hash value — the next time you verify, just recompute with the same parameters.

:::tip[💡 Tip]
If you maintain a system, use an existing package (for example `argon2-cffi` or `passlib` in Python, `argon2` or `bcrypt` in Node.js) rather than putting together `sha256(password + salt)` yourself. The former take care of memory use, timing attacks and parameter updates; the latter easily misses one thing or another.
:::

:::warning[⚠️ Common mistake]
“Add a salt and it's secure” — not enough. With only one round of SHA-256, even with a salt it is still too fast, and an attacker can still make huge numbers of attempts. Password hashing must use a **slow, memory-hard** dedicated algorithm.
:::

:::example[📝 Example 1: What can you do with the hash values of passwords?]
**Task**: A website's database leaks, and an attacker obtains every user's `sha256(password)`. What might this attacker do? How would a salt help?

**Steps**:

1. The attacker compares against a precomputed table of common password hashes (a rainbow table).
2. Because SHA-256 is fast, the attacker can try a large number of passwords per second.
3. With a salt, each user's hash is different, so the rainbow table cannot be applied directly; but because the algorithm is so fast, the attacker can still recompute for every “salt + common password” pair.
4. So you also need a slow algorithm (Argon2id) to make large numbers of attempts uneconomical.

**Answer**: A salt makes rainbow tables useless, but it does not change the fact that “SHA-256 is fast”; you need to switch to a slow password hashing method (Argon2id, bcrypt, etc.).
:::

:::example[📝 Example 2: How should the verification flow work?]
**Task**: You are implementing a login endpoint. Describe the password handling flow from sign-up to login.

**Steps**:

1. Sign-up: receive the password → generate a random salt → compute the hash with Argon2id → store “algorithm, parameters, salt, hash” in the database (never the plaintext password).
2. Login: receive the password → fetch that user's salt and parameters from the database → recompute the hash → compare with the stored value.
3. Do not write the plaintext password anywhere in the program, and do not write passwords into logs.

**Answer**: Store only the hash and the salt; on verification, recompute and compare; never store or log the plaintext password at any point.
:::

:::quiz[🧠 Quiz 5-3]
**1. Why shouldn't you store passwords using SHA-256 directly?**
- [x] It is too fast, an attacker can make huge numbers of attempts, and the same password gives the same hash
- [ ] Because SHA-256 has been broken
- [ ] Because its output is too long

> Explanation: SHA-256 is designed to be fast; without a salt the same password gives the same hash, making it easy to look up in a rainbow table.

**2. What does a salt do?**
- [x] It makes every user's hash different, so rainbow tables cannot be used directly
- [ ] It encrypts the password so database administrators cannot read it
- [ ] It shrinks the storage space

> Explanation: A salt is a value generated randomly for each user; it prevents rainbow tables and stops anyone seeing who shares a password.

**3. Which of the following is the most recommended password hashing algorithm today?**
- [x] Argon2id
- [ ] MD5
- [ ] SHA-1

> Explanation: Argon2id has both memory and compute cost and is the modern recommendation; MD5 and SHA-1 are both deprecated.

**4. What does the “cost parameter” of a password hashing algorithm adjust?**
- [x] It makes the computation slower and raises the cost for an attacker trying passwords
- [ ] It makes the ciphertext shorter
- [ ] It changes the length of the password

> Explanation: Raising the iteration count or memory use makes offline brute-force attacks uneconomical.
:::

## 5-4 Key derivation, HMAC and practice

### Key derivation functions (KDF)

People remember passwords, not 256-bit random keys. A **key derivation function (KDF)** turns a password into a key:

```text
金鑰 = PBKDF2(密碼, 鹽, 迭代次數, 金鑰長度)
```

Common KDFs include PBKDF2, HKDF, scrypt and Argon2. Uses include:

- Generating a full-disk encryption key from a password (the idea behind LUKS and BitLocker, for example).
- Deriving several subkeys from a master key (HKDF).
- Password storage (Argon2id).

### HMAC and API signatures

Many APIs (such as AWS and Stripe) use HMAC to sign requests:

```text
簽章 = HMAC-SHA256(secret_key, "POST /v1/charges?amount=1000&time=1700000000")
```

The server computes it again and accepts the request if the values match. This confirms that the request came from a client holding the secret and was not altered along the way.

### Beyond password storage: things to watch in practice

| Common bad practice | Why it is wrong | Correct approach |
| --- | --- | --- |
| Storing passwords in plaintext | A database leak exposes everything | Salt + slow hash |
| Storing passwords with MD5/SHA-1 | Broken / too fast | Argon2id |
| Hand-rolled `sha256(password + salt)` | Can be brute-forced at scale on GPUs | Use a slow algorithm with shared parameters |
| Encrypting passwords (reversible) | A key leak exposes everything | Passwords never need to be recovered; store only hashes |
| Writing passwords to logs | Personal data leaks | Never log passwords |
| Emailing the original password on reset | It means the database stores a recoverable password | Send a reset link |

:::tip[💡 Tip]
You can design the password reset flow like this: the server sends a “valid reset link” (containing a one-time random token), and the user clicks it to set a new password. This is safer than emailing the original password, and it means your database does not need to keep the original password.
:::

:::warning[⚠️ Common mistake]
“Passwords cannot be recovered once hashed, so a password reset should email the hash” — no. A hash cannot be turned back into a password, and emailing the hash to someone is pointless anyway; the right thing to do is send a reset link.
:::

:::example[📝 Example 1: Is there a problem with this database design?]
**Task**: A website stores users' passwords in a 64-character field containing the hexadecimal string of `sha256(password)`. Point out at least two problems.

**Steps**:

1. No salt: the same password gives the same hash value, and rainbow tables can still be used.
2. SHA-256 is too fast: an attacker can try large numbers of passwords on a GPU.
3. Consider making the field long enough to store the full Argon2id string (including parameters and salt).

**Answer**: There is no salt, and the algorithm is too fast and unsuitable for passwords; switch to Argon2id and generate a random salt for each user.
:::

:::example[📝 Example 2: Why both “salt” and “slow”?]
**Task**: Someone asks: “If salt is so useful, why do we also need a slow hash?” Answer in one sentence.

**Steps**:

1. Salt solves “everyone's hash is different and rainbow tables do not work”.
2. But it cannot change the cost of each hash computation.
3. If the algorithm is fast, an attacker can still quickly try a large number of common passwords against each salt value.

**Answer**: A salt guards against precomputed rainbow tables; a slow algorithm guards against an attacker making large numbers of offline guesses. You need both.
:::

:::quiz[🧠 Quiz 5-4]
**1. What is a key derivation function (KDF) used for?**
- [x] Deriving a key from a secret such as a password
- [ ] Encrypting a key
- [ ] Checking file integrity

> Explanation: A KDF converts a password that a person can remember into a key for cryptographic use; it is commonly used for disk encryption and password storage.

**2. Which tool is commonly used for API signatures?**
- [x] HMAC
- [ ] UTF-8 encoding
- [ ] Base64 encoding

> Explanation: HMAC signs the request content with a shared key, letting the server verify the source and integrity.

**3. When a website loses a user's password, what is the correct way to handle it?**
- [x] Send a one-time password reset link
- [ ] Email the password's hash to the user
- [ ] Ask the user to crack the hash themselves

> Explanation: A website should not store a recoverable password; a reset link is the standard, safe practice.

**4. Which of the following ways of handling passwords is the least safe?**
- [x] Storing them in plaintext in the database
- [ ] Using a salted Argon2id hash
- [ ] Using a salted bcrypt hash

> Explanation: Plaintext storage means that a single database leak exposes every password.
:::

:::try[🧪 Try it]
Try hashing in Python (`import hashlib`): compute `hashlib.sha256(b"hello").hexdigest()` and `hashlib.sha256(b"hello!").hexdigest()`, and compare how much they differ. Then use `secrets.token_hex(16)` to generate two salts and see what happens when the same password is hashed with different salts.
:::

:::challenge[🔥 Challenge]
Design a “password storage checklist” with at least 8 items, covering: database field design, required fields (algorithm, parameters, salt, hash), the sign-up flow, login verification, password reset, logging and monitoring. When you are done, show it to a classmate and ask them to point out what your checklist is missing.
:::

:::key[🔑 Glossary]
**Hash function**: a one-way function that turns data of any length into a digest of fixed length. **Digest**: the output of a hash, also called a fingerprint. **Avalanche effect**: a small change in the input causes a large change in the digest. **Collision resistance**: you cannot find two different inputs with the same digest. **MD5/SHA-1**: deprecated hash algorithms. **SHA-256**: the mainstream cryptographic hash today. **HMAC**: a message authentication code that hashes a message with a shared key. **Rainbow table**: a precomputed “password → hash” lookup table. **Salt**: a random string generated per user and hashed together with the password. **bcrypt/scrypt/Argon2id**: slow password hashing algorithms. **Key derivation function (KDF)**: a method for deriving a key from a password.
:::

:::exam[🏆 Chapter test: Chapter 5]
**1. What is the main property of a hash function?**
- [x] Input of any length, output of fixed length
- [ ] It can be decrypted with a key
- [ ] Its output is longer than its input

> Explanation: A hash turns data of any length into a digest of fixed length, and it is irreversible.

**2. Which of the following hash algorithms is no longer suitable for security purposes?**
- [x] MD5
- [ ] SHA-256
- [ ] SHA-3

> Explanation: MD5 and SHA-1 have both been shown to have practical collisions and are no longer suitable for security purposes.

**3. Which of the following is best for verifying that a downloaded file has not been tampered with?**
- [x] Compare the SHA-256 digest
- [ ] Compare the file name
- [ ] Compare the file size

> Explanation: A cryptographic hash digest reliably checks whether the file contents match.

**4. What does HMAC add compared with an ordinary hash?**
- [x] It uses a shared key, so it can verify source and integrity
- [ ] It can decrypt messages
- [ ] It needs no input at all

> Explanation: HMAC uses a key in the computation, so anyone without the key cannot produce a valid tag.

**5. Why shouldn't you store passwords using SHA-256 directly?**
- [x] It is too fast and has no salt, making it vulnerable to rainbow tables and large-scale guessing
- [ ] SHA-256 digests are too short
- [ ] SHA-256 cannot handle Chinese characters

> Explanation: Passwords need a dedicated slow, salted algorithm (such as Argon2id).

**6. What is the main purpose of a salt?**
- [x] To make every user's hash different
- [ ] To encrypt the password
- [ ] To verify the user's identity

> Explanation: A salt stops the same password from producing the same hash and also makes rainbow tables useless.

**7. Which of the following is the most recommended password hashing algorithm today?**
- [x] Argon2id
- [ ] MD5
- [ ] DES

> Explanation: Argon2id is the modern recommended password hashing algorithm, with both memory and compute cost.

**8. Which of the following is the correct approach to password reset?**
- [x] Send a one-time reset link
- [ ] Send the original password
- [ ] Send the hash of the password

> Explanation: A website should not be able to obtain the password in recoverable form; sending a reset link is the correct flow.

**9. What is the main purpose of a KDF?**
- [x] To derive a key from a password
- [ ] To encrypt web traffic
- [ ] To generate domain certificates

> Explanation: A KDF turns a secret such as a password into a key; it is commonly used for disk encryption and password storage.

**10. Why should password hashes be “deliberately slow”?**
- [x] To raise the cost for an attacker making large numbers of password guesses
- [ ] To make the login screen more secure
- [ ] To reduce storage space

> Explanation: A slow algorithm makes offline brute-forcing each password more expensive, while adding only a few tens of milliseconds to a normal login.
:::
