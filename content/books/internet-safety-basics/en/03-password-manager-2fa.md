---
title: 'Password managers and two-step verification'
order: 3
level: 1
minutes: 20
summary: 'Learn to use a password manager to put your passwords in a “safe”, so you only remember one master password, then turn on two-step verification so that nobody can log in even if they know your password.'
---

:::note[📌 Chapter overview]
The last chapter said “every website needs a different password” — but what if you cannot remember them all? This chapter teaches you two tools: a **password manager** remembers all your passwords for you, and **two-step verification** adds another lock on top of the password. Finally, it introduces the newest option, **passkeys**.
:::

## 3-1 What is a password manager

A **password manager** is a “password safe”: it stores the account names and passwords for all your websites, and you open it when you need them. You only need to remember one **master password** (it will be a big problem if you forget this one).

It has three advantages:

1. **Every website can have a different long password**: a password manager can generate long, random passwords, and you do not have to memorise them at all.
2. **Automatic filling**: it fills them in for you when you log in.
3. **Hard to phish**: it only fills in automatically on the address of the website you set it up for; on a fake website it will not fill anything in, which is a very good warning sign.

Common choices are:

| Type | Examples | Who it suits |
| --- | --- | --- |
| Built into a browser | The password manager in Chrome, Edge, Safari and Firefox | People who just want to get started |
| Standalone apps | Bitwarden (has a free version), 1Password, KeePassXC, Proton Pass | People who want to use it across browsers and phones |
| Built into a phone | “Passwords” / iCloud Keychain on iPhone, Google Password Manager on Android | People who mainly use a phone |

**Is it safe?** Before your passwords are stored, they are encrypted on your device (turned into content that cannot be read), and only then uploaded. Only you know the master password, and in normal circumstances even the service provider cannot see what you have stored.

:::tip[💡 Tip]
If you just want to try it out first, you can start with the password manager built into your browser. It is already much safer than “using the same password everywhere”.
:::

:::warning[⚠️ Common mistake]
“Isn't a password manager just putting all your passwords in one place, so that if it is stolen you lose everything?” — Quite the opposite. What it locks and protects is an encrypted safe; the biggest risk these days is actually “using the same password on every website”. Of course, the master password must be set strong enough.
:::

:::example[📝 Example 1: What problem does a password manager solve?]
**Task**: Xiaohua has accounts on 20 websites; he finds there are too many passwords to remember, so he uses `hua2024` everywhere. Explain how a password manager helps him.

**Steps**:

1. Xiaohua only needs to remember one master password.
2. The other 20 passwords are generated at random by the password manager, each one different.
3. They are filled in automatically when he logs in, so Xiaohua does not have to memorise them.

**Answer**: A password manager remembers all his passwords for him; he only remembers the master password and can still achieve “one password per website”.
:::

:::example[📝 Example 2: Which is safer?]
**Task**: Compare two approaches: (A) using the same password on every website; (B) using a password manager with a different password for each website. Which is safer?

**Steps**:

1. With A, if just one website leaks, your other accounts will be tried for login.
2. With B, even if one website leaks, the passwords on other websites are still different.
3. B also has the warning that a fake website will not be filled in automatically.

**Answer**: B is safer.
:::

:::quiz[🧠 Quiz 3-1]
**1. When you use a password manager, what do you only need to remember?**
- [x] One master password
- [ ] The passwords for all your websites
- [ ] The names of the websites

> Explanation: A password manager protects all your passwords with one master password; the other passwords are generated and saved by the manager.

**2. One advantage of a password manager is:**
- [x] Every website can have a different password
- [ ] You no longer need to set passwords
- [ ] It makes websites run faster

> Explanation: It can generate and remember different long passwords automatically, making “one password per website” easy.

**3. What about the statement “a password manager fills in your password automatically on fake websites”?**
- [x] False — it only fills in on the correct website address
- [ ] True — it fills in on any website
- [ ] It depends on the screen size

> Explanation: A password manager checks the address; a fake website usually will not be filled in, and that is a warning sign.
:::

## 3-2 Getting started with a password manager

When you use one for the first time, you can do this:

1. **Choose one**: the password manager built into your browser (for example Chrome or Edge), or a standalone app (for example the free version of Bitwarden).
2. **Set a master password**: use the “passphrase” method from the last chapter — four unrelated words, on the long side.
3. **Write a physical backup**: write the master password on paper and put it in a locked drawer at home. If you ever forget it, this is the last way back.
4. **Import your old passwords**: the password manager in a browser can usually import passwords you saved before.
5. **Turn on automatic filling**: then you do not have to type them in when you log in.
6. **Install it on your phone too**: Google Password Manager on Android and iCloud Keychain on iPhone are built in.
7. **Turn on two-step verification for the password manager itself**: this matters, because it is your most precious safe.

