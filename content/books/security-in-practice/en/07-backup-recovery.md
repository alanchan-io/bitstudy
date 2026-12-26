---
title: 'Backup and Recovery: 3-2-1 Principles and Drills'
order: 7
level: 3
minutes: 22
summary: 'Create versioned, isolated, encrypted backups, use 3-2-1 and RPO/RTO planning, and conduct drills to ensure that data can truly be recovered.'
---

:::note[📌 Chapter Focus]
Backups are the last line of defense against ransomware, accidental deletions, and hardware failures. But "having a backup" and "backup can be restored" are two completely different things.
:::

## 7-1 Backups are not copies: versions, isolation and encryption

Copying files to another hard drive is just a "mirror", not a full backup. Once accidentally deleted or encrypted, the image will be immediately destroyed simultaneously. A good backup requires four characteristics:

| Features | Why it matters |
| --- | --- |
| Versioning | Able to return to the health status of yesterday, last week, and last month |
| Isolation | Separated from official accounts/networks, out of reach of ransomware |
| Encryption | Personal information will not be directly leaked even if the backup file is leaked |
| Verifiable | Regular verification records are successful and can be actually restored |

**3-2-1 Principle **: At least ** 3 copies **, stored in ** 2 different media **, of which ** 1 copy is offsite** (preferably offline or immutable).

:::example[📝 Example 1：Identify fake backups]
**Question:** Ming synchronizes his work folder to the NAS every day, and logs in to the NAS and computer with the same account. After the ransomware encrypted the computer files, the NAS was also quickly encrypted. Which link failed?

**Steps:**

1. Synchronization is not a versioned backup, encryption is copied immediately.
2. Both ends share accounts and lack isolation.
3. There are no offline/immutable copies to fall back on.

**Answer:** At the same time, it lacks versioning, isolation and immutability; it is necessary to add offline backup to retain multiple versions.
:::

:::example[📝 Example 2：Design for photos 3-2-1]
**Question:** Design a 3-2-1 backup of important family photos, writing out the locations of three copies.

**Steps:**

1. Copy 1: Laptop/mobile phone.
2. Copy 2: External hard drive (usually stored offline, regularly connected for backup).
3. Copy 3: Offsite cloud (version retention and independent account MFA enabled).

**Answer:** Local machine + offline external disk + remote cloud, taking into account version and isolation.
:::

:::try[🧪 Try It]
Check that your current backups comply with 3-2-1, and write down what is missing and what you can do to make it up this week.
:::

:::key[🔑 Key Terms]
**The 3-2-1 Rule **: 3 copies, 2 media, 1 offsite.** Immutable backup **: A backup that cannot be modified or deleted during the retention period.** Versioning **: Keep backups of multiple points in time for rollback.
:::

:::quiz[🧠 Quick Quiz 7-1]
**1. Why can't "Sync to NAS" be used as a backup alone?**
- [ ] too slow
- [x] Accidental deletion or ransomware encryption will spread simultaneously, and there is a lack of historical versions
- [ ] Cannot use USB
- [ ] NAS has no hard drive

> Explanation: Mirror synchronization will cause copy corruption and requires versioning and isolation.

**2. What does the 1 in 3-2-1 refer to?**
- [ ] 1 computer
- [x] 1 offsite copy
- [ ] 1 account
- [ ] 1 file format

> Explanation: At least one copy is placed in a different geographical/network location.

**3. What is the most critical backup feature to combat ransomware?**
- [ ] The file is large
- [x] Offline or immutable and isolated from official accounts
- [ ] Nice name
- [ ] Sync every day

> Explanation: Copies that cannot be touched or tampered with by the attacker can be saved.
:::

## 7-2 3-2-1 Principles and RPO/RTO

Backup frequency is determined by **RPO (maximum amount of data loss tolerated)**; restore architecture is determined by ** RTO (maximum amount of downtime tolerated)**:

| Requirements | Corresponding design |
| --- | --- |
| RPO = 24 hours | Daily backup is enough |
| RPO = 15 minutes | High frequency backup + WAL/transaction log archiving |
| RTO = 2 hours | Write the recovery script in advance and practice it regularly |
| RTO = 5 minutes | Hot backup/automatic failover required (cost increases significantly) |

Don’t forget to measure the **restore speed **: even if a 2TB backup exists, it may take ten hours to download, encrypt and decrypt it with lint, which does not meet the RTO at all.

:::example[📝 Example 1：Backup frequency pushed by RPO]
**Question:** A blog publishes one article every day, and the webmaster can accept missing content for up to one day. How to determine RPO and backup frequency?

