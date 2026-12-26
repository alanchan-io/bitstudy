---
title: 'Key and Credential Management'
order: 5
level: 3
minutes: 22
summary: 'Stop writing keys into program code, learn about environment variables, key files and cloud key services, and establish rotation and leakage response procedures.'
---

:::note[📌 Chapter Focus]
An API key accidentally pushed to GitHub can be abused by automated crawlers within minutes. Key management is a basic skill that must be done correctly from personal projects to enterprise systems.
:::

## 5-1 Why can't the key be written into program code?

Hardcoding the key in the source code will spread to every clone, CI log, cache and backup along the repository; even if the line is deleted later, it can still be found in **Git history **.

```python
# 絕對不要這樣做
API_KEY = "sk-live-abcd1234..."   # 一旦 push 就視同外洩
```

The degree of automation of the attack is far beyond imagination: prefixes such as `sk-`, `AKIA`, and `ghp_` in public warehouses will be instantly detected by crawlers and attempted to be used within minutes, which may result in huge bills or data leakage.

Correct principles:

1. **Separation of keys from code **: Injection via environment variables or key files.
2. **Do not put into the repository **: `.gitignore` excludes `.env`, `*.pem`, and `credentials.json`.
3. **Scan before submission **: Use `gitleaks`, `trufflehog` or GitHub secret scanning.
4. **Once leaked, it is considered compromised **: undo/rotate first, then clean up the history.

:::example[📝 Example 1：Estimated leakage window]
**Question:** The developer mistakenly pushed the Stripe test key to the public repo, only to discover it five minutes later. Even if files are deleted immediately, why do they still have to be rotated?

**Steps:**

1. The Git commit history still retains this string, and the crawler may have captured it.
2. Forks, CI caches, and third-party indexes may also retain copies.
3. The only reliable way is to revoke the old key and issue a new one on the server side.

**Answer:** Deleting a file does not mean revoking it; bills and logs must be rotated and checked immediately.
:::

:::example[📝 Example 2：Decide whether to enter the repository]
**Question:** What content can be entered into Git, and what must be excluded: `.env.example`, `.env`, `config/schema.sql`, `service-account.json`?

**Steps:**

1. `.env.example` only contains key names and false values, and can be entered into the repository for team reference.
2. `config/schema.sql` is a structure, usually enterable.
3. `.env` and `service-account.json` contain real keys and must be excluded.

**Answer:** Templates and structures can be submitted; real credentials will not be submitted.
:::

:::try[🧪 Try It]
In a personal project, change the hardcoded API key to an environment variable, add `.gitignore`, and use `gitleaks detect` to scan for residue.
:::

:::key[🔑 Key Terms]
**Hard-coded key **: Write the credentials directly into the source code.** Secret scanning **: Automatically scan the repository for mis-submitted credentials.** Rotation **: Invalidate the old voucher and issue a new one.
:::

:::quiz[🧠 Quick Quiz 5-1]
**1. What is the top priority after accidentally pushing the API key to public Git?**
- [ ] Just delete this line and commit again
- [x] Immediately revoke and rotate the key on the server side
- [ ] Just change the repo to private
- [ ] Wait a few days and see

> Explanation: The historical copy may have been crawled, and undoing it is the only action that can immediately stop the bleeding.

**2. Which file is suitable to be put into the repository for the team to refer to for formatting?**
- [ ] .env (contains real key)
- [x] .env.example (only key names and false values)
- [ ] service-account.json
- [ ] id_rsa

> Explanation: The template file only contains key names and does not contain real secrets.

**3. How long does it take for a key in a public warehouse to be discovered by a crawler?**
- [ ] weeks
- [x] within minutes
- [ ] never
- [ ] more than one year

> Explanation: The automated crawler continuously scans common key formats with a very short time window.
:::

## 5-2 Environment variables, key files and cloud key services

Choose a key storage method based on scale:

| Method | Applicability | Advantages | Limitations |
| --- | --- | --- | --- |
| Environment variables | Local development, simple deployment | Simple, no version repository | May still appear in the process list/error log |
| Encryption key file (SOPS/age) | Small team IaC | Encrypted version control possible | Decryption key needs to be managed |
| Cloud key service (AWS Secrets Manager, GCP Secret Manager, Azure Key Vault) | Formal service | Permission control, auditing, automatic rotation | Cost and supplier dependency |
| Hardware Security Module/HSM | High compliance scenario | Private key does not leave the hardware | High cost and maintenance |

```python
import os
api_key = os.environ["API_KEY"]   # 未設定時直接報錯，避免靜默使用假值
```

