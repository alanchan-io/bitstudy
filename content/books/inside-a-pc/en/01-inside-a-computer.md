---
title: 'What Is Inside a Computer: The Big Picture'
order: 1
level: 1
minutes: 18
summary: 'Start with the parts inside a computer, compare desktops, laptops and all-in-ones, see what happens when you press the power button, and learn the safety rules before you open the case.'
---

:::note[📌 Chapter overview]
This chapter is the map for the whole book. We first lay out the parts inside a desktop computer and use everyday metaphors to remember what each one does. Then we compare desktops, laptops, all-in-ones and mini PCs. Finally we look at what actually happens after you press the power button, and what to watch out for before you open the case.
:::

## 1-1 The parts list of a desktop computer

You may have used a computer for years without ever taking the side panel off to look inside. When you open the side panel of a desktop computer, you see one big circuit board, a metal block with a fan, several long strips plugged into the board, a box-shaped power supply, and several cables connecting everything. It looks complicated, but each part has its own job — and they fall into just a few categories.

First, two words to keep straight: **hardware** is the physical part you can see and touch; **software** is the programs installed on the computer that tell the hardware what to do (for example an operating system, a browser, or a game). This book is about hardware — the parts of a computer.

Below are the main parts of an ordinary desktop computer. Don't memorise them yet; treat this as a table of contents. Each later chapter will pick one part and look at it closely.

| Part | What it does | Everyday metaphor |
| --- | --- | --- |
| Central processing unit (CPU) | Runs instructions, does all kinds of calculation and decision-making | The brain |
| Motherboard | Connects all the parts and lets them talk to each other | A city's roads and squares |
| Memory (RAM) | Temporarily holds the programs and data in use | A workbench |
| Storage (hard drive / solid-state drive) | Keeps files, photos and programs long-term | A filing cabinet |
| Graphics card (GPU) | Computes images and handles 3D graphics | The painter and the art department |
| Power supply unit (PSU) | Converts mains electricity into the power the parts can use | The heart |
| Case | Holds all the parts and protects them | The house |
| Cooler and fans | Carry away the heat the parts produce | Air conditioning and an electric fan |
| Monitor, keyboard, mouse | Let you see results and give commands | Your face, hands and eyes |

Two names in the table need to be clear first: **CPU** is the "central processing unit", and **GPU** is the "graphics processing unit" (the core of the graphics card). Many people say "how fast a computer runs depends on the CPU, and how smoothly games play depends on the graphics card". That is roughly right, but the real answer is a little more involved; Chapters 2 and 6 will spell out the details.

Some people ask: since many computers now build graphics into the CPU, is the graphics card still a separate part? It is. Chapter 6 will explain the difference between **integrated graphics** (built into the CPU or motherboard) and a **discrete graphics card**. For now, just know that both exist.

Think of these parts as an office and it becomes easy: the CPU is the employee who gets things done; memory is the desktop in front of that employee; storage is the filing cabinet; the motherboard is the corridor and the telephone lines; the power supply is the distribution board; the case is the office itself; the fans are the air conditioning; and the monitor, keyboard and mouse are the window between you and the office. Take away the desktop and the employee can't work, no matter how many colleagues there are; without a filing cabinet, finished work has nowhere to go; with no electricity, the whole office is dark.

One more thing to note: **these parts must work together for the computer to start.** A computer doesn't get fast just by piling up the most expensive parts. The CPU must fit a motherboard with the matching **socket**; the memory must be the generation the motherboard supports; and the power supply must be able to deliver the power the CPU and graphics card need. These "compatibility" questions will be covered in Chapters 3, 7 and 10. For now, remember just one sentence: **the parts are a team that works together, not independent stars.**

From the next chapter we will open them up one by one: Chapter 2 is the CPU, Chapter 3 the motherboard, Chapter 4 memory, Chapter 5 hard drives and solid-state drives, Chapter 6 graphics cards and monitors, Chapter 7 power, cases and cooling, Chapter 8 ports and peripherals, Chapter 9 laptops and phones, and Chapter 10 teaches you to read a spec sheet.

:::tip[💡 Tip]
When you first meet hardware, there is no need to memorise model numbers. Remember what each part is responsible for, plus one or two metaphors. After that, any spec sheet you see will be easy to read.
:::

