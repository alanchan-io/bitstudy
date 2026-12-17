---
title: 'The Motherboard: Where Every Part Connects'
order: 3
level: 1
minutes: 18
summary: 'Meet the motherboard and how it links the parts together: slots and connectors, the chipset and UEFI, sizes and compatibility, and what to look at when choosing a motherboard.'
---

:::note[📌 Chapter overview]
Open the case and you will see a big circuit board crowded with parts — that is the motherboard. This chapter works out what it does: like a city's roads and foundations, it links the CPU, memory, storage, graphics card and power supply together. We will meet the slots and connectors on it, the chipset and firmware that control it, and finally learn a three-step check — socket, memory type, size — for whether parts will fit together.
:::

## 3-1 What the motherboard does

Open the side panel of a desktop PC and the first thing you see is one large board: the **motherboard**. The CPU sits in it, the memory sits in it, the drives connect to it with cables, and even the power supply feeds its electricity into the board so it can be shared out to the other parts. If you think of the other parts as buildings in a city, the motherboard is the city's **foundations, roads and utility pipes**.

It does three main jobs:

1. **Holding and connecting**: it offers all kinds of slots and connectors so parts can be plugged in, clamped tight and powered.
2. **Carrying data**: across the board run thousands of fine copper traces (called lines) that carry data from one part to another.
3. **Managing and sharing**: small chips and firmware on the board decide who gets to use a path first, and what gets checked when the computer starts.

Using the city picture again: the CPU is city hall (making decisions and doing the work), memory is the office desk, and storage is the records warehouse. The motherboard is the whole road network that lets city hall, the desk and the warehouse reach one another. Without a motherboard, these parts are just a pile of boxes minding their own business.

A motherboard really only has four kinds of things on it:

| What is on the board | In plain words | Examples |
| --- | --- | --- |
| Slots and connectors | Where parts plug in and cables attach | CPU socket, memory slots, PCIe slots, SATA ports |
| Circuitry | Dense copper traces that carry data and power | The high-speed paths between CPU and memory |
| Chips | Components that manage and bridge connections | Chipset, audio chip, network chip |
| Firmware | The first program, stored on a small chip, run at start-up | BIOS / UEFI |

The "road" that carries data between parts is called a **bus**. The one you hear about most is **PCIe**: picture a motorway with several lanes, where each lane is called a "lane". A graphics card usually uses 16 lanes (written PCIe x16); a small card uses 1 lane (PCIe x1). The more lanes, the more data can move at once — which is why a graphics card likes the "x16" slot.

But a CPU can only offer a limited number of lanes, so the motherboard's designers split them among the slots: the graphics card takes half or more, and the rest goes to the solid-state drives (M.2), the network card and USB. Sometimes two slots "share" the same lanes: plug something into one and the other's speed or availability is affected. The manual spells this out.

:::tip[💡 Tip]
If you want to know roughly what class a motherboard is in, just look at its model name. Strings such as "B650", "B760", "Z790" or "X670" contain the **chipset** name; the same CPU generation can pair with different chipsets, and the letters and numbers usually show how much the board offers. The name is only a starting point — check the spec sheet for the details.
:::

:::warning[⚠️ Common mistakes]
Many people think "the pricier the motherboard, the faster the computer". In fact, how fast a computer runs is decided mainly by the CPU, memory and solid-state drive; the motherboard mainly decides **what you can upgrade, how many connectors you get, and how steady the power supply is**. On a tight budget, spend on the CPU and the drive first, and think about the motherboard later.
:::

:::example[📝 Example 1: Five parts — where does each one go?]
**Question**: Xiao An has a CPU, one DDR5 memory module, a graphics card, an M.2 solid-state drive and a traditional hard drive. Say where on the motherboard each one connects.

**Steps**:

1. The CPU goes into the big square socket with the metal clamp on the motherboard — the **CPU socket**.
2. The memory goes into a long, narrow **memory slot** (DIMM). Check that the board supports DDR5.
3. The graphics card goes into the longest **PCIe x16 slot**.
4. The M.2 solid-state drive lies flat in an **M.2 slot** on the board and is held by a small screw.
5. The traditional hard drive connects to a **SATA port** with a cable, and also needs a power cable from the power supply.

**Answer**: CPU in the CPU socket, memory in a memory slot, graphics card in PCIe x16, M.2 SSD in an M.2 slot, and the hard drive on a SATA port (with separate power).
:::

:::example[📝 Example 2: Why might a new CPU mean a new motherboard?]
**Question**: Xiao Mei wants to upgrade the processor in her old computer to a new-generation model. The shop assistant says "you'll need a new motherboard too". Why?

**Steps**:

1. The CPU goes into the CPU socket on the motherboard, and the socket's shape and the layout of its contacts are what we call its **socket**.
2. CPUs of different generations often use a different socket; if the socket doesn't match, the CPU won't fit.
3. Even with the same socket, the motherboard's firmware has to recognise the new CPU, or the machine may not start.
4. So before changing the CPU, check the motherboard spec: is the socket compatible, and does the firmware support it?

**Answer**: The CPU's socket and the motherboard's socket must match, and the motherboard firmware must support that model. Sockets often change along with a new generation, so you usually replace the motherboard at the same time.
:::

:::quiz[🧠 Quiz 3-1]
**1. What is the motherboard's main job?**
- [x] Providing slots and circuitry that connect the parts and let them pass data to one another
- [ ] Storing all your photos and documents
- [ ] Putting the picture on the screen

> Explanation: The motherboard is the road network and foundations: it holds the parts, carries data and shares out power. Long-term storage is the drive's job, and showing the picture is the graphics card's job.

**2. What does "bus" mean?**
- [x] A path that carries data between parts
- [ ] The airflow route inside the case
- [ ] The plug on a power cable

> Explanation: A bus is the channel parts use to send data to each other; PCIe is the high-speed bus that graphics cards and SSDs commonly use.

**3. Which slot does a graphics card usually go into?**
- [x] PCIe x16 slot
- [ ] CPU socket
- [ ] M.2 slot

> Explanation: A graphics card needs a lot of lanes, so it uses the longest PCIe x16 slot; the CPU socket is for the processor and the M.2 slot is for solid-state drives.
:::

## 3-2 Slots and connectors on the motherboard

The many slots of different sizes on a motherboard can be confusing at first. But if you sort them by "what plugs in here", they are easy to remember. The table below is a handy cheat sheet:

| Name | What it looks like | What plugs in here | Watch out for |
| --- | --- | --- | --- |
| CPU socket | Square, with a metal clamp and lever | The processor | The socket must match the CPU |
| Memory slot | Long and thin, with clips at both ends | Memory (DIMM) | Whether it takes DDR4 or DDR5 |
| PCIe x16 slot | The longest expansion slot | Graphics card | Usually the first one, nearest the CPU, is fastest |
| PCIe x1 slot | A short expansion slot | Network card, audio card, capture card | The card's length must fit the slot |
| M.2 slot | A flat little socket with a screw hole beside it | M.2 solid-state drive | Check the length and the supported interface |
| SATA port | A small board-sized L-shaped connector | Hard drives, SATA SSDs, optical drives | The cable has a direction; it won't go in the wrong way |
| 24-pin power connector | The biggest square block on the board's edge | The power supply's main cable | It has a keyed latch — push it all the way in |
| 8-pin CPU power connector | A small square block near the CPU | The power supply's CPU cable | Don't confuse it with the graphics card's connector |
| Fan header | A socket with fine pins | CPU fan, case fans | It has a direction — line it up with the tab |
| Front-panel header | A row of fine pins in a corner of the board | The case's power button and indicator lights | Match the wiring to the manual |
| Rear-panel ports | The row of sockets at the back of the case | Monitor, keyboard, network cable, speakers | You only see them once the board is in the case |

Now a closer look at a few that get asked about most.

