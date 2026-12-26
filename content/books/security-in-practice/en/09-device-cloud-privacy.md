---
title: 'Device, cloud permissions and profile minimization'
order: 9
level: 3
minutes: 22
summary: 'From device encryption and updates, to cloud sharing permissions and OAuth authorization checks, and implementing personal data minimization and deletion rights.'
---

:::note[📌 Chapter Focus]
Account and data protection is not just about the server: the mobile phone, laptop and cloud sharing settings in your hand are often the weakest link.
:::

## 9-1 Device encryption, screen locks and software updates

The device is the "master key" to access all accounts. Basic lines of defense:

| Project | Recommended Settings |
| --- | --- |
| Screen lock | 6+ digit PIN or strong password, turn off notifications to preview smart content |
| Full disk encryption | BitLocker/FileVault/Android and iOS default encryption |
| Automatic updates | System and browser automatically install security patches |
| Remote Wipe | Enable "Find Devices" and test beforehand |
| Public Terminal | Do not enter the password on a public computer, use a private window if necessary and log out |

:::warning[⚠️ Common Mistake]
The phone does not have a screen lock, or sensitive verification codes are displayed on the lock screen notification: Even if the device is encrypted, others can directly read the notification and operate the app by picking up the phone.
:::

:::example[📝 Example 1：Check lock screen notification risks]
**Question:** The lock screen of the mobile phone will directly display the online banking OTP and private message content. How to adjust it?

**Steps:**

1. Change notifications for sensitive apps to "Hide content" in system settings.
2. Shorten the automatic screen lock time (e.g. 1 minute).
3. Avoid replying to or approving MFA pushes directly from the lock screen.

**Answer:** Turn off alert notifications on lock screen preview and pair with short automatic lock screen.
:::

:::example[📝 Example 2：What to do if your device is lost]
**Question:** The laptop was lost in a coffee shop and BitLocker was enabled on the hard drive. What to do next?

**Steps:**

1. Immediately trigger locate/erase with remote management (if available).
2. Change all remembered account passwords on the device, revoke its Session and API Token.
3. Notify relevant services and telecommunications providers, and call the police if necessary.

**Answer:** First perform a remote wipe, then treat "all credentials this device can encounter" as leaked and rotate them.
:::

:::try[🧪 Try It]
Check the phone and laptop one by one: screen lock, full disk encryption, automatic updates, remote wipe and lock screen notification preview, and note down the settings that need to be adjusted.
:::

:::key[🔑 Key Terms]
**Full Disk Encryption **: A mechanism that requires unlocking and protecting off-camera data before booting.** Remote Wipe **: Clear device data remotely if lost.** Lock screen notification preview **: OTP and private message settings are often exposed unintentionally.
:::

:::quiz[🧠 Quick Quiz 9-1]
**1. My phone is encrypted but does not have a screen lock, what are the main risks?**
- [ ] matte screen
- [x] Anyone who finds the phone can directly turn it on and read notifications and apps.
- [ ] Can't update
- [ ] Increased power consumption

> Explanation: Encryption only protects in locked state; no lock means undefended.

**2. OTP notification displays on lock screen, what should I do?**
- [ ] Turn up the volume
- [x] Hide lock screen notification content of sensitive apps
- [ ] Turn off the Internet
- [ ] Change wallpaper

> Explanation: Avoid reading the one-time verification code without unlocking it.

**3. If the laptop is lost and the browser password has been stored, what else should I do besides remote erasure?**
- [ ] wait a few days
- [x] Rotate related account passwords and revoke session
- [ ] Just change the tablecloth
- [ ] ignore

> Explanation: It should be assumed that credentials on the device may be removed.
:::

## 9-2 Cloud sharing permissions and OAuth authorization check

Cloud drive's "anyone with the link can view" and expired collaboration permissions are one of the most common sources of data leakage. Have two physical exams regularly:

**① File Sharing Checkup **: Change "Public Link" to "Limited Personnel", set an expiration date for external collaboration, and withdraw shares with unknown recipients or failures.

**② OAuth authorization check **: Go to the "Security → Third-party App Access" page of your Google/Microsoft/Apple account and check item by item:

| Check items | Danger signs |
| --- | --- |
| Scope of permissions | Only take notes but require reading all emails |
| Last used | Not used for several years but still has permissions |
| Developer | Unrecognized or no longer maintained service |

Revoke unnecessary authorizations, leaving only the services you still use and trust.

:::example[📝 Example 1：Convergence shared folder permissions]
**Question:** A project folder is shared with 15 vendors, 3 of which are older than two years ago, and the link is set to "Editable by Anyone." How to fix it?

