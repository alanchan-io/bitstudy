---
title: 'Data protection: transmission, rest and field encryption'
order: 6
level: 3
minutes: 24
summary: 'Layered understanding of TLS, at-rest encryption, key management, and sensitive field masking keeps data protected both on the road and where it is stored.'
---

:::note[📌 Chapter Focus]
Encryption is not a single switch; it is a system design question about where data lives and who can reach the keys. This chapter breaks down the three common layers of protection.
:::

## 6-1 TLS and Credential Verification: Protecting Data in Transit

**TLS (Transport Layer Security, currently mainstream 1.3)** provides three things between the client and the server: confidentiality (encryption), integrity (anti-tampering) and identity verification (certificate).

Key points of the process: The server presents the X.509 certificate issued by the Certificate Authority (CA), the browser verifies the **domain name, validity period and trust chain**, and then negotiates the symmetric key to transmit the data. Only by using `https://` and the certificate is valid can the password and personal information be transmitted securely.

```text
瀏覽器 → ClientHello（支援版本、加密套件）
伺服器 → 憑證 + 公鑰
瀏覽器 → 驗證網域／信任鏈 → 協商工作階段金鑰
雙方   → 以對稱加密（如 AES-GCM）傳輸資料
```

:::warning[⚠️ Common Mistake]
Just seeing the lock and assuming it is completely secure is not enough: if the user ignores the credential warning or encounters a similar domain name like `evil-example.com`, they may still give their password to a fake site. Be sure to check the complete domain and be aware of your browser's credential warnings.
:::

:::example[📝 Example 1: Identifying the meaning of credential warnings]
**Question:** The browser displayed "Certificate not trusted", and my colleague suggested clicking "Continue". Why shouldn't you do this?

**Steps:**

1. It may mean that the certificate has expired, is self-signed, or is being intercepted by a middleman agent.
2. Ignoring the warning means giving up identity verification, and the data may be read or tampered with by third parties.
3. The correct approach is to contact the website administrator for confirmation and do not enter any account password.

**Answer:** Do not proceed; first check the source of the domain and certificate issues.
:::

:::example[📝 Example 2: What TLS protects and what it doesn’t protect]
**Question:** Account theft is still happening on HTTPS websites. Is TLS invalid?

**Steps:**

1. TLS only protects the "browser to server" section.
2. If the user is phished to a fake site, the password is stored in clear text on the server, or the endpoint is infected with a Trojan horse, TLS will still function normally but cannot be blocked.
3. Password hashing, MFA and endpoint protection are also required.

**Answer:** TLS is necessary but not sufficient and needs to be secured along with other layers.
:::

:::try[🧪 Try It]
Use a browser to open the certificate information of a commonly used website and record the TLS version, grant target domain, issuer and expiration date.
:::

:::key[🔑 Key Terms]
**TLS**: An encryption protocol that protects network transmission. The current mainstream is 1.3.** X.509 Certificate**: An electronic document issued by a CA that proves the identity of a domain.** Man-in-the-middle attack (MITM)**: The attacker intervenes in the communication between the two parties and may read and modify the content.
:::

:::quiz[🧠 Quick Quiz 6-1]
**1. Which of the following does TLS 1.3 primarily not provide?**
- [ ] Confidentiality
- [ ] integrity
- [ ] Server authentication
- [x] Automatically delete user hard drive data

> Explanation: TLS protects the channel and is not responsible for endpoint data cleanup.

**2. When the browser verifies the credentials, it doesn't check?**
- [ ] Does the domain match?
- [ ] Is it within the validity period?
- [ ] Is the trust chain reachable?
- [x] Screen resolution

> Explanation: The first three items are the core of credential verification.

**3. What are the main risks of ignoring browser credential warnings?**
- [ ] font size smaller
- [x] May be intercepted by an intermediary without realizing it
- [ ] Internet becomes faster
- [ ] Cookies automatically deleted

> Explanation: If the warning is skipped, authentication protection will be lost.
:::

## 6-2 Static encryption and hierarchical management of keys

**Encryption at rest** protects data stored on disks, database backups, and archives. Even if the hard disk is stolen or the backup is leaked, the plain text cannot be read without the key.

Common practices are divided into three levels:

| Level | Example | Protection scope |
| --- | --- | --- |
| Disk/block encryption | BitLocker, FileVault, LUKS, cloud disk encryption | The hard drive is lost, but the system automatically decrypts it after booting |
| Database Transparent Encryption (TDE) | SQL Server TDE, PostgreSQL file-level encryption | Data files and backup files |
| Application layer field encryption | Encrypt ID number and card number individually | Even if the DBA reads the table directly, the plain text cannot be seen |