:::warning[⚠️ Common mistakes]
Don't think "a computer contains only the few things in that table". The motherboard also has many small chips soldered to it: a sound chip, a network chip, a chip that controls USB, and so on. Most of them are built straight onto the motherboard and you don't buy them separately, so we count them under the "motherboard" category.
:::

:::example[📝 Example 1: Understanding "the workbench is too small"]
**Question**: Xiaomei says: "My computer slows down when I open lots of browser tabs. A friend says my 'workbench' is too small and I should get a bigger one." Which part is the friend talking about? Why might making it bigger speed the computer up?

**Steps**:

1. Recall the metaphor: the workbench is where the computer temporarily puts "the things it is using right now"; the matching part is **memory (RAM)**.
2. When many browser tabs are open, every tab has to be kept in memory.
3. When memory capacity runs short, the computer has to move some of the data onto the hard drive temporarily and shuttle it back and forth, which slows things down.
4. So with more memory, there is room for more things at once, and switching tabs is less likely to lag.

**Answer**: The friend means memory (RAM). The more memory, the more programs and data can sit on the "desktop" at the same time. But first check which generation the motherboard supports, and whether there is a free slot.
:::

:::example[📝 Example 2: What is missing from this box of parts]
**Question**: Xiaohua receives a box of parts: a motherboard, a CPU, memory, a solid-state drive, a power supply, a case and fans. He assembles them, but finds he cannot type a report. Which "outer" equipment is still missing?

**Steps**:

1. Against the parts list in 1-1, the box already has the main parts inside the computer.
2. But the last row of the list, "monitor, keyboard, mouse", is the window between a person and the computer, and the box doesn't contain them.
3. You also need to check whether the CPU has integrated graphics; if not, a discrete graphics card is needed as well before the monitor shows a picture.

**Answer**: The monitor, keyboard and mouse are missing. If that CPU has no integrated graphics, add a discrete graphics card too.
:::

:::quiz[🧠 Quiz 1-1]
**1. In the "office metaphor" of 1-1, which part plays the role of the "workbench"?**
- [x] Memory (RAM)
- [ ] The solid-state drive
- [ ] The power supply

> Explanation: Memory is where "the programs and data in use" are held temporarily, like the desktop in front of an employee; the solid-state drive is the filing cabinet and the power supply is the distribution board.

**2. Which part turns the electricity from the wall socket into power the components can use?**
- [x] The power supply
- [ ] The motherboard
- [ ] The cooler

> Explanation: The power supply converts electricity and sends it to each part, like the heart pumping blood around the body; the motherboard makes connections and the cooler brings the temperature down.

**3. Xiaoming says: "I put in a new solid-state drive and the capacity is now 1 TB." Which kind of part did he replace?**
- [x] A storage device
- [ ] Memory
- [ ] A graphics card

> Explanation: A solid-state drive is a storage device, which keeps files long-term like a filing cabinet; memory capacity is usually a few GB to a few tens of GB, and it is wiped when you shut down.
:::

## 1-2 Desktops, laptops, all-in-ones and mini PCs

A computer is still a computer, but the shape it is built into decides what it can do, whether you can carry it, and how easy it will be to upgrade later. There seem to be many kinds, but you only need to look at three things: **can the parts be swapped, can it be carried around, and how much does the same performance cost.**

**Desktop computer**: the main unit, monitor, keyboard and mouse are separate. There is plenty of room inside the case, so parts can be replaced yourself (for example adding memory, swapping the solid-state drive, or upgrading the graphics card). For the same performance, a desktop is usually the best value, and cooling is better too. The downside is that it is heavy and needs a power socket, so it is not made to be carried around.

**Laptop**: the screen, keyboard, battery and main unit are all built into one shell. It is easy to carry and works anywhere; but space is limited, so many parts (CPU, memory, storage) are soldered down or hard to replace, and cooling is more restricted. For the same performance, a laptop is usually more expensive.

**All-in-one computer**: the main unit sits behind the screen, so one power cable is all you need. Fewer wires and a tidy desk make it good for a home desk or a shop counter; the downside is that if the screen fails the whole machine often has to go in for repair, and there is very little room to upgrade.

