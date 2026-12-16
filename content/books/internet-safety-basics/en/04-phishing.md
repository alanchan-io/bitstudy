---
title: 'Phishing websites and fake messages'
order: 4
level: 1
minutes: 20
summary: 'What phishing is, how to recognise a fake website from its web address, the telltale signs of fake emails and fake text messages, and how to check a suspicious message you receive.'
---

:::note[📌 Chapter overview]
**Phishing** is the trick scammers use most: pretending to be a bank, delivery company or social media website you trust, and tricking you into clicking a link or typing in your password. This chapter teaches you to recognise a fake website from its web address, spot the flaws in a fake message, and follow three steps when you receive a suspicious message.
:::

## 4-1 What is phishing

**Phishing** is pretending to be an organisation or person you trust, sending you a message, and luring you into handing over information or clicking a link “yourself”.

It is like fishing: a bad person throws out a bait that looks tasty and waits for the fish to bite. Common “baits” are:

| Pretending to be | Typical line | What they actually want |
| --- | --- | --- |
| A bank | “Your account is abnormal — please log in to confirm” | Your online banking account name and password |
| A delivery company | “Your parcel could not be delivered — please pay the extra postage” | Your credit card details |
| A social media website | “Your account has been reported — please verify it” | Your account name and password |
| A government body | “You have an unpaid fine”, “tax refund notice” | Personal data and your credit card |
| A friend you know | “I've changed phones — help me receive a verification code” | Your verification code |
| A shopping website | “Your order has been charged twice — please contact customer service” | To get you to call a fake customer-service line |

Bad people send these messages in many ways: email, text message, messaging apps (LINE, Messenger, WhatsApp), social media direct messages, adverts in search engines, even QR codes or phone calls.

**The key point**: what phishing wants is not to “hack into your computer” but for “you to type your password in yourself”. So the way to guard against it is to **look carefully and check thoroughly**.

:::tip[💡 Tip]
The more famous the brand, the more often it is impersonated. When you see a message from a “bank”, “online shop”, “delivery company” or “social media site”, first assume it might be fake, then check.
:::

:::warning[⚠️ Common mistake]
“That web page looks exactly like the bank, so it must be real, right?” — A fake website can copy the real one exactly, including the images and the logo. What you need to look at is not whether it “looks like” the real site, but the **web address** (the next section teaches you how).
:::

:::example[📝 Example 1: Is this phishing?]
**Task**: You receive an email with the subject “Your online order could not be sent — please click here within 24 hours to update your payment details”. Decide whether this is phishing and explain why.

**Steps**:

1. The content asks you to “click a link” to update payment details → high risk.
2. A 24-hour limit → creates a sense of urgency.
3. You do not remember having such an order, or did not buy anything at all → suspicious.
4. The safer thing to do is: do not click the link; open the shopping app yourself to check the order.

**Answer**: It is very likely a phishing message; do not click the link — open the official app yourself to check.
:::

:::example[📝 Example 2: What does phishing want?]
**Task**: Xiaomei receives a message saying “Your social media account has been reported — please verify your identity”. She clicks in and finds a fake login page. If she types in her password, what is the most direct loss?

**Steps**:

1. The other side gets her account name and password.
2. Bad people can log in to her social media account and act in her name.
3. They may also change the password so that she herself cannot log in.

**Answer**: Her social media account will be taken over.
:::

:::quiz[🧠 Quiz 4-1]
**1. What does “phishing” mean?**
- [x] Pretending to be an organisation you trust to trick you into giving personal data or clicking a link
- [ ] A sport of catching fish
- [ ] A web design technique

> Explanation: Phishing is impersonating a trusted organisation or person to lure you into handing over account names and passwords or personal data.

**2. Which of the following is most likely to be a phishing message?**
- [x] “Your parcel could not be delivered — please click the link to pay the postage”
- [ ] “You have a new email”
- [ ] “This website has updated these terms”

> Explanation: Asking you to click a link to pay a fee or update payment details is a common phishing line.

**3. What do phishing websites want most?**
- [x] For you to type in your account name and password yourself
- [ ] To repair your computer for you
- [ ] To save you on electricity

> Explanation: Phishing relies precisely on “you typing your password in yourself”, not on hacking your computer.
:::

## 4-2 Read the web address to recognise a fake website

A **web address** is the string at the top of a web page that looks like this:

`https://www.example.com/news/123`

There are a few key points to reading a web address:

