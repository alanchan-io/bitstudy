---
title: 'Storage: Hard Drives and SSDs'
order: 5
level: 1
minutes: 20
summary: 'Meet hard drives and solid-state drives: the types of HDD and SSD and how they differ, how to read capacity and speed, the common interfaces, and why even the fastest drive still needs a backup.'
---

:::note[📌 Chapter overview]
This chapter looks at the computer’s “filing cabinet”: photos, documents, games and programs all live there, and they do not disappear when you shut down. We will get to know hard disks, solid-state drives and other storage media, learn to read capacity and speed figures, sort out the terms SATA, M.2 and NVMe, and finally discuss something more important than what to buy — backup.
:::

## 5-1 Types of storage devices

The parts of a computer that “store files” are collectively called **storage devices**. They are not the same thing as the memory from the previous chapter: memory is like a worktable that is cleared when you shut down; storage is like a filing cabinet that keeps its contents after the power goes off.

When you open File Explorer, the C: drive and D: drive you see are spaces carved out of a storage device. Which kind of part is inside depends on how your computer was put together. The common storage media are:

- **Hard disk drive (HDD)**: inside a metal box is a stack of round platters that spin at high speed, while a read/write head reads and writes data just above them. It offers large capacity and a lower price per GB, but it is slow, makes a whirring sound, and is very sensitive to shaking and drops.
- **Solid-state drive (SSD)**: stores data in flash memory, the same family of technology as a USB flash drive. It has no motor and no platters, so it is fast, silent and more resistant to drops — though the price per GB is usually higher than for a hard disk.
- **External drives and USB flash drives**: storage devices that plug into a USB port, convenient for carrying around or for backups. An external drive may contain a hard disk or an SSD; a USB flash drive uses flash memory.
- **Memory cards**: the small cards common in cameras, phones, dashcams and game consoles, such as SD cards and microSD cards. Like an SSD, they belong to the flash memory family.
- **Cloud drives**: the data sits at the other end of the network and a provider looks after it for you, such as Google Drive, OneDrive and iCloud. It does not mean “no hardware is involved” — the hardware is just in someone else’s data centre.

Here is a comparison of the common ones:

| Type | Speed you feel | Price per unit of capacity | Common use | Afraid of drops? |
| --- | --- | --- | --- | --- |
| Hard disk HDD | Slow | Cheap | Bulk data, backups | Very much |
| Solid-state drive SSD | Fast | More expensive | System drive, frequently used programs and games | Fairly tolerant |
| External drive | Depends on what is inside | Depends on the type | Backups, moving large files | Depends on the type |
| USB flash drive | Medium | Depends on capacity | Carrying reports, slides, photos | Not very |
| Memory card | Medium | Depends on capacity and class | Cameras, phones, dashcams | Not very |
| Cloud drive | Depends on your internet speed | Mostly a monthly subscription | Syncing, off-site backup | Cannot be dropped |

Many people, seeing for the first time that “SSDs are faster than HDDs”, assume hard disks are useless now. In fact each has its strength: an SSD makes a great system drive and speeds up booting and launching programs; an HDD makes a great data warehouse for storing large amounts of rarely touched files cheaply. **“Fast things go on the frequently used; big things go on the seldom used”** is how many people pair them when building a PC.

:::tip[💡 Tip]
If a computer has only one old hard disk, the upgrade with the best value for money is usually not more capacity but adding an SSD to serve as the system drive. Put the operating system and your everyday programs on the SSD and keep the old HDD for data, and the difference in booting and opening programs is obvious.
:::

:::warning[⚠️ Common mistakes]
Do not confuse “memory” and “storage”. When a shop assistant asks “how many GB is your computer?”, make sure you know whether they mean memory (RAM) or disk capacity. 16 GB of memory is the size of the worktable; 1 TB of disk is the capacity of the filing cabinet — the two have nothing to do with each other.
:::

