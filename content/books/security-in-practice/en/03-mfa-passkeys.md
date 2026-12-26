---
title: 'Multi-factor authentication and passkeys'
order: 3
level: 2
minutes: 22
summary: 'Compare the anti-phishing capabilities of the three verification factors and various types of MFA, and understand why Passkey/FIDO2 can end the risk of password leakage.'
---

:::note[📌 Chapter Focus]
Even a strong password can be phished or leaked. Multi-factor authentication means knowing the password no longer equals being able to log in, and passkeys push phishing to the limit.
:::

## 3-1 The three authentication factors and MFA strength

Verifying identity relies on three kinds of factors:

| Factor | Meaning | Examples |
| --- | --- | --- |
| Something you know (Knowledge) | A secret in your memory | Password, passphrase, PIN |
| Something you have (Possession) | A physical or device-bound key | Phone, security key, passkey |
| Something you are (Inherence) | A biometric trait | Fingerprint, face recognition |

**Multi-factor authentication (MFA)** requires at least**two different kinds of factors**. Stacking two factors of the same kind (a password plus security questions) is not real MFA. Roughly ranked from strongest to weakest:

```text
Passkey / FIDO2 hardware key  >  TOTP authenticator app  >  Push approval  >  SMS OTP  >  Password only
```

SMS OTP is still better than nothing, but it is vulnerable to SIM-swap fraud and message interception. TOTP in an authenticator app does not depend on the mobile carrier and is considerably safer.

:::example[📝 Example 1: Telling real MFA from fake MFA]
**Question:** Site A asks for "a password plus two security questions"; Site B asks for "a password plus a six-digit code from an authenticator app". Which one is real MFA?

**Steps:**

1. A password and security questions are both "something you know" — only one factor.
2. A password (knowledge) plus a TOTP code generated on your phone (possession) spans two factors.
3. Security questions are also easy to uncover through social engineering, so they add little strength.

**Answer:** Site B uses real MFA; Site A only asks for two items of the same kind.
:::

:::example[📝 Example 2: The risk of SMS OTP]
**Question:** An attacker impersonates a telecom support agent and tricks a store clerk into issuing a replacement SIM card for the victim's number. What can happen next?

**Steps:**

1. The new SIM card receives all SMS messages sent to that number.
2. The attacker clicks "Forgot password", and the SMS OTP lands in their hands.
3. If the account relies only on SMS OTP, it is compromised.

**Answer:** This is a SIM-swap attack. High-value accounts should use TOTP or passkeys instead.
:::

:::try[🧪 Try It]
Check your main email, online banking, and password manager: what kind of MFA does each use? List the accounts that should be upgraded from SMS OTP to TOTP or passkeys.
:::

:::key[🔑 Key Terms]
**MFA**: Authentication that requires two or more different kinds of factors.**TOTP**: Time-based One-Time Password, a code refreshed every 30 seconds by an authenticator app.**SIM swap**: An attack in which scammers impersonate the victim to get a replacement SIM card and take over SMS verification.
:::

:::quiz[🧠 Quick Quiz 3-1]
**1. Which of the following is real MFA?**
- [ ] Password + security question
- [x] Password + TOTP from an authenticator app
- [ ] Two different passwords
- [ ] Fingerprint + face recognition

> Explanation: A password is "something you know" and TOTP is "something you have", so the two span different factor categories.

**2. Compared with SMS OTP, what is the main advantage of TOTP?**
- [ ] Larger font size
- [x] It does not depend on a phone number and resists SIM swap
- [ ] It never needs to be renewed
- [ ] It removes the need for a password

> Explanation: TOTP is calculated locally on the device and never travels over the SMS channel.

**3. Which of the following is NOT one of the three authentication factors?**
- [ ] Something you know
- [ ] Something you have
- [ ] Something you are
- [x] Something you like

> Explanation: The three factors are knowledge, possession, and inherence.
:::

## 3-2 TOTP、简讯与硬体金钥的差异

| Method | Anti-phishing | Anti-SIM swap | Convenience | Suitable |
| --- | --- | --- | --- | --- |
| SMS OTP | Low (can be forwarded immediately for phishing) | Low | High | For backup only |
| TOTP App | Medium (still need to identify real and fake websites) | High | Medium | Most accounts |
| Push confirmation | Medium (beware of incorrect approval bombing) | High | High | Matching number comparison |
| Hardware security key (FIDO2) | High (bound domain) | High | Medium | High value account |

When setting up TOTP, the service will display a set of **OTP secrets** or QR codes. Please print out the recovery code or save it in the secure note of the password manager; it can be recovered if the phone is lost.

**MFA fatigue**: After obtaining the password, the attacker repeatedly triggers login notifications, forcing the user to click "Approve". Various services have gradually added "digital matching" to prevent accidental clicks.