**Mini PC**: about the size of a thick book; it saves power and is quiet, and is usually mounted behind a monitor or tucked into a corner of the desk. It is fine for office work, browsing the web and watching video — essentially a shrunken desktop — but performance and expansion are limited.

**Single-board computer**: a board the size of a business card, such as a Raspberry Pi. You supply the monitor, keyboard, memory card and power yourself. It is cheap and very power-efficient, and is often used for teaching, maker projects, small servers or smart-home devices.

| Type | Can you upgrade it yourself | Portability | Cost for the same performance | Best for |
| --- | --- | --- | --- | --- |
| Desktop | High: most parts can be swapped | Not convenient | Lowest | Gamers, video and creative work, people who want to upgrade |
| Laptop | Low: usually only the storage can be changed | Best | Higher | Students, business travellers, people who need to carry it |
| All-in-one | Very low | Fair: okay to move around | Medium | Home, counters, office desks |
| Mini PC | Low | Good | Medium | Office work, browsing, people who want a small footprint |
| Single-board computer | Low | Best | Lowest | Learning, projects, makers |

One reminder: this table describes the general case. There are laptops whose memory and storage can be changed, and there are very powerful mini PCs; before buying, look at the actual specification of that particular machine.

:::tip[💡 Tip]
When helping someone choose a computer, ask three questions first: "Where will you use it?" "What will you mainly do with it?" "Roughly how much do you want to spend?" Those three answers usually land you in one row of the table.
:::

:::warning[⚠️ Common mistakes]
Don't buy a very low-end desktop just because "it might be upgraded in future". Upgrading replaces one part at a time; if the CPU is already too old and the motherboard too dated, a later swap may mean changing the motherboard and power supply too, which is not worth it.
:::

:::example[📝 Example 1: Choosing a computer for Ah Ming the delivery rider]
**Question**: Ah Ming rides a scooter delivering food by day, and in the evening writes reports and looks things up at the dining table. He wants a computer he can carry off in one backpack after work, and he would occasionally like to watch videos. What kind of computer suits him?

**Steps**:

1. Key requirement one: "carry it off in one backpack" → rule out desktops and all-in-ones.
2. Key requirement two: reports, looking things up, watching videos → no need for a powerful gaming laptop.
3. Key requirement three: use at night → battery life and weight have to be considered.
4. Check the table: portable, used for office work → an ordinary laptop fits best.

**Answer**: An ordinary laptop. When choosing, pay attention to weight, battery life and storage capacity (at least a 256 GB solid-state drive is recommended; the bigger the better).
:::

:::example[📝 Example 2: The counter computer for a bakery]
**Question**: Xiaoyuan opens a small bakery on a street corner and wants a computer at the counter for writing receipts, checking stock and playing background music. The counter space is very small, and she doesn't want to spend time studying the parts. Which type suits her better?

**Steps**:

1. Needs: little space, no studying parts, just office work and browsing.
2. A desktop needs a separate main unit and monitor, which takes space; a laptop would work, but the battery and screen are not necessary for a machine that stays at the counter.
3. An all-in-one is one unit with few cables and a tidy desktop; a mini PC paired with an existing monitor also works.
4. Since she doesn't want to study parts, a type that "works as soon as you buy it" is the least trouble.

**Answer**: An all-in-one is most convenient; if the counter already has a monitor, a mini PC is also a good fit. Both have little room to upgrade, but for her purposes that is enough.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which kind of computer usually has the easiest parts to replace yourself?**
- [x] A desktop computer
- [ ] A laptop
- [ ] An all-in-one

> Explanation: A desktop case has plenty of room, so memory, storage and the graphics card can usually be swapped; laptops and all-in-ones solder many parts down to save space.

**2. Xiaofan buys a computer where "the main unit is behind the screen" and one power cable is all it needs. What type is this?**
- [x] An all-in-one
- [ ] A mini PC
- [ ] A single-board computer

> Explanation: A machine that puts the screen and the main unit together is an all-in-one; a mini PC is a very small main unit that still needs a separate monitor; a single-board computer is just a circuit board.