:::example[📝 Example 1: Should I buy a hard disk or an SSD?]
**Question**: Xiao An’s laptop is five years old and has only a 1 TB hard disk. She finds that booting takes a long time and opening documents is slow, but she still has plenty of free space. Should she buy a hard disk or an SSD? What should she do with the old one?

**Steps**:

1. Find the pain point first: what she complains about is “slow”, not “not enough capacity”.
2. So the goal is “more speed”, which means an SSD built on flash memory rather than another, bigger HDD.
3. The old 1 TB hard disk is still usable, so it can stay in the laptop (or go into an enclosure) as a data drive.
4. Before buying, check whether the laptop’s drive interface is SATA or M.2, and whether the thickness and size will fit.

**Answer**: Buy an SSD as the system drive and keep the old hard disk for data; confirm the interface specification before buying.
:::

:::example[📝 Example 2: Which storage medium suits each job?]
**Question**: Pick the most suitable storage medium for each of these three situations: ① a photographer wants to hand the finished photos to a client ② a family wants to back up ten years of photos at home ③ a phone wants to save its photos to the cloud automatically.

**Steps**:

1. ① It has to be handed over and carried around, and capacity need not be large → a USB flash drive, or put the photos on the memory card and hand that back.
2. ② This is “backing up a lot of data”, where large capacity and low cost matter → an external hard disk (a large SSD is also possible, but pricier).
3. ③ It has to be “automatic, anytime, anywhere”, so the far side of the network is the most convenient → a cloud drive.

**Answer**: ① USB flash drive (or memory card) ② external drive ③ cloud drive.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which of the following storage devices has no moving parts?**
- [x] Solid-state drive (SSD)
- [ ] Hard disk drive (HDD)
- [ ] Traditional optical disc drive

> Explanation: An SSD stores data in flash memory and has no motor or platters; hard disks and optical drives both spin a disc with a motor.

**2. Which statement about HDDs and SSDs is correct?**
- [x] SSDs are faster and quieter, but usually cost more per GB
- [ ] HDDs are faster but more sensitive to drops
- [ ] An SSD always costs less per GB than an HDD

> Explanation: Speed and silence are the SSD’s advantages, paid for with a higher cost per unit of capacity; an HDD offers cheap capacity but is slower and more fragile.

**3. Which job suits a hard disk best?**
- [x] Storing a large batch of old photos and videos that are rarely read
- [ ] Installing the operating system to make booting faster
- [ ] Holding a video project that is being edited right now

> Explanation: Booting and files being edited need speed, so they go on an SSD; large amounts of rarely read data suit a cheap HDD best.
:::

## 5-2 Reading capacity and speed

When buying storage, the two most important numbers on the box are **capacity** and **speed**. Start by learning to read capacity.

Computer capacity units climb step by step: KB, MB, GB, TB. For most people the ones you meet most are MB, GB and TB:

| Unit | Roughly how big | Everyday example |
| --- | --- | --- |
| MB (megabyte) | 1000 KB | A phone photo is about 3–5 MB; a song about 3–10 MB |
| GB (gigabyte) | 1000 MB | An HD movie is about 5–15 GB; an operating system about 20–40 GB |
| TB (terabyte) | 1000 GB | A typical large-capacity hard disk is in the 1–4 TB class |

Here is a question many people run into: you buy a disk marked **1 TB**, plug it into a Windows computer and it shows **931 GB**. Were you cheated?

No. The reason is that the two sides use different arithmetic:

1. Drive makers count in “powers of 1000”: 1 TB equals 1,000 GB.
2. Windows counts in “powers of 1024”: you move up one place every 1024.
3. Dividing 1,000,000,000,000 by 1024 three times gives about 931. So it is the same disk — only the number shown is different.

Next, speed. A storage device’s speed is usually given as **read speed** and **write speed**, in MB per second (MB/s).

- **Read**: taking data out of the storage device (for example, opening a photo).
- **Write**: putting data into the storage device (for example, copying a video onto it).

