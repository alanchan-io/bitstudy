---
title: 'Login mechanism practice: Session, Cookie and OIDC'
order: 4
level: 3
minutes: 24
summary: 'From password hashing, Session and Cookie attributes, to OAuth 2.0/OIDC authorization code process, understand the security design behind login.'
---

:::note[📌 Chapter Focus]
When building your own website, "login" seems to be just a matter of comparing account passwords, but in fact it involves hashing, session, cookies and third-party authorization. This chapter helps you avoid the most common design mistakes.
:::

## 4-1 Behind the password login: hashing, salting and session

**Never store passwords in clear text **. The correct approach is to use a slow hash function specifically designed for passwords (Argon2id, bcrypt, scrypt) plus each random ** salt **:

```text
註冊：password + 隨機 salt → Argon2id → 存入 「演算法參數 + salt + hash」
登入：輸入密碼 + 取出的 salt → 同上運算 → 常數時間比對 hash
```

Slow hashing is deliberately time-consuming, making offline brute force cracking extremely costly; general-purpose SHA-256 is too fast and not suitable for direct password storage.

After successful login, the server creates a **Session** (session) and sends `session_id` to the browser through Cookie; subsequent requests only need to carry this "entry certificate" without having to resend the password every time.

:::example[📝 Example 1：Why can’t I use SHA-256 to store passwords directly?]
**Question:** Some people use `sha256(password)` to save passwords, thinking that "it's safe if it's irreversible." What's wrong?

**Steps:**

1. SHA-256 is designed for speed, and GPUs can do billions of calculations per second.
2. The same password generates the same hash, and a rainbow table/dictionary can be used to hit batches of data when leaked.
3. Switch to Argon2id/bcrypt and add random salt to each transaction, which greatly increases the cost of cracking.

**Answer:** A "slow and salted" password hash is required instead of a fast universal hash.
:::

:::example[📝 Example 2：Basic differences between Session and Token]
**Question:** Explain the choice between "Storing the Session ID on the server" and "Putting the signature token in the cookie".

**Steps:**

1. Session: The server can be revoked at any time, and the status needs to be stored and queried.
2. Signature Token (such as JWT): stateless and easy to expand horizontally, but revocation is troublesome, and sensitive data stored by mistake will be decoded and read out.
3. Both must be transmitted over HTTPS and have cookie attributes set appropriately.

**Answer:** Pay attention to instant revocation and choose Session; pay attention to stateless expansion and choose short-lived Token, but it must be managed carefully.
:::

:::try[🧪 Try It]
Check the default password hash algorithm of the framework you are using (Django/Flask/Express/Spring) and confirm whether to use Argon2id or bcrypt.
:::

:::key[🔑 Key Terms]
**Hashing **: One-way conversion, unable to restore the original text.** Salt **: A random value unique to each password to prevent the same password from producing the same hash.** Session **: The mechanism used by the server to remember login status.
:::

:::quiz[🧠 Quick Quiz 4-1]
**1. What is the most appropriate algorithm for storing user passwords?**
- [ ] MD5
- [ ] SHA-256
- [x] Argon2id／bcrypt
- [ ] Base64

> Explanation: Password hashing needs to be slow and salted, and Argon2id and bcrypt are designed for this.

**2. What is the main purpose of adding salt?**
- [ ] Make passwords shorter
- [x] Let the same password generate different hashes, resisting pre-calculated tables
- [ ] Replace HTTPS
- [ ] Automatic login

> Explanation: Each random salt invalidates the rainbow table.

**3. After successful login, how is the Session ID usually passed to the browser?**
- [x] Cookies
- [ ] Image URL
- [ ] DNS records
- [ ] HTML annotations

> Explanation: Use Cookie to carry Session ID and set HttpOnly/Secure/SameSite.
:::

## 4-2 Cookie attributes: HttpOnly, Secure, SameSite

A seemingly simple cookie has three attributes that determine whether it will be stolen or abused:

| Properties | Functions | Risks of not setting |
| --- | --- | --- |
| `HttpOnly` | JavaScript reading is prohibited | XSS can directly `document.cookie` steal Session |
| `Secure` | Sent via HTTPS only | Clear text HTTP may be intercepted by man-in-the-middle |
| `SameSite=Lax/Strict` | Restrict cross-site requests with cookies | Promote CSRF cross-site forgery requests |
| `Max-Age`／`Expires` | Set the validity period | Once the never-expired certificate is leaked, the harm will last long |

```http
Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
```

:::warning[⚠️ Common Mistake]
Put the Session Token into `localStorage`: any XSS can be read directly, and unlike HttpOnly Cookie, it can be protected by the browser. If short-lived tokens must be saved on the front end, their XSS risks should also be understood and strictly controlled.
:::