:::tip[💡 Tip]
Add a **purpose and environment prefix** to each key (such as `STRIPE_LIVE_KEY`, `MAIL_DEV_TOKEN`), and avoid printing the entire `os.environ` to the log in the code. Use different credentials for the official and test environments to reduce the risk of misoperation.
:::

:::example[📝 Example 1：Select key scheme]
**Question:** The static website developed by the two requires a set of deployment tokens, and another more important API service requires a database password. Which solution is suitable for each?

**Steps:**

1. Individuals/small teams can use the encryption environment variables provided by the platform (such as GitHub Actions Secrets, Cloudflare Secrets).
2. Formal API services should use cloud key services, combined with role permissions and auditing.
3. Both need to ensure that they do not enter the repository and do not print logs.

**Answer:** Platform Secrets are used to deploy Token; cloud key services + minimum permissions are used for formal service secrets.
:::

:::example[📝 Example 2：Avoid log leaks]
**Question:** The error handler directly uses `print(os.environ)` to debug the error. Why is it dangerous?

**Steps:**

1. Environment variables often include database passwords, API keys, and OAuth client secrets.
2. Logs are often collected centrally, retained for weeks, and have broader permissions than program code.
3. Only non-sensitive settings (such as environment name and version) should be printed.

**Answer:** Never dump the entire environment; only record necessary non-sensitive diagnostic information.
:::

:::try[🧪 Try It]
Change all hardcoded secrets in a project to environment variables, create `.env.example`, and confirm that `.env` has been excluded by `.gitignore`.
:::

:::key[🔑 Key Terms]
**Environment variables **: Setting values injected by the execution environment, suitable for separating programs and secrets.** SOPS/age **: A tool for encrypting key files, which can include the encrypted key files into the version library.** Key management service **: A service for centralized control, auditing and rotation of certificates.
:::

:::quiz[🧠 Quick Quiz 5-2]
**1. What is the correct content of `.env.example`?**
- [ ] real key
- [x] Key name and example false value
- [ ] Database backup
- [ ] private key

> Explanation: It serves documentation purposes only and should not contain any real secrets.

**2. What is the most suitable key scheme for a formal multi-service system?**
- [ ] Written in README
- [x] Cloud key service with role permissions and auditing
- [ ]  emailed to the team
- [ ] Put it into front-end JS

> Explanation: Centrally manage control rights, audits and support automatic rotation.

**3. Why shouldn't the entire `os.environ` package be printed in the log?**
- [ ] too slow
- [x] All keys will be written to the log system
- [ ] Cannot print Chinese
- [ ] syntax error

> Explanation: The access scope and retention time of logs are often larger than those of program code.
:::

## 5-3 Rotation, cancellation and leakage response

The key is not set once and for all. Establish rotation discipline:

-**Periodic rotation **: High-privilege credentials are replaced every 90 days or as required by compliance; short-lived credentials (such as OIDC workload identities) automatically expire and preferably do not exist at all.
-**Revoke immediately when leaving the company/changing devices **: The old Token and personal access rights will expire on the same day.
-**Minimum validity period **: If you can set it to 1 hour, don’t set it to never expire.

Leakage should be dealt with in four steps:**① First cancel/rotate** (stop loss) →**② Inventory the impact** (logs, bills, data access scope) →**③ Notify relevant parties** (service providers, users, and competent authorities will depend on regulations) →**④ Fix the root cause** (join the scanning and adjustment process).

```text
察覺外洩 → 立即 revoke/rotate → 查 audit log 確認有無濫用 → 通報 → 事後檢討
```

:::example[📝 Example 1：Plan the sequence of response to a breach]
**Question:** CI logs were found to contain official database passwords, and the logs were once publicly readable. Please arrange the order of disposal.

**Steps:**

1. 1. Immediately change the database password and cancel the old connection (cut off the old connection if necessary).
2. 2. Check the database connection and query log for abnormal access.
3. 3. Clean the logs, restrict access and notify the relevant person in charge.
4. 4. Correct CI mask secrets and scanning rules.

**Answer:** Stop the loss first and then check the impact, report and correct the root cause.
:::

:::example[📝 Example 2：Compare long-term keys vs. short-term certificates]
**Question:** Rather than manually rotating a set of long-term AWS keys every 90 days, what are the benefits of using OIDC short-term credentials?

**Steps:**

1. Each operation obtains a temporary voucher that is valid for a few minutes and expires automatically.
2. No long-term keys can be leaked, and no manual rotation is required.
3. Combined with role trust conditions, it is possible to limit access to specific repo/branches.

**Answer:** Short-lived dynamic credentials fundamentally reduce the leakage window.
:::