Different devices differ hugely in speed:

| Device | Rough speed | In plain words |
| --- | --- | --- |
| Hard disk HDD | About 100–200 MB/s | Slow to boot, big files take a while |
| SATA SSD | About 500–560 MB/s | Fast to boot, programs open smoothly |
| NVMe SSD (PCIe 4.0) | About 5,000–7,000 MB/s | Moving big files is almost instant |
| USB flash drive | Anywhere from tens to hundreds of MB/s | Depends on the model — a huge range |
| Cloud drive | Depends on your internet speed | If the network is slow, so is the cloud drive |

Speed figures have to be read together with the job. For everyday use, the speed of **random reads** on small files often matters more than copying big files in sequence, because booting and launching programs read lots of small scattered files. The SSD’s advantage here is far more noticeable than the big number on the spec sheet.

As for how much capacity to buy, one rule will serve you well: **do not fill the disk to the brim.** A system drive should generally keep at least 15% to 20% free; when it is too full the system slows down, and updates or temporary files may have nowhere to go. If you see the capacity bar turn red, it is time to tidy up or move to a bigger disk.

:::tip[💡 Tip]
When reading a spec, read “capacity” and “speed” separately. For example, “1 TB, 3,500 MB/s” means the capacity is 1 TB and the read speed is about 3,500 MB/s; comparing two drives by capacity alone misses the crucial point of speed.
:::

:::warning[⚠️ Common mistakes]
Do not conclude you got a defective product because “1 TB shows up as 931 GB”. This is a normal result of the maker’s and the system’s different arithmetic, and every disk behaves the same. What you should really watch out for is a device of unknown origin with unclear specs.
:::

:::example[📝 Example 1: Why does 1 TB leave only 931 GB?]
**Question**: Xiao Hua bought an external drive marked 1 TB, but it shows 931 GB when plugged in. He thinks the shop cheated him. Explain the reason to him in a short paragraph.

**Steps**:

1. The maker counts in powers of 1000: 1 TB = 1,000 GB = 1,000,000,000,000 bytes.
2. Windows counts in powers of 1024, so you divide by 1024 three times.
3. 1,000,000,000,000 ÷ 1024 ÷ 1024 ÷ 1024 is about 931.
4. So 931 GB and 1 TB describe the same drive; the two sides are just using different rulers.

**Answer**: This is the difference between the maker’s powers-of-1000 arithmetic and Windows’ powers-of-1024 arithmetic, not stolen capacity; every 1 TB drive shows about 931 GB in Windows.
:::

:::example[📝 Example 2: Read speed and capacity separately]
**Question**: A web page lists two SSDs: A is “1 TB, 555 MB/s” and B is “500 GB, 3,500 MB/s”. Xiao Mei wants to buy one as a system drive to boot and open programs faster. Which should she choose?

**Steps**:

1. Confirm the purpose first: a system drive cares most about “speed”.
2. B’s read speed is about 3,500 MB/s, several times faster than A’s 555 MB/s.
3. 500 GB is usually enough for an operating system and everyday programs.
4. Also check B’s interface: a speed like 3,500 MB/s usually means M.2 NVMe, so the motherboard needs the matching slot.

**Answer**: Choose B (speed first), but confirm before buying that the motherboard has an M.2 slot that supports it.
:::

:::quiz[🧠 Quiz 5-2]
**1. By the makers’ arithmetic, how many GB is 1 TB?**
- [x] 1,000 GB
- [ ] 1,024 GB
- [ ] 100 GB

> Explanation: Makers use powers of 1000, so 1 TB = 1,000 GB; Windows converts with 1024, which is why it shows about 931 GB.

**2. Why does a 1 TB drive show about 931 GB in Windows?**
- [x] Makers count in powers of 1000 and the system in powers of 1024 — different arithmetic
- [ ] The drive is broken
- [ ] The maker stole part of the capacity

