---
title: 'Memory: The Workbench of Your Computer'
order: 4
level: 1
minutes: 18
summary: 'Get to know what memory does: how it differs from a hard drive, how to read capacity and speed specifications, what symptoms appear when you run short, and how to install more.'
---

:::note[📌 Chapter overview]
This chapter introduces the most easily misunderstood part inside a computer: memory (RAM). It is not where files are kept for the long term; it is the computer's "workbench" — the programs now running, the documents you have open, and the browser tabs you have loaded are all laid out on this desk for the time being. We will see clearly how it differs from a hard drive, how to read its specifications, and what symptoms appear when memory runs short and how to add more.
:::

## 4-1 What memory (RAM) does

When you open Task Manager on your computer, you should see a constantly changing number that reads something like "Memory: 9.2 GB used of 16 GB". That number is how crowded the computer's workbench is. The bigger the desk, the more things you can spread out at once; if the desk is too small, then as soon as there are too many things you have to put some back in a drawer and dig them out again when you need them — and everything naturally slows down.

Memory's full name is **random access memory** (RAM). It does just one thing: **it temporarily holds the programs and data that are in use right now, so that the CPU can get to them instantly.**

Think about what happens when a program starts: you double-click the browser icon, and the operating system moves the browser's code from the hard drive into memory; you open a document, and that document is read into memory first; the CPU then works through memory one instruction at a time. The CPU is astonishingly fast. If every piece of data had to be fetched from the hard drive on the spot, it would be like getting up and walking to the next room for a dictionary every time you write a single word — the computer would be too slow to use.

There is more than one place in a computer that "keeps things". Line them up, and you can see where memory stands:

| Role | Think of it as | Approximate speed | What it holds |
| --- | --- | --- | --- |
| CPU cache | A sticky note close at hand | Fastest | The few numbers you will need in the next second |
| Memory (RAM) | The surface of your desk | Tens of GB per second | Programs that are running, open documents and tabs |
| Solid-state drive (SSD) | A filing cabinet beside you | A few GB per second | The system, applications, photos and documents |
| Hard disk drive (HDD) | A storeroom in the basement | A little over a hundred MB per second | Large amounts of video, backups, rarely used files |
| Cloud drive | A warehouse in another building | Depends on your connection | Data for backup and sharing |

This table also explains why memory matters so much: **the CPU's speed differs from other components by several orders of magnitude, and memory is the buffer in between that keeps the CPU from waiting around.** With enough memory, the CPU can grab data whenever it reaches out; when memory is short, the system has to stuff some of the data back onto the hard drive, and the CPU simply has to stop and wait.

So what is actually inside your memory at this moment? Usually these things:

- **The operating system itself**: the desktop, the file manager, background services — it has already taken up a large share after boot.
- **The programs you have open**: browser, messaging apps, office software, games.
- **Every tab and document**: each browser tab usually takes up some memory; so does a document full of pictures.
- **Temporary results**: for example the video now playing, the map loaded in a game.

So "the more programs and tabs you open, the more memory you need" is not an illusion — it is a reasonable outcome.

:::tip[💡 Tip]
The cheapest way to make your computer smoother right away is to **close the programs and tabs you are not using**. On Windows, press Ctrl + Shift + Esc to open Task Manager, choose "Performance" and then "Memory" to see how much is in use; on macOS use Activity Monitor. Next time your computer gets slow, first check whether memory usage is close to full.
:::

:::warning[⚠️ Common mistakes]
"More memory always means a faster computer" is only half true. More memory means you can hold more programs at once and are less likely to stutter; but boot time and how fast programs open still depend mainly on the CPU and the drive (usually an SSD these days). Adding memory from 16 GB to 32 GB while still using an old hard disk drive will not make booting any faster. Find the real bottleneck first, then spend money on the upgrade.
:::

:::example[📝 Example 1: Add memory first, or replace the drive first?]
**Question**: Xiaowen's laptop has 8 GB of memory and a hard disk drive. She notices two things: ① booting takes three minutes; ② after opening a dozen browser tabs, switching tabs stutters a little. Which part is each of these related to?

**Steps**:

