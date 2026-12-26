---
title: 'Multi-factor authentication and pass keys'
order: 3
level: 2
minutes: 22
summary: 'Compare the anti-phishing capabilities of the three verification factors and various types of MFA, and understand why Passkey/FIDO2 can end the risk of password leakage.'
---

:::note[📌 Chapter Focus]
No matter how strong your password is, it can still be phished or leaked. Multi-factor authentication means that "knowing the password" no longer equals "being able to log in", and the pass key makes phishing difficult to the extreme.
:::

## 3-1 验证三要素与 MFA 强度排序

Verification of identity relies on three types of factors:

| Elements | Meaning | Examples |
| --- | --- | --- |
| What you know (Knowledge) | Secrets in the brain | Passwords, code phrases, PINs |
| What you own (Possession) | Physical or device key | Mobile phone, security key, pass key |
| You are (Inherence) | Physiological characteristics | Fingerprints, facial recognition |

**多因子验证（MFA）**要求至少**两类不同要素**；同一类 stacking（密码＋安全问题）不算真正的 MFA。 Roughly ranked by strength:

```text
通行金鑰／FIDO2 硬體金鑰  >  TOTP 驗證器 App  >  推播確認  >  簡訊 OTP  >  僅密碼
```

Among them, SMS OTP is better than nothing, but it is susceptible to SIM swap fraud and SMS interception; the TOTP of the authenticator app does not rely on telecom operators and is more secure.

:::example[📝 Example 1：判断是否为真正 MFA]
**Question:** 某网站要求「密码＋两题安全问题」，另一网站要求「密码＋验证器 App 六位码」。 Which is the real MFA?

**Steps:**

1. 密码与安全问题都属「你知道的」，只有一个要素。
2. 密码（ Know ）＋ TOTP（你拥有的手机／金钥）跨越两类要素。
3. The correct answers of the former are often tricked out by social engineering, and their strength is also weak.

**Answer:** 后者是真正 MFA；前者只是两个同类要素。
:::

:::example[📝 Example 2：为简讯 OTP 的风险举例]
**Question:**  attacker 伪装成电信客服，骗门市人员将受害者门号补发新 SIM 卡。 What happens next?

**Steps:**

1. 新 SIM 卡可接收该门号所有简讯。
2. 攻击者点「忘记密码」后，简讯 OTP 直接落到他手上。
3. 若该帐号仅靠简讯 OTP，就容易失守。

**Answer:** 这是 SIM swap 攻击；重要帐号应改用 TOTP 或通行金钥。
:::

:::try[🧪 Try It]
Check your main mailbox, online banking, and password manager: Which MFA is enabled in each? Make a list of those who should upgrade from SMS to TOTP or passkeys.
:::

:::key[🔑 Key Terms]
**MFA **：要求两种以上不同验证要素的机制。** TOTP **：基于时间的一次性密码，每 30 秒更新，由验证器 App 产生。** SIM swap **: An attack in which scammers pretend to issue replacement SIM cards to take over SMS verification.
:::

:::quiz[🧠 Quick Quiz 3-1]
**1. 下列哪组属于真正的多因子验证？**
- [ ] Password + security question
- [x] 密码＋验证器 App 的 TOTP
- [ ] Two sets of different passwords
- [ ] Fingerprint + face

> Explanation: 密码属「知道的」，TOTP 属「拥有的」，跨越两类要素。

**2. 相较于简讯 OTP，TOTP 的主要优势是？**
- [ ] larger font size
- [x] 不依赖电信门号，抵抗 SIM swap
- [ ] Never need to update
- [ ] No password required

> Explanation: TOTP 在本机装置计算，不经简讯通道。

**3. 验证三要素不包含下列哪一项？**
- [ ] you know
- [ ] what you have
- [ ] You are
- [x] what you like

> Explanation: 三要素为知识、持有与固有特征。
:::

## 3-2 TOTP、简讯与硬体金钥的差异

| Method | Anti-phishing | Anti-SIM swap | Convenience | Suitable |
| --- | --- | --- | --- | --- |
| SMS OTP | Low (can be forwarded immediately for phishing) | Low | High | For backup only |
| TOTP App | Medium (still need to identify real and fake websites) | High | Medium | Most accounts |
| Push confirmation | Medium (beware of incorrect approval bombing) | High | High | Matching number comparison |
| Hardware security key (FIDO2) | High (bound domain) | High | Medium | High value account |

When setting up TOTP, the service will display a set of **OTP secrets** or QR codes. Please print out the recovery code or save it in the secure note of the password manager; it can be recovered if the phone is lost.

**MFA fatigue **: After obtaining the password, the attacker repeatedly triggers login notifications, forcing the user to click "Approve". Various services have gradually added "digital matching" to prevent accidental clicks.