> Explanation: This is a normal result of different conversion methods, not a fault.

**3. Which action helps most if you want the computer to boot faster?**
- [x] Replace the mechanical system drive with an SSD
- [ ] Set the desktop background to a dark colour
- [ ] Move your documents to another folder

> Explanation: Booting reads a lot of system files, so switching to an SSD that reads faster and opens small files faster is what you notice; changing the wallpaper or moving files does not change boot time at all.
:::

## 5-3 Interfaces and connectors

A storage device has to “speak the same language” as the motherboard to work; the connection method in between is called an **interface**. When buying a drive, look not only at capacity and speed but also at which interface it uses, so you do not get home and find it will not fit.

Here are several common interfaces:

| Interface | What the connector looks like | Common use | Speed in a nutshell |
| --- | --- | --- | --- |
| SATA | A flat L-shaped connector, plus a separate power cable | HDDs, 2.5-inch SATA SSDs | Ceiling about 600 MB/s |
| M.2 | A stick-of-gum-sized slot on the motherboard | NVMe SSDs (there are also SATA-version M.2 drives) | NVMe can reach thousands of MB/s |
| USB | The familiar rectangular or oval connector | External drives, USB flash drives | Depends on the USB version |
| SD／microSD | A card slot | Cameras, phones, game consoles | Depends on the card class |

**SATA** came first and is the most common interface for hard disks; many 2.5-inch SSDs use it too. SATA 3.0 has a theoretical bandwidth of 6 Gbit/s, roughly 600 MB/s, so an SSD on SATA usually runs at about 500 to 560 MB/s — a faster SSD cannot show its speed there.

**M.2** is a small slot on the motherboard into which an SSD drops like a stick of gum, with no extra cable, and its speed and size suit today’s needs better. **NVMe** SSDs that use the PCIe lanes are currently the fastest common choice, reaching thousands of MB/s. But M.2 has two things to watch:

1. **Length**: M.2 SSDs usually state their size, e.g. “2280” means 22 mm wide and 80 mm long. Before buying, check that the standoff position on the motherboard supports that length.
2. **Supported type**: M.2 slots may support PCIe (NVMe) or SATA, or both. Check the motherboard manual or spec sheet — do not just see “has an M.2 slot” and buy.

Also, PCIe lanes themselves come in generations: Gen3, Gen4, Gen5 — the bigger the number, the faster. For example, a PCIe 4.0 NVMe SSD in a roughly PCIe 4.0 slot can read at 5,000 to 7,000 MB/s; move it to an older PCIe 3.0 slot and the speed drops back to around 3,500 MB/s. A newer generation is usually compatible with the previous one, just not at full speed.

:::tip[💡 Tip]
Before buying an M.2 SSD, open the motherboard manual or the official spec sheet and confirm three things: whether there is an M.2 slot, how long the slot is, and whether it supports NVMe or SATA. Two minutes of checking saves you the hassle of a return.
:::

:::warning[⚠️ Common mistakes]
Do not treat “M.2” and “NVMe” as the same thing. M.2 is the shape of the slot; NVMe is the way data travels. There are also SSDs that look like M.2 but run over SATA — buying the wrong one can leave you far slower than expected, or unable to use it at all once installed.
:::

:::example[📝 Example 1: Should I buy an M.2 or a SATA SSD?]
**Question**: Xiao Ming’s motherboard has an empty M.2 slot and its spec sheet says “PCIe 4.0 x4”. He wants to add an SSD as a system drive. Which kind of SSD should he buy?

**Steps**:

1. The motherboard has an M.2 slot and supports PCIe 4.0, so an NVMe M.2 SSD is an option.
2. Check the slot length and standoff position first — 2280 is the most common — and confirm the size you buy matches.
3. To get PCIe 4.0 speed, pick an NVMe SSD marked PCIe 4.0; a PCIe 3.0 one also works, just a bit slower.
4. On budget and capacity, 500 GB to 1 TB is usually plenty for a system drive.

