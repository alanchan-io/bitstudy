---
title: 'Laptops, Phones and Mini PCs: The Parts Inside'
order: 9
level: 1
minutes: 18
summary: 'How the parts in laptops, phones and mini PCs differ from a desktop: integrated design, the SoC and battery in a phone, and charging specs.'
---

:::note[📌 Chapter overview]
The first eight chapters were a tour of the parts in a desktop computer. This chapter zooms out to look at laptops, phones, mini PCs and single-board computers: they actually use the same kinds of parts — only shrunk and integrated so that they can be carried around and run on less power. We will compare the different devices, meet the system on a chip inside a phone, and finally make sense of the specs on batteries and chargers.
:::

## 9-1 How a laptop differs from a desktop

A desktop case has room, wall sockets and big fans; a laptop has to squeeze the same functions into a body less than two centimetres thick, and still run for hours on a battery. To pull this off, makers have to make many trade-offs: **less space, limited power, harder cooling** — so the parts cannot be laid out the desktop way.

Put the two side by side:

| Part | Desktop PC | Laptop |
| --- | --- | --- |
| Processor (CPU) | Sits in a socket and can be swapped | Mostly low-power versions, often soldered straight onto the motherboard |
| Motherboard | Standard size (e.g. ATX), lots of slots | Custom-designed for the model, very few slots and connectors |
| Memory | Long DIMM sticks you can add yourself | Short SO-DIMM sticks; some models are soldered |
| Storage | Can take hard drives and SSDs | Almost always an M.2 SSD |
| Graphics card | A separate card you can swap | Mostly built into the processor; only gaming laptops have a separate graphics chip |
| Power | A power supply inside the case | An external power brick plus a built-in battery |
| Cooling | Big fans, tower coolers | Slim fans and heat pipes in a very small space |
| What can be upgraded | Plenty | Usually only the drive; some models allow more memory |

### Power saving and performance: same name, different behaviour

Laptop processors are usually **low-power versions**. The chip still has to compute, but to save power its clock speed is usually lower and it gives off less heat. Each maker adds a suffix to the model number to tell them apart — for example U, H and HX are common for Intel, and U and H for AMD. Different suffixes mean different power draw and performance. So when something is "an i5" or "a Ryzen 5", the chip in a laptop is often not as fast as the one on a desktop.

A laptop's cooling space is much smaller too: the fans are small and have to spin fast, so they are noisier and dust builds up on the heatsink more easily. If after a few years you notice "the fan is very loud, the computer got slow, games stutter for a moment", the usual cause is poor cooling — cleaning the fan and the air vents often fixes it.

### What is still replaceable in a laptop

There is less to swap than before, but it is not completely sealed:

- **SSD**: most laptops have an M.2 slot, so you can fit a higher-capacity drive.
- **Memory**: if there is an SO-DIMM slot you can add more yourself; models whose spec sheet says soldered, "onboard" or "soldered" cannot.
- **Battery**: the battery is a consumable and can be replaced after years of use.
- **Fan, keyboard**: replaceable on some models, but check the service manual first.

To find out whether a laptop can be upgraded, there are two direct ways: look at the official spec sheet for the "number of memory slots" and "maximum supported capacity"; or check the slot usage in the system information. If that is unclear, look for the word "onboard" on the spec sheet first.

When buying a laptop, it is worth checking these in order instead of looking only at the processor: **processor model (including generation and suffix), amount of memory and whether it can be upgraded, screen (size, resolution, refresh rate), battery life, weight** — and only then the ports and the keyboard.

:::tip[💡 Tip]
Before buying a laptop, first ask "where do I most often use it, and with what programs?" If it is just documents, video meetings and a lot of browser tabs, putting your budget into memory and an SSD will make everyday smoothness feel much better than a stronger processor would.
:::

:::warning[⚠️ Common mistakes]
Do not assume "same model number means same performance". A processor model in a thin laptop is often power-limited to save battery, so its performance is only a fraction of the desktop version. Nor should you believe "the bigger the number, the better" — compare the generation and what you will use it for.
:::