**3. Which statement about laptops is the most accurate?**
- [x] They are easy to carry, but there is usually less room to upgrade than a desktop
- [ ] For the same performance they are always cheaper than a desktop
- [ ] Every part can be replaced one by one yourself

> Explanation: A laptop packs its parts into a thin body for portability; it usually costs more for the same performance, and very few parts can be changed — mostly only the storage.
:::

## 1-3 What happens after you press the power button (simplified)

Behind the power button you press every day is a whole chain of hand-offs. We will simplify it into five stages and see which parts take part at each one.

**Stage one: power on.** You press the power button; the motherboard receives the signal and the power supply starts sending power to the CPU, memory, motherboard and other parts. The CPU is not doing anything complicated yet — it is just "waking up".

**Stage two: the self-test (POST).** On the motherboard is a small chip holding the **UEFI** firmware (formerly called **BIOS**). UEFI first checks that the basic parts, such as the CPU and memory, are present and working; this step is called **POST** (Power-On Self-Test). Many motherboards give a single "beep" at this point, meaning the check has passed.

**Stage three: find a boot device.** UEFI follows the configured order and looks for whichever storage device contains the operating system. On a modern computer that is usually a solid-state drive or an NVMe drive.

**Stage four: load the operating system.** Once it is found, the computer reads the core of the operating system (for example Windows, macOS or Linux) from the storage device into memory, and the operating system takes charge.

**Stage five: the desktop appears.** The operating system loads the services and drivers it needs, and finally shows the sign-in screen or the desktop. Start-up is complete.

Putting these five steps in a table:

| Stage | Parts mainly involved | What usually happens if it fails |
| --- | --- | --- |
| Power on | Power supply, motherboard | Nothing happens at all, fans don't spin |
| Self-test | UEFI, motherboard, CPU, memory | Beeps, stuck on the logo, no picture |
| Find boot device | Motherboard, storage device | A message saying no boot device was found |
| Load operating system | Storage device, memory, CPU | A spinning circle, a blue screen |
| Desktop appears | All parts | Works normally |

This also explains a few common failures:

- **The storage device has failed or system files are damaged**: the first two steps may be fine, but it gets stuck at "no boot device" or half-way through loading.
- **Memory is not seated properly (loose)**: the self-test fails, and the computer may give repeated beeps or show no picture at all.
- **The power is not connected properly**: it gets stuck at stage one, and pressing the power button does nothing.
- **The CPU cooler is not fitted properly**: it shuts down by itself shortly after starting — thermal protection kicking in.

Note that this is the **simplified** version. The real start-up process has more detail: for example the CPU has to run the firmware first, the memory has to pass its tests, and boot devices come in several formats. Chapter 2 will cover how the CPU runs instructions, and Chapter 5 will cover boot devices.

:::tip[💡 Tip]
If a computer won't start, first ask "which step did it stop at?" Nothing at all → check the power supply; beeps or no picture → check memory and display; a message in English → check the boot device. That narrows the problem to one or two parts.
:::

:::warning[⚠️ Common mistakes]
A single "beep" does not necessarily mean there is a problem. Many motherboards give one short beep when start-up succeeds; but several beeps in a row may mean something is wrong with the memory or graphics card. Beep codes differ between motherboard makers, so check the manual or the manufacturer's documentation.
:::

:::example[📝 Example 1: Put the start-up steps in order]
**Question**: Xiaojie drew the start-up process on five cards and mixed up the order: ① load the operating system ② power on ③ the desktop appears ④ self-test (POST) ⑤ find the boot device. Put them in the correct order and say which part is mainly responsible for each step.

**Steps**:

1. First must always be "power on": the parts only wake up after the power supply sends electricity.
2. Once power is flowing, UEFI first runs the "self-test (POST)" to confirm the basic parts are working.
3. Next, "find the boot device" — see which storage device holds the operating system.
4. Once found, "load the operating system" — read it into memory.
5. Only then does "the desktop appear".

**Answer**: ② power on → ④ self-test (POST) → ⑤ find the boot device → ① load the operating system → ③ the desktop appears. These are handled by the power supply; UEFI and the motherboard; the motherboard and storage device; the storage device and memory; and all the parts together, respectively.
:::