**Steps:**

1. RPO = 24 hours.
2. Automatic backup once a day + retaining the version for 30 days is sufficient.
3. If the post is changed to be posted every hour and no loss is allowed, the frequency needs to be increased.

**Answer:** Daily backups are sufficient; RPO should be adjusted with business value.
:::

:::example[📝 Example 2：Check if RTO is reachable]
**Question:** The backup is placed in an off-site cloud with a bandwidth of 10 Mbps and a data volume of 100 GB. Does it comply with RTO = 2 hours?

**Steps:**

1. 100 GB ≈ 800 Gb; 10 Mbps ideal download takes 80,000 seconds ≈ 22 hours.
2. The download alone takes well over 2 hours, not counting decryption and importing.
3. You need to use local fast copies, incremental restores, or increase bandwidth instead.

**Answer:** Not compliant; RTO must be verified based on actual measured restore time, not just based on backup success.
:::

:::try[🧪 Try It]
Estimate the size of your most important data and the current off-site bandwidth, calculate how long it will take to complete a complete off-site restore, and compare it with your expected RTO.
:::

:::key[🔑 Key Terms]
**RPO **: The time window that can tolerate data loss, which determines the backup frequency.** RTO **: The tolerable service interruption time determines the recovery speed and architecture.** Restore throughput **: Actual download, decryption, and write-back speed.
:::

:::quiz[🧠 Quick Quiz 7-2]
**1. RPO major decision?**
- [x] Backup frequency and log archiving interval
- [ ] screen size
- [ ]  passwords length
- [ ] font

> Explanation: How long you can tolerate loss must be at least as often as you need to save state.

**2. RTO = 30 minutes, but offsite restore takes 6 hours, what does that mean?**
- [ ] conform to
- [x] Not compliant, the recovery architecture or bandwidth needs to be improved
- [ ] Nothing to do with backup
- [ ] Just increase the number of versions

> Explanation: RTO must be verified against measured recovery times.

**3. Offsite 100GB backup at 10Mbps, download time approx.?**
- [ ] few minutes
- [x] more than twenty hours
- [ ] 2 hours
- [ ] 10 seconds

> Explanation: 100GB × 8 ÷ 10Mbps ≈ 22 hours (excluding protocol overhead).
:::

## 7-3 Restore drills and ransomware protection

The restoration drill is not just "the file can be opened", but a complete walk through:**Select a time point → Retrieve backup → Decrypt → Restore to isolation environment → Verify data integrity and application functions → Record time consuming **.

It is recommended to conduct this exercise at least once a quarter and to keep a drill report. Drills often reveal issues such as expired credentials, silent backup failures, hard-coded restore script paths, and decryption keys that cannot be found—all of which should be fixed before a real incident occurs.

Ransomware protection package:**Offline/immutable backups** +** Real-time endpoint and system updates** +** Least privilege and MFA** +** Network segmentation** +** Walkthrough **. In case of being infected, isolate the host first, retain evidence, and then rebuild from a trusted backup. Do not directly pay the ransom in the hope of getting the decryption key.

:::example[📝 Example 1：Design a restore drill]
**Question:** Write a 30-minute quarterly restore drill process, including verification items and passing conditions.

**Steps:**

1. 1. Randomly select a backup version from last week without notifying the executor in advance.
2. 2. Restore in an isolated environment and perform integrity checks and key queries.
3. 3. Confirm that core functions are available by actual users.
4. 4. Record start/end time, errors and improvement items, and compare with RTO.

**Answer:** Blind testing + isolation environment + functional verification + time-consuming records are effective drills.
:::

:::example[📝 Example 2：Sequence of rebuilding after ransomware]
**Question:** The host has been encrypted and the backup host is also on the same network segment. How do I rebuild safely?

**Steps:**

1. First cut off the infected host network to avoid horizontal spread.
2. Confirm whether the backup is clean (offline/immutable version) and rebuild on an isolated network segment.
3. All credentials are rotated, intrusion points are repaired, and then restored online in stages.

**Answer:** Isolate first, rebuild with a trusted version, rotate credentials, and repair root causes, and don’t trust ransoms.
:::

:::try[🧪 Try It]
Schedule a personal restore drill: restore a file from last week's backup to a new folder, compare the content with the verification code, and note the time it takes.
:::

:::key[🔑 Key Terms]
**Restore Drills **: Regularly perform actual restores to verify backup availability.** Blind test **: A drill without revealing the conditions in advance, which is closer to a real accident.** Network Segmentation **: Restrict lateral communication between different regions.
:::