:::example[📝 Example 1: Can this laptop take more memory?]
**Task**: Xiao Bo wants to buy a laptop whose spec sheet says "8 GB memory (soldered to motherboard), 512 GB SSD". He plans to add memory up to 16 GB later. Can he? How should he check?

**Steps**:

1. Look at the spec sheet first: if it says "soldered" or "onboard", the memory is fixed to the motherboard and cannot be replaced or added.
2. If the spec sheet is not clear, go to the detailed specifications page on the official website and look for the field "number of memory slots".
3. On Windows you can also open Task Manager and go to "Performance → Memory" to see "Slots used" and "Total slots".
4. Only models described like "two SO-DIMM slots, up to 32 GB" give you a chance to add memory yourself.

**Answer**: Not this one. "Soldered" means it cannot be added to. If future upgrades matter, choose a model with built-in SO-DIMM slots, or just buy the 16 GB version.
:::

:::example[📝 Example 2: Choosing between two laptops]
**Task**: Xiao Yu has the same budget for either of two laptops that share the same processor and screen: Model A has 8 GB memory and a 256 GB SSD; Model B has 16 GB memory and a 512 GB SSD but weighs 200 grams more. Her usual work is documents and video meetings, and she keeps twenty or thirty browser tabs open. Which should she choose?

**Steps**:

1. Documents and lots of tabs are hardest on memory: 8 GB gets sluggish once tabs pile up, while 16 GB stays comfortable.
2. After the operating system and common programs, 256 GB does not leave much room; 512 GB is more comfortable.
3. A 200 gram difference in weight makes little difference to a commute.
4. The processor and screen are the same on both, and the rest is similar; the difference is memory, storage and weight.

**Answer**: Choose Model B (16 GB, 512 GB). Spending the budget on memory and storage is more practical than saving 200 grams.
:::

:::quiz[🧠 Quiz 9-1]
**1. Compared with a desktop, what is the main limitation on a laptop's parts?**
- [x] Space and power are limited, so many parts must be shrunk or integrated
- [ ] Every part in a laptop costs more than in a desktop
- [ ] A laptop cannot connect to the internet

> Explanation: A laptop has to be carried around, and both its thickness and battery capacity are limited, so parts are shrunk, integrated and built in low-power versions.

**2. Which of these parts is "most often" replaceable by the user in a laptop?**
- [x] M.2 solid-state drive
- [ ] Central processing unit
- [ ] Graphics chip

> Explanation: In laptops the processor and graphics chip are mostly soldered to the motherboard; the drive is usually an M.2 slot, and is the part most often replaced or enlarged.

**3. Xiao Zhi sees a laptop spec that says "16 GB memory (onboard)". What does that mean?**
- [x] The memory is soldered to the motherboard and cannot be added to
- [ ] This laptop has 16 memory slots
- [ ] The memory can be pulled out and replaced at any time

> Explanation: Onboard means the part is built directly onto the motherboard; this type of model cannot have its memory replaced or expanded.
:::

## 9-2 The parts inside a phone

A phone is really a very small computer with a full set of functions: it has a processor, memory, storage, a battery and a screen — only the form of the parts is very different from a desktop.

| Part | What it looks like in a phone | What it does, in plain words |
| --- | --- | --- |
| System on a chip (SoC) | A small chip | Combines the processor, graphics, AI processing and camera image processing in one place |
| Memory | A few GB | Holds the apps currently in use |
| Storage | 128 GB or more | Holds photos, videos and apps; usually cannot be added to |
| Battery | A large flat battery | Powers the whole phone |
| Camera module | Lens and image sensor | Turns light into a digital image |
| Screen | Covers the whole front | Shows the picture and takes touch input |
| Sensors | Small parts the size of a fingernail | Accelerometer, gyroscope, fingerprint and face recognition, and so on |
| Antennas and radio chips | Metal pieces and chips inside the case | Wi-Fi, Bluetooth, mobile networks and location |

### What is a system on a chip (SoC)?

A phone has no room for a desktop processor and a separate graphics card, so the processor, graphics processing, camera image processing, AI processing and even the radio modules are built into the same chip — this is a **system on a chip (SoC)**. Common examples include Qualcomm's Snapdragon, MediaTek's Dimensity, Samsung's Exynos and Apple's A-series chips; the model names change every year, so there is no need to memorise them.

