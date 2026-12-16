---
title: 'Passwords: your first lock'
order: 2
level: 1
minutes: 20
summary: 'Why passwords matter so much, which passwords are guessed in an instant, how to make a passphrase that is long and easy to remember, and why every website needs a different password.'
---

:::note[📌 Chapter overview]
A password is the first lock protecting an account. This chapter tells you which passwords are guessed in an instant, why a good password is a matter of “length before complexity”, how to use a “passphrase” to make a password that is easy to remember and safe, and why every website needs a different password.
:::

## 2-1 What is a password: the first lock on your front door

When you log in to a website, you type in two things:

- **Account**: tells the website “who you are” (usually an email address, mobile phone number or username).
- **Password**: proves “you really are you”.

It is like coming home: the house number lets the postman find your home (the account), and the key lets you in (the password). If someone takes your key, they can get into your home.

**How do websites store passwords?** Normally, a website does not keep the password you typed as plain text; it puts it through a kind of calculation (called “hashing”) that turns it into a long string of meaningless-looking characters. Next time you log in, the website calculates it again and compares the results. So even official staff should not be able to see your password directly.

But passwords can still be guessed or stolen. There are three common reasons:

1. **Too easy to guess**: things like `123456` or your birthday.
2. **Reused everywhere**: the same one on every website, so one leak brings them all down.
3. **Tricked out of you**: you type it into a phishing site yourself, or tell someone.

:::tip[💡 Tip]
When signing up for a new website, do not rush to think of a password. First ask yourself: “If this website's data leaks, will my other accounts be affected?” If the answer is yes, it is all the more reason to set a new password properly.
:::

:::warning[⚠️ Common mistake]
“A password is better the more complex it is, for example `P@ssw0rd!`” — not necessarily. Turning the letters of an English word into numbers or symbols (for example a → @, o → 0) is something hackers' tools already convert automatically, so passwords like this are just as easy to guess.
:::

:::example[📝 Example 1: What do the account and the password each do?]
**Task**: Xiaohua types the account `hua@example.com` and a password to log in to a website. Which one is responsible for “who you are”, and which for “proving you are you”?

**Steps**:

1. The account is your member name on the website; it identifies “who this is”.
2. Only you know the password; it is used to prove your identity.
3. You need both before the website lets you log in.

**Answer**: The account is “who you are”; the password is “proving you are you”.
:::

:::example[📝 Example 2: Why should you not let others know your password?]
**Task**: You open your front door in front of your neighbour and accidentally drop your key. He says “let me pick it up for you” and takes a good look at the cuts on the key. What is similar between this and telling someone your password?

**Steps**:

1. Once someone has seen your key, they may go and have a copy made.
2. If you let someone know your password once, they have a chance to use it to log in.
3. So the right thing to do is: keep your password to yourself, and do not write it where others can see it.

**Answer**: A password is like a key — once someone else knows it, they can open the door for you, so it should not be given to anyone.
:::

:::quiz[🧠 Quiz 2-1]
**1. When you log in to a website, what is the main job of the “password”?**
- [x] To prove that you really are the owner of this account
- [ ] To tell the website your name
- [ ] To help you remember the website's phone number

> Explanation: The account says who you are; the password proves that you really are that person.

**2. In normal circumstances, how should a website store your password?**
- [x] As a string of data that cannot be read back, after a calculation
- [ ] Directly as a text file
- [ ] Posted on the website's home page

> Explanation: Websites usually store only the result of a hash calculation, not the original password text.

**3. Which of the following is not a reason why passwords are easy to guess?**
- [x] The password is too long
- [ ] The password is too easy to guess
- [ ] The same password is used on every website

> Explanation: Being too long actually makes it safer; the real reasons are being too easy to guess, being reused, or being tricked out of you.
:::

## 2-2 The leaderboard of unsafe passwords

Every year, research puts together a list of the “most commonly used passwords”. The top places are almost always:

| Common bad passwords | Why it fails | How to change it |
| --- | --- | --- |
| `123456`, `111111` | Consecutive numbers, guessed in a second | Make a passphrase from four unrelated words |
| `password`, `qwerty` | Dictionary words or keyboard order | Switch to a group of unrelated words |
| A birthday (for example `19980808`) | It is right there on your social media profile | Do not use personal data |
| A phone number or ID number | You type it in everywhere | Do not use personal data |
| A name plus numbers (`amy123`) | Very easy to guess, and the rule is predictable | Generate one with a passphrase or a password manager |
| `a123456`, `aa123456` | Looks complex, but is often on the lists | Change to something completely different |