:::example[📝 Example 1: Choose an MFA Plan]
**Question:** A reporter deals with sensitive sources, and his main mailbox is often targeted for phishing. Which MFA should be preferred?

**Steps:**

1. Text messages can be SIM swapped and forwarded instantly.
2. TOTP can still be stolen instantly by reverse proxy phishing.
3. The FIDO2 hardware key will verify the website domain, fake domain names cannot pass, and it is the most resistant to phishing.

**Answer:** 选 FIDO2／通行金钥（另备一支 备用 金钥作备援）。
:::

:::example[📝 Example 2: Prevent push fatigue bombing]
**Question:** The user received more than a dozen login approval push requests in the middle of the night and almost clicked on it. What protections can be avoided?

**Steps:**

1. 启用「必须输入画面上号码」的配对确认。
2. 拒绝并回报，立即更改密码检查是否有外泄。
3. Use TOTP or hardware keys instead if necessary, and limit login sources.

**Answer:** Turn off one-click approval, use digital pairing or stronger MFA instead, and don’t press by mistake due to fatigue.
:::

:::try[🧪 Try It]
Set both TOTP and recovery codes for your main mailbox, and save the recovery codes in a safe location separate from your phone; add a hardware key if your service supports it.
:::

:::key[🔑 Key Terms]
**TOTP**: Time-based One-Time Password, generates one-time code based on time and shared seed.** MFA fatigue**: A social engineering technique that bombards users with fatigue with a large number of push notifications.** Recovery code**: A one-time backup code used to restore MFA if the device is lost.
:::

:::quiz[🧠 Quick Quiz 3-2]
**1. Which MFA is most resistant to phishing sites?**
- [ ] SMS OTP
- [x] FIDO2/passkey
- [ ] security issues
- [ ] SMS + voice

> Explanation: FIDO2 will verify the source domain, and fake websites cannot obtain valid signatures.

**2. What should I save specifically when setting up TOTP in case I lose my phone?**
- [ ] Screen brightness settings
- [x] Recovery code or OTP seed
- [ ] Wi-Fi password
- [ ] browser cache

> Explanation: The recovery code/seed is the basis for rebinding the validator.

**3. I repeatedly receive login approval notifications, asking you to click "Agree", maybe?**
- [ ] System update
- [x] MFA fatigue bombing
- [ ] Log in normally
- [ ] Battery alarm

> Explanation: The attacker already has the password and is trying to trick the user into accidentally pressing the authorization key.
:::

## 3-3 通行金钥与 FIDO2：抵抗钓鱼

**Passkey** is the user-friendly name for FIDO2/WebAuthn. When registering, the device generates a set of** asymmetric key pairs **: the private key remains on the device (or is synchronized to the trusted ecosystem), and the public key is given to the website.

When logging in, the website sends a random challenge, and the device signs and sends it back with a private key; the browser will tie the **source domain** into the verification. Even if you click on the `examp1e.com` fake website, it cannot get the `example.com` key and the signature will not pass.

```text
註冊：裝置生成 (私鑰, 公鑰) → 公鑰存於網站
登入：網站送 challenge + 網域 → 裝置核對網域 → 用私鑰簽章 → 網站用公鑰驗證
```

Advantages:**No password can be leaked, anti-phishing, anti-credential collision, faster login** (usually paired with fingerprint or face unlock). Things to note:

- The synchronized passkey relies on a cloud account (such as Apple/Google/Microsoft) and its MFA. Please take care of the security of the account first.
- It is recommended to register **two** passkeys (such as mobile phone + hardware key) for important services at the same time to avoid losing a single device and being locked out.
- Some services still retain password login as a backup. Remember to close unnecessary backup paths or tighten protection.

:::example[📝 Example 1: Explain why access keys are resistant to phishing]
**Question:** The attacker sets up a `bank-login-secure.example` fake page to trick the victim into logging in with a passkey. Why can't it succeed?

**Steps:**

1. The passkey is bound to a regular domain (such as `bank.com`) when registering.
2. The browser checks whether the current domain and key binding match.
3. When the domain does not match, the device does not issue a response to the challenge, and the attacker does not obtain replayable credentials.

**Answer:** Domain binding prevents fake websites from getting valid signatures even if they are deceived.
:::

:::example[📝 Example 2: Planning access key backup]
**Question:** Mei only created a passkey on one mobile phone. After the mobile phone fell into the water, she was unable to log in to online banking. How to prevent it?

**Steps:**

1. Register a second passkey for the same service on another trusted device or physical security key.
2. Keep and properly store the recovery code provided by the service.
3. A synchronized key confirms that the cloud account has Strong MFA enabled.

**Answer:** At least two passkeys + recovery codes to avoid single points of failure.
:::

