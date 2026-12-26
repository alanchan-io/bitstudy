---
title: 'Incident response: 24 hours after a breach'
order: 10
level: 3
minutes: 24
summary: 'From the first hour of isolation and preservation, to reporting, revoking credentials, and subsequent review, establish a set of contingency procedures that can be executed calmly.'
---

:::note[📌 Chapter Focus]
What makes an accident inevitable is not "whether it will happen", but "whether it was rehearsed when it happened." This chapter breaks down 24 hours into manageable steps.
:::

## 10-1 Hour One: Isolation, Documentation and Preservation of Evidence

When you find an exception (unfamiliar login, abnormal transfer, file encryption), don’t rush to restart your computer or delete files. Do the following in order:

1. **Isolate rather than destroy **: Cut off the infected device from the network, deactivate suspicious accounts and tokens, but ** keep disks and logs **.
2. **Preserve evidence **: Write down the timeline, source IP, abnormal operations, and screenshots; copy the log to a read-only location to avoid being overwritten.
3. **Don't be in a hurry to clean up **: Direct formatting will destroy key clues to determine the intrusion path.
4. **Establish a single command window **: who is responsible for technology, who is responsible for external communication, and who is responsible for laws/regulations to avoid multiple communication.

```text
T+0～15min  確認警訊、隔離受影響主機／帳號
T+15～60min 保全日誌與時間軸、盤點受影響範圍、通知核心成員
```

:::example[📝 Example 1：Correct action the first time]
**Question:** I received a notification "My account was logged in from a strange country" early in the morning. What should I do first?

**Steps:**

1. First change the password/revoke all Session and API Tokens, and enable or confirm MFA.
2. Record the time, IP, and device in the notification, and check the sending and forwarding rules.
3. Don’t just delete the Alert email or reset the entire account and lose the clue.

**Answer:** First cut off unauthorized access (change password + revoke session), then preserve records and take stock of the impact.
:::

:::example[📝 Example 2：Why not reboot or format right away?]
**Question:** It was discovered that the server had a suspicious backdoor, and a colleague suggested shutting down and reinstalling it immediately. What are the disadvantages?

**Steps:**

1. Shutting down may cause volatile evidence in memory to disappear.
2. Reinstallation will erase logs and malicious files, making it impossible to determine the entrance and scope of impact.
3. You should take photos/copies of logs and disk images first, and then rebuild as planned.

**Answer:** Isolate and preserve first, then reconstruct; avoid destroying evidence collection materials.
:::

:::try[🧪 Try It]
Write an "Incident First Hour Check Card", listing five immediate actions and two things you must never do, and keep it in a handy location.
:::

:::key[🔑 Key Terms]
**Isolate **: Cut off external connections to affected resources to prevent spread.** Preserve Evidence **: Save logs, timelines and images for analysis.** Incident Command **: Single coordination window, unifying technology and external communication.
:::

:::quiz[🧠 Quick Quiz 10-1]
**1. What is the first priority action when you discover that your account has been compromised?**
- [ ] Announcement first
- [x] Revoke unauthorized access (change password, revoke Session/Token)
- [ ] Format the hard drive first
- [ ] Wait a few days and observe

> Explanation: Stop the bleeding first to avoid continued damage.

**2. Why is it not recommended to reinstall the system immediately?**
- [ ] too expensive
- [x] Will destroy evidence of invasion path and scope of influence
- [ ] Can't connect to the Internet
- [ ] too slow

> Explanation: Logs and images should be preserved before rebuilding.

**3. What should be the external communication response during accident handling?**
- [ ] Everyone speaks individually
- [x] A single command window will verify the facts and provide a unified explanation.
- [ ] Don't say it at all
- [ ] Guess the reason

> Explanation: Unverified claims can amplify damage and create a crisis of confidence.
:::

## 10-2 Notification, change of confidentiality and revocation of certificates

After the bleeding is stopped, proceed according to the affected area:

| Object | Action |
| --- | --- |
| Accounts and Credentials | Rotate all possible passwords, API keys, Sessions, and OAuth authorizations |
| Users | Clearly inform what happened, what data was affected, and what they should do (change passwords/beware of phishing) |
| Service providers and banks | If payment or cloud resources are involved, report immediately for freezing or tracing |
| Regulatory authorities | Notify within the statutory time limit in accordance with local laws and regulations (such as personal information law/GDPR) |

Reporting principles:**Honest, specific, actionable suggestions **, neither concealment nor exaggeration; provide a single contact window and follow-up update rhythm.

:::warning[⚠️ Common Mistake]
They only changed the password of the compromised service, but forgot that it had been used to reset other accounts, or forgot to revoke the issued API Token and OAuth App authorization, causing the attacker to return through the backdoor.
:::