The key point is that **the key cannot be placed together with the ciphertext**: ideally the KMS/HSM manages the master key, and the application obtains the data encryption key with role permissions and rotates it regularly.

:::example[📝 Example 1: Distinguish between disk encryption and field encryption]
**Question:** After BitLocker is enabled on the laptop, the web administrator can still see the member ID number by directly querying the database. Why?

**Steps:**

1. BitLocker protects "disk static data". After decryption at startup, the operating system sees plain text.
2. Programs or accounts with database read permissions can still read the field contents.
3. To restrict such access, additional field-level encryption or access control is required.

**Answer:** Disk encryption prevents hard disk loss and does not prevent authorized application layer from reading.
:::

:::example[📝 Example 2: Where to put the key]
**Question:** Someone wrote the AES encryption key directly into the configuration file on the same host as the database, and set the permissions to be readable by everyone. What's the problem?

**Steps:**

1. Once the attacker gets the host, he gets the ciphertext and the key at the same time, making the encryption useless.
2. Co-host profiles may also be backed up or submitted by mistake.
3. The key should be placed in KMS/Independent Key Service and obtained with role authorization.

**Answer:** Keys and ciphertext must be separated and subject to strict permission control.
:::

:::try[🧪 Try It]
Check whether BitLocker/FileVault is enabled on your laptop, and make sure the recovery key is stored in a safe and separate location from the device.
:::

:::key[🔑 Key Terms]
**Encryption at rest**: Encryption to protect data in storage.** TDE**: Transparent Data Encryption, transparent encryption at the database file level.** KMS**: Key Management Service, a service that centrally manages the key life cycle.
:::

:::quiz[🧠 Quick Quiz 6-2]
**1. What kind of scenarios does BitLocker primarily protect against?**
- [ ] Phishing letters
- [x] Hard drive data leakage when device is lost or stolen
- [ ] SQL injection
- [ ] DNS hijacking

> Explanation: It encrypts the entire disk and needs to be unlocked before booting.

**2. Why shouldn't the key be placed in the same profile as the ciphertext?**
- [ ] The file will become larger
- [x] The person who obtains the host can obtain both at the same time, and encryption is meaningless.
- [ ] cannot be compressed
- [ ] The screen will freeze

> Explanation: The separation of keys and ciphertext is a basic assumption of encryption systems.

**3. Is it appropriate to let the DBA check the table directly without seeing the ID number?**
- [ ] Only open firewall
- [x] Apply layer field-level encryption or masking
- [ ] Change to a slower CPU
- [ ] increase LIMIT

> Explanation: Field encryption protects sensitive values before writing.
:::

## 6-3 Sensitive field encryption, masking and audit records

Not all fields are worth encrypting: encryption complicates searching, sorting, and indexing. Classify first and then process:

| Data levels | Examples | Suggestions |
| --- | --- | --- |
| Public | Article title, category | No encryption required, focus on integrity |
| Internal | Member name, order | Access control + audit |
| Alert | ID number, medical records, payment information | Field encryption + mask display + audit |
| Extremely alert | Password, private key | Use slow hashing for passwords; use HSM for private keys, and never decrypt back to the original password |

**Masking**: Only `****1234` is displayed on the screen to reduce shoulder peeking and leakage of screenshots.** Audit log**: records "who read which sensitive information at what time", and the log itself cannot be tampered with by the application account.

```sql
-- 只回傳後四碼，不把完整卡號送到前端
SELECT RIGHT(card_number, 4) AS last4 FROM payments WHERE id = 42;
```

:::example[📝 Example 1: Design membership profile grading]
**Question:** `members(id, name, email, national_id, password_hash)`: Which fields should be encrypted, which should be hashed, and which should only be access-controlled?

**Steps:**

1. `password_hash` Slow hash with Argon2id, never revertable.
2. `national_id` is sensitive and should be encrypted at the field level and masked on the screen.
3. `name` and `email` perform access control and auditing in accordance with regulations and business.

**Answer:** Password hashing, ID number encryption mask, and other controlled access.
:::

:::example[📝 Example 2: Avoid secondary leakage of logs]
**Question:** When debugging, the complete credit card number was printed to the application log. Even though the database was encrypted, where was it leaked?

**Steps:**

1. Encrypt the protecting database field, but decrypt it and display it in the program variable.
2. Logs often have wider permissions and are retained for a longer period of time, which is equivalent to bypassing the original protection.
3. Only the last four digits of the card number or transaction number should be recorded.

**Answer:** The log becomes a new clear text copy; be sure to mask the alert field.
:::

:::try[🧪 Try It]
Encrypt the fields of `national_id` in a test table, and only return the last four codes of the mask when querying, and design an access audit table to record the read events.
:::