1. Booting takes a long time: at boot the operating system reads a large number of files from the drive, and an HDD is slow, so this is mainly about the **hard drive**.
2. Stuttering with many tabs: every tab takes up memory; once the 8 GB is full, the system starts moving data back to the drive, so this is about **memory**.
3. Both problems may exist at once, but replacing the drive with an SSD usually makes the biggest difference first; add memory later as needed.

**Answer**: ① is about the hard drive and ② is about memory. Doing both together works best.
:::

:::example[📝 Example 2: Which of these two statements is right?]
**Question**: A says "Memory is where files are stored permanently"; B says "Memory is where programs that are running keep their data for the time being". Which one is right? Explain what is wrong with the other.

**Steps**:

1. Check "stored permanently": the moment memory loses power, its contents are wiped, so it cannot be used to keep files permanently.
2. Check "keeps data for running programs for the time being": programs and documents in use really are placed in memory for the CPU to work on.
3. The job of keeping files permanently belongs to the hard drive (SSD, HDD) and the cloud.

**Answer**: B is right. A has confused memory with the hard drive; storing files permanently is the hard drive's job.
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the main job of memory (RAM) in a computer?**
- [x] To hold running programs and data temporarily so the CPU can get to them quickly
- [ ] To keep photos and videos permanently
- [ ] To deliver electricity to each part

> Explanation: Memory is the "workbench" and holds only the data in use right now; keeping files permanently is the hard drive's job, and supplying power is the power supply's job.

**2. Why does the computer slow down after you open many browser tabs?**
- [x] Every tab takes up memory, and when it runs out the system has to move data back to the drive
- [ ] Too many tabs lower the screen resolution
- [ ] Too many tabs lower the CPU clock speed

> Explanation: The more tabs, the more memory they take up; once memory is full the system falls back on the hard drive, and everything slows down.

**3. Xiaoming's computer has 16 GB of memory and has 30 tabs and one video open at the same time. Task Manager shows memory usage at 95% and the computer starts to stutter. What is the most reasonable first step?**
- [x] Close the tabs and programs you are not using, then decide whether to add memory
- [ ] Reinstall the operating system right away
- [ ] Turn down the screen brightness

> Explanation: This is the classic case of running short of memory. Reducing usage first is the quickest and the cheapest fix; if it happens often, add memory.
:::

## 4-2 How memory differs from a hard drive

Many beginners mix up "16 GB of memory" and "512 GB hard drive", thinking both are "places to put files". They do both hold data, but one is a **workbench** and the other is a **filing cabinet** — a very big difference.

The most important difference is: **memory is temporary, the hard drive is long-term.**

Memory needs power to keep its contents. The moment you shut down or the power fails, everything inside disappears; this property is called **volatility**. So every time you write a document, what the "Save" button does is this: **it moves what is on the workbench (memory) into the filing cabinet (hard drive)**. The hard drive does not forget when the power goes off; the next time you start up, it is moved back into memory and you carry on.

This also explains a few things:

- A half-typed document or a presentation that has not been saved usually cannot be rescued after a power failure — because it is still sitting in memory.
- When you close a program and the operating system asks "Do you want to save?", it is reminding you that things on the desk have not been put back in the cabinet yet.
- "Sleep" keeps power flowing to memory so you can carry on the moment you come back; "hibernate" writes the contents of memory to the drive and then cuts the power.

The second difference is speed. A memory read or write takes around a few dozen **nanoseconds**; a solid-state drive takes tens to hundreds of **microseconds**; a hard disk drive takes a few **milliseconds**. Put another way in everyday terms: memory is a thousand times faster than an SSD and roughly a hundred thousand times faster than an HDD. With a gap that large, it is no wonder a computer suddenly slows to a crawl when memory runs out.

The third difference is capacity and cost. Memory is more expensive per unit of capacity, so it usually comes in 8 GB to 64 GB; a hard drive is far cheaper, starting at 512 GB or 1 TB. The two are designed so that "the small one stays by your hand and the big one sits in the cabinet".