The benefit of using an SoC in a phone is that parts sit close together, signals travel fast, and it saves power and space. The price is that it can hardly be replaced or upgraded — the performance you buy is the performance the phone will have for its whole life.

### Memory, storage and the other parts

- **Memory and storage**: phone memory is commonly 8 GB or 12 GB, and storage starts at 128 GB. Both are usually soldered to the motherboard and cannot be added to, so choose enough when you buy the phone.
- **Battery**: one of the largest parts in a phone, and also the first to wear out. Its capacity is measured in mAh, commonly between 4000 and 7000 mAh; the bigger the screen and the more power-hungry the apps, the larger the battery you should choose.
- **Camera module**: besides the lens, what matters is the size of the image sensor, the aperture and the software processing; more lenses does not necessarily mean better photos.
- **Screen**: OLED and LCD are both common, with refresh rates such as 60 Hz and 120 Hz; the higher the refresh rate, the smoother scrolling looks.
- **Sensors**: the accelerometer detects movement (step counting, automatic screen rotation), the gyroscope detects turning (games and navigation), and fingerprint and face recognition are used to unlock the phone.
- **Antennas and radio chips**: they handle mobile networks (4G, 5G), Wi-Fi, Bluetooth, NFC (mobile payments) and satellite positioning.

A phone has no fan; heat is carried away mainly by the metal frame and the cooling design of the body. So during long gaming sessions or video recording, the phone often gets warm first and then slows down — this is self-protection to keep the chip safe, not a breakdown.

:::tip[💡 Tip]
When choosing a phone, look first at the three specs you use every day: battery capacity, storage and screen size. The processor model does not matter as much for everyday use as you might think — unless you play games heavily.
:::

:::warning[⚠️ Common mistakes]
"More cameras always means better photos" and "more memory always means no lag" are common misunderstandings. Photos also depend on the image sensor and software tuning, and smoothness is tied to the processor and the operating system too; you cannot judge by a single number.
:::