1. **Read the main domain from right to left**: the main domain above is `example.com`. The path and parameters (`/news/123`) can be anything and do not tell you whose website it is.
2. **The main domain is the last two parts before the final dot** (in Taiwan, common endings like `.com.tw`, `.gov.tw` and `.edu.tw` have one extra part).
3. **The padlock (HTTPS) only means “the connection is encrypted”; it does not mean the website is run by good people.** A fake website can have a padlock too.

Common tricks with fake web addresses:

| Fake web address | It looks like | The flaw |
| --- | --- | --- |
| `bank.com.secure-login.net` | bank.com | The real main domain is `secure-login.net` |
| `www.bankk.com` | bank.com | One extra letter k |
| `br0wn.com.tw` | brown.com.tw | The o is replaced by a 0 |
| `taobao-auction.net` | Taobao | Extra words added; the main domain is not taobao.com |
| `bit.ly/xxxx` | A short link | You cannot see where it leads — don't click it yet |

**How can you see the real web address?**

- On a phone: tap the address bar at the top of the browser and read the whole string carefully.
- On a computer: move the mouse onto the link, but **do not click**; the target of the link shows in the bottom-left corner (but you still need to read it carefully).
- Best of all: do not click the link in the message; type the official address yourself, or open the official app you already have installed.

:::tip[💡 Tip]
Add the official addresses of websites you use often (bank, insurance, telecoms) to your bookmarks and always go in through the bookmarks in future, so you will not easily click a fake link in search results or in a message by mistake.
:::

:::warning[⚠️ Common mistake]
“A website with https and a padlock is a safe website.” — Not true. The padlock only means the connection between you and the website is encrypted; it does not tell you whether the website was set up by scammers.
:::

:::example[📝 Example 1: Which web address is real?]
**Task**: Of the three web addresses below, which could be the real `shop.com` shopping website? (A) `https://shop.com/login` (B) `https://shop.com.verify-account.net/login` (C) `https://shop-com.net/login`

**Steps**:

1. A's main domain is `shop.com`.
2. B's main domain is `verify-account.net`; `shop.com` is only part of the address.
3. C's main domain is `shop-com.net`, which is different from `shop.com`.

**Answer**: A.
:::

:::example[📝 Example 2: What does a padlock not mean?]
**Task**: Xiaohua sees a website with a padlock, but he is unsure whether it is real. What does the padlock indicate, and what does it not indicate?

**Steps**:

1. The padlock indicates the connection is encrypted, so the data is not easily seen by others while it travels.
2. The padlock does not indicate that the website is official or safe.
3. A fake website can also use https.

**Answer**: The padlock indicates the connection is encrypted; it does not mean the website is trustworthy.
:::

:::quiz[🧠 Quiz 4-2]
**1. What is the real main domain of the web address `https://www.bank.com.secure-login.net`?**
- [x] `secure-login.net`
- [ ] `bank.com`
- [ ] `www.bank.com`

> Explanation: Read the main domain from right to left: the last two parts are `secure-login.net`.

**2. What does a website with an https padlock indicate?**
- [x] The connection is encrypted, but the website is not guaranteed to be safe
- [ ] It must be an official website
- [ ] It will have no adverts

> Explanation: A padlock only means the connection is encrypted; it cannot prove whether the website is good or bad.

**3. When you see a link with a shortened address (for example one starting with bit.ly), what should you do?**
- [x] Do not click it yet; find out where it leads first
- [ ] Just click it, it is fine
- [ ] Share it with friends

> Explanation: A shortened address does not show where it leads and may be a phishing link, so it is best not to click it directly.
:::

## 4-3 The telltale signs of fake emails and fake text messages

When you see an email or a text message, you can run through this checklist quickly:

| What to check | What looks suspicious |
| --- | --- |
| Sender's address | The display name says “bank”, but the actual address is a strange domain |
| Greeting | “Dear customer”, “Respected user” — it does not know your name |
| Tone | “Immediately”, “within 24 hours”, “your account will be disabled” |
| Typos | Strange characters, clunky translation |
| Links | The address differs from the official one (use the method from the last section) |
| Attachments | Asking you to download an “invoice”, “bill” or “document” |
| Too good to be true | “Congratulations, you've won”, “free upgrade”, “limited-time offer” |
| What it asks you to do | Click a link, enter a password, transfer money, send back a verification code |

**Be especially careful with text messages**: phone numbers can be faked, so even a number that looks like a bank's cannot be fully trusted. Check what the message says yourself through the official app or official website.