Hackers do not sit there “guessing” your password. They use computers to try automatically: taking lists of passwords leaked in one breach after another, adding rules (put numbers in front, put `!` at the end, swap letters for numbers…), and trying millions of times a second.

So the point is not whether a password “looks complex”, but **whether it appears on those lists and whether rules can guess it**.

:::tip[💡 Tip]
To judge whether a password is safe, do not look at whether it “looks complex” — look at whether it might appear on common password lists. Also note: do not type a password you really use into a search engine or any website to test it; the safest way is to generate one at random with a password manager.
:::

:::warning[⚠️ Common mistake]
“This website is not important, I will just set `1234`.” — If this website's data leaks, the email address, phone number and usual password you left there will all leak with it and become material for the next scam.
:::

:::example[📝 Example 1: Which password is the most dangerous?]
**Task**: Compare the three passwords `1990-05-12`, `password` and `Taiwan123456`. Which is the most dangerous?

**Steps**:

1. `1990-05-12` is a birthday, often made public on social media.
2. `password` is one of the most common passwords.
3. `Taiwan123456` looks varied, but it is really the rule “place name + number sequence”, which is also very easy to guess.

**Answer**: All three are unsafe; `password`, in particular, ranks among the top common passwords.
:::

:::example[📝 Example 2: Why does “adding numbers” not help?]
**Task**: Xiaomei's original password was `apple`, and she changed it to `apple123`. Is this safe?

**Steps**:

1. Hacker tools automatically try combinations like “a word followed by 123”.
2. `apple` is a common word, and the rule is fixed.
3. She should change it to a passphrase made of four unrelated words, or a password generated by a password manager.

**Answer**: It is unsafe, because “word + common number” is a rule that hacker tools try automatically.
:::

:::quiz[🧠 Quiz 2-2]
**1. Which of the following passwords is the easiest to guess?**
- [x] `123456`
- [ ] A group of four random words
- [ ] A 16-character random string generated by a password manager

> Explanation: `123456` is one of the most common passwords and can be guessed in seconds.

**2. Why is “a word followed by numbers” unsafe?**
- [x] Hacker tools try rules like this automatically
- [ ] It is too hard to remember
- [ ] Websites do not allow it

> Explanation: Automated tools try common words combined with numbers, symbols and so on, one by one.

**3. Why is a birthday not recommended as a password?**
- [x] Birthdays are often public on social media and easy to guess
- [ ] A birthday is too long
- [ ] A birthday has symbols

> Explanation: Personal data such as birthdays is often public online, so it is easy to make guesses aimed at a particular person.
:::

## 2-3 A good password: length first, and a passphrase is best

A safe password follows two principles:

1. **Long enough**: at least 12 characters; 15 or more is better.
2. **Not like a password**: it is not a dictionary word, and it does not follow a predictable pattern.

The maths behind it is not the point; you only need to remember one conclusion: **every extra character makes guessing much harder.** So “long” is more effective than “turning every letter into a strange symbol”.

A **passphrase** is the best method for most people: choose 4 to 5 unrelated words and join them with symbols or numbers.

| Password | Good? | Notes |
| --- | --- | --- |
| `Blue-Cat-Rain-72` | ✅ Good | Four unrelated words, 16 characters long |
| `我愛吃芒果布丁` (“I love eating mango pudding”) | ⚠️ It depends | A Chinese sentence is long, but many websites do not accept Chinese, and the sentence is not hard to guess |
| `Lamp!8Tooth#River$Kite` | ✅ Very good | Four unrelated words plus symbols and numbers |
| `love2024` | ❌ Poor | A common word plus a year |
| `Aq!8k#Pz` | ⚠️ Hard to remember | Complex, but under 12 characters, and hard to type |

**How to choose words?** Choose a picture you can imagine in your head: random objects, colours, animals or actions are all fine. The key is that they are **unrelated to each other**, and do not choose words from song lyrics, film lines or famous quotes.

:::tip[💡 Tip]
A passphrase can come from a “picture”: for example, “a yellow submarine carrying three fat penguins to buy coffee”. Pick out the four key words and join them together, and you have a passphrase that is both easy to remember and long.
:::