:::quiz[🧠 Quick Quiz 7-3]
**1. What is the most important verification for a restore drill?**
- [ ] Is the backup file name good-looking?
- [x] Can usable data and functions be restored within the tolerance time?
- [ ] Hard drive brand
- [ ] Compression rate

> Explanation: What the exercise wants to prove is "reducible and RTO compliant".

**2. In a ransomware incident, when can I get back to the official network?**
- [ ] immediately
- [x] After confirming that the rebuilt environment is clean, credentials are rotated, and the intrusion entry is patched
- [ ] After paying
- [ ] Just reboot

> Explanation: Otherwise, it may be infected again or a backdoor may remain.

**3. The backup job shows "successful" but the restore fails. What is most likely missing?**
- [ ] larger hard drive
- [x] Regular restoration drills and integrity checks
- [ ] Faster CPU
- [ ] More versions

> Explanation: Only an actual restoration can reveal silent corruption and process flaws.
:::

:::challenge[🔥 Challenge]
Design a complete backup and disaster recovery plan for a small e-commerce company: data types, 3-2-1 configuration, RPO/RTO goals, encryption and key storage, quarterly drill steps, and ransomware response procedures.
:::

:::info[🧰 Recommended Tools]
| Tools | Usage | Free/Paid | How to choose |
| --- | --- | --- | --- |
| restic / BorgBackup | Deduplication, encryption, versioned backup | Free and open source | The first choice for individuals and small teams |
| Veeam / Acronis | System and virtual machine backup | Paid | Enterprise environment |
| rclone | Remote cloud synchronization and encryption | Free and open source | Paired with Versioning |
| Wasabi / Backblaze B2 | Object storage + version retention | Paid (low price) | Off-site copy |
:::

:::exam[🏆 Chapter Exam：Chapter 7]
**1. Qualified backups should not be relied upon only?**
- [ ] Versioning
- [x] Single instant sync mirror
- [ ] Encryption
- [ ] Off-site copy

> Explanation: Synchronous mirroring will immediately replicate the corruption.

**2. What does the 2 in 3-2-1 mean?**
- [ ] 2 copies
- [x] 2 different media
- [ ] 2 accounts
- [ ] 2 day retention

> Explanation: Different media reduce the probability of simultaneous damage of a single failure type.

**3. What is the value of immutable backup?**
- [ ] Accelerate writing
- [x] Even administrators cannot modify or delete it during the retention period.
- [ ] Save power
- [ ] automatic compression

> Explanation: Key design against ransomware and malicious deletion.

**4. Who decides RPO and RTO?**
- [x] Backup frequency/restore speed and architecture
- [ ] Screen/Keyboard
- [ ] DNS/TLS
- [ ] Password/Hash

> Explanation: RPO tubes allow for lost time and RTO tubes allow for downtime.

**5. Should I back up my encrypted keys?**
- [ ] Put it in the same directory as the backup
- [x] Stored separately and under strict permission control
- [ ] Write comments in script
- [ ] Send to everyone

> Explanation: Otherwise, encryption cannot prevent intrusions from hosts that also obtain backups.

**6. Restoration walkthrough recommended at least?**
- [ ] never do
- [x] Execute regularly (e.g. every quarter) and keep records
- [ ] Once a year without verification
- [ ] only after the accident

> Explanation: Regular drills can detect silent failures in a timely manner.

**7. Which situation requires "offline copy" most?**
- [ ] Not enough hard drive space
- [x] Ransomware and the risk of spreading in the same network segment
- [ ] Font too old
- [ ] Internet is too slow

> Explanation: Offline copies are not within immediate reach of attackers.

**8. What should I do if remote downloads are too slow and do not comply with the RTO?**
- [ ] Give up RTO
- [x] Paired with local fast copy or increased bandwidth/incremental restore
- [ ] Only backup file name
- [ ] Turn off encryption

> Explanation: The restoration path needs to be designed based on actual throughput.

**9. Why should all credentials be rotated after a ransomware incident?**
- [ ] Let the interface update
- [x] An attacker may have obtained the credentials and need to invalidate them
- [ ] Increase backup size
- [ ] Bypass MFA

> Explanation: You cannot assume that secrets have not been read.

**10. What is the main support for "30-day retention version" of backup software?**
- [ ] Speed up synchronization
- [x] Return to a healthy time before blackmail
- [ ] Replace hard drive
- [ ] increase bandwidth

> Explanation: Versioning allows you to skip encrypted versions.
:::