**Start with the most important accounts**: do not move all 50 websites in one go. First store the 5 most important accounts, such as email, bank, social media and school.

**What if I forget my master password?** Most password managers cannot recover your master password for you (that is why they are safe). So the physical backup is important, and any exported password backup should be kept safe too.

:::tip[💡 Tip]
Spend 10 minutes first and deal with only the three websites you use most. The hardest part of a password manager is starting; once you start, the rest goes smoothly.
:::

:::warning[⚠️ Common mistake]
Storing your master password in the notes app on your phone, in an email, or in a LINE message to yourself — these places can easily be opened by others too. Use paper, keep it somewhere only you can get to, and do not put it in an online service.
:::

:::example[📝 Example 1: Planning the migration steps]
**Task**: Xiaomei decides to use a password manager. Her passwords are all saved directly in her browser, and she has three important accounts on websites. What should she do first?

**Steps**:

1. First install/enable the password manager and set the master password.
2. First import the passwords already saved in the browser.
3. Then store the most used important accounts (email, bank, social media) one by one, and use the manager to change them to new strong passwords.

**Answer**: Set the master password → import the old passwords → change the passwords of the important accounts one by one.
:::

:::example[📝 Example 2: Forgotten the master password?]
**Task**: Xiaoming uses a password manager but has forgotten his master password. He did not make a physical backup either. What might happen?

**Steps**:

1. A password manager does not keep the master password in plain text.
2. Without a backup method, it cannot be unlocked.
3. So beforehand you should write a paper backup of the master password and keep it somewhere safe.

**Answer**: It may not be possible to get it back. Prepare a physical backup of the master password in advance.
:::

:::quiz[🧠 Quiz 3-2]
**1. When you first start using a password manager, which accounts should you deal with first?**
- [x] The 3 to 5 most important accounts
- [ ] All 50 accounts, moved in one go
- [ ] The accounts you only use for watching videos

> Explanation: Start with the most important and most used accounts; it is less likely that you will give up because there are too many.

**2. If you forget the master password, what can help?**
- [x] A paper backup written in advance and kept somewhere safe
- [ ] The password manager will send it back to you by email
- [ ] There is certainly nothing that can be done, so do not worry about it

> Explanation: Most password managers do not keep your master password, so a physical backup made in advance matters.

**3. Why should you turn on two-step verification for the password manager itself?**
- [x] Because it looks after all your passwords, so it matters most
- [ ] Because it is more fun that way
- [ ] Because you cannot save passwords without it

> Explanation: A password manager is a safe, so it most deserves extra protection.
:::

## 3-3 Two-step verification (2FA): one more lock

**Two-step verification** (also called 2FA, or multi-factor authentication) means: when you log in, besides the password, you need a second kind of proof.

- The first: something you **know** (your password).
- The second: something you **have** (your phone, an authenticator app, a physical security key).

Even if a bad person knows your password, they cannot log in without the second proof.

Three common methods:

| Method | How it works | Security |
| --- | --- | --- |
| SMS code | Your phone receives a 6-digit number | Most common, but weaker (it can be intercepted or diverted) |
| Authenticator app | An app such as Google Authenticator, Microsoft Authenticator or Aegis generates a number every 30 seconds | Good; recommended |
| Passkey / physical key | Use a fingerprint, face recognition or a USB key | Strongest; hardest to phish |

**How do you turn it on?** On most websites the settings path looks similar: account/security settings → two-step verification → enter your password → scan the QR code (with the authenticator app) → enter the number shown in the authenticator → done.

**Important: keep the “backup codes” safe.** When you set it up, the website usually gives you a set of one-time backup codes that you can use to log in if your phone is lost. Print them out or write them down, and keep them somewhere safe.

:::tip[💡 Tip]
Turn on two-step verification for your “email account” first — it is the most important account. Once that works, slowly turn it on for your other accounts.
:::

:::warning[⚠️ Common mistake]
“Someone called saying they are customer service for the platform and asked me to read out a verification code to confirm my identity.” — **Do not**. A two-step verification code can only be used to log in; do not give it to anyone who asks. Calls like this are mostly scams.
:::

:::example[📝 Example 1: The password leaked, but…]
**Task**: Xiaohua's social media password has leaked, but he has two-step verification turned on. What happens when a bad person tries to log in?