:::warning[⚠️ Common mistake]
Writing your password on a sticky note and sticking it on the edge of the screen — anyone who comes to your office or home can see it at a glance. If you really cannot remember it, use a password manager (Chapter 3), or hide a hint somewhere at home where others will not find it.
:::

:::example[📝 Example 1: Which passphrase is better?]
**Task**: Compare `Happy-Birthday-2001` and `Umbrella-Toast-Canyon-48`. Which is safer? Why?

**Steps**:

1. The first is a common phrase plus a year, very easy to guess.
2. The second is four unrelated words plus a number, and is over 20 characters long.
3. It meets both points: length, and not being like an existing phrase.

**Answer**: `Umbrella-Toast-Canyon-48` is safer.
:::

:::example[📝 Example 2: Turning a simple password into a passphrase]
**Task**: Xiaohua's password is `john1990`. Help him think of a passphrase, and explain why it is safer.

**Steps**:

1. He likes playing basketball, likes eating strawberries, has an orange cat, and learned the word “safety” today.
2. Choose four unrelated words: `Basketball-Strawberry-Tiger-Harbor`.
3. Add numbers and symbols: `Basketball-Strawberry-Tiger-Harbor-7`.
4. It is long, not an existing phrase, and does not contain his name or birthday.

**Answer**: For example `Basketball-Strawberry-Tiger-Harbor-7`, which is over 30 characters long and follows no predictable rule.
:::

:::quiz[🧠 Quiz 2-3]
**1. What is the most important condition for a good password?**
- [x] Long enough, and not easy to guess
- [ ] Very few characters, so it is easy to type
- [ ] Every letter turned into a symbol

> Explanation: Length is the most important factor against guessing; a password that is too short is unsafe even if it has symbols.

**2. Which of the following most looks like a good passphrase?**
- [x] `Apple-River-Building-Chair-52`
- [ ] `loveyou123`
- [ ] `123456`

> Explanation: Four unrelated words plus a number: long and hard to predict.

**3. How should you choose words for a passphrase?**
- [x] Choose words that are unrelated to each other
- [ ] Choose a line from a song you like
- [ ] Choose your name and birthday

> Explanation: Related words (song lyrics, names) are easy to guess; you are advised to choose completely unrelated words.

**4. Why is “turning letters into symbols” not as safe as you might think?**
- [x] Hacker tools swap in common symbols automatically
- [ ] Because symbols are ugly
- [ ] Because websites do not like symbols

> Explanation: The rules for swapping letters for numbers or symbols are very common, and automated tools try those swaps too.
:::

## 2-4 One website, one password

If you use the same password on every website, you get a “domino effect”:

1. A small shopping website you like is hacked, and its members' account names and passwords leak.
2. Bad people take the same email address and password and try them on your email, social media and bank.
3. As soon as one works, your other accounts get logged in to as well.

This happens again and again in real life; it is called “credential stuffing”.

**What can you do?**

| How important the account is | Examples | Advice |
| --- | --- | --- |
| Most important | Email, bank, credit card, mobile payment, social media accounts | Must have its own password, and turn on two-step verification |
| Important | Online shopping, school, government services | A different password for each |
| General | Forums, video streaming, trial accounts | Should also be different; a password manager can generate them |

“But I have to remember so many passwords…” — Exactly, which is why the next chapter introduces the **password manager**: it puts all your passwords into one locked “safe”, so you only have to remember one master password.

Before you have a password manager, you can **get by** with this method: change the 3 to 5 most important accounts (email, bank, social media) to separate passphrases.

:::tip[💡 Tip]
Use “the same email account” as a test: if a website leaks, and it also had your email address, then all the accounts you registered with that same email address need watching — especially those that used the same password.
:::

:::warning[⚠️ Common mistake]
“I put the website name in front of my password, like `Google123456` and `Facebook123456` — that counts as different, right?” — It does not. Bad people try rules like this, and this is already close to reuse. Generate them at random with a password manager.
:::

:::example[📝 Example 1: How does credential stuffing happen?]
**Task**: Xiaomei uses the same password `amazing1234` on website A (shopping), website B (a forum) and website C (email). If website A leaks, what happens?

**Steps**:

1. Website A's passwords leak.
2. Bad people take this email address and password and try them on websites B and C.
3. Because the password is the same, B and C can both be logged in to.

**Answer**: All three accounts could be logged in to; C (email) is the most dangerous.
:::