The **CPU socket** is the squarest, most substantial socket on the board. When you seat the CPU, line up the gold triangle in the corner, then close the lever. Don't force it: pushing a CPU in the wrong orientation bends the pins. Today's desktop mainstream includes Intel's LGA 1700 and LGA 1851 and AMD's AM4 and AM5 sockets (names change with each generation — check before you buy).

The **memory slots** (also called DIMM slots) usually sit next to the CPU socket: two to four long, thin slots. The board supports either DDR4 or DDR5, not both; the notches are in different places, so they can't be mixed. If the board has four slots, it is best to fit a matched pair first, so the two modules run in "dual channel" for better speed.

**PCIe slots** come in long and short. The longest x16 slot is for the graphics card; the short x1 slots take small cards such as network or audio cards. On some motherboards the bottom x16 slot actually runs at half or a quarter of the lanes; the product description will say so. For the graphics card, prefer the slot closest to the CPU.

An **M.2 slot** is a flat, short socket made for M.2 solid-state drives. Unlike SATA it needs no cable — the drive sits directly "on the board" — so it can be faster and reduces the wiring.

A **SATA port** is the interface for hard drives and SATA SSDs: one end of the cable goes to the drive, the other to the motherboard. The drive still needs a power cable as well.

There are two main **power connectors**: the big **24-pin** on the edge of the board is the motherboard's main supply, and the **8-pin** near the CPU feeds it high-current power (some higher-end boards use 4-pin plus 4-pin, or two 8-pin blocks). Both are keyed, so they won't go in the wrong way round.

The **front-panel header** is what beginners miss most easily: the case's power button, reset button and power light actually connect to the motherboard through a row of fine pins. How each group of pins is wired is printed in the manual and in tiny letters on the board. Getting it wrong usually means "the power button does nothing" or "the light doesn't come on" — it won't break anything.

The **rear-panel ports** are the row on the back of the case. They include USB ports, an RJ45 port for network cable, HDMI or DisplayPort for a monitor, and audio jacks; some motherboards have Wi-Fi built in, in which case two antenna connectors appear on the rear panel.

:::tip[💡 Tip]
If you can't make out the pins, first look for the small white text printed on the motherboard — abbreviations such as "F_PANEL" or "SPEAKER" — then check the manual. Don't throw the manual away: the motherboard manual is the most reliable map when you take a PC apart or put it back together.
:::

:::warning[⚠️ Common mistakes]
If memory or a graphics card is seated crooked or not pushed all the way in, the computer will "power on but not start". Don't rush it to a repair shop: first pull the memory out and put it back, and make sure the clips at both ends are shut. That is the most common cause.
:::

:::example[📝 Example 1: Which slot is this sentence about?]
**Question**: Xiao Hua points at a socket on the motherboard that is "square, has a lever, and is surrounded by fine pins" and asks, "What is this?" Answer, and name one thing that goes in it.

**Steps**:

1. Square, with a lever and many fine contacts — this is the socket for fitting a processor.
2. Its name is the CPU socket, and different generations have different sockets.
3. The part that goes in it is the CPU, for example a desktop processor from Intel or AMD.

**Answer**: That is a CPU socket, and the CPU goes in it; when installing it, line up the triangle in the corner and then close the lever.
:::

:::example[📝 Example 2: The front-panel wires are a fiddly bunch — what does each do?]
**Question**: A group of thin wires from the front panel of the case is labelled "POWER SW", "RESET SW", "POWER LED" and "HDD LED". Where on the motherboard do they go, and what is each for?

**Steps**:

1. These are the wires for the case's front-panel buttons and indicator lights; they go to the front-panel pins on the motherboard.
2. POWER SW comes from the power button; pressing it starts the motherboard.
3. RESET SW comes from the reset button and restarts the machine.
4. POWER LED is the power light; HDD LED is the drive activity light.
5. Match the manual and plug each group into its pins; check the tiny print on the board for positive and negative.