:::tip[💡 Tip]
If a message makes you “nervous” or “excited” — that is exactly the state scammers most want to put you in. Stop first, take a sip of water, and read it again.
:::

:::warning[⚠️ Common mistake]
“But the caller ID shows the bank's number!” — Caller ID numbers can be changed, and the sender name on a text message can be faked too. Do not judge by the number or the name.
:::

:::example[📝 Example 1: Find the flaws]
**Task**: You receive an email: “Sender: Your Bank ＜service@bank-security-help.info＞. Subject: Hello, your account will be disabled at midnight today. Please click here to log in and confirm immediately.” Write down two flaws.

**Steps**:

1. The sender's domain is `bank-security-help.info`, not the bank's official domain.
2. The content sets a time limit of “midnight today”, creating a sense of urgency.
3. The greeting does not use a name, only “Hello”.
4. It asks you to click a link to log in.

**Answer**: The sender's domain is wrong, and the content creates urgency.
:::

:::example[📝 Example 2: A “delivery notice” sent by text message]
**Task**: You receive a text message: “Your parcel is waiting — click the link to pay the NT$60 postage.” You really did shop online recently. What should you do?

**Steps**:

1. Do not click the link in the message.
2. Open the shopping website or the delivery company's official app yourself to check the order status.
3. If there really is a problem, call the official customer service number to confirm.

**Answer**: Do not click the link; open the official app yourself or call the official customer service to check.
:::

:::quiz[🧠 Quiz 4-3]
**1. Which of the following is a common flaw in a fake email?**
- [x] The sender's domain differs from the official one, and it asks you to click a link and log in
- [ ] The sender knows your name
- [ ] The message is written politely

> Explanation: A sender's actual domain not matching, together with asking you to click a link and enter details, is the most common flaw.

**2. Why should you not judge whether it is a bank from the “caller ID” alone?**
- [x] Caller ID numbers can be faked
- [ ] Banks do not have phone numbers
- [ ] The number is not displayed

> Explanation: Caller ID can be faked, so you cannot judge whether it is real from the number alone.

**3. When you receive a suspicious text message, which is the best thing to do?**
- [x] Do not click the link; open the official app yourself to check
- [ ] Click the link straight away to see what it is
- [ ] Reply to the message asking who they are

> Explanation: Do not click the link, do not reply, and check through official channels instead — that way you will not be phished.
:::

## 4-4 A suspicious message: three steps to check

When you receive any message that feels “a bit off”, follow these three steps:

1. **Don't click, don't reply, don't give**: do not click links, do not download attachments, do not reply, and do not provide any information.
2. **Check for yourself**: type the official web address yourself, open the official app, or call the official customer service number. **Do not call the number given in the message.**
3. **Tell someone**: ask family or friends, or call the 165 anti-fraud hotline. You can also report it to the platform (for example, “Report junk” on a text message).

**What if you accidentally clicked?**

- You only clicked in and did not enter anything: just close the page; usually nothing happens.
- You entered your password: **go to the official website and change your password immediately**, and turn on two-step verification (Chapter 9 has the full steps).
- You entered your credit card: call the bank's customer service straight away and ask whether the card can be stopped or the charge disputed.

:::tip[💡 Tip]
Do not press “unsubscribe” or reply “STOP” to a suspicious message. Replying only tells the other side that someone is using this number.
:::

:::warning[⚠️ Common mistake]
“I already clicked and typed in my password, but I feel so embarrassed that I dare not tell anyone.” — Now is not the time to blame yourself; change your password, and tell your bank or family first, to keep the damage as small as possible.
:::

:::example[📝 Example 1: How do the three steps work?]
**Task**: Xiaohua receives a message from a friend: “I've changed phones — help me receive a verification code by text, it's urgent!” Use the three steps to explain.

**Steps**:

1. Don't reply, don't give: do not reply here, and do not provide the verification code.
2. Check for yourself: call your friend's original phone number directly (not the one mentioned in the message).
3. Tell someone: check whether your friend's account has been hacked, and warn them.

**Answer**: Do not provide the verification code → call your friend's original number to confirm → warn them that the account may have been hacked.
:::

:::example[📝 Example 2: You have already entered your password]
**Task**: Xiaomei typed her email password into a fake website and realised something was wrong. What should she do immediately?

**Steps**:

1. Log in to your email straight away from the official website or app and change to a new, different password.
2. Turn on two-step verification.
3. Check your recent login history and whether any email rules have been changed.
4. If other websites used the same password, change those too.