:::example[📝 Example 1：Choose an MFA Plan]
**Question:** A reporter deals with sensitive sources, and his main mailbox is often targeted for phishing. Which MFA should be preferred?

**Steps:**

1. Text messages can be SIM swapped and forwarded instantly.
2. TOTP can still be stolen instantly by reverse proxy phishing.
3. The FIDO2 hardware key will verify the website domain, fake domain names cannot pass, and it is the most resistant to phishing.

**Answer:** 选 FIDO2／通行金钥（另备一支 备用 金钥作备援）。
:::

:::example[📝 Example 2：Prevent push fatigue bombing]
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
**TOTP **: Time-based One-Time Password, generates one-time code based on time and shared seed.** MFA fatigue **: A social engineering technique that bombards users with fatigue with a large number of push notifications.** Recovery code **: A one-time backup code used to restore MFA if the device is lost.
:::

:::quiz[🧠 Quick Quiz 3-2]
**1. Which MFA is most resistant to phishing sites?**
- [ ] SMS OTP
- [x] FIDO2/pass key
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

**Passkey** is the user-friendly name for FIDO2/WebAuthn. When registering, the device generates a set of ** asymmetric key pairs **: the private key remains on the device (or is synchronized to the trusted ecosystem), and the public key is given to the website.

When logging in, the website sends a random challenge, and the device signs and sends it back with a private key; the browser will tie the **source domain** into the verification. Even if you click on the `examp1e.com` fake website, it cannot get the `example.com` key and the signature will not pass.

```text
註冊：裝置生成 (私鑰, 公鑰) → 公鑰存於網站
登入：網站送 challenge + 網域 → 裝置核對網域 → 用私鑰簽章 → 網站用公鑰驗證
```

Advantages:**No password can be leaked, anti-phishing, anti-credential collision, faster login** (usually paired with fingerprint or face unlock). Things to note:

- The synchronized pass key relies on a cloud account (such as Apple/Google/Microsoft) and its MFA. Please take care of the security of the account first.
- It is recommended to register **two** pass keys (such as mobile phone + hardware key) for important services at the same time to avoid losing a single device and being locked out.
- Some services still retain password login as a backup. Remember to close unnecessary backup paths or tighten protection.

:::example[📝 Example 1：Explain why access keys are resistant to phishing]
**Question:** The attacker sets up a `bank-login-secure.example` fake page to trick the victim into logging in with a passkey. Why can't it succeed?

**Steps:**

1. The pass key is bound to a regular domain (such as `bank.com`) when registering.
2. The browser checks whether the current domain and key binding match.
3. When the domain does not match, the device does not issue a response to the challenge, and the attacker does not obtain replayable credentials.

**Answer:** Domain binding prevents fake websites from getting valid signatures even if they are deceived.
:::

:::example[📝 Example 2：Planning access key backup]
**Question:** Xiaomei only created a pass key on one mobile phone. After the mobile phone fell into the water, she was unable to log in to online banking. How to prevent it?

**Steps:**

1. Register a second pass key for the same service on another trusted device or physical security key.
2. Keep and properly store the recovery code provided by the service.
3. A synchronized key confirms that the cloud account has Strong MFA enabled.

**Answer:** At least two pass keys + recovery codes to avoid single points of failure.
:::

:::try[🧪 Try It]
Choose an important service that supports Passkey, register two passkeys (such as mobile phone + hardware key), and actually log out and then log in with the passkey for verification.
:::

:::key[🔑 Key Terms]
**Passkey **: Asymmetric key login credential based on FIDO2/WebAuthn, anti-phishing and password-free.** challenge **: A random number generated by the website when logging in to prevent replays.** Domain binding **: The certificate is only valid for the legal domain at the time of registration.
:::

:::quiz[🧠 Quick Quiz 3-3]
**1. What is the core mechanism of pass key to resist phishing?**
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

**3. What should I pay special attention to when using synchronized pass keys?**
- [x] The cloud account itself (Apple/Google/Microsoft)
- [ ] Browser bookmarks
- [ ] DNS cache
- [ ] printer

> Explanation: Cloud accounts can synchronize private keys and are the new root of trust.
:::

:::challenge[🔥 Challenge]
Design an "Account Protection Upgrade Plan" for a family: use the pass key + backup key for the main mailbox and online banking, use TOTP for other services, and list the steps for recovery code storage, old SMS OTP removal, and annual review.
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

**7. Why is it recommended to register two pass keys for important services?**
- [ ] Speed ​​up login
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

**10. What is the root of trust for synchronized pass keys?**
- [x] Cloud account and its MFA
- [ ] Router model
- [ ] SIM card
- [ ] Browser themes

> Explanation: If the cloud account is compromised, the private key may be synchronized and must be reinforced as a priority.
:::