:::example[📝 Example 2: Where is the problem?]
**Question**: For the two situations below, is the problem most likely at stage one "power on" or at "find the boot device"? ① Xiaohua presses the power button and nothing happens at all, not even the fans. ② After Xiaomei turns her computer on, a line of English appears saying, in effect, "no bootable device found".

**Steps**:

1. Situation ①: even the fans don't turn, which means no electricity is reaching the parts — check the plug, the power cable and the power supply first.
2. Situation ②: the computer has power and a picture, so the first two steps passed; it is stuck at "find the boot device".
3. The common causes in situation ② are a storage device that is not connected or has failed, or a boot order that has been changed.
4. So ① is a problem at the power stage and ② is a problem at the find-boot-device stage.

**Answer**: ① is power (check the power cable, the socket and the power supply); ② is "no boot device found" (check whether the storage device is connected, or whether the system is still there).
:::

:::quiz[🧠 Quiz 1-3]
**1. At start-up, which part is responsible for "checking that basic parts such as the CPU and memory are working"?**
- [x] The UEFI (BIOS) self-test, POST
- [ ] The graphics card
- [ ] The network card

> Explanation: POST is the Power-On Self-Test, run by the UEFI firmware on the motherboard; the graphics card and network card are not the parts that check the system at start-up.

**2. Among the five start-up stages, "load the operating system" reads the operating system from where to where?**
- [x] From the storage device into memory
- [ ] From memory onto the screen
- [ ] From the power supply to the CPU

> Explanation: The operating system usually sits on a hard drive or solid-state drive and is read into memory to run at start-up; memory is not for long-term storage.

**3. After Xiaoyun presses the power button on her computer, the fans spin and the lights come on, but the screen stays blank and the motherboard gives several short beeps. What is the most likely cause?**
- [x] The memory may not be seated properly, or there may be a problem with the display output
- [ ] The power cable is not plugged into the socket
- [ ] The printer is not switched on

> Explanation: Having power and beeps means the supply is fine; getting stuck at the self-test with beeps is usually a memory or display-related problem. The printer has nothing to do with starting the computer.
:::

## 1-4 Before you open the case: safety and warranty

If you want to add a stick of memory yourself, swap in a solid-state drive, or just take a look inside, do these things first. Parts are sensitive to static electricity, and they are easily damaged by "pull on it and see" when you don't know what it is.

**Step one: shut down, unplug, discharge.** First choose "shut down" in the operating system — not sleep, not hibernate — then unplug the power cable. On a laptop, unplug the charger and check whether the model has a built-in battery. Then hold the power button for about five seconds to drain the residual charge from the motherboard.

**Step two: prevent static.** The static electricity on your body can reach several thousand volts; you cannot see it, yet it is enough to damage a chip. Before you start, touch a metal part of the case (such as an unpainted edge) to discharge yourself; don't work standing on a carpet or wearing a sweater, and use an anti-static wrist strap if you have one. When holding a circuit board, hold only the edges. **Do not touch the metal contacts (gold fingers) with your fingers.**

**Step three: check the warranty.** Many makers put a warranty sticker on the side panel, a screw or a part, and removing it may affect the warranty. Check the manufacturer's rules before you start; if you only want to upgrade the memory or drive, you can also take the computer to a shop.

**Step four: take a photo and sort things out.** Take a photo before dismantling and note where each cable goes. Keep screws separate in a magnetic dish or a small box, and remember which screw came from which position — screws in different places are often different lengths, so don't mix them up when putting them back.

**Step five: don't force a connector.** Most connectors inside a computer have a catch or clip — for example power connectors usually have a latch. Look carefully before removing anything, and leave alone any cable you are unsure about. When in doubt, find a teardown video for the same model and follow it step by step.

Here is a checklist to go through before you start:

- Shut down from the operating system, not sleep.
- The power cable is unplugged.
- The power button has been held down to drain residual charge.
- You have touched a metal part of the case to discharge static.
- You are not working on a blanket or in a sweater.
- You have located the warranty sticker.
- You have taken a photo and sorted the screws.
- You will not pull any cable you cannot name.

:::tip[💡 Tip]
Stick the screws you remove onto a short strip of tape and write the position on the tape (for example "side panel" or "SSD"). Then you won't mix them up when putting things back.
:::