:::example[📝 Example 1: What exactly is a phone's SoC?]
**Task**: Xiao Wei asks: "The phone spec says Snapdragon processor — isn't that a CPU? Why is it called a SoC?" Answer her in plain words.

**Steps**:

1. A desktop's processor handles computing; other functions are handled by separate chips.
2. To be smaller and use less power, a phone integrates the processor, graphics, camera image processing and AI processing into one chip.
3. Such a single "everything included" chip is called a system on a chip (SoC).

**Answer**: A SoC is a chip that combines several computing functions; the CPU is only one part of it. Phones use it to save space and power.
:::

:::example[📝 Example 2: Why does the phone keep saying storage is full?]
**Task**: Xiao Ting's phone has only 64 GB of storage. As photos and videos pile up, it has started warning that space is low, and the camera stutters too. Explain the reason and what to do.

**Steps**:

1. A phone's storage is fixed; you cannot add a hard drive the way you can on a desktop.
2. Photos and videos are high-resolution data, so they fill the space quickly.
3. Back the photos up to cloud storage or a computer, then delete the backed-up files from the phone.
4. You can also check which apps are taking up a lot of space, and remove unused apps and cached data.

**Answer**: Photos and videos filled up the fixed storage. Back them up and delete them, or move them to the cloud, and things return to normal.
:::

:::quiz[🧠 Quiz 9-2]
**1. What does "system on a chip (SoC)" in a phone mainly mean?**
- [x] Several functions — processor, graphics, camera image processing and more — integrated on one chip
- [ ] A kind of memory module you can swap out yourself
- [ ] A charging cable standard used only by phones

> Explanation: A SoC puts many computing functions on a single chip to save space and power; it is neither memory nor a charging standard.

**2. Which of the following about a phone's memory and storage is correct?**
- [x] On most phones, memory and storage are fixed to the motherboard and cannot be added to
- [ ] A phone's memory can be replaced with a longer stick, just like on a desktop
- [ ] Buying a bigger memory card is enough to increase a phone's memory

> Explanation: A phone's memory and storage are usually soldered and cannot be expanded the way a desktop's can; a memory card can only store files and never becomes memory.

**3. After a long gaming session a phone gets hot and slows down. What is the most reasonable explanation?**
- [x] A phone has no fan, so it lowers performance automatically when it heats up to protect the chip
- [ ] The phone's battery must be broken
- [ ] The game maker is deliberately slowing the phone down

> Explanation: A phone cools through its body; when the temperature rises the system lowers the clock speed to protect the chip, which is a normal safeguard.
:::

## 9-3 Mini PCs and single-board computers

Besides desktops and laptops, there are other computers that "look different but still use the same set of parts". Their common points are: **small footprint, highly integrated parts, and not much that can be changed**.

### Mini PC

A mini PC is a box the size of a hand or a book, built from laptop-like low-power parts: a low-power processor, memory, an M.2 SSD and a small fan. It is power-efficient and quiet, suited to sitting by the TV playing video in the living room, or on an office desk for documents. Common examples include Intel's NUC line, ASUS's NUC, Apple's Mac mini and mini desktops from other brands. On some models the memory and drive can be swapped, but the graphics usually cannot be upgraded.

### Single-board computer

A single-board computer is a computer already built onto one circuit board: the processor, memory, storage slot, USB and display output are all on the board. The most common example is the Raspberry Pi. It uses a memory card as its drive, is about the size of a business card, and does not cost much.

The most fun part of a single-board computer is the row of **GPIO pins** along the edge — you can connect LEDs, buttons, temperature and humidity sensors, motors and other electronic parts. That is why it is often used to learn programming, build smart-home devices, run small servers and make all kinds of DIY projects. It runs a full operating system (usually Linux), and with a screen, keyboard and mouse it works as an ordinary computer — just not as fast as a desktop.

### All-in-one computer

An all-in-one computer hides the main unit behind the screen; from the front it looks like a single monitor. The most common examples are Apple's iMac and All-in-One computers from various brands. It has few cables and looks tidy, which suits counters and homes. But the screen and the main unit are tied together, memory and drives are often soldered, and if the screen breaks the whole machine may have to go in for repair.

| Type | Size | Parts used | What can be changed | Who it suits |
| --- | --- | --- | --- | --- |
| Mini PC | Book-sized | Laptop-style low-power parts | Memory and drive on some models | Office work, watching video in the living room |
| Single-board computer | Business card to hand-sized | Integrated on one circuit board | Memory card; can connect all kinds of sensors | Learning programming, DIY, small projects |
| All-in-one computer | A screen | Integrated behind the screen | Very little, usually only the drive | Counters, homes, saving space |
| Laptop | Portable | Low-power parts plus a battery | Usually only the drive | Students, commuters |
| Desktop PC | The largest | Standard parts | The most | Gaming, creative work, DIY |

:::tip[💡 Tip]
If you want hands-on practice at understanding how computers work, start with a single-board computer: it is cheap, can take sensors, and can double as a small computer. If you just want to watch video quietly in the living room, a mini PC or an all-in-one will save you a lot of trouble.
:::

:::warning[⚠️ Common mistakes]
Do not treat the GPIO pins on a single-board computer as "upgrade slots". They cannot take more memory or a graphics card — they are for connecting electronic parts. Putting in the wrong voltage or reversing the polarity can even burn out the board.
:::

:::example[📝 Example 1: Mini PC or single-board computer?]
**Task**: Xiao Yu has two plans: (A) watch online video on a TV and look things up on the web in the living room; (B) log the temperature changes in a room and turn a fan on automatically when it gets too hot. Which device should each use?

**Steps**:

1. Plan A asks to "work like an ordinary computer" — able to run a browser and play video, and the simpler to use the better → a mini PC.
2. Plan B asks to "connect a temperature sensor and a fan", which requires pins that can connect electronic parts → the GPIO pins on a single-board computer.
3. A single-board computer can also be used as a small computer, but you have to install the system and set it up yourself; a mini PC is much more convenient.

**Answer**: A mini PC for plan A, a single-board computer for plan B. The former is for convenience; the latter needs sensors and electronic parts connected.
:::

:::example[📝 Example 2: Is an all-in-one computer right for this family?]
**Task**: Mrs Chen wants a computer for the counter, used only for checkout and typing documents. She wants a clean desk with as few cables as possible, and she plans to replace it in five or six years. Would an all-in-one computer suit her?

**Steps**:

1. An all-in-one hides the parts behind the screen, with few cables and a tidy look, which suits a counter very well.
2. The downside is that it is hard to upgrade: memory and drives are mostly fixed, and a broken screen may mean sending the whole machine for repair.
3. Mrs Chen does not need high-performance gaming or video editing, and plans to replace the whole thing in five or six years, so her need to upgrade is low.
4. So the downsides of an all-in-one matter little to her.

**Answer**: Yes, it suits her. Only if she later wants to upgrade it herself should she consider a desktop instead.
:::

:::quiz[🧠 Quiz 9-3]
**1. What kind of parts does a mini PC mainly use?**
- [x] Low-power parts similar to those in a laptop
- [ ] Large parts like those in a server
- [ ] Chips used only in phones

> Explanation: A mini PC has little space and cools through a small fan, so it uses low-power, laptop-class parts.

**2. What are the GPIO pins on a single-board computer (e.g. a Raspberry Pi) most often used for?**
- [x] Connecting sensors, LEDs, buttons and other electronic parts
- [ ] Installing a graphics card
- [ ] Increasing memory capacity

> Explanation: GPIO stands for general-purpose input/output: the pins connect electronic parts. They are not slots for adding memory or a graphics card.

**3. What is the biggest drawback of an all-in-one computer?**
- [x] The parts and the screen are tied together, so it is hard to upgrade and repairs are limited
- [ ] It cannot go online at all
- [ ] It has no screen to display on

> Explanation: An all-in-one builds the main unit behind the screen, so a broken screen may mean repairing the whole machine, and there is little room to upgrade.
:::

## 9-4 Batteries and charging

Almost every device that can be carried around runs on a **lithium battery**: laptops, phones, tablets and wireless earbuds all work the same way. When a lithium battery charges, lithium ions move between the positive and negative electrodes and move back when it discharges; over time this process slowly wears the battery out, which is why a battery is a consumable.

### mAh and Wh: which one lets you compare?

The packaging of phones and power banks often shows "5000 mAh" and "10000 mAh" — a unit of electric charge. But batteries do not necessarily have the same voltage, so mAh alone cannot be compared fairly; that is why **watt-hours (Wh)** are more often used to show how much energy a battery can store:

`Wh = mAh × voltage ÷ 1000`

For example, a power bank marked 10000 mAh has a lithium cell of about 3.7 V, which works out to 10000 × 3.7 ÷ 1000 = 37 Wh. A phone battery of 5000 mAh at 3.85 V is about 19 Wh; laptop batteries are usually marked directly in Wh, commonly about 40 to 90 Wh. Once you understand Wh, you can compare the batteries of different devices.

### Watts (W), fast charging and USB-C PD

Chargers often show markings like "20V 3.25A": **voltage times current is power, measured in watts (W)**. 20 × 3.25 = 65, so this charger's maximum output is 65 W. Phone chargers commonly give 18 W, 25 W or 45 W, while laptop chargers commonly run from 45 W to over 100 W.

The most widely used standard today is **USB-C Power Delivery (USB-C PD)**: through a USB-C connector, the charger and the device first "negotiate" which voltage and current to use, and then power starts to flow. Each brand also has its own fast-charging technology, but most are compatible with USB PD. Two things to remember: **the wattage printed on a charger is a maximum, and the device has to support it to use it**; the cable also has to handle the higher current — a very thin cable can slow charging down.

### Battery health and charge cycles

A lithium battery's life is often counted in "charge cycles": one full charge from zero to full counts as one cycle; if you use half the battery and charge it back to full, and repeat that, it also counts as one cycle. After roughly 500 to 1000 cycles, a phone lithium battery's capacity typically falls to about 80% of the original (the actual figure varies by model). So when an old phone seems to have worse battery life, it is usually the battery ageing, not the system slowing down.

A few common ideas about battery care:

- **You do not have to run it down to 0% before charging.** Lithium batteries most fear long periods at high temperature and staying at 100% for a long time.
- **Avoid playing games while charging in strong sunlight or inside a thick case** — heat is the biggest enemy of battery ageing.
- Many phones and laptops have an "80% charge limit" or "optimised charging" option, which you can turn on when plugged in for long periods.
- **Use the original charger and cable or one with safety certification**; if a battery swells, gets unusually hot or smells odd, stop using it and get it repaired immediately.

| Marking | What it means in plain words |
| --- | --- |
| 5000 mAh | The battery's electric charge (in a coulomb sense) |
| 3.85 V | The battery's voltage |
| 19 Wh | The converted energy, which can be compared with other devices |
| 20V 3.25A | The charger's output voltage and current; multiply them for the maximum power |
| 65 W | The maximum output power |
| USB-C PD | A universal fast-charging standard that negotiates voltage and current automatically |
| 80% charge limit | A setting option that slows down ageing |

:::tip[💡 Tip]
When buying a power bank, Wh is a more accurate figure than mAh. Before a flight you can also convert: airlines generally allow spare lithium batteries of up to 100 Wh in carry-on luggage, and anything larger has to be approved in advance. A power bank can only go in your carry-on, never in checked luggage.
:::

:::warning[⚠️ Common mistakes]
Do not assume "the higher the wattage, the more likely it is to ruin your phone". With USB-C PD the device decides how much power it accepts; as long as connector and standards are compatible, a higher-wattage charger just means you are covered. Also, the online advice that "a battery must be drained completely before recharging to activate it" is outdated — that belonged to the age of older battery types.
:::

:::example[📝 Example 1: Reading the wattage on a charger]
**Task**: Xiao Jie digs out two chargers. The first is marked "output 20V 3.25A", the second "output 9V 2.22A". How many watts is each? Which is better for charging a laptop?

**Steps**:

1. Power equals voltage times current: the first is 20 × 3.25 = 65 W.
2. The second is 9 × 2.22 ≈ 20 W.
3. An ordinary office laptop needs around 45 W to 65 W, while phone fast charging is mostly 18 W to 45 W.
4. The first charger outputs more watts, so it suits a laptop; the second suits a phone.

**Answer**: The first is 65 W, the second about 20 W; use the first for the laptop.
:::

:::example[📝 Example 2: Can this power bank go on a plane?]
**Task**: Xiao Yu buys a 10000 mAh power bank whose cells are marked 3.7V. The airline rule says "spare lithium batteries under 100 Wh may be carried in the cabin". Does this power bank qualify?

**Steps**:

1. Convert first: 10000 × 3.7 ÷ 1000 = 37 Wh.
2. 37 Wh is less than 100 Wh, so it meets the usual rule.
3. Remember the power bank has to go in carry-on luggage, not checked luggage.

**Answer**: Yes — about 37 Wh, below 100 Wh — but it must be carried in the cabin, not checked in.
:::

:::quiz[🧠 Quiz 9-4]
**1. Why is Wh a more accurate way to compare battery capacity than mAh?**
- [x] Wh already includes voltage, so energy can be compared across different voltages
- [ ] Because Wh numbers are always larger
- [ ] Because mAh is used only for car batteries

> Explanation: Wh equals mAh times voltage divided by 1000; when battery voltages differ, mAh alone cannot compare the real amount of energy.

**2. A charger is marked "output 20V 3.25A". What is its maximum power, roughly?**
- [x] 65 W
- [ ] 23 W
- [ ] 6 W

> Explanation: Power = voltage × current, and 20 × 3.25 = 65 W.

**3. Which of the following about lithium battery care is correct?**
- [x] You do not need to run it to 0% before charging; avoid long periods at high temperature and at full charge
- [ ] You must drain it completely every time before charging or it will break
- [ ] Putting a phone in the freezer extends battery life

> Explanation: Lithium batteries dislike high heat and staying full for long periods; draining completely before charging was the practice for older battery types. The freezer actually damages the battery.
:::

:::try[🧪 Try it]
Open your phone or laptop and find three things: the battery capacity (mAh or Wh), the voltage and current marked on the charger, and the "battery health" or "battery status". Write them down, work out the charger's wattage, and then think about how much power your device uses in a day.
:::

:::challenge[🔥 Challenge]
A laptop battery is marked 5000 mAh, 11.4V, and a power bank is marked 20000 mAh, 3.7V. Convert each to Wh, say which one stores more energy, and guess: how much longer could the power bank keep this laptop running? Explain how you estimate it.
:::

:::key[🔑 Key terms]
**System on a chip (SoC)**: a design that integrates the processor, graphics, camera image processing and other functions on one chip, common in phones. **SO-DIMM**: the short memory module used in laptops. **Soldered (onboard / soldered)**: a part fixed directly onto the motherboard and not replaceable by the user. **GPIO**: general-purpose input/output pins on a single-board computer that can connect sensors and electronic parts. **Lithium battery**: a rechargeable battery that slowly ages with each charge cycle. **Wh (watt-hour)**: a unit of energy, equal to mAh times voltage divided by 1000. **USB-C PD**: a standard fast-charging technology over USB-C, in which the device and the charger negotiate voltage and current. **Charge cycle**: one cycle is counted each time a battery has used the equivalent of one full charge.
:::

:::exam[🏆 Chapter 9 exam]
**1. What is the most common way a laptop becomes thin and portable?**
- [x] Parts are made smaller, integrated, and built in low-power versions
- [ ] Every part of a desktop computer is put inside unchanged
- [ ] The battery is removed to make the laptop lighter

> Explanation: To save space and power, laptop parts are shrunk and integrated, and low-power processors and memory are used.

**2. What form of memory module is common in laptops?**
- [x] SO-DIMM
- [ ] DIMM
- [ ] M.2

> Explanation: Desktops use DIMM; laptops use the shorter SO-DIMM; M.2 is the slot for an SSD.

**3. What is a phone's SoC?**
- [x] A single chip integrating the processor, graphics, camera and AI processing
- [ ] A kind of replaceable battery
- [ ] A charging cable made only for phones

> Explanation: A SoC (system on a chip) puts many computing functions on one chip, to save space and power.

**4. Which part of a phone usually "cannot" be replaced by the user?**
- [x] Memory and storage
- [ ] Charging cable
- [ ] Protective case

> Explanation: A phone's memory and storage are mostly soldered to the motherboard and cannot be expanded the way a desktop's can.

**5. What is the main difference between a mini PC and a desktop?**
- [x] It is smaller and uses less power, mostly low-power parts, with less room to upgrade
- [ ] It has no processor
- [ ] It can only be used for gaming

> Explanation: A mini PC uses laptop-class low-power parts and is small, but fewer parts can be changed.

**6. What are the GPIO pins on a single-board computer most commonly used for?**
- [x] Connecting sensors, LEDs, buttons and other electronic parts
- [ ] Installing a graphics card
- [ ] Adding memory

> Explanation: GPIO is general-purpose input/output, used to connect electronic parts or sensors.

**7. A 5000 mAh, 3.85V phone battery is roughly how many Wh?**
- [x] About 19 Wh
- [ ] About 5000 Wh
- [ ] About 1.3 Wh

> Explanation: 5000 × 3.85 ÷ 1000 is about 19 Wh.

**8. A charger marked "output 20V 3.25A" has a maximum output of roughly?**
- [x] 65 W
- [ ] 23 W
- [ ] 6 W

> Explanation: Power equals voltage times current, and 20 × 3.25 = 65 W.

**9. Which of the following about lithium battery care is correct?**
- [x] No need to run it to 0% before charging, and avoid long periods at high temperature and at full charge
- [ ] Draining it completely before every charge makes the battery last longer
- [ ] Putting it in the fridge while charging cools it down

> Explanation: Lithium batteries dislike high heat and staying full for long periods; deep discharge was the practice for old batteries and is actually bad for today's lithium batteries.

**10. What does USB-C PD refer to?**
- [x] A standard fast-charging technology over USB-C, in which the device and charger negotiate voltage and current
- [ ] A connector standard that carries video only and cannot charge
- [ ] A wireless charging technology used only for phones

> Explanation: USB-C PD (Power Delivery) is a standard power-delivery specification over USB-C that negotiates voltage and current according to the device's needs.
:::