**Steps:**

1. First turn off "Anyone can edit" and use designated account authorization instead.
2. Removed 3 old vendors, and set "view only" and expiration dates for the rest as needed.
3. Move the smart contract to a separate folder and enable access logging.

**Answer:** Changed from public to minimum authorization + expiration date + regular cleanup.
:::

:::example[📝 Example 2：Clean up overly wide OAuth authorization]
**Question:** A physical examination revealed that an online tool that had not been opened for three years could still "read and send Gmail." How to deal with it?

**Steps:**

1. Revoke access to the app from your Google Account now.
2. Check your Gmail shipping and filter settings for unusual forwarding rules.
3. Before authorizing in the future, confirm the credibility of the scope and the developer, and conduct a physical examination once a year. "

**Answer:** Revoke overly broad and idle authorizations and check for legacy forwarding rules.
:::

:::try[🧪 Try It]
Spend fifteen minutes checking the shared links and third-party authorizations of your main cloud account, and revoke at least three permissions that are no longer needed.
:::

:::key[🔑 Key Terms]
**Minimal authorization **: Only give the minimum people and minimum permissions required to complete collaboration.** Authorization Checkup **: Regularly review OAuth apps and shared links.** Expiration date **: Limited time authorization, automatically expires to reduce the risk of forgetting.
:::

:::quiz[🧠 Quick Quiz 9-2]
**1. "Anyone with the link can edit" is most suitable?**
- [ ] smart contract
- [x] A temporary public form that does not involve personal information at all
- [ ] Member database
- [ ] financial statements

> Explanation: Publicly editable links are extremely risky and are only suitable for low-risk scenarios.

**2. What should be the key points in the OAuth authorization physical examination?**
- [ ] Illustrated color matching
- [x] Whether the scope is too wide and the last use time
- [ ] button size
- [ ] word count

> Explanation: Excessive permissions and idle authorization are major risks.

**3. What are the best practices for external collaboration sharing?**
- [ ] Permanently public
- [x] Specify objects, least privileges, and set expiration dates
- [ ] Shared administrator account
- [ ] Send the password in the same letter

> Explanation: Limiting time and limited rights to people can significantly reduce the risk of leakage.
:::

## 9-3 Personal data minimization, retention and deletion rights

**Data minimization** means collecting and saving only the minimum information required to complete the purpose. One less column to collect will reduce one column of leakage risk and compliance burden.

Three practical habits:

1. **If you don’t ask, don’t save.**: The form only leaves the fields that are really useful; if you can, don’t ask about birthdays.
2. **Set retention period **: Logs, historical orders, and marketing lists each have a retention period, and will be automatically cleared or anonymized upon expiration.
3. **Implement the right to deletion **: When a user requests to delete an account, active data other than backups must be deleted together with the results of the processing (except those required by regulations to be retained).

| Information | Is it really necessary | Alternatives |
| --- | --- | --- |
| Precise date of birth | Often only requires whether you are an adult | Only "whether you are over 18 years old" |
| Full address | Undelivered service | Only county, city or postal code stored |
| Mobile number | When stronger MFA is available | Use TOTP/Passkey instead |

:::tip[💡 Tip]
When designing the form, ask column by column, "If this column is leaked, what harm will it cause? If I omit it, will the function still work?" When both questions indicate that it can be omitted, remove it decisively.
:::

:::example[📝 Example 1：Minimize registration form]
**Question:** The registration form for an online note-reading service requires "name, birthday, mobile phone number, address, and ID number." What can be removed?

**Steps:**

1. All you need to read notes is your email and password (or passkey).
2. Date of birth, address, and ID number are irrelevant to the function and should all be removed.
3. A mobile phone is only required if SMS MFA is selected and TOTP can be used instead.

**Answer:** Only email + verification credentials are left; the remaining fields are excessively collected.
:::

:::example[📝 Example 2：Design data retention and deletion]
**Question:** The user requested to delete the account, but the system has 30 days of backup and accounting retention obligations. How to respond?

**Steps:**

1. Immediately deactivate the account and delete or de-identify personal fields from the active database.
2. Transaction records that are required to be retained according to law shall be kept separately in the minimum necessary fields.
3. The backup will be automatically cleared when it expires according to the existing schedule, and the scope and time will be explained to the user.

**Answer:** Distinguish between active data, legal retention and backup life cycles and clearly inform them.
:::

:::try[🧪 Try It]
Pick a service you’ve signed up for, check what personal data it collects that you don’t actually use, and practice exercising your right to a data download or deletion.
:::