:::example[📝 Example 1：List the voucher rotation list]
**Question:** The main mailbox was compromised, and the same mailbox was used to register online banking, cloud and 30 websites. How should the rotation be done?

**Steps:**

1. First ensure the security of the mailbox itself (change strong password, revoke all sessions, enable pass key/MFA).
2. Rotate online banking, cloud, password managers and important services in order of risk from high to low.
3. Revoke all third-party OAuth authorization and forwarding rules in the mailbox.

**Answer:** From the chain hub outward, residual authorizations are rotated and revoked layer by layer.
:::

:::example[📝 Example 2：Write a user notification]
**Question:** The leak included member emails and hashed passwords, but no credit card information. What elements should the notification contain?

**Steps:**

1. The time of occurrence and discovery, and the scope of affected data (which data is not included).
2. Measures have been taken (forced reset, session revoking) and actions the user should take (change _unique password, be wary of phishing).
3. Contact window and subsequent update method to avoid requiring users to click on suspicious links.

**Answer:** Be specific, be honest, and provide actionable advice and trusted channels of contact.
:::

:::try[🧪 Try It]
Simulate a major mailbox breach and write out the voucher rotation sequence within 24 hours and a draft user notification of no more than 150 words.
:::

:::key[🔑 Key Terms]
**Certificate Rotation **: Invalidate all passwords, tokens and authorizations that may be leaked.** Regulatory notification **: Report to the competent authority and the parties within the time limit in accordance with personal data protection and other laws and regulations.** After-the-fact updates **: Continue to provide credible progress and avoid rumors.
:::

:::quiz[🧠 Quick Quiz 10-2]
**1. After the main mailbox is compromised, why should we check the forwarding rules?**
- [ ] Make your mailbox tidier
- [x] Attackers often set up hidden forwarding to continue stealing messages
- [ ] increase capacity
- [ ] Speed up your search

> Explanation: Removing forwarding rules can completely cut off continued leaks.

**2. User notifications should not contain?**
- [ ] Affected data scope
- [ ] measures taken
- [x] Requiring to click on an unknown "Verify Now" link
- [ ] Contact window

> Explanation: Phishing will surge after the incident, and notifications should be directed to official URLs rather than suspicious links.

**3. Why might just changing your password not be enough?**
- [ ] Not long enough
- [x] Existing Session, API Token and OAuth authorizations may still be valid
- [ ] Cannot set Chinese
- [ ] users will forget

> Explanation: All issued certificates must be revoked together.
:::

## 10-3 Post-mortem review and establishment of a safety habit list

After handling the incident, do a **blameless postmortem** in a calm state: the point is not to find someone to blame, but to find out "which process makes errors easy to occur" and turn it into verifiable improvements.

| Review issues | Turn into action |
| --- | --- |
| What is the entrance? (Phished/Leaked credentials/Unpatched vulnerabilities) | Enable pass key/MFA, patching process |
| Why wasn't it discovered earlier? (Insufficient logs/no alarms) | Supplementary login alarms, abnormal behavior monitoring |
| Why spread? (Excessive permissions/no segmentation) | Minimum permissions, network segmentation |
| How long did it take to recover? (RTO compliance) | Improve backup and restore drills |

Consolidate the conclusions into a **Monthly 15-minute list of security habits **: check MFA and pass keys, update the system, check OAuth authorization, confirm successful backup, practice restore, and review abnormal login notifications.

:::example[📝 Example 1：Turn root causes into institutions]
**Question:** The review found that the leak came from "a set of API keys that were not rotated three years ago and there were no alerts." Write two verifiable improvements.

**Steps:**

1. Create a key inventory and 90-day rotation schedule, and encrypt secret scans at CI.
2. Enable abnormal usage alarms and rate limits for this API, and review the audit log regularly.
3. Verification method: The next walkthrough confirms that all keys can be listed and rotated within 10 minutes.

**Answer:** Turn one-time remedies into verifiable normalcy.
:::

:::example[📝 Example 2：Design a monthly safety routine]
**Question:** Design a monthly 15-minute safety inspection for a small team of five people, with a list of five checkable actions.

**Steps:**

1. ① Confirm that all main account MFA/pass keys are normal.
2. ② Whether the system and package updates are completed.
3. ③ Inventory of old and new API keys and OAuth authorization.
4. ④ Successful backup and latest restore drill record.
5. ⑤ Review abnormal login/alarm records.

**Answer:** Fixed rhythm, tickable, with a person in charge, more reliable than a one-time exercise.
:::

:::try[🧪 Try It]
Write a "Monthly 15-Minute Safety Habits List" for yourself or your team, set a calendar reminder, and check it off once a month later.
:::