**Answer**: Buy an M.2 NVMe SSD of length 2280 (check the slot position first), and choose a PCIe 4.0 model that matches the motherboard generation.
:::

:::example[📝 Example 2: Bought it, but it will not fit]
**Question**: Xiao Hua bought a 2280 M.2 NVMe SSD, eagerly opened the case, and found that his old motherboard has no M.2 slot at all — only SATA connectors. What should he do?

**Steps**:

1. Check the motherboard model and specs to confirm there really is no M.2 slot.
2. Without an M.2 slot, there is no way to install this SSD directly.
3. A practical route is to exchange it for a 2.5-inch SATA SSD, which uses the SATA connectors found on old computers.
4. Learn the lesson: next time, check which interface the motherboard supports before buying.

**Answer**: Buy a 2.5-inch SATA SSD instead (or give up on M.2); check the motherboard’s slots and specs before buying.
:::

:::quiz[🧠 Quiz 5-3]
**1. Which interface can give an SSD a speed of thousands of MB per second?**
- [x] M.2 NVMe
- [ ] SATA
- [ ] USB 2.0

> Explanation: NVMe runs over PCIe lanes and can reach thousands of MB/s; SATA tops out around 600 MB/s, and USB 2.0 is slower still.

**2. What does “2280” on an M.2 SSD mean?**
- [x] A size of 22 mm wide and 80 mm long
- [ ] A weight of 2280 grams
- [ ] A capacity of 2280 GB

> Explanation: The M.2 number is a size code: the first two digits are the width and the last two the length, in millimetres; 2280 is the most common size.

**3. An old motherboard has only SATA connectors. Which SSD should you buy?**
- [x] A 2.5-inch SATA SSD
- [ ] A 2280 M.2 NVMe SSD
- [ ] A microSD card

> Explanation: Without an M.2 slot an M.2 SSD cannot be installed directly; an old computer with SATA connectors can take a 2.5-inch SATA SSD.
:::

## 5-4 Backup: even a fast drive can fail

A storage device is a part, and every part wears out one day. An SSD has no moving parts and sounds so reliable — but each flash memory cell can only be written a limited number of times, so the more you write, the more it wears; the controller chip, circuit board and other parts can fail too, and often the drive **stops being readable suddenly with no warning**. Hard disks dislike drops and being shaken while running, and after long use may develop bad sectors.

So the important thing is not “buy a disk that never fails”; it is **to assume it will fail one day and prepare a backup in advance**.

The first idea to get straight: **“Sync” is not “backup”**. Many people set a folder to sync automatically to the cloud and feel safe. But sync is designed to “make both sides identical”: delete a file on your computer and the cloud copy is deleted too; corrupt a file on your computer and the cloud copy is corrupted as well. A backup, by contrast, is “a separate copy you can bring back” — the two have different purposes.

The most often quoted backup rule is the **3-2-1 rule**:

| Number | Meaning | Example |
| --- | --- | --- |
| 3 | Three copies of the same data in total | One original plus two backups |
| 2 | Kept on two different kinds of media | The computer’s SSD plus an external drive (or the cloud) |
| 1 | One copy kept somewhere else | A cloud drive, another room or another office |

In addition, most drives have a built-in **S.M.A.R.T.** self-monitoring feature whose health you can check with a utility program. If S.M.A.R.T. raises a warning, it is telling you to back up right away. Meanwhile, watch for these signs:

| Sign | What it may mean |
| --- | --- |
| A hard disk starts making a regular clicking or scraping sound | The read/write head or a platter may have a problem |
| Opening files or scanning the disk gets slower and slower | There may be bad sectors |
| The system suddenly freezes or shows a blue screen | Abnormal reads and writes on the storage device |
| Files vanish for no reason or become 0 KB | The storage device may already be damaged |
| The system reports a disk error at boot | Back up and check immediately |