:::warning[⚠️ Common mistakes]
People online sometimes say "you can swap a drive without shutting down" or "just pull it out and plug it back in". Unless you are completely certain what the cable is and which hot-swap standard it supports, always shut down and unplug first. Also, don't use a magnet to pick up screws: some screws being near a storage component is fine, but waving a magnet around over a circuit board is definitely not a good habit.
:::

:::example[📝 Example 1: Which steps are missing?]
**Question**: Xiaoqiang wants to replace the memory in an old computer. He "opens the case, pulls out the memory, plugs in the new one, puts the lid back and turns it on". Which safety steps did he skip?

**Steps**:

1. He did not shut down, unplug the power cable or press the power button to discharge → working with power on can damage parts.
2. He did not first touch the metal case to discharge static → static on his fingers could harm the memory.
3. He did not take a photo or check the warranty sticker → afterwards he may not get it back together, or may lose the warranty.
4. The correct order is: shut down → unplug → discharge → touch the case → open the case → take a photo → remove and swap → close the case → turn on.

**Answer**: He skipped shutting down, unplugging, discharging, anti-static precautions, taking a photo and checking the warranty. Of these, "shut down and unplug first" and "anti-static precautions" are steps you must never skip.
:::

:::example[📝 Example 2: Is this action right or wrong?]
**Question**: Which of these three actions are correct? ① Taking a computer apart on a carpeted floor. ② When holding memory, gripping the circuit board by its two edges. ③ There is a thin cable you don't recognise, and you tug hard to pull it off.

**Steps**:

1. ① A carpet easily accumulates static — not a good place → incorrect.
2. ② Holding a circuit board by its edges and avoiding the metal contacts is the correct way → correct.
3. ③ You must not yank an unfamiliar cable; some connectors have clips and pulling hard can break them → incorrect.
4. So only ② is correct.

**Answer**: Only ② is correct. For ①, move to a hard tabletop and discharge static first; for ③, find out what that cable is before removing it.
:::

:::quiz[🧠 Quiz 1-4]
**1. Why should you touch the metal part of the case before opening it?**
- [x] To discharge the static electricity on your body so it doesn't damage electronic parts
- [ ] To warm the case up so the parts come out more easily
- [ ] Only then can you pull the screws out with it

> Explanation: Your body may carry invisible static electricity; touching a metal part discharges it. This has nothing to do with temperature or screws.

**2. Which of these must you definitely do before taking a computer apart?**
- [x] Shut down and unplug the power cable
- [ ] Clean the monitor first
- [ ] Tip all the screws into one pile first

> Explanation: Working with power on can damage parts, so shut down, unplug and discharge first; screws should be sorted, not mixed together.

**3. When Xiaoting takes the case off, she finds a screw she doesn't recognise and also sees a thin cable she doesn't recognise. What is her best course of action?**
- [x] Check the device manual or the teardown guide for the same model, confirm what they are, and then act
- [ ] Screw in any screw she sees and tug the thin cable to see what happens
- [ ] Plug things into random sockets; as long as it starts, that's fine

> Explanation: With hardware, guessing is the most dangerous thing. Read the documentation, watch a video, confirm the name of the part and the connector before touching anything.
:::