:::example[📝 Example 1：Check cookies individually]
**Question:** What important properties is missing from `Set-Cookie: sid=xyz; Path=/`? What are the risks of each?

**Steps:**

1. Missing `HttpOnly`: XSS can steal sid.
2. Missing `Secure`: Might be sent in the clear via HTTP.
3. Missing `SameSite`: Cross-site forms may automatically bring sid to trigger CSRF.

**Answer:** `HttpOnly; Secure; SameSite=Lax` (or Strict as required) and reasonable `Max-Age` should be added.
:::

:::example[📝 Example 2：Selecting SameSite Level]
**Question:** An internal backend hardly requires a jump login from an external website. Should I choose `Lax` or `Strict`?

**Steps:**

1. `Strict` does not use cookies in any cross-site navigation, and is the most resistant to CSRF.
2. However, when returning from an external connection point, it will appear that you have logged out, which affects the experience.
3. If external links must be taken into account, choose `Lax` and use CSRF Token protection.

**Answer:** The internal backend can choose `Strict`; those who need to consider external links can choose `Lax`+CSRF Token.
:::

:::try[🧪 Try It]
Use the browser developer tools to check the Session Cookie of a website you frequently log in to see if it has HttpOnly, Secure, SameSite and a reasonable expiration date.
:::

:::key[🔑 Key Terms]
**HttpOnly **: Disables front-end scripts from reading cookies.** Secure **: Limit HTTPS.** SameSite **: Restrict whether cross-site requests include cookies to mitigate CSRF.
:::

:::quiz[🧠 Quick Quiz 4-2]
**1. Which cookie attribute prevents JavaScript from reading the Session ID?**
- [ ] Secure
- [x] HttpOnly
- [ ] SameSite
- [ ] Path

> Explanation: `HttpOnly` makes this cookie invisible to `document.cookie`.

**2. What is the meaning of the `Secure` attribute?**
- [ ] Can only be read by administrators
- [x] Only sent via HTTPS
- [ ] never expires
- [ ] Cross-site prohibited

> Explanation: Prevent Session from being intercepted in clear text HTTP.

**3. What are the main risks of storing Session Token in localStorage?**
- [ ] Capacity too small
- [x] XSS can be stolen directly
- [ ] Cannot set Chinese
- [ ] Browser does not support

> Explanation: localStorage is readable by all originating JavaScript and lacks HttpOnly protection.
:::

## 4-3 OAuth 2.0/OIDC and authorization code process

**OAuth 2.0** is an "authorization" framework: it allows users to authorize App A to access limited resources of service B without ** giving the password of service B to App A **.** OpenID Connect (OIDC)** adds "identity verification" on top of OAuth and returns `id_token` to let the app know who the user is.

The most secure common process is **Authorization Code + PKCE **:

```text
1. App 產生 code_verifier，算出 code_challenge
2. 導向授權伺服器（帶 client_id、redirect_uri、scope、code_challenge）
3. 使用者登入並同意授權 → 回傳一次性 authorization code
4. App 後端用它 + code_verifier 換取 access_token（與 id_token）
5. 用 access_token 依 scope 存取 API
```

**PKCE** prevents the authorization code from being intercepted and used fraudulently; `redirect_uri` must be whitelisted on the server side to prevent the authorization code from being directed to the attacker's website; `scope` should comply with the minimum permissions and only require the scope that is truly needed.

:::example[📝 Example 1：Review the OAuth authorization screen]
**Question:** A note-taking app requests permission to read all Gmail messages and send messages on your behalf, but the function is only to sync attachments. What's the problem?

**Steps:**

1. The requested `scope` is much larger than required by the functionality, violating minimum permissions.
2. Once the app is compromised, attackers can read private emails and send them under your name.
3. You should choose read-only attachments or use file uploads instead, and regularly check authorized apps.

**Answer:** Reject scopes that are too wide and require the minimum necessary permissions instead.
:::

:::example[📝 Example 2：Why PKCE is needed]
**Question:** If the mobile app uses implicit flow to directly put the access_token back into the redirect URL, what are the risks?

**Steps:**

1. Token appears in URL, browser records and Referer, and is easily leaked.
2. The authorization code or token may be intercepted by malicious apps on the same device.
3. Use Authorization Code + PKCE instead, so that redemption requires a code_verifier that only the App knows.

**Answer:** PKCE ensures that even if the authorization code is intercepted, it cannot be redeemed for Token.
:::

:::try[🧪 Try It]
Go to the "Third-Party Authorization" page of your commonly used cloud account, check and revoke apps that are no longer used or have excessive permissions one by one.
:::