:::key[🔑 Key Terms]
**Personal data minimization **: Only the minimum data necessary for the purposes of processing are collected.** Retention period **: The maximum period of time the data is retained. It should be deleted or anonymized after expiration.** De-identification **: Remove or blur fields that directly identify an individual.
:::

:::quiz[🧠 Quick Quiz 9-3]
**1. Which principle does "collect only necessary fields" belong to?**
- [ ] data maximization
- [x] Minimize personal information
- [ ] denormalization
- [ ] Cache first

> Explanation: Collecting less information reduces leakage and compliance risks.

**2. If the service only needs to determine whether someone is an adult, what is the more appropriate collection method?**
- [ ] Save complete date of birth
- [x] Only the Bollinger values ​​of whether you are over 18 years old are stored.
- [ ] Save ID number
- [ ] Save the whole family’s birthday

> Explanation: Keep only the minimum information necessary to achieve your purpose.

**3. What should the user do if they request to delete their account but some transactions must be retained according to law?**
- [ ] Delete them all immediately regardless of regulations
- [x] Active personal information will be deleted or de-identified, and legal records will be kept separately and explained at a minimum.
- [ ] Don't deal with it at all
- [ ] make information public

> Explanation: The right to erasure needs to be balanced against legal obligations and clearly communicated.
:::

:::challenge[🔥 Challenge]
Develop a "device and cloud cleanup plan" for individuals and small teams: device encryption and updates, lock screen notifications, shared link cleanup, OAuth annual physical examination, form field minimization and data retention/deletion processes.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| Google / Microsoft security check | Physical examination third-party authorization and sharing | Free | At least once a year |
| Find My Device / Find My | Location and remote erasure | Built-in | A must-have for mobile phones and laptops |
| Bitwarden / 1Password | Manage shared credentials and secure notes | Free/Paid | Team collaboration |
| Form design checklist | Check the necessity of personal information column by column | Self-made | Requirements analysis stage |
:::

:::exam[🏆 Chapter Exam：Chapter 9]
**1. Device encryption primary protection?**
- [x] Data when the device is offline or stolen
- [ ] Network bandwidth
- [ ] screen brightness
- [ ] DNS query

> Explanation: Use it with screen lock to achieve off-camera protection.

**2. What to avoid on public Wi-Fi?**
- [ ] Browse public web pages
- [x] Enter important passwords on an unverified public computer
- [ ] watch news
- [ ] Check the map

> Explanation: Public terminals may have keyboard skimming or residual sessions.

**3. What are the risks of sharing a link in the cloud that is "editable by anyone"?**
- [ ] Files are smaller
- [x] Anyone with a link can modify or disseminate it
- [ ] Automatic backup
- [ ] Speed up downloads

> Explanation: It should be limited to people, rights and time.

**4. What should be removed from the OAuth authorization check?**
- [ ] Tools used every day
- [x] Apps that have excessive permissions and have not been used for a long time
- [ ] Newly authorized services
- [ ] Read-only tools

> Explanation: Idle + excessive width is the most converging combination.

**5. Direct benefits of minimizing personal information are not included?**
- [ ] Reduce the impact of leakage
- [ ] Reduce compliance burden
- [ ] Simplify data management
- [x] Make passwords shorter

> Explanation: It has nothing to do with password length.

**6. What is the main purpose of data retention period?**
- [ ] Make the hard drive fuller
- [x] Avoid storing personal data no longer needed indefinitely
- [ ] slow down query
- [ ] Add backup

> Explanation: Deletion or anonymization upon expiration is an important part of privacy protection.

**7. What does de-identification mean?**
- [ ] Change the file name
- [x] Remove or blur fields that directly identify individuals
- [ ] Compressed archive
- [ ] Encrypt hard drive

> Explanation: Reduce the direct association of information with a specific individual.

**8. Remote wipe function should be?**
- [ ] Set when something goes wrong
- [x] Enable and confirm feasibility in advance
- [ ] closed forever
- [ ] Only on standby machine

> Explanation: It's too late to set it after it's lost.

**9. Lock screen notification preview alert OTP will cause?**
- [ ] Brighter picture
- [x] Without unlocking, the verification code may be leaked due to shoulder peeking or picking up.
- [ ] accelerated update
- [ ] Automatic backup

> Explanation: Sensitive notification content should be hidden.

**10. When exercising the right to erasure of data, what copies are usually included in the backup?**
- [ ] It is impossible to erase bit by bit immediately and forever
- [x] Natural purge according to backup schedule and retention period, and explain to users
- [ ] No processing required at all
- [ ] Make it public immediately

> Explanation: The processing time for active data and backups needs to be clearly stated.
:::