:::key[🔑 Key Terms]
**Field encryption**: Only specific sensitive fields are encrypted, leaving other fields queryable.** Mask**: Show only some characters to reduce exposure.** Audit records**: Unchangeable operation tracks, used for subsequent accountability.
:::

:::quiz[🧠 Quick Quiz 6-3]
**1. What are the correct ways to store passwords and ID numbers?**
- [ ] All clearly
- [x] Use slow hashing for passwords and encryption for ID numbers.
- [ ] All only use Base64
- [ ] All only use MD5

> Explanation: Passwords do not need to be restored and should be hashed; personal data must be restored with authorization and therefore encrypted.

**2. What is the main disadvantage of encrypting all fields?**
- [ ] Safer so no disadvantages
- [x] Searching, sorting, and indexing become more difficult, and key management becomes more complex
- [ ] Automatic backup
- [ ] Field type change

> Explanation: It needs to be selected based on the classification, rather than being encrypted uniformly.

**3. What is the most important characteristic of audit records?**
- [ ] Can be modified by anyone
- [x] It cannot be tampered with and can be traced back to identity and time.
- [ ] Only one year left
- [ ] Don't keep track of time

> Explanation: Logs that can be tampered with cannot be used as evidence.
:::

:::challenge[🔥 Challenge]
Design a "data classification and protection matrix" for a membership system: list at least six fields, sensitivity levels, storage methods (plain text/hash/field encryption), screen display methods and audit requirements, and explain key management and backup encryption.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| OpenSSL | Generate keys, check credentials | Free | Diagnostics and testing |
| age / SOPS | Encrypt sensitive profiles | Free | Small team |
| AWS KMS / GCP Cloud KMS | Managed keys and auditing | Paid | Official cloud |
| BitLocker / FileVault / LUKS | Full Disk Encryption | Built-in/Free | Endpoint Protection |
:::

:::exam[🏆 Chapter Exam：Chapter 6]
**1. What does TLS mainly protect?**
- [ ] Hard disk static data
- [x] Data in transit
- [ ] browser cache
- [ ] printer

> Explanation: TLS protects confidentiality and integrity over network channels.

**2.  Does the magnetic disk encrypt the data read by the application after booting and mounting?**
- [ ] still ciphertext
- [x] It has been transparently decrypted by the system and requires additional field encryption.
- [ ] Automatically delete
- [ ] become a hash

> Explanation: Disk encryption prevents the hard disk from being leaked when it is disconnected from the computer, but does not prevent unauthorized access.

**3. What are the main functions of KMS?**
- [ ] Compress pictures
- [x] Centralized management of keys, rotation and auditing
- [ ] Speed up DNS
- [ ] Generate HTML

> Explanation: Let the key and ciphertext be separated and have permissions and audits.

**4. Which of the following is most suitable for "slow hash" processing?**
- [ ] Article title
- [x] user password
- [ ] Product price
- [ ] Category name

> Explanation: The password does not need to be restored and should be protected one-way with Argon2id/bcrypt.

**5. What kind of protection does the screen display `****1234` belong to?**
- [x] Mask
- [ ] Hash
- [ ] Compression
- [ ] Formalization

> Explanation: Masking reduces the exposure of sensitive information from shoulder-viewing and screenshots.

**6. Why is it not recommended to print the decrypted personal information into the log?**
- [ ] Font too long
- [x] Log permissions and retention are often wide, forming new plaintext copies
- [ ] Cannot sort
- [ ] File cannot be compressed

> Explanation: Logs are a common secondary leakage point.

**7. What would be lost if the audit table could be DELETE at will by the application account?**
- [ ] Query speed
- [x] Non-repudiation and ability to produce evidence
- [ ] primary key
- [ ] Index

> Explanation: Audit records need to be restricted in modifying and deleting permissions.

**8. What are the possible side effects of encrypting sensitive fields?**
- [x] Unable to do exact equation search or sorting (unless another blind index is saved)
- [ ] Automatically create foreign keys
- [ ] Enable HTTPS
- [ ] Compress backup

> Explanation: Encryption destroys the original order and requires designs such as blind indexing.

**9. Which layer can best protect data directly when a hard drive is lost?**
- [ ] TLS
- [x] Full disk encryption (BitLocker/LUKS)
- [ ] SameSite Cookie
- [ ] CSP

> Explanation: Full disk encryption makes it impossible to decipher plaintext when read off-camera.

**10. During key rotation, what should I do if the old data is encrypted with the old key?**
- [ ] Discard old data directly
- [x] Keep key version information and gradually re-encrypt (envelope encryption)
- [ ] Change to clear text
- [ ] Delete backup

> Explanation: Envelope encryption and key versioning allow old and new data to be decrypted and migrated smoothly.
:::