:::key[🔑 Key Terms]
**No-blame review **: A post-mortem that focuses on improving processes and systems rather than placing individuals to blame.** Root cause **: The underlying process factors that allow an incident to occur and spread.** Safety Habits **: Low-cost protective routines that are repeated regularly.
:::

:::quiz[🧠 Quick Quiz 10-3]
**1. What is the main purpose of blame-free review?**
- [ ] Find those who make mistakes and punish them
- [x] Identify process weaknesses and translate them into verifiable improvements
- [ ] cover up accident
- [ ]  ONLY write a report

> Explanation: Fear of accountability makes people hide and is not conducive to real improvement.

**2. What kind of improvements does “why didn’t we catch it earlier” usually lead to?**
- [ ] Change tablecloths
- [x] Log coverage and abnormal alarms
- [ ] Increase password length
- [ ] Turn off backup

> Explanation: The lack of detection capabilities needs to be supplemented by monitoring and alarming.

**3. What is the most effective long-term protection after an accident?**
- [x] Learn lessons and turn them into fixed routine inspections and automated inspections
- [ ] Only verbal warning
- [ ] Never use this service again
- [ ] pray

> Explanation: Institutionalization can combat memory decline.
:::

:::challenge[🔥 Challenge]
Write a complete "24-hour contingency manual for personal account leakage": including actions in the first hour, 2-6 hours, 6-24 hours, voucher and notification list, evidence preservation, recovery verification, and monthly habit list afterwards.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Have I Been Pwned | Check whether an account is involved in a breach | Free | Regular checks |
| Account security check page | Review active sessions and authorizations | Built-in | Check for immediate incidents |
| Event timeline template | Record actions and evidence starting from T+0 | Self-made | Basis for post-event review |
| Monthly safety inspection checklist | Fixed routine inspection | Self-made | Long-term habits |
:::

:::exam[🏆 Chapter Exam：Chapter 10]
**1. Accident first hour What is the most important principle?**
- [x] Isolate to stop bleeding and preserve evidence first
- [ ] Format now
- [ ] First announcement
- [ ] Go to bed first

> Explanation: Hemostasis and preservation must be taken into consideration at the same time.

**2. The purpose of keeping logs during an accident is not included?**
- [ ] Determine the entry point of intrusion
- [ ] Taking stock of the affected areas
- [ ] As a basis for notifications and regulations
- [x] Make the picture look better

> Explanation: Logs are used for forensics, impact assessment and compliance.

**3. In addition to changing the password, it must also be revoked?**
- [ ] Browser bookmarks
- [x] Session, API Token and OAuth authorization
- [ ] Font
- [ ] DNS cache

> Explanation: All issued certificates will not automatically become invalid due to password changes.

**4. What is the more appropriate tone for external reporting?**
- [ ] withhold details
- [x] Honest, specific, with actionable suggestions and contact points
- [ ] exaggerate to avoid responsibility
- [ ] Blame the user

> Explanation: Transparency and actionability can reduce subsequent damage.

**5. Should regulations be notified?**
- [x] Processed in accordance with applicable legal time limits
- [ ] Only say it when you are happy
- [ ] Never repay
- [ ] Waiting for media inquiries

> Explanation: Personal information laws and other laws often have clear reporting time limits.

**6. What is prohibited by no-blame review?**
- [ ] record timeline
- [x] Focus on punishing individuals rather than correcting processes
- [ ] Suggest improvements
- [ ] Verification improvements

> Explanation: A culture of accountability can inhibit truthful reporting.

**7. Should I still confirm after the restoration is completed?**
- [x] All credentials have been rotated, alarms have taken effect, and backups are available.
- [ ] Screen is clean
- [ ] Don't receive any more letters
- [ ] Password is the shortest

> Explanation: It is necessary to verify that the intrusion path is closed and monitoring is restored.

**8. What is the value of monthly safety inspections?**
- [x] Make protection a sustainable habit
- [ ] Replaces all technical protection
- [ ] increased workload and
- [ ] Let password expire

> Explanation: Fixed rhythm enables early detection of setting drift.

**9. Where should the incident notification guide the user to reset their password?**
- [ ] Third-party short URL
- [x] Officially known domain and reminding you to pay attention to phishing
- [ ] Any link in the email
- [ ] Community message

> Explanation: There will be a surge in fake "reset assistance" letters after accidents.

**10. Which of the following would most shorten future RTO?**
- [ ] Fewer backups
- [x] Write a restore script in advance and practice it regularly
- [ ] Turn off the alarm
- [ ] Don't remember files

> Explanation: Rehearsals and automation are key to achieving RTO.
:::