:::key[🔑 Key Terms]
**OAuth 2.0 **: A delegated authorization framework that eliminates the need to share passwords.** OIDC **: Identity layer built on OAuth, providing `id_token`.** PKCE **: Proof Key for Code Exchange, protecting the authorization code process.** scope **: Authorization scope, should be minimized.
:::

:::quiz[🧠 Quick Quiz 4-3]
**1. What problems does OAuth 2.0 mainly solve?**
- [ ] Encrypt hard drive
- [x] Allow third parties to obtain limited authorization without lending their passwords
- [ ] Speed up DNS
- [ ] Compress pictures

> Explanation: Use authorization codes and tokens instead of sharing passwords directly.

**2. What does OIDC have compared to OAuth 2.0?**
- [x] Authentication and id_token
- [ ] Faster Internet
- [ ] Automatic backup
- [ ] File compression

> Explanation: OIDC supplements the standardized identity information of "who the user is".

**3. What type of risks does PKCE mainly protect against?**
- [x] The authorization code was intercepted and used to redeem Token.
- [ ] Screen reflection
- [ ] Hard drive aging
- [ ] Missing font

> Explanation: An additional code_verifier needs to be provided when redeeming to invalidate the intercepted authorization code.
:::

:::challenge[🔥 Challenge]
Design the login and third-party login architecture for a new website: explain password hash selection, session cookie settings, why not use localStorage to save tokens, how to import OAuth/OIDC and PKCE, and how to revoke the session when logging out.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| OWASP Cheat Sheet Series | Validation and Session Best Practices | Free | Must Read Before Development |
| jwt.io | View JWT content (do not post real Token) | Free | Debugging and tutorials |
| OAuth 2.0 Playground | Interactive test authorization process | Free | Understand pkce/scope |
| Argon2 / bcrypt library | Password hashing | Open source | Select maintenance version by language |
:::

:::exam[🏆 Chapter Exam：Chapter 4]
**1. Which password hash is best for new systems?**
- [ ] MD5
- [ ] SHA-1
- [x] Argon2id
- [ ] CRC32

> Explanation: Argon2id is recommended for modern cryptographic hashes and is designed to be GPU and side channel resistant.

**2. What attributes are recommended for session cookies?**
- [x] HttpOnly vs. Secure vs. SameSite
- [ ] Only Path=/
- [ ] Readable and not expired
- [ ] without adding any attributes

> Explanation: The three items respectively prevent XSS theft, clear text interception and CSRF.

**3. What are the main concerns about storing JWT in localStorage?**
- [ ] Size limit 10 bytes
- [x] XSS can be stolen directly and is not easy to revoke immediately
- [ ] Cannot use HTTPS
- [ ] JSON is not supported

> Explanation: Priority should be given to HttpOnly Cookies or short-lived Tokens paired with strict CSP.

**4. What is the main purpose of OAuth 2.0’s access_token?**
- [ ] Change password
- [x] Access API resources based on authorization scope
- [ ] Encrypt hard drive
- [ ] Set up DNS

> Explanation: Access token is a certificate for accessing resources and should have a short validity period and a minimum scope.

**5. What is OIDC's id_token used for?**
- [x] Prove user identity
- [ ] Compress pictures
- [ ] index
- [ ] Backup database

> Explanation: id_token is a signed JWT containing the identity declaration.

**6. Which clients is Authorization Code + PKCE suitable for?**
- [ ] Server page only
- [ ] Only native apps
- [x] Applicable to web pages, SPA and mobile apps
- [ ] Not needed at all

> Explanation: PKCE is a modern OAuth best practice and works across all types of clients.

**7. What should I do when verifying the OAuth redirect_uri?**
- [ ] Accept any URL
- [x] Strictly compare against the default whitelist
- [ ] Only match domain name prefixes
- [ ] Leave it to the user to decide

> Explanation: Accurate comparison prevents authorization codes from being redirected to attackers.

**8. When the Session is logged out, what should the server do to really take effect?**
- [ ] Only clear front-end cookies
- [x] Also invalidate server-side session records
- [ ] Change password
- [ ] Refresh page

> Explanation: Only the client cookies are deleted, so you can still use them if your credentials are leaked.

**9. Why is "slowness" an advantage for password hashing?**
- [ ] Slows down normal login
- [x] Increase the cost of offline brute force cracking
- [ ] Save power
- [ ] Make the interface smoother

> Explanation: The cost of intentionality makes post-breach speculative attacks uneconomical.

**10. What is the most Habib scope principle for request?**
- [ ] It is easiest to authorize all
- [x] Only require the minimum permissions required to complete the function
- [ ] The more the merrier
- [ ] No need to check

> Explanation: Least privilege limits the scope of damage when credentials are compromised.
:::