**Steps**:

1. The bad person enters the email address and password.
2. The website asks for the second step (the number in the authenticator).
3. The bad person does not have his phone or authenticator, and cannot guess the number.
4. The login fails, and the website also notifies Xiaohua of a suspicious login.

**Answer**: Even though the password has leaked, the bad person still cannot pass the second step and cannot log in.
:::

:::example[📝 Example 2: Which should you choose?]
**Task**: Compare “SMS code” and “authenticator app”. Which is usually safer? Why?

**Steps**:

1. An SMS code is sent to your mobile phone number, and can be intercepted if the number is diverted.
2. The numbers generated by an authenticator app are calculated on your phone and do not go through SMS.
3. Therefore an authenticator app is usually safer than SMS.

**Answer**: An authenticator app is safer; if the website offers passkeys, that is even better.
:::

:::quiz[🧠 Quiz 3-3]
**1. What does two-step verification mean?**
- [x] Besides the password, you need a second proof to log in
- [ ] You have to type your password twice
- [ ] You have to use two computers

> Explanation: Two-step verification is “password plus another proof”, not just typing the password twice.

**2. Which of the following is a second proof?**
- [x] The 6-digit number generated by an authenticator app
- [ ] The user's name
- [ ] The website's address

> Explanation: The code generated by an authenticator is “something you have”, which counts as the second proof.

**3. What should you do with the “backup codes” a website gives you?**
- [x] Keep them somewhere safe
- [ ] It does not matter if you throw them away
- [ ] Post them straight on a social media website

> Explanation: Backup codes are used to log in when your phone is lost, so keep them properly.

**4. Someone claiming to be customer service asks you to read out a verification code. What should you do?**
- [x] Refuse, and call the official phone number to ask
- [ ] Read it out to them
- [ ] Give them half of it

> Explanation: A verification code is only used to log in, and official staff will not ask you to read it out; this is usually a scam call.
:::

## 3-4 Passkeys and newer methods

A newer method called a **passkey** lets you log in without typing a password, using your fingerprint, face recognition or phone unlock instead.

Its advantages are:

1. **Hard to phish**: a passkey is tied to a website, so a fake website cannot use it.
2. **No password to memorise**: so there is no need to worry about passwords being guessed or leaked.
3. **Stored only on your device**: your face and fingerprint data stay on your phone and are not sent to the website.

Common uses today:

- Google, Microsoft and Apple accounts all support passkeys.
- Many social media websites and banks are adding support too.
- As with anything else, prepare a **backup method** (another device or backup codes) so that a broken phone does not lock you out.

**Do you still need passwords and two-step verification?** Yes. Many websites do not support passkeys yet; and as long as there are places where you still log in with a password, two-step verification remains important. The rule is: **use a passkey where you can, and password + two-step verification where you cannot.**

:::tip[💡 Tip]
When you see a “Sign in with a passkey” button, feel free to try it. It does not replace your password; it adds a safer way to log in.
:::

:::warning[⚠️ Common mistake]
“My family can unlock my phone with face recognition, so passkeys are not safe.” — Make sure the device itself is locked (with a password or biometrics), and do not share accounts. The security of a passkey is only as good as the lock on your phone.
:::

:::example[📝 Example 1: Why are passkeys more resistant to phishing?]
**Task**: Xiaohua receives an email from a fake bank and clicks the link to a fake website. If he usually uses a “password”, what happens? What if he uses a passkey?

**Steps**:

1. The fake website asks him to type in his account name and password → the password may be stolen.
2. The fake website is not the bank's real website, so it cannot use his passkey.
3. Therefore an account that uses a passkey cannot be logged in to on a fake website.

**Answer**: With a password it may be tricked out of him; a passkey is tied to the correct website and cannot be used on a fake one.
:::

:::example[📝 Example 2: What should you prepare?]
**Task**: Xiaomei wants to use a passkey to log in, but she worries about what happens if her phone is lost. What should she prepare?

**Steps**:

1. Set up a backup way to log in (another device that is already logged in, or backup codes).
2. Check that the backup method is protected too (for example, it has a lock).
3. Put the backup method somewhere safe, and do not tell anyone.

**Answer**: Prepare a backup device or backup codes in advance, so that you are not locked out if your phone is lost.
:::

:::quiz[🧠 Quiz 3-4]
**1. What is usually used to unlock a passkey?**
- [x] A fingerprint, face recognition or phone unlock
- [ ] An SMS verification code
- [ ] A phone call to customer service

> Explanation: A passkey usually confirms your identity with the device's own biometrics or screen lock, with no need to type a password.