:::try[🧪 Try It]
Choose an important service that supports Passkey, register two passkeys (such as mobile phone + hardware key), and actually log out and then log in with the passkey for verification.
:::

:::key[🔑 Key Terms]
**Passkey**: Asymmetric key login credential based on FIDO2/WebAuthn, anti-phishing and password-free.** challenge**: A random number generated by the website when logging in to prevent replays.** Domain binding**: The certificate is only valid for the legal domain at the time of registration.
:::

:::quiz[🧠 Quick Quiz 3-3]
**1. What is the core mechanism of passkey to resist phishing?**
- [ ] Password is very long
- [x] The key is bound to the legal domain, and fake websites cannot obtain the signature.
- [ ] Change password regularly
- [ ] No internet required

> Explanation: WebAuthn verifies the source domain before signing.

**2. What is the cryptography used behind the passkey?**
- [ ] Symmetric encryption
- [x] Asymmetric key pair (private key signature, public key verification)
- [ ] One-way checksum
- [ ] classical replacement

> Explanation: The private key does not leave the device, and the website only saves the public key.

**3. What should I pay special attention to when using synchronized passkeys?**
- [x] The cloud account itself (Apple/Google/Microsoft)
- [ ] Browser bookmarks
- [ ] DNS cache
- [ ] printer

> Explanation: Cloud accounts can synchronize private keys and are the new root of trust.
:::

:::challenge[🔥 Challenge]
Design an "Account Protection Upgrade Plan" for a family: use the passkey + backup key for the main mailbox and online banking, use TOTP for other services, and list the steps for recovery code storage, old SMS OTP removal, and annual review.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Bitwarden / 1Password Authenticator | Generate TOTP and manage it along with passwords | Free/Paid | Already using a password manager |
| YubiKey 5 series | FIDO2 hardware key | Paid | Preferred for high-value accounts |
| Google Authenticator / Aegis | Standalone TOTP App | Free | Aegis open source and exportable |
| passkeys.io | Learn and test passkeys | Free | Tutorial |
:::

:::exam[🏆 Chapter Exam：Chapter 3]
**1. What do the "two factors" in MFA mean?**
- [ ] Two sets of passwords
- [x] Two different types of verification factors
- [ ] two computers
- [ ] Log in twice

> Explanation: Must span at least two categories of "Know/Have/Self".

**2. What is the main weakness of SMS OTP?**
- [ ] too slow
- [x] SIM swap and SMS interception/forwarding risks
- [ ] Cannot enter
- [ ] Can only be used on mobile phones

> Explanation: Telecom channels and customer service processes become attack surfaces.

**3. How often is the TOTP six-digit code updated (common setting)?**
- [x] every 30 seconds
- [ ] each year
- [ ] Never change
- [ ] every 24 hours

> Explanation: The industry generally uses 30 seconds as a time step.

**4. What is the "fatigue bombing" protection for pushing MFA?**
- [ ] Close MFA
- [x] Enable digital pairing or use anti-phishing MFA instead
- [ ] Click several times to agree
- [ ] Change SMS

> Explanation: Numeric pairing requires users to see the code displayed on the login page.

**5. Where is the private key of FIDO2/WebAuthn stored?**
- [ ] website database
- [x] User device or security key
- [ ] Public DNS
- [ ] Customer service system

> Explanation: The private key does not leave the device, and the website only stores the public key.

**6. When logging in with a passkey, what does the browser verify to prevent phishing?**
- [x] Source domain
- [ ] font size
- [ ] Screen resolution
- [ ] Battery power

> Explanation: If the source does not match the registered domain, a valid signature will not be generated.

**7. Why is it recommended to register two passkeys for important services?**
- [ ] Speed up login
- [x] Avoid being unable to log in due to loss of a single device
- [ ] Increase password strength
- [ ] Bypass MFA

> Explanation: Redundant devices reduce the risk of single points of failure.

**8. Why is the security question "your mother's name" inappropriate for an MFA?**
- [ ] too hard to remember
- [x] Belongs to the same type of knowledge and is often found in social media
- [ ] Cannot enter symbols
- [ ] Not long enough

> Explanation: It is neither an independent factor nor can be guessed by social engineering or public information.

**9. What are the additional advantages of hardware security keys over TOTP?**
- [x] Anti-instant reverse proxy phishing
- [ ] No need for internet at all
- [ ] Can automatically reset password
- [ ] No registration required

> Explanation: Domain binding makes it impossible for reverse proxies to forge the source.

**10. What is the root of trust for synchronized passkeys?**
- [x] Cloud account and its MFA
- [ ] Router model
- [ ] SIM card
- [ ] Browser themes

> Explanation: If the cloud account is compromised, the private key may be synchronized and must be reinforced as a priority.
:::