| Comparison | Memory (RAM) | Solid-state drive (SSD) | Hard disk drive (HDD) |
| --- | --- | --- | --- |
| Is data still there after power off? | No, it disappears | Yes | Yes |
| Approximate speed | Tens of GB per second | A few GB per second (NVMe) down to hundreds of MB per second (SATA) | A little over a hundred MB per second |
| Approximate latency | Tens of nanoseconds | Tens to hundreds of microseconds | A few milliseconds |
| Common capacities | 8, 16, 32, 64 GB | 512 GB, 1 TB, 2 TB | 1 TB to 8 TB |
| Main use | Programs and data that are running | The system and frequently used files | Large-capacity storage and backup |
| Analogy | The surface of your desk | A filing cabinet beside you | A storeroom in the basement |

There is also a mechanism called **virtual memory**: when physical memory runs short, the operating system treats a small slice of the drive's space as "borrowed memory", moves data that is not needed for the moment there, and brings it back when it is needed. It keeps the computer from crashing on the spot, but because the drive is so much slower than memory, the computer stutters noticeably during that time. This is exactly where the "not enough memory" symptoms of the next section come from.

:::tip[💡 Tip]
Make a habit of pressing Ctrl + S, or turn on autosave in your office software. You can also remember the "workbench and filing cabinet" analogy: **before you leave your seat, anything left out on the desk disappears; whatever is in the cabinet is there forever.** Keep that sentence in mind and you will never confuse memory with a hard drive again.
:::

:::warning[⚠️ Common mistakes]
"My computer has 16 GB, so it should hold a lot of photos, right?" — No. The 16 GB refers to memory, which is wiped when you shut down; what holds photos is the drive's capacity. When buying a computer, check the two numbers "memory" and "storage" separately — they are separate specifications.
:::

:::example[📝 Example 1: After the power goes out, is the file still there?]
**Question**: Xiao'an is writing a report and has typed for two hours without pressing Save when the power suddenly goes out. Is the report still there afterwards? Explain using the difference between memory and the hard drive.

**Steps**:

1. While typing, the report's content sits in memory waiting for the CPU to process it.
2. Not pressing "Save" means the content has not been written to the drive yet.
3. A power failure wipes memory, so that content disappears along with it.

**Answer**: Usually it cannot be recovered, unless the software kept an autosaved backup. As long as you have pressed Save, the content is on the drive and a power cut cannot hurt it.
:::

:::example[📝 Example 2: Sleep, shutdown and save]
**Question**: What does each of these three actions do to your data? ① Press "Save" ② Put the computer to "sleep" ③ "Shut down" directly without saving.

**Steps**:

1. Save: writes the contents of memory to the drive, which does not forget even when the power goes off.
2. Sleep: keeps power flowing to memory, so the contents stay and you can carry on as soon as it wakes up.
3. Shut down without saving: memory is wiped, and anything not written to the drive disappears.

**Answer**: ① Written to the drive, kept permanently; ② Memory stays powered, so the contents are kept for the time being; ③ Anything not saved is lost.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which of the following is the key difference between memory and a hard drive?**
- [x] Memory loses its contents when the power is cut; a hard drive keeps its data
- [ ] Memory can only hold text, while a hard drive can hold photos
- [ ] Memory is bigger than a hard drive, which is smaller

> Explanation: Memory is a volatile workbench and the hard drive is a non-volatile filing cabinet; that is the most fundamental difference.

**2. In the workbench-and-filing-cabinet analogy, what is the "Save" action?**
- [x] Putting what is on the workbench into the filing cabinet
- [ ] Dumping everything in the filing cabinet onto the desk
- [ ] Wiping the desk clean

> Explanation: Saving means writing the contents of memory to the drive, so the data is still there after the power goes off.

**3. Why does the computer slow down noticeably when memory runs short?**
- [x] The system puts some data into virtual memory on the drive, and the drive is much slower
- [ ] Because the CPU lowers its temperature
- [ ] Because the screen dims automatically

> Explanation: When memory is insufficient, the operating system borrows drive space to act as memory, but the drive is far slower than memory, so everything feels sluggish.
:::

## 4-3 How to read memory specifications

The worst thing when buying memory is "buying the wrong one so it will not fit". Memory has a lot of specs, but in fact once you understand five things you will not go wrong: **generation, capacity, speed, channels, and form factor**.