:::tip[💡 Tip]
After you set up automatic backups, do a “restore drill” now and then: deliberately fetch one or two files back from the backup to confirm you really can. A backup you have never tested is not a real backup.
:::

:::warning[⚠️ Common mistakes]
Do not assume only old drives fail. SSDs fail too, and can do so without warning. Keeping important data on a single disk — HDD or SSD — is a gamble.
:::

:::example[📝 Example 1: Design a 3-2-1 backup plan for a laptop]
**Question**: Xiao Mei’s laptop holds four years of university reports and photos, currently stored as a single copy on the laptop’s SSD. Design a backup plan for her that follows the 3-2-1 rule.

**Steps**:

1. The original: the laptop SSD, copy number 1.
2. Backup one: buy an external drive and copy the important folders to it every week — copy number 2, on a different medium.
3. Backup two: sync the same folders to a cloud drive — copy number 3, kept somewhere else (off-site).
4. Add scheduled automation and a monthly restore check to make it a complete plan.

**Answer**: Laptop SSD (original) + external drive (regular backup) + cloud drive (off-site) — three copies, more than two media types, one off-site, with regular checks that restores work.
:::

:::example[📝 Example 2: Deleted by accident — then sync turned out not to be backup]
**Question**: Xiao Hua set his report folder to sync automatically to the cloud. One day he deleted a final report by mistake and the next day found it was gone from the cloud too. Why did this happen? What should he do from now on?

**Steps**:

1. Sync is designed to make the computer and the cloud “identical”: delete on one side and the other side deletes too.
2. Many cloud services have a “trash” or “version history”, so try to recover the file within the time limit.
3. The lesson: sync cannot replace backup.
4. From now on, besides syncing, keep a genuine backup — for example a regular copy to an external drive — and make sure it is an “independent copy”.

**Answer**: Because sync carries the deletion across too; first check whether the cloud has a trash or version history that can bring the file back, then add a real backup (such as an external drive) that follows the 3-2-1 rule.
:::

:::quiz[🧠 Quiz 5-4]
**1. What do the three numbers in the “3-2-1 backup rule” stand for?**
- [x] 3 copies of the data, 2 different media, 1 copy kept off-site
- [ ] 3 computers, 2 network cables, 1 account
- [ ] Back up every 3 days, restore every 2 weeks, replace the disk every year

> Explanation: 3-2-1 is the classic backup rule: at least 3 copies of the data, on 2 different media, with 1 kept somewhere else.

**2. Why can “automatic sync to the cloud” not replace a backup?**
- [x] Sync keeps both sides identical, so a deletion or corruption on one side is repeated on the other
- [ ] Because cloud drives always have less capacity
- [ ] Because cloud drives cannot store pictures

> Explanation: Sync is about “keeping things the same”, not “preserving another copy”; files deleted or corrupted are synced away too.

**3. Which of the following is most likely a sign that a storage device is about to fail?**
- [x] The hard disk starts clicking regularly and files open more slowly
- [ ] The screen looks dimmer
- [ ] A keyboard key gets stuck

> Explanation: Odd noises and slower reads are common warning signs of a failing hard disk; a dim screen or a stuck key is a problem with other parts.
:::

:::try[🧪 Try it]
Open File Explorer and look at the drive letter, capacity and free space of each disk in your computer; then go to System Information or the “Performance” tab of Task Manager and find out whether your system drive is an SSD or an HDD. Think: if you wanted faster booting, which kind of device would you add?
:::

:::challenge[🔥 Challenge]
Design a “3-2-1 backup plan” for yourself: write down where the three copies live, on what media, and how often you back up — and also write how you will test that a restore actually works (for example, deliberately fetching a file back from the backup).
:::