:::example[📝 Example 2: Which account's password should be changed first?]
**Task**: You hear that a forum you use often has leaked, and you used the same password there as for your email. Which password should you change first?

**Steps**:

1. Change the forum account's password first.
2. Immediately change your email password (because it matters most, and the same one was used before).
3. Afterwards, turn on two-step verification.

**Answer**: Change both, and change the email password first.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is “credential stuffing”?**
- [x] Bad people taking leaked account names and passwords and trying them on other websites
- [ ] A kind of graphical password interface
- [ ] A way of backing up passwords

> Explanation: A credential-stuffing attack takes the account name and password leaked from one website and tries to log in on other websites.

**2. Which of the following accounts most need “separate” passwords?**
- [x] Email, bank and social media accounts
- [ ] Two video-streaming websites
- [ ] Two trial accounts

> Explanation: Email, bank and social media accounts involve personal data and money, so they most need separate, strong passwords.

**3. Why is “putting the website name in front of the password” still unsafe?**
- [x] This kind of rule is easy for automated tools to guess
- [ ] Because the name is too long
- [ ] Because websites will block it

> Explanation: Putting the website name in front of a password is a fixed rule that automated tools will try.
:::

:::try[🧪 Try it]
Pick an account you use most often and change its password to a passphrase made of four unrelated words. Afterwards, look at the “password strength” display — it should go from “weak” to “strong”.
:::

:::challenge[🔥 Challenge]
List the 5 websites or apps you use most often and write next to each one “how important it is” (most important, important, general). Then think: which accounts should each have a different password?
:::

:::key[🔑 Key terms]
**Hash (hashing)**: the calculation that turns a password into a string that does not show the original; websites usually store only the hash value. **Credential stuffing**: the trick of taking leaked account names and passwords and trying them to log in to other websites. **Passphrase**: a long password made of 4 to 5 unrelated words. **Password manager**: a tool that remembers all your passwords and protects them with one master password (introduced in Chapter 3).
:::

:::exam[🏆 Chapter 2 test]
**1. What is the role of the password when logging in to an account?**
- [x] To prove that you are the owner of this account
- [ ] To show your name
- [ ] To store your photo

> Explanation: The password is the proof of identity; it shows that you really are the owner of this account.

**2. Which of the following is the most common weak password?**
- [x] `123456`
- [ ] A passphrase made of four unrelated words
- [ ] A password generated by a password manager

> Explanation: `123456` is one of the most common weak passwords in research.

**3. What is the most important condition for a good password?**
- [x] Long enough, and not easy to guess
- [ ] Short and easy to remember
- [ ] Uses a birthday

> Explanation: Length makes guessing harder, and you should not use personal data either.

**4. Why is a “word + numbers” password unsafe?**
- [x] Automated tools try rules like this
- [ ] Because it would be too long
- [ ] Because numbers are not allowed

> Explanation: Automated tools often try combinations like “a word with numbers after it” when guessing.

**5. Which of the following is a good passphrase?**
- [x] `Mango-Oxygen-Kayak-41`
- [ ] `password`
- [ ] `12345678`

> Explanation: It is made of unrelated words, is long, and is not easy to guess.

**6. If a website's member passwords leak and the same password is used on other websites, what happens?**
- [x] Other accounts may also be logged in to
- [ ] Nothing will happen
- [ ] Other websites will upgrade your account for free

> Explanation: This is “credential stuffing”: leaked account names and passwords are taken to other websites and tried there.

**7. Which of the following follows the word-choice principle for a “passphrase”?**
- [x] Choose words that are unrelated to each other
- [ ] Choose a line from a song you like
- [ ] Use your name and birthday

> Explanation: Related words (song lyrics, personal data) are easy to guess.

**8. Which account most needs a “separate and strong” password?**
- [x] Your email address
- [ ] A forum account
- [ ] A trial account

> Explanation: Email can be used to reset passwords for other accounts, so it matters most.

**9. Which statement about passwords is correct?**
- [x] Length matters more than complex symbols
- [ ] The shorter the better
- [ ] A photo is also a kind of password

> Explanation: Length can greatly increase the difficulty of guessing, and is usually more effective than adding symbols to a short password.

**10. You find out that a forum has leaked, and you used the same password there as for your email. What should you do?**
- [x] Change both, and change the email password first
- [ ] Change only the forum password
- [ ] Do nothing

> Explanation: Email is the most important account; when you find that the same password is shared, you should change it first.
:::