**First, generation: DDR4 or DDR5.** DDR stands for "Double Data Rate". The mainstream generations today are DDR4 and DDR5. Their slot notches sit in different places and their voltages differ (about 1.2 V for DDR4, about 1.1 V for DDR5), so **they cannot be plugged into each other's slots at all, nor mixed**. Before buying, check which one your motherboard uses. Older computers may still have DDR3, but that is rare now.

**Second, capacity: should you pick 8 GB, 16 GB or 32 GB?** The larger the capacity, the more programs and data it can hold at once. You can refer to the suggestions below:

| Capacity | What kind of use it suits |
| --- | --- |
| 8 GB | Browsing, office work, watching video. It starts to get tight when you open many tabs |
| 16 GB | Just right for most people: many tabs, online meetings, light photo editing |
| 32 GB | Video editing, 3D modelling, coding with many tools open, big games |
| 64 GB and up | Professional workloads, heavy photo editing, virtual machines or large data processing |

**Third, speed: clock rate and MT/s.** You will see things like "DDR4-3200" or "DDR5-6000". The number tells you how many millions of transfers per second it can do (the unit is MT/s, million transfers per second). Many labels write it as "3200 MHz", though strictly it should be 3200 MT/s. A bigger number means faster, but in everyday use the effect of not having enough capacity is usually much bigger than a slight difference in speed. Another number is **latency (CL)**; a smaller number means a shorter wait, but beginners need not worry too much about it.

**Fourth, channels: dual channel.** Memory slots on a motherboard usually come in pairs. Put two sticks of the same capacity into the same pair of slots (usually marked with a colour, for example A2 and B2) and you turn on **dual channel**, roughly doubling the data bandwidth. A single stick also boots, just not as fast. Note that the motherboard manual says which two slots form a pair — just follow it.

**Fifth, form factor: the long stick for desktops and the short stick for laptops.** Desktop computers use **DIMM** (longer, a little over 13 cm); laptops use **SO-DIMM** (about half as long). The two are not interchangeable. There is also the case where a thin-and-light laptop has its **memory soldered directly onto the motherboard**, with no slot to add more at all — with that kind of laptop you have to choose the capacity when you buy it.

Two more notes. First, the **maker and the heat spreader** of memory have very little effect on performance; what matters is getting the specification right. A heat spreader looks cool but is not essential. Second, memory used in servers and data centres usually has **ECC**, which can find and correct errors automatically; ordinary home computers do not have it — a design trade-off, not a fault.

:::tip[💡 Tip]
In Windows Task Manager (Ctrl + Shift + Esc), choose "Performance" and then "Memory", and you can see "Installed RAM", the speed (for example 3200 MHz), the form factor (DIMM or SO-DIMM), and "Slots used: 1 of 2". Take a photo of that page before buying memory and shop by the specs there, and you will not go wrong.
:::

:::warning[⚠️ Common mistakes]
The three most common mistakes: ① buying DDR4 memory for a DDR5 motherboard — the slot simply will not take it, and forcing it damages parts; ② buying desktop memory for a laptop or vice versa; ③ mixing two sticks with very different speeds, so the system automatically drops to the slower stick's speed or may not boot at all. If in doubt, look up the spec sheet for your motherboard model.
:::

:::example[📝 Example 1: Can two sticks of memory be used together?]
**Question**: Xiaohua's computer originally had one 8 GB DDR4-3200 stick, and he happens to have an 8 GB DDR4-2666 stick on hand. Can they be installed together? What will happen if he does?

**Steps**:

1. Both are DDR4, the same generation, so the slots are compatible.
2. Both are 8 GB, so they can form dual channel.
3. The speeds differ (3200 and 2666): when the two run together, the system usually works from the slower 2666, and mixing different specs may be unstable.

**Answer**: It may well install, but the speed will drop to around 2666 and stability is not guaranteed. The safer choice is to buy an 8 GB stick identical to the original, or switch to a matched 16 GB pair.
:::

:::example[📝 Example 2: Can this laptop take more memory?]
**Question**: Xiaomei wants to add memory to her thin-and-light laptop, but a friend told her "some laptops have soldered memory". How should she check?

**Steps**:

1. Look up the laptop model and check the manufacturer's spec sheet to see whether it lists "soldered" memory or a SO-DIMM slot.
2. You can also open the "Memory" page of Task Manager and see whether "Slots used" appears.
3. If the spec sheet says "Memory: 16 GB (not expandable)", that means it is soldered and cannot be added to.

**Answer**: She must first check the manufacturer's specs by model, or look at the slot information in Task Manager. A soldered model can only be bought with enough capacity from the start; it cannot be upgraded later.
:::

:::quiz[🧠 Quiz 4-3]
**1. Which of the following about DDR4 and DDR5 memory is correct?**
- [x] Their slots are different, so they cannot go into each other's slots
- [ ] They can be plugged into each other's slots
- [ ] As long as the capacity is the same they can be mixed

> Explanation: The slot notches of DDR4 and DDR5 are in different places, so they are not compatible at the hardware level — neither interchangeable nor mixable.

**2. What is the main effect of "putting two sticks of the same capacity into a pair of slots"?**
- [x] It turns on dual channel, making the data bandwidth larger
- [ ] It makes the drive's capacity larger
- [ ] It doubles the CPU's clock rate

> Explanation: Dual channel lets the two sticks work together, roughly doubling bandwidth; it does not change drive capacity or CPU clock rate.

**3. Xiaoqiang has a desktop computer and wants to go up to 16 GB. Which is the most reliable way to check?**
- [x] Look up the spec sheet by motherboard model, or check the memory page of Task Manager for the generation, slots and form factor
- [ ] Just buy the most expensive memory
- [ ] Buy some stick at random and return it if it does not fit

> Explanation: Confirm the generation (DDR4 / DDR5), the form factor (DIMM / SO-DIMM) and the free slots first so you do not buy the wrong one; forcing it in on a hunch can damage the slot.
:::

## 4-4 What happens when memory runs short, and how to add more

When memory runs short, the computer does not pop up big letters saying "out of memory"; it warns you with a pile of little symptoms. Common signs are these:

- After opening many tabs, switching tabs takes several seconds and the mouse pauses too.
- When switching between programs, the window goes white first and fills in a moment later.
- The drive activity light stays lit or keeps flashing (because the system is moving data to virtual memory on the drive).
- The fan gets loud and the computer gets warm — usually because too many programs are competing for resources at once.
- Games suddenly drop frames or take a long time to load.

But be careful: these symptoms are not necessarily caused by memory. Slow booting or a program being slow the first time it opens is usually the drive's problem; stuttering only when you have video on while recording the screen may be the CPU not keeping up. So **observe first, then judge** — do not blindly add memory.

Checking is simple: open the "Memory" page of Task Manager and look at the "In use" percentage. If it is routinely over 85% and close to full, and you also often see the drive busy, then adding memory will very likely help.

Once you have decided to add memory, you can follow these steps:

1. **Check the specs**: find the motherboard model (or computer model) and confirm whether it takes DDR4 or DDR5, the maximum number of sticks, the maximum capacity in GB, and how many slots are still free.
2. **Prepare tools and surroundings**: shut down, unplug the power cable, and hold the power button for a few seconds to drain the leftover charge; touch a metal part of the case first to discharge static from your body. It is best to work somewhere that does not build up static easily.
3. **Open the case and find the slots**: the memory slots on a motherboard are usually beside the CPU. On a desktop, the slots have clips at both ends — pull them open.
4. **Line up the notch and press evenly**: there is an asymmetric notch on the bottom of the memory. Line it up with the slot, then press down evenly with both hands until the clips snap shut and you hear a "click". For a laptop's SO-DIMM, insert it at an angle first and then press it down until it locks.
5. **Boot and check**: after booting, check in BIOS or Task Manager that the capacity has increased and the speed is right.
6. **Turn on XMP or EXPO**: new memory often runs at a slower base speed by default (for example DDR5 at 4800); you need to enable XMP (Intel platforms) or EXPO (AMD platforms) in BIOS to reach the speed printed on the package.

If you are not sure of yourself, you can ask someone to help or take it to a shop; watching at their side is also good learning.

:::tip[💡 Tip]
Before adding memory, think about "how do I normally use this computer": if it is just browsing and office work, 16 GB is plenty; only if you often have many tabs, video calls and photo editing should you consider 32 GB. Putting your upgrade money on the real bottleneck is smarter than buying the biggest capacity all at once.
:::