:::try[🧪 Try it]
Find a desktop computer whose side panel you can open (or borrow a book about computer hardware from the library, or look at a manufacturer's diagram), and use the table in 1-1 to point out the CPU, memory, storage device and power supply. Just look — don't unplug anything. For parts you don't recognise, note what they look like; you will meet them again in later chapters.
:::

:::challenge[🔥 Challenge]
Choose a computer for an older relative at home. First ask three questions: "Where will you use it?" "What will you mainly do with it?" "Roughly how much do you want to spend?" Then pick a type from the table in 1-2 and give three reasons. Finally, think: if they want to upgrade later, is there any room left in this computer?
:::

:::key[🔑 Key terms]
**Hardware**: the physical parts you can see and touch. **Software**: programs that tell the hardware what to do. **CPU (central processing unit)**: the part that runs instructions and does the calculating and deciding. **Motherboard**: the circuit board that connects all the parts. **Memory (RAM)**: where the data currently in use is kept temporarily. **Storage device**: where files are kept long-term, such as hard drives and solid-state drives. **Graphics card (GPU)**: the part that computes the picture. **Power supply unit**: converts electricity from the socket into power the computer can use. **UEFI / BIOS**: the firmware on the motherboard that handles start-up. **POST**: Power-On Self-Test. **Static electricity**: the charge on your body that can damage electronic parts. **Gold fingers**: the metal contacts along the edge of a circuit board.
:::

:::exam[🏆 Chapter 1 exam]
**1. Which part is described as the computer's "brain", running instructions and doing calculations?**
- [x] The central processing unit (CPU)
- [ ] Memory (RAM)
- [ ] The case

> Explanation: The CPU runs instructions and does the calculating and deciding — the brain; memory is the workbench and the case is the house.

**2. Which one loses its data when the computer is shut down?**
- [x] Memory (RAM)
- [ ] The solid-state drive
- [ ] The power supply

> Explanation: Memory is a temporary store, and its contents are wiped as soon as the power goes; a solid-state drive is long-term storage, so its data is still there after shutdown.

**3. Which statement about desktops, laptops and all-in-ones is correct?**
- [x] A desktop usually has the easiest parts to replace yourself
- [ ] An all-in-one has the most room to upgrade
- [ ] A laptop is always cheaper than a desktop for the same performance

> Explanation: A desktop has room in the case, so memory, drives and the graphics card can usually be changed; all-in-ones and laptops solder parts down to save space, and cost more for the same performance.

**4. What is the correct order of the five start-up stages?**
- [x] Power on → self-test → find boot device → load operating system → desktop appears
- [ ] Self-test → power on → desktop appears → load operating system → find boot device
- [ ] Find boot device → power on → self-test → desktop appears → load operating system

> Explanation: Power always comes first; then UEFI runs POST; then it finds the storage device; then reads in the operating system; only then does the desktop appear.

**5. What is the thing on the motherboard that runs the start-up check and holds UEFI?**
- [x] Firmware
- [ ] The graphics card
- [ ] The keyboard

> Explanation: UEFI (formerly BIOS) is firmware stored in a chip on the motherboard; at start-up it runs the self-test and then boots the system.

**6. Xiao'an presses the power button and the computer does nothing at all — not even the fans spin. Which stage is most likely at fault?**
- [x] Power on
- [ ] Loading the operating system
- [ ] Showing the desktop

> Explanation: Nothing happening at all means power is not reaching the parts; check the socket, the power cable and the power supply first. The operating system and desktop come later.

**7. The computer beeps once at start-up and then goes on to the desktop normally. What does this mean?**
- [x] It usually means the self-test passed
- [ ] The memory is definitely broken
- [ ] The power supply has burnt out

> Explanation: Most motherboards give one short beep when POST succeeds; only several beeps in a row might mean a problem, and the codes differ between makers.

**8. Which of these is the right thing to do before removing or fitting computer parts?**
- [x] Shut down, unplug the power cable, then hold the power button to drain residual charge
- [ ] Leave it running, and shut it down after you've pulled the part out
- [ ] It doesn't matter whether it is on; you can take it apart any time

> Explanation: Working with power on can damage parts, so shut down, unplug and drain residual charge. This is the most basic safety step.

**9. When you pick up a stick of memory, why should you hold the edge of the board and not touch the metal contacts?**
- [x] To avoid greasy fingers and static damaging the contacts
- [ ] Because the metal contacts are very hot
- [ ] Because the contacts fall off by themselves

> Explanation: The metal contacts (gold fingers) are where the circuit makes contact; oil and static from your fingers can spoil the connection or even damage the part.

**10. You want a computer that takes up very little space, is only for office work and browsing, and you don't want to take it apart yourself. Which statement is most reasonable?**
- [x] An all-in-one or a mini PC are both worth considering, but neither has much room to upgrade
- [ ] You must choose a desktop, or you can't get online
- [ ] A single-board computer works as soon as you plug it in

> Explanation: All-in-ones and mini PCs take little space and work as soon as you buy them, but there is little room to upgrade; a single-board computer still needs a monitor, keyboard and power supply, so it doesn't suit someone who doesn't want to touch hardware at all.
:::