:::key[🔑 Key terms]
**HDD (hard disk drive)**: a storage device with spinning platters and a read/write head; large capacity, more fragile. **SSD (solid-state drive)**: a device that stores data in flash memory; fast, with no moving parts. **NVMe**: a high-speed transfer protocol designed for flash memory, running over PCIe lanes. **SATA**: a common drive interface with a ceiling of about 600 MB/s. **M.2**: a small expansion slot on the motherboard, where the common NVMe SSD is installed. **S.M.A.R.T.**: self-monitoring technology in drives that can give early warning of failure. **3-2-1 backup rule**: 3 copies of the data, 2 kinds of media, 1 copy off-site.
:::

:::exam[🏆 Chapter 5 exam]
**1. Which of the following storage devices has no moving parts?**
- [x] Solid-state drive (SSD)
- [ ] Hard disk drive (HDD)
- [ ] Optical disc drive

> Explanation: An SSD uses flash memory and has no moving parts such as a motor or a read/write head; both HDDs and optical drives spin a disc.

**2. Which situation is an HDD most vulnerable to?**
- [x] Shaking or dropping it while powered on or in transit
- [ ] Leaving it on a desk at room temperature
- [ ] Using less than half its capacity

> Explanation: An HDD’s platters spin at high speed and the gap between the head and the platter is tiny, so vibration and drops easily cause damage.

**3. A drive labelled 1 TB by the maker shows roughly how much capacity in Windows?**
- [x] About 931 GB
- [ ] About 1,024 GB
- [ ] About 100 GB

> Explanation: Makers count in powers of 1000 and Windows converts with 1024; 1,000,000,000,000 divided by 1024 three times is about 931.

**4. Which statement about “read” and “write” is correct?**
- [x] Reading takes data out of the storage device; writing puts data in
- [ ] Read speed depends only on screen resolution
- [ ] Write speed is how many seconds booting takes

> Explanation: Reading retrieves data and writing stores it; speeds are usually given in MB per second.

**5. What is the approximate speed ceiling of a SATA SSD?**
- [x] About 600 MB/s
- [ ] About 6 MB/s
- [ ] About 6,000 MB/s

> Explanation: SATA 3.0 has a theoretical bandwidth of about 6 Gbit/s, roughly 600 MB/s, so real SATA SSD speeds are about 500–560 MB/s.

**6. What does “2280” on an M.2 SSD mean?**
- [x] 22 mm wide and 80 mm long
- [ ] A weight of 2280 grams
- [ ] A capacity of 2280 GB

> Explanation: The M.2 number is a size code: the first two digits are the width and the last two the length, in millimetres.

**7. Which of these is a reason an SSD can fail too?**
- [x] Flash memory has a limited number of writes, and the controller chip can fail as well
- [ ] There is no reason — SSDs never fail
- [ ] It only fails after being soaked in water

> Explanation: Having no moving parts does not mean an SSD cannot fail; memory cells have a write lifetime, and the controller and circuitry can fail too.

**8. What are the three parts of the “3-2-1 backup rule”?**
- [x] 3 copies of the data, 2 different media, 1 copy kept off-site
- [ ] 3 computers, 2 network cables, 1 account
- [ ] Back up every 3 days, restore every 2 weeks, replace the disk every year

> Explanation: This is the classic backup rule, so that even if one disk fails — or a whole location has an accident — the data can still be recovered.

**9. Why can “automatic sync to the cloud” not replace a backup?**
- [x] Sync keeps both sides identical, so a deletion or corruption on one side is repeated on the other
- [ ] Because cloud drives always have less capacity
- [ ] Because cloud drives cannot hold pictures

> Explanation: The point of sync is to make both sides the same, not to keep another copy; deleted or corrupted files get synced too.

**10. A computer’s hard disk starts making a regular clicking sound and files open more slowly. What should you do first?**
- [x] Back up important data to another device right away
- [ ] Give the case a hard slap
- [ ] Move the files to the desktop

> Explanation: Odd noises and slowing down are signs that a disk may fail; back up the data first, then check the drive’s health or replace it.
:::