:::warning[⚠️ Common mistakes]
Three common installation mistakes: ① plugging or unplugging memory without fully cutting the power, which can damage parts; ② pressing hard without lining up the notch, which can break the slot or the memory; ③ assuming it will run at the quoted speed the moment it is in, and forgetting to enable XMP / EXPO. In addition, if a laptop's warranty sticker is broken, the warranty may be void — read the warranty terms before opening it.
:::

:::example[📝 Example 1: Help Xiaoyu find the cause]
**Question**: Xiaoyu's computer is an office PC bought in 2021, with 8 GB of memory and a 256 GB SSD. Lately he has got into the habit of having twenty-odd tabs, a video meeting and a presentation open at once. The computer gets slower and slower; Task Manager shows memory usage at 94%, and the drive light is on constantly. Help him work out the cause and make a suggestion.

**Steps**:

1. Memory usage is at 94%, close to full, and the drive light is on constantly, which means the system is using the drive as virtual memory.
2. This is the classic case of running short of memory, not a broken SSD.
3. You can first close the unused tabs and reduce the number of programs that start automatically, and see whether it improves.
4. If this way of working is normal for him, it is worth adding memory to 16 GB.

**Answer**: The cause is a shortage of memory; first reduce the number of programs open at once, and over the long term add memory. The 256 GB SSD capacity is not the main cause of this stuttering.
:::

:::example[📝 Example 2: The final check before installing]
**Question**: Xiaojuan has decided to add a stick of memory to her desktop computer. Before she installs it, what three things should she confirm? Write a checklist.

**Steps**:

1. Before opening the case: shut down, unplug the power cable, press the power button to drain, and touch metal to discharge static.
2. Confirm the specs: whether the motherboard is DDR4 or DDR5, how many slots are free, and the capacity and speed of the stick already fitted.
3. When buying: the form factor is DIMM (desktop), and the capacity and speed match the motherboard; after installing, boot to check that the capacity has gone up, and look at the XMP / EXPO setting in BIOS.

**Answer**: Safety → specs → a check after installing: none of the three steps can be skipped. If the motherboard manual says a slot takes only certain specifications, the manual wins.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which of the following is most likely caused by "not enough memory"?**
- [x] After opening many tabs, switching tabs takes a while and the drive light stays on
- [ ] The computer will not boot at all, not even the fan turns
- [ ] The printer will not print

> Explanation: When memory is full, the system falls back on the drive as virtual memory, so switching slows down and the drive stays busy; failing to boot or printer trouble have other causes.

**2. When adding memory to a desktop computer, which of the following is correct?**
- [x] Shut down and unplug the power cable, line up the notch, press down evenly until the clips lock
- [ ] Plug it in while the computer is on — the motherboard has protection anyway
- [ ] No need to line up the notch; just press hard

> Explanation: The power must be completely off. The notch is a keying design; pressing hard when it is not aligned can damage the slot or the memory.

**3. After adding new memory the capacity has gone up, but the speed is slower than the figure on the package. What is the most likely reason?**
- [x] XMP or EXPO has not been enabled in BIOS yet
- [ ] The memory is broken
- [ ] The monitor is plugged into the wrong port

> Explanation: Much memory runs only at the base speed by default; XMP / EXPO has to be enabled to reach the quoted speed.
:::

:::try[🧪 Try it]
Open your computer, press Ctrl + Shift + Esc to enter Task Manager, choose "Performance" and then "Memory", and write down three numbers: total capacity, speed, and whether "Slots used" is 1 of 1, 1 of 2 or 2 of 2. Then, with the programs and tabs you normally use open, watch how high usage climbs. These three numbers are the health report of your computer's "workbench".
:::

:::challenge[🔥 Challenge]
Suppose a friend has a computer bought three years ago: 8 GB of memory, a hard disk drive, used for browsing and watching video and the odd report — but he wants to buy a graphics card to make it faster. Write about 100 words of advice telling him which two things he should deal with first and why, and whether a graphics card would be a waste for his kind of use.
:::