**2. Why are passkeys hard to phish?**
- [x] They are tied to a website, so a fake website cannot use them
- [ ] Because they block all adverts
- [ ] Because they require a very long password

> Explanation: A passkey is tied to a website; a fake website cannot trigger the correct passkey, so it cannot be used.

**3. Now that you have a passkey, is two-step verification still needed?**
- [x] Yes, because many websites do not support passkeys yet
- [ ] Not at all
- [ ] The two conflict with each other

> Explanation: During the transition, many websites still use password login, so two-step verification is still necessary.

**4. When using a passkey, what is it best to prepare?**
- [x] A backup way to log in or backup codes
- [ ] Sticking your password on the screen
- [ ] Borrowing someone else's phone to log in

> Explanation: If your phone is lost or broken, a backup method can help you log in to your account.
:::

:::try[🧪 Try it]
Choose an account you use most often (email or a social media website) and look in the “Security” settings for “two-step verification”. If it is not on yet, turn it on today with an authenticator app, and write down the backup codes and keep them safe.
:::

:::challenge[🔥 Challenge]
Make yourself a “master password backup card”: write the name of the password manager and the master password on a piece of paper, and keep it somewhere safe at home (do not photograph it, and do not save it on a computer). Then think: who else knows this place?
:::

:::key[🔑 Key terms]
**Password manager**: an encrypted “password safe” where you only need to remember one master password. **Master password**: the password that unlocks your password manager; make it long and easy to remember. **Two-step verification (2FA)**: at login, besides the password, a second proof is needed, such as a code from an authenticator. **Authenticator app**: an app that generates a 6-digit code every 30 seconds (for example Google Authenticator, Microsoft Authenticator, Aegis). **Backup codes**: one-time codes given by a website, used to log in when your phone is lost. **Passkey**: a newer way to log in with a fingerprint or face unlock, with no password to type.
:::

:::exam[🏆 Chapter 3 test]
**1. What is the main function of a password manager?**
- [x] It remembers all your passwords for you; you only remember the master password
- [ ] It remembers phone numbers for you
- [ ] It makes your computer faster

> Explanation: A password manager keeps your passwords for you; you only need to remember the master password.

**2. When using a password manager, which password is the most important?**
- [x] The master password
- [ ] The password for a shopping website
- [ ] The Wi-Fi password

> Explanation: The master password unlocks the safe, so it is the most important password.

**3. What is a common form of the second step in two-step verification?**
- [x] A 6-digit code generated by an authenticator app
- [ ] Typing in your account name
- [ ] Typing your password twice

> Explanation: The second step is something you “have”, such as a code from an authenticator.

**4. Which of the following verification methods is usually the safest?**
- [x] A passkey or a physical security key
- [ ] An SMS code
- [ ] A password written only on a sticky note

> Explanation: Passkeys and physical security keys are the hardest to phish.

**5. What should you do with the backup codes a website provides?**
- [x] Keep them somewhere safe
- [ ] Post them publicly
- [ ] Just throw them away

> Explanation: Backup codes are used to log in when your phone is lost, so keep them properly.

**6. Someone claiming to be customer service asks you for a verification code. This is most likely:**
- [x] A scam
- [ ] A normal procedure
- [ ] A website feature

> Explanation: A verification code can only be used to log in; official staff will not ask you for it, and this is usually a scam.

**7. Can a password manager (a proper service) see the passwords you have stored?**
- [x] Normally not, because the content is encrypted
- [ ] Yes, it can see all of them
- [ ] It publishes them automatically

> Explanation: Passwords are encrypted on your device before being uploaded, so in normal circumstances even the service provider cannot see them.

**8. Which of the following about passkeys is correct?**
- [x] No password to type; you unlock with a fingerprint or face recognition
- [ ] You need an SMS verification code
- [ ] The code changes every 30 seconds

> Explanation: A passkey uses the device's biometrics or lock to authenticate, with no need to enter a password.

**9. What is the best preparation in case you forget your password manager's master password?**
- [x] Write a paper backup and keep it somewhere safe
- [ ] Write the master password on your computer desktop
- [ ] Post it on a social media website

> Explanation: Only a paper backup kept somewhere safe can save you from being locked out if you forget the master password.

**10. What is recommended when you first start using a password manager?**
- [x] Start with the 3 to 5 most important accounts
- [ ] Deal with all 50 accounts at once
- [ ] Delete all your passwords first

> Explanation: Start with the most important accounts; you are less likely to be put off by the number and give up.
:::