**Answer**: Change the password immediately, turn on two-step verification, and check other accounts that reused the same password.
:::

:::quiz[🧠 Quiz 4-4]
**1. When you receive a suspicious message, what is the first step?**
- [x] Do not click the link, do not reply, do not give information
- [ ] Click in to see clearly
- [ ] Send the verification code over

> Explanation: Don't click, don't reply, don't give — the three basic “don'ts” for a suspicious message.

**2. When you want to check, which method should you use?**
- [x] Open the official app or call the official phone number yourself
- [ ] Call the phone number in the message
- [ ] Click the link in the message

> Explanation: Checking must use official channels you can find for yourself.

**3. You accidentally typed your password into a fake website. What should you do?**
- [x] Go to the official website immediately, change your password, and turn on two-step verification
- [ ] Wait a few days and see
- [ ] Nothing needs to be done

> Explanation: Change your password straight away, turn on two-step verification, and check whether other websites used the same password.
:::

:::try[🧪 Try it]
Open the text messages on your phone and look for any “parcel waiting” or “account abnormal” messages. Using this chapter's checklist, write down at least one flaw you find.
:::

:::challenge[🔥 Challenge]
Find the home page of a website you visit often and write down its address. Next time you get any message with a link claiming to be from that website, first compare whether the address is the same.
:::

:::key[🔑 Key terms]
**Phishing**: the trick of impersonating a trusted organisation or person to make you hand over information or click a link. **Web address**: the address of a web page; read the main domain from right to left — it is the last two parts (for example `example.com`). **HTTPS / padlock**: means the connection is encrypted; it does not mean the website is safe. **Fake website**: a site that looks like an official website but is actually set up by bad people. **165**: Taiwan's anti-fraud helpline.
:::

:::exam[🏆 Chapter 4 test]
**1. What does phishing most want you to do yourself?**
- [x] Type in your account name and password
- [ ] Install a printer
- [ ] Buy stationery

> Explanation: Phishing lures you into typing in your account name and password or personal data yourself.

**2. When judging a web address, how should you read the main domain?**
- [x] Read the last two parts, from right to left
- [ ] Read the first part, from left to right
- [ ] Only look at whether there is a padlock

> Explanation: The main domain is on the right-hand side of the address: the last two parts (or three parts, as in .com.tw).

**3. A website whose address has a padlock:**
- [x] Only means the connection is encrypted; it does not mean the website is safe
- [ ] Is definitely safe
- [ ] Is certified by the government

> Explanation: HTTPS only means encryption; it cannot guarantee that the website is real.

**4. Which of the following is a typical trick of a fake website?**
- [x] Hiding a real address behind a fake domain, for example `bank.com.secure-login.net`
- [ ] Writing the address very short
- [ ] The website has pictures

> Explanation: Using a real domain as “decoration” in the address is a common trick; the real main domain is actually the part at the end.

**5. The caller ID shows a bank's number. This means:**
- [x] Numbers can be faked, so you cannot fully trust it
- [ ] It is definitely the bank
- [ ] Banks never make phone calls

> Explanation: Caller ID can be faked, so you cannot judge from the number alone.

**6. What is the right thing to do when you receive a “parcel waiting” text message?**
- [x] Do not click the link; open the official app yourself or call official customer service to check
- [ ] Click the link and pay at once
- [ ] Share the link with friends

> Explanation: This is a common phishing text message; check through official channels.

**7. Which of the following should you not do with a suspicious message?**
- [x] Reply “I want to unsubscribe”
- [ ] Ignore it
- [ ] Delete it

> Explanation: Replying or pressing unsubscribe both tell the other side that this number is in use.

**8. If you have typed your password into a fake website, what should you do immediately?**
- [x] Change your password on the official website and turn on two-step verification
- [ ] Wait for the other side to contact you
- [ ] Get a new phone

> Explanation: Change your password immediately, turn on two-step verification, and check your account activity.

**9. You receive an email saying “Your account will be disabled today”. What should you do first?**
- [x] Do not click the link; open the official app or official website yourself to confirm
- [ ] Reply to the email at once
- [ ] Click the link and enter your password

> Explanation: Time-limited messages are a common scam trick; check through official channels.

**10. Which number can you call to report a suspicious text message?**
- [x] 165
- [ ] 104
- [ ] 117

> Explanation: 165 is Taiwan's anti-fraud helpline.
:::