**Answer**: They all connect to the motherboard's front-panel header, where they correspond to the power button, reset button, power light and drive indicator.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which kind of part does an M.2 slot usually take?**
- [x] An M.2 solid-state drive
- [ ] A traditional hard drive
- [ ] A graphics card

> Explanation: An M.2 slot is a flat little socket that takes an M.2 solid-state drive directly; hard drives use SATA ports and graphics cards use PCIe x16.

**2. What kind of cable goes into the biggest 24-pin connector on the motherboard?**
- [x] The power supply's main cable
- [ ] The graphics card's power cable
- [ ] The monitor's signal cable

> Explanation: The 24-pin carries the motherboard's main power from the power supply; the graphics card has its own PCIe power cable, and the monitor's cable plugs into the rear panel.

**3. Xiao An presses the case's power button and nothing at all happens. Which one is most worth checking first?**
- [x] Whether the case's thin power-button wire is properly plugged into the front-panel pins
- [ ] Whether the drive has enough capacity
- [ ] The screen's resolution setting

> Explanation: The power button reaches the motherboard through the front-panel pins; if they are wrong or unplugged, pressing it does nothing. Drive capacity and screen resolution have nothing to do with powering on.
:::

## 3-3 The chipset and BIOS / UEFI

Besides the CPU and other parts, a motherboard carries two things you can't see but can't do without: the chipset and the firmware.

The **chipset** is a set of small chips on the motherboard. Think of it as the motherboard's **manager**. The CPU has only so many connections of its own, so the work of bridging and scheduling everything else falls to the chipset: how many USB ports there are, whether you can add another M.2, whether overclocking is allowed, whether a certain PCIe speed is supported — much of this is decided by the chipset. Intel's chipsets tend to use letters and numbers, such as Z790, B760 and H610; common AMD ones include X670, B650 and A620. Broadly, Z and X are the fuller-featured tiers, B is mainstream, and H and A are cut down; within a generation, the tier is only a starting point — check the spec sheet.

**Firmware** is "a small program burned into a chip" and is the first thing to run when the computer starts. Its old name is **BIOS**; most computers today use the newer **UEFI**. Its jobs include:

| What the firmware does | In plain words |
| --- | --- |
| Power-on self-test | Checks at start-up that the CPU, memory, drives and other parts respond |
| Boot order | Tells the computer which drive to look in first for the operating system |
| Memory settings | Turns on XMP (Intel) or EXPO (AMD) so memory runs at its labelled speed |
| Fan speeds | Sets how fast the fans run at which temperature, balancing cooling and quiet |
| Security and virtualisation | Switches such as Secure Boot and virtualisation support |

To enter the UEFI setup screen, you normally press **Delete** or **F2** during start-up (it depends on the brand). The screen usually lets you switch between an "easy mode" and an "advanced mode".

**Updating the firmware** (commonly called "flashing the BIOS") needs care. An update can let the motherboard recognise a new CPU or fix problems, but if the power fails or the machine shuts down partway through, the firmware can be damaged and the computer will no longer start. That is why vendors warn you: use a stable power supply, follow the official steps, and don't cut the power. Many motherboards also offer a "dual BIOS" or a firmware-recovery button as a safety net.

If settings get messed up, or you want to go back to factory state, you can **restore the defaults**: choose "Load optimised defaults" in the UEFI screen, or take out the round coin-cell battery (CR2032) on the motherboard for a few minutes and put it back. This is often called "clearing CMOS". Unless it is really needed, don't change options you don't understand.

:::tip[💡 Tip]
If you bought new memory and it only runs slower than its label, first check whether XMP or EXPO is switched on in UEFI. Many people think the memory is faulty when it is only a setting that was never enabled.
:::

:::warning[⚠️ Common mistakes]
When updating firmware, many people leave the "install the operating system" USB drive plugged in and start flashing — and afterwards find their data gone, because they flashed the wrong thing or the settings were wrong. Before updating, note down the original settings, and make sure the file is for your exact **motherboard model** — don't use someone else's firmware.
:::