:::key[🔑 Key terms]
**Memory (RAM)**: the part that temporarily holds running programs and data; very fast, but it cannot keep things long term. **Volatility**: the property of losing its contents when the power is cut. **Virtual memory**: the mechanism that uses drive space as a stand-in when memory runs short. **DIMM / SO-DIMM**: the memory form factors for desktop and laptop computers. **DDR4 / DDR5**: memory generations whose slots differ and cannot be mixed. **MT/s**: the unit of memory transfers per second. **Dual channel**: using two sticks of equal capacity as a pair to increase bandwidth. **XMP / EXPO**: the BIOS setting that lets memory run at its rated speed.
:::

:::exam[🏆 Chapter 4 exam]
**1. Which analogy comes closest to the role memory plays in a computer?**
- [x] The surface of a desk, holding what you are using right now
- [ ] A big storeroom in the basement, holding things not needed for a long time
- [ ] A power socket

> Explanation: Memory holds the programs and data that are running and in use, like the surface of a desk; keeping things long term is the job of the hard drive, the "cabinet".

**2. Which of the following is NOT a characteristic of memory?**
- [x] Data is still there after the power goes off
- [ ] It reads and writes much faster than a hard drive
- [ ] Its contents are wiped when you shut down

> Explanation: Memory is volatile, so its contents vanish when power is cut; what keeps data without power is the hard drive.

**3. Why is pressing "Save" important?**
- [x] It writes the contents of memory into the drive, so a power cut cannot lose them
- [ ] It makes the computer's memory capacity bigger
- [ ] It can speed up the memory

> Explanation: Saving is the process of writing from memory to the drive; data written that way is safe from a power cut.

**4. Which two are the common memory generations?**
- [x] DDR4 and DDR5
- [ ] USB 2.0 and USB 3.0
- [ ] SATA and M.2

> Explanation: DDR4 and DDR5 are the mainstream memory generations today; USB, SATA and M.2 are connection interfaces, not kinds of memory.

**5. What does "dual channel" mean?**
- [x] Putting two sticks of the same capacity into a pair of slots so they work together
- [ ] Connecting the computer to two networks at once
- [ ] Using two drives to make a backup

> Explanation: Dual channel is a design that doubles memory bandwidth; it needs two sticks of the same specification in the paired slots the motherboard specifies.

**6. What are the memory form factors for desktop and laptop computers called?**
- [x] DIMM and SO-DIMM
- [ ] SSD and HDD
- [ ] ATX and PCIe

> Explanation: Desktops use the longer DIMM, laptops the shorter SO-DIMM; the two are not interchangeable.

**7. Xiaofang's computer has 8 GB of memory and starts to stutter when she has thirty tabs open at once. What is the most reasonable advice?**
- [x] Close the tabs she is not using first; if it still happens often, she can go up to 16 GB
- [ ] She should replace the drive with a bigger one right away
- [ ] She should get a bigger monitor

> Explanation: Many tabs at once cause a memory shortage; reduce usage first, and upgrade memory over the long term. Monitor size has no effect.

**8. After new memory is installed, BIOS shows a speed slower than the figure on the package. What should you do?**
- [x] Enable XMP or EXPO in BIOS
- [ ] Pull the memory out and put it back in once
- [ ] The memory must be broken — throw it away

> Explanation: By default it often runs only at the base speed; enabling XMP / EXPO applies the rated speed on the package.

**9. Xiaojie wants to buy memory to add to his laptop. Which step is the most important?**
- [x] First check whether the model actually has a slot, and whether it is DDR4 or DDR5, SO-DIMM or soldered
- [ ] Ask the shop assistant which one is most expensive and buy that
- [ ] Just buy a desktop DIMM and give it a try

> Explanation: Many thin-and-light laptops have soldered memory that cannot be upgraded; where an upgrade is possible you still have to buy the right generation and form factor (SO-DIMM).

**10. Which of the following statements is the most correct?**
- [x] Bigger memory capacity lets you have more programs open at once, but boot speed depends mainly on the drive and other parts
- [ ] The more memory, the faster everything gets
- [ ] Memory and the hard drive are the same thing

> Explanation: Memory capacity affects "how much you can have open at once", while boot speed depends mainly on the drive (SSD) and the CPU. Memory and the hard drive are different parts.
:::