:::try[🧪 Try It]
List the five groups of API Tokens you currently hold, mark the destination, validity period and last replacement time, and arrange for an update for the group that has not been rotated for the longest time.
:::

:::key[🔑 Key Terms]
**Rotation **: Periodically invalidate old vouchers and issue new ones.** Revoke **: Immediately invalidate a certificate.** Short-lived Credentials **: Dynamic credentials that are valid for a very short period of time and expire automatically, such as OIDC workload identities.
:::

:::quiz[🧠 Quick Quiz 5-3]
**1. What should be the first step when you suspect a key has been compromised?**
- [ ] First announcement
- [x] Revoke or rotate the key immediately
- [ ] Check first and then decide
- [ ] Just delete the source code

> Explanation: Give priority to stop loss, and then slowly take stock of the impact after canceling.

**2. What are the advantages of short-lived dynamic credentials over long-term keys?**
- [ ] faster
- [x] Automatic expiration, minimal leakage window and no need for manual rotation
- [ ] No HTTPS required
- [ ] Can be shared

> Explanation: For example, the temporary credentials obtained by OIDC only last for a few minutes.

**3. What is the correct order for handling a leak?**
- [ ] Notification → Rotation → Check
- [x] Cancellation/rotation → Inventory of impact → Notification → Root cause repair
- [ ] ignore → observe
- [ ] Delete log → Complete

> Explanation: Stop losses first, then verify, report and strengthen the process.
:::

:::challenge[🔥 Challenge]
Developed "key management specifications" for a small team of three people: covering development/official environment separation, storage location, pre-submission scanning, rotation cycle, resignation cancellation and leakage response process.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| gitleaks | Git confidential scanning | Free open source | Before submission/CI must be installed |
| SOPS + age | Encryption key file | Free and open source | Small team IaC |
| GitHub Actions Secrets | Deployment Secrets | Free (within quota) | GitHub Projects |
| AWS Secrets Manager / GCP Secret Manager | Enterprise secret management | Paid | Official cloud service |
:::

:::exam[🏆 Chapter Exam：Chapter 5]
**1. Why is there still a risk if the API key is written in the source code even if it is deleted later?**
- [ ] compiler cache
- [x] Git history remains
- [ ] The hard drive must be damaged
- [ ] DNS cache

> Explanation: Version history can be picked out and must be undone to be safe.

**2. What is the purpose of adding `.env` to `.gitignore`?**
- [ ] Make programs faster
- [x] Prevent real secrets from being submitted to the repository
- [ ] Automatic encryption
- [ ] index

> Explanation: Prevent environment settings files from being accidentally entered into Git.

**3. Common key crawlers in public repositories?**
- [ ] Read only README
- [x] Instantly scan the key format and try it out
- [ ] Help you back up
- [ ] automatic payment

> Explanation: The scanning is automated and extremely fast and must be considered a breach.

**4. Which of the following is suitable for inclusion in the repository?**
- [ ] id_rsa
- [ ] production.env
- [ ] client_secret.json
- [x] .env.example

> Explanation: The template file does not contain real secrets.

**5. What are tools like gitleaks/trufflehog used for?**
- [ ] Compress pictures
- [x] Scan the repository for miscommitted secrets
- [ ] Manage DNS
- [ ] generate password

> Explanation: Exposed credentials can be intercepted before submission or by CI.

**6. What is the additional value of cloud key services compared to environmental variables?**
- [x] Authority control, audit records and rotation
- [ ] Must be faster
- [ ] No internet required
- [ ] Automatically change password

> Explanation: Centralized control and auditability are key to formal systems.

**7. Should the same key be used for production and development environments?**
- [ ] Yes, convenient for testing
- [x] No, it should be completely isolated
- [ ] Just look at the length
- [ ] Depends on the weather

> Explanation: Isolation prevents development errors from affecting official data.

**8. What is the correct way to rotate keys?**
- [ ] Just change the word
- [x] First issue a new voucher, switch, and then invalidate the old voucher
- [ ] Just delete them all
- [ ] Do not change Endpoint

> Explanation: Smooth switching avoids service interruptions.

**9. What are the main benefits of OIDC workload identity?**
- [ ] No HTTPS
- [x] No need for long-term keys, get short-term certificates
- [ ] Automatic backup
- [ ] replace database

> Explanation: Exchange trust relationships for short-term credentials to reduce long-term confidentiality risks.

**10. If a secret is found accidentally entered into the log, what should I do besides rotation?**
- [ ] Expand log permissions
- [x] Restrict log access, clean up and add confidentiality masks
- [ ] Turn off all monitoring
- [ ] ignore

> Explanation: Logs are often the second leakage point and need to be dealt with together.
:::