:::example[📝 Example 1: The computer won't boot from the new drive]
**Question**: Xiao Mei fits a new solid-state drive and installs the operating system, but when the computer restarts it still goes into the old system. Where should she change a setting?

**Steps**:

1. At start-up the computer looks for the first bootable device following the "boot order".
2. The old drive is still first in the list, so it gets found first.
3. Restart and enter the UEFI setup screen; find the Boot Order.
4. Move the new SSD to the top, save the setting and restart.

**Answer**: Go into UEFI setup, change the boot order so the new SSD is the first boot device, save and restart.
:::

:::example[📝 Example 2: The power went out halfway through an update]
**Question**: Xiao Zhi is updating the motherboard firmware when the power in the house suddenly trips. After restarting, the screen stays black. What should he do?

**Steps**:

1. The firmware update was cut off halfway, so the firmware may be damaged and the computer cannot start normally.
2. First see whether the motherboard has "dual BIOS" or a dedicated firmware-recovery button, and follow the manual.
3. If not, try clearing CMOS, or recovering the firmware from a USB drive (the way the vendor provides).
4. If none of that works, it needs the vendor or a technician. It is also a reminder: next time, connect a stable power supply before updating.

**Answer**: A power cut can damage the firmware; check the motherboard's firmware-recovery or dual-BIOS feature and follow the manual, or send it for repair if you are unsure.
:::

:::quiz[🧠 Quiz 3-3]
**1. What does the "chipset" on the motherboard roughly do?**
- [x] Manages and expands connections for peripherals, such as how many USB, M.2 and PCIe ports there are
- [ ] Displays text and pictures on the screen
- [ ] Stores the user's files

> Explanation: The chipset is the board's manager, bridging and scheduling the expansion devices; showing the picture is the graphics card's job and storing files is the drive's job.

**2. To make the computer boot from a USB drive, where do you change the setting?**
- [x] The boot order in the UEFI setup screen
- [ ] The folder settings in File Explorer
- [ ] The monitor's brightness setting

> Explanation: The boot order lives in firmware; press Delete or F2 at start-up to enter UEFI setup and change the order there.

**3. Which statement about updating motherboard firmware is correct?**
- [x] If the power fails during an update, the motherboard may not start, so take great care
- [ ] An update can be interrupted at any time with no effect
- [ ] Anyone can flash another motherboard model's firmware

> Explanation: A power cut during a firmware update can damage the firmware; the firmware must be for the same motherboard model and cannot be mixed.
:::

## 3-4 Choosing a motherboard: size and compatibility

Having met the parts of a motherboard, we now learn how to choose one. The first step is **size**, because the motherboard and the case have to fit each other.

| Motherboard size | Roughly (mm) | Character | Who it suits |
| --- | --- | --- | --- |
| ATX | 305 × 244 mm | The biggest, most slots, best expansion | People building a powerful PC who will upgrade often |
| Micro-ATX | 244 × 244 mm | Medium, a few slots fewer | A balanced choice for most homes |
| Mini-ITX | 170 × 170 mm | Very small, usually only two memory slots and one PCIe slot | People who want a smaller case |

A bigger board usually holds more slots and connectors, but your case must support the same size or larger. For example, if the case spec says "supports ATX, Micro-ATX, Mini-ITX", all three fit; if it says "supports Mini-ITX", an ATX board won't fit.

Next comes the **three-step compatibility check**; go through it in order and you won't buy the wrong thing:

1. **The CPU socket must match**: the socket of the motherboard's CPU slot must be the same as your CPU's. For example, if the CPU is an AM5 part, pick an AM5 motherboard.
2. **The memory type must match**: whether the board takes DDR4 or DDR5 must agree with your memory; the notches are in different places so it won't fit otherwise.
3. **The case must fit it**: the motherboard's size (ATX, Micro-ATX, Mini-ITX) must match the case spec.

Once all three pass, look at "will it suit me day to day": how many M.2 slots do you need (how many SSDs do you want)? How many USB ports? Does the board have built-in Wi-Fi and Bluetooth? Do you need a stronger network chip? These are all on the spec sheet and product page.

:::tip[💡 Tip]
Before buying a motherboard, write down the model numbers of your CPU, memory and case, and check them against the three columns "socket", "memory type" and "board size" on the motherboard's spec sheet. Only order once all three match.
:::

:::warning[⚠️ Common mistakes]
"My old memory is DDR4 — can I plug it into a new DDR5 board to save money?" The answer is **no**: the notches and voltages differ, and forcing it damages the slot. When you change motherboards, the memory often has to change too; that is a cost to work out before upgrading.
:::

:::example[📝 Example 1: Is this set of parts compatible?]
**Question**: Xiao Yu wants to buy: an AM5 CPU, two DDR4 memory modules, an ATX motherboard, and a case that only supports Mini-ITX. How many things don't fit together?

**Steps**:

1. Check the CPU and motherboard first: the motherboard must be an AM5 board — confirm this in the motherboard spec.
2. Then check the memory: you would need a DDR4 board, but the AM5 platform uses DDR5, so DDR4 memory doesn't fit.
3. Finally check the size: an ATX motherboard won't go into a Mini-ITX-only case.
4. So at least the memory or the motherboard has to change, and the case needs to be one that supports ATX.

**Answer**: There are two incompatibilities: the AM5 platform uses DDR5 memory (not DDR4), and the ATX motherboard won't fit a Mini-ITX case.
:::

:::example[📝 Example 2: Which things should she check when choosing a motherboard?]
**Question**: Xiao Zhen wants a quiet, small computer only for browsing, watching video and writing reports. Which motherboard size should she consider first, and which connectors should she check?

**Steps**:

1. She doesn't need several expansion cards, and doesn't need a powerful graphics card; small size is the point, so Mini-ITX or Micro-ATX suits her.
2. Make sure the case can take that size.
3. Make sure there are enough M.2 slots to hold an SSD.
4. Check whether there is built-in Wi-Fi and enough USB ports.
5. If she uses a CPU with built-in graphics, make sure the rear panel has HDMI or DisplayPort for a monitor.

**Answer**: Go for Mini-ITX or Micro-ATX; check case compatibility, M.2 slots, Wi-Fi and USB ports, and the monitor output on the rear panel.
:::

:::quiz[🧠 Quiz 3-4]
**1. When choosing a motherboard, which of these is NOT part of the "three-step compatibility check"?**
- [x] Whether the motherboard's colour matches the case
- [ ] Whether the CPU socket matches
- [ ] Whether the memory is DDR4 or DDR5

> Explanation: The three checks are the CPU socket, the memory type and the case size; colour has no effect on whether it fits.

**2. What is Mini-ITX?**
- [x] A very small motherboard size, usually with fewer slots
- [ ] A very fast kind of solid-state drive
- [ ] A kind of connector on a graphics card

> Explanation: Mini-ITX is about 170 × 170 mm, the smallest of the common motherboard sizes, with fewer slots.

**3. Xiao An's motherboard says "supports DDR5", but he has two DDR4 modules. What is the right thing to do?**
- [x] Switch to DDR5 memory, or buy a motherboard that supports DDR4
- [ ] Push the DDR4 memory in hard
- [ ] File the notch on the DDR4 memory wider

> Explanation: DDR4 and DDR5 have different notches and electrical specs and cannot be mixed; either change the memory or change the motherboard.
:::

:::try[🧪 Try it]
Find a desktop computer near you (or look up a model's spec page), find its motherboard model, look up its chipset name and board size (ATX, Micro-ATX or Mini-ITX), and then look up which memory type it supports and the maximum capacity.
:::

:::challenge[🔥 Challenge]
Xiao Hua has an old parts list: a CPU with an LGA 1700 socket, two DDR4 memory modules, a case that supports Micro-ATX, and a SATA drive. Pick a motherboard that fits and is enough for him, write down the four things you would check, and say what he should watch out for if he later wants to add an M.2 solid-state drive.
:::

:::key[🔑 Key terms]
**Motherboard**: the circuit board that connects the CPU, memory, drives and other parts and distributes power to them. **Bus**: a path such as PCIe that carries data between parts. **CPU socket**: the socket a processor goes in; its shape and contact layout must match the CPU. **DIMM slot**: the long narrow slot that takes memory. **PCIe x16**: the high-speed expansion slot graphics cards commonly use. **M.2 slot**: the flat slot that takes an M.2 solid-state drive. **Chipset**: the chip that manages and expands peripheral connections. **UEFI / BIOS**: the firmware that runs first at start-up and sets the boot order, memory and fans. **ATX, Micro-ATX, Mini-ITX**: three common motherboard sizes. **XMP / EXPO**: the profile that makes memory run at its labelled speed.
:::

:::exam[🏆 Chapter 3 exam]
**1. What is the motherboard's main job?**
- [x] Connecting and coordinating the parts so they can communicate and get power
- [ ] Printing documents
- [ ] Providing the pictures on the screen

> Explanation: The motherboard provides the slots and circuitry — the road network and foundations between parts; printing is the printer's job and the picture is the graphics card's.

**2. Which of these parts is NOT plugged into a slot on the motherboard but connected to a SATA port with a cable?**
- [x] A traditional mechanical hard drive
- [ ] The CPU
- [ ] The memory

> Explanation: A hard drive connects to the motherboard with a SATA cable; the CPU goes in the CPU socket and memory goes in a DIMM slot.

**3. What is the English abbreviation for a memory slot?**
- [x] DIMM
- [ ] PCIe
- [ ] SATA

> Explanation: Memory slots are usually called DIMM slots; PCIe is the expansion-slot bus and SATA is the interface used by drives.

**4. What is the largest 24-pin connector on the motherboard for?**
- [x] The power supply's main power to the motherboard
- [ ] Sending the picture to the screen
- [ ] Connecting the case's power button

> Explanation: The 24-pin is the motherboard's main power connector; the monitor signal goes over HDMI or DisplayPort and the power button goes to the front-panel pins.

**5. What is the first firmware to run when the computer starts?**
- [x] UEFI (formerly BIOS)
- [ ] A word processor
- [ ] A web browser

> Explanation: The first step at start-up is the firmware's job: it checks the hardware and decides where to load the operating system from.

**6. Which statement about updating motherboard firmware is correct?**
- [x] If the power fails mid-update, the motherboard may not start
- [ ] You can switch the power off at any time during an update
- [ ] Different motherboard models can share the same firmware

> Explanation: A power cut during a firmware update can damage the firmware; and the firmware must be for that exact model.

**7. What does "clearing CMOS" usually achieve?**
- [x] Restoring the motherboard's settings to factory defaults
- [ ] Permanently deleting files on the drive
- [ ] Doubling the CPU's clock speed

> Explanation: Clearing CMOS (for example by removing the coin-cell battery) returns firmware settings to defaults, and is a common fix when settings have been changed badly.

**8. What do you often need to enable in UEFI for memory to run at its labelled speed?**
- [x] XMP or EXPO
- [ ] Secure Boot
- [ ] Fast Boot

> Explanation: XMP (Intel platforms) and EXPO (AMD platforms) are memory speed profiles; the memory only runs at its labelled clock once they are enabled.

**9. Which motherboard size is the largest and usually has the most slots?**
- [x] ATX
- [ ] Mini-ITX
- [ ] Micro-ATX

> Explanation: ATX is about 305 × 244 mm, the largest of the three common sizes; Mini-ITX is the smallest.

**10. Xiao Zhen buys a new motherboard and finds she can't fit her old DDR4 memory. What is the most likely reason?**
- [x] The new motherboard only supports DDR5, and the notches are in different places
- [ ] The memory is upside down and would fit if flipped
- [ ] The motherboard isn't plugged in

> Explanation: DDR4 and DDR5 have different notch positions and electrical specs and cannot be mixed; that is why you confirm the memory type before buying a motherboard.
:::
